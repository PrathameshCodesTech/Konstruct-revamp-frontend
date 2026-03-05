import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

const COLLAPSE_KEY = 'kst-sidebar-collapsed'

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === 'true')
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleCollapse = () =>
    setCollapsed(c => {
      localStorage.setItem(COLLAPSE_KEY, String(!c))
      return !c
    })

  // Close mobile sidebar on resize to desktop
  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 768) setMobileOpen(false) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      overflow: 'hidden',
      background: 'var(--background)',
    }}>

      {/* ── Sidebar (desktop — always in flow) ── */}
      <div className="desktop-sidebar" style={{ flexShrink: 0 }}>
        <Sidebar
          collapsed={collapsed}
          onToggle={toggleCollapse}
          mobileOpen={false}
          onMobileClose={() => {}}
        />
      </div>

      {/* ── Sidebar (mobile — overlays) ── */}
      {mobileOpen && (
        <div className="mobile-sidebar" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 200,
          height: '100vh',
        }}>
          <Sidebar
            collapsed={false}
            onToggle={() => {}}
            mobileOpen={mobileOpen}
            onMobileClose={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* ── Right side: Topbar + Content ── */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        overflow: 'hidden',
      }}>
        <Topbar onMobileMenuOpen={() => setMobileOpen(true)} />

        {/* Page content — scrollable */}
        <main style={{
          flex: 1,
          overflow: 'auto',
          background: 'var(--background)',
        }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
        }
        @media (min-width: 769px) {
          .mobile-sidebar { display: none !important; }
        }
      `}</style>
    </div>
  )
}
