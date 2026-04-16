import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { HERO_SLIDE_MODULE } from "../../../modules/hero-slides"
import HeroSlideService from "../../../modules/hero-slides/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const heroSlideService: HeroSlideService = req.scope.resolve(HERO_SLIDE_MODULE)
  const slides = await heroSlideService.listHeroSlides({}, { order: { sort_order: "ASC" } })
  res.json({ slides })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const heroSlideService: HeroSlideService = req.scope.resolve(HERO_SLIDE_MODULE)

  const { image_url, title, sort_order, is_active } = req.body as {
    image_url: string
    title?: string
    sort_order?: number
    is_active?: boolean
  }

  const slide = await heroSlideService.createHeroSlides({
    image_url,
    title: title ?? null,
    sort_order: sort_order ?? 0,
    is_active: is_active ?? true,
  })

  res.status(201).json({ slide })
}
