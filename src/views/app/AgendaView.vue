<template>
  <div>
    <PageHeader :title="t('agenda.title')" :subtitle="t('agenda.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openCreate()"
        >
          <IconBase name="plus" :size="18" /> {{ t('agenda.newAppointment') }}
        </button>
      </template>
    </PageHeader>

    <!-- day navigator -->
    <div class="mb-5 flex items-center gap-3">
      <button
        type="button"
        class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="shiftDay(-1)"
      >
        <IconBase name="chevron-left" :size="16" />
      </button>
      <span class="min-w-48 text-center text-sm font-semibold capitalize text-heading">{{ dayLabel }}</span>
      <button
        type="button"
        class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="shiftDay(1)"
      >
        <IconBase name="chevron-right" :size="16" />
      </button>
      <button
        type="button"
        class="ml-1 rounded-lg border border-themed px-3 py-1.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="dayKey = ymd(new Date())"
      >
        {{ t('agenda.today') }}
      </button>
    </div>

    <ScheduleGrid
      :day-key="dayKey"
      :on-select-appointment="(a) => (selected = a)"
      :on-create="(professionalId, time) => openCreate(professionalId, time)"
    />

    <!-- Create appointment modal -->
    <ModalBase v-if="draft" :open="createOpen" :title="t('agenda.modal.createTitle')" size="md" @close="createOpen = false">
      <Form :validation-schema="schema" :initial-values="draft" class="space-y-4" @submit="handleCreate">
        <FormField name="clientId" as="select" :label="t('agenda.modal.client')">
          <option v-for="c in clients" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
        </FormField>
        <FormField name="serviceId" as="select" :label="t('agenda.modal.service')">
          <option v-for="s in services" :key="s.id" :value="String(s.id)">{{ s.name }}</option>
        </FormField>
        <FormField name="professionalId" as="select" :label="t('agenda.modal.professional')">
          <option v-for="p in professionals" :key="p.id" :value="String(p.id)">{{ p.name }}</option>
        </FormField>
        <div class="grid grid-cols-2 gap-4">
          <FormField name="date" type="date" :label="t('agenda.modal.date')" />
          <FormField name="time" type="time" :label="t('agenda.modal.time')" />
        </div>
        <FormField name="notes" as="textarea" :rows="2" :label="t('agenda.modal.notes')" />
        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="createOpen = false"
          >
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.save') }}
          </button>
        </div>
      </Form>
    </ModalBase>

    <!-- Appointment detail modal -->
    <ModalBase
      :open="selected !== null"
      :title="selService?.name"
      :subtitle="selected ? formatTime(selected.datetime) : undefined"
      size="sm"
      @close="selected = null"
    >
      <div v-if="selected" class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="text-sm text-muted">{{ t('common.status') }}</span>
          <StatusPill :status="selected.status" />
        </div>
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted">{{ t('agenda.modal.client') }}</span>
          <span class="font-medium text-heading">{{ selClient?.name ?? '—' }}</span>
        </div>
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted">{{ t('agenda.modal.professional') }}</span>
          <span class="font-medium text-heading">{{ selPro?.name ?? '—' }}</span>
        </div>

        <div class="flex flex-wrap gap-2 border-t border-themed pt-4">
          <button
            v-if="selected.status === 'agendado'"
            type="button"
            class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="confirm(selected)"
          >
            <IconBase name="check" :size="15" /> {{ t('agenda.actions.confirm') }}
          </button>
          <button
            v-if="(selected.status === 'agendado' || selected.status === 'confirmado') && !selected.commandId"
            type="button"
            class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="startAttendance(selected)"
          >
            <IconBase name="scissors" :size="15" /> {{ t('agenda.actions.start') }}
          </button>
          <button
            v-if="selected.commandId"
            type="button"
            class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="router.push('/app/comandas')"
          >
            <IconBase name="receipt" :size="15" /> {{ t('agenda.actions.viewCommand') }}
          </button>
          <button
            v-if="selected.status !== 'cancelado' && selected.status !== 'concluido'"
            type="button"
            class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-error-200 px-3 text-sm font-medium text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
            @click="cancel(selected)"
          >
            <IconBase name="x" :size="15" /> {{ t('agenda.actions.cancel') }}
          </button>
        </div>
      </div>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import { dateFromYmd, professionalById, serviceById, ymd } from '@/data/query'
import type { Appointment } from '@/data/types'
import { formatTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import ScheduleGrid from '@/components/sl/ScheduleGrid.vue'
import StatusPill from '@/components/sl/StatusPill.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'

interface Draft {
  clientId: string
  serviceId: string
  professionalId: string
  date: string
  time: string
  notes: string
}

const { t } = useI18n()
usePageTitle(() => t('agenda.title'))
const router = useRouter()

const salon = useSalonStore()
const ui = useUiStore()
const services = computed(() => salon.services)
const professionals = computed(() => salon.professionals.filter((p) => p.active))
const clients = computed(() => salon.clients)

const dayKey = ref(ymd(new Date()))
const createOpen = ref(false)
const selected = ref<Appointment | null>(null)
const draft = ref<Draft | null>(null)

const dayLabel = computed(() =>
  dateFromYmd(dayKey.value).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
)

const schema = toTypedSchema(
  yup.object({
    clientId: yup.string().required(t('validation.required')),
    serviceId: yup.string().required(t('validation.required')),
    professionalId: yup.string().required(t('validation.required')),
    date: yup.string().required(t('validation.required')),
    time: yup.string().required(t('validation.required')),
    notes: yup.string(),
  })
)

function shiftDay(delta: number) {
  const d = dateFromYmd(dayKey.value)
  d.setDate(d.getDate() + delta)
  dayKey.value = ymd(d)
}

function openCreate(professionalId?: number, time?: string) {
  draft.value = {
    clientId: String(clients.value[0]?.id ?? ''),
    serviceId: String(services.value[0]?.id ?? ''),
    professionalId: String(professionalId ?? professionals.value[0]?.id ?? ''),
    date: dayKey.value,
    time: time ?? '09:00',
    notes: '',
  }
  createOpen.value = true
}

function handleCreate(values: Record<string, any>) {
  const svc = serviceById(services.value, Number(values.serviceId))
  if (!svc) return
  const [h, m] = values.time.split(':').map(Number)
  const dt = dateFromYmd(values.date)
  dt.setHours(h, m, 0, 0)
  salon.bookAppointment({
    serviceId: Number(values.serviceId),
    professionalId: Number(values.professionalId),
    clientId: Number(values.clientId),
    datetime: dt.toISOString(),
    duration: svc.duration,
    price: svc.price,
    status: 'agendado',
    notes: values.notes ?? '',
  })
  ui.notifySuccess(t('agenda.modal.created'))
  createOpen.value = false
}

function confirm(a: Appointment) {
  salon.setAppointmentStatus(a.id, 'confirmado')
  selected.value = null
}
function cancel(a: Appointment) {
  salon.setAppointmentStatus(a.id, 'cancelado')
  selected.value = null
}
function startAttendance(a: Appointment) {
  const cmd = salon.openCommand(a.clientId, a.professionalId, a.id)
  ui.notifySuccess(t('agenda.startedCommand', { code: cmd.code }))
  selected.value = null
  router.push('/app/comandas')
}

const selService = computed(() => (selected.value ? serviceById(services.value, selected.value.serviceId) : undefined))
const selPro = computed(() => (selected.value ? professionalById(professionals.value, selected.value.professionalId) : undefined))
const selClient = computed(() => (selected.value ? clients.value.find((c) => c.id === selected.value!.clientId) : undefined))
</script>
