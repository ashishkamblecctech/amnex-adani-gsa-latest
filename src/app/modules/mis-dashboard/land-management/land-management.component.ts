import { Component, ElementRef, Renderer2, ViewChild, HostListener } from '@angular/core';
import * as echarts from 'echarts';
import { PlatformService } from '../../../common/services/platform.service';
import { initialize } from 'esri/identity/IdentityManager';
import { environment } from '../../../../environments/environment.development';
import { DashboardService } from '../../../common/services/dashboard.service';
import { LandMgmtProcurement } from '../spatial-master-planning/LandMgmtProcurement';
import { LandMgmtHolding } from '../spatial-master-planning/LandMgmtHolding';
import { LandMgmtOwnership } from '../spatial-master-planning/LandMgmtOwenership';
import { LandMgmtLandType } from '../spatial-master-planning/LandMgmtLandType';
import { HttpParams } from '@angular/common/http';
import { FormGroup, FormBuilder } from '@angular/forms';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';

@Component({
  selector: 'app-land-management',
  templateUrl: './land-management.component.html',
  styleUrl: './land-management.component.scss'
})
export class LandManagementComponent {
  @ViewChild('procurementChart', { static: false }) procurementChart: ElementRef;
  @ViewChild('procurementLegends', { static: false }) procurementLegends: ElementRef;
  @ViewChild('holdingChart', { static: false }) holdingChart: ElementRef;
  @ViewChild('holdingLegends', { static: false }) holdingLegends: ElementRef;
  @ViewChild('ownershipChart', { static: false }) ownershipChart: ElementRef;
  @ViewChild('ownershipLegends', { static: false }) ownershipLegends: ElementRef;
  @ViewChild('landTypeChart', { static: false }) landTypeChart: ElementRef;
  @ViewChild('landTypeLegends', { static: false }) landTypeLegends: ElementRef;
  @ViewChild('landInUseChart', { static: false }) landInUseChart: ElementRef;
  @ViewChild('landInUseLegends', { static: false }) landInUseLegends: ElementRef;

  charts: { chart: echarts.ECharts, resizeHandler: () => void }[] = [];
  filterLandManagementForm: FormGroup;

  public total_land_area = parseFloat((292.71).toFixed(2));
  public procured_plots = 1501;
  public non_procured_plots = parseFloat((225).toFixed(2));;

  public has_total_land_area = false;
  public has_procured_plots = false;
  public has_non_procured_plots = false;

  public procurement: any[] = [];
  public holding: any[] = [];
  public ownership: any[] = [];
  public land_type: any[] = [];

  public has_procurement_status = false;
  public has_holding_status = false;
  public has_ownership_status = false;
  public has_land_type = false;

  //table data
  public tableData: any[] = [];
  public has_table_data = false;

  public procurementcolor = ['#008000', '#FF0000', '#454545', '#C93636', '#438BE3', '#4B54A5', '#85929e', '#5b2c6f', '#9b59b6', '#a9cce3', '#a3e4d7', '#a3e4d7', '#a3e4d7', '#d5f5e3', '#f9e79f'];
  public ownershipcolor = ['#008000', '#FF0000', '#028BC3', '#C93636', '#438BE3', '#4B54A5', '#85929e', '#5b2c6f', '#9b59b6', '#a9cce3', '#a3e4d7', '#a3e4d7', '#a3e4d7', '#d5f5e3', '#f9e79f'];
  public color = ['#9D2F7A', '#E69200', '#028BC3', '#C93636', '#438BE3', '#4B54A5', '#85929e', '#5b2c6f', '#9b59b6', '#a9cce3', '#a3e4d7', '#a3e4d7', '#a3e4d7', '#d5f5e3', '#f9e79f'];


  public procurementStatusList = [{ 'value': 'Procured' }, { 'value': 'To Be Procured' }, { 'value': 'Not Procured' }];
  public holdingList = [{ 'value': 'Govt Leased Land' }, { 'value': 'NA' }];
  public ownershipList = [{ 'value': 'Kerala State Govt' }, { 'value': 'Adani Vizhinzam Port Pvt Ltd' }];
  public landTypeList = [{ 'value': 'Drains' }, { 'value': 'Land_Type\t10% of Total extent converted from Wetland' }, { 'value': 'Reclaimed' }, { 'value': 'Drain' }, { 'value': 'Pond' }, { 'value': 'Road' }, { 'value': ' ' }, { 'value': 'To Be Converted Paddy Land' }, { 'value': 'Dry Land' }, { 'value': '10% of Total extent converted from Wetland' }, { 'value': 'Converted Paddy Land' }, { 'value': 'Wet Land Proposal 1' }, { 'value': '10% Total extent to be converted from Paddy Land' }, { 'value': 'Wet Land Proposal 2' }];

  public project_id: any;

