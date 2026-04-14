import { Component } from '@angular/core';
import { PSS_ASSET_IDS, PSS_PLOT_ASSET_IDS, WIND_PSS_ASSET_IDS } from '../../khavda-asset-data';
import { KhavdaPlanService } from '../../../../common/services/khavda-plan.service';
import { ToastService } from '../../../../common/services/toast.service';
import * as echarts from 'echarts';
import { KhavdaPlanComponent } from '../../khavda-plan.component';
import View from 'esri/views/View';
import { OperationalPlatformService } from '../../../../common/services/operational-platform.service';

@Component({
  selector: 'app-energy-operational-dashboard',
  templateUrl: './energy-operational-dashboard.component.html',
  styleUrl: './energy-operational-dashboard.component.scss'
})
export class EnergyOperationalDashboardComponent {

  ngAfterViewInit(): void {
    window.addEventListener('resize', () => this.resizeEnergyChart());
    this.setDefaultSolarPlot();
  }

  constructor(private operationalPlatformService: OperationalPlatformService, public toastService: ToastService, public khavdaPlanComponent:KhavdaPlanComponent) { }

  //public solarDropDownValue: [] = [];
  public windDropDonwnValue = [
    { "pssName": "khavda_pss3","pssNo": "PSS 03" },
    { "pssName": "khavda_pss4","pssNo": "PSS 04" },
    { "pssName": "khavda_pss5","pssNo": "PSS 05" },
    { "pssName": "khavda_pss8","pssNo": "PSS 08" },
    { "pssName": "khavda_pss9","pssNo": "PSS 09" },
    { "pssName": "khavda_pss10","pssNo": "PSS 10" },
    { "pssName": "khavda_pss11","pssNo": "PSS 11" },
    { "pssName": "khavda_pss13","pssNo": "PSS 13" },
  ];


  activeEnergyTab: 'solar' | 'wind' | 'alarm' = 'solar';

  // For Solar
  public solarDropDownValue = [
    { "pssName": 'khavda_pss1', "pssNo": 'PSS 01' , "plotData": [{ "plotName": "khavda_a5", "plotValue": "A5" },{ "plotName": "khavda_a8", "plotValue": "A8" }]},
    { "pssName": 'khavda_pss2', "pssNo": 'PSS 02' , "plotData": [{ "plotName": "khavda_a4", "plotValue": "A4" },{ "plotName": "khavda_a7", "plotValue": "A7" }]}
  ];
  listAssetType = [
    { value: 'PLOT', viewValue: 'PLOT' }
    //{ value: 'IDT', viewValue: 'IDT' },
  ];
  public listSolarPlotNo:any = [];
  selectedPSS = 'khavda_pss1';
  selectedAssetType = 'PLOT';
  selectedPlot: any = '';

  selectedWindPSS = '';

  powerChart!: echarts.ECharts;
  reactivePowerChart!: echarts.ECharts;
  windChart!: echarts.ECharts;

  alarmSolarChart!: echarts.ECharts;
  alarmWindChart!: echarts.ECharts;

