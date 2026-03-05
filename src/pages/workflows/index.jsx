import { useState, useEffect, useCallback } from 'react'
import { workflowsApi } from '../../lib/api/workflows'
import { authApi } from '../../lib/api/auth'
import { useToast } from '../../contexts/ToastContext'
import { useAuth } from '../../contexts/AuthContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { FormModal, Field, Checkbox, inputSt, selectSt } from '../../components/ui/FormModal'

const tabSt = a => ({ padding: '8px 20px', background: a ? 'var(--primary)' : 'transparent', color: a ? 'var(--primary-foreground)' : 'var(--muted-foreground)', border: '2px solid var(--border)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer', letterSpacing: '0.5px' })
const btnP = { padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }
const TH = ({ c }) => <th style={{ padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', borderBottom: '2px solid var(--border)', background: 'var(--muted)' }}>{c}</th>
const TD = ({ children, mono }) => <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: mono ? 'var(--font-mono)' : 'var(--font-sans)', fontSize: mono ? '12px' : '13px', color: 'var(--foreground)', verticalAlign: 'middle' }}>{children}</td>
const Btn = ({ children, onClick, color }) => <button onClick={onClick} style={{ padding: '5px 14px', background: 'transparent', color, border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' }}>{children}</button>

const STATUS_COLORS = { pending: '#6b7280', in_progress: '#3b82f6', approved: '#22c55e', rejected: '#ef4444', completed: '#8b5cf6' }
const Pill = ({ v }) => <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: STATUS_COLORS[v] ?? 'var(--muted)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{v?.replace('_', ' ')}</span>

// ─── Template Form ─────────────────────────────────────────────────────────
function TemplateForm({ initial, onSave, onClose, loading }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [isActive, setIsActive] = useState(initial?.is_active ?? true)
  const [errs, setErrs] = useState({})

  const handleSave = () => {
    if (!name.trim()) { setErrs({ name: 'Required' }); return }
    onSave({ name, description, is_active: isActive })
  }

  return (
    <FormModal title={initial ? `Edit: ${initial.name}` : 'New Workflow Template'} subtitle="Define a reusable approval workflow" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Name" error={errs.name}>
        <input style={inputSt(errs.name)} value={name} onChange={e => setName(e.target.value)} placeholder="QA Approval Workflow" />
      </Field>
      <Field label="Description">
        <textarea style={{ ...inputSt(), minHeight: 60, resize: 'vertical' }} value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description" />
      </Field>
      <div style={{ display: 'flex', gap: 24 }}>
        <Checkbox label="Active" checked={isActive} onChange={setIsActive} />
      </div>
    </FormModal>
  )
}

// ─── Steps Management Modal ────────────────────────────────────────────────
function StepsModal({ template, permissions, onClose }) {
  const { toast } = useToast()
  const [steps, setSteps] = useState([])
  const [loading, setLoading] = useState(true)
  const [stepForm, setStepForm] = useState(null)
  const [deleteStep, setDeleteStep] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const loadSteps = useCallback(async () => {
    setLoading(true)
    try {
      const data = await workflowsApi.templates.steps(template.id)
      setSteps(Array.isArray(data) ? data : data.results ?? [])
    } catch { toast.error('Failed to load steps') }
    finally { setLoading(false) }
  }, [template.id, toast])

  useEffect(() => { loadSteps() }, [loadSteps])

  const permMap = Object.fromEntries(permissions.map(p => [p.id, p.codename]))
  const stepMap = Object.fromEntries(steps.map(s => [s.id, s.name]))

  const handleSaveStep = async (data) => {
    setSaving(true)
    try {
      if (stepForm.step) await workflowsApi.steps.update(stepForm.step.id, data)
      else await workflowsApi.templates.addStep(template.id, data)
      toast.success(stepForm.step ? 'Step updated' : 'Step added')
      setStepForm(null); loadSteps()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save step') }
    finally { setSaving(false) }
  }

  const handleDeleteStep = async () => {
    setDeleting(true)
    try {
      await workflowsApi.steps.delete(deleteStep.id)
      toast.success('Step deleted')
      setDeleteStep(null); loadSteps()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete step') }
    finally { setDeleting(false) }
  }

  const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }
  const modalStyle = { background: 'var(--card)', border: '2px solid var(--border)', borderRadius: 'var(--radius)', width: '100%', maxWidth: 720, maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }

  return (
    <>
      <div style={overlayStyle} onClick={onClose}>
        <div style={modalStyle} onClick={e => e.stopPropagation()}>
          <div style={{ padding: '20px 24px', borderBottom: '2px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Workflow Steps</div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: '800', color: 'var(--foreground)', margin: 0 }}>{template.name}</h3>
            </div>
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--muted-foreground)' }}>×</button>
          </div>
          <div style={{ overflowY: 'auto', flex: 1, padding: '20px 24px' }}>
            {loading ? <div style={{ textAlign: 'center', padding: 40, fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</div> : (
              <>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                  <button style={btnP} onClick={() => setStepForm({ step: null })}>+ Add Step</button>
                </div>
                {steps.length === 0 && <div style={{ textAlign: 'center', padding: 40, fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No steps yet. Add the first step.</div>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {steps.sort((a, b) => a.order - b.order).map(s => (
                    <div key={s.id} style={{ background: 'var(--background)', border: '1.5px solid var(--border)', borderLeft: '4px solid var(--primary)', borderRadius: 'var(--radius)', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)', background: 'var(--muted)', padding: '1px 8px', borderRadius: 'var(--radius)' }}>#{s.order}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: '700', color: 'var(--foreground)' }}>{s.name}</span>
                        </div>
                        <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--muted-foreground)' }}>
                          Permission: <strong>{permMap[s.required_permission] ?? `#${s.required_permission}`}</strong>
                          {s.reject_to_step && <> · Reject→ <strong>{stepMap[s.reject_to_step] ?? `Step #${s.reject_to_step}`}</strong></>}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Btn onClick={() => setStepForm({ step: s })} color="var(--foreground)">Edit</Btn>
                        <Btn onClick={() => setDeleteStep(s)} color="#dc2626">Delete</Btn>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {stepForm && <StepForm step={stepForm.step} steps={steps} permissions={permissions} onSave={handleSaveStep} onClose={() => setStepForm(null)} loading={saving} />}
      {deleteStep && <DeleteModal title={`Delete step "${deleteStep.name}"?`} description="This will remove the step from the workflow." onConfirm={handleDeleteStep} onCancel={() => setDeleteStep(null)} loading={deleting} />}
    </>
  )
}

function StepForm({ step, steps, permissions, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    name: step?.name ?? '',
    order: step?.order ?? steps.length + 1,
    required_permission: step?.required_permission ?? '',
    reject_to_step: step?.reject_to_step ?? '',
    notify_permissions: new Set(step?.notify_permissions ?? []),
  })
  const [errs, setErrs] = useState({})

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }
  const toggleNotify = id => setForm(f => { const n = new Set(f.notify_permissions); n.has(id) ? n.delete(id) : n.add(id); return { ...f, notify_permissions: n } })

  const handleSave = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.required_permission) e.required_permission = 'Required'
    setErrs(e)
    if (Object.keys(e).length) return
    onSave({
      name: form.name,
      order: +form.order,
      required_permission: +form.required_permission,
      reject_to_step: form.reject_to_step ? +form.reject_to_step : null,
      notify_permissions: [...form.notify_permissions],
    })
  }

  return (
    <FormModal title={step ? `Edit Step: ${step.name}` : 'Add Step'} subtitle="Workflow approval step" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12 }}>
        <Field label="Step Name" error={errs.name}>
          <input style={inputSt(errs.name)} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Manager Approval" />
        </Field>
        <Field label="Order">
          <input type="number" min="1" style={{ ...inputSt(), width: 70 }} value={form.order} onChange={e => set('order', e.target.value)} />
        </Field>
      </div>
      <Field label="Required Permission" error={errs.required_permission}>
        <select style={selectSt(errs.required_permission)} value={form.required_permission} onChange={e => set('required_permission', e.target.value)}>
          <option value="">— select permission —</option>
          {permissions.map(p => <option key={p.id} value={p.id}>{p.codename}</option>)}
        </select>
      </Field>
      <Field label="On Reject → Go to Step (optional)">
        <select style={selectSt()} value={form.reject_to_step} onChange={e => set('reject_to_step', e.target.value)}>
          <option value="">— none (end workflow) —</option>
          {steps.filter(s => s.id !== step?.id).map(s => <option key={s.id} value={s.id}>#{s.order} {s.name}</option>)}
        </select>
      </Field>
      <Field label="Notify Permissions (optional)">
        <div style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 14px', maxHeight: 150, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {permissions.map(p => (
            <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.notify_permissions.has(p.id)} onChange={() => toggleNotify(p.id)} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--foreground)' }}>{p.codename}</span>
            </label>
          ))}
        </div>
      </Field>
    </FormModal>
  )
}

// ─── History Modal ─────────────────────────────────────────────────────────
function HistoryModal({ instance, tmplMap, onClose }) {
  const { toast } = useToast()
  const [actions, setActions] = useState([])
  const [loading, setLoading] = useState(true)

  const ACTION_COLORS = { submit: '#3b82f6', approve: '#22c55e', reject: '#ef4444' }

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      try {
        const data = await workflowsApi.instances.actions(instance.id)
        setActions(Array.isArray(data) ? data : data.results ?? [])
      } catch { toast.error('Failed to load history') }
      finally { setLoading(false) }
    }
    init()
  }, [instance.id, toast])

  const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }
  const modalStyle   = { background: 'var(--card)', border: '2px solid var(--border)', borderRadius: 'var(--radius)', width: '100%', maxWidth: 640, maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '20px 24px', borderBottom: '2px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 3 }}>Audit Trail</div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '17px', fontWeight: '800', color: 'var(--foreground)', margin: 0 }}>
              {tmplMap[instance.template] ?? `Workflow #${instance.id}`}
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'var(--muted-foreground)' }}>×</button>
        </div>
        <div style={{ overflowY: 'auto', flex: 1, padding: '20px 24px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40, fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</div>
          ) : actions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No actions yet.</div>
          ) : (
            <div style={{ position: 'relative', paddingLeft: 28 }}>
              {/* vertical line */}
              <div style={{ position: 'absolute', left: 9, top: 8, bottom: 8, width: 2, background: 'var(--border)' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {actions.map((a, idx) => {
                  const color = ACTION_COLORS[a.action] ?? 'var(--muted-foreground)'
                  const user  = a.acted_by_detail?.username ?? a.acted_by_username ?? `User #${a.acted_by}`
                  const step  = a.step_detail?.name ?? `Step #${a.step}`
                  const dt    = a.acted_at ? new Date(a.acted_at) : null
                  return (
                    <div key={idx} style={{ position: 'relative' }}>
                      {/* dot */}
                      <div style={{ position: 'absolute', left: -24, top: 4, width: 12, height: 12, borderRadius: '50%', background: color, border: '2px solid var(--card)', zIndex: 1 }} />
                      <div style={{ background: 'var(--background)', border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', padding: '12px 14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: a.comment ? 8 : 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ padding: '2px 8px', borderRadius: 'var(--radius)', background: color, color: '#fff', fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: '700', textTransform: 'uppercase' }}>{a.action}</span>
                            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: '600', color: 'var(--foreground)' }}>{step}</span>
                          </div>
                          <div style={{ flexShrink: 0, textAlign: 'right' }}>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: '700', color: 'var(--foreground)' }}>{user}</div>
                            {dt && <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted-foreground)' }}>{dt.toLocaleDateString()} {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>}
                          </div>
                        </div>
                        {a.comment && <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--muted-foreground)', fontStyle: 'italic', borderTop: '1px solid var(--border)', paddingTop: 6 }}>"{a.comment}"</div>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Instance Action Modal ─────────────────────────────────────────────────
function ActionModal({ instance, action, onClose, onDone }) {
  const { toast } = useToast()
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAction = async () => {
    setLoading(true)
    try {
      if (action === 'submit') await workflowsApi.instances.submit(instance.id, comment)
      else if (action === 'approve') await workflowsApi.instances.approve(instance.id, comment)
      else if (action === 'reject') await workflowsApi.instances.reject(instance.id, comment)
      toast.success(`Instance ${action}ted`)
      onDone()
    } catch (e) { toast.error(e.response?.data?.detail ?? `Failed to ${action}`) }
    finally { setLoading(false) }
  }

  return (
    <FormModal title={`${action.charAt(0).toUpperCase() + action.slice(1)} Instance`} subtitle={`Add an optional comment`} onClose={onClose} onSubmit={handleAction} loading={loading}>
      <Field label="Comment (optional)">
        <textarea style={{ ...inputSt(), minHeight: 80, resize: 'vertical' }} value={comment} onChange={e => setComment(e.target.value)} placeholder="Reason or note…" />
      </Field>
    </FormModal>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function WorkflowsPage() {
  const { toast } = useToast()
  const { hasPermission } = useAuth()
  const [tab, setTab] = useState('templates')
  const [templates, setTemplates] = useState([])
  const [instances, setInstances] = useState([])
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formModal, setFormModal] = useState(null)
  const [stepsModal, setStepsModal] = useState(null)
  const [actionModal, setActionModal] = useState(null)
  const [historyModal, setHistoryModal] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [tD, iD, pD] = await Promise.all([workflowsApi.templates.list(), workflowsApi.instances.list(), authApi.permissions.list()])
      setTemplates(Array.isArray(tD) ? tD : tD.results ?? [])
      setInstances(Array.isArray(iD) ? iD : iD.results ?? [])
      setPermissions(Array.isArray(pD) ? pD : pD.results ?? [])
    } catch { toast.error('Failed to load workflows') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { load() }, [load])

  const tmplMap = Object.fromEntries(templates.map(t => [t.id, t.name]))

  const handleSave = async data => {
    setSaving(true)
    try {
      formModal.item ? await workflowsApi.templates.update(formModal.item.id, data) : await workflowsApi.templates.create(data)
      toast.success(formModal.item ? 'Template updated' : 'Template created')
      setFormModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save template') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await workflowsApi.templates.delete(deleteModal.id)
      toast.success(`"${deleteModal.name}" deleted`)
      setDeleteModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete') }
    finally { setDeleting(false) }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader eyebrow="Operations" title="Workflows" subtitle="Approval workflow templates and active instances" />
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button style={tabSt(tab === 'templates')} onClick={() => setTab('templates')}>Templates</button>
        <button style={tabSt(tab === 'instances')} onClick={() => setTab('instances')}>Instances</button>
      </div>

      {loading ? <Loader /> : tab === 'templates' ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{templates.length} template{templates.length !== 1 ? 's' : ''}</span>
            {hasPermission('can_manage_workflows') && <button style={btnP} onClick={() => setFormModal({ item: null })}>+ New Template</button>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {templates.map(t => (
              <div key={t.id} style={{ background: 'var(--card)', border: '2px solid var(--border)', borderLeft: `4px solid ${t.is_active ? 'var(--primary)' : 'var(--muted-foreground)'}`, borderRadius: 'var(--radius)', padding: '20px', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) var(--shadow-blur) var(--shadow-color)` }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>Workflow Template</div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: '800', color: 'var(--foreground)', marginBottom: 6 }}>{t.name}</div>
                {t.description && <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--muted-foreground)', marginBottom: 10 }}>{t.description}</div>}
                <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: t.is_active ? 'var(--primary)' : 'var(--muted)', color: t.is_active ? 'var(--primary-foreground)' : 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{t.is_active ? 'Active' : 'Inactive'}</span>
                <div style={{ display: 'flex', gap: 8, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
                  {hasPermission('can_manage_workflows') && <Btn onClick={() => setStepsModal(t)} color="var(--primary)">Steps</Btn>}
                  {hasPermission('can_manage_workflows') && <Btn onClick={() => setFormModal({ item: t })} color="var(--foreground)">Edit</Btn>}
                  {hasPermission('can_manage_workflows') && <Btn onClick={() => setDeleteModal({ id: t.id, name: t.name })} color="#dc2626">Delete</Btn>}
                </div>
              </div>
            ))}
            {!templates.length && <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 0', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No workflow templates yet</div>}
          </div>
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: 16 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{instances.length} instance{instances.length !== 1 ? 's' : ''}</span>
          </div>
          <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr><TH c="Template"/><TH c="Current Step"/><TH c="Status"/><TH c="Started"/><TH c="Completed"/><TH c="Actions"/></tr></thead>
              <tbody>
                {instances.map((inst, i) => (
                  <tr key={inst.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                    <TD mono>{tmplMap[inst.template] ?? `Template #${inst.template}`}</TD>
                    <TD>{inst.current_step_detail?.name ?? '—'}</TD>
                    <TD><Pill v={inst.status} /></TD>
                    <TD mono>{inst.started_at ? new Date(inst.started_at).toLocaleDateString() : '—'}</TD>
                    <TD mono>{inst.completed_at ? new Date(inst.completed_at).toLocaleDateString() : '—'}</TD>
                    <TD>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Btn onClick={() => setHistoryModal(inst)} color="var(--muted-foreground)">History</Btn>
                        {inst.status === 'pending' && hasPermission('can_submit_checklist') && <Btn onClick={() => setActionModal({ instance: inst, action: 'submit' })} color="var(--primary)">Submit</Btn>}
                        {inst.status === 'in_progress' && hasPermission('can_approve_checklist') && <Btn onClick={() => setActionModal({ instance: inst, action: 'approve' })} color="#22c55e">Approve</Btn>}
                        {inst.status === 'in_progress' && hasPermission('can_reject_checklist') && <Btn onClick={() => setActionModal({ instance: inst, action: 'reject' })} color="#ef4444">Reject</Btn>}
                      </div>
                    </TD>
                  </tr>
                ))}
                {!instances.length && <tr><td colSpan={6} style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No workflow instances yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {formModal && <TemplateForm initial={formModal.item} onSave={handleSave} onClose={() => setFormModal(null)} loading={saving} />}
      {stepsModal && <StepsModal template={stepsModal} permissions={permissions} onClose={() => setStepsModal(null)} />}
      {actionModal && <ActionModal instance={actionModal.instance} action={actionModal.action} onClose={() => setActionModal(null)} onDone={() => { setActionModal(null); load() }} />}
      {historyModal && <HistoryModal instance={historyModal} tmplMap={tmplMap} onClose={() => setHistoryModal(null)} />}
      {deleteModal && <DeleteModal title={`Delete "${deleteModal.name}"?`} description="All steps and instances linked to this template will be affected." onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} loading={deleting} />}
    </div>
  )
}

function Loader() { return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}><div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /><span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div> }
