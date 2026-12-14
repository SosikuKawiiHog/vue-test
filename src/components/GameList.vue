<template>
    <h2 class="text-3xl mb-2">Список игр</h2>

    <div class="flex gap-2 mb-4">
        <InputText v-model="search" placeholder="Название игры..."/>
        <Button label="Найти" icon="pi pi-search" @click="onSearch"/>
        <Button label="Сбросить" icon="pi pi-times" severity="secondary" @click="onReset"/>
    </div>


    <DataTable
        :value="dataStore.games"
        :lazy="true"
        :loading="dataStore.loading"
        :paginator="true"
        :rows="perPage"
        :rowsPerPageOptions="[2,5,10]"
        :totalRecords="dataStore.totalGames"
        @page="onPageChange"
        responsive-layout="scroll"
        :first="offset"
        class="mb-4"
    >
        <Column field="id" header="ID"></Column>
        <Column header="Название">
            <template #body="{data}">
                <router-link :to="`/games/${data.id}`">
                    {{data.title}}
                </router-link>
            </template>
        </Column>
        <Column field="description" header="Описание"></Column>
        <Column header="Дата выхода">
            <template #body="{data}">
                {{formatDate(data.release_date)}}
            </template>
        </Column>
        <Column field="developer.name" header="Разработчик"></Column>
        <Column header="Средняя оценка пользователей">
            <template #body="{data}">
                <Tag
                    v-if="data.user_score != null"
                    :value="formatRating(data.user_score)"
                    :severity="getRatingSeverity(data.user_score)"
                />
            </template>
        </Column>
    </DataTable>
    <h3>Всего игр: {{dataStore.totalGames}}</h3>
</template>

<script setup>
import {ref, onMounted} from "vue";
import {useDataStore} from '@/stores/dataStore.js';
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import InputText from "primevue/inputtext";
import Button from "primevue/button";
import Tag from "primevue/tag";
import {formatDate, formatRating, getRatingSeverity} from "@/utils/formatters.js";

const dataStore = useDataStore();
const search = ref('');
const offset = ref(0);
const perPage = ref(5);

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
