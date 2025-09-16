export type TariffType = 'electricity' | 'gas'
export type ContractFlexibility = 'classic' | 'comfort' | 'flex' | 'flexPlus'

export interface Tariff {
  id: string
  type: TariffType
  flexibility: ContractFlexibility
  name: string
  pricePerUnit: number
  pricePerMonth: number
}

export interface GetTariffsParams {
  type: TariffType
  flexibility: ContractFlexibility[]
  annualConsumption: number
}
