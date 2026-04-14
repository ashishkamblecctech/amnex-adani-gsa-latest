import { Component, ElementRef, Renderer2, ViewChild, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { PlatformService } from '../../../common/services/platform.service';
import * as echarts from 'echarts';
import { DashboardService } from '../../../common/services/dashboard.service';
import { environment } from '../../../../environments/environment.development';
import { HttpParams } from '@angular/common/http';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';

@Component({
  selector: 'app-business-assets',
  templateUrl: './business-assets.component.html',
  styleUrl: './business-assets.component.scss'
})
export class BusinessAssetsComponent {
  @ViewChild('portBackupAreaChart', { static: false }) portBackupAreaChart: ElementRef;
  charts: { chart: echarts.ECharts, resizeHandler: () => void }[] = [];

  public port_backup_area = [];
  public color = ['#028BC3', '#E69200', '#9D2F7A', '#5DA5FD', '#C93636', '#4B54A5', '#85929e', '#5b2c6f', '#9b59b6',];

  //Break Water Details
  public break_water_length:any = 0.0;
  public break_water_area = 0.0;
  public design_low_water_level = '0.0 m';
  public design_high_water_level = '0.0 m';

  public break_water_detail_area:any = 0.0;
  public break_water_detail_length:any = 0.0;

  public has_break_water_length = false;
  public has_break_water_area = false;
  public has_design_low_water_level = false;
  public has_design_high_water_level = false;

  //Port Water Limit Details
  public port_water_limit_area = 0;
  public port_water_length = '0.0 m';
  public dredging_area: any = 0;
  public dredging_depth:any = 0;
  public approach_channel_length: any = 0;

  public has_port_water_limit_area = false;
  public has_port_water_length = false;
  public has_dredging_area = false;
  public has_dredging_depth = false;
  public has_approach_channel = false;

  //Crane Details
  public rmcq_no = 0;
  public crmg_no = 0;
  
  public has_rmcq_no = false;
  public has_crmg_no = false;

  //Total Installed Capacity
  public total_install_capacity = 0;

  //Solar Installed Capacity
  public solar_install_capacity = 0;

  //Wind Installed Capacity
  public wind_install_capacity = 0;

  //No of Modules
  public no_of_modules = 0;

  //No of Trackers
  public no_of_trackers = 0;

  //No of WTGs
  public no_of_wtgs = 0;

  //No of Inverters
  public no_of_inverters = 0;

  //No of IDTs 
  public no_of_idts = 0;

  //No of PSS 
  public no_of_pss = 0;
  public project_id;

  //
  public fifth_category_title = "Break Water Details";
  public fifth_category_label1 = "Break Water Depth";

  public fifth_category_label2 = "";

  //Panvel Port // cement business
  public berth_jetty_no_length_area:any;
  public has_berth_jetty_no_length_area = false;
  public no_of_berth_jetty:any = 0;
  public length_of_berth_jetty:any = 0;
  public berth_jetty_area:any = 0;

  public silo_no_capacity:any;
  public has_siloNo_capacity = false;

  public has_conveyor_length_capacity = false;
  public conveyor_length_capacity:any;

  public has_packing_unit_area = false;
  public packing_unit_area:any;

  public has_packing_unit_no_capacity = false;
  public packing_unit_no_capacity:any;

  public six_category_title = "Crane Details";
  public six_category_label1 = "RMQC No";

  public approach_channel_km: any = 0;
  public amenities_facilities_total: any = 0;

  constructor(private renderer: Renderer2, private platformService: PlatformService, private dashboardService: DashboardService,
    private performanceDashboardService: PerformanceDashboardService
  ) { }

  ngOnInit(): void {
    this.project_id = localStorage.getItem("project_id");
    //this.initConstantService();
    if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) { // Vizhingjam // Dhamra // Mundra
      this.initBreakWaterDetails();
      this.initCraneDetails();
    } else if (this.project_id == 224) {
      this.initSolarInstalledCapacity();
      this.WindInstalledCapacity();
      this.initNoOfIdts();
      this.initNoInverters();
      this.initNoOfModules();
      this.initTotalInstalledCapacity();
      this.initNoOfPSS();
      this.initNoOfTrackers();
    } else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
      this.initBirthJettyDetails();
      this.initMaterialHandlingSystem();
      this.initBreakWaterAreaDetails();
      this.initApproachChannelAmenitiesFacilities();
      this.six_category_title = "Details";
    }
    this.initWaterLimitDetails();
  }

  ngAfterViewInit(): void {
    // this.initTreemapChart(
    //   this.portBackupAreaChart.nativeElement,
    //   'CRZ Area Categories',
    //   [
    //     { value: 87, name: 'Yard Area', color: '#028BC3' },
    //     { value: 22, name: 'Berth & Jetty', color: '#E69200' },
    //     { value: 18, name: 'Break Water', color: '#9D2F7A' },
    //     { value: 12, name: 'Container Freight Station', color: '#5DA5FD' },
    //   ]
    // );
    if(this.project_id == 7 || this.project_id == 199 || this.project_id == 12){
      this.initPortBackupArea();
    }
    
  }

  ngOnDestroy(): void {
    this.charts.forEach(({ resizeHandler }) => {
      window.removeEventListener('resize', resizeHandler);
    });
  }

  public PORT_BACKUP_AREA = '';
  public BREAK_WATER_DEPTH = '';
  public BREAK_WATER_AREA = '';
  public DESIGN_LOW_WATER_LEVEL = '';
  public DESIGN_HIGH_WATER_LEVEL = '';
  public PORT_WATER_LIMIT_AREA = '';
  public DREDGING_AREA = '';
  public DREDGING_LENGTH = '';
  public RMQC_NO = '';
  public CRMG_NO = '';

  public PORT_BACKUP_AREA_GIS_ID = 0;
  public BREAK_WATER_DEPTH_GIS_ID = 0;
  public BREAK_WATER_AREA_GIS_ID = 0;
  public DESIGN_LOW_WATER_LEVEL_GIS_ID = 0;
  public DESIGN_HIGH_WATER_LEVEL_GIS_ID = 0;
  public PORT_WATER_LIMIT_AREA_GIS_ID = 0;
  public DREDGING_AREA_GIS_ID = 0;
  public DREDGING_LENGTH_GIS_ID = 0;
  public RMQC_NO_GIS_ID = 0;
  public CRMG_NO_GIS_ID = 0;

  public PORT_BACKUP_AREA_STATUS = false;
  public BREAK_WATER_DEPTH_STATUS = false;
  public BREAK_WATER_AREA_STATUS = false;
  public DESIGN_LOW_WATER_LEVEL_STATUS = false;
  public DESIGN_HIGH_WATER_LEVEL_STATUS = false;
  public PORT_WATER_LIMIT_AREA_STATUS = false;
  public DREDGING_AREA_STATUS = false;
  public DREDGING_LENGTH_STATUS = false;
  public RMQC_NO_STATUS = false;
  public CRMG_NO_STATUS = false;

  initConstantService() {
    var data = { "project_id": this.project_id, "module_name": "Business Assets" }
    this.dashboardService.get_constant_service(data).subscribe((response: any) => {
      response.data.forEach((item: any) => {
        const varBase = item.chart_name.toUpperCase().replace(/ /g, '_');
        // Dynamically assign chart_name, GIS ID, and status
        this[varBase] = item.chart_name;
        this[`${varBase}_GIS_ID`] = item.gis_layer_id;
        this[`${varBase}_STATUS`] = item.status;
      })
    })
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

  initBreakWaterDetails() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    //Break Water Length - (Break Water Crown Wall) + (Break Water Setting Out)
    if (environment.service_accessible) {
      this.break_water_length = 0;
      let break_water_crown_wall = 0;
      let break_water_setting_out = 0;

      let query1 = '55/query?';
      var params1: any;
      if(isMergedService){
        params1 = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params1 = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
        if (response != null && response.feature) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            //break_water_crown_wall = attributes.Length_m_total; 
            this.break_water_length = parseFloat((this.break_water_length + attributes.Length_m_total).toFixed(2));
            this.has_break_water_length = true;
          });
        }
      }, (error: any) => { })

      let query2 = '56/query?';
      var params2: any;
      if(isMergedService){
        params2 = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params2 = new HttpParams()
        .set('where', '1=1')
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            //break_water_setting_out = attributes.Length_m_total; 
            this.break_water_length = parseFloat((this.break_water_length + attributes.Length_m_total).toFixed(2));
            this.has_break_water_length = true;
          });
        }
      }, (error: any) => { })

      //this.break_water_length = (break_water_crown_wall+break_water_setting_out);
    } else {
      this.break_water_length = 14626.99;
      this.has_break_water_length = true;
    }


    // Break Water Area
    if (environment.service_accessible) {
      this.break_water_area = 0;

      let query = '64/query?';
      var params: any;
      if(isMergedService){
        params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.break_water_area = attributes.Area_Ha_total;
            this.has_break_water_area = true;
          });
        }
      }, (error: any) => { })
    } else {
      this.break_water_area = 30.99;
      this.has_break_water_area = true;
    }

    // Design Low Water Level
    if (environment.service_accessible) {
      this.design_low_water_level = '0 m';

      let query = '64/query?';
      var params: any;
      if(isMergedService){
        params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.design_low_water_level = '';//attributes.Area_Ha_total; 
            this.has_design_low_water_level = true;
          });
        }
      }, (error: any) => { })
    } else {
      this.design_low_water_level = '0.30 m';
      this.has_design_low_water_level = true;
    }


    // Design High Water Level
    if (environment.service_accessible) {
      this.design_high_water_level = '0 m';

      let query = '64/query?';
      var params: any;
      if(isMergedService){
        params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.design_high_water_level = '';//attributes.Area_Ha_total; 
            this.has_design_high_water_level = true;
          });
        }
      }, (error: any) => { })
    } else {
      this.design_high_water_level = '1.80 m';
      this.has_design_high_water_level = true;
    }
  }

  initWaterLimitDetails() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    //Port Water Limit Details
    if (environment.service_accessible) {
      this.port_water_limit_area = 0;

      let query;
      if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) {
        query = '63/query?';
      } 
      // else if (this.project_id == 199) {
      //   query = '21/query?';
      // }
       else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel & Muldwarka Port (Cement)
        query = '6000/query?';
      }

      if (query != '') {
        var params: any;
        if (isMergedService) {
          params = new HttpParams()
            .set('where', `Location = '${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params = new HttpParams()
            .set('where', '1=1')
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }

        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.port_water_limit_area = attributes.Area_Ha_total;
              this.has_port_water_limit_area = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.port_water_limit_area = 0;
      this.has_port_water_limit_area = true;
    }

    // Port Water Length
    if (environment.service_accessible) {
      // this.port_water_length = '0 m';

      // let query = '63/query?';
      // const params = new HttpParams()
      // .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
      // .set('featureEncoding', 'esriDefault')
      // .set('f', 'pjson');
      // this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
      //   if(response != null && response != undefined){
      //     response.features.forEach((feature, index) => {
      //       const attributes = feature.attributes; 
      //       this.port_water_length = attributes.Area_Ha_total; 
      //       this.has_port_water_length = true;
      //     });
      //   }
      // }, (error: any) => {})
    } else {
      this.port_water_length = '0.30 m';
      this.has_port_water_length = true;
    }


    //Dredging Area
    if (environment.service_accessible) {
      this.dredging_area = 0;

      //let query = '61/query?';
      let query;
      if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) {
        query = '61/query?';
      } 
      // else if (this.project_id == 199) {
      //   query = '21/query?';
      // }
      else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel & Muldwarka Port (Cement)
        query = '6000/query?';
      }

      if (query != '') {
        var params: any;
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', '1=1')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.dredging_area = (Number(attributes.Area_Ha_total) || 0).toFixed(2)
              this.has_dredging_area = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.dredging_area = 0;
      this.has_dredging_area = true;
    }


    //Dredging Depth
    if (environment.service_accessible) {
      this.dredging_depth = 'NA';
      this.has_dredging_depth = true;
      //let query = '61/query?';
      let query;
      if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) {
        query = '61/query?';
      } 
      // else if (this.project_id == 199) {
      //   query = '21/query?';
      // } 
      else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel & Muldwarka Port (Cement)
        query = '6000/query?';
      }

      if (query != '') {

        var params: any;

        if(isMergedService){
          params = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', 'Depth_m')
          //.set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        }
        else{

          params = new HttpParams()
          .set('where', '1=1')
          .set('outFields', 'Depth_m')
          //.set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        }

        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.dredging_depth = attributes.Depth_m;
              this.has_dredging_depth = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.dredging_depth = 0;
      this.has_dredging_depth = true;
    }


    //Approch Channel
    if (environment.service_accessible) {
      this.approach_channel_length = 0;
      
      let query;
      if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel & Muldwarka Port (Cement)
        query = '5800/query?';
      }

      if (query != '') {
        var params: any;
        if(isMergedService){
          params = new HttpParams()
          .set('where', `1=1 AND Location = '${locationValue}'`)
          .set('outFields', 'Depth_m')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', '1=1')
          .set('outFields', 'Depth_m')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.approach_channel_length = parseFloat((attributes.Length_Km_total).toFixed(2));
              this.has_approach_channel = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.dredging_depth = 0;
      this.has_approach_channel = true;
    }

  }

  initCraneDetails() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    // RMQC No
    if (environment.service_accessible) {
      this.rmcq_no = 0;

      let query = '47/query?';
      var params: any;
      if(isMergedService){
        params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('groupByFieldsForStatistics', 'Equipment')
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Equipment","outStatisticFieldName":"Equipment_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params = new HttpParams()
        .set('groupByFieldsForStatistics', 'Equipment')
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Equipment","outStatisticFieldName":"Equipment_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            if (attributes.Equipment == 'Rail Mounted Quay Crane (RMQC)') {
              this.rmcq_no = attributes.Equipment_count;
              this.has_rmcq_no = true;
            }
          });
        }
      }, (error: any) => { })
    } else {
      this.rmcq_no = 33;
      this.has_rmcq_no = true;
    }


    // CRMG No
    if (environment.service_accessible) {
      this.crmg_no = 0;

      let query = '47/query?';
      var params: any;
      if(isMergedService){
        params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('groupByFieldsForStatistics', 'Equipment')
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Equipment","outStatisticFieldName":"Equipment_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params = new HttpParams()
        .set('groupByFieldsForStatistics', 'Equipment')
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Equipment","outStatisticFieldName":"Equipment_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            if (attributes.Equipment == 'Cantilever Rail Mounted Gantry (CRMG)') {
              this.crmg_no = attributes.Equipment_count;
              this.has_crmg_no = true;
            }
          });
        }
      }, (error: any) => { })
    } else {
      this.crmg_no = 33;
      this.has_crmg_no = true;
    }

  }

  public initPortBackupArea() {

    if (environment.service_accessible) {
      this.port_backup_area = [];
        const isMergedService = localStorage.getItem("is_merged_service") === "true";
        const locationValue = localStorage.getItem("location");
      //Berth & Jetty
      let query1;
      if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) {
        query1 = '69/query?';
      } else if (this.project_id == 199) {
        query1 = '6000/query?';
      }
      // else if (this.project_id == 85 || this.project_id == 84) { // Panvel & Muldwarka Port (Cement)
      //   query1 = '6000/query?';
      // }

      if (query1 != '') {

        var params1: any;

        if(isMergedService){

          params1 = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        }
        else{
          params1 = new HttpParams()
          .set('where', '1=1')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

        this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.port_backup_area.push({ value: parseFloat((attributes.Area_Ha_total).toFixed(2)), name: 'Berth & Jetty', color: this.color[1] });
            });
            this.initTreemapChart(
              this.portBackupAreaChart.nativeElement,
              'CRZ Area Categories',
              this.port_backup_area
            );
          }
        }, (error: any) => {
        })
      }

      //Cargo Yard Area
      //let query2 = '67/query?';
      let query2;
      if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) {
        query2 = '67/query?';
      } else if (this.project_id == 199 || this.project_id == 85 || this.project_id == 84) { // Panvel & Muldwarka Port (Cement)
        query2 = '';
      }

      if (query2 != '') {
        var params2: any;
        if(isMergedService){
          params2 = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params2 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.port_backup_area.push({ value: parseFloat((attributes.Area_Ha_total).toFixed(2)), name: 'Cargo Yard Area', color: this.color[2] });
            });
            this.initTreemapChart(
              this.portBackupAreaChart.nativeElement,
              'CRZ Area Categories',
              this.port_backup_area
            );
          }
        }, (error: any) => {
        })
      }


      //Ports & Logistics CFS
      //let query3 = '65/query?';
      let query3;
      if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) {
        query3 = '65/query?';
      } else if (this.project_id == 199 || this.project_id == 85 || this.project_id == 84) { // Panvel & Muldwarka Port (Cement)
        query3 = '';
      }

      if (query3 != '') {
        var params3: any;
        if(isMergedService){
          params3 = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params3 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query3, params3).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.port_backup_area.push({ value: parseFloat((attributes.Area_Ha_total).toFixed(2)), name: 'Ports & Logistics CFS', color: this.color[3] });
            });
            this.initTreemapChart(
              this.portBackupAreaChart.nativeElement,
              'CRZ Area Categories',
              this.port_backup_area
            );
          }
        }, (error: any) => {
        })
      }


      //Break Water
      //let query4 = '64/query?';
      let query4;
      if (this.project_id == 7 || this.project_id == 12 || this.project_id == 1) {
        query4 = '64/query?';
      } else if (this.project_id == 199 || this.project_id == 85 || this.project_id == 84) { // Panvel & Muldwarka Port (Cement)
        query4 = '';
      }

      if (query4 != '') {
      var params4: any;

        if(isMergedService){
          params4 = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params4 = new HttpParams()
          .set('where', '1=1')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query4, params4).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.port_backup_area.push({ value: parseFloat((attributes.Area_Ha_total).toFixed(2)), name: 'Break Water', color: this.color[4] });
            });
            this.initTreemapChart(
              this.portBackupAreaChart.nativeElement,
              'CRZ Area Categories',
              this.port_backup_area
            );
          }
        }, (error: any) => {
        })
      }


    } else {
      //static
      this.port_backup_area = [];
      this.initTreemapChart(
        this.portBackupAreaChart.nativeElement,
        'CRZ Area Categories',
        [
          { value: 20.81, name: 'Yard Area', color: '#028BC3' },
          { value: 4.91, name: 'Berth & Jetty', color: '#E69200' },
          { value: 30.99, name: 'Break Water', color: '#9D2F7A' },
          { value: 0, name: 'Logistics CFS', color: '#5DA5FD' },
        ]
      );
    }
  }
  public initTotalInstalledCapacity() {
    this.total_install_capacity = this.solar_install_capacity + this.wind_install_capacity;
  }
public initSolarInstalledCapacity() {
   this.solar_install_capacity = 500;
}
public initNoOfModules() {
  let query = '42/query?';
    const params = new HttpParams()
    .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"No_Modules","outStatisticFieldName":"Total_No_Modules"}]')
    .set('featureEncoding', 'esriDefault')
    .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.no_of_modules = attributes.Total_No_Modules;
        });
      }else {
        this.no_of_modules = 0;
      }
    }, (error: any) => {
      console.error('Error fetching no of modules:', error);
      this.no_of_modules = 0;
    });
}
public WindInstalledCapacity() {
  const query = '2/query?';
  const params = new HttpParams()
    .set(
      'outStatistics',
      JSON.stringify([
        {
          statisticType: 'sum',
          onStatisticField: 'Generation_Capacity',
          outStatisticFieldName: 'Total_Generation_Capacity'
        },
        {
          statisticType: 'count',
          onStatisticField: 'Generation_Capacity', // any field works
          outStatisticFieldName: 'Wind_Turbine_Count'
        }
      ])
    )
    .set('featureEncoding', 'esriDefault')
    .set('f', 'pjson');

  this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
    (response: any) => {
      if (response?.features?.length) {
        const attributes = response.features[0].attributes;
        this.wind_install_capacity = attributes.Total_Generation_Capacity;
        this.total_install_capacity+= this.wind_install_capacity;
        this.no_of_wtgs = attributes.Wind_Turbine_Count;
      } else {
        this.wind_install_capacity = 0;
        this.no_of_wtgs = 0;
      }
    },
    (error: any) => { 
      console.error('Error fetching wind installed capacity:', error);
      this.wind_install_capacity = 0;
      this.no_of_wtgs = 0;
    }
  );
}
public initNoOfTrackers() {
    let query = '42/query?';
    const params = new HttpParams()
      .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Code","outStatisticFieldName":"Total_No_Trackers"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.no_of_trackers = attributes.Total_No_Trackers;
        });
      } else {
        this.no_of_trackers = 0;
      }
    }, (error: any) => {
      console.error('Error fetching no of trackers:', error);
      this.no_of_trackers = 0;
    });
  }

  public initNoInverters() {
    let query = '23/query?';
    const params = new HttpParams()
      .set('where', '1=1') // fetch all features
      .set('outFields', 'Code') // only need WP field
      .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
      (response: any) => {
        if (response?.features?.length) {
          this.no_of_inverters = response.features.length;
        } else {
          this.no_of_inverters = 0;
        }
      },
      (error: any) => {
        console.error('Error fetching no of IDTs:', error);
        this.no_of_inverters = 0;
      }
    );
  }
  public initNoOfIdts() {
    let query = '28/query?';
    const params = new HttpParams()
      .set('where', '1=1') // fetch all features
      .set('outFields', 'Code') // only need WP field
      .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
      (response: any) => {
        if (response?.features?.length) {
          this.no_of_idts = response.features.length;
        } else {
          this.no_of_idts = 0;
        }
      },
      (error: any) => {
        console.error('Error fetching no of IDTs:', error);
        this.no_of_idts = 0;
      }
    );
  }
  public initNoOfPSS() {
    this.no_of_pss = 1;
  }


  initBirthJettyDetails(){
    if(environment.service_accessible){
      //const isMergedService = localStorage.getItem("is_merged_service") === "true";
      const locationValue = localStorage.getItem("location");
      this.has_berth_jetty_no_length_area = true;

      let query = '6200/query?';

      const params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');

      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.berth_jetty_area = attributes.Area_Ha_total;
            });
          }
        },
        (error: any) => {
          console.error('Error fetching no Berth Jetty:', error);
        }
      );
      
      let query1 = '6200/query?';
      const params1 = new HttpParams()
      .set('where', `Location = '${locationValue}' AND Level_3='Berth/Jetty'`)
      .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Connection_Id","outStatisticFieldName":"Total_No_BerthJetty"},{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"Length_m_total"}]')
      //.set('outStatistics', '[]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');

      this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.no_of_berth_jetty = attributes.Total_No_BerthJetty;
              this.length_of_berth_jetty = attributes.Length_m_total;
              //this.has_berth_jetty_no_length_area = true;
            });
          }
        },
        (error: any) => {
          console.error('Error fetching no Berth Jetty:', error);
        }
      );

    }
  }

  initMaterialHandlingSystem(){
    if(environment.service_accessible){
      //const isMergedService = localStorage.getItem("is_merged_service") === "true";
      const locationValue = localStorage.getItem("location");
      this.has_siloNo_capacity = true;

      // Silo No & Capacity
      let query = '6100/query?';
      const params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Utilized_Capacity","outStatisticFieldName":"Utilized_Capacity_total"},{"statisticType":"count","onStatisticField":"Number","outStatisticFieldName":"Total_Silo"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');

      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.silo_no_capacity = attributes.Total_Silo + ' & ' + attributes.Utilized_Capacity_total;
            });
          }
        },
        (error: any) => {
          console.error('Error fetching no Berth Jetty:', error);
          this.has_siloNo_capacity = true;
        }
      );


      //Conveyor Length (Km) & Utilized Capacity
      this.has_conveyor_length_capacity = true;
      let query1 = '5700/query?';
      const params1 = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length","outStatisticFieldName":"Total_Length"},{"statisticType":"sum","onStatisticField":"Utilized_Capacity","outStatisticFieldName":"Total_Utilized_Capacity"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');

      this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.conveyor_length_capacity = attributes.Total_Length + ' & ' + attributes.Total_Utilized_Capacity;
            });
          }
        },
        (error: any) => {
          console.error('Error fetching :', error);
          this.has_conveyor_length_capacity = true;
        }
      );

      
      //Packing Unit 
      this.has_packing_unit_area = true;
      this.has_packing_unit_no_capacity = true;
      let query2 = '1700/query?';
      const params2 = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Sqm","outStatisticFieldName":"Total_Area_Sqm"},{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"Total_Count"},{"statisticType":"sum","onStatisticField":"Utilized_Capacity","outStatisticFieldName":"Total_Utilized_Capacity"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');

      this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
        if (response != null) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.packing_unit_area = attributes.Total_Area_Sqm != null ? attributes.Total_Area_Sqm : 0;
            this.packing_unit_no_capacity =  (attributes.Total_Utilized_Capacity != null ? attributes.Total_Utilized_Capacity : 0) + " / " +
              (attributes.Total_Count != null ? attributes.Total_Count : 0);
          });
        }
      },
        (error: any) => {
          console.error('Error fetching :', error);
          this.has_packing_unit_area = true;
          this.has_packing_unit_no_capacity = true;
        }
      );

    }
  }

  initBreakWaterAreaDetails(){
    if (environment.service_accessible) {
      this.break_water_detail_area = 0;
      this.break_water_detail_length = 0;
      this.fifth_category_label1 = "Breakwater Area (Sqm)";  // Breakwater (Area(Sqm) & Length)
      this.fifth_category_label2 = "Breakwater Length (m)"
      const locationValue = localStorage.getItem("location");
      
      let query1 = '6000/query?';
      const params1 = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_sqm","outStatisticFieldName":"Area_sqm_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
        if (response != null) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            //break_water_crown_wall = attributes.Length_m_total; 
            this.break_water_detail_area = parseFloat(attributes.Area_sqm_total).toFixed(2);
            this.break_water_detail_length = 'N/A';
            this.has_break_water_length = true;
          });
        }
      }, (error: any) => { })

    } else {
      this.break_water_detail_area = 14626.99;
      this.break_water_detail_length = 0;
      this.has_break_water_length = true;
    }
  }

  initApproachChannelAmenitiesFacilities(){
    if (environment.service_accessible) {
      this.rmcq_no = 0;
      this.six_category_title = "Amenities & Facilities";
      this.six_category_label1 = "No. of Buildings";
      const locationValue = localStorage.getItem("location");

      let query = '5800/query?';
      const params = new HttpParams()
      .set('where', `Location = '${locationValue}'`)
      .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Total_Length_Km"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');

      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.approach_channel_km = attributes.Total_Length_Km;
          });
        }
      }, (error: any) => { })

      let query1 = '5600/query?';
      const params1 = new HttpParams()
      .set('where', `Location = '${locationValue}'`)
      .set(
        'outStatistics',
        '[{"statisticType":"countDistinct","onStatisticField":"Connection_Id","outStatisticFieldName":"Total_Connections"}]'
      )
      .set('f', 'pjson');

      this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.amenities_facilities_total = attributes.Total_Connections;
          });
        }
      }, (error: any) => { })

    } else {
      this.rmcq_no = 5;
      this.has_rmcq_no = true;
    }
  }

}
