<template>
  <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('professionals.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('professionals.subtitle') }}</p>
    </div>

    <EmptyState v-if="professionals.length === 0" icon="users" :title="t('professionals.empty')" />
    <div v-else class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <ProfessionalCard v-for="p in professionals" :key="p.id" :professional="p" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import ProfessionalCard from '@/components/sl/ProfessionalCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const { t } = useI18n()
usePageTitle(() => t('professionals.title'))

const salon = useSalonStore()
const professionals = computed(() => salon.professionals.filter((p) => p.active))
</script>
