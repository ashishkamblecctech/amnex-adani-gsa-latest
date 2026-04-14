import { Component, Inject, OnInit, EventEmitter, Output } from '@angular/core';
import { KhavdaPlanComponent } from '../../khavda-plan.component';
import { ToastService } from '../../../../common/services/toast.service';
import { PSS_ASSET_IDS, PSS_PLOT_ASSET_IDS } from '../../khavda-asset-data';
import { FormBuilder, FormGroup } from '@angular/forms';
import * as echarts from 'echarts';
import { ProjectPlanService } from '../../../../common/services/project-plan.service';
import { loadModules } from 'esri-loader';
import { DOCUMENT } from '@angular/common';
import { OperationalPlatformService } from '../../../../common/services/operational-platform.service';

@Component({
  selector: 'app-energy-portal',
  templateUrl: './energy-portal.component.html',
  styleUrl: './energy-portal.component.scss'
})
export class EnergyPortalComponent {

  constructor(private operationalPlatformService: OperationalPlatformService, 
    public khavdaPlanComponent: KhavdaPlanComponent, 
    public toastService: ToastService, 
    private fb: FormBuilder, 
    private projectPlanService: ProjectPlanService,
    @Inject(DOCUMENT) private document: Document) { }

  /** Energy Portal / IC Portal STARTS*/
  energyPortalForm: FormGroup;
  //public energy_pss_data = [{ "khavda_pss1": [{ "Plot_Name": "Khavda_A5" }] }];
  public pssList = [
    { "pssName": "khavda_pss1","pssNo": "PSS 01", "plotData": [{ "plotName": "Khavda_A5", "plotValue": "Khavda_A5" },{ "plotName": "Khavda_A8", "plotValue": "Khavda_A8" }]},
    { "pssName": "khavda_pss2","pssNo": "PSS 02", "plotData": [{ "plotName": "Khavda_A4", "plotValue": "Khavda_A4" },{ "plotName": "Khavda_A7", "plotValue": "Khavda_A7" }]}
  ];
  public pssPlotList = [];
  public pssListData: any = [];
  solar_active_power: any = 0;
  solar_irradation: any = 0;
  wind_active_power: any = 0;
  wind_speed: any = 0;
  total_energy_power_value: any = 0;
  clicked_attribute_classification: any;
  clicked_asset_name_energyTooltip: any = "Asset Name";
  energyFixedTooltipGraphic: any;
  tooltipDetailsList: any = [];
  lastUpdatedDatetime: any = new Date(new Date().getTime());

  
  ngOnInit() {
    this.energyPortalForm = this.fb.group({
      pssNo: [''],
      plot: ['']
    });
  }

  // Default Initialize Power Value for all PSS & PLOT (Total Power)
  getInitializePowerValue(){
    this.getTotalPower();
    this.getTotalSolarActivePowerAndIrrediation();
    this.getTotalWindActivePowerAndSpeed();
    
    // Get Power Value Plot Level
    if (this.energyPortalForm.controls?.["plot"].value) {
      this.getPowerValuesForSelectedPlot();
    }
  }

  onEnergyPSSChange(event: any) {
    const selectedPss  = event.target.value;
    const selectedPssData = this.pssList.find(pss => pss.pssName === selectedPss);
    if (selectedPssData) {
      this.wind_active_power = 0;
      this.wind_speed = 0;
      this.pssPlotList = selectedPssData.plotData;
      this.getPowerValueForSelectedPSS(selectedPss);
      this.getTotalPower();
    } else {
      this.pssListData = [];
      this.solar_active_power = 0;
      this.solar_irradation = 0;
      this.wind_active_power = 0;
      this.wind_speed = 0;
      this.getTotalSolarActivePowerAndIrrediation();
      this.getTotalWindActivePowerAndSpeed();
      this.getTotalPower();
    }
    // reset plot dropdown
    this.energyPortalForm.patchValue({
      plot: ''
    });
    //this.getTotalPower();
  }

