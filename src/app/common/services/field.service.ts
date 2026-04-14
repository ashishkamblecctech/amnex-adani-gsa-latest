import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class FieldService {
    private apiUrl = environment.FormAPI + '/field'; // Assuming your backend API endpoint for fields

    constructor(private http: HttpClient) { }

    getAllFields(): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl);
    }

    getAllSoftDeletedFields(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/soft-deleted`);
    }

    addField(fieldData: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, fieldData);
    }

    updateField(fieldData: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${fieldData.id}`, fieldData);
    }

    softDeleteField(id: number): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${id}/soft-delete`, {});
    }

    restoreField(id: number): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${id}/restore`, {});
    }

    hardDeleteField(id: number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`);
    }
}
