const GridIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
  </svg>
)
const ListIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
)

export function ViewToggle({ view, onChange }) {
  const btn = (v, Icon) => ({
    width: 34, height: 34,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: view === v ? 'var(--primary)' : 'transparent',
    color: view === v ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
    border: 'none', cursor: 'pointer', transition: 'background 0.15s, color 0.15s',
  })

  return (
    <div style={{
      display: 'flex',
      border: '2px solid var(--border)',
      borderRadius: 'var(--radius)',
      overflow: 'hidden',
    }}>
      <button style={btn('grid')} onClick={() => onChange('grid')} title="Grid view"><GridIcon /></button>
      <div style={{ width: 1, background: 'var(--border)' }} />
      <button style={btn('list')} onClick={() => onChange('list')} title="List view"><ListIcon /></button>
    </div>
  )
}
