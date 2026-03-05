import { ViewToggle } from '../../components/ui/ViewToggle'
import { EmptyState } from '../../components/ui/EmptyState'

function Pill({ v, a }) { return <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: a ? 'var(--primary)' : 'var(--muted)', color: a ? 'var(--primary-foreground)' : 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{v}</span> }
function Btn({ children, onClick, color }) { return <button onClick={onClick} style={{ padding: '5px 14px', background: 'transparent', color, border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' }}>{children}</button> }
const TH = ({ c }) => <th style={{ padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', borderBottom: '2px solid var(--border)', background: 'var(--muted)' }}>{c}</th>

export function RoomList({ rooms, unitLabel, view, setView, onEdit, onDelete, loading }) {
  if (!loading && !rooms.length) return <EmptyState icon="🚪" title="No Rooms" desc="Create room records within your units." />
  const td = { padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--foreground)', verticalAlign: 'middle' }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{rooms.length} room{rooms.length !== 1 ? 's' : ''}</span>
        <ViewToggle view={view} onChange={setView} />
      </div>
      {view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {rooms.map(r => (
            <div key={r.id} style={{ background: 'var(--card)', border: '2px solid var(--border)', borderLeft: `4px solid ${r.has_window ? 'var(--primary)' : 'var(--muted-foreground)'}`, borderRadius: 'var(--radius)', padding: '18px', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)` }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', marginBottom: 3 }}>{unitLabel(r.unit)}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: '900', color: 'var(--primary)', marginBottom: 4 }}>{r.name}</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--muted-foreground)', marginBottom: 10 }}>
                {r.area_sqft ? `${r.area_sqft} sqft` : 'No area'}{r.has_window ? ' · Window' : ''}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                <Pill v={r.is_active ? 'Active' : 'Inactive'} a={r.is_active} />
                {r.has_window && <Pill v="Window" a={true} />}
              </div>
              <div style={{ display: 'flex', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <Btn onClick={() => onEdit(r)} color="var(--foreground)">Edit</Btn>
                <Btn onClick={() => onDelete(r)} color="#dc2626">Delete</Btn>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><TH c="Unit"/><TH c="Name"/><TH c="Area"/><TH c="Window"/><TH c="Inspection"/><TH c="Status"/><TH c="Actions"/></tr></thead>
            <tbody>
              {rooms.map((r, i) => (
                <tr key={r.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{unitLabel(r.unit)}</td>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{r.name}</td>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)' }}>{r.area_sqft ?? '—'}</td>
                  <td style={td}><Pill v={r.has_window ? 'Yes' : 'No'} a={r.has_window} /></td>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{r.inspection_date ?? '—'}</td>
                  <td style={td}><Pill v={r.is_active ? 'Active' : 'Inactive'} a={r.is_active} /></td>
                  <td style={td}><div style={{ display: 'flex', gap: 6 }}><Btn onClick={() => onEdit(r)} color="var(--foreground)">Edit</Btn><Btn onClick={() => onDelete(r)} color="#dc2626">Delete</Btn></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
