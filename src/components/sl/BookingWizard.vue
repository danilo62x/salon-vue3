<template>
  <div>
    <div class="mb-8">
      <StepIndicator :steps="STEP_KEYS" :current="booking.step" :on-step="booking.setStep" />
    </div>

    <!-- Step 0 — service -->
    <div v-if="booking.step === 0" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <ServiceCard
        v-for="s in services"
        :key="s.id"
        :service="s"
        :on-book="(svc) => { booking.setService(svc.id); booking.next() }"
      />
    </div>

    <!-- Step 1 — professional -->
    <div v-else-if="booking.step === 1" class="grid gap-4 sm:grid-cols-2">
      <p v-if="eligiblePros.length === 0" class="text-sm text-muted">{{ t('booking.noProfessionals') }}</p>
      <ProfessionalCard
        v-for="p in eligiblePros"
        :key="p.id"
        :professional="p"
        selectable
        :selected="booking.professionalId === p.id"
        :on-select="(prof) => booking.setProfessional(prof.id)"
      />
    </div>

    <!-- Step 2 — date + time -->
    <div v-else-if="booking.step === 2" class="grid gap-8 lg:grid-cols-2">
      <div class="surface-card rounded-2xl border p-5">
        <CalendarGrid :value="booking.date" :on-select="booking.setDate" min-today />
      </div>
      <div class="surface-card rounded-2xl border p-5">
        <h4 class="mb-4 text-sm font-semibold text-heading">
          {{ booking.date ? t('booking.pickTime') : t('booking.pickDateFirst') }}
        </h4>
        <TimeSlot v-if="booking.date" :slots="slots" :value="booking.time" :on-select="booking.setTime" />
      </div>
    </div>

    <!-- Step 3 — contact details -->
    <Form
      v-else-if="booking.step === 3"
      :validation-schema="schema"
      :initial-values="booking.contact"
      class="mx-auto max-w-lg space-y-5"
      @submit="onSubmit"
    >
      <FormField name="name" :label="t('booking.fields.name')" :placeholder="t('booking.fields.namePlaceholder')" />
      <FormField name="email" type="email" :label="t('booking.fields.email')" placeholder="email@exemplo.com" />
      <FormField name="phone" :label="t('booking.fields.phone')" placeholder="+55 11 90000-0000" />
      <FormField name="notes" as="textarea" :rows="3" :label="t('booking.fields.notes')" :placeholder="t('booking.fields.notesPlaceholder')" />
      <div class="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="booking.back()"
        >
          <IconBase name="chevron-left" :size="16" /> {{ t('common.back') }}
        </button>
        <button
          type="submit"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {{ t('booking.confirm') }} <IconBase name="check" :size="16" :stroke-width="2.5" />
        </button>
      </div>
    </Form>

    <!-- Step 4 — confirmation -->
    <div v-else-if="booking.step === 4 && service && pro && booking.date && booking.time" class="mx-auto max-w-lg text-center">
      <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
        <IconBase name="check-circle" :size="34" />
      </span>
      <h3 class="mt-5 text-xl font-bold text-heading">{{ t('booking.confirmedTitle') }}</h3>
      <p class="mt-2 text-sm text-muted">{{ t('booking.confirmedDesc') }}</p>
      <div class="surface-card mt-6 rounded-2xl border p-5 text-left text-sm">
        <div class="flex justify-between gap-3 py-1">
          <span class="text-muted">{{ t('booking.steps.service') }}</span>
          <span class="text-right font-medium text-heading">{{ service.name }}</span>
        </div>
        <div class="flex justify-between gap-3 py-1">
          <span class="text-muted">{{ t('booking.steps.professional') }}</span>
          <span class="text-right font-medium text-heading">{{ pro.name }}</span>
        </div>
        <div class="flex justify-between gap-3 py-1">
          <span class="text-muted">{{ t('common.date') }}</span>
          <span class="text-right font-medium text-heading">{{ dateLabel }}</span>
        </div>
        <div class="flex justify-between gap-3 py-1">
          <span class="text-muted">{{ t('common.time') }}</span>
          <span class="text-right font-medium text-heading">{{ booking.time }} · {{ formatDuration(service.duration) }}</span>
        </div>
        <div class="mt-3 flex items-center justify-between border-t border-themed pt-3 text-base font-bold text-heading">
          <span>{{ t('common.total') }}</span>
          <span>{{ formatCurrency(service.price, lang) }}</span>
        </div>
      </div>
      <button
        type="button"
        class="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="() => { booking.reset(); onConfirm() }"
      >
        {{ t('booking.newBooking') }}
      </button>
    </div>

    <!-- Footer nav for steps 0-2 -->
    <div v-if="booking.step < 3" class="mt-8 flex items-center justify-between gap-3">
      <button
        type="button"
        :disabled="booking.step === 0"
        class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
        @click="booking.back()"
      >
        <IconBase name="chevron-left" :size="16" /> {{ t('common.back') }}
      </button>
      <button
        type="button"
        :disabled="!canNext"
        class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
        @click="booking.next()"
      >
        {{ t('common.continue') }} <IconBase name="arrow-right" :size="16" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { useSalonStore } from '@/stores/salon'
