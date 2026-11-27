<template>
  <div class="surface-card rounded-2xl border p-4">
    <button type="button" class="block w-full text-left" @click="onClick">
      <div class="flex items-start gap-4">
        <div
          class="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
        >
          <span class="text-[11px] font-medium uppercase">{{ t('common.at') }}</span>
          <span class="text-lg font-bold leading-none">{{ formatTime(appointment.datetime, lang) }}</span>
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-start justify-between gap-2">
            <p class="font-semibold text-heading">{{ service?.name }}</p>
            <StatusPill :status="appointment.status" />
          </div>
          <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span class="inline-flex items-center gap-1.5">
              <IconBase name="user" :size="14" /> {{ client?.name }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <IconBase name="clock" :size="14" /> {{ formatDuration(appointment.duration) }}
            </span>
          </div>
          <div v-if="pro" class="mt-2.5 flex items-center gap-2">
            <Avatar :src="pro.avatar" :name="pro.name" size="xs" />
            <span class="text-sm text-body">{{ pro.name }}</span>
          </div>
        </div>
      </div>
    </button>
    <div v-if="$slots.actions" class="mt-4 flex flex-wrap gap-2 border-t border-themed pt-3">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSalonStore } from '@/stores/salon'
import { professionalById, serviceById, clientById } from '@/data/query'
import { formatTime, formatDuration } from '@/lib/format'
import type { Appointment } from '@/data/types'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import StatusPill from './StatusPill.vue'

const props = defineProps<{
  appointment: Appointment
  onClick?: () => void
}>()

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
const salon = useSalonStore()

const service = computed(() => serviceById(salon.services, props.appointment.serviceId))
const pro = computed(() => professionalById(salon.professionals, props.appointment.professionalId))
const client = computed(() => clientById(salon.clients, props.appointment.clientId))
</script>
