<template>
  <div>
    <section class="border-b border-themed bg-card-bg surface-card">
      <div class="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 class="text-title-md font-bold text-heading">{{ t('about.title') }}</h1>
        <p class="mt-4 text-lg text-muted">{{ t('about.subtitle') }}</p>
      </div>
    </section>

    <section class="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
      <img
        src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800&h=600&fit=crop&q=70&auto=format"
        alt=""
        class="aspect-[4/3] w-full rounded-3xl object-cover shadow-theme-lg"
      />
      <div class="space-y-5 text-body">
        <p>{{ t('about.body1') }}</p>
        <p>{{ t('about.body2') }}</p>
      </div>
    </section>

    <section class="border-t border-themed bg-card-bg surface-card">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 class="text-center text-title-sm font-bold text-heading">{{ t('about.values.title') }}</h2>
        <div class="mt-12 grid gap-6 md:grid-cols-3">
          <div v-for="v in values" :key="v.key" class="surface-card rounded-2xl border p-6 text-center">
            <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase :name="v.icon" :size="26" />
            </span>
            <h3 class="mt-5 font-semibold text-heading">{{ t(`about.values.${v.key}.title`) }}</h3>
            <p class="mt-2 text-sm text-muted">{{ t(`about.values.${v.key}.desc`) }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('about.title'))

const values = [
  { key: 'care', icon: 'heart' },
  { key: 'quality', icon: 'sparkles' },
  { key: 'trust', icon: 'shield-check' },
]
</script>
