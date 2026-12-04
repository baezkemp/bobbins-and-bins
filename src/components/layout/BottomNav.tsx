export type BottomNavPage = 'home' | 'stash' | 'find'

interface BottomNavProps {
  activePage: BottomNavPage
  onOpenHome: () => void
  onOpenStash: () => void
  onAdd: () => void
  onFind: () => void
}

function BottomNav({
  activePage,
  onOpenHome,
  onOpenStash,
  onAdd,
  onFind,
}: BottomNavProps) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Main navigation">
      <button
        className={`nav-item ${activePage === 'home' ? 'nav-item-active' : ''}`}
        type="button"
        aria-current={activePage === 'home' ? 'page' : undefined}
        onClick={onOpenHome}
      >
        <span aria-hidden="true">⌂</span>
        Home
      </button>

      <button
        className={`nav-item ${activePage === 'stash' ? 'nav-item-active' : ''}`}
        type="button"
        aria-current={activePage === 'stash' ? 'page' : undefined}
        onClick={onOpenStash}
      >
        <span aria-hidden="true">▱</span>
        My Stash
      </button>

      <button className="nav-item" type="button" onClick={onAdd}>
        <span aria-hidden="true">＋</span>
        Add
      </button>

      <button
        className={`nav-item ${activePage === 'find' ? 'nav-item-active' : ''}`}
        type="button"
        aria-current={activePage === 'find' ? 'page' : undefined}
        onClick={onFind}
      >
        <span aria-hidden="true">⌕</span>
        Find
      </button>
    </nav>
  )
}

export default BottomNav
