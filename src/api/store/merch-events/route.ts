import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MERCH_EVENT_MODULE } from "../../../modules/merch-events"
import MerchEventService from "../../../modules/merch-events/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const merchEventService: MerchEventService =
    req.scope.resolve(MERCH_EVENT_MODULE)

  const events = await merchEventService.listMerchEvents(
    { status: ["upcoming", "live"] },
    { order: { release_date: "ASC" } }
  )

  res.json({ events })
}
