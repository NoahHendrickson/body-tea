"use client"

import {
  ArrowUp as ArrowUpIcon,
  Barbell as BarbellIcon,
  CalendarBlank as CalendarBlankIcon,
  CaretDown as CaretDownIcon,
  CaretRight as CaretRightIcon,
  CaretUp as CaretUpIcon,
  Check as CheckIcon,
  Circle as CircleIcon,
  PaperPlaneRight as PaperPlaneRightIcon,
  Plus as PlusIcon,
  X as XIcon,
  type Icon,
  type IconProps,
} from "@phosphor-icons/react"
import { createElement } from "react"

function duotoneIcon(IconComponent: Icon) {
  return function DuotoneIcon(props: IconProps) {
    return createElement(IconComponent, { ...props, weight: "duotone" })
  }
}

export const ArrowUp = ArrowUpIcon
export const Barbell = duotoneIcon(BarbellIcon)
export const CalendarBlank = duotoneIcon(CalendarBlankIcon)
export const CaretDown = duotoneIcon(CaretDownIcon)
export const CaretRight = duotoneIcon(CaretRightIcon)
export const CaretUp = duotoneIcon(CaretUpIcon)
export const Check = duotoneIcon(CheckIcon)
export const Circle = duotoneIcon(CircleIcon)
export const PaperPlaneRight = duotoneIcon(PaperPlaneRightIcon)
export const Plus = duotoneIcon(PlusIcon)
export const X = duotoneIcon(XIcon)
