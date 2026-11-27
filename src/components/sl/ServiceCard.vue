<template>
  <div class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">
    <div class="relative h-44 overflow-hidden">
      <img
        :src="service.photo"
        :alt="service.name"
        loading="lazy"
        class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
      />
      <div class="absolute left-3 top-3">
        <Badge color="brand" variant="solid">{{ t(`categories.${service.category}`) }}</Badge>
      </div>
    </div>
    <div class="flex flex-1 flex-col p-5">
      <h3 class="text-base font-semibold text-heading">{{ service.name }}</h3>
      <p class="mt-1 line-clamp-2 text-sm text-muted">{{ service.description }}</p>
      <div class="mt-4 flex items-center gap-4 text-sm text-muted">
        <span class="inline-flex items-center gap-1.5">
          <IconBase name="clock" :size="15" /> {{ formatDuration(service.duration) }}
        </span>
        <span class="font-semibold text-brand-600 dark:text-brand-400">
          {{ formatCurrency(service.price, lang) }}
        </span>
      </div>
      <div class="mt-5 flex-1" />
      <button
        v-if="onBook"
        type="button"
        class="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="onBook(service)"
      >
        <IconBase name="calendar" :size="16" /> {{ t('services.book') }}
      </button>
      <RouterLink
        v-else
        :to="`/agendar?servico=${service.slug}`"
        class="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="calendar" :size="16" /> {{ t('services.book') }}
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatCurrency, formatDuration } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import type { Service } from '@/data/types'

defineProps<{
  service: Service
  onBook?: (service: Service) => void
}>()

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
</script>
