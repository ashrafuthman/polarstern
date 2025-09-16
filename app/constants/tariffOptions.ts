import type { ContractFlexibility, TariffType } from '~/types/tariff'

export type Option<T> = { label: string; value: T }

export const ENGAGEMENT_OPTIONS: Option<ContractFlexibility[]>[] = [
  { label: 'Gar nicht',   value: ['classic', 'comfort'] },
  { label: 'Eher weniger', value: ['classic'] },
  { label: 'Eher mehr',    value: ['flex', 'flexPlus'] },
]
 
export const HOUSEHOLD_DEVICE_OPTIONS: Option<TariffType>[] = [
  { label: 'Wärmepumpe', value: 'electricity' },
  { label: 'Gasheizung', value: 'gas' },
  { label: 'E-Auto und Wallbox', value: 'electricity' },
]

export const HOUSING_OPTIONS: Option<number>[] = [
  { label: 'Neubau', value: 2400 },
  { label: 'Altbau', value: 3000 },
]

export const DEFAULT_ANNUAL_CONSUMPTION = 2700

export const SUPPORTED_TYPES: TariffType[] = ['electricity', 'gas']