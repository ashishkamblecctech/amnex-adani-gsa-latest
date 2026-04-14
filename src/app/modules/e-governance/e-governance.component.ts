import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PlatformService } from '../../common/services/platform.service';
import { ProjectPlanService } from '../../common/services/project-plan.service';
import { GridComponent, GridDataResult, PageChangeEvent } from '@progress/kendo-angular-grid';
import { ToastService } from '../../common/services/toast.service';
import { process } from '@progress/kendo-data-query';
import { LoaderService } from '../../common/services/loader';
import { Workbook } from '@progress/kendo-angular-excel-export';
import { environment } from '../../../environments/environment.development';
import { PerformanceDashboardService } from '../../common/services/performance-dashboard.service';
import { asBuiltData } from './as-built.data';

declare const bootstrap: any;
@Component({
  selector: 'app-e-governance',
  templateUrl: './e-governance.component.html',
  styleUrls: ['./e-governance.component.scss']
})
export class EGovernanceComponent implements OnInit {
  activeTab: string = 'contract'; // Set default tab as 'contract'
  addStatutoryForm: FormGroup;
  addContractForm: FormGroup;
  filterContractForm: FormGroup;
  filterStatutoryForm: FormGroup;

  @ViewChild('contractgrid') contractgrid!: GridComponent;
  @ViewChild('contractgridVersion') contractgridVersion!: GridComponent;
  @ViewChild('statutorygrid') statutorygrid!: GridComponent;
  @ViewChild('statutorygridVersion') statutorygridVersion!: GridComponent;

  public contractGridData: GridDataResult;
  public contractGridDataVersion: GridDataResult;
  public statutoryGridData: GridDataResult;
  public statutoryGridDataVersion: GridDataResult;

  public pageSizeContract = 5;
  public pageSizeContractVersion = 5;
  public skipContract = 0;
  public skipContractVersion = 0;

  public pageSizeStatutory = 5;
  public skipStatutory = 0;
  public pageSizeStatutoryVersion = 5;
  public skipStatutoryVersion = 0;

  private contractData: any[] = [];
  private contractDataVersion: any[] = [];
  private statutoryData: any[] = [];
  private statutoryDataVersion: any[] = [];

  contractAttachmentFile: File;
  statutoryAttachmentFile: File;
  role_id: any = localStorage.getItem("role_id");
  project_id: any = localStorage.getItem("project_id");

  constructor(
    private fb: FormBuilder,
    private platformService: PlatformService,
    private projectPlanService: ProjectPlanService,
    public toastService: ToastService,
    private loderService: LoaderService,
    private performanceDashboardService: PerformanceDashboardService
  ) {
    const today = new Date().toISOString().substring(0, 10);
    this.addStatutoryForm = this.fb.group({
      sr_no: ['', Validators.required],
      document_name: ['', Validators.required],
      authority: ['', Validators.required],
      category: ['', Validators.required],
      document_type: ['', Validators.required],
      document_date: ['', Validators.required],      
      spoc_name: ['', Validators.required],
      //spoc_department: ['', Validators.required],
      spoc_email: ['', [Validators.required, Validators.email]],
      document_description: ['', Validators.required],
      attachment: [''], // Validators.required
      remarks: ['']
    });
    this.addContractForm = this.fb.group({
      sr_no: ['' , Validators.required],
      document_name: ['' ,Validators.required],
      authority: ['', Validators.required],
      category: ['' ,Validators.required],
      document_type: ['' , Validators.required],
      document_date: ['' , Validators.required],      
      spoc_name: ['' , Validators.required],
      spoc_department: ['' , Validators.required],
      document_description: ['', Validators.required],
      spoc_email: ['' , [Validators.required, Validators.email]],
      attachment: [''], // Validators.required
      remarks: ['']
    });

    this.filterContractForm = this.fb.group({
      category: [''],
      document_type: ['']
    })

    this.filterStatutoryForm = this.fb.group({
      category: [''],
      document_type: ['']
    })
  }
  ngOnInit(): void {    
    this.fetch_project_site();
    this.fetch_egovernance_contract();
    this.fetch_egovernance_statutory();
  }

