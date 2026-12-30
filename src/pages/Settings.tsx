import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { Link } from 'react-router-dom'
import Header from '../components/layout/Header'
import type { StashView } from './MyStash'
import '../styles/Settings.css'

const categories = [
  { value: 'yarn', label: 'Yarn' },
  { value: 'embroidery_floss', label: 'Embroidery Floss' },
  { value: 'crochet_thread', label: 'Crochet Thread' },
  { value: 'sewing_thread', label: 'Sewing Thread' },
] as const

type StashCategory = (typeof categories)[number]['value']
type SortOption =
  | 'recently_added'
  | 'oldest_added'
  | 'product_name'
  | 'brand'
  | 'category'
  | 'color'

type SettingsProps = {
  onBack: () => void
  onDefaultViewChange: (view: StashView) => void
  onCatalogReview: () => void
}

const viewOptions: { value: StashView; label: string }[] = [
  { value: 'simple_list', label: 'Simple List' },
  { value: 'detailed_list', label: 'Detailed List' },
  { value: 'card_view', label: 'Card View' },
]

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'recently_added', label: 'Recently Added' },
  { value: 'oldest_added', label: 'Oldest Added' },
  { value: 'product_name', label: 'Product Name' },
  { value: 'brand', label: 'Brand' },
  { value: 'category', label: 'Category' },
  { value: 'color', label: 'Color' },
]

