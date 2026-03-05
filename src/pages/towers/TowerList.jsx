import { ViewToggle } from '../../components/ui/ViewToggle'
import { EmptyState } from '../../components/ui/EmptyState'

function TowerCard({ tower, onEdit, onDelete, onOpenTree }) {
  return (
    <div style={{
      background: 'var(--card)', border: '2px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '20px',
      boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)`,
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--primary)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 3 }}>
            Tower
          </div>
          <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: '800', color: 'var(--card-foreground)', margin: 0 }}>
            {tower.name}
          </h3>
        </div>
        <span style={{
          padding: '2px 10px', borderRadius: 'var(--radius)',
          background: tower.is_active ? 'var(--primary)' : 'var(--muted)',
          color: tower.is_active ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
          fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
          textTransform: 'uppercase', whiteSpace: 'nowrap', flexShrink: 0,
        }}>
          {tower.is_active ? 'Active' : 'Inactive'}
        </span>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Stat label="Floors" value={tower.total_floors} />
        <Stat label="Type" value={tower.tower_type || '—'} />
        <Stat label="Basement" value={tower.has_basement ? 'Yes' : 'No'} />
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, marginTop: 4, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
        <ActionBtn color="var(--foreground)" border="var(--border)" onClick={() => onEdit(tower)}>Edit</ActionBtn>
        <ActionBtn color="#dc2626" border="#dc2626" onClick={() => onDelete(tower)}>Delete</ActionBtn>
        <ActionBtn color="var(--accent)" border="var(--accent)" onClick={() => onOpenTree(tower)} style={{ marginLeft: 'auto' }}>Tree ↗</ActionBtn>
      </div>
    </div>
  )
}

function TowerRow({ tower, onEdit, onDelete, onOpenTree }) {
  const td = { padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--foreground)', verticalAlign: 'middle' }
  return (
    <tr style={{ background: 'var(--card)' }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--muted)'}
      onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}
    >
      <td style={{ ...td, fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{tower.name}</td>
      <td style={td}>{tower.tower_type || '—'}</td>
      <td style={{ ...td, fontFamily: 'var(--font-mono)' }}>{tower.total_floors}</td>
      <td style={td}>{tower.has_basement ? 'Yes' : 'No'}</td>
      <td style={td}>
        <span style={{
          padding: '2px 10px', borderRadius: 'var(--radius)',
          background: tower.is_active ? 'var(--primary)' : 'var(--muted)',
          color: tower.is_active ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
          fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase',
        }}>{tower.is_active ? 'Active' : 'Inactive'}</span>
      </td>
      <td style={td}>
        <div style={{ display: 'flex', gap: 6 }}>
          <ActionBtn color="var(--foreground)" border="var(--border)" onClick={() => onEdit(tower)}>Edit</ActionBtn>
          <ActionBtn color="#dc2626" border="#dc2626" onClick={() => onDelete(tower)}>Delete</ActionBtn>
          <ActionBtn color="var(--accent)" border="var(--accent)" onClick={() => onOpenTree(tower)}>Tree ↗</ActionBtn>
        </div>
      </td>
    </tr>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: '600', color: 'var(--card-foreground)' }}>{value}</div>
    </div>
  )
}

function ActionBtn({ children, onClick, color, border }) {
  return (
    <button onClick={onClick} style={{
      padding: '5px 14px',
      background: 'transparent', color, border: `1.5px solid ${border}`,
      borderRadius: 'var(--radius)',
      fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
      textTransform: 'uppercase', cursor: 'pointer',
    }}>{children}</button>
  )
}

const TH = ({ children }) => (
  <th style={{
    padding: '10px 16px', textAlign: 'left',
    fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
    color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase',
    borderBottom: '2px solid var(--border)', background: 'var(--muted)', whiteSpace: 'nowrap',
  }}>{children}</th>
)

export function TowerList({ towers, view, setView, onEdit, onDelete, onOpenTree, loading }) {
  if (!loading && !towers.length) return (
    <EmptyState icon="🏢" title="No Towers" desc="Create physical tower structures linked to your project nodes." />
  )

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>
          {towers.length} tower{towers.length !== 1 ? 's' : ''}
        </span>
        <ViewToggle view={view} onChange={setView} />
      </div>

      {view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {towers.map(t => <TowerCard key={t.id} tower={t} onEdit={onEdit} onDelete={onDelete} onOpenTree={onOpenTree} />)}
        </div>
      ) : (
        <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><TH>Name</TH><TH>Type</TH><TH>Floors</TH><TH>Basement</TH><TH>Status</TH><TH>Actions</TH></tr></thead>
            <tbody>{towers.map(t => <TowerRow key={t.id} tower={t} onEdit={onEdit} onDelete={onDelete} onOpenTree={onOpenTree} />)}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}
