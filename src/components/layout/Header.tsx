
interface HeaderProps {
  onSettings: () => void
}

function Header({ onSettings }: HeaderProps) {
  return (
    <header className="dashboard-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div>
          <p className="brand-name">Bobbins &amp; Bins</p>
          <p className="brand-tagline">
            For every skein, spool &amp; stitch.
          </p>
        </div>
      </div>

      <button
        className="settings-button"
        type="button"
        aria-label="Settings"
        onClick={onSettings}
      >
        ⚙
      </button>
    </header>
  )
}

export default Header
