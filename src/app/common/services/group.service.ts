import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
export interface Group {
    id: number;
    name: string;
    form_group_name: string;
    selected: boolean;
}


@Injectable({
    providedIn: 'root'
})
export class GroupService {
    private baseUrl = environment + '/api'; // Update the base URL to match your backend API endpoint

    constructor(private http: HttpClient) { }

    // Get all groups with pagination
    getAllGroups(page: number, limit: number): Observable<Group[]> {
        return this.http.get<Group[]>(`${this.baseUrl}/groups?page=${page}&limit=${limit}`);
    }

    // Get all groups filtered by name with pagination
    getGroupsByName(name: string, page: number, limit: number): Observable<Group[]> {
        return this.http.get<Group[]>(`${this.baseUrl}/groups/filter?name=${name}&page=${page}&limit=${limit}`);
    }

    // Add a new group
    addGroup(group: Group): Observable<Group> {
        return this.http.post<Group>(`${this.baseUrl}/groups`, group);
    }

    // Soft delete a group
    softDeleteGroup(id: number): Observable<Group> {
        return this.http.put<Group>(`${this.baseUrl}/groups/${id}/soft-delete`, {});
    }

    // Hard delete a group
    hardDeleteGroup(id: number): Observable<any> {
        return this.http.delete(`${this.baseUrl}/groups/${id}`);
    }
}
