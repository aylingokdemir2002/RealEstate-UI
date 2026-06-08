export interface PredictionEstimateRequest { districtId: number; netSquareMeter: number; roomCount: number; buildingAge: number; floorValue: number; totalFloors: number; heatingTypeId: number; bathroomCount: number; kitchenTypeId: number; hasBalcony: boolean; hasElevator: boolean; parkingTypeId: number; inSite: boolean; }
export interface PredictionCompareRequest extends PredictionEstimateRequest { userProposedPrice: number; }
export interface PredictionEstimateResponse { predictedPrice: number; }
export interface PredictionCompareResponse { predictedPrice: number; userProposedPrice: number; differencePercent: number; status: string; analysis: string; }
export interface ModelMetricsResponse { rSquared: number; meanAbsoluteError: number; meanSquaredError: number; trainedAtUtc: string; }
export interface ImpactFactorResponse {
  /** UI etiketi (or. Kadikoy, Net m2) */
  featureName: string;
  /** Ust grup (or. Ilce, Park tipi, Yapi) */
  featureGroup?: string;
  /** Ham ML sutun adi — UI'da gosterilmez */
  technicalName?: string;
  impactPercent: number;
}
export interface LookupItem { id: number; name: string; }
export interface LookupsResponse { districts: LookupItem[]; heatingTypes: LookupItem[]; kitchenTypes: LookupItem[]; parkingTypes: LookupItem[]; }
export interface DistrictStats { districtId: number; districtName: string; averagePrice: number; listingCount: number; }
export interface DashboardStatsResponse { districtSummaries: DistrictStats[]; topExpensiveDistricts: DistrictStats[]; averageSquareMeterPrice: number; }
