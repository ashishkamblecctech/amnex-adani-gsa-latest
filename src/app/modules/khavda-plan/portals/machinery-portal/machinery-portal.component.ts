import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { KhavdaPlanService } from '../../../../common/services/khavda-plan.service';
import { KhavdaPlanComponent } from '../../khavda-plan.component';
import { loadModules } from 'esri-loader';
import * as echarts from 'echarts';
import { ToastService } from '../../../../common/services/toast.service';
import { Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment.development';
import { forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import { OperationalPlatformService } from '../../../../common/services/operational-platform.service';

@Component({
  selector: 'app-machinery-portal',
  templateUrl: './machinery-portal.component.html',
  styleUrl: './machinery-portal.component.scss'
})
export class MachineryPortalComponent implements OnInit {

  constructor(
    private operationalPlatformService: OperationalPlatformService,
    public khavdaPlanComponent: KhavdaPlanComponent,
    public toastService: ToastService,
    private http: HttpClient,
    @Inject(DOCUMENT) private document: Document
  ) {}

  refreshTooltips() {
    var view: any = this.khavdaPlanComponent.view;
    this.clearTooltips();

    if (view.zoom < 18 ) return;

    this.machineGraphics.forEach(g => this.showTooltipForGraphic(g));

  }
  clearTooltips() {
    document.querySelectorAll(".tooltip-block").forEach(el => el.remove());
  }

  ngAfterViewInit() {
    setInterval(()=>{
      this.khavdaPlanComponent.view.watch('extent', () => {
        const tooltipDetails = document.getElementById('tooltipDetails') as HTMLElement;      
        if (this.fixedTooltipGraphic && tooltipDetails) {
          this.updateTooltipPosition1(this.fixedTooltipGraphic, tooltipDetails);
        }
      });      
    }, 3000);
    setTimeout(() => {
      var view: any = this.khavdaPlanComponent.view;

      view.when(() => {
        this.refreshTooltips();

        view.watch(["zoom"], () =>{          
            var view: any = this.khavdaPlanComponent.view;
            const tooltipDetails = document.getElementById('tooltipDetails') as HTMLElement;
            this.clearTooltips();        
            if (view.zoom < 18.3) return;        
            this.machineGraphics.forEach(g => this.showTooltipForGraphic(g));
            document.querySelectorAll(".tooltip-block").forEach(el => {
              const id = el.id.split("-")[1];
              const g = this.machineGraphics.find(x => x.attributes.ObjectID == id);
              if (g) this.updateTooltipPositionFirst(g, el); //this.updateTooltipPosition1(g, tooltipDetails);
            });
        });

        view.watch(["stationary"], () => {
          document.querySelectorAll(".tooltip-block").forEach(el => {
            const id = el.id.split("-")[1];
            const g = this.machineGraphics.find(x => x.attributes.ObjectID == id);
            if (g) this.updateTooltipPositionFirst(g, el);
          });
        });
      });

      view.on("click", (event) => {
        view.hitTest(event).then((response) => {
          const result = response.results.find(r => r.graphic.layer === this.machineLayer);
          if (!result) return;

          const g = result.graphic;
          if (g.attributes.cluster_count > 1) {
            view.goTo({
              center: g.geometry,
              zoom: view.zoom + 2
            }, { duration: 500 });
          }
        });
      });

      this.initMachineLayer();
    }, 3000);    
  }

  ngOnInit(): void {
    setInterval(async () => {
      if(this.khavdaPlanComponent.isMachinaryInfoOpened){    
        this.removeMarkersByCategoryForInterval(true);    
      const keys = Array.from(this.categoryMarkersMap.keys());
      for (var j = 0; j < keys.length; j++) {
        var category_name: any = keys[j];
        if (this.categoryMarkersMap.get(keys[j]).length) {

          var EquipmentCategory_ : any = this.categoryCheckedKeysValue[keys[j]];
          var url: any = '/api/MachineDataUpdate/GetAll?siteName=AGEL Khavda Solar Site&pageNo=1&equipmentCategoryName=' +  EquipmentCategory_;
          var data: any = await this.operationalPlatformService.get_live_machine_data_update(url).toPromise();

            if (data.Data.length) {                
              data["EquipmentCategoryName"] = data.Data[0].EquipmentCategoryName;
              data["categoryName"] = category_name;                
              data.Data.forEach((data: any) => {
                const lat = parseFloat(data.LAT ?? data.Latitude ?? data['Latitude '] ?? 0);
                const lng = parseFloat(data.LONG ?? data.Longitude ?? data['Longitude '] ?? 0);
                if (!isNaN(lat) && !isNaN(lng)) {
                  this.addMarker(lat, lng, data, category_name, true);
                }
              });

            }
        }
      }
    }
    }, 300000)      

  }

  activeStatusFilter: string | null = null; // track current filter
  vehicleAlertData: any[] = [];
  vehicleAlertCount = 0;
  vehicleStatusCounts: any = {};
  equipmentCategorysList: any[] = [];
  private categoryIntervals: Map<string, any> = new Map();
  filterVehicleStatus(status: string) {
    const selectedStatus = status.toLowerCase();

    // If the same status is clicked again → reset filter (show all)
    if (this.activeStatusFilter === selectedStatus) {
      this.activeStatusFilter = null;
    } else {
      this.activeStatusFilter = selectedStatus;
    }

    const allGraphics = this.khavdaPlanComponent.view.graphics.items;

    // Build a set of alert MachineIDs for quick lookup
    const alertMachineIds = new Set(
      (this.vehicleAlertData || []).map((alert: any) => alert.MachineID)
    );

    allGraphics.forEach((graphic: any) => {
      const machineStatus = (graphic.attributes['MachineStatus'] || '').toLowerCase();
      const machineId = graphic.attributes.MachineID;
      const tooltipId = `machineTooltip-${graphic.attributes.MachineID || ''}`;
      const tooltipElement = document.getElementById(tooltipId);

      let shouldShow = true;

      // Apply filter only if one is active
      if (this.activeStatusFilter) {
        switch (this.activeStatusFilter) {
          case 'online':
            shouldShow = machineStatus === 'on';
            break;
          case 'offline':
            shouldShow = machineStatus === 'off';
            break;
          case 'idle':
            shouldShow = machineStatus === 'idle';
            break;
          case 'alert':
            shouldShow = alertMachineIds.has(machineId);
            break;
          default:
            shouldShow = true;
        }
      }

      // ✅ Toggle marker visibility
      graphic.visible = shouldShow;

      // ✅ Toggle tooltip visibility
      if (tooltipElement) {
        tooltipElement.style.display = shouldShow ? 'block' : 'none';
      }
    });

    // ✅ Hide details popup when filtering
    const tooltipDetails = document.getElementById('tooltipDetails') as HTMLElement;
    if (tooltipDetails) tooltipDetails.style.display = 'none';

    console.log(
      this.activeStatusFilter
        ? `Filtered markers by status: ${this.activeStatusFilter}`
        : 'Filter reset — all markers visible.'
    );
  }

  fetchEquipmentCategorys() {
    this.equipmentCategorysList = [];
    const requestData = { "type": "machinary" };
    this.operationalPlatformService.get_equipment_categorys(requestData).subscribe((data: any) => {
      this.equipmentCategorysList = data.data;
      this.equipmentCategorysList.forEach(category => {
        if (category.check === true) {
          this.onCategoryCheckboxChange(
            { target: { checked: true } } as any,
            category
          );
        }
      });
    }, (error: any) => {
    });
  }

  plotBoundary: any;
  fetchPlotBoundaryGeoJSON() {
    this.operationalPlatformService.get_plot_boundary_geojson().subscribe((data: any) => {
      this.plotBoundary = data;     
    });
  }

  fetchVehicleAlertData() {
    const now = new Date();
    // Format helper function
    const formatDateTime = (date: Date): string => {
      return (
        date.getFullYear() + '-' +
        String(date.getMonth() + 1).padStart(2, '0') + '-' +
        String(date.getDate()).padStart(2, '0') + ' ' +
        String(date.getHours()).padStart(2, '0') + ':' +
        String(date.getMinutes()).padStart(2, '0') + ':' +
        String(date.getSeconds()).padStart(2, '0')
      );
    };
    // 🕒 toDate = 30 minutes before now
    const toDateObj = new Date(now.getTime() - 30 * 60000);
    // ⏱ fromDate = 30 minutes before toDate (i.e., 60 minutes before now)
    const fromDateObj = new Date(toDateObj.getTime() - 30 * 60000);
    const toDate = formatDateTime(toDateObj);
    const fromDate = formatDateTime(fromDateObj);

    const url = `/api/MachineEvent/Get?pageNo=1&fromDate=${fromDate}&toDate=${toDate}`;
    this.operationalPlatformService.get_machine_alert_data(url).subscribe((res: any) => {
      if (res.StatusCode === 200 && Array.isArray(res.Data)) {
        this.vehicleAlertData = res.Data;
        this.vehicleAlertCount = res.Data.length;
      }
    }, (error: any) => {
      console.error("Vehicle alert API error:", error);
    });
  }

  fetchVehicleCount() {
    const requestData = { type: "machinary" };
    let siteName = 'AGEL Khavda Solar Site';
    let url: any = '/api/MachineDataUpdate/GetAll?pageNo=1&siteName='+ `${siteName}`;
    this.operationalPlatformService.getMachineStatusCount(url).subscribe({next: (response: any) => {

      if(response?.StatusCode == 200){
      
        const totalPages = response?.Data?.[0]?.TOTALPAGES || 1;

        // Build all page calls
        const pageRequests = [];
        for (let i = 1; i <= totalPages; i++) {
          var url: any = '/api/MachineDataUpdate/GetAll?' + `pageNo=${i}&siteName=${siteName}`;
          pageRequests.push(
            this.http.post<any>(environment.baseUrl + '/ext/get_machinary_service_call', url , { headers: this.operationalPlatformService.getExternalPlatformAccessToken(localStorage.getItem('machinary_token')) })
          );
        }

        // Execute all page requests in parallel
        // ✅ You must SUBSCRIBE to forkJoin to actually execute it
        forkJoin(pageRequests).pipe(
          map((responses) => {
            let onCount = 0, offCount = 0, idleCount = 0;

            responses.forEach(res => {
              if (res?.Data?.length) {
                res.Data.forEach((machine: any) => {
                  switch ((machine.MachineStatus || '').toLowerCase()) {
                    case 'on': onCount++; break;
                    case 'off': offCount++; break;
                    case 'idle': idleCount++; break;
                  }
                });
              }
            });

            return { onCount, offCount, idleCount };
          })
        ).subscribe((counts) => {
          this.vehicleStatusCounts = counts;
          console.log('Machine Status Summary:', counts);
        });
      }  
      },
      error: (err) => {
        if (err?.error?.StatusCode == 417) {
          this.toastService.show("Info", "Please Try Again.", "info");
          this.generateMachineryTokenAndRetry();
        }
      }
    });
  }

  selectedEquipmentCategiry_name: any = "-";
  categoryCheckedKeysValue: any = {};
  private categoryMarkersMap: Map<string, any[]> = new Map();
  checkedEquipmentCategory: any[] = [];
  async onCategoryCheckboxChange(event: any, category: any) {
    const checked = event.target.checked;
    if (checked) {
      // Initialize array for this category if it doesn't exist
      if (!this.categoryMarkersMap.has(category.categoryName)) {
        this.categoryMarkersMap.set(category.categoryName, []);
      }
      var EquipmentCategory: any = category.EquipmentCategoryName;
      this.selectedEquipmentCategiry_name = category.EquipmentCategoryName;
      var apiData: any;
      this.categoryCheckedKeysValue[category.categoryName] = this.selectedEquipmentCategiry_name
      var url: any = '/api/MachineDataUpdate/GetAll?siteName=AGEL Khavda Solar Site&pageNo=1&equipmentCategoryName=' +  EquipmentCategory;
      this.operationalPlatformService.get_live_machine_data_update(url).subscribe((data: any) => {
        if (data.Data.length) {
          data["EquipmentCategoryName"] = category.EquipmentCategoryName;
          data["categoryName"] = category.categoryName;
          apiData = data;
          this.checkedEquipmentCategory[category.categoryName] = data;
          data.Data.forEach((data: any) => {
            const lat = parseFloat(data.LAT ?? data.Latitude ?? data['Latitude '] ?? 0);
            const lng = parseFloat(data.LONG ?? data.Longitude ?? data['Longitude '] ?? 0);
            if (!isNaN(lat) && !isNaN(lng)) {
              this.addMarker(lat, lng, data, category.categoryName, false);
            }
          });
        }else{
          this.toastService.show('Info', 'No Data Found for '+category.EquipmentCategoryName, 'info');
        }
      });
    } else {
      delete this.checkedEquipmentCategory[category.categoryName];
      if (this.machineGraphics.length) {
        const graphicsToRemove = this.machineGraphics.filter(
          g => g.attributes.categoryName === category.categoryName
        );
      
        if (graphicsToRemove.length) {
          graphicsToRemove.forEach(g => {
            const tooltipId = `machineTooltip-${g.attributes.MachineID || ''}`;
            const tooltipElement = document.getElementById(tooltipId);
            if (tooltipElement && tooltipElement.parentNode) {
              tooltipElement.parentNode.removeChild(tooltipElement);
            }
          });
          await this.machineLayer.applyEdits({
            deleteFeatures: graphicsToRemove
          });
          this.machineGraphics = this.machineGraphics.filter(
            g => g.attributes.categoryName !== category.categoryName
          );
        }
      }
      const intervalId = this.categoryIntervals.get(category.categoryName);
      if (intervalId) {
        clearInterval(intervalId);
        this.categoryIntervals.delete(category.categoryName);
      }

      // Remove markers for this category
      this.removeMarkersByCategory(category.categoryName);
    }
  }
  async removeMarkersByCategory(categoryName: string) {
    if (categoryName != 'all') {
      const categoryMarkers = this.categoryMarkersMap.get(categoryName);
      if (categoryMarkers && categoryMarkers.length > 0) {
        categoryMarkers.forEach(graphic => {
          // Remove graphic from map
          this.khavdaPlanComponent.view.graphics.remove(graphic);

          // Remove tooltip associated with this graphic
          const tooltipId = `machineTooltip-${graphic.attributes.MachineID || ''}`;
          const tooltipElement = document.getElementById(tooltipId);
          if (tooltipElement && tooltipElement.parentNode) {
            tooltipElement.parentNode.removeChild(tooltipElement);
          }
        });
        //this.categoryMarkersMap.set(categoryName, []);
        this.categoryMarkersMap.delete(categoryName);
      }

    }
    else {
      const keys = Array.from(this.categoryMarkersMap.keys());
      this.equipmentCategorysList.forEach(cat => {
        cat.checked = false;
      });
      for (var i = 0; i < keys.length; i++) {
        var arr: any = this.categoryMarkersMap.get(keys[i]);
        var length: any = this.categoryMarkersMap.get(keys[i]).length;
        for (var j = 0; j < length; j++) {
          this.khavdaPlanComponent.view.graphics.remove(arr[j]);
          const tooltipId = `machineTooltip-${arr[j].attributes.MachineID || ''}`;
          const tooltipElement = document.getElementById(tooltipId);
          if (tooltipElement && tooltipElement.parentNode) {
            tooltipElement.parentNode.removeChild(tooltipElement);
          }
        }
      }
      await this.machineLayer.applyEdits({
        deleteFeatures: this.machineGraphics
      });
    }
  }

  async removeMarkersByCategoryForInterval(if_interval: any){

    const keys = Array.from(this.categoryMarkersMap.keys());
    for (var i = 0; i < keys.length; i++) {
      var arr: any = this.categoryMarkersMap.get(keys[i]);
      var length: any = this.categoryMarkersMap.get(keys[i]).length;
      for (var j = 0; j < length; j++) {
        this.khavdaPlanComponent.view.graphics.remove(arr[j]);
        const tooltipId = `machineTooltip-${arr[j].attributes.MachineID || ''}`;
        const tooltipElement = document.getElementById(tooltipId);
        if (tooltipElement && tooltipElement.parentNode) {
          tooltipElement.parentNode.removeChild(tooltipElement);
        }
      }
    }
    if(!if_interval){
      await this.machineLayer.applyEdits({
        deleteFeatures: this.machineGraphics
      });
      this.machineGraphics = [];
      this.equipmentCategorysList = [];
      this.categoryMarkersMap = new Map();
    }
    


}
// async addMarker(lat: number, long: number, data: any, categoryName: string) {

//   if (!this.machineLayer) return;

//   const [Graphic, Point] = await loadModules([
//     'esri/Graphic',
//     'esri/geometry/Point'
//   ]);

//   const machineStatus = data['MachineStatus'];
//   const matchedAlert = this.vehicleAlertData.find(
//     (alert: any) => alert.MachineID === data.MachineID
//   );
//   const is_alert = matchedAlert ? true : false;

//   // ✅ Build the same key your getIconPath uses internally  
//   const normalizedCategory = categoryName.trim();
//   var statusSuffix = '';
//   if (machineStatus == 'On') {
//     statusSuffix = '_Online';
//   } else if (machineStatus == 'Off') {
//     statusSuffix = '_Offline';
//   } else if (machineStatus == 'Idle') {
//     statusSuffix = '_Idle';
//   }
//   const alertSuffix = is_alert ? '_Alert' : '';
//   const baseHref = this.document.getElementsByTagName('base')[0].href;
//   const iconKey = `${baseHref}assets/images/svg/Vehicle-Icons/${normalizedCategory}/${normalizedCategory}${statusSuffix}${alertSuffix}.svg`;
//   const point = new Point({
//     longitude: long,
//     latitude: lat,
//     spatialReference: { wkid: 102100 }
//   });

//   const graphic = new Graphic({
//     geometry: new Point({
//       latitude: lat,
//       longitude: long
//     }),
//     attributes: {
//       ObjectID: data.MachineID,
//       MachineID: data.MachineID,
//       MachineCode: data.MachineCode,
//       IOTDeviceCode: data.IOTDeviceCode,
//       MachineStatus: data.MachineStatus,
//       categoryName: categoryName,
//       iconKey: iconKey  // ✅ Store computed key
//     }
//   });
//   // ✅ THE ONLY CORRECT WAY
//   this.machineGraphics.push(graphic);
//   await this.machineLayer.applyEdits({
//     addFeatures: [graphic]
//   });

//   //this.showTooltipForGraphic(graphic);
// }

async addMarker(lat: number, long: number, data: any, categoryName: string, isInterval: any) {

  if(isInterval){
    await this.machineLayer.applyEdits({
      deleteFeatures: this.machineGraphics
    });
  }

  if (!this.machineLayer) return;

  const [Graphic, Point] = await loadModules([
    'esri/Graphic',
    'esri/geometry/Point'
  ]);

  const machineStatus = data['MachineStatus'];
  const matchedAlert = this.vehicleAlertData.find(
    (alert: any) => alert.MachineID === data.MachineID
  );
  const is_alert = matchedAlert ? true : false;

  const normalizedCategory = categoryName.trim();
  
  // Determine status suffix
  let statusSuffix = '';
  if (machineStatus === 'On') {
    statusSuffix = '_Online';
  } else if (machineStatus === 'Off') {
    statusSuffix = '_Offline';
  } else if (machineStatus === 'Idle') {
    statusSuffix = '_Idle';
  }
  
  const alertSuffix = is_alert ? '_Alert' : '';
  
  // ✅ Store SIMPLE key (not URL) to match renderer expectations
  const iconKey = `${normalizedCategory}/${normalizedCategory}${statusSuffix}${alertSuffix}`;

  const point = new Point({
    longitude: long,
    latitude: lat,
    spatialReference: { wkid: 102100 }
  });

  const graphic = new Graphic({
    geometry: new Point({
      latitude: lat,
      longitude: long
    }),
    attributes: {
      ObjectID: data.MachineID,
      MachineID: data.MachineID,
      MachineCode: data.MachineCode,
      IOTDeviceCode: data.IOTDeviceCode,
      MachineStatus: data.MachineStatus,
      categoryName: categoryName,
      iconKey: iconKey  // ✅ Store simple key
    }
  });

  this.machineGraphics.push(graphic);
  await this.machineLayer.applyEdits({
    addFeatures: [graphic]
  });

  const categoryMarkers = this.categoryMarkersMap.get(categoryName) || [];
  categoryMarkers.push(graphic);
  this.categoryMarkersMap.set(categoryName, categoryMarkers);


}

  getIconPath(categoryName: string, machineStatus: string, alert: boolean): string {
    // Normalize category name (remove spaces, handle special characters if needed)
    const normalizedCategory = categoryName.trim();
    // Determine status suffix based on machine status
    var statusSuffix = '';
    if (machineStatus == 'On') {
      statusSuffix = '_Online';
    } else if (machineStatus == 'Off') {
      statusSuffix = '_Offline';
    } else if (machineStatus == 'Idle') {
      statusSuffix = '_Idle';
    }
    const alertSuffix = alert ? '_Alert' : '';
    // Construct the icon path
    const baseHref = this.document.getElementsByTagName('base')[0].href;
    return `${baseHref}assets/images/svg/Vehicle-Icons/${normalizedCategory}/${normalizedCategory}${statusSuffix}${alertSuffix}.svg`;
  }

  tooltipDetailsList: any  = {};
  clickedMachineCodeMachinaryPortal: any;
  activeGraphic: any;
  public machineryClickListener(graphic: any, event: any){
    this.showMachineDetails();
    this.activeGraphic = graphic;
    const tooltip = document.getElementById('machineTooltip') as HTMLElement;
        tooltip.style.display = 'none';
        const tooltipDetails = document.getElementById('tooltipDetails') as HTMLElement;

        const mapContainer = this.khavdaPlanComponent.view.container as HTMLElement;
        mapContainer.appendChild(tooltip);
        tooltip.style.position = 'absolute';
        tooltip.style.display = 'block';

        mapContainer.appendChild(tooltipDetails);
        tooltipDetails.style.position = 'absolute';
        tooltipDetails.style.display = 'block';

        const attributes = graphic.attributes;
        this.tooltipDetailsList = attributes; 
        this.clickedMachineCodeMachinaryPortal = attributes.MachineCode || '';
        var clickedIOTDeviceCode: any = attributes.IOTDeviceCode || '';
        var categoryName: any = attributes.categoryName || '';

        this.getInfoOfClickedMachinaryByIOTDeviceCode(clickedIOTDeviceCode, categoryName);

        // Initial placement
        this.updateTooltipPosition(graphic, tooltip, tooltipDetails);

        this.khavdaPlanComponent.view.watch('extent', () => {
          if (this.activeGraphic) {
            this.updateTooltipPosition(this.activeGraphic, tooltip, tooltipDetails);
          }
        });

  }

  toggleMachineryTooltipPortal(): void {
    const tooltipDetails = document.getElementById('tooltipDetails') as HTMLElement;
    tooltipDetails!.style.display = 'none';
    this.tooltipDetailsList = [];
  }

  filteredAlertData: any[] = [];
  showMachineAlerts() {
    const machineId = this.tooltipDetailsList?.MachineID;
    if (!machineId) {
      this.filteredAlertData = [];
      return;
    }
    this.filteredAlertData = this.vehicleAlertData.filter(
      (alert: any) => alert.MachineID === machineId
    );
  }

  activeTab: any = "Details";

  showMachineDetails(){
    this.activeTab = "Details";
  }

  showMachineAlertTab(){
    this.activeTab = "Alert";
  }

  showTooltipForGraphic(graphic: any) {
    const attributes = graphic.attributes;
    const mapContainer = this.khavdaPlanComponent.view.container as HTMLElement;
    const tooltip: any = document.createElement('div');
    tooltip.className = 'tooltip-block position-absolute';
    tooltip.style.display = 'block';
    tooltip.style.transform = 'translate(-25px, 00px)';
    tooltip.style.borderRadius = '5px';
    tooltip.style.padding = '5px';
    tooltip.style.minWidth = '110px';
    tooltip.style.background = 'rgba(24, 26, 32, 0.6)';
    tooltip.style.zIndex = '9999';
    tooltip.style.pointerEvents = 'auto'; // allow click on tooltip if needed
    tooltip.addEventListener('click', () => {
      this.toggleMachineryTooltipPortal();
      this.showTooltipDetailsForGraphic(graphic);
    });

    // Optional unique id
    tooltip.id = `machineTooltip-${attributes.MachineID}`;

    const matchedAlert = this.vehicleAlertData.find(
      (alert: any) => alert.MachineID === attributes.MachineID
    );
    const alertCount = matchedAlert ? 1 || 0 : 0;

    // ✅ Use your exact tooltip design
    if (attributes.MachineStatus == 'Off') {
      tooltip.style.border = '1px solid #FD2E00';
      tooltip.innerHTML = `
      <div class="d-flex align-items-start gap" style="padding: 4px; border-radius: 4px;">
        <span style="height: 5px; width: 5px; margin-top: 2px; margin-right: 5px; border-radius: 5px; background-color: #FD2E00;"></span>
        <span class="list-yellow fw-bold" style="color: #FD2E00; font-size: 12px; line-height: 1; cursor: pointer;">${attributes.MachineCode || '-'}</span>
        <img class="ms-2" src="assets/images/svg/Alert.svg" alt="Alert" /> 
        <span class="ms-1 text-white" style="font-size: 12px; line-height: 1;">${alertCount}</span>
      </div>
      <div class="tooltip-arrow"></div>`;
    } else if (attributes.MachineStatus == 'On') {
      tooltip.style.border = '1px solid #008000';
      tooltip.innerHTML = `
      <div class="d-flex align-items-start gap" style="padding: 4px; border-radius: 4px;">
        <span style="height: 5px; width: 5px; margin-top: 2px; margin-right: 5px; border-radius: 5px; background-color: #008000;"></span>
        <span class="list-yellow fw-bold" style="color: #008000; font-size: 12px; line-height: 1; cursor: pointer;"">${attributes.MachineCode || '-'}</span>
        <img class="ms-2" src="assets/images/svg/Alert.svg" alt="Alert" /> 
        <span class="ms-1 text-white " style="font-size: 12px; line-height: 1;">${alertCount}</span>
      </div>
      <div class="tooltip-arrow"></div>`;
    } else {
      tooltip.style.border = '1px solid #2079B4';
      tooltip.innerHTML = `
      <div class="d-flex align-items-start gap" style="padding: 4px; border-radius: 4px;">
        <span style="height: 5px; width: 5px; margin-top: 2px; margin-right: 5px; border-radius: 5px; background-color: #2079B4;"></span>
        <span class="list-yellow fw-bold" style="color: #2079B4; font-size: 12px; line-height: 1; cursor: pointer;"">${attributes.MachineCode || '-'}</span>
        <img class="ms-2" src="assets/images/svg/Alert.svg" alt="Alert" /> 
        <span class="ms-1 text-white" style="font-size: 12px; line-height: 1;">${alertCount}</span>
      </div>
      <div class="tooltip-arrow"></div>`;
    }

    // ✅ Append tooltip to map container
    mapContainer.appendChild(tooltip);

    // ✅ Add black bubble style
    tooltip.style.background = '#000000CC'; // semi-transparent black
    // tooltip.style.borderRadius = '8px';
    // tooltip.style.color = '#fff';
    // tooltip.style.padding = '0';
    // tooltip.style.minWidth = '106px';
    // tooltip.style.minHeight = '126px';
    // tooltip.style.textAlign = 'center';
    tooltip.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';

    // ✅ Add small arrow (below tooltip)
    const arrow = tooltip.querySelector('.tooltip-arrow') as HTMLElement;
    if (arrow) {
      arrow.style.position = 'absolute';
      arrow.style.bottom = '-6px';
      arrow.style.left = '50%';
      arrow.style.transform = 'translateX(-50%)';
      arrow.style.width = '0';
      arrow.style.height = '0';
      arrow.style.borderLeft = '12px solid transparent';
      arrow.style.borderRight = '12px solid transparent';
      arrow.style.borderTop = '12px solid rgba(24, 26, 32, 0.6)';
    }

    // ✅ Place tooltip above marker
    this.updateTooltipPositionFirst(graphic, tooltip);
    const tooltipDetails = document.getElementById('tooltipDetails') as HTMLElement;
    this.khavdaPlanComponent.view.watch('extent', () => {
      this.updateTooltipPositionFirst(graphic, tooltip);      
    });
  }

  updateTooltipPositionFirst(graphic: any, tooltip: any) {
    const screenPoint = this.khavdaPlanComponent.view.toScreen(graphic.geometry);
    tooltip.style.left = `${screenPoint.x - 45}px`;  
    tooltip.style.top = `${screenPoint.y - 55}px`;   
  }

  updateTooltipPosition(graphic: any, tooltip: any, tooltipDetails: HTMLElement) {
    const screenPoint = this.khavdaPlanComponent.view.toScreen(graphic.geometry);    
    const verticalOffset = 20;
    tooltip.style.left = `${screenPoint.x - tooltip.offsetWidth / 2}px`;
    tooltip.style.top = `${screenPoint.y - tooltip.offsetHeight - verticalOffset}px`;

    tooltipDetails.style.left = `${screenPoint.x - tooltipDetails.offsetWidth / 2}px`;
    tooltipDetails.style.top = `${screenPoint.y - tooltipDetails.offsetHeight - verticalOffset}px`;
  }

  fixedTooltipGraphic: any;
  showTooltipDetailsForGraphic(graphic: any) {
    this.activeTab = "Details";
    if (!graphic) return;

    const tooltipDetails = document.getElementById('tooltipDetails') as HTMLElement;
    if (!tooltipDetails) return;

    var clickedIOTDeviceCode: any = graphic.attributes.IOTDeviceCode || '';
    var categoryName: any = graphic.attributes.categoryName || '';

    this.getInfoOfClickedMachinaryByIOTDeviceCode(clickedIOTDeviceCode, categoryName);

    // Update the content of tooltipDetails
    const attributes = graphic.attributes;
    this.tooltipDetailsList = attributes;
    this.tooltipDetailsList["Type"] = this.selectedEquipmentCategiry_name;
    this.clickedMachineCodeMachinaryPortal = attributes.MachineCode || '';
    var IOTDeviceCode: any = this.tooltipDetailsList.IOTDeviceCode;
    const mapContainer = this.khavdaPlanComponent.view.container as HTMLElement;
    mapContainer.appendChild(tooltipDetails);
    tooltipDetails.style.position = 'absolute';
    tooltipDetails.style.display = 'block';

    this.fixedTooltipGraphic = graphic;
    this.updateTooltipPosition1(graphic, tooltipDetails);

  }

  async getInfoOfClickedMachinaryByIOTDeviceCode(IOTDeviceCode: string, categoryName: string) {

    const now = new Date();
    const toDate = now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0') + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0') + ':' +
      String(now.getSeconds()).padStart(2, '0');
    const oneMinuteBefore = new Date(now.getTime() - 60000);

    const fromDate = oneMinuteBefore.getFullYear() + '-' +
      String(oneMinuteBefore.getMonth() + 1).padStart(2, '0') + '-' +
      String(oneMinuteBefore.getDate()).padStart(2, '0') + ' ' +
      String(oneMinuteBefore.getHours()).padStart(2, '0') + ':' +
      String(oneMinuteBefore.getMinutes()).padStart(2, '0') + ':' +
      String(oneMinuteBefore.getSeconds()).padStart(2, '0');


    const pageNo = 1;
    const url = `/api/MachineProcessedData/Get?FromDate=${fromDate}&ToDate=${toDate}&pageNo=${pageNo}&IOTDeviceCode=${IOTDeviceCode}`;
    
    var response: any = await this.operationalPlatformService.get_machine_processed_data(url).toPromise();
        if (response?.StatusCode === 200 && response.Data?.length) {
          const machineData = response.Data[0];
          this.tooltipDetailsList = machineData;
      this.tooltipDetailsList["Type"] = categoryName;
    }

    var form_data: any = {
      IOTDeviceCode: IOTDeviceCode
    }
    this.operationalPlatformService.get_last_seven_days_average_info_of_iot_device(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.tooltipDetailsList["FuelConsumptionLtr"] = data.data[0].FuelConsumptionLtr;
        this.tooltipDetailsList["Productivity"] = data.data[0].Productivity;
        const utilization = data.data[0].Utilization;

        this.tooltipDetailsList["Utilization"] =
        !isNaN(Number(utilization))
          ? Number(utilization).toFixed(2) + ' %'
          : '-';
        this.tooltipDetailsList["TotalDistance"] = data.data[0].TotalDistance;
      }
      }, (error: any) => {
        this.toastService.show('Error', 'Something Went Wrong', 'error');
      });

  }

  updateTooltipPosition1(graphic: any, tooltipDetails: any) {
    const screenPoint = this.khavdaPlanComponent.view.toScreen(graphic.geometry);
    const verticalOffset = 20;
    tooltipDetails.dataset.fixedLeft =
      `${screenPoint.x - tooltipDetails.offsetWidth / 2 }`;
    tooltipDetails.dataset.fixedTop =
      `${screenPoint.y - tooltipDetails.offsetHeight - verticalOffset}`;

    tooltipDetails.style.left = tooltipDetails.dataset.fixedLeft + 'px';
    tooltipDetails.style.top = tooltipDetails.dataset.fixedTop + 'px';
    // tooltipDetails.style.left = (parseInt(tooltipDetails.dataset.fixedLeft, 10) + 45) + 'px';
    // tooltipDetails.style.top = (parseInt(tooltipDetails.dataset.fixedLeft, 10) - 50) + 'px';
  }


  resizeCharts() {
    if (this.chartUtilization) this.chartUtilization.resize();
    if (this.chartProductivity) this.chartProductivity.resize();
    if (this.chartConsumed) this.chartConsumed.resize();
    if (this.chartDistance) this.chartDistance.resize();

  }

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

  public machineUtilizationChartData: any = null;
  public machineSelectedDateUtilizationChartData: any = null;
  public machineFuelChartData: any = null;
  public machineSelectedDateFuelChartData: any = null;
  public machineProductivityChartData: any = null;
  public machineSelectedDateProductivityChartData: any = null;
  public machineDistanceTravelledChartData: any = null;
  public machineSelectedDateDistanceTravelledChartData: any = null;
  last7_utilization: number;
  last7_productivity: number;
  last7_fuelConsumption: number;
  last7_totalDistance: number;

  current_utilization: number;
  current_productivity: number;
  current_fuelConsumption: number;
  current_totalDistance: number;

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
        axisLabel: { color: '#fff', rotate: 40 },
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
            axisLabel: { color: '#fff', rotate: 40 },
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
        axisLabel: { color: '#fff', rotate: 40 },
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
            axisLabel: { color: '#fff', rotate: 40 },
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

  leftslidebox: boolean = false;
  isMachinaryData: boolean = true;
  slideNewlefttoggle() {
    this.leftslidebox = !this.leftslidebox;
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

  usedColors = new Set<string>();

  getRandomColor() {
    let color: string;
    do {
      color = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    } while (this.usedColors.has(color));

    this.usedColors.add(color);
    return color;
  }

  initNewUtilizationChart(): void {
    const dayData = this.machineSelectedDateUtilizationChartData.DayData;
    const backBtn = document.getElementById('utilizationBackBtn') as HTMLButtonElement;

    const xAxisMachineCodes = dayData.map(d => d.EquipmentCategoryName);

    const seriesData = dayData.map(d => d.utilization);


    const chartDom = document.getElementById('newUtilizationChart')!;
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
        axisLabel: { color: '#fff', rotate: 40 },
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
            axisLabel: { color: '#fff', rotate: 40 },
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
        axisLabel: { color: '#fff', rotate: 40 },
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
  chartUtilization!: echarts.ECharts;
  chartProductivity!: echarts.ECharts;
  chartConsumed!: echarts.ECharts;
  chartDistance!: echarts.ECharts;
  isexpandchart: boolean = false;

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
            axisLabel: { color: '#fff', rotate: 40 },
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


  getCategoryIcon(categoryName: string): string {
    if (!categoryName) return 'fa-question-circle'; // default icon if missing  
    const name = categoryName;
    const iconMap: { [key: string]: string } = {
      'BackhoeLoader': 'fa-x-backhoe-loader',
      'Crane': 'fa-x-crane',
      'DieselBowser': 'fa-x-trailer',
      'Excavator': 'fa-x-excavator',
      'Farana': 'fa-circle',
      'Genset': 'fa-industry',
      'Grader': 'fa-road',
      'Hydra': 'fa-x-hydra',
      'SelfLoadingMixer': 'fa-x-self-loading-mixer',
      'ServiceVan': 'fa-truck',
      'StoneCrusher': 'fa-truck',
      'Tipper': 'fa-x-tipper',
      'Tractor': 'fa-truck',
      'Trailer': 'fa-x-trailer',
      'Truck': 'fa-truck',
      'WaterTanker': 'fa-x-water-tanker',
    };
    return iconMap[name] || 'fa-question-circle';
  }

  generateMachineryTokenAndRetry(){
    this.operationalPlatformService.generateMachinaryToken().subscribe({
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
  
  isMachineryPortal = false;
  @Output() portalToggled = new EventEmitter<boolean>();

  toggleMachinery() {
    this.isMachineryPortal = !this.isMachineryPortal;
    this.portalToggled.emit(this.isMachineryPortal);
  }
  
  machineLayer: any;
  machineGraphics: any[] = [];
  // async initMachineLayer() {
  //   const [FeatureLayer] = await loadModules([
  //     'esri/layers/FeatureLayer'
  //   ]);
  
  //   this.machineLayer = new FeatureLayer({
  //     source: [],
  //     objectIdField: "ObjectID",
  //     geometryType: "point",
  //     spatialReference: { wkid: 4326 },
  //     outFields: ["*"],
  
  //     fields: [
  //       { name: "ObjectID", type: "oid" },
  //       { name: "MachineID", type: "integer" },
  //       { name: "MachineCode", type: "string" },
  //       { name: "IOTDeviceCode", type: "string" },
  //       { name: "MachineStatus", type: "string" }
  //     ],
  
  //     featureReduction: {
  //       type: "cluster",
  //       clusterRadius: "80px",
  //       labelingInfo: [
  //         {
  //           where: "cluster_count > 1",
  //           labelPlacement: "center-center",
  //           labelExpressionInfo: {
  //             expression: "Text($feature.cluster_count, '#,###')"
  //           },
  //           symbol: {
  //             type: "text",
  //             color: "white",
  //             font: {
  //               size: 14,
  //               weight: "bold"
  //             },
  //             haloColor: "transparent",
  //             haloSize: 0
  //           }
  //         },
  //         {
  //           where: "cluster_count = 1",
  //           labelPlacement: "below-center",
  //           labelExpressionInfo: {
  //             expression: `
  //               IIF(
  //                 HasKey($feature, 'MachineCode'),
  //                 $feature.MachineCode,
  //                 ''
  //               )
  //             `
  //           },
  //           symbol: {
  //             type: "text",
  //             color: "white",
  //             backgroundColor: "#22c55e",
  //             borderLineColor: "#16a34a",
  //             borderLineSize: 1,
  //             font: { size: 12, weight: "bold" },
  //             yoffset: 18
  //           }
  //         }
  //       ]
  //     },
  
  //     // ✅ RENDERER MUST BE HERE
  //     renderer: {
  //       type: "unique-value",
  //       field: "MachineStatus",
  //       uniqueValueInfos: [
  //         {
  //           value: "On",
  //           symbol: {
  //             type: "simple-marker",
  //             color: "#22c55e",
  //             size: 12
  //           }
  //         },
  //         {
  //           value: "Idle",
  //           symbol: {
  //             type: "simple-marker",
  //             color: "#eab308",
  //             size: 12
  //           }
  //         },
  //         {
  //           value: "Off",
  //           symbol: {
  //             type: "simple-marker",
  //             color: "#ef4444",
  //             size: 12
  //           }
  //         }
  //       ]
  //     }
  //   });
  
  //   this.khavdaPlanComponent.view.map.add(this.machineLayer);
  // }

  async initMachineLayer() {
    const baseHref = this.document.getElementsByTagName('base')[0].href;
    const clusterIconUrl = `${baseHref}assets/images/svg/Cluster.svg`;

    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);
  
    this.machineLayer = new FeatureLayer({
      source: [],
      objectIdField: "ObjectID",
      geometryType: "point",
      spatialReference: { wkid: 4326 },
      outFields: ["*"],
      fields: [
        { name: "ObjectID", type: "oid" },
        { name: "MachineID", type: "integer" },
        { name: "MachineCode", type: "string" },
        { name: "IOTDeviceCode", type: "string" },
        { name: "MachineStatus", type: "string" },
        { name: "categoryName", type: "string" },
        { name: "iconKey", type: "string" } // ✅ Add this field
      ],
      renderer: this.buildIconRenderer(), // ✅ Dynamic renderer
      featureReduction: {
        type: "cluster",
        clusterRadius: "80px",
        clusterMinSize: "50px",  // Add this: fixed min size
        clusterMaxSize: "50px",  // Add this: fixed max size (same as min for no variation)
        symbol: {
          type: "picture-marker",
          url: clusterIconUrl, // 👈 your SVG
          width: "36px",
          height: "36px"
        },
        labelingInfo: [
          {
            where: "cluster_count > 1",
            labelPlacement: "center-center",
            labelExpressionInfo: {
              expression: "Text($feature.cluster_count, '#,###')"
            },
            symbol: {
              type: "text",
              color: "white",
              font: { size: 14, weight: "bold" }
            }
          },
          {
            where: "cluster_count = 1",
            labelPlacement: "below-center",
            labelExpressionInfo: {
              expression: `IIF(HasKey($feature, 'MachineCode'), $feature.MachineCode, '')`
            },
            symbol: {
              type: "text",
              color: "white",
              backgroundColor: "#22c55e",
              borderLineColor: "#16a34a",
              borderLineSize: 1,
              font: { size: 12, weight: "bold" },
              yoffset: 18
            }
          }
        ]
      }
    });
  
    this.khavdaPlanComponent.view.map.add(this.machineLayer);
  }

  // buildIconRenderer(): any {
  //   const categories = [
  //     'BackhoeLoader', 'Crane', 'DieselBowser', 'Excavator',
  //     'Farana', 'Genset', 'Grader', 'Hydra',
  //     'SelfLoadingMixer', 'ServiceVan', 'StoneCrusher', 'Tipper',
  //     'Tractor', 'Trailer', 'Truck', 'WaterTanker'
  //   ];
  //   const statuses = ['On', 'Idle', 'Off'];
  //   const alertStates = [true, false];
  
  //   const uniqueValueInfos: any[] = [];
  
  //   for (const cat of categories) {
  //     for (const status of statuses) {
  //       for (const alert of alertStates) {
          
  //             // Normalize category name (remove spaces, handle special characters if needed)
  //   // Determine status suffix based on machine status
  //   var statusSuffix = '';
  //   if (status == 'On') {
  //     statusSuffix = '_Online';
  //   } else if (status == 'Off') {
  //     statusSuffix = '_Offline';
  //   } else if (status == 'Idle') {
  //     statusSuffix = '_Idle';
  //   }
  //   var alertSuffix: any = "_Alert";
  //   if(alert){
  //     alertSuffix = '_Alert';
  //   }
  //   // Construct the icon path
  //   const baseHref = this.document.getElementsByTagName('base')[0].href;
    

  //         //const iconUrl = this.getIconPath(cat, status, alert); // ✅ reuse existing method
  //         const iconUrl = `${baseHref}assets/images/svg/Vehicle-Icons/${cat}/${cat}${statusSuffix}${alertSuffix}.svg`;
  //         const key = `${cat}/${cat}${statusSuffix}${alertSuffix}`;

  //         uniqueValueInfos.push({
  //           value: key,
  //           symbol: {
  //             type: "picture-marker",
  //             url: iconUrl,
  //             width: "32px",
  //             height: "32px"
  //           }
  //         });
  //       }
  //     }
  //   }
  
  //   return {
  //     type: "unique-value",
  //     field: "iconKey",
  //     uniqueValueInfos: uniqueValueInfos,
  //     defaultSymbol: {
  //       type: "simple-marker",
  //       color: "#999999",
  //       size: 12
  //     }
  //   };
  // }

  svgIconRendereArray: any[]= [];

  buildIconRenderer(): any {
    const categories = [
      'BackhoeLoader', 'Crane', 'DieselBowser', 'Excavator',
      'Farana', 'Genset', 'Grader', 'Hydra',
      'SelfLoadingMixer', 'ServiceVan', 'StoneCrusher', 'Tipper',
      'Tractor', 'Trailer', 'Truck', 'WaterTanker'
    ];
    const statuses = ['On', 'Idle', 'Off'];
    const alertStates = [true, false];
  
    const uniqueValueInfos: any[] = [];
    const baseHref = this.document.getElementsByTagName('base')[0].href;
  
    for (const cat of categories) {
      for (const status of statuses) {
        for (const alert of alertStates) {
          
          // Determine status suffix
          let statusSuffix = '';
          if (status === 'On') {
            statusSuffix = '_Online';
          } else if (status === 'Off') {
            statusSuffix = '_Offline';
          } else if (status === 'Idle') {
            statusSuffix = '_Idle';
          }
          
          const alertSuffix = alert ? '_Alert' : '';
          
          // ✅ Use simple key format (not URL)
          const key = `${cat}/${cat}${statusSuffix}${alertSuffix}`;
          
          // ✅ Construct full URL for the icon
          const iconUrl = `${baseHref}assets/images/svg/Vehicle-Icons/${cat}/${cat}${statusSuffix}${alertSuffix}.svg`;
  
          uniqueValueInfos.push({
            value: key, // Simple key
            symbol: {
              type: "picture-marker",
              url: iconUrl, // Full URL
              width: "32px",
              height: "32px"
            }
          });
        }
      }
    }

    return {
      type: "unique-value",
      field: "iconKey", // Match with field name
      uniqueValueInfos: uniqueValueInfos,
      defaultSymbol: {
        type: "simple-marker",
        color: "#999999",
        size: 12
      }
    };
  }

  zoomToClickedMachineryVehicle(IOTDeviceCodeftn: any, equipCategoryName: any, categoryName: any) {

    if (this.checkedEquipmentCategory[categoryName]) {

      var url: any =
      '/api/MachineDataUpdate/GetAll?siteName=AGEL Khavda Solar Site&pageNo=1&equipmentCategoryName=' +
      equipCategoryName;
    
    this.operationalPlatformService.get_live_machine_data_update(url).subscribe((data: any) => {    
      const result = data.Data.find((item: any) =>
        String(item?.IOTDeviceCode ?? '')
          .trim()
          .toLowerCase() ===
        String(IOTDeviceCodeftn ?? '')
          .trim()
          .toLowerCase()
      );
  
        if (result) {
          const longitude = Number(result.Longitude);
          const latitude = Number(result.Latitude);    
          if (!isNaN(longitude) && !isNaN(latitude)) {
            this.khavdaPlanComponent.view.goTo(
              {
                center: [longitude, latitude],
                zoom: 20
              },
              {
                duration: 3000,
                easing: "ease-in-out"
              }
            );
          } else {
            this.toastService.show("Info", "No vehicle details found.", "info");
          }
        } else {
          this.toastService.show("Info", "No vehicle details found.", "info");
        }
      });
    }
    else{
      this.toastService.show("Info", "Please enable the equipment category from the filter first to locate this vehicle on the map.", "info");
    }

  }

}
