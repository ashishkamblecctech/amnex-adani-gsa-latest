import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DepartmentFaqs, Question } from '../interfaces/faqs.inteface';


@Injectable({
    providedIn: 'root'
})
export class FaqsService {
    constructor(private http: HttpClient) { }
    getFaqs(): Observable<Question[]> {
        return this.http.get<Question[]>('assets/data/faqs.json');
    }
    getDepartmentFaqs(): Observable<DepartmentFaqs[]> {
        return this.http.get<DepartmentFaqs[]>('assets/data/department-faq.json');
    }
}