  @HostListener('window:beforeunload')
  pageWiseDropOff() {
    var form_data = {
      flag: "insert"
    }
    this.performanceDashboardService.page_wise_drop_count(form_data).subscribe((data: any) => {
    });
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  addStatutoryDialog() {
    if (this.platformService.isBrowser()) {
      const addStatutoryModal = new bootstrap.Modal(document.getElementById('addStatutoryModal'), { backdrop: 'static', focus: true, keyboard: false });
      addStatutoryModal._element.addEventListener('hide.bs.modal', () => { });
      addStatutoryModal._element.addEventListener('hidden.bs.modal', () => {
        addStatutoryModal && addStatutoryModal.dispose();
        this.addStatutoryForm.reset();
      });
      addStatutoryModal._element.addEventListener('show.bs.modal', () => {
        this.addStatutoryForm.reset();
      });
      addStatutoryModal._element.addEventListener('shown.bs.modal', () => {
        const resizeEvent = new Event('resize');
        window.dispatchEvent(resizeEvent);
      });
      addStatutoryModal.show();
    }
    return false;
  }
  onStatutorySubmit() {
    if (this.addStatutoryForm.valid) {
      const date = new Date();
      var month;
      if(date.getMonth() != 12){
       month = (date.getMonth() + 1);
      }
      else{
        month = 1;
      }
      var upload_date_current = date.getFullYear() + '-' +  month + '-' + date.getDate();
      console.log(this.addStatutoryForm.value);
      // Handle form submission logic here

      this.addStatutoryForm.value['flag'] = 'create';
      this.addStatutoryForm.value['user_id'] = localStorage.getItem('user_id');
      this.addStatutoryForm.value['project_id'] = this.project_id;
      this.addStatutoryForm.value['upload_date'] = upload_date_current;
      //this.addContractForm.value['document'] = this.addContractForm.value.attachment[0].name;
      var form_data = new FormData();
      var json_data = this.addStatutoryForm.value;
      delete json_data['document'];
      form_data.append("data", JSON.stringify(json_data));
      if (this.statutoryAttachmentFile != undefined) {
        form_data.append("document", this.statutoryAttachmentFile);
      }

      if (this.addStatutoryForm.valid && this.platformService.isBrowser()) {
        this.projectPlanService.egovernance_statutory_management(form_data).subscribe((data: any) => {
          if (data.responseCode === 200) {
            this.toastService.show('Success', data.responseMessage, 'success');
            document.getElementById('close-statutory-popup').click();
            this.fetch_egovernance_statutory();
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
            document.getElementById('close-statutory-popup').click();
          }
        }, (error: any) => {

        });
      }

    }
  }
  addContractDialog() {
    if (this.platformService.isBrowser()) {
      const addContractModal = new bootstrap.Modal(document.getElementById('addContractModal'), { backdrop: 'static', focus: true, keyboard: false });
      addContractModal._element.addEventListener('hide.bs.modal', () => { });
      addContractModal._element.addEventListener('hidden.bs.modal', () => {
        addContractModal && addContractModal.dispose();
        this.addContractForm.reset();
      });
      addContractModal._element.addEventListener('show.bs.modal', () => {
        this.addContractForm.reset();
      });
      addContractModal._element.addEventListener('shown.bs.modal', () => {
        const resizeEvent = new Event('resize');
        window.dispatchEvent(resizeEvent);
      });
      addContractModal.show();
    }
    return false;
  }
  onContractSubmit() {

    if (this.addContractForm.valid) {
      //console.log(this.addContractForm.value);
      const date = new Date();
      var month;
      if(date.getMonth() != 12){
       month = (date.getMonth() + 1);
      }
      else{
        month = 1;
      }
      var upload_date_current = date.getFullYear() + '-' +  month + '-' + date.getDate();
      this.addContractForm.value['flag'] = 'create';
      this.addContractForm.value['user_id'] = localStorage.getItem('user_id');
      this.addContractForm.value['project_id'] = this.project_id;
      this.addContractForm.value['upload_date'] = upload_date_current;
      //this.addContractForm.value['document'] = this.addContractForm.value.attachment[0].name;
      var form_data = new FormData();
      var json_data = this.addContractForm.value;
      delete json_data['document'];
      form_data.append("data", JSON.stringify(json_data));
      if (this.contractAttachmentFile != undefined) {
        form_data.append("document", this.contractAttachmentFile);
      }

      if (this.addContractForm.valid && this.platformService.isBrowser()) {
        this.projectPlanService.egovernance_contract_management(form_data).subscribe((data: any) => {
          if (data.responseCode === 200) {
            this.toastService.show('Success', data.responseMessage, 'success');
            document.getElementById('close-contract-popup').click();
            this.fetch_egovernance_contract();
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
            document.getElementById('close-contract-popup').click();
          }
        }, (error: any) => {

        });
      }
    }
  }

  onChangeContractFile(event: any) {
    //this.contractAttachmentFile = event.target.files[0];
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.show('Error', 'Only PDF, JPG, or PNG files are allowed.', 'error');
        this.addContractForm.get('attachment')?.reset();
        this.contractAttachmentFile = undefined;
        return;
      }

      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.toastService.show('Error', 'File size must not exceed 10MB.', 'error');
        this.addContractForm.get('attachment')?.reset();
        this.contractAttachmentFile = undefined;
        return;
      }

