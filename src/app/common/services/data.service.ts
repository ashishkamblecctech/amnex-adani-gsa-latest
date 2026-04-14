// caste.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
interface ListItem {
  id: string;
  name: string;
  relatedId?: string;
}
@Injectable({
  providedIn: 'root',
})
export class DataService {
  private casteUrl = 'assets/data/';

  constructor(private http: HttpClient) { }
  getCasteData(): Observable<ListItem[]> {
    return this.http.get<ListItem[]>(this.casteUrl + 'caste.json')
      .pipe(
        catchError(this.handleError)
      );
  }
  getGenderData(): Observable<ListItem[]> {
    return this.http.get<ListItem[]>(this.casteUrl + 'gender.json')
      .pipe(
        catchError(this.handleError)
      );
  }
  getSubCasteData(): Observable<ListItem[]> {
    return this.http.get<ListItem[]>(this.casteUrl + 'subCaste.json')
      .pipe(
        catchError(this.handleError)
      );
  }
  getMaritalStatusData(): Observable<ListItem[]> {
    return this.http.get<ListItem[]>(this.casteUrl + 'maritalStatus.json')
      .pipe(
        catchError(this.handleError)
      );
  }
  getDisabilityType(): Observable<ListItem[]> {
    return this.http.get<ListItem[]>(this.casteUrl + 'disability-type.json')
      .pipe(
        catchError(this.handleError)
      );
  }
  private handleError(error: any) {
    console.error('An error occurred:', error);
    return [];
  }
}
