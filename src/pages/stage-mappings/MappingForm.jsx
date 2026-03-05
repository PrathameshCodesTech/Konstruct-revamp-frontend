import { useState } from 'react'
import { FormModal, Field, Checkbox, selectSt } from '../../components/ui/FormModal'

const BOUNDARY_OPTIONS = [
  { value: 'tower', label: 'Tower only' },
  { value: 'floor', label: 'Up to Floor' },
  { value: 'zone',  label: 'Up to Zone' },
  { value: 'unit',  label: 'Up to Unit' },
  { value: 'room',  label: 'Up to Room' },
]

const INITIAL = { context_node: '', physical_node: '', boundary_level: 'unit', is_active: true }

export function MappingForm({ initial, contextNodes, physicalNodes, onSave, onClose, loading }) {
  const isEdit = !!initial
  const [form, setForm] = useState(() => initial
    ? { context_node: initial.context_node, physical_node: initial.physical_node, boundary_level: initial.boundary_level, is_active: initial.is_active }
    : INITIAL
  )
  const [errs, setErrs] = useState({})

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const validate = () => {
    const e = {}
    if (!form.context_node)  e.context_node  = 'Required'
    if (!form.physical_node) e.physical_node = 'Required'
    setErrs(e)
    return !Object.keys(e).length
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({ ...form, context_node: +form.context_node, physical_node: +form.physical_node })
  }

  return (
    <FormModal
      title={isEdit ? 'Edit Mapping' : 'New Stage Mapping'}
      subtitle="Link a context node (stage) to a physical root (tower)"
      onClose={onClose}
      onSubmit={handleSave}
      loading={loading}
    >
      <Field label="Context Node (Stage / Activity)" error={errs.context_node}>
        <select style={selectSt(errs.context_node)} value={form.context_node} onChange={e => set('context_node', e.target.value)}>
          <option value="">— select context node —</option>
          {contextNodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
        </select>
      </Field>

      <Field label="Physical Root Node (Tower)" error={errs.physical_node}>
        <select style={selectSt(errs.physical_node)} value={form.physical_node} onChange={e => set('physical_node', e.target.value)}>
          <option value="">— select physical node —</option>
          {physicalNodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
        </select>
      </Field>

      <Field label="Boundary Level">
        <select style={selectSt()} value={form.boundary_level} onChange={e => set('boundary_level', e.target.value)}>
          {BOUNDARY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>

      <div style={{ display: 'flex', gap: 24 }}>
        <Checkbox label="Active" checked={form.is_active} onChange={v => set('is_active', v)} />
      </div>
    </FormModal>
  )
}
