<template>
    <div class="p-4 max-w-4xl mx-auto">
        <h2 class="text-2xl font-bold mb-6">Мои отзывы</h2>

        <div v-if="loading" class="flex justify-center py-10">
            <ProgressSpinner />
        </div>

        <div v-else-if="errorMessage" class="text-red-500 text-center py-10">
            {{ errorMessage }}
        </div>

        <div v-else-if="reviews.length === 0" class="text-center text-gray-500 py-10">
            <p class="mb-2">У вас пока нет отзывов</p>
            <router-link to="/my-reviews/create" class="text-blue-400 hover:underline">Написать первый?</router-link>
        </div>

        <div v-else class="space-y-4">
            <div v-for="review in reviews" :key="review.id" class="bg-gray-800 p-4 rounded-lg">
                <div class="flex justify-between items-start mb-2">
                    <router-link :to="`/games/${review.game_id}`" class="font-bold text-lg hover:underline">
                        {{ review.game.title }}
                    </router-link>
                    <div class="flex gap-2">
                        <Button icon="pi pi-pencil" size="small" severity="secondary"
                                @click="$router.push(`/my-reviews/create?edit=${review.id}`)" />
                        <Button icon="pi pi-trash" size="small" severity="danger" @click="confirmDelete(review)" />
                    </div>
                </div>
                <span class="text-yellow-400 font-bold">{{ formatRating(review.rating) }}/10</span>
                <p v-if="review.text" class="text-gray-300 mt-2">{{ review.text }}</p>
                <p v-else class="text-gray-500 italic mt-2">---</p>

                <div v-if="parseScreenshots(review.screenshots).length" class="flex gap-2 flex-wrap mt-3">
                    <img v-for="(src, idx) in parseScreenshots(review.screenshots)"
                         :key="idx" :src="src" alt="screenshot"
                         class="w-16 h-16 object-cover rounded cursor-pointer border border-gray-600 hover:border-blue-400 transition"
                         @click="openModal(src)" />
                </div>
            </div>
        </div>

        <Dialog v-model:visible="modalVisible" modal :showHeader="false" :draggable="false">
            <img :src="modalImage" class="max-w-full rounded" alt=""/>
        </Dialog>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { useConfirm } from 'primevue/useconfirm';
import { useToast } from 'primevue/usetoast';
import { formatRating, parseScreenshots } from '@/utils/formatters';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import ProgressSpinner from 'primevue/progressspinner';

const dataStore = useDataStore();
const authStore = useAuthStore();
const confirm = useConfirm();
const toast = useToast();

const reviews = ref([]);
const loading = ref(false);
const errorMessage = ref('');
const modalVisible = ref(false);
const modalImage = ref('');

const openModal = (src) => {
    modalImage.value = src;
    modalVisible.value = true;
};

const loadReviews = async () => {
    if (!authStore.isAuthenticated) {
        errorMessage.value = 'Требуется авторизация';
        return;
    }
    loading.value = true;
    try {
        reviews.value = await dataStore.fetchMyReviews();
    } catch (error) {
        errorMessage.value = error.message;
    } finally {
        loading.value = false;
    }
};

const confirmDelete = (review) => {
    confirm.require({
        message: `Удалить отзыв на "${review.game?.title}"?`,
        header: 'Подтверждение',
        icon: 'pi pi-exclamation-triangle',
        acceptClass: 'p-button-danger',
        accept: async () => {
            try {
                await dataStore.removeReview(review.id);
                toast.add({ severity: 'success', summary: 'Успех', detail: 'Отзыв удален', life: 3000 });
                reviews.value = reviews.value.filter(r => r.id !== review.id);
            } catch (error) {
                toast.add({ severity: 'error', summary: 'Ошибка', detail: error.message, life: 4000 });
            }
        }
    });
};

onMounted(() => loadReviews());
</script>
