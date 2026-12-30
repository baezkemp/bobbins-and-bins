import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'

import aboutMarkdown from '../../docs/policies/about.md?raw'
import privacyMarkdown from '../../docs/policies/privacy-policy.md?raw'
import termsMarkdown from '../../docs/policies/terms-of-service.md?raw'

import Header from '../components/layout/Header'
import '../styles/LegalPages.css'

type LegalPageProps = {
  content: string
}

const returnLabels: Record<string, string> = {
  '/settings': 'Back to Settings',
  '/sign-in': 'Back to Sign In',
  '/create-account': 'Back to Create Account',
}

function LegalPage({ content }: LegalPageProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const state = location.state as { returnTo?: string } | null
  const requestedReturnTo = state?.returnTo

  const returnTo =
    requestedReturnTo && Object.hasOwn(returnLabels, requestedReturnTo)
      ? requestedReturnTo
      : '/'

  const backLabel = returnLabels[returnTo] ?? 'Back to welcome'

  return (
    <main className="legal-page">
      <div className="legal-shell">
        <Header
          onBack={() => navigate(returnTo)}
          backLabel={backLabel}
          brandTo="/"
          showSettings={false}
          rightContent={
            <nav className="legal-nav" aria-label="Information pages">
              <NavLink to="/about" state={{ returnTo }}>
                About
              </NavLink>
              <NavLink to="/privacy" state={{ returnTo }}>
                Privacy
              </NavLink>
              <NavLink to="/terms" state={{ returnTo }}>
                Terms
              </NavLink>
            </nav>
          }
        />

        <article className="legal-content">
          <div className="legal-document">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </article>

        <footer className="legal-footer">
          <Link to="/">Back to Bobbins &amp; Bins</Link>
          <span>For every skein, spool &amp; stitch.</span>
        </footer>
      </div>
    </main>
  )
}

export function AboutPage() {
  return <LegalPage content={aboutMarkdown} />
}

export function PrivacyPolicyPage() {
  return <LegalPage content={privacyMarkdown} />
}

export function TermsPage() {
  return <LegalPage content={termsMarkdown} />
}
