<template>
  <button
    v-if="selectable"
    type="button"
    :class="`surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:border-brand-300 ${
      selected ? 'border-brand-500 ring-1 ring-brand-500' : ''
    }`"
    @click="onSelect?.(professional)"
  >
    <Avatar
      :src="professional.avatar"
      :name="professional.name"
      size="lg"
      :status="professional.active ? 'online' : 'offline'"
    />
    <div class="min-w-0">
      <p class="truncate font-semibold text-heading">{{ professional.name }}</p>
      <p class="truncate text-sm text-muted">{{ t(`specialties.${professional.specialty}`) }}</p>
      <div class="mt-1 flex items-center gap-1 text-sm text-warning-500">
        <IconBase name="star" :size="14" />
        <span class="font-medium text-heading">{{ professional.rating.toFixed(1) }}</span>
      </div>
    </div>
    <span
      v-if="selected"
      class="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white"
    >
      <IconBase name="check" :size="14" :stroke-width="2.5" />
    </span>
  </button>

  <div v-else class="surface-card flex flex-col items-center rounded-2xl border p-6 text-center">
    <Avatar :src="professional.avatar" :name="professional.name" size="xl" />
    <p class="mt-4 font-semibold text-heading">{{ professional.name }}</p>
    <p class="text-sm text-muted">{{ t(`specialties.${professional.specialty}`) }}</p>
    <div class="mt-2 flex items-center gap-1 text-sm text-warning-500">
      <IconBase name="star" :size="15" />
      <span class="font-medium text-heading">{{ professional.rating.toFixed(1) }}</span>
    </div>
    <p class="mt-3 text-sm text-muted">{{ professional.bio }}</p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Professional } from '@/data/types'

defineProps<{
  professional: Professional
  selected?: boolean
  onSelect?: (p: Professional) => void
  selectable?: boolean
}>()

const { t } = useI18n()
</script>