  onEnergyPlotChange(event: any) {
    const selectedPlot = event.target.value;
    if (selectedPlot) {
      this.getPowerValuesForSelectedPlot();
    } else {
      let selectedPss =  this.energyPortalForm.controls?.["pssNo"].value;
      this.getPowerValueForSelectedPSS(selectedPss);
    }
  }

  // Total Power Value (For All PSS ) (KHAVDA_PSS13 , KHAVDA_PSS1 , KHAVDA_PSS2 , KHAVDA_PSS3 , KHAVDA_PSS9 , KHAVDA_PSS10 , KHAVDA_PSS4 , KHAVDA_PSS5 , KHAVDA_PSS8)
  getTotalPower() {
    const now = new Date();
    const start = new Date(now.getTime() - 30 * 60 * 1000);
    const end = new Date(now.getTime() - 15 * 60 * 1000);
    const start_date = this.getFormattedDate(start);
    const end_date = this.getFormattedDate(end);    
    this.lastUpdatedDatetime = end_date;
    var total_power_form_data = {};

    if(this.energyPortalForm.controls?.["pssNo"].value){
      let selectedPss =  this.energyPortalForm.controls?.["pssNo"].value;
      let SELECTED_PSS_ASSET_ID = 0;

      if(selectedPss == "khavda_pss1"){
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS1_ASSET_ID;
      }else if(selectedPss == "khavda_pss2"){
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS2_ASSET_ID;
      }else if(selectedPss == "khavda_pss3"){
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS3_ASSET_ID;
      }else if(selectedPss == "khavda_pss4"){
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS4_ASSET_ID;
      }else if(selectedPss == "khavda_pss5"){
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS5_ASSET_ID;
      }else if(selectedPss == "khavda_pss8"){
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS8_ASSET_ID;
      }else if(selectedPss == "khavda_pss9"){
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS9_ASSET_ID;
      }else if(selectedPss == "khavda_pss10"){  
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS10_ASSET_ID;
      }else if(selectedPss == "khavda_pss13"){
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS13_ASSET_ID;
      }


      total_power_form_data = {
        "request_url": "/dataexplorer/v2/raw/data",
        "start_date": start_date,
        "end_date": end_date,
        "timezone": "Asia/Kolkata",
        "gapfill": true,
        "granularity": 5,
        "aggregation": "AVG",
        "ui_mode": true,
        "asset_categories": [
          {
            "PSS_MFM": {
              "asset": [
                SELECTED_PSS_ASSET_ID
              ],
              "tags": [
                "ACTIVE_POWER"
              ]
            }
          }
        ]
      };
    }else{
      total_power_form_data = {
        "request_url": "/dataexplorer/v2/raw/data",
        "start_date": start_date,
        "end_date": end_date,
        "timezone": "Asia/Kolkata",
        "gapfill": true,
        "granularity": 5,
        "aggregation": "AVG",
        "ui_mode": true,
        "asset_categories": [
          {
            "PSS_MFM": {
              "asset": [
                6903425, 10954608, 9519375, 7045890, 7048806, 9557028, 9754642, 11413991, 9019349
              ],
              "tags": [
                "ACTIVE_POWER"
              ]
            }
          }
        ]
      };
    }
    
    this.fetchTotalPowerValues(total_power_form_data);
  }


