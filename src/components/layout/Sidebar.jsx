import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { ThemeToggle } from '../theme/ThemeToggle'

/* ── Per-item hover using React state so hover never sticks ── */
function NavItem({ item, collapsed, navItemBase, onMobileClose }) {
  const [hovered, setHovered] = useState(false)

  return (
    <NavLink
      to={item.path}
      end={item.path === '/dashboard'}
      title={collapsed ? item.label : undefined}
      onClick={onMobileClose}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={({ isActive }) => ({
        ...navItemBase,
        background: isActive
          ? 'var(--sidebar-primary)'
          : hovered
            ? 'var(--sidebar-accent)'
            : 'transparent',
        color: isActive
          ? 'var(--sidebar-primary-foreground)'
          : hovered
            ? 'var(--sidebar-accent-foreground)'
            : 'var(--sidebar-foreground)',
        fontWeight: isActive ? '700' : '500',
        borderLeft: isActive ? '3px solid var(--sidebar-ring)' : '3px solid transparent',
      })}
    >
      <span style={{ flexShrink: 0, opacity: hovered ? 1 : 0.7 }}>
        <Icon d={icons[item.icon]} size={17} />
      </span>
      {!collapsed && (
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {item.label}
        </span>
      )}
    </NavLink>
  )
}

/* ── Icons (inline SVG, no dependency) ── */
const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

const icons = {
  dashboard:    'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10',
  nodes:        'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  towers:       'M3 22V8l9-6 9 6v14 M9 22V12h6v10 M12 2v4',
  floors:       'M3 21h18 M3 10h18 M3 3h18 M6 3v18 M18 3v18',
  zones:        'M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4',
  units:        'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  rooms:        'M4 10V4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H9l-5-5V10z',
  stageMappings:'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
  checklists:   'M9 11l3 3L22 4 M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  workflows:    'M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5',
  roles:        'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  memberships:  'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  users:        'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  collapse:     'M11 17l-5-5 5-5 M18 17l-5-5 5-5',
  expand:       'M13 17l5-5-5-5 M6 17l5-5-5-5',
}

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard',    path: '/dashboard',       icon: 'dashboard',  permission: 'can_view_dashboard' },
      { label: 'Project Tree', path: '/dashboard/nodes', icon: 'nodes',      permission: 'can_view_project_tree' },
    ],
  },
  {
    label: 'Physical',
    items: [
      { label: 'Towers',         path: '/dashboard/towers',         icon: 'towers',        permission: 'can_view_physical' },
      { label: 'Floors',         path: '/dashboard/floors',         icon: 'floors',        permission: 'can_view_physical' },
      { label: 'Zones',          path: '/dashboard/zones',          icon: 'zones',         permission: 'can_view_physical' },
      { label: 'Units',          path: '/dashboard/units',          icon: 'units',         permission: 'can_view_physical' },
      { label: 'Rooms',          path: '/dashboard/rooms',          icon: 'rooms',         permission: 'can_view_physical' },
      { label: 'Stage Mappings', path: '/dashboard/stage-mappings', icon: 'stageMappings', permission: 'can_view_stage_mappings' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Checklists', path: '/dashboard/checklists', icon: 'checklists', permission: 'can_view_checklists' },
      { label: 'Workflows',  path: '/dashboard/workflows',  icon: 'workflows',  permission: 'can_view_workflows' },
    ],
  },
  {
    label: 'Admin',
    items: [
      { label: 'Users',       path: '/dashboard/users',       icon: 'users',       permission: 'can_manage_users' },
      { label: 'Roles',       path: '/dashboard/roles',       icon: 'roles',       permission: 'can_manage_roles' },
      { label: 'Memberships', path: '/dashboard/memberships', icon: 'memberships', permission: 'can_manage_memberships' },
    ],
  },
]

