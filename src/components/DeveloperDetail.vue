<template>
    <div class="p-4">
        <div v-if="loading" class="flex justify-center py-10">
            <ProgressSpinner />
        </div>

        <div v-else-if="errorMessage" class="text-red-500 text-center py-10">
            {{ errorMessage }}
        </div>

        <div v-else-if="developer">
            <h2 class="text-2xl font-bold mb-4">
                Игры от разработчика <span class="text-gray-500">{{ developer.name }}</span>
            </h2>

            <div v-if="developer.games && developer.games.length > 0">
                <table class="w-full">
                    <thead class="dark:bg-gray-800">
                    <tr>
                        <th class="p-2 text-left">ID</th>
                        <th class="p-2 text-left">Название</th>
                        <th class="p-2 text-left">Оценка</th>
                    </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-600">
                    <tr v-for="game in developer.games" :key="game.id">
                        <td class="p-2">{{ game.id }}</td>
                        <td class="p-2">
                            <router-link :to="`/games/${game.id}`" class="text-blue-400 hover:underline">
                                {{ game.title }}
                            </router-link>
                        </td>
                        <td class="p-2">{{ formatRating(game.user_score) }}</td>
                    </tr>
                    </tbody>
                </table>
            </div>
            <div v-else class="text-gray-500 text-center py-10">
                У этого разработчика пока нет игр
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getDeveloper } from '@/api/developers';
import { formatRating } from '@/utils/formatters';
import ProgressSpinner from 'primevue/progressspinner';

const route = useRoute();
const developer = ref(null);
const loading = ref(false);
const errorMessage = ref('');

onMounted(async () => {
    loading.value = true;
    try {
        developer.value = await getDeveloper(route.params.id);
    } catch (error) {
        errorMessage.value = error.message;
    } finally {
        loading.value = false;
    }
});
</script>
