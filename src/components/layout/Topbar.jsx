import { useLocation } from 'react-router-dom'

const PAGE_TITLES = {
  '/dashboard':             { label: 'Dashboard',     crumb: ['Overview', 'Dashboard'] },
  '/dashboard/nodes':       { label: 'Project Tree',  crumb: ['Overview', 'Project Tree'] },
  '/dashboard/towers':      { label: 'Towers',        crumb: ['Physical', 'Towers'] },
  '/dashboard/floors':      { label: 'Floors',        crumb: ['Physical', 'Floors'] },
  '/dashboard/zones':       { label: 'Zones',         crumb: ['Physical', 'Zones'] },
  '/dashboard/units':       { label: 'Units',         crumb: ['Physical', 'Units'] },
  '/dashboard/rooms':       { label: 'Rooms',         crumb: ['Physical', 'Rooms'] },
  '/dashboard/checklists':  { label: 'Checklists',    crumb: ['Operations', 'Checklists'] },
  '/dashboard/workflows':   { label: 'Workflows',     crumb: ['Operations', 'Workflows'] },
  '/dashboard/roles':       { label: 'Roles',         crumb: ['Admin', 'Roles'] },
  '/dashboard/memberships': { label: 'Memberships',   crumb: ['Admin', 'Memberships'] },
}

const MenuIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="6" x2="20" y2="6"/>
    <line x1="4" y1="12" x2="20" y2="12"/>
    <line x1="4" y1="18" x2="20" y2="18"/>
  </svg>
)

const ChevronRight = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18l6-6-6-6"/>
  </svg>
)

export function Topbar({ onMobileMenuOpen }) {
  const { pathname } = useLocation()

  // Match exact or prefix (for nested detail pages)
  const match = Object.entries(PAGE_TITLES)
    .sort((a, b) => b[0].length - a[0].length) // longest match first
    .find(([key]) => pathname === key || pathname.startsWith(key + '/'))

  const { label, crumb } = match?.[1] ?? { label: 'Konstruct', crumb: [] }

  return (
    <header style={{
      height: '56px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      padding: '0 24px',
      borderBottom: '2px solid var(--border)',
      background: 'var(--card)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      flexShrink: 0,
    }}>

      {/* Mobile hamburger */}
      <button
        onClick={onMobileMenuOpen}
        className="topbar-hamburger"
        style={{
          display: 'none',
          background: 'transparent',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          color: 'var(--foreground)',
          cursor: 'pointer',
          padding: '6px',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <MenuIcon />
      </button>

      {/* Breadcrumb */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flex: 1,
        overflow: 'hidden',
      }}>
        {crumb.map((part, i) => (
          <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {i > 0 && (
              <span style={{ color: 'var(--muted-foreground)', flexShrink: 0 }}>
                <ChevronRight />
              </span>
            )}
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: i === crumb.length - 1 ? '14px' : '12px',
              fontWeight: i === crumb.length - 1 ? '700' : '500',
              color: i === crumb.length - 1 ? 'var(--foreground)' : 'var(--muted-foreground)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              whiteSpace: 'nowrap',
            }}>
              {part}
            </span>
          </span>
        ))}
      </div>

      {/* Right slot — available for page-level actions */}
      <div id="topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} />

      <style>{`
        @media (max-width: 768px) {
          .topbar-hamburger { display: flex !important; }
        }
      `}</style>
    </header>
  )
}
