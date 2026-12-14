import { apiClient } from './http';

export const login = (credentials) => apiClient.post('/login', credentials);
export const getUser = () => apiClient.get('/user');
export const logout = () => apiClient.get('/logout');
