export function EmptyState({ icon, title, desc, action, onAction }) {
  const btnPrimary = {
    padding: '10px 24px',
    background: 'var(--primary)', color: 'var(--primary-foreground)',
    border: '2px solid var(--primary)', borderRadius: 'var(--radius)',
    fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer',
    boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
  }
  return (
    <div style={{
      border: '2px dashed var(--border)', borderRadius: 'var(--radius)',
      padding: '72px 32px', textAlign: 'center',
    }}>
      {icon && <div style={{ fontSize: 40, marginBottom: 16 }}>{icon}</div>}
      <div style={{
        fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)',
        letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 10,
      }}>No Data</div>
      <h3 style={{
        fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: '700',
        color: 'var(--foreground)', marginBottom: 8,
      }}>{title}</h3>
      {desc && (
        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: '13px',
          color: 'var(--muted-foreground)', lineHeight: '1.6', marginBottom: 28,
        }}>{desc}</p>
      )}
      {action && <button style={btnPrimary} onClick={onAction}>{action}</button>}
    </div>
  )
}
