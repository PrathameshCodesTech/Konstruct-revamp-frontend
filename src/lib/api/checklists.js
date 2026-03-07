import client from './client'

export const checklistsApi = {
  /** Checklist Templates */
  templates: {
    list: (params) => client.get('/checklists/templates/', { params }).then(r => r.data),
    create: (payload) => client.post('/checklists/templates/', payload).then(r => r.data),
    get: (id) => client.get(`/checklists/templates/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/checklists/templates/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/checklists/templates/${id}/`),
    sections: (id) => client.get(`/checklists/templates/${id}/sections/`).then(r => r.data),
    addSection: (id, payload) => client.post(`/checklists/templates/${id}/sections/`, payload).then(r => r.data),
  },

  /** Checklist Sections */
  sections: {
    list: (params) => client.get('/checklists/sections/', { params }).then(r => r.data),
    create: (payload) => client.post('/checklists/sections/', payload).then(r => r.data),
    get: (id) => client.get(`/checklists/sections/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/checklists/sections/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/checklists/sections/${id}/`),
    items: (id) => client.get(`/checklists/sections/${id}/items/`).then(r => r.data),
    addItem: (id, payload) => client.post(`/checklists/sections/${id}/items/`, payload).then(r => r.data),
  },

  /** Checklist Items */
  items: {
    list: (params) => client.get('/checklists/items/', { params }).then(r => r.data),
    create: (payload) => client.post('/checklists/items/', payload).then(r => r.data),
    get: (id) => client.get(`/checklists/items/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/checklists/items/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/checklists/items/${id}/`),
  },

  /** Checklist Instances */
  instances: {
    list: (params) => client.get('/checklists/instances/', { params }).then(r => r.data),
    create: (payload) => client.post('/checklists/instances/', payload).then(r => r.data),
    get: (id) => client.get(`/checklists/instances/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/checklists/instances/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/checklists/instances/${id}/`),
    results: (id) => client.get(`/checklists/instances/${id}/results/`).then(r => r.data),
    addResult: (id, payload) => client.post(`/checklists/instances/${id}/results/`, payload).then(r => r.data),
    submit: (id) => client.post(`/checklists/instances/${id}/submit/`).then(r => r.data),
    complete: (id) => client.post(`/checklists/instances/${id}/complete/`).then(r => r.data),
  },

  /** Checklist Item Results */
  results: {
    list: (params) => client.get('/checklists/results/', { params }).then(r => r.data),
    create: (payload) => client.post('/checklists/results/', payload).then(r => r.data),
    get: (id) => client.get(`/checklists/results/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/checklists/results/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/checklists/results/${id}/`),
  },

  /** Movement Rules */
  movementRules: {
    list: (params) => client.get('/checklists/movement-rules/', { params }).then(r => r.data),
    create: (payload) => client.post('/checklists/movement-rules/', payload).then(r => r.data),
    get: (id) => client.get(`/checklists/movement-rules/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/checklists/movement-rules/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/checklists/movement-rules/${id}/`),
  },
}
