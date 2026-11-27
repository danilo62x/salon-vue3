<template>
  <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('contact.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="mt-12 grid gap-10 lg:grid-cols-2">
      <form class="surface-card space-y-4 rounded-2xl border p-6" @submit.prevent="handleSubmit">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.form.name') }}</label>
          <input required :class="input" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.form.email') }}</label>
          <input required type="email" :class="input" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.form.message') }}</label>
          <textarea
            required
            :rows="5"
            class="w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body focus-ring"
          />
        </div>
        <button
          type="submit"
          class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="mail" :size="18" /> {{ t('contact.form.send') }}
        </button>
      </form>

      <div>
        <h2 class="text-lg font-semibold text-heading">{{ t('contact.info.title') }}</h2>
        <ul class="mt-6 space-y-4">
          <li v-for="i in info" :key="i.key" class="flex items-start gap-4">
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase :name="i.icon" :size="20" />
            </span>
            <div>
              <p class="text-sm font-medium text-heading">{{ t(`contact.info.${i.key}`) }}</p>
              <p class="text-sm text-muted">{{ i.value }}</p>
            </div>
          </li>
        </ul>
        <img
          src="https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=800&h=400&fit=crop&q=70&auto=format"
          alt=""
          loading="lazy"
          class="mt-8 aspect-[2/1] w-full rounded-2xl object-cover"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('contact.title'))
const ui = useUiStore()

const input = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

const info = [
  { key: 'phone', icon: 'phone', value: '+55 11 4000-1234' },
  { key: 'email', icon: 'mail', value: 'contato@studiobella.com' },
  { key: 'address', icon: 'map-pin', value: 'Rua das Flores, 123 — Centro, São Paulo' },
]

function handleSubmit(e: Event) {
  ui.notifySuccess(t('contact.form.sent'))
  ;(e.target as HTMLFormElement).reset()
}
</script>