const SIDEBAR_W   = 240
const SIDEBAR_COL = 60   // collapsed width

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  const { user, logout, hasPermission } = useAuth()
  const navigate = useNavigate()
  const w = collapsed ? SIDEBAR_COL : SIDEBAR_W

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const navItemBase = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: collapsed ? '10px 0' : '10px 14px',
    borderRadius: 'var(--radius)',
    textDecoration: 'none',
    fontFamily: 'var(--font-sans)',
    fontSize: '13.5px',
    fontWeight: '500',
    color: 'var(--sidebar-foreground)',
    transition: 'background 0.15s, color 0.15s, border-color 0.15s',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    justifyContent: collapsed ? 'center' : 'flex-start',
    border: '2px solid transparent',
    width: '100%',
    cursor: 'pointer',
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={onMobileClose}
          style={{
            position: 'fixed', inset: 0, zIndex: 199,
            background: 'rgba(0,0,0,0.4)',
          }}
        />
      )}

      <aside style={{
        width: `${w}px`,
        minWidth: `${w}px`,
        height: '100vh',
        background: 'var(--sidebar)',
        borderRight: '2px solid var(--sidebar-border)',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        overflow: 'hidden',
        transition: 'width 0.25s ease, min-width 0.25s ease',
        zIndex: 200,
        flexShrink: 0,
      }}>

        {/* ── Logo + collapse toggle ── */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          padding: collapsed ? '18px 0' : '18px 16px',
          borderBottom: '2px solid var(--sidebar-border)',
          flexShrink: 0,
          gap: '8px',
        }}>
          {!collapsed && (
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '15px',
              fontWeight: '700',
              color: 'var(--sidebar-foreground)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              overflow: 'hidden',
            }}>
              <span style={{
                background: 'var(--sidebar-primary)',
                color: 'var(--sidebar-primary-foreground)',
                padding: '2px 7px',
                fontSize: '11px',
                fontWeight: '900',
                flexShrink: 0,
                borderRadius: 'var(--radius)',
              }}>KST</span>
              KONSTRUCT
            </div>
          )}

          {collapsed && (
            <div style={{
              background: 'var(--sidebar-primary)',
              color: 'var(--sidebar-primary-foreground)',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              fontWeight: '900',
              borderRadius: 'var(--radius)',
              flexShrink: 0,
            }}>K</div>
          )}

          <button
            onClick={onToggle}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              background: 'transparent',
              border: '1px solid var(--sidebar-border)',
              borderRadius: 'var(--radius)',
              color: 'var(--sidebar-foreground)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              flexShrink: 0,
              padding: 0,
            }}
          >
            <Icon d={collapsed ? icons.expand : icons.collapse} size={14} />
          </button>
        </div>

        {/* ── Nav ── */}
        <nav style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '12px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
        }}>
          {NAV_GROUPS.map(group => (
            <div key={group.label} style={{ marginBottom: '4px' }}>
              {/* Group label */}
              {!collapsed && (
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  fontWeight: '700',
                  color: 'var(--muted-foreground)',
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                  padding: '8px 14px 4px',
                }}>
                  {group.label}
                </div>
              )}
              {collapsed && (
                <div style={{
                  height: '1px',
                  background: 'var(--sidebar-border)',
                  margin: '8px 8px 6px',
                }} />
              )}

              {group.items.filter(item => hasPermission(item.permission)).map(item => (
                <NavItem
                  key={item.path}
                  item={item}
                  collapsed={collapsed}
                  navItemBase={navItemBase}
                  onMobileClose={onMobileClose}
                />
              ))}
            </div>
          ))}
        </nav>

        {/* ── Bottom panel: ThemeToggle + user + logout ── */}
        <div style={{
          borderTop: '2px solid var(--sidebar-border)',
          padding: '12px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          flexShrink: 0,
        }}>
          {/* Theme toggle */}
          <div style={{
            display: 'flex',
            justifyContent: collapsed ? 'center' : 'flex-start',
            paddingLeft: collapsed ? 0 : '6px',
          }}>
            <ThemeToggle compact={collapsed} />
          </div>

          {/* User row */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: collapsed ? '6px 0' : '6px 8px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            borderRadius: 'var(--radius)',
            background: 'var(--muted)',
            border: '1px solid var(--sidebar-border)',
          }}>
            {/* Avatar */}
            <div style={{
              width: '30px',
              height: '30px',
              borderRadius: 'var(--radius)',
              background: 'var(--sidebar-primary)',
              color: 'var(--sidebar-primary-foreground)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              fontWeight: '700',
              flexShrink: 0,
            }}>
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>

            {!collapsed && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: 'var(--sidebar-foreground)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {user?.username}
                </div>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  color: 'var(--muted-foreground)',
                }}>
                  Active
                </div>
              </div>
            )}
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: '8px',
              padding: collapsed ? '8px 0' : '8px 12px',
              background: 'transparent',
              border: '1px solid var(--sidebar-border)',
              borderRadius: 'var(--radius)',
              color: 'var(--muted-foreground)',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: '700',
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              cursor: 'pointer',
              width: '100%',
              transition: 'background 0.15s, color 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'var(--destructive)'
              e.currentTarget.style.color = 'var(--destructive-foreground)'
              e.currentTarget.style.borderColor = 'var(--destructive)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.style.color = 'var(--muted-foreground)'
              e.currentTarget.style.borderColor = 'var(--sidebar-border)'
            }}
            title={collapsed ? 'Logout' : undefined}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            {!collapsed && 'Logout'}
          </button>
        </div>
      </aside>
    </>
  )
}
