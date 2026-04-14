import { Component, ElementRef, Renderer2, ViewChild , HostListener } from '@angular/core';
import * as echarts from 'echarts';
import { PlatformService } from '../../../common/services/platform.service';
import { environment } from '../../../../environments/environment.development';
import { DashboardService } from '../../../common/services/dashboard.service';
import { TransportRoadArea } from '../spatial-master-planning/TransportRoadArea';
import { TransportDevelopmentStatus } from '../spatial-master-planning/TransportDevelopmentStatus';
import { TransportRailwayNetwork } from '../spatial-master-planning/TransportRailwayNetwork';
import { TransportRailwayYard } from '../spatial-master-planning/TransportRailwayYard';
import { HttpParams } from '@angular/common/http';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';


@Component({
  selector: 'app-transport-connectivity',
  templateUrl: './transport-connectivity.component.html',
  styleUrl: './transport-connectivity.component.scss'
})
export class TransportConnectivityComponent {
  public project_id:any = 0;

  @ViewChild('roadAreaChart', { static: true }) roadAreaChart: ElementRef;
  @ViewChild('roadAreaLegends', { static: true }) roadAreaLegends: ElementRef;
  @ViewChild('developmentStatusChart', { static: true }) developmentStatusChart: ElementRef;
  @ViewChild('developmentStatusLegends', { static: true }) developmentStatusLegends: ElementRef;
  @ViewChild('railwayNetworkChart', { static: true }) railwayNetworkChart: ElementRef;
  @ViewChild('railwayNetworkLegends', { static: true }) railwayNetworkLegends: ElementRef;
  @ViewChild('railwayYardChart', { static: true }) railwayYardChart: ElementRef;
  @ViewChild('railwayYardLegends', { static: true }) railwayYardLegends: ElementRef;

  charts: { chart: echarts.ECharts, resizeHandler: () => void }[] = [];
  
  public total_transport_area = parseFloat((0).toFixed(2));
  public total_road_area = 0;
  public total_road_length :any = parseFloat((0).toFixed(2));
  public bridges_flyover = parseFloat((0).toFixed(2));

  public has_total_transport_area = false;
  public has_total_road_area = false;
  public has_total_road_length = false;
  public has_bridges_flyover = false;

  public total_railway_area = parseFloat((0).toFixed(2));
  public railway_network_length = parseFloat((0).toFixed(2));
  public yard_area = parseFloat((0).toFixed(2));
  public locomotive_engines_no = parseFloat((0).toFixed(2));

  public has_total_railway_area = false;
  public has_railway_network_length = false;
  public has_yard_area = false;
  public has_locomotive_engines_no = false;

  public road_area: any[] = [];
  public development_status: any[] = [];
  public railway_network: any[] = [];
  public railway_yard: any[] = [];
  public color = ['#438BE3', '#4B54A5', '#a9cce3', '#a3e4d7', '#a3e4d7', '#a3e4d7', '#d5f5e3', '#f9e79f', '#9D2F7A', '#E69200', '#028BC3', '#C93636', '#85929e', '#5b2c6f', '#9b59b6'];

  constructor(private renderer: Renderer2, private platformService: PlatformService, private dashboardService: DashboardService,
    private performanceDashboardService: PerformanceDashboardService
  ) { }

  ngOnInit(): void {
    this.project_id = localStorage.getItem("project_id");
    this.initializeDefaultValue();
  }

