import { Component , HostListener} from '@angular/core';
import * as echarts from 'echarts';
import { OperationalPlatformService } from '../../../../common/services/operational-platform.service';

@Component({
  selector: 'app-machinery-operational-dashboard',
  templateUrl: './machinery-operational-dashboard.component.html',
  styleUrl: './machinery-operational-dashboard.component.scss'
})
export class MachineryOperationalDashboardComponent {

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.resizeCharts();  // Resize all charts on window resize
  }

  constructor(private operationalPlatformService: OperationalPlatformService) { }

  isexpandchart: boolean = false;
  current_utilization: number;
  current_productivity: number;
  current_fuelConsumption: number;
  current_totalDistance: number;
  last7_utilization: number;
  last7_productivity: number;
  last7_fuelConsumption: number;
  last7_totalDistance: number;
  public machineUtilizationChartData: any = null;
  public machineSelectedDateUtilizationChartData: any = null;
  public machineFuelChartData: any = null;
  public machineSelectedDateFuelChartData: any = null;
  public machineProductivityChartData: any = null;
  public machineSelectedDateProductivityChartData: any = null;
  public machineDistanceTravelledChartData: any = null;
  public machineSelectedDateDistanceTravelledChartData: any = null;
  chartUtilization!: echarts.ECharts;
  chartProductivity!: echarts.ECharts;
  chartConsumed!: echarts.ECharts;
  chartDistance!: echarts.ECharts;

  public selectedMachineFilterDate: Date = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d;
  })();
  public minMachineFilterDate: Date = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d;
  })();
  public maxMachineFilterDate: Date = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d;
  })();

  getMachinarySummaryDetails() {
    this.operationalPlatformService.get_machinary_summary_details({ "type": "machinary" }).subscribe((res: any) => {
      if (res.responseCode == 200) {
        this.last7_utilization = Number(res.data.last7Days.utilization);
        this.last7_productivity = Number(res.data.last7Days.productivity);
        this.last7_fuelConsumption = Number(res.data.last7Days.fuelConsumptionLtr.replace(/,/g, ''));
        this.last7_totalDistance = Number(res.data.last7Days.totalDistance.replace(/,/g, ''));

        this.current_utilization = Number(res.data.currentDays.utilization);
        this.current_productivity = Number(res.data.currentDays.productivity);
        this.current_fuelConsumption = Number(res.data.currentDays.fuelConsumptionLtr.replace(/,/g, ''));
        this.current_totalDistance = Number(res.data.currentDays.totalDistance.replace(/,/g, ''));
      }
    }, (error: any) => {
      console.error('Error fetching machine chart data:', error);
    });

    const tabLinks = document.querySelectorAll('#portTabs a[data-bs-toggle="tab"]');
    tabLinks.forEach(link => {
      link.addEventListener('shown.bs.tab', (event: any) => {
        this.resizeCharts();
      });
    });
  }

  resizeCharts() {
    if (this.chartUtilization) this.chartUtilization.resize();
    if (this.chartProductivity) this.chartProductivity.resize();
    if (this.chartConsumed) this.chartConsumed.resize();
    if (this.chartDistance) this.chartDistance.resize();

  }

  onMachineChartDateChange(event: any) {
    const selectedDate = event.toISOString().split('T')[0];
    this.machineSelectedDateUtilizationChartData = this.machineUtilizationChartData.filter((item: any) => item.Day === selectedDate)[0];
    this.initNewUtilizationChart()
    this.machineSelectedDateFuelChartData = this.machineFuelChartData.filter((item: any) => item.Day === selectedDate)[0];
    this.initNewConsumedChart();
    this.machineSelectedDateProductivityChartData = this.machineProductivityChartData.filter((item: any) => item.Day === selectedDate)[0];
    this.initNewProductivityChart();
    this.machineSelectedDateDistanceTravelledChartData = this.machineDistanceTravelledChartData.filter((item: any) => item.Day === selectedDate)[0];
    this.initNewDistanceTravelledChart();
  }

  initNewUtilizationChart(): void {
    const dayData = this.machineSelectedDateUtilizationChartData.DayData;
    const backBtn = document.getElementById('utilizationBackBtn') as HTMLButtonElement;

    const xAxisMachineCodes = dayData.map(d => d.EquipmentCategoryName);

    const seriesData = dayData.map(d => d.utilization);


    const chartDom = document.getElementById('newUtilizationChart')!;
    if (this.chartUtilization) {
        this.chartUtilization.dispose();
    }
    this.chartUtilization = echarts.init(chartDom);

    const xAxisData = xAxisMachineCodes.map(x => String(x));

    let colorsMap = {};
    xAxisData.forEach(name => {
      colorsMap[name] = this.getRandomColor();
    });

    const legendData = xAxisData.map(name => ({
      name,
      itemStyle: { color: colorsMap[name] },
    }));

    const maxY = Math.max(...seriesData);
    const roundedMax = Math.ceil(maxY / 10) * 10 || 10;

    const option: echarts.EChartsOption = {
      backgroundColor: '#1E1E1E',
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: {
        bottom: 0,
        textStyle: { color: '#fff' },
        itemWidth: 10,
        itemHeight: 10,
        icon: 'circle',
        data: legendData
      },

      grid: {
        left: '60',
        right: '40',
        bottom: '50',
        top: '20',
        containLabel: false
      },

      xAxis: {
        type: 'category',
        data: xAxisData,
        axisLabel: { color: '#fff', rotate: 20, fontSize: 10 },
        axisTick: { show: false },
        axisLine: { show: true, lineStyle: { color: '#888' } }
      },

      yAxis: {
        type: 'value',
        name: '(%)',
        nameLocation: 'middle',
        nameGap: 40,
        nameTextStyle: { color: '#fff', fontSize: 12 },
        axisLabel: { color: '#fff' },
        axisLine: { show: true, lineStyle: { color: '#888' } },
        axisTick: { show: false },
        splitLine: { show: false },
        max: roundedMax
      },

      series: [
        {
          name: 'Utilization',
          type: 'bar',
          data: seriesData,
          barMaxWidth: 16,
          itemStyle: {
            color: (params: any) => colorsMap[xAxisData[params.dataIndex]]
          }
        }
      ]
    };

    this.chartUtilization.setOption(option);

    this.chartUtilization.on('click', (params: any) => {
      this.renderUtilizationDrilldownChart(params.name, backBtn);
    });

    backBtn.addEventListener('click', () => {
      document.getElementById('newUtilization-tab').style.display = 'block';
      document.getElementById('consumed-tab').style.display = 'block';
      document.getElementById('productivity-tab').style.display = 'block';
      document.getElementById('distance-travelled-tab').style.display = 'block';
      document.getElementById('chartFilterDate').style.display = 'block';
      this.chartUtilization.on('click', (params: any) => {
        this.renderUtilizationDrilldownChart(params.name, backBtn);
      });
      backBtn.style.display = 'none';
      this.chartUtilization.clear();
      this.chartUtilization.setOption(option);
    });
  }

  initNewConsumedChart(): void {
    const dayData = this.machineSelectedDateFuelChartData.DayData;
    const backBtn = document.getElementById('consumedBackBtn') as HTMLButtonElement;

    
    const xAxisMachineCodes = dayData.map(d => d.EquipmentCategoryName);


    const seriesData = dayData.map(d => d.fuelConsumption);

    const xAxisData = xAxisMachineCodes.map(x => String(x));

    let colorsMap = {};
    xAxisData.forEach(name => {
      colorsMap[name] = this.getRandomColor();
    });

    const legendData = xAxisData.map(name => ({
      name,
      itemStyle: { color: colorsMap[name] },
    }));
    const chartDom = document.getElementById('newConsumedChart')!;
     if (this.chartConsumed) {
        this.chartConsumed.dispose();
    }
    this.chartConsumed = echarts.init(chartDom);

    const maxY = Math.max(...seriesData);
    const getRoundedMax = (val: number) => {
      if (val <= 10) return 10;
      const magnitude = Math.pow(10, Math.floor(Math.log10(val)));
      return Math.ceil(val / magnitude) * magnitude;
    };
    const roundedMax = getRoundedMax(maxY);

    const option: echarts.EChartsOption = {
      backgroundColor: '#1E1E1E',
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: {
        bottom: 0,
        textStyle: { color: '#fff' },
        itemWidth: 10,
        itemHeight: 10,
        icon: 'circle',
        data: legendData
      },
      grid: {
        left: '60',
        right: '40',
        bottom: '50',
        top: '20',
        containLabel: false
      },
      xAxis: {
        type: 'category',
        data: xAxisData,
        axisLabel: { color: '#fff', rotate: 20, fontSize: 10 },
        axisTick: { show: false },
        axisLine: { show: true, lineStyle: { color: '#888' } }
      },
      yAxis: {
        type: 'value',
        name: '(Ltr)',
        nameLocation: 'middle',
        nameGap: 40,
        nameTextStyle: { color: '#fff', fontSize: 12 },
        axisLabel: { color: '#fff' },
        axisTick: { show: false },
        axisLine: { show: true, lineStyle: { color: '#888' } },
        splitLine: { show: false },
        max: roundedMax
      },
      series: [
        {
          name: 'Fuel Consumed',
          type: 'bar',
          data: seriesData,
          barMaxWidth: 16,
          itemStyle: {
            color: (params: any) => colorsMap[xAxisData[params.dataIndex]]
          }
        }
      ]
    };

    this.chartConsumed.setOption(option);

    this.chartConsumed.on('click', (params: any) => {
      this.renderConsumedDrilldownChart(params.name, backBtn);
    });

    backBtn.addEventListener('click', () => {
      document.getElementById('newUtilization-tab').style.display = 'block';
      document.getElementById('consumed-tab').style.display = 'block';
      document.getElementById('productivity-tab').style.display = 'block';
      document.getElementById('distance-travelled-tab').style.display = 'block';
      document.getElementById('chartFilterDate').style.display = 'block';
      this.chartConsumed.on('click', (params: any) => {
        this.renderConsumedDrilldownChart(params.name, backBtn);
      });
      backBtn.style.display = 'none';
      this.chartConsumed.clear();
      this.chartConsumed.setOption(option);
    });
  }

  
  renderConsumedDrilldownChart(day: string, backBtn: HTMLElement): void {
    document.getElementById('newUtilization-tab').style.display = 'none';
    document.getElementById('consumed-tab').style.display = 'block';
    document.getElementById('productivity-tab').style.display = 'none';
    document.getElementById('distance-travelled-tab').style.display = 'none';
    document.getElementById('chartFilterDate').style.display = 'none';
    const date = this.selectedMachineFilterDate.toISOString().split('T')[0];

    this.operationalPlatformService.get_machinary_drildown_chart_data({ category: "fuel_consumed", name: day, date: date }).subscribe((res: any) => {
      if (res.responseCode == 200) {
        const dayData = res.data;

        const xAxisMachineCodes = dayData.map(d => d.MachineCode);

        const seriesData = dayData.map(d => d.fuelConsumption);

        const xAxisData = xAxisMachineCodes.map(x => String(x));

        let colorsMap = {};
        xAxisData.forEach(name => {
          colorsMap[name] = this.getRandomColor();
        });

        const maxY = Math.max(...seriesData);
        const roundedMax = Math.ceil(maxY / 10) * 10 || 10;

        const drillOption: echarts.EChartsOption = {
          backgroundColor: '#1E1E1E',
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          title: { text: `Fuel Consumed Details - ${day}`, left: 'center', top: '2', textStyle: { color: '#fff' } },
          grid: {
            left: '60',
            right: '40',
            bottom: '50',
            top: '25',
            containLabel: false
          },

          xAxis: {
            type: 'category',
            data: xAxisData,
            axisLabel: { color: '#fff', rotate: 20, fontSize: 10 },
            axisTick: { show: false },
            axisLine: { show: true, lineStyle: { color: '#888' } }
          },

          yAxis: {
            type: 'value',
            name: '(Ltr)',
            nameLocation: 'middle',
            nameGap: 40,
            nameTextStyle: { color: '#fff', fontSize: 12 },
            axisLabel: { color: '#fff' },
            axisLine: { show: true, lineStyle: { color: '#888' } },
            axisTick: { show: false },
            splitLine: { show: false },
            max: roundedMax
          },

          series: [
            {
              name: 'Fuel Consumed',
              type: 'bar',
              data: seriesData,
              barMaxWidth: 16,
              itemStyle: {
                color: (params: any) => colorsMap[xAxisData[params.dataIndex]]
              }
            }
          ]
        };

        this.chartConsumed.clear();
        this.chartConsumed.setOption(drillOption);
        this.chartConsumed.off('click');
        backBtn.style.display = 'block';
      }
    }, (error: any) => {
      console.error('Error fetching machine chart data:', error);
    });
  }


  getMachineUtilizationChartData() {
    this.operationalPlatformService.get_machinary_chart_data({ category: "utilization", "duration": 7 }).subscribe((res: any) => {
      if (res.responseCode == 200) {
        this.machineUtilizationChartData = res.data.days;

        // const today = new Date().toISOString().slice(0, 10);
        const date = new Date();
        date.setDate(date.getDate() - 1);
        this.machineSelectedDateUtilizationChartData = this.machineUtilizationChartData.filter((item: any) => item.Day === date.toISOString().slice(0, 10))[0];
        this.initNewUtilizationChart();
      }
    }, (error: any) => {
      console.error('Error fetching machine chart data:', error);
    });
    this.operationalPlatformService.get_machinary_chart_data({ category: "fuel_consumed", "duration": 7 }).subscribe((res: any) => {
      if (res.responseCode == 200) {
        this.machineFuelChartData = res.data.days;
        // const today = new Date().toISOString().slice(0, 10);
        const date = new Date();
        date.setDate(date.getDate() - 1);
        this.machineSelectedDateFuelChartData = this.machineFuelChartData.filter((item: any) => item.Day === date.toISOString().slice(0, 10))[0];
        this.initNewConsumedChart();
      }
    }, (error: any) => {
      console.error('Error fetching machine chart data:', error);
    });
    this.operationalPlatformService.get_machinary_chart_data({ category: "productivity", "duration": 7 }).subscribe((res: any) => {
      if (res.responseCode == 200) {
        this.machineProductivityChartData = res.data.days;
        // const today = new Date().toISOString().slice(0, 10);
        const date = new Date();
        date.setDate(date.getDate() - 1);
        this.machineSelectedDateProductivityChartData = this.machineProductivityChartData.filter((item: any) => item.Day === date.toISOString().slice(0, 10))[0];
        this.initNewProductivityChart();
      }
    }, (error: any) => {
      console.error('Error fetching machine chart data:', error);
    });
    this.operationalPlatformService.get_machinary_chart_data({ category: "distance_travelled", "duration": 7 }).subscribe((res: any) => {
      if (res.responseCode == 200) {
        this.machineDistanceTravelledChartData = res.data.days;
        // const today = new Date().toISOString().slice(0, 10);
        const date = new Date();
        date.setDate(date.getDate() - 1);
        this.machineSelectedDateDistanceTravelledChartData = this.machineDistanceTravelledChartData.filter((item: any) => item.Day === date.toISOString().slice(0, 10))[0];
        this.initNewDistanceTravelledChart();
      }
    }, (error: any) => {
      console.error('Error fetching machine chart data:', error);
    });
  }

  initNewProductivityChart(): void {
    const dayData = this.machineSelectedDateProductivityChartData.DayData;
    const backBtn = document.getElementById('productivityBackBtn') as HTMLButtonElement;

    const xAxisMachineCodes = dayData.map(d => d.EquipmentCategoryName);

    const seriesData = dayData.map(d => d.productivity);

    const chartDom = document.getElementById('newProductivityChart')!;
      if (this.chartProductivity) {
        this.chartProductivity.dispose();
    }
    this.chartProductivity = echarts.init(chartDom);

    const xAxisData = xAxisMachineCodes.map(x => String(x));

    let colorsMap = {};
    xAxisData.forEach(name => {
      colorsMap[name] = this.getRandomColor();
    });

    const legendData = xAxisData.map(name => ({
      name,
      itemStyle: { color: colorsMap[name] },
    }));

    const maxY = Math.max(...seriesData);
    const roundedMax = Math.ceil(maxY / 10) * 10 || 10;

    // ECharts config
    const option: echarts.EChartsOption = {
      backgroundColor: '#1E1E1E', // dark background like the screenshot
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: {
        bottom: 0,
        textStyle: { color: '#fff' },
        itemWidth: 10,
        itemHeight: 10,
        icon: 'circle',
        data: legendData
      },

      grid: {
        left: '60',
        right: '40',
        bottom: '50',
        top: '20',
        containLabel: false
      },

      xAxis: {
        type: 'category',
        data: xAxisData,
        axisLabel: { color: '#fff', rotate: 20, fontSize: 10 },
        axisTick: { show: false },
        axisLine: { show: true, lineStyle: { color: '#888' } }
      },

      yAxis: {
        type: 'value',
        name: '(%)',
        nameLocation: 'middle',
        nameGap: 40,
        nameTextStyle: { color: '#fff', fontSize: 12 },
        axisLabel: { color: '#fff' },
        axisLine: { show: true, lineStyle: { color: '#888' } },
        axisTick: { show: false },
        splitLine: { show: false },
        max: roundedMax
      },

      series: [
        {
          name: 'Productivity',
          type: 'bar',
          data: seriesData,
          barMaxWidth: 16,
          itemStyle: {
            color: (params: any) => colorsMap[xAxisData[params.dataIndex]]
          }
        }
      ]
    };

    this.chartProductivity.setOption(option);

    this.chartProductivity.on('click', (params: any) => {
      this.renderProductivityDrilldownChart(params.name, backBtn);
    });

    backBtn.addEventListener('click', () => {
      document.getElementById('newUtilization-tab').style.display = 'block';
      document.getElementById('consumed-tab').style.display = 'block';
      document.getElementById('productivity-tab').style.display = 'block';
      document.getElementById('distance-travelled-tab').style.display = 'block';
      document.getElementById('chartFilterDate').style.display = 'block';
      this.chartProductivity.on('click', (params: any) => {
        this.renderProductivityDrilldownChart(params.name, backBtn);
      });
      backBtn.style.display = 'none';
      this.chartProductivity.clear();
      this.chartProductivity.setOption(option);
    });
  }

  initNewDistanceTravelledChart(): void {
    const dayData = this.machineSelectedDateDistanceTravelledChartData.DayData;
    const backBtn = document.getElementById('distanceTravelledBackBtn') as HTMLButtonElement;

    const xAxisMachineCodes = dayData.map(d => d.EquipmentCategoryName);

    const seriesData = dayData.map(d => d.totalDistance);

    const xAxisData = xAxisMachineCodes.map(x => String(x));

    let colorsMap = {};
    xAxisData.forEach(name => {
      colorsMap[name] = this.getRandomColor();
    });

    const chartDom = document.getElementById('newDistanceTravelledChart')!;
    if (this.chartDistance) {
        this.chartDistance.dispose();
    }
    this.chartDistance = echarts.init(chartDom);

    const maxY = Math.max(...seriesData);
    const roundedMax = Math.ceil(maxY / 10) * 10 || 10;

    const option: echarts.EChartsOption = {
      backgroundColor: '#1E1E1E',
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: {
        left: '60',
        right: '40',
        bottom: '50',
        top: '20',
        containLabel: false
      },
      xAxis: {
        type: 'category',
        data: xAxisData,
        axisLabel: { color: '#fff', rotate: 20, fontSize: 10 },
        axisTick: { show: false },
        axisLine: { show: true, lineStyle: { color: '#888' } }
      },
      yAxis: {
        type: 'value',
        name: '(Km)',
        nameLocation: 'middle',
        nameGap: 40,
        nameTextStyle: { color: '#fff', fontSize: 12 },
        axisLabel: { color: '#fff' },
        axisTick: { show: false },
        axisLine: { show: true, lineStyle: { color: '#888' } },
        splitLine: { show: false },
        max: roundedMax
      },
      series: [
        {
          name: 'Distance Travelled',
          type: 'bar',
          data: seriesData,
          barMaxWidth: 16,
          itemStyle: {
            color: (params: any) => colorsMap[xAxisData[params.dataIndex]]
          }
        }
      ]
    };

    this.chartDistance.setOption(option);

    this.chartDistance.on('click', (params: any) => {
      this.renderDistanceTravelledDrilldownChart(params.name, backBtn);
    });

    backBtn.addEventListener('click', () => {
      document.getElementById('newUtilization-tab').style.display = 'block';
      document.getElementById('consumed-tab').style.display = 'block';
      document.getElementById('productivity-tab').style.display = 'block';
      document.getElementById('distance-travelled-tab').style.display = 'block';
      document.getElementById('chartFilterDate').style.display = 'block';
      this.chartDistance.on('click', (params: any) => {
        this.renderDistanceTravelledDrilldownChart(params.name, backBtn);
      });
      backBtn.style.display = 'none';
      this.chartDistance.clear();
      this.chartDistance.setOption(option);
    });
  }

  usedColors = new Set<string>();
  getRandomColor() {
    let color: string;
    do {
      color = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    } while (this.usedColors.has(color));

    this.usedColors.add(color);
    return color;
  }

  renderUtilizationDrilldownChart(day: string, backBtn: HTMLElement): void {
    document.getElementById('newUtilization-tab').style.display = 'block';
    document.getElementById('consumed-tab').style.display = 'none';
    document.getElementById('productivity-tab').style.display = 'none';
    document.getElementById('distance-travelled-tab').style.display = 'none';
    document.getElementById('chartFilterDate').style.display = 'none';
    const date = this.selectedMachineFilterDate.toISOString().split('T')[0];

    this.operationalPlatformService.get_machinary_drildown_chart_data({ category: "utilization", name: day, date: date }).subscribe((res: any) => {
      if (res.responseCode == 200) {
        const dayData = res.data;

        const xAxisMachineCodes = dayData.map(d => d.MachineCode);

        const seriesData = dayData.map(d => d.utilization);

        const xAxisData = xAxisMachineCodes.map(x => String(x));

        let colorsMap = {};
        xAxisData.forEach(name => {
          colorsMap[name] = this.getRandomColor();
        });

        const maxY = Math.max(...seriesData);
        const roundedMax = Math.ceil(maxY / 10) * 10 || 10;

        const drillOption: echarts.EChartsOption = {
          backgroundColor: '#1E1E1E',
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          title: { text: `Utilization Details - ${day}`, left: 'center', top: '2', textStyle: { color: '#fff' } },
          grid: {
            left: '60',
            right: '40',
            bottom: '50',
            top: '25',
            containLabel: false
          },

          xAxis: {
            type: 'category',
            data: xAxisData,
            axisLabel: { color: '#fff', rotate: 20, fontSize: 10 },
            axisTick: { show: false },
            axisLine: { show: true, lineStyle: { color: '#888' } }
          },

          yAxis: {
            type: 'value',
            name: '(%)',
            nameLocation: 'middle',
            nameGap: 40,
            nameTextStyle: { color: '#fff', fontSize: 12 },
            axisLabel: { color: '#fff' },
            axisLine: { show: true, lineStyle: { color: '#888' } },
            axisTick: { show: false },
            splitLine: { show: false },
            max: roundedMax
          },

          series: [
            {
              name: 'Utilization',
              type: 'bar',
              data: seriesData,
              barMaxWidth: 16,
              itemStyle: {
                color: (params: any) => colorsMap[xAxisData[params.dataIndex]]
              }
            }
          ]
        };

        this.chartUtilization.clear();
        this.chartUtilization.setOption(drillOption);
        this.chartUtilization.off('click');
        backBtn.style.display = 'block';
      }
    }, (error: any) => {
      console.error('Error fetching machine chart data:', error);
    });
  }

  renderProductivityDrilldownChart(day: string, backBtn: HTMLElement): void {
    document.getElementById('newUtilization-tab').style.display = 'none';
    document.getElementById('consumed-tab').style.display = 'none';
    document.getElementById('productivity-tab').style.display = 'block';
    document.getElementById('distance-travelled-tab').style.display = 'none';
    document.getElementById('chartFilterDate').style.display = 'none';
    const date = this.selectedMachineFilterDate.toISOString().split('T')[0];

    this.operationalPlatformService.get_machinary_drildown_chart_data({ category: "productivity", name: day, date: date }).subscribe((res: any) => {
      if (res.responseCode == 200) {
        const dayData = res.data;

        const xAxisMachineCodes = dayData.map(d => d.MachineCode);

        const seriesData = dayData.map(d => d.productivity);

        const xAxisData = xAxisMachineCodes.map(x => String(x));

        let colorsMap = {};
        xAxisData.forEach(name => {
          colorsMap[name] = this.getRandomColor();
        });

        const maxY = Math.max(...seriesData);
        const roundedMax = Math.ceil(maxY / 10) * 10 || 10;

        const drillOption: echarts.EChartsOption = {
          backgroundColor: '#1E1E1E',
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          title: { text: `Productivity Details - ${day}`, left: 'center', top: '2', textStyle: { color: '#fff' } },
          grid: {
            left: '60',
            right: '40',
            bottom: '50',
            top: '25',
            containLabel: false
          },

          xAxis: {
            type: 'category',
            data: xAxisData,
            axisLabel: { color: '#fff', rotate: 20, fontSize: 10 },
            axisTick: { show: false },
            axisLine: { show: true, lineStyle: { color: '#888' } }
          },

          yAxis: {
            type: 'value',
            name: '(%)',
            nameLocation: 'middle',
            nameGap: 40,
            nameTextStyle: { color: '#fff', fontSize: 12 },
            axisLabel: { color: '#fff' },
            axisLine: { show: true, lineStyle: { color: '#888' } },
            axisTick: { show: false },
            splitLine: { show: false },
            max: roundedMax
          },

          series: [
            {
              name: 'Productivity',
              type: 'bar',
              data: seriesData,
              barMaxWidth: 16,
              itemStyle: {
                color: (params: any) => colorsMap[xAxisData[params.dataIndex]]
              }
            }
          ]
        };

        this.chartProductivity.clear();
        this.chartProductivity.setOption(drillOption);
        this.chartProductivity.off('click');
        backBtn.style.display = 'block';
      }
    }, (error: any) => {
      console.error('Error fetching machine chart data:', error);
    });
  }

  renderDistanceTravelledDrilldownChart(day: string, backBtn: HTMLElement): void {
    document.getElementById('newUtilization-tab').style.display = 'none';
    document.getElementById('consumed-tab').style.display = 'none';
    document.getElementById('productivity-tab').style.display = 'none';
    document.getElementById('distance-travelled-tab').style.display = 'block';
    document.getElementById('chartFilterDate').style.display = 'none';
    const date = this.selectedMachineFilterDate.toISOString().split('T')[0];

    this.operationalPlatformService.get_machinary_drildown_chart_data({ category: "distance_travelled", name: day, date: date }).subscribe((res: any) => {
      if (res.responseCode == 200) {
        const dayData = res.data;

        const xAxisMachineCodes = dayData.map(d => d.MachineCode);

        const seriesData = dayData.map(d => d.totalDistance);

        const xAxisData = xAxisMachineCodes.map(x => String(x));

        let colorsMap = {};
        xAxisData.forEach(name => {
          colorsMap[name] = this.getRandomColor();
        });

        const maxY = Math.max(...seriesData);
        const roundedMax = Math.ceil(maxY / 10) * 10 || 10;

        const drillOption: echarts.EChartsOption = {
          backgroundColor: '#1E1E1E',
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          title: { text: `Distance Travelled Details - ${day}`, left: 'center', top: '2', textStyle: { color: '#fff' } },
          grid: {
            left: '60',
            right: '40',
            bottom: '50',
            top: '25',
            containLabel: false
          },

          xAxis: {
            type: 'category',
            data: xAxisData,
            axisLabel: { color: '#fff', rotate: 20, fontSize: 10 },
            axisTick: { show: false },
            axisLine: { show: true, lineStyle: { color: '#888' } }
          },

          yAxis: {
            type: 'value',
            name: '(Km)',
            nameLocation: 'middle',
            nameGap: 40,
            nameTextStyle: { color: '#fff', fontSize: 12 },
            axisLabel: { color: '#fff' },
            axisLine: { show: true, lineStyle: { color: '#888' } },
            axisTick: { show: false },
            splitLine: { show: false },
            max: roundedMax
          },

          series: [
            {
              name: 'Distance Travelled',
              type: 'bar',
              data: seriesData,
              barMaxWidth: 16,
              itemStyle: {
                color: (params: any) => colorsMap[xAxisData[params.dataIndex]]
              }
            }
          ]
        };

        this.chartDistance.clear();
        this.chartDistance.setOption(drillOption);
        this.chartDistance.off('click');
        backBtn.style.display = 'block';
      }
    }, (error: any) => {
      console.error('Error fetching machine chart data:', error);
    });
  }

  isMachineryMinimized = false;

  toggleMachinery() {
    this.isMachineryMinimized = !this.isMachineryMinimized;

    if (!this.isMachineryMinimized) {
      setTimeout(() => {
        this.getMachineUtilizationChartData();
        this.getMachinarySummaryDetails();
      }, 300);
    }
  }


}
