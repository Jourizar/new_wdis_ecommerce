import { defineRouteConfig } from "@medusajs/admin-sdk"
import React, { useState, useEffect, useRef } from "react"

type HeroSlide = {
  id: string
  image_url: string
  title: string | null
  sort_order: number
  is_active: boolean
}

const EMPTY_FORM = { image_url: "", title: "", sort_order: 0, is_active: true }

function getAuthHeaders(): Record<string, string> {
  const keys = ["medusa_auth_token", "medusa-auth-token", "_medusa_jwt", "medusa_dashboard_token"]
  for (const key of keys) {
    const token = localStorage.getItem(key)
    if (token) return { Authorization: `Bearer ${token}` }
  }
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key) continue
    const val = localStorage.getItem(key)
    if (val && val.startsWith("ey") && val.includes(".")) return { Authorization: `Bearer ${val}` }
  }
  return {}
}

async function apiFetch(path: string, options: RequestInit = {}) {
  const headers: Record<string, string> = { ...getAuthHeaders(), ...(options.headers as Record<string, string>) }
  const res = await fetch(path, { credentials: "include", ...options, headers })
  if (!res.ok) { const text = await res.text().catch(() => res.statusText); throw new Error(`${res.status}: ${text}`) }
  return res.json()
}

const HeroSlidesPage = () => {
  const [slides, setSlides] = useState<HeroSlide[]>([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const inp: React.CSSProperties = { width: "100%", padding: "8px 12px", background: "#1a1a2e", border: "1px solid #5F5980", borderRadius: 4, color: "#EEEFC5", fontSize: 14, outline: "none", boxSizing: "border-box" }
  const lbl: React.CSSProperties = { display: "block", marginBottom: 4, fontSize: 12, color: "#5F5980", textTransform: "uppercase", letterSpacing: "0.08em" }

  const load = async () => {
    try { const d = await apiFetch("/admin/hero-slides"); setSlides(d.slides ?? []) }
    catch (e) { setError((e as Error).message) }
  }

  useEffect(() => { load() }, [])

  const handleUpload = async (file: File) => {
    setUploading(true)
    try {
      const fd = new FormData(); fd.append("files", file)
      const d = await apiFetch("/admin/uploads", { method: "POST", body: fd })
      const url = d.files?.[0]?.url ?? d.uploads?.[0]?.url ?? ""
      setForm(f => ({ ...f, image_url: url }))
    } catch (e) { setError((e as Error).message) }
    finally { setUploading(false) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError(null)
    try {
      const url = editingId ? `/admin/hero-slides/${editingId}` : "/admin/hero-slides"
      await apiFetch(url, { method: editingId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
      setForm(EMPTY_FORM); setEditingId(null); await load()
    } catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this slide?")) return
    try { await apiFetch(`/admin/hero-slides/${id}`, { method: "DELETE" }); await load() }
    catch (e) { setError((e as Error).message) }
  }

  return (
    <div style={{ padding: 32, fontFamily: "sans-serif", maxWidth: 900 }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: "#EEEFC5", marginBottom: 8, letterSpacing: "0.15em" }}>HERO CAROUSEL</h1>
      <p style={{ color: "#5F5980", marginBottom: 32, fontSize: 14 }}>Manage images shown in the hero carousel on the storefront.</p>

      <form onSubmit={handleSubmit} style={{ background: "#0d0d1a", border: "1px solid #51D6FF", borderRadius: 8, padding: 24, marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: "#51D6FF", marginBottom: 20, textTransform: "uppercase", letterSpacing: "0.1em" }}>
          {editingId ? "Edit Slide" : "New Slide"}
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={lbl}>Image *</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input style={{ ...inp, flex: 1 }} required value={form.image_url}
                onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} placeholder="URL or upload" />
              <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()}
                style={{ padding: "8px 12px", background: "#51D6FF", color: "#000", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 12, whiteSpace: "nowrap" }}>
                {uploading ? "..." : "Upload"}
              </button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
                onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f) }} />
            </div>
            {form.image_url && <img src={form.image_url} alt="preview" style={{ marginTop: 8, height: 80, objectFit: "cover", borderRadius: 4, border: "1px solid #5F5980" }} />}
          </div>
          <div>
            <label style={lbl}>Title (optional)</label>
            <input style={inp} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Caption text" />
          </div>
          <div>
            <label style={lbl}>Sort Order</label>
            <input style={inp} type="number" value={form.sort_order}
              onChange={e => setForm(f => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
              style={{ width: 16, height: 16 }} />
            <label style={{ ...lbl, marginBottom: 0 }}>Active (visible on storefront)</label>
          </div>
        </div>
        {error && <p style={{ color: "#EC69D4", marginBottom: 12, fontSize: 13 }}>{error}</p>}
        <div style={{ display: "flex", gap: 12 }}>
          <button type="submit" disabled={loading}
            style={{ padding: "10px 24px", background: "#51D6FF", color: "#000", border: "none", borderRadius: 4, fontWeight: 700, cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.08em", fontSize: 13 }}>
            {loading ? "Saving..." : editingId ? "Update" : "Add Slide"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM) }}
              style={{ padding: "10px 24px", background: "transparent", color: "#5F5980", border: "1px solid #5F5980", borderRadius: 4, cursor: "pointer", fontSize: 13 }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {slides.length === 0 && <p style={{ color: "#5F5980", fontSize: 14 }}>No slides yet. Add one above.</p>}
        {slides.map(slide => (
          <div key={slide.id} style={{ display: "flex", alignItems: "center", gap: 16, background: "#0d0d1a", border: "1px solid #1a1a2e", borderRadius: 8, padding: "16px 20px" }}>
            <img src={slide.image_url} alt={slide.title ?? ""} style={{ width: 80, height: 56, objectFit: "cover", borderRadius: 4, flexShrink: 0, border: "1px solid #5F5980" }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                <span style={{ fontWeight: 700, color: "#EEEFC5", fontSize: 15 }}>{slide.title ?? <em style={{ color: "#5F5980" }}>No title</em>}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: slide.is_active ? "#51D6FF" : "#5F5980", border: `1px solid ${slide.is_active ? "#51D6FF" : "#5F5980"}`, borderRadius: 99, padding: "1px 8px", textTransform: "uppercase" }}>
                  {slide.is_active ? "Active" : "Hidden"}
                </span>
              </div>
              <p style={{ color: "#5F5980", fontSize: 12, margin: 0 }}>Order: {slide.sort_order}</p>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <button onClick={() => { setEditingId(slide.id); setForm({ image_url: slide.image_url, title: slide.title ?? "", sort_order: slide.sort_order, is_active: slide.is_active }) }}
                style={{ padding: "6px 14px", background: "transparent", color: "#51D6FF", border: "1px solid #51D6FF", borderRadius: 4, cursor: "pointer", fontSize: 12 }}>Edit</button>
              <button onClick={() => handleDelete(slide.id)}
                style={{ padding: "6px 14px", background: "transparent", color: "#EC69D4", border: "1px solid #EC69D4", borderRadius: 4, cursor: "pointer", fontSize: 12 }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export const config = defineRouteConfig({ label: "Hero Carousel" })
export default HeroSlidesPage
