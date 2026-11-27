<template>
  <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
    <img :src="product.image" :alt="product.name" loading="lazy" class="h-12 w-12 rounded-lg object-cover" />
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-medium text-heading">{{ product.name }}</p>
      <p class="text-xs text-muted">{{ product.sku }} · {{ t('products.stock') }}: {{ product.stock }}</p>
    </div>
    <span class="text-sm font-semibold text-heading">{{ formatCurrency(product.price, lang) }}</span>
    <button
      v-if="onAdd"
      type="button"
      :disabled="product.stock <= 0"
      class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40"
      :aria-label="t('common.add')"
      @click="onAdd(product)"
    >
      <IconBase name="plus" :size="18" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import type { Product } from '@/data/types'

defineProps<{
  product: Product
  onAdd?: (p: Product) => void
}>()

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
</script>
