import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MERCH_EVENT_MODULE } from "../../../../modules/merch-events"
import MerchEventService from "../../../../modules/merch-events/service"

export async function PUT(
  req: MedusaRequest,
  res: MedusaResponse
) {
  const { id } = req.params
  const merchEventService: MerchEventService =
    req.scope.resolve(MERCH_EVENT_MODULE)

  const body = req.body as {
    title?: string
    description?: string
    release_date?: string
    image_url?: string
    status?: "upcoming" | "live" | "sold_out"
  }

  const update: Record<string, unknown> = { ...body }
  if (body.release_date) {
    update.release_date = new Date(body.release_date)
  }

  const event = await merchEventService.updateMerchEvents({ id }, update)

  res.json({ event })
}

export async function DELETE(
  req: MedusaRequest,
  res: MedusaResponse
) {
  const { id } = req.params
  const merchEventService: MerchEventService =
    req.scope.resolve(MERCH_EVENT_MODULE)

  await merchEventService.deleteMerchEvents(id)

  res.json({ id, deleted: true })
}
