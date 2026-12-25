import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import Header from '../components/layout/Header'
import '../styles/CatalogReview.css'

type Fiber = {
  fiber_name: string
  percentage: number | null
}

type SubmissionData = {
  brand?: string | null
  category?: string
  color?: string
  color_family?: string | null
  color_number?: string | null
  barcode?: string | null
  product_name?: string
  weight_size?: string | null
  weight_unit?: string | null
  yarn_weight?: string | null
  recommended_needle_size?: string | null
  recommended_hook_size?: string | null
  length_value?: number | string | null
  length_unit?: string | null
  fibers?: Fiber[]
}

type Submission = {
  id: string
  user_id: string
  submitted_data: SubmissionData
  status: string
  created_at: string
}

type CatalogReviewProps = {
  onBack: () => void
  onSettings: () => void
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
  '0': 'Lace (0)',
  '1': 'Super Fine (1)',
  '2': 'Fine (2)',
  '3': 'Light (3)',
  '4': 'Medium (4)',
  '5': 'Bulky (5)',
  '6': 'Super Bulky (6)',
  '7': 'Jumbo (7)',
}

function CatalogReview({ onBack, onSettings }: CatalogReviewProps) {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadingError, setLoadingError] = useState('')
  const [reviewingId, setReviewingId] = useState<string | null>(null)
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({})
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const loadSubmissions = useCallback(async () => {
    const { data, error } = await supabase
      .from('catalog_submissions')
      .select('id, user_id, submitted_data, status, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })

    return { data, error }
  }, [])

  const updateSubmissions = useCallback(
    async (showLoading: boolean) => {
      if (showLoading) {
        setIsLoading(true)
      }

      const { data, error } = await loadSubmissions()

      if (error) {
        console.error('Could not load catalog submissions:', error)
        setLoadingError(
          'We could not load pending submissions. Please try again.',
        )
        setSubmissions([])
      } else {
        setLoadingError('')
        setSubmissions(
          (data ?? []).map((row) => ({
            ...row,
            submitted_data: row.submitted_data as SubmissionData,
          })),
        )
      }

      setIsLoading(false)
    },
    [loadSubmissions],
  )

  useEffect(() => {
    let cancelled = false

    async function fetchInitialSubmissions() {
      const { data, error } = await loadSubmissions()

      if (cancelled) return

      if (error) {
        console.error('Could not load catalog submissions:', error)
        setLoadingError(
          'We could not load pending submissions. Please try again.',
        )
        setSubmissions([])
      } else {
        setSubmissions(
          (data ?? []).map((row) => ({
            ...row,
            submitted_data: row.submitted_data as SubmissionData,
          })),
        )
      }

      setIsLoading(false)
    }

    void fetchInitialSubmissions()

    return () => {
      cancelled = true
    }
  }, [loadSubmissions])

  async function refreshSubmissions() {
    setLoadingError('')
    await updateSubmissions(true)
  }

  async function reviewSubmission(
    submissionId: string,
    decision: 'approved' | 'rejected',
  ) {
    setReviewingId(submissionId)
    setActionError('')
    setSuccessMessage('')

    const { error } = await supabase.rpc('admin_review_catalog_submission', {
      p_submission_id: submissionId,
      p_decision: decision,
      p_review_notes: reviewNotes[submissionId]?.trim() || null,
    })

    if (error) {
      console.error('Catalog review failed:', error)
      setActionError(
        `The submission could not be ${decision}. ${error.message}`,
      )
      setReviewingId(null)
      return
    }

    setSuccessMessage(
      decision === 'approved'
        ? 'Product approved and added to the shared catalog.'
        : 'Submission rejected.',
    )

    setReviewingId(null)
    setReviewNotes((current) => {
      const next = { ...current }
      delete next[submissionId]
      return next
    })

    await updateSubmissions(false)
  }

  function renderProductDetails(data: SubmissionData) {
    const details: [string, string][] = [
      ['Category', categoryLabels[data.category ?? ''] ?? data.category ?? '—'],
      ['Brand', data.brand || '—'],
      ['Product', data.product_name || '—'],
      ['Color', data.color || '—'],
      [
        'Color family',
        colorFamilyLabels[data.color_family ?? ''] ??
          data.color_family ??
          'Other / Unclassified',
      ],
      ['Color number', data.color_number || '—'],
      ['Barcode', data.barcode || '—'],
      [
        'Package weight',
        data.weight_size
          ? `${data.weight_size} ${data.weight_unit ?? ''}`.trim()
          : '—',
      ],
      [
        'Yarn weight',
        data.yarn_weight
          ? (yarnWeightLabels[data.yarn_weight] ?? data.yarn_weight)
          : '—',
      ],
      ['Recommended hook size', data.recommended_hook_size || '—'],
      ['Recommended needle size', data.recommended_needle_size || '—'],
      [
        'Length',
        data.length_value
          ? `${data.length_value} ${data.length_unit ?? ''}`.trim()
          : '—',
      ],
      [
        'Fiber content',
        data.fibers?.length
          ? data.fibers
              .map(
                (fiber) =>
                  `${fiber.fiber_name}${fiber.percentage == null ? '' : ` ${fiber.percentage}%`}`,
              )
              .join(', ')
          : 'Not provided',
      ],
    ]

    return details
  }

  return (
    <main className="catalog-review-page">
      <div className="catalog-review-shell">
        <Header onBack={onBack} backLabel="Back" onSettings={onSettings} />

        <section className="catalog-review-content">
          <p className="eyebrow">Administration</p>
          <h1>Shared Catalog Review</h1>
          <p className="catalog-review-intro">
            Review product information submitted by Bobbins &amp; Bins users.
            Approved products become available in the shared catalog.
          </p>

          {successMessage && (
            <p className="catalog-review-success" role="status">
              {successMessage}
            </p>
          )}

          {actionError && (
            <p className="catalog-review-error" role="alert">
              {actionError}
            </p>
          )}

          {isLoading && <p role="status">Loading pending submissions...</p>}

          {!isLoading && loadingError && (
            <div className="catalog-review-empty">
              <p role="alert">{loadingError}</p>
              <button
                className="button button-primary"
                type="button"
                onClick={() => void refreshSubmissions()}
              >
                Try Again
              </button>
            </div>
          )}

          {!isLoading && !loadingError && submissions.length === 0 && (
            <div className="catalog-review-empty">
              <h2>You're all caught up!</h2>
              <p>There are no pending catalog submissions to review.</p>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => void refreshSubmissions()}
              >
                Refresh
              </button>
            </div>
          )}

          {!isLoading && submissions.length > 0 && (
            <>
              <div className="catalog-review-list-heading">
                <h2>Pending submissions</h2>
                <span>
                  {submissions.length}{' '}
                  {submissions.length === 1 ? 'submission' : 'submissions'}
                </span>
              </div>

              <div className="catalog-review-list">
                {submissions.map((submission) => {
                  const data = submission.submitted_data
                  const isReviewing = reviewingId === submission.id

                  return (
                    <article
                      className="catalog-review-card"
                      key={submission.id}
                    >
                      <div className="catalog-review-card-heading">
                        <div>
                          <p className="catalog-review-category">
                            {categoryLabels[data.category ?? ''] ??
                              data.category ??
                              'Product'}
                          </p>
                          <h2>{data.product_name || 'Unnamed product'}</h2>
                          <p className="catalog-review-brand">
                            {data.brand || 'Brand not provided'}
                          </p>
                        </div>
                        <span className="catalog-review-status">Pending</span>
                      </div>

                      <dl className="catalog-review-details">
                        {renderProductDetails(data).map(([label, value]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>

                      <p className="catalog-review-submitted">
                        Submitted{' '}
                        {new Date(submission.created_at).toLocaleString()}
                      </p>

                      <label
                        className="catalog-review-notes-label"
                        htmlFor={`review-notes-${submission.id}`}
                      >
                        Review notes (optional)
                      </label>
                      <textarea
                        id={`review-notes-${submission.id}`}
                        value={reviewNotes[submission.id] ?? ''}
                        onChange={(event) =>
                          setReviewNotes((current) => ({
                            ...current,
                            [submission.id]: event.target.value,
                          }))
                        }
                        placeholder="Add a note about this decision..."
                        rows={2}
                        disabled={isReviewing}
                      />

                      <div className="catalog-review-actions">
                        <button
                          className="button button-primary"
                          type="button"
                          disabled={reviewingId !== null}
                          onClick={() =>
                            void reviewSubmission(submission.id, 'approved')
                          }
                        >
                          {isReviewing ? 'Processing...' : 'Approve'}
                        </button>
                        <button
                          className="button button-secondary"
                          type="button"
                          disabled={reviewingId !== null}
                          onClick={() =>
                            void reviewSubmission(submission.id, 'rejected')
                          }
                        >
                          Reject
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default CatalogReview
