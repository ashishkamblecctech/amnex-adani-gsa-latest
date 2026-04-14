import { Component, ElementRef, HostListener, } from '@angular/core';
import { environment } from '../../../../../environments/environment.development';
import { HttpParams } from '@angular/common/http';
import { DashboardService } from '../../../../common/services/dashboard.service';
import { PerformanceDashboardService } from '../../../../common/services/performance-dashboard.service';
import { init } from 'echarts';

@Component({
  selector: 'app-utility-network',
  templateUrl: './utility-network.component.html',
  styleUrl: './utility-network.component.scss'
})
export class UtilityNetworkComponent {
  // Electric Details
  public sub_station_no = 0;
  public transmission_tower = parseFloat((0).toFixed(2));
  public electric_pit = parseFloat((0).toFixed(2));
  public electric_network = parseFloat((0).toFixed(2));
  public high_mast_tower_no = parseFloat((0).toFixed(2));

  public has_sub_station_no = false;
  public has_transmission_tower = false;
  public has_electric_pit = false;
  public has_electric_network = false;
  public has_high_mast_tower_no = false;

  // Water Details
  public wtp_no = 0;
  public wtp_cap = 0;
  public water_pumping_station = 0;
  public water_pit = 0;
  public wds = 0;

  public has_wtp_no = false;
  public has_wtp_cap = false;
  public has_water_pumping_station = false;
  public has_water_pit = false;
  public has_wds = false;

  //Sewerage Details
  public stp_no = 0;
  public stp_cap = 0;
  public manholes = 0;

  public has_stp_no = false;
  public has_stp_cap = false;
  public has_manholes = false;

  //Strom Water Details
  public strom_drains = 0;
  public strom_manholes = 0;

  public has_strom_drains = false;
  public has_strom_manholes = false;

  //Fire-Fighting Details
  public fire_fighting_network = 0;
  public fire_pit_no = 0;
  public fire_pumping_no_of_pumps = 0;
  public fire_water_storage_no_cop = 0;
  public fire_water_storage_no_count = 0;

  public has_fire_fighting_network = false;
  public has_fire_pit_no = false;
  public has_fire_pumping_no_of_pumps = false;
  public has_fire_water_storage_no_cop = false;
  public has_fire_water_storage_no_count = false;

  //High Tension Line Details
  public high_tension_line_length = 0;
  public has_high_tension_line = false;

  //Low Tension Line Details
  public low_tension_line_length = 0;
  public has_low_tension_line = false;

  //Transmission Line Details
  public transmission_line_length = 0;
  public has_transmission_line = false;

  //Water-Drainage Details
  public drainage_system_length = 0;
  public has_drainage_system = false;

  //PSS Count Details
  public pss_count = 0;
  public has_pss_count = false;

  //IDT Count Details
  public idt_count = 0;
  public has_idt_count = false;

  //String Inverters Count Details
  public string_inverters_count = 0;
  public has_string_inverters_count = false;

  //Mobile Towers Count Details
  public mobile_towers_count = 0;
  public has_mobile_towers_count = false;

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

