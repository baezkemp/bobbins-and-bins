import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../services/supabase'
import BottomNav from '../components/layout/BottomNav'
import Header from '../components/layout/Header'
import LoadingState from '../components/shared/LoadingState'
import SearchInput from '../components/shared/SearchInput'
import '../styles/MyStash.css'

type StashEntry = {
  id: string
  product_group_id: string | null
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
}

type ProductGroup = {
  id: string
  entries: StashEntry[]
  displayEntry: StashEntry
  quantitySummary: string
  dyeLotSummary: string
}

export type StashView = 'simple_list' | 'detailed_list' | 'card_view'
type SortOption =
  | 'recently_added'
  | 'oldest_added'
  | 'product_name'
  | 'brand'
  | 'category'
  | 'color'

type MyStashProps = {
  onBack: () => void
  onSettings: () => void
  notice: string
  onAddSupply: () => void
  onFind: () => void
  onEditSupply: (entryId: string) => void
  onViewSupply: (entryID: string) => void
  view: StashView
  onViewChange: (view: StashView) => void
}

type PendingGroupAction = {
  action: 'edit' | 'add' | 'delete'
  group: ProductGroup
}

const viewLabels: Record<StashView, string> = {
  simple_list: 'Simple List',
  detailed_list: 'Detailed List',
  card_view: 'Card View',
}

const sortLabels: Record<SortOption, string> = {
  recently_added: 'Recently Added',
  oldest_added: 'Oldest Added',
  product_name: 'Product Name',
  brand: 'Brand',
  category: 'Category',
  color: 'Color',
}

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

