import { useState } from 'react'
import { FormModal, Field, Checkbox, inputSt, selectSt } from '../../components/ui/FormModal'

const INITIAL = { tower: '', floor_number: '', area_sqft: '', is_complete: false, is_active: true, extra: '{}' }

export function FloorForm({ initial, towers, onSave, onClose, loading }) {
  const isEdit = !!initial
  const [form, setForm] = useState(() => initial
    ? { ...initial, extra: JSON.stringify(initial.extra ?? {}, null, 2) }
    : INITIAL
  )
  const [errs, setErrs] = useState({})

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const validate = () => {
    const e = {}
    if (!form.tower)   e.tower = 'Required'
    if (form.floor_number === '') e.floor_number = 'Required'
    try { JSON.parse(form.extra) } catch { e.extra = 'Must be valid JSON' }
    setErrs(e)
    return !Object.keys(e).length
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({ ...form, tower: +form.tower, floor_number: +form.floor_number, area_sqft: form.area_sqft ? +form.area_sqft : null, extra: JSON.parse(form.extra) })
  }

  return (
    <FormModal title={isEdit ? `Edit Floor ${initial.floor_number}` : 'New Floor'} subtitle="Floor within a tower" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Tower" error={errs.tower}>
        <select style={selectSt(errs.tower)} value={form.tower} onChange={e => set('tower', e.target.value)}>
          <option value="">— select tower —</option>
          {towers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </Field>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Floor Number" error={errs.floor_number}>
          <input type="number" style={inputSt(errs.floor_number)} value={form.floor_number} onChange={e => set('floor_number', e.target.value)} placeholder="1" />
        </Field>
        <Field label="Area (sqft)">
          <input type="number" style={inputSt()} value={form.area_sqft} onChange={e => set('area_sqft', e.target.value)} placeholder="optional" />
        </Field>
      </div>

      <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
        <Checkbox label="Complete" checked={form.is_complete} onChange={v => set('is_complete', v)} />
        <Checkbox label="Active" checked={form.is_active} onChange={v => set('is_active', v)} />
      </div>

      <Field label="Extra (JSON)" error={errs.extra}>
        <textarea style={{ ...inputSt(errs.extra), minHeight: 64, resize: 'vertical', fontFamily: 'var(--font-mono)', fontSize: '12px' }} value={form.extra} onChange={e => set('extra', e.target.value)} />
      </Field>
    </FormModal>
  )
}
