import { ViewToggle } from '../../components/ui/ViewToggle'
import { EmptyState } from '../../components/ui/EmptyState'

function Badge({ children, active }) {
  return <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: active ? 'var(--primary)' : 'var(--muted)', color: active ? 'var(--primary-foreground)' : 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{children}</span>
}
function ActionBtn({ children, onClick, color }) {
  return <button onClick={onClick} style={{ padding: '5px 14px', background: 'transparent', color, border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' }}>{children}</button>
}
const TH = ({ c }) => <th style={{ padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', borderBottom: '2px solid var(--border)', background: 'var(--muted)', whiteSpace: 'nowrap' }}>{c}</th>

export function FloorList({ floors, towerMap, view, setView, onEdit, onDelete, loading }) {
  if (!loading && !floors.length) return <EmptyState icon="🏗️" title="No Floors" desc="Add floors to your towers to start tracking construction levels." />

  const td = { padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--foreground)', verticalAlign: 'middle' }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{floors.length} floor{floors.length !== 1 ? 's' : ''}</span>
        <ViewToggle view={view} onChange={setView} />
      </div>

      {view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {floors.map(f => (
            <div key={f.id} style={{ background: 'var(--card)', border: '2px solid var(--border)', borderLeft: '4px solid var(--primary)', borderRadius: 'var(--radius)', padding: '18px', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)` }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)', marginBottom: 4 }}>{towerMap[f.tower]?.name ?? `Tower #${f.tower}`}</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '22px', fontWeight: '900', color: 'var(--primary)', marginBottom: 6 }}>Floor {f.floor_number}</div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                <Badge active={f.is_active}>Active</Badge>
                {f.is_complete && <Badge active>Complete</Badge>}
                {f.area_sqft && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{f.area_sqft} sqft</span>}
              </div>
              <div style={{ display: 'flex', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <ActionBtn onClick={() => onEdit(f)} color="var(--foreground)">Edit</ActionBtn>
                <ActionBtn onClick={() => onDelete(f)} color="#dc2626">Delete</ActionBtn>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><TH c="Tower"/><TH c="Floor #"/><TH c="Area (sqft)"/><TH c="Complete"/><TH c="Status"/><TH c="Actions"/></tr></thead>
            <tbody>
              {floors.map((f, i) => (
                <tr key={f.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)', fontWeight: '600', fontSize: '12px' }}>{towerMap[f.tower]?.name ?? `#${f.tower}`}</td>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)', fontWeight: '700', fontSize: '15px', color: 'var(--primary)' }}>{f.floor_number}</td>
                  <td style={td}>{f.area_sqft ?? '—'}</td>
                  <td style={td}><Badge active={f.is_complete}>{f.is_complete ? 'Yes' : 'No'}</Badge></td>
                  <td style={td}><Badge active={f.is_active}>{f.is_active ? 'Active' : 'Inactive'}</Badge></td>
                  <td style={td}><div style={{ display: 'flex', gap: 6 }}><ActionBtn onClick={() => onEdit(f)} color="var(--foreground)">Edit</ActionBtn><ActionBtn onClick={() => onDelete(f)} color="#dc2626">Delete</ActionBtn></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
