import { Component, ElementRef, Renderer2, ViewChild, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { PlatformService } from '../../../common/services/platform.service';
import * as echarts from 'echarts';
import { environment } from '../../../../environments/environment.development';
import { DashboardService } from '../../../common/services/dashboard.service';
import { EnvironmentCRZArea } from '../spatial-master-planning/EnvironmentCRZArea';
import { HttpParams } from '@angular/common/http';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';


@Component({
  selector: 'app-environment',
  templateUrl: './environment.component.html',
  styleUrls: ['./environment.component.scss']
})
export class EnvironmentComponent implements AfterViewInit, OnDestroy {

  @ViewChild('CRZAreaCategoriesChart', { static: true }) CRZAreaCategoriesChart: ElementRef;
  charts: { chart: echarts.ECharts, resizeHandler: () => void }[] = [];
  public color = ['#028BC3','#E69200','#C93636','#03A840','#457B9D','#438BE3','#2A2B2E','#9D2F7A'];

  public total_project_area = 19;
  public port_water_limit_area = 0;
  public total_crz_area = 34.57;
  public HTL: any = 4;
  public LTL: any = 5;
  public project_id;
  public has_total_project_area = false;
  public has_port_water_limit_area = false;
  public has_total_crz_area = false;
  public has_HTL = false;
  public has_LTL = false;

  public crz_area_categories:any [] = [];

  constructor(private renderer: Renderer2, private platformService: PlatformService,private dashboardService: DashboardService ,private performanceDashboardService: PerformanceDashboardService) { }

  ngOnInit(): void { 
    this.project_id = localStorage.getItem('project_id');
    this.initEnvironment();    
  }

  ngAfterViewInit(): void {
    // this.initTreemapChart(
    //   this.CRZAreaCategoriesChart.nativeElement,
    //   'CRZ Area Categories',
    //   [
    //     { value: 8700, name: 'CRZ - II', color: '#028BC3' },
    //     { value: 2200, name: 'CRZ-IA', color: '#E69200' },
    //     { value: 1800, name: 'CRZ-IB', color: '#C93636' },
    //     { value: 1900, name: 'CRZ-IVB', color: '#03A840' },
    //     { value: 1500, name: 'CRZ-VA', color: '#457B9D' },
    //     { value: 1500, name: 'CRZ-III, No Development Zone', color: '#438BE3' },
    //     { value: 1200, name: 'CRZ-III, 200m to 500 from HTL', color: '#2A2B2E' },
    //     { value: 1200, name: 'CRZ IA-50 Mangrove Buffer Zone', color: '#9D2F7A' }
    //   ]
    // );

    this.initCRZAreaCategories();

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

  ngOnDestroy(): void {
    this.charts.forEach(({ resizeHandler }) => {
      window.removeEventListener('resize', resizeHandler);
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
            formatter: '{b}\n{c}',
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

  public initEnvironment(){
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    // Total Project Area
    if(environment.service_accessible){
      this.total_project_area = 0;
      
      let query;
      var params: any;
      if(this.project_id == 7){
        query = '149/query?';
        if (isMergedService) {
          params = new HttpParams()
            .set('where',`Location = '${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params = new HttpParams()
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
      }
      else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '6400/query?';
        if (isMergedService) {
          params = new HttpParams()
            .set('where',`Location = '${locationValue}'`)
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
        else {
          params = new HttpParams()
            .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
            .set('featureEncoding', 'esriDefault')
            .set('f', 'pjson');
        }
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '149/query?';
        if (isMergedService) {
          params = new HttpParams()
            .set('where',`Location = '${locationValue}'`)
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
      }
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.total_project_area = parseFloat((attributes.Area_Ha_total).toFixed(2));
            this.has_total_project_area = true;
          });
        }
      }, (error: any) => {})
    }else{
      this.total_project_area = 19;
      this.has_total_project_area = true;
    }


    // Port Water Limit Area
    if(environment.service_accessible){
      this.port_water_limit_area = 0;
      
      // let query = '149/query?';
      // const params = new HttpParams()
      // .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
      // .set('featureEncoding', 'esriDefault')
      // .set('f', 'pjson');
      // this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
      //   if(response != null && response != undefined){
      //     response.features.forEach((feature, index) => {
      //       const attributes = feature.attributes; 
      //       this.port_water_limit_area = 0; //attributes.Area_Ha_total;
      //       this.has_port_water_limit_area = true;
      //     });
      //   }
      // }, (error: any) => {})
    }else{
      this.port_water_limit_area = 20;
      this.has_port_water_limit_area = true;
    }


    // Total CRZ Area
    if(environment.service_accessible){
      this.total_crz_area = 0;
      let query;
      let params:any;
      
      if(this.project_id == 7){
        query = '149/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }

      }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '6400/query?';
        params = new HttpParams()
        .set('where',`Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '149/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.total_crz_area = parseFloat((attributes.Area_Ha_total).toFixed(2));
            this.has_total_crz_area = true;
          });
        }
      }, (error: any) => {})
    }else{
      this.total_crz_area = 34.57;
      this.has_total_crz_area = true;
    }


    // HTL - High Tide Line
    if(environment.service_accessible){
      this.HTL = 0;
      
      let query;
      var params:any;
      
      if(this.project_id == 7){
        query = '140/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Level_3 IN ('HTL') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');  
        }
        else{
        params = new HttpParams()
        .set('where', `Level_3 IN ('HTL')`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');  
        }
      }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '3000/query?';
        params = new HttpParams()
        .set('where', `Level_3 IN ('HTL','High Tide line') AND Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '140/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Sub_Classification IN ('HTL') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');  
        }
        else{
        params = new HttpParams()
        .set('where', `Sub_Classification IN ('HTL')`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');  
        }
      }
      
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.HTL = (Number(attributes.Length_Km_total) || 0).toFixed(2)
            this.has_HTL = true;
          });
        }
      }, (error: any) => {})
    }else{
      this.HTL = 4;
      this.has_HTL = true;
    }
    
    // LTL - Low Tide Line
    if(environment.service_accessible){
      this.LTL = 0;

      let query;
      var params:any;
      if(this.project_id == 7){
        query = '140/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Level_3 IN ('LTL') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Level_3 IN ('LTL')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '3000/query?';
        params = new HttpParams()
        .set('where', `Level_3 IN ('LTL','Low Tide line') AND Location = '${locationValue}'`)
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '140/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Sub_Classification IN ('LTL') AND Location = '${locationValue}'`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Sub_Classification IN ('LTL')`)
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Length_Km","outStatisticFieldName":"Length_Km_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
      }
      
      this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
        if(response != null && response != undefined){
          response.features.forEach((feature, index) => {
            const attributes = feature.attributes; 
            this.LTL = (Number(attributes.Length_Km_total) || 0).toFixed(2);
            this.has_LTL = true;
          });
        }
      }, (error: any) => {})
    }else{
      this.LTL = 5;
      this.has_LTL = true;
    }
    
  }

  public initCRZAreaCategories(){
    if(environment.service_accessible){
      const isMergedService = localStorage.getItem("is_merged_service") === "true";
      const locationValue = localStorage.getItem("location");
      //let query = '149/query?groupByFieldsForStatistics=Level_3&outStatistics=[{"statisticType":"count","onStatisticField":"Level_3","outStatisticFieldName":"Level_3_count"}]&featureEncoding=esriDefault&f=pjson'
      let query;
      let params:any;

      if(this.project_id == 7){
        query = '149/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Level_3')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdicti IN ('Within Adani Limits')`)
          .set('groupByFieldsForStatistics', 'Level_3')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          this.crz_area_categories = [];
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.crz_area_categories.push({ value : parseFloat((attributes.Area_Ha_total).toFixed(2)), name : attributes.Level_3 , color : this.color[index]});
            });
            this.initTreemapChart(
              this.CRZAreaCategoriesChart.nativeElement,
              'CRZ Area Categories',
              this.crz_area_categories
            );
          }
        }, (error: any) => {
        
        })

      }else if(this.project_id == 85 || this.project_id == 84 || this.project_id == 199){ // Panvel// Muldwarka (Cement)
        query = '6400/query?';
        params = new HttpParams()
        .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
        .set('groupByFieldsForStatistics', 'Sub_Classification')
        .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
        .set('featureEncoding', 'esriDefault')
        .set('f', 'pjson');

        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          this.crz_area_categories = [];
          if(response != null && response != undefined && response.features.length > 0){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.crz_area_categories.push({ value : parseFloat((attributes.Area_Ha_total).toFixed(2)), name : attributes.Sub_Classification , color : this.color[index]});
            });
            this.initTreemapChart(
              this.CRZAreaCategoriesChart.nativeElement,
              'CRZ Area Categories',
              this.crz_area_categories
            );
          }
        }, (error: any) => {
        
        })
      }
      else if(this.project_id == 1 || this.project_id == 12){
        query = '149/query?';
        if(isMergedService){
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits') AND Location = '${locationValue}'`)
          .set('groupByFieldsForStatistics', 'Sub_Classification')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        else{
          params = new HttpParams()
          .set('where', `Jurisdiction IN ('Within Adani Limits')`)
          .set('groupByFieldsForStatistics', 'Sub_Classification')
          .set('outStatistics', '[{"statisticType":"sum","onStatisticField":"Area_Ha","outStatisticFieldName":"Area_Ha_total"}]')
          .set('featureEncoding', 'esriDefault')
          .set('f', 'pjson');
        }
        this.dashboardService.get_dynamic_chart_service(query,params).subscribe((response: any) => {
          this.crz_area_categories = [];
          if(response != null && response != undefined){
            response.features.forEach((feature, index) => {
              const attributes = feature.attributes; 
              this.crz_area_categories.push({ value : parseFloat((attributes.Area_Ha_total).toFixed(2)), name : attributes.Level_3 , color : this.color[index]});
            });
            this.initTreemapChart(
              this.CRZAreaCategoriesChart.nativeElement,
              'CRZ Area Categories',
              this.crz_area_categories
            );
          }
        }, (error: any) => {
        
        })
      }
      
      
      

    }else{
      //static
      this.crz_area_categories = [];
      let response = EnvironmentCRZArea;
      if(response != null && response != undefined){
        response.features.forEach((feature, index) => {
          const attributes = feature.attributes; 
          this.crz_area_categories.push({ value : attributes.Level_3_count , name : attributes.Level_3 , color : this.color[index]});
        });
        this.initTreemapChart(
          this.CRZAreaCategoriesChart.nativeElement,
          'CRZ Area Categories ',
          this.crz_area_categories
        );
      }      
    }
  }

}
