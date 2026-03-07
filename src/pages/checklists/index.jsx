import { useState, useEffect, useCallback, Fragment } from 'react'
import { checklistsApi } from '../../lib/api/checklists'
import { workflowsApi } from '../../lib/api/workflows'
import { authApi } from '../../lib/api/auth'
import { coreApi } from '../../lib/api/core'
import { useToast } from '../../contexts/ToastContext'
import { useAuth } from '../../contexts/AuthContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { FormModal, Field, Checkbox, inputSt, selectSt } from '../../components/ui/FormModal'

const tabSt = a => ({ padding: '8px 20px', background: a ? 'var(--primary)' : 'transparent', color: a ? 'var(--primary-foreground)' : 'var(--muted-foreground)', border: '2px solid var(--border)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer', letterSpacing: '0.5px' })
const btnP = { padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }
const btnSm = (color = 'var(--foreground)') => ({ padding: '5px 14px', background: 'transparent', color, border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' })
const TH = ({ c }) => <th style={{ padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', borderBottom: '2px solid var(--border)', background: 'var(--muted)' }}>{c}</th>
const TD = ({ children, mono }) => <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: mono ? 'var(--font-mono)' : 'var(--font-sans)', fontSize: mono ? '12px' : '13px', color: 'var(--foreground)', verticalAlign: 'middle' }}>{children}</td>

const LEVEL_CHOICES = ['tower', 'floor', 'zone', 'unit', 'room']
const FIELD_TYPES = ['boolean', 'text', 'number', 'choice']
const MOVEMENT_DIRS = ['none', 'parent', 'grandparent', 'next_sibling', 'parent_next_sibling', 'custom_node']
const MOVEMENT_LABELS = {
  none: 'Stay at same node (stage only)',
  parent: 'Move to parent node',
  grandparent: 'Move to grandparent node',
  next_sibling: 'Move to next sibling node',
  parent_next_sibling: "Move to parent's next sibling",
  custom_node: 'Move to specific configured node',
}
const DEST_ACTIONS = ['same_checklist', 'new_checklist', 'complete']
const CTX_PROGRESSIONS = [
  { value: 'none',          label: 'Stay at same stage' },
  { value: 'next_sibling',  label: 'Advance to next sibling stage (auto)' },
  { value: 'specific_node', label: 'Jump to a specific context node' },
]
const INST_STATUSES = { in_progress: '#3b82f6', submitted: '#f59e0b', completed: '#22c55e', archived: '#6b7280' }

const Pill = ({ v, color }) => <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: color ?? INST_STATUSES[v] ?? 'var(--muted)', color: color ? 'var(--primary-foreground)' : '#fff', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{v?.replace('_', ' ')}</span>
const Btn = ({ children, onClick, color }) => <button onClick={onClick} style={btnSm(color)}>{children}</button>

// ─── Template Form ─────────────────────────────────────────────────────────
function TemplateForm({ initial, nodeTypes, nodes, workflowTemplates, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    node_type: initial?.node_type ?? '',
    node: initial?.node ?? '',
    workflow_template: initial?.workflow_template ?? '',
    is_active: initial?.is_active ?? true,
  })
  const [errs, setErrs] = useState({})
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const handleSave = () => {
    if (!form.name.trim()) { setErrs({ name: 'Required' }); return }
    onSave({
      name: form.name,
      description: form.description,
      node_type: form.node_type ? +form.node_type : null,
      node: form.node ? +form.node : null,
      workflow_template: form.workflow_template ? +form.workflow_template : null,
      is_active: form.is_active,
    })
  }

  return (
    <FormModal title={initial ? `Edit: ${initial.name}` : 'New Checklist Template'} subtitle="Reusable checklist definition" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Name" error={errs.name}>
        <input style={inputSt(errs.name)} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Pre-handover Inspection" />
      </Field>
      <Field label="Description">
        <textarea style={{ ...inputSt(), minHeight: 56, resize: 'vertical' }} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Optional description" />
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Node Type (scope)">
          <select style={selectSt()} value={form.node_type} onChange={e => set('node_type', e.target.value)}>
            <option value="">— none —</option>
            {nodeTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
        <Field label="Node (specific)">
          <select style={selectSt()} value={form.node} onChange={e => set('node', e.target.value)}>
            <option value="">— none —</option>
            {nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Workflow Template (optional)">
        <select style={selectSt()} value={form.workflow_template} onChange={e => set('workflow_template', e.target.value)}>
          <option value="">— none —</option>
          {workflowTemplates.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </Field>
      <Checkbox label="Active" checked={form.is_active} onChange={v => set('is_active', v)} />
    </FormModal>
  )
}

// ─── Sections Management Modal ─────────────────────────────────────────────
function SectionsModal({ template, nodes, onClose }) {
  const { toast } = useToast()
  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)
  const [sectionForm, setSectionForm] = useState(null)
  const [itemForm, setItemForm] = useState(null)
  const [delSection, setDelSection] = useState(null)
  const [delItem, setDelItem] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [items, setItems] = useState({}) // sectionId → items[]

  const loadSections = useCallback(async () => {
    setLoading(true)
    try {
      const data = await checklistsApi.templates.sections(template.id)
      const arr = Array.isArray(data) ? data : data.results ?? []
      setSections(arr.sort((a, b) => a.order - b.order))
    } catch { toast.error('Failed to load sections') }
    finally { setLoading(false) }
  }, [template.id, toast])

  useEffect(() => { loadSections() }, [loadSections])

  const loadItems = async (sectionId) => {
    try {
      const data = await checklistsApi.sections.items(sectionId)
      const arr = Array.isArray(data) ? data : data.results ?? []
      setItems(prev => ({ ...prev, [sectionId]: arr.sort((a, b) => a.order - b.order) }))
    } catch { toast.error('Failed to load items') }
  }

  const toggleExpand = async (id) => {
    if (expanded === id) { setExpanded(null); return }
    setExpanded(id)
    if (!items[id]) await loadItems(id)
  }

  const handleSaveSection = async (data) => {
    setSaving(true)
    try {
      if (sectionForm.section) await checklistsApi.sections.update(sectionForm.section.id, data)
      else await checklistsApi.templates.addSection(template.id, data)
      toast.success(sectionForm.section ? 'Section updated' : 'Section added')
      setSectionForm(null); loadSections()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save section') }
    finally { setSaving(false) }
  }

  const handleDeleteSection = async () => {
    setDeleting(true)
    try {
      await checklistsApi.sections.delete(delSection.id)
      toast.success('Section deleted')
      setDelSection(null); loadSections()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete section') }
    finally { setDeleting(false) }
  }

  const handleSaveItem = async (data) => {
    setSaving(true)
    try {
      if (itemForm.item) await checklistsApi.items.update(itemForm.item.id, data)
      else await checklistsApi.sections.addItem(itemForm.sectionId, data)
      toast.success(itemForm.item ? 'Item updated' : 'Item added')
      setItemForm(null); loadItems(itemForm.sectionId)
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save item') }
    finally { setSaving(false) }
  }

  const handleDeleteItem = async () => {
    setDeleting(true)
    try {
      await checklistsApi.items.delete(delItem.item.id)
      toast.success('Item deleted')
      const sid = delItem.sectionId
      setDelItem(null); loadItems(sid)
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete item') }
    finally { setDeleting(false) }
  }

  const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }
  const modalStyle = { background: 'var(--card)', border: '2px solid var(--border)', borderRadius: 'var(--radius)', width: '100%', maxWidth: 760, maxHeight: '85vh', display: 'flex', flexDirection: 'column', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }

  return (
    <>
      <div style={overlayStyle} onClick={onClose}>
        <div style={modalStyle} onClick={e => e.stopPropagation()}>
          <div style={{ padding: '20px 24px', borderBottom: '2px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Sections & Items</div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: '800', color: 'var(--foreground)', margin: 0 }}>{template.name}</h3>
            </div>
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'var(--muted-foreground)' }}>×</button>
          </div>
          <div style={{ overflowY: 'auto', flex: 1, padding: '20px 24px' }}>
            {loading ? <div style={{ textAlign: 'center', padding: 40, fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</div> : (
              <>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                  <button style={btnP} onClick={() => setSectionForm({ section: null })}>+ Add Section</button>
                </div>
                {sections.length === 0 && <div style={{ textAlign: 'center', padding: 40, fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No sections yet. Add the first section.</div>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {sections.map(s => (
                    <div key={s.id} style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                      <div style={{ background: 'var(--muted)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => toggleExpand(s.id)}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)' }}>#{s.order}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '700', color: 'var(--foreground)' }}>{s.name}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', background: 'var(--card)', color: 'var(--muted-foreground)', padding: '1px 8px', borderRadius: 'var(--radius)', textTransform: 'uppercase' }}>{s.appears_at_level}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                          <button style={btnSm('var(--foreground)')} onClick={() => setSectionForm({ section: s })}>Edit</button>
                          <button style={btnSm('#dc2626')} onClick={() => setDelSection(s)}>Delete</button>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)', cursor: 'pointer', padding: '0 4px' }}>{expanded === s.id ? '▲' : '▼'}</span>
                        </div>
                      </div>
                      {expanded === s.id && (
                        <div style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)' }}>{(items[s.id] ?? []).length} items</span>
                            <button style={btnSm('var(--primary)')} onClick={() => setItemForm({ sectionId: s.id, item: null })}>+ Add Item</button>
                          </div>
                          {(items[s.id] ?? []).map(it => (
                            <div key={it.id} style={{ background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 14px', marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)' }}>#{it.order}</span>
                                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: '600', color: 'var(--foreground)' }}>{it.name}</span>
                                  {it.is_mandatory && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#ef4444', textTransform: 'uppercase' }}>required</span>}
                                </div>
                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>{it.field_type}</span>
                                {it.description && <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--muted-foreground)', marginLeft: 8 }}>{it.description}</span>}
                              </div>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button style={btnSm('var(--foreground)')} onClick={() => setItemForm({ sectionId: s.id, item: it })}>Edit</button>
                                <button style={btnSm('#dc2626')} onClick={() => setDelItem({ sectionId: s.id, item: it })}>Del</button>
                              </div>
                            </div>
                          ))}
                          {(items[s.id] ?? []).length === 0 && <div style={{ textAlign: 'center', padding: '16px 0', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>No items in this section</div>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {sectionForm && <SectionForm section={sectionForm.section} nodes={nodes} onSave={handleSaveSection} onClose={() => setSectionForm(null)} loading={saving} />}
      {itemForm && <ItemForm item={itemForm.item} onSave={handleSaveItem} onClose={() => setItemForm(null)} loading={saving} />}
      {delSection && <DeleteModal title={`Delete section "${delSection.name}"?`} description="All items in this section will also be deleted." onConfirm={handleDeleteSection} onCancel={() => setDelSection(null)} loading={deleting} />}
      {delItem && <DeleteModal title={`Delete item "${delItem.item.name}"?`} description="This checklist item will be permanently removed." onConfirm={handleDeleteItem} onCancel={() => setDelItem(null)} loading={deleting} />}
    </>
  )
}

function SectionForm({ section, nodes, onSave, onClose, loading }) {
  const [form, setForm] = useState({ name: section?.name ?? '', appears_at_level: section?.appears_at_level ?? 'unit', context_node: section?.context_node ?? '', order: section?.order ?? 0 })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handleSave = () => {
    if (!form.name.trim()) return
    onSave({ name: form.name, appears_at_level: form.appears_at_level, context_node: form.context_node ? +form.context_node : null, order: +form.order })
  }
  return (
    <FormModal title={section ? 'Edit Section' : 'Add Section'} subtitle="Checklist section grouping items" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12 }}>
        <Field label="Section Name"><input style={inputSt()} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Electrical Works" /></Field>
        <Field label="Order"><input type="number" min="0" style={{ ...inputSt(), width: 70 }} value={form.order} onChange={e => set('order', e.target.value)} /></Field>
      </div>
      <Field label="Appears At Level">
        <select style={selectSt()} value={form.appears_at_level} onChange={e => set('appears_at_level', e.target.value)}>
          {LEVEL_CHOICES.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
        </select>
      </Field>
      <Field label="Context Node (optional)">
        <select style={selectSt()} value={form.context_node} onChange={e => set('context_node', e.target.value)}>
          <option value="">— none —</option>
          {nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
        </select>
      </Field>
    </FormModal>
  )
}

function ItemForm({ item, onSave, onClose, loading }) {
  const [form, setForm] = useState({ name: item?.name ?? '', description: item?.description ?? '', order: item?.order ?? 0, field_type: item?.field_type ?? 'boolean', options: JSON.stringify(item?.options ?? [], null, 2), is_mandatory: item?.is_mandatory ?? true })
  const [errs, setErrs] = useState({})
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handleSave = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    try { JSON.parse(form.options) } catch { e.options = 'Must be valid JSON array' }
    setErrs(e); if (Object.keys(e).length) return
    onSave({ name: form.name, description: form.description, order: +form.order, field_type: form.field_type, options: JSON.parse(form.options), is_mandatory: form.is_mandatory })
  }
  return (
    <FormModal title={item ? 'Edit Item' : 'Add Item'} subtitle="Checklist inspection item" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12 }}>
        <Field label="Item Name" error={errs.name}><input style={inputSt(errs.name)} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Wiring complete?" /></Field>
        <Field label="Order"><input type="number" min="0" style={{ ...inputSt(), width: 70 }} value={form.order} onChange={e => set('order', e.target.value)} /></Field>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Field Type">
          <select style={selectSt()} value={form.field_type} onChange={e => set('field_type', e.target.value)}>
            {FIELD_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
        </Field>
        <Field label=" " ><div style={{ paddingTop: 6 }}><Checkbox label="Mandatory" checked={form.is_mandatory} onChange={v => set('is_mandatory', v)} /></div></Field>
      </div>
      <Field label="Description"><textarea style={{ ...inputSt(), minHeight: 48, resize: 'vertical' }} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Optional guidance" /></Field>
      {form.field_type === 'choice' && (
        <Field label='Options (JSON array, e.g. ["Pass","Fail"])' error={errs.options}>
          <textarea style={{ ...inputSt(errs.options), minHeight: 56, fontFamily: 'var(--font-mono)', fontSize: '12px', resize: 'vertical' }} value={form.options} onChange={e => set('options', e.target.value)} />
        </Field>
      )}
    </FormModal>
  )
}

// ─── Logical Node Tree Picker ──────────────────────────────────────────────
function NodeTreePicker({ nodes, nodeTypes, selected, onSelect }) {
  const typeById = Object.fromEntries(nodeTypes.map(t => [t.id, t]))

  // Build children map; exclude physical-hierarchy nodes (descendants of physical_root)
  const physicalRootIds = new Set(
    nodes.filter(n => typeById[n.node_type]?.is_physical_root).map(n => n.id)
  )
  // Collect all physical-descendant IDs recursively
  const physicalIds = new Set(physicalRootIds)
  let changed = true
  while (changed) {
    changed = false
    nodes.forEach(n => {
      if (!physicalIds.has(n.id) && n.parent != null && physicalIds.has(n.parent)) {
        physicalIds.add(n.id); changed = true
      }
    })
  }

  const logicalNodes = nodes.filter(n => !physicalIds.has(n.id))
  const childrenOf = {}
  logicalNodes.forEach(n => {
    const key = n.parent ?? 'root'
    if (!childrenOf[key]) childrenOf[key] = []
    childrenOf[key].push(n)
  })

  function TreeRow({ node, depth }) {
    const nodeType = typeById[node.node_type]
    const isCtx = nodeType?.is_checklist_context
    const isSelected = +selected === node.id
    const children = childrenOf[node.id] ?? []

    return (
      <>
        <div
          onClick={() => onSelect(node.id)}
          style={{
            paddingLeft: 8 + depth * 18,
            paddingTop: 5, paddingBottom: 5, paddingRight: 8,
            display: 'flex', alignItems: 'center', gap: 8,
            cursor: 'pointer',
            background: isSelected ? 'var(--primary)' : 'transparent',
            borderRadius: 4,
            marginBottom: 1,
          }}
        >
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: '9px', textTransform: 'uppercase',
            color: isSelected ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
            minWidth: 70, flexShrink: 0,
          }}>{nodeType?.name}</span>
          <span style={{
            fontFamily: 'var(--font-sans)', fontSize: '12px',
            fontWeight: isCtx ? '700' : '400',
            color: isSelected ? 'var(--primary-foreground)' : 'var(--foreground)',
          }}>{node.name}</span>
          {isCtx && !isSelected && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--primary)', textTransform: 'uppercase', marginLeft: 'auto' }}>● stage</span>
          )}
          {isSelected && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--primary-foreground)', marginLeft: 'auto' }}>✓ selected</span>
          )}
        </div>
        {children.map(c => <TreeRow key={c.id} node={c} depth={depth + 1} />)}
      </>
    )
  }

  const roots = childrenOf['root'] ?? []
  const selectedNode = logicalNodes.find(n => n.id === +selected)

  return (
    <div>
      <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--muted-foreground)', marginBottom: 6 }}>
        Click any node to select it as target. <span style={{ color: 'var(--primary)' }}>● stage</span> = checklist context (Work Stage).
      </div>
      <div style={{
        maxHeight: 220, overflowY: 'auto',
        border: '1.5px solid var(--border)', borderRadius: 'var(--radius)',
        padding: '6px', background: 'var(--card)',
      }}>
        {roots.length ? roots.map(n => <TreeRow key={n.id} node={n} depth={0} />) : (
          <div style={{ padding: 16, textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>No logical nodes</div>
        )}
      </div>
      {selected && selectedNode && (
        <div style={{ marginTop: 6, padding: '5px 10px', background: 'var(--muted)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--foreground)' }}>
          Selected: <strong>{selectedNode.name}</strong>
          <button onClick={() => onSelect('')} style={{ marginLeft: 12, background: 'transparent', border: 'none', color: 'var(--muted-foreground)', cursor: 'pointer', fontSize: '12px' }}>✕ clear</button>
        </div>
      )}
    </div>
  )
}

// ─── Stage Pipeline Helpers ────────────────────────────────────────────────
function getContextSiblings(contextNodes, contextNodeId) {
  if (!contextNodeId || !contextNodes.length) return []
  const node = contextNodes.find(n => n.id === +contextNodeId)
  if (!node) return []
  return contextNodes
    .filter(n => n.parent === node.parent)
    .sort((a, b) => a.name.localeCompare(b.name))
}

function StagePipeline({ stages, currentId, label }) {
  if (!stages || stages.length < 2) return null
  const currentIdx = stages.findIndex(s => s.id === +currentId)
  return (
    <div>
      {label && <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{label}</div>}
      <div style={{ display: 'flex', alignItems: 'center', overflowX: 'auto', padding: '4px 2px', flexWrap: 'nowrap', gap: 0 }}>
        {stages.map((stage, idx) => {
          const isCurrent = idx === currentIdx
          const isPast    = currentIdx >= 0 && idx < currentIdx
          return (
            <Fragment key={stage.id}>
              {idx > 0 && (
                <div style={{ width: 20, height: 2, flexShrink: 0, background: isPast ? '#22c55e' : isCurrent ? 'var(--primary)' : 'var(--border)' }} />
              )}
              <div style={{
                padding: '3px 9px', borderRadius: 'var(--radius)', flexShrink: 0,
                border: `1.5px solid ${isCurrent ? 'var(--primary)' : isPast ? '#22c55e' : 'var(--border)'}`,
                background: isCurrent ? 'var(--primary)' : isPast ? '#22c55e18' : 'var(--muted)',
                fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: isCurrent ? '700' : '400',
                color: isCurrent ? 'var(--primary-foreground)' : isPast ? '#22c55e' : 'var(--muted-foreground)',
                textTransform: 'uppercase', whiteSpace: 'nowrap',
              }}>
                {isPast && '✓ '}{stage.name}
              </div>
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}

// ─── Movement Rule Form ────────────────────────────────────────────────────
function MovementRuleForm({ initial, templates, nodes, nodeTypes, permissions, onSave, onClose, loading }) {
  // Derive context nodes and stage groups for pipeline preview
  const ctxNodes = nodes.filter(n => nodeTypes.find(t => t.id === n.node_type)?.is_checklist_context)
  const stageGroups = Object.values(
    ctxNodes.reduce((acc, n) => {
      const key = n.parent ?? 'root'
      if (!acc[key]) acc[key] = []
      acc[key].push(n)
      return acc
    }, {})
  ).map(g => g.sort((a, b) => a.name.localeCompare(b.name))).filter(g => g.length > 1)

  const [form, setForm] = useState({
    checklist_template: initial?.checklist_template ?? '',
    current_level: initial?.current_level ?? 'unit',
    movement_direction: initial?.movement_direction ?? 'parent',
    target_node: initial?.target_node ?? '',
    action_at_destination: initial?.action_at_destination ?? 'same_checklist',
    new_checklist_template: initial?.new_checklist_template ?? '',
    context_progression: initial?.context_progression ?? 'none',
    target_context_node: initial?.target_context_node ?? '',
    requires_approval: initial?.requires_approval ?? false,
    approval_permission: initial?.approval_permission ?? '',
  })
  const [errs, setErrs] = useState({})
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const handleSave = () => {
    const e = {}
    if (!form.checklist_template) e.checklist_template = 'Required'
    if (form.context_progression === 'specific_node' && !form.target_context_node) e.target_context_node = 'Select a target context node'
    setErrs(e); if (Object.keys(e).length) return
    onSave({
      checklist_template: +form.checklist_template,
      current_level: form.current_level,
      movement_direction: form.movement_direction,
      target_node: form.target_node ? +form.target_node : null,
      action_at_destination: form.action_at_destination,
      new_checklist_template: form.new_checklist_template ? +form.new_checklist_template : null,
      context_progression: form.context_progression,
      target_context_node: form.context_progression === 'specific_node' && form.target_context_node ? +form.target_context_node : null,
      requires_approval: form.requires_approval,
      approval_permission: form.approval_permission ? +form.approval_permission : null,
    })
  }

  return (
    <FormModal title={initial ? 'Edit Movement Rule' : 'New Movement Rule'} subtitle="Define what happens when a checklist level completes" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Checklist Template" error={errs.checklist_template}>
        <select style={selectSt(errs.checklist_template)} value={form.checklist_template} onChange={e => set('checklist_template', e.target.value)}>
          <option value="">— select template —</option>
          {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </Field>

      {/* ── Physical Movement ── */}
      <div style={{ marginTop: 4, marginBottom: 2, fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        Physical Movement
      </div>
      <div style={{ padding: '12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--muted)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field label="Current Level">
            <select style={selectSt()} value={form.current_level} onChange={e => set('current_level', e.target.value)}>
              {LEVEL_CHOICES.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
            </select>
          </Field>
          <Field label="Movement Direction">
            <select style={selectSt()} value={form.movement_direction} onChange={e => set('movement_direction', e.target.value)}>
              {MOVEMENT_DIRS.map(d => <option key={d} value={d}>{MOVEMENT_LABELS[d]}</option>)}
            </select>
          </Field>
        </div>
        {form.movement_direction === 'none' && (
          <div style={{ padding: '8px 12px', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>
            No physical movement — the checklist stays at the <strong>same node</strong>. Only the Work Stage will change via Stage Progression below.
          </div>
        )}
        {form.movement_direction === 'custom_node' && (
          <Field label="Target Physical Node">
            <select style={selectSt()} value={form.target_node} onChange={e => set('target_node', e.target.value)}>
              <option value="">— select node —</option>
              {nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
            </select>
          </Field>
        )}
        <Field label="Action at Destination">
          <select style={selectSt()} value={form.action_at_destination} onChange={e => set('action_at_destination', e.target.value)}>
            {DEST_ACTIONS.map(a => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
          </select>
        </Field>
        {form.action_at_destination === 'new_checklist' && (
          <Field label="New Checklist Template">
            <select style={selectSt()} value={form.new_checklist_template} onChange={e => set('new_checklist_template', e.target.value)}>
              <option value="">— select template —</option>
              {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
        )}
      </div>

      {/* ── Stage Progression ── */}
      <div style={{ marginTop: 12, marginBottom: 2, fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        Stage Progression (Work Stage / Context)
      </div>
      <div style={{ padding: '12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--muted)' }}>
        <Field label="Context Progression">
          <select style={selectSt()} value={form.context_progression} onChange={e => set('context_progression', e.target.value)}>
            {CTX_PROGRESSIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
        {form.context_progression === 'next_sibling' && (
          <>
            <div style={{ padding: '8px 12px', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>
              Auto-advances to the next sibling stage. Order is determined by the logical tree.
            </div>
            {stageGroups.length > 0 && (
              <div style={{ marginTop: 10, padding: '10px 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Stage Pipeline Preview</div>
                {stageGroups.map((stages, i) => <StagePipeline key={i} stages={stages} currentId={null} />)}
              </div>
            )}
            {stageGroups.length === 0 && (
              <div style={{ padding: '8px 12px', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px dashed var(--border)', fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#f59e0b' }}>
                No Work Stage nodes found. Create checklist-context nodes in the Project Tree first.
              </div>
            )}
          </>
        )}
        {form.context_progression === 'specific_node' && (
          <Field label="Target Context Node" error={errs.target_context_node}>
            <NodeTreePicker
              nodes={nodes}
              nodeTypes={nodeTypes}
              selected={form.target_context_node}
              onSelect={v => set('target_context_node', v)}
            />
          </Field>
        )}
      </div>

      {/* ── Approval ── */}
      <div style={{ display: 'flex', gap: 24, marginTop: 8, marginBottom: 8 }}>
        <Checkbox label="Requires Approval" checked={form.requires_approval} onChange={v => set('requires_approval', v)} />
      </div>
      {form.requires_approval && (
        <Field label="Approval Permission">
          <select style={selectSt()} value={form.approval_permission} onChange={e => set('approval_permission', e.target.value)}>
            <option value="">— select permission —</option>
            {permissions.map(p => <option key={p.id} value={p.id}>{p.codename}</option>)}
          </select>
        </Field>
      )}
    </FormModal>
  )
}

// ─── Instance Creation Form ────────────────────────────────────────────────
const BOUNDARY_ORDER = ['tower', 'floor', 'zone', 'unit', 'room']

function InstanceForm({ templates, contextNodes, stageMappings, towers, floors, zones, units, rooms, movementRules, onSave, onClose, loading }) {
  const [form, setForm] = useState({ template: '', context_node: '', tower: '', floor: '', zone: '', unit: '', room: '' })
  const [errs, setErrs] = useState({})

  // When context_node changes: reset physical location and filter towers
  const handleContextChange = (ctxId) => {
    setForm(f => ({ ...f, context_node: ctxId, tower: '', floor: '', zone: '', unit: '', room: '' }))
    setErrs(e => ({ ...e, context_node: '' }))
  }

  // When tower changes: reset sub-levels
  const handleTowerChange = (towerId) => {
    setForm(f => ({ ...f, tower: towerId, floor: '', zone: '', unit: '', room: '' }))
    setErrs(e => ({ ...e, tower: '' }))
  }

  // Towers filtered by stage mapping when a context_node is selected
  const activeMappings = form.context_node
    ? stageMappings.filter(m => m.context_node === +form.context_node && m.is_active)
    : null
  const mappedTowerNodeIds = activeMappings ? new Set(activeMappings.map(m => m.physical_node)) : null
  const availableTowers = mappedTowerNodeIds
    ? towers.filter(t => mappedTowerNodeIds.has(t.node))
    : towers

  // Boundary: find the mapping for the selected (context, tower) pair
  const selectedTowerNode = form.tower ? towers.find(t => t.id === +form.tower)?.node : null
  const activeMapping = activeMappings && selectedTowerNode
    ? activeMappings.find(m => m.physical_node === selectedTowerNode)
    : null
  const boundary      = activeMapping?.boundary_level ?? 'room'
  const boundaryIdx   = BOUNDARY_ORDER.indexOf(boundary)

  const showFloor = boundaryIdx >= 1
  const showZone  = boundaryIdx >= 2
  const showUnit  = boundaryIdx >= 3
  const showRoom  = boundaryIdx >= 4

  const filteredFloors = floors.filter(f => f.tower === +form.tower)
  const filteredZones  = zones.filter(z => z.floor === +form.floor)
  const filteredUnits  = units.filter(u => u.zone === +form.zone)
  const filteredRooms  = rooms.filter(r => r.unit === +form.unit)

  const getNodeId = () => {
    if (showRoom  && form.room)  return rooms.find(r => r.id === +form.room)?.node
    if (showUnit  && form.unit)  return units.find(u => u.id === +form.unit)?.node
    if (showZone  && form.zone)  return zones.find(z => z.id === +form.zone)?.node
    if (showFloor && form.floor) return floors.find(f => f.id === +form.floor)?.node
    if (form.tower) return towers.find(t => t.id === +form.tower)?.node
    return null
  }

  const selectedLevel = (showRoom && form.room) ? 'Room' : (showUnit && form.unit) ? 'Unit' : (showZone && form.zone) ? 'Zone' : (showFloor && form.floor) ? 'Floor' : form.tower ? 'Tower' : null

  const handleSave = () => {
    const e = {}
    if (!form.template) e.template = 'Required'
    if (!form.tower)    e.tower    = 'Required'
    setErrs(e)
    if (Object.keys(e).length) return
    const nodeId = getNodeId()
    if (!nodeId) { setErrs({ tower: 'Could not resolve node' }); return }
    onSave({ template: +form.template, node: nodeId, context_node: form.context_node ? +form.context_node : null })
  }

  return (
    <FormModal title="New Checklist Instance" subtitle="Assign a checklist to a physical location" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Checklist Template" error={errs.template}>
        <select style={selectSt(errs.template)} value={form.template} onChange={e => { setForm(f => ({ ...f, template: e.target.value })); setErrs(e2 => ({ ...e2, template: '' })) }}>
          <option value="">— select template —</option>
          {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </Field>
      <Field label="Work Stage (Context)">
        <select style={selectSt()} value={form.context_node} onChange={e => handleContextChange(e.target.value)}>
          <option value="">— none —</option>
          {contextNodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
        </select>
      </Field>

      {/* Stage Progression Pipeline Preview */}
      {(() => {
        if (!form.context_node) return null
        const pipeline = getContextSiblings(contextNodes, +form.context_node)
        if (pipeline.length < 2) return null
        const templateRule = form.template
          ? movementRules?.find(r => r.checklist_template === +form.template && r.context_progression !== 'none')
          : null
        return (
          <div style={{ padding: '10px 12px', background: 'var(--muted)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
            <StagePipeline stages={pipeline} currentId={+form.context_node} label={templateRule ? 'Stage Progression Pipeline' : 'Available Stages'} />
            {templateRule && (
              <div style={{ marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)' }}>
                Movement rule active — checklist will auto-progress through stages at the same physical node.
              </div>
            )}
          </div>
        )
      })()}

      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, marginTop: 4 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Physical Location</div>
          {activeMapping && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)', background: 'var(--muted)', padding: '2px 8px', borderRadius: 'var(--radius)' }}>
              boundary: <strong>{boundary}</strong>
            </div>
          )}
        </div>

        <Field label="Tower" error={errs.tower}>
          <select style={selectSt(errs.tower)} value={form.tower} onChange={e => handleTowerChange(e.target.value)}>
            <option value="">— select tower —</option>
            {availableTowers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>

        {showFloor && form.tower && filteredFloors.length > 0 && (
          <Field label={`Floor${boundaryIdx > 1 ? ' (optional)' : ''}`}>
            <select style={selectSt()} value={form.floor} onChange={e => setForm(f => ({ ...f, floor: e.target.value, zone: '', unit: '', room: '' }))}>
              <option value="">— tower level —</option>
              {filteredFloors.map(f => <option key={f.id} value={f.id}>Floor {f.floor_number}</option>)}
            </select>
          </Field>
        )}

        {showZone && form.floor && filteredZones.length > 0 && (
          <Field label={`Zone${boundaryIdx > 2 ? ' (optional)' : ''}`}>
            <select style={selectSt()} value={form.zone} onChange={e => setForm(f => ({ ...f, zone: e.target.value, unit: '', room: '' }))}>
              <option value="">— floor level —</option>
              {filteredZones.map(z => <option key={z.id} value={z.id}>{z.label}</option>)}
            </select>
          </Field>
        )}

        {showUnit && form.zone && filteredUnits.length > 0 && (
          <Field label={`Unit${boundaryIdx > 3 ? ' (optional)' : ''}`}>
            <select style={selectSt()} value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value, room: '' }))}>
              <option value="">— zone level —</option>
              {filteredUnits.map(u => <option key={u.id} value={u.id}>{u.unit_number}</option>)}
            </select>
          </Field>
        )}

        {showRoom && form.unit && filteredRooms.length > 0 && (
          <Field label="Room (optional)">
            <select style={selectSt()} value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))}>
              <option value="">— unit level —</option>
              {filteredRooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </Field>
        )}

        {selectedLevel && (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)', marginTop: 6 }}>
            Assigning at: <strong>{selectedLevel}</strong> level
          </div>
        )}

        {form.context_node && availableTowers.length === 0 && (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#f59e0b', padding: '8px 10px', background: 'var(--muted)', borderRadius: 'var(--radius)', marginTop: 8 }}>
            No towers are mapped to this Work Stage. Configure a Stage Physical Mapping first.
          </div>
        )}
      </div>
    </FormModal>
  )
}

// ─── Results Modal ─────────────────────────────────────────────────────────
function ResultsModal({ instance, tmplMap, nodeMap, contextNodes, onClose }) {
  const { toast } = useToast()
  const [sections, setSections] = useState([])
  const [items, setItems] = useState({})
  const [results, setResults] = useState({})
  const [expanded, setExpanded] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const RESULT_STATUSES = ['pending', 'incomplete', 'complete']
  const STATUS_COLORS = { pending: 'var(--muted-foreground)', incomplete: '#f59e0b', complete: '#22c55e' }

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      try {
        const [sData, rData] = await Promise.all([
          checklistsApi.templates.sections(instance.template),
          checklistsApi.instances.results(instance.id),
        ])
        const sArr = Array.isArray(sData) ? sData : sData.results ?? []
        const rArr = Array.isArray(rData) ? rData : rData.results ?? []
        setSections(sArr.sort((a, b) => a.order - b.order))
        setResults(Object.fromEntries(rArr.map(r => [r.item, r])))
      } catch { toast.error('Failed to load results') }
      finally { setLoading(false) }
    }
    init()
  }, [instance.id, instance.template, toast])

  const loadItems = async (sectionId) => {
    if (items[sectionId]) return
    try {
      const data = await checklistsApi.sections.items(sectionId)
      setItems(prev => ({ ...prev, [sectionId]: (Array.isArray(data) ? data : data.results ?? []).sort((a, b) => a.order - b.order) }))
    } catch { toast.error('Failed to load items') }
  }

  const toggleSection = async (id) => {
    if (expanded === id) { setExpanded(null); return }
    setExpanded(id)
    await loadItems(id)
  }

  const saveResult = async (itemId, status, value = '', notes = '') => {
    setSaving(true)
    try {
      const existing = results[itemId]
      const r = existing
        ? await checklistsApi.results.update(existing.id, { status, data: { value, notes } })
        : await checklistsApi.instances.addResult(instance.id, { item: itemId, status, data: { value, notes } })
      setResults(prev => ({ ...prev, [itemId]: r }))
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save') }
    finally { setSaving(false) }
  }

  const allItems = Object.values(items).flat()
  const total = allItems.length
  const done  = allItems.filter(it => results[it.id]?.status && results[it.id].status !== 'pending').length

  const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }
  const modalStyle   = { background: 'var(--card)', border: '2px solid var(--border)', borderRadius: 'var(--radius)', width: '100%', maxWidth: 800, maxHeight: '88vh', display: 'flex', flexDirection: 'column', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '2px solid var(--border)', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 3 }}>Checklist Results</div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '17px', fontWeight: '800', color: 'var(--foreground)', margin: '0 0 4px' }}>
                {tmplMap[instance.template] ?? `Template #${instance.template}`}
              </h3>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>
                {nodeMap[instance.node] ?? `Node #${instance.node}`}
                {total > 0 && <span style={{ marginLeft: 12, color: done === total ? '#22c55e' : 'var(--muted-foreground)' }}>{done}/{total} completed</span>}
              </div>
            </div>
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'var(--muted-foreground)' }}>×</button>
          </div>
          {/* Stage Progression Pipeline */}
          {instance.context_node && contextNodes?.length > 0 && (() => {
            const pipeline = getContextSiblings(contextNodes, instance.context_node)
            if (pipeline.length < 2) return null
            return (
              <div style={{ marginTop: 12, padding: '10px 12px', background: 'var(--muted)', borderRadius: 'var(--radius)' }}>
                <StagePipeline stages={pipeline} currentId={instance.context_node} label="Stage Progression" />
              </div>
            )
          })()}
          {total > 0 && (
            <div style={{ marginTop: 12, background: 'var(--muted)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: 'var(--primary)', width: `${(done / total) * 100}%`, transition: 'width 0.3s ease' }} />
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ overflowY: 'auto', flex: 1, padding: '20px 24px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40, fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</div>
          ) : sections.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No sections in this template.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sections.map(s => {
                const sItems = items[s.id] ?? []
                const sDone  = sItems.filter(it => results[it.id]?.status && results[it.id].status !== 'pending').length
                return (
                  <div key={s.id} style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                    <div style={{ background: 'var(--muted)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => toggleSection(s.id)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)' }}>#{s.order}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '700', color: 'var(--foreground)' }}>{s.name}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', background: 'var(--card)', color: 'var(--muted-foreground)', padding: '1px 8px', borderRadius: 'var(--radius)', textTransform: 'uppercase' }}>{s.appears_at_level}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {sItems.length > 0 && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: sDone === sItems.length && sItems.length > 0 ? '#22c55e' : 'var(--muted-foreground)' }}>{sDone}/{sItems.length}</span>}
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>{expanded === s.id ? '▲' : '▼'}</span>
                      </div>
                    </div>
                    {expanded === s.id && (
                      <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {sItems.length === 0 && <div style={{ textAlign: 'center', padding: '12px 0', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>No items</div>}
                        {sItems.map(it => {
                          const res = results[it.id]
                          const curStatus = res?.status ?? 'pending'
                          return (
                            <div key={it.id} style={{ background: 'var(--background)', border: `1.5px solid ${STATUS_COLORS[curStatus]}`, borderRadius: 'var(--radius)', padding: '12px 14px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                                <div style={{ flex: 1 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: '600', color: 'var(--foreground)' }}>{it.name}</span>
                                    {it.is_mandatory && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#ef4444', textTransform: 'uppercase' }}>required</span>}
                                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>{it.field_type}</span>
                                  </div>
                                  {it.description && <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--muted-foreground)', marginBottom: 6 }}>{it.description}</div>}
                                  {it.field_type !== 'boolean' && (
                                    <input
                                      style={{ ...inputSt(), fontSize: '12px', marginBottom: 4, width: '100%' }}
                                      placeholder={it.field_type === 'choice' ? `Options: ${(it.options ?? []).join(', ')}` : 'Enter value…'}
                                      defaultValue={res?.data?.value ?? ''}
                                      onBlur={e => saveResult(it.id, curStatus, e.target.value, res?.data?.notes ?? '')}
                                    />
                                  )}
                                </div>
                                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                                  {RESULT_STATUSES.map(st => (
                                    <button key={st} disabled={saving} onClick={() => saveResult(it.id, st, res?.data?.value ?? '', res?.data?.notes ?? '')} style={{ padding: '4px 10px', background: curStatus === st ? STATUS_COLORS[st] : 'transparent', color: curStatus === st ? '#fff' : STATUS_COLORS[st], border: `1.5px solid ${STATUS_COLORS[st]}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' }}>{st}</button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function ChecklistsPage() {
  const { toast } = useToast()
  const { hasPermission } = useAuth()
  const [tab, setTab] = useState('templates')
  const [templates, setTemplates] = useState([])
  const [instances, setInstances] = useState([])
  const [movementRules, setMovementRules] = useState([])
  const [nodeTypes, setNodeTypes] = useState([])
  const [nodes, setNodes] = useState([])
  const [workflowTemplates, setWorkflowTemplates] = useState([])
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formModal, setFormModal] = useState(null)
  const [sectionsModal, setSectionsModal] = useState(null)
  const [ruleModal, setRuleModal] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)
  const [towers, setTowers] = useState([])
  const [floors, setFloors] = useState([])
  const [zones, setZones] = useState([])
  const [units, setUnits] = useState([])
  const [rooms, setRooms] = useState([])
  const [contextNodes, setContextNodes] = useState([])
  const [stageMappings, setStageMappings] = useState([])
  const [instanceModal, setInstanceModal] = useState(false)
  const [resultsModal, setResultsModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [tD, iD, mrD, ntD, nD, wD, pD, twD, flD, znD, unD, rmD, smD] = await Promise.all([
        checklistsApi.templates.list(), checklistsApi.instances.list(), checklistsApi.movementRules.list(),
        coreApi.nodeTypes.list(), coreApi.nodes.list(), workflowsApi.templates.list(), authApi.permissions.list(),
        coreApi.towers.list(), coreApi.floors.list(), coreApi.zones.list(), coreApi.units.list(), coreApi.rooms.list(),
        coreApi.stageMappings.list(),
      ])
      const ntArr = Array.isArray(ntD) ? ntD : ntD.results ?? []
      const nArr  = Array.isArray(nD)  ? nD  : nD.results  ?? []
      const typeById = Object.fromEntries(ntArr.map(t => [t.id, t]))
      setTemplates(Array.isArray(tD) ? tD : tD.results ?? [])
      setInstances(Array.isArray(iD) ? iD : iD.results ?? [])
      setMovementRules(Array.isArray(mrD) ? mrD : mrD.results ?? [])
      setNodeTypes(ntArr)
      setNodes(nArr)
      setWorkflowTemplates(Array.isArray(wD) ? wD : wD.results ?? [])
      setPermissions(Array.isArray(pD) ? pD : pD.results ?? [])
      setTowers(Array.isArray(twD) ? twD : twD.results ?? [])
      setFloors(Array.isArray(flD) ? flD : flD.results ?? [])
      setZones(Array.isArray(znD) ? znD : znD.results ?? [])
      setUnits(Array.isArray(unD) ? unD : unD.results ?? [])
      setRooms(Array.isArray(rmD) ? rmD : rmD.results ?? [])
      setContextNodes(nArr.filter(n => typeById[n.node_type]?.is_checklist_context))
      setStageMappings(Array.isArray(smD) ? smD : smD.results ?? [])
    } catch { toast.error('Failed to load checklists') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { load() }, [load])

  const tmplMap        = Object.fromEntries(templates.map(t => [t.id, t.name]))
  const nodeMap        = Object.fromEntries(nodes.map(n => [n.id, n.name]))
  const ctxNodeMap     = Object.fromEntries(contextNodes.map(n => [n.id, n.name]))

  const handleSaveTemplate = async data => {
    setSaving(true)
    try {
      formModal.item ? await checklistsApi.templates.update(formModal.item.id, data) : await checklistsApi.templates.create(data)
      toast.success(formModal.item ? 'Template updated' : 'Template created')
      setFormModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save template') }
    finally { setSaving(false) }
  }

  const handleSaveRule = async data => {
    setSaving(true)
    try {
      ruleModal.item ? await checklistsApi.movementRules.update(ruleModal.item.id, data) : await checklistsApi.movementRules.create(data)
      toast.success(ruleModal.item ? 'Rule updated' : 'Rule created')
      setRuleModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save rule') }
    finally { setSaving(false) }
  }

  const handleCreateInstance = async data => {
    setSaving(true)
    try {
      await checklistsApi.instances.create(data)
      toast.success('Instance created')
      setInstanceModal(false); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to create instance') }
    finally { setSaving(false) }
  }

  const handleSubmitInstance = async (inst) => {
    try {
      await checklistsApi.instances.submit(inst.id)
      toast.success('Checklist submitted')
      load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to submit') }
  }

  const handleCompleteInstance = async (inst) => {
    try {
      const res = await checklistsApi.instances.complete(inst.id)
      const nextStage = res.next_instance?.context_node
        ? (ctxNodeMap[res.next_instance.context_node] ?? 'next stage')
        : null
      toast.success(nextStage ? `Completed! New instance created for "${nextStage}"` : 'Checklist completed')
      load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to complete') }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      if (deleteModal.type === 'template') await checklistsApi.templates.delete(deleteModal.id)
      else await checklistsApi.movementRules.delete(deleteModal.id)
      toast.success('Deleted')
      setDeleteModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete') }
    finally { setDeleting(false) }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader eyebrow="Operations" title="Checklists" subtitle="Inspection templates, active instances, and movement rules" />
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button style={tabSt(tab === 'templates')} onClick={() => setTab('templates')}>Templates</button>
        <button style={tabSt(tab === 'instances')} onClick={() => setTab('instances')}>Instances</button>
        <button style={tabSt(tab === 'rules')} onClick={() => setTab('rules')}>Movement Rules</button>
      </div>

      {loading ? <Loader /> : (
        <>
          {/* ── Templates Tab ── */}
          {tab === 'templates' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{templates.length} template{templates.length !== 1 ? 's' : ''}</span>
                {hasPermission('can_edit_checklist') && <button style={btnP} onClick={() => setFormModal({ item: null })}>+ New Template</button>}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                {templates.map(t => (
                  <div key={t.id} style={{ background: 'var(--card)', border: '2px solid var(--border)', borderLeft: `4px solid ${t.is_active ? 'var(--primary)' : 'var(--muted-foreground)'}`, borderRadius: 'var(--radius)', padding: '20px', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)` }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>Checklist Template</div>
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: '800', color: 'var(--foreground)', marginBottom: 6 }}>{t.name}</div>
                    {t.description && <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--muted-foreground)', marginBottom: 10 }}>{t.description}</div>}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                      <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: t.is_active ? 'var(--primary)' : 'var(--muted)', color: t.is_active ? 'var(--primary-foreground)' : 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{t.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, paddingTop: 12, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
                      <Btn onClick={() => setSectionsModal(t)} color="var(--primary)">Sections</Btn>
                      {hasPermission('can_edit_checklist') && <Btn onClick={() => setFormModal({ item: t })} color="var(--foreground)">Edit</Btn>}
                      {hasPermission('can_delete_checklist') && <Btn onClick={() => setDeleteModal({ type: 'template', id: t.id, name: t.name })} color="#dc2626">Delete</Btn>}
                    </div>
                  </div>
                ))}
                {!templates.length && <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 0', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No checklist templates yet</div>}
              </div>
            </div>
          )}

          {/* ── Instances Tab ── */}
          {tab === 'instances' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{instances.length} instance{instances.length !== 1 ? 's' : ''}</span>
                {hasPermission('can_create_checklist') && <button style={btnP} onClick={() => setInstanceModal(true)}>+ New Instance</button>}
              </div>
              <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr><TH c="Template"/><TH c="Node"/><TH c="Work Stage"/><TH c="Status"/><TH c="Created"/><TH c="Actions"/></tr></thead>
                  <tbody>
                    {instances.map((inst, i) => (
                      <tr key={inst.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                        <TD mono>{tmplMap[inst.template] ?? `Template #${inst.template}`}</TD>
                        <TD mono>{nodeMap[inst.node] ?? `Node #${inst.node}`}</TD>
                        <TD mono>{inst.context_node ? (ctxNodeMap[inst.context_node] ?? `Node #${inst.context_node}`) : <span style={{ color: 'var(--muted-foreground)' }}>—</span>}</TD>
                        <TD><Pill v={inst.status} /></TD>
                        <TD mono>{inst.created_at ? new Date(inst.created_at).toLocaleDateString() : '—'}</TD>
                        <TD>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <Btn onClick={() => setResultsModal(inst)} color="var(--primary)">Results</Btn>
                            {inst.status === 'in_progress' && hasPermission('can_submit_checklist') && <Btn onClick={() => handleSubmitInstance(inst)} color="#f59e0b">Submit</Btn>}
                            {inst.status === 'submitted' && hasPermission('can_submit_checklist') && <Btn onClick={() => handleCompleteInstance(inst)} color="#22c55e">Complete</Btn>}
                          </div>
                        </TD>
                      </tr>
                    ))}
                    {!instances.length && <tr><td colSpan={6} style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No checklist instances yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Movement Rules Tab ── */}
          {tab === 'rules' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{movementRules.length} rule{movementRules.length !== 1 ? 's' : ''}</span>
                {hasPermission('can_edit_checklist') && <button style={btnP} onClick={() => setRuleModal({ item: null })}>+ New Rule</button>}
              </div>
              <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr><TH c="Template"/><TH c="Level"/><TH c="Physical Movement"/><TH c="Stage Progression"/><TH c="Action"/><TH c="Approval"/><TH c="Actions"/></tr></thead>
                  <tbody>
                    {movementRules.map((r, i) => (
                      <tr key={r.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                        <TD mono>{tmplMap[r.checklist_template] ?? `#${r.checklist_template}`}</TD>
                        <TD><span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }}>{r.current_level}</span></TD>
                        <TD mono>{MOVEMENT_LABELS[r.movement_direction] ?? r.movement_direction?.replace(/_/g, ' ')}</TD>
                        <TD>
                          {r.context_progression === 'none' || !r.context_progression
                            ? <span style={{ color: 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>same stage</span>
                            : r.context_progression === 'next_sibling'
                              ? <Pill v="next stage" color="#8b5cf6" />
                              : <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--foreground)' }}>→ {nodeMap[r.target_context_node] ?? `Node #${r.target_context_node}`}</span>
                          }
                        </TD>
                        <TD mono>{r.action_at_destination?.replace(/_/g, ' ')}</TD>
                        <TD>{r.requires_approval ? <Pill v="required" color="var(--primary)" /> : <span style={{ color: 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>—</span>}</TD>
                        <TD><div style={{ display: 'flex', gap: 6 }}>{hasPermission('can_edit_checklist') && <Btn onClick={() => setRuleModal({ item: r })} color="var(--foreground)">Edit</Btn>}{hasPermission('can_delete_checklist') && <Btn onClick={() => setDeleteModal({ type: 'rule', id: r.id, name: `Rule #${r.id}` })} color="#dc2626">Delete</Btn>}</div></TD>
                      </tr>
                    ))}
                    {!movementRules.length && <tr><td colSpan={7} style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No movement rules yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {formModal && <TemplateForm initial={formModal.item} nodeTypes={nodeTypes} nodes={nodes} workflowTemplates={workflowTemplates} onSave={handleSaveTemplate} onClose={() => setFormModal(null)} loading={saving} />}
      {sectionsModal && <SectionsModal template={sectionsModal} nodes={nodes} onClose={() => setSectionsModal(null)} />}
      {ruleModal && <MovementRuleForm initial={ruleModal.item} templates={templates} nodes={nodes} nodeTypes={nodeTypes} permissions={permissions} onSave={handleSaveRule} onClose={() => setRuleModal(null)} loading={saving} />}
      {deleteModal && <DeleteModal title={`Delete "${deleteModal.name}"?`} description="This action cannot be undone." onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} loading={deleting} />}
      {instanceModal && <InstanceForm templates={templates} contextNodes={contextNodes} stageMappings={stageMappings} towers={towers} floors={floors} zones={zones} units={units} rooms={rooms} movementRules={movementRules} onSave={handleCreateInstance} onClose={() => setInstanceModal(false)} loading={saving} />}
      {resultsModal && <ResultsModal instance={resultsModal} tmplMap={tmplMap} nodeMap={nodeMap} contextNodes={contextNodes} onClose={() => setResultsModal(null)} />}
    </div>
  )
}

function Loader() { return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}><div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /><span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div> }
