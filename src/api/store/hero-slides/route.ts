import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { HERO_SLIDE_MODULE } from "../../../modules/hero-slides"
import HeroSlideService from "../../../modules/hero-slides/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const heroSlideService: HeroSlideService = req.scope.resolve(HERO_SLIDE_MODULE)

  const slides = await heroSlideService.listHeroSlides(
    { is_active: true },
    { order: { sort_order: "ASC" } }
  )

  res.json({ slides })
}