  constructor(private renderer: Renderer2, private platformService: PlatformService, private dashboardService: DashboardService, private fb: FormBuilder,
    private performanceDashboardService: PerformanceDashboardService
  ) {
    this.filterLandManagementForm = this.fb.group({
      procurementStatus: [''],
      holdingStatus: [''],
      ownership: [''],
      landType: ['']
    })
  }

  ngOnInit(): void {
    this.project_id = localStorage.getItem('project_id');
    this.initMasterDropDownValue();
    this.initializeDefaultValue();
    if (this.project_id == 224) {
      this.initLandInUseChart();
    }
  }

  ngAfterViewInit(): void {

    setTimeout(() => {
      // this.initChart(
      //   this.procurementChart.nativeElement,
      //   this.procurementLegends.nativeElement,
      //   'procurement',
      //   [
      //     { value: 350, name: 'Procured', color: '#E69200' },
      //     { value: 50, name: 'Non-Procured', color: '#028BC3' }
      //   ]
      // )
      this.initProcurementChart();


      // this.initChart(
      //   this.holdingChart.nativeElement,
      //   this.holdingLegends.nativeElement,
      //   'Holding',
      //   [
      //     { value: 50, name: 'Free-Hold', color: '#E69200' },
      //     { value: 350, name: 'Lease', color: '#9D2F7A' }
      //   ]
      // )
      this.initHoldingChart();

      // this.initChart(
      //   this.ownershipChart.nativeElement,
      //   this.ownershipLegends.nativeElement,
      //   'Ownership',
      //   [
      //     { value: 350, name: 'Adani-Owned', color: '#028BC3' },
      //     { value: 50, name: 'State Government', color: '#9D2F7A' },
      //     { value: 50, name: 'Cetral Government', color: '#E69200' }
      //   ]
      // )
      this.initOwnershipChart();


      // this.initChart(
      //   this.landTypeChart.nativeElement,
      //   this.landTypeLegends.nativeElement,
      //   'land Type',
      //   [
      //     { value: 350, name: 'Agriculture', color: '#E69200' },
      //     { value: 50, name: 'Barren Land', color: '#028BC3' }
      //   ]
      // )
      this.initLandTypeChart();

      if (this.platformService.isBrowser()) {
        const resizeEvent = new Event('resize');
        window.dispatchEvent(resizeEvent);
      }
    }, 100);

  }

  ngOnDestroy(): void {
    this.charts.forEach(({ resizeHandler }) => {
      window.removeEventListener('resize', resizeHandler);
    });
  }

  @HostListener('window:beforeunload')
  pageWiseDropOff() {
    var form_data = {
      flag: "insert",
      page_name: "MIS Dashboard"
    }
    this.performanceDashboardService.page_wise_drop_count(form_data).subscribe((data: any) => {
    });
  }

  initChart(chartElement: any, legendElement: any, title: string, data: any[]): void {
    const chart = echarts.init(chartElement);
    const option = {
      tooltip: {
        trigger: 'item'
      },
      series: [
        {
          name: title,
          type: 'pie',
          radius: ['23', '90%'],
          avoidLabelOverlap: true,
          label: {
            show: true,
            position: 'inside',
            formatter: '{d}%'
          },
          labelLine: {
            show: true
          },
          data: data.map(item => ({ value: item.value, name: item.name }))
        }
      ],
      color: data.map(item => item.color)
    };

    chart.setOption(option);
    this.addCustomLegends(data, legendElement);

    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);

