import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../services/supabase'
import Header from '../components/layout/Header'
import '../styles/SupplyDetails.css'

type SupplyEntry = {
  id: string
  category: string
  product_name: string
  brand: string | null
  color: string
  color_family: string | null
  color_number: string | null
  barcode: string | null
  quantity: number
  quantity_unit: string | null
  weight_size: string | null
  weight_unit: string | null
  yarn_weight: string | null
  recommended_needle_size: string | null
  recommended_hook_size: string | null
  length_value: number | null
  length_unit: string | null
  dye_lot: string | null
  storage_location: string | null
  notes: string | null
  created_at: string
}

type EntryFiber = {
  stash_entry_id: string
  fiber_name: string
  percentage: number | null
  sort_order: number
}

interface SupplyDetailsProps {
  onBack: () => void
  onEdit: (entryId: string) => void
  onSettings: () => void
  notice: string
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

const yarnWeightLabels: Record<string, string> = {
  '0': '0 - Lace',
  '1': '1 - Super Fine',
  '2': '2 - Fine',
  '3': '3 - Light',
  '4': '4 - Medium',
  '5': '5 - Bulky',
  '6': '6 - Super Bulky',
  '7': '7 - Jumbo',
}

function SupplyDetails({
  onBack,
  onEdit,
  onSettings,
  notice,
}: SupplyDetailsProps) {
  const { entryId } = useParams<{ entryId: string }>()
  const [entry, setEntry] = useState<SupplyEntry | null>(null)
  const [fibers, setFibers] = useState<EntryFiber[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadSupply() {
      if (!entryId) {
        setErrorMessage('We could not identify this supply.')
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setErrorMessage('')

      const { data, error } = await supabase
        .from('stash_entries')
        .select('*')
        .eq('id', entryId)
        .single()

      if (error) {
        if (active) {
          setErrorMessage(
            "We couldn't load this supply. Please check your connection and try again.",
          )
          setIsLoading(false)
        }
        return
      }

      const { data: fiberData, error: fiberError } = await supabase
        .from('stash_entry_fibers')
        .select('stash_entry_id, fiber_name, percentage, sort_order')
        .eq('stash_entry_id', entryId)
        .order('sort_order', { ascending: true })

      if (fiberError) {
        if (active) {
          setErrorMessage(
            "We loaded the supply, but couldn't load its fiber details. Please try again.",
          )
          setIsLoading(false)
        }
        return
      }

      if (active) {
        setEntry(data as SupplyEntry)
        setFibers((fiberData ?? []) as EntryFiber[])
        setIsLoading(false)
      }
    }

    void loadSupply()

    return () => {
      active = false
    }
  }, [entryId])

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  function detail(label: string, value: string | null | undefined) {
    if (!value) return null

    return (
      <div className="supply-detail-field" key={label}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    )
  }

  if (isLoading) {
    return (
      <main className="supply-details-page">
        <div className="supply-details-shell">
          <Header onBack={onBack} backLabel="Back" onSettings={onSettings} />
          {notice && (
            <p className="dashboard-notice" role="status" aria-live="polite">
              {notice}
            </p>
          )}

          <p className="supply-details-status" role="status">
            Gathering your supply details...
          </p>
        </div>
      </main>
    )
  }

  if (errorMessage || !entry) {
    return (
      <main className="supply-details-page">
        <div className="supply-details-shell">
          <Header onBack={onBack} backLabel="Back" onSettings={onSettings} />
          {notice && (
            <p className="dashboard-notice" role="status" aria-live="polite">
              {notice}
            </p>
          )}
          <section className="supply-details-status" role="alert">
            <h1>We couldn't open this supply.</h1>
            <p>
              {errorMessage || 'Please return to your stash and try again.'}
            </p>
            <button
              className="supply-details-secondary"
              type="button"
              onClick={onBack}
            >
              Back to My Stash
            </button>
          </section>
        </div>
      </main>
    )
  }

  const fiberDescription = fibers.map((fiber) =>
    fiber.percentage === null
      ? fiber.fiber_name
      : `${fiber.percentage}% ${fiber.fiber_name}`,
  )

  return (
    <main className="supply-details-page">
      <div className="supply-details-shell">
        <Header onBack={onBack} backLabel="Back" onSettings={onSettings} />
        {notice && (
          <p className="dashboard-notice" role="status" aria-live="polite">
            {notice}
          </p>
        )}

        <section className="supply-details-heading">
          <div className="supply-details-color-mark" aria-hidden="true" />
          <div className="supply-details-title">
            <p className="supply-details-eyebrow">
              {categoryLabels[entry.category] ?? entry.category}
            </p>
            <h1>{entry.product_name}</h1>
            {entry.brand && (
              <p className="supply-details-brand-name">{entry.brand}</p>
            )}
          </div>
          <button
            className="supply-details-edit"
            type="button"
            onClick={() => onEdit(entry.id)}
          >
            Edit Supply
          </button>
        </section>

        <section className="supply-details-section">
          <h2>Product &amp; My Stash</h2>
          <div className="supply-details-grid">
            {detail('Color', entry.color)}
            {detail(
              'Color family',
              entry.color_family
                ? (colorFamilyLabels[entry.color_family] ?? entry.color_family)
                : null,
            )}
            {detail('Color number', entry.color_number)}
            {detail('Barcode', entry.barcode)}
            {detail(
              'Quantity',
              `${entry.quantity} ${entry.quantity_unit ?? 'units'}`,
            )}
            {detail('Dye lot', entry.dye_lot)}
            {detail('Storage location', entry.storage_location)}
            {detail('Added to stash', formatDate(entry.created_at))}
          </div>
        </section>

        <section className="supply-details-section">
          <h2>Specifications</h2>
          <div className="supply-details-grid">
            {detail(
              'Skein / Package Weight',
              entry.weight_size
                ? `${entry.weight_size}${entry.weight_unit ? ` ${entry.weight_unit}` : ''}`
                : null,
            )}
            {entry.category === 'yarn' &&
              detail(
                'Yarn Weight',
                entry.yarn_weight
                  ? (yarnWeightLabels[entry.yarn_weight] ?? entry.yarn_weight)
                  : null,
              )}
            {(entry.category === 'yarn' ||
              entry.category === 'crochet_thread') &&
              detail('Recommended Hook Size', entry.recommended_hook_size)}
            {entry.category === 'yarn' &&
              detail('Recommended Needle Size', entry.recommended_needle_size)}
            {detail(
              'Length',
              entry.length_value !== null
                ? `${entry.length_value}${entry.length_unit ? ` ${entry.length_unit}` : ''}`
                : null,
            )}
            {detail(
              'Fiber content',
              fiberDescription.length > 0 ? fiberDescription.join(' · ') : null,
            )}
          </div>
          {entry.weight_size === null &&
            entry.yarn_weight === null &&
            entry.recommended_needle_size === null &&
            entry.recommended_hook_size === null &&
            entry.length_value === null &&
            fiberDescription.length === 0 && (
              <p className="supply-details-empty">
                No additional specifications have been added yet.
              </p>
            )}
        </section>

        <section className="supply-details-section">
          <h2>My Notes &amp; Projects</h2>
          {entry.notes ? (
            <p className="supply-details-notes">{entry.notes}</p>
          ) : (
            <p className="supply-details-empty">
              No personal notes have been added yet.
            </p>
          )}
        </section>
      </div>
    </main>
  )
}

export default SupplyDetails