import { useBookingStore, type BookingContact } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import {
  dateFromYmd,
  generateSlots,
  professionalById,
  professionalsForService,
  serviceById,
} from '@/data/query'
import { formatCurrency, formatDuration } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'
import StepIndicator from './StepIndicator.vue'
import ServiceCard from './ServiceCard.vue'
import ProfessionalCard from './ProfessionalCard.vue'
import CalendarGrid from './CalendarGrid.vue'
import TimeSlot from './TimeSlot.vue'

const props = defineProps<{ onConfirm: () => void }>()

const STEP_KEYS = [
  'booking.steps.service',
  'booking.steps.professional',
  'booking.steps.datetime',
  'booking.steps.details',
  'booking.steps.confirm',
]

const { t, locale } = useI18n()
const lang = computed(() => locale.value)

const salon = useSalonStore()
const booking = useBookingStore()
const ui = useUiStore()

const services = computed(() => salon.services.filter((x) => x.active))

const service = computed(() =>
  booking.serviceId != null ? serviceById(salon.services, booking.serviceId) : undefined
)
const pro = computed(() =>
  booking.professionalId != null ? professionalById(salon.professionals, booking.professionalId) : undefined
)
const eligiblePros = computed(() =>
  booking.serviceId != null ? professionalsForService(salon.professionals, booking.serviceId) : []
)

const slots = computed(() => {
  if (!service.value || !pro.value || !booking.date) return []
  return generateSlots(pro.value, service.value, booking.date, salon.appointments)
})

const canNext = computed(
  () =>
    (booking.step === 0 && booking.serviceId != null) ||
    (booking.step === 1 && booking.professionalId != null) ||
    (booking.step === 2 && booking.date != null && booking.time != null) ||
    booking.step === 3 ||
    booking.step === 4
)

const dateLabel = computed(() =>
  booking.date
    ? dateFromYmd(booking.date).toLocaleDateString(lang.value, { dateStyle: 'full' } as Intl.DateTimeFormatOptions)
    : ''
)

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      name: yup.string().required(t('validation.required')),
      email: yup.string().email(t('validation.email')).required(t('validation.required')),
      phone: yup.string().required(t('validation.required')),
      notes: yup.string(),
    })
  )
)

function onSubmit(values: Record<string, any>) {
  const v = values as BookingContact
  booking.setContact(v)
  if (!service.value || !pro.value || !booking.date || !booking.time) return
  const existing = salon.clients.find((c) => c.email.toLowerCase() === v.email.toLowerCase())
  const client =
    existing ?? salon.addClient({ name: v.name, email: v.email, phone: v.phone, notes: v.notes })
  const [h, m] = booking.time.split(':').map(Number)
  const dt = dateFromYmd(booking.date)
  dt.setHours(h, m, 0, 0)
  salon.bookAppointment({
    serviceId: service.value.id,
    professionalId: pro.value.id,
    clientId: client.id,
    datetime: dt.toISOString(),
    duration: service.value.duration,
    price: service.value.price,
    status: 'agendado',
    notes: v.notes,
  })
  ui.notifySuccess(t('booking.success'))
  booking.next()
}
</script>
