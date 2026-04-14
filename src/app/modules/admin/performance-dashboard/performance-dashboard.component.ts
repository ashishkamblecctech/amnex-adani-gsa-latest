import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, OnInit, HostListener } from '@angular/core';
import * as echarts from 'echarts';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';
import { CommonService } from '../../../common/services/common.service';
import { Router } from '@angular/router';
import { PerformanceDashboardService1 } from '../../../common/services/performance-dashboard1.service';
import { ToastService } from '../../../common/services/toast.service';

@Component({
  selector: 'app-performance-dashboard',
  templateUrl: './performance-dashboard.component.html',
  styleUrl: './performance-dashboard.component.scss'
})
export class PerformanceDashboardComponent implements AfterViewInit, OnDestroy , OnInit{
  @ViewChild('availability', { static: true }) availability: ElementRef;
  @ViewChild('users', { static: true }) users: ElementRef;
  @ViewChild('chartDemo1', { static: true }) chartDemo1: ElementRef;
  @ViewChild('chartDemo2', { static: true }) chartDemo2: ElementRef;
  @ViewChild('utilization', { static: true }) utilization: ElementRef;
  @ViewChild('resolutionSLA', { static: true }) resolutionSLA: ElementRef;

  charts: { chart: echarts.ECharts, resizeHandler: () => void }[] = [];
  avg_session_time: any;

  constructor(private router: Router, private  performanceDashboardService: PerformanceDashboardService1 , private commonservice :CommonService,public toastService: ToastService){}
  ngOnInit(): void {
    // this.getPageWiseDropCount('');
    this.getAvgSessionTime();    
    this.getResolutionSLAData('');
    this.getPerformanceAnalysisData('');
    this.getErrorsByCurrentDate();    
    this.getCountInPerformanceDashboard();
    this.generateDataAvailability('');
    this.generateDataPageLoadFailure();
    this.generateDataToolsFeaturesIssue();    
    this.getUtilizationChartData('');
  }

  ngAfterViewInit(): void {
    // Initialize each chart with random data and random series count
    //this.initChartAvailability(this.availability.nativeElement, 'Availability', this.generateDataAvailability());
    //this.initChartPerformanceAnalysis(this.users.nativeElement, 'Users', this.generateDataPerformanceAnalysis());
    //this.initChartPageLoadFailure(this.chartDemo1.nativeElement, 'Demo Chart 1', this.generateDataPageLoadFailure());
    //this.initChartToolsFeaturesIssue(this.chartDemo2.nativeElement, 'Demo Chart 2', this.generateDataToolsFeaturesIssue());
    //this.initChartUtilization(this.utilization.nativeElement, 'Demo Chart 3', this.generateDataUtilization());
    //this.initChartResolutionSLA(this.resolutionSLA.nativeElement, 'Demo Chart 4', this.generateDataResolutionSLA());
  }


  @HostListener('window:beforeunload')
  async pageWiseDropOff() {
    var form_data = {
      flag: "insert",
      page_name: "Admin Module",
      page_url: window.location.pathname
    }
    await this.performanceDashboardService.page_wise_drop_count(form_data).subscribe(async(data: any) => {
    });
  }
  ngOnDestroy(): void {
    // Clean up the resize event listeners when the component is destroyed
    this.charts.forEach(({ resizeHandler }) => window.removeEventListener('resize', resizeHandler));
  }