      this.contractAttachmentFile = file;
    }
  }

  onChangeStatutoryFile(event: any) {
    //this.statutoryAttachmentFile = event.target.files[0];
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.show('Error', 'Only PDF, JPG, or PNG files are allowed.', 'error');
        this.addStatutoryForm.get('attachment')?.reset();
        this.statutoryAttachmentFile = undefined;
        return;
      }
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.toastService.show('Error', 'File size must not exceed 10MB.', 'error');
        this.addStatutoryForm.get('attachment')?.reset();
        this.statutoryAttachmentFile = undefined;
        return;
      }
      this.statutoryAttachmentFile = file;
    }
  }

  public pageChangeContract(event: PageChangeEvent): void {
    this.skipContract = event.skip;
    this.pageSizeContract = event.take;
    this.loadContractItems();
  }

  public pageChangeContractVersion(event: PageChangeEvent): void {
    this.skipContractVersion = event.skip;
    this.pageSizeContractVersion = event.take;
    this.loadContractVersionItems();
  }

  private loadContractItems(): void {
    this.contractGridData = {
      data: this.contractData.slice(this.skipContract, this.skipContract + this.pageSizeContract),
      total: this.contractData.length,
    };
  }


  private loadContractVersionItems(): void {
    this.contractGridDataVersion = {
      data: this.contractDataVersion.slice(this.skipContractVersion, this.skipContractVersion + this.pageSizeContractVersion),
      total: this.contractDataVersion.length,
    };
  }

  public pageChangeStatutory(event: PageChangeEvent): void {
    this.skipStatutory = event.skip;
    this.pageSizeStatutory = event.take;
    this.loadStatutoryItems();
  }

  public pageChangeStatutoryVersion(event: PageChangeEvent): void {
    this.skipStatutoryVersion = event.skip;
    this.pageSizeStatutoryVersion = event.take;
    this.loadStatutoryVersionItems();
  }

  private loadStatutoryItems(): void {
    this.statutoryGridData = {
      data: this.statutoryData.slice(this.skipStatutory, this.skipStatutory + this.pageSizeStatutory),
      total: this.statutoryData.length,
    };
  }

  private loadStatutoryVersionItems(): void {
    this.statutoryGridDataVersion = {
      data: this.statutoryDataVersion.slice(this.skipStatutoryVersion, 
        this.skipStatutoryVersion + this.pageSizeStatutoryVersion),
      total: this.statutoryDataVersion.length,
    };
  }

  fetch_project_site(){
    this.project_id = localStorage.getItem('project_id');
  }

  category_name_contract: any = "";
  document_type_contract: any = "";

  fetch_egovernance_contract() {
    let data = { "flag": "fetch", "project_id": this.project_id };
    var form_data = new FormData();
    form_data.append("data", JSON.stringify(data));
    this.projectPlanService.egovernance_contract_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.contractData = data.data;
        this.loadContractItems();
      }
    }, (error: any) => {
    });

  this.category_name_contract = "";    
  this.document_type_contract = "";

  }

  category_name_statutory: any = "";
  document_type_statutory: any = "";

  fetch_egovernance_statutory() {
    let data = { "flag": "fetch", "project_id": this.project_id };
    var form_data = new FormData();
    form_data.append("data", JSON.stringify(data));
    this.projectPlanService.egovernance_statutory_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.statutoryData = data.data;
        this.loadStatutoryItems();
      }
    }, (error: any) => {

    });

    this.category_name_statutory = "";    
    this.document_type_statutory = "";

  }

  searchContract() {
    if (this.filterContractForm.value.category != "" || this.filterContractForm.value.document_type != "") {
      this.contractData = [];
      this.filterContractForm.value['flag'] = 'filter';
      this.filterContractForm.value['project_id'] = this.project_id;
      var form_data = new FormData();
      form_data.append("data", JSON.stringify(this.filterContractForm.value));
      this.projectPlanService.egovernance_contract_management(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.contractData = data.data;
          this.loadContractItems();
        }
      }, (error: any) => {

      });
    }
  }

  searchStatutory() {
    // this.filterStatutoryForm.value;
    // debugger
    if (this.filterStatutoryForm.value.category != "" || this.filterStatutoryForm.value.document_type != "") {
      this.statutoryData = [];
      this.filterStatutoryForm.value['flag'] = 'filter';
      this.filterStatutoryForm.value['project_id'] = this.project_id;
      var form_data = new FormData();
      form_data.append("data", JSON.stringify(this.filterStatutoryForm.value));
      this.projectPlanService.egovernance_statutory_management(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.statutoryData = data.data;
          this.loadStatutoryItems();
        }
      }, (error: any) => {

      });
    }
  }

  public exportToPDF(gridname: any) {
    if (gridname == 'contract') {
      this.contractgrid.saveAsPDF();
    } else if (gridname == 'statutory') {
      this.statutorygrid.saveAsPDF();
    }
    else if (gridname == 'contractVersion'){
      this.contractgridVersion.saveAsPDF();
    }
    else if(gridname == 'statutoryVersion'){
      this.statutorygridVersion.saveAsPDF();
    }
    else if(gridname == 'statutory'){
      this.statutorygrid.saveAsPDF();
    }
  }

  public exportToExcelContractGrid(from: any) {

    if(from == 'normal_grid'){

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
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true }
            ],
            rows: [
              {
                cells: [
                  {value: 'Sr No' , bold: true},
                  {value: 'Document Name' , bold: true},
                  {value: 'Authority' , bold: true},
                  {value: 'Category' , bold: true},
                  {value: 'Document type' , bold: true},
                  {value: 'Document Date obtained' , bold: true},
                  {value: 'Upload Date' , bold: true},
                  {value: 'Document Description' , bold: true},
                  {value: 'Spoc Name' , bold: true},
                  {value: 'spoc department' , bold: true},
                  {value: 'Spoc Email Id' , bold: true},
                  {value: 'Document' , bold: true},
                  {value: 'Remarks' , bold: true},
                  {value: 'Uploaded On' , bold: true}
                ],
              },
              ...this.contractData.map(dataItem => ({
                cells: [
                  {value: dataItem.sr_no},
                  {value: dataItem.document_name},
                  {value: dataItem.authority},
                  {value: dataItem.category},
                  {value: dataItem.document_type},
                  {value: dataItem.document_date_obtained},
                  {value: dataItem.upload_date},
                  {value: dataItem.document_description},
                  {value: dataItem.spoc_name},
                  {value: dataItem.spoc_department},
                  {value: dataItem.spoc_email_id},
                  {value: dataItem.document},
                  {value: dataItem.remarks},
                  {value: dataItem.uploaded_on},
                ],
              })),
            ],
          }
        ]
      });
  
      workbook.toDataURL().then((dataUrl) => {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'Contract.xlsx';
        a.click();
      });

    }
    else if(from == 'version'){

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
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true }
            ],
            rows: [
              {
                cells: [
                  {value: 'Sr No' , bold: true},
                  {value: 'Document Name' , bold: true},
                  {value: 'Authority' , bold: true},
                  {value: 'Category' , bold: true},
                  {value: 'Document type' , bold: true},
                  {value: 'Document Date obtained' , bold: true},
                  {value: 'Upload Date' , bold: true},
                  {value: 'Document Description' , bold: true},
                  {value: 'Spoc Name' , bold: true},
                  {value: 'spoc department' , bold: true},
                  {value: 'Spoc Email Id' , bold: true},
                  {value: 'Document' , bold: true},
                  {value: 'Remarks' , bold: true},
                  {value: 'Uploaded On' , bold: true}
                ],
              },
              ...this.contractDataVersion.map(dataItem => ({
                cells: [
                  {value: dataItem.sr_no},
                  {value: dataItem.document_name},
                  {value: dataItem.authority},
                  {value: dataItem.category},
                  {value: dataItem.document_type},
                  {value: dataItem.document_date_obtained},
                  {value: dataItem.upload_date},
                  {value: dataItem.document_description},
                  {value: dataItem.spoc_name},
                  {value: dataItem.spoc_department},
                  {value: dataItem.spoc_email_id},
                  {value: dataItem.document},
                  {value: dataItem.remarks},
                  {value: dataItem.uploaded_on},
                ],
              })),
            ],
          }
        ]
      });
  
      workbook.toDataURL().then((dataUrl) => {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'Contract_Version.xlsx';
        a.click();
      });


    }

  }

  public exportToExcelStatutoryGrid(from: any) {

    if(from == 'normal_statutory'){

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
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true }
            ],
            rows: [
              {
                cells: [
                  {value: 'Sr No' , bold: true},
                  {value: 'Document Name' , bold: true},
                  {value: 'Authority' , bold: true},
                  {value: 'Category' , bold: true},
                  {value: 'Document type' , bold: true},
                  {value: 'Document Date obtained' , bold: true},
                  {value: 'Upload Date' , bold: true},
                  {value: 'Document Description' , bold: true},
                  {value: 'Spoc Name' , bold: true},
                  {value: 'spoc department' , bold: true},
                  {value: 'Spoc Email Id' , bold: true},
                  {value: 'Document' , bold: true},
                  {value: 'Remarks' , bold: true},
                  {value: 'Uploaded On' , bold: true}
                ],
              },
              ...this.statutoryData.map(dataItem => ({
                cells: [
                  {value: dataItem.sr_no},
                  {value: dataItem.document_name},
                  {value: dataItem.authority},
                  {value: dataItem.category},
                  {value: dataItem.document_type},
                  {value: dataItem.document_date_obtained},
                  {value: dataItem.upload_date},
                  {value: dataItem.document_description},
                  {value: dataItem.spoc_name},
                  {value: dataItem.spoc_email_id},
                  {value: dataItem.document},
                  {value: dataItem.remarks},
                  {value: dataItem.uploaded_on},
                ],
              })),
            ],
          }
        ]
      });
  
      workbook.toDataURL().then((dataUrl) => {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'Statutory.xlsx';
        a.click();
      });


    }
    else if(from == 'statutory_version'){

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
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true },
              { autoWidth: true }
            ],
            rows: [
              {
                cells: [
                  {value: 'Sr No' , bold: true},
                  {value: 'Document Name' , bold: true},
                  {value: 'Authority' , bold: true},
                  {value: 'Category' , bold: true},
                  {value: 'Document type' , bold: true},
                  {value: 'Document Date obtained' , bold: true},
                  {value: 'Upload Date' , bold: true},
                  {value: 'Document Description' , bold: true},
                  {value: 'Spoc Name' , bold: true},
                  {value: 'spoc department' , bold: true},
                  {value: 'Spoc Email Id' , bold: true},
                  {value: 'Document' , bold: true},
                  {value: 'Remarks' , bold: true},
                  {value: 'Uploaded On' , bold: true}
                ],
              },
              ...this.statutoryDataVersion.map(dataItem => ({
                cells: [
                  {value: dataItem.sr_no},
                  {value: dataItem.document_name},
                  {value: dataItem.authority},
                  {value: dataItem.category},
                  {value: dataItem.document_type},
                  {value: dataItem.document_date_obtained},
                  {value: dataItem.upload_date},
                  {value: dataItem.document_description},
                  {value: dataItem.spoc_name},
                  {value: dataItem.spoc_email_id},
                  {value: dataItem.document},
                  {value: dataItem.remarks},
                  {value: dataItem.uploaded_on},
                ],
              })),
            ],
          }
        ]
      });
  
      workbook.toDataURL().then((dataUrl) => {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'Statutory_Version.xlsx';
        a.click();
      });

    }

  }

  contract_feedback_modal: any;
  statutory_feedback_modal: any;
  feedbackModal() {
    if (this.platformService.isBrowser()) {
      const feedbackModal = new bootstrap.Modal(document.getElementById('feedbackModal'), {
        backdrop: true,
        focus: true,
        keyboard: false
      });
      this.contract_feedback_modal = feedbackModal;
      feedbackModal._element.addEventListener('hide.bs.modal', () => { });
      feedbackModal._element.addEventListener('hidden.bs.modal', () => {
        feedbackModal && feedbackModal.dispose();
      });

      feedbackModal._element.addEventListener('show.bs.modal', () => {        
      });
      feedbackModal._element.addEventListener('shown.bs.modal', () => {
      });
      feedbackModal.show();
    }
    return false;
  }

  ModalStatutory() {
    if (this.platformService.isBrowser()) {
      const ModalStatutory = new bootstrap.Modal(document.getElementById('ModalStatutory'), {
        backdrop: true,
        focus: true,
        keyboard: false
      });
      this.statutory_feedback_modal = ModalStatutory;
      ModalStatutory._element.addEventListener('hide.bs.modal', () => { });
      ModalStatutory._element.addEventListener('hidden.bs.modal', () => {
        ModalStatutory && ModalStatutory.dispose();
      });

      ModalStatutory._element.addEventListener('show.bs.modal', () => {        
      });
      ModalStatutory._element.addEventListener('shown.bs.modal', () => {
      });
      ModalStatutory.show();
    }
    return false;
  }


  get_egovernance_record_by_id_contract(dataItem: any){
    var sr_no = dataItem.sr_no.split("-")[0];
    var data= {
      flag: 'fetch_by_id',
      sr_no: sr_no,
      tbl_id: dataItem.id,
      project_id: this.project_id
    }

    var form_data = new FormData();
    form_data.append("data", JSON.stringify(data));
    this.projectPlanService.egovernance_contract_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        console.log(data);
        if(data.data.length == 0){
        this.toastService.show('Success' , data.responseMessage , 'success');
        }
        else{
        this.feedbackModal();
        this.contractDataVersion = data.data;
        this.loadContractVersionItems();
        }
      }
    }, (error: any) => {
    });
    

  }

  get_egovernance_record_by_id_statutory(dataItem: any){
    var sr_no = dataItem.sr_no.split("-")[0];
    var data= {
      flag: 'fetch_by_id',
      sr_no: sr_no,
      tbl_id: dataItem.id,
      project_id: this.project_id
    }

    var form_data = new FormData();
    form_data.append("data", JSON.stringify(data));
    this.projectPlanService.egovernance_statutory_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        console.log(data);
        if(data.data.length == 0){
        this.toastService.show('Success' , data.responseMessage , 'success');
        }
        else{
          this.ModalStatutory();
          this.statutoryDataVersion = data.data;
          this.loadStatutoryVersionItems();          
          }
      }
    }, (error: any) => {

    });

  }

  onSearchContract(event: any): void {
    const searchValue = event.target.value.trim().toLowerCase();

    const fields = ["sr_no", "document_name", "authority", "category", "document_type", "document_date_obtained", "upload_date", "document_description", "spoc_name", "spoc_department", "spoc_email_id", "document", "remarks", "uploaded_on"];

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

    const filteredData = process(this.contractData, { filter: filter });
    this.contractGridData = {
      data: filteredData.data,
      total: filteredData.total
    };
  }

  get_document_egovernance(fileName: any){    
    window.open( environment.baseUrl  + '/project/getfile/egovernance/'  + fileName);
  }

  delete_egovernance_contract(dataItem: any){


    var data= {
      flag: 'delete',
      id: dataItem.id
    }

    var form_data = new FormData();
    form_data.append("data", JSON.stringify(data));
    this.projectPlanService.egovernance_contract_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.toastService.show('Success' , data.responseMessage, 'success');
        this.fetch_egovernance_contract();
        if(this.contract_feedback_modal){
          this.contract_feedback_modal.hide();
        }
      }
      else{
        this.toastService.show('Success' , 'Something Went Wrong', 'success');
      }
    }, (error: any) => {
    });


  }

  delete_egovernance_statutory(dataItem: any){


    var data= {
      flag: 'delete',
      id: dataItem.id
    }

    var form_data = new FormData();
    form_data.append("data", JSON.stringify(data));
    this.projectPlanService.egovernance_statutory_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.toastService.show('Success' , data.responseMessage, 'success');
        this.fetch_egovernance_statutory();
        if(this.statutory_feedback_modal){
          this.statutory_feedback_modal.hide();
        }
      }
      else{
        this.toastService.show('Success' , 'Something Went Wrong', 'success');
      }
    }, (error: any) => {
    });


  }

  onUploadDocumentContract(event: any, dataItem: any){
    var data= { flag: 'upload_file',id: dataItem.id }

    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.show('Error', 'Only PDF,JPG, or PNG files are allowed.', 'error');
        return;
      }
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.toastService.show('Error', 'File size must not exceed 10MB.', 'error');
        return;
      }
    }

    var form_data = new FormData();
    form_data.append("data", JSON.stringify(data));
    form_data.append("document" , file);
    this.projectPlanService.egovernance_contract_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.toastService.show('Success' , data.responseMessage, 'success');
        this.fetch_egovernance_contract();
      }else{
        this.toastService.show('Error' , data.responseMessage, 'error');
      }
    }, (error: any) => {
    });


  }
  

  onUploadDocumentStatutory(event: any, dataItem: any){
    var data= { flag: 'upload_file', id: dataItem.id }

    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.show('Error', 'Only PDF,JPG, or PNG files are allowed.', 'error');
        return;
      }
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.toastService.show('Error', 'File size must not exceed 10MB.', 'error');
        return;
      }
    }

    var form_data = new FormData();
    form_data.append("data", JSON.stringify(data));
    form_data.append("document" , file);
    this.projectPlanService.egovernance_statutory_management(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.toastService.show('Success' , data.responseMessage, 'success');
        this.fetch_egovernance_statutory();
      }
      else{
        this.toastService.show('Error' , 'Something Went Wrong', 'error');
      }
    }, (error: any) => {
    });


  }
  onUploadDocumentAsBuilt($event,dataItem){}
  asBuiltGridData: any[] = asBuiltData;
pageSizeAsBuilt = 20;
skipAsBuilt = 0;
pageChangeAsBuilt(event: PageChangeEvent) {
  this.skipAsBuilt = event.skip;
}

}
