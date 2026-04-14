import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private baseUrl = 'assets/data/'; // Replace this with your actual API base URL

  constructor(private http: HttpClient) { }

  // Fetch states
  getStates(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/states`);
  }

  // Fetch districts by state
  getDistrictsByState(stateId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/districts/${stateId}`);
  }

  // Fetch cities by district
  getCitiesByDistrict(districtId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/cities/${districtId}`);
  }
}
