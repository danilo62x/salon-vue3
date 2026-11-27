<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')" />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('dashboard.kpis.appointments')" :value="metrics.todayAppointments" icon="calendar" accent="brand" />
      <KpiCard :title="t('dashboard.kpis.revenue')" :value="formatCurrency(metrics.revenue, lang)" icon="dollar" accent="success" />
      <KpiCard :title="t('dashboard.kpis.avgTicket')" :value="formatCurrency(metrics.avgTicket, lang)" icon="receipt" accent="info" />
      <KpiCard :title="t('dashboard.kpis.occupancy')" :value="`${metrics.occupancy}%`" icon="activity" accent="warning" />
    </div>

    <div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 lg:col-span-2">
        <h3 class="mb-4 font-semibold text-heading">{{ t('dashboard.revenueChart') }}</h3>
        <ApexChart type="area" :series="areaSeries" :options="areaOptions" :height="300" />
      </div>
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="mb-4 font-semibold text-heading">{{ t('dashboard.topServices') }}</h3>
        <ApexChart v-if="donutSeries.length > 0" type="donut" :series="donutSeries" :options="donutOptions" :height="300" />
        <EmptyState v-else icon="scissors" :title="t('common.noResults')" />
      </div>
    </div>

    <div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- Today's agenda -->
      <div class="surface-card rounded-2xl border p-5">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="font-semibold text-heading">{{ t('dashboard.todayAgenda') }}</h3>
          <RouterLink
            to="/app/agenda"
            class="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            {{ t('dashboard.viewAgenda') }} <IconBase name="arrow-right" :size="14" />
          </RouterLink>
        </div>
        <p v-if="todayAppts.length === 0" class="py-8 text-center text-sm text-muted">
          {{ t('dashboard.noAppointmentsToday') }}
        </p>
        <div v-else class="space-y-3">
          <AppointmentCard v-for="a in todayAppts" :key="a.id" :appointment="a" />
        </div>
      </div>

      <!-- Open commands + occupancy -->
      <div class="space-y-6">
        <div class="surface-card rounded-2xl border p-5">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="font-semibold text-heading">{{ t('dashboard.openCommands') }}</h3>
            <RouterLink
              to="/app/comandas"
              class="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              {{ t('dashboard.viewCommands') }} <IconBase name="arrow-right" :size="14" />
            </RouterLink>
          </div>
          <p v-if="openCommands.length === 0" class="py-6 text-center text-sm text-muted">
            {{ t('dashboard.noOpenCommands') }}
          </p>
          <ul v-else class="space-y-2">
            <li
              v-for="c in openCommands"
              :key="c.id"
              class="flex items-center justify-between rounded-xl border border-themed p-3 text-sm"
            >
              <span class="font-medium text-heading">{{ c.code }}</span>
              <span class="text-muted">{{ c.items.length }} {{ t('common.actions').toLowerCase() }}</span>
              <span class="font-semibold text-heading">{{ formatCurrency(c.total, lang) }}</span>
            </li>
          </ul>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="mb-4 font-semibold text-heading">{{ t('dashboard.occupancyByPro') }}</h3>
          <ul class="space-y-3">
            <li v-for="o in occ" :key="o.professionalId">
              <div class="mb-1 flex items-center justify-between text-sm">
                <span class="text-body">{{ o.name }}</span>
                <span class="font-medium text-heading">{{ o.rate }}%</span>
              </div>
              <div class="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <div class="h-full rounded-full bg-brand-500" :style="{ width: `${Math.min(100, o.rate)}%` }" />
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Commissions -->
    <div class="surface-card mt-6 rounded-2xl border p-5">
      <h3 class="mb-4 font-semibold text-heading">{{ t('dashboard.commissions') }}</h3>
      <p v-if="comm.length === 0" class="py-6 text-center text-sm text-muted">{{ t('common.noResults') }}</p>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-muted">
              <th class="py-2 pr-4 font-medium">{{ t('professionalsAdmin.cols.professional') }}</th>
              <th class="py-2 pr-4 font-medium">{{ t('dashboard.kpis.revenue') }}</th>
              <th class="py-2 pr-4 font-medium">{{ t('professionalsAdmin.cols.commission') }}</th>
              <th class="py-2 text-right font-medium">{{ t('common.total') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in comm" :key="r.professionalId" class="border-b border-themed last:border-0">
              <td class="py-2.5 pr-4 text-body">{{ r.name }}</td>
              <td class="py-2.5 pr-4 text-muted">{{ formatCurrency(r.revenue, lang) }}</td>
              <td class="py-2.5 pr-4 text-muted">{{ r.percent }}%</td>
              <td class="py-2.5 text-right font-semibold text-heading">{{ formatCurrency(r.amount, lang) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import {
  commissions,
  computeMetrics,
  occupancy,
  revenueSeries,
  topServices,
  ymd,
  appointmentsForDay,
} from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/sl/KpiCard.vue'
import AppointmentCard from '@/components/sl/AppointmentCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
usePageTitle(() => t('dashboard.title'))

const salon = useSalonStore()

const metrics = computed(() => computeMetrics(salon.appointments, salon.commands, salon.professionals))
const series = computed(() => revenueSeries(salon.commands, 14))
const top = computed(() => topServices(salon.appointments, salon.services, 5))
const occ = computed(() => occupancy(salon.appointments, salon.professionals))
const comm = computed(() => commissions(salon.commands, salon.professionals))

const todayKey = ymd(new Date())
const todayAppts = computed(() =>
  appointmentsForDay(salon.appointments, todayKey)
    .filter((a) => a.status !== 'cancelado')
    .slice(0, 5)
)
const openCommands = computed(() => salon.commands.filter((c) => c.status === 'aberta'))

const areaOptions = computed<ApexOptions>(() => ({
  chart: { sparkline: { enabled: false }, toolbar: { show: false } },
  xaxis: {
    categories: series.value.map((p) => p.date.slice(5)),
    labels: { rotate: 0 },
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  yaxis: { labels: { formatter: (v: number) => formatCurrency(v, lang.value) } },
  fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
  stroke: { curve: 'smooth', width: 2 },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, lang.value) } },
}))
const areaSeries = computed(() => [{ name: t('dashboard.revenueChart'), data: series.value.map((p) => p.total) }])

const donutOptions = computed<ApexOptions>(() => ({
  labels: top.value.map((s) => s.name),
  legend: { position: 'bottom' },
  dataLabels: { enabled: true, formatter: (v: number) => `${Math.round(v)}%` },
  plotOptions: { pie: { donut: { size: '62%' } } },
}))
const donutSeries = computed(() => top.value.map((s) => s.count))
</script>
