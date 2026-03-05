import { useState, useEffect, useMemo, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { coreApi } from '../../lib/api/core'

/* ──────────────────────────────────────────────────────────────────────
   COLOUR HELPERS — derive node card accent from NodeType flags
   ────────────────────────────────────────────────────────────────────── */
function nodeAccent(nodeType) {
  if (!nodeType) return 'var(--border)'
  if (nodeType.is_checklist_context) return 'var(--chart-1)'  // orange-ish
  if (nodeType.is_physical_root)     return 'var(--accent)'   // blue-ish
  return 'var(--primary)'
}

const LEGEND = [
  { label: 'Entity / Purpose / Phase', color: 'var(--primary)' },
  { label: 'Stage (checklist context)', color: 'var(--chart-1)' },
  { label: 'Physical Root (Tower)',     color: 'var(--accent)' },
]

/* ──────────────────────────────────────────────────────────────────────
   SMALL UI PRIMITIVES
   ────────────────────────────────────────────────────────────────────── */
function Badge({ children, color = 'var(--primary)', textColor = 'var(--primary-foreground)' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '1px 7px',
      background: color,
      color: textColor,
      fontFamily: 'var(--font-mono)',
      fontSize: '9px', fontWeight: '700',
      letterSpacing: '0.8px', textTransform: 'uppercase',
      borderRadius: 'var(--radius)',
      border: `1px solid ${color}`,
      whiteSpace: 'nowrap',
    }}>
      {children}
    </span>
  )
}

function Chip({ children }) {
  return (
    <span style={{
      display: 'inline-block',
      padding: '1px 6px',
      background: 'var(--muted)',
      color: 'var(--muted-foreground)',
      fontFamily: 'var(--font-mono)',
      fontSize: '9px',
      borderRadius: 'var(--radius)',
      border: '1px solid var(--border)',
      whiteSpace: 'nowrap',
    }}>
      {children}
    </span>
  )
}

function Spinner() {
  return (
    <div style={{
      width: 28, height: 28,
      border: '3px solid var(--muted)',
      borderTop: '3px solid var(--primary)',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  )
}

/* ──────────────────────────────────────────────────────────────────────
   MODAL SHELL
   ────────────────────────────────────────────────────────────────────── */
function Modal({ title, onClose, children }) {
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.55)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div style={{
        background: 'var(--card)',
        border: '2px solid var(--border)',
        borderRadius: 'var(--radius)',
        boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
        width: '100%', maxWidth: '480px',
        maxHeight: '90vh', overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '2px solid var(--border)',
        }}>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '700',
            color: 'var(--foreground)', textTransform: 'uppercase', letterSpacing: '1px',
          }}>
            {title}
          </span>
          <button
            onClick={onClose}
            style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              color: 'var(--muted-foreground)', fontSize: '18px', lineHeight: 1,
              padding: '0 4px',
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: '20px' }}>{children}</div>
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   FORM FIELD
   ────────────────────────────────────────────────────────────────────── */
function Field({ label, error, children, hint }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{
        display: 'block',
        fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
        color: 'var(--foreground)', letterSpacing: '1px', textTransform: 'uppercase',
        marginBottom: '6px',
      }}>
        {label}
      </label>
      {children}
      {hint && <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--muted-foreground)', marginTop: '4px' }}>{hint}</p>}
      {error && <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--chart-1)', marginTop: '4px' }}>{error}</p>}
    </div>
  )
}

const inputSt = (err) => ({
  width: '100%', padding: '9px 12px',
  background: 'var(--background)',
  border: `2px solid ${err ? 'var(--chart-1)' : 'var(--border)'}`,
  borderRadius: 'var(--radius)',
  color: 'var(--foreground)',
  fontFamily: 'var(--font-sans)', fontSize: '14px',
  outline: 'none', boxSizing: 'border-box',
})

