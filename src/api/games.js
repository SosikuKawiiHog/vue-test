import { apiClient } from './http';

export const getGames = (page = 0, perpage = 5, search = '') =>
    apiClient.get('/game', { params: { page, perpage, search } });

export const getGamesTotal = (search = '') =>
    apiClient.get('/game_total', { params: { search } });

export const getGame = (id, page = 0, perpage = 5) =>
    apiClient.get(`/game/${id}`, { params: { page, perpage } });

export const getGameReviewsTotal = (id) =>
    apiClient.get(`/game_reviews_total/${id}`);
