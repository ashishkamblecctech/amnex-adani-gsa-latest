import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../guards/auth.service';
import { Router } from '@angular/router';
import { DashboardService } from '../../../common/services/dashboard.service';
import { LoginService } from '../../../common/services/login.service';
import { WorkspaceService } from '../../../common/services/workspace.service';
import { DevelopmentService } from '../../../common/services/development.service';
import { ToastService } from '../../../common/services/toast.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {

  registerForm: FormGroup;
  businesses = [];
  locations = [];
  projects = [];
  selectedProject:any='';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private workspaceService: WorkspaceService,
    private loginService: LoginService,
    private DS: DevelopmentService,
    private toastService: ToastService
  ) {
    this.registerForm = this.fb.group({
      email_id: ['', [Validators.required, Validators.email]],
      emp_id: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(12),Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&+=!])(?!.*\s).{12,}$/)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(12)]],
      user_type: ['', Validators.required],
      business_type: ['', Validators.required],
      location_type: ['', Validators.required],
      //terms: [false, Validators.requiredTrue]
    }, { validator: this.passwordMatchValidator });

 
  }

  ngOnInit(): void {
    this.get_all_businesses();
  }
  ngAfterViewInit(): void {
    this.DS.initializeTooltips();
  }

  passwordMatchValidator(frm: FormGroup) {
    return frm.get('password')?.value === frm.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  onSubmit() {

    if (this.registerForm.controls['password'].value != this.registerForm.controls['confirmPassword'].value) {
      this.registerForm.controls['confirmPassword'].setErrors({ invalid: true });
      this.toastService.show('Error' , 'Confirm Password Does not Match' , 'error');
      return
    }
    else{
    if (this.registerForm.valid) {
      this.registerForm.value['flag'] = 'create';      
      this.registerForm.value['first_name'] = 'Adani';
      this.registerForm.value['last_name'] = 'User';
      //let businesses = [];
      //businesses.push({'business_id': this.registerForm.controls['business_type'].value})

      let location_project_name = [];
      location_project_name.push({ 'location_id': this.registerForm.controls['location_type'].value })
      this.registerForm.value['business_id'] = this.registerForm.controls['business_type'].value;
      //this.registerForm.value['projectLocation'] = location_project_name;

      this.loginService.registration(this.registerForm.value).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show('Success', data.responseMessage, 'success');
          this.router.navigate(['/auth/login']);
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      }, (error: any) => {
      })
    } else {

    }
  }
  }


  get_all_businesses() {
    this.workspaceService.get_all_businesses().subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.businesses = data.data;
      }
    }, (error: any) => {
    })
  }

  onBusinessChanges(event: any) {
    if (event.target.value != null) {
      this.projects = [];
      let data = { "business_id": event.target.value };
      this.workspaceService.get_project_by_location(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.projects = data.data;
        }
      }, (error: any) => {
      })
    }
  }

  onChangeProject(event:any){
    if (event.target.value != null) {
      const selectedProjectId = event.target.value;
      const selectedProject = this.projects.find(project => project.project_id == selectedProjectId);
      if (selectedProject) {
        this.selectedProject = selectedProject.project_name;
        console.log("Selected Project Name:", this.selectedProject);
      }
    }
  }


  
form!: FormGroup;

selectedBusinesses: number[] = [];
selectedLocations: number[] = [];

allBusinessSelected = false;
isBusinessIndeterminate = false;

allLocationSelected = false;
isLocationIndeterminate = false;

// businesses = [
//   { business_id: 1, business_name: 'Retail' },
//   { business_id: 2, business_name: 'Manufacturing' },
//   { business_id: 3, business_name: 'IT Services' },
//   { business_id: 4, business_name: 'Healthcare' }
// ];