const checkboxRow = (label, checked, onChange, hint) => (
  <label style={{
    display: 'flex', alignItems: 'flex-start', gap: '10px',
    cursor: 'pointer', marginBottom: '10px',
  }}>
    <input
      type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}
      style={{ marginTop: '2px', accentColor: 'var(--primary)', width: 15, height: 15, flexShrink: 0 }}
    />
    <span>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--foreground)', fontWeight: 600 }}>
        {label}
      </span>
      {hint && <span style={{ display: 'block', fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--muted-foreground)', marginTop: '2px' }}>{hint}</span>}
    </span>
  </label>
)

const btnPrimary = {
  background: 'var(--primary)', color: 'var(--primary-foreground)',
  border: '2px solid var(--primary)',
  borderRadius: 'var(--radius)',
  padding: '9px 20px',
  fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700',
  letterSpacing: '0.5px', textTransform: 'uppercase',
  cursor: 'pointer',
  boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
}
const btnGhost = {
  background: 'transparent', color: 'var(--foreground)',
  border: '2px solid var(--border)',
  borderRadius: 'var(--radius)',
  padding: '9px 20px',
  fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700',
  letterSpacing: '0.5px', textTransform: 'uppercase',
  cursor: 'pointer',
}

/* ──────────────────────────────────────────────────────────────────────
   NODE TYPE MODAL
   ────────────────────────────────────────────────────────────────────── */
function NodeTypeModal({ initial, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    order: initial?.order ?? 0,
    is_checklist_context: initial?.is_checklist_context ?? false,
    is_physical_root: initial?.is_physical_root ?? false,
  })
  const [errs, setErrs] = useState({})

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    setErrs(e)
    return !Object.keys(e).length
  }

  return (
    <Modal title={initial ? 'Edit Node Type' : 'New Node Type'} onClose={onClose}>
      <Field label="Name" error={errs.name}>
        <input
          style={inputSt(errs.name)} value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          placeholder="e.g. Stage, Tower, Phase"
        />
      </Field>
      <Field label="Description">
        <textarea
          style={{ ...inputSt(false), minHeight: 64, resize: 'vertical' }}
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          placeholder="Optional description..."
        />
      </Field>
      <Field label="Order" hint="Lower number = higher in hierarchy">
        <input
          type="number" min="0" style={{ ...inputSt(false), width: 100 }}
          value={form.order}
          onChange={e => setForm(f => ({ ...f, order: +e.target.value }))}
        />
      </Field>

      <div style={{ background: 'var(--muted)', padding: '12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', marginBottom: 16 }}>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 10 }}>
          Behaviour Flags
        </p>
        {checkboxRow(
          'Checklist Context',
          form.is_checklist_context,
          v => setForm(f => ({ ...f, is_checklist_context: v })),
          'This level acts as the checklist boundary (e.g. Stage). Only one should be true.'
        )}
        {checkboxRow(
          'Physical Root',
          form.is_physical_root,
          v => setForm(f => ({ ...f, is_physical_root: v })),
          'Fixed physical models (Tower→Room) attach here. Only one should be true.'
        )}
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 4 }}>
        <button style={btnGhost} onClick={onClose}>Cancel</button>
        <button
          style={btnPrimary}
          disabled={loading}
          onClick={() => { if (validate()) onSave(form) }}
        >
          {loading ? 'Saving…' : 'Save'}
        </button>
      </div>
    </Modal>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   METADATA EDITOR  (key-value pairs)
   ────────────────────────────────────────────────────────────────────── */
