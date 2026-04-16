import { Module } from "@medusajs/framework/utils"
import HeroSlideService from "./service"

export const HERO_SLIDE_MODULE = "hero_slide"

export default Module(HERO_SLIDE_MODULE, {
  service: HeroSlideService,
})
