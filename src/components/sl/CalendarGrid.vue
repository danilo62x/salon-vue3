<template>
  <div>
    <div class="mb-3 flex items-center justify-between">
      <h4 class="text-sm font-semibold text-heading">
        {{ cursor.toLocaleDateString(lang, { month: 'long', year: 'numeric' }) }}
      </h4>
      <div class="flex gap-1">
        <button
          type="button"
          class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          :aria-label="t('calendar.prevMonth')"
          @click="cursor = new Date(year, month - 1, 1)"
        >
          <IconBase name="chevron-left" :size="16" />
        </button>
        <button
          type="button"
          class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          :aria-label="t('calendar.nextMonth')"
          @click="cursor = new Date(year, month + 1, 1)"
        >
          <IconBase name="chevron-right" :size="16" />
        </button>
      </div>
    </div>

    <div class="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
      <div v-for="w in weekdays" :key="w" class="py-1">{{ w }}</div>
    </div>

    <div class="mt-1 grid grid-cols-7 gap-1">
      <template v-for="(d, i) in cells" :key="i">
        <div v-if="d === null" />
        <button
          v-else
          type="button"
          :disabled="isPast(d)"
          :class="`relative flex aspect-square flex-col items-center justify-center rounded-lg border text-sm transition ${
            value === keyOf(d)
              ? 'border-brand-500 bg-brand-500 text-white'
              : isPast(d)
                ? 'cursor-not-allowed border-transparent text-gray-300 dark:text-gray-700'
                : `border-transparent hover:border-brand-300 ${keyOf(d) === todayKey ? 'font-bold text-brand-600 dark:text-brand-400' : 'text-body'}`
          }`"
          @click="onSelect(keyOf(d))"
        >
          <span>{{ d }}</span>
          <span
            v-if="dayBadge && (dayBadge(keyOf(d)) ?? 0) > 0"
            :class="`absolute bottom-1 h-1.5 w-1.5 rounded-full ${value === keyOf(d) ? 'bg-white' : 'bg-brand-500'}`"
          />
        </button>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { ymd } from '@/data/query'

const props = withDefaults(
  defineProps<{
    value: string | null
    onSelect: (dayKey: string) => void
    minToday?: boolean
    dayBadge?: (dayKey: string) => number | undefined
  }>(),
  { minToday: false }
)

const { t, tm, locale } = useI18n()
const lang = computed(() => locale.value)

const cursor = ref<Date>(
  (() => {
    const base = props.value ? new Date(props.value) : new Date()
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })()
)

const weekdays = computed(() => tm('calendar.weekdays') as unknown as string[])
const year = computed(() => cursor.value.getFullYear())
const month = computed(() => cursor.value.getMonth())

const cells = computed<(number | null)[]>(() => {
  const firstDay = new Date(year.value, month.value, 1).getDay()
  const daysInMonth = new Date(year.value, month.value + 1, 0).getDate()
  return [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
})

const todayKey = ymd(new Date())

function keyOf(d: number) {
  return ymd(new Date(year.value, month.value, d))
}
function isPast(d: number) {
  return props.minToday && keyOf(d) < todayKey
}
</script>
