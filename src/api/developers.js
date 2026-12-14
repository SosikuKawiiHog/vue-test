import { apiClient } from './http';

export const getDevelopers = () => apiClient.get('/developer');

export const getDeveloper = (id) => apiClient.get(`/developer/${id}`);
