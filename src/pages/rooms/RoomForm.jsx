import { useState } from 'react'
import { FormModal, Field, Checkbox, inputSt, selectSt } from '../../components/ui/FormModal'

const INITIAL = { unit: '', name: '', area_sqft: '', has_window: false, inspection_date: '', is_active: true, extra: '{}' }

export function RoomForm({ initial, units, unitLabel, onSave, onClose, loading }) {
  const isEdit = !!initial
  const [form, setForm] = useState(() => initial ? { ...initial, extra: JSON.stringify(initial.extra ?? {}, null, 2) } : INITIAL)
  const [errs, setErrs] = useState({})

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const validate = () => {
    const e = {}
    if (!form.unit) e.unit = 'Required'
    if (!form.name.trim()) e.name = 'Required'
    try { JSON.parse(form.extra) } catch { e.extra = 'Must be valid JSON' }
    setErrs(e); return !Object.keys(e).length
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({
      ...form,
      unit: +form.unit,
      area_sqft: form.area_sqft ? +form.area_sqft : null,
      inspection_date: form.inspection_date || null,
      extra: JSON.parse(form.extra),
    })
  }

  return (
    <FormModal title={isEdit ? `Edit Room "${initial.name}"` : 'New Room'} subtitle="Room within a unit" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Unit" error={errs.unit}>
        <select style={selectSt(errs.unit)} value={form.unit} onChange={e => set('unit', e.target.value)}>
          <option value="">— select unit —</option>
          {units.map(u => <option key={u.id} value={u.id}>{unitLabel(u)}</option>)}
        </select>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Room Name" error={errs.name}>
          <input style={inputSt(errs.name)} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Bedroom, Kitchen…" />
        </Field>
        <Field label="Area (sqft)">
          <input type="number" style={inputSt()} value={form.area_sqft} onChange={e => set('area_sqft', e.target.value)} placeholder="optional" />
        </Field>
      </div>
      <Field label="Inspection Date">
        <input type="date" style={inputSt()} value={form.inspection_date} onChange={e => set('inspection_date', e.target.value)} />
      </Field>
      <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
        <Checkbox label="Has Window" checked={form.has_window} onChange={v => set('has_window', v)} />
        <Checkbox label="Active" checked={form.is_active} onChange={v => set('is_active', v)} />
      </div>
      <Field label="Extra (JSON)" error={errs.extra}>
        <textarea style={{ ...inputSt(errs.extra), minHeight: 64, resize: 'vertical', fontFamily: 'var(--font-mono)', fontSize: '12px' }} value={form.extra} onChange={e => set('extra', e.target.value)} />
      </Field>
    </FormModal>
  )
}
