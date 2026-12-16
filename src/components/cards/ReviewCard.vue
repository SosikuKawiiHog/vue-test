<template>
    <div class="bg-gray-800 rounded-lg p-4 shadow-lg hover:shadow-xl transition-shadow">
        <div class="flex justify-between items-start mb-3">
            <p v-if="review.user === 1" class="flex font-bold text-lg">{{review.user.name}}</p>
            <router-link :to="`/games/${review.game_id}`" class="font-bold text-lg hover:text-blue-400 transition-colors">
                {{ review.game?.title || `Игра (ID: ${review.game_id})` }}
            </router-link>

            <div v-if="showActions" class="flex gap-2">
                <Button icon="pi pi-pencil" size="small" severity="secondary"
                        @click="$emit('edit', review)" />
                <Button icon="pi pi-trash" size="small" severity="danger"
                        @click="$emit('delete', review)" />
            </div>
        </div>

        <div class="flex items-center gap-2 mb-3">
            <Tag :value="formatRating(review.rating) + '/10'" severity="info" class="font-bold" />
            <span class="text-gray-500 text-sm">
                <i class="pi pi-calendar mr-1"></i>
                {{ formatDate(review.created_at) }}
            </span>
        </div>
        <template v-if="review.text">
            <p v-if="!isLong || expanded" class="text-gray-300 mb-3 whitespace-pre-line break-words">
                {{ review.text }}
            </p>
            <p v-else class="text-gray-300 mb-2 whitespace-pre-line break-words">
                {{ truncatedText }}
            </p>

            <button
                v-if="isLong"
                type="button"
                class="text-blue-400 hover:text-blue-300 text-sm font-medium mb-3 transition-colors"
                @click="expanded = !expanded"
            >
                {{ expanded ? 'Свернуть' : 'Читать далее' }}
            </button>
        </template>
        <p v-else class="text-gray-500 italic mb-3">Без текста</p>

        <div v-if="parseScreenshots(review.screenshots).length" class="flex gap-2 flex-wrap">
            <img v-for="(src, idx) in parseScreenshots(review.screenshots)"
                 :key="idx" :src="src" alt="screenshot"
                 class="w-16 h-16 object-cover rounded cursor-pointer border border-gray-600 hover:border-blue-400 transition"
                 @click="$emit('openImage', src)" />
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { formatDate, formatRating, parseScreenshots } from '@/utils/formatters.js';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

const props = defineProps({
    review: {
        type: Object,
        required: true
    },
    showActions: {
        type: Boolean,
        default: false
    },
    maxLength: {
        type: Number,
        default: 200
    }
});

defineEmits(['edit', 'delete', 'openImage']);

const expanded = ref(false);

const isLong = computed(() => (props.review.text?.length || 0) > props.maxLength);

const truncatedText = computed(() => {
    const text = props.review.text || '';
    if (text.length <= props.maxLength) return text;
    const cut = text.slice(0, props.maxLength);
    const lastSpace = cut.lastIndexOf(' ');
    const safeCut = lastSpace > props.maxLength * 0.6 ? cut.slice(0, lastSpace) : cut;
    return safeCut.trimEnd() + '…';
});

watch(() => props.review.id, () => {
    expanded.value = false;
});
</script>
