import { useState } from 'react'
import PageLayout from '../components/layout/PageLayout'
import Header from '../components/layout/Header'
import '../styles/CategorySetup.css'

const categories = [
  { value: 'yarn', label: 'Yarn' },
  { value: 'embroidery_floss', label: 'Embroidery Floss' },
  { value: 'crochet_thread', label: 'Crochet Thread' },
  { value: 'sewing_thread', label: 'Sewing Thread' },
] as const

export type StashCategory = (typeof categories)[number]['value']

type CategorySetupProps = {
  onSave: (selectedCategories: StashCategory[]) => void
  onSkip: () => void
  isSaving?: boolean
  errorMessage?: string
}

export default function CategorySetup({
  onSave,
  onSkip,
  isSaving = false,
  errorMessage = '',
}: CategorySetupProps) {
  const [selectedCategories, setSelectedCategories] = useState<StashCategory[]>(
    categories.map((category) => category.value),
  )

  function toggleCategory(category: StashCategory) {
    setSelectedCategories((current) => {
      if (current.includes(category)) {
        // Keep at least one category selected.
        if (current.length === 1) return current

        return current.filter((item) => item !== category)
      }

      return [...current, category]
    })
  }

  return (
    <PageLayout className="category-setup-page" width="narrow">
      <section className="category-setup-card">
        {/*<header className="category-setup-brand">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className="brand-name">Bobbins &amp; Bins</p>
          <p className="brand-tagline">For every skein, spool &amp; stitch.</p>
        </header>*/}
        <Header />

        <div className="category-setup-copy">
          <p className="eyebrow">Let's get your stash organized</p>
          <h1>What kinds of supplies do you work with?</h1>
          <p>
            Choose the supplies you want to keep track of. You can change these
            preferences anytime in Settings.
          </p>
        </div>

        <div className="category-setup-options">
          {categories.map((category) => {
            const isSelected = selectedCategories.includes(category.value)

            return (
              <label
                className={`category-setup-option${isSelected ? ' selected' : ''}`}
                key={category.value}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  disabled={isSelected && selectedCategories.length === 1}
                  onChange={() => toggleCategory(category.value)}
                />
                <span>{category.label}</span>
              </label>
            )
          })}
        </div>

        <p className="category-setup-hint">
          You can select more than one. At least one category must remain
          selected.
        </p>

        {errorMessage && (
          <p className="category-setup-error" role="alert">
            {errorMessage}
          </p>
        )}

        <div className="category-setup-actions">
          <button
            className="button button-primary"
            type="button"
            disabled={isSaving || selectedCategories.length === 0}
            onClick={() => onSave(selectedCategories)}
          >
            {isSaving ? 'Saving...' : 'Save & Continue'}
          </button>

          <button
            className="text-button category-setup-skip"
            type="button"
            disabled={isSaving}
            onClick={onSkip}
          >
            Skip for now
          </button>
        </div>
      </section>
    </PageLayout>
  )
}
