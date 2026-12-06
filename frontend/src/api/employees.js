import api, { API_URL } from './client';

export const getEmployees = () => api.get('/emp/employees');
export const searchEmployees = (params) => api.get('/emp/employees/search', { params });
export const getEmployee = (id) => api.get(`/emp/employees/${id}`);
export const createEmployee = (formData) => api.post('/emp/employees', formData);
export const updateEmployee = (id, formData) => api.put(`/emp/employees/${id}`, formData);
export const deleteEmployee = (id) => api.delete('/emp/employees', { params: { eid: id } });

// "/uploads/abc.jpg" -> "http://localhost:8080/uploads/abc.jpg"
export const pictureUrl = (path) => (path ? `${API_URL}${path}` : '/placeholder-avatar.svg');
