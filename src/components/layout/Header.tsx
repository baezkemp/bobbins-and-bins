import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import logo from '../../assets/brand-logo.png'
import './Header.css'

interface HeaderProps {
  onBack?: () => void
  onSettings?: () => void
  backLabel?: string
  backDisabled?: boolean
  showSettings?: boolean
  brandTo?: string
  rightContent?: ReactNode
}

function Header({
  onBack,
  onSettings,
  backLabel = 'Back',
  backDisabled = false,
  showSettings = true,
  brandTo = '/app',
  rightContent,
}: HeaderProps) {
  return (
    <header className="app-header">
      {onBack ? (
        <button
          className="app-header-back"
          type="button"
          onClick={onBack}
          disabled={backDisabled}
        >
          <span aria-hidden="true">←</span> {backLabel}
        </button>
      ) : (
        <span className="app-header-spacer" />
      )}

      <Link
        className="app-header-brand"
        to={brandTo}
        aria-label="Bobbins & Bins home"
      >
        <img src={logo} alt="Bobbins & Bins" className="app-header-logo" />
        {/*<div className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div>
          <p className="brand-name">Bobbins &amp; Bins</p>
          <p className="brand-tagline">For every skein, spool &amp; stitch.</p>
        </div>*/}
      </Link>

      {rightContent ??
        (showSettings && onSettings && (
          <button
            className="settings-button"
            type="button"
            aria-label="Settings"
            onClick={onSettings}
          >
            ⚙
          </button>
        ))}
    </header>
  )
}

export default Header
