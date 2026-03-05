export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
      flexWrap: 'wrap', gap: 16, marginBottom: 28,
    }}>
      <div>
        {eyebrow && (
          <p style={{
            fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
            color: 'var(--primary)', letterSpacing: '2px', textTransform: 'uppercase',
            marginBottom: 6,
          }}>
            {eyebrow}
          </p>
        )}
        <h1 style={{
          fontFamily: 'var(--font-sans)', fontSize: '26px', fontWeight: '800',
          color: 'var(--foreground)', letterSpacing: '-0.5px', margin: 0,
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: '13px',
            color: 'var(--muted-foreground)', marginTop: 4,
          }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {actions}
        </div>
      )}
    </div>
  )
}
