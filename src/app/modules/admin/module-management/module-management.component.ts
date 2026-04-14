import { Component, HostListener } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { AdminService } from '../../../common/services/admin.service';
import { WorkspaceService } from '../../../common/services/workspace.service';
import { ToastService } from '../../../common/services/toast.service';
import { WorkspaceService1 } from '../../../common/services/workspace1.service';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';

@Component({
  selector: 'app-module-management',
  templateUrl: './module-management.component.html',
  styleUrl: './module-management.component.scss'
})
export class ModuleManagementComponent {
  employeeForm: FormGroup;
  employees: FormArray;
  // modules =
  //   [
  //     {
  //       "id": "1",
  //       "title": "Spatial MasterPlanning",
  //       "children": [
  //         {
  //           "id": "1-1",
  //           "title": "Planning Boundaries",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "1-2",
  //           "title": "Master Plan Zoning",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "1-3",
  //           "title": "Proposed Phasing",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "1-4",
  //           "title": "Proposed Business Units",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         }
  //       ]
  //     },
  //     {
  //       "id": "2",
  //       "title": "Land Management",
  //       "children": [
  //         {
  //           "id": "2-1",
  //           "title": "Procured Land",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "2-2",
  //           "title": "Non-Procured Land",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "2-3",
  //           "title": "Land Record Boundaries",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         }
  //       ]
  //     },
  //     {
  //       "id": "3",
  //       "title": "Business Assets",
  //       "children": [
  //         {
  //           "id": "3-1",
  //           "title": "Berth/Jetty",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "3-2",
  //           "title": "Cargo Yards",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "3-3",
  //           "title": "Container Freight Station",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "3-4",
  //           "title": "Breakwater",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "3-5",
  //           "title": "Port Water Limit Area",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "3-6",
  //           "title": "Port Equipments",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "3-7",
  //           "title": "Navigational AID",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "3-8",
  //           "title": "Amenities & Facilities",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         }
  //       ]
  //     },
  //     {
  //       "id": "4",
  //       "title": "Transportation and Connectivity",
  //       "children": [
  //         {
  //           "id": "4-1",
  //           "title": "Roads",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "4-2",
  //           "title": "Railway",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "4-3",
  //           "title": "Airport",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "4-4",
  //           "title": "Waterways",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         }
  //       ]
  //     },
  //     {
  //       "id": "5",
  //       "title": "Utility Network",
  //       "children": [
  //         {
  //           "id": "5-1",
  //           "title": "Electric",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "5-2",
  //           "title": "Water",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "5-3",
  //           "title": "Sewerage",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "5-4",
  //           "title": "Storm Water",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "5-5",
  //           "title": "Fire Fighting",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         }
  //       ]
  //     },
  //     {
  //       "id": "6",
  //       "title": "Social Infrastructure",
  //       "children": [
  //         {
  //           "id": "6-1",
  //           "title": "Residential",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "6-2",
  //           "title": "Health",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "6-3",
  //           "title": "Education",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "6-4",
  //           "title": "Institutional",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "6-5",
  //           "title": "Recreational",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         }
  //       ]
  //     },
  //     {
  //       "id": "7",
  //       "title": "Environment",
  //       "children": [
  //         {
  //           "id": "7-1",
  //           "title": "Contour Profiles",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "7-2",
  //           "title": "Natural Features",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "7-3",
  //           "title": "Coastal Regulation Zones",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "7-4",
  //           "title": "CRZ Categories",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "7-5",
  //           "title": "Disaster Information",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         }
  //       ]
  //     },
  //     {
  //       "id": "8",
  //       "title": "Surveillance and Security",
  //       "children": [
  //         {
  //           "id": "8-1",
  //           "title": "Surveillance",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         },
  //         {
  //           "id": "8-2",
  //           "title": "Security",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         }
  //       ]
  //     },
  //     {
  //       "id": "9",
  //       "title": "E-Governance",
  //       "children": [
  //         {
  //           "id": "9-1",
  //           "title": "NA",
  //           "viewerEnable": false,
  //           "deEnable": false
  //         }
  //       ]
  //     }
  //   ]

  modules: any[];

  employee_data: any;
  business_data: any;
  project_data: any;
  selected_module_arr: any[] = [];
  isviewerr: boolean = false;
  isEditor: boolean = false;

