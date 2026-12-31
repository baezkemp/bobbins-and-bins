import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'

import aboutMarkdown from '../../docs/policies/about.md?raw'
import privacyMarkdown from '../../docs/policies/privacy-policy.md?raw'
import termsMarkdown from '../../docs/policies/terms-of-service.md?raw'
import PageLayout from '../components/layout/PageLayout'
import Header from '../components/layout/Header'
import '../styles/LegalPages.css'

type LegalPageProps = {
  content: string
}

const contactMarkdown = `# Contact Us

Have a question, need help with your inventory, or want to report a problem? We're happy to hear from you.

## Email Support

The best way to reach the Bobbins & Bins support team is by email:

**[support@bobbinsandbins.com](mailto:support@bobbinsandbins.com)**

You can contact us about:

- Questions about using Bobbins & Bins
- Technical issues, errors, or unexpected behavior
- Barcode lookups and shared catalog information
- Account or sign-in assistance
- Privacy questions or requests involving your account information
- Suggestions or feedback

## When You Contact Us

Please include a description of what happened and any details that might help us understand the issue.

If you're reporting a technical problem, it can be helpful to include:
- What you were trying to do
- What happened instead
- The page or feature where you encountered the problem
- The type of device or browser you're using

**Please don't email your password or other sensitive account information.**

## Other Information

You can learn more about Bobbins & Bins on our [About page](/about), or review our [Privacy Policy](/privacy) and [Terms of Service](/terms).

---

**Bobbins & Bins**  
_For every skein, spool & stitch._
`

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
    <PageLayout className="legal-page" width="wide">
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
            <NavLink to="/contact" state={{ returnTo }}>
              Contact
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
    </PageLayout>
  )
}

export function AboutPage() {
  return <LegalPage content={aboutMarkdown} />
}

export function ContactPage() {
  return <LegalPage content={contactMarkdown} />
}

export function PrivacyPolicyPage() {
  return <LegalPage content={privacyMarkdown} />
}

export function TermsPage() {
  return <LegalPage content={termsMarkdown} />
}
