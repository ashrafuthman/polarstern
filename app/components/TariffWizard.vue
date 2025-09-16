<template>
  <h2>Tarif-Wizard</h2>

  <div class="tariff-wizard">
    <div class="step-indicator">
      <span :class="['step-circle', { active: activeStep === 1 }]">1</span>
      <span :class="['step-separator', { active: activeStep >= 2 }]">—</span>
      <span :class="['step-circle', { active: activeStep === 2 }]">2</span>
      <span :class="['step-separator', { active: activeStep >= 3 }]">—</span>
      <span :class="['step-circle', { active: activeStep === 3 }]">3</span>
    </div>

    <section v-if="activeStep === 1" class="step-content">
      <h3>Wie oft willst du dich mit Energiethemen im Jahr beschäftigen?</h3>
      <div class="choice-list">
        <button
          v-for="option in ENGAGEMENT_OPTIONS"
          :key="option.label"
          type="button"
          :class="['choice-button', isEngagementSelected(option.value) ? 'is-selected' : '']"
          :aria-pressed="isEngagementSelected(option.value)"
          @click="handleUserSelect(1, option.value)"
        >
          {{ option.label }}
        </button>
      </div>
    </section>

    <section v-if="activeStep === 2" class="step-content">
      <h3>Was hast du zuhause?</h3>
      <div class="choice-list">
        <button
          v-for="option in HOUSEHOLD_DEVICE_OPTIONS"
          :key="option.label"
          type="button"
          :class="['choice-button', selectedEnergyType === option.value ? 'is-selected' : '']"
          :aria-pressed="selectedEnergyType === option.value"
          @click="handleUserSelect(2, option.value)"
        >
          {{ option.label }}
        </button>
      </div>
    </section>

    <section v-if="activeStep === 3" class="step-content">
      <h3>In was für einem Haus wohnst du?</h3>
      <div class="choice-list">
        <button
          v-for="option in HOUSING_OPTIONS"
          :key="option.label"
          type="button"
          :class="['choice-button', estimatedConsumption === option.value ? 'is-selected' : '']"
          :aria-pressed="estimatedConsumption === option.value"
          @click="handleUserSelect(3, option.value)"
        >
          {{ option.label }} <span class="choice-hint">({{ option.value }} kWh/Jahr)</span>
        </button>
      </div>
    </section>

    <div class="wizard-controls">
      <button type="button" class="btn-secondary" :disabled="activeStep === 1" @click="goBack">
        Zurück
      </button>
      <button type="button" class="btn-link" @click="restartWizard">Neu starten</button>
    </div>
  </div>

  <div v-if="typedTariffs.length" class="tariff-results">
    <h3>Gefundene Tarife</h3>
    <ul class="tariff-grid" aria-live="polite" aria-label="Gefundene Tarife">
      <li v-for="tariff in typedTariffs" :key="tariff.id" class="tariff-card">
        <div class="tariff-header">
          <strong>{{ tariff.name }}</strong>
          <span class="tag">{{ tariff.type }}</span>
          <span class="tag">{{ tariff.flexibility }}</span>
        </div>
        <div class="tariff-details">
          <div>Preis pro kWh: {{ formatPrice(tariff.pricePerUnit) }}</div>
          <div>Grundpreis/Monat: {{ formatPrice(tariff.pricePerMonth) }}</div>
          <div class="tariff-monthly">
            Monatlicher Preis:
            <strong>{{ formatPrice(service.calculateMonthly(tariff, consumptionForCalc)) }}</strong>
          </div>
        </div>
      </li>
    </ul>
  </div>

  <div v-else class="tariff-results empty">
    <template v-if="service.loading.value">Lade Tarife…</template>
    <template v-else-if="service.error.value">{{ service.error.value }}</template>
    <template v-else>Keine Tarife gefunden.</template>
  </div>

