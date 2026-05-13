
import {
  Component,
  ElementRef,
  OnInit,
  HostListener,
  ViewChild,
  AfterViewInit,
  Renderer2,
  ChangeDetectorRef,
  OnDestroy,
} from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { NgModule } from '@angular/core';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MenuData } from './menu-data';
import { UnderGroundUtilityGeoJson_7 } from './underground-utility-data';
import { UnderGroundUtilityGeoJson_199 } from './underground-utility-data';
import { assetSearchOptions } from './asset-search-menu'
import { LegendJson } from './legend-data';
import { powerToolLegend } from './legend-data';
import { MapType } from './map-types';
import { DevelopmentService } from '../../common/services/development.service';
import { LoginService } from '../../common/services/login.service';
import { ProjectPlanService } from '../../common/services/project-plan.service';
import { environment } from '../../../environments/environment';
import { PlatformService } from '../../common/services/platform.service';
import { loadModules } from 'esri-loader';
import esri = __esri;
import { ToastService } from '../../common/services/toast.service';
import * as XLSX from 'xlsx';
import { CommonService } from '../../common/services/common.service';
import { HttpParams } from '@angular/common/http';
import { DashboardService } from '../../common/services/dashboard.service';
import { KhavdaPlanService } from '../../common/services/khavda-plan.service';
import { saveAs } from 'file-saver';
import {
  DataStateChangeEvent,
  GridComponent,
  GridDataResult,
  PageChangeEvent,
} from '@progress/kendo-angular-grid';
import * as toGeoJSON from 'togeojson';
import { FilterPipe } from 'ngx-filter-pipe';
import { AuthService } from '../../guards/auth.service';
import { AdminService } from '../../common/services/admin.service';
import { WorkspaceService1 } from '../../common/services/workspace1.service';
import { PerformanceDashboardService } from '../../common/services/performance-dashboard.service';
import { LoaderService } from '../../common/services/loader';
import * as JSZip from 'jszip';
import { Subscription, firstValueFrom } from 'rxjs';
import * as echarts from 'echarts';
import { FileUploadComponent } from '../../common/components/file-upload/file-upload.component';
import { ArcgisAuthenticationService } from '../../common/services/arcgis-authentication.service';
import { TelecomPortalComponent } from './portals/telecom-portal/telecom-portal.component';
import { MachineryPortalComponent } from './portals/machinery-portal/machinery-portal.component';
import { MachineryOperationalDashboardComponent } from './operational-dashboard/machinery-operational-dashboard/machinery-operational-dashboard.component';
import { EnergyPortalComponent } from './portals/energy-portal/energy-portal.component';
import { EnergyOperationalDashboardComponent } from './operational-dashboard/energy-operational-dashboard/energy-operational-dashboard.component';
import { OperationalPlatformService } from '../../common/services/operational-platform.service';
import { of, Observable } from 'rxjs';
import { layer } from 'esri/views/3d/support/LayerPerformanceInfo';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import {
  KhavdaAction,
  KhavdaLayerRef,
  KhavdaLlmService,
} from '../../common/services/khavda-llm.service';
import { FleetxPortalComponent } from './portals/fleetx-portal/fleetx-portal.component';
import { SpectraPortalComponent } from './portals/spectra-portal/spectra-portal.component';
import { SpectraOperationalDashboardComponent } from './operational-dashboard/spectra-operational-dashboard/spectra-operational-dashboard.component';

declare const bootstrap: any;

interface Bookmark {
  name: string;
  image: string;
  startDate: string;
  endDate: string;
}
@Component({
  selector: 'app-project-plan',
  templateUrl: './khavda-plan.component.html',
  styleUrl: './khavda-plan.component.scss',
  animations: [
    trigger('menuState', [
      state(
        'open',
        style({
          transform: 'translateX(100%) translateY(-100%)',
          opacity: 1,
        })
      ),
      state(
        'closed',
        style({
          transform: 'translateX(0) translateY(0)',
          opacity: 0.9,
        })
      ),
      transition('open <=> closed', [animate('300ms ease-in-out')]),
    ]),
    trigger('itemState', [
      state(
        'visible',
        style({
          opacity: 1,
          transform: 'scale(1) translateX(0%)',
          marginLeft: 0,
        })
      ),
      state(
        'hidden',
        style({
          opacity: 0.5,
          transform: 'scale(0) translateX(-100%)',
          marginLeft: -15,
          width: 0,
        })
      ),
      transition('hidden => visible', [
        animate('200ms ease-in'), // Delayed start for a smoother appearance
      ]),
      transition('visible => hidden', [
        animate('300ms ease-out'), // Quicker disappearance for a snappy feel
      ]),
    ]),
  ],
})
export class KhavdaPlanComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('import_kml_attachment', { static: false })
  import_kml_attachment: ElementRef;

  @ViewChild('fileUploadJpg', { static: false }) fileUploadJpg: FileUploadComponent;
  @ViewChild('import_kml_attachment_import', { static: false }) import_kml_attachment_import: FileUploadComponent;

  @ViewChild('proximity_by_polygon_attachment', { static: false }) proximity_by_polygon_attachment: FileUploadComponent;
  @ViewChild('corridor_attachment', { static: false }) corridor_attachment: FileUploadComponent;
  @ViewChild('coordinate_search_excel_attachment', { static: false }) coordinate_search_excel_attachment: FileUploadComponent;
  @ViewChild('spatial_analysis_attachment', { static: false }) spatial_analysis_attachment: FileUploadComponent;
  @ViewChild('telecomChild') telecomChild!: TelecomPortalComponent;
  @ViewChild('machineryChild') machineryChild!: MachineryPortalComponent;
  @ViewChild('energyChild') energyChild!: EnergyPortalComponent;
  @ViewChild('fleetxChild') fleetxChild!: FleetxPortalComponent;
  @ViewChild('machineryOperationalDashboardComponent') machineryOperationalDashboardComponent!: MachineryOperationalDashboardComponent;
  @ViewChild('energyOperationalDashboardComponent') energyOperationalDashboardComponent!: EnergyOperationalDashboardComponent;
  @ViewChild('spectraOperationalDashboardComponent') spectraOperationalDashboardComponent!: SpectraOperationalDashboardComponent;


  menuItems = MenuData;
  mapTypes = MapType;
  ismapTypesVisible = true;
  searchQuery: string[] = [];
  filteredCategories: any[] = [];
  selectedLayerList: any = [];
  active_ortho_image: any[] = [];
  orthoToggle: boolean = false; // Default Off

  businesses = [];
  projects = [];
  addProjectForm: FormGroup;
  addBookmarkForm: FormGroup;
  drawingColour: FormGroup;
  importkmlForm: FormGroup;
  importJPGForm: FormGroup;
  show_userName: any;
  businesses_access = [];
  project_access = [];

  latitude;
  longitude;
  cur_project_name = '';
  feedback_img: any;
  feature_table_arr = [];
  kml_file_name: any;
  bookmarks: Bookmark[] = [];
  utility_layer: any;
  utility_layer_click: boolean = false;
  isLoadedTbl: boolean = false;
  bookmark_id;
  fieldAliasMap = {};
  leftslidebox: boolean = false;
  filterform: boolean = true;
  plotwiseFilterOpen = false;

  //Esri Map
  public map: esri.Map | undefined;
  private mapViewProperties: esri.MapViewProperties | undefined;
  public view: any;
  private basemap: string = 'satellite';
  //private basemap: string = 'google-hybrid';
  token: string = '';
  private center: Array<number> = [76.996546, 8.37339];
  private zoom: number = 16.5; //16.5
  private minZoom: number = 3; // 3
  private maxZoom: number = 25;
  measurement: any;
  private sketchVM: any;
  private sketchVM_angle: any;
  private graphicsLayer: any;
  private currentGraphic: any = false;
  private drawActive: boolean = false;
  private reshapeActive: boolean = false;
  private transformActive: boolean = false;
  opts_feature: any = {
    include: [],
  };

  //Overview Map
  private mapOverView: esri.Map | undefined;
  private mapViewPropertiesOverView: esri.MapViewProperties | undefined;
  private viewOverView: any;

  opts_layer: any = {
    include: [],
  };
  active_layer_on_map: any[] = [];
  layer_info_click: boolean = false;
  info_value_of_layer: any[] = [];
  showAllInformation: boolean = false;

  coordinate_search_pointGraphic: any;
  swipe: any;
  buffer_radius: any[] = [];

  featureTableGraphicQuery: any;
  is_featuretable_action: boolean = false;
  private exclude_layer_gis_id_info: any[] = [10, 63]; // [2];
  //private default_layer_on: any[] = [10]; //gis_id
  private default_layer_on: any[] = []; //gis_id
  user_role_id: any;
  profile_pic_url: any = localStorage.getItem('profile_pic');
  isFullLayerInfo: boolean = false;

  /** Performance Dashboard Variable */
  layer_info_dashboard_click: any = 0;
  share_dashboard_click: any = 0;
  layer_transparency_dashboard_click: any = 0;
  export_dashboard_click: any = 0;
  bookmark_dashboard_click: any = 0;
  import_dashboard_click: any = 0;
  drawing_dashboard_click: any = 0;
  analytical_dashboard_click: any = 0;
  measurement_dashboard_click: any = 0;
  power_btn_dashboard_click: any = 0;
  dashboard_utilization_arr: any[] = [];

  isexpandchart: boolean = false;
  powerChart!: echarts.ECharts;
  reactivePowerChart!: echarts.ECharts;
  windChart!: echarts.ECharts;

  alarmSolarChart!: echarts.ECharts;
  alarmWindChart!: echarts.ECharts;

  chartUtilization!: echarts.ECharts;
  chartProductivity!: echarts.ECharts;
  chartConsumed!: echarts.ECharts;
  chartDistance!: echarts.ECharts;

  //Asset Search Variable
  public search_asset_feature_graphics: any[] = [];
  public assetSearchOption = assetSearchOptions;
  public privious_selected_layer: string = '';
  public attributeTable = this.assetSearchOption.attributeTable;
  public assetFieldMap = this.assetSearchOption.assetFieldMap;
  public assetSearchLayerOptions: { name: string; value: string }[] = [];
  public assetSearchPlotOption: { name: string; value: string }[] = [];
  public assetSearchBlockOption: { name: string; value: string }[] = [];
  public assetSearchAssetOptions: { name: string; value: string }[] = [];
  public hasAssetSearchAssetOptions: boolean = false;
  public disabledAssetSearchSeachBtn: boolean = true;
  public disabledPlotOptions: boolean = true;
  public disabledBlockOptions: boolean = true;
  public disabledAssetOptions: boolean = true;
  public hidePlotOptions: boolean = false;
  public hideBlockOptions: boolean = false;
  public hideAssetOptions: boolean = false;
  //web worker 
  tableWorker!: Worker;


  terminalType: any[] = [];
  terminalNo: any[] = [];
  assets: any[] = [];
  subType: any[] = [];
  month: any[] = [
    { "name": "January", "value": 1 },
    { "name": "February", "value": 2 },
    { "name": "March", "value": 3 },
    { "name": "April", "value": 4 },
    { "name": "May", "value": 5 },
    { "name": "June", "value": 6 },
    { "name": "July", "value": 7 }, { "name": "August", "value": 8 }, { "name": "September", "value": 9 }, { "name": "October", "value": 10 }, { "name": "November", "value": 11 }, { "name": "December", "value": 12 }];
  isToolsDisabled: boolean = false;
  current_project_name: any = "Adani Project";
  business_name: any = "";
  private arcgis_token: string | null = null;
  selectedFilter: string = 'layerfilter';


  public assetsource: Array<string> = [];

  // Layers which need GIS IDs
  layerFilterList: Array<Number> = [
    41, 40, 42, 0, 39, 38, 36, 37, 35, 23, 24, 25, 26, 14, 12, 11, 20,
  ];

  // // Options for Dropdown
  // plots: { value: string; text: string; disabled?: boolean }[] = Array.from(
  //   { length: 40 },
  //   (_, i) => {
  //     const plotNumber = i + 1;
  //     const enabledPlots = ['4', '5', '7', '8'];

  //     return {
  //       value: plotNumber.toString(),
  //       text: `A${plotNumber}`,
  //       disabled: !enabledPlots.includes(plotNumber.toString()),
  //     };
  //   },
  // );

  plots: { value: string; text: string }[] = [
    { value: '4', text: 'A4' },
    { value: '5', text: 'A5' },
    { value: '7', text: 'A7' },
    { value: '8', text: 'A8' },
  ];

  // An array containing the selected plots from the dropdown
  selectedPlots: Array<{ value: string; text: string }> = [];
  showPlotSelectionPopup: boolean = false;
  isShowLayersEnabled: boolean = true;
  isChatbotOpen: boolean = false;
  chatbotPrompt: string = '';
  chatbotMessages: Array<{ from: 'user' | 'bot'; text: string }> = [
    {
      from: 'bot',
      text: 'Type a command like "Open Inverter Layer" to add a layer.',
    },
  ];

  private pendingLayerToAdd: any | null = null;

  private isPlotRequiredLayer(gisId: any): boolean {
    return this.layerFilterList.includes(Number(gisId));
  }

  toggleChatbot() {
    this.isChatbotOpen = !this.isChatbotOpen;
  }

  async submitChatbotPrompt() {
    const prompt = this.chatbotPrompt.trim();

    if (!prompt) {
      return;
    }

    this.chatbotMessages.push({ from: 'user', text: prompt });
    this.chatbotPrompt = '';
    await this.handleChatbotCommand(prompt);
  }

  private async handleChatbotCommand(prompt: string) {
    const layerRefs = this.getAllMenuLayers(this.menuItems || []).map(
      (layer): KhavdaLayerRef => ({
        gisId: Number(layer.gis_id),
        name: layer.name,
      }),
    );
    const openLayerGisIds = this.getOpenLayerGisIds();

    try {
      const response = await firstValueFrom(
        this.khavdaLlmService.chat({
          message: prompt,
          layers: layerRefs,
          openLayerGisIds,
        }),
      );

      if (response?.assistantText) {
        this.chatbotMessages.push({ from: 'bot', text: response.assistantText });
      }

      const actions = response?.actions || [];
      if (actions.length === 0) {
        await this.handleChatbotCommandFallback(prompt);
        return;
      }

      await this.executeKhavdaActions(actions);
      return;
    } catch (e) {
      await this.handleChatbotCommandFallback(prompt);
    }
  }

  private async handleChatbotCommandFallback(prompt: string) {
    const layerName = this.extractLayerNameFromPrompt(prompt);

    if (!layerName) {
      this.chatbotMessages.push({
        from: 'bot',
        text: 'Try "Open <Layer Name>" or "Close <Layer Name>".',
      });
      return;
    }

    const layer = this.findLayerByPrompt(layerName);

    if (!layer) {
      this.chatbotMessages.push({
        from: 'bot',
        text: `I could not find a layer matching "${layerName}".`,
      });
      return;
    }

    const wantsClose = /\b(close|hide|remove|turn off|disable)\b/i.test(prompt);
    if (wantsClose) {
      await this.closeLayerByCategory(layer);
      this.chatbotMessages.push({
        from: 'bot',
        text: `${layer.name} layer closed.`,
      });
      return;
    }

    await this.openLayerByCategory(layer);
    this.chatbotMessages.push({
      from: 'bot',
      text: `${layer.name} layer opened.`,
    });
  }

  private getOpenLayerGisIds(): number[] {
    const open: number[] = [];
    for (const group of this.selectedLayerList || []) {
      for (const item of group.items || []) {
        if (item?.active) {
          open.push(Number(item.gis_id));
        }
      }
    }
    return Array.from(new Set(open));
  }

  private async executeKhavdaActions(actions: KhavdaAction[]) {
    for (const action of actions) {
      const layer = this.findLayerByGisId(action.gisId);
      if (!layer) {
        this.chatbotMessages.push({
          from: 'bot',
          text: `I couldn't find layer GIS ID ${action.gisId}.`,
        });
        continue;
      }

      if (action.type === 'ADD_LAYER') {
        await this.openLayerByCategory(layer);
        this.chatbotMessages.push({
          from: 'bot',
          text: `${layer.name} layer opened.`,
        });
      } else if (action.type === 'CLOSE_LAYER') {
        await this.closeLayerByCategory(layer);
        this.chatbotMessages.push({
          from: 'bot',
          text: `${layer.name} layer closed.`,
        });
      }
    }
  }

  private findLayerByGisId(gisId: number): any | null {
    const id = Number(gisId);
    const layers = this.getAllMenuLayers(this.menuItems || []);
    return layers.find((layer) => Number(layer.gis_id) === id) || null;
  }

  private isLayerOpenOnMap(category: any): boolean {
    const key = `${category.name}-${category.gis_id}`;
    return this.active_layer_on_map?.hasOwnProperty(key);
  }

  private setSelectedLayerItemActive(gisId: number, active: boolean) {
    const id = Number(gisId);
    let updated = false;

    for (const group of this.selectedLayerList || []) {
      for (const item of group.items || []) {
        if (Number(item?.gis_id) === id) {
          item.active = active;
          updated = true;
        }
      }
    }

    if (updated) {
      localStorage.setItem('selectedLayerList', JSON.stringify(this.selectedLayerList));
    }
  }

  private async openLayerByCategory(category: any) {
    if (this.isLayerOpenOnMap(category)) {
      return;
    }

    await this.toggleCategory(this.createNoopEvent(), -1, -1, category);
  }

  private async closeLayerByCategory(category: any) {
    if (!this.isLayerOpenOnMap(category)) {
      this.setSelectedLayerItemActive(Number(category.gis_id), false);
      return;
    }

    await this.removeLayer(category);
    this.setSelectedLayerItemActive(Number(category.gis_id), false);
  }

  private extractLayerNameFromPrompt(prompt: string): string {
    return prompt
      .replace(/\b(open|show|add|activate|turn on|enable|display|please|layer)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private normalizeLayerText(value: string): string {
    return (value || '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private findLayerByPrompt(layerName: string): any | null {
    const normalizedPrompt = this.normalizeLayerText(layerName);
    const layerAliases = {
      inverter: ['string inverters', 'inverters', 'inverter'],
      idt: ['invert duty transformer idt', 'idt'],
      wtg: ['wind turbine generator wtg', 'wtg'],
      transformer: ['transformers', 'transformer'],
      string: ['solar module strings', 'strings'],
      tracker: ['solar module tracker', 'tracker'],
    };
    const promptsToTry = [
      normalizedPrompt,
      ...Object.keys(layerAliases)
        .filter((alias) => normalizedPrompt.includes(alias))
        .flatMap((alias) => layerAliases[alias]),
    ];
    const layers = this.getAllMenuLayers(this.menuItems || []);

    for (const promptToTry of promptsToTry) {
      const match = layers.find((layer) => {
        const normalizedLayerName = this.normalizeLayerText(layer.name);
        return (
          normalizedLayerName === promptToTry ||
          normalizedLayerName.includes(promptToTry) ||
          promptToTry.includes(normalizedLayerName)
        );
      });

      if (match) {
        return match;
      }
    }

    if (normalizedPrompt.includes('inverter')) {
      return this.buildFallbackLayer('String Inverters', 23);
    }

    return null;
  }

  private getAllMenuLayers(items: any[]): any[] {
    return items.reduce((layers, item) => {
      if (item?.is_last && item?.gis_id !== undefined) {
        layers.push(item);
      }

      if (item?.items?.length) {
        layers.push(...this.getAllMenuLayers(item.items));
      }

      return layers;
    }, []);
  }

  private buildFallbackLayer(name: string, gisId: number): any | null {
    const matchingModule = (this.menuItems || []).find((module) =>
      this.getAllMenuLayers(module.items || []).some((layer) => Number(layer.gis_id) === gisId),
    );

    if (!matchingModule) {
      return null;
    }

    return {
      id: `chatbot-${gisId}`,
      gis_id: gisId,
      name,
      active: false,
      is_last: true,
      items: [],
      module_id: matchingModule.id,
      module_name: matchingModule.name,
      l1_layer_id: matchingModule.l1_layer_id,
      idCategory: matchingModule.idCategory,
    };
  }

  layerPlotMap: Map<number, Array<string>> = new Map(); // Hashmap to store layer GIS id and which plots this layer affects


  public assetdata: Array<string>;
  _curr_project_id: any = 7;

  operationalDashboardStatus: any = false;

  handleFilter(value) {
    this.assetdata = this.assetsource.filter(
      (s) => s.toLowerCase().indexOf(value.toLowerCase()) !== -1
    );
    this.getAssetValueByUserInputForSearch(value.toLowerCase());
  }




  showDropdown = false;
  searchTerm = '';
  asset_layers_data: any[] = []

  @ViewChild('dropdownContainer') dropdownRef!: ElementRef;

  get filteredLayers() {
    const filter = this.searchTerm.toLowerCase();
    return this.asset_layers_data.filter(link => link.layer_name.toLowerCase().includes(filter));
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  dismissDropdown() {
    this.showDropdown = false
  }

  @HostListener('document:click', ['$event'])
  handleOutsideClick(event: MouseEvent): void {
    const clickedInside = this.dropdownRef?.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.showDropdown = false;
    }
  }

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private DS: DevelopmentService,
    private loginService: LoginService,
    private workspaceService: WorkspaceService1,
    private projectPlanService: ProjectPlanService,
    private platformService: PlatformService,
    public toastService: ToastService,
    private el: ElementRef,
    private renderer: Renderer2,
    private commonService: CommonService,
    private dashboardService: DashboardService,
    private khavdaPlanService: KhavdaPlanService,
    private cdr: ChangeDetectorRef,
    private filterPipe: FilterPipe,
    private authservice: AuthService,
    private adminService: AdminService,
    private performanceDashboardService: PerformanceDashboardService,
    private loaderService: LoaderService,
    private arcgisAuthenticationService: ArcgisAuthenticationService,
    private eRef: ElementRef,
    private operationalPlatformService: OperationalPlatformService,
    private ngxUiService: NgxUiLoaderService,
    private khavdaLlmService: KhavdaLlmService

  ) {
    this.searchData = this.listItems.slice();
    this.addProjectForm = this.fb.group({});
    // this.menuItems.forEach((item, index) => {
    //   if (item.items && item.items.length > 0) {
    //     this.searchQuery[index] = '';
    //     this.filteredCategories[index] = item.items;
    //   }
    // });

    this.addBookmarkForm = this.fb.group({
      title: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[A-Za-z0-9_]+$/),
          Validators.maxLength(20)
        ]
      ]
    });
    this.importkmlForm = this.fb.group({
      kml_attachment: [''],
    });

    this.importJPGForm = this.fb.group({
      top_left_latitude: ['', Validators.required],
      top_left_longitude: ['', Validators.required],
      bottom_right_latitude: ['', Validators.required],
      bottom_right_longitude: ['', Validators.required],
      file_name_jpg: [''],
    });
    this.drawingColour = this.fb.group({
      border_width: ['1'],
      border_colour: ['rgba(255, 0, 0,0.5)'],
      fill_colour: ['rgba(0, 255, 38, 0.5)'],
    });
    this.assetdata = this.assetsource.slice();

  }

  alertSubscription!: Subscription;
  routeSubscription!: Subscription;

  ngOnDestroy() {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
    if (this.chartUtilization) this.chartUtilization.dispose();
    if (this.chartProductivity) this.chartProductivity.dispose();
    if (this.chartConsumed) this.chartConsumed.dispose();
    if (this.chartDistance) this.chartDistance.dispose();

    if (this.powerChart) {
      this.powerChart.dispose();
    }

    if (this.reactivePowerChart) {
      this.reactivePowerChart.dispose();
    }

    if (this.windChart) {
      this.windChart.dispose();
    }

    if (this.alarmSolarChart) {
      this.alarmSolarChart.dispose();
    }

    if (this.alarmWindChart) {
      this.alarmWindChart.dispose();
    }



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

  onMachineChartDateChange(event: any) {
    // const selectedDate = event.toISOString().split('T')[0];
    // this.machineSelectedDateUtilizationChartData = this.machineUtilizationChartData.filter((item: any) => item.Day === selectedDate)[0];
    // this.initNewUtilizationChart()
    // this.machineSelectedDateFuelChartData = this.machineFuelChartData.filter((item: any) => item.Day === selectedDate)[0];
    // this.initNewConsumedChart();
    // this.machineSelectedDateProductivityChartData = this.machineProductivityChartData.filter((item: any) => item.Day === selectedDate)[0];
    // this.initNewProductivityChart();
    // this.machineSelectedDateDistanceTravelledChartData = this.machineDistanceTravelledChartData.filter((item: any) => item.Day === selectedDate)[0];
    // this.initNewDistanceTravelledChart();
    this.machineryOperationalDashboardComponent.onMachineChartDateChange(event);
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

  ngOnInit(): void {
    //this.getSearchDataFromtext('');

    var project_name: any = localStorage.getItem("project_name");
    this.current_project_name = project_name;

    var project_id: any = localStorage.getItem("project_id");

    if (parseInt(project_id) == 7) {
      this.business_name = "Port"
      this.operationalDashboardStatus = true;
      this.default_layer_on = [10];
    }
    else if (parseInt(project_id) == 199) {
      this.business_name = "Cement";
      this.operationalDashboardStatus = false;
      this.default_layer_on = [7];
    } else if (parseInt(project_id) == 224) {
      this.business_name = "Hybrid"
      this.operationalDashboardStatus = false;
      this.default_layer_on.push(48);
      this.default_layer_on.push(44);
    }

    //Asset Search Layer Options
    this.assetSearchLayerOptions = this.assetSearchOption.layerOptions
    this.assetSearchPlotOption = this.assetSearchOption.plotOptions
    this.assetSearchBlockOption = this.assetSearchOption.blockOptions

    this.routeSubscription = this.router.events.subscribe(async (event) => {
      if (event instanceof NavigationStart) {
        var form_data = {
          flag: 'fetch',
        };
        const data: any = await this.performanceDashboardService
          .getDashboardUtilization(form_data)
          .toPromise();
        if (data.responseCode === 200) {
          for (var i = 0; i < data.data.length; i++) {
            if (data.data[i].tools_name == 'Export') {
              this.export_dashboard_click =
                this.export_dashboard_click + data.data[i].tools_click;
            } else if (data.data[i].tools_name == 'Import') {
              this.import_dashboard_click =
                this.import_dashboard_click + data.data[i].tools_click;
            } else if (data.data[i].tools_name == 'Bookmark') {
              this.bookmark_dashboard_click =
                this.bookmark_dashboard_click + data.data[i].tools_click;
            } else if (data.data[i].tools_name == 'Share') {
              this.share_dashboard_click =
                this.share_dashboard_click + data.data[i].tools_click;
            } else if (data.data[i].tools_name == 'Drawing Tools') {
              this.drawing_dashboard_click =
                this.drawing_dashboard_click + data.data[i].tools_click;
            } else if (data.data[i].tools_name == 'Measurement Tool') {
              this.measurement_dashboard_click =
                this.measurement_dashboard_click + data.data[i].tools_click;
            } else if (data.data[i].tools_name == 'Analytical Tools') {
              this.analytical_dashboard_click =
                this.analytical_dashboard_click + data.data[i].tools_click;
            } else if ((data.data[i].tools_name = 'Power Tool')) {
              this.power_btn_dashboard_click =
                this.power_btn_dashboard_click + data.data[i].tools_click;
            }
          }

          var insert_tools_data = [
            {
              tool_name: 'Export',
              tools_click_count: this.export_dashboard_click,
            },
            {
              tool_name: 'Import',
              tools_click_count: this.import_dashboard_click,
            },
            {
              tool_name: 'Bookmark',
              tools_click_count: this.bookmark_dashboard_click,
            },
            {
              tool_name: 'Share',
              tools_click_count: this.share_dashboard_click,
            },
            {
              tool_name: 'Drawing Tools',
              tools_click_count: this.drawing_dashboard_click,
            },
            {
              tool_name: 'Measurement Tool',
              tools_click_count: this.measurement_dashboard_click,
            },
            {
              tool_name: 'Analytical Tools',
              tools_click_count: this.analytical_dashboard_click,
            },
            {
              tool_name: 'Power Tool',
              tools_click_count: this.power_btn_dashboard_click,
            },
            {
              tool_name: 'Layer Info',
              tools_click_count: this.layer_info_dashboard_click,
            },
            {
              tool_name: 'Layer Trnasparency',
              tools_click_count: this.layer_transparency_dashboard_click,
            },
          ];

          var insert_form_data = {
            data: insert_tools_data,
            flag: 'add',
          };

          const dataFinal: any = await this.performanceDashboardService
            .getDashboardUtilization(insert_form_data)
            .toPromise();
          if (dataFinal.responseCode != 200) {
            this.toastService.show(
              'Error',
              'Something Went Wrong (Tools)',
              'error'
            );
          }
        }
      }
    });

    this.user_role_id = localStorage.getItem('role_id');
    if (this.platformService.isBrowser()) {
      this.get_all_legend();
      //this.toastService.show('Success', 'This is a success message!', 'success');
      //this.toastService.show('Error', 'This is a error message!', 'error');
      //this.toastService.show('Info', 'This is a info message!', 'info');
      //this.getActiveSubCategories(this.menuItems, null);
      //this.getActiveSubCategories(this.menuItems);
      this.getProfileDetails();
      this.DS.initializeTooltips();
      this.exportLayoutForm = this.fb.group({
        title: ['', [Validators.required]],
        template: ['', [Validators.required]],
        showPrintArea: [false],
        fileFormat: ['', [Validators.required]],
        advancedOptions: [''],
      });

      this.saveDrawingForm = this.fb.group({
        file_name: [
          '',
          [
            Validators.required,
            Validators.pattern(/^[A-Za-z0-9_]+$/),
            Validators.maxLength(20)
          ]
        ]
      });

      this.saveDrawingNameForm = this.fb.group({
        feature_name: [
          '',
          [
            Validators.required,
            Validators.pattern(/^[A-Za-z0-9_]+$/),
            Validators.maxLength(20)
          ]
        ]
      });

      this.addTextToMapForm = this.fb.group({
        text_name: ['', [Validators.required]],
      });

      this.exportMapOnlyForm = this.fb.group({
        fileName: ['', [Validators.required]],
        showPrintArea: [false],
        fileFormat: [this.fileFormats[0].value, [Validators.required]],
        width: [800, [Validators.required]],
        height: [800, [Validators.required]],
        advancedOptions: [''],
      });
      this.initializeForms();
      this.token = localStorage.getItem('token') || 'Adani User';
      //this.get_all_access_businesses();
      this.initialize_layer_panel();

      this.exportLayoutForm = new FormGroup({
        title: new FormControl('', [Validators.required]),
        fileName: new FormControl('', [Validators.required]),
        template: new FormControl('', [Validators.required]),
        fileFormat: new FormControl('', [Validators.required]),
      });
      this.updateMapActiveIndex();
      this.get_bookmark();
      this.get_notification_count();
      this.ismapTypesVisible = false;
      //this.get_all_legend();

      this.get_all_predefined_query();
      this.buffer_radius = [];

      for (var i = 50; i < 2000; i = i + 50) {
        this.buffer_radius.push({
          radius_value: i + 50,
          radius_value_show: i + 50 + ' m',
        });
      }
    }

    // setTimeout(() => {
    //   this.initContainersChart();
    // }, 400);
    if (typeof Worker !== 'undefined') {
      this.tableWorker = new Worker(
        new URL('../../workers/table-worker.worker', import.meta.url)
      );
    }
  }
  ngAfterViewInit(): void {



    if (this.platformService.isBrowser()) {
      setTimeout(() => {
        this.initializeMap(); // Your map initialization function
        this.cdr.detectChanges();
      }, 0);

      setTimeout(() => {
        this.initializeAsyncFunctions();
      }, 1000);

      const collapses = Array.from(document.querySelectorAll('.collapse'));
      collapses.forEach((collapse: any) => {
        collapse.addEventListener('hide.bs.collapse', (event: any) => {
          this.preventLastCollapse(event, collapses);
        });
      });
    }
    // this.initPowerChart(this.timestamps, this.activePower, this.idealPower, this.solarIrradiation);

  }

  async initializeAsyncFunctions() {
    await this.getOperationalLayerList();
    //await this.fetchOrthoImage('ortho');
    await this.fetchLegendData();
    await this.defaultOnLayerList();
    await this.showOperationalLayerOnMap();
    //await this.addDefaultLayerOnMap();
  }

  @HostListener('window:beforeunload')
  pageWiseDropOff() {
    var form_data = {
      flag: 'insert',
      page_name: 'Project Plan - 2D',
    };
    this.performanceDashboardService
      .page_wise_drop_count(form_data)
      .subscribe((data: any) => { });
  }

  setActiveItem(index: number): void {
    this.levelOneFilter.name = '';
    this.levelTwoFilter.name = '';
    this.levelThreeFilter.name = '';

    this.menuItems.forEach((item, i) => {
      if (i === index) {
        if (item.active) {
          item.active = false;
        } else {
          item.active = true;

          if (item.items.length == 0) {

            if (parseInt(this.user_role_id) != 1 && parseInt(this.user_role_id) != 7) {

              this.toastService.show(
                'Info',
                "You Don't have access to any layer in " +
                item.name +
                ' Module.\n Please Contact Your Admin. '
              );
            }
            return;
          }

          this.level_of_module = item.id;

          // if (item.items[0].is_last) {
          //   this.level_of_module = 1;
          // }
          // else if (item.items[0].items[0].is_last) {
          //   this.level_of_module = 2;
          // }
          // else if (item.items[0].items[0].items[0].is_last) {
          //   this.level_of_module = 3;
          // }
        }
      } else {
        item.active = i === index;
      }
    });
  }

  async get_bookmark() {
    const [Extent] = await loadModules(['esri/geometry/Extent']);
    var user_id: any = localStorage.getItem('user_id');
    var project_id: any = localStorage.getItem('project_id');
    var form_data = { user_id: user_id, flag: 'fetch', project_id: project_id };
    this.projectPlanService.bookmark_management(form_data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          console.log(data);
          this.bookmarks = data.data;
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      },
      (error: any) => { }
    );
  }

  onBookmarkSubmit() {
    this.addBookmarkForm.value['flag'] = 'create';
    this.addBookmarkForm.value['user_id'] = localStorage.getItem('user_id');
    this.addBookmarkForm.value['xmax'] = this.view.extent.xmax;
    this.addBookmarkForm.value['xmin'] = this.view.extent.xmin;
    this.addBookmarkForm.value['ymax'] = this.view.extent.ymax;
    this.addBookmarkForm.value['ymin'] = this.view.extent.ymin;
    this.addBookmarkForm.value['zoom_level'] = this.view.zoom;
    var project_id: any = localStorage.getItem('project_id');
    this.addBookmarkForm.value['project_id'] = project_id;
    if (this.addBookmarkForm.valid) {
      this.projectPlanService
        .bookmark_management(this.addBookmarkForm.value)
        .subscribe(
          (data: any) => {
            if (data.responseCode === 200) {
              this.toastService.show(
                'Success',
                data.responseMessage,
                'success'
              );
              this.get_bookmark();
              var close_add_bookmark =
                document.getElementById('close-add-bookmark');
              close_add_bookmark.click();
              this.addBookmarkForm.reset();
            } else {
              this.toastService.show('Error', data.responseMessage, 'error');
            }
          },
          (error: any) => { }
        );
    }
  }

  setActiveCategory(itemIndex: number, categoryIndex: number): void {
    this.menuItems[itemIndex].items.forEach((category, i) => {
      if (i === categoryIndex) {
        if (category.active) {
          category.active = false;
        } else {
          category.active = true;
        }
      } else {
        category.active = i === categoryIndex;
      }
    });
  }
  filterCategories(item: any, index: number): void {
    if (this.searchQuery[index].trim() === '') {
      this.filteredCategories[index] = item.items;
    } else {
      const query = this.searchQuery[index].toLowerCase();
      this.filteredCategories[index] = item.items.filter((category: any) =>
        category.name.toLowerCase().includes(query)
      );
    }
  }

  /*
  toggleSubCategory(event: Event, i: number, j: number, subCategory: any) {
    subCategory.active = !subCategory.active;
    this.getActiveSubCategories(this.menuItems, event);
  }*/

  private createNoopEvent(): Event {
    return {
      preventDefault() { },
      stopPropagation() { },
    } as Event;
  }

  async toggleCategory(event: Event, i: number, j: number, category: any) {
    // this.loaderService.show(0);
    event.preventDefault();
    event.stopPropagation(); // Prevent event from propagating upwards
    // Check if the parent category (module_id) already exists in selectedLayerList
    if (
      this.isPlotRequiredLayer(category.gis_id) &&
      this.selectedPlots.length === 0
    ) {
      this.pendingLayerToAdd = { ...category }; // store clicked layer for retry
      this.plotwiseFilterOpen = true; // open plot popup
      this.showPlotSelectionPopup = true;

      return; // block both selectedLayerList and map add
    }

    const isFilteredLayer = this.isPlotRequiredLayer(category.gis_id);
    const shouldActivateLayer = isFilteredLayer
      ? this.isShowLayersEnabled
      : true;
    let existingLayer = this.selectedLayerList.find(
      (layer) => layer.module_id === category.module_id,
    );
    if (existingLayer) {
      existingLayer.active = true;
      // Parent category exists, check if the child item (id) is already present
      let existingItem = existingLayer.items.find(
        (item) => item.id === category.id,
      );
      if (!existingItem) {
        // If the child item is not present, add it
        existingLayer.items.push({
          id: category.id,
          gis_id: category.gis_id,
          name: category.name,
          active: shouldActivateLayer,
          items: [],
          plots: this.selectedPlots,
        });
      }
      // ✅ Sort items array by gis_id ascending
      existingLayer.items.sort((a, b) => a.gis_id - b.gis_id);
      localStorage.setItem(
        'selectedLayerList',
        JSON.stringify(this.selectedLayerList),
      );
      setTimeout(() => this.scrollToBottom(), 0);
    } else {
      // If parent category doesn't exist, add the parent along with the child
      this.selectedLayerList.push({
        id: category.module_id,
        l1_layer_id: category.l1_layer_id,
        idCategory: category.idCategory,
        name: category.module_name,
        active: true,
        is_parent: true,
        isExpanded: true,
        module_id: category.module_id,
        items: [
          {
            id: category.id,
            gis_id: category.gis_id,
            name: category.name,
            active: shouldActivateLayer,
            items: [],
            plots: this.selectedPlots,
          },
        ],
      });
      localStorage.setItem(
        'selectedLayerList',
        JSON.stringify(this.selectedLayerList),
      );
      setTimeout(() => this.scrollToBottom(), 0);
    }

    if (event != null && shouldActivateLayer) {
      await this.showHideLayer(event, category, 'menu');
      // this.loaderService.hide();
    }
  }

  //======================== Plot Dropdown Section =====================

  createPlotwiseFilterQuery(layer: number, selected_plots: string[]): string {
    // TODO: Move this to the database and add an API to check.
    // The plotwise filter should only be applicable for certain layers (hard coded list)
    let cond = '1=1';

    // Plotwise filter doesn't apply to this layer
    if (!this.layerFilterList.includes(layer)) {
      return cond; // Show all
    }
    // Layer has plotwise filter and a plot is selected
    if (selected_plots && selected_plots.length > 0) {
      // Shrinath's query didn't work because the data is not normalized some layers have A5 some have A05 and this varies per layer
      // We need to search all possibilities. So suppose if User selected Plot A5 and A7 the query needs to filter:
      // Connection IDs containing A5, A05, A7 and A07
      // console.log(selected_plots);
      cond = selected_plots
        .map((v) => {
          return `(Connection_ID LIKE '%A${v}%') OR (Connection_ID LIKE '%A0${v}%')`;
        })
        .join(' OR ');
      return cond;
    }
    return '1=2'; // Nothing shows up
  }

  stack = [];

  toggleFilterableLayers(active: boolean) {
    this.selectedLayerList.forEach((layerCategory) => {
      layerCategory.items?.forEach((layer) => {
        // If the layer is affected by plotwise filter
        if (this.layerFilterList.includes(layer.gis_id)) {
          layer.active = active;
        }
      });
    });
  }

  toggleLayerOnMap(active: boolean) {
    const activeLayers = Object.values(this.active_layer_on_map || {});
    activeLayers.map(async (layer) => {
      const featureLayer = layer as __esri.FeatureLayer;
      // Only toggle visibility for layers that are in the layerFilterList
      if (this.layerFilterList.includes(featureLayer.layerId)) {
        featureLayer.visible = active;
      }
      // featureLayer.definitionExpression = this.createPlotwiseFilterQuery(
      //   featureLayer.layerId,
      //   selectedPlotsValues,
      // );
      featureLayer.refresh();
    });
  }

  private async addMissingFilteredLayersToMap(): Promise<void> {
    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);
    const selectedPlotsValues = this.selectedPlots.map((x) => x.value);

    for (const layerCategory of this.selectedLayerList || []) {
      for (const layerItem of layerCategory.items || []) {
        const isFilteredLayer = this.isPlotRequiredLayer(layerItem.gis_id);
        const key = `${layerItem.name}-${layerItem.gis_id}`;

        if (!isFilteredLayer || !layerItem.active) {
          continue;
        }

        if (this.active_layer_on_map.hasOwnProperty(key)) {
          const existingLayer = this.active_layer_on_map[key] as __esri.FeatureLayer;
          existingLayer.visible = true;
          existingLayer.definitionExpression = this.createPlotwiseFilterQuery(
            layerItem.gis_id,
            selectedPlotsValues,
          );
          existingLayer.refresh();
          continue;
        }

        const adaniLayer = new FeatureLayer({
          url:
            this.projectPlanService.getCurrentProjectServiceUrl() +
            parseInt(layerItem.gis_id),
          outFields: ['*'],
          definitionExpression: this.createPlotwiseFilterQuery(
            layerItem.gis_id,
            selectedPlotsValues,
          ),
        });

        await adaniLayer.load();
        this.map?.add(adaniLayer);
        this.opts_layer.include.push(adaniLayer);
        this.active_layer_on_map[key] = adaniLayer;
        this.default_layer_map[key] = layerItem.gis_id;
      }
    }

    localStorage.setItem(
      'default_layer_map',
      JSON.stringify(this.default_layer_map),
    );
    await this.postLayerAddOperations(null);
  }

  filterToggle = (filterActive: boolean) => {
    this.isShowLayersEnabled = filterActive;
    if (filterActive == false) {
      this.toggleFilterableLayers(false);
      this.toggleLayerOnMap(false);
    } else {
      this.toggleFilterableLayers(true);
      this.toggleLayerOnMap(true);
      this.addMissingFilteredLayersToMap();
    }
  };

  selectedPlotChange = async () => {
    const selectedPlotsValues = this.selectedPlots.map((x) => x.value);
    console.log('Selected Plot Values = ', selectedPlotsValues);
    this.showPlotSelectionPopup = selectedPlotsValues.length === 0;

    if (selectedPlotsValues.length == 0) {
      debugger;
      this.toastService.toasts.forEach((t) => (t.autoHide = true));
    }

    if (selectedPlotsValues.length > 0 && this.pendingLayerToAdd) {
      const pending = { ...this.pendingLayerToAdd };
      this.pendingLayerToAdd = null;

      // Re-enter normal add flow (this now passes guard)
      this.toggleCategory(this.createNoopEvent(), -1, -1, pending);
    }

    const activeLayers = Object.values(this.active_layer_on_map || {});
    await Promise.all(
      activeLayers.map(async (layer) => {
        const featureLayer = layer as __esri.FeatureLayer;
        featureLayer.definitionExpression = this.createPlotwiseFilterQuery(
          featureLayer.layerId,
          selectedPlotsValues,
        );
        await featureLayer.load();
        featureLayer.refresh();
      }),
    );
  };

  onSelectBoundsReached = (event: any) => {
    this.toastService.show('Info', event.message, 'info', true);
  };

  //=====================================================================


  private scrollToBottom() {
    if (
      this.operationalLayerListsCollapse &&
      this.operationalLayerListsCollapse.nativeElement
    ) {
      this.operationalLayerListsCollapse.nativeElement.scrollTop =
        this.operationalLayerListsCollapse.nativeElement.scrollHeight;
    }
  }

  mapActiveIndex: number;
  async setActiveMapType(selectedItem: any) {
    this.mapTypes.forEach((item) => (item.active = false));
    selectedItem.active = true;
    this.ismapTypesVisible = false;
    //let droneImageLayer;
    if (selectedItem.value == 'blank') {
      this.blankBaseMap();
      // if (droneImageLayer != undefined) {
      //   this.map.remove(droneImageLayer);
      // }
      // this.view.map.basemap.baseLayers.forEach(layer => {
      //   layer.opacity = 0;
      // });
      // this.viewOverView.map.basemap.baseLayers.forEach(layer => {
      //   layer.opacity = 0;
      // })
      if (this.active_ortho_image.hasOwnProperty('ortho')) {
        this.map.remove(this.active_ortho_image['ortho']);
        delete this.active_ortho_image['ortho'];
      }
      if (this.active_ortho_image.hasOwnProperty('mono')) {
        this.map.remove(this.active_ortho_image['mono']);
        delete this.active_ortho_image['mono'];
      }
    } else if (selectedItem.value == 'satellite') {
      //this.fetchOrthoImage('ortho');
      if (this.active_ortho_image.hasOwnProperty('mono')) {
        this.map.remove(this.active_ortho_image['mono']);
        delete this.active_ortho_image['mono'];
      }
      this.view.map.basemap = selectedItem.value;
      this.viewOverView.map.basemap = selectedItem.value;
      // this.view.map.basemap.baseLayers.forEach(layer => {
      //   layer.opacity = 1;
      // });
      // this.viewOverView.map.basemap.baseLayers.forEach(layer => {
      //   layer.opacity = 1;
      // });
    } else if (
      selectedItem.value == 'dark-gray-vector' ||
      selectedItem.value == 'gray-vector'
    ) {
      if (!this.active_ortho_image.hasOwnProperty('mono')) {
        this.fetchOrthoImage('mono');
      }
      if (this.active_ortho_image.hasOwnProperty('ortho')) {
        this.map.remove(this.active_ortho_image['ortho']);
        delete this.active_ortho_image['ortho'];
      }

      this.view.map.basemap = selectedItem.value;
      this.viewOverView.map.basemap = selectedItem.value;
      // this.view.map.basemap.baseLayers.forEach(layer => {
      //   layer.opacity = 1;
      // });
      // this.viewOverView.map.basemap.baseLayers.forEach(layer => {
      //   layer.opacity = 1;
      // });
    } else if (selectedItem.value == 'google-hybrid') {
      this.googleHybridBaseMap();
      //this.view.map.basemap = selectedItem.value;
      //this.viewOverView.map.basemap = selectedItem.value;
    } else if (selectedItem.value == 'google-street') {
      this.googleStreetBaseMap();
      //this.view.map.basemap = selectedItem.value;
      //this.viewOverView.map.basemap = selectedItem.value;
    } else {
      this.view.map.basemap = selectedItem.value;
      this.viewOverView.map.basemap = selectedItem.value;
      // this.view.map.basemap.baseLayers.forEach(layer => {
      //   layer.opacity = 1;
      // });
      // this.viewOverView.map.basemap.baseLayers.forEach(layer => {
      //   layer.opacity = 1;
      // });

      if (this.active_ortho_image.hasOwnProperty('ortho')) {
        this.map.remove(this.active_ortho_image['ortho']);
        delete this.active_ortho_image['ortho'];
      }
      if (this.active_ortho_image.hasOwnProperty('mono')) {
        this.map.remove(this.active_ortho_image['mono']);
        delete this.active_ortho_image['mono'];
      }
    }
    this.updateMapActiveIndex();
  }

  updateMapActiveIndex() {
    this.mapActiveIndex = this.mapTypes.findIndex((item) => item.active);
  }
  shouldShowItem(index: number): boolean {
    if (this.ismapTypesVisible) {
      return true;
    }
    if (index === this.mapActiveIndex) {
      return true;
    }
    if (
      this.mapActiveIndex === this.mapTypes.length - 1 &&
      index === this.mapActiveIndex - 1
    ) {
      return true;
    }
    if (index === this.mapActiveIndex + 1) {
      return true;
    }
    return false;
  }

  toggleMenu() {
    this.ismapTypesVisible = !this.ismapTypesVisible;
  }

  // Active Categories Start
  /*
  getActiveSubCategories(menuData, event) {
    // Initialize selectedLayerList if it hasn't been initialized
    if (!this.selectedLayerList) {
      this.selectedLayerList = [];
    }

    const updatedLayerList = menuData.reduce((acc, category) => {
      const activeSubCategories = category.items.reduce((subAcc, subCategory) => {
        const filteredSubCategories = subCategory.items.filter(sub => sub.active);
        if (filteredSubCategories.length > 0) {
          subAcc.push({
            ...subCategory,
            items: filteredSubCategories
          });
        }
        return subAcc;
      }, []);
      return acc.concat(activeSubCategories);
    }, []);

    // Sync with existing selectedLayerList
    updatedLayerList.forEach(updatedCategory => {
      const existingCategoryIndex = this.selectedLayerList.findIndex(cat => cat.id === updatedCategory.id);
      if (existingCategoryIndex !== -1) {
        // Update the existing category
        this.selectedLayerList[existingCategoryIndex] = {
          ...this.selectedLayerList[existingCategoryIndex],
          ...updatedCategory,
          items: updatedCategory.items
        };
      } else {
        // Add new category
        this.selectedLayerList.push(updatedCategory);
      }
    });

    // Remove categories that are no longer active
    this.selectedLayerList = this.selectedLayerList.filter(category =>
      updatedLayerList.some(updatedCategory => updatedCategory.id === category.id)
    );
    console.log(this.selectedLayerList)
    if (event != null) {
      //this.showHideLayer(event, 'menu');
    }
  }
  // Active Categories End
  */

  onCollapseToggle(category, isExpanded) {
    category.isExpanded = isExpanded;
  }

  // Method to check all items in a subcategory
  checkAllSubCategory(categoryIndex: number, subCategoryIndex: number) {
    const subCategory =
      this.selectedLayerList[categoryIndex].items[subCategoryIndex];
    this.selectedLayerList[categoryIndex].items[subCategoryIndex].active = true;
    subCategory.items.forEach((item) => {
      item.checked = true;
    });
  }

  // Method to uncheck all items in a subcategory
  uncheckAllSubCategory(categoryIndex: number, subCategoryIndex: number) {
    const subCategory = this.selectedLayerList[categoryIndex].items[subCategoryIndex];
    var project_id: any = localStorage.getItem('project_id');
    this.selectedLayerList[categoryIndex].items[subCategoryIndex].active = false;
    subCategory.items.forEach((item) => {
      if (project_id == 7 && subCategory.gis_id != this.default_layer_on[0]) {
        item.checked = false;
      }
      if (project_id == 199 && subCategory.gis_id != this.default_layer_on[0]) {
        item.checked = false;
      }
      if (project_id == 224 && subCategory.gis_id != this.default_layer_on[0]) {
        item.checked = false;
      }

    });
    if (project_id == 7 && subCategory.gis_id != this.default_layer_on[0]) {
      localStorage.setItem("selectedLayerList", JSON.stringify(this.selectedLayerList));
    }
    if (project_id == 199 && subCategory.gis_id != this.default_layer_on[0]) {
      localStorage.setItem("selectedLayerList", JSON.stringify(this.selectedLayerList));
    }
    if (project_id == 224 && subCategory.gis_id != this.default_layer_on[0]) {
      localStorage.setItem("selectedLayerList", JSON.stringify(this.selectedLayerList));
    }
  }

  // Method to check if all items in a subcategory are checked
  isAllCheckedSubCategory(
    categoryIndex: number,
    subCategoryIndex: number
  ): boolean {
    const subCategory = this.selectedLayerList[categoryIndex].items[subCategoryIndex];
    if (subCategory.active) {
      return true;
    }
    else {
      return false;
    }
    //return subCategory.items.every((item) => item.checked);
  }

  // Method to check if none of the items in a subcategory are checked
  isNoneCheckedSubCategory(
    categoryIndex: number,
    subCategoryIndex: number
  ): boolean {
    const subCategory =
      this.selectedLayerList[categoryIndex].items[subCategoryIndex];
    return subCategory.items.every((item) => !item.checked);
  }

  // Method to check if some (but not all) items in a subcategory are checked
  isPartiallyCheckedSubCategory(
    categoryIndex: number,
    subCategoryIndex: number
  ): boolean {
    const subCategory =
      this.selectedLayerList[categoryIndex].items[subCategoryIndex];
    const totalItems = subCategory.items.length;
    const checkedItems = subCategory.items.filter(
      (item) => item.checked
    ).length;
    return checkedItems > 0 && checkedItems < totalItems;
  }
  toggleAllItems(
    event: Event,
    categoryIndex: number,
    subCategoryIndex: number
  ) {
    const isChecked = (event.target as HTMLInputElement).checked;

    if (isChecked) {
      this.checkAllSubCategory(categoryIndex, subCategoryIndex);
    } else {
      this.uncheckAllSubCategory(categoryIndex, subCategoryIndex);
    }
  }
  resetPosition(draggableElement: any): void {
    // Reset the transform style applied by CDK drag and drop
    const nativeElement = draggableElement.element.nativeElement;
    nativeElement.style.transform = 'none';

    // Reset the CDK Drag internal position
    draggableElement.reset();

    // Optionally, reset the top and left styles if you want to move the element back to its original position
    nativeElement.style.top = '0px';
    nativeElement.style.left = '0px';
  }
  addProjectDialog() {
    if (this.platformService.isBrowser()) {
      const addProjectModal = new bootstrap.Modal(
        document.getElementById('addProjectModal'),
        { backdrop: 'static', focus: true, keyboard: false }
      );
      addProjectModal._element.addEventListener('hide.bs.modal', () => { });
      addProjectModal._element.addEventListener('hidden.bs.modal', () => {
        addProjectModal && addProjectModal.dispose();
        this.addProjectForm = this.fb.group({});
      });
      addProjectModal._element.addEventListener('show.bs.modal', () => {
        this.addProjectForm = this.fb.group({
          business_id: ['', Validators.required],
          project_id: ['', Validators.required],
        });
      });
      addProjectModal._element.addEventListener('shown.bs.modal', () => { });
      addProjectModal.show();
      this.get_all_access_businesses();
    }
    return false;
  }

  // Export Layout Format
  exportLayoutForm: FormGroup;
  saveDrawingForm: FormGroup;
  saveDrawingNameForm: FormGroup;
  addTextToMapForm: FormGroup;
  exportMapOnlyForm: FormGroup;

  templates = [
    { value: 'a3-landscape', label: 'A3 Landscape' },
    { value: 'a3-portrait', label: 'A3 Portrait' },
    { value: 'a4-landscape', label: 'A4 Landscape' },
    { value: 'a4-portrait', label: 'A4 Portrait' },
    { value: 'letter-ansi-a-landscape', label: 'Letter ANSI A Landscape' },
    { value: 'letter-ansi-a-portrait', label: 'Letter ANSI A Portrait' },
    { value: 'tabloid-ansi-b-landscape', label: 'Tabloid ANSI B Landscape' },
    { value: 'tabloid-ansi-b-portrait', label: 'Tabloid ANSI B Portrait' },
  ];

  fileFormats = [
    { label: 'PNG8', value: 'png8' },
    { label: 'PDF', value: 'pdf' },
    { label: 'SVG', value: 'svg' },
    { label: 'JPG', value: 'jpg' },
  ];
  async onExportLayoutFormSubmit(from: any) {
    this.blankBaseMap();
    this.loaderService.show(1);
    this.autoCloseLayerPanel();
    if (this.platformService.isBrowser()) {
      const [Print, PrintTemplate, PrintParameters, esriRequest] = await loadModules([
        'esri/rest/print',
        'esri/rest/support/PrintTemplate',
        'esri/rest/support/PrintParameters',
        'esri/request'
      ]);

      //const url = "https://utility.arcgisonline.com/arcgis/rest/services/Utilities/PrintingTools/GPServer/Export%20Web%20Map%20Task";
      const url =
        'https://gatishaktiadani-agel.adani.com/agserver/rest/services/Utilities/PrintingTools/GPServer/Export%20Web%20Map%20Task';

      if (from == 'print' && this.exportLayoutForm.valid) {
        const template = new PrintTemplate({
          format: this.exportLayoutForm.controls?.['fileFormat'].value,
          exportOptions: {
            dpi: 300,
          },
          layout: this.exportLayoutForm.controls?.['template'].value,
          layoutOptions: {
            titleText: this.exportLayoutForm.controls?.['title'].value,
            layout: 'map-only',
            elementOverrides: {
              'North Arrow': {
                visible: true,
              },
            },
          },
        });

        const params = new PrintParameters({
          view: this.view,
          template: template,
        });

        try {
          const result = await Print.execute(url, params);
          const response = await fetch(result.url);
          const blob = await response.blob();

          const a = document.createElement('a');
          const fileName =
            this.exportLayoutForm.controls?.['fileName'].value || 'download';
          var fileFormat =
            this.exportLayoutForm.controls?.['fileFormat'].value || 'pdf';
          a.href = URL.createObjectURL(blob);
          if (fileFormat == 'png8') {
            fileFormat = 'png';
          }
          a.download = `${fileName}.` + `${fileFormat}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(a.href);
          this.loaderService.hide();
        } catch (error) {
          this.loaderService.hide();
          console.error('Print request failed:', error);
        }
      } else if (from == 'share') {
        this.blankBaseMap();

        const template = new PrintTemplate({
          format: 'jpg',
          exportOptions: {
            dpi: 300,
          },
          layout: 'a4-landscape',
          layoutOptions: {
            titleText: 'Map',
            layout: 'map-only',
            elementOverrides: {
              'North Arrow': {
                visible: true,
              },
            },
          },
        });

        const params = new PrintParameters({
          view: this.view,
          template: template,
        });

        try {
          const result = await Print.execute(url, params);
          const response = await fetch(result.url);
          const blob = await response.blob();

          var currentdate = new Date();
          var datetime =
            currentdate.getDate() +
            '-' +
            currentdate.getMonth() +
            '-' +
            currentdate.getFullYear() +
            '-' +
            currentdate.getHours() +
            '-' +
            currentdate.getMinutes() +
            '-' +
            currentdate.getSeconds();

          const file = new File([blob], datetime + '.jpeg', {
            type: blob.type,
          });

          var form_data = new FormData();
          form_data.append('file', file);
          form_data.append('foldername', 'shareImage');

          this.projectPlanService.upload_file(form_data).subscribe(
            (data: any) => {
              this.loaderService.hide();
              if (data.responseCode == 200) {
                const file_name = file.name;
                // const body = 'Below is the attached image from Adani GSA Project\n' + environment.baseUrl + '/project/getfile/shareImage/' + file_name;
                // window.open(`https://mail.google.com/mail/u/0/?fs=1&tf=cm&to&su=Adani+GSA+Project&body=${encodeURIComponent(body)}`, '_blank');

                // const subject = encodeURIComponent("Adani GSA Project");
                // const body_msg = 'Below is the attached image from Adani GSA Project\n' + environment.baseUrl + '/project/getfile/shareImage/' + file_name;
                // const body = encodeURIComponent(body_msg);
                // window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
                const subject = encodeURIComponent('Adani GSA Project');
                const body_msg =
                  'Below is the attached image from Adani GSA Project\n' +
                  environment.baseUrl +
                  '/project/getfile/shareImage/' +
                  file_name;
                const body = encodeURIComponent(body_msg);
                const recipient = 'example@example.com'; // Add a recipient
                window.open(
                  `mailto:${recipient}?subject=${subject}&body=${body}`,
                  '_blank'
                );

                //window.open('https://mail.google.com/mail/u/0/?fs=1&tf=cm&to&su=Adani+GSA+Project&body=', '_blank');
              }
            },
            (error: any) => {
              this.loaderService.hide();
            }
          );
        } catch (e) {
          this.loaderService.hide();
          console.error('Print request failed:', e);
        }
      }
    }
  }
  addBookmarkModal() {
    if (this.platformService.isBrowser()) {
      const addBookmarkModal = new bootstrap.Modal(
        document.getElementById('addBookmarkModal'),
        {
          backdrop: false,
          focus: true,
          keyboard: false,
        }
      );

      addBookmarkModal._element.addEventListener('hide.bs.modal', () => { });
      addBookmarkModal._element.addEventListener('hidden.bs.modal', () => {
        addBookmarkModal && addBookmarkModal.dispose();
        this.toggleBookmarkModal();
      });

      addBookmarkModal._element.addEventListener('shown.bs.modal', () => { });

      addBookmarkModal.show();
    }
    return false;
  }
  deleteBookmarkModal() {
    if (this.platformService.isBrowser()) {
      const deleteBookmarkModal = new bootstrap.Modal(
        document.getElementById('deleteBookmarkModal'),
        {
          backdrop: false,
          focus: true,
          keyboard: false,
        }
      );
      deleteBookmarkModal.show();
    }
  }

  private undo_stack: any[] = [];
  private redo_stack: any[] = [];
  drawn_feature_for_kml_arr: any[] = [];
  searchWidget: any;
  // Initialize map
  async initializeMap() {
    try {
      var lat: any = localStorage.getItem("project_lat");
      var long: any = localStorage.getItem("project_long");
      this.center = [long, lat];

      const [EsriMap, EsriMapView, GraphicsLayer, Compass, MapImageLayer, TextBoxInput] =
        await loadModules([
          'esri/Map',
          'esri/views/MapView',
          'esri/layers/GraphicsLayer',
          'esri/widgets/Compass',
          'esri/layers/MapImageLayer', // ✅ Added this import
          'esri/form/elements/inputs/TextBoxInput'
        ]);

      this.graphicsLayer = new GraphicsLayer();

      // ✅ Create India States Boundary Layer
      // const indiaStatesBoundaryLayer = new MapImageLayer({
      //   url: 'https://gatishaktiadani-agel.adani.com/server/rest/services/TEST/IndiaStatesBoundary/MapServer',
      //   title: 'India States Boundary',
      // });

      const mapProperties: __esri.MapProperties = {
        basemap: this.basemap,
        layers: [
          //indiaStatesBoundaryLayer, // ✅ Added as first layer
          this.graphicsLayer,
        ],
      };

      this.map = new EsriMap(mapProperties);

      this.mapViewProperties = {
        container: 'mapLive',
        center: this.center,
        zoom: this.zoom,
        constraints: {
          minZoom: this.minZoom,
          maxZoom: this.maxZoom,
        },
        map: this.map,
        ui: {
          components: ['scaleBar'],
        },
      };

      this.view = new EsriMapView(this.mapViewProperties);

      this.view.when(() => {
        this.mapLoaded();
        if (this.basemap === 'satellite') {
          this.googleHybridBaseMap();
        }
      });

      // ✅ Optional: Confirm when the layer has loaded
      // indiaStatesBoundaryLayer.when(() => {
      //   const sublayer = indiaStatesBoundaryLayer.allSublayers.find(s => s.id === 0); // Change ID if needed

      //   if (sublayer) {
      //     sublayer.renderer = {
      //       type: "simple", // autocasts as new SimpleRenderer()
      //       symbol: {
      //         type: "simple-fill",
      //         color: [255, 255, 255, 0.1], // light transparent fill
      //         outline: {
      //           color: [255, 165, 0, 1], // 🟠 orange boundary color
      //           width: 2
      //         }
      //       }
      //     };
      //   }
      // });

      // === Overview Map setup ===
      const mapPropertiesOverView: __esri.MapProperties = {
        basemap: this.basemap,
      };
      this.mapOverView = new EsriMap(mapPropertiesOverView);
      this.mapViewPropertiesOverView = {
        container: 'overviewDiv',
        center: this.center,
        zoom: this.zoom,
        constraints: { rotationEnabled: false },
        map: this.mapOverView,
        ui: { components: ['attribution'] },
      };
      this.viewOverView = new EsriMapView(this.mapViewPropertiesOverView);

      this.viewOverView.when(() => {
        this.view.when(() => {
          this.setup();
          if (this.basemap === 'satellite') {
            this.googleHybridBaseMap();
          }
        });

        const textBoxInput = new TextBoxInput({
          minLength: 10,
          maxLength: 30,
        });
      });

      this.sktechViewModelColourSetter();

      const compass = new Compass({
        view: this.view,
      });
      this.view.ui.add(compass, 'top-right');

    } catch (error) {
      console.log(error);
    }
    this.initializeMapClickHandler();
  }





  private clearredo_stack(): void {
    this.redo_stack = [];
  }

  undo_btn: boolean = true;
  redo_btn: boolean = true;
  updateUndoRedoButtons(): void {
    if (this.undo_stack.length == 0) {
      this.undo_btn = true;
    } else {
      this.undo_btn = false;
    }

    if (this.redo_stack.length == 0) {
      this.redo_btn = true;
    } else {
      this.redo_btn = false;
    }
  }

  drawnFeatureMeasurementValueArr: any[] = [];

  async sktechViewModelColourSetter() {
    const [SketchViewModel, geometryEngine, Graphic] = await loadModules([
      'esri/widgets/Sketch/SketchViewModel',
      'esri/geometry/geometryEngine',
      'esri/Graphic',
    ]);

    this.sketchVM = new SketchViewModel({
      view: this.view,
      layer: this.graphicsLayer,
      updateOnGraphicClick: false,
      defaultUpdateOptions: {
        toggleToolOnClick: false,
      },
      pointSymbol: {
        type: 'simple-marker',
        style: 'circle',
        color: this.drawingColour.controls['fill_colour'].value,
        size: '8px',
        outline: {
          color: this.drawingColour.controls['border_colour'].value,
          width: this.drawingColour.controls['border_width'].value,
        },
      },
      polylineSymbol: {
        type: 'simple-line',
        color: this.drawingColour.controls['fill_colour'].value,
        outline: {
          color: this.drawingColour.controls['border_colour'].value,
          width: this.drawingColour.controls['border_width'].value,
        },
        width: this.drawingColour.controls['border_width'].value,
        style: 'solid',
      },
      polygonSymbol: {
        type: 'simple-fill',
        color: this.drawingColour.controls['fill_colour'].value,
        style: 'solid',
        outline: {
          color: this.drawingColour.controls['border_colour'].value,
          width: this.drawingColour.controls['border_width'].value,
        },
      },
    });

    this.sketchVM.on('create', (event: any) => {
      if (event.state === 'complete') {
        this.currentGraphic = event.graphic;
        this.graphicsLayer.add(this.currentGraphic);

        if (this.currentGraphic.geometry.type == 'polyline') {
          var length = geometryEngine.planarLength(
            this.currentGraphic.geometry,
            'meters'
          );

          const point = {
            //Create a point
            type: 'point',
            longitude: event.graphic.geometry.extent.center.longitude,
            latitude: event.graphic.geometry.extent.center.latitude,
          };
          const textSymbol = {
            type: 'text', // autocasts as new TextSymbol()
            angle: 90,
            color: 'green',
            font: {
              // autocast as new Font()
              family: 'Just Another Hand',
              size: 12,
            },
          };

          const pointGraphic: any = new Graphic({
            geometry: point,
            symbol: {
              type: 'text',
              color: '#7A003C',
              text: length.toFixed() + ' - m',
              font: {
                size: 12,
                family: 'Arial',
              },
            },
          });

          this.view.graphics.add(pointGraphic);
          this.drawnFeatureMeasurementValueArr.push(pointGraphic);
          //this.graphicsLayer.add(pointGraphic);
        } else if (this.currentGraphic.geometry.type == 'polygon') {
          var area: any = geometryEngine.geodesicArea(
            this.currentGraphic.geometry,
            'square-meters'
          );

          const point = {
            //Create a point
            type: 'point',
            longitude: event.graphic.geometry.centroid.longitude,
            latitude: event.graphic.geometry.centroid.latitude,
          };

          const pointGraphic: any = new Graphic({
            geometry: point,
            symbol: {
              type: 'text',
              color: '#7A003C',
              text: area.toFixed() + ' - sq.m',
              font: {
                size: 12,
                family: 'Arial',
              },
            },
          });

          this.view.graphics.add(pointGraphic);
          this.drawnFeatureMeasurementValueArr.push(pointGraphic);
        }

        this.drawActive = false;
        this.opts_feature.include.push(this.currentGraphic);
        this.drawn_feature_for_kml_arr.push(this.currentGraphic);
        this.undo_stack.push(this.currentGraphic);
        this.clearredo_stack();
        this.updateUndoRedoButtons();
        this.togglesaveDrawingNameModal();
      } else if (event.state === 'cancel') {
        this.currentGraphic = false;
        this.drawActive = false;
      }
    });

    this.sketchVM.on('update', (event: any) => {
      if (event.state === 'complete' || event.state === 'cancel') {
        this.reshapeActive = false;
        this.transformActive = false;
      }
    });
  }

  async save_drawing_feature_kml() {
    const [SpatialReference, projection, geometryEngine] = await loadModules([
      'esri/geometry/SpatialReference',
      'esri/geometry/projection',
      'esri/geometry/geometryEngine',
    ]);

    let outSpatialReference = new SpatialReference({
      wkid: 4326,
    });
    var placemark = '';

    if (this.drawn_feature_for_kml_arr.length > 0) {
      for (var i = 0; i < this.drawn_feature_for_kml_arr.length; i++) {
        var geometry = projection.project(
          this.drawn_feature_for_kml_arr[i].geometry,
          outSpatialReference
        );

        if (geometry.type === 'polyline') {
          var length = geometryEngine.planarLength(
            this.drawn_feature_for_kml_arr[i].geometry,
            'meters'
          );
          var name = this.drawn_feature_for_kml_arr[i].name;

          placemark +=
            `<Placemark id="008FECF6CA33789AE3D6">
        <name>` +
            name +
            ` - ` +
            length +
            ` m</name>
        <styleUrl>#PolyLineStyle</styleUrl>
        <LineString>
          <coordinates>`;
          geometry.paths.forEach((path) => {
            path.forEach((coord) => {
              placemark += `${coord[0]},${coord[1]},0 `;
            });
          });
          placemark += `</coordinates>
        </LineString>
      </Placemark>`;
        } else if (geometry.type === 'polygon') {
          var area = geometryEngine.geodesicArea(
            this.drawn_feature_for_kml_arr[i].geometry,
            'square-meters'
          );
          var name = this.drawn_feature_for_kml_arr[i].name;

          placemark +=
            `<Placemark id="0269E6DD4533789B4B0D">
              <name>` +
            name +
            ` - ` +
            area +
            ` sq.m^2</name>
              <styleUrl>#transparentPolygonStyle</styleUrl>
              <Polygon>
                <outerBoundaryIs>
                  <LinearRing>
                    <coordinates>`;
          geometry.rings.forEach((ring) => {
            ring.forEach((ring) => {
              placemark += `${ring[0]},${ring[1]},0 `;
            });
          });
          placemark += `</coordinates>
                  </LinearRing>
                </outerBoundaryIs>
              </Polygon>
            </Placemark>`;
        } else if (geometry.type == 'point') {
          var name = this.drawn_feature_for_kml_arr[i].name;

          placemark +=
            `<Placemark id="0269E6DD4533789B4B0D">
            <name>` +
            name +
            `</name> 
                <Point>1
          <coordinates>`;

          placemark += `${geometry.x},${geometry.y},0`;
          placemark += `</coordinates>
          </Point>
        </Placemark>`;
        }
      }

      let kml =
        `<?xml version="1.0" encoding="UTF-8"?>
                <kml xmlns="http://www.opengis.net/kml/2.2" xmlns:gx="http://www.google.com/kml/ext/2.2" xmlns:kml="http://www.opengis.net/kml/2.2" xmlns:atom="http://www.w3.org/2005/Atom">
                <Document><Style id="transparentPolygonStyle">
                <PolyStyle>
                  <color>7d00ff00</color>
                  <outline>1</outline>
                </PolyStyle>
              </Style>
              <Style id="PolyLineStyle">
                <LineStyle>
                  <color>7d00ff00</color>      
                  <width>3</width> 
                </LineStyle>
              </Style>` +
        placemark +
        `</Document></kml>`;
      const blob = new Blob([kml], {
        type: 'application/vnd.google-earth.kml+xml',
      });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      //a.download = 'DrawTools.kml';
      a.download = this.saveDrawingForm.controls['file_name'].value + '.kml';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this.saveDrawingForm.reset();
      this.toggleToolsModal();
    } else {
      this.toastService.show(
        'Error',
        'No Feature Found on Map. Please Draw Feature to Save',
        'error'
      );
    }
  }

  undo_click: number = 0;
  redo_click: number = 0;
  undo_disable: boolean = true;
  redo_arr: any[] = [];
  undo_arr: any[] = [];

  getUndoRedoTools(type: any): void {
    if (type === 'undo') {
      if (this.undo_stack.length > 0) {
        const action = this.undo_stack.pop();
        if (action) {
          this.graphicsLayer.remove(action);
          this.redo_stack.push(action);
          this.drawn_feature_for_kml_arr.pop();
          this.updateUndoRedoButtons();
        }
      }
    } else if (type === 'redo') {
      if (this.redo_stack.length > 0) {
        const action = this.redo_stack.pop();
        if (action) {
          this.graphicsLayer.add(action);
          this.undo_stack.push(action);
          this.drawn_feature_for_kml_arr.push(action);
          this.updateUndoRedoButtons();
        }
      }
    }
  }

  /*
  bookmarks: Bookmark[] = [
    {
      name: 'Bookmark name 1',
      image: 'https://dummyimage.com/50x50/CFCFCF/CFCFCF',
      startDate: '01/02/2023',
      endDate: '01/02/2024'
    },
    {
      name: 'Bookmark name 2',
      image: 'https://dummyimage.com/50x50/CFCFCF/CFCFCF',
      startDate: '01/02/2023',
      endDate: '01/02/2024'
    },
    {
      name: 'Bookmark name 3',
      image: 'https://dummyimage.com/50x50/CFCFCF/CFCFCF',
      startDate: '01/02/2023',
      endDate: '01/02/2024'
    },
    {
      name: 'Bookmark name 4',
      image: 'https://dummyimage.com/50x50/CFCFCF/CFCFCF',
      startDate: '01/02/2023',
      endDate: '01/02/2024'
    }
  ];
  */
  //bookmarks: any[] = [];

  drop(event: CdkDragDrop<Bookmark[]>) {
    moveItemInArray(this.bookmarks, event.previousIndex, event.currentIndex);
  }
  // Modal Feedback
  feedbackForm: FormGroup;
  initializeFeedbackForm(): void {
    this.feedbackForm = this.fb.group({
      name: [{ value: '', disabled: true }, [Validators.required]],
      email: [
        { value: '', disabled: true },
        [Validators.required, Validators.email],
      ],
      title: ['', [Validators.required]],
      message: ['', [Validators.required]],
      reason: ['', [Validators.required]],
      attachment: [],
    });
  }
  feedbackModal() {
    if (this.platformService.isBrowser()) {
      const feedbackModal = new bootstrap.Modal(
        document.getElementById('feedbackModal'),
        {
          backdrop: false,
          focus: true,
          keyboard: false,
        }
      );

      feedbackModal._element.addEventListener('hide.bs.modal', () => { });
      feedbackModal._element.addEventListener('hidden.bs.modal', () => {
        this.feedbackForm = this.fb.group({});
        feedbackModal && feedbackModal.dispose();
      });

      feedbackModal._element.addEventListener('show.bs.modal', () => {
        this.initializeFeedbackForm();
      });
      feedbackModal._element.addEventListener('shown.bs.modal', () => { });
      feedbackModal.show();

      var form_data = { user_id: localStorage.getItem('user_id') };
      this.workspaceService.get_user_details_by_user_id(form_data).subscribe(
        (data: any) => {
          if (data.responseCode === 200) {
            feedbackModal.show();
            this.feedbackForm.controls?.['name'].setValue(data.data[0].name);
            this.feedbackForm.controls?.['email'].setValue(
              data.data[0].email_id
            );
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
          }
        },
        (error: any) => { }
      );
    }
    return false;
  }
  // Modal Substation
  substationForm: FormGroup;
  initializeSubstationForm(): void {
    this.substationForm = this.fb.group({
      code: ['', [Validators.required]], // Code: SS-01 (text)
      voltage: ['', [Validators.required]], // Voltage: 220 kv (select)
      transformerCapacity: ['', [Validators.required]], // Transformer Capacity: 20/25 MVA (select)
      transformerVoltage: ['', [Validators.required]], // Transformer Voltage: 33/11 kv (select)
      proposedTransformer: ['', [Validators.required]], // Proposed Transformer: 02 nos (select)
      developedTransformer: ['', [Validators.required]], // Developed Transformer: 02 nos (select)
      developmentStatus: ['', [Validators.required]], // Development Status: Yes (select)
      operational: ['', [Validators.required]], // Operational: 2019 (select)
      developedBy: ['', [Validators.required]], // Developed By: Asea Brown Boveri (ABB) (select)
      attachment: [], // Attachment: (file)
      description: ['', [Validators.required]], // Description: (textarea)
    });
  }

  substationModal() {
    if (this.platformService.isBrowser()) {
      const substationModal = new bootstrap.Modal(
        document.getElementById('substationModal'),
        {
          backdrop: false,
          focus: true,
          keyboard: false,
        }
      );

      substationModal._element.addEventListener('hide.bs.modal', () => { });
      substationModal._element.addEventListener('hidden.bs.modal', () => {
        this.substationForm = this.fb.group({});
        substationModal && substationModal.dispose();
      });

      substationModal._element.addEventListener('show.bs.modal', () => {
        this.initializeSubstationForm();
      });
      substationModal._element.addEventListener('shown.bs.modal', () => { });
      substationModal.show();
    }
    return false;
  }
  // Search Coordinates
  coordinateSearch: FormGroup;
  degreeDecimalForm: FormGroup;
  degreeMinuteSecondForm: FormGroup;
  searchPlaceForm: FormGroup;
  initializeForms(): void {
    this.coordinateSearch = this.fb.group({
      format: ['degreeDecimal'],
    });
    this.degreeDecimalForm = this.fb.group({
      latitude: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?)/),
        ],
      ],
      longitude: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^[-+]?((1[0-7]\d(\.\d+)?|180(\.0+)?|\d{1,2}(\.\d+)?))/
          ),
        ],
      ],
    });

    this.degreeMinuteSecondForm = this.fb.group({
      latitudeDegree: [
        '',
        [Validators.required, Validators.pattern(/^\d{1,3}$/)],
      ],
      latitudeMinutes: [
        '',
        [Validators.required, Validators.pattern(/^\d{1,2}$/)],
      ],
      latitudeSeconds: [
        '',
        [Validators.required, Validators.pattern(/^\d{1,2}(\.\d+)?$/)],
      ],
      longitudeDegree: [
        '',
        [Validators.required, Validators.pattern(/^\d{1,3}$/)],
      ],
      longitudeMinutes: [
        '',
        [Validators.required, Validators.pattern(/^\d{1,2}$/)],
      ],
      longitudeSeconds: [
        '',
        [Validators.required, Validators.pattern(/^\d{1,2}(\.\d+)?$/)],
      ],
    });

    this.searchPlaceForm = this.fb.group({
      // longitude: [
      //   '',
      //   [
      //     Validators.required,
      //     Validators.pattern(
      //       /^[-+]?((1[0-7]\d(\.\d+)?|180(\.0+)?|\d{1,2}(\.\d+)?))/
      //     ),
      //   ],
      // ],
    });

  }

  isDegreeDecimalSelected(): boolean {
    return this.coordinateSearch.get('format').value === 'degreeDecimal';
  }

  isDegreeMinuteSecondSelected(): boolean {
    return this.coordinateSearch.get('format').value === 'degreeMinuteSecond';
  }

  issearchPlaceForm(): boolean {
    return this.coordinateSearch.get('format').value === 'searchPlace';

  }

  logout() {
    this.loginService.IDAMlogOut(this.token);
    //localStorage.removeItem('user_id');
    localStorage.removeItem('token');
    this.authservice.logout();
    this.router.navigate(['/home']);
  }

  mapLoaded() {
    this.view.on('pointer-move', this.showCoordinates.bind(this));
    this.view.on('drag', this.showCoordinates.bind(this));
  }

  async setup() {
    const [Graphic, reactiveUtils] = await loadModules([
      'esri/Graphic',
      'esri/core/reactiveUtils',
    ]);

    const extent3Dgraphic = new Graphic({
      geometry: null,
      symbol: {
        type: 'simple-fill',
        color: [0, 0, 0, 0.5],
        outline: null,
      },
    });
    this.viewOverView.graphics.add(extent3Dgraphic);

    reactiveUtils.watch(
      () => this.view.extent,
      (extent) => {
        this.viewOverView.goTo({
          center: this.view.center,
          scale:
            this.view.scale *
            2 *
            Math.max(
              this.view.width / this.viewOverView.width,
              this.view.height / this.viewOverView.height
            ),
        });
        extent3Dgraphic.geometry = extent;
      },
      {
        initial: true,
      }
    );
  }

  showCoordinates(event: any) {
    const point = this.view.toMap({ x: event.x, y: event.y });
    this.latitude = point.latitude.toFixed(6);
    this.longitude = point.longitude.toFixed(6);
  }

  onSubmitDegreeDecimal() {
    if (this.degreeDecimalForm.valid) {
      let latitude = this.degreeDecimalForm.value.latitude;
      let longitude = this.degreeDecimalForm.value.longitude;

      //this.initializeProjectLocationMarker(longitude,latitude);
      this.view.when(() => {
        // Once the map is loaded, you can add markers and zoom
        this.initializeProjectLocationMarker(
          parseFloat(longitude),
          parseFloat(latitude),
          14
        );
      });
      this.degreeDecimalForm.reset();
    }
  }

  async initializeProjectLocationMarker(
    longitude: any,
    latitude: any,
    zoomLevel: number
  ) {
    this.view.graphics.remove(this.coordinate_search_pointGraphic);
    if (!this.view) {
      console.log('Map view is not initialized.');
      return;
    } else {
      this.view.graphics.removeAll();
    }
    const [Graphic] = await loadModules(['esri/Graphic']);
    // Define the point geometry for the marker
    const point = {
      type: 'point',
      longitude: longitude,
      latitude: latitude,
    };

    // Define the symbol for the marker (a green point)
    const markerSymbol = {
      type: 'simple-marker',
      color: 'green',
      outline: {
        color: [255, 255, 255], // white outline
        width: 1,
      },
    };

    // Create a Graphic and add it to the GraphicsLayer
    this.coordinate_search_pointGraphic = new Graphic({
      geometry: point,
      symbol: markerSymbol,
    });

    this.view.graphics.add(this.coordinate_search_pointGraphic);

    this.view
      .goTo({
        center: [longitude, latitude],
        zoom: zoomLevel,
      })
      .catch((error) => {
        console.error('Error zooming to location:', error);
      });
  }

  clear_coordinate_search() {
    this.degreeMinuteSecondForm.reset();
    this.degreeDecimalForm.reset();
    this.view.graphics.remove(this.coordinate_search_pointGraphic);
  }

  onSubmitDegreeMinute() {
    this.view.graphics.remove(this.coordinate_search_pointGraphic);
    if (this.degreeMinuteSecondForm.valid) {
      let latitudeDegree = this.degreeMinuteSecondForm.value.latitudeDegree;
      let latitudeMinutes = this.degreeMinuteSecondForm.value.latitudeMinutes;
      let latitudeSeconds = this.degreeMinuteSecondForm.value.latitudeSeconds;
      let longitudeDegree = this.degreeMinuteSecondForm.value.longitudeDegree;
      let longitudeMinutes = this.degreeMinuteSecondForm.value.longitudeMinutes;
      let longitudeSeconds = this.degreeMinuteSecondForm.value.longitudeSeconds;

      //this.initializeProjectLocationMarker(longitude,latitude);
      this.view.when(() => {
        // Once the map is loaded, you can add markers and zoom
        let latitudeDirection = 'N';
        let longitudeDirection = 'E';
        const latitude = this.convertDMSToDecimal(
          parseFloat(latitudeDegree),
          parseFloat(latitudeMinutes),
          parseFloat(latitudeSeconds),
          latitudeDirection
        );
        const longitude = this.convertDMSToDecimal(
          parseFloat(longitudeDegree),
          parseFloat(longitudeMinutes),
          parseFloat(longitudeSeconds),
          longitudeDirection
        );
        // const latitude = this.convertDMSToDecimal(22, 51, 50, latitudeDirection);
        // const longitude = this.convertDMSToDecimal(76, 12, 58, longitudeDirection);
        // Use the converted latitude and longitude to zoom to the location
        this.initializeProjectLocationMarker(
          parseFloat(longitude),
          parseFloat(latitude),
          14
        );
      });
      this.degreeMinuteSecondForm.reset();
    }
  }

  convertDMSToDecimal(
    degrees: any,
    minutes: any,
    seconds: any,
    direction: string
  ): any {
    let decimal = degrees + minutes / 60 + seconds / 3600;
    if (direction === 'S' || direction === 'W') {
      decimal = decimal * -1;
    }
    return decimal;
  }

  get_all_access_businesses() {
    let data = { user_id: localStorage.getItem('user_id') };
    this.workspaceService.get_access_businesses_by_user(data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.businesses_access = data.data;
        }
      },
      (error: any) => { }
    );
  }

  onAccessBusinessChange(event: any) {
    if (event.target.value != null) {
      this.project_access = [];
      let data = {
        business_id: event.target.value,
        user_id: localStorage.getItem('user_id'),
      };
      this.workspaceService
        .get_access_project_or_location_by_user(data)
        .subscribe(
          (data: any) => {
            if (data.responseCode === 200) {
              this.project_access = data.data;
            }
          },
          (error: any) => { }
        );
    }
  }

  onAccessSubmit() {
    this.addProjectForm.value['user_id'] = localStorage.getItem('user_id');
    this.addProjectForm.value['project_id'] =
      this.addProjectForm.controls['project_id'].value;
    if (this.addProjectForm.valid) {
      this.workspaceService
        .check_project_location_access(this.addProjectForm.value)
        .subscribe(
          (data: any) => {
            if (data.responseCode === 200) {
              this.toastService.show(
                'Success',
                data.responseMessage,
                'success'
              );
              if (data.data.length != 0) {
                localStorage.setItem('project_id', data.data[0].project_id);
                this.cur_project_name = data.data[0].project_name;
              }
              //this.router.navigate([data.redirectUrl]);
            } else {
              this.toastService.show('Error', data.responseMessage, 'error');
            }
          },
          (error: any) => { }
        );
    }
  }

  initialize_layer_panel() {
    this.menuItems = [];
    this.filteredCategories = [];
    this._curr_project_id = localStorage.getItem('project_id');
    if (this._curr_project_id != 7 && this._curr_project_id != 224) {
      this.toggleOrthoImgBtn.nativeElement.setAttribute('style', 'display: none !important;');
    } else {
      this.toggleOrthoImgBtn.nativeElement.removeAttribute('style');
      this.toggleOrthoImgBtn.nativeElement.setAttribute('style', 'height: 2.5rem;width: 2.5rem;');
    }
    let data = {
      project_id: localStorage.getItem('project_id'),
      user_id: localStorage.getItem('user_id'),
    };
    this.projectPlanService.get_layer_panel_data(data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          //this.menuItems = MenuData;
          let menu_data = [];
          //menu_data.push(data.data);
          this.menuItems = data.data;

          this.menuItems.forEach((item, index) => {
            if (item.items.length > 0) {
              this.searchQuery[index] = '';
              this.filteredCategories[index] = item.items;
            }
          });
        }
      },
      (error: any) => { }
    );
  }

  async measure_line() {
    if (this.AnglecurrentGraphic) {
      this.view.graphics.remove(this.AnglecurrentGraphic);
    }

    if (this.click_event) {
      this.click_event.remove();
    }

    if (this.drawn_polyline_angle) {
      this.view.graphics.remove(this.drawn_polyline_angle);
    }

    const [Measurement, SimpleLineSymbol] = await loadModules([
      'esri/widgets/Measurement',
      'esri/symbols/SimpleLineSymbol',
    ]);

    this.angle_click_measure = false;

    if (this.measurement == undefined) {
      this.measurement = new Measurement({
        view: this.view,
      });
    }

    const lineSymbol = new SimpleLineSymbol({
      color: [255, 0, 0], // RGB red
      width: 2,
    });

    this.measurement.lineSymbol = lineSymbol;

    this.measurement.clear();
    this.view.ui.add(this.measurement, 'top-right');
    this.measurement.activeTool = 'distance';

    // var modal_close_button = document.getElementById("measurement_pop_close_btn");
    // modal_close_button.click();
  }

  async measure_area() {
    if (this.AnglecurrentGraphic) {
      this.view.graphics.remove(this.AnglecurrentGraphic);
    }

    if (this.click_event) {
      this.click_event.remove();
    }

    if (this.drawn_polyline_angle) {
      this.view.graphics.remove(this.drawn_polyline_angle);
    }

    const [Measurement] = await loadModules(['esri/widgets/Measurement']);

    this.angle_click_measure = false;
    if (this.measurement == undefined) {
      this.measurement = new Measurement({
        view: this.view,
      });
    }

    this.measurement.clear();
    this.view.ui.add(this.measurement, 'top-right');
    this.measurement.activeTool = 'area';
    // var modal_close_button = document.getElementById("measurement_pop_close_btn");
    // modal_close_button.click();
  }

  map_extent: any;
  clear_measurement() {
    if (this.measurement != undefined) {
      this.measurement.clear();
    }

    if (this.AnglecurrentGraphic) {
      this.view.graphics.remove(this.AnglecurrentGraphic);
    }

    for (var i = 0; i < this.drawnFeatureMeasurementValueArr.length; i++) {
      this.view.graphics.remove(this.drawnFeatureMeasurementValueArr[i]);
    }

    this.angle_click_measure = false;
    this.view.graphics.remove(this.drawn_polyline_angle);
    this.angle_points_arr = [];
    this.angle_click = 0;
    // var modal_close_button = document.getElementById("measurement_pop_close_btn");
    // modal_close_button.click();
  }

  clear_all_draw_feature() {
    // var modal_close_button = document.getElementById("measurement_pop_close_btn");
    // modal_close_button.click();

    for (var i = 0; i < this.drawnFeatureMeasurementValueArr.length; i++) {
      this.view.graphics.remove(this.drawnFeatureMeasurementValueArr[i]);
    }

    for (var i = 0; i < this.textPointGraphic_arr.length; i++) {
      this.view.graphics.remove(this.textPointGraphic_arr[i]);
    }

    this.graphicsLayer.removeAll();
    this.drawn_feature_for_kml_arr = [];
    this.redo_stack = [];
    this.undo_stack = [];
    this.updateUndoRedoButtons();
    //this.get_undo_redo_tools('undo' , '');
  }

  get_feedback_img(event: any) {
    //this.feedback_img = event.target.files[0];
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.show('Error', 'Only PDF,JPG, or PNG files are allowed.', 'error');
        this.feedbackForm.get('attachment')?.reset();
        this.feedback_img = undefined;
        return;
      }
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.toastService.show('Error', 'File size must not exceed 10MB.', 'error');
        this.feedbackForm.get('attachment')?.reset();
        this.feedback_img = undefined;
        return;
      }
      this.feedback_img = file;
    }
  }

  onSubmitFeedback(layer_name: any, feature_id: any) {
    var form_data = new FormData();

    console.log(this.feedback_img);
    console.log(this.feedbackForm.value);

    this.feedbackForm.value['flag'] = 'create';
    this.feedbackForm.value['raised_by'] = localStorage.getItem('user_id');
    this.feedbackForm.value['module_layer_component'] = layer_name;
    this.feedbackForm.value['feature_id'] = feature_id;
    console.log(this.feedbackForm.value);

    form_data.append('feedback_image', this.feedback_img);
    form_data.append('data', JSON.stringify(this.feedbackForm.value));

    this.projectPlanService.post_layer_feedback(form_data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show(
            'Feedback Save Successfully',
            data.responseMessage,
            'success'
          );
          var modal_close_button = document.getElementById(
            'feedback_form_close'
          );
          modal_close_button.click();
        }
      },
      (error: any) => { }
    );
  }

  async sketch_feature(event: any) {
    const toolType = event.target.value;
    this.sketchVM = null;
    await this.sktechViewModelColourSetter();
    this.sketchVM.create(toolType);
    //this.modify_feature();
  }

  angle_points_arr: any[] = [];
  angle_click = 0;
  angle_toggle_click: boolean = false;

  async addStraightLineViewAngle(vertices: any) {
    const [Graphic] = await loadModules(['esri/Graphic']);

    var start_end_arr = [];

    start_end_arr = [
      [
        [vertices[0] + 3000, vertices[1] + 3000],
        [vertices[0] - 3000, vertices[1] - 3000],
      ],
    ];

    let starightpolyline = {
      type: 'polyline',
      paths: start_end_arr,
      spatialReference: {
        latestWkid: 3857,
        wkid: 102100,
      },
    };

    var angle_staright_line = new Graphic({
      geometry: starightpolyline,
      symbol: {
        type: 'simple-line',
        color: [4, 90, 141],
        width: 2,
      },
    });
    this.view.graphics.add(angle_staright_line);
  }

  click_event: any;
  async angle_Feature() {
    this.view.graphics.remove(this.drawn_polyline_angle);

    this.angle_points_arr = [];
    this.angle_click = 0;
    if (this.measurement != undefined) {
      this.measurement.clear();
    }

    this.angle_toggle_click = !this.angle_toggle_click;

    const [Draw] = await loadModules(['esri/views/draw/Draw']);
    let draw = new Draw({
      view: this.view,
    });

    let action = draw.create('polyline');

    if (this.click_event) {
      this.click_event.remove();
    }

    this.click_event = action.on('vertex-add', (evt) => {
      this.angle_click = this.angle_click + 1;
      this.angle_points_arr.push(evt.vertices);
      this.addStraightLineViewAngle(evt.vertices[0]);

      if (this.angle_click == 2) {
        this.computeAngle(evt.vertices[0], evt.vertices[1]);
        draw.destroy();
      }
      this.createPolylineGraphicAngle(evt.vertices);
    });
  }

  drawn_polyline_angle: any;

  async createPolylineGraphicAngle(vertices) {
    const [Graphic] = await loadModules(['esri/Graphic']);

    this.view.graphics.removeAll();
    let polyline = {
      type: 'polyline',
      paths: vertices,
      spatialReference: this.view.spatialReference,
    };

    this.drawn_polyline_angle = new Graphic({
      geometry: polyline,
      symbol: {
        type: 'simple-line',
        color: [4, 90, 141],
        width: 2,
        cap: 'round',
        join: 'round',
      },
    });
    this.view.graphics.add(this.drawn_polyline_angle);
  }

  measured_angle: any = 0 + '°';
  angle_click_measure: boolean = false;
  computeAngle(pointA, pointB) {
    var angleRadians = Math.atan2(pointB[1] - pointA[1], pointB[0] - pointA[0]);
    var angleDeg =
      (Math.atan2(pointB[1] - pointA[1], pointB[0] - pointA[0]) * 180) /
      Math.PI;
    this.measured_angle = angleDeg.toFixed(2) + '°';
    this.angle_click_measure = true;
    console.log(angleDeg);
  }

  modify_feature() {
    this.view.on('click', (event: any) => {
      this.view.hitTest(event, this.opts_feature).then((response: any) => {
        if (response.results.length) {
          const graphic = response.results[0].graphic;
          this.sketchVM.update([graphic], {
            tool: 'transform',
            toggleToolOnClick: false,
          });
        }
      });
    });
  }
  isFullScreen: boolean = false;
  toggleFullScreen() {
    let elem = document.documentElement;
    if (!document.fullscreenElement) {
      let methodToBeInvoked =
        elem.requestFullscreen ||
        elem['webkitRequestFullscreen'] ||
        elem['mozRequestFullScreen'] ||
        elem['msRequestFullscreen'];
      if (methodToBeInvoked) methodToBeInvoked.call(elem);
      this.isFullScreen = true;
    } else {
      // Exit fullscreen
      let exitFullscreen =
        document.exitFullscreen ||
        document['webkitExitFullscreen'] ||
        document['mozCancelFullScreen'] ||
        document['msExitFullscreen'];
      if (exitFullscreen) exitFullscreen.call(document);
      this.isFullScreen = false;
    }
  }

  module_name: any[] = [];

  async showHideLayer(event: any, category: any, flag: any): Promise<void> {
    const [FeatureLayer] = await loadModules(["esri/layers/FeatureLayer"]);
    const selectedPlotsValues = this.selectedPlots.map((x) => x.value);

    try {
      if (flag === 'checkbox') {
        if (category.gis_id === 1000) {
          await this.loadRasterDataFromLayerPanel(
            1000,
            event.target.checked,
            category.name,
          );
          return;
        }

        if (event.target.checked) {
          if (event.target.attributes.gis_id.value != 0) {
            const featureLayerOptions: any = {
              url:
                this.projectPlanService.getCurrentProjectServiceUrl() +
                parseInt(event.target.attributes.gis_id.value),
              outFields: ['*'],
              definitionExpression: this.createPlotwiseFilterQuery(
                category.gis_id,
                selectedPlotsValues,
              ),
            };

            const adaniLayer = new FeatureLayer(featureLayerOptions);
            this.map?.add(adaniLayer);
            this.opts_layer.include.push(adaniLayer);

            const key = `${category.name}-${category.gis_id}`;
            this.active_layer_on_map[key] = adaniLayer;
            this.default_layer_map[key] = category.gis_id;

            localStorage.setItem(
              'default_layer_map',
              JSON.stringify(this.default_layer_map),
            );

            await this.runWithDelayedLoader(async () => {
              await adaniLayer.load();
              await this.handleZoomLogic(adaniLayer, category);
              await this.postLayerAddOperations(adaniLayer);
            });
          }
        } else {
          await this.removeLayer(category);
        }

        return;
      }

      if (category.gis_id === 1000) {
        await this.loadRasterDataFromLayerPanel(1000, true, category.name);
        return;
      }

      const key = `${category.name}-${category.gis_id}`;
      if (!this.active_layer_on_map.hasOwnProperty(key)) {
        const featureLayerOptions: any = {
          url:
            this.projectPlanService.getCurrentProjectServiceUrl() +
            parseInt(category.gis_id),
          outFields: ['*'],
          definitionExpression: this.createPlotwiseFilterQuery(
            category.gis_id,
            selectedPlotsValues,
          ),
        };

        const adaniLayer = new FeatureLayer(featureLayerOptions);
        this.map?.add(adaniLayer);
        this.opts_layer.include.push(adaniLayer);
        this.active_layer_on_map[key] = adaniLayer;
        this.default_layer_map[key] = category.gis_id;

        localStorage.setItem(
          'default_layer_map',
          JSON.stringify(this.default_layer_map),
        );

        for (let i = 0; i < this.selectedLayerList.length; i++) {
          const layer: any = this.selectedLayerList[i];
          if (layer.items.length > 0) {
            this.module_name[layer.name] = layer.name;
          }
        }

        await this.runWithDelayedLoader(async () => {
          await adaniLayer.load();
          await this.handleZoomLogic(adaniLayer, category);
          await this.postLayerAddOperations(adaniLayer);
          this.map?.reorder(this.graphicsLayer, this.map.layers.length - 1);
        });
      }
    } catch (error) {
      console.error('Error in showHideLayer:', error);
    }
  }


  async postLayerAddOperations(layer: any) {
    this.swipeTool('panel');
    this.OpacityTool('panel');
    this.get_feature_layer_spatial();
    this.get_source_layer_in_by_layer_proximity();
    this.updateLegend();
    this.reOrderLayerList();
  }

  async removeLayer(category: any) {
    const key = `${category.name}-${category.gis_id}`;
    const layer = this.active_layer_on_map[key];

    if (layer) {
      this.map?.remove(layer);
      delete this.active_layer_on_map[key];
      delete this.default_layer_map[key];

      localStorage.setItem(
        'default_layer_map',
        JSON.stringify(this.default_layer_map)
      );

      this.get_feature_layer_spatial();
      this.get_source_layer_in_by_layer_proximity();
      this.swipeTool('panel');
      this.OpacityTool('panel');
      this.updateLegend();
      this.reOrderLayerList();
    }
  }
  async handleZoomLogic(layer: any, category: any) {
    if (category.module_name === 'Business') {
      const currentScale = this.view.scale;
      const minScale = layer.minScale;
      const maxScale = layer.maxScale;

      if (currentScale > minScale || currentScale < maxScale) {
        const extent = layer.fullExtent;
        const center = extent.center;

        this.view.constraints = {
          ...this.view.constraints,
          snapToZoom: false
        };

        await this.view.goTo(
          { center, scale: minScale },
          { duration: 3000 }
        );
      }
    } else {
      this.zoomToLayer(layer);
    }
  }

  @HostListener('keydown.esc', ['$event'])
  onEsc(event: KeyboardEvent) { }

  map_info_click_handler: any;
  layer_name: any;
  objectid: any;
  feature_id: any;
  gis_layer_id_for_edit_feature: any;
  clicked_layer_attributes: any = {};
  clicked_layers_on_map: any[] = [];
  land_development_click: boolean = false;
  land_development_layer: any;
  port_development_click: boolean = false;
  port_development_layer: any[] = [];

  async add_ports_building_facilities() {
    //var port_development_layer_layer_id_arr = [30, 34, 31, 32, 33, 52, 35, 40, 41, 42, 43, 44];
    var port_development_layer_layer_id_arr = [];
    var project_id: any = localStorage.getItem('project_id');
    if (parseInt(project_id) == 7) {
      port_development_layer_layer_id_arr = [
        'Port Buildings-30',
        'Port Facilities-34',
        'Parking-31',
        'Pathways-32',
        'Lawn-33',
        'Port Amenities-52',
        'Sub-Station & DG-35',
        'Water Pumping Station-40',
        'Water Storage-41',
        'Fire Pumping Station-42',
        'Fire Water Storage-43',
        'Gate Complex-44',
      ];
    } else if (parseInt(project_id) == 199) {
      port_development_layer_layer_id_arr = [
        'Port Buildings-10',
        'Sub-Station & DG-13',
        'Water Storage-14',
        'Gates-3'
      ];
    } else if (parseInt(project_id) == 224) {
      port_development_layer_layer_id_arr = [
        'Plant Buildings-6',
        'Roads and Pathways-32',
        'Parking-19',
        'Landscape-21',
        'Labour Colony-33',
        'Employee Township-34'
      ];
    }

    const [FeatureTable, FeatureLayer, Swipe, SimpleFillSymbol, Graphic] =
      await loadModules([
        'esri/widgets/FeatureTable',
        'esri/layers/FeatureLayer',
        'esri/widgets/Swipe',
        'esri/symbols/SimpleFillSymbol',
        'esri/Graphic',
      ]);
    this.port_development_click = !this.port_development_click;
    if (this.port_development_click == false) {
      //this.map.remove(this.port_development_layer);

      for (var j = 0; j < port_development_layer_layer_id_arr.length; j++) {
        this.map.remove(
          this.port_development_layer[
          'ports_layer_' + port_development_layer_layer_id_arr[j]
          ]
        );
        delete this.active_layer_on_map[port_development_layer_layer_id_arr[j]];
        delete this.port_development_layer[
          'ports_layer_' + port_development_layer_layer_id_arr[j]
        ];
      }
      this.updateLegend();

      console.log(this.port_development_layer);
    } else {
      for (var i = 0; i < port_development_layer_layer_id_arr.length; i++) {
        if (
          port_development_layer_layer_id_arr[i].split('-')[1] == 'Station & DG'
        ) {
          var port_development_layer_feature = await new FeatureLayer({
            url:
              this.projectPlanService.getCurrentProjectServiceUrl() +
              parseInt(port_development_layer_layer_id_arr[i].split('-')[2]),
            //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
            outFields: ['*'],
          });
        } else {
          var port_development_layer_feature = await new FeatureLayer({
            url:
              this.projectPlanService.getCurrentProjectServiceUrl() +
              parseInt(port_development_layer_layer_id_arr[i].split('-')[1]),
            //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
            outFields: ['*'],
          });
        }
        this.map.add(port_development_layer_feature);
        this.port_development_layer[
          'ports_layer_' + port_development_layer_layer_id_arr[i]
        ] = port_development_layer_feature;
        this.opts_layer.include.push(port_development_layer_feature);
        this.active_layer_on_map[port_development_layer_layer_id_arr[i]] =
          port_development_layer_feature;
      }
      this.updateLegend();
      console.log(this.port_development_layer);
    }

  }

  inverter_development_click: boolean = false;
  inverter_development_layer: any = {};
  lastSelectedInverter: string;

  async add_inverter_layer() {
    let khavda_development_layer_layer_id_arr: string[] = ['String_Inverters-23', 'Module_String-0'];

    const [FeatureTable, FeatureLayer, Swipe, SimpleFillSymbol, Graphic] = await loadModules([
      'esri/widgets/FeatureTable',
      'esri/layers/FeatureLayer',
      'esri/widgets/Swipe',
      'esri/symbols/SimpleFillSymbol',
      'esri/Graphic',
    ]);

    this.inverter_development_click = !this.inverter_development_click;

    if (!this.inverter_development_click) {

      this.removeAllLayersAndTables();
      this.view.graphics.removeAll();
      return;
    }

    this.idt_development_click = false;
    this.substation_development_click = false;
    this.asset_connection_click = false;
    this.removeAllLayersAndTables();
    this.view.graphics.removeAll();

    this.toastService.show('Info', 'Click on Inverter to see connected Module Strings', 'info');

    for (const layerId of khavda_development_layer_layer_id_arr) {
      const featureLayer = new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + parseInt(layerId.split('-')[1]),
        outFields: ['*'],
      });

      this.map.add(featureLayer);
      this.inverter_development_layer[layerId] = featureLayer;
      this.opts_layer.include.push(featureLayer);
      this.active_layer_on_map[layerId] = featureLayer;
    }

    this.updateLegend();

    if (this.inverter_development_click) {
      this.clicked_layers_on_map = [];
      this.infoFeatureHighlight_arr = [];
      this.autoCloseLayerPanel();

      this.map_info_click_handler = this.view.on('click', (event: any) => {
        this.infoFeatureHighlight_arr.forEach((item) => this.view.graphics.remove(item));
        this.info_value_of_layer = [];

        if (!this.inverter_development_click) return;

        this.view.hitTest(event).then((response: any) => {
          if (!response.results.length) return;

          this.showAllInformation = false;
          this.info_value_of_layer = [];
          this.clicked_layer_attributes = [];
          this.clicked_layers_on_map = [];

          let graphic = response.results.length == 5 ? response.results[2].graphic : (response.results.length == 4 ? response.results[1].graphic : response.results[0].graphic);

          // if (!graphic?.layer?.layerId) return;

          graphic.layer.fields.forEach((field: any) => {
            const alias = field.alias;
            const value = graphic.attributes[field.name];
            this.clicked_layer_attributes[alias] =
              field.type === 'double' || field.type === 'single'
                ? parseFloat(value.toFixed(2))
                : value;
          });

          // remove query result graphics
          this.featureGraphicAttributeQuery_arr.forEach(g =>
            this.view.graphics.remove(g)
          );
          this.featureGraphicAttributeQuery_arr = [];

          // remove highlight graphics
          this.infoFeatureHighlight_arr.forEach(g =>
            this.view.graphics.remove(g)
          );
          this.infoFeatureHighlight_arr = [];

          // USE HELPER FUNCTION HERE
          response.results.forEach((layerItem: any) => {
            if (!layerItem.layer.hasOwnProperty('layerId')) return;

            this.clicked_layers_on_map.push(layerItem);
            if (this.exclude_layer_gis_id_info.includes(layerItem.layer.layerId)) return;

            const highlightGraphic = this.drawFeatureGraphic(layerItem.graphic, Graphic);
            this.infoFeatureHighlight_arr.push(highlightGraphic);

          });

          Object.keys(this.clicked_layer_attributes).forEach((key) => {
            const value = this.clicked_layer_attributes[key];
            this.info_value_of_layer.push({
              key: key.toUpperCase(),
              value: value,
              type: typeof value,
            });
          });

          const layerName = graphic.layer?.sourceJSON?.name || '';

          // --------------------------------------------------
          // 🔁 STRING CLICK → highlight string + inverter
          // --------------------------------------------------
          if (layerName === 'Module_String') {

            // Highlight clicked STRING 
            const stringHighlight = this.drawFeatureGraphic(graphic, Graphic);
            if (stringHighlight) {
              this.view.graphics.add(stringHighlight);
              this.featureGraphicAttributeQuery_arr.push(stringHighlight);
            }

            // Extract STRING_CODE
            const stringCode = graphic.attributes['String_Code'];
            if (!stringCode) return;

            // Example STRING_CODE: BLK01-INV02-STR05
            const parts = stringCode.split('-');
            if (parts.length < 2) return;

            const blockNo = parts[0];
            const blkName = parts[1];
            const invID = parts[4];

            // 🔍 Query connected inverter
            const inverterLayer = this.active_layer_on_map['String_Inverters-23'];
            const invQuery = inverterLayer.createQuery();
            //invQuery.where = `INVERTER_NO LIKE '%${blkName}%' AND INVERTER_NO LIKE '%${invID}%'`;
            invQuery.where = `INVERTER_NO LIKE '%${blockNo}%' AND INVERTER_NO LIKE '%${blkName}%' AND INVERTER_NO LIKE '%${invID}%' `;


            inverterLayer.queryFeatures(invQuery).then((res: any) => {
              res.features.forEach((f: any) => {
                // const g = this.drawFeatureGraphic(f, Graphic);
                // if (g) {
                //   this.view.graphics.add(g);
                //   this.featureGraphicAttributeQuery_arr.push(g);
                // }

                const pinkGraphic = new Graphic({
                  geometry: f.geometry,
                  symbol: {
                    type: "simple-fill",
                    color: [255, 105, 180, 1],    // pink
                    style: "solid",
                    outline: {
                      color: [255, 20, 147, 1],    // blue
                      width: 3
                    }
                  },
                  attributes: f.attributes
                });

                this.view.graphics.add(pinkGraphic);
                this.featureGraphicAttributeQuery_arr.push(pinkGraphic);
              });
            });

            // Optional: update summary card
            this.updateAssetSummaryCard({
              assetType: 'String',
              assetName: stringCode,

              inverterCount: 1,
              invLayerID: inverterLayer.layerId,
              invQuery: invQuery.where,

              strCount: 1,
              stringLayerID: graphic.layer.layerId,
              stringQuery: `STRING_CODE='${stringCode}'`
            });

            // ⭐ STOP HERE so inverter-click logic doesn’t run
            return;
          }


          const selInvNum = this.info_value_of_layer.find((x) => x.key === 'INVERTER NO')?.value;
          if (!selInvNum) return;

          // ------------------------------------------------------------
          // 🔁 If SAME INVERTER clicked → remove table + card + graphics
          // ------------------------------------------------------------
          if (this.lastSelectedInverter === selInvNum) {

            // remove feature graphics used for attribute queries and highlights
            this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
            this.featureGraphicAttributeQuery_arr = [];

            this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
            this.infoFeatureHighlight_arr = [];

            // clear table UI
            this.feature_table_arr = [];
            const tableContainer = document.getElementById('featureTableContainer');
            if (tableContainer) {
              tableContainer.style.display = 'none';
              tableContainer.innerHTML = '';
            }
            try {
              const container = this.featureTableContainer?.nativeElement;
              if (container && container.classList.contains('show')) {
                const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
                collapseInstance.hide();
              }
            } catch (e) {
              console.warn('collapse error', e);
            }

            //remove theasset summary card 
            const assetCard = document.getElementById('assetSummaryCard');
            if (assetCard) { assetCard.style.display = 'none'; assetCard.innerHTML = ''; }
            this.lastSelectedInverter = null;

            // ⭐ IMPORTANT: Stop here so nothing reloads
            return;
          }

          // Update last selected inverter
          this.lastSelectedInverter = selInvNum;
          const [blockNo, blkName, invName] = selInvNum.split('-');

          // ----------------------
          // INVERTER LAYER QUERY
          // ----------------------
          const inverterLayer = this.active_layer_on_map['String_Inverters-23'];
          const query1 = inverterLayer.createQuery();
          query1.where = `INVERTER_NO LIKE '%${selInvNum}%'`;

          // const query_tb2 = query1.where;

          // const tableE2 = document.getElementById('featureTableContainer');
          // if (tableE2) tableE2.style.display = 'block';

          // this.showFeatureTableContainer(
          //   '12-1',
          //   inverterLayer.layerId,
          //   `Inverter Data`,
          //   query_tb2,
          //   '',
          //   true
          // );

          inverterLayer.queryFeatures(query1).then((response) => {
            response.features.forEach((feature: any) => {
              // const g = this.drawFeatureGraphic(feature, Graphic);
              // if (g) {
              //   this.view.graphics.add(g);
              //   this.featureGraphicAttributeQuery_arr.push(g);
              // }
              const pinkGraphic = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: "simple-fill",
                  color: [255, 105, 180, 1],    // pink
                  style: "solid",
                  outline: {
                    color: [255, 20, 147, 1],    // blue
                    width: 3
                  }
                },
                attributes: feature.attributes
              });

              this.view.graphics.add(pinkGraphic);
              this.featureGraphicAttributeQuery_arr.push(pinkGraphic);
            });
          });

          // ----------------------
          // MODULE STRING LAYER (LOAD IF NEEDED)
          // ----------------------
          let moduleStringLayer = this.active_layer_on_map['Module_String-0'];

          // MODULE STRING QUERY
          const query = moduleStringLayer.createQuery();
          //query.where = `STRING_CODE LIKE '%${blkName}%' AND STRING_CODE LIKE '%${invName}%'`;
          query.where = `STRING_CODE LIKE '%${blockNo}%' AND STRING_CODE LIKE '%${blkName}%' AND STRING_CODE LIKE '%${invName}%'`;

          this.where_condition = query.where;

          const query_tbl = query.where;

          moduleStringLayer.queryFeatures(query).then((response) => {
            response.features.forEach((feature: any) => {
              const g = this.drawFeatureGraphic(feature, Graphic);
              if (g) {
                this.view.graphics.add(g);
                this.featureGraphicAttributeQuery_arr.push(g);
              }
            });

            // Update the summary card AFTER string features load
            this.updateAssetSummaryCard({
              assetType: 'Inverter',
              assetName: selInvNum,

              inverterCount: 1,
              invLayerID: inverterLayer.layerId,
              invQuery: query1.where,

              strCount: response.features.length,
              stringLayerID: moduleStringLayer.layerId,
              stringQuery: query.where
            });

          });



          // const tableEl = document.getElementById('featureTableContainer');
          // if (tableEl) tableEl.style.display = 'block';

          //   this.showFeatureTableContainer(
          //     '12-2',
          //     moduleStringLayer.layerId,
          //     `Strings Data`,
          //     query_tbl,
          //     '',
          //     true
          //   );
          //   this.updateAssetSummaryCard({
          //     asset: 'Inverter',
          //     inverterCount: 1,
          //     strCount: query?.features.length || 0
          //   });
        });
      });

      this.layer_info_dashboard_click += 1;
    } else {
      if (this.isElementVisible(this.information)) this.toggleInformation();
    }
  }


  // Helper Function: Draw feature highlight graphics

  private drawFeatureGraphic(feature: any, Graphic: any) {
    let featureGraphicAttributeQuery = null;
    const geomType = feature.geometry.type;

    if (geomType === 'polygon') {
      featureGraphicAttributeQuery = new Graphic({
        geometry: feature.geometry,
        symbol: {
          type: 'simple-fill',
          color: [0, 255, 255, 0.5],
          style: 'solid',
          outline: { color: 'white', width: 1 }
        },
        attributes: feature.attributes
      });
    } else if (geomType === 'polyline') {
      featureGraphicAttributeQuery = new Graphic({
        geometry: feature.geometry,
        symbol: { type: 'simple-line', color: [255, 255, 0], width: 2 },
        attributes: feature.attributes
      });
    } else if (geomType === 'point') {
      featureGraphicAttributeQuery = new Graphic({
        geometry: feature.geometry,
        symbol: {
          type: 'simple-marker',
          color: 'green',
          size: '8px',
          outline: { color: 'white', width: 1 }
        },
        attributes: feature.attributes
      });
    }

    // if (featureGraphicAttributeQuery) {
    //   featureGraphicAttributeQuery.isInteractive = false;
    //   this.view.graphics.add(featureGraphicAttributeQuery);
    //   this.featureGraphicAttributeQuery_arr.push(featureGraphicAttributeQuery);
    // }
    return featureGraphicAttributeQuery;
  }

  idt_development_click: boolean = false;
  idt_development_layer: any = {};
  highlightMap: { [blockNo: string]: any[] } = {};

  async add_IDT_Layer() {
    const khavda_development_layer_layer_id_arr: string[] = [
      'Inverter Duty Transformer (IDT)-28',
      'LT Cables-14',
      'String_Inverters-23'
    ];

    const [FeatureTable, FeatureLayer, Swipe, SimpleFillSymbol, Graphic] = await loadModules([
      'esri/widgets/FeatureTable',
      'esri/layers/FeatureLayer',
      'esri/widgets/Swipe',
      'esri/symbols/SimpleFillSymbol',
      'esri/Graphic'
    ]);

    // Toggle IDT development click
    this.idt_development_click = !this.idt_development_click;

    // If turning OFF the layer
    if (!this.idt_development_click) {
      this.removeAllLayersAndTables();
      this.view.graphics.removeAll();

      this.highlightMap = {};
      this.updateLegend();
      return;
    }

    this.substation_development_click = false;
    this.inverter_development_click = false;
    this.asset_connection_click = false;
    this.removeAllLayersAndTables();

    // -------------------------------------------------------------
    // LOAD LAYERS
    // -------------------------------------------------------------
    for (const layerId of khavda_development_layer_layer_id_arr) {
      const featureLayer = new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + parseInt(layerId.split('-')[1]),
        outFields: ['*']
      });
      this.map.add(featureLayer);
      this.idt_development_layer[layerId] = featureLayer;
      this.active_layer_on_map[layerId] = featureLayer;
      this.opts_layer.include.push(featureLayer);
    }

    this.updateLegend();

    if (this.idt_development_click) {
      this.toastService.show('Info', 'Please select an IDT to highlight connected LT Cables and Inverters', 'info');

      this.map_info_click_handler = this.view.on('click', async (event: any) => {
        const response = await this.view.hitTest(event);
        if (!response.results.length) return;

        let graphic = response.results.length == 5 ? response.results[2].graphic : (response.results.length == 4 ? response.results[1].graphic : response.results[0].graphic);

        if (!graphic?.layer?.layerId) return;

        // Collect attributes
        const clickedAttrs: any = {};
        graphic.layer.fields.forEach((f: any) => {
          clickedAttrs[f.alias] = graphic.attributes[f.name];
        });
        const layerName = graphic.layer?.sourceJSON?.name?.toUpperCase() || '';

        // Inverter reverse tracing: Inverter -> single LT -> single IDT
        if (layerName.includes('STRING_INVERTERS')) {
          const selInvNum =
            clickedAttrs['INVERTER NO'] ||
            clickedAttrs['Inverter No'] ||
            null;

          if (!selInvNum) {
            this.toastService.show('Error', 'Inverter number field not found', 'info');
            return;
          }

          // Toggle-off on same inverter click
          if (this.lastClickedInverter === selInvNum) {
            this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
            this.featureGraphicAttributeQuery_arr = [];
            this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
            this.infoFeatureHighlight_arr = [];
            this.view.graphics.removeAll();
            this.highlightMap = {};
            this.lastClickedInverter = null;

            this.feature_table_arr = [];
            const tableContainer = document.getElementById('featureTableContainer');
            if (tableContainer) {
              tableContainer.style.display = 'none';
              tableContainer.innerHTML = '';
            }
            const assetCard = document.getElementById('assetSummaryCard');
            if (assetCard) { assetCard.style.display = 'none'; assetCard.innerHTML = ''; }
            return;
          }
          this.lastClickedInverter = selInvNum;

          this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
          this.featureGraphicAttributeQuery_arr = [];
          this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
          this.infoFeatureHighlight_arr = [];
          this.view.graphics.removeAll();

          this.highlightMap = {};
          this.highlightMap[selInvNum] = [];

          // 1) Highlight clicked inverter only
          const inverterGraphic = new Graphic({
            geometry: graphic.geometry,
            symbol: {
              type: 'simple-fill',
              color: [255, 105, 180, 1],
              style: 'solid',
              outline: { color: [255, 20, 147, 1], width: 3 }
            },
            attributes: graphic.attributes
          });
          this.featureGraphicAttributeQuery_arr.push(inverterGraphic);
          this.highlightMap[selInvNum].push(inverterGraphic);

          // 2) Find only connected LT using STARTCONN/STARTCONNECTION
          const ltLayer = this.active_layer_on_map['LT Cables-14'];
          await ltLayer.load();
          const ltStartConnField = ltLayer.fields.find((f: any) =>
            ['STARTCONN', 'STARTCONNECTION'].includes(f.name.toUpperCase().replace(/\s|_/g, ''))
          )?.name;
          const ltEndConnField = ltLayer.fields.find((f: any) =>
            ['ENDCONN', 'ENDCONNECTION'].includes(f.name.toUpperCase().replace(/\s|_/g, ''))
          )?.name;
          if (!ltStartConnField || !ltEndConnField) return;

          const ltQuery = ltLayer.createQuery();
          ltQuery.where = `${ltStartConnField} = '${selInvNum}'`;
          ltQuery.returnGeometry = true;
          ltQuery.outFields = ['*'];
          let ltResult = await ltLayer.queryFeatures(ltQuery);

          // Fallback for naming variants with separators
          if (!ltResult.features.length) {
            ltQuery.where = `${ltStartConnField} LIKE '%${selInvNum}%'`;
            ltResult = await ltLayer.queryFeatures(ltQuery);
          }

          const connectedLt = ltResult.features?.length ? ltResult.features[0] : null;
          if (connectedLt) {
            const ltGraphic = this.drawFeatureGraphic(connectedLt, Graphic);
            if (ltGraphic) {
              this.featureGraphicAttributeQuery_arr.push(ltGraphic);
              this.highlightMap[selInvNum].push(ltGraphic);
            }
          }

          // 3) Find only connected IDT using LT end connection (block no)
          const idtLayer = this.active_layer_on_map['Inverter Duty Transformer (IDT)-28'];
          await idtLayer.load();
          const idtBlockField = idtLayer.fields.find((f: any) =>
            f.name.toUpperCase().replace(/\s|_/g, '') === 'BLOCKNO'
          )?.name;

          let connectedIdt: any = null;
          const connectedBlockNo = connectedLt?.attributes?.[ltEndConnField];
          if (connectedBlockNo && idtBlockField) {
            const idtQuery = idtLayer.createQuery();
            idtQuery.returnGeometry = true;
            idtQuery.outFields = ['*'];
            idtQuery.where = `${idtBlockField} = '${connectedBlockNo}'`;
            let idtRes = await idtLayer.queryFeatures(idtQuery);

            // Fallback between '-' and '_' block formats
            if (!idtRes.features.length) {
              const altBlockNo = String(connectedBlockNo).includes('-')
                ? String(connectedBlockNo).replace(/-/g, '_')
                : String(connectedBlockNo).replace(/_/g, '-');
              idtQuery.where = `${idtBlockField} = '${altBlockNo}'`;
              idtRes = await idtLayer.queryFeatures(idtQuery);
            }

            if (idtRes.features.length) {
              connectedIdt = idtRes.features[0];
              const idtGraphic = this.drawFeatureGraphic(connectedIdt, Graphic);
              if (idtGraphic) {
                this.featureGraphicAttributeQuery_arr.push(idtGraphic);
                this.highlightMap[selInvNum].push(idtGraphic);
              }
            }
          }

          const tableEl = document.getElementById('featureTableContainer');
          if (tableEl) tableEl.style.display = 'block';

          this.updateAssetSummaryCard({
            assetType: 'Inverter',
            assetName: selInvNum,
            inverterCount: 1,
            invLayerID: this.active_layer_on_map['String_Inverters-23']?.layerId,
            invQuery: `INVERTER_NO = '${selInvNum}'`,
            ltCount: connectedLt ? 1 : 0,
            ltLayerID: ltLayer.layerId,
            ltQuery: connectedLt ? `${ltStartConnField} = '${selInvNum}'` : null,
            idtCount: connectedIdt ? 1 : 0,
            idtLayerID: idtLayer.layerId,
            idtQuery: connectedIdt && idtBlockField && connectedBlockNo
              ? `${idtBlockField} = '${connectedBlockNo}'`
              : null
          });

          setTimeout(() => {
            this.highlightMap[selInvNum].forEach((g: any) => {
              if (g && !this.view.graphics.includes(g)) this.view.graphics.add(g);
            });
          }, 300);

          return;
        }

        this.lastClickedInverter = null;
        const selBlockNo = clickedAttrs['BLOCK NO'] || clickedAttrs['Block No'] || clickedAttrs['BLOCK_NO'];
        if (!selBlockNo) return;



        // Deselect if already highlighted
        const isPresent = !!this.highlightMap[selBlockNo]?.length;
        if (isPresent) {
          // remove feature graphics used for attribute queries and highlights
          this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
          this.featureGraphicAttributeQuery_arr = [];

          this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
          this.infoFeatureHighlight_arr = [];

          this.view.graphics.removeAll();

          // clear table UI
          this.feature_table_arr = [];
          const tableContainer = document.getElementById('featureTableContainer');
          if (tableContainer) {
            tableContainer.style.display = 'none';
            tableContainer.innerHTML = '';
          }
          try {
            const container = this.featureTableContainer?.nativeElement;
            if (container && container.classList.contains('show')) {
              const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
              collapseInstance.hide();
            }
          } catch (e) {
            console.warn('collapse error', e);
          }

          //remove theasset summary card 
          const assetCard = document.getElementById('assetSummaryCard');
          if (assetCard) { assetCard.style.display = 'none'; assetCard.innerHTML = ''; }

          this.highlightMap = {};
          return;
        }

        this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
        this.featureGraphicAttributeQuery_arr = [];

        this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
        this.infoFeatureHighlight_arr = [];

        this.view.graphics.removeAll();


        // Initialize highlight array
        this.highlightMap[selBlockNo] = [];

        // If clicked inverter or LT, fetch the IDT of this block
        if (graphic.layer.layerId !== this.active_layer_on_map['Inverter Duty Transformer (IDT)-28'].layerId) {
          const idtLayer = this.active_layer_on_map['Inverter Duty Transformer (IDT)-28'];
          await idtLayer.load();

          const idtBlockField = idtLayer.fields.find(f =>
            f.name.toUpperCase().replace(/\s|_/g, '') === 'BLOCKNO'
          )?.name;

          if (idtBlockField) {
            const q = idtLayer.createQuery();
            q.where = `${idtBlockField} = '${selBlockNo}'`;
            q.returnGeometry = true;

            const idtRes = await idtLayer.queryFeatures(q);
            if (idtRes.features.length) {
              graphic = idtRes.features[0];   // Replace graphic with actual IDT feature
            }
          }
        }


        // Highlight selected IDT
        const idtGraphic = this.drawFeatureGraphic(graphic, Graphic);
        this.highlightMap[selBlockNo].push(idtGraphic);

        // Highlight connected LT Cables
        const ltLayer = this.active_layer_on_map['LT Cables-14'];
        await ltLayer.load();
        //const blockField = ltLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '') === 'BLOCKNO')?.name;
        const blockField = ltLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '') === 'ENDCONN')?.name;

        if (!blockField) return;

        const queryLT = ltLayer.createQuery();
        queryLT.where = `${blockField} LIKE '%${selBlockNo}%'`;
        queryLT.returnGeometry = true;
        queryLT.outFields = ['*'];
        const ltResult = await ltLayer.queryFeatures(queryLT);

        ltResult.features.forEach(f => {
          const g = this.drawFeatureGraphic(f, Graphic);
          this.highlightMap[selBlockNo].push(g);
        });

        // Highlight connected Inverters
        //const startConnField = ltLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '') === 'STARTCONNECTION' || f.name.toUpperCase().replace(/\s|_/g, '') === 'STARTCONN')?.name;
        const startConnField = ltLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '') === 'STARTCONN')?.name;

        if (!startConnField) return;

        //const inverterIds = ltResult.features.map(f => f.attributes[startConnField]).filter(v => !!v).map(v => `A5-${v}`);;
        const inverterIds = ltResult.features.map(f => f.attributes[startConnField]).filter(v => !!v);

        if (!inverterIds.length) return;

        const invLayer = this.active_layer_on_map['String_Inverters-23'];
        await invLayer.load();
        const invField = invLayer.fields.find(f => f.name.toUpperCase().includes('INVERTER'))?.name;
        if (!invField) return;

        const invQuery = invLayer.createQuery();
        invQuery.where = `${invField} IN (${inverterIds.map(v => `'${v}'`).join(',')})`;
        invQuery.returnGeometry = true;
        invQuery.outFields = ['*'];
        const invResult = await invLayer.queryFeatures(invQuery);



        invResult.features.forEach(f => {
          const pinkGraphic = new Graphic({
            geometry: f.geometry,
            symbol: {
              type: "simple-fill",
              color: [255, 105, 180, 1],    // pink
              style: "solid",
              outline: {
                color: [255, 20, 147, 1],    // blue
                width: 3
              }
            },
            attributes: f.attributes
          });

          this.view.graphics.add(pinkGraphic);
          this.featureGraphicAttributeQuery_arr.push(pinkGraphic);
          this.highlightMap[selBlockNo].push(pinkGraphic);

        });


        // Preserve existing highlights
        const existingHighlights = [...this.featureGraphicAttributeQuery_arr];


        // Show Feature Tables
        const tableEl = document.getElementById('featureTableContainer');
        if (tableEl) tableEl.style.display = 'block';

        const idtLayer = this.active_layer_on_map['Inverter Duty Transformer (IDT)-28'];
        await idtLayer.load();
        const idtField = idtLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '') === 'BLOCKNO')?.name;
        if (!idtField) return;

        const idtQueryTbl = `${idtField} = '${selBlockNo}'`;
        //const ltFieldTbl = ltLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '') === 'BLOCKNO')?.name;
        const ltFieldTbl = ltLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '') === 'ENDCONN')?.name;


        const ltQueryTbl = `${ltFieldTbl} LIKE '%${selBlockNo}%'`;
        const invFieldTbl = invLayer.fields.find(f => f.name.toUpperCase().includes('INVERTER'))?.name;
        const invQueryTbl = `${invFieldTbl} IN (${inverterIds.map(v => `'${v}'`).join(',')})`;

        this.updateAssetSummaryCard({
          assetType: 'IDT',
          assetName: selBlockNo,

          idtCount: 1,
          idtLayerID: idtLayer.layerId,
          idtQuery: idtQueryTbl,

          ltCount: ltResult?.features.length || 0,
          ltLayerID: ltLayer.layerId,
          ltQuery: ltQueryTbl,

          inverterCount: invResult?.features.length || 0,
          invLayerID: invLayer.layerId,
          invQuery: invQueryTbl
        });


        // Restore highlights after table render
        // Restore only VALID highlights from highlightMap (not old ones)
        setTimeout(() => {
          this.highlightMap[selBlockNo].forEach(g => {
            if (!this.view.graphics.includes(g)) {
              this.view.graphics.add(g);
            }
          });
        }, 300);

      });
    }
  }

  substation_development_click: boolean = false;
  substation_development_layer: any = {};
  lastClickedPSS: string | null = null;
  lastClickedIDT: string | null = null;


  idt_selected: string | null = null;
  featureGraphicAttributeQuery_arr: any[] = [];
  infoFeatureHighlight_arr: any[] = [];
  asset_connection_click: boolean = false;
  assetStringCount: any = 0;
  lastClickedInverter: any = null;

  async add_Asset_Connections() {
    const layerIdsPSS = ['Sub-Station & DG-30', 'HT Cables-15', 'Inverter Duty Transformer (IDT)-28'];
    const layerIdsIDT = ['LT Cables-14', 'String_Inverters-23'];
    const layerStringModule = ['Module_String-0'];
    //const transmissionLineLayer = ['Transmission Lines-13'];

    const [FeatureLayer, Graphic] = await loadModules([
      'esri/layers/FeatureLayer',
      'esri/Graphic'
    ]);

    // Toggle ON/OFF for full asset function
    this.asset_connection_click = !this.asset_connection_click;

    if (!this.asset_connection_click) {
      this.removeAllLayersAndTables();
      this.view.graphics.removeAll();

      // Remove all layers and highlights
      if (this.map_info_click_handler) { this.map_info_click_handler.remove(); this.map_info_click_handler = null; }

      this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
      this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));

      this.featureGraphicAttributeQuery_arr = [];
      this.infoFeatureHighlight_arr = [];
      this.highlightMap = {};
      this.lastClickedPSS = null;
      this.idt_selected = null;

      const tableEl = document.getElementById('featureTableContainer');
      if (tableEl) tableEl.style.display = 'none';

      this.updateLegend();
      return;
    }
    this.idt_development_click = false;
    this.substation_development_click = false;
    this.inverter_development_click = false;
    this.removeAllLayersAndTables();
    this.view.graphics.removeAll();

    // LOAD INITIAL LAYERS: PSS + HT Cables + IDT
    layerIdsPSS.forEach(layerId => {
      if (!this.active_layer_on_map[layerId]) {
        const index = layerId === 'Sub-Station & DG-30' ? 2 : 1;
        const featureLayer = new FeatureLayer({
          url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + parseInt(layerId.split('-')[index]),
          outFields: ['*']
        });
        this.map.add(featureLayer);
        if (layerIdsPSS.includes(layerId)) this.substation_development_layer[layerId] = featureLayer;
        else this.idt_development_layer[layerId] = featureLayer;
        this.active_layer_on_map[layerId] = featureLayer;
      }
    });

    this.updateLegend();
    //this.toastService.show('Info', 'Click on Substation → IDT → Inverter to see connected assets', 'info');
    this.toastService.show('Info', 'Click on Substation → IDT → Inverter to view the connected assets. You can also click directly on the IDT.', 'info');


    // MAP CLICK HANDLER
    this.map_info_click_handler = this.view.on('click', async (event: any) => {
      const response = await this.view.hitTest(event);
      if (!response.results.length) return;
      let graphic = response.results.length == 5 ? response.results[2].graphic : (response.results.length == 4 ? response.results[1].graphic : response.results[0].graphic);
      // let graphic = response.results.length > 3 ? response.results[1].graphic : response.results[0].graphic;
      if (!graphic?.layer?.layerId) return;

      //Removing the selection of the asset came while searching any asset
      for (var i = 0; i < Object.keys(this.featureTableGraphicQueryArray).length; i++) {
        this.view.graphics.remove(
          this.featureTableGraphicQueryArray[
          Object.keys(this.featureTableGraphicQueryArray)[i]
          ]
        );
      }

      this.featureTableGraphicQuery = [];

      const layerName = graphic.layer?.sourceJSON?.name?.toUpperCase() || '';

      // PSS Click
      if (layerName.includes('SUB-STATION')) {

        // remove feature graphics used for attribute queries and highlights
        this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
        this.featureGraphicAttributeQuery_arr = [];

        this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
        this.infoFeatureHighlight_arr = [];

        const clickedAttrs: any = {};
        graphic.layer.fields.forEach(f => clickedAttrs[f.alias] = graphic.attributes[f.name]);
        //const pssName = clickedAttrs['SUB CLASSIFICATION'] || clickedAttrs['Sub Classification'];
        const pssName = clickedAttrs['TYPE'] || clickedAttrs['Type'];

        const pssNumber = clickedAttrs['TYPE'] || clickedAttrs['Type'];
        if (!pssName) return;

        // PSS TOGGLE-OFF (similar to IDT toggle)
        //let refinePssName = (pssName || '').replace(/_/g, '-');

        if (this.lastClickedPSS === pssName) {

          // remove feature graphics used for attribute queries and highlights
          this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
          this.featureGraphicAttributeQuery_arr = [];

          this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
          this.infoFeatureHighlight_arr = [];

          // clear table UI
          this.feature_table_arr = [];
          const tableContainer = document.getElementById('featureTableContainer');
          if (tableContainer) {
            tableContainer.style.display = 'none';
            tableContainer.innerHTML = '';
          }
          try {
            const container = this.featureTableContainer?.nativeElement;
            if (container && container.classList.contains('show')) {
              const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
              collapseInstance.hide();
            }
          } catch (e) {
            console.warn('collapse error', e);
          }

          //remove theasset summary card 
          const assetCard = document.getElementById('assetSummaryCard');
          if (assetCard) { assetCard.style.display = 'none'; assetCard.innerHTML = ''; }

          this.lastClickedPSS = null;

          return; // Stop further PSS processing
        }

        // Store last clicked
        this.lastClickedPSS = pssName;

        // Ensure highlightMap entry
        if (!this.highlightMap[pssName]) this.highlightMap[pssName] = [];

        // Highlight PSS (keep previous highlights)
        const pssGraphic = this.drawFeatureGraphic(graphic, Graphic);
        this.featureGraphicAttributeQuery_arr.push(pssGraphic);
        this.highlightMap[pssName].push(pssGraphic);

        // Query HT Cables
        const htLayer = this.active_layer_on_map['HT Cables-15'];
        await htLayer.load();
        const endField = htLayer.fields.find(f => ['END CONNECTION', 'END_CONN'].includes(f.name.toUpperCase()))?.name;
        const pssNameOnly = pssName.split('-').pop();

        if (!endField) return;

        const queryHt = htLayer.createQuery();
        queryHt.where = `${endField} LIKE '%${pssNameOnly}%'`
        queryHt.returnGeometry = true;
        queryHt.outFields = ['*'];
        const htResponse = await htLayer.queryFeatures(queryHt);

        // Highlight HT Cables
        htResponse.features.forEach(f => {
          const g = this.drawFeatureGraphic(f, Graphic);
          this.featureGraphicAttributeQuery_arr.push(g);
          // this.highlightMap[pssName].push(g);
        });

        const normalizedTargets = ['STARTCONN', 'STARTCONNECTION'];
        const idtField = htLayer.fields.find(f =>
          normalizedTargets.includes(f.name.toUpperCase().replace(/\s|_/g, ''))
        )?.name;

        if (!idtField) return;

        const idtNames: string[] = htResponse.features
          .map((f: any) => f.attributes[idtField])
          .filter((v: any) => !!v);

        if (!idtNames.length) return;

        const idtLayer = this.active_layer_on_map['Inverter Duty Transformer (IDT)-28'];
        await idtLayer.load();

        const idtFieldName = idtLayer.fields.find(f =>
          f.name.toUpperCase().replace(/\s|_/g, '').includes('BLOCKNO')
        )?.name;

        if (!idtFieldName) return;

        const idtQuery = idtLayer.createQuery();
        idtQuery.returnGeometry = true;
        idtQuery.outFields = ['*'];
        idtQuery.where = `${idtFieldName} IN (${idtNames.map(id => `'${id.replace(/-/g, '_')}'`).join(',')})`;

        const idtResponse = await idtLayer.queryFeatures(idtQuery);

        idtResponse.features.forEach((feature: any) => {
          const g = this.drawFeatureGraphic(feature, Graphic);
          this.featureGraphicAttributeQuery_arr.push(g);
          // this.highlightMap[pssName].push(g);
        });

        const existingHighlights = [...this.featureGraphicAttributeQuery_arr];

        // SHOW TABLE FOR PSS (TABLE–1)
        const pssLayer = graphic.layer;
        // const pssFieldName = pssLayer.fields.find(f =>
        //   f.name.toUpperCase().replace(/\s|_/g, '') === 'SUBCLASSIFICATION'
        // )?.name;

        // SHOW TABLE FOR HT (TABLE–2)
        if (htResponse && htResponse.features.length) {
          const htFieldName = endField; // already found earlier

          if (htFieldName) {
            // Get all END CONNECTIONS for query
            const htValues = htResponse.features
              .map(f => f.attributes[htFieldName])
              .filter(v => !!v)
              .map(v => `'${v}'`)
              .join(',');
          }
        }

        // SHOW TABLE FOR IDT (TABLE–3)
        if (idtNames.length && idtFieldName) {
          const idtQueryTbl = `${idtFieldName} IN (${idtNames
            .map(id => `'${id.replace(/-/g, '_')}'`)
            .join(',')})`;
        }

        setTimeout(() => {
          existingHighlights.forEach((g) => {
            if (!this.view.graphics.includes(g)) this.view.graphics.add(g);
          });
        }, 500);

        // ✅ Update card
        this.updateAssetSummaryCard({
          assetType: 'PSS',
          assetName: pssNumber,
          pssCount: 1,
          pssLayerID: pssLayer.layerId,
          pssQuery: `TYPE LIKE '%${pssNameOnly}%'`,
          htCount: htResponse.features.length,
          htLayerID: htLayer.layerId,
          htQuery: `${endField} LIKE '%${pssNameOnly}%'`,
          idtCount: idtNames.length,
          idtLayerID: idtLayer.layerId,
          idtQuery: idtQuery.where
        });
      }

      // IDT Click → load LT + Inverters
      if (layerName.includes('INVERTER DUTY TRANSFORMER')) {

        this.assetStringCount = 0; // As IDT is changed so it should be reset to 0
        const clickedAttrs: any = {};
        graphic.layer.fields.forEach(f => clickedAttrs[f.alias] = graphic.attributes[f.name]);
        const selBlockNo = clickedAttrs['BLOCK NO'] || clickedAttrs['Block No'] || clickedAttrs['BLOCK_NO'];
        if (!selBlockNo) return;
        // let refineSelBlockNo = selBlockNo.replace('_', '-');


        // IDT Click Toggle Logic

        if (this.lastClickedIDT === selBlockNo) {
          // remove feature graphics used for attribute queries and highlights
          this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
          this.featureGraphicAttributeQuery_arr = [];

          this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
          this.infoFeatureHighlight_arr = [];

          // clear table UI
          this.feature_table_arr = [];
          const tableContainer = document.getElementById('featureTableContainer');
          if (tableContainer) {
            tableContainer.style.display = 'none';
            tableContainer.innerHTML = '';
          }
          try {
            const container = this.featureTableContainer?.nativeElement;
            if (container && container.classList.contains('show')) {
              const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
              collapseInstance.hide();
            }
          } catch (e) {
            console.warn('collapse error', e);
          }

          //remove theasset summary card 
          const assetCard = document.getElementById('assetSummaryCard');
          if (assetCard) { assetCard.style.display = 'none'; assetCard.innerHTML = ''; }
          // 6) reset lastClickedIDT and the idt_selected
          this.lastClickedIDT = null;
          this.idt_selected = null;

          return; // stop further processing (toggle-off)
        }

        // Store new IDT selection
        this.lastClickedIDT = selBlockNo;

        // CLEAR PREVIOUS IDT RESULTS BEFORE NEW IDT SELECTION
        this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
        this.featureGraphicAttributeQuery_arr = [];

        this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
        this.infoFeatureHighlight_arr = [];

        this.feature_table_arr = [];
        this.idt_selected = null;


        const idtGraphic = this.drawFeatureGraphic(graphic, Graphic);
        this.featureGraphicAttributeQuery_arr.push(idtGraphic);
        // this.view.graphics.add(idtGraphic);

        this.highlightMap = {};               // completely wipe old highlight map
        this.highlightMap[selBlockNo] = [];   // only track CURRENT IDT
        // Load LT Cables + Inverters
        layerIdsIDT.forEach(layerId => {
          if (!this.active_layer_on_map[layerId]) {
            const index = parseInt(layerId.split('-')[1]);
            const featureLayer = new FeatureLayer({
              url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + index,
              outFields: ['*']
            });
            this.map.add(featureLayer);
            this.active_layer_on_map[layerId] = featureLayer;
          }
        });

        // Highlight LT Cables
        const ltLayer = this.active_layer_on_map['LT Cables-14'];
        await ltLayer.load();
        const endConnField = ltLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '') === 'ENDCONN')?.name;

        const startConnField = ltLayer.fields.find(f => ['STARTCONNECTION', 'STARTCONN'].includes(f.name.toUpperCase().replace(/\s|_/g, '')))?.name;
        if (!endConnField || !startConnField) return;


        const queryLT = ltLayer.createQuery();
        queryLT.where = `${endConnField} LIKE '%${selBlockNo}%'`;

        queryLT.returnGeometry = true;
        queryLT.outFields = ['*'];
        const ltResult = await ltLayer.queryFeatures(queryLT);

        ltResult.features.forEach(f => {
          const g = this.drawFeatureGraphic(f, Graphic);
          this.featureGraphicAttributeQuery_arr.push(g);
        });

        if (ltResult.features.length) {
          setTimeout(() => {
            existingHighlights.forEach((g) => {
              if (!this.view.graphics.includes(g)) this.view.graphics.add(g);
            });
          }, 500);
        }

        // Highlight Inverters
        let inverterLayer = this.active_layer_on_map['String_Inverters-23'];
        await inverterLayer.load();
        const invField = inverterLayer.fields.find(f => f.name.toUpperCase().includes('INVERTER'))?.name;
        const inverterIds = ltResult.features.map(f => f.attributes[startConnField]).filter(v => !!v);

        if (!invField || !inverterIds.length) return;

        const invQuery = inverterLayer.createQuery();
        invQuery.where = `${invField} IN (${inverterIds.map(v => `'${v}'`).join(',')})`;
        invQuery.returnGeometry = true;
        invQuery.outFields = ['*'];
        const invResult = await inverterLayer.queryFeatures(invQuery);

        invResult.features.forEach(f => {
          const pinkGraphic = new Graphic({
            geometry: f.geometry,
            symbol: {
              type: "simple-fill",
              color: [255, 105, 180, 1],    // pink
              style: "solid",
              outline: {
                color: [255, 20, 147, 1],    // blue
                width: 3
              }
            },
            attributes: f.attributes
          });

          this.view.graphics.add(pinkGraphic);
          this.featureGraphicAttributeQuery_arr.push(pinkGraphic);
        });

        if (invResult.features.length) {
          const invIds = inverterIds.map(id => `'${id}'`).join(',');
          setTimeout(() => {
            existingHighlights.forEach((g) => {
              if (!this.view.graphics.includes(g)) this.view.graphics.add(g);
            });
          }, 500);
        }

        // FIND CONNECTED PSS (via HT Cable)
        const htLayer = this.active_layer_on_map['HT Cables-15'];
        await htLayer.load();

        const htQuery = htLayer.createQuery();
        htQuery.returnGeometry = true;
        htQuery.outFields = ["*"];



        htQuery.where = `"${startConnField}" = '${selBlockNo}'`;
        const htResult = await htLayer.queryFeatures(htQuery);

        htResult.features.forEach((f: any) => {
          const g = this.drawFeatureGraphic(f, Graphic);
          this.featureGraphicAttributeQuery_arr.push(g);
          // this.highlightMap[selBlockNo].push(g);
        });

        const existingHighlights = [...this.featureGraphicAttributeQuery_arr];

        // ADD TABLE FOR HT CABLES (TABLE 1)
        if (htResult.features.length) {
          const tableEl = document.getElementById('featureTableContainer');
          if (tableEl) tableEl.style.display = 'block';
          setTimeout(() => { existingHighlights.forEach((g) => { if (!this.view.graphics.includes(g)) this.view.graphics.add(g); }); }, 500);
        }

        // find STARTCONNECTION field
        const htStartConnField = htLayer.fields.find(f =>
          ['STARTCONNECTION', 'STARTCONN'].includes(f.name.toUpperCase().replace(/\s|_/g, ''))
        )?.name;

        if (htStartConnField) {
          const htQuery = htLayer.createQuery();
          htQuery.where = `${htStartConnField} = '${selBlockNo}'`;
          htQuery.returnGeometry = true;
          htQuery.outFields = ['*'];

          const htRes = await htLayer.queryFeatures(htQuery);

          // Get PSS Name from END CONNECTION field
          let pssName = null;
          if (htRes.features.length) {
            const attrs = htRes.features[0].attributes;

            const possiblePSSFields = ["ENDCONN", "END CONNECTION", "END_CONN", "ENDCONNE"];
            for (const f of possiblePSSFields) {
              const key = Object.keys(attrs).find(
                k => k.toUpperCase().replace(/[\s_]/g, "") === f.replace(/[\s_]/g, "")
              );
              if (key && attrs[key]) {
                pssName = attrs[key];
                break;
              }
            }
          }

          // Highlight the PSS
          if (pssName) {
            const pssLayer = this.active_layer_on_map['Sub-Station & DG-30'];
            await pssLayer.load();

            const pssQuery = pssLayer.createQuery();
            pssQuery.where = `TYPE LIKE '%${pssName}%'`;
            pssQuery.returnGeometry = true;
            pssQuery.outFields = ['*'];

            const pssRes = await pssLayer.queryFeatures(pssQuery);

            pssRes.features.forEach(f => {
              const g = this.drawFeatureGraphic(f, Graphic);
              this.featureGraphicAttributeQuery_arr.push(g);
              // this.highlightMap[selBlockNo].push(g);
            });
            const existingHighlights = [...this.featureGraphicAttributeQuery_arr];
            // Create PSS table
            const tableEl = document.getElementById('featureTableContainer');
            if (tableEl) tableEl.style.display = 'block';
            setTimeout(() => { existingHighlights.forEach((g) => { if (!this.view.graphics.includes(g)) this.view.graphics.add(g); }); }, 500);
          }

          // Show IDT table
          const idtLayer = this.active_layer_on_map['Inverter Duty Transformer (IDT)-28'];
          const idtFieldName = idtLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '').includes('BLOCKNO'))?.name;
          if (!idtFieldName) return;
          const idtQueryTbl = `${idtFieldName} = '${selBlockNo}'`;
          // this.showFeatureTableContainer('17-3', idtLayer.layerId, `IDT Data`, idtQueryTbl, '', false);
          setTimeout(() => { existingHighlights.forEach((g) => { if (!this.view.graphics.includes(g)) this.view.graphics.add(g); }); }, 500);
          this.updateAssetSummaryCard({
            assetType: 'IDT',
            assetName: selBlockNo,

            pssCount: pssName ? 1 : 0,
            pssLayerID: this.active_layer_on_map['Sub-Station & DG-30']?.layerId,
            pssQuery: pssName ? `TYPE LIKE '%${pssName}%'` : null,

            htCount: htResult.features.length,
            htLayerID: htLayer.layerId,
            htQuery: `${startConnField} = '${selBlockNo}'`,

            idtCount: 1,
            idtLayerID: idtLayer.layerId,
            idtQuery: `${idtFieldName} = '${selBlockNo}'`,

            ltCount: ltResult.features.length,
            ltLayerID: ltLayer.layerId,
            ltQuery: `${endConnField} LIKE '%${selBlockNo}%'`,


            inverterCount: invResult.features.length,
            invLayerID: inverterLayer.layerId,
            invQuery: `${invField} IN (${inverterIds.map(v => `'${v}'`).join(',')})`
          });

        }
      }

      //Inverter Click → load Strings
      if (layerName.includes('STRING_INVERTERS')) {

        // CLEAR OLD GRAPHICS
        if (this.assetStringCount > 0) {
          for (let i = 0; i <= this.assetStringCount; i++) {
            const g = this.featureGraphicAttributeQuery_arr.pop();
            if (g) {
              this.view.graphics.remove(g);
            }
          }
          this.assetStringCount = 0;
        }

        // ADD NEW INVERTER HIGHLIGHT 
        const inverterGraphic = new Graphic({
          geometry: graphic.geometry,
          symbol: {
            type: 'simple-fill',
            color: [255, 105, 180, 0.45],
            outline: { color: 'white', width: 4 }
          },
          attributes: graphic.attributes
        });

        this.featureGraphicAttributeQuery_arr.push(inverterGraphic);

        // GET INVERTER NUMBER
        const selInvNum =
          graphic.attributes["INVERTER_NO"] ||
          graphic.attributes["Inverter_No"] ||
          graphic.attributes["INVERTER NO"] ||
          graphic.attributes["INVERTER"] ||
          null;

        if (!selInvNum) {
          this.toastService.show('Error', 'Inverter number field not found', 'info');
          return;
        }

        this.assetStringCount++; // Count the inverter in it

        // LOAD STRING LAYERS IF NOT LOADED
        layerStringModule.forEach(layerId => {
          if (!this.active_layer_on_map[layerId]) {
            const index = parseInt(layerId.split('-')[1]);
            const featureLayer = new FeatureLayer({
              url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + index,
              outFields: ['*']
            });
            // this.map.add(featureLayer);
            this.active_layer_on_map[layerId] = featureLayer;
          }
        });

        const [blockname, blkName, invName] = selInvNum.split('-');
        const moduleStringLayer = this.active_layer_on_map['Module_String-0'];
        moduleStringLayer.visible = true;


        // QUERY STRINGS
        const query = moduleStringLayer.createQuery();
        query.where = `STRING_CODE LIKE '%${blkName}%' AND STRING_CODE LIKE '%${invName}%' AND STRING_CODE LIKE '%${blockname}%'`;
        query.returnGeometry = true;
        query.outFields = ['*'];

        const stringResponse = await moduleStringLayer.queryFeatures(query);

        stringResponse.features.forEach(strFeature => {
          const strGraphic = this.drawFeatureGraphic(strFeature, Graphic);
          this.featureGraphicAttributeQuery_arr.push(strGraphic);
          this.assetStringCount++;
        });

        let existingHighlights = [...this.featureGraphicAttributeQuery_arr];

        // SHOW STRING TABLE
        const tableEl = document.getElementById('featureTableContainer');
        if (tableEl) tableEl.style.display = 'block';

        // SHOW INVERTER TABLE 
        const inverterLayer = this.active_layer_on_map['String_Inverters-23']
          || this.active_layer_on_map[layerName]
          || null;

        setTimeout(() => {
          existingHighlights.forEach(g => {
            if (!this.view.graphics.includes(g)) this.view.graphics.add(g);
          });
        }, 300);

        this.updateAssetSummaryCard({
          assetType: 'Inverter',
          assetName: selInvNum,

          inverterCount: 1,
          invLayerID: inverterLayer.layerId,
          invQuery: `INVERTER_NO LIKE '%${selInvNum}%'`,

          strCount: stringResponse.features.length,
          stringLayerID: moduleStringLayer.layerId,
          stringQuery: query.where
        });
      }


      // transmissionLineLayer.forEach(layerId => {
      //   if (!this.active_layer_on_map[layerId]) {
      //     const index = parseInt(layerId.split('-')[1]);
      //     const featureLayer = new FeatureLayer({
      //       url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + index,
      //       outFields: ['*']
      //     });
      //     this.map.add(featureLayer);
      //     this.active_layer_on_map[layerId] = featureLayer;
      //   }
      // });

      const transmissionLayerId = 'Transmission Lines-13';

      if (!this.active_layer_on_map[transmissionLayerId]) {
        const index = parseInt(transmissionLayerId.split('-')[1]);
        const transmissionLayer = new FeatureLayer({
          url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + index,
          outFields: ['*']
        });
        this.map.add(transmissionLayer);
        this.active_layer_on_map[transmissionLayerId] = transmissionLayer;
      }
      const transmissionLayer = this.active_layer_on_map['Transmission Lines-13'];
      await transmissionLayer.load();

      // Find "Connection ID" field safely
      const connectionIdField = transmissionLayer.fields.find(f =>
        f.name.toUpperCase().replace(/\s|_/g, '') === 'CONNECTIONID'
      )?.name;

      if (!connectionIdField) {
        console.warn('Connection ID field not found in Transmission Lines');
        return;
      }

      // Create query
      const tlQuery = transmissionLayer.createQuery();
      tlQuery.where = `${connectionIdField} LIKE '%16%'`;
      tlQuery.returnGeometry = true;
      tlQuery.outFields = ['*'];

      const tlResult = await transmissionLayer.queryFeatures(tlQuery);
      tlResult.features.forEach(f => {
        const tlGraphic = new Graphic({
          geometry: f.geometry,
          symbol: {
            type: 'simple-line',
            color: [10, 40, 120, 1], // Deep Power Blue (good for high-current lines)
            width: 3
          },
          attributes: f.attributes
        });

        this.view.graphics.add(tlGraphic);
        this.featureGraphicAttributeQuery_arr.push(tlGraphic);
      });
    });
  }

  async add_Substation_Layer() {
    const layerIdsPSS = ['Sub-Station & DG-30', 'HT Cables-15', 'Inverter Duty Transformer (IDT)-28'];
    // const transmissionLineLayer = ['Transmission Line-13'];

    const [FeatureLayer, Graphic] = await loadModules([
      'esri/layers/FeatureLayer',
      'esri/Graphic'
    ]);

    // Toggle ON/OFF for full asset function
    this.substation_development_click = !this.substation_development_click;

    if (!this.substation_development_click) {
      this.removeAllLayersAndTables();
      this.view.graphics.removeAll();

      // Remove all layers and highlights
      if (this.map_info_click_handler) { this.map_info_click_handler.remove(); this.map_info_click_handler = null; }

      this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
      this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));

      this.featureGraphicAttributeQuery_arr = [];
      this.infoFeatureHighlight_arr = [];
      this.highlightMap = {};
      this.lastClickedPSS = null;
      this.idt_selected = null;

      const tableEl = document.getElementById('featureTableContainer');
      if (tableEl) tableEl.style.display = 'none';

      this.updateLegend();
      return;
    }
    this.idt_development_click = false;
    this.inverter_development_click = false;
    this.asset_connection_click = false;
    this.removeAllLayersAndTables();
    this.view.graphics.removeAll();

    // LOAD INITIAL LAYERS: PSS + HT Cables + IDT
    layerIdsPSS.forEach(layerId => {
      if (!this.active_layer_on_map[layerId]) {
        const index = layerId === 'Sub-Station & DG-30' ? 2 : 1;
        const featureLayer = new FeatureLayer({
          url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + parseInt(layerId.split('-')[index]),
          outFields: ['*']
        });
        this.map.add(featureLayer);
        if (layerIdsPSS.includes(layerId)) this.substation_development_layer[layerId] = featureLayer;
        else this.idt_development_layer[layerId] = featureLayer;
        this.active_layer_on_map[layerId] = featureLayer;
      }
    });

    this.updateLegend();
    this.toastService.show('Info', 'Click on Substation to see connected IDTs', 'info');

    // ------------------------------------------------------------
    // MAP CLICK HANDLER
    // ------------------------------------------------------------
    this.map_info_click_handler = this.view.on('click', async (event: any) => {
      const response = await this.view.hitTest(event);
      if (!response.results.length) return;
      let graphic = response.results.length == 5 ? response.results[2].graphic : (response.results.length == 4 ? response.results[1].graphic : response.results[0].graphic);
      // let graphic = response.results.length > 3 ? response.results[1].graphic : response.results[0].graphic;
      if (!graphic?.layer?.layerId) return;

      //Removing the selection of the asset came while searching any asset
      for (var i = 0; i < Object.keys(this.featureTableGraphicQueryArray).length; i++) {
        this.view.graphics.remove(
          this.featureTableGraphicQueryArray[
          Object.keys(this.featureTableGraphicQueryArray)[i]
          ]
        );
      }

      this.featureTableGraphicQuery = [];

      const layerName = graphic.layer?.sourceJSON?.name?.toUpperCase() || '';


      let parentPssName;
      // PSS Click
      if (layerName.includes('SUB-STATION')) {
        // remove feature graphics used for attribute queries and highlights
        this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
        this.featureGraphicAttributeQuery_arr = [];

        this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
        this.infoFeatureHighlight_arr = [];


        const clickedAttrs: any = {};
        graphic.layer.fields.forEach(f => clickedAttrs[f.alias] = graphic.attributes[f.name]);
        const pssName = clickedAttrs['TYPE'] || clickedAttrs['Type'];
        const pssNumber = clickedAttrs['TYPE'] || clickedAttrs['Type'];
        if (!pssName) return;

        // 🔁 PSS TOGGLE-OFF (similar to IDT toggle)
        //let refinePssName = (pssName || '').replace(/_/g, '-');

        if (this.lastClickedPSS === pssName) {

          // remove feature graphics used for attribute queries and highlights
          this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
          this.featureGraphicAttributeQuery_arr = [];

          this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
          this.infoFeatureHighlight_arr = [];

          // clear table UI
          this.feature_table_arr = [];
          const tableContainer = document.getElementById('featureTableContainer');
          if (tableContainer) {
            tableContainer.style.display = 'none';
            tableContainer.innerHTML = '';
          }
          try {
            const container = this.featureTableContainer?.nativeElement;
            if (container && container.classList.contains('show')) {
              const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
              collapseInstance.hide();
            }
          } catch (e) {
            console.warn('collapse error', e);
          }

          //remove theasset summary card 
          const assetCard = document.getElementById('assetSummaryCard');
          if (assetCard) { assetCard.style.display = 'none'; assetCard.innerHTML = ''; }

          this.lastClickedPSS = null;

          return; // Stop further PSS processing
        }

        // Store last clicked
        this.lastClickedPSS = pssName;

        // Ensure highlightMap entry
        if (!this.highlightMap[pssName]) this.highlightMap[pssName] = [];

        // Highlight PSS (keep previous highlights)
        const pssGraphic = this.drawFeatureGraphic(graphic, Graphic);
        this.featureGraphicAttributeQuery_arr.push(pssGraphic);
        this.highlightMap[pssName].push(pssGraphic);


        // Query HT Cables
        const htLayer = this.active_layer_on_map['HT Cables-15'];
        await htLayer.load();
        const endField = htLayer.fields.find(f => ['END CONNECTION', 'END_CONN'].includes(f.name.toUpperCase()))?.name;
        if (!endField) return;
        const pssNameOnly = pssName.split('-').pop();

        const queryHt = htLayer.createQuery();
        queryHt.where = `${endField} LIKE '%${pssNameOnly}%'`;
        queryHt.returnGeometry = true;
        queryHt.outFields = ['*'];
        const htResponse = await htLayer.queryFeatures(queryHt);

        // Highlight HT Cables
        htResponse.features.forEach(f => {
          const g = this.drawFeatureGraphic(f, Graphic);
          this.featureGraphicAttributeQuery_arr.push(g);
          // this.highlightMap[pssName].push(g);
        });

        const normalizedTargets = ['STARTCONN', 'STARTCONNECTION'];
        const idtField = htLayer.fields.find(f =>
          normalizedTargets.includes(f.name.toUpperCase().replace(/\s|_/g, ''))
        )?.name;

        if (!idtField) return;

        const idtNames: string[] = htResponse.features
          .map((f: any) => f.attributes[idtField])
          .filter((v: any) => !!v);

        if (!idtNames.length) return;

        const idtLayer = this.active_layer_on_map['Inverter Duty Transformer (IDT)-28'];
        await idtLayer.load();

        const idtFieldName = idtLayer.fields.find(f =>
          f.name.toUpperCase().replace(/\s|_/g, '').includes('BLOCKNO')
        )?.name;

        if (!idtFieldName) return;

        const idtQuery = idtLayer.createQuery();
        idtQuery.returnGeometry = true;
        idtQuery.outFields = ['*'];
        idtQuery.where = `${idtFieldName} IN (${idtNames.map(id => `'${id.replace(/-/g, '_')}'`).join(',')})`;

        const idtResponse = await idtLayer.queryFeatures(idtQuery);

        idtResponse.features.forEach((feature: any) => {
          const g = this.drawFeatureGraphic(feature, Graphic);
          this.featureGraphicAttributeQuery_arr.push(g);
          // this.highlightMap[pssName].push(g);
        });

        const existingHighlights = [...this.featureGraphicAttributeQuery_arr];

        // SHOW TABLE FOR PSS (TABLE–1)

        const pssLayer = graphic.layer;
        // const pssFieldName = pssLayer.fields.find(f =>
        //   f.name.toUpperCase().replace(/\s|_/g, '') === 'SUBCLASSIFICATION'
        // )?.name;


        // SHOW TABLE FOR HT (TABLE–2)
        if (htResponse && htResponse.features.length) {
          const htFieldName = endField; // already found earlier

          if (htFieldName) {
            // Get all END CONNECTIONS for query
            const htValues = htResponse.features
              .map(f => f.attributes[htFieldName])
              .filter(v => !!v)
              .map(v => `'${v}'`)
              .join(',');

            const htQueryTbl = `${htFieldName} IN (${htValues})`;

            // this.showFeatureTableContainer(
            //   '17-2',
            //   htLayer.layerId,
            //   `HT Cable Data`,
            //   htQueryTbl,
            //   '',
            //   false
            // );
          }
        }

        //------------------------------------------------------------
        // 5️⃣ SHOW TABLE FOR IDT (TABLE–3)
        //------------------------------------------------------------
        if (idtNames.length && idtFieldName) {
          const idtQueryTbl = `${idtFieldName} IN (${idtNames
            .map(id => `'${id.replace(/-/g, '_')}'`)
            .join(',')})`;

          // this.showFeatureTableContainer(
          //   '17-3',
          //   idtLayer.layerId,
          //   `IDT Data`,
          //   idtQueryTbl,
          //   '',
          //   false
          // );
        }


        setTimeout(() => {
          existingHighlights.forEach((g) => {
            if (!this.view.graphics.includes(g)) this.view.graphics.add(g);
          });
        }, 500);

        // ✅ Update card
        this.updateAssetSummaryCard({
          assetType: 'PSS',
          assetName: pssNumber,
          pssCount: 1,
          pssLayerID: pssLayer.layerId,
          pssQuery: `SUB_CLASSIFICATION LIKE '%${pssNameOnly}%'`,
          htCount: htResponse.features.length,
          htLayerID: htLayer.layerId,
          htQuery: `${endField} LIKE '%${pssNameOnly}%'`,
          idtCount: idtNames.length,
          idtLayerID: idtLayer.layerId,
          idtQuery: idtQuery.where
        });

      }

      // ------------------------------------------------------------
      // 2️⃣ IDT Click → load LT + Inverters
      // ------------------------------------------------------------
      if (layerName.includes('INVERTER DUTY TRANSFORMER')) {
        this.assetStringCount = 0; // As IDT is changed so it should be reset to 0

        const clickedAttrs: any = {};
        graphic.layer.fields.forEach(f => clickedAttrs[f.alias] = graphic.attributes[f.name]);

        const selBlockNo = clickedAttrs['BLOCK NO'] || clickedAttrs['Block No'] || clickedAttrs['BLOCK_NO'];
        if (!selBlockNo) return;

        // let refineSelBlockNo = selBlockNo.replace('_', '-');


        // ----------------------
        // IDT Click Toggle Logic
        // ----------------------
        if (this.lastClickedIDT === selBlockNo) {
          // remove feature graphics used for attribute queries and highlights
          this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
          this.featureGraphicAttributeQuery_arr = [];

          this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
          this.infoFeatureHighlight_arr = [];

          // clear table UI
          this.feature_table_arr = [];
          const tableContainer = document.getElementById('featureTableContainer');
          if (tableContainer) {
            tableContainer.style.display = 'none';
            tableContainer.innerHTML = '';
          }

          try {
            const container = this.featureTableContainer?.nativeElement;
            if (container && container.classList.contains('show')) {
              const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
              collapseInstance.hide();
            }
          } catch (e) {
            console.warn('collapse error', e);
          }

          // remove the asset summary card
          const assetCard = document.getElementById('assetSummaryCard');
          if (assetCard) { assetCard.style.display = 'none'; assetCard.innerHTML = ''; }

          // reset lastClickedIDT and idt_selected
          this.lastClickedIDT = null;
          this.idt_selected = null;

          return; // stop further processing (toggle-off)
        }

        // ----------------------
        // NEW IDT SELECTION
        // ----------------------
        this.lastClickedIDT = selBlockNo;

        // CLEAR PREVIOUS IDT RESULTS BEFORE NEW IDT SELECTION
        this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
        this.featureGraphicAttributeQuery_arr = [];

        this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));
        this.infoFeatureHighlight_arr = [];

        this.feature_table_arr = [];
        this.idt_selected = null;

        const idtGraphic = this.drawFeatureGraphic(graphic, Graphic);
        this.featureGraphicAttributeQuery_arr.push(idtGraphic);

        this.highlightMap = {};               // completely wipe old highlight map
        this.highlightMap[selBlockNo] = [];   // only track CURRENT IDT

        // ----------------------
        // FIND CONNECTED PSS (via HT Cable)
        // ----------------------
        const htLayer = this.active_layer_on_map['HT Cables-15'];
        await htLayer.load();
        const possibleStartFields = ["STARTCONN", "STARTCONNECTION"];
        const startConnField = htLayer.fields.find(f =>
          possibleStartFields.includes(f.name.toUpperCase().replace(/\s|_/g, ""))
        )?.name;

        const htQuery = htLayer.createQuery();
        htQuery.returnGeometry = true;
        htQuery.outFields = ["*"];
        htQuery.where = `"${startConnField}" = '${selBlockNo}'`;

        const htResult = await htLayer.queryFeatures(htQuery);

        htResult.features.forEach((f: any) => {
          const g = this.drawFeatureGraphic(f, Graphic);
          this.featureGraphicAttributeQuery_arr.push(g);
        });

        // const existingHighlights = [...this.featureGraphicAttributeQuery_arr];

        // ----------------------
        // ADD TABLE FOR HT CABLES (TABLE 1)
        // ----------------------
        if (htResult.features.length) {
          const tableEl = document.getElementById('featureTableContainer');
          if (tableEl) tableEl.style.display = 'block';
          // setTimeout(() => { existingHighlights.forEach((g) => { if (!this.view.graphics.includes(g)) this.view.graphics.add(g); }); }, 500);
        }

        // ----------------------
        // Highlight PSS
        // ----------------------
        const htStartConnField = htLayer.fields.find(f =>
          ['STARTCONNECTION', 'STARTCONN'].includes(f.name.toUpperCase().replace(/\s|_/g, ''))
        )?.name;

        if (htStartConnField) {
          const htQuery = htLayer.createQuery();
          htQuery.where = `${htStartConnField} = '${selBlockNo}'`;
          htQuery.returnGeometry = true;
          htQuery.outFields = ['*'];

          const htRes = await htLayer.queryFeatures(htQuery);

          // Get PSS Name from END CONNECTION field
          let pssName = null;
          if (htRes.features.length) {
            const attrs = htRes.features[0].attributes;
            const possiblePSSFields = ["ENDCONN", "END CONNECTION", "END_CONN", "ENDCONNE"];
            for (const f of possiblePSSFields) {
              const key = Object.keys(attrs).find(
                k => k.toUpperCase().replace(/[\s_]/g, "") === f.replace(/[\s_]/g, "")
              );
              if (key && attrs[key]) {
                pssName = attrs[key];
                break;
              }
            }
          }

          if (pssName) {
            const pssLayer = this.active_layer_on_map['Sub-Station & DG-30'];
            await pssLayer.load();

            const pssQuery = pssLayer.createQuery();
            pssQuery.where = `TYPE LIKE '%${pssName}%'`;
            pssQuery.returnGeometry = true;
            pssQuery.outFields = ['*'];

            const pssRes = await pssLayer.queryFeatures(pssQuery);

            pssRes.features.forEach(f => {
              const g = this.drawFeatureGraphic(f, Graphic);
              this.featureGraphicAttributeQuery_arr.push(g);
            });

            const existingHighlights = [...this.featureGraphicAttributeQuery_arr];

            const tableEl = document.getElementById('featureTableContainer');
            if (tableEl) tableEl.style.display = 'block';
            // setTimeout(() => { existingHighlights.forEach((g) => { if (!this.view.graphics.includes(g)) this.view.graphics.add(g); }); }, 500);

          }

          // ----------------------
          // Show IDT table
          // ----------------------
          const idtLayer = this.active_layer_on_map['Inverter Duty Transformer (IDT)-28'];
          const idtFieldName = idtLayer.fields.find(f => f.name.toUpperCase().replace(/\s|_/g, '').includes('BLOCKNO'))?.name;
          if (!idtFieldName) return;
          const idtQueryTbl = `${idtFieldName} = '${selBlockNo}'`;
          // setTimeout(() => { existingHighlights.forEach((g) => { if (!this.view.graphics.includes(g)) this.view.graphics.add(g); }); }, 500);

          let pssLayer = graphic.layer;
          let pssFieldName = pssLayer.fields.find(f =>
            f.name.toUpperCase().replace(/\s|_/g, '') === 'TYPE'
          )?.name;

          let parentPssName: string | null = null;

          if (htRes.features.length) {
            const attrs = htRes.features[0].attributes;
            const possiblePSSFields = ["ENDCONN", "END CONNECTION", "END_CONN", "ENDCONNE"];

            for (const f of possiblePSSFields) {
              const key = Object.keys(attrs).find(
                k => k.toUpperCase().replace(/[\s_]/g, "") === f.replace(/[\s_]/g, "")
              );
              if (key && attrs[key]) {
                parentPssName = attrs[key];
                break;
              }
            }
          }

          pssLayer = this.active_layer_on_map['Sub-Station & DG-30'];
          await pssLayer.load();

          pssFieldName = pssLayer.fields.find(f =>
            f.name.toUpperCase().replace(/\s|_/g, '') === 'TYPE'
          )?.name;


          this.updateAssetSummaryCard({
            assetType: 'IDT',
            assetName: selBlockNo,

            // --------------------
            // PSS (Parent)
            // --------------------
            pssCount: parentPssName ? 1 : 0,
            pssLayerID: pssLayer.layerId,
            pssQuery: parentPssName && pssFieldName
              ? `${pssFieldName} = '${parentPssName}'`
              : null,

            // --------------------
            // HT Cables
            // --------------------
            htCount: htResult?.features.length || 0,
            htLayerID: htLayer.layerId,
            htQuery: `${startConnField} = '${selBlockNo}'`,

            // --------------------
            // IDT (self)
            // --------------------
            idtCount: 1,
            idtLayerID: idtLayer.layerId,
            idtQuery: `${idtFieldName} = '${selBlockNo}'`
          });


        }

        // Ensure the IDT-click highlight set is rendered on map.
        // In this flow we collect highlight graphics first, then restore them in one pass.
        const existingHighlights = [...this.featureGraphicAttributeQuery_arr];
        setTimeout(() => {
          existingHighlights.forEach((g) => {
            if (g && !this.view.graphics.includes(g)) this.view.graphics.add(g);
          });
        }, 500);
      }

      // transmissionLineLayer.forEach(layerId => {
      //     if (!this.active_layer_on_map[layerId]) {
      //       const index = parseInt(layerId.split('-')[1]);
      //       const featureLayer = new FeatureLayer({
      //         url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + index,
      //         outFields: ['*']
      //       });
      //       this.map.add(featureLayer);
      //       this.active_layer_on_map[layerId] = featureLayer;
      //     }
      //   });

      const transmissionLayerId = 'Transmission Lines-13';

      if (!this.active_layer_on_map[transmissionLayerId]) {
        const index = parseInt(transmissionLayerId.split('-')[1]);
        const transmissionLayer = new FeatureLayer({
          url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + index,
          outFields: ['*']
        });
        this.map.add(transmissionLayer);
        this.active_layer_on_map[transmissionLayerId] = transmissionLayer;
      }
      const transmissionLayer = this.active_layer_on_map['Transmission Lines-13'];
      await transmissionLayer.load();

      // Find "Connection ID" field safely
      const connectionIdField = transmissionLayer.fields.find(f =>
        f.name.toUpperCase().replace(/\s|_/g, '') === 'CONNECTIONID'
      )?.name;

      if (!connectionIdField) {
        console.warn('Connection ID field not found in Transmission Lines');
        return;
      }

      // Create query
      const tlQuery = transmissionLayer.createQuery();
      tlQuery.where = `${connectionIdField} LIKE '%16%'`;
      tlQuery.returnGeometry = true;
      tlQuery.outFields = ['*'];

      const tlResult = await transmissionLayer.queryFeatures(tlQuery);
      tlResult.features.forEach(f => {
        const tlGraphic = new Graphic({
          geometry: f.geometry,
          symbol: {
            type: 'simple-line',
            color: [10, 40, 120, 1], // Deep Power Blue (good for high-current lines)
            width: 3
          },
          attributes: f.attributes
        });

        this.view.graphics.add(tlGraphic);
        this.featureGraphicAttributeQuery_arr.push(tlGraphic);
      });
    });
  }

  //   const [FeatureLayer, Graphic] = await loadModules([
  //     'esri/layers/FeatureLayer',
  //     'esri/Graphic'
  //   ]);

  //   // Toggle ON/OFF for full asset function
  //   this.inverter_development_click = !this.inverter_development_click;

  //   if (!this.inverter_development_click) {
  //     this.removeAllLayersAndTables();

  //     // Remove all layers and highlights
  //     if (this.map_info_click_handler) { this.map_info_click_handler.remove(); this.map_info_click_handler = null; }

  //     this.featureGraphicAttributeQuery_arr.forEach(g => this.view.graphics.remove(g));
  //     this.infoFeatureHighlight_arr.forEach(g => this.view.graphics.remove(g));

  //     this.featureGraphicAttributeQuery_arr = [];
  //     this.infoFeatureHighlight_arr = [];
  //     this.highlightMap = {};
  //     this.lastClickedPSS = null;
  //     this.idt_selected = null;

  //     const tableEl = document.getElementById('featureTableContainer');
  //     if (tableEl) tableEl.style.display = 'none';

  //     this.updateLegend();
  //     return;
  //   }

  //   this.idt_development_click = false;
  //   this.substation_development_click = false;
  //   this.asset_connection_click = false;
  //   this.removeAllLayersAndTables();

  //   // MAP CLICK HANDLER
  //   this.map_info_click_handler = this.view.on('click', async (event: any) => {
  //     const response = await this.view.hitTest(event);
  //     if (!response.results.length) return;
  //     let graphic = response.results.length == 5 ? response.results[2].graphic : (response.results.length == 4 ? response.results[1].graphic : response.results[0].graphic);
  //     // let graphic = response.results.length > 3 ? response.results[1].graphic : response.results[0].graphic;
  //     if (!graphic?.layer?.layerId) return;

  //     //Removing the selection of the asset came while searching any asset
  //     for (var i = 0; i < Object.keys(this.featureTableGraphicQueryArray).length; i++) {
  //       this.view.graphics.remove(
  //         this.featureTableGraphicQueryArray[
  //         Object.keys(this.featureTableGraphicQueryArray)[i]
  //         ]
  //       );
  //     }

  //     this.featureTableGraphicQuery = [];
  //     const layerName = graphic.layer?.sourceJSON?.name?.toUpperCase() || '';

  //     // Load Inverters
  //     layerIdsInverter.forEach(layerId => {
  //       if (!this.active_layer_on_map[layerId]) {
  //         const index = parseInt(layerId.split('-')[1]);
  //         const featureLayer = new FeatureLayer({
  //           url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + index,
  //           outFields: ['*']
  //         });
  //         this.map.add(featureLayer);
  //         this.active_layer_on_map[layerId] = featureLayer;
  //       }
  //     });

  //     //Inverter Click → load Strings
  //     if (layerName.includes('STRING_INVERTERS')) {

  //       // CLEAR OLD GRAPHICS
  //       if (this.assetStringCount > 0) {
  //         for (let i = 0; i < this.assetStringCount; i++) {
  //           const g = this.featureGraphicAttributeQuery_arr.pop();
  //           if (g) {
  //             this.view.graphics.remove(g);
  //           }
  //         }
  //         this.assetStringCount = 0;
  //       }

  //       // ADD NEW INVERTER HIGHLIGHT 
  //       const inverterGraphic = new Graphic({
  //         geometry: graphic.geometry,
  //         symbol: {
  //           type: 'simple-fill',
  //           color: [255, 105, 180, 0.45],
  //           outline: { color: 'white', width: 4 }
  //         },
  //         attributes: graphic.attributes
  //       });

  //       this.featureGraphicAttributeQuery_arr.push(inverterGraphic);

  //       // GET INVERTER NUMBER
  //       const selInvNum =
  //         graphic.attributes["INVERTER_NO"] ||
  //         graphic.attributes["Inverter_No"] ||
  //         graphic.attributes["INVERTER NO"] ||
  //         graphic.attributes["INVERTER"] ||
  //         null;

  //       if (!selInvNum) {
  //         this.toastService.show('Error', 'Inverter number field not found', 'info');
  //         return;
  //       }

  //       this.assetStringCount++; // Count the inverter in it

  //       // LOAD STRING LAYERS IF NOT LOADED
  //       layerStringModule.forEach(layerId => {
  //         if (!this.active_layer_on_map[layerId]) {
  //           const index = parseInt(layerId.split('-')[1]);
  //           const featureLayer = new FeatureLayer({
  //             url: this.projectPlanService.getCurrentProjectFeatureServiceUrl() + index,
  //             outFields: ['*']
  //           });
  //           this.map.add(featureLayer);
  //           this.active_layer_on_map[layerId] = featureLayer;
  //         }
  //       });

  //       const [blkName, invName] = selInvNum.split('-');
  //       const moduleStringLayer = this.active_layer_on_map['Module_String-0'];
  //       moduleStringLayer.visible = true;

  //       // QUERY STRINGS
  //       const query = moduleStringLayer.createQuery();
  //       query.where = `STRING_CODE LIKE '%${blkName}%' AND STRING_CODE LIKE '%${invName}%'`;
  //       query.returnGeometry = true;
  //       query.outFields = ['*'];

  //       const stringResponse = await moduleStringLayer.queryFeatures(query);

  //       stringResponse.features.forEach(strFeature => {
  //         const strGraphic = this.drawFeatureGraphic(strFeature, Graphic);
  //         this.featureGraphicAttributeQuery_arr.push(strGraphic);
  //         this.assetStringCount++;
  //       });

  //       let existingHighlights = [...this.featureGraphicAttributeQuery_arr];

  //       // SHOW STRING TABLE
  //       const tableEl = document.getElementById('featureTableContainer');
  //       if (tableEl) tableEl.style.display = 'block';

  //       // SHOW INVERTER TABLE 
  //       const inverterLayer = this.active_layer_on_map['String_Inverters-23']
  //         || this.active_layer_on_map[layerName]
  //         || null;

  //       setTimeout(() => {
  //         existingHighlights.forEach(g => {
  //           if (!this.view.graphics.includes(g)) this.view.graphics.add(g);
  //         });
  //       }, 300);

  //       this.updateAssetSummaryCard({
  //         assetType: 'Inverter',
  //         assetName: selInvNum,

  //         inverterCount: 1,
  //         invLayerID: inverterLayer.layerId,
  //         invQuery: `INVERTER_NO LIKE '%${selInvNum}%'`,

  //         strCount: stringResponse.features.length,
  //         stringLayerID: moduleStringLayer.layerId,
  //         stringQuery: query.where
  //       });
  //     }
  //   });
  // }




  download_layer_info(layer_name: any): void {
    let element = document.getElementById('excel-table');
    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, layer_name + '.xlsx');
  }

  land_development_layer_arr: any[] = [];
  LAND_DEVELOPMENT_STATUS_GIS_ID: any = 157;

  async add_land_development_status() {
    var project_id: any = localStorage.getItem('project_id');
    if (parseInt(project_id) == 7) {
      this.LAND_DEVELOPMENT_STATUS_GIS_ID = 157;
    } else if (parseInt(project_id) == 199) {
      this.LAND_DEVELOPMENT_STATUS_GIS_ID = 6;
    }

    this.land_development_click = !this.land_development_click;
    const [
      FeatureTable,
      FeatureLayer,
      Swipe,
      SimpleFillSymbol,
      Graphic,
      Query,
      SimpleMarkerSymbol,
      Color,
    ] = await loadModules([
      'esri/widgets/FeatureTable',
      'esri/layers/FeatureLayer',
      'esri/widgets/Swipe',
      'esri/symbols/SimpleFillSymbol',
      'esri/Graphic',
      'esri/rest/support/Query',
      'esri/symbols/SimpleMarkerSymbol',
      'esri/Color',
    ]);
    if (this.land_development_click == false) {
      this.map.remove(this.land_development_layer);
      //console.log(this.graphicsLayer);
      console.log(this.graphicsLayer.graphics._items);
      for (var j = 0; j < this.land_development_layer_arr.length; j++) {
        this.view.graphics.remove(this.land_development_layer_arr[j]);
      }
      this.updateLegend();
    } else {
      this.land_development_layer = new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectServiceUrl() + this.LAND_DEVELOPMENT_STATUS_GIS_ID,
        // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
        outFields: ['*'],
      });
      let query = this.land_development_layer.createQuery();
      query.where =
        "Developmen IN ( 'Developed' , 'In-Progress' , 'Proposed' )";
      //query.where = "state_name IN ( 'California' , 'New York' )";
      this.land_development_layer_arr = [];
      this.land_development_layer.queryFeatures(query).then((response: any) => {
        //console.log(response);
        response.features.forEach((feature: any) => {
          if (feature.geometry.type == 'polygon') {
            if (feature.attributes['Developmen'] == 'Developed') {
              var polygon = new SimpleFillSymbol({
                color: [75, 247, 41, 0.5],
                style: 'solid',
                outline: {
                  color: 'white',
                  width: 1,
                },
              });
            } else if (feature.attributes['Developmen'] == 'In-Progress') {
              var polygon = new SimpleFillSymbol({
                color: [255, 119, 0, 0.5],
                style: 'solid',
                outline: {
                  color: 'white',
                  width: 1,
                },
              });
            } else if (feature.attributes['Developmen'] == 'Proposed') {
              var polygon = new SimpleFillSymbol({
                color: [255, 0, 0, 0.5],
                style: 'solid',
                outline: {
                  color: 'white',
                  width: 1,
                },
              });
            }

            var land_development = new Graphic({
              geometry: feature.geometry,
              attributes: feature.attributes,
              symbol: polygon,
            });

            this.land_development_layer_arr.push(land_development);
            this.view.graphics.add(land_development);
          }
        });
        this.view.extent = this.land_development_layer_arr[1].geometry.extent;
        this.updateLegend();
      });
      this.updateLegend();
    }
  }

  gis_layer_name_for_edit_feature: any;
  info_value_of_feature: any[] = [];
  clicked_feature_attributes: any;

  async layer_info_click_ftn() {
    this.autoCloseLayerPanel();
    const [FeatureTable, FeatureLayer, Swipe, Graphic] = await loadModules([
      'esri/widgets/FeatureTable',
      'esri/layers/FeatureLayer',
      'esri/widgets/Swipe',
      'esri/Graphic',
    ]);

    this.layer_info_click = !this.layer_info_click;
    // this.chart_asset_click = false;
    if (this.layer_info_click == true) {
      this.clicked_layers_on_map = [];
      this.infoFeatureHighlight_arr = [];
      this.autoCloseLayerPanel();

      this.map_info_click_handler = this.view.on('click', (event: any) => {
        // Remove previous highlights
        this.infoFeatureHighlight_arr.forEach((item) => {
          this.view.graphics.remove(item);
        });

        this.info_value_of_layer = [];
        this.clicked_layer_attributes = [];
        this.clicked_layers_on_map = [];
        if (this.layer_info_click) {
          this.view.hitTest(event).then((response: any) => {
            if (!response.results.length) return;

            let minId = Infinity;
            let plotLayerId: number | null = null;
            let blockLayerId: number | null = null;

            // Determine layer IDs
            for (let i = 0; i < response.results.length; i++) {
              const layerItem = response.results[i];
              const layerName = layerItem.layer?.source?.sourceJSON?.name || '';

              if (
                layerItem.layer.hasOwnProperty('layerId') &&
                !this.exclude_layer_gis_id_info.includes(layerItem.layer.layerId)
              ) {
                if (layerItem.layer.layerId < minId) minId = layerItem.layer.layerId;
                if (layerName === 'Plot Boundaries') plotLayerId = layerItem.layer.layerId;
                if (layerName === 'Block Boundaries') blockLayerId = layerItem.layer.layerId;
              }
            }

            // Override selection if both layers exist
            if (plotLayerId !== null && blockLayerId !== null && minId === plotLayerId) {
              console.log('⚙️ Selecting Block Boundaries over Plot Boundaries');
              minId = blockLayerId;
              this.layer_name = 'Block Boundaries';
            }

            // Find the selected layer's graphic
            const selectedLayerItem = response.results.find(
              (r) => r.layer?.layerId === minId
            );

            if (selectedLayerItem && selectedLayerItem.graphic) {
              const graphic = selectedLayerItem.graphic;

              this.gis_layer_id_for_edit_feature = graphic.layer.layerId;
              this.gis_layer_name_for_edit_feature = graphic.layer.source.sourceJSON.name;
              this.layer_name = graphic.layer.source.sourceJSON.name;

              // Save clicked_layer_attributes
              this.clicked_layer_attributes = graphic.attributes;

              // Populate info_value_of_layer exactly like get_layer_info_from_dd
              this.info_value_of_layer = [];
              let temp_attributes: any = {};
              for (let i = 0; i < graphic.layer.fields.length; i++) {
                const field = graphic.layer.fields[i];
                const alias = field.alias;
                if (field.type === 'double' || field.type === 'single') {
                  temp_attributes[alias] = parseFloat(graphic.attributes[field.name].toFixed(2));
                } else {
                  temp_attributes[alias] = graphic.attributes[field.name];
                }
              }

              for (let key of Object.keys(temp_attributes)) {
                this.info_value_of_layer.push({
                  key: key.toUpperCase(),
                  value: temp_attributes[key],
                  type: typeof temp_attributes[key],
                });
              }

              this.feature_id = graphic.layer.layerId;

              // Toggle info panel if not visible
              if (!this.isElementVisible(this.information)) this.toggleInformation();
            }

            // Highlight all layers
            for (let i = 0; i < response.results.length; i++) {
              const layerItem = response.results[i];
              if (layerItem.layer.hasOwnProperty('layerId')) {
                // this.clicked_layers_on_map.push(layerItem);

                const existing = this.clicked_layers_on_map.find(
                  l => l.layer.layerId === layerItem.layer.layerId
                );
                if (!existing) {
                  this.clicked_layers_on_map.push(layerItem);
                }

                if (!this.exclude_layer_gis_id_info.includes(layerItem.layer.layerId)) {
                  let infoFeatureHighlight = null;
                  const geomType = layerItem.graphic.geometry.type;

                  if (geomType === 'polygon') {
                    infoFeatureHighlight = new Graphic({
                      geometry: layerItem.graphic.geometry,
                      symbol: {
                        type: 'simple-fill',
                        color: [0, 255, 255, 0.5],
                        style: 'solid',
                        outline: { color: 'white', width: 1 },
                      },
                    });
                  } else if (geomType === 'polyline') {
                    infoFeatureHighlight = new Graphic({
                      geometry: layerItem.graphic.geometry,
                      symbol: { type: 'simple-line', color: [255, 255, 0], width: 2 },
                    });
                  } else if (geomType === 'point') {
                    infoFeatureHighlight = new Graphic({
                      geometry: layerItem.graphic.geometry,
                      symbol: {
                        type: 'simple-marker',
                        color: 'green',
                        size: '8px',
                        outline: { color: 'white', width: 1 },
                      },
                    });
                  }

                  this.infoFeatureHighlight_arr.push(infoFeatureHighlight);

                  // Only add highlight for the chosen layer
                  if (layerItem.layer.layerId === minId) {
                    this.view.graphics.add(infoFeatureHighlight);
                  }
                }
              }
            }

            console.log(this.clicked_layers_on_map);
          });
        }
      });

      this.layer_info_dashboard_click += 1;
    } else {
      // Hide info panel if layer info click is toggled off
      if (this.isElementVisible(this.information)) this.toggleInformation();
    }
  }

  removeAllLayersAndTables() {

    const khavda_development_layer_layer_id_arr: string[] = [
      'Sub-Station & DG-30',
      'HT Cables-15',
      'Inverter Duty Transformer (IDT)-28',
      'LT Cables-14',
      'String_Inverters-23',
      'Module_String-0',
      'Transmission Lines-13'
    ];

    //remove theasset summary card 
    const assetCard = document.getElementById('assetSummaryCard');
    if (assetCard) { assetCard.style.display = 'none'; assetCard.innerHTML = ''; }

    // -------------------------------------------------------------
    // REMOVE ALL OPENED TABLES WHEN SUBSTATION OFF
    // -------------------------------------------------------------
    this.feature_table_arr = [];

    const tableContainer = document.getElementById('featureTableContainer');
    if (tableContainer) {
      tableContainer.style.display = 'none';
      tableContainer.innerHTML = '';
    }

    try {
      const container = this.featureTableContainer.nativeElement;
      if (container.classList.contains('show')) {
        const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
        collapseInstance.hide();
      }
    } catch (e) {
      console.warn('collapse error', e);
    }

    if (this.map_info_click_handler) {
      this.map_info_click_handler.remove();
      this.map_info_click_handler = null;
    }

    for (const layerId of khavda_development_layer_layer_id_arr) {
      const layer = this.active_layer_on_map[layerId];
      if (layer) {
        this.map.remove(layer);
        delete this.active_layer_on_map[layerId];
      }
    }

    this.featureGraphicAttributeQuery_arr.forEach((g) => this.view.graphics.remove(g));
    this.featureGraphicAttributeQuery_arr = [];

    this.infoFeatureHighlight_arr.forEach((g) => this.view.graphics.remove(g));
    this.infoFeatureHighlight_arr = [];

    const tableEl = document.getElementById('featureTableContainer');
    if (tableEl) tableEl.style.display = 'none';
    this.layer_info_click = false;
    // this.chart_asset_click = false;
    this.updateLegend();
    return;
  }

  async removeHighlightEraser() {
    //remove theasset summary card 
    const assetCard = document.getElementById('assetSummaryCard');
    if (assetCard) { assetCard.style.display = 'none'; assetCard.innerHTML = ''; }

    // -------------------------------------------------------------
    // REMOVE ALL OPENED TABLES WHEN SUBSTATION OFF
    // -------------------------------------------------------------
    this.feature_table_arr = [];

    const tableContainer = document.getElementById('featureTableContainer');
    if (tableContainer) {
      tableContainer.style.display = 'none';
      tableContainer.innerHTML = '';
    }

    try {
      const container = this.featureTableContainer.nativeElement;
      if (container.classList.contains('show')) {
        const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
        collapseInstance.hide();
      }
    } catch (e) {
      console.warn('collapse error', e);
    }

    this.view.graphics.remove(this.searchedAddressPointGraphic);
    this.view.graphics.removeAll();
    this.clear_all_draw_feature();
    this.clear_measurement();
    this.clear_all_nearBy_Buffer();
    this.clear_corridor_data();
    this.clear_power_tool_grphics();
    this.view.graphics.remove(this.uploaded_polygon_spaital_analysis);
    for (var j = 0; j < this.featureGraphicAttributeQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicAttributeQuery_arr[j]);
    }

    for (var j = 0; j < this.featureGraphicSpatialQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicSpatialQuery_arr[j]);
    }

    for (var j = 0; j < this.featureGraphicSpatialQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicSpatialQuery_arr[j]);
    }
    this.clear_coordinate_graphic();
    this.map.remove(this.utility_layer);
    this.updateLegend();
    //this.port_development_click = false;
    //this.add_ports_building_facilities();
    this.map.remove(this.land_development_layer);
    //console.log(this.graphicsLayer);
    for (var j = 0; j < this.land_development_layer_arr.length; j++) {
      this.view.graphics.remove(this.land_development_layer_arr[j]);
    }

    this.map?.remove(this.import_jpg_file_to_map);
    // this.clearChartData();
    this.layer_info_click = false;
    // this.chart_asset_click = false;


    this.updateLegend();
    return;
  }




  close_info_feature_dialog() {
    var feature_info_div = document.getElementById('feature_info_div');
    //layer_info_div.setAttribute("style", "display: none!important;");
    feature_info_div.classList.remove('d-block');
    feature_info_div.classList.add('d-none');
    this.info_value_of_feature = [];
    this.layer_info_click = false;
  }

  // get_layer_info_from_dd(event: any) {
  //   if (event.target.value != undefined) {
  //     //console.log(this.clicked_layers_on_map);
  //     for (var i = 0; i < this.clicked_layers_on_map.length; i++) {
  //       if (this.clicked_layers_on_map[i].layer.layerId == parseInt(event.target.value)) {
  //         this.info_value_of_layer = [];
  //         this.layer_name = this.clicked_layers_on_map[i].layer.source.sourceJSON.name;
  //         const graphic = this.clicked_layers_on_map[i].graphic;
  //         this.gis_layer_id_for_edit_feature = this.clicked_layers_on_map[i].layer.layerId;
  //         this.gis_layer_name_for_edit_feature = this.clicked_layers_on_map[i].layer.source.sourceJSON.name
  //         this.clicked_layer_attributes = graphic.attributes;
  //         for (var i = 0; i < Object.keys(this.clicked_layer_attributes).length; i++) {
  //           this.info_value_of_layer.push({
  //             "key": Object.keys(this.clicked_layer_attributes)[i].toUpperCase(), "value": this.clicked_layer_attributes[Object.keys(this.clicked_layer_attributes)[i]],
  //             "type": typeof this.clicked_layer_attributes[Object.keys(this.clicked_layer_attributes)[i]]
  //           });
  //         }
  //       }
  //     }
  //   }
  // }

  async get_layer_info_from_dd(event: any) {
    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
    ]);

    if (event.target.value != undefined) {
      //console.log(this.clicked_layers_on_map);

      for (var i = 0; i < this.infoFeatureHighlight_arr.length; i++) {
        this.view.graphics.remove(this.infoFeatureHighlight_arr[i]);
      }

      this.infoFeatureHighlight_arr = [];
      var infoFeatureHighlight;

      for (var i = 0; i < this.clicked_layers_on_map.length; i++) {
        //if (this.clicked_layers_on_map[i].layer.layerId == parseInt(event.target.value)) {
        if (
          this.clicked_layers_on_map[i].graphic.attributes['OBJECTID'] ==
          parseInt(event.target.value)
        ) {
          this.info_value_of_layer = [];
          this.layer_name =
            this.clicked_layers_on_map[i].layer.source.sourceJSON.name;
          const graphic: any = this.clicked_layers_on_map[i].graphic;

          if (graphic.geometry.type === 'polygon') {
            infoFeatureHighlight = new Graphic({
              geometry: graphic.geometry,
              symbol: {
                type: 'simple-fill',
                color: [0, 255, 255, 0.5],
                style: 'solid',
                outline: { color: 'white', width: 1 },
              },
            });
          } else if (graphic.geometry.type === 'polyline') {
            infoFeatureHighlight = new Graphic({
              geometry: graphic.geometry,
              symbol: { type: 'simple-line', color: [255, 255, 0], width: 2 },
            });
          } else if (graphic.geometry.type === 'point') {
            infoFeatureHighlight = new Graphic({
              geometry: graphic.geometry,
              symbol: {
                type: 'simple-marker',
                color: 'green',
                size: '8px',
                outline: { color: 'white', width: 1 },
              },
            });
          }
          this.infoFeatureHighlight_arr.push(infoFeatureHighlight);
          this.view.graphics.add(infoFeatureHighlight);

          this.gis_layer_id_for_edit_feature =
            this.clicked_layers_on_map[i].layer.layerId;
          this.gis_layer_name_for_edit_feature =
            this.clicked_layers_on_map[i].layer.source.sourceJSON.name;
          this.clicked_layer_attributes = graphic.attributes;

          var clicked_layer_attribbutes_graphic: any[] = [];
          for (var i = 0; i < graphic.layer.fields.length; i++) {
            var alias = graphic.layer.fields[i].alias;
            if (graphic.layer.fields[i].type == "double" || graphic.layer.fields[i].type == "single") {
              clicked_layer_attribbutes_graphic[alias] = parseFloat(graphic.attributes[graphic.layer.fields[i].name].toFixed(2));
            }
            else {
              clicked_layer_attribbutes_graphic[alias] = graphic.attributes[graphic.layer.fields[i].name];
            }
          }

          for (
            var i = 0;
            i < Object.keys(clicked_layer_attribbutes_graphic).length;
            i++
          ) {
            this.info_value_of_layer.push({
              key: Object.keys(clicked_layer_attribbutes_graphic)[i].toUpperCase(),
              value:
                clicked_layer_attribbutes_graphic[
                Object.keys(clicked_layer_attribbutes_graphic)[i]
                ],
              type: typeof clicked_layer_attribbutes_graphic[
                Object.keys(clicked_layer_attribbutes_graphic)[i]
              ],
            });
          }
        }
      }
    }
  }

  share_attachment() {
    this.autoCloseLayerPanel();

    if (this.platformService.isBrowser()) {
      const recipient = '';
      const subject = '';
      const body = '';
      //const mailtoLink = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      //window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');

      //window.open('https://mail.google.com/mail/u/0/?fs=1&tf=cm&to&su=Adani+GSA+Project&body=', '_blank');
      this.onExportLayoutFormSubmit('share');
    }

    this.share_dashboard_click = this.share_dashboard_click + 1;

    // if (environment.performance_service) {
    //   var form_data = {
    //     flag: "add",
    //     tools_name: 'Share'
    //   }
    //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
    //     if (data.responseCode === 200) {
    //     }
    //   }, (error: any) => {
    //   })
    // }
  }

  async editBookmark(bookmark: any) {
    const [Extent] = await loadModules(['esri/geometry/Extent']);

    const extent = new Extent({
      xmin: bookmark.xmin,
      ymin: bookmark.ymin,
      xmax: bookmark.xmax,
      ymax: bookmark.ymax,
      spatialReference: {
        wkid: this.view.extent.spatialReference.wkid,
      },
    });

    let opts = {
      duration: 3000,
    };

    //this.view.extent = extent;
    this.view.goTo(extent, opts);
    this.view.zoom = bookmark.zoom_level;
  }

  deleteBookmark(bookmark: any) {
    this.deleteBookmarkModal();
    this.bookmark_id = bookmark.id;
  }

  deleteBookmarkDetails() {
    if (this.bookmark_id) {
      let req = {
        flag: 'delete',
        bookmark_id: this.bookmark_id,
        user_id: localStorage.getItem('user_id'),
      };
      this.projectPlanService.bookmark_management(req).subscribe(
        (data: any) => {
          if (data.responseCode === 200) {
            this.toastService.show('Success', data.responseMessage, 'success');
            this.get_bookmark();
            var delete_bookmark = document.getElementById(
              'close-delete-bookmark'
            );
            delete_bookmark.click();
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
          }
        },
        (error: any) => { }
      );
    }
  }

  selectedOption: string = '2D'; // Default option set to '2D'
  toggleCheckbox(option: string) {
    if (this.selectedOption === option) {
      // If the current option is selected, allow deselecting
      this.selectedOption = '';
    } else {
      // Otherwise, set the selected option
      this.selectedOption = option;
      if (this.selectedOption == '3D') {
        this.projectPlanService.latLong = this.epsg3857toEpsg4326([
          this.view.extent.center.x,
          this.view.extent.center.y,
        ]);
        this.projectPlanService.zoom = this.view.zoom;
        this.router.navigate(['/khavda-plan-3d']);
      }
    }
  }

  epsg3857toEpsg4326(coordinate) {
    let x = coordinate[0];
    let y = coordinate[1];
    x = (x * 180) / 20037508.34;
    y = (y * 180) / 20037508.34;
    y = (Math.atan(Math.pow(Math.E, y * (Math.PI / 180))) * 360) / Math.PI - 90;
    return [x, y];
  }

  // *************************************************************************
  // ************************* Feature Table Container ***********************
  // *************************************************************************
  @ViewChild('featureTableContainer', { static: false })
  featureTableContainer!: ElementRef;
  // async showFeatureTableContainer(id: any, gis_id: any, name: any, query: any, from: any) {
  //   if (from == '') {
  //     this.view.graphics.removeAll();
  //   }

  //   if (this.is_featuretable_action != false) {
  //     this.is_featuretable_action = false;
  //   }

  //   this.autoCloseLayerPanel();
  //   const container = this.featureTableContainer.nativeElement;
  //   if (!container.classList.contains('show')) {
  //     const collapseInstance = new bootstrap.Collapse(container, {
  //       toggle: false
  //     });
  //     collapseInstance.show();
  //   }

  //   if (gis_id != 0 && gis_id != null) {
  //     this.isLoadedTbl = true;
  //     const exists = this.feature_table_arr.some(item => item.gis_id === gis_id);
  //     if (!exists) {
  //       this.feature_table_arr.push({ 'id': id, 'gis_id': gis_id, 'name': name, 'gridData': [], 'allData': [], 'displayedColumns': [], 'pageSize': 8, 'skip': 0, 'total': 0 });
  //     }

  //     if (query != "") {
  //       const exists_query = this.feature_table_arr.some(item => item.id === id);
  //       if (!exists_query) {
  //         this.feature_table_arr.push({ 'id': id, 'gis_id': gis_id, 'name': name, 'gridData': [], 'allData': [], 'displayedColumns': [], 'pageSize': 8, 'skip': 0, 'total': 0 });
  //       } else {
  //         const result = this.feature_table_arr.find(item => item.id === id);
  //         if (result) {
  //           result.name = name;
  //         }
  //       }
  //     }

  //     // const tableDiv = document.querySelector('div#feature-table-container-substation1');
  //     //const tableDiv = await container.querySelector('#feature-tbl-' + id + '-container');
  //     // const tableDiv = document.querySelector('div#feature-tbl-10');
  //     // if (tableDiv) {
  //     //   tableDiv.innerHTML = "";  // Clear the table
  //     // }
  //     //document.querySelector('div#feature-tbl-'+id).innerHTML = "";

  //     const [FeatureTable, FeatureLayer] = await loadModules([
  //       "esri/widgets/FeatureTable",
  //       "esri/layers/FeatureLayer",
  //     ]);

  //     var featureLayer;
  //     if (query == "") {
  //       featureLayer = new FeatureLayer({
  //         url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
  //         //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
  //         outFields: ["*"],
  //         customParameters: {
  //           f: "json"
  //         }
  //       });
  //       await featureLayer.load();
  //     }
  //     else if (query != "") {

  //       featureLayer = new FeatureLayer({
  //         url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",// + gis_id,
  //         //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
  //         definitionExpression: query,
  //         customParameters: {
  //           f: "json"
  //         }
  //       });

  //       await featureLayer.load();
  //     }

  //     // const featureTable = await new FeatureTable({
  //     //   layer: featureLayer,
  //     //   multiSortEnabled: false,
  //     //   visibleElements: { selectionColumn: false },
  //     //   container: container.querySelector('#feature-tbl-' + id + '-container')
  //     // });

  //     this.isLoadedTbl = false;
  //     const query1 = featureLayer.createQuery();
  //     query1.returnGeometry = false;
  //     query1.outFields = ['*'];
  //     if (query == "") {
  //       query1.where = "1=1";
  //     }
  //     else if (query != "") {
  //       query1.where = query;
  //     }

  //     if (from == '') {
  //       const results = await featureLayer.queryFeatures(query1);

  //       const featureTableObj = this.feature_table_arr.find(item => item.id === id);
  //       // If results are returned
  //       if (results.features.length > 0) {
  //         // Extract attributes (data) from the features
  //         const data = results.features.map(feature => feature.attributes);
  //         // Extract dynamic column names from the first data item
  //         featureTableObj.displayedColumns = Object.keys(data[0]);
  //         // Get fields alias value
  //         results.fields.forEach(field => {
  //           this.fieldAliasMap[field.name] = field.alias;
  //         });
  //         featureTableObj.allData = data;
  //         featureTableObj.total = data.length;
  //         this.loadPagedData(featureTableObj);
  //         console.log(this.feature_table_arr);
  //       }
  //     }
  //     else {

  //       this.is_featuretable_action = true;

  //       const featureTableObj = this.feature_table_arr.find(item => item.id === id);
  //       // If results are returned
  //       var feature_attribute;
  //       var extracted_feature_attribute = [];
  //       if (from.features.length > 0) {

  //         for (var i = 0; i < from.features.length; i++) {
  //           feature_attribute = from.features[i].attributes;
  //           var filteredfeature_attribute = {};
  //           for (var key in feature_attribute) {

  //             if (parseInt(gis_id) == 149 || parseInt(gis_id) == 157) {

  //               if (this.spatialAnalysisForm.controls?.['area_unit'].value == 'square-meters') {
  //                 if (key === 'Level_3' || key === 'Area_Sqm') {
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               }
  //               else if(this.spatialAnalysisForm.controls?.['area_unit'].value == 'hectares'){
  //                 if (key === 'Level_3' || key === 'Area_Ha') {
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               }
  //               else if(this.spatialAnalysisForm.controls?.['area_unit'].value == 'acres'){
  //                 if (key === 'Level_3' || key === 'Area_Acre') {
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               }
  //             }
  //             else if (parseInt(gis_id) == 151) {

  //               if (this.spatialAnalysisForm.controls?.['area_unit'].value == 'square-meters') {
  //                 if (key === 'Revenue_Nu' || key === 'Procurem_1' || key === 'Plot_A_Sqm') {
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               }
  //               else if(this.spatialAnalysisForm.controls?.['area_unit'].value == 'hectares'){
  //                 if (key === 'Revenue_Nu' || key === 'Procurem_1' || key === 'Plot_A_Ha') {
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               }
  //               else if(this.spatialAnalysisForm.controls?.['area_unit'].value == 'acres'){
  //                 if (key === 'Revenue_Nu' || key === 'Procurem_1' || key === 'Plot_A_Ac') {
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               }

  //             }

  //           }
  //           extracted_feature_attribute.push(filteredfeature_attribute);
  //         }

  //         for (var j = 0; j < Object.keys(this.individual_area_arr).length; j++) {
  //           if (Object.keys(this.individual_area_arr)[j].split("object_id_")[1] == extracted_feature_attribute[j].OBJECTID) {
  //             extracted_feature_attribute[j]['Area'] = this.individual_area_arr["object_id_" + extracted_feature_attribute[j].OBJECTID]
  //           }
  //         }

  //         featureTableObj.displayedColumns = Object.keys(extracted_feature_attribute[0]);
  //         from.fields.forEach(field => {
  //           this.fieldAliasMap[field.name] = field.alias;
  //         });
  //         featureTableObj.allData = extracted_feature_attribute;
  //         featureTableObj.total = extracted_feature_attribute.length;
  //         this.loadPagedData(featureTableObj);
  //       }

  //     }

  //     /*
  //     let features = [];
  //     featureTable.highlightIds.on("change", async (event) => {
  //       let filter_feature = '';
  //       event.removed.forEach((item) => {
  //         const data = features.find((data) => {
  //           return data === item;
  //         });
  //         if (data) {
  //           features.splice(features.indexOf(data), 1);
  //         }
  //         //this.highlight_selected_feature(gis_id,filter_feature);

  //         if (this.featureTableGraphicQueryArray["object_id_" + item]) {
  //           this.view.graphics.remove(this.featureTableGraphicQueryArray["object_id_" + item]);
  //           delete this.featureTableGraphicQueryArray["object_id_" + item];
  //         }
  //       });
  //       event.added.forEach((item) => {
  //         features.push(item);
  //         if (filter_feature != '') {
  //           filter_feature = filter_feature + ',' + item;
  //         } else {
  //           filter_feature = item;
  //         }

  //         if (!this.featureTableGraphicQueryArray.hasOwnProperty("object_id_" + item)) {
  //           this.highlight_selected_feature(gis_id, item, filter_feature);
  //         }

  //       });
  //     });
  //     */

  //   }
  // }


  async showFeatureTableContainer(
    id: any,
    gis_id: any,
    name: any,
    query: any,
    from: any,
    isCorridorAnalysis: any
  ) {
    this.isFullLayerInfo = false;
    this.is_featuretable_action = false;
    this.autoCloseLayerPanel();

    const container = this.featureTableContainer.nativeElement;
    if (!container.classList.contains('show')) {
      const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
      collapseInstance.show();
    }

    this.isLoadedTbl = true;

    /* ======================================================
       FEATURE TABLE OBJECT SETUP (UNCHANGED)
    ====================================================== */
    // 1. Setup Object
    let featureTableObj = this.feature_table_arr.find(item => item.id === id);
    if (!featureTableObj) {
      featureTableObj = {
        id, gis_id, name,
        gridData: { data: [], total: 0 },
        allData: [],
        displayedColumns: [],
        pageSize: 50,
        skip: 0,
        total: 0
      };
      this.feature_table_arr.push(featureTableObj);
    } else {
      // Reset data if reopening
      featureTableObj.allData = [];
      featureTableObj.skip = 0;
    }

    // 2. Load Layer
    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);
    const featureLayer = new FeatureLayer({
      url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
      outFields: ['*'],
      definitionExpression: query || undefined
    });
    await featureLayer.load();

    const whereClause = query === '' ? '1=1' : query;

    // 3. Get Total Count (Instant Scrollbar Sizing)
    const queryCount = featureLayer.createQuery();
    queryCount.where = whereClause;
    featureTableObj.total = await featureLayer.queryFeatureCount(queryCount);
    /* ======================================================
       CASE 1️⃣ FULL LAYER (from == '')
       👉 Batch loading applied here
    ====================================================== */
    if (from === '') {
      this.isFullLayerInfo = true;

      const batchSize = 2000; // Max record count

      // --- Step A: Fetch FIRST Batch Only & Render ---
      const q = featureLayer.createQuery();
      q.where = whereClause;
      q.outFields = ['*'];
      q.returnGeometry = false;

      // ✅ CRITICAL FIX: Sort by OBJECTID to ensure order is locked
      q.orderByFields = ['OBJECTID ASC'];
      q.resultType = 'standard'
      q.sqlFormat = 'standard'
      q.resultOffset = 0;
      q.resultRecordCount = batchSize;

      const result = await featureLayer.queryFeatures(q);
      const firstBatch = result.features.map((f: any) => f.attributes);

      // Setup columns
      if (firstBatch.length > 0) {
        featureTableObj.displayedColumns = Object.keys(firstBatch[0]);
        featureLayer.fields.forEach((field: any) => {
          this.fieldAliasMap[field.name] = field.alias;
        });
      }

      // Push to store
      featureTableObj.allData.push(...firstBatch);

      // RENDER NOW (User sees data immediately)
      this.loadPagedData(featureTableObj);
      this.isLoadedTbl = false; // Hide spinner

      // --- Step B: Fetch the Rest in Background (Silent) ---
      // We do NOT await this. We let it run in parallel.
      this.fetchRemainingDataInBackground(featureLayer, featureTableObj, whereClause, batchSize);

      return;
    }

    /* ======================================================
       CASE 2️⃣ SPATIAL ANALYSIS (!isCorridorAnalysis)
       👉 YOUR ORIGINAL LOGIC (UNCHANGED)
    ====================================================== */
    if (!isCorridorAnalysis) {
      this.isFullLayerInfo = false;
      this.is_featuretable_action = true;

      const project_id: any = localStorage.getItem('project_id');
      const extracted_feature_attribute: any[] = [];

      if (from.features?.length > 0) {
        for (let i = 0; i < from.features.length; i++) {
          const feature_attribute = from.features[i].attributes;
          const filteredfeature_attribute: any = {};

          for (const key in feature_attribute) {
            /* ===== YOUR EXISTING CONDITIONS (AS-IS) ===== */
            filteredfeature_attribute['OBJECTID'] =
              feature_attribute['OBJECTID'];
            filteredfeature_attribute[key] = feature_attribute[key];
          }

          extracted_feature_attribute.push(filteredfeature_attribute);
        }

        featureTableObj.displayedColumns = Object.keys(
          extracted_feature_attribute[0]
        );

        from.fields.forEach(field => {
          this.fieldAliasMap[field.name] = field.alias;
        });

        featureTableObj.allData = extracted_feature_attribute;
        featureTableObj.total = await featureLayer.queryFeatureCount(queryCount);
        this.loadPagedData(featureTableObj);
      }

      this.isLoadedTbl = false;
      return;
    }

    /* ======================================================
       CASE 3️⃣ CORRIDOR ANALYSIS (isCorridorAnalysis)
       👉 YOUR ORIGINAL LOGIC (UNCHANGED)
    ====================================================== */
    if (isCorridorAnalysis) {
      this.isFullLayerInfo = true;
      this.is_featuretable_action = true;

      if (id === '14-1' && from?.length > 0) {
        const final_data = from.map(f => ({ ...f.attributes }));
        featureTableObj.displayedColumns = Object.keys(final_data[0]);
        featureTableObj.allData = final_data;
        featureTableObj.total = final_data.length;
        this.loadPagedData(featureTableObj);
      } else if (
        (id === '16-1' || id === '17-1') &&
        from.features?.length > 0
      ) {
        const data = from.features.map(f => f.attributes);
        featureTableObj.displayedColumns = Object.keys(data[0]);
        from.fields.forEach(field => {
          this.fieldAliasMap[field.name] = field.alias;
        });
        featureTableObj.allData = data;
        featureTableObj.total = data.length;
        this.loadPagedData(featureTableObj);
      }

      this.isLoadedTbl = false;
    }
  }

  // async showFeatureTableContainer(
  //   id: any,
  //   gis_id: any,
  //   name: any,
  //   query: any,
  //   from: any,
  //   isCorridorAnalysis: any
  // ) {
  //   // const shouldCreate = this.toggleFeatureTableEntry(id);
  //   // if (!shouldCreate) return;

  //   this.isFullLayerInfo = false;
  //   if (from == '') {
  //     this.view.graphics.removeAll();
  //   }

  //   this.is_featuretable_action = false; // Reset always
  //   this.autoCloseLayerPanel();

  //   const container = this.featureTableContainer.nativeElement;
  //   if (!container.classList.contains('show')) {
  //     const collapseInstance = new bootstrap.Collapse(container, {
  //       toggle: false,
  //     });
  //     collapseInstance.show();
  //   }

  //   this.isLoadedTbl = true;

  //   // Find existing table object
  //   const existingIndex = this.feature_table_arr.findIndex(item => item.id === id);
  //   if (existingIndex === -1) {
  //     // Add new table entry
  //     this.feature_table_arr.push({
  //       id: id,
  //       gis_id: gis_id,
  //       name: name,
  //       gridData: [],
  //       allData: [],
  //       displayedColumns: [],
  //       pageSize: 8,
  //       skip: 0,
  //       total: 0,
  //     });
  //   }

  //   const featureTableObj = this.feature_table_arr.find(item => item.id === id);

  //   const [FeatureTable, FeatureLayer] = await loadModules([
  //     'esri/widgets/FeatureTable',
  //     'esri/layers/FeatureLayer',
  //   ]);

  //   var featureLayer;
  //   if (query == '') {
  //     featureLayer = new FeatureLayer({
  //       url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
  //       outFields: ['*'],
  //     });
  //     await featureLayer.load();
  //   } else {
  //     featureLayer = new FeatureLayer({
  //       url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
  //       definitionExpression: query,
  //     });
  //     await featureLayer.load();
  //   }

  //   this.isLoadedTbl = false;

  //   const query1 = featureLayer.createQuery();
  //   query1.returnGeometry = false;
  //   query1.outFields = ['*'];
  //   query1.where = query == '' ? '1=1' : query;

  //   if (from == '') {
  //     this.isFullLayerInfo = true;
  //     const results = await featureLayer.queryFeatures(query1);
  //     if (results.features.length > 0) {
  //       const data = results.features.map(feature => feature.attributes);

  //       // Append new records instead of overriding
  //       if (!featureTableObj.allData) featureTableObj.allData = [];
  //       featureTableObj.allData.push(...data);

  //       if (!featureTableObj.displayedColumns || featureTableObj.displayedColumns.length === 0) {
  //         featureTableObj.displayedColumns = Object.keys(data[0]);
  //       }

  //       results.fields.forEach(field => {
  //         this.fieldAliasMap[field.name] = field.alias;
  //       });

  //       featureTableObj.total = featureTableObj.allData.length;
  //       this.loadPagedData(featureTableObj);
  //     }
  //   } else {
  //     // From != '' logic (spatial/corridor analysis) unchanged
  //     if (!isCorridorAnalysis) {
  //       this.isFullLayerInfo = false;
  //       this.is_featuretable_action = true;

  //       var project_id: any = localStorage.getItem('project_id');

  //       var feature_attribute;
  //       var extracted_feature_attribute = [];
  //       if (from.features.length > 0) {
  //         for (var i = 0; i < from.features.length; i++) {
  //           feature_attribute = from.features[i].attributes;
  //           var filteredfeature_attribute = {};
  //           for (var key in feature_attribute) {
  //             if ((parseInt(gis_id) == 149 || parseInt(gis_id) == 157) && project_id == 7) {
  //               if (
  //                 this.spatialAnalysisForm.controls?.['area_unit'].value == 'square-meters' &&
  //                 (key === 'Level_3' || key === 'Area_Sqm')
  //               ) {
  //                 filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //                 filteredfeature_attribute[key] = feature_attribute[key];
  //               } else if (
  //                 this.spatialAnalysisForm.controls?.['area_unit'].value == 'hectares' &&
  //                 (key === 'Level_3' || key === 'Area_Ha')
  //               ) {
  //                 filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //                 filteredfeature_attribute[key] = feature_attribute[key];
  //               } else if (
  //                 this.spatialAnalysisForm.controls?.['area_unit'].value == 'acres' &&
  //                 (key === 'Level_3' || key === 'Area_Acre')
  //               ) {
  //                 filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //                 filteredfeature_attribute[key] = feature_attribute[key];
  //               }
  //             } else if (parseInt(gis_id) == 151 && project_id == 7) {
  //               if (this.spatialAnalysisForm.controls?.['area_unit'].value == 'square-meters') {
  //                 if (
  //                   key === 'Revenue_No' ||
  //                   key === 'Procurement_Status' ||
  //                   key === 'Plot_A_Sqm' ||
  //                   key === 'Ownership' ||
  //                   key === 'Holding_Status'
  //                 ) {
  //                   filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               } else if (this.spatialAnalysisForm.controls?.['area_unit'].value == 'hectares') {
  //                 if (
  //                   key === 'Revenue_No' ||
  //                   key === 'Procurement_Status' ||
  //                   key === 'Plot_A_Ha' ||
  //                   key === 'Ownership' ||
  //                   key === 'Holding_Status'
  //                 ) {
  //                   filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               } else if (this.spatialAnalysisForm.controls?.['area_unit'].value == 'acres') {
  //                 if (
  //                   key === 'Revenue_No' ||
  //                   key === 'Procurement_Status' ||
  //                   key === 'Plot_A_Ac' ||
  //                   key === 'Ownership' ||
  //                   key === 'Holding_Status'
  //                 ) {
  //                   filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               }
  //             } else if (project_id == 224) {
  //               filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //               filteredfeature_attribute[key] = feature_attribute[key];
  //             } else {
  //               if (this.spatialAnalysisForm.controls?.['area_unit'].value == 'square-meters') {
  //                 if (key === 'Level_3' || key === 'Area_Sqm') {
  //                   filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               } else if (this.spatialAnalysisForm.controls?.['area_unit'].value == 'hectares') {
  //                 if (key === 'Level_3' || key === 'Area_Ha') {
  //                   filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               } else if (this.spatialAnalysisForm.controls?.['area_unit'].value == 'acres') {
  //                 if (key === 'Level_3' || key === 'Area_Acre') {
  //                   filteredfeature_attribute['OBJECTID'] = feature_attribute['OBJECTID'];
  //                   filteredfeature_attribute[key] = feature_attribute[key];
  //                 }
  //               }
  //             }
  //           }
  //           extracted_feature_attribute.push(filteredfeature_attribute);
  //         }

  //         for (var j = 0; j < Object.keys(this.individual_area_arr).length; j++) {
  //           if (
  //             Object.keys(this.individual_area_arr)[j].split('object_id_')[1] ==
  //             extracted_feature_attribute[j].OBJECTID
  //           ) {
  //             extracted_feature_attribute[j]['Area of Intersection'] =
  //               this.individual_area_arr['object_id_' + extracted_feature_attribute[j].OBJECTID];
  //           }
  //         }

  //         if (!featureTableObj.allData) featureTableObj.allData = [];
  //         featureTableObj.allData.push(...extracted_feature_attribute);

  //         featureTableObj.displayedColumns = Object.keys(extracted_feature_attribute[0]);
  //         from.fields.forEach(field => {
  //           this.fieldAliasMap[field.name] = field.alias;
  //         });
  //         featureTableObj.total = featureTableObj.allData.length;
  //         this.loadPagedData(featureTableObj);
  //       }
  //     } else {
  //       // Corridor analysis or other from != '' cases unchanged
  //       const data = from.features.map(feature => feature.attributes);
  //       if (!featureTableObj.allData) featureTableObj.allData = [];
  //       featureTableObj.allData.push(...data);
  //       featureTableObj.displayedColumns = Object.keys(data[0]);
  //       featureTableObj.total = featureTableObj.allData.length;
  //       this.loadPagedData(featureTableObj);
  //     }
  //   }
  // }

  toggleFeatureTableEntry(id: any) {

    const idStr = String(id).toLowerCase();

    const index = this.feature_table_arr.findIndex(item => {

      // Search inside the whole item recursively
      const flatValues = JSON.stringify(item).toLowerCase();

      return flatValues.includes(idStr);
    });

    // If entry exists → Remove it
    if (index !== -1) {
      this.feature_table_arr.splice(index, 1);

      if (this.feature_table_arr.length === 0) {
        const container = this.featureTableContainer.nativeElement;

        if (container.classList.contains('show')) {
          const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
          collapseInstance.hide();
        }
      }

      return false; // entry was removed
    }

    return true; // entry does NOT exist
  }



  updateAssetSummaryCard(data: any) {
    const card = document.getElementById('assetSummaryCard');
    if (!card) return;

    this.feature_table_arr = [];

    const tableContainer = document.getElementById('featureTableContainer');
    if (tableContainer) {
      tableContainer.style.display = 'none';
      tableContainer.innerHTML = '';
    }

    try {
      const container = this.featureTableContainer?.nativeElement;
      if (container && container.classList.contains('show')) {
        const collapseInstance = new bootstrap.Collapse(container, { toggle: false });
        collapseInstance.hide();
      }
    } catch (e) {
      console.warn('collapse error', e);
    }

    const tableConfig: any = {
      pss: {
        id: data.pssLayerID,
        name: 'PSS Data',
        query: data.pssQuery
      },
      ht: {
        id: data.htLayerID,
        name: 'HT Cable Data',
        query: data.htQuery
      },
      idt: {
        id: data.idtLayerID,
        name: 'IDT Data',
        query: data.idtQuery
      },
      lt: {
        id: data.ltLayerID,
        name: 'LT Cable Data',
        query: data.ltQuery
      },
      inverter: {
        id: data.invLayerID,
        name: 'Inverter Data',
        query: data.invQuery
      },
      string: {
        id: data.stringLayerID,
        name: 'String Data',
        query: data.stringQuery
      }
    };
    const selectedAssetRow = (label: string, value: string) => {
      if (!value) return '';
      return `
    <li class="nav-item text-lighter my-1 d-flex align-items-center">
      <small class="fw-bold flex-grow-1">${data.assetType} ID:</small>
      <small>${data.assetName}</small>
    </li>`
    };


    const row = (label: string, value: any, cfg: any) => {
      if (
        value === null ||
        value === undefined ||
        value === 0 ||
        !cfg?.query
      ) return '';

      return `
    <li class="nav-item text-lighter my-1 d-flex align-items-center">
      <small class="fw-bold flex-grow-1">${label}</small>
      <small>${value}</small>
      <button
        class="btn btn-outline-lighter border-0 ms-2 p-1 fa fa-x-table show-table-btn"
        title="Show Table"
        data-layer="${cfg.id}"
        data-name="${cfg.name}"
        data-query="${cfg.query}">
      </button>
    </li>`;
    };


    card.innerHTML = `
    <div class="asset-summary-card bg-darker text-white rounded-4 shadow main-list-container">

      <div class="d-flex align-items-center header">
        <h6 class="fw-bold text-harvest-gold m-0 me-auto">${data.assetType} Connection Summary</h6>

        <button class="btn btn-flat btn-sm text-white border-0 p-1 me-2"
          id="assetMinimizeBtn" title="Minimize / Expand">
          <i class="fa fa-minus"></i>
        </button>

        <button class="btn btn-flat btn-sm text-white border-0 p-1"
          id="assetCloseBtn" title="Close">
          <i class="fa fa-close"></i>
        </button>
      </div>

      <ul class="nav flex-column mt-3 content-list">

  <!-- Selected Asset (NO table button) -->
  ${selectedAssetRow(`${data.assetType}:`, data.assetName)}

  <!-- Data rows (WITH table buttons) -->
  ${row('PSS:', data.pssCount, tableConfig.pss)}
  ${row('HT Cables:', data.htCount, tableConfig.ht)}
  ${row('IDTs:', data.idtCount, tableConfig.idt)}
  ${row('LT Cables:', data.ltCount, tableConfig.lt)}
  ${row('Inverters:', data.inverterCount, tableConfig.inverter)}
  ${row('Strings:', data.strCount, tableConfig.string)}

</ul>


    </div>
  `;

    const minimizeBtn = card.querySelector('#assetMinimizeBtn') as HTMLElement;
    const contentList = card.querySelector('.content-list') as HTMLElement;
    let isMinimized = false;

    minimizeBtn?.addEventListener('click', () => {
      isMinimized = !isMinimized;
      contentList.style.display = isMinimized ? 'none' : 'block';
      minimizeBtn.innerHTML = isMinimized
        ? '<i class="fa fa-plus"></i>'
        : '<i class="fa fa-minus"></i>';
    });

    const closeBtn = card.querySelector('#assetCloseBtn') as HTMLElement;
    closeBtn?.addEventListener('click', () => {
      card.style.display = 'none';

      this.featureGraphicAttributeQuery_arr.forEach(g =>
        this.view.graphics.remove(g)
      );
      this.featureGraphicAttributeQuery_arr = [];
    });

    card.querySelectorAll('.show-table-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const layerId = btn.getAttribute('data-layer');
        const name = btn.getAttribute('data-name');
        const query = btn.getAttribute('data-query');

        this.showFeatureTableContainer(
          id,
          layerId,
          name,
          query,
          '',
          false
        );
      });
    });

    card.style.display = 'block';
    this.makeCardDraggable();
  }



  // makeCardDraggable() {
  //   const card = document.getElementById('assetSummaryCard');
  //   if (!card) return;

  //   let offsetX = 0;
  //   let offsetY = 0;
  //   let isDown = false;
  //   let fixedHeight = 0;

  //   card.addEventListener('mousedown', (e) => {
  //     isDown = true;
  //     offsetX = e.clientX - card.offsetLeft;
  //     offsetY = e.clientY - card.offsetTop;
  //     card.style.cursor = "grabbing";


  //   // LOCK HEIGHT
  //   fixedHeight = card.offsetHeight;
  //   card.style.height = fixedHeight + 'px';
  //   });

  //   document.addEventListener('mousemove', (e) => {
  //     if (!isDown) return;
  //     card.style.left = (e.clientX - offsetX) + "px";
  //     card.style.top = (e.clientY - offsetY) + "px";
  //   });

  //   document.addEventListener('mouseup', () => {
  //     isDown = false;
  //     card.style.cursor = "grab";
  //     card.style.height = fixedHeight + 'px';
  //   });
  // }

  makeCardDraggable() {
    const card = document.getElementById('assetSummaryCard');
    if (!card) return;

    let offsetX = 0;
    let offsetY = 0;
    let isDown = false;
    let positionInitialized = false;

    card.addEventListener('mousedown', (e) => {
      isDown = true;

      if (!positionInitialized) {
        const rect = card.getBoundingClientRect();
        card.style.left = rect.left + 'px';
        card.style.top = rect.top + 'px';

        card.style.right = 'auto';
        card.style.bottom = 'auto';

        positionInitialized = true;
      }

      card.style.bottom = 'auto';
      offsetX = e.clientX - card.offsetLeft;
      offsetY = e.clientY - card.offsetTop;
      card.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDown) return;

      card.style.left = (e.clientX - offsetX) + 'px';
      card.style.top = (e.clientY - offsetY) + 'px';
    });

    document.addEventListener('mouseup', () => {
      if (!isDown) return;

      isDown = false;
      card.style.cursor = 'grab';
    });
  }



  getAlias(fieldName: string): string {
    return this.fieldAliasMap[fieldName] || fieldName;
  }

  onSearch(tableId: number, searchValue: any) {
    const obj = this.feature_table_arr.find(t => t.id === tableId);
    if (!obj) return;

    obj.searchTerm = searchValue;
    obj.skip = 0;

    // 🔄 Clear search → restore original data
    if (!searchValue) {
      obj.viewData = [];
      this.loadPagedData(obj);
      return;
    }

    // 🔍 Run worker
    this.tableWorker.postMessage({
      allData: obj.allData,
      searchTerm: searchValue,
      sort: obj.sort
    });

    this.tableWorker.onmessage = ({ data }) => {
      obj.viewData = data;
      this.loadPagedData(obj);
    };
  }

  clearSearch(tableId: number, input: HTMLInputElement) {
    const obj = this.feature_table_arr.find(t => t.id === tableId);
    if (!obj) return;

    // Clear input box
    input.value = '';

    // Reset search state
    obj.searchTerm = '';
    obj.viewData = [];
    obj.skip = 0;

    // Restore original data
    this.loadPagedData(obj);
  }

  onSortChange(sort: any, featureTableObj: any): void {
    featureTableObj.sort = sort;
    featureTableObj.skip = 0;

    this.tableWorker.postMessage({
      allData: featureTableObj.allData,
      searchTerm: featureTableObj.searchTerm || '',
      sort
    });

    this.tableWorker.onmessage = ({ data }) => {
      featureTableObj.viewData = data;
      // this.loadPagedData(featureTableObj);
    };
  }

  dismissAttributeTable() {
    this.area_value = 0;
    if (this.spatialAnalysisForm != undefined) {
      this.spatialAnalysisForm.reset();
    }
    for (var j = 0; j < this.intersectionGraphic_arr.length; j++) {
      this.view.graphics.remove(this.intersectionGraphic_arr[j]);
    }
    this.view.graphics.remove(this.drawn_polygon_spatial_analysis);
    this.view.graphics.remove(this.uploaded_polygon_spaital_analysis);

    this.drawn_polygon_spatial_analysis = undefined;
    this.uploaded_polygon_spaital_analysis = undefined;

    for (
      var i = 0;
      i < Object.keys(this.featureTableGraphicQueryArray).length;
      i++
    ) {
      this.view.graphics.remove(
        this.featureTableGraphicQueryArray[
        Object.keys(this.featureTableGraphicQueryArray)[i]
        ]
      );
    }
  }

  loadPagedData(featureTableObj: any): void {
    featureTableObj.gridData = {
      data: featureTableObj.allData.slice(
        featureTableObj.skip,
        featureTableObj.skip + featureTableObj.pageSize
      ),
      total: featureTableObj.allData.length,
    };
  }

  pageChange(event: PageChangeEvent, featureTableObj: any) {
    featureTableObj.skip = event.skip;
    featureTableObj.pageSize = event.take;
    this.loadPagedData(featureTableObj);
  }

  async fetchRemainingDataInBackground(featureLayer: any, featureTableObj: any, whereClause: string, batchSize: number) {
    // Start offset after the first batch you already loaded
    let offset = featureTableObj.allData.length;

    while (offset < featureTableObj.total) {
      await new Promise(resolve => setTimeout(resolve, 10)); // Yield UI

      const q = featureLayer.createQuery();
      q.where = whereClause;
      q.outFields = ['*'];
      q.returnGeometry = false;
      const type = typeof offset

      // ✅ CRITICAL FIX: MUST be here too
      q.orderByFields = ['OBJECTID ASC'];
      q.resultType = 'standard'
      q.sqlFormat = 'standard'
      q.resultOffset = offset;
      q.resultRecordCount = batchSize;

      q.start = offset; // 🔥 critical
      q.num = batchSize;    // 🔥 critical
      try {
        const result = await featureLayer.queryFeatures(q);

        // Safety check: If we get 0 results, stop immediately
        if (!result.features || result.features.length === 0) break;

        const batchData = result.features.map((f: any) => f.attributes);

        // Double check: Prevent adding if these IDs already exist (optional safety)
        // const newItems = batchData.filter(item => !featureTableObj.allData.some(existing => existing.OBJECTID === item.OBJECTID));

        featureTableObj.allData.push(...batchData);

        // Increment offset by the ACTUAL number of records received
        offset += batchData.length;

      } catch (err) {
        console.error("Background fetch failed", err);
        break;
      }
    }
  }
  onVirtualScroll(state: DataStateChangeEvent, featureTableObj: any) {

    // Update skip & pageSize (for virtual scroll)
    featureTableObj.skip = state.skip ?? featureTableObj.skip;
    featureTableObj.pageSize = state.take ?? featureTableObj.pageSize;

    // 🔥 Handle sorting
    if (state.sort) {
      featureTableObj.sort = state.sort;
    }

    // If search or sort is active → use worker
    if (featureTableObj.searchTerm || featureTableObj.sort?.length) {

      this.tableWorker.postMessage({
        allData: featureTableObj.allData,
        searchTerm: featureTableObj.searchTerm || '',
        sort: featureTableObj.sort || []
      });

      this.tableWorker.onmessage = ({ data }) => {
        featureTableObj.viewData = data;
        this.loadPagedData(featureTableObj);
      };

    } else {
      // No search/sort → normal render
      this.loadPagedData(featureTableObj);
    }
  }

  // excel_export_feature_table(gis_id: any, filename: any) {
  //   let query = this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id) + '/query?';
  //   //let query = 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/1/query?'
  //   const params = new HttpParams()
  //     .set('where', '1=1')
  //     .set('outFields', '*')
  //     .set('featureEncoding', 'esriDefault')
  //     .set('returnGeometry', 'false')
  //     .set('f', 'pjson');

  //   this.dashboardService.get_feature_table(query, params).subscribe(
  //     (response: any) => {
  //       if (response != null && response.features) {
  //         const features = response.features;
  //         const excelData = this.convertToExcelData(
  //           features,
  //           this.fieldAliasMap
  //         );
  //         const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
  //         const workbook: XLSX.WorkBook = {
  //           Sheets: { data: worksheet },
  //           SheetNames: ['data'],
  //         };
  //         const excelBuffer: any = XLSX.write(workbook, {
  //           bookType: 'xlsx',
  //           type: 'array',
  //         });
  //         this.saveAsExcelFile(excelBuffer, filename);
  //       }
  //     },
  //     (error: any) => {}
  //   );
  // }

  excel_export_feature_table(feature_table: any, filename: string) {
    if (!feature_table || !feature_table.gridData) {
      console.error('No data available for export.');
      return;
    }

    // Convert data to Excel format
    const excelData = feature_table.allData.map((row: any) => {
      const formattedRow: any = {};
      for (const key of Object.keys(row)) {
        formattedRow[this.getAlias(key)] = row[key]; // Use column alias
      }
      return formattedRow;
    });

    // Create worksheet and workbook
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
    const workbook: XLSX.WorkBook = {
      Sheets: { data: worksheet },
      SheetNames: ['data'],
    };

    // Write Excel file
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.saveAsExcelFile(excelBuffer, filename);
  }


  featureTableGraphicQueryArray: any[] = [];
  selectedRowIndex: { [gis_id: number]: number } = {};

  // async highlight_selected_feature(gis_id: any, objectid: any, filter: any,rowIndex: number) {
  //   this.selectedRowIndex[gis_id] = rowIndex;

  //   //Remove Previous Feature Table Graphics
  //   for (var i = 0; i < Object.keys(this.featureTableGraphicQueryArray).length; i++) {
  //     this.view.graphics.remove(this.featureTableGraphicQueryArray[Object.keys(this.featureTableGraphicQueryArray)[i]]);
  //   }

  //   let where_filter = '';
  //   const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
  //     "esri/Graphic",
  //     "esri/layers/GraphicsLayer",
  //     "esri/layers/FeatureLayer",
  //   ]);
  //   where_filter = "OBJECTID IN (" + filter + ")";
  //   // const params = new HttpParams()
  //   //   .set('where', where_filter)
  //   //   .set('outFields', '*')
  //   //   .set('returnGeometry', 'true')
  //   //   .set('featureEncoding', 'esriDefault')
  //   //   .set('f', 'pjson');

  //   const spatialLayer = new FeatureLayer({
  //     url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
  //     //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + 1,
  //     outFields: ["*"]
  //   });
  //   await spatialLayer.load();

  //   const query = spatialLayer.createQuery();
  //   query.where = where_filter;
  //   query.returnGeometry = true;
  //   spatialLayer.queryFeatures(query)
  //     .then((response) => {

  //       response.features.forEach((feature: any) => {
  //         if (feature.geometry.type === 'polygon') {
  //           this.featureTableGraphicQuery = new Graphic({
  //             geometry: feature.geometry,
  //             symbol: { type: "simple-fill", color: [0, 255, 255, 0.5], style: "solid", outline: { color: "white", width: 1 } },
  //             attributes: feature.attributes,
  //           });
  //         } else if (feature.geometry.type === 'polyline') {
  //           this.featureTableGraphicQuery = new Graphic({
  //             geometry: feature.geometry,
  //             symbol: { type: "simple-line", color: [255, 255, 0], width: 2 }, attributes: feature.attributes,
  //           });
  //         } else if (feature.geometry.type === 'point') {
  //           this.featureTableGraphicQuery = new Graphic({
  //             geometry: feature.geometry,
  //             symbol: { type: "simple-marker", color: "green", size: "8px", outline: { color: "white", width: 1 } },
  //             attributes: feature.attributes,
  //           });
  //         }
  //       });

  //       if (this.featureTableGraphicQuery) {
  //         this.view.graphics.add(this.featureTableGraphicQuery);
  //         this.view.extent = this.featureTableGraphicQuery.geometry.extent;
  //         this.featureTableGraphicQueryArray[gis_id + "object_id_" + objectid] = this.featureTableGraphicQuery;
  //       }
  //     })
  //     .catch(function (error) {
  //       console.error("Error querying distinct values:", error);
  //     });

  // }

  async highlight_selected_feature(gis_id: any, objectid: any, filter: any) {
    //Remove Previous Feature Table Graphics
    for (
      var i = 0;
      i < Object.keys(this.featureTableGraphicQueryArray).length;
      i++
    ) {
      this.view.graphics.remove(
        this.featureTableGraphicQueryArray[
        Object.keys(this.featureTableGraphicQueryArray)[i]
        ]
      );
    }

    let where_filter = '';
    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);
    where_filter = 'OBJECTID IN (' + filter + ')';
    // const params = new HttpParams()
    //   .set('where', where_filter)
    //   .set('outFields', '*')
    //   .set('returnGeometry', 'true')
    //   .set('featureEncoding', 'esriDefault')
    //   .set('f', 'pjson');

    const spatialLayer = new FeatureLayer({
      url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
      // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + 1,
      outFields: ['*'],
    });
    await spatialLayer.load();

    const query = spatialLayer.createQuery();
    query.where = where_filter;
    query.returnGeometry = true;
    spatialLayer
      .queryFeatures(query)
      .then((response) => {
        response.features.forEach((feature: any) => {
          if (feature.geometry.type === 'polygon') {
            this.featureTableGraphicQuery = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-fill',
                color: [0, 255, 255, 0.5],
                style: 'solid',
                outline: { color: 'white', width: 1 },
              },
              attributes: feature.attributes,
            });
          } else if (feature.geometry.type === 'polyline') {
            this.featureTableGraphicQuery = new Graphic({
              geometry: feature.geometry,
              symbol: { type: 'simple-line', color: [255, 255, 0], width: 2 },
              attributes: feature.attributes,
            });
          } else if (feature.geometry.type === 'point') {
            this.featureTableGraphicQuery = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-marker',
                color: 'green',
                size: '8px',
                outline: { color: 'white', width: 1 },
              },
              attributes: feature.attributes,
            });
          }
        });

        if (this.featureTableGraphicQuery) {
          this.view.graphics.add(this.featureTableGraphicQuery);
          this.view.extent = this.featureTableGraphicQuery.geometry.extent;
          this.featureTableGraphicQueryArray[gis_id + 'object_id_' + objectid] =
            this.featureTableGraphicQuery;
        }
      })
      .catch(function (error) {
        console.error('Error querying distinct values:', error);
      });
  }

  convertToExcelData(features: any[], fieldAliasMap: any): any[] {
    // return features.map((feature: any) => {
    //   return feature.attributes;
    // });

    if (features.length === 0) {
      return [];
    }
    // Extract field names (keys) from the first feature
    const fieldNames = Object.keys(features[0].attributes);
    // Prepare the Excel data array
    const excelData = [];

    // Create a header row using the aliases (only aliases)
    // const headerRow = {};
    // fieldNames.forEach(fieldName => {
    //   // Use alias from fieldAliasMap if available, otherwise use field name
    //   const alias = fieldAliasMap[fieldName] || fieldName;
    //   headerRow[alias] = alias;  // Ensure alias is only added once as the header
    // });

    // // Add the header row to the excelData
    // excelData.push(headerRow);

    // Map the data rows (actual feature data)
    features.forEach((feature: any) => {
      const row = {};
      fieldNames.forEach((fieldName) => {
        const alias = fieldAliasMap[fieldName] || fieldName;
        row[alias] = feature.attributes[fieldName]; // Map data under alias header
      });
      excelData.push(row);
    });
    return excelData;
  }

  saveAsExcelFile(buffer: any, filename: string): void {
    const blob: Blob = new Blob([buffer], { type: 'application/octet-stream' });
    saveAs(blob, `${filename}.xlsx`);
  }

  remove_att_table(id: string) {
    const index = this.feature_table_arr.findIndex((item) => item.id === id);
    console.log(id, index);
    if (index !== -1) {
      this.feature_table_arr.splice(index, 1);
      console.log('Removed item. Updated array:', this.feature_table_arr);
    }

    if (this.feature_table_arr.length === 0) {
      const buttonElement = this.featureTableContainer.nativeElement;
      const collapseInstance = new bootstrap.Collapse(
        '#feature-table-container',
        {
          toggle: false,
        }
      );
      collapseInstance.hide();
    }
  }

  removeCategory(
    event: Event,
    parentIndex: number,
    subCategoryIndex: number,
    subCategory: any
  ): void {

    if (subCategory.gis_id == 1000) {
      this.loadRasterDataFromLayerPanel(1000, false, 'Concept Master Plan Proposal');
      console.log(subCategory);
      console.log(this.menuItems);
      event.preventDefault();
      event.stopPropagation(); // Prevent event propagation
      // Locate the parent category using parentIndex
      const parentCategory = this.selectedLayerList[parentIndex];
      if (parentCategory && parentCategory.items) {
        // Remove the subcategory using subCategoryIndex
        parentCategory.items.splice(subCategoryIndex, 1);
        this.deactivateMenuItem(this.menuItems, subCategory);

        // Refresh filtered categories to update search results
        // this.menuItems.forEach((item, menuIndex) => {
        //   if (this.searchQuery[menuIndex] && this.searchQuery[menuIndex].trim() !== '') {
        //     this.filteredCategories[menuIndex] = this.filterItems(item.items, this.searchQuery[menuIndex]);
        //   } else {
        //     this.filteredCategories[menuIndex] = item.items;
        //   }
        // });


        if (parentCategory.items.length === 0) {
          delete this.module_name[parentCategory.name];
          this.swipeTool('panel');
          this.selectedOpacityLayer = '';
          console.log('All subcategories removed for:', parentCategory);
        }
      }
    }
    else {

      console.log(subCategory);
      console.log(this.menuItems);
      event.preventDefault();
      event.stopPropagation(); // Prevent event propagation
      // Locate the parent category using parentIndex
      const parentCategory = this.selectedLayerList[parentIndex];
      if (parentCategory && parentCategory.items) {
        // Remove the subcategory using subCategoryIndex
        parentCategory.items.splice(subCategoryIndex, 1);
        this.deactivateMenuItem(this.menuItems, subCategory);

        // Refresh filtered categories to update search results
        // this.menuItems.forEach((item, menuIndex) => {
        //   if (this.searchQuery[menuIndex] && this.searchQuery[menuIndex].trim() !== '') {
        //     this.filteredCategories[menuIndex] = this.filterItems(item.items, this.searchQuery[menuIndex]);
        //   } else {
        //     this.filteredCategories[menuIndex] = item.items;
        //   }
        // });


        if (parentCategory.items.length === 0) {
          delete this.module_name[parentCategory.name];
          this.swipeTool('panel');
          this.selectedOpacityLayer = '';
          console.log('All subcategories removed for:', parentCategory);
        }
      }
      this.map.remove(
        this.active_layer_on_map[subCategory.name + '-' + subCategory.gis_id]
      );
      delete this.active_layer_on_map[
        subCategory.name + '-' + subCategory.gis_id
      ];

      delete this.default_layer_map[subCategory.name + '-' + subCategory.gis_id];
      localStorage.setItem('default_layer_map', JSON.stringify(this.default_layer_map));
      var project_id: any = localStorage.getItem("project_id");
      if (project_id == 7 && subCategory.gis_id != this.default_layer_on[0]) {
        localStorage.setItem("selectedLayerList", JSON.stringify(this.selectedLayerList));
      }
      if (project_id == 199 && subCategory.gis_id != this.default_layer_on[0]) {
        localStorage.setItem("selectedLayerList", JSON.stringify(this.selectedLayerList));
      }
      if (project_id == 224 && subCategory.gis_id != this.default_layer_on[0]) {
        localStorage.setItem("selectedLayerList", JSON.stringify(this.selectedLayerList));
      }
      this.OpacityTool('panel');
      this.swipeTool('panel');
      this.get_source_layer_in_by_layer_proximity();
      this.get_feature_layer_spatial();
      this.updateLegend();
    }
  }
  deactivateMenuItem(menuItems: any[], subCategory: any): boolean {
    for (let item of menuItems) {
      if (item.id === subCategory.id) {
        item.active = false;
        return true;
      }
      if (item.items && item.items.length > 0) {
        const found = this.deactivateMenuItem(item.items, subCategory);
        if (found) {
          return true;
        }
      }
    }
    return false;
  }

  preventLastCollapse(event: any, collapses: any[]): void {
    const shownCollapses = collapses.filter((collapse) =>
      collapse.classList.contains('show')
    );

    if (shownCollapses.length === 1 && shownCollapses[0] === event.target) {
      event.preventDefault(); // Prevent this collapse from hiding
    }
  }
  isExpanded(collapseId: string): boolean {
    if (this.platformService.isBrowser()) {
      const collapseElement = document.querySelector(collapseId);
      return collapseElement?.classList.contains('show') ?? false;
    }
    return false;
  }

  // async upload_kml(event: any) {
  //   this.autoCloseLayerPanel();
  //   this.kml_file_name = event.target.files[0];
  //   if (this.kml_file_name) {

  //     document.getElementById('import_popup_close').click();

  //     const [EsriMap, EsriMapView, KMLLayer, Extent] = await loadModules([
  //       "esri/Map",
  //       "esri/views/MapView",
  //       "esri/layers/KMLLayer",
  //       "esri/geometry/Extent"
  //     ]);

  //     // Create a Blob URL for the uploaded KML file
  //     //const fileUrl = URL.createObjectURL(this.kml_file_name);
  //     // Create a KMLLayer with the Blob URL
  //     const kmlLayer = new KMLLayer({
  //       //url: fileUrl
  //       url: 'https://apagri.infinium.management/temp/shp_ward_boundary.kml'
  //     });

  //     // Add the KML layer to the map
  //     this.map.add(kmlLayer);
  //     console.log(kmlLayer);
  //     var extent = new Extent({
  //       xmin: kmlLayer.extent.xmin,
  //       ymin: kmlLayer.extent.ymin,
  //       xmax: kmlLayer.extent.xmax,
  //       ymax: kmlLayer.extent.ymax,
  //       spatialReference: {
  //         wkid: kmlLayer.extent.spatialReference.wkid
  //       }
  //     });

  //     let opts = {
  //       duration: 1500
  //     };

  //     this.view.extent = extent;
  //     this.view.goTo(extent, opts);

  //   }
  // }

  async upload_kml(event: any) {
    this.autoCloseLayerPanel();
    this.kml_file_name = null;
    //this.kml_file_name = event.target.files[0];

    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['application/vnd.google-earth.kml+xml', 'application/xml', 'text/xml'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.show('Error', 'Only KML files are allowed.', 'error');
        this.kml_file_name = undefined;
        return;
      }
      this.kml_file_name = file;
    }


    if (this.kml_file_name) {
      document.getElementById('import_popup_close').click();

      const [
        EsriMap,
        EsriMapView,
        KMLLayer,
        Extent,
        Graphic,
        webMercatorUtils,
      ] = await loadModules([
        'esri/Map',
        'esri/views/MapView',
        'esri/layers/KMLLayer',
        'esri/geometry/Extent',
        'esri/Graphic',
        'esri/geometry/support/webMercatorUtils',
      ]);

      var form_data = new FormData();
      form_data.append('file', this.kml_file_name);
      form_data.append('foldername', 'kml');

      this.projectPlanService
        .upload_file_external(form_data)
        .subscribe((data: any) => {
          if (data.responseCode === 200) {
            //this.toastService.show('Success', data.responseMessage, 'success');
            const kmlLayer = new KMLLayer({
              //url: fileData
              url:
                environment.externalServiceUrl +
                '/getfile/kml/' +
                this.kml_file_name.name, // working
              //url: environment.externalServiceUrl + '/project/getfile/kml/' + this.kml_file_name.name  // working
              //url: 'https://apagri.infinium.management/temp/shp_ward_boundary.kml'
            });

            this.map.add(kmlLayer);
            // Wait for the layer to load before accessing its extent
            kmlLayer.when(() => {
              const extent = kmlLayer.fullExtent;
              if (extent) {
                let opts = { duration: 2500 };
                this.view.goTo(extent, opts);
              }
            });
          }
        });

      // Create a Blob URL for the uploaded KML file
      //const fileUrl = URL.createObjectURL(this.kml_file_name);
      // Create a KMLLayer with the Blob URL
      /*
      const kmlLayer = new KMLLayer({
        //url: fileUrl
        url: 'https://apagri.infinium.management/temp/shp_ward_boundary.kml'
      });

      // Add the KML layer to the map
          // this.map.add(kmlLayer);
          // console.log(kmlLayer);
          // var extent = new Extent({
          //   xmin: kmlLayer.extent.xmin,
          //   ymin: kmlLayer.extent.ymin,
          //   xmax: kmlLayer.extent.xmax,
          //   ymax: kmlLayer.extent.ymax,
          //   spatialReference: {
          //     wkid: kmlLayer.extent.spatialReference.wkid
          //   }
          // });

          // let opts = {
          //   duration: 1500
          // };

          // this.view.extent = extent;
          // this.view.goTo(extent, opts);
          // this.toastService.show('Success', '1111111111112222222222222233333333333', 'success');
      */
    }
  }

  save_featureinfo(feature_id: any, layer_name: any) {
    //console.log(feature_id);
    var clicked_layer_attributes_new: { [key: string]: any } = {};
    var clicked_layer_attributes_old: { [key: string]: any } = {};
    var project_id: any = localStorage.getItem('project_id');

    for (var i = 0; i < Object.keys(this.info_value_of_layer).length; i++) {
      var key =
        this.info_value_of_layer[Object.keys(this.info_value_of_layer)[i]].key;
      if (
        this.info_value_of_layer[Object.keys(this.info_value_of_layer)[i]]
          .key != 'OBJECTID'
      ) {
        var value_new: any = document.getElementById(
          this.info_value_of_layer[Object.keys(this.info_value_of_layer)[i]].key
        );
        var fetch_value_new = value_new.value;
      }
      var value_old =
        this.info_value_of_layer[Object.keys(this.info_value_of_layer)[i]]
          .value;
      clicked_layer_attributes_old[this.info_value_of_layer[i].key] = value_old;
      clicked_layer_attributes_new[this.info_value_of_layer[i].key] =
        fetch_value_new;
    }
    var attachmentHTMLElement: any = document.getElementById('ATTACHMENT');
    clicked_layer_attributes_new['OBJECTID'] =
      clicked_layer_attributes_old['OBJECTID'];
    if (attachmentHTMLElement.files.length > 0) {
      clicked_layer_attributes_new['ATTACHMENT'] =
        attachmentHTMLElement.files[0].name;
    }
    var form_data: any = {
      flag: 'create',
      gis_layer_id: feature_id,
      layer_name: layer_name,
      objectid: clicked_layer_attributes_old['OBJECTID'],
      created_by: localStorage.getItem('user_id'),
      old_feature_data: clicked_layer_attributes_old,
      new_feature_data: clicked_layer_attributes_new,
      project_id: project_id
    };

    var img_form_data = new FormData();
    if (attachmentHTMLElement.files.length > 0) {
      var attachment_file: any = attachmentHTMLElement.files[0];
      img_form_data.append('file', attachment_file);
      img_form_data.append('foldername', 'LayerAttachment');

      this.projectPlanService
        .upload_file(img_form_data)
        .subscribe((data: any) => {
          if (data.responseCode == 200) {
            //console.log(form_data);
            this.projectPlanService.edit_feature_management(form_data).subscribe(
              (data: any) => {
                if (data.responseCode === 200) {
                  this.toastService.show(
                    'Save Successfully',
                    data.responseMessage,
                    'success'
                  );
                }
              },
              (error: any) => { }
            );

            var info_pop_close_btn =
              document.getElementById('info_pop_close_btn');
            info_pop_close_btn.click();
          }
        });
    }
    else if (attachmentHTMLElement.files.length == 0) {

      this.projectPlanService.edit_feature_management(form_data).subscribe(
        (data: any) => {
          if (data.responseCode === 200) {
            this.toastService.show(
              'Save Successfully',
              data.responseMessage,
              'success'
            );
          }
        },
        (error: any) => { }
      );

      var info_pop_close_btn =
        document.getElementById('info_pop_close_btn');
      info_pop_close_btn.click();

    }

    //console.log(form_data);
    // this.projectPlanService.edit_feature_management(form_data).subscribe((data: any) => {
    //   if (data.responseCode === 200) {
    //     this.toastService.show('Save Successfully', data.responseMessage, 'success');
    //   }
    // }, (error: any) => {
    // })

    // var info_pop_close_btn = document.getElementById("info_pop_close_btn");
    // info_pop_close_btn.click();
  }

  legend_array: any[] = [];
  legend_json_arr: any[] = [];
  //legend_json_arr = { layers: [] };

  updateLegend() {
    this.legend_array = [];
    //this.legend_json_arr = LegendJson.layers;
    for (var i = 0; i < Object.keys(this.active_layer_on_map).length; i++) {
      //let layer_id:any = Object.keys(this.active_layer_on_map)[i].layerId;
      let layer_id =
        this.active_layer_on_map[Object.keys(this.active_layer_on_map)[i]]
          .layerId;
      let layer_name = Object.keys(this.active_layer_on_map)[i].split('-')[0];

      if (layer_name == 'Sub') {
        layer_name =
          Object.keys(this.active_layer_on_map)[i].split('-')[0] +
          '-' +
          Object.keys(this.active_layer_on_map)[i].split('-')[1];
      }

      const layer = this.legend_json_arr.find(
        (layer) => layer.layerId === layer_id
      );
      //this.legend_array = layer;
      this.legend_array.push({
        layerName: layer_name,
        layer: layer.layerName,
        layer_id: layer_id,
        legend: layer.legend,
      });
    }

    if (this.land_development_click == true) {
      var project_id: any = localStorage.getItem('project_id');
      var legend_json_arr_: any = LegendJson.layers;
      let layer: any;
      if (project_id == 7) {
        layer = legend_json_arr_.find(
          (layer) => layer.layerId === 'power_tool_land_development'
        );
      } else if (project_id == 199) {
        layer = legend_json_arr_.find(
          (layer) => layer.layerId === 'power_tool_land_development_199'
        );
      }

      this.legend_array.push({
        layerName: 'Land Development',
        layer: layer.layerName,
        legend: layer.legend,
      });
    }

    if (this.utility_layer_click == true) {
      var legend_json_arr_: any = LegendJson.layers;
      const layer = legend_json_arr_.find(
        (layer) => layer.layerId === 'underground_tool_development'
      );
      this.legend_array.push({
        layerName: 'UnderGround Utility Overlaps',
        layer: layer.layerName,
        legend: layer.legend,
      });
    }
  }

  async get_all_legend() {
    // if (environment.is_arcgis_service_authentication) {
    //   await this.getArcgisToken();
    // }
    this.legend_json_arr = [];
    this.projectPlanService.get_legend_service().subscribe(
      (data: any) => {
        this.legend_json_arr = data.layers;
      },
      (error: any) => { }
    );
  }

  autoCloseLayerPanel() {
    this.menuItems.forEach((category) => {
      if (category.is_parent) {
        category.active = false;
      }
    });
  }

  async zoomToLayer(featureLayer: any) {
    await featureLayer.load();
    let opts = {
      duration: 3000,
    };
    if (featureLayer.fullExtent != null) {
      this.view.goTo(featureLayer.fullExtent, opts);
    }
  }

  async zoomToHome() {
    // Find the layer with id 44 (default_layer_on)
    const layer = this.map.layers.find((l: any) => l.id === 44 || l.layerId === 44);
    const opts = { duration: 3000 };
    if (layer && layer.fullExtent) {
      await this.view.goTo(layer.fullExtent, opts);
    } else {
      // fallback to default center/zoom if extent not found
      await this.view.goTo({ center: this.center, zoom: this.zoom }, opts);
    }
  }
  // Swipe Tool
  swipeToolForm: FormGroup;
  swipeToolArr: any[] = [];

  module_name_arr: any[] = [];

  swipeTool(from: any) {
    this.swipeToolArr = [];
    this.module_name_arr = [];

    console.log(this.swipe);

    this.swipeToolForm = this.fb.group({
      visibleLayer: [''],
      range: [30],
    });
    if (from == 'menu') {
      const collapseElement = this.el.nativeElement.querySelector('#swipeTool');
      if (collapseElement) {
        this.renderer.removeClass(collapseElement, 'collapse'); // Show the element
        this.renderer.addClass(collapseElement, 'show'); // Add the show class to open it
      }
    }

    for (var i = 0; i < Object.keys(this.module_name).length; i++) {
      this.module_name_arr.push({
        module_name: Object.keys(this.module_name)[i],
      });
    }

    console.log(this.selectedLayerList);
  }

  // Opacity Starts
  opacity_layer_arr: any[] = [];
  OpacityTool(from: any) {
    this.opacity_layer_arr = [];

    for (var i = 0; i < Object.keys(this.active_layer_on_map).length; i++) {
      this.opacity_layer_arr.push({
        opacity_layer_name: Object.keys(this.active_layer_on_map)[i].split(
          '-'
        )[0],
        opacity_layer_name_value: Object.keys(this.active_layer_on_map)[i],
      });
    }
  }

  // Opacity Ends
  close_swipe_tool() {
    this.swipe.destroy();
  }

  async enable_swipe_tool() {
    if (this.swipe != undefined) {
      this.swipe.destroy();
    }

    const [Swipe] = await loadModules(['esri/widgets/Swipe']);

    var layer_name: any = document.getElementById('visibleLayer');
    layer_name.value;

    this.swipe = new Swipe({
      view: this.view,
      trailingLayers: [this.active_layer_on_map[layer_name.value]],
      direction: 'horizontal',
      //position: 50
    });
    this.view.ui.add(this.swipe);

    /*
    const slider = document.getElementById('range') as HTMLInputElement;
    slider.addEventListener('input', (event: Event) => {
      const value = (event.target as HTMLInputElement).value;
      if (this.swipe) {
        this.swipe.position = Number(value);
      }
    });*/
  }

  selectedOpacityLayer: any = '';
  async enable_opacity_tool() {
    // var layer_name: any = document.getElementById("opacitySelectedLayer");
    // layer_name.value;

    var rangeHTML: any = document.getElementById('rangeOpcaity');
    rangeHTML.value = 0;

    for (var j = 0; j < Object.keys(this.active_layer_on_map).length; j++) {
      this.active_layer_on_map[
        Object.keys(this.active_layer_on_map)[j]
      ].opacity = 1;
    }

    const slider = document.getElementById('rangeOpcaity') as HTMLInputElement;
    slider.addEventListener('input', (event: Event) => {
      const value: any = (event.target as HTMLInputElement).value;

      if (this.active_layer_on_map.hasOwnProperty(this.selectedOpacityLayer)) {
        this.active_layer_on_map[this.selectedOpacityLayer].opacity =
          (10 - value) / 10;
      }
    });

    const sliderAll = document.getElementById('rangeAll') as HTMLInputElement;
    sliderAll.addEventListener('input', (event: Event) => {
      const value: any = (event.target as HTMLInputElement).value;

      for (var j = 0; j < Object.keys(this.active_layer_on_map).length; j++) {
        this.active_layer_on_map[
          Object.keys(this.active_layer_on_map)[j]
        ].opacity = (10 - value) / 10;
      }

      console.log(value);
    });
  }

  clear_coordinate_graphic() {
    this.view.graphics.removeAll();

    if (this.coordinateToSearchForm != undefined) {
      this.coordinateToSearchForm.reset();
    }
    for (var j = 0; j < this.coordinate_graphic_arr.length; j++) {
      this.view.graphics.remove(this.coordinate_graphic_arr[j]);
    }

    if (this.coordinate_search_excel_attachment) {
      this.coordinate_search_excel_attachment.clearFiles();
    }

    this.coordinate_graphic_arr = [];
  }

  coordinate_graphic_arr: any[] = [];
  async get_point_from_excel() {
    const [Graphic] = await loadModules(['esri/Graphic']);

    for (var j = 0; j < this.coordinate_graphic_arr.length; j++) {
      this.view.graphics.remove(this.coordinate_graphic_arr[j]);
    }

    // for(var i=0; i<this.view.graphics.length; i++){
    //   for(var j=0; j<this.coordinate_graphic_arr.length; j++){
    //     if(this.view.graphics.items[i] == this.coordinate_graphic_arr[j]){
    //       this.view.graphics.remove(this.coordinate_graphic_arr[j]);
    //     }
    //   }
    // }
    this.view.graphics.removeAll();

    var markerSymbol: any = {
      type: 'text',
      color: '#7A003C',
      text: '\ue61d',
      font: {
        size: 20,
        family: 'CalciteWebCoreIcons',
      },
    };

    if (
      this.coordinateToSearchForm.controls?.['attachment'].value != '' &&
      this.coordinateToSearchForm.controls?.['attachment'].value != null
    ) {
      this.coordinate_graphic_arr = [];

      var form_data = new FormData();
      form_data.append(
        'file',
        this.coordinateToSearchForm.controls?.['attachment'].value[0]
      );

      this.coordinate_graphic_arr = [];

      this.projectPlanService
        .get_coordinate_search_point_from_service(form_data)
        .subscribe(
          (data: any) => {
            if (data) {
              for (var i = 0; i < data.data.length; i++) {
                if (
                  data.data[i].Latitude !== undefined &&
                  data.data[i].Longitude !== undefined
                ) {
                  const point = {
                    type: 'point',
                    longitude: parseFloat(data.data[i].Longitude),
                    latitude: parseFloat(data.data[i].Latitude),
                  };

                  const labelSymbol = {
                    type: 'text',
                    color: 'white',
                    haloColor: 'blue',
                    haloSize: 1,
                    text: data.data[i].Name || 'Unknown',
                    font: {
                      family: 'Noto Sans',
                      size: 14,
                      weight: 'bold',
                    },
                  };

                  var coordinateMarker = new Graphic({
                    geometry: point,
                    symbol: markerSymbol,
                  });

                  var coordinateLabel = new Graphic({
                    geometry: point,
                    symbol: labelSymbol,
                  });

                  this.coordinate_graphic_arr.push(coordinateMarker);
                  this.coordinate_graphic_arr.push(coordinateLabel);

                  this.view.graphics.addMany([
                    coordinateMarker,
                    coordinateLabel,
                  ]);
                }
              }
            } else {
              this.toastService.show('Error', data.responseMessage, 'error');
            }
          },
          (error: any) => {
            console.error(error); // Handle any errors from the service call
          }
        );
    } else if (
      this.coordinateToSearchForm.controls?.['latitude'].value != undefined &&
      this.coordinateToSearchForm.controls?.['latitude'].value != undefined
    ) {
      const point = {
        type: 'point',
        longitude: parseFloat(
          this.coordinateToSearchForm.controls?.['longitude'].value
        ),
        latitude: parseFloat(
          this.coordinateToSearchForm.controls?.['latitude'].value
        ),
      };

      const labelSymbol = {
        type: 'text',
        color: 'white',
        haloColor: 'blue',
        haloSize: 1,
        text: 'Location',
        font: {
          family: 'Noto Sans',
          size: 11,
          weight: 'bold',
        },
      };

      var coordinateLabel = new Graphic({
        geometry: point,
        symbol: labelSymbol,
      });

      var coordiante_point = new Graphic({
        geometry: point,
        symbol: markerSymbol,
      });
      this.coordinate_graphic_arr.push(coordiante_point);
      this.view.graphics.add(coordiante_point);
      this.view.extent = coordiante_point.layer.extent;
      this.view.goTo({
        center: [point.longitude, point.latitude],
        zoom: 12
      });
      this.view.graphics.addMany([coordiante_point, coordinateLabel]);
    }
  }

  remove_coordinate_search_point() {
    for (var j = 0; j < this.coordinate_graphic_arr.length; j++) {
      this.view.graphics.remove(this.coordinate_graphic_arr[j]);
    }
  }

  get_layer_by_module_swipe(event: any) {
    this.swipeToolArr = [];
    for (var i = 0; i < this.selectedLayerList.length; i++) {
      var swipeLayer;
      if (this.selectedLayerList[i].name == event.target.value) {
        for (var j = 0; j < this.selectedLayerList[i].items.length; j++) {
          this.swipeToolArr.push({
            layer_name_show: this.selectedLayerList[i].items[j].name,
            layer_name:
              this.selectedLayerList[i].items[j].name +
              '-' +
              this.selectedLayerList[i].items[j].gis_id,
          });
        }
      }
    }
  }

  // Track the preview collapsed state
  isPreview = true;

  // Function to toggle the preview
  togglePreview() {
    this.isPreview = !this.isPreview;
  }


  @ViewChild('panelMachineryPortal', { static: true })
  panelMachineryPortal: ElementRef;
  @ViewChild('toggleMachineryPortalBtn', { static: true })
  toggleMachineryPortalBtn: ElementRef;
  @ViewChild('MachineryTooltipPortal', { static: true })
  MachineryTooltipPortal: ElementRef;
  @ViewChild('toggleMachineryTooltipPortalBtn', { static: true })
  toggleMachineryTooltipPortalBtn: ElementRef;

  @ViewChild('panelEnergyPortal', { static: true })
  panelEnergyPortal: ElementRef;
  @ViewChild('toggleEnergyPortalBtn', { static: true })
  toggleEnergyPortalBtn: ElementRef;
  @ViewChild('EnergyTooltipPortal', { static: true })
  EnergyTooltipPortal: ElementRef;
  @ViewChild('toggleEnergyTooltipPortalBtn', { static: true })
  toggleEnergyTooltipPortalBtn: ElementRef;

  @ViewChild('panelTelecomPortal', { static: true })
  panelTelecomPortal: ElementRef;
  @ViewChild('toggleTelecomPortalBtn', { static: true })
  toggleTelecomPortalBtn: ElementRef;

  @ViewChild('panelFleetxPortal', { static: true })
  panelFleetxPortal: ElementRef;
  @ViewChild('toggleFleetxPortalBtn', { static: true })
  toggleFleetxPortalBtn: ElementRef;

  @ViewChild('panelSpectraPortal', { static: true })
  panelSpectraPortal: ElementRef;
  @ViewChild('toggleSpectraPortalBtn', { static: true })
  toggleSpectraPortalBtn: ElementRef;
  @ViewChild('spectraChild') spectraChild!: SpectraPortalComponent;


  // Layer Transparency
  @ViewChild('layerTransparency', { static: true })
  layerTransparency: ElementRef;
  @ViewChild('togglLayerTransparencyBtn', { static: true })
  togglLayerTransparencyBtn: ElementRef;



  // Information
  @ViewChild('information', { static: true }) information: ElementRef;
  @ViewChild('toggleInformationBtn', { static: true })
  toggleInformationBtn: ElementRef;


  @ViewChild('Search', { static: true }) Search: ElementRef;
  @ViewChild('togglesearchBtn', { static: true })
  togglesearchBtn: ElementRef;

  @ViewChild('OrthoImg', { static: true }) OrthoImg: ElementRef;
  @ViewChild('toggleOrthoImgBtn', { static: true })
  toggleOrthoImgBtn: ElementRef;

  // Legends
  @ViewChild('legends', { static: true }) legends: ElementRef;
  @ViewChild('togglLegendsBtn', { static: true }) togglLegendsBtn: ElementRef;

  collapseOthers(
    activeElementRef: ElementRef,
    activeButtonRef: ElementRef
  ): void {
    const allLayers = [
      {
        element: this.layerTransparency,
        button: this.togglLayerTransparencyBtn,
      },
      { element: this.information, button: this.toggleInformationBtn },
      { element: this.legends, button: this.togglLegendsBtn },
      { element: this.Search, button: this.togglesearchBtn },
      //{ element: this.OrthoImg, button: this.toggleOrthoImgBtn },
    ];

    allLayers.forEach(({ element, button }) => {
      if (element !== activeElementRef) {
        const collapseElement = element.nativeElement;
        const buttonElement = button.nativeElement;

        if (collapseElement.classList.contains('show')) {
          const bsCollapse = new bootstrap.Collapse(collapseElement, {
            toggle: false,
          });
          bsCollapse.hide();

          // Reset the button's classes when collapsing
          this.renderer.removeClass(buttonElement, 'btn-harvest-gold');
          this.renderer.removeClass(buttonElement, 'text-white');
          this.renderer.addClass(buttonElement, 'btn-lighter');
        }
      }
    });
  }
  isElementVisible(elementRef: ElementRef): boolean {
    return elementRef.nativeElement.classList.contains('show');
  }
  toggleLayer(elementRef: ElementRef, buttonRef: ElementRef): boolean {
    const collapseElement = elementRef.nativeElement;
    const buttonElement = buttonRef.nativeElement;
    const isCollapsed = collapseElement.classList.contains('show');

    const toggleClass = (el: any, add: string[], remove: string[]) => {
      add.forEach((c) => this.renderer.addClass(el, c));
      remove.forEach((c) => this.renderer.removeClass(el, c));
    };
    if (isCollapsed) {
      toggleClass(collapseElement, ['d-none'], ['show']);
      toggleClass(
        buttonElement,
        ['btn-lighter'],
        ['btn-harvest-gold', 'text-white']
      );
    } else {
      this.collapseOthers(elementRef, buttonRef);
      toggleClass(collapseElement, ['show'], ['d-none']);
      toggleClass(
        buttonElement,
        ['btn-harvest-gold', 'text-white'],
        ['btn-lighter']
      );

      this.layer_transparency_dashboard_click =
        this.layer_transparency_dashboard_click + 1;

      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Layer Trnasparency'
      //   }
      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //     if (data.responseCode === 200) {
      //     }
      //   }, (error: any) => {
      //   });
      // }
    }

    return !isCollapsed;
  }

  toggleLayerTransparency(): boolean {
    if (this.selectedOpacityLayer != '') {
      this.active_layer_on_map[this.selectedOpacityLayer].opacity = 1;
    }
    this.enable_opacity_tool();
    return this.toggleLayer(
      this.layerTransparency,
      this.togglLayerTransparencyBtn
    );
  }

  async closeUtilityToolsModal(): Promise<void> {
    const modalEl = this.utilityToolsModal?.nativeElement;

    if (modalEl && modalEl.classList.contains('show')) {
      await this.toggleUtilityToolsModal();

    }
  }

  closeEnergyPortal(): void {
    if (this.isOpenEnergyPortal) {
      this.isOpenEnergyPortal = false;
      this.toggleLayer(
        this.panelEnergyPortal,
        this.toggleEnergyPortalBtn
      );
    }
  }

  closeMachineryInfo(): void {
    if (this.isMachinaryInfoOpened) {
      this.isMachinaryInfoOpened = false;
      this.toggleLayer(
        this.panelMachineryPortal,
        this.toggleMachineryPortalBtn
      );
    }
  }
  closeTelecomInfo(): void {
    if (this.isTelecomPortalOpen) {
      this.isTelecomPortalOpen = false;
      this.toggleLayer(
        this.panelTelecomPortal,
        this.toggleTelecomPortalBtn
      );
    }
  }

  closeFleetxInfo(): void {
    if (this.isFleetXPortalOpen) {
      this.isFleetXPortalOpen = false;
      this.toggleLayer(
        this.panelFleetxPortal,
        this.toggleFleetxPortalBtn
      );
    }
  }

  closeSpectraInfo(): void {
    if (this.isSpectraPortalOpen) {
      this.isSpectraPortalOpen = false;
      this.toggleLayer(
        this.panelSpectraPortal,
        this.toggleSpectraPortalBtn
      );
    }
  }

  isMachinaryData: boolean = false;
  isEnergyData: boolean = false;
  isMachinaryInfoOpened: boolean = false;

  toggleMachineryPortal(type: any): boolean {
    this.leftslidebox = false;
    this.isMachinaryData = true;
    this.isMachinaryInfoOpened = !this.isMachinaryInfoOpened;
    //this.initializeExternalPortalToken();
    this.telecomChild.clearTowerGraphicsLayer();
    this.energyChild.closedEnergyPortal();
    this.spectraChild.clearSpectraGraphicsLayer();
    this.closeEnergyPortal();
    this.closeTelecomInfo();
    this.closeFleetxInfo();
    this.closeSpectraInfo();
    this.fleetxChild.toggelFleetTooltilPortal('all');
    this.isEnergyData = false;
    this.isOpenEnergyPortal = false;
    this.isTelecomPortalOpen = false;
    this.isFleetXPortalOpen = false;
    this.isSpectraPortalOpen = false;
    this.closeUtilityToolsModal();
    this.isUtilityToolsModalOpen = false;
    if (this.selectedOpacityLayer != '') {
      this.active_layer_on_map[this.selectedOpacityLayer].opacity = 1;
    }
    this.enable_opacity_tool();
    if (type) {
      this.machineryChild.fetchVehicleCount();
      this.machineryChild.fetchEquipmentCategorys();
      this.machineryChild.fetchVehicleAlertData();
    }

    return this.toggleLayer(
      this.panelMachineryPortal,
      this.toggleMachineryPortalBtn
    );
  }


  isOpenEnergyPortal: Boolean = false;
  isUtilityToolsModalOpen = false;

  // utilityToolsModal:Boolean = false;
  toggleEnergyPortal(): boolean {
    this.leftslidebox = false;
    this.isOpenEnergyPortal = !this.isOpenEnergyPortal;
    this.isEnergyData = true;
    this.telecomChild.clearTowerGraphicsLayer();
    this.spectraChild.clearSpectraGraphicsLayer();
    this.machineryChild.removeMarkersByCategory('all');
    this.fleetxChild.toggelFleetTooltilPortal('all');
    this.closeMachineryInfo();
    this.closeTelecomInfo();
    this.closeFleetxInfo();
    this.closeSpectraInfo();
    this.isMachinaryInfoOpened = false;
    this.isMachinaryData = false;
    this.isTelecomPortalOpen = false;
    this.isFleetXPortalOpen = false;
    this.isSpectraPortalOpen = false;

    // this.utilityToolsModal = false;
    this.closeUtilityToolsModal();
    this.isUtilityToolsModalOpen = false;

    if (this.isOpenEnergyPortal) {
      //alert('Hii');
      this.energyChild.initializedIDTLayers();
      this.energyChild.initializedWTGLayers();
      //this.initializeEnergyProductionValues();
      //this.energyChild.getTotalPower();
      this.energyChild.getInitializePowerValue();
    } else {
      //alert('Closed');
      this.energyChild.closedEnergyPortal();
      // this.closeUtilityToolsModal();
    }
    //this.initializeExternalPortalToken();
    if (this.selectedOpacityLayer != '') {
      this.active_layer_on_map[this.selectedOpacityLayer].opacity = 1;
    }
    this.enable_opacity_tool();
    return this.toggleLayer(
      this.panelEnergyPortal,
      this.toggleEnergyPortalBtn
    );
  }

  isTelecomPortalOpen: boolean = false;

  toggleTelecomPortal(): boolean {
    this.isTelecomPortalOpen = !this.isTelecomPortalOpen;
    this.machineryChild.removeMarkersByCategory('all');
    if (!this.isTelecomPortalOpen) {
      this.telecomChild.clearTowerGraphicsLayer();
    }
    this.energyChild.closedEnergyPortal();
    this.spectraChild.clearSpectraGraphicsLayer();
    this.fleetxChild.toggelFleetTooltilPortal('all');
    this.closeEnergyPortal();
    this.closeMachineryInfo();
    this.closeFleetxInfo();
    this.closeSpectraInfo();
    this.isMachinaryData = false;
    this.isEnergyData = false;
    this.isFleetXPortalOpen = false;
    this.isSpectraPortalOpen = false;
    this.closeUtilityToolsModal();
    this.isUtilityToolsModalOpen = false;

    if (this.selectedOpacityLayer != '') {
      this.active_layer_on_map[this.selectedOpacityLayer].opacity = 1;
    }

    if (this.isTelecomPortalOpen) {
      this.telecomChild.fetchMasterPlannningBoundaryGeoJSON();
    }

    this.enable_opacity_tool();
    return this.toggleLayer(
      this.panelTelecomPortal,
      this.toggleTelecomPortalBtn
    );
  }

  isFleetXPortalOpen: boolean = false;
  toggleFleetxPortal(): boolean {
    this.fleetxChild.toggelFleetTooltilPortal('graphic');
    this.isFleetXPortalOpen = !this.isFleetXPortalOpen;
    this.machineryChild.removeMarkersByCategory('all');
    this.spectraChild.clearSpectraGraphicsLayer();
    this.closeUtilityToolsModal();
    this.closeEnergyPortal();
    this.closeMachineryInfo();
    this.closeTelecomInfo();
    this.closeSpectraInfo();
    this.isMachinaryData = false;
    this.isEnergyData = false;
    this.isTelecomPortalOpen = false;
    this.isSpectraPortalOpen = false;

    if (this.isFleetXPortalOpen) {
      this.fleetxChild.started = 0;
      this.fleetxChild.scheduled = 0;
      this.fleetxChild.late = 0;
      this.fleetxChild.completed = 0;
      var groupId: any = this.fleetxChild.fleetxPortalForm.controls['state'].value ? this.fleetxChild.fleetxPortalForm.controls['state'].value : "";
      this.fleetxChild.fetchFleetXPortalData(groupId);
    }
    return this.toggleLayer(
      this.panelFleetxPortal,
      this.toggleFleetxPortalBtn
    );
  }

  isSpectraPortalOpen: boolean = false;
  toggleSpectraPortal(): boolean {
    this.leftslidebox = false;
    this.isSpectraPortalOpen = !this.isSpectraPortalOpen;
    this.telecomChild.clearTowerGraphicsLayer();
    this.spectraChild.clearSpectraGraphicsLayer();
    this.machineryChild.removeMarkersByCategory('all');
    this.fleetxChild.toggelFleetTooltilPortal('all');
    this.closeEnergyPortal();
    this.closeMachineryInfo();
    this.closeTelecomInfo();
    this.closeFleetxInfo();
    this.isMachinaryInfoOpened = false;
    this.isMachinaryData = false;
    this.isEnergyData = false;
    this.isTelecomPortalOpen = false;
    this.isFleetXPortalOpen = false;

    // this.utilityToolsModal = false;
    this.closeUtilityToolsModal();
    this.isUtilityToolsModalOpen = false;

    if (this.isSpectraPortalOpen) {
      // this.energyChild.initializedIDTLayers();
      // this.energyChild.initializedWTGLayers();
      // this.energyChild.getInitializePowerValue();
    }

    //this.initializeExternalPortalToken();
    // if (this.selectedOpacityLayer != '') {
    //   this.active_layer_on_map[this.selectedOpacityLayer].opacity = 1;
    // }
    this.enable_opacity_tool();
    return this.toggleLayer(
      this.panelSpectraPortal,
      this.toggleSpectraPortalBtn
    );
  }

  /* Machinary Integration Start */
  private mapClickHandler: any = null;

  initializeMapClickHandler() {
    if (this.view && !this.mapClickHandler) {
      this.mapClickHandler = this.view.on('click', (event: any) => {
        this.handleMapClick(event);
      });
    }
  }

  activeGraphic: any = null;
  async handleMapClick(event: any) {
    const response = await this.view.hitTest(event);
    if (response.results.length === 0) return;
    const graphic = response.results[0].graphic;
    if (graphic) {
      this.activeGraphic = graphic; // store for tracking movement
      if (this.isMachinaryInfoOpened) {
        if (!graphic.attributes.MachineID) return;
        this.machineryChild.machineryClickListener(graphic, event);
      }
      else if (this.isOpenEnergyPortal) {
        this.energyChild.energyPortalMapClickListerner(graphic, event);
      }
      else if (this.isTelecomPortalOpen) {
        this.telecomChild.telecomClick(response, event);
      }
      else if (this.isFleetXPortalOpen) {
        const tooltipDetails = document.getElementById('fleetTooltipDetails') as HTMLElement;
        tooltipDetails.style.display = 'none';
        this.fleetxChild.fleetXClickListener(response, event);
      }
      else if (this.isSpectraPortalOpen) {
        this.spectraChild.spectraClick(response, event);
      }
    }
  }

  toggleInformation(): boolean {
    const infoStatus = this.toggleLayer(
      this.information,
      this.toggleInformationBtn
    );
    // this.layer_info_click = infoStatus;
    // this.infoFeatureHighlight_arr.forEach(item => {
    //   this.view.graphics.remove(item);
    // })
    this.showAllInformation = false;
    return infoStatus;
  }

  toggleLegends(): boolean {
    return this.toggleLayer(this.legends, this.togglLegendsBtn);
  }

  togglesearch(): any {
    const infoStatus = this.toggleLayer(
      this.Search,
      this.togglesearchBtn
    );

    return infoStatus;
  }

  orthoImageVisible = false;
  toggleOrthoImg(): any {

    const infoStatus = this.toggleLayer(
      this.OrthoImg,
      this.toggleOrthoImgBtn
    );

    this.orthoImageVisible = !this.orthoImageVisible;
    if (this.orthoImageVisible) {
      this.fetchOrthoImage('ortho');
    } else {
      if (this.active_ortho_image.hasOwnProperty('ortho')) {
        this.map.remove(this.active_ortho_image['ortho']);
        delete this.active_ortho_image['ortho'];
      }
    }

    return infoStatus;
  }

  clear_info_feature() {
    this.layer_info_click = false;
    this.infoFeatureHighlight_arr.forEach((item) => {
      this.view.graphics.remove(item);
    });
  }

  drawn_polygon_buffer_analytical: any;
  featureGraphicBuffetAnalytical: any;
  featureGraphicBuffetAnalytical_arr: any[] = [];
  selectedProximateBufferLayer: any = '';

  async draw_polygon__buffer_proximate(from: any) {
    const [Draw] = await loadModules(['esri/views/draw/Draw']);
    let draw = new Draw({
      view: this.view,
    });
    let action = draw.create('polygon');
    action.on('vertex-add', (evt) => {
      this.createPolygonGraphic(evt.vertices, from);
    });
    action.on('vertex-remove', (evt) => {
      this.createPolygonGraphic(evt.vertices, from);
    });
    action.on('cursor-update', (evt) => {
      this.createPolygonGraphic(evt.vertices, from);
    });
    action.on('draw-complete', (evt) => {
      this.createPolygonGraphic(evt.vertices, from);

      if (from == 'proximity') {
        //this.get_intersecteed_feature_in_buffer();
      }
    });
  }

  async get_intersecteed_feature_in_buffer() {
    if (this.featureGraphicBuffetAnalytical_arr.length > 0) {
      for (var i = 0; i < this.featureGraphicBuffetAnalytical_arr.length; i++) {
        this.view.graphics.remove(this.featureGraphicBuffetAnalytical_arr[i]);
      }
    }

    this.featureGraphicBuffetAnalytical_arr = [];

    const [Graphic, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/FeatureLayer',
    ]);
    // const featureLayer = new FeatureLayer({
    //   url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
    //   //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(event.target.attributes.gis_id.value),
    //   outFields: ["*"]
    // });

    var featureLayer =
      this.active_layer_on_map[
      this.polygonBufferForm.controls?.['layer'].value
      ];

    let query = featureLayer.createQuery();
    query.geometry = this.drawn_polygon_buffer_analytical.geometry;
    query.spatialRelationship = 'intersects';
    query.returnGeometry = true;
    featureLayer.queryFeatures(query).then((response) => {
      response.features.forEach((feature: any) => {
        if (feature.geometry.type === 'polygon') {
          this.featureGraphicBuffetAnalytical = new Graphic({
            geometry: feature.geometry,
            symbol: {
              type: 'simple-fill',
              color: [0, 255, 255, 0.5],
              style: 'solid',
              outline: {
                color: 'white',
                width: 1,
              },
            },
            attributes: feature.attributes,
          });
        } else if (feature.geometry.type === 'polyline') {
          this.featureGraphicBuffetAnalytical = new Graphic({
            geometry: feature.geometry,
            symbol: {
              type: 'simple-line',
              color: [255, 255, 0, 0.5],
              width: 2,
            },
            attributes: feature.attributes,
          });
        } else if (feature.geometry.type === 'point') {
          this.featureGraphicBuffetAnalytical = new Graphic({
            geometry: feature.geometry,
            symbol: {
              type: 'simple-marker',
              color: 'green',
              size: '8px',
              outline: {
                color: 'white',
                width: 1,
              },
            },
            attributes: feature.attributes,
          });
        }
        if (this.featureGraphicBuffetAnalytical) {
          this.view.graphics.add(this.featureGraphicBuffetAnalytical);
          this.featureGraphicBuffetAnalytical_arr.push(
            this.featureGraphicBuffetAnalytical
          );
        }
      });
    });
  }

  drawn_polygon_spatial_analysis: any;
  uploaded_polygon_spaital_analysis: any;

  async createPolygonGraphic(vertices: any, from: any) {
    const [Graphic, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/FeatureLayer',
    ]);
    this.view.graphics.removeAll();
    let polygon = {
      type: 'polygon',
      rings: vertices,
      spatialReference: this.view.spatialReference,
    };

    if (from == 'proximity') {
      this.drawn_polygon_buffer_analytical = new Graphic({
        geometry: polygon,
        symbol: {
          type: 'simple-fill',
          color: [128, 0, 128, 0.4],
          style: 'solid',
          outline: {
            color: 'white',
            width: 1,
          },
        },
      });
      this.view.graphics.add(this.drawn_polygon_buffer_analytical);
    } else if (from == 'spatial') {
      this.drawn_polygon_spatial_analysis = new Graphic({
        geometry: polygon,
        symbol: {
          type: 'simple-fill',
          color: [128, 0, 128, 0.4],
          style: 'solid',
          outline: {
            color: 'white',
            width: 1,
          },
        },
      });
      this.view.graphics.add(this.drawn_polygon_spatial_analysis);
    }
  }

  clear_intersected_feature_buffer() {
    if (this.polygonBufferForm != undefined) {
      this.polygonBufferForm.controls?.['layer'].setValue('');
      this.polygonBufferForm.controls?.['attachment'].setValue('');
    }

    if (this.proximity_by_polygon_attachment) {
      this.proximity_by_polygon_attachment.clearFiles();
    }
    this.view.graphics.remove(this.drawn_polygon_buffer_analytical);

    for (var j = 0; j < this.featureGraphicBuffetAnalytical_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicBuffetAnalytical_arr[j]);
    }
  }

  longitudeNearByCenter: any;
  latitudeNearByCenter: any;
  nearBypolygonGraphic: any = null;
  featureGraphicNearByAnalytical: any;
  featureGraphicNearByAnalytical_arr: any[] = [];
  by_location_buffer_click: boolean = true;

  create_buffer_polygon() {
    if (!this.by_location_buffer_click) {
      this.by_location_buffer_click = true;
    }
    this.map_info_click_handler = this.view.on('click', (event: any) => {
      if (this.by_location_buffer_click) {
        this.longitudeNearByCenter = event.mapPoint.longitude;
        this.latitudeNearByCenter = event.mapPoint.latitude;

        this.createBufferOnClickNearBy(
          this.latitudeNearByCenter,
          this.longitudeNearByCenter,
          null,
          'first_load',
          'by_location'
        );

        for (var j = 0; j < this.featureGraphicNearByAnalytical_arr.length; j++) {
          this.view.graphics.remove(this.featureGraphicNearByAnalytical_arr[j]);
        }
      }
    });
  }

  targetLayerPolygonGraphic: any;

  async createBufferGeoSearch(
    lat: any,
    long: any,
    radius_value: any,
    load: any,
    from: any
  ) {
    const [Graphic, Polygon, geometryEngine] = await loadModules([
      'esri/Graphic',
      'esri/geometry/Polygon',
      'esri/geometry/geometryEngine',
    ]);

    if (from == 'by_layer') {
      if (this.targetLayerPolygonGraphic != null) {
        this.view.graphics.remove(this.targetLayerPolygonGraphic);
      }

      if (lat != undefined && long != undefined) {
        const sides = 30;
        const angle = (2 * Math.PI) / sides;
        const rings = [];

        if (load == 'nearByRange') {
          var radius = radius_value / 100000;

          for (let i = 0; i < sides; i++) {
            const theta = i * angle;
            const x = long + radius * Math.cos(theta);
            const y = lat + radius * Math.sin(theta);
            rings.push([x, y]);
          }
        }
        rings.push(rings[0]);

        const rings_arr = rings;
        const polygon = new Polygon({
          hasZ: true,
          hasM: true,
          rings: rings,
          spatialReference: { wkid: 4326 },
        });

        this.targetLayerPolygonGraphic = new Graphic({
          geometry: polygon,
          symbol: {
            type: 'simple-fill',
            color: [51, 51, 204, 0.4],
            outline: {
              color: [0, 0, 0],
              width: 1,
            },
          },
        });

        this.view.graphics.add(this.targetLayerPolygonGraphic);
        this.view.extent = this.targetLayerPolygonGraphic.geometry.extent;
      } else {
        this.toastService.show('Location', 'Something Went Wrong', 'error');
      }
    }
  }

  async createBufferOnClickNearBy(
    lat: any,
    long: any,
    event: any,
    load: any,
    from: any
  ) {
    const [Graphic, Polygon, geometryEngine] = await loadModules([
      'esri/Graphic',
      'esri/geometry/Polygon',
      'esri/geometry/geometryEngine',
    ]);

    if (from == 'by_location') {
      if (this.nearBypolygonGraphic != null) {
        this.view.graphics.remove(this.nearBypolygonGraphic);
      }

      if (lat != undefined && long != undefined) {
        const sides = 30;
        const angle = (2 * Math.PI) / sides;
        const rings = [];

        if (load == 'first_load') {
          var radius_: any = this.nearByForm.controls?.['radius'].value;
          for (let i = 0; i < sides; i++) {
            const theta = i * angle;
            const x = long + parseInt(radius_) / 100000 * Math.cos(theta);
            const y = lat + parseInt(radius_) / 100000 * Math.sin(theta);
            rings.push([x, y]);
          }
        }

        if (load == 'nearByRange') {
          var radius = event.target.value / 100000;

          for (let i = 0; i < sides; i++) {
            const theta = i * angle;
            const x = long + radius * Math.cos(theta);
            const y = lat + radius * Math.sin(theta);
            rings.push([x, y]);
          }
        }
        rings.push(rings[0]);

        console.log(rings);

        const rings_arr = rings;

        const polygon = new Polygon({
          hasZ: true,
          hasM: true,
          rings: rings,
          spatialReference: { wkid: 4326 },
        });

        this.nearBypolygonGraphic = new Graphic({
          geometry: polygon,
          symbol: {
            type: 'simple-fill',
            color: [51, 51, 204, 0.4],
            outline: {
              color: [0, 0, 0],
              width: 1,
            },
          },
        });
        this.view.graphics.add(this.nearBypolygonGraphic);
      }
      // else {
      //   this.toastService.show('Location', 'Please Click On Map', 'error');
      // }
    }
  }

  featureGraphicTarget: any;
  featureGraphicTarget_arr: any[] = [];
  featureGraphicTargeIntesectPolygon_arr: any[] = [];

  async get_target_layer_data_by_layer(geometry_type: any) {
    const [Graphic, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/FeatureLayer',
    ]);

    for (var j = 0; j < this.featureGraphicTarget_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicTarget_arr[j]);
    }

    const highlightedIds = new Set();
    this.featureGraphicTarget_arr = [];
    this.featureGraphicTargeIntesectPolygon_arr = [];
    if (geometry_type == 'point') {
      var SourceLayer =
        this.active_layer_on_map[
        this.geoSearchForm.controls?.['targetLayer'].value
        ];

      let query = SourceLayer.createQuery();
      query.geometry = this.targetLayerPolygonGraphic.geometry;
      query.spatialRelationship = 'intersects';
      query.returnGeometry = true;
      SourceLayer.queryFeatures(query).then((response) => {
        response.features.forEach((feature: any) => {
          if (feature.geometry.type === 'polygon') {
            this.featureGraphicTarget = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-fill',
                color: [0, 255, 255, 0.5],
                style: 'solid',
                outline: {
                  color: 'white',
                  width: 1,
                },
              },
              attributes: feature.attributes,
            });
          } else if (feature.geometry.type === 'polyline') {
            this.featureGraphicTarget = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-line',
                color: [247, 102, 41, 0.9],
                width: 2,
              },
              attributes: feature.attributes,
            });
          } else if (feature.geometry.type === 'point') {
            this.featureGraphicTarget = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-marker',
                color: 'green',
                size: '8px',
                outline: {
                  color: 'white',
                  width: 1,
                },
              },
              attributes: feature.attributes,
            });
          }
          if (this.featureGraphicTarget) {
            const featureId = feature.attributes.OBJECTID;
            if (!highlightedIds.has(featureId)) {
              this.view.graphics.add(this.featureGraphicTarget);
              this.featureGraphicTarget_arr.push(this.featureGraphicTarget);
              highlightedIds.add(featureId);
            }
          }
        });
      });
    } else if (geometry_type == 'polyline') {
      for (var i = 0; i < this.LineBufferedGraphicGeoSearch_arr.length; i++) {
        var SourceLayer =
          this.active_layer_on_map[
          this.geoSearchForm.controls?.['targetLayer'].value
          ];

        let query = SourceLayer.createQuery();
        query.geometry = this.LineBufferedGraphicGeoSearch_arr[i].geometry;
        query.spatialRelationship = 'intersects';
        query.returnGeometry = true;
        SourceLayer.queryFeatures(query).then((response) => {
          response.features.forEach((feature: any) => {
            if (feature.geometry.type === 'polygon') {
              this.featureGraphicTarget = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-fill',
                  color: [0, 255, 255, 0.3],
                  style: 'solid',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
            } else if (feature.geometry.type === 'polyline') {
              this.featureGraphicTarget = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-line',
                  color: [247, 102, 41, 0.1],
                  width: 2,
                },
                attributes: feature.attributes,
              });
            } else if (feature.geometry.type === 'point') {
              this.featureGraphicTarget = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-marker',
                  color: 'green',
                  size: '8px',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
            }
            if (this.featureGraphicTarget) {
              const featureId = feature.attributes.OBJECTID;
              if (!highlightedIds.has(featureId)) {
                this.view.graphics.add(this.featureGraphicTarget);
                this.featureGraphicTarget_arr.push(this.featureGraphicTarget);
                highlightedIds.add(featureId);
              }
            }
          });
        });
      }
    } else {
      alert('Something went wrong');
    }
  }

  async get_near_by_buffered_layer() {

    if (this.latitudeNearByCenter && this.longitudeNearByCenter) {

      for (var j = 0; j < this.featureGraphicNearByAnalytical_arr.length; j++) {
        this.view.graphics.remove(this.featureGraphicNearByAnalytical_arr[j]);
      }

      this.featureGraphicNearByAnalytical_arr = [];

      const [Graphic, FeatureLayer] = await loadModules([
        'esri/Graphic',
        'esri/layers/FeatureLayer',
      ]);

      //this.view.graphics.remove(this.nearBypolygonGraphic);

      var featureLayer =
        this.active_layer_on_map[this.nearByForm.controls?.['layer'].value];

      let query = featureLayer.createQuery();
      query.geometry = this.nearBypolygonGraphic.geometry;
      query.spatialRelationship = 'intersects';
      query.returnGeometry = true;
      featureLayer.queryFeatures(query).then((response) => {
        response.features.forEach((feature: any) => {
          if (feature.geometry.type === 'polygon') {
            this.featureGraphicNearByAnalytical = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-fill',
                color: [0, 255, 255, 0.5],
                style: 'solid',
                outline: {
                  color: 'white',
                  width: 1,
                },
              },
              attributes: feature.attributes,
            });
          } else if (feature.geometry.type === 'polyline') {
            this.featureGraphicNearByAnalytical = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-line',
                color: [255, 255, 0, 0.5],
                width: 2,
              },
              attributes: feature.attributes,
            });
          } else if (feature.geometry.type === 'point') {
            this.featureGraphicNearByAnalytical = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-marker',
                color: 'green',
                size: '8px',
                outline: {
                  color: 'white',
                  width: 1,
                },
              },
              attributes: feature.attributes,
            });
          }
          if (this.featureGraphicNearByAnalytical) {
            this.view.graphics.add(this.featureGraphicNearByAnalytical);
            this.featureGraphicNearByAnalytical_arr.push(
              this.featureGraphicNearByAnalytical
            );
          }
        });
      });
    }
    else {
      this.toastService.show('Location', 'Please Click On Map first', 'error');
    }
  }

  clear_all_nearBy_Buffer() {
    if (this.nearByForm != undefined) {
      this.nearByForm.reset();
    }
    this.latitudeNearByCenter = null;
    this.longitudeNearByCenter = null;
    this.view.graphics.remove(this.nearBypolygonGraphic);
    this.by_location_buffer_click = false;
    for (var j = 0; j < this.featureGraphicNearByAnalytical_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicNearByAnalytical_arr[j]);
    }
  }

  column_name_arr: any[] = [];
  target_layer_arr: any[] = [];
  field_name_arr: any[] = [];

  get_column_by_selected_source_layer(event: any, from: any) {
    if (from == 'geo_search') {
      this.column_name_arr = [];
      this.target_layer_arr = [];

      if (event.target.value != '') {
        console.log(this.active_layer_on_map[event.target.value]);

        for (
          var i = 0;
          i < this.active_layer_on_map[event.target.value].fields.length;
          i++
        ) {
          this.column_name_arr.push({
            column_name_value:
              this.active_layer_on_map[event.target.value].fields[i].name,
            //"column_name_show": this.active_layer_on_map[event.target.value].fields[i].name.toUpperCase()
            column_name_show:
              this.active_layer_on_map[event.target.value].fields[
                i
              ].alias.toUpperCase(),
            column_data_type: this.active_layer_on_map[event.target.value].fields[i].type
          });
        }

        for (var i = 0; i < Object.keys(this.active_layer_on_map).length; i++) {
          if (event.target.value != Object.keys(this.active_layer_on_map)[i]) {
            this.target_layer_arr.push({
              target_layer_value: Object.keys(this.active_layer_on_map)[i],
              target_layer_show: Object.keys(this.active_layer_on_map)[i].split(
                '-'
              )[0],
            });
          }
        }
      }
    } else if (from == 'query_builder') {
      this.field_name_arr = [];

      if (event.target.value != '') {
        console.log(this.active_layer_on_map[event.target.value]);

        for (
          var i = 0;
          i < this.active_layer_on_map[event.target.value].fields.length;
          i++
        ) {
          this.field_name_arr.push({
            field_name_value:
              this.active_layer_on_map[event.target.value].fields[i].name,
            //"field_name_show": this.active_layer_on_map[event.target.value].fields[i].name.toUpperCase(),
            field_name_show:
              this.active_layer_on_map[event.target.value].fields[
                i
              ].alias.toUpperCase(),
            data_type:
              this.active_layer_on_map[event.target.value].fields[i].type,
          });
        }
        console.log(this.field_name_arr);
      }
    }
  }

  logical_operator_value_arr: any[] = [];
  logical_operator_data: any[] = [
    {
      string: [{ dt: 'LIKE' }, { dt: '=' }],
      integer: [{ dt: '>' }, { dt: '<' }, { dt: '=' }],
      double: [{ dt: '>' }, { dt: '<' }, { dt: '=' }],
    },
  ];

  // get_logical_operator_by_column(event: any) {
  //   this.logical_operator_value_arr = [];
  //   if (event.target.value != null && event.target.value != undefined) {

  //     const selectedOption = event.target.selectedOptions[0];
  //     const dataType = selectedOption.getAttribute('data_type');

  //     if (dataType == "string") {
  //       this.logical_operator_value_arr.push({ "dt": "LIKE" }, { "dt": "=" });
  //     }
  //     else if (dataType == "integer") {
  //       this.logical_operator_value_arr.push({ "dt": ">" }, { "dt": "<" }, { "dt": "=" });
  //     }
  //     else if (dataType == "double") {
  //       this.logical_operator_value_arr.push({ "dt": ">" }, { "dt": "<" }, { "dt": "=" });
  //     }
  //     else {
  //       this.logical_operator_value_arr.push({ "dt": "=" });
  //     }
  //   }
  //   else {
  //     this.logical_operator_value_arr.push({ "dt": "=" });
  //   }

  // }

  getLogicalOperators(dataType: string): any[] {
    switch (dataType?.toLowerCase()) {
      case 'string':
        return [{ dt: 'LIKE' }, { dt: '=' }];
      case 'integer':
      case 'double':
        return [{ dt: '>' }, { dt: '<' }, { dt: '=' }];
      default:
        return [{ dt: '=' }];
    }
  }

  get_logical_operator_by_column(event: any, index: number) {
    const selectedOption = event.target.selectedOptions[0];
    const dataType = selectedOption.getAttribute('data_type');

    // Update the dataType in the specific form group
    const attributeGroup = this.attributes.at(index) as FormGroup;
    attributeGroup.patchValue({ dataType: dataType });
  }

  source_layer_value_arr: any[] = [];
  source_column_data_type: any;
  async get_source_values_by_column(event: any) {
    this.source_layer_value_arr = [];
    //console.log(event);
    const [Query] = await loadModules(['esri/rest/support/Query']);

    if (event.target.value != '') {
      let query =
        this.active_layer_on_map[
          this.geoSearchForm.controls?.['sourceLayer'].value
        ].createQuery();
      query.outFields = [event.target.value]; // Specify the field you want
      //query.returnDistinctValues = true; // Request distinct values
      query.where = '1=1';
      query.returnGeometry = false;
      query.returnDistinctValues = true;
      //      query.where = "state_name IN ( 'California' )";
      this.active_layer_on_map[
        this.geoSearchForm.controls?.['sourceLayer'].value
      ]
        .queryFeatures(query)
        .then((result) => {
          for (var i = 0; i < result.features.length; i++) {
            if (event.target.selectedOptions[0].attributes.data_type.value == "integer" || event.target.selectedOptions[0].attributes.data_type.value == "double" ||
              event.target.selectedOptions[0].attributes.data_type.value == "single"
            ) {
              this.source_layer_value_arr.push({
                source_layer_value_dd:
                  result.features[i].attributes[event.target.value].toFixed(1),
              });
            }
            else {
              this.source_layer_value_arr.push({
                source_layer_value_dd:
                  result.features[i].attributes[event.target.value],
              });
            }
          }
          console.log(this.source_layer_value_arr);
        })
        .catch(function (error) {
          console.error('Error querying distinct values:', error);
        });

      this.source_column_data_type = event.target.selectedOptions[0].attributes.data_type.value;


    }
  }

  featureGraphicGeoSearchAnalytical_arr: any[] = [];
  featureGraphicGeoSearchAnalytical: any = null;
  center_lat: any;
  center_long: any;
  locate_feature_type: any;
  LineBufferedGraphicGeoSearch_arr: any[] = [];
  async get_geo_search_data() {
    this.center_lat = null;
    this.center_long = null;

    if (this.featureGraphicGeoSearchAnalytical != null) {
      this.view.graphics.remove(this.featureGraphicGeoSearchAnalytical);
    }

    for (
      var j = 0;
      j < this.featureGraphicGeoSearchAnalytical_arr.length;
      j++
    ) {
      this.view.graphics.remove(this.featureGraphicGeoSearchAnalytical_arr[j]);
    }
    for (var l = 0; l < this.LineBufferedGraphicGeoSearch_arr.length; l++) {
      this.view.graphics.remove(this.LineBufferedGraphicGeoSearch_arr[l]);
    }

    for (var j = 0; j < this.featureGraphicTarget_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicTarget_arr[j]);
    }

    const [
      Graphic,
      GraphicsLayer,
      FeatureLayer,
      ProjectParameters,
      geometryService,
      BufferParameters,
      Polyline,
    ] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
      'esri/rest/support/ProjectParameters',
      'esri/rest/geometryService',
      'esri/rest/support/BufferParameters',
      'esri/geometry/Polyline',
    ]);

    this.featureGraphicGeoSearchAnalytical_arr = [];

    let query =
      this.active_layer_on_map[
        this.geoSearchForm.controls?.['sourceLayer'].value
      ].createQuery();
    if (this.source_column_data_type == "single" || this.source_column_data_type == "integer" || this.source_column_data_type == "double") {
      query.where = this.geoSearchForm.controls?.['sourceColumn'].value + ' = ' + this.geoSearchForm.controls?.['sourceValue'].value;
    }
    else {
      query.where = this.geoSearchForm.controls?.['sourceColumn'].value + ' = ' + "'" + this.geoSearchForm.controls?.['sourceValue'].value + "'";
    }
    query.returnGeometry = true;
    this.active_layer_on_map[this.geoSearchForm.controls?.['sourceLayer'].value]
      .queryFeatures(query)
      .then((response) => {
        if (response.features.length > 0) {
          if (response.geometryType == 'polyline') {
            this.LineBufferedGraphicGeoSearch_arr = [];
            this.locate_feature_type = 'polyline';
            response.features.forEach((feature: any) => {
              if (feature.geometry.type === 'polygon') {
                this.featureGraphicGeoSearchAnalytical = new Graphic({
                  geometry: feature.geometry,
                  symbol: {
                    type: 'simple-fill',
                    color: [0, 255, 255, 0.5],
                    style: 'solid',
                    outline: {
                      color: 'white',
                      width: 1,
                    },
                  },
                  attributes: feature.attributes,
                });
              } else if (feature.geometry.type === 'polyline') {
                this.featureGraphicGeoSearchAnalytical = new Graphic({
                  geometry: feature.geometry,
                  symbol: {
                    type: 'simple-line',
                    color: [255, 255, 0],
                    width: 2,
                  },
                  attributes: feature.attributes,
                });
              } else if (feature.geometry.type === 'point') {
                this.featureGraphicGeoSearchAnalytical = new Graphic({
                  geometry: feature.geometry,
                  symbol: {
                    type: 'simple-marker',
                    color: 'green',
                    size: '8px',
                    outline: {
                      color: 'white',
                      width: 1,
                    },
                  },
                  attributes: feature.attributes,
                });
              }
              if (this.featureGraphicGeoSearchAnalytical) {
                this.view.graphics.add(this.featureGraphicGeoSearchAnalytical);
                this.featureGraphicGeoSearchAnalytical_arr.push(
                  this.featureGraphicGeoSearchAnalytical
                );
              }

              const polyline = new Polyline({
                paths: feature.geometry.paths,
                spatialReference: { wkid: 3857 },
              });

              const bufferDistance =
                this.geoSearchForm.controls?.['radius'].value;

              const paramsIntersection = new ProjectParameters({
                geometries: [polyline],
                outSpatialReference: { wkid: 3857 },
                transformation: null,
              });
              // const url = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Utilities/Geometry/GeometryServer";
              const url =
                'https://gatishaktiadani-agel.adani.com/agserver/rest/services/Utilities/Geometry/GeometryServer';
              geometryService
                .project(url, paramsIntersection)
                .then((projectedGeometries) => {
                  const bufferParams = new BufferParameters({
                    geometries: projectedGeometries,
                    distances: [bufferDistance],
                    unit: 'meters',
                  });

                  geometryService
                    .buffer(url, bufferParams)
                    .then((bufferedGeometries) => {
                      bufferedGeometries.forEach((bufferedGeometry) => {
                        const bufferedGraphic = new Graphic({
                          geometry: bufferedGeometry,
                          symbol: {
                            type: 'simple-line',
                            color: 'blue',
                            width: 2,
                          },
                        });
                        this.view.graphics.add(bufferedGraphic);
                        this.LineBufferedGraphicGeoSearch_arr.push(
                          bufferedGraphic
                        );
                      });
                    })
                    .catch(function (error) {
                      console.error('Error creating buffer: ', error);
                    });
                });
            });
          } else {
            this.center_long = response.features[0].geometry.longitude;
            this.center_lat = response.features[0].geometry.latitude;

            this.createBufferGeoSearch(
              this.center_lat,
              this.center_long,
              this.geoSearchForm.controls?.['radius'].value,
              'nearByRange',
              'by_layer'
            );
            this.locate_feature_type = 'point';
          }
        }

        // response.features.forEach((feature: any) => {
        //   if (feature.geometry.type === 'polygon') {
        //     this.featureGraphicGeoSearchAnalytical = new Graphic({
        //       geometry: feature.geometry,
        //       symbol: {
        //         type: "simple-fill",
        //         color: [0, 255, 255, 0.5],
        //         style: "solid",
        //         outline: {
        //           color: "white",
        //           width: 1
        //         }
        //       },
        //       attributes: feature.attributes,
        //     });
        //   } else if (feature.geometry.type === 'polyline') {
        //     this.featureGraphicGeoSearchAnalytical = new Graphic({
        //       geometry: feature.geometry,
        //       symbol: {
        //         type: "simple-line",
        //         color: [255, 255, 0],
        //         width: 2
        //       },
        //       attributes: feature.attributes,
        //     });
        //   } else if (feature.geometry.type === 'point') {
        //     this.featureGraphicGeoSearchAnalytical = new Graphic({
        //       geometry: feature.geometry,
        //       symbol: {
        //         type: "simple-marker",
        //         color: "green",
        //         size: "8px",
        //         outline: {
        //           color: "white",
        //           width: 1
        //         }
        //       },
        //       attributes: feature.attributes,
        //     });
        //   }
        //   if (this.featureGraphicGeoSearchAnalytical) {
        //     this.view.graphics.add(this.featureGraphicGeoSearchAnalytical);
        //     this.featureGraphicGeoSearchAnalytical_arr.push(this.featureGraphicGeoSearchAnalytical);
        //   }
        // });
      })
      .catch(function (error) {
        console.error('Error querying distinct values:', error);
      });
  }

  clear_geosearch_feature() {
    this.geoSearchForm.reset();
    this.view.graphics.removeAll();
  }

  featureGraphicAttributeQuery: any;

  clear_attribute_query_data() {
    this.attributeForm.reset();

    for (var j = 0; j < this.featureGraphicAttributeQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicAttributeQuery_arr[j]);
    }
  }
  where_condition: any;
  async get_attribute_query_feature() {
    if (this.featureGraphicAttributeQuery) {
      this.view.graphics.remove(this.featureGraphicAttributeQuery);
    }

    this.featureGraphicAttributeQuery_arr = [];

    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);

    var query_tbl;
    let query =
      this.active_layer_on_map[
        this.attributeForm.controls?.['layer'].value
      ].createQuery();
    if (this.attributeForm.controls?.['attributes']['controls'].length == 1) {
      if (
        this.attributeForm.controls['attributes']['controls'][0]['controls'][
          'logicalOperator'
        ].value == 'LIKE'
      ) {
        query.where =
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'fieldType'
          ].value +
          ' ' +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'logicalOperator'
          ].value +
          "'%" +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'value'
          ].value +
          "%'";
        query_tbl =
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'fieldType'
          ].value +
          ' ' +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'logicalOperator'
          ].value +
          "'%" +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'value'
          ].value +
          "%'";
      } else if (
        this.attributeForm.controls['attributes']['controls'][0]['controls'][
          'logicalOperator'
        ].value == '=' &&
        this.attributeForm.controls['attributes']['controls'][0]['controls'][
          'dataType'
        ].value == 'string'
      ) {
        query.where =
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'fieldType'
          ].value +
          ' ' +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'logicalOperator'
          ].value +
          "'" +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'value'
          ].value +
          "'";

        query_tbl =
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'fieldType'
          ].value +
          ' ' +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'logicalOperator'
          ].value +
          "'" +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'value'
          ].value +
          "'";
      } else {
        query.where =
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'fieldType'
          ].value +
          ' ' +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'logicalOperator'
          ].value +
          '' +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'value'
          ].value +
          '';

        query_tbl =
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'fieldType'
          ].value +
          ' ' +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'logicalOperator'
          ].value +
          '' +
          this.attributeForm.controls['attributes']['controls'][0]['controls'][
            'value'
          ].value +
          '';
      }

      this.where_condition = query.where;
    } else if (
      this.attributeForm.controls?.['attributes']['controls'].length > 1
    ) {
      for (
        var i = 0;
        i < this.attributeForm.controls['attributes']['controls'].length;
        i++
      ) {
        if (
          this.attributeForm.controls['attributes']['controls'][i]['controls'][
            'logicalOperator'
          ].value == 'LIKE'
        ) {
          if (query.where == '1=1') {
            query.where =
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              " '%" +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              "%' ";
            query_tbl =
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              " '%" +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              "%' ";
          } else {
            query.where +=
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              " '%" +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              "%' ";
            query_tbl +=
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              " '%" +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              "%' ";
          }
        } else if (
          this.attributeForm.controls['attributes']['controls'][i]['controls'][
            'logicalOperator'
          ].value == '=' &&
          this.attributeForm.controls['attributes']['controls'][i]['controls'][
            'dataType'
          ].value == 'string'
        ) {
          if (query.where == '1=1') {
            query.where =
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              "'" +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              "'";

            query_tbl =
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              "'" +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              "'";
          } else {
            query.where +=
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              "'" +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              "'";

            query_tbl +=
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              "'" +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              "'";
          }
        } else {
          if (query.where == '1=1') {
            query.where =
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              '' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              '';

            query_tbl =
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              '' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              '';
          } else {
            query.where +=
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              '' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              '';

            query_tbl +=
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['fieldType'].value +
              ' ' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['logicalOperator'].value +
              '' +
              this.attributeForm.controls['attributes']['controls'][i][
                'controls'
              ]['value'].value +
              '';
          }
        }

        if (
          i !=
          this.attributeForm.controls['attributes']['controls'].length - 1
        ) {
          query.where += ' OR ';
          query_tbl += ' OR ';
        }
      }

      this.where_condition = query.where;
    }
    this.showFeatureTableContainer(
      '12-1',
      this.active_layer_on_map[this.attributeForm.controls?.['layer'].value]
        .layerId,
      'Query Attribute - ' +
      this.active_layer_on_map[this.attributeForm.controls?.['layer'].value]
        .sourceJSON.name,
      query_tbl,
      '',
      false
    );
    //query.where = "state_name IN ( 'California' , 'New York' )";
    this.active_layer_on_map[this.attributeForm.controls?.['layer'].value]
      .queryFeatures(query)
      .then((response) => {
        response.features.forEach((feature: any) => {
          if (feature.geometry.type === 'polygon') {
            this.featureGraphicAttributeQuery = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-fill',
                color: [0, 255, 255, 0.5],
                style: 'solid',
                outline: {
                  color: 'white',
                  width: 1,
                },
              },
              attributes: feature.attributes,
            });
          } else if (feature.geometry.type === 'polyline') {
            this.featureGraphicAttributeQuery = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-line',
                color: [255, 255, 0],
                width: 2,
              },
              attributes: feature.attributes,
            });
          } else if (feature.geometry.type === 'point') {
            this.featureGraphicAttributeQuery = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-marker',
                color: 'green',
                size: '8px',
                outline: {
                  color: 'white',
                  width: 1,
                },
              },
              attributes: feature.attributes,
            });
          }
          if (this.featureGraphicAttributeQuery) {
            this.view.graphics.add(this.featureGraphicAttributeQuery);
            this.featureGraphicAttributeQuery_arr.push(
              this.featureGraphicAttributeQuery
            );
          }
        });
      })
      .catch(function (error) {
        console.error('Error querying distinct values:', error);
      });
  }

  save_attribute_query_result() {
    var project_id: any = localStorage.getItem("project_id");
    var form_data = {
      flag: 'create',
      query_type: 'attribute',
      user_id: localStorage.getItem('user_id'),
      query_name: this.attributeForm.controls?.['query_name'].value,
      gis_id: this.attributeForm.controls?.['layer'].value.split('-')[1],
      where_condition: this.where_condition,
      project_id: project_id
    };

    console.log(form_data);

    this.projectPlanService.save_query_data(form_data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show('Success', data.responseMessage, 'success');
          this.get_all_predefined_query();
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      },
      (error: any) => { }
    );
  }

  //https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer?f=json

  feature_layer_arr: any[] = [];
  feature_boundary_layer_arr: any[] = [];

  source_layer_arr: any[] = [];

  get_source_layer_in_by_layer_proximity() {
    this.source_layer_arr = [];
    this.target_layer_arr = [];

    for (var i = 0; i < Object.keys(this.active_layer_on_map).length; i++) {
      if (
        this.active_layer_on_map[Object.keys(this.active_layer_on_map)[i]]
          .geometryType == 'point' ||
        this.active_layer_on_map[Object.keys(this.active_layer_on_map)[i]]
          .geometryType == 'polyline'
      )
        this.source_layer_arr.push({
          source_layer_name_by_layer_show: Object.keys(
            this.active_layer_on_map
          )[i].split('-')[0],
          source_layer_name_by_layer_value: Object.keys(
            this.active_layer_on_map
          )[i],
        });
      else {
        this.target_layer_arr.push({
          target_layer_show: Object.keys(this.active_layer_on_map)[i].split(
            '-'
          )[0],
          target_layer_value: Object.keys(this.active_layer_on_map)[i],
        });
      }
    }
  }

  get_feature_layer_spatial() {
    this.feature_layer_arr = [];
    this.feature_boundary_layer_arr = [];

    for (var i = 0; i < Object.keys(this.active_layer_on_map).length; i++) {
      if (
        this.active_layer_on_map[Object.keys(this.active_layer_on_map)[i]]
          .geometryType == 'point' ||
        this.active_layer_on_map[Object.keys(this.active_layer_on_map)[i]]
          .geometryType == 'polyline'
      )
        this.feature_layer_arr.push({
          feature_layer_name_show: Object.keys(this.active_layer_on_map)[
            i
          ].split('-')[0],
          feature_layer_name_value: Object.keys(this.active_layer_on_map)[i],
        });
      else {
        this.feature_boundary_layer_arr.push({
          feature_boundary_layer_show: Object.keys(this.active_layer_on_map)[
            i
          ].split('-')[0],
          feature_boundary_layer_value: Object.keys(this.active_layer_on_map)[
            i
          ],
        });
      }
    }
  }

  featureGraphicSpatialQuery: any;
  featureGraphicSpatialQuery_arr: any[] = [];

  clear_spatial_query_data() {
    this.spatialForm.reset();

    for (var j = 0; j < this.featureGraphicSpatialQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicSpatialQuery_arr[j]);
    }
  }

  async get_spatial_query_data() {
    this.featureGraphicSpatialQuery_arr = [];

    for (var j = 0; j < this.featureGraphicSpatialQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicSpatialQuery_arr[j]);
    }

    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);

    let query =
      this.active_layer_on_map[
        this.spatialForm.controls?.['boundaryLayer'].value
      ].createQuery();
    query.where = '1=1';
    query.outFields = ['*'];
    query.returnGeometry = true;
    //      query.where = "state_name IN ( 'California' )";
    this.active_layer_on_map[this.spatialForm.controls?.['boundaryLayer'].value]
      .queryFeatures(query)
      .then((result) => {
        for (var i = 0; i < result.features.length; i++) {
          let query_feature =
            this.active_layer_on_map[
              this.spatialForm.controls?.['feature'].value
            ].createQuery();
          query_feature.geometry = result.features[i].geometry;
          query_feature.spatialRelationship =
            this.spatialForm.controls?.['spatialSelectionMethod'].value;
          query_feature.returnGeometry = true;
          this.active_layer_on_map[this.spatialForm.controls?.['feature'].value]
            .queryFeatures(query_feature)
            .then((response) => {
              response.features.forEach((feature: any) => {
                if (feature.geometry.type === 'polygon') {
                  this.featureGraphicSpatialQuery = new Graphic({
                    geometry: feature.geometry,
                    symbol: {
                      type: 'simple-fill',
                      color: [0, 255, 255, 0.5],
                      style: 'solid',
                      outline: {
                        color: 'white',
                        width: 1,
                      },
                    },
                    attributes: feature.attributes,
                  });
                } else if (feature.geometry.type === 'polyline') {
                  this.featureGraphicSpatialQuery = new Graphic({
                    geometry: feature.geometry,
                    symbol: {
                      type: 'simple-line',
                      color: [255, 255, 0],
                      width: 2,
                    },
                    attributes: feature.attributes,
                  });
                } else if (feature.geometry.type === 'point') {
                  this.featureGraphicSpatialQuery = new Graphic({
                    geometry: feature.geometry,
                    symbol: {
                      type: 'simple-marker',
                      color: 'green',
                      size: '8px',
                      outline: {
                        color: 'white',
                        width: 1,
                      },
                    },
                    attributes: feature.attributes,
                  });
                }
                if (this.featureGraphicSpatialQuery) {
                  this.view.graphics.add(this.featureGraphicSpatialQuery);
                  this.featureGraphicSpatialQuery_arr.push(
                    this.featureGraphicSpatialQuery
                  );
                }
              });
            })
            .catch(function (error) {
              console.error('Error querying distinct values:', error);
            });
        }
      });
  }

  save_spatial_query_data() {
    var project_id: any = localStorage.getItem("project_id");
    var form_data = {
      flag: 'create',
      query_type: 'spatial',
      user_id: localStorage.getItem('user_id'),
      query_name: this.spatialForm.controls?.['query_name'].value,
      feature_gis_id:
        this.spatialForm.controls?.['feature'].value.split('-')[1],
      boundary_layer_gis_id:
        this.spatialForm.controls?.['boundaryLayer'].value.split('-')[1],
      spatial_method:
        this.spatialForm.controls?.['spatialSelectionMethod'].value,
      project_id: project_id

    };

    console.log(form_data);

    this.projectPlanService.save_spatial_query_data(form_data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show('Success', data.responseMessage, 'success');
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      },
      (error: any) => { }
    );
  }

  predefined_query_attribute_data: any;
  predefined_query_spatial_data: any;

  get_all_predefined_query() {
    var project_id: any = localStorage.getItem("project_id");
    var form_data = {
      user_id: localStorage.getItem('user_id'),
      flag: 'fetch',
      project_id: project_id
    };

    this.projectPlanService.save_query_data(form_data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.predefined_query_attribute_data = data.data;
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      },
      (error: any) => { }
    );

    this.projectPlanService.save_spatial_query_data(form_data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.predefined_query_spatial_data = data.data;
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      },
      (error: any) => { }
    );
  }

  featureGraphicAttributeQueryPredefined: any;
  featureGraphicAttributeQueryPredefined_arr: any[] = [];

  featureGraphicSpatialQueryPredefined: any;
  featureGraphicSpatialQueryPredefined_arr: any[] = [];

  async got_to_predefine_query_data(event: any) {
    this.featureGraphicAttributeQueryPredefined_arr = [];
    this.featureGraphicSpatialQueryPredefined_arr = [];

    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);

    if (event.target.id != null) {
      if (event.target.attributes.query_type.value == 'attribute') {
        for (
          var j = 0;
          j < this.featureGraphicAttributeQueryPredefined_arr.length;
          j++
        ) {
          this.view.graphics.remove(
            this.featureGraphicAttributeQueryPredefined_arr[j]
          );
        }
        for (
          var j = 0;
          j < this.featureGraphicSpatialQueryPredefined_arr.length;
          j++
        ) {
          this.view.graphics.remove(
            this.featureGraphicSpatialQueryPredefined_arr[j]
          );
        }

        if (this.featureGraphicAttributeQueryPredefined) {
          this.view.graphics.remove(
            this.featureGraphicAttributeQueryPredefined
          );
        }

        this.featureGraphicAttributeQueryPredefined_arr = [];

        const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
          'esri/Graphic',
          'esri/layers/GraphicsLayer',
          'esri/layers/FeatureLayer',
        ]);

        this.featureGraphicAttributeQueryPredefined_arr = [];
        this.featureGraphicSpatialQueryPredefined_arr = [];

        const queryLayer = new FeatureLayer({
          // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + parseInt(event.target.attributes.gis_id.value),
          url:
            this.projectPlanService.getCurrentProjectServiceUrl() +
            parseInt(event.target.attributes.gis_id.value),
          outFields: ['*'],
        });
        await queryLayer.load();

        let query = queryLayer.createQuery();
        query.where = event.target.attributes.where_condition.value;
        //query.where = "state_name IN ( 'California' , 'New York' )";
        queryLayer
          .queryFeatures(query)
          .then((response) => {
            response.features.forEach((feature: any) => {
              if (feature.geometry.type === 'polygon') {
                this.featureGraphicAttributeQueryPredefined = new Graphic({
                  geometry: feature.geometry,
                  symbol: {
                    type: 'simple-fill',
                    color: [0, 255, 255, 0.5],
                    style: 'solid',
                    outline: {
                      color: 'white',
                      width: 1,
                    },
                  },
                  attributes: feature.attributes,
                });
              } else if (feature.geometry.type === 'polyline') {
                this.featureGraphicAttributeQueryPredefined = new Graphic({
                  geometry: feature.geometry,
                  symbol: {
                    type: 'simple-line',
                    color: [255, 255, 0],
                    width: 2,
                  },
                  attributes: feature.attributes,
                });
              } else if (feature.geometry.type === 'point') {
                this.featureGraphicAttributeQueryPredefined = new Graphic({
                  geometry: feature.geometry,
                  symbol: {
                    type: 'simple-marker',
                    color: 'green',
                    size: '8px',
                    outline: {
                      color: 'white',
                      width: 1,
                    },
                  },
                  attributes: feature.attributes,
                });
              }
              if (this.featureGraphicAttributeQueryPredefined) {
                this.view.graphics.add(
                  this.featureGraphicAttributeQueryPredefined
                );
                this.featureGraphicAttributeQueryPredefined_arr.push(
                  this.featureGraphicAttributeQueryPredefined
                );
              }
            });
          })
          .catch(function (error) {
            console.error('Error querying distinct values:', error);
          });
      } else if (event.target.attributes.query_type.value == 'spatial') {
        for (
          var j = 0;
          j < this.featureGraphicSpatialQueryPredefined_arr.length;
          j++
        ) {
          this.view.graphics.remove(
            this.featureGraphicSpatialQueryPredefined_arr[j]
          );
        }

        for (
          var j = 0;
          j < this.featureGraphicAttributeQueryPredefined_arr.length;
          j++
        ) {
          this.view.graphics.remove(
            this.featureGraphicAttributeQueryPredefined_arr[j]
          );
        }
        if (this.featureGraphicAttributeQueryPredefined) {
          this.view.graphics.remove(
            this.featureGraphicAttributeQueryPredefined
          );
        }

        const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
          'esri/Graphic',
          'esri/layers/GraphicsLayer',
          'esri/layers/FeatureLayer',
        ]);

        this.featureGraphicAttributeQueryPredefined_arr = [];
        this.featureGraphicSpatialQueryPredefined_arr = [];
        const featureLayer = new FeatureLayer({
          url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + parseInt(event.target.attributes.feature_gis_id.value),
          // url:
          //   this.projectPlanService.getCurrentProjectServiceUrl() +
          //   parseInt(event.target.attributes.feature_gis_id.value),
          outFields: ['*'],
        });

        const boundaryLayer = new FeatureLayer({
          url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + parseInt(event.target.attributes.boundary_layer_gis_id.value),
          // url:
          //   this.projectPlanService.getCurrentProjectServiceUrl() +
          //   parseInt(event.target.attributes.feature_gis_id.value),
          outFields: ['*'],
        });

        let query = boundaryLayer.createQuery();
        query.where = '1=1';
        query.outFields = ['*'];
        query.returnGeometry = true;
        //      query.where = "state_name IN ( 'California' )";
        boundaryLayer.queryFeatures(query).then((result) => {
          for (var i = 0; i < result.features.length; i++) {
            let query_feature = featureLayer.createQuery();
            query_feature.geometry = result.features[i].geometry;
            query_feature.spatialRelationship =
              event.target.attributes.spatial_method.value;
            query_feature.returnGeometry = true;
            featureLayer
              .queryFeatures(query_feature)
              .then((response) => {
                response.features.forEach((feature: any) => {
                  if (feature.geometry.type === 'polygon') {
                    this.featureGraphicSpatialQueryPredefined = new Graphic({
                      geometry: feature.geometry,
                      symbol: {
                        type: 'simple-fill',
                        color: [0, 255, 255, 0.5],
                        style: 'solid',
                        outline: {
                          color: 'white',
                          width: 1,
                        },
                      },
                      attributes: feature.attributes,
                    });
                  } else if (feature.geometry.type === 'polyline') {
                    this.featureGraphicSpatialQueryPredefined = new Graphic({
                      geometry: feature.geometry,
                      symbol: {
                        type: 'simple-line',
                        color: [255, 255, 0],
                        width: 2,
                      },
                      attributes: feature.attributes,
                    });
                  } else if (feature.geometry.type === 'point') {
                    this.featureGraphicSpatialQueryPredefined = new Graphic({
                      geometry: feature.geometry,
                      symbol: {
                        type: 'simple-marker',
                        color: 'green',
                        size: '8px',
                        outline: {
                          color: 'white',
                          width: 1,
                        },
                      },
                      attributes: feature.attributes,
                    });
                  }
                  if (this.featureGraphicSpatialQueryPredefined) {
                    this.view.graphics.add(
                      this.featureGraphicSpatialQueryPredefined
                    );
                    this.featureGraphicSpatialQuery_arr.push(
                      this.featureGraphicSpatialQueryPredefined
                    );
                  }
                });
              })
              .catch(function (error) {
                console.error('Error querying distinct values:', error);
              });
          }
        });
      }
    }
  }

  delete_query(id: any, query_type: any) {
    if (id != null && query_type != null) {
      var form_data = {
        id: id,
        flag: 'delete',
      };

      for (
        var j = 0;
        j < this.featureGraphicSpatialQueryPredefined_arr.length;
        j++
      ) {
        this.view.graphics.remove(
          this.featureGraphicSpatialQueryPredefined_arr[j]
        );
      }

      for (
        var j = 0;
        j < this.featureGraphicAttributeQueryPredefined_arr.length;
        j++
      ) {
        this.view.graphics.remove(
          this.featureGraphicAttributeQueryPredefined_arr[j]
        );
      }

      if (query_type == 'attribute') {
        this.projectPlanService.save_query_data(form_data).subscribe(
          (data: any) => {
            if (data.responseCode === 200) {
              //alert(data.responseMessage);
            } else {
              //alert(data.responseMessage);
            }
          },
          (error: any) => { }
        );
      } else if (query_type == 'spatial') {
        this.projectPlanService.save_spatial_query_data(form_data).subscribe(
          (data: any) => {
            if (data.responseCode === 200) {
              //alert(data.responseMessage);
            } else {
              //alert(data.responseMessage);
            }
          },
          (error: any) => { }
        );
      }

      this.get_all_predefined_query();

      if (query_type == 'attribute') {
        this.projectPlanService.save_query_data(form_data).subscribe(
          (data: any) => {
            if (data.responseCode === 200) {
              this.toastService.show(
                'Success',
                data.responseMessage,
                'success'
              );
            } else {
              this.toastService.show('Error', data.responseMessage, 'error');
            }
          },
          (error: any) => { }
        );
      } else if (query_type == 'spatial') {
        this.projectPlanService.save_spatial_query_data(form_data).subscribe(
          (data: any) => {
            if (data.responseCode === 200) {
              this.toastService.show(
                'Success',
                data.responseMessage,
                'success'
              );
            } else {
              this.toastService.show('Error', data.responseMessage, 'error');
            }
          },
          (error: any) => { }
        );
      }

      this.get_all_predefined_query();
    }
  }

  @ViewChild('exportModal', { static: true }) exportModal: ElementRef;
  @ViewChild('exportBtn', { static: true }) exportBtn: ElementRef;
  @ViewChild('importModal', { static: true }) importModal: ElementRef;
  @ViewChild('importBtn', { static: true }) importBtn: ElementRef;
  @ViewChild('bookmarkModal', { static: true }) bookmarkModal: ElementRef;
  @ViewChild('bookmarkBtn', { static: true }) bookmarkBtn: ElementRef;
  @ViewChild('toolsModal', { static: true }) toolsModal: ElementRef;
  @ViewChild('toolsBtn', { static: true }) toolsBtn: ElementRef;
  @ViewChild('specialToolsModal', { static: true }) specialToolsModal: ElementRef;
  @ViewChild('specialToolsBtn', { static: true }) specialToolsBtn: ElementRef;
  @ViewChild('landToolsBtn', { static: true }) landToolsBtn: ElementRef;
  @ViewChild('landToolsModal', { static: true }) landToolsModal: ElementRef;
  @ViewChild('assetToolsBtn', { static: true }) assetToolsBtn: ElementRef;
  @ViewChild('assetToolsModal', { static: true }) assetToolsModal: ElementRef;
  @ViewChild('utilityToolsBtn', { static: true }) utilityToolsBtn: ElementRef;
  @ViewChild('utilityToolsModal', { static: true }) utilityToolsModal: ElementRef;

  @ViewChild('saveDrawingModal', { static: true }) saveDrawingModal: ElementRef;
  @ViewChild('saveDrawingNameModal', { static: true })
  saveDrawingNameModal: ElementRef;
  @ViewChild('saveDrawingNameBtn', { static: true })
  saveDrawingNameBtn: ElementRef;
  @ViewChild('saveDrawingBtn', { static: true }) saveDrawingBtn: ElementRef;

  @ViewChild('addTextToMapModal', { static: true })
  addTextToMapModal: ElementRef;
  @ViewChild('addTextToMapBtn', { static: true }) addTextToMapBtn: ElementRef;



  collapseModals(activeModalRef: ElementRef): void {
    const allModals = [
      { modal: this.exportModal, method: 'toggleExportModal' },
      { modal: this.bookmarkModal, method: 'toggleBookmarkModal' },
      { modal: this.importModal, method: 'toggleImportModal' },
      { modal: this.toolsModal, method: 'toggleToolsModal' },
      { modal: this.specialToolsModal, method: 'toggleSpecialToolsModal' },
      { modal: this.landToolsModal, method: 'toggleLandToolsModal' },
      { modal: this.assetToolsModal, method: 'toggleAssetToolsModal' },
      { modal: this.utilityToolsModal, method: 'toggleUtilityToolsModal' },
      {
        modal: this.saveDrawingNameModal,
        method: 'togglesaveDrawingNameModal',
      },
      { modal: this.addTextToMapModal, method: 'toggleAddTextToMapModal' },
    ];

    allModals.forEach(({ modal, method }) => {
      if (modal !== activeModalRef) {
        const modalElement = modal.nativeElement;
        if (modalElement.classList.contains('show')) {
          this[method]();
        }
      }
    });
  }

  toggleModal(
    modalRef: ElementRef,
    buttonRef: ElementRef
  ): [open: boolean, ele: any] {
    const modalElement: any = modalRef.nativeElement;
    const buttonElement = buttonRef.nativeElement;
    const bsModal =
      bootstrap.Modal.getInstance(modalElement) ||
      new bootstrap.Modal(modalElement, { backdrop: false, focus: false });
    const isModalVisible: boolean = modalElement.classList.contains('show');

    if (isModalVisible) {
      bsModal.hide();
    } else {
      this.collapseModals(modalRef);
      bsModal.show();
    }

    // Update button style based on modal visibility
    if (isModalVisible) {
      this.renderer.removeClass(buttonElement, 'btn-harvest-gold');
      this.renderer.removeClass(buttonElement, 'text-white');
      this.renderer.addClass(buttonElement, 'bg-lighter');
      this.renderer.addClass(buttonElement, 'bg-opacity-25');
      this.renderer.addClass(buttonElement, 'btn-lighter');
    } else {
      this.renderer.removeClass(buttonElement, 'btn-lighter');
      this.renderer.removeClass(buttonElement, 'bg-lighter');
      this.renderer.removeClass(buttonElement, 'bg-opacity-25');
      this.renderer.addClass(buttonElement, 'btn-harvest-gold');
      this.renderer.addClass(buttonElement, 'text-white');
    }

    // Return the current visibility state of the modal
    return [!isModalVisible, modalElement];
  }

  // Toggle export modal
  async toggleExportModal(): Promise<void> {
    const modalToggled = await this.toggleModal(
      this.exportModal,
      this.exportBtn
    );

    if (modalToggled[0]) {
      this.export_dashboard_click = this.export_dashboard_click + 1;

      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Export'
      //   }
      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //     if (data.responseCode === 200) {
      //     }
      //   }, (error: any) => {
      //   })
      // }

      console.log('Export modal Opened');
    } else {
      console.log('Export modal closed');
    }
  }

  // Toggle Drawing Save Modal
  async toggleSaveDrawingModal(): Promise<void> {
    const modalToggled = await this.toggleModal(
      this.saveDrawingModal,
      this.saveDrawingBtn
    );
    if (modalToggled[0]) {
      console.log('Save Drawing Modal Opened');
    } else {
      console.log('Save Drawing Modal closed');
    }
  }

  //   openModal(modalRef: ElementRef): void {
  //     const modalElement: any = modalRef.nativeElement;
  //     const bsModal = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement, { backdrop: false, focus: false });
  //     const isModalVisible: boolean = modalElement.classList.contains('show');
  //     if (isModalVisible) {
  //       bsModal.hide();
  //     } else {
  //       this.collapseModals(modalRef);
  //       bsModal.show();
  //     }

  // }

  // async togglesaveDrawingNameModal(): Promise<void> {
  //   await this.openModal(this.saveDrawingNameModal);
  // }

  async togglesaveDrawingNameModal(): Promise<void> {
    const modalToggled = await this.toggleModal(
      this.saveDrawingNameModal,
      this.saveDrawingNameBtn
    );
    if (modalToggled[0]) {
      console.log('Tools modal Opened');
    } else {
      console.log('Tools modal closed');
    }
  }

  async toggleAddTextToMapModal(): Promise<void> {
    const modalToggled = await this.toggleModal(
      this.addTextToMapModal,
      this.addTextToMapBtn
    );
    if (modalToggled[0]) {
      console.log('Tools modal Opened');
    } else {
      this.addTextToMapForm.reset();
      console.log('Tools modal closed');
    }
  }

  // Toggle bookmark modal
  async toggleBookmarkModal(): Promise<void> {
    const modalToggled = await this.toggleModal(
      this.bookmarkModal,
      this.bookmarkBtn
    );
    if (modalToggled[0]) {
      this.bookmark_dashboard_click = this.bookmark_dashboard_click + 1;

      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Bookmark'
      //   }

      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //     if (data.responseCode === 200) {
      //     }
      //   }, (error: any) => {
      //   })
      // }

      console.log('Bookmark modal Opened');
    } else {
      console.log('Bookmark modal closed');
    }
  }
  // Toggle Import modal
  async toggleImportModal(): Promise<void> {
    this.autoCloseLayerPanel();
    const modalToggled = await this.toggleModal(
      this.importModal,
      this.importBtn
    );

    if (modalToggled[0]) {
      this.import_dashboard_click = this.import_dashboard_click + 1;

      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Import'
      //   }

      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //     if (data.responseCode === 200) {
      //     }
      //   }, (error: any) => {
      //   })
      // }

      const modalElement: any = modalToggled[1]; // The native modal element
      const modalBody = modalElement.querySelector('.modal-body');

      if (modalBody) {
        // Prevent default behavior for drag events
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
          modalBody.addEventListener(eventName, (event) => {
            event.preventDefault();
            event.stopPropagation();
          });
        });

        // Highlight modal body when file is dragged over
        modalBody.addEventListener('dragover', () => {
          modalBody.classList.add('dragging');
        });

        // Remove highlight when file is dragged away
        modalBody.addEventListener('dragleave', () => {
          modalBody.classList.remove('dragging');
        });

        // Handle file drop
        modalBody.addEventListener('drop', (event: DragEvent) => {
          modalBody.classList.remove('dragging');
          const files = event.dataTransfer?.files;
          if (files && files.length > 0) {
            console.log('Files dropped:', files); // Handle the dropped files as needed
            // You can process the files here
          }
        });
      }
    } else {
      console.log('Import modal closed');
    }
  }
  // Toggle tools modal
  async toggleToolsModal(): Promise<void> {
    const modalToggled = await this.toggleModal(this.toolsModal, this.toolsBtn);
    if (modalToggled[0]) {
      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Drawing Tools'
      //   }
      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //   }, (error: any) => {
      //     console.error(error);
      //   });
      // }

      this.drawing_dashboard_click = this.drawing_dashboard_click + 1;

      console.log('Tools modal Opened');
    } else {
      console.log('Tools modal closed');
    }
  }
  // Toggle Specialtools modal
  async toggleSpecialToolsModal(): Promise<void> {
    const modalToggled = await this.toggleModal(
      this.specialToolsModal,
      this.specialToolsBtn
    );
    if (modalToggled[0]) {
      this.analytical_dashboard_click = this.analytical_dashboard_click + 1;

      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Analytical Tools'
      //   }
      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //     if (data.responseCode === 200) {
      //     }
      //   }, (error: any) => {
      //   })
      // }
      console.log('Special Tools modal Opened');
    } else {
      console.log('Special Tools modal closed');
    }
  }

  // Toggle Landtools modal
  async toggleLandToolsModal(): Promise<void> {
    const modalToggled = await this.toggleModal(
      this.landToolsModal,
      this.landToolsBtn
    );
    if (modalToggled[0]) {
      this.analytical_dashboard_click = this.analytical_dashboard_click + 1;

      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Analytical Tools'
      //   }
      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //     if (data.responseCode === 200) {
      //     }
      //   }, (error: any) => {
      //   })
      // }
      console.log('Land Tools modal Opened');

    } else {
      console.log('Land Tools modal closed');
    }
  }

  // Toggle Utilitytools modal
  async toggleUtilityToolsModal(): Promise<void> {
    const modalToggled = await this.toggleModal(
      this.utilityToolsModal,
      this.utilityToolsBtn
    );
    this.isUtilityToolsModalOpen = modalToggled[0];
    if (modalToggled[0]) {
      this.analytical_dashboard_click = this.analytical_dashboard_click + 1;
      console.log('Utility Tools modal Opened');
      this.initializeExternalPortalToken();
    } else {
      console.log('Utility Tools modal closed');
    }
  }

  // Toggle Asset tools modal
  async toggleAssetToolsModal(): Promise<void> {
    const modalToggled = await this.toggleModal(
      this.assetToolsModal,
      this.assetToolsBtn
    );
    if (modalToggled[0]) {
      this.analytical_dashboard_click = this.analytical_dashboard_click + 1;
      console.log('Asset Tools modal Opened');

    } else {
      console.log('Asset Tools modal closed');
    }
  }

  async get_kml_url() {
    if (this.drawn_polygon_buffer_analytical) {
      this.view.graphics.remove(this.drawn_polygon_buffer_analytical);
    }

    if (this.featureGraphicBuffetAnalytical_arr.length > 0) {
      for (var i = 0; i < this.featureGraphicBuffetAnalytical_arr.length; i++) {
        this.view.graphics.remove(this.featureGraphicBuffetAnalytical_arr[i]);
      }
    }

    const [
      geometryEngine,
      Graphic,
      FeatureLayer,
      geometryService,
      ProjectParameters,
      webMercatorUtils,
    ] = await loadModules([
      'esri/geometry/geometryEngine',
      'esri/Graphic',
      'esri/layers/FeatureLayer',
      'esri/rest/geometryService',
      'esri/rest/support/ProjectParameters',
      'esri/geometry/support/webMercatorUtils',
    ]);

    var name_arr: any = this.polygonBufferForm.controls?.['attachment'].value[0].name.split('.');


    if (name_arr[name_arr.length - 1] == 'kml') {
      var form_data = new FormData();
      form_data.append(
        'file',
        this.polygonBufferForm.controls?.['attachment'].value[0]
      );
      form_data.append('foldername', 'kml');

      await this.projectPlanService
        .upload_file_external(form_data)
        .subscribe(async (data: any) => {
          if (data.responseCode === 200) {
            var projected_uploaded_kml;
            await fetch(
              environment.externalServiceUrl +
              '/getfile/kml/' +
              this.polygonBufferForm.controls?.['attachment'].value[0].name
            )
              //await fetch('https://apagri.infinium.management/temp/DrawTools_3.kml')
              .then((response) => response.text())
              .then((kmlText) => {
                var geoJson = toGeoJSON.kml(
                  new DOMParser().parseFromString(kmlText, 'text/xml')
                );

                if (geoJson.features.length == 1) {
                  if (geoJson.features[0].geometry.type == 'Polygon') {
                    geoJson.features.forEach(async (feature) => {
                      let polygon = {
                        type: 'polygon',
                        rings: geoJson.features[0].geometry.coordinates,
                        spatialReference: { wkid: 4326 },
                      };
                      var uploaded_kml = new Graphic({
                        geometry: polygon,
                      });
                      var new_coordinate = webMercatorUtils.project(
                        uploaded_kml.geometry,
                        this.view.spatialReference
                      );
                      this.drawn_polygon_buffer_analytical = new Graphic({
                        geometry: new_coordinate,
                        symbol: {
                          type: 'simple-fill',
                          color: [128, 0, 128, 0.4],
                          style: 'solid',
                          outline: {
                            color: 'white',
                            width: 1,
                          },
                        },
                      });
                      this.view.graphics.add(
                        this.drawn_polygon_buffer_analytical
                      );
                      this.view.extent =
                        this.drawn_polygon_buffer_analytical.extent;
                    });
                  } else {
                    this.toastService.show(
                      'Error',
                      'Uploaded KML is not Polygon.\n Please Upload Polygon KML',
                      'error'
                    );
                  }
                } else {
                  this.toastService.show(
                    'Error',
                    'Please Upload Polygon KML With Only One Polygon',
                    'error'
                  );
                }
              })
              .catch((err) => console.error(err));
          }
        });
    }
    else if (name_arr[name_arr.length - 1] == 'kmz') {

      try {
        const reader = new FileReader();
        reader.readAsArrayBuffer(
          this.polygonBufferForm.controls?.['attachment'].value[0]
        );

        reader.onload = async (e: any) => {
          const data = e.target.result;
          const zip = await JSZip.loadAsync(data);
          let kmlFile = null;
          zip.forEach((relativePath, zipEntry) => {
            if (relativePath.endsWith('.kml')) {
              kmlFile = zipEntry;
            }
          });

          if (kmlFile) {
            const kmlContent = await kmlFile.async('text');
            const parser = new DOMParser();
            const kmlDoc = parser.parseFromString(kmlContent, 'text/xml');
            const geoJson: any = toGeoJSON.kml(kmlDoc);

            if (geoJson.features.length == 1) {

              if (geoJson.features[0].geometry.type == 'Polygon') {
                geoJson.features.forEach(async (feature) => {
                  let polygon = {
                    type: 'polygon',
                    rings: geoJson.features[0].geometry.coordinates,
                    spatialReference: { wkid: 4326 },
                  };
                  var uploaded_kml = new Graphic({
                    geometry: polygon,
                  });
                  var new_coordinate = webMercatorUtils.project(
                    uploaded_kml.geometry,
                    this.view.spatialReference
                  );
                  this.drawn_polygon_buffer_analytical = new Graphic({
                    geometry: new_coordinate,
                    symbol: {
                      type: 'simple-fill',
                      color: [128, 0, 128, 0.4],
                      style: 'solid',
                      outline: {
                        color: 'white',
                        width: 1,
                      },
                    },
                  });
                  this.view.graphics.add(
                    this.drawn_polygon_buffer_analytical
                  );
                  this.view.extent =
                    this.drawn_polygon_buffer_analytical.extent;
                });
              } else {
                this.toastService.show(
                  'Error',
                  'Uploaded KML is not Polygon.\n Please Upload Polygon KML',
                  'error'
                );
              }
            }
            else {

              this.toastService.show(
                'Error',
                'Please Upload Polygon KML With Only One Polygon',
                'error'
              );

            }


          }



        }

      }

      catch (error) {
        console.error('Error converting KMZ to GeoJSON:', error);
      }


    }
  }

  @ViewChild('proximityAnalysisCollapse', { static: true })
  proximityAnalysisCollapse: ElementRef;
  @ViewChild('proximityAnalysisBtn', { static: true })
  proximityAnalysisBtn: ElementRef;
  @ViewChild('bufferAnalysisCollapse', { static: true })
  bufferAnalysisCollapse: ElementRef;
  @ViewChild('bufferAnalysisBtn', { static: true })
  bufferAnalysisBtn: ElementRef;
  @ViewChild('queryBuilderCollapse', { static: true })
  queryBuilderCollapse: ElementRef;
  @ViewChild('queryBuilderBtn', { static: true }) queryBuilderBtn: ElementRef;
  @ViewChild('coordinateToSearchCollapse', { static: true })
  coordinateToSearchCollapse: ElementRef;
  @ViewChild('coordinateToSearchBtn', { static: true })
  coordinateToSearchBtn: ElementRef;
  @ViewChild('spatialAnalysisCollapse', { static: true })
  spatialAnalysisCollapse: ElementRef;
  @ViewChild('spatialAnalysisBtn', { static: true })
  spatialAnalysisBtn: ElementRef;
  @ViewChild('swipeToolsCollapse', { static: true })
  swipeToolsCollapse: ElementRef;
  @ViewChild('swipeToolsBtn', { static: true }) swipeToolsBtn: ElementRef;

  @ViewChild('landSearchCollapse', { static: true })
  landSearchCollapse: ElementRef;
  @ViewChild('landSearchBtn', { static: true }) landSearchBtn: ElementRef;
  @ViewChild('invToStringsConnBtn', { static: true }) invToStringsConnBtn: ElementRef;
  @ViewChild('invToStringsConnCollapse', { static: true }) invToStringsConnCollapse: ElementRef;
  @ViewChild('idtBtn', { static: true }) idtBtn: ElementRef;
  @ViewChild('idtCollapse', { static: true }) idtCollapse: ElementRef;

  @ViewChild('pssBtn', { static: true }) pssBtn: ElementRef;
  @ViewChild('pssCollapse', { static: true }) pssCollapse: ElementRef;

  @ViewChild('landInformationCollapse', { static: true })
  landInformationCollapse: ElementRef;
  @ViewChild('landInformationBtn', { static: true }) landInformationBtn: ElementRef;

  @ViewChild('assetSearchCollapse', { static: true })
  assetSearchCollapse: ElementRef;
  @ViewChild('assetSearchBtn', { static: true }) assetSearchBtn: ElementRef;


  isChildCollapseVisible(elementRef: ElementRef): boolean {
    const childCollapseElement = elementRef.nativeElement;
    return childCollapseElement.classList.contains('show'); // For collapse, 'show' indicates visibility
  }

  toggleChildCollapse(
    childCollapseRef: ElementRef,
    buttonRef: ElementRef
  ): [open: boolean, ele: any] {
    const childCollapseElement = childCollapseRef.nativeElement;
    const buttonElement = buttonRef.nativeElement;
    const bsChildCollapse =
      bootstrap.Collapse.getInstance(childCollapseElement) ||
      new bootstrap.Collapse(childCollapseElement, { toggle: false });
    const isChildCollapseVisible =
      this.isChildCollapseVisible(childCollapseRef);

    if (isChildCollapseVisible) {
      bsChildCollapse.hide();
    } else {
      this.collapseOtherChilds(childCollapseRef);
      bsChildCollapse.show();
    }

    // Update button style based on collapse visibility
    if (isChildCollapseVisible) {
      this.renderer.removeClass(buttonElement, 'btn-red-purple');
      this.renderer.removeClass(buttonElement, 'text-white');
      this.renderer.addClass(buttonElement, 'btn-outline-red-purple');
    } else {
      this.renderer.removeClass(buttonElement, 'btn-outline-red-purple');
      this.renderer.addClass(buttonElement, 'btn-red-purple');
      this.renderer.addClass(buttonElement, 'text-white');
    }

    // Return the current visibility state of the collapse
    return [!isChildCollapseVisible, childCollapseElement];
  }

  collapseOtherChilds(activeChildCollapseRef: ElementRef): void {
    const allChildCollapses = [
      {
        childCollapse: this.proximityAnalysisCollapse,
        method: 'toggleProximityAnalysisCollapse',
      },
      {
        childCollapse: this.bufferAnalysisCollapse,
        method: 'toggleBufferAnalysisCollapse',
      },
      {
        childCollapse: this.queryBuilderCollapse,
        method: 'toggleQueryBuilderCollapse',
      },
      {
        childCollapse: this.coordinateToSearchCollapse,
        method: 'toggleCoordinateToSearchCollapse',
      },
      {
        childCollapse: this.spatialAnalysisCollapse,
        method: 'toggleSpatialAnalysisCollapse',
      },
      {
        childCollapse: this.swipeToolsCollapse,
        method: 'toggleSwipeToolsCollapse',
      },
      {
        childCollapse: this.landSearchCollapse,
        method: 'toggleLandSearchCollapse',
      },
      {
        childCollapse: this.landInformationCollapse,
        method: 'toggleLandInformationCollapse',
      },
      {
        childCollapse: this.assetSearchCollapse,
        method: 'toggleAssetSearchCollapse',
      }
    ];

    allChildCollapses.forEach(({ childCollapse, method }) => {
      if (childCollapse !== activeChildCollapseRef) {
        const childCollapseElement = childCollapse.nativeElement;
        if (this.isChildCollapseVisible(childCollapse)) {
          this[method]();
        }
      }
    });
  }

  // Toggle proximityAnalysis collapse
  nearByForm: FormGroup;
  geoSearchForm: FormGroup;
  polygonBufferForm: FormGroup;
  async toggleProximityAnalysisCollapse(): Promise<void> {
    this.view.graphics.removeAll();
    const childCollapseToggled = await this.toggleChildCollapse(
      this.proximityAnalysisCollapse,
      this.proximityAnalysisBtn
    );
    if (childCollapseToggled[0]) {
      console.log('ProximityAnalysis Collapse Opened');
      this.nearByForm = this.fb.group({
        layer: ['', [Validators.required]],
        //location: ['', [Validators.required]],
        //area: [0.5],
        radius: ['', [Validators.required, Validators.max(500)]],
      });
      this.geoSearchForm = this.fb.group({
        sourceLayer: [''],
        sourceColumn: [''],
        sourceValue: [''],
        sourceResult: [''],
        targetLayer: [''],
        area: [0.5],
        radius: ['', Validators.required],
      });
      this.polygonBufferForm = this.fb.group({
        layer: ['', [Validators.required]],
        attachment: [''],
      });
    } else {
      console.log('ProximityAnalysis Collapse Closed');
    }
  }
  // Toggle Buffer Analysis collapse
  bufferAnalysisForm: FormGroup;
  async toggleBufferAnalysisCollapse(): Promise<void> {
    this.view.graphics.removeAll();
    const childCollapseToggled = await this.toggleChildCollapse(
      this.bufferAnalysisCollapse,
      this.bufferAnalysisBtn
    );
    if (childCollapseToggled[0]) {
      console.log('BufferAnalysis Collapse Opened');
      this.bufferAnalysisForm = this.fb.group({
        layer: ['', [Validators.required]],
        distance: ['', [Validators.max(300), Validators.required]],
        unit: [''],
        attachment: [''],
      });
      this.polygonBufferForm = this.fb.group({
        layer: ['', [Validators.required]],
      });
    } else {
      console.log('BufferAnalysis Collapse Closed');
    }
  }
  // Query Builder
  attributeForm: FormGroup;
  spatialForm: FormGroup;
  async toggleQueryBuilderCollapse(): Promise<void> {
    this.view.graphics.removeAll();
    const childCollapseToggled = await this.toggleChildCollapse(
      this.queryBuilderCollapse,
      this.queryBuilderBtn
    );
    if (childCollapseToggled[0]) {
      console.log('QueryBuilder Collapse Opened');
      this.attributeForm = this.fb.group({
        query_name: ['', [Validators.required]],
        layer: [''],
        attributes: this.fb.array([this.createAttributeGroup()]),
      });
      // Add at least one value input initially
      this.spatialForm = this.fb.group({
        query_name: [''],
        feature: [''],
        boundaryLayer: [''],
        spatialSelectionMethod: [''],
      });
    } else {
      console.log('QueryBuilder Collapse Closed');
    }
  }

  trackByIndex(index: number, item: any): any {
    return index; // Return index to uniquely identify each form group
  }

  // Create a group for Field Type, Logical Operator, and Value
  // createAttributeGroup() {
  //   return this.fb.group({
  //     fieldType: ['', Validators.required],
  //     logicalOperator: ['', Validators.required],
  //     value: ['', Validators.required]
  //   });
  // }

  createAttributeGroup() {
    return this.fb.group({
      fieldType: ['', Validators.required],
      dataType: [''], // <-- Add this to store the data type
      logicalOperator: ['', Validators.required],
      value: ['', Validators.required],
    });
  }

  // Get the attributes FormArray
  get attributes(): FormArray {
    return this.attributeForm.get('attributes') as FormArray;
  }

  // Add new attribute set (max 3)
  addAttribute() {
    if (this.attributes.length < 3) {
      this.attributes.push(this.createAttributeGroup());
    }
  }

  // Remove an attribute set
  removeAttribute(index: number) {
    if (this.attributes.length > 1) {
      this.attributes.removeAt(index);
    }
  }

  // Underground Utility Overlaps
  UnderGroundUtilityGeojsonData: any;
  async addundergroundUtilityOverlaps(): Promise<void> {
    var project_id: any = localStorage.getItem('project_id');
    if (parseInt(project_id) == 7) {
      this.UnderGroundUtilityGeojsonData = UnderGroundUtilityGeoJson_7;
    } else if (parseInt(project_id) == 199) {
      this.UnderGroundUtilityGeojsonData = UnderGroundUtilityGeoJson_199;
    }

    this.utility_layer_click = !this.utility_layer_click;
    console.log('UndergroundUtilityOverlaps Collapse Opened');
    this.autoCloseLayerPanel();
    if (this.utility_layer_click != false) {
      const [GeoJSONLayer] = await loadModules(['esri/layers/GeoJSONLayer']);
      const blob = new Blob([JSON.stringify(this.UnderGroundUtilityGeojsonData)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      this.utility_layer = new GeoJSONLayer({
        url: url,
      });

      this.utility_layer.renderer = {
        type: 'simple',
        symbol: {
          type: 'simple-fill',
          color: [255, 0, 0],
          outline: {
            color: 'black',
            width: 1,
          },
        },
      };

      this.map.add(this.utility_layer);
      this.updateLegend();
    } else {
      this.map.remove(this.utility_layer);
      this.updateLegend();
    }
  }

  //coordinate To Point
  coordinateToSearchForm: FormGroup;
  async toggleCoordinateToSearchCollapse(): Promise<void> {
    this.view.graphics.removeAll();
    const childCollapseToggled = await this.toggleChildCollapse(
      this.coordinateToSearchCollapse,
      this.coordinateToSearchBtn
    );
    if (childCollapseToggled[0]) {
      console.log('CoordinateToSearch Collapse Opened');
      this.coordinateToSearchForm = this.fb.group({
        attachment: [''],
        latitude: [''],
        longitude: [''],
        coordinateFormat: [''],
      });
    } else {
      console.log('CoordinateToSearch Collapse Closed');
    }
  }

  async draw_polyline_corridor_analysis() {
    const [Draw] = await loadModules(['esri/views/draw/Draw']);
    let draw = new Draw({
      view: this.view,
    });

    let action = draw.create('polyline');

    action.on('vertex-add', (evt) => {
      this.createPolylineGraphic(evt.vertices);
    });

    action.on('vertex-remove', (evt) => {
      this.createPolylineGraphic(evt.vertices);
    });

    action.on('cursor-update', (evt) => {
      this.createPolylineGraphic(evt.vertices);
    });

    action.on('draw-complete', (evt) => {
      this.createPolylineGraphic(evt.vertices);
      this.create_buffer_around_line();
      //draw.deactivate();
    });
  }

  bufferedGraphicCorridorAnalysis_arr: any[] = [];
  LinebufferedGraphicCorridor: any;

  async create_buffer_around_line() {
    const [
      Graphic,
      BufferParameters,
      geometryService,
      ProjectParameters,
      webMercatorUtils,
    ] = await loadModules([
      'esri/Graphic',
      'esri/rest/support/BufferParameters',
      'esri/rest/geometryService',
      'esri/rest/support/ProjectParameters',
      'esri/geometry/support/webMercatorUtils',
    ]);

    this.bufferedGraphicCorridorAnalysis_arr = [];
    var bufferDistance = this.bufferAnalysisForm.controls?.['distance'].value;
    var unitBuffer = this.bufferAnalysisForm.controls?.['unit'].value;

    var paramsIntersection;
    if (this.drawn_polyline_corridor_analysis != undefined) {
      paramsIntersection = new ProjectParameters({
        geometries: [this.drawn_polyline_corridor_analysis.geometry],
        outSpatialReference: { wkid: 3857 },
        transformation: null,
      });

      const url = 'https://gatishaktiadani-agel.adani.com/server/rest/services/Utilities/Geometry/GeometryServer';

      geometryService
        .project(url, paramsIntersection)
        .then((projectedGeometries) => {
          const bufferParams = new BufferParameters({
            geometries: projectedGeometries,
            distances: [bufferDistance],
            unit: 'meters',
          });

          geometryService
            .buffer(url, bufferParams)
            .then((bufferedGeometries) => {
              bufferedGeometries.forEach((bufferedGeometry) => {
                this.LinebufferedGraphicCorridor = new Graphic({
                  geometry: bufferedGeometry,
                  symbol: {
                    type: 'simple-line',
                    color: 'blue',
                    width: 2,
                  },
                });
                this.view.graphics.add(this.LinebufferedGraphicCorridor);
                this.bufferedGraphicCorridorAnalysis_arr.push(
                  this.LinebufferedGraphicCorridor
                );
              });
            })
            .catch(function (error) {
              console.error('Error creating buffer: ', error);
            });
        });

    } else {

      var name_arr: any = this.bufferAnalysisForm.controls?.['attachment'].value[0].name.split('.');

      if (name_arr[name_arr.length - 1] == 'kml') {

        var form_data = new FormData();
        form_data.append(
          'file',
          this.bufferAnalysisForm.controls?.['attachment'].value[0]
        );
        form_data.append('foldername', 'kml');

        const data = await this.projectPlanService
          .upload_file_external(form_data)
          .toPromise();

        //await this.projectPlanService.upload_file(form_data).subscribe(async (data: any) => {
        if (data.responseCode === 200) {
          //await fetch('https://apagri.infinium.management/temp/bhagal.kml')
          await fetch(
            environment.externalServiceUrl +
            '/getfile/kml/' +
            this.bufferAnalysisForm.controls?.['attachment'].value[0].name
          )
            .then(async (response) => response.text())
            .then((kmlText) => {
              var geoJson = toGeoJSON.kml(
                new DOMParser().parseFromString(kmlText, 'text/xml')
              );

              if (geoJson.features.length == 1) {
                if (geoJson.features[0].geometry.type == 'LineString') {
                  var path_arr = [];

                  path_arr[0] = geoJson.features[0].geometry.coordinates;
                  geoJson.features.forEach((feature) => {
                    let polyline = {
                      type: 'polyline',
                      paths: path_arr,
                      spatialReference: { wkid: 4326 },
                    };

                    var uploaded_kml = new Graphic({
                      geometry: polyline,
                    });

                    var new_coordinate = webMercatorUtils.project(
                      uploaded_kml.geometry,
                      this.view.spatialReference
                    );

                    this.uploaded_polyline_corridor_analysis = new Graphic({
                      geometry: new_coordinate,
                      symbol: {
                        type: 'simple-line',
                        color: [4, 90, 141],
                        width: 2,
                        cap: 'round',
                        join: 'round',
                      },
                    });
                    this.view.graphics.add(
                      this.uploaded_polyline_corridor_analysis
                    );
                    this.view.extent =
                      this.uploaded_polyline_corridor_analysis.extent;
                  });
                } else {
                  this.toastService.show(
                    'Error',
                    'Uploaded KML is not PolyLine.\n Please Upload PolyLine KML',
                    'error'
                  );
                }
              } else {
                this.toastService.show(
                  'Error',
                  'Uploaded KML contain Multiple Feature.\n Please Upload KML with one Feature',
                  'error'
                );
              }
            })
            .catch((err) => console.error(err));
        }

        //});

        paramsIntersection = new ProjectParameters({
          geometries: [this.uploaded_polyline_corridor_analysis.geometry],
          outSpatialReference: { wkid: 3857 },
          transformation: null,
        });

        const url =
          'https://gatishaktiadani-agel.adani.com/server/rest/services/Utilities/Geometry/GeometryServer';

        geometryService
          .project(url, paramsIntersection)
          .then((projectedGeometries) => {
            const bufferParams = new BufferParameters({
              geometries: projectedGeometries,
              distances: [bufferDistance],
              unit: 'meters',
            });

            geometryService
              .buffer(url, bufferParams)
              .then((bufferedGeometries) => {
                bufferedGeometries.forEach((bufferedGeometry) => {
                  this.LinebufferedGraphicCorridor = new Graphic({
                    geometry: bufferedGeometry,
                    symbol: {
                      type: 'simple-line',
                      color: 'blue',
                      width: 2,
                    },
                  });
                  this.view.graphics.add(this.LinebufferedGraphicCorridor);
                  this.bufferedGraphicCorridorAnalysis_arr.push(
                    this.LinebufferedGraphicCorridor
                  );
                });
              })
              .catch(function (error) {
                console.error('Error creating buffer: ', error);
              });
          });

      }

      else if (name_arr[name_arr.length - 1] == 'kmz') {

        try {

          const reader = new FileReader();
          reader.readAsArrayBuffer(
            this.bufferAnalysisForm.controls?.['attachment'].value[0]
          );

          reader.onload = async (e: any) => {
            const data = e.target.result;
            const zip = await JSZip.loadAsync(data);
            let kmlFile = null;
            zip.forEach((relativePath, zipEntry) => {
              if (relativePath.endsWith('.kml')) {
                kmlFile = zipEntry;
              }
            });


            if (kmlFile) {

              const kmlContent = await kmlFile.async('text');
              const parser = new DOMParser();
              const kmlDoc = parser.parseFromString(kmlContent, 'text/xml');
              const geoJson: any = toGeoJSON.kml(kmlDoc);


              if (geoJson.features.length == 1) {
                if (geoJson.features[0].geometry.type == 'LineString') {
                  var path_arr = [];

                  path_arr[0] = geoJson.features[0].geometry.coordinates;
                  geoJson.features.forEach((feature) => {
                    let polyline = {
                      type: 'polyline',
                      paths: path_arr,
                      spatialReference: { wkid: 4326 },
                    };

                    var uploaded_kml = new Graphic({
                      geometry: polyline,
                    });

                    var new_coordinate = webMercatorUtils.project(
                      uploaded_kml.geometry,
                      this.view.spatialReference
                    );

                    this.uploaded_polyline_corridor_analysis = new Graphic({
                      geometry: new_coordinate,
                      symbol: {
                        type: 'simple-line',
                        color: [4, 90, 141],
                        width: 2,
                        cap: 'round',
                        join: 'round',
                      },
                    });
                    this.view.graphics.add(
                      this.uploaded_polyline_corridor_analysis
                    );
                    this.view.extent =
                      this.uploaded_polyline_corridor_analysis.extent;
                  });
                } else {
                  this.toastService.show(
                    'Error',
                    'Uploaded KML is not PolyLine.\n Please Upload PolyLine KML',
                    'error'
                  );
                }
              } else {
                this.toastService.show(
                  'Error',
                  'Uploaded KML contain Multiple Feature.\n Please Upload KML with one Feature',
                  'error'
                );
              }
            }

            paramsIntersection = new ProjectParameters({
              geometries: [this.uploaded_polyline_corridor_analysis.geometry],
              outSpatialReference: { wkid: 3857 },
              transformation: null,
            });

            const url =
              'https://gatishaktiadani-agel.adani.com/server/rest/services/Utilities/Geometry/GeometryServer';

            geometryService
              .project(url, paramsIntersection)
              .then((projectedGeometries) => {
                const bufferParams = new BufferParameters({
                  geometries: projectedGeometries,
                  distances: [bufferDistance],
                  unit: 'meters',
                });

                geometryService
                  .buffer(url, bufferParams)
                  .then((bufferedGeometries) => {
                    bufferedGeometries.forEach((bufferedGeometry) => {
                      this.LinebufferedGraphicCorridor = new Graphic({
                        geometry: bufferedGeometry,
                        symbol: {
                          type: 'simple-line',
                          color: 'blue',
                          width: 2,
                        },
                      });
                      this.view.graphics.add(this.LinebufferedGraphicCorridor);
                      this.bufferedGraphicCorridorAnalysis_arr.push(
                        this.LinebufferedGraphicCorridor
                      );
                    });
                  })
                  .catch(function (error) {
                    console.error('Error creating buffer: ', error);
                  });
              });

          }

        } catch (error) {
          console.log(error);
        }

      }
    }
    //const url = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Utilities/Geometry/GeometryServer";
  }

  CorridorIntersectFeature_arr: any[] = [];
  intersectedCorridorSearchedFeature_arr: any[] = [];

  clear_corridor_data() {
    for (
      var i = 0;
      i < this.intersectedCorridorSearchedFeature_arr.length;
      i++
    ) {
      this.view.graphics.remove(this.intersectedCorridorSearchedFeature_arr[i]);
    }

    if (this.corridor_attachment) {
      this.corridor_attachment.clearFiles();
    }
    this.view.graphics.remove(this.LinebufferedGraphicCorridor);
    this.view.graphics.remove(this.drawn_polyline_corridor_analysis);
    this.view.graphics.remove(this.uploaded_polyline_corridor_analysis);
    if (this.bufferAnalysisForm != undefined) {
      this.bufferAnalysisForm.reset();
      this.bufferAnalysisForm.controls?.['attachment'].setValue('');
    }

    this.drawn_polyline_corridor_analysis = undefined;
    this.uploaded_polyline_corridor_analysis = undefined;
  }

  uploaded_polyline_corridor_analysis: any;
  gis_layer_id_arr_by_module: any[] = [];

  async get_corridor_analysis_data() {
    const [
      geometryEngine,
      Graphic,
      FeatureLayer,
      geometryService,
      ProjectParameters,
      webMercatorUtils,
      MapImageLayer,
    ] = await loadModules([
      'esri/geometry/geometryEngine',
      'esri/Graphic',
      'esri/layers/FeatureLayer',
      'esri/rest/geometryService',
      'esri/rest/support/ProjectParameters',
      'esri/geometry/support/webMercatorUtils',
      'esri/layers/MapImageLayer',
    ]);

    // const bhagalpurtest = new FeatureLayer({
    //   url: "https://map.bhagalpursmartcity.co.in/server/rest/services/bscl_basemap_service_v1/MapServer/6",
    //   //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(this.bufferAnalysisForm.controls?.['layer'].value.split("-")[1]),
    //   outFields: ["*"]
    // });

    // await bhagalpurtest.load();
    // this.map?.add(bhagalpurtest);

    for (var i = 0; i < this.intersectedCorridorSearchedFeature_arr.length; i++) {
      this.view.graphics.remove(this.intersectedCorridorSearchedFeature_arr[i]);
    }

    this.CorridorIntersectFeature_arr = [];
    this.intersectedCorridorSearchedFeature_arr = [];

    // const corridorLayer = new FeatureLayer({
    //   url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
    //   //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(this.bufferAnalysisForm.controls?.['layer'].value.split("-")[1]),
    //   outFields: ["*"]
    // });

    // const corridorLayer = new MapImageLayer({
    //   url: "https://map.bhagalpursmartcity.co.in/server/rest/services/bscl_basemap_service_v1/MapServer",
    //   sublayers: [
    //   {
    //     id: 6,
    //     visible: false
    //   },
    //   {
    //     id: 28,
    //     visible: true
    //   },
    //   {
    //     id: 8,
    //     visible: true
    //   }]
    // });

    const corridorLayer = new MapImageLayer({
      url: this.projectPlanService.getCurrentProjectServiceUrl(),
      sublayers: this.gis_layer_id_arr_by_module,
    });

    await corridorLayer.load();

    if (this.drawn_polyline_corridor_analysis != undefined) {
      // const query = corridorLayer.createQuery();
      // query.geometry = this.drawn_polyline_corridor_analysis.geometry;
      // query.spatialRelationship = "intersects";
      // query.returnGeometry = true;
      // corridorLayer.queryFeatures(query)
      //   .then((response) => {
      //     response.features.forEach((feature: any) => {

      //       if (feature) {
      //         this.highlight_intersected_geometry(feature, 'corridor_analysis');
      //       }
      //     });
      //   });
      // const query = corridorLayer.createQuery();
      // query.geometry = this.LinebufferedGraphicCorridor.geometry;
      // query.spatialRelationship = "intersects";
      // query.returnGeometry = true;
      // corridorLayer.queryFeatures(query)
      //   .then((response) => {
      //     response.features.forEach((feature: any) => {

      //       if (feature) {
      //         this.highlight_intersected_geometry(feature, 'corridor_analysis');
      //       }
      //     });
      //   });

      for (var i = 0; i < corridorLayer.sublayers.length; i++) {
        //var sublayer = corridorLayer.findSublayerById(corridorLayer.sublayers.items[i].id);

        if (
          corridorLayer.sublayers.items[i].id != 63 &&
          corridorLayer.sublayers.items[i].id != 144
        ) {
          var sublayer = new FeatureLayer({
            // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
            url:
              this.projectPlanService.getCurrentProjectServiceUrl() +
              parseInt(corridorLayer.sublayers.items[i].id),
            outFields: ['*'],
          });
        }

        const query = sublayer.createQuery();
        query.geometry = this.LinebufferedGraphicCorridor.geometry;
        query.spatialRelationship = 'intersects';
        query.returnGeometry = true;
        await sublayer.queryFeatures(query).then(async (response) => {
          console.log(response.features.length);
          response.features.forEach((feature: any) => {
            // if (feature) {
            //   this.highlight_intersected_geometry(feature, 'corridor_analysis');
            // }
            var spatialFeature;
            if (feature.geometry.type === 'polygon') {
              spatialFeature = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-fill',
                  color: [0, 255, 255, 0.5],
                  style: 'solid',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
              this.view.graphics.add(spatialFeature);
              this.intersectedCorridorSearchedFeature_arr.push(spatialFeature);
            } else if (feature.geometry.type === 'polyline') {
              spatialFeature = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-line',
                  color: [255, 255, 0],
                  width: 2,
                },
                attributes: feature.attributes,
              });
              this.view.graphics.add(spatialFeature);
              this.intersectedCorridorSearchedFeature_arr.push(spatialFeature);
            } else if (feature.geometry.type === 'point') {
              spatialFeature = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-marker',
                  color: 'green',
                  size: '8px',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
              this.view.graphics.add(spatialFeature);
              this.intersectedCorridorSearchedFeature_arr.push(spatialFeature);
            }
          });
        });
      }

      this.showFeatureTableContainer(
        '14-1',
        1,
        'Corridor Analysis - ' + 'Intersected Feature',
        '',
        this.intersectedCorridorSearchedFeature_arr,
        true
      );
    } else if (
      this.bufferAnalysisForm.controls?.['attachment'].value != '' &&
      this.bufferAnalysisForm.controls?.['attachment'].value != null
    ) {
      // const query = corridorLayer.createQuery();
      // query.geometry = this.uploaded_polyline_corridor_analysis.geometry;
      // query.spatialRelationship = "intersects";
      // query.returnGeometry = true;
      // corridorLayer.queryFeatures(query)
      //   .then((response) => {
      //     response.features.forEach((feature: any) => {

      //       if (feature) {
      //         this.highlight_intersected_geometry(feature, 'corridor_analysis');
      //       }
      //     });
      //   });
      for (var i = 0; i < corridorLayer.sublayers.length; i++) {
        //var sublayer = corridorLayer.findSublayerById(corridorLayer.sublayers.items[i].id);

        var sublayer = new FeatureLayer({
          // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
          url:
            this.projectPlanService.getCurrentProjectServiceUrl() +
            parseInt(corridorLayer.sublayers.items[i].id),
          outFields: ['*'],
        });

        const query = sublayer.createQuery();
        query.geometry = this.LinebufferedGraphicCorridor.geometry;
        query.spatialRelationship = 'intersects';
        query.returnGeometry = true;
        await sublayer.queryFeatures(query).then(async (response) => {
          console.log(response.features.length);
          response.features.forEach((feature: any) => {
            // if (feature) {
            //   this.highlight_intersected_geometry(feature, 'corridor_analysis');
            // }
            var spatialFeature;
            if (feature.geometry.type === 'polygon') {
              spatialFeature = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-fill',
                  color: [0, 255, 255, 0.5],
                  style: 'solid',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
              this.view.graphics.add(spatialFeature);
              this.intersectedCorridorSearchedFeature_arr.push(spatialFeature);
            } else if (feature.geometry.type === 'polyline') {
              spatialFeature = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-line',
                  color: [255, 255, 0],
                  width: 2,
                },
                attributes: feature.attributes,
              });
              this.view.graphics.add(spatialFeature);
              this.intersectedCorridorSearchedFeature_arr.push(spatialFeature);
            } else if (feature.geometry.type === 'point') {
              spatialFeature = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-marker',
                  color: 'green',
                  size: '8px',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
              this.view.graphics.add(spatialFeature);
              this.intersectedCorridorSearchedFeature_arr.push(spatialFeature);
            }
          });
        });
      }
      this.showFeatureTableContainer(
        '14-1',
        1,
        'Corridor Analysis - ' + 'Intersected Feature',
        '',
        this.intersectedCorridorSearchedFeature_arr,
        true
      );
    }
  }

  async showBuffer(bufferedGeometries) {
    const [
      Graphic,
      BufferParameters,
      GeometryService,
      esriConfig,
      normalizeUtils,
      SimpleFillSymbol,
      SimpleLineSymbol,
      Color,
      array,
    ] = await loadModules([
      'esri/Graphic',
      'esri/rest/support/BufferParameters',
      'esri/tasks/GeometryService',
      'esri/config',
      'esri/geometry/normalizeUtils',
      'esri/symbols/SimpleFillSymbol',
      'esri/symbols/SimpleLineSymbol',
      'esri/Color',
      'dojo/_base/array',
    ]);

    var symbol = new SimpleFillSymbol(
      SimpleFillSymbol.STYLE_SOLID,
      new SimpleLineSymbol(
        SimpleLineSymbol.STYLE_SOLID,
        new Color([255, 0, 0, 0.65]),
        2
      ),
      new Color([255, 0, 0, 0.35])
    );

    array.forEach(bufferedGeometries, function (geometry) {
      var graphic = new Graphic(geometry, symbol);
      this.map.graphics.add(graphic);
    });
  }

  drawn_polyline_corridor_analysis: any;
  async createPolylineGraphic(vertices) {
    const [Graphic] = await loadModules(['esri/Graphic']);

    this.view.graphics.removeAll();
    let polyline = {
      type: 'polyline',
      paths: vertices,
      spatialReference: this.view.spatialReference,
    };

    this.drawn_polyline_corridor_analysis = new Graphic({
      geometry: polyline,
      symbol: {
        type: 'simple-line',
        color: [4, 90, 141],
        width: 2,
        cap: 'round',
        join: 'round',
      },
    });
    this.view.graphics.add(this.drawn_polyline_corridor_analysis);
  }

  //Spatial Analysis
  spatialAnalysisForm: FormGroup;
  spatialAnalysisLayers: any[] = [];

  async toggleSpatialAnalysisCollapse(): Promise<void> {
    this.view.graphics.removeAll();
    var project_id: any = localStorage.getItem('project_id');
    if (parseInt(project_id) == 7) {
      this.spatialAnalysisLayers.push({ "name": "Revenue Boundary", "value": 151 }, { "name": "CRZ Category", "value": 149 }, { "name": "Master Plan Zoning", "value": 157 });
    } else if (parseInt(project_id) == 199) {
      this.spatialAnalysisLayers.push({ "name": "Revenue Records", "value": 44 }, { "name": "CRZ Category", "value": 42 }, { "name": "Master Plan Zoning", "value": 6 });
    } else if (parseInt(project_id) == 224) {
      this.spatialAnalysisLayers.push({ "name": "Revenue Land Records", "value": 50 }, { "name": "Outside Planning Boundaries", "value": 49 }, { "name": "Block Boundaries", "value": 45 }, { "name": "Proposed Phasing", "value": 47 }, { "name": "Transmission Line Corridors", "value": 27 });
    }

    const childCollapseToggled = await this.toggleChildCollapse(
      this.spatialAnalysisCollapse,
      this.spatialAnalysisBtn
    );
    if (childCollapseToggled[0]) {
      console.log('SpatialAnalysis Collapse Opened');
      this.spatialAnalysisForm = this.fb.group({
        attachment: [null],
        layer: ['', Validators.required],
        area_unit: ['acres', Validators.required],
      });
    } else {
      console.log('SpatialAnalysis Collapse Closed');
    }
  }
  async toggleSwipeToolsCollapse(): Promise<void> {
    this.view.graphics.removeAll();
    const childCollapseToggled = await this.toggleChildCollapse(
      this.swipeToolsCollapse,
      this.swipeToolsBtn
    );
    if (childCollapseToggled[0]) {
      this.swipeTool('menu');
    } else {
      this.close_swipe_tool();
      console.log('SpatialAnalysis Collapse Closed');
    }
  }

  landSearchForm: FormGroup;
  async toggleLandSearchCollapse(): Promise<void> {
    this.getFormValuesForRevenueLandSearch('village');
    this.getFormValuesForRevenueLandSearch('procurement_status');
    this.getFormValuesForRevenueLandSearch('holding_status');
    this.getFormValuesForRevenueLandSearch('revenue_no');

    this.view.graphics.removeAll();
    var project_id: any = localStorage.getItem('project_id');
    //if (parseInt(project_id) == 7) {
    const childCollapseToggled = await this.toggleChildCollapse(
      this.landSearchCollapse,
      this.landSearchBtn
    );
    if (childCollapseToggled[0]) {
      this.landSearchForm = this.fb.group({
        village: [''], // Validators.required
        procurement_status: [''], // Validators.required
        holding_status: [''], // Validators.required
        revenue_no: ['']
      });
    } else {
      this.remove_att_table("17-1");
      console.log('Land Search Collapse Closed');
    }
    //}
  }

  // async toggleInvToStringsCollapse(): Promise<void> {

  //   this.view.graphics.removeAll();
  //   var project_id: any = localStorage.getItem('project_id');
  //   const childCollapseToggled = await this.toggleChildCollapse(
  //     this.invToStringsConnCollapse,
  //     this.invToStringsConnBtn
  //   );
  //   if (childCollapseToggled[0]) {
  //     console.log('Inverter to Strings Connections Collapse Open');
  //   } else {
  //     console.log('Inverter to Strings Connections Collapse Closed');
  //   }
  //   //}
  // }

  landInformationForm: FormGroup;
  async toggleLandInformationCollapse(): Promise<void> {
    this.getFormValuesForMasterPlanningZoning('classification');
    this.getFormValuesForMasterPlanningZoning('sub_classification');
    this.getFormValuesForMasterPlanningZoning('development_status');
    this.getFormValuesForMasterPlanningZoning('phasing');

    this.view.graphics.removeAll();
    var project_id: any = localStorage.getItem('project_id');
    //if (parseInt(project_id) == 7) {
    const childCollapseToggled = await this.toggleChildCollapse(
      this.landInformationCollapse,
      this.landInformationBtn
    );
    if (childCollapseToggled[0]) {
      this.landInformationForm = this.fb.group({
        classification: [''], //Validators.required
        sub_classification: [''], //Validators.required
        development: [''], //Validators.required
        phasing: [''] //Validators.required
      });
    } else {
      this.remove_att_table("16-1");
      console.log('Land Information Collapse Closed');
    }
    //}
  }
  featureAssetForm: FormGroup;
  async toggleAssetSearchCollapse(): Promise<void> {
    const childCollapseToggled = await this.toggleChildCollapse(
      this.assetSearchCollapse,
      this.assetSearchBtn,
    );
    const selectedLayerId =
      this.featureAssetForm?.controls?.['layer_type']?.value;
    if (childCollapseToggled[0]) {
      this.featureAssetForm = this.fb.group({
        layer_type: [''], //Validators.required
        plot_no: [''], //Validators.required
        block_no: [''], //Validators.required
        assets: [''], //Validators.required
      });
      const plotNoControl = this.featureAssetForm.get('plot_no');
      plotNoControl?.disabled
        ? plotNoControl.enable()
        : plotNoControl?.disable();
      const blockNoControl = this.featureAssetForm.get('block_no');
      blockNoControl?.disabled
        ? blockNoControl.enable()
        : blockNoControl?.disable();
      const assetsControl = this.featureAssetForm.get('assets');
      assetsControl?.disabled
        ? assetsControl.enable()
        : assetsControl?.disable();
    } else {
      if (this.privious_selected_layer) {
        this.remove_att_table(
          this.attributeTable[this.privious_selected_layer].tableId,
        );
      }
      if (this.search_asset_feature_graphics?.length > 0) {
        this.search_asset_feature_graphics.forEach((g) =>
          this.view.graphics.remove(g),
        );
      }
      if (this.isElementVisible(this.information)) this.toggleInformation();
    }
  }
  onLayerTypeChange(event: any): void {
    if (this.privious_selected_layer) {
      this.remove_att_table(
        this.attributeTable[this.privious_selected_layer].tableId,
      );
    }
    if (this.search_asset_feature_graphics?.length > 0) {
      this.search_asset_feature_graphics.forEach((g) =>
        this.view.graphics.remove(g),
      );
    }
    if (this.isElementVisible(this.information)) this.toggleInformation();
    const selectedLayerId = event.target.value;
    this.privious_selected_layer = selectedLayerId;
    this.assetSearchBlockOption = [];
    this.assetSearchAssetOptions = [];
    let query = `${selectedLayerId}/query`;
    let params: HttpParams;
    //condition base on layer gis id
    switch (selectedLayerId) {
      case '2': {

        const plotNoControl = this.featureAssetForm.get('plot_no');
        plotNoControl.reset();
        //const blockNoControl = this.featureAssetForm.get('block_no');
        const assetsControl = this.featureAssetForm.get('assets');
        assetsControl.reset();
        plotNoControl.enable();
        //blockNoControl.enable();
        assetsControl.enable();
        this.hideBlockOptions = true;
        break;
      }
      case '0':
      case '18':
      case '23':
      case '28':
      case '42': {
        // Common logic for fetching block numbers
        params = new HttpParams()
          .set('f', 'json')
          .set('where', '1=1')
          .set('outFields', 'Block_No')
          .set('returnGeometry', 'false')
          .set('groupByFieldsForStatistics', 'Block_No');

        this.khavdaPlanService.getLayerAttributes(query, params).subscribe(
          (features: any[]) => {

            if (!features || features.length === 0) return;

            features.forEach((feature: any) => {
              const blockNo = feature.attributes?.Block_No;
              if (!blockNo) return;

              // Prevent duplicates
              const exists = this.assetSearchBlockOption.some(
                (opt) => opt.value === blockNo
              );

              if (exists) return;

              let displayName = '';

              if (blockNo.startsWith('PSS-')) {
                displayName = blockNo;
              } else if (blockNo.includes('_BL')) {
                const numberPart = blockNo.split('_BL')[1] || '';
                displayName = `Block-${numberPart}`;
              } else {
                displayName = blockNo;
              }

              this.assetSearchBlockOption.push({
                name: displayName,
                value: blockNo,
              });
            });

            // -------------------------------------------------------
            // ✅ SORT HERE (numeric sort: Block-01, Block-02, Block-17)
            // -------------------------------------------------------
            this.assetSearchBlockOption.sort((a, b) => {
              const numA = this.khavdaPlanService.extractNumber(a.name);
              const numB = this.khavdaPlanService.extractNumber(b.name);
              return numA - numB;
            });

          },
          (error: any) => {
            console.error('Error fetching total project area:', error);
          }
        );
        // Enable form controls depending on layerId
        // No specific logic for 0
        const plotNoControl = this.featureAssetForm.get('plot_no');
        plotNoControl.reset();
        plotNoControl.enable();
        this.hideBlockOptions = false;
        this.disabledAssetSearchSeachBtn = true;
        const blockNoControl = this.featureAssetForm.get('block_no');
        const assetsControl = this.featureAssetForm.get('assets');
        blockNoControl.reset();
        assetsControl.reset();
        blockNoControl.disable();
        assetsControl.disable();
        if (selectedLayerId == 18 || selectedLayerId == 28) {
        } else {
        }

        break;
      }
      default:
        console.warn('Unhandled layer ID:', selectedLayerId);
        const plotNoControl = this.featureAssetForm.get('plot_no');
        plotNoControl?.disabled ? plotNoControl.enable() : plotNoControl?.disable();
        const blockNoControl = this.featureAssetForm.get('block_no');
        blockNoControl?.disabled ? blockNoControl.enable() : blockNoControl?.disable();
        const assetsControl = this.featureAssetForm.get('assets');
        assetsControl?.disabled ? assetsControl.enable() : assetsControl?.disable();
        this.disabledAssetSearchSeachBtn = true;
        break;
    }
  }
  async onPlotNoChange(event: any): Promise<void> {
    const selectedLayerId =
      this.featureAssetForm.controls?.['layer_type'].value;
    if (selectedLayerId) {
      this.remove_att_table(this.attributeTable[selectedLayerId].tableId);
    }
    if (this.search_asset_feature_graphics?.length > 0) {
      this.search_asset_feature_graphics.forEach((g) =>
        this.view.graphics.remove(g),
      );
    }
    // Load block in the currently selected plot
    let p = event.target?.value;
    const query = `${selectedLayerId}/query`;
    let params = new HttpParams()
      .set('where', `Plot_No = '${p}'`) // Filter to selected plot
      .set('outFields', 'Block_No') // include fields we need
      .set('returnGeometry', 'false')
      .set('f', 'json')
      .set('groupByFieldsForStatistics', 'Block_No');
    this.khavdaPlanService
      .getLayerAttributes(query, params)
      .subscribe((features: Array<{ attributes: { Block_No: string } }>) => {
        let blocks = Array.from(
          new Set(features.map((x) => x.attributes.Block_No)),
        ).sort();
        console.log(blocks);
        this.assetSearchBlockOption = blocks.map((x) => {
          let displayName = '';
          if (x.startsWith('PSS-')) {
            displayName = x;
          } else if (x.includes('_BL')) {
            const numberPart = x.split('_BL')[1] || '';
            displayName = `Block-${numberPart}`;
          } else {
            displayName = x;
          }
          return {
            name: displayName,
            value: x,
          };
        });
      });

    if (this.isElementVisible(this.information)) this.toggleInformation();
    if (selectedLayerId == 18 || selectedLayerId == 28) {
      this.disabledAssetSearchSeachBtn = false;
      const blockNoControl = this.featureAssetForm.get('block_no');
      const assetsControl = this.featureAssetForm.get('assets');
      blockNoControl.reset();
      assetsControl.reset();
      blockNoControl.enable();
      assetsControl.enable();
    }
    if (selectedLayerId == 2) {
      this.disabledAssetSearchSeachBtn = true;
      const query = `${selectedLayerId}/query`;
      let params = new HttpParams()
        .set('where', `Plot_No = 'A5'`)
        .set('outFields', 'OBJECTID,Plot_No,WTG_Code')
        .set('returnGeometry', 'false')
        .set('f', 'json');

      this.assetSearchAssetOptions = [];
      this.hasAssetSearchAssetOptions = false;

      this.khavdaPlanService.getLayerAttributes(query, params).subscribe(
        (features: any[]) => {
          if (!features || features.length === 0) return;

          features.forEach((feature: any) => {
            const objectId = feature.attributes?.OBJECTID;
            const wtgCode = feature.attributes?.WTG_Code;

            if (!objectId) return;

            const exists = this.assetSearchAssetOptions.some(
              (opt) => opt.value === objectId,
            );
            if (exists) return;

            this.assetSearchAssetOptions.push({
              name: wtgCode ?? String(objectId),
              value: objectId,
            });
          });

          if (this.assetSearchAssetOptions.length > 0) {
            this.hasAssetSearchAssetOptions = true;
          }
        },
        (error: any) => {
          console.error('Error fetching assets for Plot A5:', error);
        },
      );
    }
    const blockNoControl = this.featureAssetForm.get('block_no');
    blockNoControl.reset();
    blockNoControl.enable();
  }
  async onBlockNoChange(event: any): Promise<void> {
    this.assetSearchAssetOptions = [];
    const selectedLayerId =
      this.featureAssetForm.controls?.['layer_type'].value;
    const selectedBlockNo = event.target.value;
    if (
      selectedLayerId == 42 ||
      selectedLayerId == 0 ||
      selectedLayerId == 23
    ) {
      this.disabledAssetSearchSeachBtn = true;
    } else {
      this.disabledAssetSearchSeachBtn = false;
    }
    let query = `${selectedLayerId}/query`;
    let params: HttpParams;
    if (selectedLayerId) {
      this.remove_att_table(this.attributeTable[selectedLayerId].tableId);
    }
    if (this.search_asset_feature_graphics?.length > 0) {
      this.search_asset_feature_graphics.forEach((g) =>
        this.view.graphics.remove(g),
      );
    }
    if (this.isElementVisible(this.information)) this.toggleInformation();
    const assetsControl = this.featureAssetForm.get('assets');
    assetsControl.reset();
    assetsControl.enable();
    //condition base on layer gis id
    if (this.assetFieldMap[selectedLayerId]) {

      const { field, outFields } = this.assetFieldMap[selectedLayerId];

      const params = new HttpParams()
        .set('where', `Block_No = '${selectedBlockNo}'`)
        .set('outFields', outFields)
        .set('returnGeometry', 'false')
        .set('f', 'json');

      this.assetSearchAssetOptions = [];

      this.khavdaPlanService.getLayerAttributes(query, params).subscribe(
        (features: any[]) => {
          if (!features || features.length === 0) return;

          features.forEach((feature: any) => {
            const fieldValue = feature.attributes?.[field];
            const objectId = feature.attributes?.OBJECTID;

            if (!objectId) return;

            this.assetSearchAssetOptions.push({
              name: fieldValue ?? objectId, // fallback
              value: objectId,
            });
          });

          this.hasAssetSearchAssetOptions = this.assetSearchAssetOptions.length > 0;
        },
        (error: any) => {
          console.error("Error fetching data:", error);
        }
      );
    }

  }
  async onAssetChange(event: any): Promise<void> {
    if (this.privious_selected_layer) {
      this.remove_att_table(
        this.attributeTable[this.privious_selected_layer].tableId,
      );
    }
    if (this.search_asset_feature_graphics?.length > 0) {
      this.search_asset_feature_graphics.forEach((g) =>
        this.view.graphics.remove(g),
      );
    }
    if (this.isElementVisible(this.information)) this.toggleInformation();
    this.disabledAssetSearchSeachBtn = false;
  }
  async searchFeatureAsset(): Promise<void> {
    // -------------------------------
    // 1) REMOVE OLD GRAPHICS
    // -------------------------------
    if (this.search_asset_feature_graphics?.length > 0) {
      this.search_asset_feature_graphics.forEach((g) =>
        this.view.graphics.remove(g),
      );
    }
    this.search_asset_feature_graphics = [];
    this.info_value_of_layer = [];

    const selectedLayerId: string =
      this.featureAssetForm.controls?.['layer_type'].value;
    const selectedAsset: string =
      this.featureAssetForm.controls?.['assets'].value;
    const selectedBlockNo: string =
      this.featureAssetForm.controls?.['block_no'].value;
    const selectedPlotNo: string =
      this.featureAssetForm.controls['plot_no'].value;

    // console.log(this.featureAssetForm.controls);

    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);

    // Asset search querying
    let assetSearchQuery = '1=1';

    if (selectedAsset) {
      assetSearchQuery = `OBJECTID = ${selectedAsset}`;
    } else if (selectedBlockNo) {
      assetSearchQuery = `Block_No = '${selectedBlockNo}'`;
    } else if (selectedPlotNo) {
      let plotNum = selectedPlotNo.charAt(selectedPlotNo.length - 1);
      assetSearchQuery = `(Connection_ID LIKE '%A${plotNum}%') OR (Connection_ID LIKE '%A0${plotNum}%')`;
    }

    console.log(assetSearchQuery);

    const adaniLayer = new FeatureLayer({
      url:
        this.projectPlanService.getCurrentProjectServiceUrl() +
        parseInt(selectedLayerId),
      outFields: ['*'],
    });
    console.log(selectedBlockNo);
    let query = adaniLayer.createQuery();
    query.where = assetSearchQuery; //selectedAsset ? `OBJECTID = ${selectedAsset}` : '1=1';
    query.outFields = ['*'];
    query.where = selectedAsset ? `OBJECTID = ${selectedAsset}` : "1=1";
    query.outFields = ["*"];
    query.returnGeometry = true;

    adaniLayer.queryFeatures(query).then((response) => {
      // -------------------------------
      // 2) Show table based on count
      // -------------------------------
      if (response.features.length > 1) {
        this.showFeatureTableContainer(
          this.attributeTable[selectedLayerId].tableId,
          selectedLayerId,
          this.attributeTable[selectedLayerId].name,
          '',
          '',
          false,
        );
      } else {
        if (this.isElementVisible(this.information)) this.toggleInformation();
        this.layer_name = this.attributeTable[selectedLayerId].name;
        this.toggleInformation();
      }

      let allGeometries: any[] = [];

      // -------------------------------
      // 3) CREATE GRAPHICS FOR EACH RECORD
      // -------------------------------
      response.features.forEach((feature: any) => {
        let symbol: any;

        if (feature.geometry.type === 'polygon') {
          symbol = {
            type: 'simple-fill',
            color: [0, 255, 255, 0.5],
            style: 'solid',
            outline: { color: 'white', width: 1 },
          };
        } else if (feature.geometry.type === 'polyline') {
          symbol = {
            type: 'simple-line',
            color: [255, 255, 0],
            width: 2,
          };
        } else {
          symbol = {
            type: 'simple-marker',
            color: 'white',
            size: '8px',
            outline: { color: 'white', width: 1 },
          };
        }

        const graphic = new Graphic({
          geometry: feature.geometry,
          symbol,
          attributes: feature.attributes,
        });

        this.search_asset_feature_graphics.push(graphic);
        allGeometries.push(feature.geometry);

        this.view.graphics.add(graphic);
        this.clicked_layers_on_map.push({
          type: 'query-feature',
          layer: adaniLayer,
          graphic: graphic,
          attributes: feature.attributes,
          geometry: feature.geometry,
        });
        // Push attributes
        Object.keys(feature.attributes).forEach((key) => {
          this.info_value_of_layer.push({
            key: key.toUpperCase(),
            value: feature.attributes[key],
            type: typeof feature.attributes[key],
          });
        });
      });

      // -------------------------------
      // 4) CAMERA FOCUS TO ALL GRAPHICS
      // -------------------------------
      if (allGeometries.length === 1) {
        this.view.goTo({
          target: allGeometries[0],
          zoom: 18,
        });
      } else if (allGeometries.length > 1) {
        const extents = allGeometries.map((g) => g.extent).filter((e) => e);
        if (extents.length > 0) {
          const union = extents.reduce((acc, cur) => acc.union(cur));
          this.view.goTo(union.expand(1.5)); // Add padding so all graphics are visible
        }
      }
    });
  }

  clearFeatureAssetForm(): void {
    const selectedLayerId = this.featureAssetForm.controls?.['layer_type'].value;
    if (this.isElementVisible(this.information)) this.toggleInformation();
    if (this.search_asset_feature_graphics?.length > 0) {
      this.search_asset_feature_graphics.forEach(g => this.view.graphics.remove(g));
    }
    this.remove_att_table(this.attributeTable[selectedLayerId].tableId);
    this.featureAssetForm = this.fb.group({
      layer_type: [''], //Validators.required
      plot_no: [''], //Validators.required
      block_no: [''], //Validators.required
      assets: ['']//Validators.required
    });
    this.featureAssetForm = this.fb.group({
      layer_type: [''], //Validators.required
      plot_no: [''], //Validators.required
      block_no: [''], //Validators.required
      assets: ['']//Validators.required
    });
    const plotNoControl = this.featureAssetForm.get('plot_no');
    plotNoControl?.disabled ? plotNoControl.enable() : plotNoControl?.disable();
    const blockNoControl = this.featureAssetForm.get('block_no');
    blockNoControl?.disabled ? blockNoControl.enable() : blockNoControl?.disable();
    const assetsControl = this.featureAssetForm.get('assets');
    assetsControl?.disabled ? assetsControl.enable() : assetsControl?.disable();
  }

  // Operational Layer List
  @ViewChild('operationalLayerListsCollapse', { static: true })
  operationalLayerListsCollapse: ElementRef;
  @ViewChild('operationalLayerListsBtn', { static: true })
  operationalLayerListsBtn: ElementRef;

  isOperationalLayerListsVisible(elementRef: ElementRef): boolean {
    const operationalLayerListsElement = elementRef.nativeElement;
    return operationalLayerListsElement.classList.contains('show'); // For collapse, 'show' indicates visibility
  }

  toggleOperationalLayerLists(
    operationalLayerListsRef: ElementRef,
    buttonRef: ElementRef
  ): [open: boolean, ele: any] {
    const operationalLayerListsElement = operationalLayerListsRef.nativeElement;
    const buttonElement = buttonRef.nativeElement;
    const bsOperationalLayerLists =
      bootstrap.Collapse.getInstance(operationalLayerListsElement) ||
      new bootstrap.Collapse(operationalLayerListsElement, { toggle: false });
    const isOperationalLayerListsVisible = this.isOperationalLayerListsVisible(
      operationalLayerListsRef
    );

    if (isOperationalLayerListsVisible) {
      bsOperationalLayerLists.hide();
    } else {
      this.collapseOperationalLayerLists(operationalLayerListsRef);
      bsOperationalLayerLists.show();
    }

    // Find the parent with the class 'main-list-container'
    const parentContainer = buttonElement.closest('.main-list-container');

    // Toggle the 'mb-auto' and 'mt-auto' classes on the parent container
    if (parentContainer) {
      if (isOperationalLayerListsVisible) {
        parentContainer.classList.remove('mb-auto');
        parentContainer.classList.add('mt-auto');
      } else {
        parentContainer.classList.remove('mt-auto');
        parentContainer.classList.add('mb-auto');
      }
    }

    // Return the current visibility state of the collapse
    return [!isOperationalLayerListsVisible, operationalLayerListsElement];
  }

  collapseOperationalLayerLists(
    activeOperationalLayerListsRef: ElementRef
  ): void {
    const allOperationalLayerLists = [
      {
        operationalLayerLists: this.operationalLayerListsCollapse,
        method: 'toggleOperationalLayerListsCollapse',
      },
    ];

    allOperationalLayerLists.forEach(({ operationalLayerLists, method }) => {
      if (operationalLayerLists !== activeOperationalLayerListsRef) {
        const operationalLayerListsElement =
          operationalLayerLists.nativeElement;
        if (this.isOperationalLayerListsVisible(operationalLayerLists)) {
          this[method]();
        }
      }
    });
  }

  // Toggle operationalLayerLists collapse
  async toggleOperationalLayerListsCollapse(): Promise<void> {
    const operationalLayerListsToggled = await this.toggleOperationalLayerLists(
      this.operationalLayerListsCollapse,
      this.operationalLayerListsBtn
    );
    if (operationalLayerListsToggled[0]) {
      console.log('Operational Layer Lists Collapse Closed');
    } else {
      console.log('Operational Layer Lists Collapse Closed');
    }
  }

  intersectionGraphic_arr: any[] = [];

  clear_spatial_intersection_graphic(from: any) {
    this.area_value = 0;
    if (from != 'layer') {
      this.spatialAnalysisForm.reset();
    }
    this.view.graphics.remove(this.uploaded_polygon_spaital_analysis);
    for (var j = 0; j < this.intersectionGraphic_arr.length; j++) {
      this.view.graphics.remove(this.intersectionGraphic_arr[j]);
    }
    this.view.graphics.remove(this.drawn_polygon_spatial_analysis);
    this.view.graphics.remove(this.uploaded_polygon_spaital_analysis);

    if (this.spatial_analysis_attachment) {
      this.spatial_analysis_attachment.clearFiles();
    }
    this.drawn_polygon_spatial_analysis = undefined;
    this.uploaded_polygon_spaital_analysis = undefined;
  }

  area_units: any;
  area_value: number = 0;
  //area_arr: any[] = [];

  async get_spatial_analysis_data() {
    this.area_value = 0;
    for (var j = 0; j < this.intersectionGraphic_arr.length; j++) {
      this.view.graphics.remove(this.intersectionGraphic_arr[j]);
    }
    if (this.uploaded_polygon_spaital_analysis) {
      this.view.graphics.remove(this.uploaded_polygon_spaital_analysis);
    }
    const [
      geometryEngine,
      Graphic,
      FeatureLayer,
      geometryService,
      ProjectParameters,
      webMercatorUtils,
    ] = await loadModules([
      'esri/geometry/geometryEngine',
      'esri/Graphic',
      'esri/layers/FeatureLayer',
      'esri/rest/geometryService',
      'esri/rest/support/ProjectParameters',
      'esri/geometry/support/webMercatorUtils',
    ]);

    const spatialLayer = new FeatureLayer({
      // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + parseInt(this.spatialAnalysisForm.controls?.['layer'].value),
      url:
        this.projectPlanService.getCurrentProjectServiceUrl() +
        parseInt(this.spatialAnalysisForm.controls?.['layer'].value),
      outFields: ['*'],
    });
    await spatialLayer.load();

    // const url = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Utilities/Geometry/GeometryServer";
    const url =
      'https://gatishaktiadani-agel.adani.com/server/rest/services/Utilities/Geometry/GeometryServer';

    this.individual_area_arr = [];

    if (this.drawn_polygon_spatial_analysis != undefined) {
      const query = spatialLayer.createQuery();
      query.geometry = this.drawn_polygon_spatial_analysis.geometry;
      query.spatialRelationship = 'intersects';
      query.returnGeometry = true;
      //spatialLayer.queryFeatures(query)
      const response = await spatialLayer.queryFeatures(query);

      // response.features.forEach((feature: any) => {
      //   var spatialFeature;
      //   this.highlight_intersected_geometry(feature, 'spatial_analysis');
      // });
      await Promise.all(
        response.features.map(async (feature) => {
          await this.highlight_intersected_geometry(
            feature,
            'spatial_analysis'
          );
        })
      );

      this.showFeatureTableContainer(
        '13-1',
        this.spatialAnalysisForm.controls?.['layer'].value,
        'Spatial Analysis - ' + 'Intersected Feature',
        '',
        response,
        false
      );
    } else if (
      this.spatialAnalysisForm.controls?.['attachment'].value != '' &&
      this.spatialAnalysisForm.controls?.['attachment'].value != null
    ) {


      var name_arr: any = this.spatialAnalysisForm.controls?.['attachment'].value[0].name.split('.');

      if (name_arr[name_arr.length - 1] == 'kml') {

        var form_data = new FormData();
        form_data.append(
          'file',
          this.spatialAnalysisForm.controls?.['attachment'].value[0]
        );
        form_data.append('foldername', 'kml');

        await this.projectPlanService
          .upload_file_external(form_data)
          .subscribe(async (data: any) => {
            if (data.responseCode === 200) {
              var projected_uploaded_kml;
              await fetch(
                environment.externalServiceUrl +
                '/getfile/kml/' +
                this.spatialAnalysisForm.controls?.['attachment'].value[0].name
              )
                //await fetch('https://apagri.infinium.management/temp/DrawTools_3.kml')
                .then((response) => response.text())
                .then((kmlText) => {
                  var geoJson = toGeoJSON.kml(
                    new DOMParser().parseFromString(kmlText, 'text/xml')
                  );

                  if (geoJson.features.length == 1) {
                    if (geoJson.features[0].geometry.type == 'Polygon') {
                      geoJson.features.forEach(async (feature) => {
                        let polygon = {
                          type: 'polygon',
                          rings: geoJson.features[0].geometry.coordinates,
                          spatialReference: { wkid: 4326 },
                        };
                        var uploaded_kml = new Graphic({
                          geometry: polygon,
                        });
                        var new_coordinate = webMercatorUtils.project(
                          uploaded_kml.geometry,
                          this.view.spatialReference
                        );
                        this.uploaded_polygon_spaital_analysis = new Graphic({
                          geometry: new_coordinate,
                          symbol: {
                            type: 'simple-fill',
                            color: [128, 0, 128, 0.4],
                            style: 'solid',
                            outline: {
                              color: 'white',
                              width: 1,
                            },
                          },
                        });
                        this.view.graphics.add(
                          this.uploaded_polygon_spaital_analysis
                        );
                        this.view.extent =
                          this.uploaded_polygon_spaital_analysis.extent;

                        const query = spatialLayer.createQuery();
                        query.geometry =
                          this.uploaded_polygon_spaital_analysis.geometry;
                        query.spatialRelationship = 'intersects';
                        query.returnGeometry = true;
                        //spatialLayer.queryFeatures(query)
                        const response = await spatialLayer.queryFeatures(query);

                        // response.features.forEach((feature: any) => {
                        //   var spatialFeature;
                        //   this.highlight_intersected_geometry(feature, 'spatial_analysis');
                        // });
                        await Promise.all(
                          response.features.map(async (feature) => {
                            await this.highlight_intersected_geometry(
                              feature,
                              'spatial_analysis'
                            );
                          })
                        );

                        this.showFeatureTableContainer(
                          '13-1',
                          this.spatialAnalysisForm.controls?.['layer'].value,
                          'Spatial Analysis - ' + 'Intersected Feature',
                          '',
                          response,
                          false
                        );
                      });
                    } else {
                      this.toastService.show(
                        'Error',
                        'Uploaded KML is not Polygon.\n Please Upload Polygon KML',
                        'error'
                      );
                    }
                  } else {
                    this.toastService.show(
                      'Error',
                      'Please Upload Polygon KML With Only One Polygon',
                      'error'
                    );
                  }
                })
                .catch((err) => console.error(err));
            }
          });
      }
      else if (name_arr[name_arr.length - 1] == 'kmz') {

        const reader = new FileReader();
        reader.readAsArrayBuffer(
          this.spatialAnalysisForm.controls?.['attachment'].value[0]
        );

        reader.onload = async (e: any) => {
          const data = e.target.result;
          const zip = await JSZip.loadAsync(data);
          let kmlFile = null;
          zip.forEach((relativePath, zipEntry) => {
            if (relativePath.endsWith('.kml')) {
              kmlFile = zipEntry;
            }
          });

          if (kmlFile) {

            const kmlContent = await kmlFile.async('text');
            const parser = new DOMParser();
            const kmlDoc = parser.parseFromString(kmlContent, 'text/xml');
            const geoJson: any = toGeoJSON.kml(kmlDoc);

            if (geoJson.features.length == 1) {
              if (geoJson.features[0].geometry.type == 'Polygon') {
                geoJson.features.forEach(async (feature) => {
                  let polygon = {
                    type: 'polygon',
                    rings: geoJson.features[0].geometry.coordinates,
                    spatialReference: { wkid: 4326 },
                  };
                  var uploaded_kml = new Graphic({
                    geometry: polygon,
                  });
                  var new_coordinate = webMercatorUtils.project(
                    uploaded_kml.geometry,
                    this.view.spatialReference
                  );
                  this.uploaded_polygon_spaital_analysis = new Graphic({
                    geometry: new_coordinate,
                    symbol: {
                      type: 'simple-fill',
                      color: [128, 0, 128, 0.4],
                      style: 'solid',
                      outline: {
                        color: 'white',
                        width: 1,
                      },
                    },
                  });
                  this.view.graphics.add(
                    this.uploaded_polygon_spaital_analysis
                  );
                  this.view.extent =
                    this.uploaded_polygon_spaital_analysis.extent;

                  const query = spatialLayer.createQuery();
                  query.geometry =
                    this.uploaded_polygon_spaital_analysis.geometry;
                  query.spatialRelationship = 'intersects';
                  query.returnGeometry = true;
                  //spatialLayer.queryFeatures(query)
                  const response = await spatialLayer.queryFeatures(query);

                  // response.features.forEach((feature: any) => {
                  //   var spatialFeature;
                  //   this.highlight_intersected_geometry(feature, 'spatial_analysis');
                  // });
                  await Promise.all(
                    response.features.map(async (feature) => {
                      await this.highlight_intersected_geometry(
                        feature,
                        'spatial_analysis'
                      );
                    })
                  );

                  this.showFeatureTableContainer(
                    '13-1',
                    this.spatialAnalysisForm.controls?.['layer'].value,
                    'Spatial Analysis - ' + 'Intersected Feature',
                    '',
                    response,
                    false
                  );
                });
              } else {
                this.toastService.show(
                  'Error',
                  'Uploaded KML is not Polygon.\n Please Upload Polygon KML',
                  'error'
                );
              }
            } else {
              this.toastService.show(
                'Error',
                'Please Upload Polygon KML With Only One Polygon',
                'error'
              );
            }


          }


        }

      }
    } else {
      this.toastService.show(
        'Error',
        'Please upload KML or Draw Polygon',
        'error'
      );
    }
  }

  individual_area_arr: any[] = [];

  async highlight_intersected_geometry(feature: any, from: any) {
    var spatialFeature: any;

    // const url = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Utilities/Geometry/GeometryServer";
    const url =
      'https://gatishaktiadani-agel.adani.com/server/rest/services/Utilities/Geometry/GeometryServer';


    const [
      geometryEngine,
      Graphic,
      FeatureLayer,
      geometryService,
      ProjectParameters,
    ] = await loadModules([
      'esri/geometry/geometryEngine',
      'esri/Graphic',
      'esri/layers/FeatureLayer',
      'esri/rest/geometryService',
      'esri/rest/support/ProjectParameters',
    ]);

    if (feature.geometry.type === 'polygon') {
      spatialFeature = new Graphic({
        geometry: feature.geometry,
        symbol: {
          type: 'simple-fill',
          color: [0, 255, 255, 0.5],
          style: 'solid',
          outline: {
            color: 'white',
            width: 1,
          },
        },
        attributes: feature.attributes,
      });
    } else if (feature.geometry.type === 'polyline') {
      spatialFeature = new Graphic({
        geometry: feature.geometry,
        symbol: {
          type: 'simple-line',
          color: [255, 255, 0],
          width: 2,
        },
        attributes: feature.attributes,
      });
    } else if (feature.geometry.type === 'point') {
      spatialFeature = new Graphic({
        geometry: feature.geometry,
        symbol: {
          type: 'simple-marker',
          color: 'green',
          size: '8px',
          outline: {
            color: 'white',
            width: 1,
          },
        },
        attributes: feature.attributes,
      });
    }
    if (spatialFeature) {
      if (from == 'spatial_analysis') {
        const outSpatialReference = { wkid: 102100 };
        var params;
        if (this.drawn_polygon_spatial_analysis != undefined) {
          params = new ProjectParameters({
            geometries: [this.drawn_polygon_spatial_analysis.geometry],
            outSpatialReference: outSpatialReference,
            transformation: null,
          });
        } else {
          params = new ProjectParameters({
            geometries: [this.uploaded_polygon_spaital_analysis.geometry],
            outSpatialReference: outSpatialReference,
            transformation: null,
          });
        }
        await geometryService
          .project(url, params)
          .then(async (response) => {
            var intersectGeom = await geometryEngine.intersect(
              response[0],
              spatialFeature.geometry
            );
            var intersectionGraphic = new Graphic({
              geometry: intersectGeom,
              symbol: {
                type: 'simple-fill',
                style: 'cross',
                color: [0, 255, 255, 1],
                outline: {
                  color: [0, 255, 255, 1],
                },
              },
            });
            this.view.graphics.add(intersectionGraphic);
            this.intersectionGraphic_arr.push(intersectionGraphic);
            if (intersectionGraphic.geometry != null) {
              var outSpatialReferenceArea = { wkid: 3857 };
              const paramsIntersection = new ProjectParameters({
                geometries: [intersectionGraphic.geometry],
                outSpatialReference: outSpatialReferenceArea,
                transformation: null,
              });
              await geometryService
                .project(url, paramsIntersection)
                .then(async (response) => {
                  const area = await geometryEngine.geodesicArea(
                    response[0],
                    this.spatialAnalysisForm.controls?.['area_unit'].value
                  );
                  this.individual_area_arr[
                    'object_id_' + spatialFeature.attributes['OBJECTID']
                  ] = area.toFixed(2);
                  this.area_value = this.area_value + area;
                  console.log(area);
                });

              this.area_value.toFixed(2);
            }
          })
          .catch(function (error) {
            console.error('Error in transformation: ', error);
          });
      } else if (from == 'corridor_analysis') {
        // this.view.graphics.add(spatialFeature);
        // this.intersectedCorridorSearchedFeature_arr.push(spatialFeature);
        // const outSpatialReference = { wkid: 102100 };
        // const params = new ProjectParameters({
        //   geometries: [this.LinebufferedGraphicCorridor.geometry],
        //   outSpatialReference: outSpatialReference,
        //   transformation: null
        // });
        // geometryService.project(url, params).then((response) => {
        //   var intersectGeom = geometryEngine.intersect(response[0], spatialFeature.geometry);
        //   if (spatialFeature.geometry.type == 'polygon') {
        //     var intersectionGraphic = new Graphic({
        //       geometry: intersectGeom,
        //       symbol: {
        //         type: "simple-fill",
        //         style: "cross",
        //         color: [0, 255, 255, 1],
        //         outline: {
        //           color: [0, 255, 255, 1]
        //         }
        //       }
        //     });
        //     this.view.graphics.add(intersectionGraphic);
        //   } else if (spatialFeature.geometry.type == 'point') {
        //     var intersectionGraphic = new Graphic({
        //       geometry: intersectGeom,
        //       symbol: {
        //         type: "simple-marker",
        //         color: "green",
        //         size: "8px",
        //         outline: {
        //           color: "white",
        //           width: 1
        //         }
        //       },
        //       attributes: feature.attributes,
        //     });
        //     this.view.graphics.add(intersectionGraphic);
        //   }
        //   else if (spatialFeature.geometry.type == 'polyline') {
        //     var intersectionGraphic = new Graphic({
        //       geometry: intersectGeom,
        //       symbol: {
        //         type: "simple-line",
        //         color: [255, 255, 0],
        //         width: 2
        //       },
        //     });
        //   }
        //   this.view.graphics.add(intersectionGraphic);
        //   this.intersectedCorridorSearchedFeature_arr.push(intersectionGraphic);
        // });
      }
    }
  }

  buffer_radius_corridor: any[] = [];
  get_distance_from_unit(event: any) {
    this.buffer_radius_corridor = [];

    if (event.target.value != '') {
      if (event.target.value == 'meters') {
        for (var i = 50; i < 2000; i = i + 50) {
          this.buffer_radius_corridor.push({
            radius_value: i + 50,
            radius_value_show: i + 50 + ' m',
          });
        }
      } else if (event.target.value == 'kilometers') {
        this.buffer_radius_corridor.push({
          radius_value: 1,
          radius_value_show: '1 km',
        });
        this.buffer_radius_corridor.push({
          radius_value: 2,
          radius_value_show: '2 km',
        });
      }
    }
  }

  clear_analytical_graphic() {
    // this.clear_intersected_feature_buffer();
    // this.clear_all_nearBy_Buffer();
    // this.clear_geosearch_feature();
    // this.clear_corridor_data();
    // this.clear_attribute_query_data();
    // this.clear_spatial_query_data();
    // this.clear_coordinate_graphic();
    // this.clear_intersection_graphic();
    this.view.graphics.removeAll();
  }

  mapLiveClick() {
    this.autoCloseLayerPanel();
  }

  saveOperationalLayerList() {
    let user_id = localStorage.getItem('user_id');
    let layer_json = this.selectedLayerList;

    // layer_json.forEach(obj => {
    //   if (obj.items && obj.items.length > 0) {
    //       obj.items.forEach(item => {
    //         item.active = false;
    //       })
    //     }
    // })
    let project_id: any = localStorage.getItem("project_id");
    var data = { user_id: user_id, layer_json: layer_json, flag: 'create', project_id: project_id };
    this.projectPlanService.save_operational_layer_list(data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show('Success', data.responseMessage, 'success');
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      },
      (error: any) => { }
    );
  }

  async getOperationalLayerList() {
    var layer_json = [];
    this.selectedLayerList = [];
    let user_id = localStorage.getItem('user_id');
    let project_id: any = localStorage.getItem("project_id");
    var data = { user_id: user_id, flag: 'fetch', project_id: project_id };
    const response: any = await this.projectPlanService
      .save_operational_layer_list(data)
      .toPromise();
    if (response.responseCode === 200) {
      if (response.data.length > 0) {
        this.selectedLayerList = JSON.parse(response.data[0].layer_json);
      }
      // for(var i=0; i<response.data.length; i++){
      //   var layer_json_data = JSON.parse(response.data[i].layer_json);
      //   this.selectedLayerList.push(layer_json_data[0]);
      // }
      //this.selectedLayerList = JSON.parse(response.data);
      this.activateMenuItems(this.menuItems, this.selectedLayerList);
    } else {
      this.toastService.show('Error', response.responseMessage, 'error');
    }
  }

  activateMenuItems(menuItems: any[], selectedLayer: any[]): void {
    // Extract all gis_id values from selectedLayer for quick matching
    const selectedGisIds = new Set(
      selectedLayer.flatMap((layer) =>
        layer.items
          .filter((item) => item.active) // Only include items where active is true
          .map((item) => item.gis_id)   // Extract the gis_id
      )
    );

    // Recursive function to activate items
    function activateMatchingItems(items: any[]): void {
      items.forEach((item) => {
        // Check if item's gis_id is in selectedGisIds
        if (selectedGisIds.has(item.gis_id)) {
          item.active = true;
        }
        // Recursively check for nested items
        if (item.items && item.items.length > 0) {
          activateMatchingItems(item.items);
        }
      });
    }

    // Iterate through top-level menu items
    menuItems.forEach((category) => {
      // Recursively activate items within each category
      activateMatchingItems(category.items);
    });
  }

  async fetchLegendData() {
    if (environment.service_accessible) {
      //this.legend_json_arr = [];
      //this.legend_json_arr = [];
      //this.legend_json_arr = { layers: [] };
      let query = 'legend?f=pjson';
      //const response: any = await this.dashboardService.get_legend_service(query).toPromise();
      await this.dashboardService.get_legend_service(query).subscribe(async (response: any) => {
        if (response != null && response != undefined) {
          this.legend_json_arr = response.layers;
          const legendWithLayers = this.legend_json_arr.find((item: any) =>
            Array.isArray(item.layers)
          );
          if (legendWithLayers) {
            legendWithLayers.layers.push(powerToolLegend[0]);
          }
          //this.legend_json_arr.layers.push(powerToolLegend[0]);
        }
      })
    } else {
      this.legend_json_arr = LegendJson.layers;
    }
  }

  defaultOnLayerList() {
    //const gisIdExists = this.selectedLayerList.items.some(item => item.gis_id === this.default_layer_on[0]);

    var project_id: any = localStorage.getItem("project_id");
    //if (parseInt(project_id) == 7) {
    //console.log('default_layer_on ' + this.default_layer_on[0]);

    this.default_layer_on.forEach((layerId) => {

      const gisIdExists = this.selectedLayerList.some((itemGroup) =>
        itemGroup.items.some((item) => item.gis_id === layerId));

      if (!gisIdExists) {
        const buttonElement = document.getElementById(
          'default-' + layerId
        ) as HTMLButtonElement;
        if (buttonElement) {
          buttonElement.click(); // Programmatically trigger the click event
        } else {
          //console.error(`Button with ID ${buttonId} not found.`);
          console.warn(`Button with ID default-${layerId} not found.`);
        }
      }

    });

    // this.default_layer_map['Master Planning Boundaries-10'] = 10;
    // localStorage.setItem('default_layer_map' , JSON.stringify(this.default_layer_map));
    // console.log(gisIdExists ? 'Layer exists' : 'Layer does not exist');
    // console.log(gisIdExists ? 'Layer exists' : 'Layer does not exist');

    //}
    setTimeout(() => {
      this.zoomToHome();
    }, 1000);
  }

  downloadCoordinateTemplateExcelClick() {
    this.projectPlanService.get_file_coordinate_template().subscribe(
      (response: Blob) => {
        const blob = new Blob([response], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Co-Ordinate-Template.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      (error: any) => {
        console.log('Error : ', error);
      }
    );
  }

  module_arr_corridor: any;

  get_all_modules() {
    this.projectPlanService.get_all_module_master().subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          //this.toastService.show('Success', data.responseMessage, 'success');
          this.module_arr_corridor = data.data;
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      },
      (error: any) => { }
    );
  }

  get_gis_layer_id_by_moduleId(event: any) {
    console.log(event);
    var project_id: any = localStorage.getItem('project_id');
    if (event.target.value != '' && event.target.value != null) {
      this.gis_layer_id_arr_by_module = [];

      var form_data = {
        module_id: event.target.value,
        project_id: project_id
      };

      this.projectPlanService.get_all_sublayers_corridor(form_data).subscribe(
        (data: any) => {
          if (data.responseCode === 200) {
            //this.toastService.show('Success', data.responseMessage, 'success');
            for (var i = 0; i < data.data.length; i++) {
              this.gis_layer_id_arr_by_module.push({
                id: data.data[i].gis_layer_id,
              });
            }
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
          }
        },
        (error: any) => { }
      );
    }
  }

  levelOneFilter: any = { name: '' };
  levelTwoFilter: any = { name: '' };
  levelThreeFilter: any = { name: '' };
  level_of_module: any;

  OnSearchAllLevels(event: any) {
    if (this.level_of_module == 1) {
      this.levelOneFilter.name = event.target.value;
    } else if (this.level_of_module == 2) {
      this.levelTwoFilter.name = event.target.value;
    } else if (this.level_of_module == 3) {
      this.levelThreeFilter.name = event.target.value;
    }
  }

  drawn_feature_name: any;
  setNameofDrawnFeature() {
    this.drawn_feature_for_kml_arr[
      this.drawn_feature_for_kml_arr.length - 1
    ].name = this.saveDrawingNameForm.controls?.['feature_name'].value;
    this.saveDrawingNameForm.reset();
    this.toggleToolsModal();
  }

  impotykml_uploaded_arr: any[] = [];
  import_jpg_file_to_map: any;
  async get_data_from_uploaded_jpg_kml() {
    for (var j = 0; j < this.impotykml_uploaded_arr.length; j++) {
      this.view.graphics.remove(this.impotykml_uploaded_arr[j]);
    }

    const [
      geometryEngine,
      Graphic,
      FeatureLayer,
      geometryService,
      ProjectParameters,
      webMercatorUtils,
      MediaLayer,
    ] = await loadModules([
      'esri/geometry/geometryEngine',
      'esri/Graphic',
      'esri/layers/FeatureLayer',
      'esri/rest/geometryService',
      'esri/rest/support/ProjectParameters',
      'esri/geometry/support/webMercatorUtils',
      'esri/layers/MediaLayer',
    ]);

    this.impotykml_uploaded_arr = [];
    if (
      this.importkmlForm.controls?.['kml_attachment'].value != '' &&
      this.importkmlForm.controls?.['kml_attachment'].value != null
    ) {
      var name_arr: any =
        this.importkmlForm.controls?.['kml_attachment'].value[0].name.split('.');

      if (name_arr[name_arr.length - 1] == 'kml') {
        var form_data = new FormData();
        form_data.append(
          'file',
          this.importkmlForm.controls?.['kml_attachment'].value[0]
        );
        form_data.append('foldername', 'kml');

        const data = await this.projectPlanService.upload_file_external(form_data).toPromise();

        //await this.projectPlanService.upload_file(form_data).subscribe(async (data: any) => {
        if (data.responseCode === 200) {
          await fetch(
            environment.externalServiceUrl +
            '/getfile/kml/' +
            this.importkmlForm.controls?.['kml_attachment'].value[0].name
          )
            .then((response) => response.text())
            .then((kmlText) => {
              var geoJson = toGeoJSON.kml(
                new DOMParser().parseFromString(kmlText, 'text/xml')
              );

              if (geoJson.features.length > 0) {
                var kmlFeature;
                for (var i = 0; i < geoJson.features.length; i++) {
                  if (geoJson.features[i].geometry.type === 'Polygon') {
                    let polygon = {
                      type: 'polygon',
                      rings: geoJson.features[i].geometry.coordinates,
                      spatialReference: { wkid: 4326 },
                    };
                    kmlFeature = new Graphic({
                      geometry: polygon,
                      symbol: {
                        type: 'simple-fill',
                        color: [66, 173, 245, 0.4],
                        style: 'solid',
                        outline: {
                          color: 'white',
                          width: 1,
                        },
                      },
                    });

                    this.view.graphics.add(kmlFeature);
                    this.view.extent = kmlFeature.geometry.extent;
                    this.impotykml_uploaded_arr.push(kmlFeature);
                  } else if (
                    geoJson.features[i].geometry.type === 'LineString'
                  ) {
                    var path_arr = [];
                    path_arr[0] = geoJson.features[i].geometry.coordinates;
                    let polyline = {
                      type: 'polyline',
                      paths: path_arr,
                      spatialReference: { wkid: 4326 },
                    };
                    kmlFeature = new Graphic({
                      geometry: polyline,
                      symbol: {
                        type: 'simple-line',
                        color: [66, 173, 245],
                        width: 2,
                        cap: 'round',
                        join: 'round',
                      },
                    });
                    this.view.graphics.add(kmlFeature);
                    this.view.extent = kmlFeature.geometry.extent;
                    this.impotykml_uploaded_arr.push(kmlFeature);
                  } else if (geoJson.features[i].geometry.type === 'Point') {
                    const point = {
                      type: 'point',
                      longitude: geoJson.features[i].geometry.coordinates[0],
                      latitude: geoJson.features[i].geometry.coordinates[1],
                    };

                    kmlFeature = new Graphic({
                      geometry: point,
                      symbol: {
                        type: 'simple-marker',
                        color: 'green',
                        outline: {
                          color: [66, 173, 245], // white outline
                          width: 1,
                        },
                      },
                    });
                    this.view.graphics.add(kmlFeature);
                    this.view.extent = kmlFeature.geometry.extent;
                    this.impotykml_uploaded_arr.push(kmlFeature);
                  }
                }
              } else {
                this.toastService.show(
                  'Error',
                  'Uploaded KML does not contain any feature!',
                  'error'
                );
              }
            })
            .catch((err) => console.error(err));
        }
      } else if (name_arr[name_arr.length - 1] == 'kmz') {
        try {
          const reader = new FileReader();
          reader.readAsArrayBuffer(
            this.importkmlForm.controls?.['kml_attachment'].value[0]
          );

          reader.onload = async (e: any) => {
            const data = e.target.result;
            const zip = await JSZip.loadAsync(data);
            let kmlFile = null;
            zip.forEach((relativePath, zipEntry) => {
              if (relativePath.endsWith('.kml')) {
                kmlFile = zipEntry;
              }
            });

            if (kmlFile) {
              const kmlContent = await kmlFile.async('text');
              const parser = new DOMParser();
              const kmlDoc = parser.parseFromString(kmlContent, 'text/xml');
              const geoJson: any = toGeoJSON.kml(kmlDoc);

              if (geoJson.features.length > 0) {
                var kmlFeature;
                for (var i = 0; i < geoJson.features.length; i++) {
                  if (geoJson.features[i].geometry.type === 'Polygon') {
                    let polygon = {
                      type: 'polygon',
                      rings: geoJson.features[i].geometry.coordinates,
                      spatialReference: { wkid: 4326 },
                    };
                    kmlFeature = new Graphic({
                      geometry: polygon,
                      symbol: {
                        type: 'simple-fill',
                        color: [66, 173, 245, 0.4],
                        style: 'solid',
                        outline: {
                          color: 'white',
                          width: 1,
                        },
                      },
                    });

                    this.view.graphics.add(kmlFeature);
                    this.view.extent = kmlFeature.geometry.extent;
                    this.impotykml_uploaded_arr.push(kmlFeature);
                  } else if (
                    geoJson.features[i].geometry.type === 'LineString'
                  ) {
                    var path_arr = [];
                    path_arr[0] = geoJson.features[i].geometry.coordinates;
                    let polyline = {
                      type: 'polyline',
                      paths: path_arr,
                      spatialReference: { wkid: 4326 },
                    };
                    kmlFeature = new Graphic({
                      geometry: polyline,
                      symbol: {
                        type: 'simple-line',
                        color: [66, 173, 245],
                        width: 2,
                        cap: 'round',
                        join: 'round',
                      },
                    });
                    this.view.graphics.add(kmlFeature);
                    this.view.extent = kmlFeature.geometry.extent;
                    this.impotykml_uploaded_arr.push(kmlFeature);
                  } else if (geoJson.features[i].geometry.type === 'Point') {
                    const point = {
                      type: 'point',
                      longitude: geoJson.features[i].geometry.coordinates[0],
                      latitude: geoJson.features[i].geometry.coordinates[1],
                    };

                    kmlFeature = new Graphic({
                      geometry: point,
                      symbol: {
                        type: 'simple-marker',
                        color: 'green',
                        outline: {
                          color: [66, 173, 245], // white outline
                          width: 1,
                        },
                      },
                    });
                    this.view.graphics.add(kmlFeature);
                    this.view.extent = kmlFeature.geometry.extent;
                    this.impotykml_uploaded_arr.push(kmlFeature);
                  }
                }
              } else {
                this.toastService.show(
                  'Error',
                  'Uploaded KML does not contain any feature!',
                  'error'
                );
              }
            } else {
              console.error('No KML file found in the KMZ archive.');
            }
          };
        } catch (error) {
          console.error('Error converting KMZ to GeoJSON:', error);
        }
      }
    } else if (
      this.importJPGForm.controls?.['top_left_latitude'].value != '' &&
      this.importJPGForm.controls?.['top_left_latitude'].value != '' &&
      this.importJPGForm.controls?.['bottom_right_latitude'].value != '' &&
      this.importJPGForm.controls?.['bottom_right_longitude'].value != '' &&
      this.importJPGForm.controls?.['file_name_jpg'].value != '' &&
      this.importJPGForm.controls?.['file_name_jpg'].value != ''
    ) {
      const imageElement: any = {
        name: 'name',
        title: 'title',
        element: await this.createImageElement(),
      };

      this.import_jpg_file_to_map = new MediaLayer({
        source: [imageElement.element],
        opacity: 1,
        spatialReference: {
          wkid: 102100,
        },
      });

      this.map?.add(this.import_jpg_file_to_map);
      this.view.extent = imageElement.element.georeference.extent;
    }
  }

  clear_import_kml_attachment() {
    for (var j = 0; j < this.impotykml_uploaded_arr.length; j++) {
      this.view.graphics.remove(this.impotykml_uploaded_arr[j]);
    }

    this.map?.remove(this.import_jpg_file_to_map);
    this.importkmlForm.reset();
    this.importJPGForm.reset();

    this.impotykml_uploaded_arr = [];

    if (this.fileUploadJpg) {
      this.fileUploadJpg.clearFiles();
    }
    if (this.import_kml_attachment_import) {
      this.import_kml_attachment_import.clearFiles();
    }

  }

  epsg4326toEpsg3857(coordinates) {
    const x1 = (coordinates[0] * 20037508.34) / 180;
    const y1 =
      Math.log(Math.tan(Math.PI / 4 + (coordinates[1] * Math.PI) / 360)) *
      (20037508.34 / Math.PI);

    const x2 = (coordinates[2] * 20037508.34) / 180;
    const y2 =
      Math.log(Math.tan(Math.PI / 4 + (coordinates[3] * Math.PI) / 360)) *
      (20037508.34 / Math.PI);

    return [x1, y1, x2, y2];
  }

  epsg4326toEpsg3857DrawnFeature(long, lat) {
    const x1 = (long * 20037508.34) / 180;
    const y1 =
      Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) *
      (20037508.34 / Math.PI);
    return [x1, y1];
  }

  async createImageElement() {
    const [ImageElement, ExtentAndRotationGeoreference, Extent, MediaLayer] =
      await loadModules([
        'esri/layers/support/ImageElement',
        'esri/layers/support/ExtentAndRotationGeoreference',
        'esri/geometry/Extent',
      ]);

    var coordinate_values = this.epsg4326toEpsg3857([
      this.importJPGForm.controls?.['top_left_longitude'].value,
      this.importJPGForm.controls?.['top_left_latitude'].value,
      this.importJPGForm.controls?.['bottom_right_longitude'].value,
      this.importJPGForm.controls?.['bottom_right_latitude'].value,
    ]);

    const imageDataUrl = await this.loadImageFile(
      this.importJPGForm.controls?.['file_name_jpg'].value[0]
    );

    const imageElement = new ImageElement({
      //image: this.importJPGForm.controls?.['file_name_jpg'].value[0],
      image: imageDataUrl,
      georeference: new ExtentAndRotationGeoreference({
        extent: new Extent({
          spatialReference: {
            wkid: 102100,
          },
          xmax: coordinate_values[2],
          ymax: coordinate_values[1],
          xmin: coordinate_values[0],
          ymin: coordinate_values[3],
        }),
      }),
    });

    return imageElement;
  }

  loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target.result);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  }

  async fetchOrthoImage(type: any) {
    const [EsriMap, EsriMapView, MapImageLayer] = await loadModules([
      'esri/Map',
      'esri/views/MapView',
      'esri/layers/MapImageLayer',
    ]);


    let project_id: any = localStorage.getItem('project_id');
    if (project_id == 224) {
      let khavdaUrl = environment.khavdaOrthoImageUrl;
      let orthoLayer = new MapImageLayer({
        url: khavdaUrl,
        title: 'Ortho_Image'
      })
      await orthoLayer.load();
      this.map.add(orthoLayer);
      this.map?.reorder(orthoLayer, 0);
      this.reOrderLayerList();
      orthoLayer.when(() => {
        this.view.goTo(orthoLayer.fullExtent).catch((error) => { });
      });
      this.active_ortho_image[type] = orthoLayer;

    } else {
      var form_data: any = {
        project_id: project_id
      }
      this.projectPlanService.fetchOrthoMonoImage(form_data).subscribe(async (data: any) => {
        var orthoImageLayer: any;
        if (type == 'ortho') {

          if (data.data.length > 0) {
            orthoImageLayer = new MapImageLayer({
              //url: 'https://achgisapp.adani.com/agserver/rest/services/Gati_Shakti/Ortho_Image/MapServer',
              url: environment.ImageUrl + data.data[0].satellite_layer_url + "/MapServer",
              title: 'Ortho_Image',
            });
            await orthoImageLayer.load();
            this.map.add(orthoImageLayer);
            this.map?.reorder(orthoImageLayer, 0);
            this.reOrderLayerList();
            orthoImageLayer.when(() => {
              this.view.goTo(orthoImageLayer.fullExtent).catch((error) => { });
            });
            this.active_ortho_image[type] = orthoImageLayer;
          }
        }

        else if (type == 'mono') {
          if (data.data.length > 0) {
            orthoImageLayer = new MapImageLayer({
              //url: 'https://achgisapp.adani.com/agserver/rest/services/Gati_Shakti/Ortho_Image/MapServer',
              url: environment.ImageUrl + data.data[0].mono_layer_url + "/MapServer",
              title: 'Mono_Image',
            });
            await orthoImageLayer.load();
            this.map.add(orthoImageLayer);
            this.map?.reorder(orthoImageLayer, 0);
            this.reOrderLayerList();
            orthoImageLayer.when(() => {
              this.view.goTo(orthoImageLayer.fullExtent).catch((error) => { });
            });
            this.active_ortho_image[type] = orthoImageLayer;
          }
        }

      });
    }

    // if (type === 'ortho') {
    //   const orthoImageLayer = new MapImageLayer({
    //     //url: 'https://achgisapp.adani.com/agserver/rest/services/Gati_Shakti/Ortho_Image/MapServer',
    //     url: environment.orthoImageUrl,
    //     title: 'Ortho_Image',
    //   });
    //   await orthoImageLayer.load();
    //   this.map.add(orthoImageLayer);
    //   this.map?.reorder(orthoImageLayer, 0);
    //   this.reOrderLayerList();
    //   orthoImageLayer.when(() => {
    //     this.view.goTo(orthoImageLayer.fullExtent).catch((error) => { });
    //   });
    //   this.active_ortho_image['ortho'] = orthoImageLayer;
    // }

    // if (type === 'mono') {
    //   const imageLayer = new MapImageLayer({
    //     //url : 'https://achgisapp.adani.com/agserver/rest/services/Gati_Shakti/Vizhinjham_Port_Mono_image/MapServer',
    //     url: environment.monoImageUrl,
    //     title: 'Mono_Image',
    //   });
    //   await imageLayer.load();
    //   this.map.add(imageLayer);
    //   this.map?.reorder(imageLayer, 0);
    //   this.reOrderLayerList();
    //   imageLayer.when(() => {
    //     this.view.goTo(imageLayer.fullExtent).catch((error) => { });
    //   });
    //   this.active_ortho_image['mono'] = imageLayer;
    // }
  }

  async blankBaseMap() {
    this.mapTypes.forEach((item) => (item.active = false));
    const mapType: any = this.mapTypes.filter((item) => item.value == 'blank');
    mapType.active = true;
    const [Basemap] = await loadModules(['esri/Basemap']);
    const blankBaseMap = new Basemap({
      baseLayers: [],
    });
    this.view.map.basemap = blankBaseMap;
    this.viewOverView.map.basemap = blankBaseMap;
  }

  async googleStreetBaseMap() {
    const [Basemap, WebTileLayer] = await loadModules([
      'esri/Basemap',
      'esri/layers/WebTileLayer'
    ]);

    // Google tile layer
    const googleTileLayer = new WebTileLayer({
      urlTemplate: 'https://mt1.google.com/vt/lyrs=r&x={col}&y={row}&z={level}',
      subDomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      title: 'Google Street',
      copyright: 'Google Maps'
    });

    // Create a custom basemap using Google tiles
    const googleBasemap = new Basemap({
      baseLayers: [googleTileLayer],
      title: 'Google Street',
      id: 'google-street'
    });

    this.view.map.basemap = googleBasemap;
    if (this.viewOverView && this.viewOverView.map) {
      this.viewOverView.map.basemap = googleBasemap;
    }
  }

  async googleHybridBaseMap() {
    const [Basemap, WebTileLayer] = await loadModules([
      'esri/Basemap',
      'esri/layers/WebTileLayer'
    ]);

    // Google Satellite tile layer
    const satelliteLayer = new WebTileLayer({
      urlTemplate: 'https://mt1.google.com/vt/lyrs=s&x={col}&y={row}&z={level}',
      subDomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      title: 'Google Satellite',
      copyright: 'Google Maps'
    });

    // Google Hybrid Labels (roads/labels on top)
    const hybridLabelsLayer = new WebTileLayer({
      urlTemplate: 'https://mt1.google.com/vt/lyrs=h&x={col}&y={row}&z={level}',
      subDomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      title: 'Google Hybrid Labels',
      copyright: 'Google Maps'
    });

    // Combine both into a hybrid basemap
    const googleHybridBasemap = new Basemap({
      baseLayers: [satelliteLayer, hybridLabelsLayer],
      title: 'Google Hybrid',
      id: 'google-hybrid'
    });

    // Apply the basemap to main and overview map
    this.view.map.basemap = googleHybridBasemap;
    if (this.viewOverView && this.viewOverView.map) {
      this.viewOverView.map.basemap = googleHybridBasemap;
    }
  }

  async showOperationalLayerOnMap() {
    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);

    // Sort selectedLayerList by gis_id in descending order
    // this.selectedLayerList.sort((a,b) => b.items[0].gis_id - a.items[0].gis_id);
    this.selectedLayerList.forEach(async (layerLst) => {
      if (layerLst.items.length > 0) {
        await this.selectedLayerList.sort((a, b) => b.gis_id - a.gis_id);
      }
    });

    this.selectedLayerList.forEach(async (layersLst) => {
      if (layersLst.items.length > 0) {
        let onLayers = layersLst.items;
        onLayers.forEach(async (item) => {
          console.log('name ' + item.name + ' gis id ' + item.gis_id);

          if (item.active) {

            if (
              !this.active_layer_on_map.hasOwnProperty(
                item.name + '-' + item.gis_id
              )
            ) {
              try {
                const adaniLayer = await new FeatureLayer({
                  // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
                  url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(item.gis_id),
                  outFields: ['*'],
                });
                await adaniLayer.load();
                this.map?.add(adaniLayer);
                this.opts_layer.include.push(adaniLayer);
                this.active_layer_on_map[item.name + '-' + item.gis_id] =
                  adaniLayer;
                for (var i = 0; i < this.selectedLayerList.length; i++) {
                  const layer: any = this.selectedLayerList[i];
                  if (layer.items.length > 0) {
                    this.module_name[layer.name] = layer.name;
                  }
                }
                this.swipeTool('panel');
                this.OpacityTool('panel');
                //this.zoomToLayer(adaniLayer);
                this.get_feature_layer_spatial();
                this.get_source_layer_in_by_layer_proximity();
                this.updateLegend();
                this.map?.reorder(this.graphicsLayer, this.map.layers.length - 1);
                this.reOrderLayerList();
                // const layerIndex = this.selectedLayerList.findIndex(l => l.items[0].gis_id === item.gis_id);
                // this.map?.reorder(adaniLayer,layerIndex);
              } catch (e) {
                console.log(e);
              }
            }
          }
        });
      }
    });
    console.log(this.selectedLayerList);
  }

  reOrderLayerList() {
    // Sort selectedLayerList by gis_id in descending order
    this.selectedLayerList.forEach((layersLst) => {
      if (layersLst.items.length > 0) {
        layersLst.items.sort((a, b) => b.gis_id - a.gis_id);

        //Reorder Each Layer Category
        layersLst.items.forEach((item) => {
          if (
            this.active_layer_on_map.hasOwnProperty(
              item.name + '-' + item.gis_id
            )
          ) {
            const adaniLayer =
              this.active_layer_on_map[item.name + '-' + item.gis_id];
            //const layerIndex = this.selectedLayerList.findIndex(l => l.items[0].gis_id === item.gis_id);
            //const layerIndex = this.map.layers.findIndex(layer => layer === adaniLayer);
            console.log('selectedLayerList', this.selectedLayerList);
            // Flatten and sort by gis_id in descending order
            const allItems = this.selectedLayerList
              .reduce((acc, layer) => acc.concat(layer.items), [])
              .sort((a, b) => b.gis_id - a.gis_id);
            // Find index of the current item in the reversed order
            const layerIndex = allItems.findIndex((l) => l.gis_id === item.gis_id);
            // Get layer name
            const layerName = allItems.find((l) => l.gis_id === item.gis_id)?.name;

            console.log('layer sq', layerIndex, layerName);
            if (this.active_ortho_image.length > 0) {
              if (layerIndex !== -1) {
                this.map?.reorder(adaniLayer, layerIndex + 1);
              }
            } else {
              if (layerIndex !== -1) {
                this.map?.reorder(adaniLayer, layerIndex + 1);
              }
            }
          }
        });
      }
    });
  }

  email_id: any;
  getProfileDetails() {
    this.email_id = localStorage.getItem('email_id');
    if (this.email_id != '' && this.email_id != null) {
      let data = { email_id: this.email_id, flag: 'fetch' };
      this.workspaceService.get_profile_details(data).subscribe(
        (data: any) => {
          if (data.responseCode === 200) {
            this.show_userName =
              data.data[0].firstname + ' ' + data.data[0].lastname;
          }
        },
        (error: any) => { }
      );
    }
  }

  universal_clear_btn() {
    this.view.graphics.remove(this.searchedAddressPointGraphic);
    this.view.graphics.removeAll();
    this.clear_all_draw_feature();
    this.clear_measurement();
    this.clear_all_nearBy_Buffer();
    this.clear_corridor_data();
    this.clear_power_tool_grphics();
    this.view.graphics.remove(this.uploaded_polygon_spaital_analysis);
    for (var j = 0; j < this.featureGraphicAttributeQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicAttributeQuery_arr[j]);
    }

    for (var j = 0; j < this.featureGraphicSpatialQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicSpatialQuery_arr[j]);
    }

    for (var j = 0; j < this.featureGraphicSpatialQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicSpatialQuery_arr[j]);
    }
    this.clear_coordinate_graphic();
    this.map.remove(this.utility_layer);
    this.updateLegend();
    //this.port_development_click = false;
    //this.add_ports_building_facilities();
    this.map.remove(this.land_development_layer);
    //console.log(this.graphicsLayer);
    for (var j = 0; j < this.land_development_layer_arr.length; j++) {
      this.view.graphics.remove(this.land_development_layer_arr[j]);
    }
    this.map?.remove(this.import_jpg_file_to_map);
    // this.clearChartData();

  }

  searchAndFlag(event: any, i: number): void {
    var searchTerm: any;
    if (event.target) {
      searchTerm = event.target.value.trim().toLowerCase();
    }
    else {
      searchTerm = event;
    }
    const selectedMenuItem = this.menuItems[i];

    if (selectedMenuItem) {
      if (searchTerm) {
        // Filter items and set active state for parents
        const filtered = this.filterItems(selectedMenuItem.items, searchTerm);
        this.filteredCategories[i] = filtered;

        // Set parent active states without activating individual items
        this.setActiveParents(filtered, selectedMenuItem);

        // Keep section open even if there are no matches
        if (filtered.length === 0) {
          selectedMenuItem.active = true; // Keep parent section open
        }
      } else {
        // Reset to original items when search term is empty
        this.filteredCategories[i] = selectedMenuItem.items;
        this.resetActiveStates(selectedMenuItem.items);

        // Ensure the parent section remains open
        selectedMenuItem.active = true;
      }
    }
  }

  resetActiveStates(items: any[]): void {
    items.forEach((item) => {
      item.active = false; // Reset individual items to not be active
      if (item.items) {
        this.resetActiveStates(item.items);
      }
    });
  }

  setActiveParents(filteredItems: any[], parentItem: any): void {
    // Set the parent active only if it has filtered items
    parentItem.active = filteredItems.length > 0;

    if (parentItem.items) {
      parentItem.items.forEach((childItem: any) => {
        // Only continue the recursion to activate parent items
        this.setActiveParents(childItem.items || [], childItem);
      });
    }
  }

  filterItems(items: any[], searchTerm: string): any[] {
    return items.reduce((filtered: any[], item) => {
      const foundInCurrentItem = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const filteredChildren = item.items
        ? this.filterItems(item.items, searchTerm)
        : [];

      if (foundInCurrentItem || filteredChildren.length > 0) {
        filtered.push({
          ...item,
          items: filteredChildren, // Keep only matched children
        });
      }
      return filtered;
    }, []);
  }

  notification_count: any = 0;

  get_notification_count() {
    var local_role_id: any = localStorage.getItem('role_id');
    let data = {
      flag: 'fetch_count',
      user_id: localStorage.getItem('user_id'),
    };

    if (local_role_id == 1 || local_role_id == 2) {
      this.adminService
        .get_notification_details_by_user(data)
        .subscribe((data: any) => {
          if (data.responseCode === 200) {
            if (data.data[0].count != 0) {
              this.notification_count = data.data[0].count;
            }
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
          }
        });
    } else {
      this.adminService
        .getIssueFeedbackNotification(data)
        .subscribe((data: any) => {
          if (data.responseCode === 200) {
            if (data.data[0].count != 0) {
              this.notification_count = data.data[0].count;
            }
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
          }
        });
    }
  }

  goToNotificationModule() {
    this.router.navigate(['/admin/notification']);
  }

  clear_power_tool_grphics() {
    this.map.remove(this.utility_layer);
    this.map.remove(this.land_development_layer);
    this.clearFeatureAssetForm();
    this.view.graphics.remove(this.search_asset_feature_graphics);
    for (var j = 0; j < this.land_development_layer_arr.length; j++) {
      this.view.graphics.remove(this.land_development_layer_arr[j]);
    }

    if (Object.keys(this.port_development_layer).length > 0) {
      var port_development_layer_layer_id_arr = [
        'Port Buildings-30',
        'Port Facilities-34',
        'Parking-31',
        'Pathways-32',
        'Lawn-33',
        'Port Amenities-52',
        'Sub-Station & DG-35',
        'Water Pumping Station-40',
        'Water Storage-41',
        'Fire Pumping Station-42',
        'Fire Water Storage-43',
        'Gate Complex-44',
      ];

      for (var j = 0; j < port_development_layer_layer_id_arr.length; j++) {
        this.map.remove(
          this.port_development_layer[
          'ports_layer_' + port_development_layer_layer_id_arr[j]
          ]
        );
        delete this.active_layer_on_map[port_development_layer_layer_id_arr[j]];
        delete this.port_development_layer[
          'ports_layer_' + port_development_layer_layer_id_arr[j]
        ];
      }
    }
  }

  addUtilization(from: any) {
    if (from == 'measurementBtn') {
      this.measurement_dashboard_click = this.measurement_dashboard_click + 1;

      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Measurement Tool'
      //   }
      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //     if (data.responseCode === 200) {
      //     }
      //   }, (error: any) => {
      //   });
      // }
    } else if (from == 'powertBtn') {
      this.power_btn_dashboard_click = this.power_btn_dashboard_click + 1;

      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Power Tool'
      //   }

      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //     if (data.responseCode === 200) {
      //     }
      //   }, (error: any) => {
      //   });
      // }
    }
  }

  async sketch_angle() {
    this.sketchVM_angle = null;
    await this.sktechViewModelColourSetterAngle();
    this.sketchVM_angle.create('polyline');
  }

  AnglecurrentGraphic: any;
  async sktechViewModelColourSetterAngle() {
    if (this.AnglecurrentGraphic) {
      this.view.graphics.remove(this.AnglecurrentGraphic);
    }

    const [SketchViewModel] = await loadModules([
      'esri/widgets/Sketch/SketchViewModel',
    ]);

    this.sketchVM_angle = new SketchViewModel({
      view: this.view,
      layer: this.graphicsLayer,
      updateOnGraphicClick: false,
      defaultUpdateOptions: {
        toggleToolOnClick: false,
      },
      polylineSymbol: {
        type: 'simple-line',
        color: '23ff00',
        outline: {
          color: '23ff00',
          width: 2,
        },
        width: 2,
        style: 'line',
      },
    });

    this.sketchVM_angle.on('create', (event: any) => {
      if (this.angle_click == 2) {
        this.AnglecurrentGraphic = event.graphic;
        //this.graphicsLayer.add(this.AnglecurrentGraphic);
        this.view.graphics.add(this.AnglecurrentGraphic);
        this.sketchVM_angle.complete();
      }
    });
  }

  add_text_click: boolean = false;
  TextpointGraphic: any;
  textPointGraphic_arr: any[] = [];
  textPointLat: any;
  textPointLong: any;

  addTextToMap() {
    this.toastService.show('Info', 'Click On Map', 'info');
    this.add_text_click = !this.add_text_click;
    this.view.on('click', (event: any) => {
      if (this.add_text_click) {
        this.toggleAddTextToMapModal();
        this.textPointLat = event.mapPoint.latitude;
        this.textPointLong = event.mapPoint.longitude;
      }
    });
  }

  async addTexttoMapGraphic() {
    const [Graphic, TextSymbol, Color] = await loadModules([
      'esri/Graphic',
      'esri/symbols/TextSymbol',
      'esri/Color',
    ]);
    const point = {
      type: 'point',
      longitude: this.textPointLong,
      latitude: this.textPointLat,
    };
    var textSymbol: any = new TextSymbol({
      text: this.addTextToMapForm.controls?.['text_name'].value,
      color: new Color([0, 0, 0]),
      font: {
        size: 12,
        family: 'Arial',
      },
      haloColor: new Color([255, 255, 255]),
      haloSize: 2,
    });
    var textPointGraphic = new Graphic({
      geometry: point,
      symbol: textSymbol,
    });
    this.view.graphics.add(textPointGraphic);
    this.textPointGraphic_arr.push(textPointGraphic);

    this.toggleAddTextToMapModal();
    this.add_text_click = false;
  }

  downloadLayerInfoFile(file_name: any) {
    window.open(
      environment.baseUrl + '/project/getfile/LayerAttachment/' + file_name
    );
  }

  cardData = [
    { value: '-', label: 'QC Nos', tooltip: null },
    { value: '-', label: 'CTR/Hr per QC', tooltip: null },
    { value: '-', label: 'QC Utilization', tooltip: null },
    { value: '-', label: 'TEUs', tooltip: null },
    //{ value: '', label: 'QC Utilization', tooltip: 'Port Utilization' },
  ];

  portlegends = [
    // { color: '#03A840', label: '> 60%' },
    // { color: '#E69200', label: '50-60 %' },
    // { color: '#C93636', label: '< 50 %' },
  ];

  public selectedEnergyFilterDate: Date = (() => {
    const d = new Date();
    d.setDate(d.getDate());
    return d;
  })();

  slideNewlefttoggle() {
    this.leftslidebox = !this.leftslidebox;
    this.isToolsDisabled = this.leftslidebox;
    if (this.isOpenEnergyPortal) {
      setTimeout(() => {
        this.energyOperationalDashboardComponent.onEnergyChartDateChange(this.selectedEnergyFilterDate);
        this.energyOperationalDashboardComponent.loadSolarChart();
        this.energyOperationalDashboardComponent.loadReactiveChart();
        // this.energyOperationalDashboardComponent.loadWindChart();
        // this.energyOperationalDashboardComponent.loadAlarmSolarChart();
        // this.energyOperationalDashboardComponent.loadAlarmWindChart();
        this.energyOperationalDashboardComponent.resizeEnergyChart();
      }, 500);
    }
    if (this.isMachinaryInfoOpened) {
      this.machineryOperationalDashboardComponent.getMachineUtilizationChartData();
      setTimeout(() => {
        // this.getMachineUtilizationChartData();
        this.machineryOperationalDashboardComponent.getMachinarySummaryDetails();
      }, 300);
    }

    if (this.isSpectraPortalOpen) {
      //this.spectraOperationalDashboardComponent.getSpectraChartData();
      setTimeout(() => {
        this.addBlockBoundaryOnMapWithBlockNo(this.spectraOperationalDashboardComponent.selectedBlock);
      }, 300);
    }
    // Listen for tab change event and trigger resize
    // const tabLinks = document.querySelectorAll('#portTabs a[data-bs-toggle="tab"]');
    // tabLinks.forEach(link => {
    //   link.addEventListener('shown.bs.tab', (event: any) => {
    //     this.resizeCharts();
    //   });
    // });

  }

  togglefilter() {
    this.filterform = !this.filterform;
  }


  uncheckedAllOperationalLayers() {
    this.selectedLayerList.forEach((category) => {
      if (category.items && category.items.length > 0) {
        category.items.forEach((subCategory) => {
          const checkbox = document.getElementById('check-' + subCategory.id) as HTMLInputElement;
          if (checkbox) {
            checkbox.checked = false;  // Uncheck the checkbox
          }
        });
      }
    });
    for (var i = 0; i < Object.keys(this.active_layer_on_map).length; i++) {
      this.map.remove(this.active_layer_on_map[Object.keys(this.active_layer_on_map)[i]]);
    }
  }

  search_drop_down_data: any[] = [];
  public listItems: any[] = [];
  public searchData: any[] = [];
  searchedAddressPointGraphic: any;
  onSubmitSearchPlaceForm(event: any) {
    //this.search_drop_down_data = [];
    //if(event.target.value.length >= 3){

    if (event == "") {
      //this.search_drop_down_data = [];
      this.view.graphics.remove(this.searchedAddressPointGraphic);
      return;
    }
    else {
      var url: any = 'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/suggest?';
      url += 'maxSuggestions=6';
      url += '&outSR=%7B%22latestWkid%22%3A3857%2C%22wkid%22%3A102100%7D';
      url += '&text=' + event;
      url += '&f=json';

      console.log(url);

      this.projectPlanService.get_search_address_place_data(url).subscribe((data: any) => {
        if (data.suggestions.length > 0) {
          this.search_drop_down_data = data.suggestions;
          //this.handleFilter(event.target.value);
        }
      });
    }
    //}
  }

  async getSearchedPlace(event: any) {

    const [Point, webMercatorUtils, Graphic] = await loadModules([
      "esri/geometry/Point",
      "esri/geometry/support/webMercatorUtils",
      "esri/Graphic"
    ]);
    this.view.graphics.remove(this.searchedAddressPointGraphic);
    const selected_value: any = this.search_drop_down_data.find(item => item.text === event);

    console.log(selected_value);

    var url: any = 'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?';
    url += 'SingleLine=' + selected_value.text;
    url += '&magicKey=' + selected_value.magicKey;
    url += '&maxLocations=6';
    url += '&outFields=Addr_type,Match_addr,StAddr,City';
    url += '&outSR=%7B%22latestWkid%22%3A3857%2C%22wkid%22%3A102100%7D';
    url += '&f=json';

    console.log(url);

    this.projectPlanService.get_search_address_place_extent(url).subscribe((data: any) => {

      if (data.candidates.length > 0) {
        var location: any = data.candidates[0].location;
        var latLong: any = webMercatorUtils.xyToLngLat(location.x, location.y);
        const point = {
          type: "point",
          longitude: latLong[0],
          latitude: latLong[1]
        };
        const simpleMarkerSymbol = {
          type: "simple-marker",
          color: [226, 119, 40],
          outline: {
            color: [255, 255, 255],
            width: 1
          }
        };
        this.searchedAddressPointGraphic = new Graphic({
          geometry: point,
          symbol: simpleMarkerSymbol
        });
        this.view.graphics.add(this.searchedAddressPointGraphic);
        let opts = {
          duration: 3000,
        };
        this.view.goTo({
          center: latLong,
          zoom: this.zoom,
          duration: 3000,
        });
      }
    });
  }

  village_dd_value: any[] = [];
  procurement_dd_value: any[] = [];
  holding_status_dd_value: any[] = [];
  revenue_number_value: any[] = [];
  featureGraphicLandSearch_arr: any[] = [];
  featureGraphicLandSearch: any;
  landSearchQueryWhereCondition: any;
  LAND_QUERY_GIS_ID: any = 151;

  async getFormValuesForRevenueLandSearch(for_field: any) {

    var project_id: any = localStorage.getItem('project_id');
    if (parseInt(project_id) == 7) {
      this.LAND_QUERY_GIS_ID = 151;
    } else if (parseInt(project_id) == 199) {
      this.LAND_QUERY_GIS_ID = 44;
    } else if (parseInt(project_id) == 224) {
      this.LAND_QUERY_GIS_ID = 50;
    }

    const [Graphic, GraphicsLayer, FeatureLayer, geometryEngine] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
      'esri/geometry/geometryEngine'
    ]);

    for (var j = 0; j < this.featureGraphicLandSearch_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicLandSearch_arr[j]);
    }

    this.featureGraphicLandSearch_arr = [];

    const revenueBoundaryLayer = await new FeatureLayer({
      url: this.projectPlanService.getCurrentProjectServiceUrl() + this.LAND_QUERY_GIS_ID,
      outFields: ['*'],
    });
    let query = revenueBoundaryLayer.createQuery();

    if (for_field == 'village') {

      this.village_dd_value = [];
      query.where = '1=1';
      query.outFields = ['Village'];
      query.returnDistinctValues = true;
      query.returnGeometry = false;
      query.f = 'pjson';
      revenueBoundaryLayer.queryFeatures(query).then((result) => {
        if (result.features.length > 0) {
          for (var i = 0; i < result.features.length; i++) {
            var attributes: any = result.features[i].attributes;
            this.village_dd_value.push(attributes);
          }
        }
      });
    }
    else if (for_field == 'procurement_status') {

      this.procurement_dd_value = [];
      var village_name: any = this.landSearchForm.controls?.['village'].value;

      if (village_name && village_name !== '') {
        query.where = "Village=" + "'" + village_name + "'";
      } else {
        query.where = "1=1";
      }

      //query.where = "Village_1=" + "'" + village_name + "'";
      query.outFields = ['Procurement_Status'];
      query.returnDistinctValues = true;
      query.returnGeometry = false;
      query.f = 'pjson';

      revenueBoundaryLayer.queryFeatures(query).then((result) => {
        if (result.features.length > 0) {
          for (var i = 0; i < result.features.length; i++) {
            var attributes: any = result.features[i].attributes;
            this.procurement_dd_value.push(attributes);
          }
        }
      });

    }

    else if (for_field == 'holding_status') {

      this.holding_status_dd_value = [];
      var village_name: any = this.landSearchForm.controls?.['village'].value;
      var procurement_value: any = this.landSearchForm.controls?.['procurement_status'].value;

      let whereConditions: string[] = [];
      if (village_name && village_name !== '') {
        whereConditions.push(`Village='${village_name}'`);
      }
      if (procurement_value && procurement_value !== '') {
        whereConditions.push(`Procurement_Status='${procurement_value}'`);
      }
      //query.where = "Village_1=" + "'" + village_name + "' AND Procurem_1= " + "'" + procurement_value + "'";
      const whereClause = whereConditions.length > 0 ? whereConditions.join(' AND ') : '1=1';
      this.landSearchQueryWhereCondition = whereClause;
      query.outFields = ['Holding_Status'];
      query.returnDistinctValues = true;
      query.returnGeometry = false;
      query.f = 'pjson';
      revenueBoundaryLayer.queryFeatures(query).then((result) => {
        if (result.features.length > 0) {
          for (var i = 0; i < result.features.length; i++) {
            var attributes: any = result.features[i].attributes;
            this.holding_status_dd_value.push(attributes);
          }
        }
      });
    }
    else if (for_field == 'revenue_no') {
      this.revenue_number_value = [];
      let whereConditions: string[] = [];
      if (village_name && village_name !== '') {
        whereConditions.push(`Village='${village_name}'`);
      }
      if (procurement_value && procurement_value !== '') {
        whereConditions.push(`Procurement_Status='${procurement_value}'`);
      }
      if (holding_status && holding_status !== '') {
        whereConditions.push(`Holding_Status='${holding_status}'`);
      }
      // query.where = "Village_1=" + "'" + village_name + "' AND Procurem_1= " + "'" + procurement_value
      //   + "' AND Holding_St =" + "'" + holding_status + "'";
      // this.landSearchQueryWhereCondition = "Village_1=" + "'" + village_name + "' AND Procurem_1= " + "'" + procurement_value
      //   + "' AND Holding_St =" + "'" + holding_status + "'";

      const whereClause = whereConditions.length > 0 ? whereConditions.join(' AND ') : '1=1';
      this.landSearchQueryWhereCondition = whereClause;
      query.where = whereClause;
      query.outFields = ['Revenue_No'];
      query.returnDistinctValues = true;
      query.returnGeometry = false;
      query.f = 'pjson';

      revenueBoundaryLayer.queryFeatures(query).then((result) => {
        if (result.features.length > 0) {
          for (var i = 0; i < result.features.length; i++) {
            var attributes: any = result.features[i].attributes;
            this.revenue_number_value.push(attributes);
          }
        }
      });
    }

    else if (for_field == 'submit') {

      let allGeometries = [];

      var village_name: any = this.landSearchForm.controls?.['village'].value;
      var procurement_value: any = this.landSearchForm.controls?.['procurement_status'].value;
      var holding_status: any = this.landSearchForm.controls?.['holding_status'].value;
      var revenue_no: any = this.landSearchForm.controls?.['revenue_no'].value;

      let whereConditions: string[] = [];
      if (village_name && village_name !== '') {
        whereConditions.push(`Village='${village_name}'`);
      }
      if (procurement_value && procurement_value !== '') {
        whereConditions.push(`Procurement_Status='${procurement_value}'`);
      }
      if (holding_status && holding_status !== '') {
        whereConditions.push(`Holding_Status='${holding_status}'`);
      }
      if (revenue_no && revenue_no !== '') {
        whereConditions.push(`Revenue_No='${revenue_no}'`);
      }

      // if (revenue_no != "" && revenue_no != null) {
      //   query.where = "Village_1=" + "'" + village_name + "' AND Procurem_1= " + "'" + procurement_value
      //     + "' AND Holding_St =" + "'" + holding_status + "' AND Revenue_Nu = " + "'" + revenue_no + "'";
      // }
      // else {
      //   query.where = this.landSearchQueryWhereCondition;
      // }

      query.where = whereConditions.length > 0 ? whereConditions.join(' AND ') : this.landSearchQueryWhereCondition;
      query.outFields = ['*'];
      query.returnDistinctValues = false;
      query.returnGeometry = true;
      query.f = 'pjson';

      //var url: any = this.projectPlanService.getCurrentProjectServiceUrl() + this.LAND_QUERY_GIS_ID + "/query?f=pjson"


      revenueBoundaryLayer.queryFeatures(query)
        .then((response) => {
          response.features.forEach((feature: any) => {
            allGeometries.push(feature.geometry);
            if (feature.geometry.type === 'polygon') {
              this.featureGraphicLandSearch = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-fill',
                  color: [0, 255, 255, 0.5],
                  style: 'solid',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
            } else if (feature.geometry.type === 'polyline') {
              this.featureGraphicLandSearch = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-line',
                  color: [255, 255, 0],
                  width: 2,
                },
                attributes: feature.attributes,
              });
            } else if (feature.geometry.type === 'point') {
              this.featureGraphicLandSearch = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-marker',
                  color: 'green',
                  size: '8px',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
            }
            if (this.featureGraphicLandSearch) {
              this.view.graphics.add(this.featureGraphicLandSearch);
              this.featureGraphicLandSearch_arr.push(
                this.featureGraphicLandSearch
              );
            }
          });
          if (allGeometries.length > 0) {
            const unionGeometry = geometryEngine.union(allGeometries);
            const extent = unionGeometry.extent;

            if (extent) {
              this.view.goTo(extent.expand(1.2));
            }
          }
          this.showFeatureTableContainer(
            '17-1',
            this.LAND_QUERY_GIS_ID,
            'Land Search Info',
            '',
            response,
            true
          );
        })
        .catch(function (error) {
          console.error('Error querying distinct values:', error);
        });
    }
  }


  classification_dd_value: any[] = [];
  sub_classification_dd_value: any[] = [];
  development_status_dd_value: any[] = [];
  phasing_value: any[] = [];

  featureGraphicLandSearchInformation_arr: any[] = [];
  featureGraphicLandSearchInformation: any;
  landSearchInformationQueryWhereCondition: any;
  LAND_INFORMATION_QUERY_GIS_ID: any = 157;

  async getFormValuesForMasterPlanningZoning(for_field: any) {

    // Classification -> Level_2
    // Sub_Classification -> Level_3
    // Development_Status
    // Phasing 

    var project_id: any = localStorage.getItem('project_id');
    if (parseInt(project_id) == 7) {
      this.LAND_INFORMATION_QUERY_GIS_ID = 157;
    } else if (parseInt(project_id) == 199) {
      this.LAND_INFORMATION_QUERY_GIS_ID = 6;
    }

    const [Graphic, GraphicsLayer, FeatureLayer, geometryEngine] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
      'esri/geometry/geometryEngine'
    ]);

    for (var j = 0; j < this.featureGraphicLandSearchInformation_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicLandSearchInformation_arr[j]);
    }

    this.featureGraphicLandSearchInformation_arr = [];

    const revenueBoundaryLayer = await new FeatureLayer({
      url: this.projectPlanService.getCurrentProjectServiceUrl() + this.LAND_INFORMATION_QUERY_GIS_ID,
      outFields: ['*'],
    });
    let query = revenueBoundaryLayer.createQuery();


    if (for_field == 'classification') {

      this.classification_dd_value = [];
      query.where = '1=1';
      query.outFields = ['Level_2'];
      query.returnDistinctValues = true;
      query.returnGeometry = false;
      query.f = 'pjson';
      revenueBoundaryLayer.queryFeatures(query).then((result) => {
        if (result.features.length > 0) {
          for (var i = 0; i < result.features.length; i++) {
            var attributes: any = result.features[i].attributes;
            this.classification_dd_value.push(attributes);
          }
        }
      });
    }
    else if (for_field == 'sub_classification') {

      this.sub_classification_dd_value = [];
      var classification_name: any = this.landInformationForm.controls?.['classification'].value;
      let whereClause = '1=1'; // default if no condition
      if (classification_name && classification_name !== '') {
        whereClause = `Level_2='${classification_name}'`;
      }
      //query.where = "Level_2=" + "'" + classification_name + "'";
      query.where = whereClause;
      //query.where = "Level_2=" + "'" + classification_name + "'";
      query.outFields = ['Level_3'];
      query.returnDistinctValues = true;
      query.returnGeometry = false;
      query.f = 'pjson';

      revenueBoundaryLayer.queryFeatures(query).then((result) => {
        if (result.features.length > 0) {
          for (var i = 0; i < result.features.length; i++) {
            var attributes: any = result.features[i].attributes;
            this.sub_classification_dd_value.push(attributes);
          }
        }
      });

    }

    else if (for_field == 'development_status') {

      this.development_status_dd_value = [];
      var classification_name: any = this.landInformationForm.controls?.['classification'].value;
      var sub_classification_value: any = this.landInformationForm.controls?.['sub_classification'].value;

      let whereConditions: string[] = [];
      if (classification_name && classification_name !== '') {
        whereConditions.push(`Level_2='${classification_name}'`);
      }
      if (sub_classification_value && sub_classification_value !== '') {
        whereConditions.push(`Level_3='${sub_classification_value}'`);
      }
      //query.where = "Level_2=" + "'" + classification_name + "' AND Level_3= " + "'" + sub_classification_value + "'";
      query.where = whereConditions.length > 0 ? whereConditions.join(' AND ') : '1=1';
      query.outFields = ['Developmen'];
      query.returnDistinctValues = true;
      query.returnGeometry = false;
      query.f = 'pjson';
      revenueBoundaryLayer.queryFeatures(query).then((result) => {
        if (result.features.length > 0) {
          for (var i = 0; i < result.features.length; i++) {
            var attributes: any = result.features[i].attributes;
            this.development_status_dd_value.push(attributes);
          }
        }
      });
    }

    else if (for_field == 'phasing') {

      this.phasing_value = [];
      var classification_name: any = this.landInformationForm.controls?.['classification'].value;
      var sub_classification_value: any = this.landInformationForm.controls?.['sub_classification'].value;
      var development_status: any = this.landInformationForm.controls?.['development'].value;
      let whereConditions: string[] = [];
      if (classification_name && classification_name !== '') {
        whereConditions.push(`Level_2='${classification_name}'`);
      }
      if (sub_classification_value && sub_classification_value !== '') {
        whereConditions.push(`Level_3='${sub_classification_value}'`);
      }
      if (development_status && development_status !== '') {
        whereConditions.push(`Developmen='${development_status}'`);
      }
      //query.where = "Level_2=" + "'" + classification_name + "' AND Level_3= " + "'" + sub_classification_value + "' AND Developmen =" + "'" + development_status + "'";
      query.where = whereConditions.length > 0 ? whereConditions.join(' AND ') : '1=1';
      query.outFields = ['Phasing'];
      query.returnDistinctValues = true;
      query.returnGeometry = false;
      query.f = 'pjson';

      revenueBoundaryLayer.queryFeatures(query).then((result) => {
        if (result.features.length > 0) {
          for (var i = 0; i < result.features.length; i++) {
            var attributes: any = result.features[i].attributes;
            this.phasing_value.push(attributes);
          }
        }
      });
    }

    else if (for_field == 'submit') {

      let allGeometries = [];
      var classification_name: any = this.landInformationForm.controls?.['classification'].value;
      var sub_classification_value: any = this.landInformationForm.controls?.['sub_classification'].value;
      var development_status: any = this.landInformationForm.controls?.['development'].value;
      var phasing_value: any = this.landInformationForm.controls?.['phasing'].value;

      let whereConditions: string[] = [];
      if (classification_name && classification_name !== '') {
        whereConditions.push(`Level_2='${classification_name}'`);
      }
      if (sub_classification_value && sub_classification_value !== '') {
        whereConditions.push(`Level_3='${sub_classification_value}'`);
      }
      if (development_status && development_status !== '') {
        whereConditions.push(`Developmen='${development_status}'`);
      }
      if (phasing_value && phasing_value !== '') {
        whereConditions.push(`Phasing='${phasing_value}'`);
      }

      // query.where = "Level_2=" + "'" + classification_name + "' AND Level_3= " + "'" + sub_classification_value
      //   + "' AND Developmen =" + "'" + development_status + "' AND Phasing = " + "'" + phasing_value + "'";
      query.where = whereConditions.length > 0 ? whereConditions.join(' AND ') : '1=1';
      query.outFields = ['*'];
      query.returnDistinctValues = false;
      query.returnGeometry = true;
      query.f = 'pjson';

      revenueBoundaryLayer.queryFeatures(query)
        .then((response) => {
          response.features.forEach((feature: any) => {
            allGeometries.push(feature.geometry);
            if (feature.geometry.type === 'polygon') {
              this.featureGraphicLandSearchInformation = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-fill',
                  color: [0, 255, 255, 0.5],
                  style: 'solid',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
            } else if (feature.geometry.type === 'polyline') {
              this.featureGraphicLandSearchInformation = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-line',
                  color: [255, 255, 0],
                  width: 2,
                },
                attributes: feature.attributes,
              });
            } else if (feature.geometry.type === 'point') {
              this.featureGraphicLandSearchInformation = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-marker',
                  color: 'green',
                  size: '8px',
                  outline: {
                    color: 'white',
                    width: 1,
                  },
                },
                attributes: feature.attributes,
              });
            }
            if (this.featureGraphicLandSearchInformation) {
              this.view.graphics.add(this.featureGraphicLandSearchInformation);
              this.featureGraphicLandSearchInformation_arr.push(
                this.featureGraphicLandSearchInformation
              );
            }
          });
          if (allGeometries.length > 0) {
            const unionGeometry = geometryEngine.union(allGeometries);
            const extent = unionGeometry.extent;

            if (extent) {
              this.view.goTo(extent.expand(1.2));
            }
          }

          this.showFeatureTableContainer(
            '16-1',
            this.LAND_INFORMATION_QUERY_GIS_ID,
            'Land Information',
            '',
            response,
            true
          );


        })
        .catch(function (error) {
          console.error('Error querying distinct values:', error);
        });
    }



  }

  clearRevenueLandSearch(from: any) {

    if (from == 'land_search') {
      for (var j = 0; j < this.featureGraphicLandSearch_arr.length; j++) {
        this.view.graphics.remove(this.featureGraphicLandSearch_arr[j]);
      }
      this.featureGraphicLandSearch_arr = [];
      this.landSearchForm.reset();

      for (var i = 0; i < Object.keys(this.featureTableGraphicQueryArray).length; i++) {
        this.view.graphics.remove(this.featureTableGraphicQueryArray[Object.keys(this.featureTableGraphicQueryArray)[i]]);
      }
      this.featureTableGraphicQueryArray = [];
      this.dismiss_datatable();
    }
    else if (from == 'land_search_info') {

      for (var k = 0; k < this.featureGraphicLandSearchInformation_arr.length; k++) {
        this.view.graphics.remove(this.featureGraphicLandSearchInformation_arr[k]);
      }

      this.featureGraphicLandSearchInformation_arr = [];
      this.landInformationForm.reset();
      for (var i = 0; i < Object.keys(this.featureTableGraphicQueryArray).length; i++) {
        this.view.graphics.remove(this.featureTableGraphicQueryArray[Object.keys(this.featureTableGraphicQueryArray)[i]]);
      }
      this.featureTableGraphicQueryArray = [];
      this.dismiss_datatable();
    }

  }

  dismiss_datatable() {
    const buttonElement = this.featureTableContainer.nativeElement;
    const collapseInstance = new bootstrap.Collapse(
      '#feature-table-container',
      {
        toggle: false,
      }
    );
    collapseInstance.hide();
  }

  project_details: any;
  async goToAnotherProjectSite() {
    this.selectedLayerList = [];
    this.default_layer_map = {};
    localStorage.setItem('default_layer_map', "{}");
    localStorage.setItem('selectedLayerList', "[]");
    localStorage.setItem("project_id", this.project_details.project_id);
    localStorage.setItem("project_lat", this.project_details.project_lat);
    localStorage.setItem("project_long", this.project_details.project_long);
    localStorage.setItem("project_name", this.project_details.project_name);
    localStorage.setItem("service_url", this.project_details.service_url);
    localStorage.setItem("location", this.project_details.location);
    localStorage.setItem("is_merged_service", this.project_details.is_merged_service);
    this.current_project_name = this.project_details.project_name;

    var project_id: any = localStorage.getItem("project_id");

    if (parseInt(project_id) == 7) {
      this.business_name = "Port"
      this.operationalDashboardStatus = true;
      this.default_layer_on = [10];
    }
    else if (parseInt(project_id) == 199) {
      this.business_name = "Cement";
      this.operationalDashboardStatus = false;
      this.default_layer_on = [7];
    } else if (parseInt(project_id) == 224) {
      this.business_name = "Hybrid"
      this.operationalDashboardStatus = false;
    }
    if (this.project_details.project_id == 224) {
      this.router.navigate(['/khavda-plan']);
    } else {
      this.router.navigate(['/project-plan']);
    }


    this.center = [parseFloat(this.project_details.project_long), parseFloat(this.project_details.project_lat)];
    this.zoomToHome();
    var modal_popup: any = document.getElementById("closeAddProjectPopUp");
    modal_popup.click();
    this.get_all_predefined_query();
    this.initialize_layer_panel();
    await this.getOperationalLayerList();
    await this.fetchLegendData();
    await this.defaultOnLayerList();
    await this.showOperationalLayerOnMap();
    await this.get_bookmark();
    //await this.addDefaultLayerOnMap();
    this.selectedFilter = 'layerfilter';

    for (var i = 0; i < Object.keys(this.active_layer_on_map).length; i++) {
      var layer: any = this.active_layer_on_map[Object.keys(this.active_layer_on_map)[i]];
      this.map?.remove(layer);
    }
    this.active_layer_on_map = [];
    //this.fetchOrthoImage('ortho');
  }


  getProjectDetails(event: any) {
    if (event.target.selectedOptions) {
      this.project_details = {
        project_id: event.target.value,
        project_lat: event.target.selectedOptions[0].attributes.latitude.value,
        project_long: event.target.selectedOptions[0].attributes.longitude.value,
        project_name: event.target.selectedOptions[0].attributes.project_name.value,
        service_url: event.target.selectedOptions[0].attributes.service_url.value
      }
    }
  }

  async getArcgisToken() {
    const token = localStorage.getItem("arcgis_token");
    if (token) {
      return token;
    } else {
      var esri_token: any;
      await this.arcgisAuthenticationService.get_arcgis_token().subscribe(async (data: any) => {
        if (data.responseCode === 200) {
          esri_token = data?.data?.[0]?.token;
          if (esri_token) {
            localStorage.setItem('arcgis_token', esri_token);
            //console.log('ArcGIS token saved to localStorage:', token);
          } else {
            console.warn('No token found in response');
          }
        }
      })
      return esri_token;
    }
  }


  globalSearchQuery: string = '';
  globalSearchResults: any[] = [];
  globalLayerSearch: string = '';

  GlobalSearchLayerPanel(event: any): void {
    const query = event.target.value.toLowerCase();
    this.globalSearchQuery = query;

    if (!query) {
      this.globalSearchResults = [];
      return;
    }

    this.globalSearchResults = [];

    this.menuItems.forEach(item => {
      this.recursiveSearchOnlyDeepest(item, query);
    });
  }

  // Recursive search — only at the deepest level
  recursiveSearchOnlyDeepest(item: any, query: string): void {
    // If item has children, don't search it — go deeper
    if (Array.isArray(item.items) && item.items.length > 0) {
      item.items.forEach(subItem => this.recursiveSearchOnlyDeepest(subItem, query));
      return; // Skip current item
    }

    // If item has categories, recurse into those
    if (Array.isArray(item.categories) && item.categories.length > 0) {
      item.categories.forEach(category => this.recursiveSearchOnlyDeepest(category, query));
      return; // Skip current item
    }

    // No deeper children — safe to search here
    if (item?.name?.toLowerCase().includes(query)) {
      this.globalSearchResults.push(item);
    }
  }

  openSearchedLayerFromPanel(selected_item: any) {
    this.globalSearchResults = [];
    for (let i = 0; i < this.menuItems.length; i++) {
      const level1 = this.menuItems[i];

      // Match at level 1
      // if (level1.id === selected_item.id) {
      //   this.setActiveItem(level1.id);
      //   console.log(level1.name);
      //   return;
      // }

      if (level1.items && level1.items.length > 0) {
        for (let j = 0; j < level1.items.length; j++) {
          const level2 = level1.items[j];

          // Match at level 1
          if (level2.id === selected_item.id) {
            this.setActiveItem(level1.id - 1);
            this.searchAndFlag(level2.name, level1.id - 1);
            this.searchQuery[level1.id - 1] = level2.name;
            console.log(level2.name);
            this.globalLayerSearch = "";
            return;
          }

          if (level2.items && level2.items.length > 0) {
            for (let k = 0; k < level2.items.length; k++) {
              const level3 = level2.items[k];

              // Match at level 2
              if (level3.id === selected_item.id) {
                this.setActiveItem(level1.id - 1);
                this.searchAndFlag(level3.name, level1.id - 1);
                this.searchQuery[level1.id - 1] = level3.name;
                console.log(level3.name);
                this.globalLayerSearch = "";
                return;
              }

              if (level3.items && level3.items.length > 0) {
                for (let l = 0; l < level3.items.length; l++) {
                  const level4 = level3.items[l];

                  // Match at level 3
                  if (level4.id === selected_item.id) {
                    this.setActiveItem(level1.id - 1);
                    this.searchAndFlag(level4.name, level1.id - 1);
                    this.searchQuery[level1.id - 1] = level4.name;
                    console.log(level4.name);
                    this.globalLayerSearch = "";
                    return;
                  }
                }
              }
            }
          }
        }
      }
    }
    console.warn("Layer not found:", selected_item);
  }

  async addAssetsOnMapbySearch(event: any) {
    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);

    var searched_layer: any = new FeatureLayer({
      url: "https://map.bhagalpursmartcity.co.in/server/rest/services/BSCL_Map_Package_V4/FeatureServer" + "/4",
      outFields: ["*"]
    });

    this.map?.add(searched_layer);

    //     searchFields: ["name", "address"],
    //     displayField: "name",
    // //suggestionTemplate: "{Name}, Party: {Party}",
    // exactMatch: false,
    // outFields: ["name", "address", "wrd_id"],
    // placeholder: "State Bank of India",
    // name: "Banks",
    // zoomScale: 500


  }

  asset_drop_down_data: any;

  async searchByAsset(event: any) {
    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);

    var searched_layer: any = new FeatureLayer({
      url: "https://map.bhagalpursmartcity.co.in/server/rest/services/BSCL_Map_Package_V4/FeatureServer" + "/4",
      outFields: ["*"]
    });
  }

  async getAllLayersForAssetSearch() {
    const [Graphic, GraphicsLayer, FeatureLayer, Search] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
      'esri/widgets/Search'
    ]);
    this.asset_layers_data = [];
    let form_data = { "project_id": localStorage.getItem('project_id') };
    this.projectPlanService.get_assest_search_layers(form_data).subscribe((data: any) => {
      if (data.responseCode == 200) {
        if (data.data.length) {
          this.asset_layers_data = data.data;
        }
      }
    });
  }

  selected_layerid_for_asset_search: any;
  selected_fields_for_asset_search: any;
  input_value_for_asset: any;

  getLayerIdNameandFieldForSearch(event: any) {
    if (event.target.attributes.layer_id) {
      this.selected_layerid_for_asset_search = event.target.attributes.layer_id.value;
    }
    if (event.target.attributes.field_name) {
      this.selected_fields_for_asset_search = event.target.attributes.field_name.value;
    }
  }



  async getAssetValueByUserInputForSearch(user_input_value_for_asset: any) {

    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);

    if (this.selected_layerid_for_asset_search) {
      var adaniLayer = await new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(this.selected_layerid_for_asset_search),
        outFields: ['*'],
      });

      let query = adaniLayer.createQuery();

      query.where = `${this.selected_fields_for_asset_search} LIKE '%${user_input_value_for_asset}%'`;

      // var field_arr: string[] = this.selected_fields_for_asset_search.split(",");
      // query.where = "";

      // for (var i = 0; i < field_arr.length; i++) {
      //   let field = field_arr[i].trim();

      //   if (i > 0) {
      //     query.where += " OR ";
      //   }

      //   query.where += `${field} LIKE '%${this.input_value_for_asset}%'`;
      // }
      //query.where = '1=1';
      query.outFields = [this.selected_fields_for_asset_search];
      query.returnGeometry = false;
      //      query.where = "state_name IN ( 'California' )";
      this.assetsource = [];
      adaniLayer.queryFeatures(query).then((result) => {
        if (result.features.length) {
          for (var j = 0; j < result.features.length; j++) {
            this.assetsource.push(result.features[j].attributes[this.selected_fields_for_asset_search]);
          }
        }

      });

    }
    else {
      this.toastService.show('Error', 'Something Went Wrong', 'error');
    }
  }


  async highlightSearchAssetOnMap(event: any) {

    // ----------------------------
    // 1) REMOVE OLD GRAPHICS
    // ----------------------------
    if (this.search_asset_feature_graphics?.length > 0) {
      this.search_asset_feature_graphics.forEach(g => this.view.graphics.remove(g));
    }
    this.search_asset_feature_graphics = [];

    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);

    const adaniLayer = new FeatureLayer({
      url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(this.selected_layerid_for_asset_search),
      outFields: ['*'],
    });

    let query = adaniLayer.createQuery();
    query.where = `${this.selected_fields_for_asset_search} = '${event}'`;
    query.outFields = ['*'];
    query.returnGeometry = true;

    adaniLayer.queryFeatures(query).then((response) => {

      let geometries: any[] = [];

      response.features.forEach((feature: any) => {

        let symbol: any;

        if (feature.geometry.type === 'polygon') {
          symbol = {
            type: 'simple-fill',
            color: [0, 255, 255, 0.5],
            outline: { color: 'white', width: 1 }
          };
        } else if (feature.geometry.type === 'polyline') {
          symbol = {
            type: 'simple-line',
            color: [255, 255, 0],
            width: 2
          };
        } else {
          symbol = {
            type: 'simple-marker',
            color: 'green',
            size: '8px',
            outline: { color: 'white', width: 1 }
          };
        }

        const graphic = new Graphic({
          geometry: feature.geometry,
          symbol,
          attributes: feature.attributes
        });

        // Store in array
        this.search_asset_feature_graphics.push(graphic);

        // Add to map
        this.view.graphics.add(graphic);

        geometries.push(feature.geometry);
      });

      // ----------------------------
      // 3) CAMERA FOCUS ON ALL
      // ----------------------------
      if (geometries.length === 1) {
        this.view.goTo({
          target: geometries[0],
          zoom: 18
        });
      } else if (geometries.length > 1) {
        const extents = geometries.map(g => g.extent).filter(e => e);
        if (extents.length > 0) {
          const unionExtent = extents.reduce((acc, cur) => acc.union(cur));
          this.view.goTo(unionExtent.expand(1.5)); // add padding
        }
      }

    });
  }


  /*
  onOrthoToggle(checked: boolean): void {
    if (checked) {
      this.fetchOrthoImage('ortho');
    } else {
      if (this.active_ortho_image.hasOwnProperty('ortho')) {
        this.map.remove(this.active_ortho_image['ortho']);
        delete this.active_ortho_image['ortho'];
      }
    }
  }*/

  async loadRasterDataFromLayerPanel(gis_layer_id: any, checked: any, layer_name: any) {

    const [
      geometryEngine,
      Graphic,
      FeatureLayer,
      geometryService,
      ProjectParameters,
      webMercatorUtils,
      MapImageLayer,
    ] = await loadModules([
      'esri/geometry/geometryEngine',
      'esri/Graphic',
      'esri/layers/FeatureLayer',
      'esri/rest/geometryService',
      'esri/rest/support/ProjectParameters',
      'esri/geometry/support/webMercatorUtils',
      'esri/layers/MapImageLayer',
    ]);

    if (checked) {
      var Orthourl = "";
      if (this._curr_project_id == 224) {
        Orthourl = environment.khavdaOrthoImageUrl
      } else {
        Orthourl = environment.serviceUrl + "Sanghipuram_Master_plan/MapServer";
      }
      const orthoImageLayer = new MapImageLayer({
        url: Orthourl,
        title: "Ortho Image",
        sublayers: [
          {
            id: 0,
            visible: true
          }
        ]
      });

      await orthoImageLayer.load();
      this.map.add(orthoImageLayer);
      this.map?.reorder(orthoImageLayer, 0);
      this.reOrderLayerList();
      orthoImageLayer.when(() => {
        this.view.goTo(orthoImageLayer.fullExtent).catch((error) => { });
      });
      this.active_ortho_image[layer_name] = orthoImageLayer;
    }
    else {
      this.map.remove(this.active_ortho_image[layer_name]);
    }
  }

  default_layer_map: any = JSON.parse(localStorage.getItem("default_layer_map")) || {};
  async addDefaultLayerOnMap() {
    var layerList: any[] = JSON.parse(localStorage.getItem('default_layer_map'));
    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);
    if (layerList) {
      for (var j = 0; j < Object.keys(layerList).length; j++) {
        try {
          var gis_id: any = layerList[Object.keys(layerList)[j]];
          const adaniLayer = await new FeatureLayer({
            // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
            url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
            outFields: ['*'],
          });
          await adaniLayer.load();
          this.map?.add(adaniLayer);
          this.opts_layer.include.push(adaniLayer);
          this.active_layer_on_map[Object.keys(layerList)[j]] =
            adaniLayer;
          for (var i = 0; i < layerList.length; i++) {
            const layer: any = layerList[i];
            if (layer.items.length > 0) {
              this.module_name[layer.name] = layer.name;
            }
          }

          this.swipeTool('panel');
          this.OpacityTool('panel');
          //this.zoomToLayer(adaniLayer);
          this.get_feature_layer_spatial();
          this.get_source_layer_in_by_layer_proximity();
          this.updateLegend();
          // this.reOrderLayerList();
          this.map?.reorder(this.graphicsLayer, this.map.layers.length - 1);
          // const layerIndex = layerList.findIndex(l => l.items[0].gis_id === item.gis_id);
          // this.map?.reorder(adaniLayer,layerIndex);
          this.reOrderLayerList();
        } catch (e) {
          console.log(e);
        }
      }
      var selected_layer_list: any = JSON.parse(localStorage.getItem("selectedLayerList"));
      if (selected_layer_list.length) {
        this.selectedLayerList = selected_layer_list;
        this.activateMenuItems(this.menuItems, selected_layer_list);
      }
    }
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


  isPortalVisible = false;
  portalTelecomeToggled = false;
  portalEnergyToggled = false;
  portalFleetxToggled = false;
  portalSpectraToggled = false;

  onPortalToggled(state: any) {
    this.isPortalVisible = state;
  }
  onPortalTelecomeToggled(state: any) {
    this.portalTelecomeToggled = state;
  }
  onPortalEnergyToggled(state: any) {
    this.portalEnergyToggled = state;
  }
  onPortalFleetxToggled(state: any) {
    this.portalFleetxToggled = state;
  }
  onPortalSpectraToggled(state: any) {
    this.portalSpectraToggled = state;
  }

  // CC Tech Changes
  private async runWithDelayedLoader(task: () => Promise<void>): Promise<void> {

    let loaderStarted = false;
    const timer = setTimeout(() => {
      loaderStarted = true;
      this.ngxUiService.startLoader('uixLoader');
    }, 500);

    try {
      await task();
    } finally {
      clearTimeout(timer);
      if (loaderStarted) {
        this.ngxUiService.stopLoader('uixLoader');
      }
    }
  }

  droneSurveyFeatureHighlight: any;
  droneSurveyFeatureHighlight_arr: any[] = [];
  async addBlockBoundaryOnMapWithBlockNo(block_no: any) {

    if (!this.leftslidebox) {
      this.view.graphics.remove(this.droneSurveyFeatureHighlight);
      return;
    }
    if (this.spectraOperationalDashboardComponent.activeTab == "Block/Inverter Progress") {
      return;
      var selected_block_no = block_no;
      //selected_block_no = "A5_BLK05";
      const [FeatureTable, FeatureLayer, Swipe, Graphic] = await loadModules([
        'esri/widgets/FeatureTable',
        'esri/layers/FeatureLayer',
        'esri/widgets/Swipe',
        'esri/Graphic',
      ]);

      var chartFeatureLayer: any = new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectServiceUrl() + 45
      });
      this.view.graphics.remove(this.droneSurveyFeatureHighlight);
      let query = chartFeatureLayer.createQuery();
      query.where = "Block_No = '" + selected_block_no + "'";

      chartFeatureLayer.queryFeatures(query).then((response: any) => {

        response.features.forEach((feature: any) => {

          if (feature.geometry.type == 'polygon') {
            this.droneSurveyFeatureHighlight = new Graphic({
              geometry: feature.geometry,
              symbol: {
                type: 'simple-fill',
                color: [0, 255, 255, 0.5],
                style: 'solid',
                outline: { color: 'white', width: 1 },
              },
            });
            this.view.graphics.add(this.droneSurveyFeatureHighlight);
            this.view.extent = this.droneSurveyFeatureHighlight.geometry.extent;
            this.view.zoom = 15;
            this.droneSurveyFeatureHighlight_arr.push(this.droneSurveyFeatureHighlight);
          }
        });
      });
    }
  }

}
