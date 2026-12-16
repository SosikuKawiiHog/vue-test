<template>
    <div class="p-4">
        <h2 class="text-3xl mb-4 font-bold">Список игр</h2>

        <div class="flex flex-col md:flex-row gap-4 mb-6">
            <InputText v-model="search" placeholder="Поиск по названию..." @keyup.enter="handleSearch" />
            <Button label="Найти" icon="pi pi-search" @click="handleSearch" :loading="dataStore.loading" />
            <Button label="Сброс" icon="pi pi-times" severity="secondary" @click="handleReset" />

            <Select
                v-model="sortBy"
                :options="sortOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Сортировка"
                class="md:ml-auto" />
        </div>

        <div v-if="dataStore.loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <GameCardSkeleton v-for="i in 8" :key="i" />
        </div>

        <div v-else-if="dataStore.errorMessage" class="text-red-500 text-center py-10">
            {{ dataStore.errorMessage }}
        </div>

        <div v-else-if="sortedGames.length === 0" class="text-center text-gray-500 py-10">
            <i class="pi pi-search text-4xl mb-2 block" />
            <p>Игры не найдены</p>
        </div>

        <div v-else>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                <GameCard v-for="game in sortedGames" :key="game.id" :game="game" />
            </div>

            <Paginator
                :rows="perPage"
                :totalRecords="dataStore.totalGames"
                @page="onPageChange"
                :rowsPerPageOptions="[8, 12, 16]" />

            <p class="text-gray-400 text-center mt-4">Всего игр: {{ dataStore.totalGames }}</p>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';
import Select from 'primevue/select';
import Paginator from 'primevue/paginator';
import GameCard from '@/components/cards/GameCard.vue';
import GameCardSkeleton from '@/components/skeletons/GameCardSkeleton.vue';

const dataStore = useDataStore();
const search = ref('');
const perPage = ref(8);
const sortBy = ref('default');

const sortOptions = [
    { label: 'По умолчанию', value: 'default' },
    { label: 'По рейтингу (высокий)', value: 'rating_desc' },
    { label: 'По рейтингу (низкий)', value: 'rating_asc' },
    { label: 'По дате (новые)', value: 'date_desc' },
    { label: 'По дате (старые)', value: 'date_asc' },
    { label: 'По названию (А-Я)', value: 'title_asc' },
    { label: 'По названию (Я-А)', value: 'title_desc' }
];

const sortedGames = computed(() => {
    const games = [...dataStore.games];

    switch (sortBy.value) {
        case 'rating_desc':
            return games.sort((a, b) => (b.user_score || 0) - (a.user_score || 0));
        case 'rating_asc':
            return games.sort((a, b) => (a.user_score || 0) - (b.user_score || 0));
        case 'date_desc':
            return games.sort((a, b) => new Date(b.release_date) - new Date(a.release_date));
        case 'date_asc':
            return games.sort((a, b) => new Date(a.release_date) - new Date(b.release_date));
        case 'title_asc':
            return games.sort((a, b) => a.title.localeCompare(b.title));
        case 'title_desc':
            return games.sort((a, b) => b.title.localeCompare(a.title));
        default:
            return games;
    }
});

const loadData = () => {
    dataStore.fetchGames(0, perPage.value, search.value);
    dataStore.fetchGamesTotal(search.value);
};

const handleSearch = () => loadData();

const handleReset = () => {
    search.value = '';
    sortBy.value = 'default';
    loadData();
};

const onPageChange = (event) => {
    const page = event.first / event.rows;
    perPage.value = event.rows;
    dataStore.fetchGames(page, perPage.value, search.value);
};

onMounted(() => {
    loadData();
});

</script>
