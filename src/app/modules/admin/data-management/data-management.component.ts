import { Component, ViewChild, OnInit, Renderer2, ElementRef, HostListener } from '@angular/core';
import { AdminService } from '../../../common/services/admin.service';
import { GridComponent, GridDataResult, PageChangeEvent } from '@progress/kendo-angular-grid';
import { process, State } from '@progress/kendo-data-query';
import { Workbook } from '@progress/kendo-angular-excel-export';
import { ProjectPlanService } from '../../../common/services/project-plan.service';
import { ToastService } from '../../../common/services/toast.service';
import { loadModules } from 'esri-loader';
import { environment } from '../../../../environments/environment.development';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';
import { HttpClient } from '@angular/common/http';


declare const bootstrap: any;

@Component({
  selector: 'app-data-management',
  templateUrl: './data-management.component.html',
  styleUrl: './data-management.component.scss'
})
export class DataManagementComponent {
  @ViewChild('grid') grid!: GridComponent;
  @ViewChild('differenceModal', { static: true }) differenceModal: ElementRef;

  public gridData: GridDataResult = { data: [], total: 0 };
  public data: any[] = [];
  public actionType: any[] = [
    { "action_id": 401, "action_name": "Pending" },
    { "action_id": 402, "action_name": "On-Hold" },
    { "action_id": 403, "action_name": "Reject" },
    { "action_id": 404, "action_name": "Approve" }
  ];
  public pageSize = 16;
  public skip = 0;
  user_type: any = localStorage.getItem("role_id");
  constructor(private projectPlanService: ProjectPlanService, private renderer: Renderer2, private el: ElementRef, public toastService: ToastService,
    private performanceDashboardService: PerformanceDashboardService, private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.get_data_management_details();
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

  private get_data_management_details(): void {
    let form_data = { "flag": "fetch", "user_id": localStorage.getItem('user_id') };
    this.projectPlanService.edit_feature_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        // this.data = data.data;
        // this.loadItems();
        this.data = data.data.map((item: any) => {
          return {
            ...item,
            layer_details: JSON.parse(item.layer_details)
          };
        });
        this.loadItems();
      }
    }, (error: any) => {
      console.error('Error fetching help support management details', error);
    });
  }

  old_value_data: any[] = [];
  new_value_data: any[] = [];
  column_value_arr: any[] = [];

  displayChanges(dataItem: any) {
    this.toggleDisplayChangesModal();

    this.old_value_data = [];
    this.new_value_data = [];
    this.column_value_arr = [];
    console.log(dataItem);

    let form_data = { "flag": "fetch_by_id", "id": dataItem.id };
    this.projectPlanService.edit_feature_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.old_value_data = JSON.parse(data.data[0].old_feature_data);
        this.new_value_data = JSON.parse(data.data[0].new_feature_data);
        for (var i = 0; i < Object.keys(JSON.parse(data.data[0].old_feature_data)).length; i++) {
          if (Object.keys(JSON.parse(data.data[0].old_feature_data))[i] != "OBJECTID") {
            this.column_value_arr.push(Object.keys(JSON.parse(data.data[0].old_feature_data))[i]);
          }
        }
      }
      else {
        this.toastService.show('Error', data.responseMessage, 'error');
      }
    }, (error: any) => {
      console.error('Error fetching help support management details', error);
    });


  }

  async toggleDisplayChangesModal(): Promise<void> {
    const modalToggled = await this.toggleModal(this.differenceModal);
    if (modalToggled[0]) {
      console.log('DisplayChanges modal Opened');
    } else {
      console.log('DisplayChanges modal closed');
    }
  }

  toggleModal(modalRef: ElementRef): [open: boolean, ele: any] {
    const modalElement: any = modalRef.nativeElement;
    const bsModal = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement, { backdrop: false, focus: false });
    const isModalVisible: boolean = modalElement.classList.contains('show');

    if (isModalVisible) {
      bsModal.hide();
    } else {
      this.collapseModals(modalRef);
      bsModal.show();
    }
    // Return the current visibility state of the modal
    return [!isModalVisible, modalElement];
  }

  collapseModals(activeModalRef: ElementRef): void {
    const allModals = [
      { modal: this.differenceModal, method: 'toggleDisplayChangesModal' },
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

  // public onSearch(event: any): void {
  //   const searchValue = event.target.value.trim().toLowerCase();
  //   const fields = ["objectid", "gis_layer_id", "status", "created_by"];
  //   const filters = fields.map(field => ({
  //     field,
  //     operator: 'contains',
  //     value: searchValue,
  //     ignoreCase: true
  //   }));
  //   const filter: any = {
  //     logic: 'or',
  //     filters
  //   };
  //   const filteredData = process(this.data, { filter: filter });
  //   this.gridData = {
  //     data: filteredData.data.slice(this.skip, this.skip + this.pageSize),
  //     total: filteredData.total
  //   };
  // }

  public onSearch(event: any): void {
    const searchValue = event.target.value.trim().toLowerCase();
    const fields = ["objectid", "gis_layer_id", "status", "created_by", "layer_name", "approval_status"];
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
    const processedData = this.data.map(item => {
      return {
        ...item,
        objectid: item.objectid?.toString() || '',
        gis_layer_id: item.gis_layer_id?.toString() || '',
        status: item.status?.toString() || '',
        created_by: item.created_by?.toString() || '',
        layer_name: item.layer_name?.toString() || '',
        approval_status: item.approval_status?.toString() || '',

      };
    });

    const filteredData = process(processedData, { filter });
    this.gridData = {
      data: filteredData.data,
      total: filteredData.total
    };
  }


  public change_approval_status(dataItem: any, event: any): void {
    if (dataItem != null && event != null && event.target.value) {

      let form_data: any = {
        "flag": "update",
        "id": dataItem.id,
        "status": event.target.value,
        "modify_by_user_id": localStorage.getItem("role_id")
      };

      var userRole: any = localStorage.getItem("role_id");

      if (userRole == 1 && event.target.value == "404") {
        var updated_feaure_attribute = {};

        for (var i = 0; i < Object.keys(JSON.parse(dataItem.old_feature_data)).length; i++) {

          // if (JSON.parse(dataItem.new_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]] !=
          //   JSON.parse(dataItem.old_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]]) {
          //   updated_feaure_attribute[Object.keys(JSON.parse(dataItem.old_feature_data))[i].toLowerCase()] =
          //     JSON.parse(dataItem.new_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]]
          // }
          if (JSON.parse(dataItem.new_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]] !=
          JSON.parse(dataItem.old_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]]) {
            if(JSON.parse(dataItem.new_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]] == ""){
                          updated_feaure_attribute[Object.keys(JSON.parse(dataItem.old_feature_data))[i].toLowerCase()] =
            null
            }
            else{
          updated_feaure_attribute[Object.keys(JSON.parse(dataItem.old_feature_data))[i].toLowerCase()] =
            JSON.parse(dataItem.new_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]]
            }
        }
        }
        var feature_id: any = JSON.parse(dataItem.old_feature_data)["OBJECTID"];
        updated_feaure_attribute["OBJECTID"] = parseInt(feature_id);           
        //let service_url = this.projectPlanService.getCurrentProjectServiceUrl();
        let service_url = dataItem.service_url;
        this.http.get(environment.serviceUrl + service_url+ '/MapServer/' + parseInt(dataItem.gis_layer_id) + "?f=json").subscribe(async (data: any) => {
          var final_attribute_array = {};          
          for (var j = 0; j < Object.keys(updated_feaure_attribute).length; j++) {
            for (var i = 0; i < data.fields.length; i++) {
              if (data.fields[i].alias.toUpperCase() ==
                Object.keys(updated_feaure_attribute)[j].toUpperCase()) {
                final_attribute_array[data.fields[i].name] = updated_feaure_attribute[Object.keys(updated_feaure_attribute)[j]];
              }
            }
          }          
          this.update_attribute_to_esri(final_attribute_array, dataItem.gis_layer_id, form_data, dataItem.service_url);
        },(error: any) => {
          this.toastService.show('Error', "Something Went Wrong", 'error');
        });


        //this.update_attribute_to_esri(updated_feaure_attribute, dataItem.gis_layer_id, form_data);


        // this.projectPlanService.edit_feature_management(form_data).subscribe((data: any) => {
        //   if (data.responseCode === 200) {
        //     this.get_data_management_details();
        //     if (event.target.value == "404") {

        //       var updated_feaure_attribute = {};
        //       var new_feature_data = JSON.parse(data.data[0].new_feature_data);

        //       // for(var i=0; i<Object.keys(new_feature_data).length; i++){
        //       //   updated_feaure_attribute[Object.keys(new_feature_data)[i].toLowerCase()] = new_feature_data[Object.keys(new_feature_data)[i]]
        //       // }

        //       var user_role: any = localStorage.getItem("role_id");
        //       if (user_role == 1) {

        //         for (var i = 0; i < Object.keys(JSON.parse(dataItem.old_feature_data)).length; i++) {

        //           if (JSON.parse(dataItem.new_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]] !=
        //             JSON.parse(dataItem.old_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]]) {
        //             updated_feaure_attribute[Object.keys(JSON.parse(dataItem.old_feature_data))[i].toLowerCase()] =
        //               JSON.parse(dataItem.new_feature_data)[Object.keys(JSON.parse(dataItem.old_feature_data))[i]]
        //           }

        //         }

        //         var feature_id: any = JSON.parse(dataItem.old_feature_data)["OBJECTID"];

        //         updated_feaure_attribute["OBJECTID"] = parseInt(feature_id);
        //         console.log(updated_feaure_attribute);

        //         this.update_attribute_to_esri(updated_feaure_attribute, dataItem.gis_layer_id);
        //       }
        //     }
        //     this.toastService.show('Success', data.responseMessage, 'success');
        //   }
        // }, (error: any) => {
        //   console.error('Error fetching help support management details', error);
        // });
      }

      else {
        this.projectPlanService.edit_feature_management(form_data).subscribe((data: any) => {
          if (data.responseCode === 200) {
            this.get_data_management_details();
            this.toastService.show('Success', data.responseMessage, 'success');
          }
        }, (error: any) => {
          console.error('Error fetching help support management details', error);
        });
      }

    }
  }

  async update_attribute_to_esri(feature_attribute: any, gis_id: any, updateToDBFormData: any ,service_url: any) {

    const [FeatureLayer] = await loadModules([
      "esri/layers/FeatureLayer"
    ]);

    const adaniLayer = new FeatureLayer({
      //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + parseInt(gis_id),
      //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
      url: environment.serviceUrl + service_url + '/MapServer/' + parseInt(gis_id),
      outFields: ["*"]
    });


    var form_data = new FormData();

    var updated_attribute: any = [{
      attributes: feature_attribute
    }]

    form_data.append("updates", JSON.stringify(updated_attribute));
    form_data.append("f", "pjson");

    //let current_project_site = localStorage.getItem('service_url');
    let current_project_site = service_url;
    let FeatureServerURL = environment.serviceUrl + current_project_site + '/FeatureServer/';
    this.http.post(FeatureServerURL + gis_id + '/applyEdits', form_data).subscribe((data: any) => {
      if (data.updateResults[0].success == true) {

        this.projectPlanService.edit_feature_management(updateToDBFormData).subscribe((data: any) => {
          if (data.responseCode === 200) {
            this.get_data_management_details();
          }
          this.toastService.show('Success', data.responseMessage, 'success');
        }, (error: any) => {
          console.error('Error fetching help support management details', error);
        });

        this.toastService.show('Success', "Layer Info Update SuccessFully", 'success');
      }
      else {
        this.toastService.show('Error', "Something Went Wrong", 'error');
      }
    },
    (error: any) => {
      console.error('Error applying edits', error);
      this.toastService.show('Error', "Error occurred while applying edits", 'error');
    });

    // const edits = {
    //   updateFeatures: [feature_attribute]
    // };
    // adaniLayer.applyEdits(edits);

  }

  public exportToPDF(): void {
    this.grid.saveAsPDF();
  }

  // public exportToExcel(): void {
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
          ],

          // rows: this.allData.map(dataItem => ({
          //   cells: [
          //     { value: dataItem.role_id, bold: true },
          //     { value: dataItem.role_name , bold: true },
          //     { value: dataItem.description , bold: true }
          //   ]
          // }))
          rows: [
            {
              cells: [
                { value: 'Object Id', bold: true },
                { value: 'GIS Layer Id', bold: true },
                { value: 'Layer Name', bold: true },
                { value: 'Status', bold: true },
                { value: 'Created By', bold: true }
              ],
            },
            ...this.data.map(dataItem => ({
              cells: [
                { value: dataItem.objectid },
                { value: dataItem.gis_layer_id },
                { value: dataItem.layer_name },
                { value: dataItem.status },
                { value: dataItem.created_by }
              ],
            })),
          ],
        }
      ]
    });

    workbook.toDataURL().then((dataUrl) => {
      const a = this.renderer.createElement('a');
      this.renderer.setAttribute(a, 'href', dataUrl);
      this.renderer.setAttribute(a, 'download', 'Data_Management.xlsx');
      a.click();
    });
  }

}
