import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import Header from '../components/layout/Header'
import '../styles/CatalogLookup.css'

export type CatalogProduct = {
  productVariantId: string | null
  source: 'shared' | 'external'
  category: string
  productName: string
  brand: string
  color: string
  colorFamily: string
  colorNumber: string
  weightSize: string
  weightUnit: string
  yarnWeight: string
  recommendedNeedleSize: string
  recommendedHookSize: string
  lengthValue: string
  lengthUnit: string
  fibers: { fiberName: string; percentage: string }[]
}

type CatalogLookupProps = {
  barcode: string
  onBack: () => void
  onSettings: () => void
  onUseProduct: (product: CatalogProduct) => void
  onEnterManually: () => void
}

type CatalogRow = {
  id: string
  color: string
  color_family: string
  color_number: string | null
  barcode: string
  products: {
    category: string
    brand: string | null
    product_name: string
    weight_size: string | number | null
    weight_unit: string | null
    yarn_weight: string | null
    recommended_needle_size: string | null
    recommended_hook_size: string | null
    length_value: string | number | null
    length_unit: string | null
    product_fibers: {
      fiber_name: string
      percentage: number | null
      sort_order: number
    }[]
  } | null
}

const categoryLabels: Record<string, string> = {
  yarn: 'Yarn',
  embroidery_floss: 'Embroidery Floss',
  crochet_thread: 'Crochet Thread',
  sewing_thread: 'Sewing Thread',
}

const colorFamilyLabels: Record<string, string> = {
  red: 'Red',
  orange: 'Orange',
  yellow: 'Yellow',
  green: 'Green',
  blue: 'Blue',
  purple: 'Purple',
  pink: 'Pink',
  brown: 'Brown',
  black: 'Black',
  white_cream: 'White / Cream',
  gray: 'Gray',
  metallic: 'Metallic',
  multicolor: 'Multicolor',
  natural_undyed: 'Natural / Undyed',
  other_unclassified: 'Other / Unclassified',
}

const yarnWeightOptions = [
  { value: '0', label: 'Lace (0)' },
  { value: '1', label: 'Super Fine (1)' },
  { value: '2', label: 'Fine (2)' },
  { value: '3', label: 'Light (3)' },
  { value: '4', label: 'Medium (4)' },
  { value: '5', label: 'Bulky (5)' },
  { value: '6', label: 'Super Bulky (6)' },
  { value: '7', label: 'Jumbo (7)' },
]

