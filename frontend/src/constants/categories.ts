import type { Section } from '../enums/Sections'

// "part_i_item_1a" -> "Part I, Item 1A"
export function displaySection(section: Section): string {
  const match = section.match(/^part_([ivx]+)_item_(\d+)([a-z]?)$/)
  if (!match) return section
  const [, part, num, letter] = match
  return `Part ${part.toUpperCase()}, Item ${num}${letter.toUpperCase()}`
}
