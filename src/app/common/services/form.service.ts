import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FormDataStructure, Field } from '../interfaces/form-interfaces';
import { FormBuilder, FormGroup, Validators, FormControl, ValidatorFn } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class FormService {

  constructor(private http: HttpClient, private fb: FormBuilder) {

  }

  getFormData(): Observable<FormDataStructure[]> {
    return this.http.get<FormDataStructure[]>('assets/data/form-data.json');
  }
  
  async createDynamicForm(formData: FormDataStructure[]): Promise<FormGroup> {
    const dynamicForm = new FormGroup({});
    formData.forEach((category, i) => {
      if (category.selected) {
        const fieldGroupName = category.formGroupName;
        const fieldGroup = this.fb.group({});
        category.fields.forEach(async (field, j) => {
          const controlName = field.formControlName;
          const validators = this.mapValidators(field.validators);
          const control = new FormControl(field.value || '', validators);
          fieldGroup.addControl(controlName, control);
          dynamicForm.addControl(fieldGroupName, this.fb.array([fieldGroup]));
          if (field.api && !field.dependency) {
            try {
              const data = await this.http.get<any[]>(field.api).toPromise();
              field.dataList = data.map(item => ({ id: item.id, name: item.name }));
              control.setValue('');
              control.reset();
              control.markAsUntouched();
            } catch (error) {
              console.error('Error fetching data:', error);
            }
          }
          if (field.dependency) {
            fieldGroup.get(field.dependency).valueChanges.subscribe(async (v) => {
              try {
                field.dataList = [];
                if (v) {
                  const data = await this.http.get<any[]>(field.api).toPromise();
                  const filteredData = data[v] || []
                  field.dataList = filteredData.map(item => ({ id: item.id, name: item.name }));
                }
                control.setValue('');
                control.reset();
              } catch (error) {
                console.error('Error fetching data:', error);
              }
            });
          }
        });
      }
    });
    return dynamicForm;
  }

  mapValidators(validators: string[] = []): ValidatorFn[] {
    return validators.map(validator => {
      if (validator === 'required') {
        return Validators.required;
      } else if (validator.startsWith('pattern(') && validator.endsWith(')')) {
        const pattern = validator.substring(8, validator.length - 2);
        return Validators.pattern(pattern);
      } else if (validator === 'email') {
        return Validators.email;
      } else {
        return null;
      }
    }).filter(validator => validator !== null) as ValidatorFn[];
  }
}