  initChartResolutionSLA(chartElement: any, title: string, dataSeries: any[]): void {

    var x_axis_data: any[] = [];
    var y_axis_data: any[] = [];

    for(var i=0; i<dataSeries.length; i++){
      x_axis_data.push(dataSeries[i].module_name);
      y_axis_data.push(dataSeries[i].issue_count);
  }

    const chart = echarts.init(chartElement);

    // Build the option with multiple series based on dataSeries
    const option = {
      // title: {
      //   text: 'Resolution SLA'
      // },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      toolbox: {
        feature: {
          saveAsImage: {
            show: true,            
            title: "Save as Image",
            type: "png",
            name: "Resolution SLA"
          }
        }
      },
      color:[
        "#9c307b"
      ],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          //data: ['Mon', 'Tue' , 'Wed' , 'Thu' , 'Fri'],
          data: x_axis_data,
          axisTick: {
            alignWithLabel: true
          },
          axisLabel: { rotate: 30 }
        }
      ],
      yAxis: [
        {
          type: 'value'
        }
      ],
      series: [
        {
          name: 'Hrs',
          type: 'bar',
          barWidth: '20%',
          //data: [10, 50 , 22 , 15 , 5]
          data: y_axis_data
        }
      ]
    };

    chart.setOption(option);
    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);
    this.charts.push({ chart, resizeHandler });
    

  }

  initChartUtilization(chartElement: any, title: string, dataSeries: any[]): void {

    var x_axis_data: any [] = [];
    var y_axis_data: any[] = [];

    for(var i=0; i<dataSeries.length; i++){
      x_axis_data.push(dataSeries[i].tools_name);
      y_axis_data.push(dataSeries[i].tools_click);
    }

    console.log(x_axis_data);
    console.log(y_axis_data);
    const chart = echarts.init(chartElement);

    // Build the option with multiple series based on dataSeries
    const option = {
      // title: {
      //   text: 'Tools/Feature Utilization'
      // },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      toolbox: {
        feature: {
          saveAsImage: {
            show: true,            
            title: "Save as Image",
            type: "png",
            name: "Tools/Feature Utilization"
          }
        }
      },
      color:[
        "#9c307b"
      ],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          //data: ['Mon', 'Tue' , 'Wed' , 'Thu' , 'Fri'],
          data: x_axis_data,
          axisTick: {
            alignWithLabel: true
          },
          axisLabel: { rotate: 30 }
        }
      ],
      yAxis: [
        {
          type: 'value'
        }
      ],
      series: [
        {
          name: 'Used',
          type: 'bar',
          barWidth: '20%',
          //data: [10, 50 , 22 , 15 , 5]
          data: y_axis_data
        }
      ]
    };

    chart.setOption(option);
    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);
    this.charts.push({ chart, resizeHandler });
  }

  initChartToolsFeaturesIssue(chartElement: any, title: string, dataSeries: any[]): void {

    const chart = echarts.init(chartElement);

    var x_axis_data: any[] = [];
    var y_axis_data: any[] = [];

    for(var i=0; i<dataSeries.length; i++){
      x_axis_data.push(dataSeries[i].tools_name);
      y_axis_data.push(dataSeries[i].issue_count);
    }

    // Build the option with multiple series based on dataSeries
    const option = {
      title: {
        text: 'Tools Features Issue'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      toolbox: {
        feature: {
          saveAsImage: {
            show: true,            
            title: "Save as Image",
            type: "png",
            name: "Tools Features Issue"
          }
        }
      },
      color:[
        "#9c307b"
      ],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          // data: ['Import' , 
          //   'Export' , 
          //   'Bookmark' , 
          //   'Share' , 
          //   'Drawing Tool' , 
          //   'Measurement Tool' , 
          //   'Analytical' , 
          //   'Power' , 
          //   'ID tool' , 
          //   'Layer Transparency' ],
          data: x_axis_data,
          axisTick: {
            alignWithLabel: true
          },
          axisLabel: { rotate: 30 }
        }
      ],
      yAxis: [
        {
          type: 'value',
          min: 0,
          max: 10,
          interval: 2
        }
      ],
      series: [
        {
          name: 'Direct',
          type: 'bar',
          //barWidth: '10%',
          data: y_axis_data
          //data: [0,0,0,0,0,0,0,0,0,0]
        }
      ]
    };

    chart.setOption(option);
    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);
    this.charts.push({ chart, resizeHandler });


  }

  initChartPageLoadFailure(chartElement: any, title: string, dataSeries: any[]): void {

    const chart = echarts.init(chartElement);

    var x_axis_data: any[] = [];
    var y_axis_data: any[] = [];

    for(var i=0; i<dataSeries.length; i++){
      x_axis_data.push(dataSeries[i].page_name);
      y_axis_data.push(dataSeries[i].failure_count);
    }

    // Build the option with multiple series based on dataSeries
    const option = {
      title: {
        text: 'Page Load Failure'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      toolbox: {
        feature: {
          saveAsImage: {
            show: true,            
            title: "Save as Image",
            type: "png",
            name: "Page Load Failure"
          }
        }
      },
      color:[
        "#9c307b"
      ],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          //data: ['Mon', 'Tue' , 'Wed' , 'Thu' , 'Fri'],
          data: x_axis_data,
          axisTick: {
            alignWithLabel: true
          },
          axisLabel: { rotate: 30 }
        }
      ],
      yAxis: [
        {
          type: 'value',
          min: 0, 
          max: 10,
          interval: 2
        }
      ],
      series: [
        {
          name: 'Failed',
          type: 'bar',
          barWidth: '20%',
          //data: [10, 50 , 22 , 15 , 5]
          data: y_axis_data
        }
      ]
    };

    chart.setOption(option);
    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);
    this.charts.push({ chart, resizeHandler });

  }

  initChartPerformanceAnalysis(chartElement: any, title: string, dataSeries: any[]): void {
    
    var x_axis_data : any[] = [];
    var y_axis_data : any[] = [];

    for(var i=0; i<dataSeries.length; i++){
      x_axis_data.push(dataSeries[i].api_name.split("/")[dataSeries[i].api_name.split("/").length - 1]);
      y_axis_data.push(dataSeries[i].total_time_in_ms);
    }

    const chart = echarts.init(chartElement);

    // Build the option with multiple series based on dataSeries
    const option = {
      title: {
        text: 'API Performance'
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['Email', 'Union Ads', 'Video Ads', 'Direct', 'Search Engine']
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      toolbox: {
        feature: {
          saveAsImage: {
            show: true,            
            title: "Save as Image",
            type: "png",
            name: "API Performance"
          }
        }
      },
      color:[
        "#9c307b"
      ],
      xAxis: {
        type: 'category',
        boundaryGap: false,
        //data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        data: x_axis_data,
        axisLabel: { rotate: 30 }
      },
      yAxis: {
        type: 'value'        
        // min: 50, 
        // max: 250,
        // interval: 50
      },
      series: [
        {
          name: 'ms',
          type: 'line',
          stack: 'Total',
          //data: [120, 132, 101, 134, 90, 230, 210]
          data: y_axis_data
        }
      ]
    };
    chart.setOption(option);
    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);
    this.charts.push({ chart, resizeHandler });
  }

  initChartAvailability(chartElement: any, title: string, dataSeries: any[]): void {

    var x_axis_data: any [] = [];
    var y_axis_data: any[] = [];

    for(var i=0; i<dataSeries.length; i++){
      x_axis_data.push(dataSeries[i].page_name);
      y_axis_data.push(dataSeries[i].drop_count);
    }

    const chart = echarts.init(chartElement);

    const option = {
      title: {
        text: 'Page Drop Off'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      toolbox: {
        feature: {
          saveAsImage: {
            show: true,            
            title: "Save as Image",
            type: "png",
            name: "Page Drop Off"
          }
        }
      },
      color:[
        "#9c307b"
      ],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          //data: ['Mon', 'Tue' , 'Wed' , 'Thu' , 'Fri'],
          data: x_axis_data,
          axisTick: {
            alignWithLabel: true
          },
          axisLabel: { rotate: 30 }
        }
      ],
      yAxis: [
        {
          type: 'value'
        }
      ],
      series: [
        {
          name: 'Used',
          type: 'bar',
          barWidth: '20%',
          //data: [10, 50 , 22 , 15 , 5]
          data: y_axis_data
        }
      ]
    };

    chart.setOption(option);
    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);
    this.charts.push({ chart, resizeHandler });
  }

  initChart(chartElement: any, title: string, dataSeries: any[]): void {
    const chart = echarts.init(chartElement);

    // Build the option with multiple series based on dataSeries
    const option = {
      title: {
        text: title,
        left: 'center',
        show: false
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      xAxis: {
        type: 'category',
        data: dataSeries[0].data.map(item => item.name),
        axisLabel: { rotate: 30 }
      },
      yAxis: {
        type: 'value'
      },
      series: dataSeries.map(seriesData => ({
        name: seriesData.name,
        type: 'bar',
        data: seriesData.data.map(item => item.value),
        itemStyle: {
          color: (params) => seriesData.data[params.dataIndex].color
        },
        barWidth: '10'
      }))
    };

    chart.setOption(option);
    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);
    this.charts.push({ chart, resizeHandler });
  }

  generateDataResolutionSLA(): any[]{

    const numSeries = Math.floor(Math.random() * 3) + 1;

    // Predefined colors for each series
    
    const seriesColors = ['#9C307B', '#E69200', '#028BC3'];

    return Array.from({ length: numSeries }, (_, seriesIndex) => ({
      name: `Series ${seriesIndex + 1}`,
      data: [
        { name: 'Item A', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item B', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item C', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item D', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item E', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] }
      ]
    }));

  }

  generateDataToolsFeaturesIssue() {

    var form_data = {
      flag: "fetch"
    }
    this.performanceDashboardService.tools_issue(form_data).subscribe((data: any) => {
      this.initChartToolsFeaturesIssue(this.chartDemo2.nativeElement, 'Demo Chart 2', data.data);
    });

  }

  generateDataUtilization(): any[] {

    const numSeries = Math.floor(Math.random() * 3) + 1;

    // Predefined colors for each series
    
    const seriesColors = ['#9C307B', '#E69200', '#028BC3'];

    return Array.from({ length: numSeries }, (_, seriesIndex) => ({
      name: `Series ${seriesIndex + 1}`,
      data: [
        { name: 'Item A', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item B', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item C', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item D', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item E', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] }
      ]
    }));

  }

  generateDataAvailability(formData: any){

    var form_data:any;
    if (formData == '') {
      form_data = {
        flag: "fetch"
      }
    }
    else{
      form_data = formData;
    }

        this.performanceDashboardService.page_wise_drop_count(form_data).subscribe((data: any) => {
          if (data.responseCode === 200) {

            if (data.data.length > 0) {
              console.log(data);
              this.initChartAvailability(this.availability.nativeElement, 'Availability', data.data);
            }
            else{

              this.availability.nativeElement.innerHTML = "";
              this.availability.nativeElement.innerHTML = '<div class="h-100 w-100 d-flex align-items-center justify-content-center"><p class="m-0">No data available for the chart.</p></div>';

            }
          }
    }, (error: any) => {
    });

  }

  generateDataPageLoadFailure(){
    
    var form_data = {
      flag: "fetch"
    }
    this.performanceDashboardService.page_faliure_data(form_data).subscribe((data: any) => {
      this.initChartPageLoadFailure(this.chartDemo1.nativeElement, 'Demo Chart 1', data.data);
    });
    
  }

  generateDataPerformanceAnalysis() : any[] {
    
    const numSeries = Math.floor(Math.random() * 3) + 1;

    // Predefined colors for each series
    
    const seriesColors = ['#9C307B', '#E69200', '#028BC3'];

    return Array.from({ length: numSeries }, (_, seriesIndex) => ({
      name: `Series ${seriesIndex + 1}`,
      data: [
        { name: 'Item A', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item B', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item C', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item D', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item E', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] }
      ]
    }));
    
  }

  generateRandomData(): any[] {
    // Determine a random number of series (1 to 3)
    const numSeries = Math.floor(Math.random() * 3) + 1;

    // Predefined colors for each series
    const seriesColors = ['#9C307B', '#E69200', '#028BC3'];

    // Generate series data with consistent colors for each series
    return Array.from({ length: numSeries }, (_, seriesIndex) => ({
      name: `Series ${seriesIndex + 1}`,
      data: [
        { name: 'Item A', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item B', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item C', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item D', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] },
        { name: 'Item E', value: Math.floor(Math.random() * 1000), color: seriesColors[seriesIndex % seriesColors.length] }
      ]
    }));
  }


  error_data: any;
  total_error: any;
  loggedin: any;
  registered_user: any;
  request_count: any;

  getCountInPerformanceDashboard(){
    this.performanceDashboardService.getCountPerformanceDashboard().subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.loggedin = data.data[0].loggedin;
        this.registered_user = data.data[0].registered_user;
        this.request_count = data.data[0].request_count;
      } else {

      }
    }, (error: any) => {
    });
  }

  getErrorsByCurrentDate(){

    const date = new Date();
    var month;
    if(date.getMonth() != 12){
     month = (date.getMonth() + 1);
    }
    else{
      month = 1;
    }
    var current_date = date.getFullYear() + '-' +  month + '-' + date.getDate();

    var form_data = {
      current_date: current_date
    }
    this.performanceDashboardService.getErrorsByDate(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.error_data = data.data;
        this.total_error = data.data.length;
      } else {

      }
    }, (error: any) => {

    });

  }

  getUtilizationChartData(formData: any){

    const date = new Date();
    var month;
    if(date.getMonth() != 12){
     month = (date.getMonth() + 1);
    }
    else{
      month = 1;
    }
    var current_date = date.getFullYear() + '-' +  month + '-' + date.getDate();
    var form_data: any;
    if(formData == ''){
    form_data = {
      flag: "fetch",
      created_on: current_date
    }
  }
  else{
    form_data = formData;
  }

    this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        if(data.data.length > 0){
        this.initChartUtilization(this.utilization.nativeElement, 'Demo Chart 3', data.data);
        }
        else{
          this.utilization.nativeElement.innerHTML = "";
          this.utilization.nativeElement.innerHTML = '<div class="h-100 w-100 d-flex align-items-center justify-content-center"><p class="m-0">No data available for the chart.</p></div>';

        }
      }
    }, (error: any) => {
    });


  }
  
  getPerformanceAnalysisData(formData: any){

    const date = new Date();
    var month;
    if(date.getMonth() != 12){
     month = (date.getMonth() + 1);
    }
    else{
      month = 1;
    }
    var current_date = date.getFullYear() + '-' +  month + '-' + date.getDate();

    var form_data: any;

    if(formData == ''){
    form_data = {
      flag: "fetch",
      created_on: current_date
    }
  }

  else{
    form_data = formData
  }
    this.performanceDashboardService.getPerformanceAnalysisData(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        console.log(data);
//        this.initChartPerformanceAnalysis(this.utilization.nativeElement, 'Users', data.data);
          this.initChartPerformanceAnalysis(this.users.nativeElement, 'Users', data.data);
      }
    }, (error: any) => {
    });

  }

  getResolutionSLAData(formData: any){

    var form_data: any;

    if(formData == ''){
    form_data = {
      flag: "fetch"
    }
  }
  else{
    form_data = formData;
  }

    this.performanceDashboardService.getResolutionSLAData(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        if(data.data.length > 0){
        console.log(data);
        this.initChartResolutionSLA(this.resolutionSLA.nativeElement, 'Demo Chart 4', data.data);
      }
      else{
        this.resolutionSLA.nativeElement.innerHTML = "";
        this.resolutionSLA.nativeElement.innerHTML = '<div class="h-100 w-100 d-flex align-items-center justify-content-center"><p class="m-0">No data available for the chart.</p></div>';
      }
    }

    }, (error: any) => {
    });

  }
  
  getAvgSessionTime(){
    var form_data = {
      flag: "fetch"
    }
    this.commonservice.session_management(form_data).subscribe((data: any) => {
      console.log('Sesssion' , data);
      if(Object.keys(data.data[0]).length == 0){
        this.avg_session_time = 0;
      }
      else{
        this.avg_session_time = data.data[0].avg_session_time;
      }
    });
  }

  page_wise_drop_count: any = 0;
  getPageWiseDropCount(formData: any){

    if (formData == '') {
      var form_data = {
        flag: "fetch"
      }
    }
    this.performanceDashboardService.page_wise_drop_count(form_data).subscribe((data: any) => {
      console.log('Sesssion' , data);
      if(data.data.length > 0){
        this.page_wise_drop_count = data.data[0].page_drop_count;
      }
    });
  }

  gotoUserManagement(){
    this.router.navigate(['/admin/user-management']);
  }

  filterChartData(event: any){
    var pageWise_form_data: any
    if (event.target.value != 1) {
      pageWise_form_data = {
        flag: "filter",
        selected_value: event.target.value
      }
    }
    else{
      pageWise_form_data = {
        flag: "fetch"
      }
    }
    this.generateDataAvailability(pageWise_form_data);
    this.getUtilizationChartData(pageWise_form_data);
    this.getResolutionSLAData(pageWise_form_data);
    this.getPerformanceAnalysisData(pageWise_form_data);
  }

  generateArcGisToken(){
    let form_data = {};
    this.performanceDashboardService.generateArcGisToken(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.toastService.show('Success', data.responseMessage, 'success');
      }else{
        this.toastService.show('Error', data.responseMessage, 'error');
      }
    });
  }

}