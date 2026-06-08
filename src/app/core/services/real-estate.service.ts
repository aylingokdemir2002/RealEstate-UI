import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  DashboardStatsResponse,
  ImpactFactorResponse,
  LookupsResponse,
  ModelMetricsResponse,
  PredictionCompareRequest,
  PredictionCompareResponse,
  PredictionEstimateRequest,
  PredictionEstimateResponse
} from '../models/real-estate.models';

@Injectable({ providedIn: 'root' })
export class RealEstateService {
  private readonly apiBase = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getLookups(): Observable<LookupsResponse> {
    return this.http.get<LookupsResponse>(`${this.apiBase}/api/lookups`);
  }

  getDashboardStats(): Observable<DashboardStatsResponse> {
    return this.http.get<DashboardStatsResponse>(`${this.apiBase}/api/stats/dashboard`);
  }

  getModelMetrics(): Observable<ModelMetricsResponse> {
    return this.http.get<ModelMetricsResponse>(`${this.apiBase}/api/model/metrics`);
  }

  getImpactFactors(): Observable<ImpactFactorResponse[]> {
    return this.http.get<ImpactFactorResponse[]>(`${this.apiBase}/api/stats/impact-factors`);
  }

  estimatePrice(payload: PredictionEstimateRequest): Observable<PredictionEstimateResponse> {
    return this.http.post<PredictionEstimateResponse>(`${this.apiBase}/api/prediction/estimate`, payload);
  }

  comparePrice(payload: PredictionCompareRequest): Observable<PredictionCompareResponse> {
    return this.http.post<PredictionCompareResponse>(`${this.apiBase}/api/prediction/compare`, payload);
  }

  reTrainModel(): Observable<ModelMetricsResponse> {
    return this.http.post<ModelMetricsResponse>(`${this.apiBase}/api/model/re-train`, {});
  }
}
