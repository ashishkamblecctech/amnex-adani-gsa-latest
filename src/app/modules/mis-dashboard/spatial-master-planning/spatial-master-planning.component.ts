import { Component, ElementRef, ViewChild, OnInit, AfterViewInit, Renderer2, OnDestroy, HostListener } from '@angular/core';
import * as echarts from 'echarts';
import { initialize } from 'esri/identity/IdentityManager';
import { PhasewiseBreakup } from './PhasewiseBreakup';
import { ProposedLandBreakup } from './ProposedLandBreakup';
import { DevelopmentStatus } from './DevelopmentStatus';
import { loadModules } from 'esri-loader';
import { environment } from '../../../../environments/environment.development';
import { DashboardService } from '../../../common/services/dashboard.service';
import { HttpParams } from '@angular/common/http';
import { FormGroup, FormBuilder } from '@angular/forms';
import { debounceTime, Subject } from 'rxjs';
import { LoaderService } from '../../../common/services/loader';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';
import e from 'express';


@Component({
  selector: 'app-spatial-master-planning',
  templateUrl: './spatial-master-planning.component.html',
  styleUrls: ['./spatial-master-planning.component.scss']
})
export class SpatialMasterPlanningComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('phasewiseBreakupChart', { static: false }) phasewiseBreakupChart: ElementRef;
  @ViewChild('phasewiseBreakupLegends', { static: false }) phasewiseBreakupLegends: ElementRef;
  @ViewChild('proposedLandUseBreakupChart', { static: false }) proposedLandUseBreakupChart: ElementRef;
  @ViewChild('proposedLandUseBreakupLegends', { static: false }) proposedLandUseBreakupLegends: ElementRef;
  @ViewChild('developmentStatusChart', { static: false }) developmentStatusChart: ElementRef;
  @ViewChild('developmentStatusLegends', { static: false }) developmentStatusLegends: ElementRef;
  @ViewChild('phasewiseBreakupChart_KA5', { static: false }) phasewiseBreakupChart_KA5: ElementRef;

  public loadingState = 0; // Track loading state
  private loadingStateSubject: Subject<number> = new Subject();

  charts: { chart: echarts.ECharts, resizeHandler: () => void }[] = [];
  filterMasterPlannigForm: FormGroup;

  // public total_project_area = parseFloat((190.86+20.55+3.1+22.9+4.34+1.54+12.11).toFixed(2));
  // public port_operational_area = 190.86;
  // public other_port_area_boundary = parseFloat((20.55+3.1+22.9+4.34+1.54+12.11).toFixed(2));

  public total_project_area = parseFloat((0.0 + 0. + 0.0 + 0.0 + 0.0 + 0.0 + 0.0).toFixed(2));
  public port_operational_area = 0.0;
  public other_port_area_boundary = parseFloat((0.0 + 0.0 + 0.0 + 0.0 + 0.0 + 0.0).toFixed(2));

  public has_total_project_area = false;
  public has_port_operational_area = false;
  public has_other_port_area_boundary = false;

  public phasewise_breakup: any[] = [];


  public proposed_land_use_breakup: any[] = [];
  public development_status: any[] = [];

  public has_phasewise_breakup = false;
  public has_proposed_land_use_breakup = false;
  public has_development_status = false;

  public color = ['#9D2F7A', '#E69200', '#028BC3', '#C93636', '#438BE3', '#4B54A5', '#85929e', '#5b2c6f', '#9b59b6', '#a9cce3', '#a3e4d7', '#a3e4d7', '#a3e4d7', '#d5f5e3', '#f9e79f'];
  public phasingList = [{ 'value': 'Phase 1' }, { 'value': 'Phase 2' }];
  public proposedLandUseList = [{ 'value': 'Agriculture' }, { 'value': 'Industrial' }, { 'value': 'Land for Future Development' }, { 'value': 'Natural Features' }, { 'value': 'Other Facilities & Amenities' },
  { 'value': 'Port Backup Yard Zone' }, { 'value': 'Port Facilities & Amenities' }, { 'value': 'Port Marine Zone' }, { 'value': 'Social Infrastructure' }, { 'value': 'Transportation' }, { 'value': 'Utility' }];
  public developmentStatusList = [{ 'value': 'Developed' }, { 'value': 'Proposed' }];

  public label_1 = "Total Project Area";
  public label_2 = "Port Operational Area";
  public label_3 = "Other Port Area Boundary";

  public project_id;

  constructor(private renderer: Renderer2, private dashboardService: DashboardService, private fb: FormBuilder, private loaderService: LoaderService,
    private performanceDashboardService: PerformanceDashboardService) {
    this.filterMasterPlannigForm = this.fb.group({
      phasing: [''],
      proposedLandUse: [''],
      developmentStatus: ['']
    })
    this.loadingStateSubject
      .subscribe(value => {
        if (value == 0) {
          this.loaderService.hide(); // Hide loader when not loading
        } else {
          this.loaderService.show(1); // Show loader when loading
        }
      });
  }

  ngOnInit(): void {
    this.project_id = parseInt(localStorage.getItem("project_id"));
    this.initMasterDropDownValue();
    this.initializeDefaultValue();
  }

  ngAfterViewInit(): void {

    // Phasewise Breakup
    // this.initChart(
    //   this.phasewiseBreakupChart.nativeElement,
    //   this.phasewiseBreakupLegends.nativeElement,
    //   'Phasewise Breakup',
    //   [
    //     { value: 150, name: 'First Phase', color: '#9D2F7A' },
    //     { value: 150, name: 'Second Phase', color: '#E69200' },
    //     { value: 80, name: 'Third Phase', color: '#028BC3' }
    //   ]
    // );



    // Proposed Land Use Breakup
    // this.initChart(
    //   this.proposedLandUseBreakupChart.nativeElement,
    //   this.proposedLandUseBreakupLegends.nativeElement,
    //   'Proposed Land Use Breakup',
    //   [
    //     { value: 50, name: 'Agriculture', color: '#C93636' },
    //     { value: 250, name: 'Utility', color: '#438BE3' },
    //     { value: 150, name: 'Port & Breakup', color: '#4B54A5' },
    //     { value: 150, name: 'Industrial', color: '#E69200' },
    //     { value: 150, name: 'Transport', color: '#9D2F7A' },
    //     { value: 150, name: 'Social Infrastructure', color: '#028BC3' }
    //   ]
    // );



    // Development Status
    // this.initChart(
    //   this.developmentStatusChart.nativeElement,
    //   this.developmentStatusLegends.nativeElement,
    //   'Development Status',
    //   [
    //     { value: 150, name: 'Developed', color: '#E69200' },
    //     { value: 150, name: 'Proposed', color: '#028BC3' }
    //   ]
    // );
    if( this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel(85) // Muldwarka(84) // Sanghipuram (Cement)(199)
    this.initializePhasewiseBreakupChart();
    this.initializeProposedLandUseBreakupChart();
    this.initializeDevelopmentStatusChart();
    }else if(this.project_id == 224){
      this.initializePhasewiseBreakupChart();
    }else if(this.project_id == 7 || this.project_id == 12){  // Vizhinjam(7) // Dhamra(12)
      this.initializePhasewiseBreakupChart();
      this.initializeProposedLandUseBreakupChart();
      this.initializeDevelopmentStatusChart();
    }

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
  initTreemapChart(chartElement: any, title: string, data: any[]): void {
    const chart = echarts.init(chartElement);
    const option = {
      title: {
        text: title,
        left: 'center',
        show: false
      },
      tooltip: {
        trigger: 'item'
      },
      series: [
        {
          type: 'treemap',
          width: "100%",
          height: "100%",
          nodeClick: false,
          data: data.map(item => ({
            value: item.value,
            name: item.name,
            itemStyle: {
              color: item.color
            }
          })),
          label: {
            show: true,
            formatter: '{c}\n{b}',
            textStyle: {
              fontSize: 14,
              fontWeight: 'bold'
            }
          },
          roam: false,
          leafDepth: 1
        }
      ]
    };

    chart.setOption(option);

    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);

    // Store the chart and its resize handler for cleanup
    this.charts.push({ chart, resizeHandler });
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

    const resizeHandler = () => setTimeout(() => {
      chart.resize()
    }, 100);;
    window.addEventListener('resize', resizeHandler);

    // Store the chart and its resize handler for cleanup
    this.charts.push({ chart, resizeHandler });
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

    // Total Project Area
    if (environment.service_accessible) {
      this.total_project_area = 0;
      let query = '';
      let params: HttpParams;

      if (this.project_id == 224) { // Khavda
        query = '47/query?';
        params = new HttpParams()
          .set('where', '1=1')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      } else if (this.project_id == 7) { // Vizhinzam
        query = '10/query?';
        params = new HttpParams()
          .set('where', `Level_2 IN ('Other Port Area Boundary','Port Operational Boundary')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      } else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) {  // Panvel // Cement // Panvel// Muldwarka // Sanghipuram (Cement)

        this.label_2 = "Cement Handling Facility";
        this.label_3 = "Jetty Area";
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");

        query = '300/query?';

        if (isMergedService) {
          params = new HttpParams()
            .set('where', `Level_3 IN ('Cement Handling Facility Boundary','Cement Jetty Operation Boundary','Port Water Limits') AND Location='${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params = new HttpParams()
            .set('where', `Level_3 IN ('Cement Handling Facility Boundary','Cement Jetty Operation Boundary')`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }

      }
      else if (this.project_id == 12 || this.project_id == 1) {  // Dhamra // Mundra
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");

        query = '10/query?';

        if (isMergedService) {
          params = new HttpParams()
            .set('where', `Classification IN ('ISPS Boundary','Port Operational Boundary') AND Location='${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params = new HttpParams()
            .set('where', `Classification IN ('ISPS Boundary','Port Operational Boundary')`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }

      }


      if (query != '') {
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
          (response: any) => {
            if (response?.features?.length) {
              response.features.forEach((feature: any) => {
                const area = feature.attributes?.Area_Ha_Total;
                if (area !== undefined && !isNaN(area)) {
                  this.total_project_area = parseFloat(area.toFixed(2));
                  this.has_total_project_area = true;
                }
              });
            }
          },
          (error: any) => {
            console.error('Error fetching total project area:', error);
          }
        );
      }
    } else {
      this.total_project_area = parseFloat((190.86 + 20.55 + 3.1 + 22.9 + 4.34 + 1.54 + 12.11).toFixed(2));
      this.has_total_project_area = true;
    }


    // Port Operational Area
    if (environment.service_accessible) {
      this.port_operational_area = 0;
      let query = '';
      let params: HttpParams;

      if (this.project_id == 7) {
        query = '10/query?';
        params = new HttpParams()
          .set('where', `Level_2 IN ('Port Operational Boundary')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel// Muldwarka // Sanghipuram (Cement)
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");


        query = '300/query?';

        if (isMergedService) {
          params = new HttpParams()
            .set('where', `Level_3 IN ('Cement Jetty Operation Boundary') AND Location='${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params = new HttpParams()
            .set('where', `Level_3 IN ('Cement Jetty Operation Boundary')`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
      }

      else if(this.project_id == 12 || this.project_id == 1){ // Dhamra // Mundra

        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        query = '10/query?'

        if (isMergedService) {
          params = new HttpParams()
            .set('where', `Classification IN ('Port Operational Boundary') AND Location='${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params = new HttpParams()
            .set('where', `Classification IN ('Port Operational Boundary')`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }

      }

      if (query != '') {
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              if (attributes.Area_Ha_Total !== undefined && !isNaN(attributes.Area_Ha_Total)) {
                this.port_operational_area = parseFloat((attributes.Area_Ha_Total).toFixed(2));
                this.has_port_operational_area = true;
              }
            });
          }
        }, (error: any) => { })
      }
    }
    else {
      this.port_operational_area = 190.86;
      this.has_port_operational_area = true;
    }


    // Port Water Limit Area
    if (environment.service_accessible) {
      this.other_port_area_boundary = 0;
      let query = '';
      let params: HttpParams;

      if (this.project_id == 7){
        query = '10/query?';
        params = new HttpParams()
        .set('where', `Level_2 IN ('Other Port Area Boundary')`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka // Sanghipuram (Cement)
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        
        query = '300/query?';

        if(isMergedService){
        params = new HttpParams()
          .set('where', `Level_3 IN ('Cement Jetty Operation Boundary','Port Water Limits') AND Location='${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
          .set('where', `Level_3 IN ('Cement Jetty Operation Boundary')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      }
      else if(this.project_id == 12 || this.project_id == 1){ // Dhamra // Mundra
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");

        query = '10/query?';

        if (isMergedService) {
          params = new HttpParams()
            .set('where', `Classification IN ('Other Port Area Boundary') AND Location='${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params = new HttpParams()
            .set('where', `Classification  IN ('Other Port Area Boundary')`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
      }

      if(query != ''){
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              if (attributes.Area_Ha_Total !== undefined && !isNaN(attributes.Area_Ha_Total)) {
                this.other_port_area_boundary = parseFloat((attributes.Area_Ha_Total).toFixed(2));
                this.has_other_port_area_boundary = true;
              }
            });
          }
        }, (error: any) => { })
      }
    } else {
      this.other_port_area_boundary = parseFloat((20.55 + 3.1 + 22.9 + 4.34 + 1.54 + 12.11).toFixed(2));
      this.has_other_port_area_boundary = true;
    }

  }

  initializePhasewiseBreakupChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (environment.service_accessible) {
      //let query = '157/query?where=Phasing IN ("Phase 1","Phase 2")&groupByFieldsForStatistics=Phasing&outStatistics=[{"statisticType":"count","onStatisticField":"Phasing","outStatisticFieldName":"Phasing_Count"}]&featureEncoding=esriDefault&f=pjson'

      let query = '';
      let params: HttpParams;
      if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) { // Vizhinjam(7) // Dhamra(12) // Mundra(1)
        query = '157/query?';

        if(isMergedService){
          params = new HttpParams()
          .set('where', `Phasing IN ('Phase 1','Phase 2') AND Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Phasing')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Phasing IN ('Phase 1','Phase 2')`)
          .set('groupByFieldsForStatistics', 'Phasing')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');          
        }
      }
      //  else if (this.project_id == 199) {
      //   query = '6/query?';
      //   params = new HttpParams()
      //     .set('where', `Phasing IN ('Phase 1','Phase 2')`)
      //     .set('groupByFieldsForStatistics', 'Phasing')
      //     .set('orderByFields', 'Area_Ha_Total desc')
      //     .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
      //     .set('featureEncoding', 'esriDefault')
      //     .set('f', 'pjson');
      // } 
      else if (this.project_id == 224) {
        query = '47/query?';
        params = new HttpParams()
          .set('where', `Sub_Classification IN ('Phase 01','Phase 02', 'Phase 03', 'Phase 04', 'Phase 05')`)
          .set('groupByFieldsForStatistics', 'Sub_Classification')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel// Muldwarka // Sanghipuram (Cement)

        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        query = '6500/query?';
        params = new HttpParams()
          .set('where', `Phasing IN ('Phase 1','Phase 2') AND Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Phasing')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }

      if (query != '') {
        //let query = '157/query';
        this.incrementLoadingState();
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          this.has_phasewise_breakup = true;
          this.phasewise_breakup = [];
          if (response != null && response.features) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              if (this.project_id == 224) {
                this.phasewise_breakup.push({ value: parseFloat((attributes.Area_Ha_Total).toFixed(2)), name: attributes.Sub_Classification, color: this.color[index] });
                this.phasewise_breakup.sort((a, b) => {
                  // Extract the number from the name, e.g., 'Phase 02' → 2
                  const numA = parseInt(a.name.replace('Phase ', ''), 10);
                  const numB = parseInt(b.name.replace('Phase ', ''), 10);
                  return numA - numB;
                });
              } else {
                this.phasewise_breakup.push({ value: parseFloat((attributes.Area_Ha_Total).toFixed(2)), name: attributes.Phasing, color: this.color[index] });
              }
            });
            if(this.project_id == 224){
              this.initTreemapChart(
                this.phasewiseBreakupChart_KA5.nativeElement,
                'Port Backup Area',
                this.phasewise_breakup
              );
            }else{
            this.initChart(
              this.phasewiseBreakupChart.nativeElement,
              this.phasewiseBreakupLegends.nativeElement,
              'Phasewise Breakup',
              this.phasewise_breakup
            );
          }
          }
          this.decrementLoadingState();
        }, (error: any) => {
          this.decrementLoadingState();
        })
      }

    } else {
      //static
      this.has_phasewise_breakup = true;
      this.phasewise_breakup = [];
      let response = PhasewiseBreakup;
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.phasewise_breakup.push({ value: attributes.Phasing_Count, name: attributes.Phasing, color: this.color[index] });
        });
        this.initChart(
          this.phasewiseBreakupChart.nativeElement,
          this.phasewiseBreakupLegends.nativeElement,
          'Phasewise Breakup',
          this.phasewise_breakup
        );
      }
    }
  }


  initializeProposedLandUseBreakupChart() {

    if (environment.service_accessible) {
      //let query = '157/query?groupByFieldsForStatistics=Level_2&outStatistics=[{"statisticType":"count","onStatisticField":"Level_2","outStatisticFieldName":"Level2_Count"}]&featureEncoding=esriDefault&f=pjson'

      let query = '';
      var params: any;
      if (this.project_id == 7) {
        query = '157/query?';
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        if (isMergedService) {

          params = new HttpParams()
            .set('where', `Location = '${locationValue}'`)
            .set('groupByFieldsForStatistics', 'Level_2')
            .set('orderByFields', 'Area_Ha_Total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');

        }
        else {

          params = new HttpParams()
            .set('groupByFieldsForStatistics', 'Level_2')
            .set('orderByFields', 'Area_Ha_Total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
      }
      // else if (this.project_id == 199) {
      //   query = '6/query?';
      // }
      else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel// Muldwarka // Sanghipuram (Cement)
        query = '6500/query?';
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        if (isMergedService) {

          params = new HttpParams()
            .set('where', `Location = '${locationValue}'`)
            .set('groupByFieldsForStatistics', 'Level_2')
            .set('orderByFields', 'Area_Ha_Total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');

        }
        else {

          params = new HttpParams()
            .set('groupByFieldsForStatistics', 'Level_2')
            .set('orderByFields', 'Area_Ha_Total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
      }

      else if(this.project_id == 12 || this.project_id == 1){ // Dhamra // Mundra
        query = '157/query?';
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
        if (isMergedService) {

          params = new HttpParams()
            .set('where', `Location = '${locationValue}'`)
            .set('groupByFieldsForStatistics', 'Classification')
            .set('orderByFields', 'Area_Ha_Total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');

        }
        else {

          params = new HttpParams()
            .set('groupByFieldsForStatistics', 'Classification')
            .set('orderByFields', 'Area_Ha_Total desc')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
      }

      if (query != '') {
        //let query = '157/query';
        this.incrementLoadingState();
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {

          this.has_proposed_land_use_breakup = true;
          this.proposed_land_use_breakup = [];
          if (response != null && response.features) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              const Area_Ha_Total = parseFloat((attributes.Area_Ha_Total).toFixed(2));
              if (Area_Ha_Total != 0) {
                this.proposed_land_use_breakup.push({ value: Area_Ha_Total, name: attributes.Level_2, color: this.color[index] });
              }
            });
            this.initChart(
              this.proposedLandUseBreakupChart.nativeElement,
              this.proposedLandUseBreakupLegends.nativeElement,
              'Proposed Land Use Breakup',
              this.proposed_land_use_breakup
            );
          }
          this.decrementLoadingState()
        }, (error: any) => {
          this.decrementLoadingState()
        })
      }

    } else {
      this.has_proposed_land_use_breakup = true;
      this.proposed_land_use_breakup = [];
      let response = ProposedLandBreakup; // response
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.proposed_land_use_breakup.push({ value: attributes.Level2_Count, name: attributes.Level_2, color: this.color[index] });
        });
        this.initChart(
          this.proposedLandUseBreakupChart.nativeElement,
          this.proposedLandUseBreakupLegends.nativeElement,
          'Proposed Land Use Breakup',
          this.proposed_land_use_breakup
        );
      }
    }

  }

  initializeDevelopmentStatusChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (environment.service_accessible) {
      //let query = '157/query?where=Developmen IN ("Developed","Proposed")&groupByFieldsForStatistics=Developmen&outStatistics=[{"statisticType":"count","onStatisticField":"Developmen","outStatisticFieldName":"development_status_count"}]&featureEncoding=esriDefault&f=pjson'
      var params: any;
      let query = '';
      if (this.project_id == 7) {
        query = '157/query?';

        if(isMergedService){
          params = new HttpParams()
          .set('where', `Developmen IN ('Developed','Proposed') AND Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Developmen')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
           params = new HttpParams()
          .set('where', `Developmen IN ('Developed','Proposed')`)
          .set('groupByFieldsForStatistics', 'Developmen')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        
      } 
      // else if (this.project_id == 199) {
      //   query = '6/query?';
      // }
      else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel// Muldwarka // Sanghipuram (Cement)
        query = '6500/query?';

        if(isMergedService){
          params = new HttpParams()
          .set('where', `Developmen IN ('Developed','Proposed') AND Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Developmen')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
           params = new HttpParams()
          .set('where', `Developmen IN ('Developed','Proposed')`)
          .set('groupByFieldsForStatistics', 'Developmen')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      }

      else if(this.project_id == 12 || this.project_id == 1){ // Dhamra // Mundra
        query = '157/query?';

        if(isMergedService){
          params = new HttpParams()
          .set('where', `Development_Status IN ('Developed','Proposed') AND Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Development_Status')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
           params = new HttpParams()
          .set('where', `Development_Status IN ('Developed','Proposed')`)
          .set('groupByFieldsForStatistics', 'Development_Status')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if (query != '') {
        //let query = '157/query';
        
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          this.has_development_status = true;
          this.incrementLoadingState();
          this.development_status = [];
          if (response != null && response.features) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              const Area_Ha_Total = attributes.Area_Ha_Total;
              if (Area_Ha_Total != 0) {
                this.development_status.push({ value: Area_Ha_Total, name: attributes.Developmen, color: this.color[index] });
              }
            });
            this.initChart(
              this.developmentStatusChart.nativeElement,
              this.developmentStatusLegends.nativeElement,
              'Development Status',
              this.development_status
            );
          }
          this.decrementLoadingState();
        }, (error: any) => {
          this.decrementLoadingState();
        })
      }

    } else {
      this.has_development_status = true;
      this.development_status = [];
      let response = DevelopmentStatus; // response
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.development_status.push({ value: attributes.development_status_count, name: attributes.Developmen, color: this.color[index + 5] });
        });
        this.initChart(
          this.developmentStatusChart.nativeElement,
          this.developmentStatusLegends.nativeElement,
          'Development Status',
          this.development_status
        );
      }
    }
  }


  searchMasterPlanning() {
    if (this.filterMasterPlannigForm.valid) {
      //console.log(this.filterMasterPlannigForm.value);
      let phasing = this.filterMasterPlannigForm.value.phasing;
      let proposedLandUse = this.filterMasterPlannigForm.value.proposedLandUse;
      let developmentStatus = this.filterMasterPlannigForm.value.developmentStatus;
      let filter = '';

      var phasing_key: any = "Phasing";
      var proposedLandUse_key: any = "Level_2";
      var developmentStatus_key: any = "Developmen";
      var area_ha_key: any = "Area_Ha";

      if(this.project_id == 12 || this.project_id == 1){ // Dhamra // Mundra
        phasing_key = "Phasing";
        proposedLandUse_key = "Classification";
        developmentStatus_key = "Development_Status";
      }
      else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84 || this.project_id == 7 ||this.project_id == 224){
        phasing_key = "Phasing";
        proposedLandUse_key = "Level_2";
        developmentStatus_key = "Developmen";
      }

      if (phasing != '') {
        if (filter != '') {
          filter = filter + " AND " + phasing_key + " IN ('" + phasing + "')";
        } else {
          filter =  phasing_key + " IN ('" + phasing + "')";
        }
      }

      if (proposedLandUse != '') {
        if (filter != '') {
          filter = filter + " AND " + proposedLandUse_key + " IN ('" + proposedLandUse + "')";
        } else {
          filter = proposedLandUse_key + " IN ('" + proposedLandUse + "')";
        }
      }

      if (developmentStatus != '') {
        if (filter != '') {
          filter = filter + " AND " + developmentStatus_key + " IN ('" + developmentStatus + "')";
        } else {
          filter = developmentStatus_key + " IN ('" + developmentStatus + "')";
        }
      }

        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");

      if (filter != '') {

        if(isMergedService){
          filter = filter + " AND Location = '" + locationValue + "'";
        }

        // Phasewise Breakup
        let query1 = '';
        if (this.project_id == 7 || this.project_id == 12  || this.project_id == 1) {
          query1 = '157/query?';
        } 
        // else if (this.project_id == 199) {
        //   query1 = '6/query?';
        // }
        else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel// Muldwarka // Sanghipuram (Cement)
          query1 = '6500/query?';
        }
        

        //let query1 = '157/query';
        const params1 = new HttpParams()
          .set('where', filter)
          .set('groupByFieldsForStatistics', phasing_key)
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          this.phasewise_breakup = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              const Area_Ha_Total = attributes.Area_Ha_Total;
              this.phasewise_breakup.push({ value: Area_Ha_Total, name: attributes.Phasing, color: this.color[index] });
            });
            this.initChart(
              this.phasewiseBreakupChart.nativeElement,
              this.phasewiseBreakupLegends.nativeElement,
              'Phasewise Breakup',
              this.phasewise_breakup
            );
          }
        }, (error: any) => { })



        // Proposed Land Use Brekup
        let query2 = '';
        if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) {
          query2 = '157/query?';
        } 
        // else if (this.project_id == 199) {
        //   query2 = '6/query?';
        // }
        else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel// Muldwarka // Sanghipuram (Cement)
          query2 = '6500/query?';
        }

        //let query2 = '157/query';
        const params2 = new HttpParams()
          .set('where', filter)
          .set('groupByFieldsForStatistics', proposedLandUse_key)
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
          this.proposed_land_use_breakup = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              const Area_Ha_Total = attributes.Area_Ha_Total;
              if (Area_Ha_Total != 0) {
                this.proposed_land_use_breakup.push({ value: Area_Ha_Total, name: attributes.Level_2, color: this.color[index] });
              }
            });
            this.initChart(
              this.proposedLandUseBreakupChart.nativeElement,
              this.proposedLandUseBreakupLegends.nativeElement,
              'Proposed Land Use Breakup',
              this.proposed_land_use_breakup
            );
          }
        }, (error: any) => { })



        // Development Status
        let query3 = '';
        if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) {
          query3 = '157/query?';
        } 
        // else if (this.project_id == 199) {
        //   query3 = '6/query?';
        // }
        else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel// Muldwarka // Sanghipuram (Cement)
          query3 = '6500/query?';
        }
        //let query3 = '157/query';
        const params3 = new HttpParams()
          .set('where', filter)
          .set('groupByFieldsForStatistics', developmentStatus_key)
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        this.dashboardService.get_dynamic_chart_service(query3, params3).subscribe((response: any) => {
          this.development_status = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              const Area_Ha_Total = attributes.Area_Ha_Total;
              this.development_status.push({ value: Area_Ha_Total, name: attributes.Developmen, color: this.color[index] });
            });
            this.initChart(
              this.developmentStatusChart.nativeElement,
              this.developmentStatusLegends.nativeElement,
              'Development Status',
              this.development_status
            );
          }
        }, (error: any) => { })

      }
      else {
        this.initializePhasewiseBreakupChart();
        this.initializeProposedLandUseBreakupChart();
        this.initializeDevelopmentStatusChart();
      }

    }
  }
  private incrementLoadingState(): void {
    this.loadingState++;
    this.loadingStateSubject.next(this.loadingState); // Emit the new value
  }

  private decrementLoadingState(): void {
    this.loadingState = Math.max(0, this.loadingState - 1); // Ensure it doesn't go negative
    this.loadingStateSubject.next(this.loadingState); // Emit the new value
  }

  initMasterDropDownValue(){
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");

    // Phasing
    let query;
    let params;
    
    if(this.project_id == 7 || this.project_id == 12 || this.project_id == 1){ // Vizhinjam(7) // Dhamra(12) // Mundra(1)
      query = '157/query?';

      if (isMergedService) {
        params = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', 'Phasing')
          .set('orderByFields', 'Phasing')
          .set('returnDistinctValues', true)
          .set('returnGeometry', false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
      else {

        params = new HttpParams()
          .set('where', `1=1`)
          .set('outFields', 'Phasing')
          .set('orderByFields', 'Phasing')
          .set('returnDistinctValues', true)
          .set('returnGeometry', false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
    }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka // Sanghipuram (Cement)
      query = '6500/query?';
      params = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', 'Phasing')
          .set('orderByFields','Phasing')
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
    }


    this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
      if (response != null && response.features) {
        this.phasingList = [];
        response.features.forEach((feature, index) => {
          const phasing = feature.attributes?.Phasing;
          if (phasing && phasing.trim() !== "") { this.phasingList.push({ value: phasing.trim() }); }
        })
      }
    });


    //Proposed Land Use Breakup
    let query1;
    let params1;
    let outFieldsClassification = 'Level_2';
    if(this.project_id == 7){
      query1 = '157/query?';
      if(isMergedService){
        params1 = new HttpParams()
        .set('where', `1=1 AND Location = '${locationValue}'`)
        .set('outFields', outFieldsClassification)
        .set('orderByFields',outFieldsClassification)
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson'); 
      }
      else{
      params1 = new HttpParams()
          .set('where', `1=1`)
          .set('outFields', outFieldsClassification)
          .set('orderByFields',outFieldsClassification)
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
    }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka // Sanghipuram (Cement)
      query1 = '6500/query?';
      params1 = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', outFieldsClassification)
          .set('orderByFields',outFieldsClassification)
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
    }
    else if(this.project_id == 12 || this.project_id == 1){
      query1 = '157/query?';
      outFieldsClassification = 'Classification';
      if(isMergedService){
        params1 = new HttpParams()
        .set('where', `1=1 AND Location = '${locationValue}'`)
        .set('outFields', outFieldsClassification)
        .set('orderByFields',outFieldsClassification)
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson'); 
      }
      else{
      params1 = new HttpParams()
          .set('where', `1=1`)
          .set('outFields', outFieldsClassification)
          .set('orderByFields',outFieldsClassification)
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
    }


    this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
      if (response != null && response.features) {
        this.proposedLandUseList = [];
        response.features.forEach((feature, index) => {
          //const Level_2 = feature.attributes?.Level_2;
          const Level_2 = feature.attributes[outFieldsClassification];
          if (Level_2 && Level_2.trim() !== "") { this.proposedLandUseList.push({ value: Level_2.trim() }); }
        })
      }
    });


    // Development Status
    let query2;
    let params2;
    let outFieldsDevelopmentStatus;
    if(this.project_id == 7){
      outFieldsDevelopmentStatus = "Developmen";
      query2 = '157/query?';
      if(isMergedService){
        params2 = new HttpParams()
        .set('where', `1=1  AND Location = '${locationValue}'`)
        .set('outFields', outFieldsDevelopmentStatus)
        .set('orderByFields',outFieldsDevelopmentStatus)
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
      params2 = new HttpParams()
          .set('where', `1=1`)
          .set('outFields', outFieldsDevelopmentStatus)
          .set('orderByFields',outFieldsDevelopmentStatus)
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
    }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka // Sanghipuram (Cement)
      outFieldsDevelopmentStatus = "Developmen";
      query2 = '6500/query?';
      params2 = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', outFieldsDevelopmentStatus)
          .set('orderByFields',outFieldsDevelopmentStatus)
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
    }
    else if(this.project_id == 12 || this.project_id == 1){
      outFieldsDevelopmentStatus = "Development_Status";
      query2 = '157/query?';
      if(isMergedService){
        params2 = new HttpParams()
        .set('where', `1=1  AND Location = '${locationValue}'`)
        .set('outFields', outFieldsDevelopmentStatus)
        .set('orderByFields',outFieldsDevelopmentStatus)
        .set('returnDistinctValues', true)
        .set('returnGeometry',false)
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
      params2 = new HttpParams()
          .set('where', `1=1`)
          .set('outFields', outFieldsDevelopmentStatus)
          .set('orderByFields',outFieldsDevelopmentStatus)
          .set('returnDistinctValues', true)
          .set('returnGeometry',false)
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }
    } 

    this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
      if (response != null && response.features) {
        this.developmentStatusList = [];
        response.features.forEach((feature, index) => {
          const Developmen = feature.attributes[outFieldsDevelopmentStatus];
          if (Developmen && Developmen.trim() !== "") { this.developmentStatusList.push({ value: Developmen.trim() }); }
        })
      }
    });

  }
}
