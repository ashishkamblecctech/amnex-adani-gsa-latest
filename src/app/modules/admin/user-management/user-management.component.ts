import { Component, ElementRef, OnInit, HostListener, ViewChild, AfterViewInit, Renderer2 } from '@angular/core';
import { AdminService } from '../../../common/services/admin.service';
import { State, filterBy } from '@progress/kendo-data-query';
import { GridComponent, GridDataResult, PageChangeEvent } from '@progress/kendo-angular-grid';
import { process } from '@progress/kendo-data-query';
import { Workbook } from '@progress/kendo-angular-excel-export';
import { ToastService } from '../../../common/services/toast.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { WorkspaceService } from '../../../common/services/workspace.service';
import { LoginService } from '../../../common/services/login.service';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';

declare const bootstrap: any;

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.scss'
})
export class UserManagementComponent implements OnInit {

  @ViewChild('grid') grid!: GridComponent;
  @ViewChild('remarksModal', { static: true }) remarksModal: ElementRef;

  //public gridData: any[] = [];
  
  public gridData: GridDataResult;

  public actionType: any[] = [{ "action_id": 201, "action_name": "Approve" }, { "action_id": 202, "action_name": "Reject" }, { "action_id": 203, "action_name": "Delete" }, { "action_id": 204, "action_name": "On-hold" }]

  public fields: string[] = [];
  private data: any[] = [];
  addUserForm: FormGroup;
  public pageSize = 16;
  public skip = 0;
  remarks_value: any;  
  approvalRemarksForm = new FormGroup({
    remarks: new FormControl('' , [Validators.required])
  });

  user_type: any =localStorage.getItem("role_id");

