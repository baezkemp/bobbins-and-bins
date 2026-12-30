import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import '../styles/CreateAccount.css'

interface CreateAccountProps {
  name: string
  email: string
  password: string
  confirmation: string
  message: string
  isSubmitting: boolean
  onNameChange: (value: string) => void
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onConfirmationChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onGoogleSignIn: () => void
  onBack: () => void
  onSignIn: () => void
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

function CreateAccount({
  name,
  email,
  password,
  confirmation,
  message,
  isSubmitting,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onConfirmationChange,
  onSubmit,
  onGoogleSignIn,
  onBack,
  onSignIn,
}: CreateAccountProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmationPassword, setShowConfirmationPassword] =
    useState(false)

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <button className="back-link" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to welcome
        </button>

        <section className="auth-card" aria-labelledby="auth-heading">
          <AuthBrand />

          <div className="auth-copy">
            <h1 id="auth-heading">Create your account</h1>
            <p>Make a little room for everything you create.</p>
          </div>

          <form className="auth-form" onSubmit={onSubmit}>
            <label className="form-field">
              <span>Your name</span>
              <input
                autoComplete="name"
                onChange={(event) => onNameChange(event.target.value)}
                placeholder="Name"
                required
                type="text"
                value={name}
              />
            </label>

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
                  autoComplete="new-password"
                  onChange={(event) => onPasswordChange(event.target.value)}
                  placeholder="Enter your password"
                  required
                  type={showPassword ? 'text' : 'password'}
                  minLength={8}
                  pattern="^(?=.*[0-9]).{8,}$"
                  title="Use at least 8 characters and include at least one number."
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

            <p className="field-hint">
              Use at least 8 characters, including a number.
            </p>

            <label className="form-field">
              <span>Confirm password</span>
              <div className="password-input-wrap">
                <input
                  autoComplete="new-password"
                  onChange={(event) => onConfirmationChange(event.target.value)}
                  placeholder="Enter your password again"
                  required
                  type={showConfirmationPassword ? 'text' : 'password'}
                  value={confirmation}
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() =>
                    setShowConfirmationPassword((visible) => !visible)
                  }
                  aria-label={
                    showConfirmationPassword
                      ? 'Hide confirmation password'
                      : 'Show confirmation password'
                  }
                >
                  {showConfirmationPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            <button
              className="button button-primary auth-submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Please wait...' : 'Create Account'}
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
            Already have an account?{' '}
            <button
              className="text-button"
              type="button"
              disabled={isSubmitting}
              onClick={onSignIn}
            >
              Sign in
            </button>
          </p>
          <p className="auth-legal-links">
            <Link to="/privacy" state={{ returnTo: '/create-account' }}>
              Privacy Policy
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/terms" state={{ returnTo: '/create-account' }}>
              Terms of Service
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default CreateAccount
