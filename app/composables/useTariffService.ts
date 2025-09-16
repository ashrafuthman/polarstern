import { ref } from 'vue'
import { getTariffs } from '../utils/tariffs'
import type { Tariff, GetTariffsParams } from '../types/tariff'
import { DEFAULT_ANNUAL_CONSUMPTION, SUPPORTED_TYPES } from '../constants/tariffOptions'

export function useTariffService() {
  const tariffs = ref<Tariff[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchTariffs(params: Partial<GetTariffsParams> & { flexibility?: GetTariffsParams['flexibility'] } = {}) {
    const flexibility = params.flexibility ?? []
    if (!flexibility.length) {
      tariffs.value = []
      return
    }

    loading.value = true
    error.value = null
    tariffs.value = []

    try {
      const annual = params.annualConsumption ?? DEFAULT_ANNUAL_CONSUMPTION

      if (params.type) {
        tariffs.value = await getTariffs({
          type: params.type,
          flexibility,
          annualConsumption: annual,
        })
        return
      }

      const responses = await Promise.all(
        SUPPORTED_TYPES.map(t =>
          getTariffs({
            type: t,
            flexibility,
            annualConsumption: annual,
          })
        )
      )
      tariffs.value = responses.flat()
    } catch (err: any) {
      error.value = err?.message ?? 'Unbekannter Fehler'
    } finally {
      loading.value = false
    }
  }

  function clear() {
    tariffs.value = []
    loading.value = false
    error.value = null
  }

  function calculateMonthly(t: Tariff, annual = DEFAULT_ANNUAL_CONSUMPTION) {
    return (annual / 12) * t.pricePerUnit + t.pricePerMonth
  }

  return {
    tariffs,
    loading,
    error,
    fetchTariffs,
    clear,
    calculateMonthly,
  }
}
