<template>
  <div class="surface-card flex h-full flex-col rounded-2xl border">
    <!-- header -->
    <div class="flex items-center justify-between gap-3 border-b border-themed p-4">
      <div class="flex items-center gap-3">
        <Avatar :src="client?.avatar" :name="client?.name" size="md" />
        <div>
          <p class="font-semibold text-heading">{{ client?.name }}</p>
          <p class="text-xs text-muted">
            {{ command.code }} · {{ t('commands.openedAt') }} {{ formatTime(command.openedAt, lang) }}
          </p>
        </div>
      </div>
      <Badge :color="isOpen ? 'warning' : 'success'" dot>{{ t(`commandStatuses.${command.status}`) }}</Badge>
    </div>

    <div v-if="pro" class="flex items-center gap-2 border-b border-themed px-4 py-2.5 text-sm text-muted">
      <IconBase name="scissors" :size="14" /> {{ t('commands.professional') }}:
      <span class="text-body">{{ pro.name }}</span>
    </div>

    <!-- items -->
    <div class="flex-1 overflow-y-auto p-4">
      <p v-if="command.items.length === 0" class="py-8 text-center text-sm text-muted">{{ t('commands.empty') }}</p>
      <ul v-else class="space-y-2">
        <li v-for="it in command.items" :key="it.id" class="flex items-center gap-3 rounded-xl border border-themed p-3">
          <span
            :class="`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              it.kind === 'servico'
                ? 'bg-brand-50 text-brand-500 dark:bg-brand-500/15'
                : 'bg-success-50 text-success-600 dark:bg-success-500/15'
            }`"
          >
            <IconBase :name="it.kind === 'servico' ? 'scissors' : 'shopping-bag'" :size="16" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-heading">{{ it.name }}</p>
            <p class="text-xs text-muted">{{ formatCurrency(it.price, lang) }} · {{ t(`commands.kind.${it.kind}`) }}</p>
          </div>
          <div v-if="isOpen" class="flex items-center gap-1.5">
            <input
              type="number"
              :min="1"
              :value="it.qty"
              class="focus-ring w-14 rounded-lg border border-themed bg-transparent px-2 py-1 text-center text-sm text-body"
              @input="salon.setCommandItemQty(command.id, it.id, Number(($event.target as HTMLInputElement).value))"
            />
            <button
              type="button"
              class="flex h-8 w-8 items-center justify-center rounded-lg text-error-500 transition hover:bg-error-50 dark:hover:bg-error-500/10"
              :aria-label="t('common.remove')"
              @click="salon.removeCommandItem(command.id, it.id)"
            >
              <IconBase name="trash" :size="16" />
            </button>
          </div>
          <span v-else class="text-sm font-semibold text-heading">
            {{ it.qty }}× {{ formatCurrency(it.price * it.qty, lang) }}
          </span>
        </li>
      </ul>

      <button
        v-if="isOpen && onAddItem"
        type="button"
        class="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-themed text-sm font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
        @click="onAddItem"
      >
        <IconBase name="plus" :size="16" /> {{ t('commands.addItem') }}
      </button>
    </div>

    <!-- totals + payment -->
    <div class="border-t border-themed p-4">
      <div class="space-y-1 text-sm">
        <div class="flex justify-between text-muted">
          <span>{{ t('commands.subtotal') }}</span>
          <span class="text-body">{{ formatCurrency(subtotal, lang) }}</span>
        </div>
        <div v-if="isOpen" class="flex items-center justify-between text-muted">
          <span>{{ t('commands.discount') }}</span>
          <input
            type="number"
            :min="0"
            :value="command.discount"
            class="focus-ring w-24 rounded-lg border border-themed bg-transparent px-2 py-1 text-right text-sm text-body"
            @input="salon.setCommandDiscount(command.id, Number(($event.target as HTMLInputElement).value))"
          />
        </div>
        <div v-else-if="command.discount > 0" class="flex justify-between text-muted">
          <span>{{ t('commands.discount') }}</span>
          <span class="text-body">- {{ formatCurrency(command.discount, lang) }}</span>
        </div>
        <div class="flex justify-between pt-1 text-base font-bold text-heading">
          <span>{{ t('commands.total') }}</span>
          <span>{{ formatCurrency(command.total, lang) }}</span>
        </div>
      </div>

      <template v-if="isOpen">
        <div class="mt-4 grid grid-cols-3 gap-2">
          <button
            v-for="p in PAYMENTS"
            :key="p.method"
            type="button"
            :class="`flex h-12 flex-col items-center justify-center gap-0.5 rounded-lg border text-xs font-medium transition ${
              payment === p.method
                ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15'
                : 'border-themed text-body hover:border-brand-300'
            }`"
            @click="payment = p.method"
          >
            <IconBase :name="p.icon" :size="18" />
            {{ t(`payment.${p.method}`) }}
          </button>
        </div>
        <button
          type="button"
          :disabled="command.items.length === 0"
          class="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
          @click="handleClose"
        >
          <IconBase name="check-circle" :size="18" /> {{ t('commands.close') }}
        </button>
      </template>
      <div
        v-else
        class="mt-4 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2.5 text-sm dark:bg-gray-900/40"
      >
        <span class="text-muted">{{ t('commands.paidWith') }}</span>
        <span class="inline-flex items-center gap-1.5 font-medium text-heading">
          <IconBase :name="PAYMENTS.find((p) => p.method === command.payment)?.icon ?? 'banknote'" :size="16" />
          {{ command.payment ? t(`payment.${command.payment}`) : '—' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import { clientById, professionalById } from '@/data/query'
import { formatCurrency, formatTime } from '@/lib/format'
import type { Command, PaymentMethod } from '@/data/types'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'

const props = defineProps<{
  command: Command
  onAddItem?: () => void
}>()

const PAYMENTS: { method: PaymentMethod; icon: string }[] = [
  { method: 'dinheiro', icon: 'banknote' },
  { method: 'cartao', icon: 'credit-card' },
  { method: 'pix', icon: 'pix' },
]

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
const salon = useSalonStore()
const ui = useUiStore()

const payment = ref<PaymentMethod>('cartao')

const client = computed(() => clientById(salon.clients, props.command.clientId))
const pro = computed(() => professionalById(salon.professionals, props.command.professionalId))
const subtotal = computed(() => props.command.items.reduce((s, i) => s + i.price * i.qty, 0))
const isOpen = computed(() => props.command.status === 'aberta')

function handleClose() {
  salon.closeCommand(props.command.id, payment.value)
  ui.notifySuccess(t('commands.closed', { code: props.command.code }))
}
</script>
