import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
    getGames, getGamesTotal, getGame, getGameReviewsTotal
} from '@/api/games';
import {
    getMyReviews, createReview, updateReview, deleteReview
} from '@/api/reviews';

export const useDataStore = defineStore('data', () => {
    const games = ref([]);
    const game = ref(null);
    const gameReviews = ref([]);
    const totalGames = ref(0);
    const totalReviews = ref(0);
    const errorMessage = ref(null);
    const loading = ref(false);

    async function withLoading(fn, { rethrow = false } = {}) {
        loading.value = true;
        errorMessage.value = null;
        try{
            return await fn();
        }catch (error) {
            errorMessage.value = error.message;
            if (rethrow) throw error;
        }finally {
            loading.value = false;
        }
    }

    //ИГРЫ НЕ ДЕЛАЮТ
    function fetchGames(page = 0, perpage = 5, search = '') {
        return withLoading(async () => {
            games.value = await getGames(page, perpage, search);
        });
    }

    function fetchGamesTotal(search = '') {
        return withLoading(async () => {
            totalGames.value = await getGamesTotal(search);
        });
    }

    function fetchGame(id, page = 0, perpage = 5) {
        return withLoading(async () => {
            const data = await getGame(id, page, perpage);
            game.value = data;
            gameReviews.value = data.reviews || [];
        });
    }

    function fetchGameReviewsTotal(id) {
        return withLoading(async () => {
            totalReviews.value = await getGameReviewsTotal(id);
        });
    }

    function fetchMyReviews() {
        return withLoading(() => getMyReviews(), { rethrow: true });
    }

    function addReview(gameId, formData) {
        return withLoading(() => createReview(gameId, formData), { rethrow: true });
    }

    function editReview(id, formData) {
        return withLoading(() => updateReview(id, formData), { rethrow: true });
    }

    function removeReview(id) {
        return withLoading(() => deleteReview(id), { rethrow: true });
    }

    async function fetchAllGames() {
        loading.value = true;
        errorMessage.value = null;
        try {
            // Запрашиваем 1000 игр (или сколько у тебя максимум)
            games.value = await getGames(0, 1000, '');
        } catch (error) {
            errorMessage.value = error.message;
        } finally {
            loading.value = false;
        }
    }

    return {
        games, game, gameReviews, totalGames, totalReviews,
        errorMessage, loading,
        fetchGames, fetchGamesTotal, fetchGame, fetchGameReviewsTotal,
        fetchMyReviews, addReview, editReview, removeReview, fetchAllGames
    };
});
