<template>
  <div>
    <PageHeader :title="t('commands.title')" :subtitle="t('commands.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="newOpen = true"
        >
          <IconBase name="plus" :size="18" /> {{ t('commands.newCommand') }}
        </button>
      </template>
    </PageHeader>

    <div class="grid gap-6 lg:grid-cols-[340px_1fr]">
      <!-- list -->
      <div>
        <Tabs :tabs="listTabs" :model-value="tab" @update:model-value="(i) => { tab = i; selectedId = null }">
          <div class="mt-4 space-y-2">
            <EmptyState
              v-if="list.length === 0"
              icon="receipt"
              :title="tab === 0 ? t('commands.emptyOpen') : t('commands.emptyClosed')"
            />
            <button
              v-for="c in list"
              :key="c.id"
              type="button"
              :class="`surface-card flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                selected?.id === c.id ? 'border-brand-500 ring-1 ring-brand-500' : 'hover:border-brand-300'
              }`"
              @click="selectedId = c.id"
            >
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-heading">{{ clientById(clients, c.clientId)?.name }}</p>
                <p class="text-xs text-muted">{{ c.code }} · {{ formatTime(c.openedAt, lang) }}</p>
              </div>
              <span class="shrink-0 text-sm font-semibold text-heading">{{ formatCurrency(c.total, lang) }}</span>
            </button>
          </div>
        </Tabs>
      </div>

      <!-- selected ticket -->
      <div class="min-h-[28rem]">
        <CommandTicket
          v-if="selected"
          :command="selected"
          :on-add-item="() => { pickerOpen = true; pickerTab = 0 }"
        />
        <div v-else class="surface-card flex h-full items-center justify-center rounded-2xl border">
          <EmptyState icon="receipt" :title="t('commands.select')" :description="t('commands.selectDesc')" />
        </div>
      </div>
    </div>

    <!-- item picker drawer -->
    <Drawer :open="pickerOpen" :title="t('commands.addItem')" width="max-w-md" @close="pickerOpen = false">
      <Tabs :tabs="pickerTabs" v-model="pickerTab">
        <template #default="{ index }">
          <div v-if="index === 0" class="space-y-2">
            <button
              v-for="s in services"
              :key="s.id"
              type="button"
              :disabled="!selected"
              class="flex w-full items-center justify-between rounded-xl border border-themed p-3 text-left transition hover:border-brand-300 disabled:opacity-40"
              @click="selected && salon.addCommandItem(selected.id, 'servico', s.id)"
            >
              <span class="text-sm font-medium text-heading">{{ s.name }}</span>
              <span class="text-sm text-muted">{{ formatCurrency(s.price, lang) }}</span>
            </button>
          </div>
          <div v-else class="space-y-2">
            <ProductRow
              v-for="p in products"
              :key="p.id"
              :product="p"
              :on-add="() => selected && salon.addCommandItem(selected.id, 'produto', p.id)"
            />
          </div>
        </template>
      </Tabs>
    </Drawer>

    <!-- new command modal -->
    <ModalBase :open="newOpen" :title="t('commands.newCommand')" size="sm" @close="newOpen = false">
      <Form :validation-schema="schema" :initial-values="newInitial" class="space-y-4" @submit="handleNew">
        <FormField name="clientId" as="select" :label="t('commands.pickClient')">
          <option v-for="c in clients" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
        </FormField>
        <FormField name="professionalId" as="select" :label="t('commands.pickProfessional')">
          <option v-for="p in professionals" :key="p.id" :value="String(p.id)">{{ p.name }}</option>
        </FormField>
        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="newOpen = false"
          >
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.confirm') }}
          </button>
        </div>
      </Form>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import { clientById, ymd } from '@/data/query'
import { formatCurrency, formatTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import CommandTicket from '@/components/sl/CommandTicket.vue'
import ProductRow from '@/components/sl/ProductRow.vue'
import Drawer from '@/components/ui/Drawer.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Tabs from '@/components/ui/Tabs.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
usePageTitle(() => t('commands.title'))

const salon = useSalonStore()
const ui = useUiStore()
const services = computed(() => salon.services.filter((x) => x.active))
const products = computed(() => salon.products.filter((p) => p.active))
const clients = computed(() => salon.clients)
const professionals = computed(() => salon.professionals.filter((p) => p.active))

const tab = ref(0)
const selectedId = ref<number | null>(null)
const pickerOpen = ref(false)
const pickerTab = ref(0)
const newOpen = ref(false)

const todayKey = ymd(new Date())
const openCmds = computed(() => salon.commands.filter((c) => c.status === 'aberta'))
const closedCmds = computed(() =>
  salon.commands.filter((c) => c.status === 'fechada' && c.closedAt && ymd(new Date(c.closedAt)) === todayKey)
)

const list = computed(() => (tab.value === 0 ? openCmds.value : closedCmds.value))
const selected = computed(
  () => salon.commands.find((c) => c.id === selectedId.value) ?? (list.value.length ? list.value[0] : null)
)

const listTabs = computed(() => [
  { label: `${t('commands.open')} (${openCmds.value.length})` },
  { label: `${t('commands.closed')} (${closedCmds.value.length})` },
])

const pickerTabs = [
  { label: t('commands.addService'), icon: 'scissors' },
  { label: t('commands.addProduct'), icon: 'shopping-bag' },
]

const newInitial = computed(() => ({
  clientId: String(clients.value[0]?.id ?? ''),
  professionalId: String(professionals.value[0]?.id ?? ''),
}))

const schema = toTypedSchema(
  yup.object({
    clientId: yup.string().required(t('validation.required')),
    professionalId: yup.string().required(t('validation.required')),
  })
)

function handleNew(values: Record<string, any>) {
  const cmd = salon.openCommand(Number(values.clientId), Number(values.professionalId))
  selectedId.value = cmd.id
  tab.value = 0
  newOpen.value = false
  ui.notifySuccess(t('commands.created'))
}
</script>
