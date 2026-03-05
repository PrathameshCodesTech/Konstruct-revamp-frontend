import { useState } from 'react'
import { FormModal, Field, Checkbox, inputSt, selectSt } from '../../components/ui/FormModal'

const INITIAL = { zone: '', unit_number: '', bedrooms: '', area_sqft: '', is_sold: false, handover_date: '', qa_score: '', is_active: true, extra: '{}' }

export function UnitForm({ initial, zones, zoneLabel, onSave, onClose, loading }) {
  const isEdit = !!initial
  const [form, setForm] = useState(() => initial ? { ...initial, extra: JSON.stringify(initial.extra ?? {}, null, 2) } : INITIAL)
  const [errs, setErrs] = useState({})

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const validate = () => {
    const e = {}
    if (!form.zone) e.zone = 'Required'
    if (!form.unit_number.trim()) e.unit_number = 'Required'
    try { JSON.parse(form.extra) } catch { e.extra = 'Must be valid JSON' }
    setErrs(e); return !Object.keys(e).length
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({ ...form, zone: +form.zone, bedrooms: form.bedrooms !== '' ? +form.bedrooms : 0, area_sqft: form.area_sqft ? +form.area_sqft : null, qa_score: form.qa_score !== '' ? +form.qa_score : null, handover_date: form.handover_date || null, extra: JSON.parse(form.extra) })
  }

  return (
    <FormModal title={isEdit ? `Edit Unit ${initial.unit_number}` : 'New Unit'} subtitle="Apartment or unit within a zone" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Zone" error={errs.zone}>
        <select style={selectSt(errs.zone)} value={form.zone} onChange={e => set('zone', e.target.value)}>
          <option value="">— select zone —</option>
          {zones.map(z => <option key={z.id} value={z.id}>{zoneLabel(z.id)}</option>)}
        </select>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Unit Number" error={errs.unit_number}>
          <input style={inputSt(errs.unit_number)} value={form.unit_number} onChange={e => set('unit_number', e.target.value)} placeholder="A-101" />
        </Field>
        <Field label="Bedrooms">
          <input type="number" min="0" style={inputSt()} value={form.bedrooms} onChange={e => set('bedrooms', e.target.value)} placeholder="0" />
        </Field>
        <Field label="Area (sqft)">
          <input type="number" style={inputSt()} value={form.area_sqft} onChange={e => set('area_sqft', e.target.value)} placeholder="optional" />
        </Field>
        <Field label="QA Score">
          <input type="number" min="0" max="100" style={inputSt()} value={form.qa_score} onChange={e => set('qa_score', e.target.value)} placeholder="0–100" />
        </Field>
      </div>
      <Field label="Handover Date">
        <input type="date" style={inputSt()} value={form.handover_date} onChange={e => set('handover_date', e.target.value)} />
      </Field>
      <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
        <Checkbox label="Sold" checked={form.is_sold} onChange={v => set('is_sold', v)} />
        <Checkbox label="Active" checked={form.is_active} onChange={v => set('is_active', v)} />
      </div>
      <Field label="Extra (JSON)" error={errs.extra}>
        <textarea style={{ ...inputSt(errs.extra), minHeight: 64, resize: 'vertical', fontFamily: 'var(--font-mono)', fontSize: '12px' }} value={form.extra} onChange={e => set('extra', e.target.value)} />
      </Field>
    </FormModal>
  )
}