  // Total Solar Active Power Value & Irradiation Value
  getTotalSolarActivePowerAndIrrediation(){
    const now = new Date();
    const start = new Date(now.getTime() - 30 * 60 * 1000); // 30 minutes ago
    const end = new Date(now.getTime() - 15 * 60 * 1000);   // 15 minutes ago
    // Format using your helper (assumes it accepts a Date and returns a string)
    const start_date = this.getFormattedDate(start);
    const end_date = this.getFormattedDate(end);
    var form_data: any = {
      "request_url": "/kpi-configurator/api/v2/kpis/data",
      "start_date": start_date,
      "end_date": end_date,
      "timezone": "Asia/Kolkata",
      "scheduling_freq": "5_Minutes",
      //"aggregation_window": 5,
      "asset_categories": [
        {
          "POWER_PLANT": {
            "asset": [
              // All ASSET IDs -
              12231129,10927786,9511351,11142597,6892508,6880038,7030474,7030561,12401163,9018193,7048849,7096853,12177935,9556986,9754537,9754562,13006912,13028260,12272796,11413903,11414384,12441826,9019359
            ],
            "tags": [
              "DT_SOLAR_ACTIVE_POWER",
              "DT_SOLAR_IRRADIATION",
            ]
          }
        }
      ]
    };


    this.operationalPlatformService.getEnergyProductoinAllPowerValues(form_data).subscribe({
      next: (response: any) => {
        if (response.data.length > 0) {
          const lastRecord  = response.data[response.data.length - 1];
          
          let totalActivePower: any = 0;
          let irradiationValue = null;
            
          Object.keys(lastRecord).forEach(key => {
            if (key.includes('dt_solar_active_power') && lastRecord[key] != null) {
              totalActivePower += lastRecord[key];
            }
            if (irradiationValue === null && key.includes('dt_solar_irradiation') && lastRecord[key] != null) {
              irradiationValue = lastRecord[key];
            }
          });
          this.solar_active_power = parseFloat(totalActivePower);
          this.solar_irradation = parseFloat(irradiationValue);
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


  //Total Wind Active Power Value and Speed Value
  getTotalWindActivePowerAndSpeed(){
    const now = new Date();
    const start = new Date(now.getTime() - 20 * 60 * 1000); // 20 minutes ago
    const end = new Date(now.getTime() - 5 * 60 * 1000);   // 05 minutes ago
    // Format using your helper (assumes it accepts a Date and returns a string)
    const start_date = this.getFormattedDate(start);
    const end_date = this.getFormattedDate(end);
    var form_data: any = {
      "request_url": "/kpi-configurator/api/v2/kpis/data",
      "start_date": start_date,
      "end_date": end_date,
      "timezone": "Asia/Kolkata",
      "scheduling_freq": "5_Minutes",
      //"aggregation_window": 5,
      "asset_categories": [
        {
          "POWER_PLANT": {
            "asset": [
              // All ASSET IDs - For Wind
              11394509,  // KHAVDA_PSS10_WIND
              13028907,  // KHAVDA_PSS11_WIND
              9526540,  // KHAVDA_PSS13_WIND
              7894967,  // KHAVDA_PSS3_WIND
              9559844,  // KHAVDA_PSS4_WIND
              12423539,  // KHAVDA_PSS5_WIND
              11414428,  // KHAVDA_PSS8_WIND
              9019790  // KHAVDA_PSS9_WIND
            ],
            "tags": [
              "DT_WIND_WIND_SPEED",
              "DT_WIND_ACTIVE_POWER"
            ]
          }
        }
      ]
    };


    this.operationalPlatformService.getEnergyProductoinAllPowerValues(form_data).subscribe({
      next: (response: any) => {
        if (response.data.length > 0) {
          const lastRecord  = response.data[response.data.length - 1];
          //const latestRecord  = response.data[response.data.length];
          
          let totalWindActivePower: any = 0;
          let windSpeedValue: any = 0;
            
          Object.keys(lastRecord).forEach(key => {
            if (key.includes('dt_wind_active_power') && lastRecord[key] != null) {
              totalWindActivePower += lastRecord[key];
            }
            // if (key.includes('dt_wind_wind_speed') && lastRecord[key] != null) {
            //   windSpeedValue = lastRecord[key];
            // }
            if (key.includes('dt_wind_wind_speed') && lastRecord[key] != null) {
              const speed = parseFloat(lastRecord[key]) || 0;
              windSpeedValue = Math.max(windSpeedValue, speed);
            }
          });
          this.wind_active_power = parseFloat(totalWindActivePower);
          this.wind_speed = parseFloat(windSpeedValue);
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


  // GET Inidividual PLOT Level Power Value Based on PLOT Selection
  getPowerValuesForSelectedPlot() {

    let selectedPss =  this.energyPortalForm.controls?.["pssNo"].value;
    let selectedPlotValue =  this.energyPortalForm.controls?.["plot"].value;

    let PLOT_ASSET_ID = 0;
    let selectedPlotForKey: any = "";
    if(selectedPlotValue == "Khavda_A5"){
      PLOT_ASSET_ID = PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A5_ASSET_ID;
      selectedPlotForKey = PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A5_ASSET_ID;
    }else if(selectedPlotValue == "Khavda_A8"){
      PLOT_ASSET_ID = PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A8_ASSET_ID;
      selectedPlotForKey = PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A8_ASSET_ID;
    }else if(selectedPlotValue == "Khavda_A4"){
      PLOT_ASSET_ID = PSS_PLOT_ASSET_IDS.PSS2_KHAVDA_A4_ASSET_ID;
      selectedPlotForKey = PSS_PLOT_ASSET_IDS.PSS2_KHAVDA_A4_ASSET_ID;
    }else if(selectedPlotValue == "Khavda_A7"){
      PLOT_ASSET_ID = PSS_PLOT_ASSET_IDS.PSS2_KHAVDA_A7_ASSET_ID;
      selectedPlotForKey = PSS_PLOT_ASSET_IDS.PSS2_KHAVDA_A7_ASSET_ID;
    }


    const now = new Date();
    const start = new Date(now.getTime() - 30 * 60 * 1000); // 30 minutes ago
    const end = new Date(now.getTime() - 15 * 60 * 1000);   // 15 minutes ago
    // Format using your helper (assumes it accepts a Date and returns a string)
    const start_date = this.getFormattedDate(start);
    const end_date = this.getFormattedDate(end);
    var form_data: any = {
      "request_url": "/kpi-configurator/api/v2/kpis/data",
      "start_date": start_date,
      "end_date": end_date,
      "timezone": "Asia/Kolkata",
      "scheduling_freq": "5_Minutes",
      //"aggregation_window": 5,
      "asset_categories": [
        {
          "POWER_PLANT": {
            "asset": [
              //6892508
              //PSS_PLOT_ASSET_IDS.PSS1_KHAVDA_A5_ASSET_ID
              PLOT_ASSET_ID
            ],
            "tags": [
              "DT_SOLAR_ACTIVE_POWER",
              "DT_SOLAR_IRRADIATION",
              "DT_WIND_WIND_SPEED",
              "DT_WIND_ACTIVE_POWER"
            ]
          }
        }
      ]
    };

    // Energy Production Power Values
    this.operationalPlatformService.getEnergyProductoinAllPowerValues(form_data).subscribe({
      next: (data: any) => {
        if (data.data.length > 0) {
          var value_arr: any = data.data[data.data.length - 1];
          //var plot_key: any = this.energyPortalForm.controls?.["pssNo"].value;
          var key_to_read: any = selectedPlotForKey; //plot_key + "_a5-500";
          this.solar_active_power = parseFloat(value_arr[key_to_read + ".dt_solar_active_power"]) || 0;
          this.solar_irradation =  parseFloat(value_arr[key_to_read + ".dt_solar_irradiation"]) || 0;
          this.wind_active_power = parseFloat(value_arr[key_to_read + ".dt_wind_active_power"]) || 0;
          this.wind_speed = parseFloat(value_arr[key_to_read + ".dt_wind_wind_speed"]) || 0;
          
          // Total Power Value for Selected Plot
          this.total_energy_power_value = this.solar_active_power + this.wind_active_power;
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

  getEnergyIcTokenAndRetry() {
    this.operationalPlatformService.generateExternalEnergyIcToken().subscribe({
      next: (data: any) => {
        if (data.responseCode == 200) {
          this.initializeExternalPortalToken();
        }
      },
      error: err => console.error(err)
    });
  }

  async initializeExternalPortalToken() {
    var data: any = await this.operationalPlatformService.getExternalAccessToken();
    if (data.responseCode === 200) {
      for (var i = 0; i < data.data.length; i++) {
        var platform: any = data.data[i].platform;
        localStorage.setItem(`${platform}_token`, data.data[i].token);
      }
    }
  }

  getFormattedDate(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
      `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  
  // Total Power Values <->
  fetchTotalPowerValues(total_power_form_data: any) {
    this.operationalPlatformService.getPowerRawData(total_power_form_data).subscribe({
      next: (data: any) => {
        if (data.data.length > 0) {
          if (this.energyPortalForm.controls?.["pssNo"].value) {
            var value_arr: any = data.data[data.data.length - 1];
            var read_key: any = this.energyPortalForm.controls?.["pssNo"].value + ".swyd.line404.mfm.active_power";
            var active_power_value: any = value_arr[read_key] ?? 0;
            // var reactive_power_value: any = value_arr["khavda_pss1.swyd.line404.mfm.reactive_power"] ?? 0;
            // this.total_energy_power_value = parseFloat(active_power_value) + parseFloat(reactive_power_value);
            if(!this.energyPortalForm.controls?.["plot"].value){
              this.solar_active_power = parseFloat(active_power_value);
            }
            var all_total_value: any = 0;
            delete value_arr["timestamp"];
            for (var i = 0; i < Object.keys(value_arr).length; i++) {
              var key_value: any = value_arr[Object.keys(value_arr)[i]];
              if (key_value) {
                all_total_value = all_total_value + parseFloat(key_value);
              }
            }
            this.total_energy_power_value = all_total_value;
          }
          else {
            var value_arr: any = data.data[data.data.length - 1];
            var all_total_value: any = 0;
            delete value_arr["timestamp"];
            for (var i = 0; i < Object.keys(value_arr).length; i++) {
              var key_value: any = value_arr[Object.keys(value_arr)[i]];
              if (key_value) {
                all_total_value = all_total_value + parseFloat(key_value);
              }
            }
            this.total_energy_power_value = all_total_value;
          }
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


  // Fetch Power Value for Selected PSS Level (When PSS Dropdown Changes)
  getPowerValueForSelectedPSS(selectedPss: any) {
    if (selectedPss && this.energyPortalForm.controls?.["pssNo"].value) {
      

      const now = new Date();
      const start = new Date(now.getTime() - 30 * 60 * 1000);
      const end = new Date(now.getTime() - 15 * 60 * 1000);
      const start_date = this.getFormattedDate(start);
      const end_date = this.getFormattedDate(end);

      let SELECTED_PSS_ASSET_ID = 0;
      let SELECTED_PSS_ACTIVE_POWER = "";
      if (selectedPss == "khavda_pss1") {
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS1_ASSET_ID;
        SELECTED_PSS_ACTIVE_POWER = "khavda_pss1.swyd.line404.mfm.active_power";
      }else if (selectedPss == "khavda_pss2") {
        SELECTED_PSS_ASSET_ID = PSS_ASSET_IDS.PSS2_ASSET_ID;
        SELECTED_PSS_ACTIVE_POWER = "khavda_pss2.swyd.line404.mfm.active_power";
      }

      var form_data: any = {
        "request_url": "/dataexplorer/v2/raw/data",
        "start_date": start_date,
        "end_date": end_date,
        "timezone": "Asia/Kolkata",
        "gapfill": true,
        "granularity": 5,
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
                "ACTIVE_POWER"
              ]
            }
          }
        ]
      };
      this.fetchPssLevelPowerValues(form_data,SELECTED_PSS_ACTIVE_POWER);
    }
  }

  fetchPssLevelPowerValues(form_data: any,SELECTED_PSS_ACTIVE_POWER: any) {
    this.operationalPlatformService.getPowerRawData(form_data).subscribe((data: any) => {
      if (data.status == 200) {
        var value_arr: any = data.data[data.data.length - 1];
        var active_power: any = value_arr[SELECTED_PSS_ACTIVE_POWER];
        this.solar_active_power = parseFloat(active_power) || 0;
        //var reactive_power: any = value_arr[reActive_key] ?? 0;
        //var timeStamp: any = value_arr["timestamp"] ?? "-";
      }
    }, (error: any) => {
      this.toastService.show("Error", "Something Went Wrong", "error");
    });

  }


  idtLayer: any = null;
  async initializedIDTLayers() {
    if (this.idtLayer) {
      if (this.khavdaPlanComponent.map) {
        this.khavdaPlanComponent.map.add(this.idtLayer);
      }
      this.idtLayer.opacity = 1;
      this.zoomToLayer(this.idtLayer);
      return;
    }

    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);
    const baseHref = this.document.getElementsByTagName('base')[0].href;
    const iconUrl = `${baseHref}assets/images/svg/Energy/Solar/Solar_Online.svg`;

    const featureLayerOptions: any = {
      url: this.projectPlanService.getCurrentProjectServiceUrl() + 28, // IDT
      outFields: ['*'],
      renderer: {
        type: 'simple',
        symbol: {
          type: 'picture-marker',
          url: iconUrl,
          width: 24,
          height: 24,
          opacity: 1
        }
      }
    };
    this.idtLayer = await new FeatureLayer(featureLayerOptions);
    this.idtLayer.opacity = 1;
    this.khavdaPlanComponent.map?.add(this.idtLayer);
    this.zoomToLayer(this.idtLayer);
  }

  wtgLayer: any = null;
  async initializedWTGLayers() {
    if (this.wtgLayer) {
      if (this.khavdaPlanComponent.map) {
        this.khavdaPlanComponent.map.add(this.wtgLayer);
      }
      this.idtLayer.opacity = 1;
      this.zoomToLayer(this.wtgLayer);
      return;
    }

    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);
    const baseHref = this.document.getElementsByTagName('base')[0].href;
    const iconUrl = `${baseHref}assets/images/svg/Energy/Wind/Wind_Idle.svg`;

    const featureLayerOptions: any = {
      url: this.projectPlanService.getCurrentProjectServiceUrl() + 2, // WTG
      outFields: ['*'],
      renderer: {
        type: 'simple',
        symbol: {
          type: 'picture-marker',
          url: iconUrl,
          width: 24,
          height: 24,
          opacity: 1
        }
      }
    };
    this.wtgLayer = await new FeatureLayer(featureLayerOptions);
    this.wtgLayer.opacity = 1;
    this.khavdaPlanComponent.map?.add(this.wtgLayer);
    //this.zoomToLayer(this.idtLayer);
  }

  async zoomToLayer(featureLayer: any) {
    await featureLayer.load();
    let opts = {
      duration: 3000,
    };
    if (featureLayer.fullExtent != null) {
      this.khavdaPlanComponent.view.goTo(featureLayer.fullExtent, opts);
    }
  }

  closedEnergyPortal() {
    if (this.idtLayer) {
      this.khavdaPlanComponent.map.remove(this.idtLayer);
    }
    if (this.wtgLayer) {
      this.khavdaPlanComponent.map.remove(this.wtgLayer);
    }
    this.idtLayer = undefined;
    this.wtgLayer = undefined;
  }

  energyTooltipDetailsList: any = {};
  getAssetInfoByIDT(asset_id: any, attributes: any) {
    this.energyTooltipDetailsList = {};
    const now = new Date();
    const start = new Date(now.getTime() - 30 * 60 * 1000); // 30 minutes ago
    const end = new Date(now.getTime() - 15 * 60 * 1000);   // 15 minutes ago
    // Format using your helper (assumes it accepts a Date and returns a string)
    const start_date = this.getFormattedDate(start);
    const end_date = this.getFormattedDate(end);

    var form_data: any = {
      "request_url": "/dataexplorer/v2/raw/data",
      "start_date": start_date,
      "end_date": end_date,
      "timezone": "Asia/Kolkata",
      "gapfill": true,
      "aggregation": "AVG",
      "ui_mode": true,
      "asset_categories": [
        {
          "HIGH_TENSION_PANEL": {
            "asset": [
              parseInt(asset_id)
            ],
            "tags": [
              "ACTIVE_POWER",
              "REACTIVE_POWER"
            ]
          }
        }
      ]
    };

    this.operationalPlatformService.getPowerRawData(form_data).subscribe((data: any) => {
      if (data.status == 200) {
        // var value_arr: any = data.data[data.data.length - 1];
        // var active_key: any = "khavda_pss1_a5-500." + (attributes.Block_No).toLowerCase() + "." + (attributes.Attachment).toLowerCase() + ".active_power";
        // var reActive_key: any = "khavda_pss1_a5-500." + (attributes.Block_No).toLowerCase() + "." + (attributes.Attachment).toLowerCase() + ".reactive_power";
        const lastItem = data.data[data.data.length - 1];
        var active_power: any;
        var reactive_power: any;
        Object.keys(lastItem).forEach(key => {
          if (key.endsWith("active_power")) {
            active_power = Number(lastItem[key]);
          }
          if (key.endsWith("reactive_power")) {
            reactive_power = Number(lastItem[key]);
          }
        });

        // var active_key: any = "khavda_pss1_a5-500." + (attributes.Block_No).toLowerCase() + "." + (attributes.Attachment).toLowerCase() + ".active_power";
        // var reActive_key: any = "khavda_pss1_a5-500." + (attributes.Block_No).toLowerCase() + "." + (attributes.Attachment).toLowerCase() + ".reactive_power";        
        var timeStamp: any = lastItem["timestamp"] ?? "-";
        this.energyTooltipDetailsList["solar_active_power"] = active_power;
        this.energyTooltipDetailsList["solar_reactive_power"] = reactive_power;
        this.energyTooltipDetailsList["timeStamp"] = timeStamp;
      }
    }, (error: any) => {
      this.toastService.show("Error", "Something Went Wrong", "error");
    });
  }

  getAssetInfoByWTG(asset_id: any, attributes: any) {
    this.energyTooltipDetailsList = {};
    const now = new Date();
    const start = new Date(now.getTime() - 30 * 60 * 1000); // 30 minutes ago
    const end = new Date(now.getTime() - 15 * 60 * 1000);   // 15 minutes ago
    // Format using your helper (assumes it accepts a Date and returns a string)
    const start_date = this.getFormattedDate(start);
    const end_date = this.getFormattedDate(end);
    var form_data: any = {
      "request_url": "/dataexplorer/v2/raw/data",
      "start_date": start_date,
      "end_date": end_date,
      "timezone": "Asia/Kolkata",
      "gapfill": true,
      //"granularity": 5,
      "aggregation": "AVG",
      "ui_mode": true,
      "asset_categories": [
        {
          "WIND_TURBINES": {
            "asset": [
              parseInt(asset_id)
            ],
            "tags": [
              "GRID_ACTIVEPOWER",
              "WIND_SPEED"
            ]
          }
        }
      ]
    }

    this.operationalPlatformService.getPowerRawData(form_data).subscribe((data: any) => {
      if (data.status == 200) {
        var value_arr: any = data.data[data.data.length - 1];
        var wind_active_key: any = Object.keys(value_arr)[1];
        var wind_Speed: any = Object.keys(value_arr)[2];
        var wind_active_power: any = value_arr[wind_active_key] ?? 0;
        var wind_Speed: any = value_arr[wind_Speed] ?? 0;
        var timeStamp: any = value_arr["timestamp"] ?? "-";
        this.energyTooltipDetailsList["wind_active_power"] = wind_active_power;
        this.energyTooltipDetailsList["wind_speed"] = wind_Speed;
        this.energyTooltipDetailsList["timeStamp"] = timeStamp;
      }
    }, (error: any) => {
      this.toastService.show("Error", "Something Went Wrong", "error");
    });
  }

  toggleEnergyTooltipPortal() {
    const tooltipDetails = document.getElementById('energyTooltipDetails') as HTMLElement;
    tooltipDetails!.style.display = 'none';
    this.energyFixedTooltipGraphic = undefined;
  }

  filteredAlertData: any[] = [];
  vehicleAlertData: any[] = [];
  vehicleAlertCount = 0;
  showMachineAlerts() {
    const machineId = this.tooltipDetailsList?.MachineID;
    if (!machineId) {
      this.filteredAlertData = [];
      return;
    }
    // 🔍 Filter the alert data by MachineID
    this.filteredAlertData = this.vehicleAlertData.filter(
      (alert: any) => alert.MachineID === machineId
    );
  }
  activeEnergyClickMapPoint: any;

  activeTab: any = "EnergyAssetInfo";
  showEnergyAssetTab(){
    this.activeTab = "EnergyAssetInfo";
  }

  showEnergyAlarmsTab(){
    this.activeTab = "EnergyAlarms";
  }

  energyPortalMapClickListerner(graphic: any, event: any) {
    this.showEnergyAssetTab();
    this.clicked_asset_name_energyTooltip = "Asset Name";

    const tooltipDetails = document.getElementById('energyTooltipDetails') as HTMLElement;
    tooltipDetails.style.display = 'none';
    if (!tooltipDetails) return;

    if (!graphic.attributes.Connection_ID.includes("IDT") && !graphic.attributes.Connection_ID.includes("WTG")) return;

    tooltipDetails.style.display = 'block';

    this.energyFixedTooltipGraphic = graphic;
    this.activeEnergyClickMapPoint = event.mapPoint;

    this.updateEnergyTooltipPositionFromGraphic(tooltipDetails);
    var clickedGraphicAttributes: any = graphic.attributes;
    if (clickedGraphicAttributes.IDT_No) {
      this.clicked_asset_name_energyTooltip = clickedGraphicAttributes.IDT_No
    }
    else if (clickedGraphicAttributes.WTG_Code) {
      this.clicked_asset_name_energyTooltip = clickedGraphicAttributes.WTG_Code;
    }
    var form_data: any;
    this.clicked_attribute_classification = clickedGraphicAttributes.Classification;
    if (clickedGraphicAttributes.Classification == 'Transmission Network') {
      //var source_id: any = "KHAVDA_PSS1_A5-500/" + clickedGraphicAttributes.Block_No + "/" + clickedGraphicAttributes.Attachment;
      var source_id: any = clickedGraphicAttributes.Attachment;
      form_data = {
        "sourceId": source_id,
        "classification": clickedGraphicAttributes.Classification
      }
    }
    else if (clickedGraphicAttributes.Classification == 'Wind') {
      var source_id: any = clickedGraphicAttributes.WTG_Code;
      form_data = {
        "sourceId": source_id,
        "classification": clickedGraphicAttributes.Classification
      }
    }

    this.operationalPlatformService.getAssetidBySourceid(form_data).subscribe((data: any) => {
      if (data.responseCode == 200) {
        if (data.data.length > 0) {
          var asset_id: any = data.data[0].asset_id;
          if (clickedGraphicAttributes.Classification == 'Transmission Network') {
            this.getAssetInfoByIDT(asset_id, clickedGraphicAttributes);
          } else if (clickedGraphicAttributes.Classification == 'Wind') {
            this.getAssetInfoByWTG(asset_id, clickedGraphicAttributes);
          }

        }
      }
    }, (error: any) => {
      this.toastService.show("Error", "Something Went Wrong", "error");
    });


    this.khavdaPlanComponent.view.watch('extent', (event: any) => {
      if (this.energyFixedTooltipGraphic) {
        if (event) {
          this.updateEnergyTooltipPositionFromGraphic(tooltipDetails);
        }
      }
    });
  }
  updateEnergyTooltipPositionFromGraphic(tooltip: any) {
    if (!this.activeEnergyClickMapPoint && !this.energyFixedTooltipGraphic) return;

    const screenPoint = this.khavdaPlanComponent.view.toScreen(this.activeEnergyClickMapPoint);

    // tooltip.style.left = screenPoint.x + 10 + "px";
    // tooltip.style.top = screenPoint.y + 10 + "px";

    const rect = tooltip.parentElement.getBoundingClientRect();

    tooltip.style.left = (screenPoint.x - rect.left + 10) + 'px';
    tooltip.style.top = (screenPoint.y - rect.top + 10) + 'px';

    tooltip.style.display = "block";
  }

  isEnergyMinimized = false;

  @Output() portalEnergyToggled = new EventEmitter<boolean>();

  toggleEnergy() {
    this.isEnergyMinimized = !this.isEnergyMinimized;
    this.portalEnergyToggled.emit(this.isEnergyMinimized);
    this.khavdaPlanComponent.portalEnergyToggled = true;
  }

}