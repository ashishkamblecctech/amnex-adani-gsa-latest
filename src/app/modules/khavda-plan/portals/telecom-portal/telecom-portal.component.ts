import { Component, Inject, OnInit, EventEmitter, Output } from '@angular/core';
import { loadModules } from 'esri-loader';
import { firstValueFrom } from 'rxjs';
import { KhavdaPlanComponent } from '../../khavda-plan.component';
import { ToastService } from '../../../../common/services/toast.service';
import { DOCUMENT } from '@angular/common';
import { OperationalPlatformService } from '../../../../common/services/operational-platform.service';

@Component({
  selector: 'app-telecom-portal',
  templateUrl: './telecom-portal.component.html',
  styleUrl: './telecom-portal.component.scss'
})
export class TelecomPortalComponent {

  constructor(
      private operationalPlatformService: OperationalPlatformService,
      public khavdaPlanComponent: KhavdaPlanComponent,
      public toastService: ToastService,
      @Inject(DOCUMENT) private document: Document
    ) {}
  
    public tower_list: any[] = [];
    public master_planning_boundary_geojson: any;
    public towerGraphicsLayer: any;
    public onlineTowers: number = 0;
    public offlineTowers: number = 0;
    public activeTowerStatusFilter: any = null;
    public towerStatusList: any[] = [];
    public lastUpdatedTowerDateTime: any = Date.now();
  
    async generateTelecomPortalToken() {
      await this.operationalPlatformService.generateExternalTelecomToken().subscribe((res: any) => { });
    }
  
    async fetchMasterPlannningBoundaryGeoJSON() {
      this.operationalPlatformService.get_master_planning_boundary_geojson().subscribe(async (data: any) => {
        this.master_planning_boundary_geojson = data;
        await this.getTowerData();
      });
    }
  
    async getTowerData() {
      this.tower_list = [];
      const page1 = { hardwareId: '', equipmentCode: '', pageNo: 1 };
      try {
        const res1: any = await firstValueFrom(
          this.operationalPlatformService.get_telecom_tower_data(page1)
        );
        this.tower_list.push(...res1);
        //console.log('Telecom Tower Data Length:', this.tower_list.length);
        await this.addTowerGraphics();
      } catch (error) {
        this.toastService.show("Error", "Please Try again", "error");
      }
    }
  
    async addTowerGraphics() {
      const [
        GraphicsLayer,
        Graphic,
        Point,
        Polygon,
        SpatialReference,
        geometryEngine,
        projection,
        PictureMarkerSymbol
      ] = await loadModules([
        'esri/layers/GraphicsLayer',
        'esri/Graphic',
        'esri/geometry/Point',
        'esri/geometry/Polygon',
        'esri/geometry/SpatialReference',
        'esri/geometry/geometryEngine',
        'esri/geometry/projection',
        'esri/symbols/PictureMarkerSymbol',
      ]);
  
      if (this.towerGraphicsLayer) {
        this.khavdaPlanComponent.map.remove(this.towerGraphicsLayer);
        this.towerGraphicsLayer = null;
      }
  
      // ✅ Create new layer and STORE it
      this.towerGraphicsLayer = new GraphicsLayer({
        id: 'telecom-tower-layer'
      });
  
      this.khavdaPlanComponent.map.add(this.towerGraphicsLayer);
  
  
      const wgs84 = new SpatialReference({ wkid: 4326 });
      const webMercator = new SpatialReference({ wkid: 102100 });
      const masterPolygon4326 = new Polygon({
        rings: this.master_planning_boundary_geojson.features[0].geometry.coordinates,
        spatialReference: wgs84
      });
  
      const masterPolygon102100 = projection.project(
        masterPolygon4326,
        webMercator
      );
  
      this.clearTowerGraphicsLayer();
      let onlineTowersCount = 0;
      let offlineTowersCount = 0;
  
      this.tower_list.forEach(t => {
        const lat = Number(t.updatedData.Latitude);
        const lon = Number(t.updatedData.Longitude);
        const data: any = {};
  
        if (isNaN(lat) || isNaN(lon)) {
          return null;
        }
  
        const point = new Point({
          longitude: lon,
          latitude: lat,
          spatialReference: { wkid: 102100 }
        });
  
        const baseHref = this.document.getElementsByTagName('base')[0].href;
        let iconPath = `${baseHref}/assets/images/svg/Telecom/Telecom_Offline.svg`
  
        if (t.updatedData.Equip_status == 'Operating') {
          iconPath = `${baseHref}assets/images/svg/Telecom/Telecom_Online.svg`
          onlineTowersCount++;
        } else {
          iconPath = `${baseHref}/assets/images/svg/Telecom/Telecom_Offline.svg`
          offlineTowersCount++;
        }
  
        const markerSymbol = new PictureMarkerSymbol({
          url: iconPath,
          width: '32px',
          height: '32px'
        });
  
        const graphic = new Graphic({
          geometry: point,
          symbol: markerSymbol,
          attributes: {
            Name: t.equipmentCode,
            HWID: t.updatedData.HWID,
            Equip_status: t.updatedData.Equip_status,
            Power_Source: t.updatedData.Power_Source
          },
        });
  
        // this.view.graphics.add(graphic);
  
        this.towerGraphicsLayer.add(graphic);
        let statusClass = 'green-dot';
        if (t.updatedData.Power_Source === 'Grid') {
          statusClass = 'text-info green-dot';
        } else if (t.updatedData.Power_Source === 'On Battery') {
          statusClass = 'text-warning green-dot';
        } else {
          statusClass = 'green-dot';
        }
  
        const arrPowerSource = t.updatedData.Power_Source.split('+');
        let DGStattus = false;
        let BatteryStatus = false;
        let SolarStatus = false;
        let EBStatus = false;
  
        arrPowerSource.forEach(type => {
          if (type.trim() === 'DG') {
            DGStattus = true;
          } else if (type.trim() === 'Battery') {
            BatteryStatus = true;
          } else if (type.trim() === 'Solar') {
            SolarStatus = true;
          } else if (type.trim() === 'EB') {
            EBStatus = true;
          }
        });
  
        this.towerStatusList.push({
          hwid: t.updatedData.HWID,
          name: t.equipmentCode,
          powerSource: t.updatedData.Power_Source,
          cssClass: statusClass,
          DGStatus: DGStattus,
          BatteryStatus: BatteryStatus,
          SolarStatus: SolarStatus,
          EBStatus: EBStatus,
        });
  
      });
  
      this.onlineTowers = onlineTowersCount;
      this.offlineTowers = offlineTowersCount;
      console.log('Towers:', this.towerStatusList);
    }
  
