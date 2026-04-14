import { Component, ElementRef, Renderer2, ViewChild, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { PlatformService } from '../../../../common/services/platform.service';
import * as echarts from 'echarts';
import { DashboardService } from '../../../../common/services/dashboard.service';
import { environment } from '../../../../../environments/environment.development';
import { HttpParams } from '@angular/common/http';
import { PerformanceDashboardService } from '../../../../common/services/performance-dashboard.service';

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
  public break_water_length = 0.0;
  public break_water_area = 0.0;
  public design_low_water_level = '0.0 m';
  public design_high_water_level = '0.0 m';

  public has_break_water_length = false;
  public has_break_water_area = false;
  public has_design_low_water_level = false;
  public has_design_high_water_level = false;

  //Port Water Limit Details
  public port_water_limit_area = 0;
  public port_water_length = '0.0 m';
  public dredging_area = 0;
  public dredging_depth = 0;

  public has_port_water_limit_area = false;
  public has_port_water_length = false;
  public has_dredging_area = false;
  public has_dredging_depth = false;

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

  //Module String
  public module_string = 0;

  //Cleaning Robots
  public cleaning_robots = 0;

  //Hub Height
  public hub_height = 0;

  //Generation Capacity per Turbine
  public generation_capacity = 0;

  //Pile Foundation
  public pile_foundation = 0;

  //Robot Docking Stations
  public robot_docking_stations = 0;

  //Filter States
  public isFilterExpanded = false;
  public isPlotDropdownOpen = false;
  public plotSearchQuery = '';
  public selectedPlots: string[] = ['A4', 'A5', 'A7', 'A8']; // Default to A5 plot
  public powerSubstation = 'all';
  public availablePlots = ['A4', 'A5', 'A7', 'A8'];
  public showPopup = false;
  public isPopupPlotDropdownOpen = false;

  public project_id;


  /**
   * Format number with suffix (K, M, B) for numbers greater than 3 digits
   * @param value - The number to format
   * @param decimals - Number of decimal places (default: 1)
   * @returns Formatted string with suffix
   */
  formatNumber(value: number, decimals: number = 1): string {
    if (value === null || value === undefined || isNaN(value)) {
      return '0';
    }

    const absValue = Math.abs(value);

    if (absValue >= 1000000000) {
      return (value / 1000000000).toFixed(decimals).replace(/\.0+$/, '') + 'B';
    } else if (absValue >= 1000000) {
      return (value / 1000000).toFixed(decimals).replace(/\.0+$/, '') + 'M';
    } else if (absValue >= 1000) {
      return (value / 1000).toFixed(decimals).replace(/\.0+$/, '') + 'K';
    } else {
      return value.toString();
    }
  }

  constructor(private renderer: Renderer2, private platformService: PlatformService, private dashboardService: DashboardService,
    private performanceDashboardService: PerformanceDashboardService,  private elementRef: ElementRef
  ) { }
  @HostListener('document:click', ['$event'])
handleClickOutside(event: Event) {

  const clickedInside = this.elementRef.nativeElement
    .querySelector('.dropdown-wrapper')
    ?.contains(event.target);

  if (!clickedInside) {
    this.isPlotDropdownOpen = false;
    this.isPopupPlotDropdownOpen = false;
  }

}
  ngOnInit(): void {
    this.project_id = localStorage.getItem("project_id");
    //this.initConstantService();
    if (this.project_id == 7) {
      this.initBreakWaterDetails();
      this.initCraneDetails();
    } else if (this.project_id == 224) {
      // Load available plots from API, then initialize data
      this.loadAvailablePlots();
      this.applyFilters();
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

    this.initPortBackupArea();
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

    //Break Water Length - (Break Water Crown Wall) + (Break Water Setting Out)
    if (environment.service_accessible) {
      this.break_water_length = 0;
      let break_water_crown_wall = 0;
      let break_water_setting_out = 0;

      let query1 = '55/query?';
      const params1 = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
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
      const params2 = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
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
      const params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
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
      const params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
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
      const params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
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
    //Port Water Limit Details
    if (environment.service_accessible) {
      this.port_water_limit_area = 0;

      let query;
      if (this.project_id == 7) {
        query = '63/query?';
      } else if (this.project_id == 199) {
        query = '21/query?';
      }

      if (query != '') {
        const params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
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
      if (this.project_id == 7) {
        query = '61/query?';
      } else if (this.project_id == 199) {
        query = '21/query?';
      }

      if (query != '') {
        const params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.dredging_area = attributes.Area_Ha_total;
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
      this.dredging_depth = 0;

      //let query = '61/query?';
      let query;
      if (this.project_id == 7) {
        query = '61/query?';
      } else if (this.project_id == 199) {
        query = '21/query?';
      }

      if (query != '') {
        const params = new HttpParams()
          .set('where', '1=1')
          .set('outFields', 'Depth_m')
          //.set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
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

  }

  initCraneDetails() {
    // RMQC No
    if (environment.service_accessible) {
      this.rmcq_no = 0;

      let query = '47/query?';
      const params = new HttpParams()
        .set('groupByFieldsForStatistics', 'Equipment')
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Equipment","outStatisticFieldName":"Equipment_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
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
      const params = new HttpParams()
        .set('groupByFieldsForStatistics', 'Equipment')
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Equipment","outStatisticFieldName":"Equipment_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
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

      //Berth & Jetty
      let query1;
      if (this.project_id == 7) {
        query1 = '69/query?';
      } else if (this.project_id == 199) {
        query1 = '22/query?';
      }

      if (query1 != '') {
        const params1 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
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
      if (this.project_id == 7) {
        query2 = '67/query?';
      } else if (this.project_id == 199) {
        query2 = '';
      }

      if (query2 != '') {
        const params2 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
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
      if (this.project_id == 7) {
        query3 = '65/query?';
      } else if (this.project_id == 199) {
        query3 = '';
      }

      if (query3 != '') {
        const params3 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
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
      if (this.project_id == 7) {
        query4 = '64/query?';
      } else if (this.project_id == 199) {
        query4 = '';
      }

      if (query4 != '') {
        const params4 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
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

  /**
   * Build WHERE clause for filtering based only on selected plots
   * Power Substation filter only controls plot selection, not data filtering
   */
  private buildPlotFilterWhereClause(): string {
    if (this.selectedPlots.length > 0) {
      const plotList = this.selectedPlots.map(p => `'${p}'`).join(',');
      return `Plot_No IN (${plotList})`;
    }
    return '1=1';
  }

  /**
   * Apply all filters and refresh data
   */
  public applyFilters(): void {
    this.initSolarInstalledCapacity();
    this.WindInstalledCapacity();
    this.initNoOfIdts();
    this.initNoInverters();
    this.initNoOfModules();
    this.initNoOfPSS();
    this.initNoOfTrackers();
    this.initPileFoundation();
    this.initModuleString();
    this.initRobotDockingStations();
    this.initCleaningRobots();
  }

  /**
   * Handle Power Substation change and auto-select corresponding plots
   * PSS1 → A5, A8 | PSS2 → A4, A7
   */
 public onPowerSubstationChange(): void {
    if (this.powerSubstation === 'PSS1') {
      this.selectedPlots = ['A5', 'A8'];
    } else if (this.powerSubstation === 'PSS2') {
      this.selectedPlots = ['A4', 'A7'];
    } else if(this.powerSubstation === 'all'){
      this.selectedPlots = ['A4', 'A5', 'A7', 'A8']
    }
    if(this.powerSubstation?.trim()){
      this.showPopup = false
      this.isPlotDropdownOpen = false;
      this.isPopupPlotDropdownOpen = false;
    }else{
      this.selectedPlots =[]
      this.showPopup = true
      this.isPlotDropdownOpen = false;
      this.isPopupPlotDropdownOpen = false;
    }
    // If "All" is selected (empty string), keep current plot selection
    this.applyFilters();
  }

  /**
   * Load available plots from Layer 44 (Plot Boundaries)
   */
  private loadAvailablePlots(): void {
    const query = '44/query?';
    const params = new HttpParams()
      .set('where', '1=1')
      .set('outFields', 'Plot_No')
      .set('returnDistinctValues', 'true')
      .set('orderByFields', 'Plot_No')
      .set('f', 'pjson');

    this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
      (response: any) => {
        if (response?.features?.length) {
          this.availablePlots = response.features
            .map((f: any) => f.attributes.Plot_No)
            .filter((plot: string) => plot !== null && plot !== undefined)
            .sort();
        }
      },
      (error: any) => {
        console.error('Error loading available plots:', error);
        // Keep default plots if API fails
      }
    );
  }

  /**
   * Fetch Solar Installed Capacity from Layer 44 (Plot Boundaries)
   * Sum Total_Capacity_MW field with filters applied
   */
  public initSolarInstalledCapacity() {
    const query = '44/query?';
    const whereClause = this.buildPlotFilterWhereClause();

    const params = new HttpParams()
      .set('where', whereClause)
      .set('outFields', 'Total_Capacity_MW')
      .set('f', 'pjson');

    this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
      (response: any) => {
        if (response?.features?.length) {
          // Total_Capacity_MW is a string field, so we need to parse and sum manually
          let totalCapacity = 0;
          response.features.forEach((feature: any) => {
            const capacityStr = feature.attributes.Total_Capacity_MW;
            if (capacityStr) {
              const capacity = parseFloat(capacityStr);
              if (!isNaN(capacity)) {
                totalCapacity += capacity;
              }
            }
          });
          this.solar_install_capacity = totalCapacity;
          this.initTotalInstalledCapacity();
        } else {
          this.solar_install_capacity = 0;
          this.initTotalInstalledCapacity();
        }
      },
      (error: any) => {
        console.error('Error fetching solar installed capacity:', error);
        this.solar_install_capacity = 0;
        this.initTotalInstalledCapacity();
      }
    );
  }

  public initNoOfModules() {
    let query = '42/query?';
    const whereClause = this.buildPlotFilterWhereClause();

    const params = new HttpParams()
      .set('where', whereClause)
      .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"No_Modules","outStatisticFieldName":"Total_No_Modules"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.no_of_modules = attributes.Total_No_Modules || 0;
        });
      } else {
        this.no_of_modules = 0;
      }
    }, (error: any) => {
      console.error('Error fetching no of modules:', error);
      this.no_of_modules = 0;
    });
  }
  /**
     * Fetch Wind Installed Capacity from Layer 2 (Wind Turbine Generator)
     * Fetches: Total capacity (sum), WTG count, Average Hub Height, Average Generation Capacity per turbine
     */
  public WindInstalledCapacity() {
    const query = '2/query?';
    const whereClause = this.buildPlotFilterWhereClause();

    const params = new HttpParams()
      .set('where', whereClause)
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
            onStatisticField: 'Generation_Capacity',
            outStatisticFieldName: 'Wind_Turbine_Count'
          },
          {
            statisticType: 'avg',
            onStatisticField: 'Hub_Height',
            outStatisticFieldName: 'Average_Hub_Height'
          },
          {
            statisticType: 'avg',
            onStatisticField: 'Generation_Capacity',
            outStatisticFieldName: 'Average_Generation_Capacity'
          }
        ])
      )
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');

    this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
      (response: any) => {
        if (response?.features?.length) {
          const attributes = response.features[0].attributes;
          this.wind_install_capacity = attributes.Total_Generation_Capacity || 0;
          this.no_of_wtgs = attributes.Wind_Turbine_Count || 0;
          this.hub_height = parseFloat((attributes.Average_Hub_Height || 0).toFixed(2));
          this.generation_capacity = parseFloat((attributes.Average_Generation_Capacity || 0).toFixed(2));
          this.initTotalInstalledCapacity();
        } else {
          this.wind_install_capacity = 0;
          this.no_of_wtgs = 0;
          this.hub_height = 0;
          this.generation_capacity = 0;
          this.initTotalInstalledCapacity();
        }
      },
      (error: any) => {
        console.error('Error fetching wind installed capacity:', error);
        this.wind_install_capacity = 0;
        this.no_of_wtgs = 0;
        this.hub_height = 0;
        this.generation_capacity = 0;
        this.initTotalInstalledCapacity();
      }
    );
  }
  public initNoOfTrackers() {
    let query = '42/query?';
    const whereClause = this.buildPlotFilterWhereClause();

    const params = new HttpParams()
      .set('where', whereClause)
      .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Code","outStatisticFieldName":"Total_No_Trackers"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.no_of_trackers = attributes.Total_No_Trackers || 0;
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

  /**
   * Fetch Pile Foundation count from Layer 41
   * Count total pile foundations with plot filter applied
   */
  public initPileFoundation() {
    let query = '41/query?';
    const whereClause = this.buildPlotFilterWhereClause();

    const params = new HttpParams()
      .set('where', whereClause)
      .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Code","outStatisticFieldName":"Total_Pile_Foundation"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');

    this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
      (response: any) => {
        if (response.features && response.features.length > 0) {
          const attributes = response.features[0].attributes;
          this.pile_foundation = attributes.Total_Pile_Foundation || 0;
        } else {
          this.pile_foundation = 0;
        }
      },
      (error: any) => {
        console.error('Error fetching pile foundation data:', error);
        this.pile_foundation = 0;
      }
    );
  }

  /**
   * Fetch Module String count from Layer 0
   * Count total module strings with plot filter applied
   */
  public initModuleString() {
    let query = '0/query?';
    const whereClause = this.buildPlotFilterWhereClause();

    const params = new HttpParams()
      .set('where', whereClause)
      .set('outStatistics', '[{"statisticType":"count","onStatisticField":"String_Code","outStatisticFieldName":"Total_Module_String"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');

    this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
      (response: any) => {
        if (response.features && response.features.length > 0) {
          const attributes = response.features[0].attributes;
          this.module_string = attributes.Total_Module_String || 0;
        } else {
          this.module_string = 0;
        }
      },
      (error: any) => {
        console.error('Error fetching module string data:', error);
        this.module_string = 0;
      }
    );
  }

  /**
   * Fetch Robot Docking Stations count from Layer 39
   * Count total robot docking stations with plot filter applied
   */
  public initRobotDockingStations() {
    let query = '39/query?';
    const whereClause = this.buildPlotFilterWhereClause();

    const params = new HttpParams()
      .set('where', whereClause)
      .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Code","outStatisticFieldName":"Total_Robot_Docking_Stations"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');

    this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
      (response: any) => {
        if (response.features && response.features.length > 0) {
          const attributes = response.features[0].attributes;
          this.robot_docking_stations = attributes.Total_Robot_Docking_Stations || 0;
        } else {
          this.robot_docking_stations = 0;
        }
      },
      (error: any) => {
        console.error('Error fetching robot docking stations data:', error);
        this.robot_docking_stations = 0;
      }
    );
  }

  /**
   * Fetch Cleaning Robots count from Layer 35
   * Count total cleaning robots with plot filter applied
   */
  public initCleaningRobots() {
    let query = '35/query?';
    const whereClause = this.buildPlotFilterWhereClause();

    const params = new HttpParams()
      .set('where', whereClause)
      .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Code","outStatisticFieldName":"Total_Cleaning_Robots"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');

    this.dashboardService.get_dynamic_chart_service(query, params).subscribe(
      (response: any) => {
        if (response.features && response.features.length > 0) {
          const attributes = response.features[0].attributes;
          this.cleaning_robots = attributes.Total_Cleaning_Robots || 0;
        } else {
          this.cleaning_robots = 0;
        }
      },
      (error: any) => {
        console.error('Error fetching cleaning robots data:', error);
        this.cleaning_robots = 0;
      }
    );
  }

  // Filter Methods
  toggleFilterExpansion(): void {
    this.isFilterExpanded = !this.isFilterExpanded;
  }

  togglePlotDropdown() {
    this.isPlotDropdownOpen = !this.isPlotDropdownOpen;
  }
  togglePopupPlotDropdown() {
    this.isPopupPlotDropdownOpen = !this.isPopupPlotDropdownOpen;
  }

  togglePlotSelection(plotId: string): void {

    const index = this.selectedPlots.indexOf(plotId);
    if (index > -1) {
      this.selectedPlots.splice(index, 1);
    } else {
      this.selectedPlots.push(plotId);
    }
    if (this.selectedPlots.length <= 0) {
      this.showPopup = true
      this.isPlotDropdownOpen = false;
      this.isPopupPlotDropdownOpen = false;
    } else {
      this.showPopup = false
      this.isPlotDropdownOpen = false;
      this.isPopupPlotDropdownOpen = false;
      
    }
    this.updatePowerSubstation();
    this.applyFilters();
  }

  toggleAllPlots(): void {

    if (this.selectedPlots.length === this.availablePlots.length) {
      this.selectedPlots = [];
      this.showPopup = true
    } else {
      this.selectedPlots = [...this.availablePlots];
      this.showPopup = false
    }

    this.updatePowerSubstation();   // <-- ADD THIS

    this.applyFilters();
  }

  clearFilters(): void {

    this.selectedPlots = [];
    this.powerSubstation = '';
    this.plotSearchQuery = '';
    this.showPopup = true
    this.applyFilters();
  }

  getFilteredPlots(): string[] {
    if (!this.plotSearchQuery) {
      return this.availablePlots;
    }
    return this.availablePlots.filter(plot =>
      plot.toLowerCase().includes(this.plotSearchQuery.toLowerCase())
    );
  }

  getActiveFilterCount(): number {
    let count = 0;
    if (this.selectedPlots.length > 0) count++;
    if (this.powerSubstation) count++;
    return count;
  }

  updatePowerSubstation(): void {

    const plots = this.selectedPlots.map(p => p.toUpperCase());

    const hasA5 = plots.includes('A5');
    const hasA8 = plots.includes('A8');
    const hasA4 = plots.includes('A4');
    const hasA7 = plots.includes('A7');

    const total = plots.length;

    // A4 + A5 + A8 + A7
    if (hasA4 && hasA5 && hasA7 && hasA8) {
      this.powerSubstation = 'all';
    }

    // A5 + A8 only
    else if (hasA5 && hasA8 && total === 2) {
      this.powerSubstation = 'PSS1';
    }

    // A4 + A7 only
    else if (hasA4 && hasA7 && total === 2) {
      this.powerSubstation = 'PSS2';
    }

    else {
      this.powerSubstation = '';
    }

  }


  kpiSections = [
    {
      title: "Installed Capacity",
      items: [
        {
          label: "Total Installed Capacity",
          key: "total_install_capacity",
          unit: "MW",
          icon: "Zap",
          color: "#0ea5e9"
        },
        {
          label: "Solar Installed Capacity",
          key: "solar_install_capacity",
          unit: "MW",
          icon: "Sun",
          color: "#f59e0b"
        },
        {
          label: "Wind Installed Capacity",
          key: "wind_install_capacity",
          unit: "MW",
          icon: "Wind",
          color: "#10b981"
        }
      ]
    },

    {
      title: "Solar",
      items: [
        {
          label: "Pile Foundation",
          key: "pile_foundation",
          unit: "Units",
          icon: "LensConcave",
          color: "#f59e0b"
        },
        {
          label: "Solar Modules",
          key: "no_of_modules",
          unit: "Units",
          icon: "Sun",
          color: "#f59e0b"
        },
        {
          label: "Module String",
          key: "module_string",
          unit: "Units",
          icon: "Sun",
          color: "#f59e0b"
        },
        {
          label: "Robot Docking Stations",
          key: "robot_docking_stations",
          unit: "Units",
          icon: "Computer",
          color: "#f59e0b"
        },
        {
          label: "Cleaning Robots",
          key: "cleaning_robots",
          unit: "Units",
          icon: "BrushCleaning",
          color: "#f59e0b"
        },
        {
          label: "Solar Module Tracker",
          key: "no_of_trackers",
          unit: "Units",
          icon: "Zap",
          color: "#f59e0b"
        }
      ]
    },

    {
      title: "Wind",
      items: [
        {
          label: "WTG",
          key: "no_of_wtgs",
          unit: "Units",
          icon: "Wind",
          color: "#10b981"
        },
        {
          label: "Hub Height",
          key: "hub_height",
          unit: "m",
          icon: "Zap",
          color: "#10b981"
        },
        {
          label: "Generation Capacity",
          key: "generation_capacity",
          unit: "MW",
          icon: "Zap",
          color: "#10b981"
        }
      ]
    }
  ];

}