  constructor(private fb: FormBuilder, private adminservice: AdminService, private workspaceservice: WorkspaceService1, private toastService: ToastService,
    private performanceDashboardService: PerformanceDashboardService
  ) { }

  ngOnInit(): void {
    // this.employeeForm = this.fb.group({
    //   employees: this.fb.array([this.createEmployeeGroup()])
    // });

    this.get_all_modules();
    this.get_all_employee();

  }

  get_all_modules() {

    var form_data = {flag: "fetch_all", project_id: localStorage.getItem('project_id')};

    this.workspaceservice.get_all_modules(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.modules = data.data
      } else {
        this.toastService.show('Success', data.responseMessage, 'success');
      }
    }, (error: any) => {
    });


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
  get_all_employee() {

    this.adminservice.get_all_employee().subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.employee_data = data.data
      } else {
        this.toastService.show('Error', data.responseMessage, 'error');
      }
    }, (error: any) => {
    });

  }

  get_user_assign_business(event: any) {
    if (event.target.value != "") {

      var form_data = {
        user_id: event.target.value
      }

      this.workspaceservice.get_access_businesses_by_user(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.business_data = data.data 
          this.get_all_modules();
          this.isviewerr = false;
          this.isEditor = false;    
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      }, (error: any) => {
        console.log(error);
      });

    }


  }

  get_user_assign_project_location(event: any) {

    if (event.target.value != "") {

      var user_id: any = document.getElementById("employee_id");

      var form_data = { "business_id": event.target.value, "user_id": user_id.value };

      this.workspaceservice.get_access_project_or_location_by_user(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.project_data = data.data
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      }, (error: any) => {
      });

    }


  }

  get_all_module_by_user() {

    var user_id: any = document.getElementById("employee_id");
    var project_id: any = document.getElementById("project_id");
    var business_id: any = document.getElementById("business_id");

    var form_data = {
      flag: "fetch",
      user_id: user_id.value,
      project_id: project_id.value,
      business_id: business_id.value
    }

    this.workspaceservice.get_all_modules(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.modules = data.data;

        if(data.data[0].hasOwnProperty("viewerEnable")){          
          this.isEditor = true;
          this.isviewerr = false;          
        }
        else if(data.data[0].hasOwnProperty('deEnable')){
          this.isviewerr = true;
          this.isEditor = false;
        }

        for (var i = 0; i < data.data.length; i++) {

          for (var j = 0; j < data.data[i].children.length; j++) {

            if (data.data[i].children[j].deEnable == true) {
              this.selected_module_arr["my_layer_" + data.data[i].children[j].l1_layer_id] = data.data[i].children[j].l1_layer_id;
            }
            else if (data.data[i].children[j].viewerEnable == true) {
              this.selected_module_arr["my_layer_" + data.data[i].children[j].l1_layer_id] = data.data[i].children[j].l1_layer_id;
            }


          }

        }

        console.log(this.selected_module_arr);

      } else {
        this.toastService.show('Error', data.responseMessage, 'error');
      }
    }, (error: any) => {
    });


  }

  // Method to create an employee group
  createEmployeeGroup(): FormGroup {
    return this.fb.group({
      employeeId: [''],
      role: [''],
      business: [''],
      access: this.fb.group({
        planning: this.createAccessGroup(),
        land: this.createAccessGroup(),
        business: this.createAccessGroup(),
        transport: this.createAccessGroup(),
        utility: this.fb.group({
          selectAll: [false],
          electric: [false],
          telecommunication: [false],
          water: [false]
        }),
        social: this.createAccessGroup(),
        environment: this.createAccessGroup(),
        security: this.createAccessGroup(),
        eGovernance: this.createAccessGroup()
      })
    });
  }

  // Method to create an access group with default checkboxes
  createAccessGroup(): FormGroup {
    return this.fb.group({
      selectAll: [false],
      option1: [false],
      option2: [false],
      option3: [false]
    });
  }

  // Method to add a new employee to the form
  addEmployee(): void {
    this.employees = this.employeeForm.get('employees') as FormArray;
    this.employees.push(this.createEmployeeGroup());
  }

  // Method to remove an employee from the form
  removeEmployee(index: number): void {
    this.employees = this.employeeForm.get('employees') as FormArray;
    if (this.employees.length > 1) {
      this.employees.removeAt(index);
    }
  }

  // Optionally: Method to handle checkbox logic for select all
  toggleSelectAll(sectionName: string, employeeIndex: number) {
    const employee = this.employees.at(employeeIndex) as FormGroup;
    const section = employee.get(`access.${sectionName}`) as FormGroup;
    const selectAll = section.get('selectAll').value;

    Object.keys(section.controls).forEach(key => {
      if (key !== 'selectAll') {
        section.get(key).setValue(selectAll);
      }
    });
  }

  onSubmit() {
    console.log(this.employeeForm.value);
  }
  toggleAllViewer(isChecked: any): void {
    const isCheck = isChecked.target.checked
    this.modules.forEach((module) => {
      module.children.forEach((child: any) => {
        child.viewerEnable = isCheck;
      });
    });

    if(isCheck){

      for(var i=0; i<this.modules.length; i++){
        for(var j=0; j<this.modules[i].children.length; j++){
          this.modules[i].children[j].viewerEnable = isCheck;
          this.selected_module_arr["my_layer_" + this.modules[i].children[j].l1_layer_id] = this.modules[i].children[j].l1_layer_id;
        }
      }

    }
    else{
      
      for(var i=0; i<this.modules.length; i++){
        for(var j=0; j<this.modules[i].children.length; j++){
          this.modules[i].children[j].viewerEnable = isCheck;
          delete this.selected_module_arr["my_layer_" + this.modules[i].children[j].l1_layer_id];
        }
      }
    }

  }

  toggleAllDE(isChecked: any): void {

    console.log('Old'  , this.selected_module_arr);

    const isCheck = isChecked.target.checked
    this.modules.forEach((module) => {
      module.children.forEach((child: any) => {
        child.deEnable = isCheck;
      });
    });

    if(isCheck){

      for(var i=0; i<this.modules.length; i++){
        for(var j=0; j<this.modules[i].children.length; j++){
          this.modules[i].children[j].deEnable = isCheck;
          this.selected_module_arr["my_layer_" + this.modules[i].children[j].l1_layer_id] = this.modules[i].children[j].l1_layer_id;
        }
      }

    }
    else{
      
      for(var i=0; i<this.modules.length; i++){
        for(var j=0; j<this.modules[i].children.length; j++){
          this.modules[i].children[j].deEnable = isCheck;
          delete this.selected_module_arr["my_layer_" + this.modules[i].children[j].l1_layer_id];
        }
      }
      

    }

    console.log('New'  , this.selected_module_arr);

  }
  toggleAll(item: any, property: string, isChecked: any): void {
    const isCheck = isChecked.target.checked
    // item.children.forEach((child: any) => {
    //   child[property] = isCheck;
    // });
    if (isCheck) {


      for (var i = 0; i < item.children.length; i++) {
        item.children[i][property] = isCheck;
        this.selected_module_arr["my_layer_" + item.children[i].l1_layer_id] = item.children[i].l1_layer_id;
      }
    }
    else {
      for (var i = 0; i < item.children.length; i++) {
        item.children[i][property] = isCheck;
        delete this.selected_module_arr["my_layer_" + item.children[i].l1_layer_id];
      }



    }

    console.log(this.selected_module_arr);

  }

  check_uncheck_module(event: any, item: any) {

    if (event.target.checked) {
      this.selected_module_arr["my_layer_" + item.l1_layer_id] = item.l1_layer_id;
    }
    else {
      delete this.selected_module_arr["my_layer_" + item.l1_layer_id];
    }

    console.log(this.selected_module_arr);

  }

  save_selected_module() {

    var user_id: any = document.getElementById("employee_id");
    var project_id: any = document.getElementById("project_id");
    var business_id: any = document.getElementById("business_id");

    var layer_arr: any[] = [];

    for (var i = 0; i < Object.keys(this.selected_module_arr).length; i++) {

      layer_arr.push({
        l1_layer_id: this.selected_module_arr[Object.keys(this.selected_module_arr)[i]]
      });

    }

    console.log(layer_arr);

    var form_data = {
      flag: "update",
      user_id: user_id.value,
      project_id: project_id.value,
      business_id: business_id.value,
      layer_id: layer_arr
    }

    console.log(form_data);

    this.workspaceservice.get_all_modules(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.toastService.show('Save Successfully', data.responseMessage, 'success');

      } else {
        this.toastService.show('Error', data.responseMessage, 'error');
      }
    }, (error: any) => {
    });


  }

}
