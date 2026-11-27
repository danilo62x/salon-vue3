<template>
  <span :class="`inline-flex items-center gap-1.5 rounded-full font-medium ${pad} ${tier.color}`">
    <IconBase name="award" :size="size === 'sm' ? 12 : 14" />
    {{ t(`loyalty.${tier.key}`) }} · {{ points }} {{ t('loyalty.points') }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    points: number
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' }
)

const { t } = useI18n()

const tier = computed(() => {
  if (props.points >= 500) return { key: 'gold', color: 'text-warning-500 bg-warning-50 dark:bg-warning-500/15' }
  if (props.points >= 200) return { key: 'silver', color: 'text-gray-500 bg-gray-100 dark:bg-gray-800 dark:text-gray-300' }
  return { key: 'bronze', color: 'text-brand-500 bg-brand-50 dark:bg-brand-500/15' }
})

const pad = computed(() => (props.size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'))
</script>
