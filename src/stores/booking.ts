import { defineStore } from 'pinia'
import { ref } from 'vue'

/** Customer details captured on the wizard's "your data" step. */
export interface BookingContact {
  name: string
  email: string
  phone: string
  notes: string
}

const EMPTY_CONTACT = (): BookingContact => ({ name: '', email: '', phone: '', notes: '' })

/**
 * Wizard state for the public /agendar flow. Persisted so a half-finished
 * booking survives a refresh. Steps:
 *   0 service → 1 professional → 2 date+time → 3 details → 4 confirmation
 */
export const useBookingStore = defineStore(
  'sl-booking',
  () => {
    const step = ref(0)
    const serviceId = ref<number | null>(null)
    /** null professional = "any available" */
    const professionalId = ref<number | null>(null)
    /** YYYY-MM-DD */
    const date = ref<string | null>(null)
    /** "HH:mm" */
    const time = ref<string | null>(null)
    const contact = ref<BookingContact>(EMPTY_CONTACT())

    function setStep(s: number) {
      step.value = s
    }
    function next() {
      step.value = Math.min(step.value + 1, 4)
    }
    function back() {
      step.value = Math.max(step.value - 1, 0)
    }
    function setService(id: number) {
      // Changing service invalidates a previously chosen pro/time.
      const changed = serviceId.value !== id
      serviceId.value = id
      if (changed) {
        professionalId.value = null
        time.value = null
      }
    }
    function setProfessional(id: number | null) {
      professionalId.value = id
      time.value = null
    }
    function setDate(d: string | null) {
      date.value = d
      time.value = null
    }
    function setTime(t: string | null) {
      time.value = t
    }
    function setContact(patch: Partial<BookingContact>) {
      contact.value = { ...contact.value, ...patch }
    }
    function reset() {
      step.value = 0
      serviceId.value = null
      professionalId.value = null
      date.value = null
      time.value = null
      contact.value = EMPTY_CONTACT()
    }

    return {
      step,
      serviceId,
      professionalId,
      date,
      time,
      contact,
      setStep,
      next,
      back,
      setService,
      setProfessional,
      setDate,
      setTime,
      setContact,
      reset,
    }
  },
  {
    persist: { key: 'sl-booking' },
  }
)