  ngAfterViewInit(): void {

    setTimeout(() => {

      // this.initChart(
      //   this.roadAreaChart.nativeElement,
      //   this.roadAreaLegends.nativeElement,
      //   'Road Area',
      //   [
      //     { value: 350, name: 'Procured', color: '#E69200' },
      //     { value: 50, name: 'Non-Procured', color: '#028BC3' }
      //   ]
      // )
      this.initRoadAreaChart();


      // this.initChart(
      //   this.developmentStatusChart.nativeElement,
      //   this.developmentStatusLegends.nativeElement,
      //   'Development Status',
      //   [
      //     { value: 50, name: 'Free-Hold', color: '#E69200' },
      //     { value: 350, name: 'Lease', color: '#9D2F7A' }
      //   ]
      // )
      this.initDevelopmentStatusChart();


      // this.initChart(
      //   this.railwayNetworkChart.nativeElement,
      //   this.railwayNetworkLegends.nativeElement,
      //   'Railway Network',
      //   [
      //     { value: 350, name: 'Adani-Owned', color: '#028BC3' },
      //     { value: 50, name: 'State Government', color: '#9D2F7A' },
      //     { value: 50, name: 'Cetral Government', color: '#E69200' }
      //   ]
      // )
      this.initRailwayNetworkChart();


      // this.initChart(
      //   this.railwayYardChart.nativeElement,
      //   this.railwayYardLegends.nativeElement,
      //   'Railway Yard',
      //   [
      //     { value: 350, name: 'Agriculture', color: '#E69200' },
      //     { value: 50, name: 'Barren Land', color: '#028BC3' }
      //   ]
      // )
      this.initRailwayYardChart();

    }, 200);
    // if (this.platformService.isBrowser()) {
    //   const resizeEvent = new Event('resize');
    //   window.dispatchEvent(resizeEvent);
    // }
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
    var params1: any;
    // Total Transport Area (Road Lanes + Railway_Network)
    if (environment.service_accessible) {
      
      this.total_transport_area = 0;
      let road_lanes = 0;
      let railway_network = 0;

      // Right Of Way
      let query1='';
      if(this.project_id == 7){
        query1 = '80/query?';      
        if(isMergedService){
          params1 = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params1 = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      // else if(this.project_id == 199){
      //   query1 = '24/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query1 = '4600/query?';      

        if(isMergedService){
          params1 = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params1 = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      else if(this.project_id == 12 || this.project_id == 1){
        query1 = '80/query?';      
        if(isMergedService){
          params1 = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params1 = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      //let query1 = '77/query?';
      if(query1 != ''){
        this.dashboardService.get_dynamic_chart_service(query1, params1).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              // road_lanes = attributes.total_Length_Km;
              //this.total_transport_area = this.total_transport_area + attributes.total_Length_Km;
              this.total_transport_area = parseFloat((this.total_transport_area + attributes.total_Length_Km).toFixed(2));
              this.has_total_transport_area = true;
            });
          }
        }, (error: any) => { })
      }
      

      // Railway Yard
      //let query2 = '75/query?';
      let query2='';
      var params2: any;
      if(this.project_id == 7){
        query2 = '75/query?';        
        if(isMergedService){
          params2 = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params2 = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query2 = '';
      }
      else if(this.project_id == 12 || this.project_id == 1){
        query2 = '75/query?';        
        if(isMergedService){
          params2 = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params2 = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      if(query2 != ''){
        this.dashboardService.get_dynamic_chart_service(query2, params2).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              // this.total_transport_area = attributes.Length_Km;
              // railway_network = attributes.total_Length_Km;
              //this.total_transport_area = this.total_transport_area + attributes.total_Length_Km;
              this.total_transport_area = parseFloat((this.total_transport_area + attributes.total_Length_Km).toFixed(2));
              this.has_total_transport_area = true;
            });
          }
        }, (error: any) => { })

        //this.total_transport_area = (road_lanes+railway_network);
      }
      
    } else {
      this.total_transport_area = parseFloat((50).toFixed(2));
      this.has_total_transport_area = true;
    }



    // Total Road Area
    if (environment.service_accessible) {
      this.total_road_area = 0;

      let query='';
      var params: any;
      if(this.project_id == 7){
        query = '80/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"sum_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"sum_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      // else if(this.project_id == 199){
      //   query = '24/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '4600/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"sum_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"sum_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      else if(this.project_id == 12 || this.project_id == 1){
        query = '80/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"sum_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"sum_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      //let query = '80/query?';
      if(query != ''){
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.total_road_area = attributes.sum_Area_Ha;
              this.has_total_road_area = true;
            });
          }
        }, (error: any) => { })
      }
    } else {
      this.total_road_area = 30;
      this.has_total_road_area = true;
    }


    // Total Road Length
    if (environment.service_accessible) {
      var params: any;
      this.total_road_length = 0;

      let query='';
      if(this.project_id == 7){
        query = '77/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      // else if(this.project_id == 199){
      //   query = '25/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '4500/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '77/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }        
      }

      if(query != ''){
        //let query = '77/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.total_road_length = parseFloat(attributes.total_Length_Km).toFixed(2);
              this.has_total_road_length = true;
            });
          }
        }, (error: any) => { })
      }
    } else {
      this.total_road_length = parseFloat((1000).toFixed(2));
      this.has_total_road_length = true;
    }

    // Bridge Flyover
    if (environment.service_accessible) {
      this.has_bridges_flyover = true;
      this.bridges_flyover = 0;

      let query='';
      var params: any;
      if(this.project_id == 7){
        query = '71/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"total_Length_m"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"total_Length_m"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      // else if(this.project_id == 199){
      //   query = '24/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        return;
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '71/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"total_Length_m"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_m","outStatisticFieldName":"total_Length_m"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if(query != ''){
        //let query = '71/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.bridges_flyover = attributes.total_Length_m;
              this.has_bridges_flyover = true;
            });
          }
        }, (error: any) => { })
      }
      
    } else {
      this.bridges_flyover = parseFloat((1270).toFixed(2));
      this.has_bridges_flyover = true;
    }


    // PART - 2
    // Total Railway Area
    if (environment.service_accessible) {
      this.total_railway_area = 0;

      let query = '74/query?';
      const params = new HttpParams()
      .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"Number_total"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.total_railway_area = attributes.Number_total;
            this.has_total_railway_area = true;
          });
        }
      }, (error: any) => {})

    } else {
      this.total_railway_area = parseFloat((0).toFixed(2));
      this.has_total_railway_area = true;
    }


    // Railway Network Length
    if (environment.service_accessible) {
      this.railway_network_length = 0;

      let query='';
      var params: any;
      if(this.project_id == 7){
        query = '74/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query = '';
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '74/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"total_Length_Km"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }                
      }


      if(query != ''){
        //let query = '74/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              if (attributes.total_Length_Km !== undefined && !isNaN(attributes.total_Length_Km)) {
                this.railway_network_length = parseFloat((attributes.total_Length_Km).toFixed(2));
                this.has_railway_network_length = true;
              }
              // this.railway_network_length = attributes.total_Length_Km;
              // this.has_railway_network_length = true;
            });
          }
        }, (error: any) => { })
      }
      
    } else {
      this.railway_network_length = parseFloat((50).toFixed(2));
      this.has_railway_network_length = true;
    }


    // Yard Area
    if (environment.service_accessible) {
      this.yard_area = 0;

      let query='';
      var params: any;
      if(this.project_id == 7){
        query = '75/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query = '';
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '75/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"total_Area_Ha"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if(query!=''){        
        //let query = '75/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.yard_area = attributes.total_Area_Ha;
              this.has_yard_area = true;
            });
          }
        }, (error: any) => { })
      }
      
    } else {
      this.yard_area = parseFloat((10).toFixed(2));
      this.has_yard_area = true;
    }


    // Locomotive Engine (no)
    if (environment.service_accessible) {
      this.locomotive_engines_no = 0;

      let query = '47/query?';
      const params = new HttpParams()
      .set('outStatistics', '[{"statisticType":"count","onStatisticField":"OBJECTID","outStatisticFieldName":"Number_total"}]')
      .set('featureEncoding', 'esriDefault')
      .set('f', 'pjson');
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.locomotive_engines_no = attributes.Number_total;
            this.has_locomotive_engines_no = true;
          });
        }
      }, (error: any) => {})
    } else {
      this.locomotive_engines_no = parseFloat((0).toFixed(2));
      this.has_locomotive_engines_no = true;
    }

  }

  initRoadAreaChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (environment.service_accessible) {
      //let query = '157/query?where=Phasing IN ("Phase 1","Phase 2")&groupByFieldsForStatistics=Phasing&outStatistics=[{"statisticType":"count","onStatisticField":"Phasing","outStatisticFieldName":"Phasing_Count"}]&featureEncoding=esriDefault&f=pjson'

      let query='';
      var params: any;
      if(this.project_id == 7){
        query = '80/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Level_3')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          //.set('where', `Phasing IN ('Phase 1','Phase 2')`)
          .set('groupByFieldsForStatistics', 'Level_3')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      // else if(this.project_id == 199){
      //   query = '24/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '4600/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Level_3')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          //.set('where', `Phasing IN ('Phase 1','Phase 2')`)
          .set('groupByFieldsForStatistics', 'Level_3')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '80/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Sub_Classification')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          //.set('where', `Phasing IN ('Phase 1','Phase 2')`)
          .set('groupByFieldsForStatistics', 'Sub_Classification')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if(query != ''){
        //let query = '80/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          this.road_area = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.road_area.push({ value: (Number(attributes.Area_Ha_total) || 0).toFixed(2), name: attributes.Level_3, color: this.color[index] });
            });
            this.initChart(
              this.roadAreaChart.nativeElement,
              this.roadAreaLegends.nativeElement,
              'Road Area',
              this.road_area
            );
          }
        }, (error: any) => {})
      }
    
    } else {

      //static
      this.road_area = [];
      let response = TransportRoadArea;
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.road_area.push({ value: attributes.Phasing_Count, name: attributes.Phasing, color: this.color[index] });
        });
        this.initChart(
          this.roadAreaChart.nativeElement,
          this.roadAreaLegends.nativeElement,
          'Road Area',
          this.road_area
        );
      }


    }
  }

  initDevelopmentStatusChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (environment.service_accessible) {
      //let query = '80/query?groupByFieldsForStatistics=Developmen&outStatistics=[{"statisticType":"count","onStatisticField":"Developmen","outStatisticFieldName":"Development_status_count"}]&featureEncoding=esriDefault&f=pjson'

      let query='';
      var params: any;
      if(this.project_id == 7){
        query = '80/query?';
        if(isMergedService){          
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Developmen')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          //.set('where', 'Phasing IN ("Phase 1","Phase 2")')
          .set('groupByFieldsForStatistics', 'Developmen')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      // else if(this.project_id == 199){
      //   query = '24/query?';
      // }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '4600/query?';       
        if(isMergedService){          
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Developmen')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          //.set('where', 'Phasing IN ("Phase 1","Phase 2")')
          .set('groupByFieldsForStatistics', 'Developmen')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '80/query?';
        if(isMergedService){          
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Development_Status')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          //.set('where', 'Phasing IN ("Phase 1","Phase 2")')
          .set('groupByFieldsForStatistics', 'Development_Status')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if(query != ''){
        //let query = '80/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          this.development_status = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.development_status.push({ value: (Number(attributes.Area_Ha_total) || 0).toFixed(2), name: attributes.Developmen, color: this.color[index] });
            });
            this.initChart(
              this.developmentStatusChart.nativeElement,
              this.developmentStatusLegends.nativeElement,
              'Development Status',
              this.development_status
            );
          }
        }, (error: any) => {})
      }
      
    } else {

      //static
      this.development_status = [];
      let response = TransportDevelopmentStatus;
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.development_status.push({ value: attributes.Development_status_count, name: attributes.Developmen, color: this.color[index] });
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

  initRailwayNetworkChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (environment.service_accessible) {
      //let query = '74/query?groupByFieldsForStatistics=Railway_Freight_Type&outStatistics=[{"statisticType":"count","onStatisticField":"Railway_Freight_Type","outStatisticFieldName":"Railway_Freight_Type_count"}]&featureEncoding=esriDefault&f=pjson'

      let query='';
      var params: any;
      if(this.project_id == 7){
        query = '74/query?';        
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Railway_Freight_Type')
          //.set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Railway_Freight_Type","outStatisticFieldName":"Railway_Freight_Type_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        }
        else{
          params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Railway_Freight_Type')
          //.set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Railway_Freight_Type","outStatisticFieldName":"Railway_Freight_Type_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        }
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query = '';
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '74/query?';        
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Railway_Freight_Type')
          //.set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Railway_Freight_Type","outStatisticFieldName":"Railway_Freight_Type_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Railway_Freight_Type')
          //.set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"count","onStatisticField":"Railway_Freight_Type","outStatisticFieldName":"Railway_Freight_Type_count"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }

      if(query != ''){
        //let query = '74/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          //console.log("response " + response);
          this.railway_network = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.railway_network.push({ value: attributes.Railway_Freight_Type_count, name: attributes.Railway_Freight_Type, color: this.color[index] });
            });
            this.initChart(
              this.railwayNetworkChart.nativeElement,
              this.railwayNetworkLegends.nativeElement,
              'Railway Network',
              this.railway_network
            );
          }
        }, (error: any) => {})
      }

    } else {

      //static
      this.railway_network = [];
      let response = TransportRailwayNetwork;
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          //this.railway_network.push({ value: attributes.Railway_Freight_Type_count, name: attributes.Railway_Freight_Type, color: this.color[index] });
        });
        // this.initChart(
        //   this.railwayNetworkChart.nativeElement,
        //   this.railwayNetworkLegends.nativeElement,
        //   'Railway Network',
        //   this.railway_network
        // );
      }
    }

  }

  initRailwayYardChart() {
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if (environment.service_accessible) {
      //let query = '75/query?groupByFieldsForStatistics=Yard_Type&outStatistics=[{"statisticType":"count","onStatisticField":"Yard_Type","outStatisticFieldName":"Yard_Type_count"}]&featureEncoding=esriDefault&f=pjson'

      let query='';
      var params: any;
      if(this.project_id == 7){
        query = '75/query?';        
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Yard_Type')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Yard_Type')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        }
      }else if(this.project_id == 199 || this.project_id == 85 || this.project_id == 84){ // Panvel// Muldwarka (Cement)
        query = '';
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '75/query?';        
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Yard_Type')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('groupByFieldsForStatistics', 'Yard_Type')
          .set('orderByFields','Area_Ha_total desc')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');

        }
      }

      if(query != ''){
        //let query = '75/query?';
        this.dashboardService.get_dynamic_chart_service(query, params).subscribe((response: any) => {
          //console.log("response " + response);
          this.railway_yard = [];
          if (response != null && response != undefined) {
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes;
              this.railway_yard.push({ value: attributes.Area_Ha_total, name: attributes.Yard_Type, color: this.color[index] });
            });
            this.initChart(
              this.railwayYardChart.nativeElement,
              this.railwayYardLegends.nativeElement,
              'Railway Yard',
              this.railway_yard
            );
          }
        }, (error: any) => {})
      }

    } else {

      //static
      this.railway_yard = [];
      let response = TransportRailwayYard;
      if (response != null && response != undefined) {
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes;
          this.railway_yard.push({ value: attributes.Yard_Type_count, name: attributes.Yard_Type, color: this.color[index] });
        });
        this.initChart(
          this.railwayYardChart.nativeElement,
          this.railwayYardLegends.nativeElement,
          'Railway Yard',
          this.railway_yard
        );
      }


    }

  }

}
