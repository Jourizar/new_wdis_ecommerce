import { MedusaService } from "@medusajs/framework/utils"
import MerchEvent from "./models/merch-event"

class MerchEventService extends MedusaService({
  MerchEvent,
}) {}

export default MerchEventService
