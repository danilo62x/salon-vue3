<template>
  <div>
    <PageHeader :title="t('professionalsAdmin.title')" :subtitle="t('professionalsAdmin.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openNew"
        >
          <IconBase name="plus" :size="18" /> {{ t('professionalsAdmin.new') }}
        </button>
      </template>
    </PageHeader>

    <DataTable :columns="columns" :data="professionals" :page-size="8" />

    <ModalBase
      :open="modalOpen"
      :title="editing ? t('professionalsAdmin.edit') : t('professionalsAdmin.new')"
      size="md"
      @close="modalOpen = false"
    >
      <Form :key="editing?.id ?? 'new'" :validation-schema="schema" :initial-values="initial" class="space-y-4" @submit="handleSubmit">
        <FormField name="name" :label="t('professionalsAdmin.fields.name')" />
        <FormField name="specialty" as="select" :label="t('professionalsAdmin.fields.specialty')">
          <option v-for="s in SPECIALTIES" :key="s" :value="s">{{ t(`specialties.${s}`) }}</option>
        </FormField>
        <FormField name="commission" type="number" :label="t('professionalsAdmin.fields.commission')" />
        <FormField name="bio" as="textarea" :rows="3" :label="t('professionalsAdmin.fields.bio')" />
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
import type { Professional, WorkSchedule } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'

const SPECIALTIES = ['hairstylist', 'barber', 'colorist', 'manicurist', 'esthetician', 'therapist']
const DEFAULT_SCHEDULE: WorkSchedule = { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 14] }

const { t, tm } = useI18n()
usePageTitle(() => t('professionalsAdmin.title'))

const salon = useSalonStore()
const ui = useUiStore()
const professionals = computed(() => salon.professionals)
const weekdays = computed(() => tm('calendar.weekdays') as unknown as string[])

const modalOpen = ref(false)
const editing = ref<Professional | null>(null)

function openNew() {
  editing.value = null
  modalOpen.value = true
}
function openEdit(p: Professional) {
  editing.value = p
  modalOpen.value = true
}

function scheduleLabel(schedule: WorkSchedule): string {
  const days = [1, 2, 3, 4, 5, 6, 0].filter((d) => schedule[d])
  if (days.length === 0) return '—'
  return days.map((d) => weekdays.value[d]).join(', ')
}

const schema = toTypedSchema(
  yup.object({
    name: yup.string().required(t('validation.required')),
    commission: yup.number().min(0).max(100).required(t('validation.required')),
    specialty: yup.string(),
    bio: yup.string(),
  })
)

const initial = computed(() =>
  editing.value
    ? { name: editing.value.name, specialty: editing.value.specialty, commission: editing.value.commission, bio: editing.value.bio }
    : { name: '', specialty: 'hairstylist', commission: 40, bio: '' }
)

function handleSubmit(values: Record<string, any>) {
  if (editing.value) {
    salon.updateProfessional(editing.value.id, {
      name: values.name,
      specialty: values.specialty,
      commission: Number(values.commission),
      bio: values.bio ?? '',
    })
  } else {
    salon.addProfessional({
      name: values.name,
      specialty: values.specialty,
      commission: Number(values.commission),
      bio: values.bio ?? '',
      avatar: `https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&q=70&auto=format`,
      rating: 5,
      serviceIds: [],
      schedule: DEFAULT_SCHEDULE,
      active: true,
    })
  }
  ui.notifySuccess(t('professionalsAdmin.saved'))
  modalOpen.value = false
}

const col = createColumnHelper<Professional>()

const columns = computed<ColumnDef<Professional, any>[]>(() => [
  col.accessor('name', {
    header: () => t('professionalsAdmin.cols.professional'),
    cell: (c) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h(Avatar, { src: c.row.original.avatar, name: c.row.original.name, size: 'sm' }),
        h('span', { class: 'font-medium text-heading' }, c.getValue() as string),
      ]),
  }),
  col.accessor('specialty', {
    header: () => t('professionalsAdmin.cols.specialty'),
    cell: (c) => h(Badge, { color: 'brand' }, () => t(`specialties.${c.getValue() as string}`)),
  }),
  col.display({
    id: 'schedule',
    header: () => t('professionalsAdmin.schedule'),
    cell: (c) => h('span', { class: 'text-xs text-muted' }, scheduleLabel(c.row.original.schedule)),
  }),
  col.accessor('rating', {
    header: () => t('professionalsAdmin.cols.rating'),
    cell: (c) =>
      h('span', { class: 'inline-flex items-center gap-1 text-warning-500' }, [
        h(IconBase, { name: 'star', size: 14 }),
        h('span', { class: 'font-medium text-heading' }, (c.getValue() as number).toFixed(1)),
      ]),
  }),
  col.accessor('commission', {
    header: () => t('professionalsAdmin.cols.commission'),
    cell: (c) => h('span', { class: 'font-medium text-heading' }, `${c.getValue() as number}%`),
  }),
  col.accessor('active', {
    header: () => t('professionalsAdmin.cols.status'),
    cell: (c) =>
      h(Badge, { color: c.getValue() ? 'success' : 'gray', dot: true }, () =>
        c.getValue() ? t('common.active') : t('common.inactive')
      ),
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
