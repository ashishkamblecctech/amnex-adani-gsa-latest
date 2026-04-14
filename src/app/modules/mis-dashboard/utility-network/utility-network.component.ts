import { Component , HostListener } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpParams } from '@angular/common/http';
import { DashboardService } from '../../../common/services/dashboard.service';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';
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
  public wtp_no: any = 0;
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
  public stp_no:any = 0;
  public stp_cap = 0;
  public manholes:any = 0;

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
  public water_detail_lable1: any = "WTP (no.)";

  third_category_block_label: any = 'Sewerage Details';
  third_category_label1: any = 'STP (no.)';
  third_category_label2: any = 'STP (capacity)';
  third_category_label3: any = 'Manholes';

  public project_id;

  constructor(private dashboardService:DashboardService , private performanceDashboardService: PerformanceDashboardService) { }

  ngOnInit(): void { 
    this.project_id = localStorage.getItem("project_id");

    this.initElectricDetails();
    this.initWaterDetails();
    this.initStromWaterDetails();
    if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
      this.initDieselDetails();
    }
    if(this.project_id == 7 || this.project_id == 12){
      this.initSewerageDetails();
      this.initStromWaterDetails();
    }
    this.initFireFightingDetails();
    if(this.project_id ==224){
      this.initDrainageSystemDetails();
      this.initTransmissionLineDetails();
      this.initLowTensionLineDetails();
      this.initHighTensionLineDetails();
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

  initElectricDetails(){
    // Sub Station No
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if(environment.service_accessible){
      this.sub_station_no = 0;
      
      let query1='';
      if(this.project_id == 7 || this.project_id == 12){
        query1 = '35/query?';
      }
      // else if(this.project_id == 199){
      //   query1 = '13/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query1 = '2600/query?';
      }

      if(query1 != ''){
        //let query1 = '35/query?';
        var params1: any;

        if (isMergedService) {
          params1 = new HttpParams()
            .set('where', `Type IN ('Sub-Station') AND Location = '${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params1 = new HttpParams()
            .set('where', `Type IN ('Sub-Station')`)
            .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.sub_station_no = this.sub_station_no + attributes.total_count;
              this.has_sub_station_no = true;
            });
          }
        }, (error: any) => {})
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


    }else{
      this.sub_station_no = 0;
      this.has_sub_station_no = true;
    }


    // Transmission Tower
    if(environment.service_accessible){
      this.transmission_tower = 0;

      let query='';
      if(this.project_id == 7 || this.project_id == 12){
        query = '37/query?';
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query = '';
      }
      
      if(query != ''){
        var params: any;
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        //let query = '37/query?';
        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.transmission_tower = attributes.total_count;
              this.has_transmission_tower = true;
            });
          }
        }, (error: any) => {})
      }
      
    }else{
      this.transmission_tower = parseFloat((1).toFixed(2));
      this.has_transmission_tower = true;
    }
    
    // Electric Pit
    if(environment.service_accessible){
      this.electric_pit = 0;

      let query='';
      if(this.project_id == 7 || this.project_id == 12){
        query = '102/query?';
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query = '';
      }
      
      if(query != ''){
        var params: any;
        if(isMergedService){  
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        //let query = '102/query?';
        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.electric_pit = attributes.total_count;
              this.has_electric_pit = true;
            });
          }
        }, (error: any) => {})
      }
      
    }else{
      this.electric_pit = parseFloat((486).toFixed(2));
      this.has_electric_pit = true;
    }

    
    // Electric Network
    if(environment.service_accessible){
      this.electric_network = 0;
      
      let query1='';
      if(this.project_id == 7 || this.project_id == 12){
        query1 = '95/query?';
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query1 = '';
      }

      //High Tention Line
      if(query1 != ''){
        var params1: any;
        if(isMergedService){
          params1 = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length","outStatisticFieldName":"Length_m_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params1 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length","outStatisticFieldName":"Length_m_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        }
        //let query1 = '95/query?';
        this.dashboardService.get_dynamic_chart_service(query1,params1).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.electric_network = parseFloat(((this.electric_network + attributes.Length_m_total)/1000).toFixed(2));
              this.has_electric_network = true;
            });
          }
        }, (error: any) => {})
      }
      


      //Low Tention Line
      let query2='';
      if(this.project_id == 7 || this.project_id == 12){
        query2 = '96/query?';
      }
      // else if(this.project_id == 199){
      //   query2 = '32/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query2 = '3900/query?';
      }

      if(query2 != ''){
        //let query2 = '96/query?';
        var params2: any;

        if(isMergedService){
        params2 = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }
        else{
        params2 = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query2,params2).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.electric_network = parseFloat(((this.electric_network + attributes.Length_m_total)/1000).toFixed(2));
              this.has_electric_network = true;
            });
          }
        }, (error: any) => {})
      }
      


    }else{
      this.electric_network = parseFloat((130).toFixed(2));
      this.has_electric_network = true;
    }
    
    // High Mast Tower No
    if(environment.service_accessible){
      this.high_mast_tower_no = 0;

      let query='';
      if(this.project_id == 7 || this.project_id == 12){
        query = '89/query?';
      }
      // else if(this.project_id == 199){
      //   query = '31/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '200/query?';
      }

      if(query != ''){
        //let query = '89/query?';
        var params: any;

        if(isMergedService){
          params = new HttpParams()
        .set('where', `Type  IN ('High Mast Lights','Street Lights') AND Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }
        else{
        params = new HttpParams()
        .set('where', `Type  IN ('High Mast Lights','Street Lights')`)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }

        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.high_mast_tower_no = parseFloat((attributes.total_count).toFixed(2));
              this.has_high_mast_tower_no = true;
            });
          }
        }, (error: any) => {})
      }
      
    }else{
      this.high_mast_tower_no = parseFloat((230).toFixed(2));
      this.has_high_mast_tower_no = true;
    }
    
  }

  initWaterDetails(){ 
    // WTP (no. & cap)
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if(environment.service_accessible){
      this.wtp_no = 0;
      this.wtp_cap = 0;

      let query1 = '';
      var params1: any;
      if (this.project_id == 7 || this.project_id == 12) {
        query1 = '106/query?';
        if(isMergedService){
          params1 = new HttpParams()
          .set('where', `Developed_ IN ('Developed') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
        params1 = new HttpParams()
          .set('where', `Developed_ IN ('Developed')`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

        if (query1 != '') {
          //let query1 = '106/query?';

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

      } 
      // else if (this.project_id == 199) {
      //   query1 = '';
      //   params1 = new HttpParams()
      //     .set('where', `Developed_ IN ('Developed')`)
      //     .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
      //     .set('featureEncoding', 'esriDefault')
      //     .set('f', 'pjson');

      //   if (query1 != '') {
      //     //let query1 = '106/query?';

      //     this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
      //       if (response != null && response != undefined) {
      //         response.features.forEach((feature, index) => {
      //           const attributes = feature.attributes;
      //           this.wtp_no = attributes.total_count;
      //           this.has_wtp_no = true;
      //         });
      //       }
      //     }, (error: any) => { })
      //   }

      // }
      else if (this.project_id == 85 || this.project_id == 84 || this.project_id == 199) { // Panvel// Muldwarka (Cement)
        this.water_detail_lable1 = "Water Storage (No / Capacity(KLD))";
        query1 = '2200/query?';
        params1 = new HttpParams()
          .set('where', `Location = '${locationValue}' AND 1=1`)
          .set('featureEncoding', 'esriDefault')
          .set('outFields', 'Cur_Capacity, Number, Prop_Capacity')
          .set('f', 'pjson');

        if (query1 != '') {
          //let query1 = '106/query?';

          this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
            if (response != null && response != undefined) {
              response.features.forEach((feature, index) => {
                const attributes = feature.attributes;
                var number_value: any = attributes.Number;
                var prop_capacity: any = attributes.Prop_Capacity;
                this.wtp_no = number_value + "/" + prop_capacity;
                this.has_wtp_no = true;
              });
            }
          }, (error: any) => { })
        }

      }    

      //WTP cap
      let query2='';
      if(this.project_id == 7 || this.project_id == 12){
        query2 = '106/query?';
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query2 = '';
      }

      if(query2!=''){
        var params2: any;
        if(isMergedService){
          params2 = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Current_Ca","outStatisticFieldName":"Current_Capacity_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params2 = new HttpParams()
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Current_Ca","outStatisticFieldName":"Current_Capacity_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        //let query2 = '106/query?';
        this.dashboardService.get_dynamic_chart_service(query2,params2).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.wtp_cap = attributes.Current_Capacity_total;
              this.has_wtp_cap = true;
            });
          }
        }, (error: any) => {})
      }

    }else{
      this.wtp_no = 0;
      this.wtp_cap = 0;
      this.has_wtp_cap = true;
    }


    // Water Pumping Stations
    if(environment.service_accessible){
      this.water_pumping_station = 0;

      let query='';
      if(this.project_id == 7 || this.project_id == 12){
        query = '40/query?';
      }
      // else if(this.project_id == 199){
      //   query = '';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '2100/query?'
      }
      
      if(query != ''){
        //let query = '40/query?';
        var params: any;

        if(isMergedService){
          params  = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }
        else{
          params  = new HttpParams()
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }

        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.water_pumping_station = attributes.total_count;
              this.has_water_pumping_station = true;
            });
          }
        }, (error: any) => {})
      }
      
    }else{
      this.water_pumping_station = 2;
      this.has_water_pumping_station = true;
    }
    

    // Water Pit
    if(environment.service_accessible){
      this.water_pit = 0;
      
      let query='';
      if(this.project_id == 7 || this.project_id == 12){
        query = '108/query?';
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query = '';
      }

      if(query != ''){
        var params: any;
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        //let query = '108/query?';
        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.water_pit = attributes.total_count;
              this.has_water_pit = true;
            });
          }
        }, (error: any) => {})
      }
      
    }else{
      this.water_pit = 21;
      this.has_water_pit = true;
    }
    

    // WDS
    if(environment.service_accessible){
      this.wds = 0;
      
      let query='';
      if(this.project_id == 7 || this.project_id == 12){
        query = '107/query?';
      }
      // else if(this.project_id == 199){
      //   query = '34/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '3200/query?';
      }

      if(query != ''){
        //let query = '107/query?';
        var params: any;

        if(isMergedService){
        params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"Length_total"}]')
        //.set('outFields', 'Length_m')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
        //.set('where', '1=1')
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length","outStatisticFieldName":"Length_total"}]')
        //.set('outFields', 'Length_m')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.wds = parseFloat((attributes.Length_total/1000).toFixed(2));
              this.has_wds = true;
            });
            //this.wds = (this.wds/1000);
          }
        }, (error: any) => {})
      }
      
    }else{
      this.wds = 150;
      this.has_wds = true;
    }
    
  }

  initSewerageDetails(){
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    // STP no & cap
    if(environment.service_accessible){
      this.stp_no = 0;
      this.stp_cap = 0;
      
      let query1 = '123/query?';
      var params1: any;
      if(isMergedService){
        params1 = new HttpParams()
        .set('where', `Developmen IN ('Developmen') AND Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params1 = new HttpParams()
        .set('where', `Developmen IN ('Developmen')`)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query1,params1).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.stp_no = attributes.total_count;
            this.has_stp_no = true;
          });
        }
      }, (error: any) => {})


      //stp cap
      let query2 = '123/query?';
      var params2: any;
      if(isMergedService){
        params2 = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Current_Cap_Mid","outStatisticFieldName":total_capacity"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params2 = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Current_Cap_Mid","outStatisticFieldName":total_capacity"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query2,params2).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.stp_cap = attributes.total_capacity;
            this.has_stp_cap = true;
          });
        }
      }, (error: any) => {})


    }else{
      this.stp_no = 0;
      this.stp_cap = 0;
      this.has_stp_no = true;
      this.has_stp_cap = true;
    }

    
    // Manholes
    if(environment.service_accessible){
      this.manholes = 0;
      
      let query = '127/query?';
      var params: any;
      if(isMergedService){
        params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response.features){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.manholes = attributes.total_count;
            this.has_manholes = true;
          });
        }
      }, (error: any) => {})
    }else{
      this.manholes = 0;
      this.has_manholes = true;
    }
    
  }

  initDieselDetails(){
    this.third_category_block_label = 'Diesel';
    this.third_category_label1 = 'Diesel Storage (No./Capacity)';
    this.third_category_label2 = 'DG Set (capacity)';
    this.third_category_label3 = 'Diesel Pipeline Length(Km)';
    const locationValue = localStorage.getItem("location");

    if(this.project_id == 85){
      this.third_category_label1 = 'Diesel Storage (No./Capacity) (KLD)';
    }

    if(environment.service_accessible){
      
      // Diesel Storage
      let query1 = '4300/query?';
      const params1 = new HttpParams()
          .set('where', `Location = '${locationValue}' AND 1=1`)
          .set('featureEncoding', 'esriDefault')
          .set('outFields', 'Number,Cur_Capacity')
          //.set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Cur_Capacity","outStatisticFieldName":"total_capacity"}]')
          .set('f', 'pjson');

      if (query1 != '') {
        this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null && response != undefined) {
            let totalCapacity = 0;
            let totalTanks = 0;
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              const capacity = Number(attributes.Cur_Capacity) || 0;
              totalCapacity += capacity;
              if (attributes.Number) {
                totalTanks++;
              }
              this.stp_no = totalTanks + "/" + totalCapacity;
              this.has_stp_no = true;
            });
          }
        }, (error: any) => { })
      }

      // Diesel Pipeline
      let query2 = '3400/query?';
      const params2 = new HttpParams()
          .set('where', `Location = '${locationValue}' AND 1=1`)
          .set('featureEncoding', 'esriDefault')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"total_length"}]')
          .set('f', 'pjson');

      if (query2 != '') {
        this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.manholes = parseFloat((attributes.total_length/1000).toFixed(2));
              this.has_manholes = true;
            });
          }
        }, (error: any) => { })
      }
    }
  }

  initStromWaterDetails(){
    // Strom Drains
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if(environment.service_accessible){
      this.strom_drains = 0;

      let query;

      if(this.project_id == 7 || this.project_id == 12){
        query = '130/query?'
      }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '3600/query?'
      }
      
      var params: any; 

      if(isMergedService){
        params = new HttpParams()
      .set('where', `Location = '${locationValue}'`)
      .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"total_Length_m"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.strom_drains = parseFloat((attributes.total_Length_m/1000).toFixed(2));
            this.has_strom_drains = true;
          });
        }
      }, (error: any) => {})
      }
      else{
       params = new HttpParams()
      .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"total_Length_m"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.strom_drains = parseFloat((attributes.total_Length_m/1000).toFixed(2));
            this.has_strom_drains = true;
          });
        }
      }, (error: any) => {})
      }

    }else{
      this.strom_drains = 0;
      this.has_strom_drains = true;
    }
    

    // Strom Manholes
    if(environment.service_accessible){
      this.strom_manholes = 0;
      var params: any; 
      let query = '132/query?';
      if(isMergedService){
        params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else{
        params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.strom_manholes = attributes.total_count;
            this.has_strom_manholes = true;
          });
        }
      }, (error: any) => {})
    }else{
      this.strom_manholes = 0;
      this.has_strom_manholes = true;
    }
    
  }

  initFireFightingDetails(){
    // Fire Fighting Network
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if(environment.service_accessible){
      this.fire_fighting_network = 0;

      let query='';
      if(this.project_id == 7 || this.project_id == 12){
        query = '118/query?';
      }
      // else if(this.project_id == 199){
      //   query = '37/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '3300/query?';
      }
      
      if(query != ''){
        //let query = '118/query?';
        var params: any;
        if(isMergedService){
        params = new HttpParams()
        .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_me","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_me","outStatisticFieldName":"Length_m_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          if(response != null && response.features){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.fire_fighting_network = parseFloat((attributes.Length_m_total/1000).toFixed(2));
              this.has_fire_fighting_network = true;
            });
          }
        }, (error: any) => {})
      }
      
    }else{
      this.fire_fighting_network = 0;
      this.has_fire_fighting_network = true;
    }


    // Fire Pit no
    if(environment.service_accessible){
      this.fire_pit_no = 0;

      let query='';
      if(this.project_id == 7 || this.project_id == 12){
        query = '120/query?';
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query = '';
      }
      
      if(query != ''){
        var params: any;
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        //let query = '120/query?';
        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          if(response != null && response.features){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.fire_pit_no = attributes.total_count;
              this.has_fire_pit_no = true;
            });
          }
        }, (error: any) => {})
      }
      
    }else{
      this.fire_pit_no = 0;
      this.has_fire_pit_no = true;
    }


    // Fire Pumping station no of pump
    if(environment.service_accessible){
      this.fire_pumping_no_of_pumps = 0;

      let query='';
      if(this.project_id == 7 || this.project_id == 12){
        query = '42/query?';
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query = '';
      }
      
      if(query != ''){
        //let query = '42/query?';
        var params: any;
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.fire_pumping_no_of_pumps = attributes.total_count;
              this.has_fire_pumping_no_of_pumps = true;
            });
          }
        }, (error: any) => {})
      }
      
    }else{
      this.fire_pumping_no_of_pumps = 0;
      this.has_fire_pumping_no_of_pumps = true;
    }
    
    // Fire water Storage No & cap
    if(environment.service_accessible){
      this.fire_water_storage_no_cop = 0;
      this.fire_water_storage_no_count = 0;

      let query1='';
      if(this.project_id == 7 || this.project_id == 12){
        query1 = '43/query?';
      }
      // else if(this.project_id == 199){
      //   query1 = '';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query1 = '2400/query?';
      }

      if(query1 != ''){
        //let query1 = '43/query?';
        var params1: any;

        if(isMergedService){
          params1 = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }
        else{
          params1 = new HttpParams()
        .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"total_count"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
        }

        this.dashboardService.get_dynamic_chart_service(query1,params1).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.fire_water_storage_no_count = attributes.total_count;
              this.has_fire_water_storage_no_count = true;
            });
          }
        }, (error: any) => {})
      }
      
      let query2='';
      if(this.project_id == 7 || this.project_id == 12){
        query2 = '43/query?';
      }
      // else if(this.project_id == 199){
      //   query2 = '';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query2 = '2400/query?';
      }

      if (query2 != '') {
        //let query2 = '43/query?';
        var params2: any;

        if (isMergedService) {
          params2 = new HttpParams()
            .set('where', `Location = '${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Cur_Capacity","outStatisticFieldName":"Cur_Capacity_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params2 = new HttpParams()
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Cur_Capacity","outStatisticFieldName":"Cur_Capacity_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }

        this.dashboardService.get_dynamic_chart_service(query2,params2).subscribe((response: any) => {
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.fire_water_storage_no_cop = attributes.Cur_Capacity_total;
              this.has_fire_water_storage_no_cop = true;
            });
          }
        }, (error: any) => {})
      }

    }else{
      this.fire_water_storage_no_count = 0;
      this.fire_water_storage_no_cop = 0;
      this.has_fire_water_storage_no_count = true;
      this.has_fire_water_storage_no_cop = true;
    }


  }

  //Khavda A5 Site Code from Here 
  initHighTensionLineDetails(){
    // Code for High Tension Line Details
    let query = '15/query?';
    const params = new HttpParams()
    .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Total_Length_Km"}]')
    .set('featureEncoding', 'esriDefault')
    .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
      if(response != null && response != undefined){
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes; 
          this.high_tension_line_length = parseFloat((attributes.Total_Length_Km).toFixed(2));
          this.has_high_tension_line = true;
        });
      }
    });
   }
  initLowTensionLineDetails(){
    // Code for Low Tension Line Details
    let query = '14/query?';
    const params = new HttpParams()
    .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Total_Length_Km"}]')
    .set('featureEncoding', 'esriDefault')
    .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
      if(response != null && response != undefined){
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes; 
          this.low_tension_line_length = parseFloat((attributes.Total_Length_Km).toFixed(2));
          this.has_low_tension_line= true;
        });
      }
    });
  }
  initTransmissionLineDetails(){
    // Code for Transmission Line Details
    let query = '13/query?';
    const params = new HttpParams()
    .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
    .set('featureEncoding', 'esriDefault')
    .set('f', 'pjson');
    this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
      if(response != null && response != undefined){
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes; 
          this.transmission_line_length = parseFloat((attributes.total_Length_Km).toFixed(2));
          this.has_transmission_line = true;
        });
      }
    });
  }
  initDrainageSystemDetails(){
    if(environment.service_accessible){
      // Code for Drainage System Details
      let query = '17/query?';
      const params = new HttpParams()
      .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.drainage_system_length = parseFloat((attributes.total_Length_Km).toFixed(2));
            this.has_drainage_system = true;
          });
        }
      });
    }else{
      // Mock Data for High Tension Line Details
      this.has_drainage_system = true;
      this.drainage_system_length = 0;
    }
  }


}