    // Store the chart and its resize handler for cleanup
    this.charts.push({ chart, resizeHandler });
  }
  initTable(data: any[]): void {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    this.tableData = data.map(item => ({
      ...item,
       percentage: total > 0 ? parseFloat(((item.value / total) * 100).toFixed(2)) : 0
    }));
    this.has_table_data = true;
    console.log(this.tableData);
  }


  addCustomLegends(data, legendElement): void {
    this.renderer.setProperty(legendElement, 'innerHTML', '');
    data.forEach(item => {
      const legendItem = this.renderer.createElement('div');
      this.renderer.addClass(legendItem, 'legend-item');

      const legendValue = this.renderer.createElement('span');
      this.renderer.addClass(legendValue, 'legend-value');
      this.renderer.setProperty(legendValue, 'textContent', item.value);
      this.renderer.setStyle(legendValue, 'color', item.color);

      const colorBox = this.renderer.createElement('span');
      this.renderer.setStyle(colorBox, 'display', 'inline-block');
      this.renderer.setStyle(colorBox, 'width', '0.571rem');
      this.renderer.setStyle(colorBox, 'height', '0.571rem');
      this.renderer.setStyle(colorBox, 'background-color', item.color);
      this.renderer.setStyle(colorBox, 'margin-right', '0.571rem');
      this.renderer.setStyle(colorBox, 'margin-top', '0.143rem');
      this.renderer.setStyle(colorBox, 'border-radius', '50%');

      const legendTitle = this.renderer.createElement('span');
      this.renderer.addClass(legendTitle, 'legend-title');
      this.renderer.setProperty(legendTitle, 'textContent', item.name);

      this.renderer.appendChild(legendItem, legendValue);
      this.renderer.appendChild(legendItem, colorBox);
      this.renderer.appendChild(legendItem, legendTitle);

      this.renderer.appendChild(legendElement, legendItem);
    });
  }

  initializeDefaultValue() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    // Total Land Area
    if (environment.service_accessible) {
      this.total_land_area = 0;

      let query = '';
      let params: HttpParams;
      if (this.project_id == 7) {
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"total_Plot_A_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"total_Plot_A_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }


      } 
      // else if (this.project_id == 199) {
      //   query = '44/query';
      //   params = new HttpParams()
      //     .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"total_Plot_A_Ha"}]')
      //     .set('featureEncoding', 'esriDefault')
      //     .set('f', 'pjson');
      // }
       else if (this.project_id == 224) {
        query = '50/query';
        params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_Ha","outStatisticFieldName":"total_Plot_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        
        query = '6300/query?';

        if(isMergedService){
        params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"total_Plot_A_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"total_Plot_A_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      }
      else if(this.project_id == 12 || this.project_id == 1){ // Dhamra // Mundra
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Plot_A_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Plot_A_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if (query != '') {
        //let query = '151/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              if (this.project_id == 224) {
                this.total_land_area = parseFloat((attributes.total_Plot_Ha).toFixed(2));
              } else {
                this.total_land_area = parseFloat((attributes.total_Plot_A_Ha).toFixed(2));
              }
              this.has_total_land_area = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.total_land_area = parseFloat((292.71).toFixed(2));
      this.has_total_land_area = true;
    }


    // Procured Plots
    if (environment.service_accessible) {
      this.procured_plots = 0;

      let query = '';
      let params: HttpParams;
      if (this.project_id == 7) {
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Procurem_1 IN ('Procured') AND Location='${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Procurem_1 IN ('Procured')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      } 
      // else if (this.project_id == 199) {
      //   query = '44/query';
      //   params = new HttpParams()
      //     .set('where', `Procurem_1 IN ('Procured')`)
      //     .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Procured_plot_count"}]')
      //     .set('featureEncoding', 'esriDefault')
      //     .set('f', 'pjson');
      // } 
      else if (this.project_id == 224) {
        query = '50/query';
        params = new HttpParams()
          .set('where', `Procurement_Status IN ('Procured')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurement_Status","outStatisticFieldName":"Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        
        query = '6300/query?';

        if(isMergedService){
        params = new HttpParams()
          params = new HttpParams()
          .set('where', `Procurem_1 IN ('Procured') AND Location='${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          params = new HttpParams()
          .set('where', `Procurem_1 IN ('Procured')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      }
      else if(this.project_id == 1 || this.project_id == 12){ // Mundra
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Procurement_Status IN ('Procured') AND Location='${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurement_Status","outStatisticFieldName":"Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Procurement_Status IN ('Procured')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurement_Status","outStatisticFieldName":"Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if (query != '') {
        //let query = '151/query?'; 
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response.features) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.procured_plots = attributes.Procured_plot_count;
              this.has_procured_plots = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.procured_plots = 1501;
      this.has_procured_plots = true;
    }


    // Non-Procured Plots
    if (environment.service_accessible) {
      this.non_procured_plots = 0;

      let query = '';
      let params: HttpParams;
      if (this.project_id == 7) {
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Procurem_1 IN ('Not Procured') AND Location='${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Not_Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          .set('where', `Procurem_1 IN ('Not Procured')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Not_Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      } 
      // else if (this.project_id == 199) {
      //   query = '44/query';
      //   const params = new HttpParams()
      //     .set('where', `Procurem_1 IN ('Not Procured')`)
      //     .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Not_Procured_plot_count"}]')
      //     .set('featureEncoding', 'esriDefault')
      //     .set('f', 'pjson');
      // } 
      else if (this.project_id == 224) {
        query = '50/query';
        params = new HttpParams()
          .set('where', `Procurement_Status IN ('Not Procured')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurement_Status","outStatisticFieldName":"Not_Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        
        query = '6300/query?';

        if(isMergedService){
        params = new HttpParams()
          .set('where', `Procurem_1 IN ('Not Procured') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Not_Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          .set('where', `Procurem_1 IN ('Not Procured')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Not_Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      }
      else if(this.project_id == 1 || this.project_id == 12){ // Mundra // Dhamra
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Procurement_Status IN ('Not Procured') AND Location='${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurement_Status","outStatisticFieldName":"Not_Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          .set('where', `Procurement_Status IN ('Not Procured')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Procurement_Status","outStatisticFieldName":"Not_Procured_plot_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if (query != '') {
        //let query = '151/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response.features) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.non_procured_plots = attributes.Not_Procured_plot_count;
              this.has_non_procured_plots = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.non_procured_plots = parseFloat((225).toFixed(2));
      this.has_non_procured_plots = true;
    }

  }

  initProcurementChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (environment.service_accessible) {
      //let query_url = '151/query?groupByFieldsForStatistics=Procurem_1&outStatistics=[{"statisticType":"count","onStatisticField":"Procurem_1","outStatisticFieldName":"Procurement_count"}]&featureEncoding=esriDefault&f=pjson'

      let query = '';
      let params: HttpParams;
      if (this.project_id == 7) {
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Procurem_1')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
            .set('groupByFieldsForStatistics', 'Procurem_1')
            .set('orderByFields', 'Plot_A_Ha_total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
      } 
      // else if (this.project_id == 199) {
      //   query = '44/query';
      //   params = new HttpParams()
      //     .set('groupByFieldsForStatistics', 'Procurem_1')
      //     .set('orderByFields', 'Plot_A_Ha_total desc')
      //     .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
      //     .set('featureEncoding', 'esriDefault')
      //     .set('f', 'pjson');
      // } 
      else if (this.project_id == 224) {
        query = '50/query';
        params = new HttpParams()
          // Only include procured plots
          .set('where', "Procurement_Status = 'Procured'")
          // Optional: group by a field if needed (here grouping by Procurement_Status for demonstration)
          .set('groupByFieldsForStatistics', 'Procurement_Status')
          // Sum Plot_Ha for the selected records
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_Ha","outStatisticFieldName":"total_Plot_Ha"}]')
          // Sort descending by total area
          .set('orderByFields', 'total_Plot_Ha DESC')
          // Standard ArcGIS REST parameters
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199 ){ // Panvel// Muldwarka (Cement)

        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");

        if(isMergedService){
        query ='6300/query';
        params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Procurem_1')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
       query = '6300/query';
        params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Procurem_1')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      else if(this.project_id == 1 || this.project_id == 12){ // Mundra // Dhamra
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Procurement_Status')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
            .set('groupByFieldsForStatistics', 'Procurement_Status')
            .set('orderByFields', 'Plot_A_Ha_total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
      }

      if (query != '') {
        //let query = '151/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          this.has_procurement_status = true;
          this.procurement = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              if (this.project_id == 224) {
                this.procurement.push({ value: parseFloat((attributes.total_Plot_Ha).toFixed(2)), name: attributes.Procurement_Status, color: this.procurementcolor[index] });
              } else {
                this.procurement.push({ value: parseFloat((attributes.Plot_A_Ha_total).toFixed(2)), name: attributes.Procurem_1, color: this.procurementcolor[index] });
              }
            });
            this.initChart(
              this.procurementChart.nativeElement,
              this.procurementLegends.nativeElement,
              'procurement',
              this.procurement
            );
          }
        }, (error: any) => { })
      }


    } else {

      //static
      this.has_procurement_status = true;
      this.procurement = [];
      let response = LandMgmtProcurement;
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.procurement.push({ value: attributes.Procurement_count, name: attributes.Procurem_1, color: this.procurementcolor[index] });
        });
        this.initChart(
          this.procurementChart.nativeElement,
          this.procurementLegends.nativeElement,
          'procurement',
          this.procurement
        );
      }
    }

  }

  initHoldingChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (environment.service_accessible) {
      //let query = '151/query?groupByFieldsForStatistics=Holding_St&outStatistics=[{"statisticType":"count","onStatisticField":"Holding_St","outStatisticFieldName":"Holding_Status_count"}]&featureEncoding=esriDefault&f=pjson'

      let query = '';
      let params: HttpParams;
      if (this.project_id == 7) {
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Holding_St')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Holding_St')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      } 
      // else if (this.project_id == 199) {
      //   query = '44/query';
      //   params = new HttpParams()
      //     .set('groupByFieldsForStatistics', 'Holding_St')
      //     .set('orderByFields', 'Plot_A_Ha_total desc')
      //     .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
      //     .set('featureEncoding', 'esriDefault')
      //     .set('f', 'pjson');
      // } 
      else if (this.project_id == 224) {
        query = '50/query';
        params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Holding_Status')
          .set('orderByFields', 'Plot_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_Ha","outStatisticFieldName":"Plot_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");

        if(isMergedService){
        query = '6300/query';
        params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Holding_St')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        query = '6300/query';
        params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Holding_St')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      }

      else if(this.project_id == 1 || this.project_id == 12){ // Mundra // Dhamra
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Holding_Status')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Holding_Status')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if (query != '') {
        //let query = '151/query?';

        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          //console.log("response " + response);
          this.has_holding_status = true;
          this.holding = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              if (this.project_id == 224) {
                this.holding.push({ value: parseFloat((attributes.Plot_Ha_total).toFixed(2)), name: attributes.Holding_Status, color: this.color[index] });
              } else {
                this.holding.push({ value: parseFloat((attributes.Plot_A_Ha_total).toFixed(2)), name: attributes.Holding_St, color: this.color[index] });
              }
            });
            this.initChart(
              this.holdingChart.nativeElement,
              this.holdingLegends.nativeElement,
              'Holding',
              this.holding
            );
          }
        }, (error: any) => { })
      }


    } else {
      //static
      this.has_holding_status = true;
      this.holding = [];
      let response = LandMgmtHolding;
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.holding.push({ value: attributes.Holding_Status_count, name: attributes.Holding_St, color: this.color[index] });
        });
        this.initChart(
          this.holdingChart.nativeElement,
          this.holdingLegends.nativeElement,
          'Holding',
          this.holding
        );
      }
    }
  }

  initOwnershipChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (environment.service_accessible) {
      //let query = '151/query?groupByFieldsForStatistics=Ownership&outStatistics=[{"statisticType":"count","onStatisticField":"Ownership","outStatisticFieldName":"Ownership_count"}]&featureEncoding=esriDefault&f=pjson'

      let query = '';
      let params: HttpParams;
      if (this.project_id == 7) {
        query = '151/query?';
        if(isMergedService){
        params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Ownership')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Ownership')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      } 
      // else if (this.project_id == 199) {
      //   query = '44/query';
      //   params = new HttpParams()
      //     .set('groupByFieldsForStatistics', 'Ownership')
      //     .set('orderByFields', 'Plot_A_Ha_total desc')
      //     .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
      //     .set('featureEncoding', 'esriDefault')
      //     .set('f', 'pjson');
      // } 
      else if (this.project_id == 224) {
        query = '50/query';
        params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Sublease_Status')
          .set('orderByFields', 'Plot_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_Ha","outStatisticFieldName":"Plot_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        query = '6300/query';
        params = new HttpParams()
          .set('where', `Location='${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Ownership')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else if(this.project_id == 1 || this.project_id == 12){ // Mundra // Dhamra
        
        query = '151/query?';
        if(isMergedService){
        params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Ownership')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Ownership')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      }

      if (query != '') {
        //let query = '151/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          this.has_ownership_status = true;
          this.ownership = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              if (this.project_id == 224) {
                this.ownership.push({ value: parseFloat((attributes.Plot_Ha_total).toFixed(2)), name: attributes.Sublease_Status == "No Sublease" ? "Adani Green Energy Limited" : attributes.Sublease_Status, color: this.ownershipcolor[index] });
              } else {
                this.ownership.push({ value: parseFloat((attributes.Plot_A_Ha_total).toFixed(2)), name: attributes.Ownership, color: this.ownershipcolor[index] });
              }
            });
            if (this.project_id == 224) {
              this.initTable(this.ownership);
            } else {
              this.initChart(
                this.ownershipChart.nativeElement,
                this.ownershipLegends.nativeElement,
                'Ownership',
                this.ownership
              );
            }
          }
        }, (error: any) => { })
      }

    } else {

      //static
      this.has_ownership_status = true;
      this.ownership = [];
      let response = LandMgmtOwnership;
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.ownership.push({ value: attributes.Ownership_count, name: attributes.Ownership, color: this.ownershipcolor[index] });
        });
        this.initChart(
          this.ownershipChart.nativeElement,
          this.ownershipLegends.nativeElement,
          'Ownership',
          this.ownership
        );
      }
    }
  }

  // Land Type
  initLandTypeChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    var params: any;
    if (environment.service_accessible) {
      //let query = '151/query?groupByFieldsForStatistics=Land_Type&outStatistics=[{"statisticType":"count","onStatisticField":"Land_Type","outStatisticFieldName":"Land_Type_count"}]&featureEncoding=esriDefault&f=pjson'

      let query = '';
      if (this.project_id == 7) {
        query = '151/query?';
        if(isMergedService){
          params = new HttpParams()
            .set('where', `Location='${locationValue}'`)
            .set('groupByFieldsForStatistics', 'Land_Type')
            .set('orderByFields', 'Plot_A_Ha_total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Land_Type')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      } 
      // else if (this.project_id == 199) {
      //   query = '44/query';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '6300/query'
        if(isMergedService){
          params = new HttpParams()
            .set('where', `Location='${locationValue}'`)
            .set('groupByFieldsForStatistics', 'Land_Type')
            .set('orderByFields', 'Plot_A_Ha_total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Land_Type')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Plot_A_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      else if(this.project_id == 1 || this.project_id == 12){ // Mundra // Dhamra

        if(isMergedService){
          params = new HttpParams()
            .set('where', `Location='${locationValue}'`)
            .set('groupByFieldsForStatistics', 'Land_Type')
            .set('orderByFields', 'Plot_A_Ha_total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Land_Type')
          .set('orderByFields', 'Plot_A_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Plot_A_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      }

      if (query != '') {
        //let query = '151/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          this.has_land_type = true;
          this.land_type = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.land_type.push({ value: parseFloat((attributes.Plot_A_Ha_total).toFixed(2)), name: attributes.Land_Type, color: this.color[index] });
            });
            this.initChart(
              this.landTypeChart.nativeElement,
              this.landTypeLegends.nativeElement,
              'land Type',
              this.land_type
            );
          }
        }, (error: any) => {

        })
      }

    } else {

      //static
      this.has_land_type = true;
      this.land_type = [];
      let response = LandMgmtLandType;
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.land_type.push({ value: attributes.Land_Type_count, name: attributes.Land_Type, color: this.color[index] });
        });
        this.initChart(
          this.landTypeChart.nativeElement,
          this.landTypeLegends.nativeElement,
          'land Type',
          this.land_type
        );
      }
    }
  }

  searchLandMgmtDetails() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (this.filterLandManagementForm.valid) {
      //console.log(this.filterLandManagementForm.value);
      let procurementStatus = this.filterLandManagementForm.value.procurementStatus;
      let holdingStatus = this.filterLandManagementForm.value.holdingStatus;
      let ownership = this.filterLandManagementForm.value.ownership;
      let landType = this.filterLandManagementForm.value.landType;
      let filter = '';

      var procurementStatus_key: any = "Procurem_1";
      var holdingStatus_key: any = "Holding_St";
      var ownership_key: any = "Ownership";
      var landType_key: any = "Land_Type";
      var onStatisticField_key: any = "Plot_A_Ha";

      if(this.project_id == 12 || this.project_id == 1){
        procurementStatus_key = "Procurement_Status";
        holdingStatus_key = "Holding_Status";
        ownership_key = "Ownership";
        landType_key = "Land_Type";
        onStatisticField_key = "Area_Ha";
      }

      if (procurementStatus != '') {
        if (filter != '') {
          filter = filter + " AND " + procurementStatus_key + " IN ('" + procurementStatus + "')";
        } else {
          filter = procurementStatus_key + " IN ('" + procurementStatus + "')";
        }
      }

      if (holdingStatus != '') {
        if (filter != '') {
          filter = filter + " AND " + holdingStatus_key + " IN ('" + holdingStatus + "')";
        } else {
          filter = holdingStatus_key + " IN ('" + holdingStatus + "')";
        }
      }

      if (ownership != '') {
        if (filter != '') {
          filter = filter + " AND " + ownership_key + " IN ('" + ownership + "')";
        } else {
          filter = ownership_key + " IN ('" + ownership + "')";
        }
      }

      if (landType != '') {
        if (filter != '') {
          filter = filter + " AND " + landType_key + " IN ('" + landType + "')";
        } else {
          filter = landType_key + " IN ('" + landType + "')";
        }
      }

      if (filter != '') {

        // Procurement chart

        if(isMergedService){
          filter = filter + " AND Location = '" + locationValue + "'";
        }

        let query1 = '';
        if (this.project_id == 7 || this.project_id == 12) {
          query1 = '151/query?';
        } 
        // else if (this.project_id == 199) {
        //   query1 = '44/query';
        // }
        else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199 ){ // Panvel// Muldwarka (Cement)
          query1 = '6300/query';
        }

        if (query1 != '') {
          //let query1 = '151/query?';
          const params1 = new HttpParams()
            .set('where', filter)
            .set('groupByFieldsForStatistics', procurementStatus_key)
            .set('orderByFields', 'Plot_A_Ha_total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"'+ onStatisticField_key +'","outStatisticFieldName":"Plot_A_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');

          this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
            this.procurement = [];
            if (response != null && response != undefined) {
              response.features.forEach((feature, index) => {
                const attributes = feature.attributes;

                this.procurement.push({ value: parseFloat((attributes.Plot_A_Ha_total).toFixed(2)), name: attributes.Procurem_1, color: this.procurementcolor[index] });
              });
              this.initChart(
                this.procurementChart.nativeElement,
                this.procurementLegends.nativeElement,
                'procurement',
                this.procurement
              );
            }
          }, (error: any) => { })
        }



        // Holding Chart
        let query2 = '';
        if (this.project_id == 7 || this.project_id == 12) {
          query2 = '151/query?';
        } 
        // else if (this.project_id == 199) {
        //   query2 = '44/query';
        // }
        else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
          query2 = '6300/query';
        }

        if (query2 != '') {
          //let query2 = '151/query?';
          const params2 = new HttpParams()
            .set('where', filter)
            .set('groupByFieldsForStatistics', holdingStatus_key)
            .set('orderByFields', 'Plot_A_Ha_total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"'+ onStatisticField_key +'","outStatisticFieldName":"Plot_A_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');

          this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
            //console.log("response " + response);
            this.holding = [];
            if (response != null && response != undefined) {
              response.features.forEach((feature, index) => {
                const attributes = feature.attributes;
                this.holding.push({ value: parseFloat((attributes.Plot_A_Ha_total).toFixed(2)), name: attributes.Holding_St, color: this.color[index] });
              });
              this.initChart(
                this.holdingChart.nativeElement,
                this.holdingLegends.nativeElement,
                'Holding',
                this.holding
              );
            }
          }, (error: any) => { })
        }



        // Ownership
        let query3 = '';
        if (this.project_id == 7 || this.project_id == 12) {
          query3 = '151/query?';
        } 
        // else if (this.project_id == 199) {
        //   query3 = '44/query';
        // }
        else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
          query3 = '6300/query';
        }

        if (query3 != '') {
          //let query3 = '151/query?';
          const params3 = new HttpParams()
            .set('where', filter)
            .set('groupByFieldsForStatistics', ownership_key)
            .set('orderByFields', 'Plot_A_Ha_total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"'+ onStatisticField_key +'","outStatisticFieldName":"Plot_A_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');

          this.dashboardService.get_dynamic_chart_service(query3, params3).subscribe((response: any) => {
            this.ownership = [];
            if (response != null && response != undefined) {
              response.features.forEach((feature, index) => {
                const attributes = feature.attributes;
                this.ownership.push({ value: parseFloat((attributes.Plot_A_Ha_total).toFixed(2)), name: attributes.Ownership, color: this.ownershipcolor[index] });
              });
              this.initChart(
                this.ownershipChart.nativeElement,
                this.ownershipLegends.nativeElement,
                'Ownership',
                this.ownership
              );
            }
          }, (error: any) => { })
        }


        //Land Type
        let query4 = '';
        if (this.project_id == 7 || this.project_id == 12) {
          query4 = '151/query?';
        } 
        // else if (this.project_id == 199) {
        //   query4 = '44/query';
        // }
        else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
          query4 = '6300/query';
        }

        if (query4 != '') {
          //let query4 = '151/query?';
          const params4 = new HttpParams()
            .set('where', filter)
            .set('groupByFieldsForStatistics', landType_key)
            .set('orderByFields', 'Plot_A_Ha_total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"'+ onStatisticField_key +'","outStatisticFieldName":"Plot_A_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');

          this.dashboardService.get_dynamic_chart_service(query4, params4).subscribe((response: any) => {
            this.land_type = [];
            if (response != null && response != undefined) {
              response.features.forEach((feature, index) => {
                const attributes = feature.attributes;
                this.land_type.push({ value: parseFloat((attributes.Plot_A_Ha_total).toFixed(2)), name: attributes.Land_Type, color: this.color[index] });
              });
              this.initChart(
                this.landTypeChart.nativeElement,
                this.landTypeLegends.nativeElement,
                'land Type',
                this.land_type
              );
            }
          }, (error: any) => { })
        }

      } else {
        this.initProcurementChart();
        this.initHoldingChart();
        this.initOwnershipChart();
        this.initLandTypeChart();
      }
    }
  }
  initLandInUseChart() {
    if (environment.service_accessible) {
      let query = '50/query?';
      const params = new HttpParams()
        .set('groupByFieldsForStatistics', 'Procurement_Purpose')
        .set('outStatistics', JSON.stringify([
          {
            "statisticType": "count",
            "onStatisticField": "Procurement_Purpose",
            "outStatisticFieldName": "Purpose_Count"
          }
        ]))
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');

      this.dashboardService.get_dynamic_chart_service(query, params)
        .subscribe((response: any) => {
          if (response && response.features?.length) {
            const total = response.features.reduce((sum, f) => sum + f.attributes.Purpose_Count, 0);

            const data = response.features.map((f, index) => {
              const attributes = f.attributes;
              const percent = (attributes.Purpose_Count / total) * 100;
              return {
                name: attributes.Procurement_Purpose,
                value: parseFloat(percent.toFixed(2)),
                color: this.color[index]
              };
            });

            this.initChart(
              this.landInUseChart.nativeElement,
              this.landInUseLegends.nativeElement,
              'Procurement Purpose (%)',
              data
            );
          }
        }, (error: any) => { });
    }
  }


  initMasterDropDownValue(){
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");

    // Procurement Status
    let query;
    let params;
    
    if(this.project_id == 7){
      query = '151/query?';
      if(isMergedService){
        params = new HttpParams()
        .set('where', `1=1 AND Location = '${locationValue}'`)
        .set('outFields', 'Procurem_1')
        .set('orderByFields','Procurem_1')
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params = new HttpParams()
        .set('where', `1=1`)
        .set('outFields', 'Procurem_1')
        .set('orderByFields','Procurem_1')
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
    }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
      query = '6300/query?';
      params = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', 'Procurem_1')
          .set('orderByFields','Procurem_1')
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
    }
    else if(this.project_id == 12 || this.project_id == 1){ // Dhamra // Mundra
      query = '151/query?';
      if(isMergedService){
        params = new HttpParams()
        .set('where', `1=1 AND Location = '${locationValue}'`)
        .set('outFields', 'Procurement_Status')
        .set('orderByFields','Procurement_Status')
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params = new HttpParams()
        .set('where', `1=1`)
        .set('outFields', 'Procurement_Status')
        .set('orderByFields','Procurement_Status')
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
    }


    this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
      if (response != null && response.features) {
        this.procurementStatusList = [];
        response.features.forEach((feature, index) => {
          const Procurem_1 = feature.attributes?.Procurem_1;
          if (Procurem_1 && Procurem_1.trim() !== "") { this.procurementStatusList.push({ value: Procurem_1.trim() }); }
        })
      }
    });


    // Holding Status
    let query1;
    let params1;
    
    if(this.project_id == 7){
      query1 = '151/query?';
      if(isMergedService){
        params1 = new HttpParams()
        .set('where', `1=1 AND Location = '${locationValue}'`)
        .set('outFields', 'Holding_St')
        .set('orderByFields','Holding_St')
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
      params1 = new HttpParams()
          .set('where', `1=1`)
          .set('outFields', 'Holding_St')
          .set('orderByFields','Holding_St')
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
    }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
      query1 = '6300/query?';
      params1 = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', 'Holding_St')
          .set('orderByFields','Holding_St')
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
    }
    else if(this.project_id == 12 || this.project_id == 1){ // Dhamra // Mundra
      query1 = '151/query?';
      if(isMergedService){
        params1 = new HttpParams()
        .set('where', `1=1 AND Location = '${locationValue}'`)
        .set('outFields', 'Holding_Status')
        .set('orderByFields','Holding_Status')
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
      params1 = new HttpParams()
          .set('where', `1=1`)
          .set('outFields', 'Holding_Status')
          .set('orderByFields','Holding_Status')
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
    }


    this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
      if (response != null && response.features) {
        this.holdingList = [];
        response.features.forEach((feature, index) => {
          const Holding_St = feature.attributes?.Holding_St;
          if (Holding_St && Holding_St.trim() !== "") { this.holdingList.push({ value: Holding_St.trim() }); }
        })
      }
    });


    // Ownership Type
    let query2;
    let params2;
    if(this.project_id == 7 || this.project_id == 12 || this.project_id == 1){
      query2 = '151/query?';
      if(isMergedService){
        params2 = new HttpParams()
        .set('where', `1=1 AND Location = '${locationValue}'`)
        .set('outFields', 'Ownership')
        .set('orderByFields','Ownership')
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params2 = new HttpParams()
        .set('where', `1=1`)
        .set('outFields', 'Ownership')
        .set('orderByFields','Ownership')
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson'); 
      }
    }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
      query2 = '6300/query?';
      params2 = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', 'Ownership')
          .set('orderByFields','Ownership')
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
    }


    this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
      if (response != null && response.features) {
        this.ownershipList = [];
        response.features.forEach((feature, index) => {
          const Ownership = feature.attributes?.Ownership;
          if (Ownership && Ownership.trim() !== "") { this.ownershipList.push({ value: Ownership.trim() }); }
        })
      }
    });


    // Land Type Master
    let query3;
    let params3;
    if(this.project_id == 7 || this.project_id == 12 || this.project_id == 1){
      query3 = '151/query?';
      if(isMergedService){
        params3 = new HttpParams()
        .set('where', `1=1 AND Location = '${locationValue}'`)
        .set('outFields', 'Land_Type')
        .set('orderByFields','Land_Type')
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
      params3 = new HttpParams()
          .set('where', `1=1`)
          .set('outFields', 'Land_Type')
          .set('orderByFields','Land_Type')
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
    }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
      query3 = '6300/query?';
      params3 = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', 'Land_Type')
          .set('orderByFields','Land_Type')
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
    }


    this.dashboardService.get_dynamic_chart_service(query3, params3).subscribe((response: any) => {
      if (response != null && response.features) {
        this.landTypeList = [];
        response.features.forEach((feature, index) => {
          const Land_Type = feature.attributes?.Land_Type;
          if (Land_Type && Land_Type.trim() !== "") { this.landTypeList.push({ value: Land_Type.trim() }); }
        })
      }
    });

  }
}
