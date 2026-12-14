import { useState, type FormEvent } from 'react'
import '../styles/ResetPassword.css'

interface ResetPasswordProps {
  recoveryError: string
  onSubmit: (password: string) => Promise<void>
  onContinue: () => void
  onRequestNewLink: () => void
  requestMessage: string
  isRequestingLink: boolean
  email: string
  onEmailChange: (email: string) => void
  requestSent: boolean
}

function ResetPassword({
  recoveryError,
  onSubmit,
  onContinue,
  onRequestNewLink,
  requestMessage,
  isRequestingLink,
  email,
  onEmailChange,
  requestSent,
}: ResetPasswordProps) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [message, setMessage] = useState('')
  const [isComplete, setIsComplete] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    if (password !== confirmation) {
      setMessage(
        'Your passwords do not match. Please check them and try again.',
      )
      return
    }

    setIsSubmitting(true)

    try {
      await onSubmit(password)
      setIsComplete(true)
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'We could not update your password. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <section className="auth-card reset-password-card">
          <header className="auth-brand">
            <div className="brand-mark brand-mark-small" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className="brand-name">Bobbins &amp; Bins</p>
            <p className="brand-tagline">
              For every skein, spool &amp; stitch.
            </p>
          </header>

          {isComplete ? (
            <div className="auth-copy reset-password-copy">
              <h1 id="reset-password-heading">Password updated!</h1>
              <p>
                Your Bobbins &amp; Bins password has been changed successfully.
                You can now sign in using your new password.
              </p>
              <button
                className="button button-primary auth-submit"
                type="button"
                onClick={onContinue}
              >
                Continue to Sign In
              </button>
            </div>
          ) : requestSent ? (
            <div className="auth-copy reset-password-copy">
              <h1 id="reset-password-heading">Check Your Email</h1>
              <p>
                If an account exists for that email, a password reset link will
                be sent.
              </p>
              <p>
                Check your inbox for the new link. It may take a few minutes to
                arrive. If you don't see it, check your spam folder.
              </p>
              <button
                className="button button-primary auth-submit"
                type="button"
                onClick={onContinue}
              >
                Return to Sign In
              </button>
            </div>
          ) : recoveryError ? (
            <div className="auth-copy reset-password-copy">
              <h1 id="reset-password-heading">Reset link unavailable</h1>
              <p role="alert">{recoveryError}</p>
              <p>
                Password reset links can expire or only be used once. You can
                request a new link to continue.
              </p>
              {requestMessage && (
                <p role="status" aria-live="polite">
                  {requestMessage}
                </p>
              )}

              <label className="form-field reset-email-field">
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

              <button
                className="button button-primary auth-submit"
                type="button"
                disabled={isRequestingLink}
                onClick={onRequestNewLink}
              >
                {isRequestingLink ? 'Sending...' : 'Request a New Reset Link'}
              </button>

              <button
                className="button button-secondary auth-submit"
                type="button"
                onClick={onContinue}
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="auth-copy reset-password-copy">
                <h1 id="reset-password-heading">Choose a new password</h1>
                <p>Enter a new password for your Bobbins &amp; Bins account.</p>
              </div>

              <form className="auth-form" onSubmit={handleSubmit}>
                <label className="form-field">
                  <span>New password</span>
                  <div className="password-input-wrap">
                    <input
                      autoComplete="new-password"
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your new password"
                      required
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                    />
                    <button
                      className="password-toggle"
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>

                <label className="form-field">
                  <span>Confirm new password</span>
                  <div className="password-input-wrap">
                    <input
                      autoComplete="new-password"
                      onChange={(event) => setConfirmation(event.target.value)}
                      placeholder="Enter your new password again"
                      required
                      type={showConfirmation ? 'text' : 'password'}
                      value={confirmation}
                    />
                    <button
                      className="password-toggle"
                      type="button"
                      onClick={() => setShowConfirmation((visible) => !visible)}
                      aria-label={
                        showConfirmation ? 'Hide password' : 'Show password'
                      }
                    >
                      {showConfirmation ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>

                <button
                  className="button button-primary auth-submit"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Updating password...' : 'Update Password'}
                </button>
              </form>

              {message && (
                <p className="form-message" role="alert" aria-live="polite">
                  {message}
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default ResetPassword
