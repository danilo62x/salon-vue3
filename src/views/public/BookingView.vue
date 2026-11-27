<template>
  <div class="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
    <div class="mb-10 text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('booking.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('booking.subtitle') }}</p>
    </div>
    <BookingWizard :on-confirm="() => router.push('/')" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useBookingStore } from '@/stores/booking'
import { serviceBySlug } from '@/data/query'
import BookingWizard from '@/components/sl/BookingWizard.vue'

const { t } = useI18n()
usePageTitle(() => t('booking.title'))

const route = useRoute()
const router = useRouter()
const salon = useSalonStore()
const booking = useBookingStore()

// Prefill the wizard from a ?servico=<slug> deep link (from a ServiceCard).
onMounted(() => {
  const slug = route.query.servico as string | undefined
  if (!slug) return
  const svc = serviceBySlug(salon.services, slug)
  if (svc) {
    booking.setService(svc.id)
    if (booking.step === 0) booking.setStep(1)
  }
})
</script>