  constructor(private adminService: AdminService, 
              private fb: FormBuilder,
              private toastService: ToastService, 
              private workspaceService: WorkspaceService,
              private loginService: LoginService,
              private performanceDashboardService: PerformanceDashboardService,
              private renderer: Renderer2) {
                this.addUserForm = this.fb.group({
                  email_id: ['', [Validators.required, Validators.email]],
                  emp_id: ['', [Validators.required, Validators.max(99999999), Validators.min(0)]],
                  password: ['', [Validators.required, Validators.minLength(12),Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&+=!])(?!.*\s).{12,}$/)]],
                  confirmPassword: ['', [Validators.required, Validators.minLength(12)]],
                  user_type: ['', Validators.required],
                  business_type: ['', Validators.required],
                  location_type: ['', Validators.required],
                  //terms: [false, Validators.requiredTrue]
                }, { validator: this.passwordMatchValidator });
               }



  ngOnInit(): void {
    this.get_user_access_management_details();
    this.get_all_businesses();
  }

  @HostListener('window:beforeunload')
  pageWiseDropOff() {
    var form_data = {
      flag: "insert",
      page_name: "Admin Module",
      page_url: window.location.pathname
    }
    this.performanceDashboardService.page_wise_drop_count(form_data).subscribe((data: any) => {
    });
  }

  passwordMatchValidator(frm: FormGroup) {
    return frm.get('password')?.value === frm.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  public pageChange(event: PageChangeEvent): void {
    this.skip = event.skip;
    this.pageSize = event.take;
    this.loadItems();
  }

  private loadItems(): void {
    this.gridData = {
      data: this.data.slice(this.skip, this.skip + this.pageSize),
      total: this.data.length,
    };
  }


  get_user_access_management_details() {
    let user_id = localStorage.getItem("user_id");
    if (user_id != null && user_id != '') {
      let data = { "flag": "fetch", "user_id": user_id };
      this.adminService.get_user_access_management_data(data).subscribe((data: any) => {
        if (data.responseCode === 200) {

          this.data = data.data
          this.loadItems();
        }
      }, (error: any) => {

      });
    }
  }


  onSearch(event: any): void {
    const searchValue = event.target.value.trim().toLowerCase();

    const fields = ["name", "role_name", "email_id", "employee_id", "business_name", "project_sites", "approval_status"];

    const filters = fields.map(field => ({
      field,
      operator: 'contains',
      value: searchValue,
      ignoreCase: true
    }));

    const filter: any = {
      logic: 'or',
      filters
    };

    const filteredData = process(this.data, { filter: filter });
    this.gridData = {
      data: filteredData.data,
      total: filteredData.total
    };
  }

  user_details_dataItem: any;
  user_details_event: any;

  approval_status(dataItem: any, event: any) {
    this.approvalRemarksForm.reset();
    if (dataItem != null && event != null) {
      var remarks;
      if (event.target.value == "201") {
        remarks = 'approved';
        this.remarks_value = 'Approved'
      }
      else if (event.target.value == "202") {
        remarks = "reject";
        this.remarks_value = 'Reject'
      }
      else if (event.target.value == "203") {
        remarks = "delete";
        this.remarks_value = 'Delete'
      }
      else if (event.target.value == "204") {
        remarks = "on-hold";
        this.remarks_value = 'On-Hold'
      }
      this.toggleremarksModal();

      // let form_data = {
      //   "flag": "user_approval_status",
      //   "approval_status": event.target.value,
      //   "remarks": remarks,
      //   "id": dataItem.id,
      //   "role_id": dataItem.role_id,
      //   "modify_by": localStorage.getItem("user_id")
      // }
      // this.adminService.get_user_access_management_data(form_data).subscribe((data: any) => {
      //   if (data.responseCode === 200) {
      //     this.toastService.show('Success', data.responseMessage, 'success');
      //     this.get_user_access_management_details();
      //   }
      // }, (error: any) => {

      // });
      this.user_details_dataItem = dataItem;
      this.user_details_event = event;

    }
  }

  update_user_approval_status(dataItem: any, event: any){

      let form_data = {
        "flag": "user_approval_status",
        "approval_status": event.target.value,
        "remarks": this.approvalRemarksForm.controls?.['remarks'].value,
        "id": dataItem.id,
        "project_id": dataItem.project_id,
        "role_id": dataItem.role_id,
        "name": dataItem.name,
        "user_id": localStorage.getItem("user_id"),
        "modify_by": localStorage.getItem("role_id"),
        "user_id_of_status_changed": dataItem.user_id
      }
      this.adminService.get_user_access_management_data(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show('Success', data.responseMessage, 'success');
          if(event.target.value == "201"){
          this.toastService.show('Info', data.moduleMsg, 'info');
          }
          this.get_user_access_management_details();
          this.toggleremarksModal();
        }
      }, (error: any) => {

      });


  }

  public exportToPDF() {
    this.grid.saveAsPDF();
  }

  // public exportToExcel() {
  //   this.grid.saveAsExcel();
  // }
  public exportToExcel(): void {

    const workbook = new Workbook({
      sheets: [
        {
          columns: [
            { autoWidth: true },
            { autoWidth: true },
            { autoWidth: true },
            { autoWidth: true },
            { autoWidth: true },
            { autoWidth: true },
            { autoWidth: true },
            { autoWidth: true },
          ],
          rows: [
            {
              cells: [
                { value: 'Sr No', bold: true },
                { value: 'User Name', bold: true },
                { value: 'Role name', bold: true },
                { value: 'Email Id', bold: true },
                { value: 'Employee Id', bold: true },
                { value: 'Business Name', bold: true },
                { value: 'Project Sites', bold: true },
                { value: 'Approval Status', bold: true },
              ],
            },
            ...this.data.map(dataItem => ({
              cells: [
                { value: dataItem.sr_no },
                { value: dataItem.name },
                { value: dataItem.role_name },
                { value: dataItem.email_id },
                { value: dataItem.employee_id },
                { value: dataItem.business_name },
                { value: dataItem.project_sites },
                { value: dataItem.approval_status }
              ],
            })),
          ],
        }
      ]
    });

    workbook.toDataURL().then((dataUrl) => {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'User.xlsx';
      a.click();
    });
  }

  async toggleremarksModal(): Promise<void> {
    const modalToggled = await this.toggleModal(this.remarksModal, this.toolsBtn);
    if (modalToggled[0]) {
      console.log('Tools modal Opened');
    } else {
      console.log('Tools modal closed');
    }
  }

  @ViewChild('toolsBtn', { static: true }) toolsBtn: ElementRef;

  
  collapseModals(activeModalRef: ElementRef): void {
    const allModals = [
      { modal: this.remarksModal, method: 'toggleremarksModal' }
    ];

    allModals.forEach(({ modal, method }) => {
      if (modal !== activeModalRef) {
        const modalElement = modal.nativeElement;
        if (modalElement.classList.contains('show')) {
          this[method]();
        }
      }
    });
  }

  toggleModal(modalRef: ElementRef, buttonRef: ElementRef): [open: boolean, ele: any] {
    const modalElement: any = modalRef.nativeElement;
    const buttonElement = buttonRef.nativeElement;
    const bsModal = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement, { backdrop: true, focus: false });
    const isModalVisible: boolean = modalElement.classList.contains('show');

    if (isModalVisible) {
      bsModal.hide();
    } else {
      this.collapseModals(modalRef);
      bsModal.show();
    }

    // Update button style based on modal visibility
    if (isModalVisible) {
      this.renderer.removeClass(buttonElement, 'btn-harvest-gold');
      this.renderer.removeClass(buttonElement, 'text-white');
      this.renderer.addClass(buttonElement, 'bg-lighter');
      this.renderer.addClass(buttonElement, 'bg-opacity-25');
      this.renderer.addClass(buttonElement, 'btn-lighter');
    } else {
      this.renderer.removeClass(buttonElement, 'btn-lighter');
      this.renderer.removeClass(buttonElement, 'bg-lighter');
      this.renderer.removeClass(buttonElement, 'bg-opacity-25');
      this.renderer.addClass(buttonElement, 'btn-harvest-gold');
      this.renderer.addClass(buttonElement, 'text-white');
    }

    // Return the current visibility state of the modal
    return [!isModalVisible, modalElement];
  }

  addUserModal() {
      const addStatutoryModal = new bootstrap.Modal(document.getElementById('addUserModal'), { backdrop: 'static', focus: true, keyboard: false });
      addStatutoryModal._element.addEventListener('hide.bs.modal', () => { });
      addStatutoryModal._element.addEventListener('hidden.bs.modal', () => {
        addStatutoryModal && addStatutoryModal.dispose();
        this.addUserForm.reset();
      });
      addStatutoryModal._element.addEventListener('show.bs.modal', () => {
        this.addUserForm.reset();
      });
      addStatutoryModal._element.addEventListener('shown.bs.modal', () => {
        const resizeEvent = new Event('resize');
        window.dispatchEvent(resizeEvent);
      });
      addStatutoryModal.show();
      return false;
    }

    businesses = [];
    projects = [];
    
    get_all_businesses() {
      this.workspaceService.get_all_businesses().subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.businesses = data.data;
        }
      }, (error: any) => {
      })
    }

    /*
    onBusinessChange(event: any) {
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
    }*/

    selectedBusinesses: number[] = [];
    selectedLocations: number[] = [];

    allBusinessSelected = false;
    isBusinessIndeterminate = false;

    allLocationSelected = false;
    isLocationIndeterminate = false;

    locations = [];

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

    toggleSelectAllBusiness(event: Event) {
      if (!this.addUserForm) return;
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

      this.addUserForm.patchValue({ business_type: this.selectedBusinesses });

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
      if (!this.addUserForm) return;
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

      this.addUserForm.patchValue({ location_type: this.selectedLocations });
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

    onSubmit() {
      if (this.addUserForm.valid) {
        if (this.addUserForm.controls['password'].value != this.addUserForm.controls['confirmPassword'].value) {
          this.addUserForm.controls['confirmPassword'].setErrors({ invalid: true });
          return
        }
        this.addUserForm.value['flag'] = 'create_usermangmnt';      
        this.addUserForm.value['first_name'] = 'Adani';
        this.addUserForm.value['last_name'] = 'User';
        this.addUserForm.value['created_by'] = localStorage.getItem("role_id");
        //let businesses = [];
        //businesses.push({'business_id': this.registerForm.controls['business_type'].value})
  
        let location_project_name = [];
        location_project_name.push({ 'location_id': this.addUserForm.controls['location_type'].value })
        this.addUserForm.value['business_id'] = this.addUserForm.controls['business_type'].value;
        //this.addUserForm.value['projectLocation'] = location_project_name;
  
        this.loginService.registration(this.addUserForm.value).subscribe((data: any) => {
          if (data.responseCode === 200) {
            this.toastService.show('Success', data.responseMessage, 'success');
            this.get_user_access_management_details();
            //this.router.navigate(['/auth/login']);
            var addUserDocument: any = document.getElementById("closeAddUser");
            addUserDocument.click();            
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
          }
        }, (error: any) => {
        })
      } else {
  
      }
    }


}
