const BASE = '/api';

async function req(url, opts = {}) {
  const res = await fetch(BASE + url, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  return res.json();
}

export const api = {
  getProject: () => req('/project'),
  updateProject: (data) => req('/project', { method: 'PUT', body: data }),

  getApparatus: (testType) => req(`/apparatus/${testType}`),
  updateApparatus: (testType, data) => req(`/apparatus/${testType}`, { method: 'PUT', body: data }),

  getSpecimens: (testType) => req(`/specimens/${testType}`),
  createSpecimen: (testType, data) => req(`/specimens/${testType}`, { method: 'POST', body: data }),
  updateSpecimen: (id, data) => req(`/specimens/${id}`, { method: 'PUT', body: data }),
  deleteSpecimen: (id) => req(`/specimens/${id}`, { method: 'DELETE' }),

  getRawData: (specimenId) => req(`/specimens/${specimenId}/rawdata`),
  addRawRow: (specimenId, data) => req(`/specimens/${specimenId}/rawdata`, { method: 'POST', body: data }),
  updateRawRow: (rowId, data) => req(`/specimens/rawdata/${rowId}`, { method: 'PUT', body: data }),
  deleteRawRow: (rowId) => req(`/specimens/rawdata/${rowId}`, { method: 'DELETE' }),

  getCalcHistory: () => req('/calculations/history'),
  saveCalcHistory: (data) => req('/calculations/history', { method: 'POST', body: data }),
  deleteCalcHistory: (id) => req(`/calculations/history/${id}`, { method: 'DELETE' }),

  exportCSV: (t) => `${BASE}/export/csv/${t}`,
  exportXML: (t) => `${BASE}/export/xml/${t}`,
  exportAGS: (t) => `${BASE}/export/ags/${t}`,
  exportExcel: (t) => `${BASE}/export/excel/${t}`,
};
