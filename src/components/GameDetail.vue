<template>
    <div class="p-4 max-w-6xl mx-auto">
        <div v-if="dataStore.loading" class="flex justify-center py-20">
            <ProgressSpinner />
        </div>

        <div v-else-if="dataStore.game">
            <div class="flex flex-col md:flex-row gap-6 mb-8">
                <div class="flex-1">
                    <h1 class="text-3xl font-bold mb-2">{{ dataStore.game.title }}</h1>
                    <p class="text-gray-400 mb-4">Разработчик: {{ dataStore.game.developer?.name }}</p>
                    <p class="mb-4 leading-relaxed">{{ dataStore.game.description }}</p>
                    <div class="flex items-center gap-4">
                        <div class="bg-gray-800 px-4 py-2 rounded">
                            <span class="text-gray-400 text-sm">Рейтинг</span>
                            <div class="text-xl font-bold text-yellow-400">{{ formatRating(dataStore.game.user_score) }}</div>
                        </div>
                        <div class="bg-gray-800 px-4 py-2 rounded">
                            <span class="text-gray-400 text-sm">Дата выхода</span>
                            <div class="text-lg">{{ formatDate(dataStore.game.release_date) }}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="border-t border-gray-700 pt-6">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold">Отзывы ({{ dataStore.totalReviews }})</h3>
                    <Button label="Написать отзыв" icon="pi pi-plus" @click="goToCreateReview" />
                </div>

                <div v-if="dataStore.loading" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ReviewCardSkeleton v-for="i in 4" :key="i" />
                </div>

                <div v-else-if="dataStore.gameReviews.length === 0" class="text-center text-gray-500 py-10">
                    Пока нет отзывов. Будьте первым!
                </div>

                <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ReviewCard
                        v-for="review in dataStore.gameReviews"
                        :key="review.id"
                        :review="review"
                        :showActions="canDelete(review)"
                        @edit="editReview"
                        @delete="confirmDelete"
                        @openImage="openModal" />
                </div>
            </div>
        </div>

        <div v-else-if="dataStore.errorMessage" class="text-red-500 text-center py-10">
            {{ dataStore.errorMessage }}
        </div>

        <Dialog v-model:visible="modalVisible" modal :showHeader="false" :draggable="false">
            <img :src="modalImage" class="max-w-full rounded" alt=""/>
        </Dialog>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDataStore } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { useConfirm } from 'primevue/useconfirm';
import { useToast } from 'primevue/usetoast';
import { formatDate, formatRating } from '@/utils/formatters';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import ProgressSpinner from 'primevue/progressspinner';
import ReviewCardSkeleton from "@/components/skeletons/ReviewCardSkeleton.vue";
import ReviewCard from "@/components/cards/ReviewCard.vue";

const route = useRoute();
const router = useRouter();
const dataStore = useDataStore();
const authStore = useAuthStore();
const confirm = useConfirm();
const toast = useToast();

const modalVisible = ref(false);
const modalImage = ref('');

const openModal = (src) => {
    modalImage.value = src;
    modalVisible.value = true;
};

const canDelete = (review) => {
    const user = authStore.user;
    if (!user) return false;
    return user.is_admin === 1 || user.id === review.user_id;
};

const confirmDelete = (review) => {
    console.log('Попытка удаления отзыва с ID:', review.id, 'Игра:', review.game?.title);
    confirm.require({
        message: 'Удалить этот отзыв?',
        header: 'Подтверждение',
        icon: 'pi pi-exclamation-triangle',
        acceptClass: 'p-button-danger',
        accept: async () => {
            try {
                await dataStore.removeReview(review.id);
                toast.add({ severity: 'success', summary: 'Успех', detail: 'Отзыв удален', life: 3000 });
                await dataStore.fetchGame(route.params.id);
                await dataStore.fetchGameReviewsTotal(route.params.id);
            } catch (error) {
                toast.add({ severity: 'error', summary: 'Ошибка', detail: error.message, life: 4000 });
            }
        }
    });
};

const goToCreateReview = () => {
    router.push({
        path: '/my-reviews/create',
        query: { game_id: route.params.id }
    });
};

const editReview = (review) => {
    router.push(`/my-reviews/create?edit=${review.id}`);
};

onMounted(async () => {
    await dataStore.fetchGame(route.params.id);
    await dataStore.fetchGameReviewsTotal(route.params.id);
});
</script>

<style scoped>

</style>
