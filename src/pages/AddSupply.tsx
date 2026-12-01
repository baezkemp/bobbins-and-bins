
import { useState, type FormEvent } from 'react'
import { supabase } from '../services/supabase'
import '../styles/AddSupply.css'

interface AddSupplyProps {
  onBack: () => void
  onSaved: () => void
  notice?: string
}

type FiberInput = {
  id: number
  name: string
  percentage: string
}

const categories = [
  { value: 'yarn', label: 'Yarn' },
  { value: 'embroidery_floss', label: 'Embroidery Floss' },
  { value: 'crochet_thread', label: 'Crochet Thread' },
  { value: 'sewing_thread', label: 'Sewing Thread' },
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

function AddSupply({ onBack, onSaved, notice }: AddSupplyProps) {
  const [category, setCategory] = useState('')
  const [productName, setProductName] = useState('')
  const [brand, setBrand] = useState('')
  const [color, setColor] = useState('')
  const [colorNumber, setColorNumber] = useState('')
  const [barcode, setBarcode] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [quantityUnit, setQuantityUnit] = useState('units')
  const [weightSize, setWeightSize] = useState('')
  const [weightUnit, setWeightUnit] = useState('')
  const [lengthValue, setLengthValue] = useState('')
  const [lengthUnit, setLengthUnit] = useState('yd')
  const [dyeLot, setDyeLot] = useState('')
  const [storageLocation, setStorageLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [fibers, setFibers] = useState<FiberInput[]>([])
  const [nextFiberId, setNextFiberId] = useState(1)

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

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
      { id: nextFiberId, name: '', percentage: '' },
    ])
    setNextFiberId((current) => current + 1)
  }

  function updateFiber(
    id: number,
    field: 'name' | 'percentage',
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

    if (!category) {
      nextErrors.category = 'Choose a category.'
    }

    if (!productName.trim()) {
      nextErrors.productName = 'Enter a product name.'
    }

    if (!color.trim()) {
      nextErrors.color = 'Enter a color.'
    }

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
      const hasName = Boolean(fiber.name.trim())
      const hasPercentage = Boolean(fiber.percentage.trim())

      if (hasName !== hasPercentage && hasPercentage && !hasName) {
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

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    if (!validateForm()) return

    setIsSaving(true)

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      if (!userData.user) {
        throw new Error(
          'Your session has expired. Please sign in again before saving.',
        )
      }

      const quantityNumber = Number(quantity)

      const { data: insertedEntry, error: insertError } = await supabase
        .from('stash_entries')
        .insert({
          user_id: userData.user.id,
          category,
          product_name: productName.trim(),
          brand: brand.trim() || null,
          color: color.trim(),
          color_number: colorNumber.trim() || null,
          barcode: barcode.trim() || null,
          quantity: quantityNumber,
          quantity_unit: quantityUnit,
          weight_size: weightSize.trim() || null,
          weight_unit: weightSize.trim() ? weightUnit || null : null,
          length_value: lengthValue.trim() ? Number(lengthValue) : null,
          length_unit: lengthValue.trim() ? lengthUnit : null,
          dye_lot: dyeLot.trim() || null,
          storage_location: storageLocation.trim() || null,
          notes: notes.trim() || null,
        })
        .select('id')
        .single()

      if (insertError) throw insertError

      const fiberRows = fibers
        .filter((fiber) => fiber.name.trim())
        .map((fiber, index) => ({
          stash_entry_id: insertedEntry.id,
          fiber_name: fiber.name.trim(),
          percentage: fiber.percentage.trim()
            ? Number(fiber.percentage)
            : null,
          sort_order: index,
        }))

      if (fiberRows.length > 0) {
        const { error: fiberError } = await supabase
          .from('stash_entry_fibers')
          .insert(fiberRows)

        if (fiberError) {
          const { error: rollbackError } = await supabase
            .from('stash_entries')
            .delete()
            .eq('id', insertedEntry.id)

          if (rollbackError) {
            console.error(
              'Could not remove the incomplete stash entry:',
              rollbackError.message,
            )
            throw new Error(
              'The supply was saved, but its fiber details were not. Please check My Stash before trying again.',
            )
          }

          throw new Error(
            `The fiber details could not be saved. Your supply was not added. ${fiberError.message}`,
          )
        }
      }

      onSaved()
    } catch (error: unknown) {
    console.error('Add supply save failed:', error)

    let message = 'We could not save this supply. Please try again.'

    if (error instanceof Error) {
        message = error.message
    } else if (
        typeof error === 'object' &&
        error !== null &&
        'message' in error &&
        typeof error.message === 'string'
    ) {
        message = error.message
    }

    setErrorMessage(message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="add-supply-page">
      <div className="add-supply-shell">
        <header className="add-supply-header">
          <button
            className="add-supply-back"
            type="button"
            onClick={onBack}
            disabled={isSaving}
          >
            <span aria-hidden="true">←</span> Back
          </button>

          <div className="add-supply-brand">
            <p className="add-supply-brand-name">Bobbins &amp; Bins</p>
            <p className="add-supply-brand-tagline">
              For every skein, spool &amp; stitch.
            </p>
          </div>

          <span className="add-supply-header-spacer" />
        </header>

        <section className="add-supply-heading">
          <p className="add-supply-eyebrow">Make room for something new</p>
          <h1>Add Supplies</h1>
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
                {categories.map((item) => (
                  <option value={item.value} key={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="add-supply-field-error" id="supply-category-error">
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
                <p className="add-supply-field-error" id="supply-product-error">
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
                <p className="add-supply-field-error" id="supply-color-error">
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
              <h2>Quantity</h2>
              <p>How much of this supply do you have?</p>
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
                    className="add-supply-field-error"
                    id="supply-quantity-error"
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
          </section>

          <section className="add-supply-section">
            <div className="add-supply-section-heading">
              <h2>Product Details</h2>
              <p>These details are optional.</p>
            </div>

            <div className="add-supply-two-column">
              <div className="add-supply-field">
                <label htmlFor="supply-weight">Weight / Size</label>
                <input
                  id="supply-weight"
                  type="text"
                  value={weightSize}
                  onChange={(event) => setWeightSize(event.target.value)}
                  placeholder="e.g. 100"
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
                  <p className="add-supply-field-error" id="supply-length-error">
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
              <h2>Material / Fiber Content</h2>
              <p>Add fiber details when you know them.</p>
            </div>

            {fibers.map((fiber) => (
              <div className="add-supply-fiber-row" key={fiber.id}>
                <div className="add-supply-field">
                  <label htmlFor={`fiber-name-${fiber.id}`}>Fiber</label>
                  <input
                    id={`fiber-name-${fiber.id}`}
                    type="text"
                    value={fiber.name}
                    onChange={(event) =>
                      updateFiber(fiber.id, 'name', event.target.value)
                    }
                    placeholder="e.g. Wool"
                  />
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

            <button
              className="add-supply-add-fiber"
              type="button"
              onClick={addFiber}
              disabled={isSaving}
            >
              ＋ Add Fiber
            </button>
          </section>

          {errorMessage && (
            <div className="add-supply-save-error" role="alert">
              {errorMessage}
            </div>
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
              {isSaving ? 'Saving...' : 'Save to My Stash'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}

export default AddSupply
