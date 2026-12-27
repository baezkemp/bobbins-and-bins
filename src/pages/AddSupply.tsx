import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../services/supabase'
import {
  isPotentialProductMatch,
  type ProductIdentity,
} from '../utils/productMatching'
import Header from '../components/layout/Header'
import type { CatalogProduct } from './CatalogLookup'
import '../styles/AddSupply.css'

interface AddSupplyProps {
  onBack: () => void
  onSaved: () => void
  onSettings: () => void
  notice?: string
  entryId?: string
  initialBarcode?: string
  initialCatalogProduct?: CatalogProduct
}

type FiberInput = {
  id: number
  name: string
  customName: string
  percentage: string
}

type StoredFiber = {
  stash_entry_id: string
  fiber_name: string
  percentage: number | null
  sort_order: number
}

type UserProduct = ProductIdentity & {
  id: string
}

type MatchingInventoryEntry = {
  id: string
  product_group_id: string
  dye_lot: string | null
  quantity: number
  quantity_unit: string | null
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

const fiberOptions = [
  'Acrylic',
  'Alpaca',
  'Angora',
  'Bamboo',
  'Cashmere',
  'Cotton',
  'Linen / Flax',
  'Mohair',
  'Nylon / Polyamide',
  'Polyester',
  'Rayon',
  'Silk',
  'Wool',
  'Other',
]

const quantityUnits = [
  'units',
  'skeins',
  'balls',
  'hanks',
  'cones',
  'spools',
  'bobbins',
]

const weightUnits = ['oz', 'g', 'lb', 'kg']

const lengthUnits = ['yd', 'm', 'ft']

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

function AddSupply({
  onBack,
  onSaved,
  onSettings,
  notice,
  entryId,
  initialBarcode = '',
  initialCatalogProduct,
}: AddSupplyProps) {
  const isEditing = Boolean(entryId)

  const [category, setCategory] = useState(
    initialCatalogProduct?.category ?? '',
  )
  const [productName, setProductName] = useState(
    initialCatalogProduct?.productName ?? '',
  )
  const [brand, setBrand] = useState(initialCatalogProduct?.brand ?? '')
  const [color, setColor] = useState(initialCatalogProduct?.color ?? '')
  const [colorFamily, setColorFamily] = useState(
    initialCatalogProduct?.colorFamily ?? 'other_unclassified',
  )
  const [colorNumber, setColorNumber] = useState(
    initialCatalogProduct?.colorNumber ?? '',
  )
  const [barcode, setBarcode] = useState(initialBarcode ?? '')
  const [productVariantId] = useState<string | null>(
    initialCatalogProduct?.productVariantId ?? null,
  )
  const [quantity, setQuantity] = useState('1')
  const [quantityUnit, setQuantityUnit] = useState('units')
  const [weightSize, setWeightSize] = useState(
    initialCatalogProduct?.weightSize ?? '',
  )
  const [yarnWeight, setYarnWeight] = useState(
    initialCatalogProduct?.yarnWeight ?? '',
  )
  const [recommendedNeedleSize, setRecommendedNeedleSize] = useState(
    initialCatalogProduct?.recommendedNeedleSize ?? '',
  )
  const [recommendedHookSize, setRecommendedHookSize] = useState(
    initialCatalogProduct?.recommendedHookSize ?? '',
  )
  const [weightUnit, setWeightUnit] = useState(
    initialCatalogProduct?.weightUnit ?? '',
  )
  const [lengthValue, setLengthValue] = useState(
    initialCatalogProduct?.lengthValue ?? '',
  )
  const [lengthUnit, setLengthUnit] = useState(
    initialCatalogProduct?.lengthUnit ?? 'yd',
  )
  const [dyeLot, setDyeLot] = useState('')
  const [storageLocation, setStorageLocation] = useState('')
  const [notes, setNotes] = useState('')

  const initialFibers = initialCatalogProduct?.fibers ?? []

  const [fibers, setFibers] = useState<FiberInput[]>(
    initialFibers.map((fiber, index) => ({
      id: index + 1,
      name:
        fiberOptions.includes(fiber.fiberName) && fiber.fiberName !== 'Other'
          ? fiber.fiberName
          : 'Other',
      customName: fiberOptions.includes(fiber.fiberName) ? '' : fiber.fiberName,
      percentage: fiber.percentage,
    })),
  )

  const [originalFiberRows, setOriginalFiberRows] = useState<StoredFiber[]>([])
  const [nextFiberId, setNextFiberId] = useState(initialFibers.length + 1)

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [submitToCatalog, setSubmitToCatalog] = useState(false)
  const [isLoadingEntry, setIsLoadingEntry] = useState(Boolean(entryId))
  const [hasEntryLoadError, setHasEntryLoadError] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [enabledCategories, setEnabledCategories] = useState<string[]>([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [categoryLoadError, setCategoryLoadError] = useState('')
  const [duplicateMatches, setDuplicateMatches] = useState<UserProduct[]>([])
  const [showDuplicatePrompt, setShowDuplicatePrompt] = useState(false)
  const [pendingEntryValues, setPendingEntryValues] = useState<{
    category: string
    product_name: string
    product_variant_id?: string | null
    brand: string | null
    color: string
    color_family: string
    color_number: string | null
    barcode: string | null
    quantity: number
    quantity_unit: string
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
  } | null>(null)

  const [matchingInventoryEntries, setMatchingInventoryEntries] = useState<
    MatchingInventoryEntry[]
  >([])
  const [selectedProductGroupId, setSelectedProductGroupId] = useState('')
  const [selectedInventoryEntryId, setSelectedInventoryEntryId] = useState('')

  useEffect(() => {
    if (!entryId) {
      return
    }

    let active = true

    async function loadEntry() {
      setIsLoadingEntry(true)
      setHasEntryLoadError(false)
      setErrorMessage('')
      if (!entryId) return

      const currentEntryId = entryId

      try {
        const { data: entry, error: entryError } = await supabase
          .from('stash_entries')
          .select('*')
          .eq('id', currentEntryId)
          .single()

        if (entryError) throw entryError

        const { data: fiberData, error: fiberError } = await supabase
          .from('stash_entry_fibers')
          .select('stash_entry_id, fiber_name, percentage, sort_order')
          .eq('stash_entry_id', currentEntryId)
          .order('sort_order', { ascending: true })

        if (fiberError) throw fiberError

        if (!active) return

        setCategory(entry.category ?? '')
        setProductName(entry.product_name ?? '')
        setBrand(entry.brand ?? '')
        setColor(entry.color ?? '')
        setColorFamily(entry.color_family ?? 'other_unclassified')
        setColorNumber(entry.color_number ?? '')
        setBarcode(entry.barcode ?? '')
        setQuantity(String(entry.quantity ?? 1))
        setQuantityUnit(entry.quantity_unit ?? 'units')
        setWeightSize(entry.weight_size ?? '')
        setWeightUnit(entry.weight_unit ?? '')
        setYarnWeight(entry.yarn_weight ?? '')
        setRecommendedNeedleSize(entry.recommended_needle_size ?? '')
        setRecommendedHookSize(entry.recommended_hook_size ?? '')
        setLengthValue(
          entry.length_value === null || entry.length_value === undefined
            ? ''
            : String(entry.length_value),
        )
        setLengthUnit(entry.length_unit ?? 'yd')
        setDyeLot(entry.dye_lot ?? '')
        setStorageLocation(entry.storage_location ?? '')
        setNotes(entry.notes ?? '')

        const savedFibers = (fiberData ?? []) as StoredFiber[]
        setOriginalFiberRows(savedFibers)
        setFibers(
          savedFibers.map((fiber, index) => ({
            id: index + 1,
            name:
              fiberOptions.includes(fiber.fiber_name) &&
              fiber.fiber_name !== 'Other'
                ? fiber.fiber_name
                : 'Other',
            customName: fiberOptions.includes(fiber.fiber_name)
              ? ''
              : fiber.fiber_name,
            percentage:
              fiber.percentage === null ? '' : String(fiber.percentage),
          })),
        )
        setNextFiberId(savedFibers.length + 1)
      } catch (error) {
        console.error('Could not load supply for editing:', error)
        if (active) {
          setHasEntryLoadError(true)
          setErrorMessage(
            "We couldn't load this supply. Please check your internet connection and try again.",
          )
        }
      } finally {
        if (active) setIsLoadingEntry(false)
      }
    }

    void loadEntry()

    return () => {
      active = false
    }
  }, [entryId, loadAttempt])

  useEffect(() => {
    let active = true

    async function loadEnabledCategories() {
      setIsLoadingCategories(true)
      setCategoryLoadError('')

      try {
        const { data: userData, error: userError } =
          await supabase.auth.getUser()

        if (userError) throw userError

        if (!userData.user) {
          throw new Error('Please sign in to manage your supplies.')
        }

        const { data, error } = await supabase
          .from('user_stash_categories')
          .select('category')
          .eq('user_id', userData.user.id)

        if (error) throw error

        if (active) {
          setEnabledCategories((data ?? []).map((item) => item.category))
        }
      } catch (error) {
        console.error('Could not load enabled categories:', error)

        if (active) {
          setCategoryLoadError(
            'We could not load your category preferences. Please try again.',
          )
        }
      } finally {
        if (active) setIsLoadingCategories(false)
      }
    }

    void loadEnabledCategories()

    return () => {
      active = false
    }
  }, [])

  function clearError(field: string) {
    setErrors((current) => {
      const updated = { ...current }
      delete updated[field]
      return updated
    })
  }

  function addFiber() {
    setFibers((current) => [
      ...current,
      { id: nextFiberId, name: '', customName: '', percentage: '' },
    ])
    setNextFiberId((current) => current + 1)
  }

  function updateFiber(
    id: number,
    field: 'name' | 'customName' | 'percentage',
    value: string,
  ) {
    setFibers((current) =>
      current.map((fiber) =>
        fiber.id === id ? { ...fiber, [field]: value } : fiber,
      ),
    )
    clearError(`fiber-${id}`)
  }

  function removeFiber(id: number) {
    setFibers((current) => current.filter((fiber) => fiber.id !== id))
    clearError(`fiber-${id}`)
  }

  function validateForm() {
    const nextErrors: Record<string, string> = {}

    if (!category) nextErrors.category = 'Choose a category.'
    if (!productName.trim()) {
      nextErrors.productName = 'Enter a product name.'
    }
    if (!color.trim()) nextErrors.color = 'Enter a color.'

    const quantityNumber = Number(quantity)
    if (
      !quantity.trim() ||
      !Number.isInteger(quantityNumber) ||
      quantityNumber < 1
    ) {
      nextErrors.quantity = 'Quantity must be a whole number of at least 1.'
    }

    if (lengthValue.trim()) {
      const parsedLength = Number(lengthValue)
      if (!Number.isFinite(parsedLength) || parsedLength <= 0) {
        nextErrors.lengthValue = 'Enter a length greater than zero.'
      }
    }

    for (const fiber of fibers) {
      const hasName =
        fiber.name === 'Other'
          ? Boolean(fiber.customName.trim())
          : Boolean(fiber.name.trim())
      const hasPercentage = Boolean(fiber.percentage.trim())

      if (fiber.name === 'Other' && !hasName) {
        nextErrors[`fiber-${fiber.id}`] = 'Enter a custom material name.'
      }

      if (hasPercentage && !hasName) {
        nextErrors[`fiber-${fiber.id}`] =
          'Enter a fiber name for this percentage.'
      }

      if (hasPercentage) {
        const percentage = Number(fiber.percentage)
        if (
          !Number.isFinite(percentage) ||
          percentage < 0 ||
          percentage > 100
        ) {
          nextErrors[`fiber-${fiber.id}`] =
            'Percentage must be between 0 and 100.'
        }
      }
    }

    const fibersWithNames = fibers.filter((fiber) =>
      fiber.name === 'Other' ? fiber.customName.trim() : fiber.name.trim(),
    )

    const allPercentagesEntered = fibersWithNames.every((fiber) =>
      fiber.percentage.trim(),
    )

    if (fibersWithNames.length >= 2 && allPercentagesEntered) {
      const totalPercentage = fibersWithNames.reduce(
        (total, fiber) => total + Number(fiber.percentage),
        0,
      )

      if (Math.abs(totalPercentage - 100) > 0.01) {
        nextErrors.fiberTotal = `Fiber percentages must add up to 100%. Currently: ${totalPercentage}%.`
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function buildFiberRows(stashEntryId: string): StoredFiber[] {
    return fibers
      .map((fiber) => ({
        fiber,
        fiberName:
          fiber.name === 'Other' ? fiber.customName.trim() : fiber.name.trim(),
      }))
      .filter(({ fiberName }) => fiberName)
      .map(({ fiber, fiberName }, index) => ({
        stash_entry_id: stashEntryId,
        fiber_name: fiberName,
        percentage: fiber.percentage.trim() ? Number(fiber.percentage) : null,
        sort_order: index,
      }))
  }

  async function submitProductToCatalog(userId: string) {
    if (!submitToCatalog || isEditing) return

    const submittedBarcode = barcode.trim()

    // Recheck the shared catalog in case another user added this barcode
    // while the current user was entering the product information.
    if (submittedBarcode) {
      const { data: existingVariant, error: lookupError } = await supabase
        .from('product_variants')
        .select('id')
        .eq('barcode', submittedBarcode)
        .maybeSingle()

      if (lookupError) throw lookupError

      if (existingVariant) {
        setErrorMessage(
          'This barcode is now in the Shared Catalog. Your supply was saved to My Stash, but a duplicate catalog submission was not created.',
        )
        return
      }

      const { data: pendingSubmission, error: pendingError } = await supabase
        .from('catalog_submissions')
        .select('id')
        .eq('status', 'pending')
        .contains('submitted_data', { barcode: submittedBarcode })
        .limit(1)
        .maybeSingle()

      if (pendingError) throw pendingError

      if (pendingSubmission) {
        setErrorMessage(
          'A submission for this barcode is already awaiting review. Your supply was saved to My Stash.',
        )
        return
      }
    }

    const submittedData = {
      category,
      product_name: productName.trim(),
      brand: brand.trim() || null,
      color: color.trim(),
      color_family: colorFamily,
      color_number: colorNumber.trim() || null,
      barcode: submittedBarcode || null,
      weight_size: weightSize.trim() || null,
      weight_unit: weightSize.trim() ? weightUnit || null : null,
      yarn_weight: category === 'yarn' ? yarnWeight || null : null,
      recommended_needle_size:
        category === 'yarn' ? recommendedNeedleSize.trim() || null : null,
      recommended_hook_size:
        category === 'yarn' || category === 'crochet_thread'
          ? recommendedHookSize.trim() || null
          : null,
      length_value: lengthValue.trim() ? Number(lengthValue) : null,
      length_unit: lengthValue.trim() ? lengthUnit : null,
      fibers: fibers
        .map((fiber) => ({
          fiber_name:
            fiber.name === 'Other'
              ? fiber.customName.trim()
              : fiber.name.trim(),
          percentage: fiber.percentage.trim() ? Number(fiber.percentage) : null,
        }))
        .filter((fiber) => fiber.fiber_name),
    }

    const { error: submissionError } = await supabase
      .from('catalog_submissions')
      .insert({
        user_id: userId,
        submitted_data: submittedData,
        status: 'pending',
      })

    if (submissionError) throw submissionError
  }

  async function insertInventoryEntry(
    userId: string,
    productGroupId: string,
    values: NonNullable<typeof pendingEntryValues>,
  ) {
    const { data: insertedEntry, error: insertError } = await supabase
      .from('stash_entries')
      .insert({
        user_id: userId,
        product_group_id: productGroupId,
        ...values,
      })
      .select('id')
      .single()

    if (insertError) throw insertError

    const fiberRows = buildFiberRows(insertedEntry.id)

    if (fiberRows.length > 0) {
      const { error: fiberError } = await supabase
        .from('stash_entry_fibers')
        .insert(fiberRows)

      if (fiberError) {
        const { error: rollbackError } = await supabase
          .from('stash_entries')
          .delete()
          .eq('id', insertedEntry.id)
          .eq('user_id', userId)

        if (rollbackError) {
          throw new Error(
            'The supply was saved, but its fiber details could not be saved. Please check My Stash before trying again.',
          )
        }

        throw new Error(
          `The fiber details could not be saved. Your supply was not added. ${fiberError.message}`,
        )
      }
    }
  }

  function normalizeDyeLot(value: string | null | undefined) {
    return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
  }

  async function verifyCategoryEnabled(
    userId: string,
    selectedCategory: string,
  ) {
    const { data, error } = await supabase
      .from('user_stash_categories')
      .select('category')
      .eq('user_id', userId)
      .eq('category', selectedCategory)
      .maybeSingle()

    if (error) throw error

    if (!data) {
      throw new Error(
        'This category is currently hidden. Please enable it in Settings before adding a new supply.',
      )
    }
  }

  async function handleDuplicateChoice(choice: 'add' | 'separate') {
    if (!pendingEntryValues || !selectedProductGroupId) {
      setErrorMessage('Choose the matching product before continuing.')
      return
    }

    setIsSaving(true)
    setErrorMessage('')

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) {
        throw new Error('Your session has expired. Please sign in again.')
      }

      await verifyCategoryEnabled(userData.user.id, pendingEntryValues.category)

      if (choice === 'separate') {
        // Create a new product group so this entry is independent
        // from the matching product already in the stash.
        const { data: newProduct, error: productError } = await supabase
          .from('user_products')
          .insert({
            user_id: userData.user.id,
            category: pendingEntryValues.category,
            brand: pendingEntryValues.brand,
            product_name: pendingEntryValues.product_name,
            color: pendingEntryValues.color,
            color_number: pendingEntryValues.color_number,
          })
          .select('id')
          .single()

        if (productError) throw productError

        await insertInventoryEntry(
          userData.user.id,
          newProduct.id,
          pendingEntryValues,
        )
      } else {
        const eligibleEntries = matchingInventoryEntries.filter(
          (entry) =>
            entry.product_group_id === selectedProductGroupId &&
            normalizeDyeLot(entry.dye_lot) ===
              normalizeDyeLot(pendingEntryValues.dye_lot) &&
            entry.quantity_unit === pendingEntryValues.quantity_unit,
        )

        if (eligibleEntries.length > 1 && !selectedInventoryEntryId) {
          setErrorMessage(
            'Choose which inventory record should receive the additional quantity.',
          )
          return
        }

        const targetEntry =
          eligibleEntries.length === 1
            ? eligibleEntries[0]
            : eligibleEntries.find(
                (entry) => entry.id === selectedInventoryEntryId,
              )

        if (targetEntry) {
          const { error: updateError } = await supabase
            .from('stash_entries')
            .update({
              quantity: targetEntry.quantity + pendingEntryValues.quantity,
            })
            .eq('id', targetEntry.id)
            .eq('user_id', userData.user.id)

          if (updateError) throw updateError
        } else {
          // No compatible inventory record exists yet.
          // Create a separate record under the selected product group.
          await insertInventoryEntry(
            userData.user.id,
            selectedProductGroupId,
            pendingEntryValues,
          )
        }
      }

      await submitProductToCatalog(userData.user.id)

      onSaved()
    } catch (error) {
      console.error('Could not add to matching supply:', error)
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'We could not save this supply. Please try again.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function findDuplicateProducts(
    userId: string,
    incoming: ProductIdentity,
  ): Promise<UserProduct[]> {
    const { data, error } = await supabase
      .from('user_products')
      .select('id, category, brand, product_name, color, color_number')
      .eq('user_id', userId)
      .eq('category', incoming.category)

    if (error) throw error

    return ((data ?? []) as UserProduct[]).filter((product) =>
      isPotentialProductMatch(product, incoming),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    if (!validateForm()) return

    setIsSaving(true)

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser()

      if (userError) throw userError

      if (!userData.user) {
        throw new Error(
          'Your session has expired. Please sign in again before saving.',
        )
      }

      if (!entryId) {
        await verifyCategoryEnabled(userData.user.id, category)
      }

      const entryValues = {
        category,
        product_name: productName.trim(),
        brand: brand.trim() || null,
        color: color.trim(),
        color_family: colorFamily,
        color_number: colorNumber.trim() || null,
        barcode: barcode.trim() || null,
        quantity: Number(quantity),
        quantity_unit: quantityUnit,
        weight_size: weightSize.trim() || null,
        weight_unit: weightSize.trim() ? weightUnit || null : null,
        yarn_weight: category === 'yarn' ? yarnWeight || null : null,
        recommended_needle_size:
          category === 'yarn' ? recommendedNeedleSize.trim() || null : null,
        recommended_hook_size:
          category === 'yarn' || category === 'crochet_thread'
            ? recommendedHookSize.trim() || null
            : null,
        length_value: lengthValue.trim() ? Number(lengthValue) : null,
        length_unit: lengthValue.trim() ? lengthUnit : null,
        dye_lot: dyeLot.trim() || null,
        storage_location: storageLocation.trim() || null,
        notes: notes.trim() || null,
        ...(entryId ? {} : { product_variant_id: productVariantId }),
      }

      if (entryId) {
        const { error: updateError } = await supabase
          .from('stash_entries')
          .update(entryValues)
          .eq('id', entryId)
          .eq('user_id', userData.user.id)

        if (updateError) throw updateError

        const { error: deleteFiberError } = await supabase
          .from('stash_entry_fibers')
          .delete()
          .eq('stash_entry_id', entryId)

        if (deleteFiberError) {
          throw new Error(
            `The supply details were updated, but its fiber details could not be replaced. ${deleteFiberError.message}`,
          )
        }

        const newFiberRows = buildFiberRows(entryId)

        if (newFiberRows.length > 0) {
          const { error: insertFiberError } = await supabase
            .from('stash_entry_fibers')
            .insert(newFiberRows)

          if (insertFiberError) {
            if (originalFiberRows.length > 0) {
              const { error: restoreError } = await supabase
                .from('stash_entry_fibers')
                .insert(originalFiberRows)

              if (restoreError) {
                console.error(
                  'Could not restore the original fiber details:',
                  restoreError.message,
                )
                throw new Error(
                  'The supply details were updated, but the new fiber details could not be saved and the previous fiber details could not be restored. Please check this entry in My Stash.',
                )
              }
            }

            const recoveryMessage =
              originalFiberRows.length > 0
                ? 'Your previous fiber details were restored.'
                : 'There were no previous fiber details to restore.'

            throw new Error(
              `The supply details were updated, but the new fiber details could not be saved. ${recoveryMessage} ${insertFiberError.message}`,
            )
          }
        }
      } else {
        const incomingProduct: ProductIdentity = {
          category: entryValues.category,
          brand: entryValues.brand,
          product_name: entryValues.product_name,
          color: entryValues.color,
          color_number: entryValues.color_number,
        }

        const matches = await findDuplicateProducts(
          userData.user.id,
          incomingProduct,
        )

        if (matches.length > 0) {
          const { data: inventoryData, error: inventoryError } = await supabase
            .from('stash_entries')
            .select('id, product_group_id, dye_lot, quantity, quantity_unit')
            .eq('user_id', userData.user.id)
            .in(
              'product_group_id',
              matches.map((match) => match.id),
            )

          if (inventoryError) throw inventoryError

          setDuplicateMatches(matches)
          setMatchingInventoryEntries(
            (inventoryData ?? []) as MatchingInventoryEntry[],
          )
          setPendingEntryValues(entryValues)
          setSelectedProductGroupId(matches.length === 1 ? matches[0].id : '')
          setSelectedInventoryEntryId('')
          setShowDuplicatePrompt(true)
          return
        }

        // No match: create a new product group and inventory record.
        const { data: newProduct, error: productError } = await supabase
          .from('user_products')
          .insert({
            user_id: userData.user.id,
            category: entryValues.category,
            brand: entryValues.brand,
            product_name: entryValues.product_name,
            color: entryValues.color,
            color_number: entryValues.color_number,
          })
          .select('id')
          .single()

        if (productError) throw productError

        await insertInventoryEntry(userData.user.id, newProduct.id, entryValues)
        await submitProductToCatalog(userData.user.id)
      }

      onSaved()
    } catch (error: unknown) {
      console.error('Supply save failed:', error)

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
        ? "We couldn't save your changes because your internet connection was interrupted. Your entries are still on this screen. Reconnect to the internet and try saving again."
        : technicalMessage || 'We could not save this supply. Please try again.'

      setErrorMessage(message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="add-supply-page">
      <div className="add-supply-shell">
        <Header
          onBack={onBack}
          backLabel="Back"
          backDisabled={isSaving}
          onSettings={onSettings}
        />

        <section className="add-supply-heading">
          <p className="add-supply-eyebrow">
            {isEditing
              ? 'Keep your stash up to date'
              : 'Make room for something new'}
          </p>
          <h1>{isEditing ? 'Edit Supply' : 'Add Supplies'}</h1>
          <p>
            Add the details you know. You can leave optional information blank
            and update it later.
          </p>
        </section>

        {notice && (
          <div className="add-supply-notice" role="status">
            {notice}
          </div>
        )}

        {isLoadingEntry || isLoadingCategories ? (
          <p className="add-supply-notice" role="status">
            Loading your supply details...
          </p>
        ) : categoryLoadError ? (
          <div className="add-supply-save-error" role="alert">
            <p>{categoryLoadError}</p>
            <button
              className="add-supply-save"
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        ) : entryId && hasEntryLoadError ? (
          <div className="add-supply-save-error" role="alert">
            <p>{errorMessage}</p>
            <button
              className="add-supply-save"
              type="button"
              onClick={() => setLoadAttempt((current) => current + 1)}
            >
              Try Again
            </button>
          </div>
        ) : (
          <form className="add-supply-form" onSubmit={handleSubmit} noValidate>
            <section className="add-supply-section">
              <div className="add-supply-section-heading">
                <h2>Supply Information</h2>
                <p>Required fields are marked with an asterisk.</p>
              </div>

              <div className="add-supply-field">
                <label htmlFor="supply-category">
                  Category <span>*</span>
                </label>
                <select
                  id="supply-category"
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value)
                    clearError('category')
                  }}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={
                    errors.category ? 'supply-category-error' : undefined
                  }
                >
                  <option value="">Choose a category</option>
                  {categories
                    .filter(
                      (item) =>
                        enabledCategories.includes(item.value) ||
                        (isEditing && item.value === category) ||
                        (!isEditing && item.value === category),
                    )
                    .map((item) => {
                      const isHidden = !enabledCategories.includes(item.value)

                      return (
                        <option
                          value={item.value}
                          key={item.value}
                          disabled={isHidden}
                        >
                          {item.label}
                          {isHidden ? ' (Hidden in Settings)' : ''}
                        </option>
                      )
                    })}
                </select>
                {errors.category && (
                  <p
                    id="supply-category-error"
                    className="add-supply-field-error"
                  >
                    {errors.category}
                  </p>
                )}
              </div>

              <div className="add-supply-field">
                <label htmlFor="supply-product">
                  Product <span>*</span>
                </label>
                <input
                  id="supply-product"
                  type="text"
                  value={productName}
                  onChange={(event) => {
                    setProductName(event.target.value)
                    clearError('productName')
                  }}
                  placeholder="e.g. Wool-Ease Thick & Quick"
                  aria-invalid={Boolean(errors.productName)}
                  aria-describedby={
                    errors.productName ? 'supply-product-error' : undefined
                  }
                />
                {errors.productName && (
                  <p
                    id="supply-product-error"
                    className="add-supply-field-error"
                  >
                    {errors.productName}
                  </p>
                )}
              </div>

              <div className="add-supply-field">
                <label htmlFor="supply-brand">Brand</label>
                <input
                  id="supply-brand"
                  type="text"
                  value={brand}
                  onChange={(event) => setBrand(event.target.value)}
                  placeholder="e.g. Lion Brand"
                />
              </div>
              <div className="add-supply-two-column">
                <div className="add-supply-field">
                  <label htmlFor="supply-color">
                    Color <span>*</span>
                  </label>
                  <input
                    id="supply-color"
                    type="text"
                    list="supply-color-suggestions"
                    value={color}
                    onChange={(event) => {
                      setColor(event.target.value)
                      clearError('color')
                    }}
                    placeholder="e.g. Oatmeal, Multicolor, Natural/Undyed"
                    aria-invalid={Boolean(errors.color)}
                    aria-describedby={
                      errors.color ? 'supply-color-error' : undefined
                    }
                  />
                  <datalist id="supply-color-suggestions">
                    <option value="Multicolor" />
                    <option value="Natural/Undyed" />
                  </datalist>
                  {errors.color && (
                    <p
                      id="supply-color-error"
                      className="add-supply-field-error"
                    >
                      {errors.color}
                    </p>
                  )}
                </div>

                <div className="add-supply-field">
                  <label htmlFor="supply-color-number">Color Number</label>
                  <input
                    id="supply-color-number"
                    type="text"
                    value={colorNumber}
                    onChange={(event) => setColorNumber(event.target.value)}
                    placeholder="Optional color or shade number"
                  />
                </div>
              </div>

              <div className="add-supply-field">
                <label htmlFor="supply-color-family">Color Family</label>
                <select
                  id="supply-color-family"
                  value={colorFamily}
                  onChange={(event) => setColorFamily(event.target.value)}
                >
                  {colorFamilies.map((family) => (
                    <option value={family.value} key={family.value}>
                      {family.label}
                    </option>
                  ))}
                </select>
              </div>

              <section className="add-supply-section">
                <div className="add-supply-section-heading">
                  <h2>Material / Fiber Content</h2>
                  <p>Add fiber details when you know them.</p>
                </div>

                {fibers.map((fiber) => (
                  <div className="add-supply-fiber-row" key={fiber.id}>
                    <div className="add-supply-fiber-material">
                      <div className="add-supply-field">
                        <label htmlFor={`fiber-name-${fiber.id}`}>Fiber</label>
                        <select
                          id={`fiber-name-${fiber.id}`}
                          value={fiber.name}
                          onChange={(event) => {
                            updateFiber(fiber.id, 'name', event.target.value)
                            if (event.target.value !== 'Other') {
                              updateFiber(fiber.id, 'customName', '')
                            }
                          }}
                        >
                          <option value="">Choose a material</option>
                          {fiberOptions.map((option) => (
                            <option value={option} key={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>

                      {fiber.name === 'Other' && (
                        <div className="add-supply-field">
                          <label htmlFor={`fiber-custom-${fiber.id}`}>
                            Custom Material
                          </label>
                          <input
                            id={`fiber-custom-${fiber.id}`}
                            type="text"
                            value={fiber.customName}
                            onChange={(event) =>
                              updateFiber(
                                fiber.id,
                                'customName',
                                event.target.value,
                              )
                            }
                            placeholder="Enter material name"
                          />
                        </div>
                      )}
                    </div>
                    <div className="add-supply-field add-supply-percentage-field">
                      <label htmlFor={`fiber-percentage-${fiber.id}`}>
                        Percentage
                      </label>
                      <div className="add-supply-percentage-input">
                        <input
                          id={`fiber-percentage-${fiber.id}`}
                          type="number"
                          min="0"
                          max="100"
                          step="any"
                          value={fiber.percentage}
                          onChange={(event) =>
                            updateFiber(
                              fiber.id,
                              'percentage',
                              event.target.value,
                            )
                          }
                          placeholder="e.g. 80"
                        />
                        <span>%</span>
                      </div>
                    </div>
                    <button
                      className="add-supply-remove-fiber"
                      type="button"
                      aria-label={`Remove ${fiber.name || 'fiber'} row`}
                      onClick={() => removeFiber(fiber.id)}
                      disabled={isSaving}
                    >
                      ×
                    </button>
                    {errors[`fiber-${fiber.id}`] && (
                      <p className="add-supply-field-error fiber-error">
                        {errors[`fiber-${fiber.id}`]}
                      </p>
                    )}
                  </div>
                ))}

                {errors.fiberTotal && (
                  <p className="add-supply-field-error">{errors.fiberTotal}</p>
                )}

                <button
                  className="add-supply-add-fiber"
                  type="button"
                  onClick={addFiber}
                  disabled={isSaving}
                >
                  ＋ Add Fiber
                </button>
              </section>

              <div className="add-supply-field">
                <label htmlFor="supply-barcode">Barcode</label>
                <input
                  id="supply-barcode"
                  type="text"
                  inputMode="numeric"
                  value={barcode}
                  onChange={(event) => setBarcode(event.target.value)}
                  placeholder="Enter a barcode if available"
                />
              </div>
            </section>

            <section className="add-supply-section">
              <div className="add-supply-section-heading">
                <h2>My Inventory Details</h2>
                <p>Track how much you have and where you keep it.</p>
              </div>

              <div className="add-supply-quantity-row">
                <div className="add-supply-field add-supply-quantity-field">
                  <label htmlFor="supply-quantity">
                    Quantity <span>*</span>
                  </label>
                  <div className="add-supply-quantity-control">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={Number(quantity) <= 1 || isSaving}
                      onClick={() => {
                        setQuantity((current) =>
                          String(Math.max(1, (Number(current) || 1) - 1)),
                        )
                        clearError('quantity')
                      }}
                    >
                      −
                    </button>
                    <input
                      id="supply-quantity"
                      type="number"
                      min="1"
                      step="1"
                      value={quantity}
                      onChange={(event) => {
                        setQuantity(event.target.value)
                        clearError('quantity')
                      }}
                      aria-invalid={Boolean(errors.quantity)}
                      aria-describedby={
                        errors.quantity ? 'supply-quantity-error' : undefined
                      }
                    />
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={isSaving}
                      onClick={() => {
                        setQuantity((current) =>
                          String(Math.max(0, Number(current) || 0) + 1),
                        )
                        clearError('quantity')
                      }}
                    >
                      +
                    </button>
                  </div>
                  {errors.quantity && (
                    <p
                      id="supply-quantity-error"
                      className="add-supply-field-error"
                    >
                      {errors.quantity}
                    </p>
                  )}
                </div>

                <div className="add-supply-field add-supply-unit-field">
                  <label htmlFor="supply-quantity-unit">Unit</label>
                  <select
                    id="supply-quantity-unit"
                    value={quantityUnit}
                    onChange={(event) => setQuantityUnit(event.target.value)}
                  >
                    {quantityUnits.map((unit) => (
                      <option value={unit} key={unit}>
                        {unit.charAt(0).toUpperCase() + unit.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="add-supply-field">
                <label htmlFor="supply-storage">Storage Location</label>
                <input
                  id="supply-storage"
                  type="text"
                  value={storageLocation}
                  onChange={(event) => setStorageLocation(event.target.value)}
                  placeholder="e.g. Blue basket, craft room shelf"
                />
              </div>

              <div className="add-supply-field">
                <label htmlFor="supply-notes">Notes</label>
                <textarea
                  id="supply-notes"
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Anything else you'd like to remember?"
                />
              </div>
            </section>

            <section className="add-supply-section">
              <div className="add-supply-section-heading">
                <h2>Specifications</h2>
                <p>These details are optional.</p>
              </div>

              {category === 'yarn' && (
                <div className="add-supply-field">
                  <label htmlFor="supply-yarn-weight">Yarn Weight</label>
                  <select
                    id="supply-yarn-weight"
                    value={yarnWeight}
                    onChange={(event) => setYarnWeight(event.target.value)}
                  >
                    <option value="">Choose yarn weight</option>
                    {yarnWeightOptions.map((option) => (
                      <option value={option.value} key={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(category === 'yarn' || category === 'crochet_thread') && (
                <div className="add-supply-field">
                  <label htmlFor="supply-hook-size">
                    Recommended Hook Size
                  </label>
                  <input
                    id="supply-hook-size"
                    type="text"
                    value={recommendedHookSize}
                    onChange={(event) =>
                      setRecommendedHookSize(event.target.value)
                    }
                    placeholder="e.g. H/8 (5 mm)"
                  />
                </div>
              )}

              {category === 'yarn' && (
                <div className="add-supply-field">
                  <label htmlFor="supply-needle-size">
                    Recommended Needle Size
                  </label>
                  <input
                    id="supply-needle-size"
                    type="text"
                    value={recommendedNeedleSize}
                    onChange={(event) =>
                      setRecommendedNeedleSize(event.target.value)
                    }
                    placeholder="e.g. US 8 (5 mm)"
                  />
                </div>
              )}

              <div className="add-supply-two-column">
                <div className="add-supply-field">
                  <label htmlFor="supply-weight">Skein / Package Weight</label>
                  <input
                    id="supply-weight"
                    type="text"
                    value={weightSize}
                    onChange={(event) => setWeightSize(event.target.value)}
                    placeholder="e.g. 5"
                  />
                </div>
                <div className="add-supply-field">
                  <label htmlFor="supply-weight-unit">Weight Unit</label>
                  <select
                    id="supply-weight-unit"
                    value={weightUnit}
                    onChange={(event) => setWeightUnit(event.target.value)}
                  >
                    <option value="">Choose unit</option>
                    {weightUnits.map((unit) => (
                      <option value={unit} key={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="add-supply-field">
                  <label htmlFor="supply-length">Length / Yardage</label>
                  <input
                    id="supply-length"
                    type="number"
                    min="0"
                    step="any"
                    value={lengthValue}
                    onChange={(event) => {
                      setLengthValue(event.target.value)
                      clearError('lengthValue')
                    }}
                    placeholder="e.g. 106"
                    aria-invalid={Boolean(errors.lengthValue)}
                    aria-describedby={
                      errors.lengthValue ? 'supply-length-error' : undefined
                    }
                  />
                  {errors.lengthValue && (
                    <p
                      id="supply-length-error"
                      className="add-supply-field-error"
                    >
                      {errors.lengthValue}
                    </p>
                  )}
                </div>
                <div className="add-supply-field">
                  <label htmlFor="supply-length-unit">Length Unit</label>
                  <select
                    id="supply-length-unit"
                    value={lengthUnit}
                    onChange={(event) => setLengthUnit(event.target.value)}
                  >
                    {lengthUnits.map((unit) => (
                      <option value={unit} key={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="add-supply-field">
                <label htmlFor="supply-dye-lot">Dye Lot</label>
                <input
                  id="supply-dye-lot"
                  type="text"
                  value={dyeLot}
                  onChange={(event) => setDyeLot(event.target.value)}
                  placeholder="Optional dye lot number"
                />
              </div>
            </section>

            {errorMessage && (
              <div className="add-supply-save-error" role="alert">
                {errorMessage}
              </div>
            )}

            {!isEditing && (
              <label className="add-supply-catalog-option">
                <input
                  type="checkbox"
                  checked={submitToCatalog}
                  onChange={(event) => setSubmitToCatalog(event.target.checked)}
                  disabled={isSaving}
                />
                <span className="add-supply-catalog-option-content">
                  <span className="add-supply-catalog-option-heading">
                    <strong>Help grow the Shared Catalog</strong>
                    <span className="add-supply-catalog-optional">
                      OPTIONAL
                    </span>
                  </span>
                  <span className="add-supply-catalog-option-description">
                    Also submit this product to the Shared Catalog for review.
                    Your product information helps other makers find their
                    supplies. Your personal stash details remain private.
                  </span>
                </span>
              </label>
            )}

            <div className="add-supply-actions">
              <button
                className="add-supply-cancel"
                type="button"
                onClick={onBack}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                className="add-supply-save"
                type="submit"
                disabled={isSaving}
              >
                {isSaving
                  ? 'Saving...'
                  : isEditing
                    ? 'Save Changes'
                    : 'Save to My Stash'}
              </button>
            </div>
          </form>
        )}
        {showDuplicatePrompt && pendingEntryValues && (
          <div className="duplicate-prompt-overlay">
            <section
              className="duplicate-prompt"
              role="dialog"
              aria-modal="true"
              aria-labelledby="duplicate-prompt-title"
            >
              <p className="add-supply-eyebrow">
                Let's keep your stash organized
              </p>

              <h2 id="duplicate-prompt-title">We found a matching supply!</h2>

              <p>
                You already have this product in your stash. How would you like
                to add it?
              </p>

              <h3>Choose the matching product</h3>

              <div className="duplicate-product-options">
                {duplicateMatches.map((match) => (
                  <label className="duplicate-option" key={match.id}>
                    <input
                      type="radio"
                      name="duplicate-product"
                      value={match.id}
                      checked={selectedProductGroupId === match.id}
                      onChange={() => {
                        setSelectedProductGroupId(match.id)
                        setSelectedInventoryEntryId('')
                        setErrorMessage('')
                      }}
                    />
                    <span>
                      <strong>{match.product_name}</strong>
                      <small>
                        {match.brand || 'Brand not recorded'}
                        {' · '}
                        {match.color}
                        {match.color_number ? ` · ${match.color_number}` : ''}
                      </small>
                    </span>
                  </label>
                ))}
              </div>

              {selectedProductGroupId && (
                <>
                  <h3>Existing inventory records</h3>

                  {matchingInventoryEntries.filter(
                    (entry) =>
                      entry.product_group_id === selectedProductGroupId &&
                      normalizeDyeLot(entry.dye_lot) ===
                        normalizeDyeLot(pendingEntryValues.dye_lot) &&
                      entry.quantity_unit === pendingEntryValues.quantity_unit,
                  ).length === 0 ? (
                    <p>
                      No matching inventory record exists for this dye lot and
                      unit. Choosing Add to Existing will create a separate
                      record under this product.
                    </p>
                  ) : (
                    matchingInventoryEntries
                      .filter(
                        (entry) =>
                          entry.product_group_id === selectedProductGroupId &&
                          normalizeDyeLot(entry.dye_lot) ===
                            normalizeDyeLot(pendingEntryValues.dye_lot) &&
                          entry.quantity_unit ===
                            pendingEntryValues.quantity_unit,
                      )
                      .map((entry) => (
                        <label className="duplicate-option" key={entry.id}>
                          <input
                            type="radio"
                            name="duplicate-inventory-record"
                            value={entry.id}
                            checked={selectedInventoryEntryId === entry.id}
                            onChange={() => {
                              setSelectedInventoryEntryId(entry.id)
                              setErrorMessage('')
                            }}
                          />
                          <span>
                            <strong>
                              {entry.quantity} {entry.quantity_unit}
                            </strong>
                            <small>
                              Dye lot: {entry.dye_lot || 'Not Recorded'}
                            </small>
                          </span>
                        </label>
                      ))
                  )}
                </>
              )}

              {errorMessage && (
                <p className="add-supply-save-error" role="alert">
                  {errorMessage}
                </p>
              )}

              <div className="duplicate-prompt-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleDuplicateChoice('add')}
                >
                  {isSaving ? 'Saving...' : 'Add to Existing'}
                </button>

                <button
                  className="button button-primary"
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleDuplicateChoice('separate')}
                >
                  Create Separate Entry
                </button>

                <button
                  className="duplicate-cancel"
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    setShowDuplicatePrompt(false)
                    setPendingEntryValues(null)
                    setDuplicateMatches([])
                    setMatchingInventoryEntries([])
                    setSelectedProductGroupId('')
                    setSelectedInventoryEntryId('')
                    setErrorMessage('')
                  }}
                >
                  Cancel
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  )
}

export default AddSupply
