<template>
    <div class="bg-gray-800 rounded-lg p-4 shadow-lg">
        <div class="flex justify-between items-start mb-3">
            <Skeleton width="200px" height="24px" />
            <div class="flex gap-2">
                <Skeleton width="32px" height="32px" borderRadius="50%" />
                <Skeleton width="32px" height="32px" borderRadius="50%" />
            </div>
        </div>

        <div class="flex items-center gap-2 mb-3">
            <Skeleton width="60px" height="24px" />
            <Skeleton width="100px" height="16px" />
        </div>

        <Skeleton width="100%" height="16px" class="mb-1" />
        <Skeleton width="90%" height="16px" class="mb-1" />
        <Skeleton width="70%" height="16px" class="mb-3" />

        <div class="flex gap-2">
            <Skeleton width="64px" height="64px" />
            <Skeleton width="64px" height="64px" />
            <Skeleton width="64px" height="64px" />
        </div>
    </div>
</template>

<script setup>
import Skeleton from 'primevue/skeleton';
</script>