function MetadataEditor({ value, onChange }) {
  const pairs = Object.entries(value || {})
  const [rows, setRows] = useState(pairs.length ? pairs : [['', '']])

  const sync = (updated) => {
    setRows(updated)
    const obj = {}
    updated.forEach(([k, v]) => { if (k.trim()) obj[k.trim()] = v })
    onChange(obj)
  }

  return (
    <div>
      {rows.map(([k, v], i) => (
        <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
          <input
            placeholder="key"
            value={k}
            onChange={e => { const r = [...rows]; r[i] = [e.target.value, r[i][1]]; sync(r) }}
            style={{ ...inputSt(false), flex: 1 }}
          />
          <input
            placeholder="value"
            value={v}
            onChange={e => { const r = [...rows]; r[i] = [r[i][0], e.target.value]; sync(r) }}
            style={{ ...inputSt(false), flex: 2 }}
          />
          <button
            onClick={() => { const r = rows.filter((_, j) => j !== i); sync(r.length ? r : [['', '']]) }}
            style={{ ...btnGhost, padding: '6px 10px', color: 'var(--chart-1)', borderColor: 'var(--chart-1)' }}
          >
            ×
          </button>
        </div>
      ))}
      <button
        onClick={() => sync([...rows, ['', '']])}
        style={{ ...btnGhost, fontSize: '11px', padding: '5px 12px', marginTop: 2 }}
      >
        + Add Field
      </button>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   NODE MODAL (create / edit)
   ────────────────────────────────────────────────────────────────────── */
function NodeModal({ initial, nodeTypes, nodes, defaultParentId, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    node_type: initial?.node_type ?? (nodeTypes[0]?.id ?? ''),
    parent: initial?.parent ?? defaultParentId ?? null,
    metadata: initial?.metadata ?? {},
    is_active: initial?.is_active ?? true,
  })
  const [errs, setErrs] = useState({})

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.node_type) e.node_type = 'Select a node type'
    setErrs(e)
    return !Object.keys(e).length
  }

  const sel = (val, field) => ({
    ...inputSt(errs[field]),
    appearance: 'none', WebkitAppearance: 'none', cursor: 'pointer',
  })

  return (
    <Modal title={initial ? 'Edit Node' : 'New Project Node'} onClose={onClose}>
      <Field label="Name" error={errs.name}>
        <input
          style={inputSt(errs.name)} value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          placeholder="e.g. Green Corp Developers"
          autoFocus
        />
      </Field>

      <Field label="Node Type" error={errs.node_type}>
        <select
          style={sel(form.node_type, 'node_type')}
          value={form.node_type}
          onChange={e => setForm(f => ({ ...f, node_type: +e.target.value }))}
        >
          <option value="">— select type —</option>
          {nodeTypes.map(t => (
            <option key={t.id} value={t.id}>
              {t.name}{t.is_checklist_context ? ' [checklist ctx]' : ''}{t.is_physical_root ? ' [physical root]' : ''}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Parent Node" hint="Leave empty to create a root node">
        <select
          style={sel(null, null)}
          value={form.parent ?? ''}
          onChange={e => setForm(f => ({ ...f, parent: e.target.value ? +e.target.value : null }))}
        >
          <option value="">— No parent (root) —</option>
          {nodes.filter(n => n.id !== initial?.id).map(n => (
            <option key={n.id} value={n.id}>{n.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Metadata" hint="Custom key-value attributes for this node">
        <MetadataEditor value={form.metadata} onChange={v => setForm(f => ({ ...f, metadata: v }))} />
      </Field>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 4 }}>
        <button style={btnGhost} onClick={onClose}>Cancel</button>
        <button
          style={btnPrimary}
          disabled={loading}
          onClick={() => { if (validate()) onSave(form) }}
        >
          {loading ? 'Saving…' : 'Save'}
        </button>
      </div>
    </Modal>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   NODE CARD
   ────────────────────────────────────────────────────────────────────── */
function NodeCard({ node, nodeType, onAddChild, onEdit, onDelete, filterMode }) {
  const [hover, setHover] = useState(false)
  const navigate = useNavigate()
  const accent = nodeAccent(nodeType)
  const metaKeys = Object.keys(node.metadata || {})
  const isPhysRoot = nodeType?.is_physical_root && !filterMode

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'relative',
        background: 'var(--card)',
        border: '2px solid var(--border)',
        borderLeft: `4px solid ${accent}`,
        borderRadius: 'var(--radius)',
        padding: '12px 14px',
        width: 220,
        boxShadow: hover
          ? `calc(var(--shadow-offset-x) + 2px) calc(var(--shadow-offset-y) + 2px) var(--shadow-blur) var(--shadow-color)`
          : `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)`,
        transform: hover ? 'translate(-1px,-1px)' : 'translate(0,0)',
        transition: 'transform 0.12s, box-shadow 0.12s',
        userSelect: 'none',
      }}
    >
      {/* Badges row */}
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 6 }}>
        {nodeType?.is_checklist_context && (
          <Badge color="var(--chart-1)" textColor="var(--card)">Checklist CTX</Badge>
        )}
        {nodeType?.is_physical_root && (
          <Badge color="var(--accent)" textColor="var(--accent-foreground)">Physical Root</Badge>
        )}
      </div>

      {/* Node name */}
      <div style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '12px', fontWeight: '700',
        color: 'var(--card-foreground)',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        marginBottom: 3,
        lineHeight: 1.3,
      }}>
        {node.name}
      </div>

      {/* Node type label */}
      <div style={{
        fontFamily: 'var(--font-sans)',
        fontSize: '11px',
        color: accent,
        marginBottom: metaKeys.length ? 8 : 0,
        fontWeight: '500',
      }}>
        NodeType: {nodeType?.name ?? '—'}
      </div>

      {/* Metadata chips */}
      {metaKeys.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {metaKeys.slice(0, 4).map(k => (
            <Chip key={k}>{k}</Chip>
          ))}
          {metaKeys.length > 4 && <Chip>+{metaKeys.length - 4}</Chip>}
        </div>
      )}

      {/* Physical root — open tree strip */}
      {isPhysRoot && (
        <div
          onClick={() => navigate(`/dashboard/nodes?root=${node.id}`)}
          style={{
            marginTop: 8, padding: '5px 8px',
            background: 'var(--accent)', color: 'var(--accent-foreground)',
            borderRadius: 'var(--radius)',
            fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: '700',
            letterSpacing: '0.8px', textTransform: 'uppercase',
            cursor: 'pointer', textAlign: 'center',
            userSelect: 'none',
          }}
        >
          Open Physical Tree ↗
        </div>
      )}

      {/* Hover actions */}
      {hover && (
        <div style={{
          position: 'absolute', top: 6, right: 8,
          display: 'flex', gap: 4,
        }}>
          {!isPhysRoot && <ActionBtn title="Add child node" color="var(--primary)" onClick={() => onAddChild(node.id)}>+</ActionBtn>}
          <ActionBtn title="Edit node" color="var(--muted-foreground)" onClick={() => onEdit(node)}>✎</ActionBtn>
          <ActionBtn title="Delete node" color="var(--chart-1)" onClick={() => onDelete(node.id)}>×</ActionBtn>
        </div>
      )}
    </div>
  )
}

