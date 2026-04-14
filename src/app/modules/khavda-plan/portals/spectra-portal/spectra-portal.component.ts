import { Component, Inject, OnInit, EventEmitter, Output } from '@angular/core';
import { loadModules } from 'esri-loader';
import { firstValueFrom } from 'rxjs';
import { KhavdaPlanComponent } from '../../khavda-plan.component';
import { ToastService } from '../../../../common/services/toast.service';
import { DOCUMENT } from '@angular/common';
import { OperationalPlatformService } from '../../../../common/services/operational-platform.service';

@Component({
  selector: 'app-spectra-portal',
  templateUrl: './spectra-portal.component.html',
  styleUrl: './spectra-portal.component.scss'
})
export class SpectraPortalComponent implements OnInit {

  constructor(
    private operationalPlatformService: OperationalPlatformService,
    public khavdaPlanComponent: KhavdaPlanComponent,
    public toastService: ToastService,
    @Inject(DOCUMENT) private document: Document
  ) { }

  isSpectraSite = false;
  @Output() portalSpectraToggled = new EventEmitter<boolean>();

  spectra_info_key_value: any[] = [];
  spectraStatus: any = "";
  activeTab = 'assetInfo';
  public spectraGraphicsLayer: any;
  public spectraFixedTooltipGraphic: any;

  // Static KPI Properties
  totalSpectra: number = 5000;
  blockCount: number = 2000;
  invertorCount: number = 1000;
  robotCount: number = 2000;
  acCount: number = 1500;

  ngOnInit() {
    // Initialize component
    this.getSpectraData();
  }

  async getSpectraData() {
    try {
      // Calculate last 2 months date range
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 2);

      // Format dates as YYYY-MM-DD
      const start_date = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`;
      const end_date = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;

      const dateParams = `?start_date=${start_date}&end_date=${end_date}`;

      // Call all 3 APIs in parallel
      const [blockData, inverterData, robotData] = await Promise.all([
        firstValueFrom(this.operationalPlatformService.get_drone_survey_data(`/api/block_progress${dateParams}`)),
        firstValueFrom(this.operationalPlatformService.get_drone_survey_data(`/api/inverter_progress${dateParams}`)),
        firstValueFrom(this.operationalPlatformService.get_drone_survey_data(`/api/robot_progress${dateParams}`))
      ]);

      const lastBlockDate = blockData.rows[blockData.rows.length - 1]?.report_date || 'N/A';

      const lastDateBlockData = blockData.rows.filter(
        (item: any) => item.report_date === lastBlockDate
      );

      const uniqueBlockCount = new Set(
        lastDateBlockData.map((item: any) => item.block_name)
      ).size;

      this.blockCount = uniqueBlockCount;
      this.invertorCount = inverterData.rows[inverterData.rows.length - 1]?.total_inverters || 0;
      this.robotCount = robotData.rows[robotData.rows.length - 1]?.total_robots || 0;
      this.acCount = uniqueBlockCount; 

      this.totalSpectra = this.blockCount + this.invertorCount + this.robotCount + this.acCount;

      console.log('Spectra Block Progress Data:', blockData);
      console.log('Spectra Inverter Progress Data:', inverterData);
      console.log('Spectra Robot Progress Data:', robotData);
      console.log('Date Range:', { start_date, end_date });

    } catch (error) {
      console.error('Error fetching Spectra data:', error);
    }
  }

  toggleSpectra() {
    this.isSpectraSite = !this.isSpectraSite;
    this.portalSpectraToggled.emit(this.isSpectraSite);
  }

  clearSpectraGraphicsLayer() {
    if (this.spectraGraphicsLayer) {
      this.spectraGraphicsLayer.removeAll();
    }
    this.spectra_info_key_value = [];
  }

  toggelSpectraTooltipPortal() {
    const tooltipDetails = document.getElementById('spectraTooltipDetails') as HTMLElement;
    if (tooltipDetails) {
      tooltipDetails.style.display = 'none';
    }
    this.spectraFixedTooltipGraphic = undefined;
  }

  spectraClick(response: any, event: any) {
    // Handle spectra site click
    this.spectra_info_key_value = [];
    const clickedGraphicAttributes = response.graphic.attributes;

    for (let i = 0; i < Object.keys(clickedGraphicAttributes).length; i++) {
      const keys: any = Object.keys(clickedGraphicAttributes)[i];
      const values: any = clickedGraphicAttributes[keys];
      const formattedKey = keys.replace(/_/g, ' ');

      this.spectra_info_key_value.push({ key: formattedKey, value: values });
    }

    this.spectraFixedTooltipGraphic = response.graphic;
    this.updateSpectraTooltipPositionFromGraphic(this.spectraFixedTooltipGraphic);
  }

  updateSpectraTooltipPositionFromGraphic(tooltip: any) {
    try {
      const tooltipDetails = document.getElementById('spectraTooltipDetails') as HTMLElement;
      if (!tooltipDetails || !tooltip) return;

      const geometry = tooltip.geometry;
      if (!geometry) return;

      const screenPoint = this.khavdaPlanComponent.view.toScreen(geometry);
      tooltipDetails.style.display = 'block';
      tooltipDetails.style.left = `${screenPoint.x}px`;
      tooltipDetails.style.top = `${screenPoint.y - 50}px`;
    } catch (error) {
      console.error('Error updating tooltip position:', error);
    }
  }
}
