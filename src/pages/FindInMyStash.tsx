import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../services/supabase'
import BottomNav from '../components/layout/BottomNav'
import Header from '../components/layout/Header'
import LoadingState from '../components/shared/LoadingState'
import SearchInput from '../components/shared/SearchInput'
import '../styles/FindInMyStash.css'

type StashEntry = {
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
  dye_lot: string | null
  storage_location: string | null
}

type FindInMyStashProps = {
  onBack: () => void
  onSettings: () => void
  notice: string
  onAddSupply: () => void
  onOpenStash: () => void
  onViewSupply: (entryId: string) => void
}

const categories = [
  { value: 'yarn', label: 'Yarn' },
  { value: 'embroidery_floss', label: 'Embroidery Floss' },
  { value: 'crochet_thread', label: 'Crochet Thread' },
  { value: 'sewing_thread', label: 'Sewing Thread' },
]

const colorFamilies = [
  { value: 'red', label: 'Red' },
  { value: 'orange', label: 'Orange' },
  { value: 'yellow', label: 'Yellow' },
  { value: 'green', label: 'Green' },
  { value: 'blue', label: 'Blue' },
  { value: 'purple', label: 'Purple' },
  { value: 'pink', label: 'Pink' },
  { value: 'brown', label: 'Brown' },
  { value: 'black', label: 'Black' },
  { value: 'white_cream', label: 'White / Cream' },
  { value: 'gray', label: 'Gray' },
  { value: 'metallic', label: 'Metallic' },
  { value: 'multicolor', label: 'Multicolor' },
  { value: 'natural_undyed', label: 'Natural / Undyed' },
  { value: 'other_unclassified', label: 'Other / Unclassified' },
]

