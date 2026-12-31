import { useEffect, useState, type FormEvent } from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './services/supabase'
import {
  AboutPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/LegalPages'
import Welcome from './pages/Welcome'
import SignIn from './pages/SignIn'
import CreateAccount from './pages/CreateAccount'
import CheckEmail from './pages/CheckEmail'
import Dashboard from './pages/Dashboard'
import FindInMyStash from './pages/FindInMyStash'
import MyStash, { type StashView } from './pages/MyStash'
import AddSupply from './pages/AddSupply'
import Settings from './pages/Settings'
import SupplyDetails from './pages/SupplyDetails'
import CategorySetup, { type StashCategory } from './pages/CategorySetup'
import CatalogLookup, { type CatalogProduct } from './pages/CatalogLookup'
import CatalogReview from './pages/CatalogReview'
import ResetPassword from './pages/ResetPassword'
import BarcodeScanner from './pages/BarcodeScanner'
import './App.css'

type ReturnPage = 'app' | 'my-stash' | 'find' | 'supply-details'

type AddSupplyRouteState = {
  returnTo?: ReturnPage
  entryId?: string
  barcode?: string
  catalogProduct?: CatalogProduct
}

function App() {
  return <AppRoutes />
}

const hasExpiredRecoveryLink = (() => {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const searchParams = new URLSearchParams(window.location.search)

  const recoveryLinkError =
    hashParams.get('error_code') || searchParams.get('error_code')

  return recoveryLinkError === 'otp_expired'
})()

function AppRoutes() {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname, location.search])

  const isPublicInfoPage = [
    '/about',
    '/contact',
    '/privacy',
    '/terms',
  ].includes(location.pathname)
  const authRedirectUrl = new URL(
    import.meta.env.BASE_URL,
    window.location.origin,
  ).toString()

  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(false)

  const [recoveryMode, setRecoveryMode] = useState(hasExpiredRecoveryLink)
  const [recoveryError, setRecoveryError] = useState(
    hasExpiredRecoveryLink
      ? 'This password reset link is invalid or has expired.'
      : '',
  )
  const [resetLinkSent, setResetLinkSent] = useState(false)

  const [stashView, setStashView] = useState<StashView>('simple_list')
  const [stashViewReady, setStashViewReady] = useState(false)

  const [categorySetupStatus, setCategorySetupStatus] = useState<
    'checking' | 'needed' | 'complete' | 'error'
  >('checking')
  const [categorySetupError, setCategorySetupError] = useState('')
  const [isSavingCategories, setIsSavingCategories] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [confirmationEmail, setConfirmationEmail] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isRequestingLink, setIsRequestingLink] = useState(false)
  const [dashboardNotice, setDashboardNotice] = useState('')
  const [addSupplyNotice, setAddSupplyNotice] = useState('')

  useEffect(() => {
    let mounted = true

    async function restoreSession() {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Could not restore session:', error.message)
      }

      if (mounted) {
        setSession(data.session)
        setAuthReady(true)
      }
    }

    void restoreSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setAuthReady(true)

      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true)
        setRecoveryError('')
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!authReady || !session || recoveryMode) return

    let cancelled = false

    async function checkCategorySetup() {
      setCategorySetupStatus('checking')
      setCategorySetupError('')

      const { data, error } = await supabase
        .from('user_preferences')
        .select('user_id')
        .eq('user_id', session!.user.id)
        .maybeSingle()

      if (cancelled) return

      if (error) {
        console.error('Could not check category setup:', error.message)
        setCategorySetupError(
          'We could not load your preferences. Please try again.',
        )
        setCategorySetupStatus('error')
        return
      }

      setCategorySetupStatus(data ? 'complete' : 'needed')
    }

    void checkCategorySetup()

    return () => {
      cancelled = true
    }
  }, [authReady, session, recoveryMode])

  const userId = session?.user.id
  useEffect(() => {
    let cancelled = false

    async function loadStashView() {
      setStashViewReady(false)

      if (!userId) {
        setStashView('simple_list')
        setStashViewReady(true)
        return
      }

      const { data, error } = await supabase
        .from('user_preferences')
        .select('default_stash_view')
        .eq('user_id', userId)
        .maybeSingle()

      if (cancelled) return

      if (error) {
        console.error('Could not load default stash view:', error.message)
        setStashView('simple_list')
      } else {
        const savedView = data?.default_stash_view

        if (
          savedView === 'simple_list' ||
          savedView === 'detailed_list' ||
          savedView === 'card_view'
        ) {
          setStashView(savedView)
        } else {
          setStashView('simple_list')
        }
      }

      setStashViewReady(true)
    }

    void loadStashView()

    return () => {
      cancelled = true
    }
  }, [userId])

  const allStashCategories: StashCategory[] = [
    'yarn',
    'embroidery_floss',
    'crochet_thread',
    'sewing_thread',
  ]

  async function saveCategorySetup(selectedCategories: StashCategory[]) {
    if (!session || selectedCategories.length === 0) return

    setIsSavingCategories(true)
    setCategorySetupError('')

    try {
      const userId = session.user.id

      // Save the selected categories.
      const { error: saveCategoriesError } = await supabase
        .from('user_stash_categories')
        .upsert(
          selectedCategories.map((category) => ({
            user_id: userId,
            category,
          })),
          { onConflict: 'user_id,category' },
        )

      if (saveCategoriesError) throw saveCategoriesError

      // Remove any categories the user did not select.
      const { data: existingCategories, error: loadCategoriesError } =
        await supabase
          .from('user_stash_categories')
          .select('category')
          .eq('user_id', userId)

      if (loadCategoriesError) throw loadCategoriesError

      const categoriesToRemove = (existingCategories ?? [])
        .map((item) => item.category as StashCategory)
        .filter((category) => !selectedCategories.includes(category))

      if (categoriesToRemove.length > 0) {
        const { error: removeCategoriesError } = await supabase
          .from('user_stash_categories')
          .delete()
          .eq('user_id', userId)
          .in('category', categoriesToRemove)

        if (removeCategoriesError) throw removeCategoriesError
      }

      // Create the preferences record to mark setup as complete.
      const { error: savePreferencesError } = await supabase
        .from('user_preferences')
        .upsert({ user_id: userId }, { onConflict: 'user_id' })

      if (savePreferencesError) throw savePreferencesError

      setCategorySetupStatus('complete')
    } catch (error) {
      console.error('Could not save category setup:', error)
      setCategorySetupError(
        'We could not save your preferences. Please try again.',
      )
    } finally {
      setIsSavingCategories(false)
    }
  }

  function skipCategorySetup() {
    void saveCategorySetup(allStashCategories)
  }

  function openSettings() {
    navigate('/settings', {
      state: { returnTo: location.pathname },
    })
  }

  function openAuth(path: string) {
    setMessage('')
    navigate(path)
  }

  function openAddSupply(returnTo: ReturnPage, notice = '') {
    setAddSupplyNotice(notice)
    navigate('/add-supply', { state: { returnTo } })
  }

  function openEditSupply(entryId: string, returnTo: ReturnPage = 'my-stash') {
    setAddSupplyNotice('')
    navigate('/add-supply', {
      state: {
        returnTo,
        entryId,
      } satisfies AddSupplyRouteState,
    })
  }

  function openSupplyDetails(entryId: string) {
    navigate(`/supply/${entryId}`, {
      state: { returnTo: location.pathname + location.search },
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    const isCreatingAccount = location.pathname === '/create-account'

    if (isCreatingAccount && password !== confirmation) {
      setMessage(
        'Your passwords do not match. Please check them and try again.',
      )
      return
    }

    setIsSubmitting(true)

    try {
      if (isCreatingAccount) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: authRedirectUrl,
          },
        })

        if (error) throw error

        if (data.session) {
          setSession(data.session)
          navigate('/app', { replace: true })
        } else {
          setConfirmationEmail(email)
          navigate('/check-email', { state: { email } })
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        setSession(data.session)
        setMessage('')
        navigate('/app', { replace: true })
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handlePasswordReset(): Promise<boolean> {
    if (!email.trim()) {
      setMessage('Enter your email address first, then select Forgot password.')
      return false
    }

    setIsRequestingLink(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: authRedirectUrl,
      })

      if (error) throw error

      setMessage(
        'If an account exists for that email, a password reset link will be sent.',
      )

      return true
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'We could not send the reset email. Please try again.',
      )

      return false
    } finally {
      setIsRequestingLink(false)
    }
  }

  async function handleRequestNewResetLink() {
    setResetLinkSent(false)

    const sent = await handlePasswordReset()

    if (sent) {
      setResetLinkSent(true)
    }
  }

  async function handlePasswordUpdate(newPassword: string) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) throw error
  }

  async function handleResetContinue() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Could not finish password reset sign-out:', error.message)
      return
    }

    setSession(null)
    setRecoveryMode(false)
    setRecoveryError('')
    setMessage('')
    navigate('/sign-in', { replace: true })
  }

  async function handleResendConfirmation() {
    const emailToConfirm = confirmationEmail || email

    if (!emailToConfirm) {
      setMessage(
        'Please return to account creation and enter your email address.',
      )
      return
    }

    setIsSubmitting(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: emailToConfirm,
        options: { emailRedirectTo: authRedirectUrl },
      })

      if (error) throw error

      setMessage(
        'A new confirmation email has been sent. Please check your inbox.',
      )
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'We could not resend the email. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    setIsSubmitting(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: authRedirectUrl },
      })

      if (error) throw error
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Google sign-in could not be started. Please try again.',
      )
      setIsSubmitting(false)
    }
  }

  async function handleSignOut() {
    setIsSubmitting(true)
    setDashboardNotice('')

    const { error } = await supabase.auth.signOut()

    setIsSubmitting(false)

    if (error) {
      setDashboardNotice(`We couldn't sign you out: ${error.message}`)
    } else {
      setSession(null)
      setMessage('')
      navigate('/', { replace: true })
    }
  }

  if (!authReady && !isPublicInfoPage) {
    return <p>Loading Bobbins &amp; Bins...</p>
  }

  if (recoveryMode && !isPublicInfoPage) {
    return (
      <ResetPassword
        recoveryError={recoveryError}
        onSubmit={handlePasswordUpdate}
        onContinue={handleResetContinue}
        onRequestNewLink={handleRequestNewResetLink}
        requestMessage={message}
        isRequestingLink={isRequestingLink}
        email={email}
        onEmailChange={setEmail}
        requestSent={resetLinkSent}
      />
    )
  }

  if (session && categorySetupStatus === 'checking' && !isPublicInfoPage) {
    return <p>Loading your preferences...</p>
  }

  if (session && categorySetupStatus === 'error' && !isPublicInfoPage) {
    return (
      <main className="category-setup-page">
        <section className="category-setup-card">
          <p role="alert">{categorySetupError}</p>
          <button
            className="button button-primary"
            type="button"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </section>
      </main>
    )
  }

  if (
    session &&
    categorySetupStatus === 'needed' &&
    !isPublicInfoPage &&
    location.pathname !== '/category-setup-test'
  ) {
    return (
      <CategorySetup
        onSave={saveCategorySetup}
        onSkip={skipCategorySetup}
        isSaving={isSavingCategories}
        errorMessage={categorySetupError}
      />
    )
  }

  const checkEmailState = location.state as { email?: string } | null
  const emailForConfirmation = checkEmailState?.email || confirmationEmail

  const addSupplyState = location.state as AddSupplyRouteState | null
  const addSupplyReturnTo: ReturnPage =
    addSupplyState?.returnTo === 'my-stash'
      ? 'my-stash'
      : addSupplyState?.returnTo === 'find'
        ? 'find'
        : addSupplyState?.returnTo === 'supply-details'
          ? 'supply-details'
          : 'app'
  const detailsRouteState = location.state as { returnTo?: string } | null
  const detailsReturnTo = detailsRouteState?.returnTo || '/my-stash'
  const editingEntryId = addSupplyState?.entryId

  return (
    <Routes>
      <Route
        path="/"
        element={
          session ? (
            <Navigate to="/app" replace />
          ) : (
            <Welcome
              onSignIn={() => openAuth('/sign-in')}
              onCreateAccount={() => openAuth('/create-account')}
            />
          )
        }
      />

      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />

      <Route
        path="/sign-in"
        element={
          session ? (
            <Navigate to="/app" replace />
          ) : (
            <SignIn
              email={email}
              password={password}
              message={message}
              isSubmitting={isSubmitting}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onSubmit={handleSubmit}
              onPasswordReset={handlePasswordReset}
              onGoogleSignIn={handleGoogleSignIn}
              onBack={() => openAuth('/')}
              onCreateAccount={() => openAuth('/create-account')}
            />
          )
        }
      />

      <Route
        path="/create-account"
        element={
          session ? (
            <Navigate to="/app" replace />
          ) : (
            <CreateAccount
              name={name}
              email={email}
              password={password}
              confirmation={confirmation}
              message={message}
              isSubmitting={isSubmitting}
              onNameChange={setName}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onConfirmationChange={setConfirmation}
              onSubmit={handleSubmit}
              onGoogleSignIn={handleGoogleSignIn}
              onBack={() => openAuth('/')}
              onSignIn={() => openAuth('/sign-in')}
            />
          )
        }
      />

      {/* TEMPORARY: Remove after Category Setup layout testing. */}
      <Route
        path="/category-setup-test"
        element={
          session ? (
            <CategorySetup
              onSave={saveCategorySetup}
              onSkip={skipCategorySetup}
              isSaving={isSavingCategories}
              errorMessage={categorySetupError}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/check-email"
        element={
          session ? (
            <Navigate to="/app" replace />
          ) : (
            <CheckEmail
              email={emailForConfirmation}
              message={message}
              isSubmitting={isSubmitting}
              onBack={() => openAuth('/sign-in')}
              onResend={handleResendConfirmation}
            />
          )
        }
      />

      <Route
        path="/app"
        element={
          session ? (
            <Dashboard
              onOpenStash={() => {
                setDashboardNotice('')
                navigate('/my-stash')
              }}
              onAddSupply={() => openAddSupply('app')}
              onFind={() => navigate('/find')}
              onScanSupply={() => navigate('/scan')}
              onNotice={setDashboardNotice}
              onSettings={openSettings}
              onSignOut={handleSignOut}
              isSubmitting={isSubmitting}
              notice={dashboardNotice}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/scan"
        element={
          session ? (
            <BarcodeScanner
              onBack={() => navigate('/app')}
              onSettings={openSettings}
              onManualEntry={(barcode) => {
                const cleanedBarcode = barcode.trim()

                if (!cleanedBarcode) {
                  navigate('/add-supply', {
                    state: {
                      returnTo: 'app',
                      barcode: '',
                    } satisfies AddSupplyRouteState,
                  })
                  return
                }

                navigate('/catalog-lookup', {
                  state: { barcode: cleanedBarcode },
                })
              }}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/catalog-lookup"
        element={
          session ? (
            <CatalogLookup
              barcode={
                (location.state as { barcode?: string } | null)?.barcode ?? ''
              }
              onBack={() => navigate('/scan')}
              onSettings={openSettings}
              onEnterManually={() => {
                const state = location.state as { barcode?: string } | null
                navigate('/add-supply', {
                  state: {
                    returnTo: 'app',
                    barcode: state?.barcode ?? '',
                  } satisfies AddSupplyRouteState,
                })
              }}
              onUseProduct={(catalogProduct) => {
                navigate('/add-supply', {
                  state: {
                    returnTo: 'app',
                    barcode:
                      (location.state as { barcode?: string } | null)
                        ?.barcode ?? '',
                    catalogProduct,
                  } satisfies AddSupplyRouteState,
                })
              }}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/my-stash"
        element={
          session && stashViewReady ? (
            <MyStash
              onBack={() => navigate('/app')}
              onSettings={openSettings}
              notice={dashboardNotice}
              onAddSupply={() => openAddSupply('my-stash')}
              onFind={() => navigate('/find')}
              onEditSupply={openEditSupply}
              onViewSupply={openSupplyDetails}
              view={stashView}
              onViewChange={setStashView}
            />
          ) : session ? (
            <p>Loading your stash preferences...</p>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/find"
        element={
          session ? (
            <FindInMyStash
              onBack={() => navigate('/app')}
              onSettings={openSettings}
              notice={dashboardNotice}
              onAddSupply={() => openAddSupply('find')}
              onOpenStash={() => navigate('/my-stash')}
              onViewSupply={openSupplyDetails}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/supply/:entryId"
        element={
          session ? (
            <SupplyDetails
              onBack={() => navigate(detailsReturnTo)}
              onEdit={(entryId) => openEditSupply(entryId, 'supply-details')}
              onSettings={openSettings}
              notice={dashboardNotice}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/add-supply"
        element={
          session ? (
            <AddSupply
              entryId={editingEntryId}
              initialBarcode={addSupplyState?.barcode}
              initialCatalogProduct={addSupplyState?.catalogProduct}
              onBack={() => {
                if (addSupplyReturnTo === 'supply-details' && editingEntryId) {
                  navigate(`/supply/${editingEntryId}`)
                } else {
                  navigate(
                    addSupplyReturnTo === 'my-stash' ? '/my-stash' : '/app',
                  )
                }
              }}
              onSaved={() => {
                setAddSupplyNotice('')

                if (editingEntryId) {
                  if (addSupplyReturnTo === 'supply-details') {
                    navigate(`/supply/${editingEntryId}`)
                  } else if (addSupplyReturnTo === 'find') {
                    navigate('/find')
                  } else {
                    navigate('/my-stash')
                  }
                } else {
                  navigate('/my-stash')
                }
              }}
              notice={addSupplyNotice}
              onSettings={openSettings}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/settings"
        element={
          session ? (
            <Settings
              onDefaultViewChange={setStashView}
              onCatalogReview={() => navigate('/catalog-review')}
              onBack={() => {
                const state = location.state as { returnTo?: string } | null
                navigate(state?.returnTo || '/app')
              }}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/catalog-review"
        element={
          session ? (
            session.user.app_metadata?.role === 'admin' ? (
              <CatalogReview
                onBack={() => navigate('/app')}
                onSettings={openSettings}
              />
            ) : (
              <Navigate to="/app" replace />
            )
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
