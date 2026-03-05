import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { coreApi } from '../lib/api/core'
import { checklistsApi } from '../lib/api/checklists'
import { workflowsApi } from '../lib/api/workflows'

const Icon = ({ d, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

const ICON_PATHS = {
  nodes:        'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  towers:       'M3 22V8l9-6 9 6v14 M9 22V12h6v10 M12 2v4',
  checklists:   'M9 11l3 3L22 4 M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  workflows:    'M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5',
  roles:        'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  memberships:  'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
}

const MODULE_CARDS = [
  { label: 'Project Tree',  icon: 'nodes',       desc: 'Hierarchical project node structure',  path: '/dashboard/nodes',       permission: 'can_view_project_tree' },
  { label: 'Towers',        icon: 'towers',      desc: 'Physical building structures',          path: '/dashboard/towers',      permission: 'can_view_physical' },
  { label: 'Checklists',    icon: 'checklists',  desc: 'Inspection & QA checklist instances',   path: '/dashboard/checklists',  permission: 'can_view_checklists' },
  { label: 'Workflows',     icon: 'workflows',   desc: 'Approval chains & automation',          path: '/dashboard/workflows',   permission: 'can_view_workflows' },
  { label: 'Roles',         icon: 'roles',       desc: 'Permissions & role management',         path: '/dashboard/roles',       permission: 'can_manage_roles' },
  { label: 'Memberships',   icon: 'memberships', desc: 'User scope & access control',           path: '/dashboard/memberships', permission: 'can_manage_memberships' },
]

export default function Dashboard() {
  const { user, hasPermission } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ nodes: '—', openChecklists: '—', pendingApprovals: '—', towers: '—' })

  useEffect(() => {
    Promise.all([
      coreApi.nodes.list(),
      checklistsApi.instances.list(),
      workflowsApi.instances.list(),
      coreApi.towers.list(),
    ]).then(([nD, cD, wD, tD]) => {
      const nodes      = Array.isArray(nD) ? nD : nD.results ?? []
      const checklists = Array.isArray(cD) ? cD : cD.results ?? []
      const workflows  = Array.isArray(wD) ? wD : wD.results ?? []
      const towers     = Array.isArray(tD) ? tD : tD.results ?? []
      setStats({
        nodes:            nodes.filter(n => n.is_active !== false).length,
        openChecklists:   checklists.filter(c => c.status === 'in_progress').length,
        pendingApprovals: workflows.filter(w => w.status === 'in_progress').length,
        towers:           towers.length,
      })
    }).catch(() => {})
  }, [])

  const visibleCards = MODULE_CARDS.filter(c => hasPermission(c.permission))

  return (
    <div style={{ padding: '32px', maxWidth: '1200px', margin: '0 auto' }}>

      {/* ── Page header ── */}
      <div style={{ marginBottom: '36px' }}>
        <p style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--primary)',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          marginBottom: '8px',
        }}>
          Overview
        </p>
        <h1 style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '28px',
          fontWeight: '800',
          color: 'var(--foreground)',
          letterSpacing: '-0.5px',
          marginBottom: '6px',
        }}>
          Welcome back, <span style={{ color: 'var(--primary)' }}>{user?.username}</span>
        </h1>
        <p style={{
          fontFamily: 'var(--font-sans)',
          color: 'var(--muted-foreground)',
          fontSize: '14px',
          lineHeight: '1.5',
        }}>
          Your Konstruct workspace — manage projects, checklists, and approvals below.
        </p>
      </div>

      {/* ── Stats row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px', marginBottom: '40px' }}>
        {[
          { label: 'Active Nodes',      value: stats.nodes,            sub: 'project tree' },
          { label: 'Open Checklists',   value: stats.openChecklists,   sub: 'in progress' },
          { label: 'Pending Approvals', value: stats.pendingApprovals, sub: 'awaiting action' },
          { label: 'Towers',            value: stats.towers,           sub: 'physical assets' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--card)', border: '2px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 18px', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)` }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '28px', fontWeight: '900', color: 'var(--primary)', lineHeight: '1', marginBottom: '6px' }}>
              {s.value}
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: '700', color: 'var(--card-foreground)', marginBottom: '2px' }}>
              {s.label}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {s.sub}
            </div>
          </div>
        ))}
      </div>

      {/* ── Section label ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '2px', textTransform: 'uppercase' }}>
          Modules
        </div>
        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
      </div>

      {/* ── Module cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
        {visibleCards.map(card => (
          <div
            key={card.label}
            onClick={() => navigate(card.path)}
            style={{
              background: 'var(--card)',
              border: '2px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '24px 20px',
              cursor: 'pointer',
              boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)`,
              transition: 'transform 0.12s, box-shadow 0.12s, border-color 0.12s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translate(-2px,-2px)'
              e.currentTarget.style.borderColor = 'var(--primary)'
              e.currentTarget.style.boxShadow = `calc(var(--shadow-offset-x) + 2px) calc(var(--shadow-offset-y) + 2px) var(--shadow-blur) var(--shadow-color)`
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translate(0,0)'
              e.currentTarget.style.borderColor = 'var(--border)'
              e.currentTarget.style.boxShadow = `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)`
            }}
          >
            <div style={{ color: 'var(--primary)', marginBottom: '14px', lineHeight: '1' }}>
              <Icon d={ICON_PATHS[card.icon]} size={24} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: '700', color: 'var(--card-foreground)', marginBottom: '6px' }}>
              {card.label}
            </h3>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12.5px', color: 'var(--muted-foreground)', lineHeight: '1.5' }}>
              {card.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
