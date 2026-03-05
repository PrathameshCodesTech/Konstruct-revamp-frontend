import { ViewToggle } from '../../components/ui/ViewToggle'
import { EmptyState } from '../../components/ui/EmptyState'

const BOUNDARY_LABEL = {
  tower: 'Tower only',
  floor: 'Up to Floor',
  zone:  'Up to Zone',
  unit:  'Up to Unit',
  room:  'Up to Room',
}

function Badge({ value, boundary }) {
  if (boundary) {
    return (
      <span style={{
        padding: '2px 10px', borderRadius: 'var(--radius)',
        background: 'var(--muted)', color: 'var(--foreground)',
        fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
        textTransform: 'uppercase', whiteSpace: 'nowrap',
      }}>{BOUNDARY_LABEL[value] ?? value}</span>
    )
  }
  return (
    <span style={{
      padding: '2px 10px', borderRadius: 'var(--radius)',
      background: value ? 'var(--primary)' : 'var(--muted)',
      color: value ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
      fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
      textTransform: 'uppercase', whiteSpace: 'nowrap',
    }}>{value ? 'Active' : 'Inactive'}</span>
  )
}

function ActionBtn({ children, onClick, color, border }) {
  return (
    <button onClick={onClick} style={{
      padding: '5px 14px', background: 'transparent', color,
      border: `1.5px solid ${border}`, borderRadius: 'var(--radius)',
      fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
      textTransform: 'uppercase', cursor: 'pointer',
    }}>{children}</button>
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

function MappingCard({ mapping, nodeName, onEdit, onDelete }) {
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
            Stage Mapping
          </div>
          <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: '800', color: 'var(--card-foreground)', margin: 0 }}>
            {nodeName(mapping.context_node)} → {nodeName(mapping.physical_node)}
          </h3>
        </div>
        <Badge value={mapping.is_active} />
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Stat label="Context" value={nodeName(mapping.context_node)} />
        <Stat label="Physical" value={nodeName(mapping.physical_node)} />
        <Stat label="Boundary" value={BOUNDARY_LABEL[mapping.boundary_level] ?? mapping.boundary_level} />
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, marginTop: 4, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
        <ActionBtn color="var(--foreground)" border="var(--border)" onClick={() => onEdit(mapping)}>Edit</ActionBtn>
        <ActionBtn color="#dc2626" border="#dc2626" onClick={() => onDelete(mapping)}>Delete</ActionBtn>
      </div>
    </div>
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

function MappingRow({ mapping, nodeName, onEdit, onDelete }) {
  const td = { padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--foreground)', verticalAlign: 'middle' }
  return (
    <tr style={{ background: 'var(--card)' }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--muted)'}
      onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}
    >
      <td style={{ ...td, fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{nodeName(mapping.context_node)}</td>
      <td style={td}>{nodeName(mapping.physical_node)}</td>
      <td style={td}><Badge value={mapping.boundary_level} boundary /></td>
      <td style={td}><Badge value={mapping.is_active} /></td>
      <td style={td}>
        <div style={{ display: 'flex', gap: 6 }}>
          <ActionBtn color="var(--foreground)" border="var(--border)" onClick={() => onEdit(mapping)}>Edit</ActionBtn>
          <ActionBtn color="#dc2626" border="#dc2626" onClick={() => onDelete(mapping)}>Delete</ActionBtn>
        </div>
      </td>
    </tr>
  )
}

export function MappingList({ mappings, nodeName, view, setView, onEdit, onDelete, loading }) {
  if (!loading && !mappings.length) return (
    <EmptyState icon="🔗" title="No Stage Mappings" desc="Link construction stages to physical tower nodes to scope checklists." />
  )

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>
          {mappings.length} mapping{mappings.length !== 1 ? 's' : ''}
        </span>
        <ViewToggle view={view} onChange={setView} />
      </div>

      {view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {mappings.map(m => <MappingCard key={m.id} mapping={m} nodeName={nodeName} onEdit={onEdit} onDelete={onDelete} />)}
        </div>
      ) : (
        <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><TH>Context Node</TH><TH>Physical Node</TH><TH>Boundary</TH><TH>Status</TH><TH>Actions</TH></tr></thead>
            <tbody>{mappings.map(m => <MappingRow key={m.id} mapping={m} nodeName={nodeName} onEdit={onEdit} onDelete={onDelete} />)}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}