function ActionBtn({ children, onClick, title, color }) {
  return (
    <button
      title={title}
      onClick={e => { e.stopPropagation(); onClick() }}
      style={{
        width: 22, height: 22,
        background: 'var(--background)',
        border: `1px solid ${color}`,
        color,
        borderRadius: 'var(--radius)',
        fontFamily: 'var(--font-mono)',
        fontSize: '12px', fontWeight: '700',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 0, lineHeight: 1,
      }}
    >
      {children}
    </button>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   RECURSIVE TREE RENDERER
   ────────────────────────────────────────────────────────────────────── */
function TreeNode({ node, childrenMap, nodeTypeMap, onAddChild, onEdit, onDelete, filterMode }) {
  const children = childrenMap[node.id] || []
  const nodeType = nodeTypeMap[node.node_type]
  // In main tree (non-filter mode), stop expanding below physical root nodes
  const showChildren = filterMode || !nodeType?.is_physical_root

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <NodeCard
        node={node}
        nodeType={nodeType}
        onAddChild={onAddChild}
        onEdit={onEdit}
        onDelete={onDelete}
        filterMode={filterMode}
      />
      {showChildren && children.length > 0 && (
        <>
          <div className="tree-trunk" />
          <ul className="tree-branch">
            {children.map(child => (
              <li key={child.id} className="tree-branch-item">
                <TreeNode
                  node={child}
                  childrenMap={childrenMap}
                  nodeTypeMap={nodeTypeMap}
                  onAddChild={onAddChild}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  filterMode={filterMode}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   NODE TYPES TABLE
   ────────────────────────────────────────────────────────────────────── */
function NodeTypesTab({ nodeTypes, onEdit, onDelete, onNew, loading }) {
  const thSt = {
    fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700',
    color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase',
    padding: '10px 14px', textAlign: 'left', borderBottom: '2px solid var(--border)',
    background: 'var(--muted)', whiteSpace: 'nowrap',
  }
  const tdSt = {
    padding: '12px 14px',
    borderBottom: '1px solid var(--border)',
    fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--foreground)',
    verticalAlign: 'middle',
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button style={btnPrimary} onClick={onNew}>+ New Node Type</button>
      </div>

      {nodeTypes.length === 0 && !loading ? (
        <EmptyState
          title="No Node Types"
          desc="Create node types to define your project hierarchy levels."
          action="+ New Node Type" onAction={onNew}
        />
      ) : (
        <div style={{
          border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden',
          boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thSt}>Order</th>
                <th style={thSt}>Name</th>
                <th style={thSt}>Description</th>
                <th style={thSt}>Checklist CTX</th>
                <th style={thSt}>Physical Root</th>
                <th style={thSt}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {nodeTypes.map((t, i) => (
                <tr key={t.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                  <td style={{ ...tdSt, fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)', width: 60 }}>
                    {t.order}
                  </td>
                  <td style={{ ...tdSt, fontWeight: '700', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                    {t.name}
                  </td>
                  <td style={{ ...tdSt, color: 'var(--muted-foreground)', maxWidth: 200 }}>
                    {t.description || '—'}
                  </td>
                  <td style={tdSt}>
                    {t.is_checklist_context
                      ? <Badge color="var(--chart-1)" textColor="var(--card)">Yes</Badge>
                      : <span style={{ color: 'var(--muted-foreground)', fontSize: '11px' }}>—</span>}
                  </td>
                  <td style={tdSt}>
                    {t.is_physical_root
                      ? <Badge color="var(--accent)" textColor="var(--accent-foreground)">Yes</Badge>
                      : <span style={{ color: 'var(--muted-foreground)', fontSize: '11px' }}>—</span>}
                  </td>
                  <td style={tdSt}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button style={{ ...btnGhost, padding: '4px 12px', fontSize: '11px' }} onClick={() => onEdit(t)}>Edit</button>
                      <button
                        style={{ ...btnGhost, padding: '4px 12px', fontSize: '11px', color: 'var(--chart-1)', borderColor: 'var(--chart-1)' }}
                        onClick={() => onDelete(t.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   EMPTY STATE
   ────────────────────────────────────────────────────────────────────── */
function EmptyState({ title, desc, action, onAction }) {
  return (
    <div style={{
      border: '2px dashed var(--border)', borderRadius: 'var(--radius)',
      padding: '64px 32px', textAlign: 'center',
    }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--primary)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 12 }}>
        Empty
      </div>
      <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: '700', color: 'var(--foreground)', marginBottom: 6 }}>
        {title}
      </h3>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--muted-foreground)', marginBottom: 24 }}>
        {desc}
      </p>
      {action && (
        <button style={btnPrimary} onClick={onAction}>{action}</button>
      )}
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   MAIN PAGE
   ────────────────────────────────────────────────────────────────────── */
export default function ProjectTree() {
  const [searchParams] = useSearchParams()
  const rootFilter = searchParams.get('root') ? +searchParams.get('root') : null

  const [tab, setTab] = useState('tree')      // 'tree' | 'types'
  const [nodeTypes, setNodeTypes] = useState([])
  const [nodes, setNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  // Modals
  const [typeModal, setTypeModal] = useState(null)   // null | { initial, onSave }
  const [nodeModal, setNodeModal] = useState(null)   // null | { initial, defaultParentId, onSave }
  const [deleteConfirm, setDeleteConfirm] = useState(null)  // null | { type, id, name }

  /* ── Derived ── */
  const nodeTypeMap = useMemo(
    () => Object.fromEntries(nodeTypes.map(t => [t.id, t])),
    [nodeTypes]
  )

  const childrenMap = useMemo(() => {
    const map = {}
    nodes.forEach(n => {
      const pid = n.parent ?? null
      if (!map[pid]) map[pid] = []
      map[pid].push(n)
    })
    return map
  }, [nodes])

  const roots = rootFilter
    ? (nodes.find(n => n.id === rootFilter) ? [nodes.find(n => n.id === rootFilter)] : [])
    : (childrenMap[null] || [])

  const filteredNode = rootFilter ? nodes.find(n => n.id === rootFilter) : null

  /* ── Fetch ── */
  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [types, allNodes] = await Promise.all([
        coreApi.nodeTypes.list(),
        coreApi.nodes.list(),
      ])
      setNodeTypes(Array.isArray(types) ? types : types.results ?? [])
      setNodes(Array.isArray(allNodes) ? allNodes : allNodes.results ?? [])
    } catch (e) {
      setError(e.response?.data?.detail ?? 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  /* ── Node Type CRUD ── */
  const openNewType = () => setTypeModal({
    initial: null,
    onSave: async form => {
      setSaving(true)
      try { await coreApi.nodeTypes.create(form); await load(); setTypeModal(null) }
      catch (e) { alert(e.response?.data?.detail ?? 'Error saving') }
      finally { setSaving(false) }
    },
  })

  const openEditType = (t) => setTypeModal({
    initial: t,
    onSave: async form => {
      setSaving(true)
      try { await coreApi.nodeTypes.update(t.id, form); await load(); setTypeModal(null) }
      catch (e) { alert(e.response?.data?.detail ?? 'Error saving') }
      finally { setSaving(false) }
    },
  })

  const deleteType = async (id) => {
    if (!window.confirm('Delete this node type?')) return
    try { await coreApi.nodeTypes.delete(id); await load() }
    catch (e) { alert(e.response?.data?.detail ?? 'Cannot delete — may be in use') }
  }

  /* ── Node CRUD ── */
  const openNewNode = (defaultParentId = null) => setNodeModal({
    initial: null,
    defaultParentId,
    onSave: async form => {
      setSaving(true)
      try { await coreApi.nodes.create(form); await load(); setNodeModal(null) }
      catch (e) { alert(e.response?.data?.detail ?? 'Error saving') }
      finally { setSaving(false) }
    },
  })

  const openEditNode = (node) => setNodeModal({
    initial: node,
    defaultParentId: node.parent,
    onSave: async form => {
      setSaving(true)
      try { await coreApi.nodes.update(node.id, form); await load(); setNodeModal(null) }
      catch (e) { alert(e.response?.data?.detail ?? 'Error saving') }
      finally { setSaving(false) }
    },
  })

  const deleteNode = async (id) => {
    if (!window.confirm('Delete this node and all its children?')) return
    try { await coreApi.nodes.delete(id); await load() }
    catch (e) { alert(e.response?.data?.detail ?? 'Cannot delete') }
  }

  /* ── Tab style ── */
  const tabBtn = (active) => ({
    padding: '8px 20px',
    background: active ? 'var(--primary)' : 'transparent',
    color: active ? 'var(--primary-foreground)' : 'var(--foreground)',
    border: `2px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
    borderRadius: 'var(--radius)',
    fontFamily: 'var(--font-mono)',
    fontSize: '12px', fontWeight: '700',
    letterSpacing: '0.5px', textTransform: 'uppercase',
    cursor: 'pointer',
    transition: 'all 0.15s',
  })

  /* ── RENDER ── */
  return (
    <div style={{ padding: '28px 32px', minHeight: '100%' }}>

      {/* Page header */}
      <div style={{ marginBottom: '24px' }}>
        <p style={{
          fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--primary)',
          letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 6,
        }}>
          Project Structure
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <h1 style={{
            fontFamily: 'var(--font-sans)', fontSize: '26px', fontWeight: '800',
            color: 'var(--foreground)', letterSpacing: '-0.5px',
          }}>
            Project Hierarchy Tree
          </h1>
          <div style={{ display: 'flex', gap: 8 }}>
            {tab === 'tree' && (
              <>
                <button style={btnGhost} onClick={() => openNewType()}>+ Node Type</button>
                <button style={btnPrimary} onClick={() => openNewNode()}>+ Root Node</button>
              </>
            )}
            {tab === 'types' && (
              <button style={btnPrimary} onClick={() => openNewType()}>+ New Node Type</button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
        <button style={tabBtn(tab === 'tree')} onClick={() => setTab('tree')}>Project Tree</button>
        <button style={tabBtn(tab === 'types')} onClick={() => setTab('types')}>Node Types</button>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: 'rgba(220,38,38,0.08)', border: '2px solid var(--chart-1)',
          borderRadius: 'var(--radius)', padding: '12px 16px', marginBottom: 24,
          fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--chart-1)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          {error}
          <button style={{ ...btnGhost, padding: '4px 10px', fontSize: '11px' }} onClick={load}>Retry</button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, gap: 12 }}>
          <Spinner />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span>
        </div>
      )}

      {/* ── TREE TAB ── */}
      {!loading && tab === 'tree' && (
        <>
          {/* Legend */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap',
            padding: '10px 16px',
            background: 'var(--muted)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', marginBottom: 32,
          }}>
            {LEGEND.map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: l.color, flexShrink: 0 }} />
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--muted-foreground)' }}>
                  {l.label}
                </span>
              </div>
            ))}
            <div style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', letterSpacing: '0.5px' }}>
              HOVER CARD TO ADD / EDIT / DELETE
            </div>
          </div>

          {/* Filter banner — shown when opened from Tower page */}
          {filteredNode && (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px 16px', marginBottom: 24,
              background: 'var(--muted)', border: '2px solid var(--accent)',
              borderRadius: 'var(--radius)',
            }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--foreground)', letterSpacing: '0.5px' }}>
                FILTERED VIEW — <strong>{filteredNode.name}</strong> subtree
              </span>
              <a
                href="/dashboard/nodes"
                style={{
                  fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: '700',
                  color: 'var(--accent)', textDecoration: 'none',
                  border: '1.5px solid var(--accent)', borderRadius: 'var(--radius)',
                  padding: '3px 10px',
                }}
              >
                View Full Tree
              </a>
            </div>
          )}

          {/* Tree canvas */}
          {roots.length === 0 ? (
            <EmptyState
              title={rootFilter ? 'Node not found' : 'No Project Nodes'}
              desc={rootFilter ? 'The requested node does not exist.' : 'First create Node Types to define your hierarchy levels, then add a root node.'}
              action={rootFilter ? null : '+ Root Node'}
              onAction={rootFilter ? null : () => openNewNode()}
            />
          ) : (
            <div style={{
              overflowX: 'auto', overflowY: 'visible',
              paddingBottom: 40,
            }}>
              <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', minWidth: '100%' }}>
                {/* Render roots — if multiple roots, treat as siblings */}
                {roots.length === 1 ? (
                  <TreeNode
                    node={roots[0]}
                    childrenMap={childrenMap}
                    nodeTypeMap={nodeTypeMap}
                    onAddChild={openNewNode}
                    onEdit={openEditNode}
                    onDelete={deleteNode}
                    filterMode={!!rootFilter}
                  />
                ) : (
                  <ul className="tree-branch">
                    {roots.map(root => (
                      <li key={root.id} className="tree-branch-item">
                        <TreeNode
                          node={root}
                          childrenMap={childrenMap}
                          nodeTypeMap={nodeTypeMap}
                          onAddChild={openNewNode}
                          onEdit={openEditNode}
                          onDelete={deleteNode}
                          filterMode={!!rootFilter}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* ── NODE TYPES TAB ── */}
      {!loading && tab === 'types' && (
        <NodeTypesTab
          nodeTypes={nodeTypes}
          onEdit={openEditType}
          onDelete={deleteType}
          onNew={openNewType}
          loading={loading}
        />
      )}

      {/* ── MODALS ── */}
      {typeModal && (
        <NodeTypeModal
          initial={typeModal.initial}
          onSave={typeModal.onSave}
          onClose={() => setTypeModal(null)}
          loading={saving}
        />
      )}

      {nodeModal && (
        <NodeModal
          initial={nodeModal.initial}
          defaultParentId={nodeModal.defaultParentId}
          nodeTypes={nodeTypes}
          nodes={nodes}
          onSave={nodeModal.onSave}
          onClose={() => setNodeModal(null)}
          loading={saving}
        />
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