  constructor(private dashboardService: DashboardService, private performanceDashboardService: PerformanceDashboardService, private elementRef: ElementRef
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

  ngOnInit(): void {
    this.project_id = localStorage.getItem("project_id");

    if (this.project_id == 224) {
      // Load available plots from API, then initialize data
      this.loadAvailablePlots();
      this.applyFilters();
    } else {
      this.initElectricDetails();
      this.initWaterDetails();
      if (this.project_id == 7) {
        this.initSewerageDetails();
        this.initStromWaterDetails();
      }
      this.initFireFightingDetails();
    }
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

  initElectricDetails() {
    // Sub Station No
    if (environment.service_accessible) {
      this.sub_station_no = 0;

      let query1 = '';
      if (this.project_id == 7) {
        query1 = '35/query?';
      } else if (this.project_id == 199) {
        query1 = '13/query?';
      }

      if (query1 != '') {
        //let query1 = '35/query?';
        const params1 = new HttpParams()
          .set('where', `Type IN ('Sub-Station')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.sub_station_no = this.sub_station_no + attributes.total_count;
              this.has_sub_station_no = true;
            });
          }
        }, (error: any) => { })
      }



      // let query2 = '36/query?';
      // const params2 = new HttpParams()
      // .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
      // .set('featureEncoding', 'esriDefault')
      // .set('f', 'pjson');
      // this.dashboardService.get_dynamic_chart_service(query2,params2).subscribe((response: any) => {
      //   if(response != null && response != undefined){
      //     response.features.forEach((feature, index) => {
      //       const attributes = feature.attributes; 
      //       this.sub_station_no = this.sub_station_no + attributes.total_count;
      //     });
      //   }
      // }, (error: any) => {})


    } else {
      this.sub_station_no = 0;
      this.has_sub_station_no = true;
    }


    // Transmission Tower
    if (environment.service_accessible) {
      this.transmission_tower = 0;

      let query = '';
      if (this.project_id == 7) {
        query = '37/query?';
      } else if (this.project_id == 199) {
        query = '';
      }

      if (query != '') {
        //let query = '37/query?';
        const params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.transmission_tower = attributes.total_count;
              this.has_transmission_tower = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.transmission_tower = parseFloat((1).toFixed(2));
      this.has_transmission_tower = true;
    }

    // Electric Pit
    if (environment.service_accessible) {
      this.electric_pit = 0;

      let query = '';
      if (this.project_id == 7) {
        query = '102/query?';
      } else if (this.project_id == 199) {
        query = '';
      }

      if (query != '') {
        //let query = '102/query?';
        const params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.electric_pit = attributes.total_count;
              this.has_electric_pit = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.electric_pit = parseFloat((486).toFixed(2));
      this.has_electric_pit = true;
    }


    // Electric Network
    if (environment.service_accessible) {
      this.electric_network = 0;

      let query1 = '';
      if (this.project_id == 7) {
        query1 = '95/query?';
      } else if (this.project_id == 199) {
        query1 = '';
      }

      //High Tention Line
      if (query1 != '') {
        //let query1 = '95/query?';
        const params1 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length","outStatisticFieldName":"Length_m_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.electric_network = parseFloat(((this.electric_network + attributes.Length_m_total) / 1000).toFixed(2));
              this.has_electric_network = true;
            });
          }
        }, (error: any) => { })
      }



      //Low Tention Line
      let query2 = '';
      if (this.project_id == 7) {
        query2 = '96/query?';
      } else if (this.project_id == 199) {
        query2 = '32/query?';
      }

      if (query2 != '') {
        //let query2 = '96/query?';
        const params2 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length","outStatisticFieldName":"Length_m_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.electric_network = parseFloat(((this.electric_network + attributes.Length_m_total) / 1000).toFixed(2));
              this.has_electric_network = true;
            });
          }
        }, (error: any) => { })
      }



    } else {
      this.electric_network = parseFloat((130).toFixed(2));
      this.has_electric_network = true;
    }

    // High Mast Tower No
    if (environment.service_accessible) {
      this.high_mast_tower_no = 0;

      let query = '';
      if (this.project_id == 7) {
        query = '89/query?';
      } else if (this.project_id == 199) {
        query = '31/query?';
      }

      if (query != '') {
        //let query = '89/query?';
        const params = new HttpParams()
          .set('where', `Type  IN ('High Mast Lights','Street Lights')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.high_mast_tower_no = parseFloat((attributes.total_count).toFixed(2));
              this.has_high_mast_tower_no = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.high_mast_tower_no = parseFloat((230).toFixed(2));
      this.has_high_mast_tower_no = true;
    }

  }

  initWaterDetails() {
    // WTP (no. & cap)
    if (environment.service_accessible) {
      this.wtp_no = 0;
      this.wtp_cap = 0;

      let query1 = '';
      if (this.project_id == 7) {
        query1 = '106/query?';
      } else if (this.project_id == 199) {
        query1 = '';
      }

      if (query1 != '') {
        //let query1 = '106/query?';
        const params1 = new HttpParams()
          .set('where', `Developed_ IN ('Developed')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.wtp_no = attributes.total_count;
              this.has_wtp_no = true;
            });
          }
        }, (error: any) => { })
      }


      //WTP cap
      let query2 = '';
      if (this.project_id == 7) {
        query2 = '106/query?';
      } else if (this.project_id == 199) {
        query2 = '';
      }

      if (query2 != '') {
        //let query2 = '106/query?';
        const params2 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Current_Ca","outStatisticFieldName":"Current_Capacity_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.wtp_cap = attributes.Current_Capacity_total;
              this.has_wtp_cap = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.wtp_no = 0;
      this.wtp_cap = 0;
      this.has_wtp_cap = true;
    }


    // Water Pumping Stations
    if (environment.service_accessible) {
      this.water_pumping_station = 0;

      let query = '';
      if (this.project_id == 7) {
        query = '40/query?';
      } else if (this.project_id == 199) {
        query = '';
      }

      if (query != '') {
        //let query = '40/query?';
        const params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.water_pumping_station = attributes.total_count;
              this.has_water_pumping_station = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.water_pumping_station = 2;
      this.has_water_pumping_station = true;
    }


    // Water Pit
    if (environment.service_accessible) {
      this.water_pit = 0;

      let query = '';
      if (this.project_id == 7) {
        query = '108/query?';
      } else if (this.project_id == 199) {
        query = '';
      }

      if (query != '') {
        //let query = '108/query?';
        const params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.water_pit = attributes.total_count;
              this.has_water_pit = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.water_pit = 21;
      this.has_water_pit = true;
    }


    // WDS
    if (environment.service_accessible) {
      this.wds = 0;

      let query = '';
      if (this.project_id == 7) {
        query = '107/query?';
      } else if (this.project_id == 199) {
        query = '34/query?';
      }

      if (query != '') {
        //let query = '107/query?';
        const params = new HttpParams()
          //.set('where', '1=1')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length","outStatisticFieldName":"Length_total"}]')
          //.set('outFields', 'Length_m')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.wds = parseFloat((attributes.Length_total / 1000).toFixed(2));
              this.has_wds = true;
            });
            //this.wds = (this.wds/1000);
          }
        }, (error: any) => { })
      }

    } else {
      this.wds = 150;
      this.has_wds = true;
    }

  }

  initSewerageDetails() {
    // STP no & cap
    if (environment.service_accessible) {
      this.stp_no = 0;
      this.stp_cap = 0;

      let query1 = '123/query?';
      const params1 = new HttpParams()
        .set('where', `Developmen IN ('Developmen')`)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.stp_no = attributes.total_count;
            this.has_stp_no = true;
          });
        }
      }, (error: any) => { })


      //stp cap
      let query2 = '123/query?';
      const params2 = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Current_Cap_Mid","outStatisticFieldName":total_capacity"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.stp_cap = attributes.total_capacity;
            this.has_stp_cap = true;
          });
        }
      }, (error: any) => { })


    } else {
      this.stp_no = 0;
      this.stp_cap = 0;
      this.has_stp_no = true;
      this.has_stp_cap = true;
    }


    // Manholes
    if (environment.service_accessible) {
      this.manholes = 0;

      let query = '127/query?';
      const params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response.features) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.manholes = attributes.total_count;
            this.has_manholes = true;
          });
        }
      }, (error: any) => { })
    } else {
      this.manholes = 0;
      this.has_manholes = true;
    }

  }

  initStromWaterDetails() {
    // Strom Drains
    if (environment.service_accessible) {
      this.strom_drains = 0;

      let query = '130/query?';
      const params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"total_Length_m"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.strom_drains = parseFloat((attributes.total_Length_m / 1000).toFixed(2));
            this.has_strom_drains = true;
          });
        }
      }, (error: any) => { })
    } else {
      this.strom_drains = 0;
      this.has_strom_drains = true;
    }


    // Strom Manholes
    if (environment.service_accessible) {
      this.strom_manholes = 0;

      let query = '132/query?';
      const params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.strom_manholes = attributes.total_count;
            this.has_strom_manholes = true;
          });
        }
      }, (error: any) => { })
    } else {
      this.strom_manholes = 0;
      this.has_strom_manholes = true;
    }

  }

  initFireFightingDetails() {
    // Fire Fighting Network
    if (environment.service_accessible) {
      this.fire_fighting_network = 0;

      let query = '';
      if (this.project_id == 7) {
        query = '118/query?';
      } else if (this.project_id == 199) {
        query = '37/query?';
      }

      if (query != '') {
        //let query = '118/query?';
        const params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_me","outStatisticFieldName":"Length_m_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response.features) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.fire_fighting_network = parseFloat((attributes.Length_m_total / 1000).toFixed(2));
              this.has_fire_fighting_network = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.fire_fighting_network = 0;
      this.has_fire_fighting_network = true;
    }


    // Fire Pit no
    if (environment.service_accessible) {
      this.fire_pit_no = 0;

      let query = '';
      if (this.project_id == 7) {
        query = '120/query?';
      } else if (this.project_id == 199) {
        query = '';
      }

      if (query != '') {
        //let query = '120/query?';
        const params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response.features) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.fire_pit_no = attributes.total_count;
              this.has_fire_pit_no = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.fire_pit_no = 0;
      this.has_fire_pit_no = true;
    }


    // Fire Pumping station no of pump
    if (environment.service_accessible) {
      this.fire_pumping_no_of_pumps = 0;

      let query = '';
      if (this.project_id == 7) {
        query = '42/query?';
      } else if (this.project_id == 199) {
        query = '';
      }

      if (query != '') {
        //let query = '42/query?';
        const params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.fire_pumping_no_of_pumps = attributes.total_count;
              this.has_fire_pumping_no_of_pumps = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.fire_pumping_no_of_pumps = 0;
      this.has_fire_pumping_no_of_pumps = true;
    }

    // Fire water Storage No & cap
    if (environment.service_accessible) {
      this.fire_water_storage_no_cop = 0;
      this.fire_water_storage_no_count = 0;

      let query1 = '';
      if (this.project_id == 7) {
        query1 = '43/query?';
      } else if (this.project_id == 199) {
        query1 = '';
      }

      if (query1 != '') {
        //let query1 = '43/query?';
        const params1 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.fire_water_storage_no_count = attributes.total_count;
              this.has_fire_water_storage_no_count = true;
            });
          }
        }, (error: any) => { })
      }

      let query2 = '';
      if (this.project_id == 7) {
        query2 = '43/query?';
      } else if (this.project_id == 199) {
        query2 = '';
      }

      if (query2 != '') {
        //let query2 = '43/query?';
        const params2 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Cur_Capacity","outStatisticFieldName":"Cur_Capacity_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.fire_water_storage_no_cop = attributes.Cur_Capacity_total;
              this.has_fire_water_storage_no_cop = true;
            });
          }
        }, (error: any) => { })
      }

    } else {
      this.fire_water_storage_no_count = 0;
      this.fire_water_storage_no_cop = 0;
      this.has_fire_water_storage_no_count = true;
      this.has_fire_water_storage_no_cop = true;
    }


  }

  //Khavda A5 Site Code from Here 
  initHighTensionLineDetails() {
    // Code for High Tension Line Details
    let query = '15/query?';
    const whereClause = this.buildWhereClause();
    const params = new HttpParams()
      .set('where', whereClause)
      .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Total_Length_Km"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.high_tension_line_length = parseFloat((attributes.Total_Length_Km || 0).toFixed(2));
          this.has_high_tension_line = true;
        });
      }
    });
  }
  initLowTensionLineDetails() {
    // Code for Low Tension Line Details
    let query = '14/query?';
    const whereClause = this.buildWhereClause();
    const params = new HttpParams()
      .set('where', whereClause)
      .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Total_Length_Km"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.low_tension_line_length = parseFloat((attributes.Total_Length_Km || 0).toFixed(2));
          this.has_low_tension_line = true;
        });
      }
    });
  }
  initTransmissionLineDetails() {
    // Code for Transmission Line Details
    let query = '13/query?';
    const params = new HttpParams()
      .set('where', "1=1")
      .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.transmission_line_length = parseFloat((attributes.total_Length_Km || 0).toFixed(2));
          this.has_transmission_line = true;
        });
      }
    });
  }
  initDrainageSystemDetails() {
    if (environment.service_accessible) {
      // Code for Drainage System Details
      let query = '17/query?';
      const params = new HttpParams()
        .set('where', "1=1")
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.drainage_system_length = parseFloat((attributes.total_Length_Km || 0).toFixed(2));
            this.has_drainage_system = true;
          });
        }
      });
    } else {
      // Mock Data for High Tension Line Details
      this.has_drainage_system = true;
      this.drainage_system_length = 0;
    }
  }

  initPSSCount() {
    if (environment.service_accessible) {
      // Code for PSS (Power Substations) Count from Layer 30
      let query = '30/query?';
      const baseWhere = "Voltage_kV <> '0'";
      const filterWhere = this.buildWhereClause();
      const whereClause = filterWhere === '1=1' ? baseWhere : `${baseWhere} AND ${filterWhere}`;
      const params = new HttpParams()
        .set('where', whereClause)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.pss_count = attributes.total_count || 0;
            this.has_pss_count = true;
          });
        }
      });
    } else {
      this.has_pss_count = true;
      this.pss_count = 34;
    }
  }

  initIDTCount() {
    if (environment.service_accessible) {
      // Code for IDT (Inverter Duty Transformer) Count from Layer 28
      let query = '28/query?';
      const whereClause = this.buildWhereClause();
      const params = new HttpParams()
        .set('where', whereClause)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.idt_count = attributes.total_count || 0;
            this.has_idt_count = true;
          });
        }
      });
    } else {
      this.has_idt_count = true;
      this.idt_count = 0;
    }
  }

  initStringInvertersCount() {
    if (environment.service_accessible) {
      // Code for String Inverters Count from Layer 23
      let query = '23/query?';
      const whereClause = this.buildWhereClause();
      const params = new HttpParams()
        .set('where', whereClause)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.string_inverters_count = attributes.total_count || 0;
            this.has_string_inverters_count = true;
          });
        }
      });
    } else {
      this.has_string_inverters_count = true;
      this.string_inverters_count = 0;
    }
  }

  initMobileTowersCount() {
    if (environment.service_accessible) {
      // Code for Mobile Towers Count from Layer 4
      let query = '4/query?';
      const params = new HttpParams()
        .set('where', "1=1")
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
        if (response != null && response != undefined) {
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes;
            this.mobile_towers_count = attributes.total_count || 0;
            this.has_mobile_towers_count = true;
          });
        }
      });
    } else {
      this.has_mobile_towers_count = true;
      this.mobile_towers_count = 0;
    }
  }

  /**
   * Build where clause based on selected filters
   */
  private buildWhereClause(): string {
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
    this.initDrainageSystemDetails();
    this.initTransmissionLineDetails();
    this.initLowTensionLineDetails();
    this.initHighTensionLineDetails();
    this.initPSSCount();
    this.initIDTCount();
    this.initStringInvertersCount();
    this.initMobileTowersCount();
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
    }else if(this.powerSubstation === 'all'){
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
        if (response?.features) {
          this.availablePlots = response.features
            .map((f: any) => f.attributes.Plot_No)
            .filter((plot: string) => plot); // Remove null/undefined
        }
      },
      (error: any) => {
        console.error('Error loading plots:', error);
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
      title: 'Utility Network',
      items: [
        {
          key: 'pss_count',
          label: 'PSS (Power Substations)',
          icon: 'assets/images/mis-dashboard/renewable/utility and networks/pss.svg',
          color: '#8b5cf6',
          unit: 'Units',
          hasKey: 'has_pss_count'
        },
        {
          key: 'idt_count',
          label: 'Inverter Duty Transformers',
          icon: 'assets/images/mis-dashboard/renewable/utility and networks/idt.svg',
          color: '#6b7280',
          unit: 'Units',
          hasKey: 'has_idt_count'
        },
        {
          key: 'string_inverters_count',
          label: 'String Inverters',
          icon: 'assets/images/mis-dashboard/renewable/utility and networks/inverter.svg',
          color: '#06b6d4',
          unit: 'Units',
          hasKey: 'has_string_inverters_count'
        },
        {
          key: 'transmission_line_length',
          label: 'Transmission Lines',
          icon: 'assets/images/mis-dashboard/renewable/utility and networks/transmission-line.svg',
          color: '#0ea5e9',
          unit: 'km',
          hasKey: 'has_transmission_line'
        },
        {
          key: 'high_tension_line_length',
          label: 'High Tension Lines',
          icon: 'assets/images/mis-dashboard/renewable/utility and networks/ht.svg',
          color: '#ef4444',
          unit: 'km',
          hasKey: 'has_high_tension_line'
        },
        {
          key: 'low_tension_line_length',
          label: 'Low Tension Lines',
          icon: 'assets/images/mis-dashboard/renewable/utility and networks/lt.svg',
          color: '#f59e0b',
          unit: 'km',
          hasKey: 'has_low_tension_line'
        },
        {
          key: 'mobile_towers_count',
          label: 'Mobile Towers',
          icon: 'assets/images/mis-dashboard/renewable/utility and networks/mobile-network.svg',
          color: '#10b981',
          unit: 'Units',
          hasKey: 'has_mobile_towers_count'
        },
        {
          key: 'drainage_system_length',
          label: 'Open Drains',
          icon: 'assets/images/mis-dashboard/renewable/utility and networks/open-drain.svg',
          color: '#06b6d4',
          unit: 'km',
          hasKey: 'has_drainage_system'
        }
      ]
    }
  ];

}
