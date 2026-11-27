<template>
  <div>
    <PageHeader :title="t('clients.title')" :subtitle="t('clients.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="modalOpen = true"
        >
          <IconBase name="plus" :size="18" /> {{ t('clients.new') }}
        </button>
      </template>
    </PageHeader>

    <DataTable :columns="columns" :data="clients" :page-size="10" />

    <!-- new client modal -->
    <ModalBase :open="modalOpen" :title="t('clients.new')" size="md" @close="modalOpen = false">
      <Form :validation-schema="schema" :initial-values="newInitial" class="space-y-4" @submit="handleSubmit">
        <FormField name="name" :label="t('clients.fields.name')" />
        <FormField name="email" type="email" :label="t('clients.fields.email')" />
        <FormField name="phone" :label="t('clients.fields.phone')" />
        <FormField name="notes" as="textarea" :rows="2" :label="t('clients.fields.notes')" />
        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="modalOpen = false"
          >
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.save') }}
          </button>
        </div>
      </Form>
    </ModalBase>

    <!-- client ficha drawer -->
    <Drawer :open="selected !== null" :title="t('clients.ficha.title')" width="max-w-md" @close="selected = null">
      <div v-if="selected" class="space-y-6">
        <div class="flex items-center gap-4">
          <Avatar :src="selected.avatar" :name="selected.name" size="xl" />
          <div>
            <p class="text-lg font-semibold text-heading">{{ selected.name }}</p>
            <p class="text-sm text-muted">{{ selected.email }}</p>
            <p class="text-sm text-muted">{{ selected.phone }}</p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-themed p-4">
            <p class="text-xs text-muted">{{ t('clients.ficha.loyalty') }}</p>
            <div class="mt-2"><LoyaltyBadge :points="selected.points" /></div>
          </div>
          <div class="rounded-xl border border-themed p-4">
            <p class="text-xs text-muted">{{ t('clients.ficha.since') }}</p>
            <p class="mt-2 text-sm font-medium text-heading">{{ formatDate(selected.since, lang) }}</p>
          </div>
        </div>

        <div
          v-if="selected.notes"
          class="rounded-xl bg-warning-50 p-4 text-sm text-warning-700 dark:bg-warning-500/10 dark:text-warning-400"
        >
          {{ selected.notes }}
        </div>

        <div>
          <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('clients.ficha.history') }}</h4>
          <p v-if="history.length === 0" class="text-sm text-muted">{{ t('clients.ficha.noHistory') }}</p>
          <ul v-else class="space-y-2">
            <li
              v-for="a in history"
              :key="a.id"
              class="flex items-center justify-between rounded-xl border border-themed p-3"
            >
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-heading">{{ serviceById(services, a.serviceId)?.name }}</p>
                <p class="text-xs text-muted">
                  {{ formatDate(a.datetime, lang) }} · {{ formatTime(a.datetime, lang) }} ·
                  {{ professionalById(professionals, a.professionalId)?.name }}
                </p>
              </div>
              <StatusPill :status="a.status" />
            </li>
          </ul>
        </div>
      </div>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, h } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { createColumnHelper, type ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import { appointmentsForClient, serviceById, professionalById } from '@/data/query'
import { formatDate, formatTime } from '@/lib/format'
import type { Client } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Drawer from '@/components/ui/Drawer.vue'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import LoyaltyBadge from '@/components/sl/LoyaltyBadge.vue'
import StatusPill from '@/components/sl/StatusPill.vue'
import FormField from '@/components/ui/FormField.vue'

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
usePageTitle(() => t('clients.title'))

const salon = useSalonStore()
const ui = useUiStore()
const clients = computed(() => salon.clients)
const services = computed(() => salon.services)
const professionals = computed(() => salon.professionals)

const modalOpen = ref(false)
const selected = ref<Client | null>(null)

const history = computed(() => (selected.value ? appointmentsForClient(salon.appointments, selected.value.id) : []))

const newInitial = { name: '', email: '', phone: '', notes: '' }

const schema = toTypedSchema(
  yup.object({
    name: yup.string().required(t('validation.required')),
    email: yup.string().email(t('validation.email')).required(t('validation.required')),
    phone: yup.string().required(t('validation.required')),
    notes: yup.string(),
  })
)

function handleSubmit(values: Record<string, any>) {
  salon.addClient({ name: values.name, email: values.email, phone: values.phone, notes: values.notes ?? '' })
  ui.notifySuccess(t('clients.saved'))
  modalOpen.value = false
}

const col = createColumnHelper<Client>()

const columns = computed<ColumnDef<Client, any>[]>(() => [
  col.accessor('name', {
    header: () => t('clients.cols.client'),
    cell: (c) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h(Avatar, { src: c.row.original.avatar, name: c.row.original.name, size: 'sm' }),
        h('span', { class: 'font-medium text-heading' }, c.getValue() as string),
      ]),
  }),
  col.accessor('email', {
    header: () => t('clients.cols.contact'),
    cell: (c) =>
      h('div', { class: 'text-sm' }, [
        h('p', { class: 'text-body' }, c.row.original.email),
        h('p', { class: 'text-xs text-muted' }, c.row.original.phone),
      ]),
  }),
  col.accessor('points', {
    header: () => t('clients.cols.loyalty'),
    cell: (c) => h(LoyaltyBadge, { points: c.row.original.points, size: 'sm' }),
  }),
  col.accessor('since', {
    header: () => t('clients.cols.since'),
    cell: (c) => h('span', { class: 'text-sm text-muted' }, formatDate(c.getValue() as string, lang.value)),
  }),
  col.display({
    id: 'actions',
    header: () => t('common.actions'),
    cell: (c) =>
      h(
        'button',
        {
          type: 'button',
          class: 'flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-brand-600',
          onClick: () => (selected.value = c.row.original),
        },
        h(IconBase, { name: 'eye', size: 16 })
      ),
  }),
])
</script>
