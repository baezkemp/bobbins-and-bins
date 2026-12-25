const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

type UpcItem = {
  title?: string
  description?: string
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function getColorFamily(color: string): string {
  const value = color.toLowerCase()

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

  if (!category) return null

  return {
    barcode,
    productVariantId: null,
    category,
    productName: title,
    brand: '',
    color: '',
    colorFamily: 'other_unclassified',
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
