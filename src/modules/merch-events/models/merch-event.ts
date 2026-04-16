import { model } from "@medusajs/framework/utils"

const MerchEvent = model.define("merch_event", {
  id: model.id().primaryKey(),
  title: model.text(),
  description: model.text().nullable(),
  release_date: model.dateTime(),
  image_url: model.text().nullable(),
  status: model.enum(["upcoming", "live", "sold_out"]).default("upcoming"),
})

export default MerchEvent
