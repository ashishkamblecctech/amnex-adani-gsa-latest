import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { AdminService } from '../../../common/services/admin.service';
import { GridComponent, GridDataResult, PageChangeEvent } from '@progress/kendo-angular-grid';
import { process } from '@progress/kendo-data-query';
import { Workbook } from '@progress/kendo-angular-excel-export';
import { ProjectPlanService } from '../../../common/services/project-plan.service';
import { ToastService } from '../../../common/services/toast.service';
import { environment } from '../../../../environments/environment.development';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';

@Component({
  selector: 'app-issue-feedback-management',
  templateUrl: './issue-feedback-management.component.html',
  styleUrl: './issue-feedback-management.component.scss'
})
export class IssueFeedbackManagementComponent implements OnInit {

  @ViewChild('grid') grid!: GridComponent;

  public gridData: GridDataResult;
  public data: any[] = [];
  public pageSize = 16;
  public skip = 0;
  public user_type: any = parseInt(localStorage.getItem("role_id"));

  constructor( private adminService: AdminService , private projectPlanService: ProjectPlanService , private  toastService: ToastService ,
    private performanceDashboardService: PerformanceDashboardService
   ){}

  ngOnInit(): void {

    this.get_issue_feedback_management();

    this.gridData = {
      data: this.data,
      total: this.data.length
    };
    
    this.loadItems();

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

  public actionType: any[] = [
    {"action_name":"Open"	,"action_id":501},
    {"action_name":"Close"	,"action_id":502},
    {"action_name":"In-progress"	,"action_id":503},
    {"action_name":"Hold"	,"action_id":504}]

  get_issue_feedback_management(){
    let user_id = localStorage.getItem("user_id");
    if (user_id != null && user_id != '') {
      let data = { "flag": "fetch" , "user_id": localStorage.getItem("user_id")};

      var form_data = new FormData();
      form_data.append("data" , JSON.stringify(data));

      this.projectPlanService.post_layer_feedback(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          
          this.data =data.data
          this.loadItems();
        }
      }, (error: any) => {

      });
    }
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


  onSearch(event: any): void {
    const searchValue = event.target.value.trim().toLowerCase();

    const fields = ["title", "module_layer_component", "message", "file_name", "raised_by", "assigned_to", "status", "comment_or_justification"];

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
            { autoWidth: true }
          ],         
          rows: [
            {
              cells: [
                { value: 'Sr No', bold: true },
                { value: 'Title', bold: true },
                { value: 'Module Layer Component', bold: true },
                { value: 'Message', bold: true },
                { value: 'File Name', bold: true },
                { value: 'Raised By', bold: true },
                { value: 'Assigned To', bold: true },
                { value: 'Status', bold: true },
                { value: 'Comment Or Justification', bold: true },
              ],
            },
            ...this.data.map(dataItem => ({
              cells: [
                { value: dataItem.sr_no },
                { value: dataItem.title },
                { value: dataItem.module_layer_component},
                { value: dataItem.message},
                { value: dataItem.file_name},
                { value: dataItem.raised_by},
                { value: dataItem.assigned_to},
                { value: dataItem.status},
                { value: dataItem.comment_or_justification},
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


  public change_issue_feedback_status(dataItem: any, event: any): void {
    if (dataItem != null && event != null) {
      let data = {
        "flag": "update",
        "id": dataItem.id,
        "approval_status": event.target.value
      };

      var form_data = new FormData();
      form_data.append("data" ,JSON.stringify(data));

      this.projectPlanService.post_layer_feedback(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show("Success" , data.responseMessage , 'success');
          this.get_issue_feedback_management();
        }
        else{
          this.toastService.show("Error" , data.responseMessage , 'error');
        }
      }, (error: any) => {
        console.error('Error updating help support status', error);
      });
    }
  }

  getImageOfIssue(dataItem: any){
    window.open( environment.baseUrl  + '/project/getfile/LayerFeedback/'  + dataItem.file_name);
  }

}
