<template>
    <div class="p-4 max-w-6xl mx-auto">
        <h2 class="text-2xl font-bold mb-6">Мои отзывы</h2>

        <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ReviewCardSkeleton v-for="i in 4" :key="i" />
        </div>

        <div v-else-if="errorMessage" class="text-red-500 text-center py-10">
            {{ errorMessage }}
        </div>

        <div v-else-if="reviews.length === 0" class="text-center text-gray-500 py-10">
            <p class="mb-2">У вас пока нет отзывов</p>
            <router-link to="/my-reviews/create" class="text-blue-400 hover:underline">Написать первый?</router-link>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ReviewCard
                v-for="review in reviews"
                :key="review.id"
                :review="review"
                :showActions="true"
                @edit="editReview"
                @delete="confirmDelete"
                @openImage="openModal" />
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
import Dialog from 'primevue/dialog';
import ReviewCard from '@/components/cards/ReviewCard.vue';
import ReviewCardSkeleton from '@/components/skeletons/ReviewCardSkeleton.vue';
import {useRouter} from "vue-router";

const router = useRouter();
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

const editReview = (review) => {
    router.push(`/my-reviews/create?edit=${review.id}`);
};

onMounted(() => loadReviews());
</script>
