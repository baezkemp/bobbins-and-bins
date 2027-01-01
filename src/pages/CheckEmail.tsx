import PageLayout from '../components/layout/PageLayout'
import Header from '../components/layout/Header'
import '../styles/CheckEmail.css'

interface CheckEmailProps {
  email: string
  message: string
  isSubmitting: boolean
  onBack: () => void
  onResend: () => void
}

function CheckEmail({
  email,
  message,
  isSubmitting,
  onBack,
  onResend,
}: CheckEmailProps) {
  return (
    <PageLayout className="auth-page" width="narrow">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Back to welcome
      </button>

      <section className="auth-card" aria-labelledby="auth-heading">
        {/*<header className="auth-brand">
          <div className="brand-mark brand-mark-small" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className="brand-name">Bobbins &amp; Bins</p>
          <p className="brand-tagline">For every skein, spool &amp; stitch.</p>
        </header>*/}
        <Header />

        <div className="auth-copy">
          <h1 id="auth-heading">Check your inbox</h1>
          <p>We've sent a confirmation link to:</p>
          <p>
            <strong>{email}</strong>
          </p>
          <p>
            Open the email and click the confirmation link to finish creating
            your account.
          </p>
        </div>

        <p className="form-message" role="status" aria-live="polite">
          {message ||
            "Didn't receive it? Check your spam folder or request another email below."}
        </p>

        <button
          className="button button-primary auth-submit confirmation-back-button"
          type="button"
          disabled={isSubmitting}
          onClick={onBack}
        >
          Back to Sign In
        </button>

        <button
          className="button button-secondary confirmation-resend-button"
          type="button"
          disabled={isSubmitting}
          onClick={onResend}
        >
          {isSubmitting ? 'Sending...' : 'Resend confirmation email'}
        </button>
      </section>
    </PageLayout>
  )
}

export default CheckEmail
