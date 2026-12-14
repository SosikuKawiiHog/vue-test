import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login, getUser, logout } from '@/api/auth';

export const useAuthStore = defineStore('auth', () => {
    const user = ref(null);
    const token = ref(localStorage.getItem('token') || null);
    const errorMessage = ref(null);
    const loading = ref(false);

    const isAuthenticated = computed(() => !!token.value);

    async function performLogin(credentials) {
        errorMessage.value = null;
        loading.value = true;
        try {
            const data = await login(credentials);
            token.value = data.token;
            user.value = data.user;
            localStorage.setItem('token', data.token);
            await fetchUser();
        } catch (error) {
            errorMessage.value = error.message;
        } finally {
            loading.value = false;
        }
    }

    async function fetchUser() {
        if (!token.value) return;
        loading.value = true;
        try{
            user.value = await getUser();
        }catch(error) {
            errorMessage.value = error.message;
            performLogout();
        }finally {
            loading.value = false;
        }
    }

    async function performLogout() {
        loading.value = true;
        try{
            await logout();
        }catch(e) {
        }finally {
            token.value = null;
            user.value = null;
            localStorage.removeItem('token');
            loading.value = false;
        }
    }

    if(token.value) {
        fetchUser();
    }

    return {
        user,
        token,
        isAuthenticated,
        errorMessage,
        loading,
        login: performLogin,
        getUser: fetchUser,
        logout: performLogout
    };
});
