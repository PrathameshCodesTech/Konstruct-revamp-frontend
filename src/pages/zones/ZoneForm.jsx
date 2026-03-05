import { useState } from 'react'
import { FormModal, Field, Checkbox, inputSt, selectSt } from '../../components/ui/FormModal'

const INITIAL = { floor: '', label: '', zone_use: '', area_sqft: '', is_active: true, extra: '{}' }

export function ZoneForm({ initial, floors, floorMap, onSave, onClose, loading }) {
  const isEdit = !!initial
  const [form, setForm] = useState(() => initial ? { ...initial, extra: JSON.stringify(initial.extra ?? {}, null, 2) } : INITIAL)
  const [errs, setErrs] = useState({})

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const validate = () => {
    const e = {}
    if (!form.floor) e.floor = 'Required'
    if (!form.label.trim()) e.label = 'Required'
    try { JSON.parse(form.extra) } catch { e.extra = 'Must be valid JSON' }
    setErrs(e); return !Object.keys(e).length
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({ ...form, floor: +form.floor, area_sqft: form.area_sqft ? +form.area_sqft : null, extra: JSON.parse(form.extra) })
  }

  return (
    <FormModal title={isEdit ? `Edit Zone — ${initial.label}` : 'New Zone'} subtitle="Wing or zone within a floor" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Floor" error={errs.floor}>
        <select style={selectSt(errs.floor)} value={form.floor} onChange={e => set('floor', e.target.value)}>
          <option value="">— select floor —</option>
          {floors.map(f => <option key={f.id} value={f.id}>Floor {f.floor_number} — {floorMap[f.id] ?? ''}</option>)}
        </select>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Zone Label" error={errs.label}>
          <input style={inputSt(errs.label)} value={form.label} onChange={e => set('label', e.target.value)} placeholder="North Wing / Zone A" />
        </Field>
        <Field label="Zone Use">
          <input style={inputSt()} value={form.zone_use} onChange={e => set('zone_use', e.target.value)} placeholder="Residential / Utility" />
        </Field>
      </div>
      <Field label="Area (sqft)">
        <input type="number" style={inputSt()} value={form.area_sqft} onChange={e => set('area_sqft', e.target.value)} placeholder="optional" />
      </Field>
      <Checkbox label="Active" checked={form.is_active} onChange={v => set('is_active', v)} />
      <Field label="Extra (JSON)" error={errs.extra}>
        <textarea style={{ ...inputSt(errs.extra), minHeight: 64, resize: 'vertical', fontFamily: 'var(--font-mono)', fontSize: '12px' }} value={form.extra} onChange={e => set('extra', e.target.value)} />
      </Field>
    </FormModal>
  )
}
