<template>
    <div class="p-4">
        <h2 class="text-3xl mb-4 font-bold">Список игр</h2>

        <div class="flex flex-col md:flex-row gap-4 mb-6">
            <InputText v-model="search" placeholder="Поиск по названию..." @keyup.enter="handleSearch" />
            <Button label="Найти" icon="pi pi-search" @click="handleSearch" :loading="dataStore.loading" />
            <Button label="Сброс" icon="pi pi-times" severity="secondary" @click="handleReset" />
        </div>

        <div v-if="dataStore.loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <GameCardSkeleton v-for="i in 8" :key="i" />
        </div>

        <div v-else-if="dataStore.errorMessage" class="text-red-500 text-center py-10">
            {{ dataStore.errorMessage }}
        </div>

        <div v-else-if="dataStore.games.length === 0" class="text-center text-gray-500 py-10">
            <i class="pi pi-search text-4xl mb-2 block" />
            <p>Игры не найдены</p>
        </div>

        <div v-else>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                <GameCard v-for="game in dataStore.games" :key="game.id" :game="game" />
            </div>

            <Paginator
                :rows="perPage"
                :totalRecords="dataStore.totalGames"
                @page="onPageChange"
                :rowsPerPageOptions="[8, 16, 24]" />

            <p class="text-gray-400 text-center mt-4">Всего игр: {{ dataStore.totalGames }}</p>
        </div>
    </div>
</template>

<script setup>
import {ref, onMounted} from "vue";
import {useDataStore} from '@/stores/dataStore.js';
// import DataTable from "primevue/datatable";
// import Column from "primevue/column";
import InputText from "primevue/inputtext";
import Button from "primevue/button";
import Paginator from 'primevue/paginator';
import GameCard from '@/components/cards/GameCard.vue';
import GameCardSkeleton from '@/components/skeletons/GameCardSkeleton.vue';

const dataStore = useDataStore();
const search = ref('');
const offset = ref(0);
const perPage = ref(8);

const loadData = () => {
    dataStore.fetchGames(0, perPage.value, search.value);
    dataStore.fetchGamesTotal(search.value);
};

const handleSearch = () => {
    loadData();
};

const handleReset = () => {
    search.value = '';
    loadData();
};

const onPageChange = (event) => {
    const page = event.first / event.rows;
    perPage.value = event.rows;
    dataStore.fetchGames(page, perPage.value, search.value);
};

const onSearch = () => {
    offset.value = 0;
    dataStore.fetchGames(0, perPage.value, search.value);
    dataStore.fetchGamesTotal(search.value);
};

const onReset = () => {
    search.value = '';
    offset.value = 0;
    dataStore.fetchGames(0, perPage.value, '');
    dataStore.fetchGamesTotal('');
};

onMounted(() => {
    loadData();
});

</script>

<style scoped>

</style>
