import client from './client'

export const workflowsApi = {
  /** Workflow Templates */
  templates: {
    list: (params) => client.get('/workflows/templates/', { params }).then(r => r.data),
    create: (payload) => client.post('/workflows/templates/', payload).then(r => r.data),
    get: (id) => client.get(`/workflows/templates/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/workflows/templates/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/workflows/templates/${id}/`),
    steps: (id) => client.get(`/workflows/templates/${id}/steps/`).then(r => r.data),
    addStep: (id, payload) => client.post(`/workflows/templates/${id}/steps/`, payload).then(r => r.data),
  },

  /** Workflow Steps */
  steps: {
    list: (params) => client.get('/workflows/steps/', { params }).then(r => r.data),
    create: (payload) => client.post('/workflows/steps/', payload).then(r => r.data),
    get: (id) => client.get(`/workflows/steps/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/workflows/steps/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/workflows/steps/${id}/`),
  },

  /** Workflow Instances */
  instances: {
    list: (params) => client.get('/workflows/instances/', { params }).then(r => r.data),
    get: (id) => client.get(`/workflows/instances/${id}/`).then(r => r.data),
    actions: (id) => client.get(`/workflows/instances/${id}/actions/`).then(r => r.data),
    submit: (id, comment = '') => client.post(`/workflows/instances/${id}/submit/`, { comment }).then(r => r.data),
    approve: (id, comment = '') => client.post(`/workflows/instances/${id}/approve/`, { comment }).then(r => r.data),
    reject: (id, comment = '') => client.post(`/workflows/instances/${id}/reject/`, { comment }).then(r => r.data),
  },
}
