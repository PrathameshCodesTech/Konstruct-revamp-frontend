import { ViewToggle } from '../../components/ui/ViewToggle'
import { EmptyState } from '../../components/ui/EmptyState'

function Pill({ v, a }) { return <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: a ? 'var(--primary)' : 'var(--muted)', color: a ? 'var(--primary-foreground)' : 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{v}</span> }
function Btn({ children, onClick, color }) { return <button onClick={onClick} style={{ padding: '5px 14px', background: 'transparent', color, border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' }}>{children}</button> }
const TH = ({ c }) => <th style={{ padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', borderBottom: '2px solid var(--border)', background: 'var(--muted)' }}>{c}</th>

export function UnitList({ units, zoneLabel, view, setView, onEdit, onDelete, loading }) {
  if (!loading && !units.length) return <EmptyState icon="🏠" title="No Units" desc="Create apartment or unit records within your zones." />
  const td = { padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--foreground)', verticalAlign: 'middle' }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{units.length} unit{units.length !== 1 ? 's' : ''}</span>
        <ViewToggle view={view} onChange={setView} />
      </div>
      {view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {units.map(u => (
            <div key={u.id} style={{ background: 'var(--card)', border: '2px solid var(--border)', borderLeft: `4px solid ${u.is_sold ? 'var(--chart-1)' : 'var(--primary)'}`, borderRadius: 'var(--radius)', padding: '18px', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)` }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', marginBottom: 3 }}>{zoneLabel(u.zone)}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '22px', fontWeight: '900', color: 'var(--primary)', marginBottom: 4 }}>{u.unit_number}</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--muted-foreground)', marginBottom: 10 }}>
                {u.bedrooms} BHK{u.area_sqft ? ` · ${u.area_sqft} sqft` : ''}{u.qa_score != null ? ` · QA: ${u.qa_score}` : ''}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                <Pill v={u.is_active ? 'Active' : 'Inactive'} a={u.is_active} />
                {u.is_sold && <Pill v="Sold" a={false} />}
              </div>
              <div style={{ display: 'flex', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <Btn onClick={() => onEdit(u)} color="var(--foreground)">Edit</Btn>
                <Btn onClick={() => onDelete(u)} color="#dc2626">Delete</Btn>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><TH c="Zone"/><TH c="Unit #"/><TH c="Beds"/><TH c="Area"/><TH c="QA"/><TH c="Sold"/><TH c="Status"/><TH c="Actions"/></tr></thead>
            <tbody>
              {units.map((u, i) => (
                <tr key={u.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{zoneLabel(u.zone)}</td>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{u.unit_number}</td>
                  <td style={td}>{u.bedrooms}</td>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)' }}>{u.area_sqft ?? '—'}</td>
                  <td style={td}>{u.qa_score ?? '—'}</td>
                  <td style={td}><Pill v={u.is_sold ? 'Yes' : 'No'} a={u.is_sold} /></td>
                  <td style={td}><Pill v={u.is_active ? 'Active' : 'Inactive'} a={u.is_active} /></td>
                  <td style={td}><div style={{ display: 'flex', gap: 6 }}><Btn onClick={() => onEdit(u)} color="var(--foreground)">Edit</Btn><Btn onClick={() => onDelete(u)} color="#dc2626">Delete</Btn></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
