<template>
  <div>
    <PageHeader :title="t('servicesAdmin.title')" :subtitle="t('servicesAdmin.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openNew"
        >
          <IconBase name="plus" :size="18" /> {{ t('servicesAdmin.new') }}
        </button>
      </template>
    </PageHeader>

    <DataTable :columns="columns" :data="services" :page-size="8" />

    <ModalBase
      :open="modalOpen"
      :title="editing ? t('servicesAdmin.edit') : t('servicesAdmin.create')"
      size="md"
      @close="modalOpen = false"
    >
      <Form :key="editing?.id ?? 'new'" :validation-schema="schema" :initial-values="initial" class="space-y-4" @submit="handleSubmit">
        <FormField name="name" :label="t('servicesAdmin.fields.name')" />
        <FormField name="category" as="select" :label="t('servicesAdmin.fields.category')">
          <option v-for="c in CATEGORIES" :key="c" :value="c">{{ t(`categories.${c}`) }}</option>
        </FormField>
        <div class="grid grid-cols-2 gap-4">
          <FormField name="duration" type="number" :label="t('servicesAdmin.fields.duration')" />
          <FormField name="price" type="number" step="0.01" :label="t('servicesAdmin.fields.price')" />
        </div>
        <FormField name="description" as="textarea" :rows="3" :label="t('servicesAdmin.fields.description')" />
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
import { CATEGORIES } from '@/data/query'
import { formatCurrency, formatDuration } from '@/lib/format'
import type { Service, ServiceCategory } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Badge from '@/components/ui/Badge.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'

const { t, locale } = useI18n()
const lang = locale
usePageTitle(() => t('servicesAdmin.title'))

const salon = useSalonStore()
const ui = useUiStore()
const services = computed(() => salon.services)

const modalOpen = ref(false)
const editing = ref<Service | null>(null)

function openNew() {
  editing.value = null
  modalOpen.value = true
}
function openEdit(s: Service) {
  editing.value = s
  modalOpen.value = true
}

const schema = toTypedSchema(
  yup.object({
    name: yup.string().required(t('validation.required')),
    duration: yup.number().min(5, t('validation.min')).required(t('validation.required')),
    price: yup.number().min(0).required(t('validation.required')),
    description: yup.string(),
  })
)

const initial = computed(() =>
  editing.value
    ? {
        name: editing.value.name,
        category: editing.value.category,
        duration: editing.value.duration,
        price: editing.value.price,
        description: editing.value.description,
      }
    : { name: '', category: 'corte' as ServiceCategory, duration: 30, price: 0, description: '' }
)

function handleSubmit(values: Record<string, any>) {
  const payload = {
    name: values.name,
    category: values.category as ServiceCategory,
    duration: Number(values.duration),
    price: Number(values.price),
    description: values.description ?? '',
    active: editing.value?.active ?? true,
    professionalIds: editing.value?.professionalIds ?? [],
  }
  if (editing.value) salon.updateService(editing.value.id, payload)
  else salon.addService(payload)
  ui.notifySuccess(t('servicesAdmin.saved'))
  modalOpen.value = false
}

const col = createColumnHelper<Service>()

const columns = computed<ColumnDef<Service, any>[]>(() => [
  col.accessor('name', {
    header: () => t('servicesAdmin.cols.service'),
    cell: (c) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h('img', { src: c.row.original.photo, alt: '', class: 'h-9 w-9 rounded-lg object-cover' }),
        h('span', { class: 'font-medium text-heading' }, c.getValue() as string),
      ]),
  }),
  col.accessor('category', {
    header: () => t('servicesAdmin.cols.category'),
    cell: (c) => h(Badge, { color: 'brand' }, () => t(`categories.${c.getValue() as ServiceCategory}`)),
  }),
  col.accessor('duration', {
    header: () => t('servicesAdmin.cols.duration'),
    cell: (c) => formatDuration(c.getValue() as number),
  }),
  col.accessor('price', {
    header: () => t('servicesAdmin.cols.price'),
    cell: (c) => h('span', { class: 'font-medium text-heading' }, formatCurrency(c.getValue() as number, lang.value)),
  }),
  col.accessor('active', {
    header: () => t('servicesAdmin.cols.status'),
    cell: (c) =>
      h(SwitchToggle, {
        modelValue: c.row.original.active,
        size: 'sm',
        'onUpdate:modelValue': () => salon.toggleServiceActive(c.row.original.id),
      }),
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
          onClick: () => openEdit(c.row.original),
        },
        h(IconBase, { name: 'edit', size: 16 })
      ),
  }),
])
</script>
