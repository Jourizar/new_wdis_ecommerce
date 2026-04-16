import { defineRouteConfig } from "@medusajs/admin-sdk"
import React, { useState, useEffect, useRef } from "react"

type MerchEvent = {
  id: string
  title: string
  description: string | null
  release_date: string
  image_url: string | null
  status: "upcoming" | "live" | "sold_out"
}

const STATUS_LABELS: Record<MerchEvent["status"], string> = {
  upcoming: "Upcoming",
  live: "Live",
  sold_out: "Sold Out",
}

const STATUS_COLORS: Record<MerchEvent["status"], string> = {
  upcoming: "#51D6FF",
  live: "#EC69D4",
  sold_out: "#5F5980",
}

const EMPTY_FORM = {
  title: "",
  description: "",
  release_date: "",
  image_url: "",
  status: "upcoming" as MerchEvent["status"],
}

// Get auth token from localStorage — Medusa v2 admin stores it here
function getAuthHeaders(): Record<string, string> {
  const keys = [
    "medusa_auth_token",
    "medusa-auth-token",
    "_medusa_jwt",
    "medusa_dashboard_token",
  ]
  for (const key of keys) {
    const token = localStorage.getItem(key)
    if (token) return { Authorization: `Bearer ${token}` }
  }
  // Fallback: scan localStorage for anything that looks like a JWT
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key) continue
    const val = localStorage.getItem(key)
    if (val && val.startsWith("ey") && val.includes(".")) {
      return { Authorization: `Bearer ${val}` }
    }
  }
  return {}
}

async function apiFetch(path: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    ...getAuthHeaders(),
    ...(options.headers as Record<string, string>),
  }
  const res = await fetch(path, { credentials: "include", ...options, headers })
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`${res.status}: ${text}`)
  }
  return res.json()
}

