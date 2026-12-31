import type { ReactNode } from 'react'
import './PageLayout.css'

type PageLayoutProps = {
  children: ReactNode
  width?: 'wide' | 'narrow'
  className?: string
}

function PageLayout({
  children,
  width = 'wide',
  className = '',
}: PageLayoutProps) {
  return (
    <main className={`page-layout ${className}`.trim()}>
      <div className={`page-layout__inner page-layout__inner--${width}`}>
        {children}
      </div>
    </main>
  )
}

export default PageLayout
