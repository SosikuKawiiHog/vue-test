<template>
    <Menubar :model="items">
        <template #start>
            <img src="@/assets/sticker.svg" width="50" alt="sticker" />
        </template>
        <template #item="{ item }">
            <router-link
                v-if="item.route"
                :to="item.route"
                class="flex items-center w-full h-full px-4 py-2.5 rounded-md hover:dark:bg-gray-600"
            >
                <span :class="item.icon" class="mr-2" />
                <span class="font-medium">{{ item.label }}</span>
            </router-link>
        </template>
        <template #end>
            <div class="flex items-center gap-3">
                <div v-if="authStore.isAuthenticated && authStore.user">
                    <span class="pi pi-fw pi-user mr-2" /> {{ authStore.user.name }}
                    <Button label="Выйти" @click="handleLogout" class="ml-2" />
                </div>
                <form v-else @submit.prevent="handleLogin" class="flex items-center gap-2">
                    <InputText v-model="email" type="email" placeholder="Логин" :class="{ 'p-invalid': authStore.errorMessage }" />
                    <InputText v-model="password" type="password" placeholder="Пароль" :class="{ 'p-invalid': authStore.errorMessage }" />
                    <Button type="submit" label="Войти" :loading="authStore.loading" />
                    <small v-if="authStore.errorMessage" class="text-red-500">{{ authStore.errorMessage }}</small>
                </form>
            </div>
        </template>
    </Menubar>

    <Toast />
    <ConfirmDialog />

    <router-view />
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import Menubar from 'primevue/menubar';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Toast from 'primevue/toast';
import ConfirmDialog from 'primevue/confirmdialog';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');

const items = [
    { label: 'Главная', icon: 'pi pi-home', route: '/' },
    { label: 'Игры', icon: 'pi pi-headphones', route: '/games' },
    { label: 'Разработчики', icon: 'pi pi-users', route: '/developers' },
    { label: 'Мои обзоры', icon: 'pi pi-list', route: '/my-reviews' },
    { label: 'Написать обзор', icon: 'pi pi-pen-to-square', route: '/my-reviews/create' }
];

const handleLogin = async () => {
    await authStore.login({ email: email.value, password: password.value });
    if (!authStore.errorMessage) {
        email.value = '';
        password.value = '';
    }
};

const handleLogout = async () => {
    await authStore.logout();
    router.push('/');
};
</script>

<style>
</style>