// locations = [
//   { location_id: 1, location_name: 'Vizhinjam Port' },
//   { location_id: 2, location_name: 'Mundra Port' },
//   { location_id: 3, location_name: 'Mormugao Terminal' },
//   { location_id: 4, location_name: 'Kattupalli Port' },
//   { location_id: 5, location_name: 'Dhamra Port' },
//   { location_id: 6, location_name: 'Gangavaram Port' },
//   { location_id: 7, location_name: 'Karaikal Port' },
//   { location_id: 8, location_name: 'Tuna Terminal' },
//   { location_id: 9, location_name: 'Hazira Port' },
//   { location_id: 10, location_name: 'Dahej Port' },
//   { location_id: 11, location_name: 'Ennore Terminal' },
//   { location_id: 12, location_name: 'Krishnapatnam Port' },
//   { location_id: 13, location_name: 'Dighi Port' }
// ];

toggleSelectAllBusiness(event: Event) {
  if (!this.registerForm) return;
  const checked = (event.target as HTMLInputElement).checked;
  this.selectedBusinesses = this.toggleSelectAllGeneric(
    checked,
    this.businesses,
    'business_id',
    this.selectedBusinesses,
    'business_name'
  );

  const state = this.onSelectionChangeGeneric(this.selectedBusinesses, this.businesses.length);
  this.allBusinessSelected = state.allSelected;
  this.isBusinessIndeterminate = state.isIndeterminate;

  this.registerForm.patchValue({ business_type: this.selectedBusinesses });

  this.locations = [];
  let data = { "business_id": this.selectedBusinesses };
  this.workspaceService.get_project_by_location_by_business(data).subscribe((data: any) => {
    if (data.responseCode === 200) {
      this.locations = data.data;
    }
  }, (error: any) => {
  })
}

toggleSelectAllLocations(event: Event) {
  if (!this.registerForm) return;
  const checked = (event.target as HTMLInputElement).checked;
  this.selectedLocations = this.toggleSelectAllGeneric(
    checked,
    this.locations,
    'location_id',
    this.selectedLocations,
    'location_name'
  );

  const state = this.onSelectionChangeGeneric(this.selectedLocations, this.locations.length);
  this.allLocationSelected = state.allSelected;
  this.isLocationIndeterminate = state.isIndeterminate;

  this.registerForm.patchValue({ location_type: this.selectedLocations });
}

onBusinessChange() {
  const state = this.onSelectionChangeGeneric(this.selectedBusinesses, this.businesses.length);
  this.allBusinessSelected = state.allSelected;
  this.isBusinessIndeterminate = state.isIndeterminate;

  this.locations = [];
  let data = { "business_id": this.selectedBusinesses };
  this.workspaceService.get_project_by_location_by_business(data).subscribe((data: any) => {
    if (data.responseCode === 200) {
      this.locations = data.data;
    }
  }, (error: any) => {
  })
}

onLocationChange() {
  const state = this.onSelectionChangeGeneric(this.selectedLocations, this.locations.length);
  this.allLocationSelected = state.allSelected;
  this.isLocationIndeterminate = state.isIndeterminate;
}


  tagMapper = (tags: any[]): any[] => {
    if (!tags) return [];
  
    const total = this.businesses.length;
  
    if (tags.length === total) {
      return [{ business_name: `All Selected (${total})`, business_id: 'all' }];
    }
  
    if (tags.length > 1) {
      return [
        tags[0],
        { business_name: `+${tags.length - 1} more`, business_id: 'summary' }
      ];
    }
  
    return tags;
  };


  locationTagMapper = (tags: any[]): any[] => {
    if (!tags) return [];
  
    const total = this.locations.length;
  
    if (tags.length === total) {
      return [{ location_name: `All Selected (${total})`, location_id: 'all' }];
    }
  
    if (tags.length > 1) {
      return [
        tags[0],
        { location_name: `+${tags.length - 1} more`, location_id: 'summary' }
      ];
    }
  
    return tags;
  };

  getSelectedLocationNames(): string {
    return this.selectedLocations
      .map(id => this.locations.find(l => l.location_id === id)?.location_name)
      .filter(name => !!name) 
      .join(', ');
  }

  toggleSelectAllGeneric(
    checked: boolean,
    items: any[],
    idField: string,
    _selected: any[],
    _nameField: string
  ): any[] {
    return checked ? items.map(item => item[idField]) : [];
  }

  onSelectionChangeGeneric(selected: any[], total: number) {
    return {
      allSelected: selected.length === total,
      isIndeterminate: selected.length > 0 && selected.length < total
    };
  }

}
