<template>
    <div class="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300">
        <div v-if="game.cover_image" class="h-48 overflow-hidden">
            <img :src="'data:image/jpeg;base64,' + game.cover_image"
                 :alt="game.title"
                 class="w-full h-full object-cover" />
        </div>
        <div v-else class="h-48 bg-gray-700 flex items-center justify-center">
            <i class="pi pi-image text-6xl text-gray-500"></i>
        </div>

        <div class="p-4">
            <h3 class="text-xl font-bold mb-2 truncate">
                <router-link :to="`/games/${game.id}`" class="hover:text-blue-400 transition-colors">
                    {{ game.title }}
                </router-link>
            </h3>

            <p class="text-gray-400 text-sm mb-3 line-clamp-2">{{ game.description || 'Описание отсутствует' }}</p>

            <div class="flex justify-between items-center text-sm">
                <div class="text-gray-500">
                    <i class="pi pi-calendar mr-1"></i>
                    {{ formatDate(game.release_date) }}
                </div>
                <Tag :value="formatRating(game.user_score)"
                     :severity="getRatingSeverity(game.user_score)"
                     class="font-bold" />
            </div>

            <div class="mt-3 pt-3 border-t border-gray-700">
                <div class="text-gray-400 text-sm">
                    <i class="pi pi-building mr-1"></i>
                    {{ game.developer?.name || 'Неизвестный разработчик' }}
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { formatDate, formatRating, getRatingSeverity } from '@/utils/formatters.js';
import Tag from 'primevue/tag';

defineProps({
    game: {
        type: Object,
        required: true
    }
});
</script>
