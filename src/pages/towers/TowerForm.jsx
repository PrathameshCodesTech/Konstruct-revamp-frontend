import { useState } from 'react'
import { FormModal, Field, Checkbox, inputSt, selectSt } from '../../components/ui/FormModal'

const INITIAL = { name: '', node: '', total_floors: '', tower_type: '', has_basement: false, is_active: true, extra: '{}' }

export function TowerForm({ initial, physicalNodes, onSave, onClose, loading }) {
  const isEdit = !!initial
  const [form, setForm] = useState(() => initial
    ? { ...initial, extra: JSON.stringify(initial.extra ?? {}, null, 2) }
    : INITIAL
  )
  const [errs, setErrs] = useState({})

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name = 'Required'
    if (!form.node)           e.node = 'Required — select a node'
    if (form.total_floors === '' || +form.total_floors < 0) e.total_floors = 'Enter a valid number'
    try { JSON.parse(form.extra) } catch { e.extra = 'Must be valid JSON' }
    setErrs(e)
    return !Object.keys(e).length
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({ ...form, node: +form.node, total_floors: +form.total_floors, extra: JSON.parse(form.extra) })
  }

  return (
    <FormModal
      title={isEdit ? `Edit Tower — ${initial.name}` : 'New Tower'}
      subtitle="Physical building structure"
      onClose={onClose} onSubmit={handleSave} loading={loading}
    >
      <Field label="Tower Name" error={errs.name}>
        <input style={inputSt(errs.name)} value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Tower A" autoFocus />
      </Field>

      <Field label="Project Node" error={errs.node} hint="Must be a Physical Root node (created in Project Tree)">
        <select style={selectSt(errs.node)} value={form.node} onChange={e => set('node', e.target.value)}>
          <option value="">— select node —</option>
          {physicalNodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
        </select>
      </Field>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Total Floors" error={errs.total_floors}>
          <input type="number" min="0" style={inputSt(errs.total_floors)} value={form.total_floors} onChange={e => set('total_floors', e.target.value)} placeholder="0" />
        </Field>
        <Field label="Tower Type" error={errs.tower_type}>
          <input style={inputSt()} value={form.tower_type} onChange={e => set('tower_type', e.target.value)} placeholder="Residential / Commercial" />
        </Field>
      </div>

      <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
        <Checkbox label="Has Basement" checked={form.has_basement} onChange={v => set('has_basement', v)} />
        <Checkbox label="Active" checked={form.is_active} onChange={v => set('is_active', v)} />
      </div>

      <Field label="Extra (JSON)" error={errs.extra} hint="Client-specific key-value fields">
        <textarea
          style={{ ...inputSt(errs.extra), minHeight: 72, resize: 'vertical', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
          value={form.extra} onChange={e => set('extra', e.target.value)}
        />
      </Field>
    </FormModal>
  )
}
