import { apiClient } from './http';

export const getMyReviews = () => apiClient.get('/reviews');

export const createReview = (gameId, formData) =>
    apiClient.post(`/game/${gameId}/reviews`, formData);

export const updateReview = (id, formData) =>
    apiClient.post(`/reviews/${id}`, formData);

export const deleteReview = (id) =>
    apiClient.delete(`/reviews/${id}`);

export const getReviewById = (id) =>
    apiClient.get(`/reviews/${id}`);