function CatalogLookup({
  barcode,
  onBack,
  onSettings,
  onUseProduct,
  onEnterManually,
}: CatalogLookupProps) {
  const [product, setProduct] = useState<CatalogProduct | null>(null)
  const [status, setStatus] = useState<
    'loading' | 'found' | 'not-found' | 'error'
  >(barcode.trim() ? 'loading' : 'not-found')

  useEffect(() => {
    let active = true

    async function findProduct() {
      setStatus('loading')
      setProduct(null)

      try {
        const { data, error } = await supabase
          .from('product_variants')
          .select(
            `
            id,
            color,
            color_family,
            color_number,
            barcode,
            products (
              category,
              brand,
              product_name,
              weight_size,
              weight_unit,
              yarn_weight,
              recommended_needle_size,
              recommended_hook_size,
              length_value,
              length_unit,
              product_fibers (
                fiber_name,
                percentage,
                sort_order
              )
            )
          `,
          )
          .eq('barcode', barcode)
          .maybeSingle()

        if (error) throw error
        if (!active) return

        if (!data) {
          const { data: externalData, error: externalError } =
            await supabase.functions.invoke('lookup-barcode', {
              body: { barcode },
            })

          if (externalError) throw externalError
          if (!active) return

          if (externalData?.found && externalData.product) {
            setProduct({
              ...externalData.product,
              source: 'external',
            } as CatalogProduct)
            setStatus('found')
            return
          }

          setStatus('not-found')
          return
        }

        const row = data as unknown as CatalogRow
        const catalogProduct = row.products

        if (!catalogProduct) {
          setStatus('not-found')
          return
        }

        const fibers = [...(catalogProduct.product_fibers ?? [])]
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((fiber) => ({
            fiberName: fiber.fiber_name,
            percentage:
              fiber.percentage === null ? '' : String(fiber.percentage),
          }))

        setProduct({
          productVariantId: row.id,
          source: 'shared',
          category: catalogProduct.category,
          productName: catalogProduct.product_name,
          brand: catalogProduct.brand ?? '',
          color: row.color,
          colorFamily: row.color_family,
          colorNumber: row.color_number ?? '',
          weightSize:
            catalogProduct.weight_size === null
              ? ''
              : String(catalogProduct.weight_size),
          weightUnit: catalogProduct.weight_unit ?? '',
          yarnWeight: catalogProduct.yarn_weight ?? '',
          recommendedNeedleSize: catalogProduct.recommended_needle_size ?? '',
          recommendedHookSize: catalogProduct.recommended_hook_size ?? '',
          lengthValue:
            catalogProduct.length_value === null
              ? ''
              : String(catalogProduct.length_value),
          lengthUnit: catalogProduct.length_unit ?? 'yd',
          fibers,
        })
        setStatus('found')
      } catch (error) {
        console.error('Catalog barcode lookup failed:', error)
        if (active) setStatus('error')
      }
    }

    if (barcode.trim()) {
      void findProduct()
    }

    return () => {
      active = false
    }
  }, [barcode])

  return (
    <main className="catalog-lookup-page">
      <div className="catalog-lookup-shell">
        <Header onBack={onBack} backLabel="Back" onSettings={onSettings} />

        <section className="catalog-lookup-content">
          <p className="catalog-lookup-eyebrow">Barcode lookup</p>
          <h1>Looking up your product</h1>
          <p className="catalog-lookup-barcode">
            Barcode: <strong>{barcode || 'Not provided'}</strong>
          </p>

          {status === 'loading' && (
            <p role="status">Looking up your product...</p>
          )}

          {status === 'error' && (
            <div className="catalog-lookup-message" role="alert">
              <p>We couldn't check the catalog right now. Please try again.</p>
              <button
                className="button button-primary"
                type="button"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={onEnterManually}
              >
                Enter Product Manually
              </button>
            </div>
          )}

          {status === 'not-found' && (
            <div className="catalog-lookup-message">
              <h2>We couldn't identify this product</h2>
              <p>
                We couldn't find a match for this barcode. You can enter the
                product details manually, and the barcode will be carried into
                your new stash entry.
              </p>
              <button
                className="button button-primary"
                type="button"
                onClick={onEnterManually}
              >
                Enter Product Manually
              </button>
            </div>
          )}

          {status === 'found' && product && (
            <div className="catalog-product-card">
              <p className="catalog-product-match">
                {product.source === 'external'
                  ? 'Possible product match'
                  : 'Product found!'}
              </p>
              {product.source === 'external' && (
                <p className="catalog-lookup-help">
                  Product information provided by an external database. Please
                  review these details before continuing.
                </p>
              )}
              <h2>{product.productName}</h2>
              {product.brand && <p>{product.brand}</p>}

              <dl>
                <div>
                  <dt>Category</dt>
                  <dd>
                    {categoryLabels[product.category] ?? product.category}
                  </dd>
                </div>
                <div>
                  <dt>Color</dt>
                  <dd>{product.color}</dd>
                </div>

                <div>
                  <dt>Color family</dt>
                  <dd>
                    {colorFamilyLabels[product.colorFamily] ??
                      'Other / Unclassified'}
                  </dd>
                </div>

                {product.colorNumber && (
                  <div>
                    <dt>Color number</dt>
                    <dd>{product.colorNumber}</dd>
                  </div>
                )}
                {product.weightSize && (
                  <div>
                    <dt>Weight</dt>
                    <dd>
                      {product.weightSize} {product.weightUnit}
                    </dd>
                  </div>
                )}
                {product.category === 'yarn' && product.yarnWeight && (
                  <div className="catalog-lookup-detail">
                    <span>Yarn Weight</span>
                    <strong>
                      {yarnWeightOptions.find(
                        (option) => option.value === product.yarnWeight,
                      )?.label ?? product.yarnWeight}
                    </strong>
                  </div>
                )}
                {product.lengthValue && (
                  <div>
                    <dt>Length</dt>
                    <dd>
                      {product.lengthValue} {product.lengthUnit}
                    </dd>
                  </div>
                )}
                {product.fibers.length > 0 && (
                  <div>
                    <dt>Fiber content</dt>
                    <dd>
                      {product.fibers
                        .map(
                          (fiber) =>
                            `${fiber.fiberName}${fiber.percentage ? ` ${fiber.percentage}%` : ''}`,
                        )
                        .join(', ')}
                    </dd>
                  </div>
                )}
              </dl>

              <p className="catalog-lookup-help">
                Check these details, then continue to add your quantity, dye
                lot, and storage information.
              </p>
              <button
                className="button button-primary"
                type="button"
                onClick={() => onUseProduct(product)}
              >
                Use This Product
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={onEnterManually}
              >
                Enter Details Manually
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default CatalogLookup
