<template>
  <EmptyState v-if="slots.length === 0" icon="clock" :title="t('booking.noSlots')" :description="t('booking.noSlotsDesc')" />
  <EmptyState v-else-if="availableCount === 0" icon="clock" :title="t('booking.fullDay')" :description="t('booking.fullDayDesc')" />
  <div v-else class="grid grid-cols-3 gap-2 sm:grid-cols-4">
    <button
      v-for="slot in slots"
      :key="slot.label"
      type="button"
      :disabled="!slot.available"
      :class="`h-10 rounded-lg border text-sm font-medium transition ${
        value === slot.label
          ? 'border-brand-500 bg-brand-500 text-white'
          : slot.available
            ? 'border-themed text-body hover:border-brand-300 hover:text-brand-600'
            : 'cursor-not-allowed border-transparent text-gray-300 line-through dark:text-gray-700'
      }`"
      @click="onSelect(slot.label)"
    >
      {{ slot.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import EmptyState from '@/components/ui/EmptyState.vue'
import type { Slot } from '@/data/query'

const props = defineProps<{
  slots: Slot[]
  value: string | null
  onSelect: (label: string) => void
}>()

const { t } = useI18n()
const availableCount = computed(() => props.slots.filter((s) => s.available).length)
</script>
