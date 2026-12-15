<template>
    <div class="bg-gray-800 rounded-lg overflow-hidden shadow-lg">
        <Skeleton height="192px" />

        <div class="p-4">
            <Skeleton width="70%" height="24px" class="mb-2" />
            <Skeleton width="100%" height="16px" class="mb-1" />
            <Skeleton width="80%" height="16px" class="mb-3" />

            <div class="flex justify-between items-center">
                <Skeleton width="80px" height="16px" />
                <Skeleton width="50px" height="24px" />
            </div>

            <div class="mt-3 pt-3 border-t border-gray-700">
                <Skeleton width="120px" height="16px" />
            </div>
        </div>
    </div>
</template>

<script setup>
import Skeleton from 'primevue/skeleton';
</script>