export default function Settings({
  onBack,
  onDefaultViewChange,
  onCatalogReview,
}: SettingsProps) {
  const [userId, setUserId] = useState('')
  const [email, setEmail] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [enabledCategories, setEnabledCategories] = useState<StashCategory[]>(
    [],
  )
  const [defaultView, setDefaultView] = useState<StashView>('simple_list')
  const [defaultSort, setDefaultSort] = useState<SortOption>('recently_added')
  const [pendingCategory, setPendingCategory] = useState<StashCategory | null>(
    null,
  )
  const [pendingEntryCount, setPendingEntryCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadSettings() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser()

        if (authError) throw authError
        if (!authData.user) throw new Error('Please sign in to view Settings.')

        const currentUserId = authData.user.id

        setIsAdmin(authData.user.app_metadata?.role === 'admin')

        const [categoryResult, preferenceResult] = await Promise.all([
          supabase
            .from('user_stash_categories')
            .select('category')
            .eq('user_id', currentUserId),
          supabase
            .from('user_preferences')
            .select('default_stash_view, default_stash_sort')
            .eq('user_id', currentUserId)
            .maybeSingle(),
        ])

        if (categoryResult.error) throw categoryResult.error
        if (preferenceResult.error) throw preferenceResult.error
        if (cancelled) return

        setUserId(currentUserId)
        setEmail(authData.user.email ?? '')
        setEnabledCategories(
          (categoryResult.data ?? []).map(
            (item) => item.category as StashCategory,
          ),
        )

        if (preferenceResult.data?.default_stash_view) {
          setDefaultView(preferenceResult.data.default_stash_view as StashView)
        }

        if (preferenceResult.data?.default_stash_sort) {
          setDefaultSort(preferenceResult.data.default_stash_sort as SortOption)
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'We could not load your settings. Please try again.',
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadSettings()

    return () => {
      cancelled = true
    }
  }, [])

  async function enableCategory(category: StashCategory) {
    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await supabase
      .from('user_stash_categories')
      .upsert({ user_id: userId, category }, { onConflict: 'user_id,category' })

    if (error) {
      setErrorMessage(`We couldn't enable that category. ${error.message}`)
      return
    }

    setEnabledCategories((current) => [...current, category])
    setSuccessMessage(`${categoryLabel(category)} is now visible in My Stash.`)
  }

  async function beginDisableCategory(category: StashCategory) {
    if (enabledCategories.length <= 1) return

    setErrorMessage('')
    setSuccessMessage('')

    const { count, error } = await supabase
      .from('stash_entries')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('category', category)

    if (error) {
      setErrorMessage(`We couldn't check that category. ${error.message}`)
      return
    }

    if ((count ?? 0) > 0) {
      setPendingEntryCount(count ?? 0)
      setPendingCategory(category)
      return
    }

    await disableCategory(category)
  }

  async function disableCategory(category: StashCategory) {
    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await supabase
      .from('user_stash_categories')
      .delete()
      .eq('user_id', userId)
      .eq('category', category)

    if (error) {
      setErrorMessage(`We couldn't hide that category. ${error.message}`)
      return
    }

    setEnabledCategories((current) =>
      current.filter((item) => item !== category),
    )
    setPendingCategory(null)
    setSuccessMessage(
      `${categoryLabel(category)} is hidden from My Stash. Your saved supplies are still saved.`,
    )
  }

  async function saveDisplayPreferences() {
    setIsSaving(true)
    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await supabase
      .from('user_preferences')
      .update({
        default_stash_view: defaultView,
        default_stash_sort: defaultSort,
      })
      .eq('user_id', userId)

    setIsSaving(false)

    if (error) {
      setErrorMessage(
        `We couldn't save your display preferences. ${error.message}`,
      )
      return
    }

    onDefaultViewChange(defaultView)
    setSuccessMessage('Your inventory display preferences have been saved.')
  }

  function categoryLabel(category: StashCategory) {
    return categories.find((item) => item.value === category)?.label ?? category
  }

  return (
    <main className="settings-page">
      <div className="settings-shell">
        <Header onBack={onBack} showSettings={false} />

        <section className="settings-heading">
          <p className="settings-eyebrow">Make it yours</p>
          <h1>Settings</h1>
          <p>Manage your stash preferences and account details.</p>
        </section>

        {errorMessage && (
          <p className="settings-message settings-error" role="alert">
            {errorMessage}
          </p>
        )}

        {successMessage && (
          <p className="settings-message settings-success" role="status">
            {successMessage}
          </p>
        )}

        {isLoading ? (
          <div className="settings-panel">
            <p>Loading your settings...</p>
          </div>
        ) : (
          <>
            <section className="settings-panel">
              <div className="settings-section-heading">
                <div>
                  <p className="settings-eyebrow">Your collection</p>
                  <h2>My Supply Categories</h2>
                </div>
              </div>

              <p className="settings-description">
                Choose which kinds of supplies appear in My Stash. Hiding a
                category never deletes its saved supplies.
              </p>

              <div className="settings-category-list">
                {categories.map((category) => {
                  const isEnabled = enabledCategories.includes(category.value)

                  return (
                    <label
                      className="settings-category-option"
                      key={category.value}
                    >
                      <span>
                        <strong>{category.label}</strong>
                        <small>
                          {isEnabled
                            ? 'Visible in My Stash'
                            : 'Hidden from My Stash'}
                        </small>
                      </span>
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        disabled={enabledCategories.length === 1 && isEnabled}
                        onChange={(event) => {
                          if (event.target.checked) {
                            void enableCategory(category.value)
                          } else {
                            void beginDisableCategory(category.value)
                          }
                        }}
                      />
                    </label>
                  )
                })}
              </div>

              <p className="settings-footnote">
                At least one category must remain enabled. Hidden categories are
                still available in Find in My Stash.
              </p>
            </section>

            <section className="settings-panel">
              <div className="settings-section-heading">
                <div>
                  <p className="settings-eyebrow">Your preferred layout</p>
                  <h2>Inventory Display</h2>
                </div>
              </div>

              <p className="settings-description">
                Choose how your stash is displayed whenever you open My Stash.
              </p>

              <div className="settings-field">
                <label htmlFor="settings-default-view">Default View</label>
                <select
                  id="settings-default-view"
                  value={defaultView}
                  onChange={(event) =>
                    setDefaultView(event.target.value as StashView)
                  }
                >
                  {viewOptions.map((option) => (
                    <option value={option.value} key={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="settings-field">
                <label htmlFor="settings-default-sort">Default Sort</label>
                <select
                  id="settings-default-sort"
                  value={defaultSort}
                  onChange={(event) =>
                    setDefaultSort(event.target.value as SortOption)
                  }
                >
                  {sortOptions.map((option) => (
                    <option value={option.value} key={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="button button-primary"
                type="button"
                onClick={() => void saveDisplayPreferences()}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Display Preferences'}
              </button>
            </section>

            <section className="settings-panel">
              <div className="settings-section-heading">
                <div>
                  <p className="settings-eyebrow">Your profile</p>
                  <h2>Account</h2>
                </div>
              </div>

              <div className="settings-account-detail">
                <span>Email address: </span>
                <strong>{email || 'Not available'}</strong>
              </div>
              <p className="settings-footnote">
                Profile editing and profile photos will be added in a later
                update.
              </p>
            </section>

            {isAdmin && (
              <section className="settings-panel">
                <div className="settings-section-heading">
                  <div>
                    <p className="settings-eyebrow">Administration</p>
                    <h2>Admin Tools</h2>
                  </div>
                </div>

                <p className="settings-description">
                  Manage submissions to the Bobbins &amp; Bins Shared Catalog.
                </p>

                <button
                  className="button button-primary"
                  type="button"
                  onClick={onCatalogReview}
                >
                  Catalog Review
                </button>
              </section>
            )}

            <section className="settings-panel settings-placeholder">
              <div className="settings-section-heading">
                <div>
                  <p className="settings-eyebrow">Stay in the loop</p>
                  <h2>Notifications</h2>
                </div>
                <span className="settings-coming-soon">Coming later</span>
              </div>
              <p className="settings-description">
                Notification preferences will be available when app
                notifications are introduced.
              </p>
            </section>

            <section className="settings-panel settings-placeholder">
              <div className="settings-section-heading">
                <div>
                  <p className="settings-eyebrow">Your account, your choice</p>
                  <h2>Privacy &amp; Security</h2>
                </div>
                <span className="settings-coming-soon">Coming later</span>
              </div>
              <p className="settings-description">
                Account security controls, data export, and account deletion
                options are planned for a future update.
              </p>
            </section>

            <section className="settings-panel">
              <div className="settings-section-heading">
                <div>
                  <p className="settings-eyebrow">Bobbins &amp; Bins</p>
                  <h2>About &amp; Legal</h2>
                </div>
              </div>

              <p className="settings-description">
                Learn more about Bobbins &amp; Bins and how your information is
                handled.
              </p>

              <nav
                className="settings-about-links"
                aria-label="About and legal"
              >
                <Link to="/about" state={{ returnTo: '/settings' }}>
                  <span>About Bobbins &amp; Bins</span>
                  <span className="settings-about-arrow" aria-hidden="true">
                    ›
                  </span>
                </Link>
                <Link to="/privacy" state={{ returnTo: '/settings' }}>
                  <span>Privacy Policy</span>
                  <span className="settings-about-arrow" aria-hidden="true">
                    ›
                  </span>
                </Link>
                <Link to="/terms" state={{ returnTo: '/settings' }}>
                  <span>Terms of Service</span>
                  <span className="settings-about-arrow" aria-hidden="true">
                    ›
                  </span>
                </Link>
              </nav>

              <p className="settings-footnote">
                For every skein, spool &amp; stitch.
              </p>
            </section>
          </>
        )}
      </div>

      {pendingCategory && (
        <div className="settings-dialog-backdrop">
          <section
            className="settings-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="settings-confirm-title"
            aria-describedby="settings-confirm-description"
          >
            <h2 id="settings-confirm-title">
              Hide {categoryLabel(pendingCategory)}?
            </h2>
            <p id="settings-confirm-description">
              You have {pendingEntryCount}{' '}
              {pendingEntryCount === 1 ? 'saved supply' : 'saved supplies'} in
              this category. Hiding it will remove those supplies from My Stash,
              but they will remain saved and searchable in Find in My Stash.
            </p>
            <p> You can turn this category back on at any time.</p>
            <div className="settings-dialog-actions">
              <button
                className="button button-secondary"
                type="button"
                onClick={() => setPendingCategory(null)}
              >
                Keep Visible
              </button>

              <button
                className="button button-primary"
                type="button"
                onClick={() => void disableCategory(pendingCategory)}
              >
                Hide Category
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
