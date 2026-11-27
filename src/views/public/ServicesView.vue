<template>
  <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('services.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('services.subtitle') }}</p>
    </div>

    <!-- category filter -->
    <div class="mt-8 flex flex-wrap justify-center gap-2">
      <button
        type="button"
        :class="`rounded-full px-4 py-2 text-sm font-medium transition ${
          category === 'all'
            ? 'bg-brand-500 text-white'
            : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
        }`"
        @click="category = 'all'"
      >
        {{ t('services.allCategories') }}
      </button>
      <button
        v-for="c in CATEGORIES"
        :key="c"
        type="button"
        :class="`rounded-full px-4 py-2 text-sm font-medium transition ${
          category === c
            ? 'bg-brand-500 text-white'
            : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
        }`"
        @click="category = c"
      >
        {{ t(`categories.${c}`) }}
      </button>
    </div>

    <EmptyState v-if="!hasAny" icon="scissors" :title="t('services.empty')" />

    <div class="mt-12 space-y-14">
      <template v-for="cat in visibleCategories" :key="cat">
        <section v-if="(grouped[cat]?.length ?? 0) > 0">
          <h2 class="mb-6 text-xl font-bold text-heading">{{ t(`categories.${cat}`) }}</h2>
          <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <ServiceCard v-for="s in grouped[cat]" :key="s.id" :service="s" />
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { CATEGORIES, servicesByCategory } from '@/data/query'
import type { ServiceCategory } from '@/data/types'
import ServiceCard from '@/components/sl/ServiceCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const { t } = useI18n()
usePageTitle(() => t('services.title'))

const salon = useSalonStore()
const services = computed(() => salon.services.filter((x) => x.active))
const category = ref<ServiceCategory | 'all'>('all')

const grouped = computed(() => servicesByCategory(services.value))
const visibleCategories = computed(() => (category.value === 'all' ? CATEGORIES : [category.value]))
const hasAny = computed(() => visibleCategories.value.some((c) => (grouped.value[c]?.length ?? 0) > 0))
</script>