  public minEnergyFilterDate: Date = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 365);
    return d;
  })();
  public maxEnergyFilterDate: Date = (() => {
    const d = new Date();
    d.setDate(d.getDate());
    return d;
  })();

  public selectedEnergyFilterDate: Date = (() => {
    const d = new Date();
    d.setDate(d.getDate());
    return d;
  })();

  fetchDateTimeFirstLoad() {
    let start_date: string;
    let end_date: string;

    const today = new Date();
    const formatDate = (d: Date) =>
      d.toISOString().split('T')[0];
    const todayDay = formatDate(today);
    const hours = today.getHours().toString().padStart(2, '0');
    const minutes = today.getMinutes().toString().padStart(2, '0');

    start_date = `${todayDay} 00:00`;
    end_date = `${todayDay} ${hours}:${minutes}`;
    this.energy_start_date = start_date;
    this.energy_end_date = end_date;
  }

  setTab(tab: 'solar' | 'wind' | 'alarm'): void {
    this.activeEnergyTab = tab;
    setTimeout(() =>
      this.loadCharts(false), 0);

    if (tab === 'solar') {
      if (this.powerChart) {
        this.powerChart.dispose();
      } else if (this.reactivePowerChart) {
        this.reactivePowerChart.dispose();
      }
    }
    if (tab === 'wind') {
      if (this.windChart) {
        this.windChart.dispose();
      }
    }
    if (tab === 'alarm') {
      if (this.alarmSolarChart) {
        this.alarmSolarChart.dispose();
      }
      if (this.alarmWindChart) {
        this.alarmWindChart.dispose();
      }
    }
  }

  solarActivePowerCurrent: any = '';
  solarIrradiationCurrent: any = '';
  solarLastUpdatedTimeStamp: any = '';
  solarCards = [
    { label: 'Active Power (MW)', value: this.solarActivePowerCurrent, img: 'active-power.svg' },
    { label: 'Irradiation (W/m²)', value: this.solarIrradiationCurrent, img: 'solar-icon.svg' },
  ];

  windActivePowerCurrent: any = '';
  windSpeedCurrent: any = '';
  windLastUpdatedTimeStamp: any = '';
  windCards = [
    { label: 'Active Power (MW)', value: this.windActivePowerCurrent, img: 'active-power.svg' },
    { label: 'Wind Speed (m/s)', value: this.windSpeedCurrent, img: 'wind-speed.svg' },
  ];

  onEnergyChartDateChange(event: Date) {

    const selectedDate = new Date(event);
    const today = new Date();
    const formatDate = (d: Date) =>
      d.toISOString().split('T')[0];

    let start_date: string;
    let end_date: string;

    const selectedDay = formatDate(selectedDate);
    const todayDay = formatDate(today);

    if (selectedDay === todayDay) {
      const hours = today.getHours().toString().padStart(2, '0');
      const minutes = today.getMinutes().toString().padStart(2, '0');

      start_date = `${todayDay} 00:00`;
      end_date = `${todayDay} ${hours}:${minutes}`;
    } else {
      start_date = `${selectedDay} 00:00`;
      end_date = `${selectedDay} 23:59`;
    }
    this.energy_start_date = start_date;
    this.energy_end_date = end_date;
    this.loadCharts(false);
  }

  setDefaultSolarPlot() {
    const selectedPssData = this.solarDropDownValue.find(pss => pss.pssName === this.selectedPSS);
    if (selectedPssData) {
      this.listSolarPlotNo = selectedPssData.plotData;
      this.selectedPlot = this.listSolarPlotNo[0]?.plotName;
    }
  }

  onSolarPSSChanges(event: any) {
    const selectedPSS = event.target.value;
    const selectedPssData = this.solarDropDownValue.find(pss => pss.pssName === selectedPSS);
    if (selectedPssData) {
      this.listSolarPlotNo = selectedPssData.plotData;
      this.selectedPlot = this.listSolarPlotNo[0]?.plotName;
      this.loadSolarChart();
      this.loadReactiveChart();
    } else {
      this.listSolarPlotNo = [];
      this.selectedPlot = '';
      this.loadSolarChart();
      this.loadReactiveChart();
    }
  }

  onSolarPlotChanges(event: any) {
    const selectedPlot = event.target.value;
    this.loadSolarChart();
    this.loadReactiveChart();
    
  }

  onWindPSSChanges(event: any) {
    const selectedPSS = event.target.value;
    this.selectedWindPSS = selectedPSS;
    let SELECTED_WIND_PSS_ASSET_ID: any = "";
    if (selectedPSS === 'khavda_pss3') {
      SELECTED_WIND_PSS_ASSET_ID = WIND_PSS_ASSET_IDS.KHAVDA_PSS3_WIND;
    } else if (selectedPSS === 'khavda_pss4') {
      SELECTED_WIND_PSS_ASSET_ID = WIND_PSS_ASSET_IDS.KHAVDA_PSS4_WIND;
    } else if (selectedPSS === 'khavda_pss5') {
      SELECTED_WIND_PSS_ASSET_ID = WIND_PSS_ASSET_IDS.KHAVDA_PSS5_WIND;
    } else if (selectedPSS === 'khavda_pss8') {
      SELECTED_WIND_PSS_ASSET_ID = WIND_PSS_ASSET_IDS.KHAVDA_PSS8_WIND;
    } else if (selectedPSS === 'khavda_pss9') {
      SELECTED_WIND_PSS_ASSET_ID = WIND_PSS_ASSET_IDS.KHAVDA_PSS9_WIND;
    } else if (selectedPSS === 'khavda_pss10') {
      SELECTED_WIND_PSS_ASSET_ID = WIND_PSS_ASSET_IDS.KHAVDA_PSS10_WIND;
    } else if (selectedPSS === 'khavda_pss11') {
      SELECTED_WIND_PSS_ASSET_ID = WIND_PSS_ASSET_IDS.KHAVDA_PSS11_WIND;
    } else if (selectedPSS === 'khavda_pss13') {
      SELECTED_WIND_PSS_ASSET_ID = WIND_PSS_ASSET_IDS.KHAVDA_PSS13_WIND;
    } else {
      let form_data: any = {
        "request_url": "/kpi-configurator/api/v2/kpis/data", "start_date": this.energy_start_date, "end_date": this.energy_end_date, "timezone": "Asia/Kolkata", "scheduling_freq": "5_Minutes",
        "asset_categories": [{ "POWER_PLANT": { "asset": [WIND_PSS_ASSET_IDS.KHAVDA_PSS3_WIND, WIND_PSS_ASSET_IDS.KHAVDA_PSS4_WIND, WIND_PSS_ASSET_IDS.KHAVDA_PSS5_WIND, WIND_PSS_ASSET_IDS.KHAVDA_PSS8_WIND, WIND_PSS_ASSET_IDS.KHAVDA_PSS9_WIND, WIND_PSS_ASSET_IDS.KHAVDA_PSS10_WIND, WIND_PSS_ASSET_IDS.KHAVDA_PSS11_WIND, WIND_PSS_ASSET_IDS.KHAVDA_PSS13_WIND], "tags": ["DT_WIND_WIND_SPEED", "DT_WIND_ACTIVE_POWER"] } }]
      };
      this.fetchAllTotalWindKPIData(form_data);
    }

    var form_data: any = {
      "request_url": "/kpi-configurator/api/v2/kpis/data",
      "start_date": this.energy_start_date,
      "end_date": this.energy_end_date,
      "timezone": "Asia/Kolkata",
      "scheduling_freq": "5_Minutes",
      //"aggregation_window": 5,
      "asset_categories": [
        {
          "POWER_PLANT": {
            "asset": [
              //7894967
              //WIND_PSS_ASSET_IDS.KHAVDA_PSS3_WIND
              SELECTED_WIND_PSS_ASSET_ID
            ],
            "tags": [
              "DT_WIND_WIND_SPEED",
              "DT_WIND_ACTIVE_POWER"
            ]
          }
        }
      ]
    };

    this.fetchWindKPIData(form_data,SELECTED_WIND_PSS_ASSET_ID);
  }

  loadCharts(is_first_time: any): void {
    if (is_first_time) {
      this.fetchDateTimeFirstLoad();
    }
    if (this.activeEnergyTab === 'solar') {
      this.loadSolarChart();
      this.loadReactiveChart();
    }
    else if (this.activeEnergyTab === 'wind') {
      this.loadWindChart();
    }
    else if (this.activeEnergyTab === 'alarm') {
      this.loadAlarmSolarChart();
      this.loadAlarmWindChart();
    }
  }
  
  energy_start_date: any;
  energy_end_date: any;
  loadSolarChart(): void {

    let SELECTED_SOLAR_PSS_PLOT_ASSET_ID = 0;
    let SELECTED_KEY_FOR_PLOT = '';
    if(this.selectedPlot == 'khavda_a5'){ // PSS 01
      SELECTED_SOLAR_PSS_PLOT_ASSET_ID = PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A5_ASSET_ID;
      SELECTED_KEY_FOR_PLOT = 'khavda_pss1_a5-500';
    }else if(this.selectedPlot == 'khavda_a8'){  // PSS 01
      SELECTED_SOLAR_PSS_PLOT_ASSET_ID = PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A8_ASSET_ID;
      SELECTED_KEY_FOR_PLOT = 'khavda_pss1_a8-500';
    }else if(this.selectedPlot == 'khavda_a4'){  // PSS 02
      SELECTED_SOLAR_PSS_PLOT_ASSET_ID = PSS_PLOT_ASSET_IDS.PSS2_KHAVDA_A4_ASSET_ID;
      SELECTED_KEY_FOR_PLOT = 'khavda_pss2_a4-625';
    }else if(this.selectedPlot == 'khavda_a7'){  // PSS 02
      SELECTED_SOLAR_PSS_PLOT_ASSET_ID = PSS_PLOT_ASSET_IDS.PSS2_KHAVDA_A7_ASSET_ID;
      SELECTED_KEY_FOR_PLOT = 'khavda_pss2_a7-625';
    }else{
      const timestamps = [];
      const activePower = [];
      const idealPower = []; 
      const solarIrradiation = [];
      this.initPowerChart(timestamps, activePower, idealPower, solarIrradiation);
    }


    var req_body: any = {
      "request_url": "/kpi-configurator/api/v2/kpis/data",
      "start_date": this.energy_start_date,
      "end_date": this.energy_end_date,
      "timezone": "Asia/Kolkata",
      "scheduling_freq": "5_Minutes",
      "asset_categories": [
        {
          "POWER_PLANT": {
            "asset": [
              //6892508
              //PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A5_ASSET_ID
              SELECTED_SOLAR_PSS_PLOT_ASSET_ID
            ],
            "tags": [
              "DT_SOLAR_ACTIVE_POWER",
              "DT_SOLAR_IRRADIATION",
              //"DT_WIND_WIND_SPEED",
              //"DT_WIND_ACTIVE_POWER"
            ]
          }
        }
      ]
    }

    this.operationalPlatformService.getPowerKPIData(req_body).subscribe({
      next: (data: any) => {
        if (data.data.length > 0) {

          var value_arr: any = data.data[data.data.length - 3];
          let solar_active_power_key = SELECTED_SOLAR_PSS_PLOT_ASSET_ID + '.dt_solar_active_power';
          let solar_irradiation_key = SELECTED_SOLAR_PSS_PLOT_ASSET_ID + '.dt_solar_irradiation';

          this.solarActivePowerCurrent = value_arr[solar_active_power_key] ?? 0;
          this.solarIrradiationCurrent = value_arr[solar_irradiation_key] ?? 0;
          //this.solarLastUpdatedTimeStamp = value_arr['timestamp'] ?? '-';
          this.solarLastUpdatedTimeStamp = this.getFormattedTimeStamp(value_arr['timestamp']) ?? '-';

          this.solarCards = [
            { label: 'Active Power (MW)', value: parseFloat(this.solarActivePowerCurrent).toFixed(2), img: 'active-power.svg' },
            { label: 'Irradiation (W/m²)', value: parseFloat(this.solarIrradiationCurrent).toFixed(2), img: 'solar-icon.svg' },
          ];

          // Filter data to get one entry per hour (e.g., 00:00, 01:00, 02:00...)
          const filteredData = data.data.filter((item: any) => {
            const minutes = new Date(item.timestamp).getMinutes();
            return minutes === 0; // keep only full-hour data points
          });

          // Map the filtered data into required arrays
          const _timestamps = filteredData.map((item: any) => {
            const date = new Date(item.timestamp);
            // Example: "Jan 28 00:00"
            return `${date.toLocaleString('default', { month: 'short' })} ${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:00`;
          });

          const _activePower = filteredData.map((item: any) =>
            item[solar_active_power_key]
          );

          const _solarIrradiation = filteredData.map((item: any) =>
            item[solar_irradiation_key]
          );

          setTimeout(() => {
            const timestamps = _timestamps;
            const activePower = _activePower;
            //const idealPower = [600, 1300, 900]; 
            const idealPower = [];
            const solarIrradiation = _solarIrradiation;
            this.initPowerChart(timestamps, activePower, idealPower, solarIrradiation);
          }, 200);

        }
      },
      error: (err) => {
        if (err?.error?.message === 'Token Expired') {
          this.getEnergyIcTokenAndRetry();
          this.toastService.show("Info", "Please Try Again.", "info");
        }
      }
    });


    // setTimeout(() => {
    //   const timestamps = ['Nov 3', '08:00', '16:00', 'Nov 4'];
    //   const activePower = [500, 1200, 800];
    //   const idealPower = [600, 1300, 900]; 
    //   const solarIrradiation = [100, 250, 180];
    //   this.initPowerChart(timestamps, activePower, idealPower, solarIrradiation);
    // }, 200);
  }

  loadReactiveChart(): void {

    let SELECTED_PSS_ASSET_ID = 0;
    let SELECTED_KEY_FOR_REACTIVE_POWER = '';
    if(this.selectedPSS == 'khavda_pss1'){ // PSS 01
      SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS1_ASSET_ID;
      SELECTED_KEY_FOR_REACTIVE_POWER = 'khavda_pss1';
    }else if(this.selectedPSS == 'khavda_pss2'){  // PSS 02
      SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS2_ASSET_ID;
      SELECTED_KEY_FOR_REACTIVE_POWER = 'khavda_pss2';
    }else{
      const timestamps = []; 
      const activePower = []; 
      const idealPower = []; 
      const solarIrradiation = []; 
      this.initReactivePowerChart(timestamps, activePower, idealPower, solarIrradiation); 
    }

    var req_body: any = {
      "request_url": "/dataexplorer/v2/raw/data",
      "start_date": this.energy_start_date,
      "end_date": this.energy_end_date,
      "timezone": "Asia/Kolkata",
      "gapfill": true,
      "granularity": 60,
      "aggregation": "AVG",
      "ui_mode": true,
      "asset_categories": [
        {
          "PSS_MFM": {
            "asset": [
              //6903425
              SELECTED_PSS_ASSET_ID
            ],
            "tags": [
              "REACTIVE_POWER"
            ]
          }
        }
      ]
    }

    this.operationalPlatformService.getPowerRawData(req_body).subscribe({
      next: (data: any) => {
        if (data.data.length > 0) {

          let reactive_power_key = SELECTED_KEY_FOR_REACTIVE_POWER + '.swyd.line404.mfm.reactive_power';

          // Filter data to get one entry per hour (e.g., 00:00, 01:00, 02:00...)
          const filteredData = data.data.filter((item: any) => {
            const minutes = new Date(item.timestamp).getMinutes();
            return minutes === 0; // keep only full-hour data points
          });

          // Map the filtered data into required arrays
          const _timestamps = filteredData.map((item: any) => {
            const date = new Date(item.timestamp);
            // Example: "Jan 28 00:00"
            return `${date.toLocaleString('default', { month: 'short' })} ${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:00`;
          });

          const _reActivePower = filteredData.map((item: any) =>
            item[reactive_power_key]
          );

          setTimeout(() => {
            const timestamps = _timestamps;
            const reActivePower = _reActivePower;
            const idealPower = [];
            const solarIrradiation = [];
            this.initReactivePowerChart(timestamps, _reActivePower, idealPower, solarIrradiation);
          }, 200);

        }
      },
      error: (err) => {
        if (err?.error?.message === 'Token Expired') {
          this.getEnergyIcTokenAndRetry();
          this.toastService.show("Info", "Please Try Again.", "info");
        }
      }
    });

    // setTimeout(() => { 
    //   const timestamps = ['Nov 3', '08:00', '16:00', '18:00', '19:00' ,'Nov 4']; 
    //   const activePower = [10,20,30,20,50,40]; 
    //   const idealPower = [10,20,30,20,50,40]; 
    //   const solarIrradiation = [40,50,60,70,80,90]; 
    //   this.initReactivePowerChart(timestamps, activePower, idealPower, solarIrradiation); 
    // }, 200);

  }

  
  loadWindChart(): void {
    
    this.onWindPSSChanges({ target: { value: this.selectedWindPSS } });
    

    // var form_data: any = {
    //   "request_url": "/kpi-configurator/api/v2/kpis/data",
    //   "start_date": this.energy_start_date,
    //   "end_date": this.energy_end_date,
    //   "timezone": "Asia/Kolkata",
    //   "scheduling_freq": "5_Minutes",
    //   //"aggregation_window": 5,
    //   "asset_categories": [
    //     {
    //       "POWER_PLANT": {
    //         "asset": [
    //           //7894967
    //           WIND_PSS_ASSET_IDS.KHAVDA_PSS3_WIND
    //         ],
    //         "tags": [
    //           "DT_WIND_WIND_SPEED",
    //           "DT_WIND_ACTIVE_POWER"
    //         ]
    //       }
    //     }
    //   ]
    // };

    // let data_key = "khavda_pss3";
    // this.fetchWindKPIData(form_data,data_key);

    // setTimeout(() => {
    //   const timestamps = ['Nov 3', '08:00', '16:00', 'Nov 4', '08:00', '16:00', 'Nov 5', '08:00', '16:00', 'Nov 6'];
    //   const windSpeed = [0.1, 1.5, 2.8, 1.0, 1.9, 2.2, 1.0, 0.6, 2.9, 0.1];
    //   const activePower = [1.2, 2.4, 1.8, 2.7, 2.0, 2.5, 0.5, 0.1, 2.9, 0.6];
    //   this.initWindChart(timestamps, windSpeed, activePower);
    // }, 200);
  }

  fetchWindKPIData(form_data: any,data_key:any): void {
     this.operationalPlatformService.getEnergyProductoinAllPowerValues(form_data).subscribe({
      next: (response: any) => {
        if (response.data.length > 0) {
          //const lastRecord  = response.data[response.data.length - 1];


          var value_arr: any = response.data[response.data.length - 3];
          const wind_active_power_key = `${data_key}.dt_wind_active_power`;
          const wind_speed_key = `${data_key}.dt_wind_wind_speed`;

          this.windActivePowerCurrent = value_arr[wind_active_power_key] ?? 0;
          this.windSpeedCurrent = value_arr[wind_speed_key] ?? 0;
          //this.windLastUpdatedTimeStamp = value_arr['timestamp'] ?? '-';
          this.windLastUpdatedTimeStamp = this.getFormattedTimeStamp(value_arr['timestamp']) ?? '-';

          this.windCards = [
            { label: 'Active Power (MW)', value: parseFloat(this.windActivePowerCurrent).toFixed(2), img: 'active-power.svg' },
            { label: 'Wind Speed (m/s)', value: parseFloat(this.windSpeedCurrent).toFixed(2), img: 'wind-speed.svg' },
          ];

          // Filter data to get one entry per hour (e.g., 00:00, 01:00, 02:00...)
          const filteredData = response.data.filter((item: any) => {
            const minutes = new Date(item.timestamp).getMinutes();
            return minutes === 0; // keep only full-hour data points
          });

          // Map the filtered data into required arrays
          const _timestamps = filteredData.map((item: any) => {
            const date = new Date(item.timestamp);
            // Example: "Jan 28 00:00"
            return `${date.toLocaleString('default', { month: 'short' })} ${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:00`;
          });

          const _windSpeed = filteredData.map((item: any) =>
            item[wind_speed_key]
          );

          const _activePower = filteredData.map((item: any) =>
            item[wind_active_power_key]
          );


          setTimeout(() => {
            const timestamps = _timestamps;
            const windSpeed = _windSpeed;
            const activePower = _activePower;
            this.initWindChart(timestamps, windSpeed, activePower);
          }, 200);

        }
      },
      error: (err) => {
        if (err?.error?.message === 'Token Expired') {
          this.getEnergyIcTokenAndRetry();
          this.toastService.show("Info", "Please Try Again.", "info");
        }
      }
    });
  }


  fetchAllTotalWindKPIData(form_data: any) {
    this.operationalPlatformService.getEnergyProductoinAllPowerValues(form_data).subscribe({
      next: (response: any) => {
        if (response.data.length > 0) {

          // ===== CURRENT VALUE (last -3 record) =====
          const value_arr = response.data[response.data.length - 3];

          let totalWindActivePower = 0;
          let maxWindSpeed = 0;

          Object.keys(value_arr).forEach((key) => {
            if (key.includes('dt_wind_active_power') && value_arr[key] != null) {
              totalWindActivePower += Number(value_arr[key]);
            }
            if (key.includes('dt_wind_wind_speed') && value_arr[key] != null) {
              maxWindSpeed = Math.max(maxWindSpeed, Number(value_arr[key]));
            }
          });

          this.windActivePowerCurrent = totalWindActivePower;
          this.windSpeedCurrent = maxWindSpeed;
          //this.windLastUpdatedTimeStamp = value_arr['timestamp'] ?? '-';
          this.windLastUpdatedTimeStamp = this.getFormattedTimeStamp(value_arr['timestamp']) ?? '-';

          this.windCards = [
            { label: 'Active Power (MW)', value: parseFloat(this.windActivePowerCurrent).toFixed(2), img: 'active-power.svg' },
            { label: 'Wind Speed (m/s)', value: parseFloat(this.windSpeedCurrent).toFixed(2), img: 'wind-speed.svg' },
          ];


          // ===== CHART DATA =====
          const _timestamps: any[] = [];
          const _windSpeed: any[] = [];
          const _activePower: any[] = [];

          // keep only hourly data
          const filteredData = response.data.filter((item: any) => {
            const minutes = new Date(item.timestamp).getMinutes();
            return minutes === 0;
          });

          filteredData.forEach((item: any) => {

            let totalPower = 0;
            let maxSpeed = 0;

            Object.keys(item).forEach((key) => {

              if (key.includes('dt_wind_active_power') && item[key] != null) {
                totalPower += Number(item[key]);
              }

              if (key.includes('dt_wind_wind_speed') && item[key] != null) {
                maxSpeed = Math.max(maxSpeed, Number(item[key]));
              }
            });
            const date = new Date(item.timestamp);
            const label = `${date.toLocaleString('default', { month: 'short' })} ${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:00`;
            _timestamps.push(label);
            _windSpeed.push(maxSpeed);
            _activePower.push(totalPower);
          });

          setTimeout(() => {
            const timestamps = _timestamps;
            const windSpeed = _windSpeed;
            const activePower = _activePower;
            this.initWindChart(timestamps, windSpeed, activePower);
          }, 200);
        }
      },
      error: (err) => {
        if (err?.error?.message === 'Token Expired') {
          this.getEnergyIcTokenAndRetry();
          this.toastService.show("Info", "Please Try Again.", "info");
        }
      }
    });
  }

  loadAlarmSolarChart(): void {

    var req_param: any = {
      "start_date": this.energy_start_date,
      "end_date": this.energy_end_date,
      "root_asset_id": PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A5_ASSET_ID
    }

    var url: any = `/alarms/api/v2/alarm/count?start_date=${this.energy_start_date}&end_date=${this,this.energy_end_date}&root_asset_id=${PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A5_ASSET_ID}`;   

    this.operationalPlatformService.getAlarmsCountByRootAssetId(url).subscribe({
      next: (data: any) => {
        if (data.data.length > 0) {
          const categoryMap: any = {};
          // Fill the map with counts from API response
          data.data.forEach((item: any) => { categoryMap[item.alarms_category] = item.count; });
          const low = categoryMap.LOW || 0; 
          const high = categoryMap.HIGH || 0; 
          const critical = categoryMap.CRITICAL || 0;
          setTimeout(() => {
            this.initSolarAlarmPieChart(low, high, critical);
          }, 200);
        }
      },
      error: (err) => {
        if (err?.error?.message === 'Token Expired') {
          this.getEnergyIcTokenAndRetry();
          this.toastService.show("Info", "Please Try Again.", "info");
        }
      }
    });

    // setTimeout(() => {
    //   const low = 10;
    //   const medium = 40;
    //   const high = 40;
    //   const critical = 10;
    //   this.initSolarAlarmPieChart(low, medium, high, critical);
    // }, 200);
  }

  loadAlarmWindChart(): void {
    setTimeout(() => {

      const low = 10;
      const medium = 40;
      const high = 40;
      const critical = 10;

      this.initWindAlarmPieChart(low, medium, high, critical);
    }, 200);

  }

  initPowerChart(timestamps: any[], activePower: any[], idealPower: any[], solarIrradiation: any[]): void {

    const powerDom = document.getElementById('powerChart');
    if (!powerDom) { console.error('Power chart DOM not found'); return; }


    this.powerChart = echarts.init(powerDom);
    //const maxPower = Math.max(...activePower.map(Number), ...idealPower.map(Number)); 
    const maxPower = Math.max(...activePower.map(Number));
    const maxIrradiation = Math.max(...solarIrradiation.map(Number));

    const getRoundedMax = (maxVal: number) => {
      if (maxVal <= 10) return 10;
      const magnitude = Math.pow(10, Math.floor(Math.log10(maxVal)));
      return Math.ceil(maxVal / magnitude) * magnitude;
    };

    const roundedMaxPower = getRoundedMax(maxPower);
    const roundedMaxIrradiation = getRoundedMax(maxIrradiation);

    const option = {
      tooltip: { trigger: 'axis' },

      legend: {
        data: ['Active Power', 'Ideal Power', 'Solar Irradiation'],
        textStyle: { color: '#fff' },
        icon: 'circle', bottom: 0, itemWidth: 10, itemHeight: 10,
      },
      xAxis: {
        type: 'category', data: timestamps, axisLabel: { color: '#fff' },
        axisTick: { show: false }, axisLine: { show: true },
        splitLine: { show: false },
      },
      yAxis: [{
        type: 'value', name: '', nameLocation: 'middle',
        nameTextStyle: { color: '#fff', lineHeight: 40, fontSize: 12 },
        axisLabel: { color: '#fff' }, axisTick: { show: false },
        axisLine: { show: true }, splitLine: { show: false },
        max: roundedMaxPower, min: 0, splitNumber: 2
      },
      {
        type: 'value', name: '(kWh/m2)', position: 'right', nameLocation: 'middle', nameGap: 30,
        nameTextStyle: { color: '#8F8F8F', lineHeight: 40, fontSize: 12 },
        axisLabel: { color: '#fff' },
        axisTick: { show: false },
        axisLine: { show: true },
        splitLine: { show: false },
        max: roundedMaxIrradiation, min: 0, splitNumber: 3
      },
      ],
      grid: {
        containLabel: false, right: '80', left: '60', bottom: '65', top: '20',
      },
      series: [
        {
          name: 'Active Power', type: 'line', smooth: true, data: activePower,
          itemStyle: { color: '#007bff' }
        },
        // { name: 'Ideal Power', type: 'line', smooth: true, data: idealPower, 
        //   itemStyle: { color: '#ff9800' } }, 
        {
          name: 'Solar Irradiation', type: 'line', smooth: true, yAxisIndex: 1, data: solarIrradiation,
          itemStyle: { color: '#f44336' }
        },
      ],
    };

    this.powerChart.setOption(option);

  }

  // initReactivePowerChart(timestamps: any[], reActivePower: any[], idealPower: any[], solarIrradiation: any[]): void {

  //   const powerDom = document.getElementById('reactivePowerChart');
  //   if (!powerDom) { console.error('Power chart DOM not found'); return; }


  //   this.reactivePowerChart = echarts.init(powerDom);
  //   //const maxPower = Math.max(...reActivePower.map(Number), ...idealPower.map(Number));
  //   const maxPower = Math.max(...reActivePower.map(Number));
  //   const maxIrradiation = Math.max(...solarIrradiation.map(Number));

  //   const getRoundedMax = (maxVal: number) => {
  //     if (maxVal <= 10) return 10;
  //     const magnitude = Math.pow(10, Math.floor(Math.log10(maxVal)));
  //     return Math.ceil(maxVal / magnitude) * magnitude;
  //   };

  //   const roundedMaxPower = getRoundedMax(maxPower);
  //   const roundedMaxIrradiation = getRoundedMax(maxIrradiation);

  //   const option = {
  //     tooltip: { trigger: 'axis' },

  //     legend: {
  //       data: ['Active Power (MW)', 'Ideal Power (MW)', 'Solar Irradiation (kWh/m²)'],
  //       textStyle: { color: '#fff' },
  //       icon: 'circle', bottom: 0, itemWidth: 10, itemHeight: 10,
  //     },
  //     xAxis: {
  //       type: 'category', data: timestamps, axisLabel: { color: '#fff' },
  //       axisTick: { show: false }, axisLine: { show: true }, splitLine: { show: false },
  //     },
  //     yAxis: [{
  //       type: 'value', name: '', nameLocation: 'middle', min: (value) => Math.ceil(value.min), max: (value) => Math.ceil(value.max), interval: 10,
  //       nameTextStyle: { color: '#fff', lineHeight: 40, fontSize: 12 },
  //       axisLabel: { color: '#fff' }, axisTick: { show: false },
  //       axisLine: { show: true }, splitLine: { show: false }, splitNumber: 2
  //     },
  //       // { 
  //       //   type: 'value', name: '', position: 'right', nameLocation: 'middle', nameGap: 30, 
  //       //   nameTextStyle: { color: '#8F8F8F', lineHeight: 40, fontSize: 12 }, 
  //       //   axisLabel: { color: '#fff' }, 
  //       //   axisTick: { show: false }, 
  //       //   axisLine: { show: true }, 
  //       //   splitLine: { show: false }, 
  //       //   min: 0, max: 300, interval: 100, splitNumber: 2 
  //       // }, 
  //     ],
  //     grid: {
  //       containLabel: false, right: '80', left: '60', bottom: '65', top: '20',
  //     },
  //     series: [
  //       {
  //         name: 'ReActive Power (MW)', type: 'line', smooth: true, data: reActivePower,
  //         itemStyle: { color: '#007bff' }
  //       },
  //       // { name: 'Ideal Power (MW)', type: 'line', smooth: true, data: idealPower, 
  //       //   itemStyle: { color: '#ff9800' } 
  //       // }, 
  //       // { 
  //       //   name: 'Solar Irradiation (kWh/m²)', type: 'line', smooth: true, yAxisIndex: 1, data: solarIrradiation, 
  //       //   itemStyle: { color: '#f44336' } 
  //       // }, 
  //     ],
  //   };
  //   this.reactivePowerChart.setOption(option);
  // }


  initReactivePowerChart(timestamps: any[], reActivePower: any[], idealPower: any[], solarIrradiation: any[]): void {
    const powerDom = document.getElementById('reactivePowerChart');
    if (!powerDom) { console.error('Power chart DOM not found'); return; }
  
    this.reactivePowerChart = echarts.init(powerDom);
  
    const numericValues = reActivePower.map(Number).filter(v => !isNaN(v));
    const rawMin = Math.min(...numericValues);
    const rawMax = Math.max(...numericValues);
    const range = rawMax - rawMin;
  
    // ✅ Responsive tick count based on container height
    const getTargetTicks = (height: number): number => {
      if (height < 150) return 3;
      if (height < 250) return 4;
      return 5;
    };
  
    const getSmartInterval = (range: number, targetTicks: number): number => {
      if (range === 0) return 1;
      const roughInterval = range / targetTicks;
      const magnitude = Math.pow(10, Math.floor(Math.log10(Math.abs(roughInterval))));
      const normalized = roughInterval / magnitude;
  
      let nice: number;
      if (normalized <= 1) nice = 1;
      else if (normalized <= 2) nice = 2;
      else if (normalized <= 2.5) nice = 2.5;
      else if (normalized <= 5) nice = 5;
      else nice = 10;
  
      return nice * magnitude;
    };
  
    // ✅ Responsive font size based on container width
    const getResponsiveFont = (width: number): number => {
      if (width < 400) return 9;
      if (width < 600) return 10;
      return 12;
    };
  
    // ✅ Responsive grid left margin based on label length
    const getGridLeft = (axisMin: number, axisMax: number, interval: number, fontSize: number): number => {
      const sampleLabels = [];
      for (let v = axisMin; v <= axisMax + 1e-9; v += interval) {
        sampleLabels.push(Number(v.toFixed(2)).toString());
      }
      const maxLabelLen = Math.max(...sampleLabels.map(l => l.length));
      return Math.max(40, maxLabelLen * (fontSize * 0.7));
    };
  
    const buildOption = () => {
      const containerWidth = powerDom.clientWidth;
      const containerHeight = powerDom.clientHeight;
      const fontSize = getResponsiveFont(containerWidth);
      const targetTicks = getTargetTicks(containerHeight);
      const interval = getSmartInterval(range, targetTicks);
      const axisMin = Math.floor(rawMin / interval) * interval;
      const axisMax = Math.ceil(rawMax / interval) * interval;
      const gridLeft = getGridLeft(axisMin, axisMax, interval, fontSize);
  
      return {
        tooltip: { trigger: 'axis' },
        legend: {
          data: ['ReActive Power (MW)'],
          textStyle: { color: '#fff', fontSize },
          icon: 'circle', bottom: 0, itemWidth: 10, itemHeight: 10,
        },
        xAxis: {
          type: 'category', data: timestamps,
          axisLabel: { color: '#fff', fontSize },
          axisTick: { show: false }, axisLine: { show: true }, splitLine: { show: false },
        },
        yAxis: [{
          type: 'value',
          min: axisMin,
          max: axisMax,
          interval: interval,
          nameTextStyle: { color: '#fff', lineHeight: 40, fontSize },
          axisLabel: {
            color: '#fff',
            fontSize,
            formatter: (val: number) => Number(val.toFixed(2)).toString()
          },
          axisTick: { show: false },
          axisLine: { show: true },
          splitLine: { show: false },
        }],
        grid: {
          containLabel: false,
          right: '80',
          left: gridLeft,   // ✅ dynamic — wider for big negative labels
          bottom: '65',
          top: '20',
        },
        series: [{
          name: 'ReActive Power (MW)', type: 'line', smooth: true, data: reActivePower,
          itemStyle: { color: '#007bff' }
        }],
      };
    };
  
    this.reactivePowerChart.setOption(buildOption());
  
    // ✅ Resize listener — recalculates ticks, font, grid on every resize
    const resizeHandler = () => {
      this.reactivePowerChart.resize();
      this.reactivePowerChart.setOption(buildOption());
    };
  
    window.addEventListener('resize', resizeHandler);
  
    // ✅ Store cleanup reference — call this in ngOnDestroy
    // window.removeEventListener('resize', resizeHandler);
    // this.reactivePowerChart.dispose();
  }

  getEnergyIcTokenAndRetry() {
    this.operationalPlatformService.generateExternalEnergyIcToken().subscribe({
      next: (data: any) => {
        if (data.responseCode == 200) {
          this.khavdaPlanComponent.initializeExternalPortalToken();
        }
      },
      error: err => console.error(err)
    });
  }

  initWindChart(timestamps: any[], windSpeed: any[], activePower: any[]): void {

    const powerDom = document.getElementById('windChart');
    if (!powerDom) { console.error('Power chart DOM not found'); return; }
    this.windChart = echarts.init(powerDom);
  
    const maxActivePower = Math.max(...activePower);

    // const calculateInterval = (maxVal: number) => {
    //   const roughStep = maxVal / 5; // target ~5 segments
    //   const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
    //   return Math.ceil(roughStep / magnitude) * magnitude;
    // };
    // const activePowerInterval = calculateInterval(maxActivePower);

    const option = {
      tooltip: { trigger: 'axis' },

      legend: {
        data: ['Wind Speed', 'Active Power'],
        textStyle: { color: '#fff' },
        icon: 'circle', bottom: 0, itemWidth: 10, itemHeight: 10,
      },
      xAxis: {
        type: 'category', data: timestamps, axisLabel: { color: '#fff' },
        axisTick: { show: false }, axisLine: { show: true },
        splitLine: { show: false },
      },
      yAxis: [
      {
        type: 'value', name: 'Wind Speed(m/s)', position: 'right', nameLocation: 'middle', nameGap: 30,
        nameTextStyle: { color: '#8F8F8F', lineHeight: 40, fontSize: 12 },
        axisLabel: { color: '#fff' },
        axisTick: { show: false },
        axisLine: { show: true },
        splitLine: { show: false },
        min: 0, max: (value) => Math.ceil(value.max), interval: 5
      },
      {
        type: 'value', name: 'Active Power(MW)', nameLocation: 'middle', min: 0 , max: Math.ceil(maxActivePower * 1.2),splitNumber: 3,  // Interval 50
        nameTextStyle: { color: '#8F8F8F', lineHeight: 40, fontSize: 12 },
        axisLabel: { color: '#fff' }, axisTick: { show: false },
        axisLine: { show: true }, splitLine: { show: false },
        //splitNumber: 2
      },
      ],
      grid: {
        containLabel: false, right: '80', left: '80', bottom: '65', top: '20',
      },
      series: [
        { name: 'Wind Speed',type: 'line',smooth: true,data: windSpeed,yAxisIndex: 0,itemStyle: { color: '#007bff' }},
        { name: 'Active Power',type: 'line',smooth: true,data: activePower,yAxisIndex: 1,itemStyle: { color: '#ff9800' }}
      ]
    };
    this.windChart.setOption(option);
  }

  initSolarAlarmPieChart(low: number, high: number, critical: number): void {
    const alarmDom = document.getElementById('alarmSolarChart');
    if (!alarmDom) {
      console.error('Alarm chart DOM not found');
      return;
    }

    this.alarmSolarChart = echarts.init(alarmDom);
    const total = low + high + critical;

    const option = {
      title: {
        text: `${total}`, left: 'center', top: 'middle',
        textStyle: { color: '#fff', fontSize: 18, fontWeight: 'bold', lineHeight: 30, align: 'center' }
      }, tooltip: {
        trigger: 'item', formatter: '{b}: {c} ({d}%)'
      }, legend: {
        orient: 'vertical', right: 'right', top: 'middle', icon: 'circle', itemWidth: 10, itemHeight: 10,
        textStyle: { color: '#fff' },
        data: [`Low (${low})`, `High (${high})`, `Critical (${critical})`

        ]
      },
      series: [
        {
          name: 'Alarm Levels', type: 'pie', radius: ['40%', '60%'], avoidLabelOverlap: false,
          label: { show: false, position: 'center' },
          emphasis: {
            label: { show: false, fontSize: 16, fontWeight: 'bold' }
          },
          labelLine: { show: false },
          data: [
            {
              value: low, name: `Low (${low})`,
              itemStyle: { color: '#00C853', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 }
            },
            //{ value: medium, name: `Medium (${medium})`, itemStyle: { color: '#FF9800', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 } },
            {
              value: high, name: `High (${high})`, itemStyle: { color: '#2196F3', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 }
            },
            {
              value: critical, name: `Critical (${critical})`, itemStyle: { color: '#F44336', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 }
            }
          ]
        }
      ]
    };
    this.alarmSolarChart.setOption(option);
  }

  initWindAlarmPieChart(low: number, medium: number, high: number, critical: number): void {

    const alarmDom = document.getElementById('alarmWindChart');
    if (!alarmDom) {
      console.error('Alarm chart DOM not found');
      return;
    }

    this.alarmWindChart = echarts.init(alarmDom);
    const total = low + medium + high + critical;

    const option = {
      title: {
        text: `${total}`, left: 'center', top: 'middle', textStyle:
          { color: '#fff', fontSize: 18, fontWeight: 'bold', lineHeight: 30, align: 'center' }
      }, tooltip: {
        trigger: 'item', formatter: '{b}: {c} ({d}%)'
      }, legend: {
        orient: 'vertical', right: 'right', top: 'middle', icon: 'circle', itemWidth: 10, itemHeight: 10,
        textStyle: { color: '#fff' },
        data: [`Low (${low})`, `Medium (${medium})`, `High (${high})`, `Critical (${critical})`

        ]
      },
      series: [
        {
          name: 'Alarm Levels', type: 'pie', radius: ['40%', '60%'], avoidLabelOverlap: false,
          label: { show: false, position: 'center' },
          emphasis: {
            label: { show: false, fontSize: 16, fontWeight: 'bold' }
          },
          labelLine: { show: false },
          data: [
            {
              value: low, name: `Low (${low})`,
              itemStyle: { color: '#00C853', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 }
            },
            { value: medium, name: `Medium (${medium})`, itemStyle: { color: '#FF9800', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 } },
            {
              value: high, name: `High (${high})`, itemStyle: { color: '#2196F3', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 }
            },
            {
              value: critical, name: `Critical (${critical})`, itemStyle: { color: '#F44336', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 }
            }
          ]
        }
      ]
    };
    this.alarmWindChart.setOption(option);
  }

  resizeEnergyChart(): void {
    setTimeout(() => {
      if (this.powerChart) this.powerChart.resize();
      if (this.reactivePowerChart) this.reactivePowerChart.resize();
      if (this.windChart) this.windChart.resize();
      if (this.alarmSolarChart) this.alarmSolarChart.resize();
      if (this.alarmWindChart) this.alarmWindChart.resize();

    }, 300);
  }

  isEnergyMinimized = false;

  toggleEnergy() {
    this.isEnergyMinimized = !this.isEnergyMinimized;

    if (!this.isEnergyMinimized) {
      setTimeout(() => {
        this.loadCharts(false);
      }, 300);
    }
  }

  getFormattedDate(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
      `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  clearSolar(){
    this.selectedPSS = "khavda_pss1";
    this.onSolarPSSChanges({ target: { value: this.selectedPSS } });
  }

  clearWind(){
    this.selectedWindPSS = "";
    this.onWindPSSChanges({ target: { value: this.selectedWindPSS } });
  }


  getFormattedTimeStamp(timestamp: any) {
    if (timestamp) {
      const date = new Date(timestamp);
      // subtract 2 minutes
      date.setMinutes(date.getMinutes() - 2);
      const formatted =
        date.getFullYear() + '-' +
        String(date.getMonth() + 1).padStart(2, '0') + '-' +
        String(date.getDate()).padStart(2, '0') + ' ' +
        String(date.getHours()).padStart(2, '0') + ':' +
        String(date.getMinutes()).padStart(2, '0');
      return formatted;

    } else {
      return '-';
    }
  }
}
