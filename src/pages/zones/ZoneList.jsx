import { ViewToggle } from '../../components/ui/ViewToggle'
import { EmptyState } from '../../components/ui/EmptyState'

function Pill({ v, a }) { return <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: a ? 'var(--primary)' : 'var(--muted)', color: a ? 'var(--primary-foreground)' : 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{v}</span> }
function Btn({ children, onClick, color }) { return <button onClick={onClick} style={{ padding: '5px 14px', background: 'transparent', color, border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' }}>{children}</button> }
const TH = ({ c }) => <th style={{ padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', borderBottom: '2px solid var(--border)', background: 'var(--muted)' }}>{c}</th>

export function ZoneList({ zones, floorLabel, view, setView, onEdit, onDelete, loading }) {
  if (!loading && !zones.length) return <EmptyState icon="🗺️" title="No Zones" desc="Add zones to your floors to manage wings, blocks, or areas." />
  const td = { padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--foreground)', verticalAlign: 'middle' }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{zones.length} zone{zones.length !== 1 ? 's' : ''}</span>
        <ViewToggle view={view} onChange={setView} />
      </div>
      {view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {zones.map(z => (
            <div key={z.id} style={{ background: 'var(--card)', border: '2px solid var(--border)', borderLeft: '4px solid var(--accent)', borderRadius: 'var(--radius)', padding: '18px', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)` }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', marginBottom: 3 }}>{floorLabel(z.floor)}</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '17px', fontWeight: '800', color: 'var(--card-foreground)', marginBottom: 6 }}>{z.label}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                <Pill v={z.is_active ? 'Active' : 'Inactive'} a={z.is_active} />
                {z.zone_use && <Pill v={z.zone_use} a={false} />}
                {z.area_sqft && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{z.area_sqft} sqft</span>}
              </div>
              <div style={{ display: 'flex', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <Btn onClick={() => onEdit(z)} color="var(--foreground)">Edit</Btn>
                <Btn onClick={() => onDelete(z)} color="#dc2626">Delete</Btn>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><TH c="Floor"/><TH c="Label"/><TH c="Use"/><TH c="Area"/><TH c="Status"/><TH c="Actions"/></tr></thead>
            <tbody>
              {zones.map((z, i) => (
                <tr key={z.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{floorLabel(z.floor)}</td>
                  <td style={{ ...td, fontWeight: '700' }}>{z.label}</td>
                  <td style={td}>{z.zone_use || '—'}</td>
                  <td style={{ ...td, fontFamily: 'var(--font-mono)' }}>{z.area_sqft ?? '—'}</td>
                  <td style={td}><Pill v={z.is_active ? 'Active' : 'Inactive'} a={z.is_active} /></td>
                  <td style={td}><div style={{ display: 'flex', gap: 6 }}><Btn onClick={() => onEdit(z)} color="var(--foreground)">Edit</Btn><Btn onClick={() => onDelete(z)} color="#dc2626">Delete</Btn></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
