import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MERCH_EVENT_MODULE } from "../../../modules/merch-events"
import MerchEventService from "../../../modules/merch-events/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const merchEventService: MerchEventService =
    req.scope.resolve(MERCH_EVENT_MODULE)

  const events = await merchEventService.listMerchEvents(
    {},
    { order: { release_date: "ASC" } }
  )

  res.json({ events })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const merchEventService: MerchEventService =
    req.scope.resolve(MERCH_EVENT_MODULE)

  const { title, description, release_date, image_url, status } =
    req.body as {
      title: string
      description?: string
      release_date: string
      image_url?: string
      status?: "upcoming" | "live" | "sold_out"
    }

  const event = await merchEventService.createMerchEvents({
    title,
    description,
    release_date: new Date(release_date),
    image_url,
    status: status ?? "upcoming",
  })

  res.status(201).json({ event })
}
