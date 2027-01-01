import PageLayout from '../components/layout/PageLayout'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import myStashImage from '../assets/my-stash.png'
import growMyStashImage from '../assets/grow-my-stash.png'
import scanToMyStashImage from '../assets/scan-to-my-stash.png'
import findMyStashImage from '../assets/find-my-stash.png'
import '../styles/Dashboard.css'

interface DashboardProps {
  onOpenStash: () => void
  onAddSupply: () => void
  onFind: () => void
  onScanSupply: () => void
  onNotice: (notice: string) => void
  onSettings: () => void
  onSignOut: () => void
  isSubmitting: boolean
  notice: string
}

type DashboardIconName = 'stash' | 'grow' | 'scan' | 'find'

function DashboardIcon({ name }: { name: DashboardIconName }) {
  const common = {
    width: 34,
    height: 34,
    viewBox: '0 0 36 36',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (name) {
    case 'stash':
      return (
        <svg {...common}>
          <path d="M7 13.5 18 7l11 6.5v13L18 33 7 26.5v-13Z" />
          <path d="m7.5 13.8 10.5 6.4 10.5-6.4M18 20.2V33" />
          <path d="m12 10 11 6.5" />
        </svg>
      )
    case 'grow':
      return (
        <svg {...common}>
          <path d="M18 30V16" />
          <path d="M18 21c-8 0-12-4.5-12-11 7.5 0 12 3.5 12 11Z" />
          <path d="M18 16c0-6.5 4.5-11 12-11 0 6.5-4 11-12 11Z" />
          <path d="M10 30h16" />
        </svg>
      )
    case 'scan':
      return (
        <svg {...common}>
          <path d="M12 6H8a2 2 0 0 0-2 2v4M24 6h4a2 2 0 0 1 2 2v4M6 24v4a2 2 0 0 0 2 2h4M30 24v4a2 2 0 0 1-2 2h-4" />
          <path d="M11 18h14M14 14v8M18 14v8M22 14v8" />
        </svg>
      )
    case 'find':
      return (
        <svg {...common}>
          <circle cx="15.5" cy="15.5" r="8.5" />
          <path d="m22 22 7 7" />
          <path d="M12 15.5h7" />
        </svg>
      )
  }
}

function Dashboard({
  onOpenStash,
  onAddSupply,
  onFind,
  onScanSupply,
  onNotice,
  onSettings,
  onSignOut,
  isSubmitting,
  notice,
}: DashboardProps) {
  const dashboardActions: {
    icon: DashboardIconName
    image: string
    title: string
    subtitle: string
    color: string
  }[] = [
    {
      icon: 'stash',
      image: myStashImage,
      title: 'My Stash',
      subtitle: 'Explore your collection',
      color: 'sage',
    },
    {
      icon: 'grow',
      image: growMyStashImage,
      title: 'Grow My Stash',
      subtitle: 'Add something new',
      color: 'honey',
    },
    {
      icon: 'scan',
      image: scanToMyStashImage,
      title: 'Scan to My Stash',
      subtitle: 'Identify a product',
      color: 'terracotta',
    },
    {
      icon: 'find',
      image: findMyStashImage,
      title: 'Find in My Stash',
      subtitle: 'Do you already have it?',
      color: 'warm-gray',
    },
  ]

  function handleAction(icon: DashboardIconName) {
    switch (icon) {
      case 'stash':
        onOpenStash()
        break
      case 'grow':
        onAddSupply()
        break
      case 'scan':
        onScanSupply()
        break
      case 'find':
        onFind()
        break
    }
  }

  return (
    <PageLayout className="dashboard-page" width="wide">
      <Header onSettings={onSettings} />

      <section className="dashboard-welcome">
        <h1>Hello, maker!</h1>
        <p className="dashboard-subtitle">
          What are we keeping track of today?
        </p>
      </section>

      <section className="dashboard-actions" aria-label="Main actions">
        {dashboardActions.map((action) => (
          <button
            className={`dashboard-card dashboard-card-${action.color}`}
            key={action.title}
            type="button"
            onClick={() => handleAction(action.icon)}
          >
            <span className="dashboard-card-icon">
              <DashboardIcon name={action.icon} />
            </span>
            <span className="dashboard-card-title">{action.title}</span>
            <span className="dashboard-card-description">
              {action.subtitle}
            </span>
            <img
              className="dashboard-card-image"
              src={action.image}
              alt=""
              aria-hidden="true"
            />
          </button>
        ))}
      </section>

      <section className="inspiration-card">
        <p className="eyebrow">A Little Inspiration</p>
        <p className="inspiration-copy">
          Every stitch, every color, every little project starts with an idea.
        </p>
      </section>

      {notice && (
        <p className="dashboard-notice" role="status" aria-live="polite">
          {notice}
        </p>
      )}

      <footer className="dashboard-footer">
        <button
          className="dashboard-signout"
          type="button"
          disabled={isSubmitting}
          onClick={onSignOut}
        >
          {isSubmitting ? 'Signing out...' : 'Sign out'}
        </button>
      </footer>

      <BottomNav
        activePage="home"
        onOpenHome={() => onNotice('You are on Home.')}
        onOpenStash={onOpenStash}
        onAdd={onAddSupply}
        onFind={onFind}
      />
    </PageLayout>
  )
}

export default Dashboard
