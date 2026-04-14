import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FieldType } from '../interfaces/form-interfaces';

@Injectable({
  providedIn: 'root'
})
export class InputService {
  private apiUrl = environment.FormAPI+'/input'; // Assuming your backend API endpoint for inputs

  constructor(private http: HttpClient) { }

  getAllInputs(): Observable<FieldType[]> {
    return this.http.get<FieldType[]>(this.apiUrl);
  }
  getAllDeltedInputs(): Observable<FieldType[]> {
    return this.http.get<FieldType[]>(`${this.apiUrl}/deleted`);
  }

  addInput(inputData: FieldType): Observable<any> {
    return this.http.post<FieldType>(this.apiUrl, inputData);
  }

  softDeleteInput(id: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/soft-delete`, {});
  }
  
  restoreInput(id: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/restore`, {});
  }

  hardDeleteInput(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
