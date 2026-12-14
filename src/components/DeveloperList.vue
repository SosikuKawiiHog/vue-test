<template>
    <div class="p-4">
        <h2 class="text-3xl mb-4 font-bold">Список разработчиков</h2>

        <div v-if="loading" class="flex justify-center py-10">
            <ProgressSpinner/>
        </div>

        <div v-else-if="errorMessage" class="text-red-500 text-center py-10">
            {{ errorMessage }}
        </div>

        <div v-else-if="developers.length === 0" class="text-center text-gray-500 py-10">
            Разработчики не найдены
        </div>

        <table v-else class="w-full">
            <thead class="dark:bg-gray-800">
            <tr>
                <th class="p-2 text-left">ID</th>
                <th class="p-2 text-left">Название</th>
            </tr>
            </thead>
            <tbody class="divide-y divide-gray-600">
            <tr v-for="developer in developers" :key="developer.id">
                <td class="p-2">{{ developer.id }}</td>
                <td class="p-2">
                    <router-link :to="`/developers/${developer.id}`" class="text-blue-400 hover:underline">
                        {{ developer.name }}
                    </router-link>
                </td>
            </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getDevelopers } from '@/api/developers';
import ProgressSpinner from 'primevue/progressspinner';

const developers = ref([]);
const loading = ref(false);
const errorMessage = ref('');

onMounted(async () => {
    loading.value = true;
    try {
        developers.value = await getDevelopers();
    } catch (error) {
        errorMessage.value = error.message;
    } finally {
        loading.value = false;
    }
});
</script>