    clearTowerGraphicsLayer() {
      if (this.towerGraphicsLayer) {
        this.towerGraphicsLayer.removeAll();
      }
      this.towerStatusList = [];
    }
  
    filterTowerStatus(status: any) {
      const selectedStatus = status.toLowerCase();
      // If the same status is clicked again → reset filter (show all)
      if (this.activeTowerStatusFilter === selectedStatus) {
        this.activeTowerStatusFilter = null;
      } else {
        this.activeTowerStatusFilter = selectedStatus;
      }
      const allGraphics = this.towerGraphicsLayer.graphics.items;
      allGraphics.forEach((graphic: any) => {
        const machineStatus = (graphic.attributes['Equip_status'] || '').toLowerCase();
        let shouldShow = true;
  
        // Apply filter only if one is active
        if (this.activeTowerStatusFilter) {
          switch (this.activeTowerStatusFilter) {
            case 'operating':
              shouldShow = machineStatus === 'operating';
              break;
            case 'non-operating':
              shouldShow = machineStatus === 'non-operating';
              break;
            default:
              shouldShow = true;
          }
        }
        graphic.visible = shouldShow;
      });
  
    }

  telecomFixedTooltipGraphic: any;
  activetelecomClickMapPoint: any;
  telecome_info_key_value: any[] = [];
  telecomStatus: any = "";
  activeTab = 'assetInfo';

  public telecomClick(response: any, event: any) {
    this.activeTab = 'assetInfo';
    this.telecome_info_key_value = [];
    const tooltipDetails = document.getElementById('telecomTooltipDetails') as HTMLElement;
    tooltipDetails.style.display = 'none';
    if (!tooltipDetails) return;
    tooltipDetails.style.display = 'block';
    this.telecomFixedTooltipGraphic = response.results[0].graphic;
    this.activetelecomClickMapPoint = event.mapPoint;
    this.updateTelecomTooltipPositionFromGraphic(tooltipDetails);
    var clickedGraphicAttributes: any = response.results[0].graphic.attributes;
    for (var i = 0; i < Object.keys(clickedGraphicAttributes).length; i++) {
      var keys: any = Object.keys(clickedGraphicAttributes)[i];
      var values: any = clickedGraphicAttributes[keys];
      var formattedKey = keys.replace(/_/g, ' ');

      if(keys == "Power_Source"){
        values = values.replace("EB" , "Electricity Board");
      }

      if (clickedGraphicAttributes["Equip_status"] == "Non-Operating") {
        this.telecomStatus = "Off"
      }
      else {
        this.telecomStatus = "On"
      }
      this.telecome_info_key_value.push({ key: formattedKey, value: values });
    }
    this.khavdaPlanComponent.view.watch('extent', (event: any) => {
      if (this.telecomFixedTooltipGraphic) {
        if (event) {
          this.updateTelecomTooltipPositionFromGraphic(tooltipDetails);
        }
      }
    });
  }

  updateTelecomTooltipPositionFromGraphic(tooltip: any) {
    if (!this.activetelecomClickMapPoint && !this.telecomFixedTooltipGraphic) return;
    const screenPoint = this.khavdaPlanComponent.view.toScreen(this.activetelecomClickMapPoint);
    const rect = tooltip.parentElement.getBoundingClientRect();
    tooltip.style.left = (screenPoint.x - rect.left + 10) + 'px';
    tooltip.style.top  = (screenPoint.y - rect.top + 10) + 'px';
    tooltip.style.display = "block";
  }

  toggelTelecomTooltilPortal() {
    const tooltipDetails = document.getElementById('telecomTooltipDetails') as HTMLElement;
    tooltipDetails!.style.display = 'none';
    this.telecomFixedTooltipGraphic = undefined;
  }


    isTelecomeTower = false;
    @Output() portalTelecomeToggled = new EventEmitter<boolean>();
    
    toggleTelecome() {
      this.isTelecomeTower = !this.isTelecomeTower;
      this.portalTelecomeToggled.emit(this.isTelecomeTower);
    }

    onTowerNameClick(towerName: string) {
      const graphic = this.towerGraphicsLayer.graphics.items.find((g: any) => g.attributes.Name === towerName);
      if (graphic) {
        const point = graphic.geometry;
        this.khavdaPlanComponent.view.goTo(
          {
            target: point,
            zoom: 18
          },
          {
            duration: 2000,
            easing: "ease-in-out"
          }
        );
      }
    }
}
