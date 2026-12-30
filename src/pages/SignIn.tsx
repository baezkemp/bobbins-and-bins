import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import '../styles/SignIn.css'

interface SignInProps {
  email: string
  password: string
  message: string
  isSubmitting: boolean
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onPasswordReset: () => void
  onGoogleSignIn: () => void
  onBack: () => void
  onCreateAccount: () => void
}

function AuthBrand() {
  return (
    <header className="auth-brand">
      <div className="brand-mark brand-mark-small" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className="brand-name">Bobbins &amp; Bins</p>
      <p className="brand-tagline">For every skein, spool &amp; stitch.</p>
    </header>
  )
}

function SignIn({
  email,
  password,
  message,
  isSubmitting,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onPasswordReset,
  onGoogleSignIn,
  onBack,
  onCreateAccount,
}: SignInProps) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <button className="back-link" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to welcome
        </button>

        <section className="auth-card" aria-labelledby="auth-heading">
          <AuthBrand />

          <div className="auth-copy">
            <h1 id="auth-heading">Welcome back</h1>
            <p>Your stash is waiting right where you left it.</p>
          </div>

          <form className="auth-form" onSubmit={onSubmit}>
            <label className="form-field">
              <span>Email address</span>
              <input
                autoComplete="email"
                onChange={(event) => onEmailChange(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </label>

            <label className="form-field">
              <span>Password</span>
              <div className="password-input-wrap">
                <input
                  autoComplete="current-password"
                  onChange={(event) => onPasswordChange(event.target.value)}
                  placeholder="Enter your password"
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            <button
              className="text-button forgot-link"
              type="button"
              disabled={isSubmitting}
              onClick={onPasswordReset}
            >
              Forgot password?
            </button>

            <button
              className="button button-primary auth-submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Please wait...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <button
            className="button button-google"
            type="button"
            disabled={isSubmitting}
            onClick={onGoogleSignIn}
          >
            <span className="google-g" aria-hidden="true">
              G
            </span>
            Continue with Google
          </button>

          {message && (
            <p className="form-message" role="status" aria-live="polite">
              {message}
            </p>
          )}

          <p className="auth-switch">
            New to Bobbins &amp; Bins?{' '}
            <button
              className="text-button"
              type="button"
              disabled={isSubmitting}
              onClick={onCreateAccount}
            >
              Create an account
            </button>
          </p>
          <p className="auth-legal-links">
            <Link to="/privacy" state={{ returnTo: '/sign-in' }}>
              Privacy Policy
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/terms" state={{ returnTo: '/sign-in' }}>
              Terms of Service
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default SignIn
