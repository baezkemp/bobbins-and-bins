export type ProductIdentity = {
  category: string
  brand: string | null
  product_name: string
  color: string
  color_number: string | null
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
}

export function isPotentialProductMatch(
  existing: ProductIdentity,
  incoming: ProductIdentity,
): boolean {
  // Category must match.
  if (existing.category !== incoming.category) return false

  // Product name must be present on both and match.
  const existingName = normalize(existing.product_name)
  const incomingName = normalize(incoming.product_name)

  if (!existingName || !incomingName || existingName !== incomingName) {
    return false
  }

  // If both brands are present, they must match.
  // A missing brand does not prevent a potential match.
  const existingBrand = normalize(existing.brand)
  const incomingBrand = normalize(incoming.brand)

  if (existingBrand && incomingBrand && existingBrand !== incomingBrand) {
    return false
  }

  const existingColor = normalize(existing.color)
  const incomingColor = normalize(incoming.color)
  const existingColorNumber = normalize(existing.color_number)
  const incomingColorNumber = normalize(incoming.color_number)

  // Different color names prevent a match when both are present.
  if (existingColor && incomingColor && existingColor !== incomingColor) {
    return false
  }

  // Different color numbers prevent a match when both are present.
  if (
    existingColorNumber &&
    incomingColorNumber &&
    existingColorNumber !== incomingColorNumber
  ) {
    return false
  }

  // At least one color identifier must be present on both entries
  // and match. Two entries with no shared color identifier
  // should not be suggested as duplicates.
  const matchingColorName =
    Boolean(existingColor) &&
    Boolean(incomingColor) &&
    existingColor === incomingColor

  const matchingColorNumber =
    Boolean(existingColorNumber) &&
    Boolean(incomingColorNumber) &&
    existingColorNumber === incomingColorNumber

  return matchingColorName || matchingColorNumber
}
