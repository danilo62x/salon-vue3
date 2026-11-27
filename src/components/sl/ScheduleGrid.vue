<template>
  <div class="surface-card overflow-hidden rounded-2xl border">
    <div class="overflow-x-auto">
      <div class="flex min-w-max">
        <!-- time gutter -->
        <div class="sticky left-0 z-10 w-16 shrink-0 border-r border-themed bg-card-bg surface-card">
          <div class="h-16 border-b border-themed" />
          <div class="relative" :style="{ height: `${gridHeight}px` }">
            <div
              v-for="h in hours"
              :key="h"
              class="absolute right-2 -translate-y-1/2 text-xs text-muted"
              :style="{ top: `${(h - OPEN_HOUR) * 60 * PX_PER_MIN}px` }"
            >
              {{ String(h).padStart(2, '0') }}:00
            </div>
          </div>
        </div>

        <!-- one column per professional -->
        <div
          v-for="pro in professionals"
          :key="pro.id"
          class="w-48 shrink-0 border-r border-themed last:border-r-0"
        >
          <div class="flex h-16 items-center gap-2 border-b border-themed px-3">
            <Avatar :src="pro.avatar" :name="pro.name" size="sm" />
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-heading">{{ pro.name.split(' ')[0] }}</p>
              <p class="truncate text-xs text-muted">{{ t(`specialties.${pro.specialty}`) }}</p>
            </div>
          </div>

          <div class="relative" :style="{ height: `${gridHeight}px` }">
            <!-- clickable half-hour cells / off-hours shading -->
            <button
              v-for="cell in cellsFor(pro)"
              :key="cell.k"
              type="button"
              :disabled="!cell.inWindow || !onCreate"
              :class="`absolute left-0 w-full border-b border-dashed border-[color:var(--tx-border-subtle)] transition ${
                cell.inWindow ? 'hover:bg-brand-50/60 dark:hover:bg-brand-500/10' : 'bg-gray-50/70 dark:bg-gray-900/40'
              }`"
              :style="{ top: `${cell.top}px`, height: `${cell.height}px` }"
              :aria-label="`${pro.name} ${cell.time}`"
              @click="onCreate && onCreate(pro.id, cell.time)"
            />

            <!-- appointment blocks -->
            <button
              v-for="a in apptsFor(pro)"
              :key="a.id"
              type="button"
              :class="`absolute left-1 right-1 overflow-hidden rounded-md border px-2 py-1 text-left text-xs transition hover:shadow-theme-sm ${STATUS_BG[a.status]}`"
              :style="{ top: `${minsFromOpen(a.datetime) * PX_PER_MIN}px`, height: `${Math.max(a.duration * PX_PER_MIN - 2, 18)}px` }"
              @click="onSelectAppointment?.(a)"
            >
              <p class="truncate font-semibold">{{ serviceById(services, a.serviceId)?.name }}</p>
              <p class="truncate opacity-80">{{ clientById(clients, a.clientId)?.name }}</p>
            </button>
          </div>
        </div>
      </div>
    </div>

    <p v-if="nowOffset >= 0 && nowOffset <= gridHeight" class="border-t border-themed px-4 py-2 text-xs text-muted">
      {{ t('agenda.nowLine') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSalonStore } from '@/stores/salon'
import { appointmentsForDay, serviceById, clientById, ymd } from '@/data/query'
import type { Appointment, Professional } from '@/data/types'
import Avatar from '@/components/ui/Avatar.vue'

const props = defineProps<{
  dayKey: string
  onSelectAppointment?: (a: Appointment) => void
  onCreate?: (professionalId: number, time: string) => void
}>()

const OPEN_HOUR = 8
const CLOSE_HOUR = 21
const SLOT_MIN = 30
const PX_PER_MIN = 1.1

const STATUS_BG: Record<Appointment['status'], string> = {
  agendado: 'bg-gray-100 border-gray-300 text-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600',
  confirmado: 'bg-brand-50 border-brand-300 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
  em_atendimento: 'bg-warning-50 border-warning-300 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400',
  concluido: 'bg-success-50 border-success-300 text-success-700 dark:bg-success-500/15 dark:text-success-400',
  cancelado: 'bg-error-50 border-error-200 text-error-600 line-through opacity-70 dark:bg-error-500/10',
}

const { t } = useI18n()
const salon = useSalonStore()
const professionals = computed(() => salon.professionals.filter((p) => p.active))
const services = computed(() => salon.services)
const clients = computed(() => salon.clients)

const dayAppts = computed(() => appointmentsForDay(salon.appointments, props.dayKey))
const weekday = computed(() => {
  const [y, m, d] = props.dayKey.split('-').map(Number)
  return new Date(y, m - 1, d).getDay()
})

const hours = computed(() => {
  const out: number[] = []
  for (let h = OPEN_HOUR; h <= CLOSE_HOUR; h++) out.push(h)
  return out
})
const totalMin = (CLOSE_HOUR - OPEN_HOUR) * 60
const gridHeight = totalMin * PX_PER_MIN
const isToday = computed(() => props.dayKey === ymd(new Date()))
const nowOffset = computed(() =>
  isToday.value
    ? (new Date().getHours() * 60 + new Date().getMinutes() - OPEN_HOUR * 60) * PX_PER_MIN
    : -1
)

function minsFromOpen(iso: string): number {
  const d = new Date(iso)
  return d.getHours() * 60 + d.getMinutes() - OPEN_HOUR * 60
}

function apptsFor(pro: Professional) {
  return dayAppts.value.filter((a) => a.professionalId === pro.id)
}

function cellsFor(pro: Professional) {
  const window = pro.schedule[weekday.value]
  const cells: { k: string; top: number; height: number; inWindow: boolean; time: string }[] = []
  for (const h of hours.value.slice(0, -1)) {
    for (const half of [0, 1] as const) {
      const cellMin = (h - OPEN_HOUR) * 60 + half * SLOT_MIN
      const inWindow = Boolean(window && h >= window[0] && h < window[1])
      cells.push({
        k: `${h}-${half}`,
        top: cellMin * PX_PER_MIN,
        height: SLOT_MIN * PX_PER_MIN,
        inWindow,
        time: `${String(h).padStart(2, '0')}:${half === 0 ? '00' : '30'}`,
      })
    }
  }
  return cells
}
</script>