function FindInMyStash({
  onBack,
  onSettings,
  notice,
  onAddSupply,
  onOpenStash,
  onViewSupply,
}: FindInMyStashProps) {
  const [searchParams, setSearchParams] = useSearchParams()

  const initialSearch = searchParams.get('q') ?? ''
  const initialCategory = searchParams.get('category') ?? ''

  const [search, setSearch] = useState(initialSearch)
  const [category, setCategory] = useState(initialCategory)
  const [submittedSearch, setSubmittedSearch] = useState(initialSearch)
  const [submittedCategory, setSubmittedCategory] = useState(initialCategory)
  const [hasSearched, setHasSearched] = useState(
    Boolean(initialSearch || initialCategory),
  )

  const [entries, setEntries] = useState<StashEntry[]>([])
  const [enabledCategories, setEnabledCategories] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadEntries() {
      setIsLoading(true)
      setErrorMessage('')

      const { data, error } = await supabase
        .from('stash_entries')
        .select(
          'id, category, product_name, brand, color, color_family, color_number, barcode, quantity, quantity_unit, dye_lot, storage_location',
        )
        .order('created_at', { ascending: false })

      const { data: categoryData, error: categoryError } = await supabase
        .from('user_stash_categories')
        .select('category')

      if (!active) return

      if (error || categoryError) {
        setErrorMessage(
          error?.message ?? categoryError?.message ?? 'Something went wrong.',
        )
      } else {
        setEntries((data ?? []) as StashEntry[])
        setEnabledCategories((categoryData ?? []).map((item) => item.category))
      }

      setIsLoading(false)
    }

    void loadEntries()

    return () => {
      active = false
    }
  }, [])

  const results = useMemo(() => {
    if (!hasSearched) return []

    const normalizedSearch = submittedSearch.trim().toLowerCase()

    return entries.filter((entry) => {
      const matchesCategory =
        !submittedCategory || entry.category === submittedCategory

      const colorFamilyLabel =
        colorFamilies.find((family) => family.value === entry.color_family)
          ?.label ?? ''

      const searchableValues = [
        entry.brand,
        entry.product_name,
        entry.color,
        entry.color_family,
        colorFamilyLabel,
        entry.color_number,
        entry.dye_lot,
        entry.barcode,
        entry.storage_location,
      ]

      const matchesSearch =
        !normalizedSearch ||
        searchableValues.some((value) =>
          value?.toLowerCase().includes(normalizedSearch),
        )

      return matchesCategory && matchesSearch
    })
  }, [entries, hasSearched, submittedCategory, submittedSearch])

  function handleFind(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextSearch = search.trim()
    setSubmittedSearch(nextSearch)
    setSubmittedCategory(category)
    setHasSearched(true)

    const nextParams = new URLSearchParams()

    if (nextSearch) nextParams.set('q', nextSearch)
    if (category) nextParams.set('category', category)

    setSearchParams(nextParams, { replace: true })
  }

  function clearSearch() {
    setSearch('')
    setCategory('')
    setSubmittedSearch('')
    setSubmittedCategory('')
    setHasSearched(false)
    setSearchParams({}, { replace: true })
  }

  function quantityLabel(entry: StashEntry) {
    return `${entry.quantity} ${entry.quantity_unit ?? 'units'}`
  }

  return (
    <main className="find-page">
      <div className="find-shell">
        <Header onBack={onBack} backLabel="Home" onSettings={onSettings} />
        {notice && (
          <p className="dashboard-notice" role="status" aria-live="polite">
            {notice}
          </p>
        )}

        <section className="find-heading">
          <p className="find-eyebrow">A quick stash check</p>
          <h1>Find in My Stash</h1>
          <p>Search your supplies.</p>
        </section>

        <form className="find-form" onSubmit={handleFind}>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search brand, product, color, dye lot or barcode..."
            ariaLabel="Search your stash"
          />

          <label className="find-category">
            <span>Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option value={item.value} key={item.value}>
                  {enabledCategories.includes(item.value)
                    ? item.label
                    : `${item.label} (Hidden)`}
                </option>
              ))}
            </select>
          </label>

          <p className="find-category-help">
            Hidden categories are still searchable here, even though they don't
            appear in My Stash.
          </p>

          <button className="find-submit-button" type="submit">
            Find It!
          </button>
        </form>

        {isLoading ? (
          <LoadingState
            message="Getting your supplies ready..."
            className="find-state"
            spinnerClassName="find-spinner"
          />
        ) : errorMessage ? (
          <div className="find-state find-error" role="alert">
            <h2>We couldn't search your stash.</h2>
            <p>{errorMessage}</p>
            <button
              className="find-secondary-button"
              type="button"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        ) : hasSearched && results.length === 0 ? (
          <section className="find-empty-state">
            <div className="find-empty-basket" aria-hidden="true">
              🧺
            </div>
            <h2>No supplies found</h2>
            <p>
              We couldn't find anything matching your search. Your supplies are
              still safely in your stash.
            </p>
            <button
              className="find-secondary-button"
              type="button"
              onClick={clearSearch}
            >
              Clear Search &amp; Filters
            </button>
            <p className="find-try-again">
              Try another search or check a different category.
            </p>
          </section>
        ) : hasSearched ? (
          <section className="find-results" aria-label="Search results">
            <div className="find-results-heading">
              <h2>Here's what you have</h2>
              <span>
                {results.length} {results.length === 1 ? 'match' : 'matches'}
              </span>
            </div>

            <div className="stash-entry-list stash-layout-simple_list">
              {results.map((entry) => (
                <article className="stash-row stash-row-simple" key={entry.id}>
                  <div className="stash-simple-topline">
                    <p className="stash-entry-category">
                      {categories.find((item) => item.value === entry.category)
                        ?.label ?? entry.category}
                    </p>
                  </div>

                  <button
                    className="stash-simple-details stash-entry-open"
                    type="button"
                    onClick={() => onViewSupply(entry.id)}
                    aria-label={`View details for ${entry.product_name}`}
                  >
                    <span className="stash-simple-product">
                      <span className="stash-simple-product-name">
                        {entry.product_name}
                      </span>

                      {entry.brand && (
                        <span className="stash-simple-brand">
                          {entry.brand}
                        </span>
                      )}
                    </span>

                    <span className="stash-simple-color">{entry.color}</span>

                    <span className="stash-simple-quantity">
                      {quantityLabel(entry)}
                    </span>
                  </button>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="find-prompt">
            <span aria-hidden="true">⌕</span>
            <p>Search your stash to find a supply.</p>
          </section>
        )}
      </div>

      <BottomNav
        activePage="find"
        onOpenHome={onBack}
        onOpenStash={onOpenStash}
        onAdd={onAddSupply}
        onFind={() => {}}
      />
    </main>
  )
}

export default FindInMyStash
