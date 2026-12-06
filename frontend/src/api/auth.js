import api from './client';

export const signupRequest = (data) => api.post('/user/signup', data);
export const loginRequest = (data) => api.post('/user/login', data);
