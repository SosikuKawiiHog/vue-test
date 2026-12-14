<template>
    <div class="p-4 max-w-2xl mx-auto">
        <h2 class="text-2xl font-bold mb-6">{{ isEditMode ? 'Редактирование отзыва' : 'Новый отзыв' }}</h2>

        <div v-if="isFetchingReview" class="flex justify-center py-10">
            <ProgressSpinner />
        </div>

        <div v-else>
            <div v-if="!isEditMode" class="mb-4">
                <label class="block mb-2 font-medium">Игра</label>
                <Select v-model="selectedGameId" :options="dataStore.games" optionLabel="title" optionValue="id"
                        placeholder="Выберите игру" class="w-full" filter />
            </div>
            <div v-else class="mb-4 p-3 bg-gray-800 rounded">
                <span class="text-gray-400">Игра:</span> <strong>{{ editGameTitle }}</strong>
            </div>

            <div class="mb-4">
                <label class="block mb-2 font-medium">Оценка (0-10)</label>
                <InputNumber v-model="rating" :min="0" :max="10" :step="0.1" mode="decimal"
                             :minFractionDigits="1" class="w-full" />
            </div>

            <div class="mb-4">
                <label class="block mb-2 font-medium">Текст отзыва</label>
                <Textarea v-model="text" rows="5" class="w-full" placeholder="Ваше мнение..." />
            </div>

            <div class="mb-6">
                <label class="block mb-2 font-medium">Скриншоты (макс. 3)</label>

                <div v-if="previewUrls.length" class="flex gap-3 mb-3 flex-wrap">
                    <div v-for="(url, idx) in previewUrls" :key="idx" class="relative w-24 h-24 group">
                        <img :src="url" class="w-full h-full object-cover rounded border border-gray-600" alt=""/>
                        <button type="button" @click="removeScreenshot(idx)"
                                class="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition">
                            ×
                        </button>
                    </div>
                </div>

                <FileUpload name="screenshots[]" :multiple="true" accept="image/*"
                            :maxFileSize="2000000" @select="onFileSelect"
                            chooseLabel="Выбрать файлы" :customUpload="true" :auto="false" class="w-full" />
                <small class="text-gray-500">JPEG, PNG до 2MB</small>
            </div>

            <div class="flex gap-3">
                <Button label="Сохранить" icon="pi pi-check" @click="submitReview"
                        :loading="isSubmitting" :disabled="!isValid" />
                <Button label="Отмена" severity="secondary" @click="$router.back()" />
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDataStore } from '@/stores/dataStore';
import { useToast } from 'primevue/usetoast';
import { getReviewById } from '@/api/reviews';
import Select from 'primevue/select';
import InputNumber from 'primevue/inputnumber';
import Textarea from 'primevue/textarea';
import FileUpload from 'primevue/fileupload';
import Button from 'primevue/button';
import ProgressSpinner from 'primevue/progressspinner';

const route = useRoute();
const router = useRouter();
const dataStore = useDataStore();
const toast = useToast();

const selectedGameId = ref(null);
const rating = ref(null);
const text = ref('');
const files = ref([]);
const existingScreenshots = ref([]);
const isSubmitting = ref(false);
const isFetchingReview = ref(false);

const isEditMode = computed(() => !!route.query.edit);
const editReviewId = computed(() => route.query.edit);

const previewUrls = computed(() => {
    const existing = existingScreenshots.value;
    const newFiles = files.value.map(f => URL.createObjectURL(f));
    return [...existing, ...newFiles];
});

const isValid = computed(() => {
    if(rating.value === null || rating.value < 0 || rating.value > 10) return false;
    return !(!isEditMode.value && !selectedGameId.value);

});

const editGameTitle = computed(() => {
    if(!isEditMode.value) return '';
    const game = dataStore.games.find(g => g.id === selectedGameId.value);
    return game?.title || 'Загрузка...';
});

const onFileSelect = (event) => {
    const newFiles = Array.from(event.files);
    const totalSlots = 3;
    const currentCount = existingScreenshots.value.length + files.value.length;
    const allowed = totalSlots - currentCount;

    if (allowed <= 0) {
        toast.add({ severity: 'warn', summary: 'Лимит', detail: 'Максимум 3 скриншота', life: 3000 });
        return;
    }

    files.value.push(...newFiles.slice(0, allowed));
};

const removeScreenshot = (index) => {
    if (index < existingScreenshots.value.length) {
        existingScreenshots.value.splice(index, 1);
    } else {
        const newIndex = index - existingScreenshots.value.length;
        files.value.splice(newIndex, 1);
    }
};

const submitReview = async () => {
    if (!isValid.value) {
        toast.add({ severity: 'warn', summary: 'Внимание', detail: 'Заполните обязательные поля', life: 3000 });
        return;
    }

    isSubmitting.value = true;
    const formData = new FormData();

    formData.append('rating', rating.value);
    formData.append('text', text.value || '');

    if (!isEditMode.value) {
        formData.append('game_id', selectedGameId.value);
    }

    files.value.forEach(file => {
        formData.append('screenshots[]', file);
    });

    existingScreenshots.value.forEach(url => {
        formData.append('keep_screenshots[]', url);
    });

    try {
        if (isEditMode.value) {
            await dataStore.editReview(editReviewId.value, formData);
        } else {
            await dataStore.addReview(selectedGameId.value, formData);
        }

        toast.add({ severity: 'success', summary: 'Готово', detail: 'Отзыв сохранен', life: 3000 });
        router.push('/my-reviews');
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Ошибка', detail: error.message, life: 5000 });
    } finally {
        isSubmitting.value = false;
    }
};

onMounted(async () => {
    if (!dataStore.games.length) {
        await dataStore.fetchAllGames();
    }

    if (!isEditMode.value && route.query.game_id) {
        selectedGameId.value = Number(route.query.game_id);
    }

    if (isEditMode.value) {
        isFetchingReview.value = true;
        try {
            const review = await getReviewById(editReviewId.value);
            selectedGameId.value = review.game_id;
            rating.value = review.rating;
            text.value = review.text || '';

            if (review.screenshots) {
                existingScreenshots.value = Array.isArray(review.screenshots)
                    ? review.screenshots
                    : JSON.parse(review.screenshots);
            }
        } catch (error) {
            toast.add({ severity: 'error', summary: 'Ошибка', detail: 'Не удалось загрузить отзыв', life: 4000 });
            router.back();
        } finally {
            isFetchingReview.value = false;
        }
    }
});
</script>
