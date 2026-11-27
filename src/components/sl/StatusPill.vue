<template>
  <Badge :color="COLOR[status]" dot>{{ t(`appointmentStatuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { AppointmentStatus } from '@/data/types'

defineProps<{ status: AppointmentStatus }>()

const { t } = useI18n()

const COLOR: Record<AppointmentStatus, 'warning' | 'brand' | 'success' | 'error' | 'gray'> = {
  agendado: 'gray',
  confirmado: 'brand',
  em_atendimento: 'warning',
  concluido: 'success',
  cancelado: 'error',
}
</script>