</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTariffService } from '../composables/useTariffService'
import type { ContractFlexibility, TariffType, Tariff } from '../types/tariff'
import { ENGAGEMENT_OPTIONS, HOUSEHOLD_DEVICE_OPTIONS, HOUSING_OPTIONS } from '../constants/tariffOptions'

const service = useTariffService()
console.log("Tariff service state:", {
  tariffs: service.tariffs,
  loading: service.loading,
  error: service.error,
});

const typedTariffs = computed<Tariff[]>(() => service.tariffs.value ?? [])

const activeStep = ref<1 | 2 | 3>(1)
const selectedFlexibilities = ref<ContractFlexibility[]>([])
const selectedEnergyType = ref<TariffType | null>(null)
const estimatedConsumption = ref<number | null>(null)

const DEFAULT_CONSUMPTION = 2700
const consumptionForCalc = computed(() => estimatedConsumption.value ?? DEFAULT_CONSUMPTION)

const isEngagementSelected = (vals: ContractFlexibility[]) =>
  selectedFlexibilities.value.length === vals.length &&
  vals.every(v => selectedFlexibilities.value.includes(v))

const goBack = () => {
  if (activeStep.value > 1) activeStep.value--
}

const handleUserSelect = async (step: 1 | 2 | 3, value: ContractFlexibility[] | TariffType | number) => {
  if (step === 1) selectedFlexibilities.value = value as ContractFlexibility[]
  else if (step === 2) selectedEnergyType.value = value as TariffType
  else if (step === 3) estimatedConsumption.value = value as number

  if (activeStep.value < 3) activeStep.value++

  await service.fetchTariffs({
    type: selectedEnergyType.value ?? undefined,
    flexibility: selectedFlexibilities.value,
    annualConsumption: consumptionForCalc.value,
  })
}

const restartWizard = () => {
  activeStep.value = 1
  selectedFlexibilities.value = []
  selectedEnergyType.value = null
  estimatedConsumption.value = null
  service.clear()
}

const formatPrice = (n: number) =>
  new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n)
</script>

<style scoped>
.tariff-wizard, .tariff-results {
  background:#004645;
  padding: 1.5rem;
  color: #ffffff;
}

.step-indicator { display:flex;
  gap:8px;
  font-weight:600;
  margin-bottom:10px;
  color:#0d3b3c;
}

.step-circle { width:26px;
  height:26px;
  border-radius:50%;
  display:grid;
  place-items:center;
  background:#cfeee9 }
.step-circle.active, .step-separator.active {
  color:#fff
}

.step-circle.active {
  background:#08a89f;
}

.choice-list {
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(160px,1fr));
  gap:8px
}

.choice-button { padding:10px;
  border:5px solid transparent;
  background:#fff;
  cursor:pointer;
  text-align:left;
}

.choice-button.is-selected {
  border:5px solid #08a89f;
}
.wizard-controls {
  display:flex;gap:8px;margin-top:12px
}

.wizard-error {
  color: #ffaaaa;
}

.btn-secondary{ font-weight: 700;
  font-size: 16px;
  padding: 13px 1.875rem;
  background:#fff;border-radius: 21px;
}

.btn-link{ font-size: 16px;
  color:#fff;
  background:transparent;
  border:none;
  text-decoration:underline;
  padding:8px 6px
}

.tariff-results {
  margin-top:14px;
}

.tariff-card { padding:10px;margin-bottom:8px;
  background:#fff;
  color:#082b2c;
  border-left:1px solid rgba(0,0,0,0.08);
}
.tariff-card:first-child {
  border-left:none;
}

.tag {
  background:#dff3f0;
  padding:2px 8px;
  border-radius:999px;
  font-size:12px;
  margin-left:8px
}

.tariff-grid {
  list-style:none;
  padding:0;
  margin:0;
  display:grid;
  gap:12px;
  grid-template-columns: repeat(auto-fit,minmax(340px,1fr));
  align-items:start;
}

@media (max-width:640px) {
  .tariff-card {
    border-left:none;
  }
  .tariff-grid {
    grid-template-columns:1fr;
  }
}
</style>