const MerchEventsPage = () => {
  const [events, setEvents] = useState<MerchEvent[]>([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchEvents = async () => {
    try {
      const data = await apiFetch("/admin/merch-events")
      setEvents(data.events ?? [])
    } catch (e) {
      setError(`Failed to load events: ${(e as Error).message}`)
    }
  }

  useEffect(() => { fetchEvents() }, [])

  const handleImageUpload = async (file: File) => {
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("files", file)
      const data = await apiFetch("/admin/uploads", {
        method: "POST",
        body: formData,
      })
      const url = data.files?.[0]?.url ?? data.uploads?.[0]?.url ?? ""
      setForm(f => ({ ...f, image_url: url }))
    } catch (e) {
      setError(`Image upload failed: ${(e as Error).message}`)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const url = editingId
        ? `/admin/merch-events/${editingId}`
        : "/admin/merch-events"
      await apiFetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      setForm(EMPTY_FORM)
      setEditingId(null)
      await fetchEvents()
    } catch (e) {
      setError(`Failed to save: ${(e as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (event: MerchEvent) => {
    setEditingId(event.id)
    setForm({
      title: event.title,
      description: event.description ?? "",
      release_date: event.release_date.slice(0, 16),
      image_url: event.image_url ?? "",
      status: event.status,
    })
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this event?")) return
    try {
      await apiFetch(`/admin/merch-events/${id}`, { method: "DELETE" })
      await fetchEvents()
    } catch (e) {
      setError(`Delete failed: ${(e as Error).message}`)
    }
  }

  const inp: React.CSSProperties = {
    width: "100%", padding: "8px 12px", background: "#1a1a2e",
    border: "1px solid #5F5980", borderRadius: 4, color: "#EEEFC5",
    fontSize: 14, outline: "none", boxSizing: "border-box",
  }
  const lbl: React.CSSProperties = {
    display: "block", marginBottom: 4, fontSize: 12, color: "#5F5980",
    textTransform: "uppercase", letterSpacing: "0.08em",
  }

  return (
    <div style={{ padding: "32px", fontFamily: "sans-serif", maxWidth: 900 }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: "#EEEFC5", marginBottom: 8, letterSpacing: "0.15em" }}>
        MERCH DROPS
      </h1>
      <p style={{ color: "#5F5980", marginBottom: 32, fontSize: 14 }}>
        Manage upcoming release events shown on the storefront.
      </p>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ background: "#0d0d1a", border: "1px solid #77269A", borderRadius: 8, padding: 24, marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: "#77269A", marginBottom: 20, textTransform: "uppercase", letterSpacing: "0.1em" }}>
          {editingId ? "Edit Event" : "New Drop"}
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <div>
            <label style={lbl}>Title *</label>
            <input style={inp} required value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Drop name" />
          </div>
          <div>
            <label style={lbl}>Release Date *</label>
            <input style={inp} type="datetime-local" required value={form.release_date}
              onChange={e => setForm(f => ({ ...f, release_date: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Status</label>
            <select style={inp} value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as MerchEvent["status"] }))}>
              <option value="upcoming">Upcoming</option>
              <option value="live">Live</option>
              <option value="sold_out">Sold Out</option>
            </select>
          </div>
          <div>
            <label style={lbl}>Image</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input style={{ ...inp, flex: 1 }} value={form.image_url}
                onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                placeholder="URL or upload below" />
              <button type="button" disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                style={{ padding: "8px 12px", background: "#77269A", color: "#EEEFC5", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 12, whiteSpace: "nowrap" }}>
                {uploading ? "..." : "Upload"}
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }}
                onChange={e => { const f = e.target.files?.[0]; if (f) handleImageUpload(f) }} />
            </div>
            {form.image_url && (
              <img src={form.image_url} alt="preview"
                style={{ marginTop: 8, height: 60, objectFit: "cover", borderRadius: 4, border: "1px solid #5F5980" }} />
            )}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={lbl}>Description</label>
          <textarea style={{ ...inp, resize: "vertical", minHeight: 80 }} value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Short description..." />
        </div>

        {error && (
          <p style={{ color: "#EC69D4", marginBottom: 12, fontSize: 13, wordBreak: "break-word" }}>
            {error}
          </p>
        )}

        <div style={{ display: "flex", gap: 12 }}>
          <button type="submit" disabled={loading}
            style={{ padding: "10px 24px", background: "#77269A", color: "#EEEFC5", border: "none", borderRadius: 4, fontWeight: 700, cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.08em", fontSize: 13 }}>
            {loading ? "Saving..." : editingId ? "Update" : "Create Drop"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM) }}
              style={{ padding: "10px 24px", background: "transparent", color: "#5F5980", border: "1px solid #5F5980", borderRadius: 4, cursor: "pointer", fontSize: 13 }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Events list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {events.length === 0 && <p style={{ color: "#5F5980", fontSize: 14 }}>No drops yet. Create one above.</p>}
        {events.map(event => (
          <div key={event.id} style={{ display: "flex", alignItems: "center", gap: 16, background: "#0d0d1a", border: "1px solid #1a1a2e", borderRadius: 8, padding: "16px 20px" }}>
            {event.image_url && (
              <img src={event.image_url} alt={event.title}
                style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 4, flexShrink: 0 }} />
            )}
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                <span style={{ fontWeight: 700, color: "#EEEFC5", fontSize: 15 }}>{event.title}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: STATUS_COLORS[event.status], border: `1px solid ${STATUS_COLORS[event.status]}`, borderRadius: 99, padding: "1px 8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {STATUS_LABELS[event.status]}
                </span>
              </div>
              {event.description && <p style={{ color: "#5F5980", fontSize: 13, margin: 0 }}>{event.description}</p>}
              <p style={{ color: "#77269A", fontSize: 12, margin: "4px 0 0" }}>
                {new Date(event.release_date).toLocaleString()}
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <button onClick={() => handleEdit(event)}
                style={{ padding: "6px 14px", background: "transparent", color: "#51D6FF", border: "1px solid #51D6FF", borderRadius: 4, cursor: "pointer", fontSize: 12 }}>
                Edit
              </button>
              <button onClick={() => handleDelete(event.id)}
                style={{ padding: "6px 14px", background: "transparent", color: "#EC69D4", border: "1px solid #EC69D4", borderRadius: 4, cursor: "pointer", fontSize: 12 }}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Merch Drops",
})

export default MerchEventsPage
