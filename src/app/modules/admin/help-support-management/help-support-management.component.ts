import { Component, ViewChild, OnInit , HostListener} from '@angular/core';
import { AdminService } from '../../../common/services/admin.service';
import { GridComponent, GridDataResult, PageChangeEvent } from '@progress/kendo-angular-grid';
import { process, State } from '@progress/kendo-data-query';
import { Workbook } from '@progress/kendo-angular-excel-export';
import { environment } from '../../../../environments/environment.development';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';

@Component({
  selector: 'app-help-support-management',
  templateUrl: './help-support-management.component.html',
  styleUrls: ['./help-support-management.component.scss']
})
export class HelpSupportManagementComponent implements OnInit {

  @ViewChild('grid') grid!: GridComponent;

  public gridData: GridDataResult = { data: [], total: 0 };
  public data: any[] = [];
  public actionType: any[] = [
    { "action_id": 101, "action_name": "Open" }, 
    { "action_id": 102, "action_name": "Closed" }, 
    { "action_id": 103, "action_name": "In-Progress" }, 
    { "action_id": 104, "action_name": "Hold" }
  ];
  public pageSize = 16;
  public skip = 0;
  public can_edit: any = '';

  constructor(private adminService: AdminService, private performanceDashboardService: PerformanceDashboardService) { }

  ngOnInit(): void {
    this.get_help_support_management_details();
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

  private get_help_support_management_details(): void {
    let form_data = { "flag": "fetch" , "role_id": localStorage.getItem("role_id") };
    this.adminService.get_update_help_support_management_data(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        if(data.data.length > 0){
          this.can_edit = data.data[0].canEdit;
        }
        this.data = data.data;        
        this.loadItems();
      }
    }, (error: any) => {
      console.error('Error fetching help support management details', error);
    });
  }

  public onSearch(event: any): void {
    const searchValue = event.target.value.trim().toLowerCase();
    const fields = ["name", "id", "email_id", "message", "help_support_status"];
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
      data: filteredData.data.slice(this.skip, this.skip + this.pageSize),
      total: filteredData.total
    };
  }

  public change_help_support_status(dataItem: any, event: any): void {
    if (dataItem != null && event != null) {
      let form_data = {
        "flag": "update",
        "id": dataItem.id,
        "help_support_status": event.target.value
      };
      this.adminService.get_update_help_support_management_data(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.get_help_support_management_details();
        }
      }, (error: any) => {
        console.error('Error updating help support status', error);
      });
    }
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
                { value: 'Name', bold: true },
                { value: 'Email Id', bold: true },
                { value: 'Message', bold: true },
                { value: 'Help Support Status', bold: true }
              ],
            },
            ...this.data.map(dataItem => ({
              cells: [
                { value: dataItem.name },
                { value: dataItem.email_id },
                { value: dataItem.message},
                { value: dataItem.help_support_status}                
              ],
            })),
          ],
        }
      ]
    });

    workbook.toDataURL().then((dataUrl) => {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'Help_SUpport.xlsx';
      a.click();
    });
  }

  getImageOfHelp(dataItem: any){

    window.open( environment.baseUrl  + '/project/getfile/contactus/'  + dataItem.file_name);

  }

}
