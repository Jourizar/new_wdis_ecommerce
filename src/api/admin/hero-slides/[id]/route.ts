import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { HERO_SLIDE_MODULE } from "../../../../modules/hero-slides"
import HeroSlideService from "../../../../modules/hero-slides/service"

export async function PUT(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const heroSlideService: HeroSlideService = req.scope.resolve(HERO_SLIDE_MODULE)
  const body = req.body as {
    image_url?: string
    title?: string
    sort_order?: number
    is_active?: boolean
  }
  const slide = await heroSlideService.updateHeroSlides({ id }, body)
  res.json({ slide })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const heroSlideService: HeroSlideService = req.scope.resolve(HERO_SLIDE_MODULE)
  await heroSlideService.deleteHeroSlides(id)
  res.json({ id, deleted: true })
}