function titleCase(value: string) {
  return value
    .split(/[_\s-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function MyStash({
  onBack,
  onSettings,
  notice,
  onAddSupply,
  onEditSupply,
  onFind,
  onViewSupply,
  view,
  onViewChange,
}: MyStashProps) {
  const [entries, setEntries] = useState<StashEntry[]>([])
  const [fibers, setFibers] = useState<EntryFiber[]>([])
  const [enabledCategories, setEnabledCategories] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortOption>('recently_added')
  const [showFilters, setShowFilters] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [colorFamilyFilter, setColorFamilyFilter] = useState('')
  const [fiberFilter, setFiberFilter] = useState('')
  const [weightFilter, setWeightFilter] = useState('')
  const [storageFilter, setStorageFilter] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [entryToDelete, setEntryToDelete] = useState<StashEntry | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [entryToAddQuantity, setEntryToAddQuantity] =
    useState<StashEntry | null>(null)
  const [quantityToAdd, setQuantityToAdd] = useState('1')
  const [isAddingQuantity, setIsAddingQuantity] = useState(false)
  const [quantityError, setQuantityError] = useState('')
  const [pendingGroupAction, setPendingGroupAction] =
    useState<PendingGroupAction | null>(null)

  useEffect(() => {
    let active = true

    async function loadStash() {
      setIsLoading(true)
      setErrorMessage('')

      const { data: categoryData, error: categoryError } = await supabase
        .from('user_stash_categories')
        .select('category')

      if (categoryError) {
        if (active) {
          setErrorMessage(categoryError.message)
          setIsLoading(false)
        }
        return
      }

      const loadedCategories = (categoryData ?? []).map((item) => item.category)

      if (loadedCategories.length === 0) {
        if (active) {
          setErrorMessage(
            'We could not find your enabled supply categories. Please try again.',
          )
          setIsLoading(false)
        }
        return
      }

      const { data, error } = await supabase
        .from('stash_entries')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        if (active) {
          setErrorMessage(error.message)
          setIsLoading(false)
        }
        return
      }

      const loadedEntries = (data ?? []) as StashEntry[]
      let loadedFibers: EntryFiber[] = []

      if (loadedEntries.length > 0) {
        const entryIds = loadedEntries.map((entry) => entry.id)

        const { data: fiberData, error: fiberError } = await supabase
          .from('stash_entry_fibers')
          .select('stash_entry_id, fiber_name, percentage')
          .in('stash_entry_id', entryIds)

        if (fiberError) {
          console.error(
            'Could not load stash fiber details:',
            fiberError.message,
          )
        } else {
          loadedFibers = (fiberData ?? []) as EntryFiber[]
        }
      }

      if (active) {
        setEnabledCategories(loadedCategories)
        setEntries(loadedEntries)
        setFibers(loadedFibers)
        setIsLoading(false)
      }
    }

    void loadStash()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!entryToDelete) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isDeleting) {
        setEntryToDelete(null)
        setDeleteError('')
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [entryToDelete, isDeleting])

  const visibleEntries = useMemo(
    () => entries.filter((entry) => enabledCategories.includes(entry.category)),
    [entries, enabledCategories],
  )

  const visibleEntryIds = useMemo(
    () => new Set(visibleEntries.map((entry) => entry.id)),
    [visibleEntries],
  )

  const visibleFibers = useMemo(
    () => fibers.filter((fiber) => visibleEntryIds.has(fiber.stash_entry_id)),
    [fibers, visibleEntryIds],
  )

  const fibersByEntry = useMemo(() => {
    const grouped = new Map<string, EntryFiber[]>()

    for (const fiber of visibleFibers) {
      const current = grouped.get(fiber.stash_entry_id) ?? []
      current.push(fiber)
      grouped.set(fiber.stash_entry_id, current)
    }

    return grouped
  }, [visibleFibers])

  const categories = useMemo(
    () => [...enabledCategories].sort(),
    [enabledCategories],
  )

  const fiberNames = useMemo(
    () =>
      [
        ...new Set(
          visibleFibers.map((fiber) => fiber.fiber_name).filter(Boolean),
        ),
      ].sort(),
    [visibleFibers],
  )

  const weights = useMemo(
    () =>
      [
        ...new Set(
          visibleEntries
            .map((entry) =>
              entry.weight_size
                ? `${entry.weight_size}${entry.weight_unit ? ` ${entry.weight_unit}` : ''}`
                : '',
            )
            .filter(Boolean),
        ),
      ].sort(),
    [visibleEntries],
  )

  const storageLocations = useMemo(
    () =>
      [
        ...new Set(
          visibleEntries
            .map((entry) => entry.storage_location)
            .filter((location): location is string => Boolean(location)),
        ),
      ].sort(),
    [visibleEntries],
  )

  const filteredEntries = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    const filtered = visibleEntries.filter((entry) => {
      const entryFibers = fibersByEntry.get(entry.id) ?? []

      const colorFamilyLabel =
        colorFamilies.find((family) => family.value === entry.color_family)
          ?.label ?? ''

      const matchesSearch =
        !normalizedSearch ||
        [
          entry.category,
          entry.product_name,
          entry.brand,
          entry.color,
          colorFamilyLabel,
          entry.color_number,
          entry.barcode,
          entry.dye_lot,
          entry.storage_location,
          ...entryFibers.map((fiber) => fiber.fiber_name),
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(normalizedSearch),
          )

      const matchesCategory =
        !categoryFilter || entry.category === categoryFilter
      const matchesColorFamily =
        !colorFamilyFilter || entry.color_family === colorFamilyFilter
      const matchesFiber =
        !fiberFilter ||
        entryFibers.some(
          (fiber) =>
            fiber.fiber_name.toLowerCase() === fiberFilter.toLowerCase(),
        )

      const entryWeight = entry.weight_size
        ? `${entry.weight_size}${entry.weight_unit ? ` ${entry.weight_unit}` : ''}`
        : ''
      const matchesWeight = !weightFilter || entryWeight === weightFilter

      const matchesStorage =
        !storageFilter || entry.storage_location === storageFilter

      return (
        matchesSearch &&
        matchesCategory &&
        matchesColorFamily &&
        matchesFiber &&
        matchesWeight &&
        matchesStorage
      )
    })

    return filtered.sort((a, b) => {
      switch (sort) {
        case 'oldest_added':
          return (
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          )
        case 'product_name':
          return a.product_name.localeCompare(b.product_name)
        case 'brand':
          return (a.brand ?? '').localeCompare(b.brand ?? '')
        case 'category':
          return a.category.localeCompare(b.category)
        case 'color':
          return a.color.localeCompare(b.color)
        case 'recently_added':
        default:
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
      }
    })
  }, [
    visibleEntries,
    fibersByEntry,
    search,
    categoryFilter,
    colorFamilyFilter,
    fiberFilter,
    weightFilter,
    storageFilter,
    sort,
  ])

  const filteredGroups = useMemo(() => {
    const groups = new Map<string, StashEntry[]>()

    // Build each group from all visible inventory records.
    for (const entry of visibleEntries) {
      const groupId = entry.product_group_id ?? entry.id
      const current = groups.get(groupId) ?? []
      current.push(entry)
      groups.set(groupId, current)
    }

    // A group appears when at least one of its records matches
    // the current search and filters.
    const matchingGroupIds = new Set(
      filteredEntries.map((entry) => entry.product_group_id ?? entry.id),
    )

    const result: ProductGroup[] = []

    for (const [id, groupEntries] of groups) {
      if (!matchingGroupIds.has(id)) continue

      const sortedEntries = [...groupEntries].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )

      const displayEntry = sortedEntries[0]

      // Add quantities only when their units match.
      const quantities = new Map<string, { label: string; total: number }>()

      for (const entry of groupEntries) {
        const label = entry.quantity_unit?.trim() || 'units'
        const key = label.toLowerCase()
        const current = quantities.get(key)

        quantities.set(key, {
          label: current?.label ?? label,
          total: (current?.total ?? 0) + entry.quantity,
        })
      }

      const quantitySummary = [...quantities.values()]
        .map(({ label, total }) => {
          const displayLabel = total === 1 ? label.replace(/s$/i, '') : label

          return `${total} ${displayLabel}`
        })
        .join(' · ')

      // Summarize dye lots without treating unknown lots as identical
      // to a known lot.
      const knownLots = new Map<string, string>()
      let hasNotRecorded = false

      for (const entry of groupEntries) {
        const lot = entry.dye_lot?.trim().replace(/\s+/g, ' ')

        if (!lot) {
          hasNotRecorded = true
        } else {
          knownLots.set(lot.toLowerCase(), lot)
        }
      }

      let dyeLotSummary = 'Not Recorded'

      if (knownLots.size === 1 && !hasNotRecorded) {
        dyeLotSummary = [...knownLots.values()][0]
      } else if (knownLots.size > 0) {
        dyeLotSummary = 'Multiple dye lots'
      }

      result.push({
        id,
        entries: sortedEntries,
        displayEntry,
        quantitySummary,
        dyeLotSummary,
      })
    }

    return result.sort((a, b) => {
      const aEntry = a.displayEntry
      const bEntry = b.displayEntry

      switch (sort) {
        case 'oldest_added':
          return (
            Math.min(
              ...a.entries.map((entry) => Date.parse(entry.created_at)),
            ) -
            Math.min(...b.entries.map((entry) => Date.parse(entry.created_at)))
          )
        case 'product_name':
          return aEntry.product_name.localeCompare(bEntry.product_name)
        case 'brand':
          return (aEntry.brand ?? '').localeCompare(bEntry.brand ?? '')
        case 'category':
          return aEntry.category.localeCompare(bEntry.category)
        case 'color':
          return aEntry.color.localeCompare(bEntry.color)
        case 'recently_added':
        default:
          return Date.parse(bEntry.created_at) - Date.parse(aEntry.created_at)
      }
    })
  }, [visibleEntries, filteredEntries, sort])

  const hasActiveFilters = Boolean(
    categoryFilter ||
    colorFamilyFilter ||
    fiberFilter ||
    weightFilter ||
    storageFilter,
  )

  function clearFilters() {
    setCategoryFilter('')
    setColorFamilyFilter('')
    setFiberFilter('')
    setWeightFilter('')
    setStorageFilter('')
  }

  function clearSearchAndFilters() {
    setSearch('')
    clearFilters()
  }

  function fiberSummary(entryId: string) {
    const entryFibers = fibersByEntry.get(entryId) ?? []

    if (entryFibers.length === 0) return ''

    return entryFibers
      .map((fiber) =>
        fiber.percentage === null
          ? fiber.fiber_name
          : `${fiber.percentage}% ${fiber.fiber_name}`,
      )
      .join(' · ')
  }

  function quantityLabel(entry: StashEntry) {
    const label = entry.quantity_unit ?? 'units'
    const displayLabel = entry.quantity === 1 ? label.replace(/s$/i, '') : label

    return `${entry.quantity} ${displayLabel}`
  }

  function openDeleteConfirmation(entry: StashEntry) {
    setDeleteError('')
    setEntryToDelete(entry)
  }

  function closeDeleteConfirmation() {
    if (isDeleting) return

    setEntryToDelete(null)
    setDeleteError('')
  }

  async function confirmDelete() {
    if (!entryToDelete || isDeleting) return

    setIsDeleting(true)
    setDeleteError('')

    try {
      const { error } = await supabase
        .from('stash_entries')
        .delete()
        .eq('id', entryToDelete.id)
        .select('id')
        .single()

      if (error) throw error

      const deletedId = entryToDelete.id

      setEntries((current) => current.filter((entry) => entry.id !== deletedId))
      setFibers((current) =>
        current.filter((fiber) => fiber.stash_entry_id !== deletedId),
      )

      setEntryToDelete(null)
    } catch (error: unknown) {
      console.error('Could not delete stash entry:', error)

      let technicalMessage = ''

      if (error instanceof Error) {
        technicalMessage = error.message
      } else if (
        typeof error === 'object' &&
        error !== null &&
        'message' in error &&
        typeof error.message === 'string'
      ) {
        technicalMessage = error.message
      }

      const isNetworkError =
        !navigator.onLine ||
        /failed to fetch|networkerror|network request failed|fetch failed/i.test(
          technicalMessage,
        )

      const message = isNetworkError
        ? 'Your internet connection was interrupted. Reconnect and try deleting this supply again.'
        : technicalMessage || 'Please try again.'

      setDeleteError(message)
    } finally {
      setIsDeleting(false)
    }
  }

  function openAddQuantity(entry: StashEntry) {
    setQuantityToAdd('1')
    setQuantityError('')
    setEntryToAddQuantity(entry)
  }

  function closeAddQuantity() {
    if (isAddingQuantity) return

    setEntryToAddQuantity(null)
    setQuantityError('')
  }

  async function confirmAddQuantity() {
    if (!entryToAddQuantity || isAddingQuantity) return

    const amount = Number(quantityToAdd)

    if (!Number.isInteger(amount) || amount < 1) {
      setQuantityError('Enter a whole number of at least 1.')
      return
    }

    setIsAddingQuantity(true)
    setQuantityError('')

    const newQuantity = entryToAddQuantity.quantity + amount

    try {
      const { error } = await supabase
        .from('stash_entries')
        .update({ quantity: newQuantity })
        .eq('id', entryToAddQuantity.id)

      if (error) throw error

      setEntries((current) =>
        current.map((entry) =>
          entry.id === entryToAddQuantity.id
            ? { ...entry, quantity: newQuantity }
            : entry,
        ),
      )

      setEntryToAddQuantity(null)
    } catch (error: unknown) {
      console.error('Could not update supply quantity:', error)

      setQuantityError(
        error instanceof Error
          ? error.message
          : 'We could not update the quantity. Please try again.',
      )
    } finally {
      setIsAddingQuantity(false)
    }
  }

  function handleGroupAction(
    action: 'edit' | 'add' | 'delete',
    group: ProductGroup,
  ) {
    if (group.entries.length > 1) {
      setPendingGroupAction({ action, group })
      return
    }

    const entry = group.entries[0]

    if (action === 'edit') onEditSupply(entry.id)
    if (action === 'add') openAddQuantity(entry)
    if (action === 'delete') openDeleteConfirmation(entry)
  }

  function chooseGroupActionEntry(entry: StashEntry) {
    if (!pendingGroupAction) return

    const action = pendingGroupAction.action
    setPendingGroupAction(null)

    if (action === 'edit') onEditSupply(entry.id)
    if (action === 'add') openAddQuantity(entry)
    if (action === 'delete') openDeleteConfirmation(entry)
  }

  function renderEntryActions(entry: StashEntry) {
    return (
      <div className="stash-entry-actions">
        <button
          className="stash-entry-action stash-entry-action-edit"
          type="button"
          onClick={() => onEditSupply(entry.id)}
          aria-label={`Edit ${entry.product_name}`}
        >
          Edit
        </button>
        <button
          className="stash-entry-action stash-entry-action-add"
          type="button"
          onClick={() => openAddQuantity(entry)}
          aria-label={`Add quantity to ${entry.product_name}`}
        >
          Add Qty
        </button>
        <button
          className="stash-entry-action stash-entry-action-delete"
          type="button"
          onClick={() => openDeleteConfirmation(entry)}
          aria-label={`Delete ${entry.product_name}`}
        >
          Delete
        </button>
      </div>
    )
  }

  function renderGroupRecords(group: ProductGroup) {
    return (
      <div className="stash-group-records">
        {group.entries.map((entry) => (
          <div className="stash-group-record" key={entry.id}>
            <div className="stash-group-record-info">
              <strong>{quantityLabel(entry)}</strong>
              <span>Dye lot: {entry.dye_lot?.trim() || 'Not Recorded'}</span>
              {entry.storage_location && (
                <span>Storage: {entry.storage_location}</span>
              )}
            </div>
            {renderEntryActions(entry)}
          </div>
        ))}
      </div>
    )
  }

  function renderProductGroup(group: ProductGroup) {
    const entry = group.displayEntry

    const groupFiberSummaries = [
      ...new Set(
        group.entries.map((item) => fiberSummary(item.id)).filter(Boolean),
      ),
    ]

    const groupWeights = [
      ...new Set(
        group.entries
          .map((item) =>
            item.weight_size
              ? `${item.weight_size}${item.weight_unit ? ` ${item.weight_unit}` : ''}`
              : '',
          )
          .filter(Boolean),
      ),
    ]

    const groupLengths = [
      ...new Set(
        group.entries
          .map((item) =>
            item.length_value !== null && item.length_value !== undefined
              ? `${item.length_value}${item.length_unit ? ` ${item.length_unit}` : ''}`
              : '',
          )
          .filter(Boolean),
      ),
    ]

    const storageLocations = [
      ...new Set(
        group.entries
          .map((item) => item.storage_location)
          .filter((value): value is string => Boolean(value)),
      ),
    ]

    const groupDetails = (
      <>
        {groupFiberSummaries.map((summary) => (
          <p className="stash-entry-muted" key={summary}>
            {summary}
          </p>
        ))}
        {groupWeights.length > 0 && (
          <p className="stash-entry-muted">
            Weight: {groupWeights.join(' · ')}
          </p>
        )}
        {groupLengths.length > 0 && (
          <p className="stash-entry-muted">
            Length: {groupLengths.join(' · ')}
          </p>
        )}
        <p className="stash-entry-muted">Dye lot: {group.dyeLotSummary}</p>
        {storageLocations.length > 0 && (
          <p className="stash-entry-muted">
            Storage: {storageLocations.join(' · ')}
          </p>
        )}
      </>
    )

    if (view === 'card_view') {
      return (
        <article className="stash-card" key={group.id}>
          <div className="stash-card-color" aria-hidden="true" />
          <div className="stash-card-content">
            <button
              className="stash-entry-open stash-entry-open-card"
              type="button"
              onClick={() => onViewSupply(entry.id)}
              aria-label={`View details for ${entry.product_name}`}
            >
              <p className="stash-entry-category">
                {titleCase(entry.category)}
              </p>
              <h2>{entry.product_name}</h2>
              {entry.brand && (
                <p className="stash-entry-brand">{entry.brand}</p>
              )}
              <p className="stash-entry-color">{entry.color}</p>
              {entry.color_number && (
                <p className="stash-entry-muted">Color #{entry.color_number}</p>
              )}
            </button>

            {groupDetails}
            <p className="stash-entry-quantity">{group.quantitySummary}</p>
            {group.entries.length > 1
              ? renderGroupRecords(group)
              : renderEntryActions(entry)}
          </div>
        </article>
      )
    }

    if (view === 'simple_list') {
      return (
        <article className="stash-row stash-row-simple" key={group.id}>
          <p className="stash-entry-category">{titleCase(entry.category)}</p>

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
                <span className="stash-simple-brand">{entry.brand}</span>
              )}
            </span>
            <span className="stash-simple-color">{entry.color}</span>
            <span className="stash-simple-quantity">
              {group.quantitySummary}
            </span>
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <p className="stash-entry-muted">Dye lot: {group.dyeLotSummary}</p>

            <div className="stash-entry-actions">
              <button
                className="stash-entry-action stash-entry-action-edit"
                type="button"
                onClick={() => handleGroupAction('edit', group)}
              >
                Edit
              </button>
              <button
                className="stash-entry-action stash-entry-action-add"
                type="button"
                onClick={() => handleGroupAction('add', group)}
              >
                Add Qty
              </button>
              <button
                className="stash-entry-action stash-entry-action-delete"
                type="button"
                onClick={() => handleGroupAction('delete', group)}
              >
                Delete
              </button>
            </div>
          </div>
        </article>
      )
    }

    return (
      <article className="stash-row stash-row-detailed" key={group.id}>
        <div className="stash-row-main">
          <div className="stash-row-color" aria-hidden="true" />
          <div className="stash-row-copy">
            <button
              className="stash-entry-open"
              type="button"
              onClick={() => onViewSupply(entry.id)}
              aria-label={`View details for ${entry.product_name}`}
            >
              <p className="stash-entry-category">
                {titleCase(entry.category)}
              </p>
              <h2>{entry.product_name}</h2>
              {entry.brand && (
                <p className="stash-entry-brand">{entry.brand}</p>
              )}
              <p className="stash-entry-color">
                {entry.color}
                {entry.color_number ? ` · #${entry.color_number}` : ''}
              </p>
            </button>
            {groupDetails}
            <p className="stash-entry-quantity">{group.quantitySummary}</p>
            {group.entries.length > 1
              ? renderGroupRecords(group)
              : renderEntryActions(entry)}
          </div>
        </div>
      </article>
    )
  }

  return (
    <main className="stash-page">
      <div className="stash-shell">
        <Header onBack={onBack} backLabel="Home" onSettings={onSettings} />
        {notice && (
          <p className="dashboard-notice" role="status" aria-live="polite">
            {notice}
          </p>
        )}
        <section className="stash-heading">
          <div>
            <p className="stash-eyebrow">Your collection</p>
            <h1>My Stash</h1>
            <p className="stash-count">
              {
                new Set(
                  visibleEntries.map(
                    (entry) => entry.product_group_id ?? entry.id,
                  ),
                ).size
              }{' '}
              {new Set(
                visibleEntries.map(
                  (entry) => entry.product_group_id ?? entry.id,
                ),
              ).size === 1
                ? 'product'
                : 'products'}
              {visibleEntries.length === 1 ? 'entry' : 'entries'}
            </p>
          </div>
          <button
            className="stash-add-button"
            type="button"
            onClick={onAddSupply}
          >
            <span aria-hidden="true">＋</span> Grow My Stash
          </button>
        </section>

        <section className="stash-toolbar" aria-label="Stash tools">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search your stash..."
            ariaLabel="Search your stash"
          />

          <div className="stash-toolbar-controls">
            <button
              className={`stash-tool-button ${showFilters ? 'is-active' : ''}`}
              type="button"
              onClick={() => setShowFilters((visible) => !visible)}
              aria-expanded={showFilters}
            >
              <span aria-hidden="true">☷</span> Filter
              {hasActiveFilters && <span className="stash-filter-dot" />}
            </button>

            <label className="stash-sort-control">
              <span aria-hidden="true">↕</span>
              <span>Sort</span>
              <select
                aria-label="Sort stash"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
              >
                {Object.entries(sortLabels).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="stash-view-control">
              <span>View</span>
              <select
                aria-label="Stash view"
                value={view}
                onChange={(event) =>
                  onViewChange(event.target.value as StashView)
                }
              >
                {Object.entries(viewLabels).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {showFilters && (
          <section className="stash-filter-panel" aria-label="Filter stash">
            <div className="stash-filter-heading">
              <h2>Filter your stash</h2>
              <button type="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>

            <div className="stash-filter-grid">
              <label>
                Category
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                >
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option value={category} key={category}>
                      {titleCase(category)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Color Family
                <select
                  value={colorFamilyFilter}
                  onChange={(event) => setColorFamilyFilter(event.target.value)}
                >
                  <option value="">All color families</option>
                  {colorFamilies.map((family) => (
                    <option value={family.value} key={family.value}>
                      {family.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Material / Fiber
                <select
                  value={fiberFilter}
                  onChange={(event) => setFiberFilter(event.target.value)}
                >
                  <option value="">All materials</option>
                  {fiberNames.map((fiber) => (
                    <option value={fiber} key={fiber}>
                      {fiber}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Yarn Weight
                <select
                  value={weightFilter}
                  onChange={(event) => setWeightFilter(event.target.value)}
                >
                  <option value="">All weights</option>
                  {weights.map((weight) => (
                    <option value={weight} key={weight}>
                      {weight}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Storage Location
                <select
                  value={storageFilter}
                  onChange={(event) => setStorageFilter(event.target.value)}
                >
                  <option value="">All locations</option>
                  {storageLocations.map((location) => (
                    <option value={location} key={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>
        )}

        {isLoading ? (
          <LoadingState
            message="Gathering your stash..."
            className="stash-state"
            spinnerClassName="stash-spinner"
          />
        ) : errorMessage ? (
          <div className="stash-state stash-error" role="alert">
            <h2>We couldn't load your stash.</h2>
            <p>{errorMessage}</p>
            <button
              className="stash-secondary-button"
              type="button"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        ) : visibleEntries.length === 0 ? (
          <div className="stash-empty-state">
            <div className="stash-empty-art" aria-hidden="true">
              <span>✳</span>
              <span>◌</span>
              <span>✧</span>
            </div>
            <p className="stash-eyebrow">
              {entries.length > 0
                ? 'Your selected categories'
                : 'A fresh start'}
            </p>
            <h2>
              {entries.length > 0
                ? 'No supplies in your selected categories.'
                : 'Your stash is ready to grow.'}
            </h2>
            <p>
              {entries.length > 0
                ? 'Your supplies in other categories are still saved. You can turn those categories back on in Settings.'
                : 'Add your yarn, thread, and other supplies to keep everything together in one cozy place.'}
            </p>
            <div className="stash-empty-actions">
              <button
                className="stash-add-button"
                type="button"
                onClick={onAddSupply}
              >
                Grow My Stash
              </button>
              <button
                className="stash-secondary-button"
                type="button"
                onClick={onAddSupply}
              >
                Scan a Barcode
              </button>
            </div>
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="stash-no-results">
            <div className="stash-no-results-icon" aria-hidden="true">
              ⌕
            </div>
            <h2>No supplies found</h2>
            <p>
              We couldn't find anything matching that search or those filters.
              Your stash entries are still here.
            </p>
            <div className="stash-empty-actions">
              <button
                className="stash-secondary-button"
                type="button"
                onClick={clearSearchAndFilters}
              >
                Clear Search &amp; Filters
              </button>
              <button
                className="stash-text-button"
                type="button"
                onClick={() => setSearch('')}
              >
                Try Another Search
              </button>
            </div>
          </div>
        ) : (
          <section className="stash-results" aria-label="Your stash entries">
            <div className="stash-results-heading">
              <h2>Your supplies</h2>
              <span>{filteredGroups.length} shown</span>
            </div>
            <div className={`stash-entry-list stash-layout-${view}`}>
              {filteredGroups.map(renderProductGroup)}
            </div>
          </section>
        )}
      </div>

      {entryToAddQuantity && (
        <div className="stash-dialog-backdrop">
          <section
            className="stash-quantity-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="stash-quantity-title"
          >
            <h2 id="stash-quantity-title">Add Quantity</h2>

            <p className="stash-quantity-name">
              {entryToAddQuantity.product_name}
            </p>

            {entryToAddQuantity.dye_lot && (
              <p className="stash-quantity-dye-lot">
                Dye lot: {entryToAddQuantity.dye_lot}
              </p>
            )}

            <label className="stash-quantity-input-label">
              How many are you adding?
              <input
                type="number"
                min="1"
                step="1"
                value={quantityToAdd}
                onChange={(event) => setQuantityToAdd(event.target.value)}
                disabled={isAddingQuantity}
              />
            </label>

            <div className="stash-quantity-summary">
              <div className="stash-quantity-summary-card">
                <span>
                  <strong>Current quantity</strong>
                  <small>{entryToAddQuantity.quantity_unit ?? 'units'}</small>
                </span>
                <strong>{entryToAddQuantity.quantity}</strong>
              </div>

              <div className="stash-quantity-summary-card stash-quantity-summary-new">
                <span>
                  <strong>New quantity</strong>
                  <small>{entryToAddQuantity.quantity_unit ?? 'units'}</small>
                </span>
                <strong>
                  {entryToAddQuantity.quantity +
                    (Number.isInteger(Number(quantityToAdd)) &&
                    Number(quantityToAdd) > 0
                      ? Number(quantityToAdd)
                      : 0)}
                </strong>
              </div>
            </div>

            {quantityError && (
              <p className="stash-quantity-error" role="alert">
                {quantityError}
              </p>
            )}

            <div className="stash-delete-actions">
              <button
                className="stash-delete-cancel"
                type="button"
                onClick={closeAddQuantity}
                disabled={isAddingQuantity}
              >
                Cancel
              </button>

              <button
                className="stash-quantity-confirm"
                type="button"
                onClick={confirmAddQuantity}
                disabled={isAddingQuantity}
              >
                {isAddingQuantity ? 'Saving...' : 'Save Quantity'}
              </button>
            </div>
          </section>
        </div>
      )}

      {entryToDelete && (
        <div className="stash-dialog-backdrop">
          <section
            className="stash-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="stash-delete-title"
            aria-describedby="stash-delete-description"
          >
            <div className="stash-delete-icon" aria-hidden="true">
              !
            </div>
            <h2 id="stash-delete-title">Delete this supply?</h2>
            <p className="stash-delete-name">{entryToDelete.product_name}</p>
            <p id="stash-delete-description">
              This will permanently remove this entry from My Stash, including
              its associated photos, fiber details, and project links. This
              action cannot be undone.
            </p>

            {deleteError && (
              <p className="stash-delete-error" role="alert">
                We couldn't delete this supply. {deleteError}
              </p>
            )}

            <div className="stash-delete-actions">
              <button
                className="stash-delete-cancel"
                type="button"
                onClick={closeDeleteConfirmation}
                disabled={isDeleting}
                autoFocus
              >
                Cancel
              </button>
              <button
                className="stash-delete-confirm"
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Supply'}
              </button>
            </div>
          </section>
        </div>
      )}

      {pendingGroupAction && (
        <div className="stash-dialog-backdrop">
          <section
            className="stash-delete-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="stash-group-action-title"
          >
            <h2 id="stash-group-action-title">Which inventory record?</h2>

            <p>
              Choose the record you want to{' '}
              {pendingGroupAction.action === 'add'
                ? 'add quantity to'
                : pendingGroupAction.action === 'delete'
                  ? 'remove'
                  : 'edit'}
              .
            </p>

            <div className="stash-group-choice-list">
              {pendingGroupAction.group.entries.map((entry) => (
                <button
                  className="button button-secondary stash-group-choice"
                  type="button"
                  key={entry.id}
                  onClick={() => chooseGroupActionEntry(entry)}
                >
                  <strong>{quantityLabel(entry)}</strong>
                  <span>
                    Dye lot: {entry.dye_lot?.trim() || 'Not Recorded'}
                  </span>
                  {entry.storage_location && (
                    <span>Storage: {entry.storage_location}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="stash-delete-actions">
              <button
                className="stash-delete-cancel"
                type="button"
                onClick={() => setPendingGroupAction(null)}
              >
                Cancel
              </button>
            </div>
          </section>
        </div>
      )}

      <BottomNav
        activePage="stash"
        onOpenHome={onBack}
        onOpenStash={() => {}}
        onAdd={onAddSupply}
        onFind={onFind}
      />
    </main>
  )
}

export default MyStash
