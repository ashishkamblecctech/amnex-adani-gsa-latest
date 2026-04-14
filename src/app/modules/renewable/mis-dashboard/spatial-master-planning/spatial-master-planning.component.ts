import { Component, ElementRef, ViewChild, OnInit, AfterViewInit, Renderer2, OnDestroy, HostListener } from '@angular/core';
import * as echarts from 'echarts';
import { initialize } from 'esri/identity/IdentityManager';
import { PhasewiseBreakup } from './PhasewiseBreakup';
import { ProposedLandBreakup } from './ProposedLandBreakup';
import { DevelopmentStatus } from './DevelopmentStatus';
import { loadModules } from 'esri-loader';
import { environment } from '../../../../../environments/environment.development';
import { DashboardService } from '../../../../common/services/dashboard.service';
import { HttpParams } from '@angular/common/http';
import { FormGroup, FormBuilder } from '@angular/forms';
import { debounceTime, Subject } from 'rxjs';
import { LoaderService } from '../../../../common/services/loader';
import { PerformanceDashboardService } from '../../../../common/services/performance-dashboard.service';


@Component({
  selector: 'app-spatial-master-planning',
  templateUrl: './spatial-master-planning.component.html',
  styleUrls: ['./spatial-master-planning.component.scss']
})
export class SpatialMasterPlanningComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('phasewiseBreakupChart', { static: false }) phasewiseBreakupChart: ElementRef;
  @ViewChild('proposedLandUseBreakupChart', { static: false }) proposedLandUseBreakupChart: ElementRef;
  @ViewChild('developmentStatusChart', { static: false }) developmentStatusChart: ElementRef;

  public loadingState = 0; // Track loading state
  private loadingStateSubject: Subject<number> = new Subject();

  charts: { chart: echarts.ECharts, resizeHandler: () => void }[] = [];
  filterMasterPlannigForm: FormGroup;

  // Modal states
  public isMapOpen = false;
  public isPdfExportOpen = false;
  public isExporting = false;
  public exportComplete = false;
  
  // PDF Export options
  public selectedOptions = {
    includeKPIs: true,
    includeCharts: true,
    includeTables: true,
    includeMap: false,
    pageSize: 'A4',
    orientation: 'portrait'
  };

  // Plot details from API
  public plotAreas: any[] = [];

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
    this.project_id = localStorage.getItem("project_id");
    
    // Add sample test data for visualization testing
    //this.addSampleTestData();
    
    if (this.project_id != 199) {
      this.initializeDefaultValue();
    }
    
    // Fetch plot details for project 224
    if (this.project_id == 224) {
      this.initializePlotDetails();
    }
  }

  // Sample test data method for testing chart visibility
  addSampleTestData(): void {
    // Set sample KPI values
    this.total_project_area = 52367.23;
    this.port_operational_area = 8654.31;
    this.other_port_area_boundary = 12450.50;
    this.has_total_project_area = true;
    this.has_port_operational_area = true;
    this.has_other_port_area_boundary = true;

    // Sample data for Phasewise Breakup
    this.phasewise_breakup = [
      { value: 15234.50, name: 'Phase 1', color: '#9D2F7A' },
      { value: 18567.25, name: 'Phase 2', color: '#E69200' },
      { value: 12890.48, name: 'Phase 3', color: '#028BC3' },
      { value: 5675.00, name: 'Phase 4', color: '#C93636' }
    ];
    this.has_phasewise_breakup = true;

    // Sample data for Proposed Land Use Breakup
    this.proposed_land_use_breakup = [
      { value: 8250.30, name: 'Industrial', color: '#438BE3' },
      { value: 6540.75, name: 'Port Facilities', color: '#4B54A5' },
      { value: 5320.50, name: 'Transportation', color: '#9D2F7A' },
      { value: 4890.20, name: 'Utility', color: '#E69200' },
      { value: 3245.60, name: 'Social Infrastructure', color: '#028BC3' },
      { value: 2870.40, name: 'Agriculture', color: '#C93636' }
    ];
    this.has_proposed_land_use_breakup = true;

    // Sample data for Development Status
    this.development_status = [
      { value: 28450.80, name: 'Developed', color: '#E69200' },
      { value: 23916.43, name: 'Proposed', color: '#028BC3' }
    ];
    this.has_development_status = true;
  }

  ngAfterViewInit(): void {

    // Initialize charts with sample test data
    setTimeout(() => {
      // Only initialize if elements exist
      if (this.phasewiseBreakupChart && this.phasewise_breakup.length > 0) {
        this.initChart(
          this.phasewiseBreakupChart.nativeElement,
          'Phasewise Breakup',
          this.phasewise_breakup
        );
      }

      if (this.proposedLandUseBreakupChart && this.proposed_land_use_breakup.length > 0) {
        this.initChart(
          this.proposedLandUseBreakupChart.nativeElement,
          'Proposed Land Use Breakup',
          this.proposed_land_use_breakup
        );
      }

      if (this.developmentStatusChart && this.development_status.length > 0) {
        this.initChart(
          this.developmentStatusChart.nativeElement,
          'Development Status',
          this.development_status
        );
      }
    }, 100);

    // Original initialization logic for different project IDs
    if( this.project_id == 199){
    // this.initializePhasewiseBreakupChart();
    // this.initializeProposedLandUseBreakupChart();
    // this.initializeDevelopmentStatusChart();
    }else if(this.project_id == 224){
      this.initializePhasewiseBreakupChart();
      this.initializeProposedLandUseBreakupChart();
    }else if(this.project_id == 7){
      // this.initializePhasewiseBreakupChart();
      // this.initializeProposedLandUseBreakupChart();
      // this.initializeDevelopmentStatusChart();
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
  initChart(chartElement: any, title: string, data: any[]): void {
    const chart = echarts.init(chartElement);

    const option = {
      tooltip: {
        trigger: 'item'
      },
      series: [
        {
          name: title,
          type: 'pie',
          radius: ['23', '70%'],
          center: ['50%', '50%'],
          avoidLabelOverlap: true,
          label: {
            show: true,
            position: 'outside',
            formatter: '{b}: {d}%',
            overflow: 'none',
            fontSize: 12,
            lineHeight: 16
          },
          labelLine: {
            show: false
          },
          labelLayout: {
            hideOverlap: false,
            moveOverlap: 'shiftY'
          },
          data: data.map(item => ({ value: item.value, name: item.name }))
        }
      ],
      color: data.map(item => item.color)
    };

    chart.setOption(option);

    const resizeHandler = () => setTimeout(() => {
      chart.resize()
    }, 100);;
    window.addEventListener('resize', resizeHandler);

    // Store the chart and its resize handler for cleanup
    this.charts.push({ chart, resizeHandler });
  }



  initializeDefaultValue() {

    // Total Project Area
    if (environment.service_accessible) {
      this.total_project_area = 0;
      let query = '';
      let params: HttpParams;

      if (this.project_id == 224) {
        query = '48/query?';
        params = new HttpParams()
          .set('where', '1=1')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      } else {
        query = '10/query?';
        params = new HttpParams()
          .set('where', `Level_2 IN ('Other Port Area Boundary','Port Operational Boundary')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }

      this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
        (response: any) => {
          console.log('Total Project Area response:', response);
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
    } else {
      this.total_project_area = parseFloat((190.86 + 20.55 + 3.1 + 22.9 + 4.34 + 1.54 + 12.11).toFixed(2));
      this.has_total_project_area = true;
      console.log("Fallback total project area:", this.total_project_area);
    }

    // Port Operational Area
    if (environment.service_accessible) {
      this.port_operational_area = 0;

      let query = '44/query?';
      
      // const params = new HttpParams()
      //   .set('where', `Level_2 IN ('Port Operational Boundary')`)
      //   .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
      //   .set('featureEncoding', 'esriDefault')
      //   .set('f', 'pjson');
      const params = new HttpParams()
        .set('where', '1=1')  // ✅ Get all records
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          console.log('Integrated Plot Area:', response);
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.port_operational_area = parseFloat((attributes.Area_Ha_Total).toFixed(2));
            this.has_port_operational_area = true;
          });
        }
      }, (error: any) => { })
    } else {
      console.log("Fallback port operational area:", 190.86);
      this.port_operational_area = 190.86;
      this.has_port_operational_area = true;
    }

    if (this.project_id != 224) {
      // Port Operational Area
    


    // Port Water Limit Area
    if (environment.service_accessible) {
      this.other_port_area_boundary = 0;

      let query = '10/query?';
      const params = new HttpParams()
        .set('where', `Level_2 IN ('Other Port Area Boundary')`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.other_port_area_boundary = parseFloat((attributes.Area_Ha_Total).toFixed(2));
            this.has_other_port_area_boundary = true;
          });
        }
      }, (error: any) => { })
    } else {
      this.other_port_area_boundary = parseFloat((20.55 + 3.1 + 22.9 + 4.34 + 1.54 + 12.11).toFixed(2));
      this.has_other_port_area_boundary = true;
    }
    }
  }

  initializePhasewiseBreakupChart() {
    if (environment.service_accessible) {
      //let query = '157/query?where=Phasing IN ("Phase 1","Phase 2")&groupByFieldsForStatistics=Phasing&outStatistics=[{"statisticType":"count","onStatisticField":"Phasing","outStatisticFieldName":"Phasing_Count"}]&featureEncoding=esriDefault&f=pjson'

      let query = '';
      let params: HttpParams;
      if (this.project_id == 7) {
        query = '47/query?';
        params = new HttpParams()
          .set('where', `Phasing IN ('Phase 1','Phase 2')`)
          .set('groupByFieldsForStatistics', 'Phasing')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      } else if (this.project_id == 199) {
        query = '6/query?';
        params = new HttpParams()
          .set('where', `Phasing IN ('Phase 1','Phase 2')`)
          .set('groupByFieldsForStatistics', 'Phasing')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      } else if (this.project_id == 224) {
        query = '47/query?';
        params = new HttpParams()
          .set('where', `Sub_Classification IN ('Phase 01','Phase 02', 'Phase 03', 'Phase 04', 'Phase 05')`)
          .set('groupByFieldsForStatistics', 'Sub_Classification')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
      }

      if (query != '') {
        //let query = '157/query';
        this.incrementLoadingState();
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          console.log('🔍 Layer 47 Response:', response);  // ✅ Add this line
          console.log('🔍 Features count:', response?.features?.length);  // ✅ Add this line
          
          this.has_phasewise_breakup = true;
          this.phasewise_breakup = [];
          
          if (response != null && response.features) {
            console.log('🔍 Processing features...');  // ✅ Add this line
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
            this.initChart(
              this.phasewiseBreakupChart.nativeElement,
              'Phasewise Breakup',
              this.phasewise_breakup
            );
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
          'Phasewise Breakup',
          this.phasewise_breakup
        );
      }
    }
  }


  initializeProposedLandUseBreakupChart() {

    if (environment.service_accessible) {
      this.incrementLoadingState();
      
      let solarArea = 0;
      let windArea = 0;
      let utilityArea = 0;
      let completedCalls = 0;
      const totalCalls = 3;

      const processResults = () => {
        completedCalls++;
        if (completedCalls === totalCalls) {
          // Calculate Other Area
          const otherArea = parseFloat((this.total_project_area - (solarArea + windArea + utilityArea)).toFixed(2));
          
          // Build chart data
          this.has_proposed_land_use_breakup = true;
          this.proposed_land_use_breakup = [];
          
          if (solarArea > 0) {
            this.proposed_land_use_breakup.push({ 
              value: solarArea, 
              name: 'Solar', 
              color: this.color[0] 
            });
          }
          
          if (windArea > 0) {
            this.proposed_land_use_breakup.push({ 
              value: windArea, 
              name: 'Wind', 
              color: this.color[1] 
            });
          }
          
          if (utilityArea > 0) {
            this.proposed_land_use_breakup.push({ 
              value: utilityArea, 
              name: 'Utility', 
              color: this.color[2] 
            });
          }
          
          if (otherArea > 0) {
            this.proposed_land_use_breakup.push({ 
              value: otherArea, 
              name: 'Other Area', 
              color: this.color[3] 
            });
          }

          // Initialize chart
          if (this.proposed_land_use_breakup.length > 0) {
            this.initChart(
              this.proposedLandUseBreakupChart.nativeElement,
              'Land Use Classification',
              this.proposed_land_use_breakup
            );
          }
          
          this.decrementLoadingState();
        }
      };

      // 1. Fetch Solar Area from Block Boundaries (Layer 45)
      const solarQuery = '45/query?';
      const solarParams = new HttpParams()
        .set('where', '1=1')
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      
      this.dashboardService.get_dynamic_chart_service(solarQuery, solarParams).subscribe(
        (response: any) => {
          if (response?.features?.length > 0) {
            solarArea = parseFloat((response.features[0].attributes.Area_Ha_Total || 0).toFixed(2));
          }
          console.log('Solar Area (Block Boundaries):', solarArea);
          processResults();
        },
        (error: any) => {
          console.error('Error fetching Solar area:', error);
          processResults();
        }
      );

      // 2. Fetch Wind Area from WTG (Layer 2) - Count × 1.44 Ha
      const windQuery = '2/query?';
      const windParams = new HttpParams()
        .set('where', '1=1')
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"WTG_Count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      
      this.dashboardService.get_dynamic_chart_service(windQuery, windParams).subscribe(
        (response: any) => {
          if (response?.features?.length > 0) {
            const wtgCount = response.features[0].attributes.WTG_Count || 0;
            windArea = parseFloat((wtgCount * 1.44).toFixed(2));
          }
          console.log('Wind Area (WTG Count × 1.44):', windArea);
          processResults();
        },
        (error: any) => {
          console.error('Error fetching Wind area:', error);
          processResults();
        }
      );

      // 3. Fetch Utility Area from Perimeter Fencing (Layer 20)
      const utilityQuery = '20/query?';
      const utilityParams = new HttpParams()
        .set('where', '1=1')
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Sqm","outStatisticFieldName":"Area_Sqm_Total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      
      this.dashboardService.get_dynamic_chart_service(utilityQuery, utilityParams).subscribe(
        (response: any) => {
          if (response?.features?.length > 0) {
            const areaSqm = response.features[0].attributes.Area_Sqm_Total || 0;
            utilityArea = parseFloat((areaSqm / 10000).toFixed(2)); // Convert Sqm to Ha
          }
          console.log('Utility Area (Perimeter Fencing):', utilityArea);
          processResults();
        },
        (error: any) => {
          console.error('Error fetching Utility area:', error);
          processResults();
        }
      );

    } else {
      // Fallback static data
      this.has_proposed_land_use_breakup = true;
      this.proposed_land_use_breakup = [
        { value: 150.5, name: 'Solar', color: this.color[0] },
        { value: 76.32, name: 'Wind', color: this.color[1] },
        { value: 25.8, name: 'Utility', color: this.color[2] },
        { value: 50.0, name: 'Other Area', color: this.color[3] }
      ];
      
      this.initChart(
        this.proposedLandUseBreakupChart.nativeElement,
        'Land Use Classification',
        this.proposed_land_use_breakup
      );
    }

  }

  initializeDevelopmentStatusChart() {

    if (environment.service_accessible) {
      //let query = '157/query?where=Developmen IN ("Developed","Proposed")&groupByFieldsForStatistics=Developmen&outStatistics=[{"statisticType":"count","onStatisticField":"Developmen","outStatisticFieldName":"development_status_count"}]&featureEncoding=esriDefault&f=pjson'

      let query = '';
      if (this.project_id == 7) {
        query = '157/query?';
      } else if (this.project_id == 199) {
        query = '6/query?';
      }

      if (query != '') {
        //let query = '157/query';
        const params = new HttpParams()
          .set('where', `Developmen IN ('Developed','Proposed')`)
          .set('groupByFieldsForStatistics', 'Developmen')
          .set('orderByFields', 'Area_Ha_Total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_Total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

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


      if (phasing != '') {
        if (filter != '') {
          filter = filter + " AND Phasing IN ('" + phasing + "')";
        } else {
          filter = "Phasing IN ('" + phasing + "')";
        }
      }

      if (proposedLandUse != '') {
        if (filter != '') {
          filter = filter + " AND Level_2 IN ('" + proposedLandUse + "')";
        } else {
          filter = "Level_2 IN ('" + proposedLandUse + "')";
        }
      }

      if (developmentStatus != '') {
        if (filter != '') {
          filter = filter + " AND Developmen IN ('" + developmentStatus + "')";
        } else {
          filter = "Developmen IN ('" + developmentStatus + "')";
        }
      }

      if (filter != '') {

        // Phasewise Breakup
        let query1 = '';
        if (this.project_id == 7) {
          query1 = '157/query?';
        } else if (this.project_id == 199) {
          query1 = '6/query?';
        }

        //let query1 = '157/query';
        const params1 = new HttpParams()
          .set('where', filter)
          .set('groupByFieldsForStatistics', 'Phasing')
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
              'Phasewise Breakup',
              this.phasewise_breakup
            );
          }
        }, (error: any) => { })



        // Proposed Land Use Brekup
        let query2 = '';
        if (this.project_id == 7) {
          query2 = '157/query?';
        } else if (this.project_id == 199) {
          query2 = '6/query?';
        }

        //let query2 = '157/query';
        const params2 = new HttpParams()
          .set('where', filter)
          .set('groupByFieldsForStatistics', 'Level_2')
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
              'Proposed Land Use Breakup',
              this.proposed_land_use_breakup
            );
          }
        }, (error: any) => { })



        // Development Status
        let query3 = '';
        if (this.project_id == 7) {
          query3 = '157/query?';
        } else if (this.project_id == 199) {
          query3 = '6/query?';
        }
        //let query3 = '157/query';
        const params3 = new HttpParams()
          .set('where', filter)
          .set('groupByFieldsForStatistics', 'Developmen')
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

  // Modal handlers
  openMapModal(): void {
    this.isMapOpen = true;
  }

  closeMapModal(): void {
    this.isMapOpen = false;
  }

  openPdfExportModal(): void {
    this.isPdfExportOpen = true;
    this.exportComplete = false;
    this.isExporting = false;
  }

  closePdfExportModal(): void {
    this.isPdfExportOpen = false;
    this.exportComplete = false;
    this.isExporting = false;
  }

  handleExportPDF(): void {
    this.isExporting = true;
    this.exportComplete = false;

    // Simulate PDF export process
    setTimeout(() => {
      this.isExporting = false;
      this.exportComplete = true;

      // Auto close after 2 seconds
      setTimeout(() => {
        this.closePdfExportModal();
      }, 2000);
    }, 3000);
  }

  toggleExportOption(option: string): void {
    this.selectedOptions[option] = !this.selectedOptions[option];
  }

  initializePlotDetails(): void {
    if (environment.service_accessible) {
      const query = '44/query?';
      const params = new HttpParams()
        .set('where', '1=1')
        .set('outFields', 'Plot_No,Area_Ha,Total_Blocks,Total_Capacity_MW')
        .set('orderByFields', 'Plot_No ASC')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');

      this.incrementLoadingState();
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
        (response: any) => {
          console.log('Plot Details response:', response);
          this.plotAreas = [];
          
          if (response?.features?.length > 0) {
            response.features.forEach((feature: any) => {
              const attrs = feature.attributes;
              this.plotAreas.push({
                plot: attrs.Plot_No || 'N/A',
                area: parseFloat((attrs.Area_Ha || 0).toFixed(2)),
                blocks: attrs.Total_Blocks || 0,
                capacity: parseFloat(attrs.Total_Capacity_MW || '0')
              });
            });
          }
          
          console.log('Processed plot areas:', this.plotAreas);
          this.decrementLoadingState();
        },
        (error: any) => {
          console.error('Error fetching plot details:', error);
          this.decrementLoadingState();
        }
      );
    } else {
      // Fallback data when service not accessible
      this.plotAreas = [
        { plot: 'A4', area: 3200.5, blocks: 40, capacity: 1.1 },
        { plot: 'A5', area: 2150.75, blocks: 50, capacity: 2.1 },
        { plot: 'A7', area: 1875.4, blocks: 51, capacity: 3.1 },
        { plot: 'A8', area: 1427.68, blocks: 40, capacity: 4.1 }
      ];
      console.log('Using fallback plot data');
    }
  }
}
