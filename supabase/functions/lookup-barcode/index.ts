const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

type UpcItem = {
  title?: string
  description?: string
  brand?: string
  color?: string
  size?: string
  weight?: string
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function getColorFamily(color: string): string {
  const value = color.toLowerCase()
  if (/multi[\s-]?colou?r/.test(value)) return 'multicolor'
  if (/red|burgundy|wine|crimson/.test(value)) return 'red'
  if (/orange|rust|copper/.test(value)) return 'orange'
  if (/yellow|gold/.test(value)) return 'yellow'
  if (/green|olive|sage|teal/.test(value)) return 'green'
  if (/blue|navy|aqua|turquoise/.test(value)) return 'blue'
  if (/purple|violet|lavender/.test(value)) return 'purple'
  if (/pink|rose|magenta/.test(value)) return 'pink'
  if (/brown|tan|beige|chocolate/.test(value)) return 'brown'
  if (/black/.test(value)) return 'black'
  if (/white|cream|ivory/.test(value)) return 'white_cream'
  if (/gray|grey|silver/.test(value)) return 'gray'
  if (/metallic/.test(value)) return 'metallic'
  if (/natural|undyed|ecru/.test(value)) return 'natural_undyed'

  return 'other_unclassified'
}

const yarnWeightLabels: Record<string, string> = {
  lace: '0',
  'super fine': '1',
  fine: '2',
  light: '3',
  dk: '3',
  'dk/light worsted': '3',
  medium: '4',
  worsted: '4',
  bulky: '5',
  'super bulky': '6',
  jumbo: '7',
}

function getYarnWeight(
  title: string,
  description: string,
  size: string,
): string {
  const text = `${title} ${description} ${size}`

  const labeledMatch = text.match(/weight category\s*:?\s*([0-7])\b/i)
  if (labeledMatch) return labeledMatch[1]

  const numberedMatch = text.match(
    /#\s*([0-7])\s*(?:lace|super fine|fine|light|medium|bulky|super bulky|jumbo)?/i,
  )
  if (numberedMatch) return numberedMatch[1]

  const sizeMatch = size.match(/\b([0-7])\s*-/)
  if (sizeMatch) return sizeMatch[1]

  const labels = Object.keys(yarnWeightLabels).sort(
    (a, b) => b.length - a.length,
  )

  for (const label of labels) {
    if (new RegExp(`\\b${label.replace('/', '\\/')}\\b`, 'i').test(text)) {
      return yarnWeightLabels[label]
    }
  }

  return ''
}

function getYarnPackageWeight(text: string): {
  weightSize: string
  weightUnit: string
} {
  const match = text.match(
    /(\d+(?:\.\d+)?)\s*(oz|ounces?|g|grams?)\s*(?:\/\s*\d+(?:\.\d+)?\s*(?:oz|ounces?|g|grams?))?/i,
  )

  if (!match) return { weightSize: '', weightUnit: '' }

  return {
    weightSize: match[1],
    weightUnit: /^(?:oz|ounces?)$/i.test(match[2]) ? 'oz' : 'g',
  }
}

function getYarnLength(text: string): {
  lengthValue: string
  lengthUnit: string
} {
  const match = text.match(
    /(\d+(?:\.\d+)?)\s*(yards?|yds?|meters?|metres?|m)\b/i,
  )

  if (!match) return { lengthValue: '', lengthUnit: '' }

  return {
    lengthValue: match[1],
    lengthUnit: /^(?:yards?|yds?)$/i.test(match[2]) ? 'yd' : 'm',
  }
}

function getYarnFibers(
  text: string,
): { fiberName: string; percentage: string }[] {
  const fiberPattern =
    /(\d+(?:\.\d+)?)\s*(?:%|percent)\s*(?:mercerized\s+)?(acrylic|cotton|polyester|wool|nylon|silk|linen|rayon|bamboo)/gi

  const fibers: { fiberName: string; percentage: string }[] = []
  let match: RegExpExecArray | null

  while ((match = fiberPattern.exec(text)) !== null) {
    fibers.push({
      fiberName:
        match[2].charAt(0).toUpperCase() + match[2].slice(1).toLowerCase(),
      percentage: match[1],
    })
  }

  if (fibers.length > 0) {
    return [
      ...new Map(fibers.map((fiber) => [fiber.fiberName, fiber])).values(),
    ]
  }

  const unpercentedMatch = text.match(
    /\b(acrylic|cotton|polyester|wool|nylon|silk|linen|rayon|bamboo)\b/i,
  )

  if (!unpercentedMatch) return []

  return [
    {
      fiberName:
        unpercentedMatch[1].charAt(0).toUpperCase() +
        unpercentedMatch[1].slice(1).toLowerCase(),
      percentage: '',
    },
  ]
}

function normalizeProduct(item: UpcItem, barcode: string) {
  const title = item.title?.trim() ?? ''
  const description = item.description?.trim() ?? ''
  const combined = `${title} ${description}`

  if (!title) return null

  // DMC Mouliné six-strand embroidery floss.
  const dmcMatch = title.match(
    /DMC\s+Mouline\s+117-(\d+)\s+Six-Strand Embroidery Thread\s+(.+?)\s+(\d+(?:\.\d+)?)-Yards/i,
  )

  if (dmcMatch) {
    const color = dmcMatch[2].trim()
    const length = dmcMatch[3]
    const fibers =
      /100\s*percent|100%/.test(description) && /cotton/i.test(description)
        ? [{ fiberName: 'Cotton', percentage: '100' }]
        : []

    return {
      barcode,
      productVariantId: null,
      category: 'embroidery_floss',
      productName: 'Mouline 117',
      brand: 'DMC',
      color,
      colorFamily: getColorFamily(color),
      colorNumber: dmcMatch[1],
      weightSize: '',
      weightUnit: '',
      yarnWeight: '',
      recommendedNeedleSize: '',
      recommendedHookSize: '',
      lengthValue: length,
      lengthUnit: 'yd',
      fibers,
    }
  }

  // Coats Dual Duty all-purpose sewing thread.
  const coatsMatch = title.match(
    /Coats\s+Dual Duty\s+All-Purpose Thread\s+(\d+(?:\.\d+)?)\s*(?:yd|yards?)-(.+)$/i,
  )

  if (coatsMatch) {
    const color = coatsMatch[2].trim()
    const fibers = /polyester/i.test(description)
      ? [{ fiberName: 'Polyester', percentage: '' }]
      : []

    return {
      barcode,
      productVariantId: null,
      category: 'sewing_thread',
      productName: 'Dual Duty All-Purpose Thread',
      brand: 'Coats & Clark',
      color,
      colorFamily: getColorFamily(color),
      colorNumber: '',
      weightSize: '',
      weightUnit: '',
      yarnWeight: '',
      recommendedNeedleSize: '',
      recommendedHookSize: '',
      lengthValue: coatsMatch[1],
      lengthUnit: 'yd',
      fibers,
    }
  }

  // Recognize other fiber products only when the title clearly identifies
  // one of the inventory categories. Leave uncertain details for the user.
  let category = ''

  if (/embroidery floss/i.test(combined)) {
    category = 'embroidery_floss'
  } else if (/crochet thread/i.test(combined)) {
    category = 'crochet_thread'
  } else if (/sewing thread|all-purpose thread/i.test(combined)) {
    category = 'sewing_thread'
  } else if (/\byarn\b/i.test(combined)) {
    category = 'yarn'
  }

  // Parse yarn products using title, description, and structured fields.
  if (category === 'yarn') {
    const yarnMatch = title.match(
      /^(?:Caron[®™]?\s+)?(.+?)\s+#\s*([0-7])\s+.*?\bYarn\s+(.+?)\s+(\d+(?:\.\d+)?)\s*(oz|ounces?|g|grams?)\s*\/\s*(?:\d+(?:\.\d+)?\s*)?g?\s+(\d+(?:\.\d+)?)\s*(yards?|yds?|meters?|metres?|m)\b/i,
    )

    const namedYarnMatch = title
      .replace(/^Lion Brand\s+Yarn\s+/i, '')
      .match(
        /^(?:Red Heart\s+)?(.+?)\s+(Lace|Super Fine|Fine|Light|Medium|Bulky|Super Bulky|Jumbo)(?:\s+\([0-7]\))?\s+(Acrylic|Cotton|Polyester|Wool|Nylon|Silk|Linen|Rayon|Bamboo)\s+(.+?)\s+Yarn(?:\s+(\d+(?:\.\d+)?)\s*(yards?|yds?|meters?|metres?|m))?$/i,
      )

    const cleanTitle = title
      .replace(/\uFFFD/g, '')
      .replace(/[®™]/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    // Prefer a recognizable craft brand in the title over a supplier name.
    let brand = item.brand?.trim() || ''

    if (/\bPatons\b/i.test(title)) {
      brand = 'Patons'
    } else if (/\bPremier(?: Yarns)?\b/i.test(title)) {
      brand = 'Premier Yarns'
    } else if (/^unknown$/i.test(brand)) {
      brand = ''
    }

    if (!brand) {
      if (/^Lion Brand\b/i.test(title)) brand = 'Lion Brand'
      else if (/^Red Heart\b/i.test(title)) brand = 'Red Heart'
      else if (/^Bernat\b/i.test(title)) brand = 'Bernat'
      else if (/^Caron\b/i.test(title)) brand = 'Caron'
    }

    // Extract product names from known title formats or clean generic titles.
    let productName = yarnMatch
      ? yarnMatch[1]
      : namedYarnMatch
        ? namedYarnMatch[1]
        : cleanTitle
            .replace(/^Spinrite\s+\S+\s+/i, '')
            .replace(
              /^(?:Patons|Premier(?: Yarns)?|Lion Brand|Red Heart|Bernat|Caron)\s+/i,
              '',
            )
            .replace(/\s+Yarn(?:\s*[-–]\s*.*|\s+.*)?$/i, '')
            .trim()

    productName = productName.replace(/[®™]/g, '').trim()

    // Prefer an explicit color in the title over generic API color values.
    const titleColor = yarnMatch
      ? yarnMatch[3].trim()
      : namedYarnMatch
        ? namedYarnMatch[4].trim()
        : cleanTitle.match(/\bYarn\s*[-–]\s*(.+)$/i)?.[1]?.trim() ||
          cleanTitle.match(/\bYarn\s+([A-Za-z][A-Za-z\s-]+)$/i)?.[1]?.trim() ||
          ''

    const structuredColor = item.color?.trim() || ''
    const color =
      titleColor ||
      (/^(other|unknown)$/i.test(structuredColor) ? '' : structuredColor)

    const yarnWeight = getYarnWeight(title, description, item.size || '')

    const packageWeight = getYarnPackageWeight(
      `${title} ${description} ${item.size || ''}`,
    )

    const length = getYarnLength(`${title} ${description}`)

    const fibers = getYarnFibers(`${description} ${title}`)

    const weightSize = yarnMatch ? yarnMatch[4] : packageWeight.weightSize

    const weightUnit = yarnMatch
      ? /^(?:oz|ounces?)$/i.test(yarnMatch[5])
        ? 'oz'
        : 'g'
      : packageWeight.weightUnit

    const lengthValue =
      yarnMatch?.[6] || namedYarnMatch?.[5] || length.lengthValue

    const lengthUnit = yarnMatch
      ? /^(?:yards?|yds?)$/i.test(yarnMatch[7])
        ? 'yd'
        : 'm'
      : namedYarnMatch?.[6]
        ? /^(?:yards?|yds?)$/i.test(namedYarnMatch[6])
          ? 'yd'
          : 'm'
        : length.lengthUnit

    return {
      barcode,
      productVariantId: null,
      category: 'yarn',
      productName,
      brand,
      color,
      colorFamily: getColorFamily(color),
      colorNumber: '',
      weightSize,
      weightUnit,
      yarnWeight,
      recommendedNeedleSize: '',
      recommendedHookSize: '',
      lengthValue,
      lengthUnit,
      fibers,
    }
  }

  return {
    barcode,
    productVariantId: null,
    category,
    productName: title,
    brand: item.brand?.trim() || '',
    color: item.color?.trim() || '',
    colorFamily: getColorFamily(item.color?.trim() || ''),
    colorNumber: '',
    weightSize: '',
    weightUnit: '',
    yarnWeight: '',
    recommendedNeedleSize: '',
    recommendedHookSize: '',
    lengthValue: '',
    lengthUnit: 'yd',
    fibers: [],
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const body = await req.json()
    const barcode =
      typeof body.barcode === 'string' ? body.barcode.replace(/\D/g, '') : ''

    if (!/^\d{8,14}$/.test(barcode)) {
      return jsonResponse({ error: 'Enter a valid UPC or EAN barcode.' }, 400)
    }

    const response = await fetch(
      `https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(barcode)}`,
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      },
    )

    if (response.status === 404) {
      return jsonResponse({ found: false })
    }

    if (response.status === 429) {
      return jsonResponse(
        {
          error:
            'The external barcode lookup has reached its request limit. Try again later.',
        },
        429,
      )
    }

    if (!response.ok) {
      console.error('UPCitemdb returned status:', response.status)
      return jsonResponse(
        { error: 'The external barcode service is temporarily unavailable.' },
        502,
      )
    }

    const result = await response.json()
    const item = result.items?.[0] as UpcItem | undefined

    if (!item) {
      return jsonResponse({ found: false })
    }

    const product = normalizeProduct(item, barcode)

    if (!product) {
      return jsonResponse({ found: false })
    }

    return jsonResponse({ found: true, product })
  } catch (error) {
    console.error('External barcode lookup failed:', error)
    return jsonResponse(
      { error: 'Unable to complete the external barcode lookup.' },
      500,
    )
  }
})
