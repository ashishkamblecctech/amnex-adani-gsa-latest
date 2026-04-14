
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

import { LegendJson } from './legend-data';
import { powerToolLegend } from './legend-data';
import { MapType } from './map-types';
import { DevelopmentService } from '../../common/services/development.service';
import { LoginService } from '../../common/services/login.service';
import { ProjectPlanService } from '../../common/services/project-plan.service';
import { environment } from '../../../environments/environment.development';
import { PlatformService } from '../../common/services/platform.service';
import { loadModules } from 'esri-loader';
import esri = __esri;
import { ToastService } from '../../common/services/toast.service';
import * as XLSX from 'xlsx';
import { CommonService } from '../../common/services/common.service';
import { DashboardService } from '../../common/services/dashboard.service';
import { saveAs } from 'file-saver';
import {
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
import { Subscription } from 'rxjs';
import * as echarts from 'echarts';
import { FileUploadComponent } from '../../common/components/file-upload/file-upload.component';
import { ArcgisAuthenticationService } from '../../common/services/arcgis-authentication.service';

declare const bootstrap: any;

interface Bookmark {
  name: string;
  image: string;
  startDate: string;
  endDate: string;
}
interface ToolStatus {
  tools_id: number;
  tools_name: string;
  is_enable: boolean;
}
@Component({
  selector: 'app-project-plan',
  templateUrl: './project-plan.component.html',
  styleUrl: './project-plan.component.scss',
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
export class ProjectPlanComponent implements OnInit, AfterViewInit, OnDestroy {
  // @ViewChild('corridor_attachment', { static: false })
  // corridor_attachment: ElementRef;
  @ViewChild('import_kml_attachment', { static: false })
  import_kml_attachment: ElementRef;

  @ViewChild('fileUploadJpg', { static: false }) fileUploadJpg: FileUploadComponent;
  @ViewChild('import_kml_attachment_import', { static: false }) import_kml_attachment_import: FileUploadComponent;

  @ViewChild('proximity_by_polygon_attachment', { static: false }) proximity_by_polygon_attachment: FileUploadComponent;
  @ViewChild('corridor_attachment', { static: false }) corridor_attachment: FileUploadComponent;
  @ViewChild('coordinate_search_excel_attachment', { static: false }) coordinate_search_excel_attachment: FileUploadComponent;
  @ViewChild('spatial_analysis_attachment', { static: false }) spatial_analysis_attachment: FileUploadComponent;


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
  // strokeFillForm =  new FormGroup({
  //   stroke_colour: new FormControl('' , [Validators.required]),
  //   fill_colour: new FormControl('' , [Validators.required])
  // });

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

  //Esri Map
  private map: esri.Map | undefined;
  private mapViewProperties: esri.MapViewProperties | undefined;
  private view: any;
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
  private exclude_layer_gis_id_info: any[] = [10, 63, 300]; // [2];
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

  containersChart!: echarts.ECharts;
  utilizationChart!: echarts.ECharts;
  selectedOptionoperational: string = 'TrendYr';
  isContainersTrendActive: boolean = false;
  isUtilizationActive: boolean = false;
  isexpandchart: boolean = false;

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
    private cdr: ChangeDetectorRef,
    private filterPipe: FilterPipe,
    private authservice: AuthService,
    private adminService: AdminService,
    private performanceDashboardService: PerformanceDashboardService,
    private loaderService: LoaderService,
    private arcgisAuthenticationService: ArcgisAuthenticationService,
    private eRef: ElementRef
  ) {
    this.searchData = this.listItems.slice();
    this.addProjectForm = this.fb.group({});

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
  }

  ngOnInit(): void {
    var project_name: any = localStorage.getItem("project_name");
    this.current_project_name = project_name;

    var project_id: any = localStorage.getItem("project_id");

    if (parseInt(project_id) == 7) {
      this.business_name = "Port"
      this.operationalDashboardStatus = true;
      this.default_layer_on = [10];
    }
    else if (parseInt(project_id) == 199 || parseInt(project_id) == 85 || parseInt(project_id) == 84) {
      this.business_name = "Cement"
      this.operationalDashboardStatus = false;
      this.default_layer_on = [300];
    }
    else if (parseInt(project_id) == 213) {
      this.business_name = "RMRW";
      // this.operationalDashboardStatus = false;
      this.default_layer_on = [8];
    }else if(parseInt(project_id) == 12 || parseInt(project_id) == 1) {
      this.business_name = "Port"
      this.operationalDashboardStatus = false;
      this.default_layer_on = [10];
    }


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

    window.addEventListener('resize', () => this.resizeChart());
  }

  async initializeAsyncFunctions() {
    await this.getOperationalLayerList();
    //await this.fetchOrthoImage('ortho');
    await this.fetchLegendData();
    await this.defaultOnLayerList();
    await this.showOperationalLayerOnMap();
    //await this.addDefaultLayerOnMap();
    this.getGISToolsStatus();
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
          //console.log(data);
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

  toggleCategory(event: Event, i: number, j: number, category: any) {
    event.preventDefault();
    event.stopPropagation(); // Prevent event from propagating upwards
    // Check if the parent category (module_id) already exists in selectedLayerList
    let existingLayer = this.selectedLayerList.find(
      (layer) => layer.module_id === category.module_id
    );
    if (existingLayer) {
      existingLayer.active = true;
      // Parent category exists, check if the child item (id) is already present
      let existingItem = existingLayer.items.find(
        (item) => item.id === category.id
      );
      if (!existingItem) {
        // If the child item is not present, add it
        existingLayer.items.push({
          id: category.id,
          gis_id: category.gis_id,
          name: category.name,
          active: true,
          items: [],
        });
      }
      localStorage.setItem('selectedLayerList', JSON.stringify(this.selectedLayerList));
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
            active: true,
            items: [],
          },
        ],
      });
      localStorage.setItem('selectedLayerList', JSON.stringify(this.selectedLayerList));
      setTimeout(() => this.scrollToBottom(), 0);
    }

    if (event != null) {
      this.showHideLayer(event, category, 'menu');
    }
  }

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
      
    });    
    if (project_id == 7 && subCategory.gis_id != this.default_layer_on[0]) {
      localStorage.setItem("selectedLayerList", JSON.stringify(this.selectedLayerList));
    }
    if (project_id == 199 && subCategory.gis_id != this.default_layer_on[0]) {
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
      const [Print, PrintTemplate, PrintParameters] = await loadModules([
        'esri/rest/print',
        'esri/rest/support/PrintTemplate',
        'esri/rest/support/PrintParameters',
      ]);

      //const url = "https://utility.arcgisonline.com/arcgis/rest/services/Utilities/PrintingTools/GPServer/Export%20Web%20Map%20Task";
      const url = environment.serviceUrl + 'Utilities/PrintingTools/GPServer/Export%20Web%20Map%20Task';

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
      this.center = [parseFloat(long), parseFloat(lat)];

      const [EsriMap, EsriMapView, GraphicsLayer, Compass] =
        await loadModules([
          'esri/Map',
          'esri/views/MapView',
          'esri/layers/GraphicsLayer',
          'esri/widgets/Compass'
        ]);

      this.graphicsLayer = new GraphicsLayer();

      const mapProperties: esri.MapProperties = {
        basemap: this.basemap,
        layers: [this.graphicsLayer],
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
          //components: ["attribution"]
          components: ['scaleBar'],
        },
      };
      this.view = new EsriMapView(this.mapViewProperties);

      this.view.when(() => {
        //this.view.resize();
        this.mapLoaded();
        if (this.basemap === 'satellite') {
          this.googleHybridBaseMap();
        }
      });

      //OverView Map start
      const mapPropertiesOverView: esri.MapProperties = {
        basemap: this.basemap,
      };
      this.mapOverView = new EsriMap(mapPropertiesOverView);
      this.mapViewPropertiesOverView = {
        container: 'overviewDiv',
        center: this.center,
        zoom: this.zoom,
        constraints: {
          rotationEnabled: false,
        },
        map: this.mapOverView,
        ui: {
          components: ['attribution'],
        },
      };
      this.viewOverView = new EsriMapView(this.mapViewPropertiesOverView);

      this.viewOverView.when(() => {
        this.view.when(() => {
          this.setup();
          if (this.basemap === 'satellite') {
            this.googleHybridBaseMap();
          }
        });

      });
      // OverView End

      this.sktechViewModelColourSetter();
      // this.measurement = new Measurement({
      //   view: this.view
      // });

      const compass = new Compass({
        view: this.view, // Link it to the main MapView
      });
      this.view.ui.add(compass, 'top-right');
    } catch (error) {
      console.log(error);
    }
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
    if (this._curr_project_id != 7 && this._curr_project_id != 85 && this._curr_project_id != 84) {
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

    //console.log(this.feedback_img);
    //console.log(this.feedbackForm.value);

    this.feedbackForm.value['flag'] = 'create';
    this.feedbackForm.value['raised_by'] = localStorage.getItem('user_id');
    this.feedbackForm.value['module_layer_component'] = layer_name;
    this.feedbackForm.value['feature_id'] = feature_id;
    //console.log(this.feedbackForm.value);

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
    //console.log(angleDeg);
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

  async showHideLayer(event: any, category: any, flag: any) {
    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);

    if (flag == 'checkbox') {

      if (category.gis_id == 10000) {
        this.loadRasterDataFromLayerPanel(10000, event.target.checked, category.name);
      }
      else {
        if (event.target.checked) {
          if (event.target.attributes.gis_id.value != 0) {
            try {
              
              const isMergedService = localStorage.getItem("is_merged_service") === "true";
              const locationValue = localStorage.getItem("location");

              const featureLayerOptions: any = {
                //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0",
                url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(event.target.attributes.gis_id.value),
                outFields: ['*'],
              };

              // Apply conditional definitionExpression
              if (isMergedService) {
                featureLayerOptions.definitionExpression = `Location='${locationValue}'`;
              }

              const adaniLayer = await new FeatureLayer(featureLayerOptions);
              const hasFeatures = await adaniLayer.queryFeatureCount();
              if (hasFeatures < 1) {
                this.toastService.show("Info", "No Feature Found for selected layer", "info");
                return;
              }else{
                this.map?.add(adaniLayer);
                this.opts_layer.include.push(adaniLayer);
                this.active_layer_on_map[category.name + '-' + category.gis_id] = adaniLayer;
                this.default_layer_map[category.name + '-' + category.gis_id] = category.gis_id;
                localStorage.setItem('default_layer_map', JSON.stringify(this.default_layer_map));
                await adaniLayer.load();
                this.swipeTool('panel');
                this.OpacityTool('panel');
                //this.zoomToLayer(adaniLayer);
                this.get_feature_layer_spatial();
                this.get_source_layer_in_by_layer_proximity();
                this.updateLegend();
                this.reOrderLayerList();
              }
            } catch (e) {
              console.log(e);
            }
          }
        } else {
          if (category.gis_id != null) {
            this.map?.remove(
              this.active_layer_on_map[category.name + '-' + category.gis_id]
            );
            delete this.active_layer_on_map[
              category.name + '-' + category.gis_id
            ];
            delete this.default_layer_map[category.name + '-' + category.gis_id];
            localStorage.setItem('default_layer_map', JSON.stringify(this.default_layer_map));
            this.get_feature_layer_spatial();
            this.get_source_layer_in_by_layer_proximity();
            this.swipeTool('panel');
            this.OpacityTool('panel');
            this.updateLegend();
            this.reOrderLayerList();
          }
        }
      }
    } else {
      // Menu

      if (category.gis_id == 10000) {
        this.loadRasterDataFromLayerPanel(10000, true, category.name);
      }
      else {
        if (
          !this.active_layer_on_map.hasOwnProperty(
            category.name + '-' + category.gis_id
          )
        ) {
          try {

            const isMergedService = localStorage.getItem("is_merged_service") === "true";
            const locationValue = localStorage.getItem("location");
            const featureLayerOptions: any = {
              //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
              url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(category.gis_id),
              outFields: ['*'],
            };

            // Apply conditional definitionExpression
            if (isMergedService) {
              featureLayerOptions.definitionExpression = `Location='${locationValue}'`;
            }

            const adaniLayer = await new FeatureLayer(featureLayerOptions);
            const hasFeatures = await adaniLayer.queryFeatureCount();
            if (hasFeatures < 1) {
              this.toastService.show("Info", "No Feature Found for selected layer", "info");
              return;
            }else{
              this.map?.add(adaniLayer);
              this.opts_layer.include.push(adaniLayer);
              this.active_layer_on_map[category.name + '-' + category.gis_id] =
                adaniLayer;
              this.default_layer_map[category.name + '-' + category.gis_id] = category.gis_id;
              localStorage.setItem('default_layer_map', JSON.stringify(this.default_layer_map));
              for (var i = 0; i < this.selectedLayerList.length; i++) {
                const layer: any = this.selectedLayerList[i];
                if (layer.items.length > 0) {
                  this.module_name[layer.name] = layer.name;
                }
              }
              await adaniLayer.load();
              this.swipeTool('panel');
              this.OpacityTool('panel');
              if(isMergedService){
                this.zoomToLayerWithFilter(adaniLayer);
              }else{
                this.zoomToLayer(adaniLayer);
              }
              this.get_feature_layer_spatial();
              this.get_source_layer_in_by_layer_proximity();
              this.updateLegend();
              //this.map?.reorder(this.graphicsLayer, this.map.layers.length - 1);
              this.reOrderLayerList();
            }
          } catch (e) {
            console.log(e);
          }
        }
        // else {
        //   if (category.name != null) {
        //     this.map?.remove(this.active_layer_on_map[category.name]);
        //     delete this.active_layer_on_map[category.name];
        //   }
        // }
      }


    }
  }

  @HostListener('keydown.esc', ['$event'])
  onEsc(event: KeyboardEvent) { }

  map_info_click_handler: any;
  layer_name: any;
  objectid: any;
  feature_id: any;
  gis_layer_id_for_edit_feature: any;
  clicked_layer_attributes: any[] = [];
  clicked_layers_on_map: any[] = [];
  land_development_click: boolean = false;
  land_development_layer: any;
  port_development_click: boolean = false;
  port_development_layer: any[] = [];

  async add_ports_building_facilities() {
    //var port_development_layer_layer_id_arr = [30, 34, 31, 32, 33, 52, 35, 40, 41, 42, 43, 44];
    var port_development_layer_layer_id_arr = [];
    var project_id: any = localStorage.getItem('project_id');
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");
    if(parseInt(project_id) == 7){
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
    }
    else if (parseInt(project_id) == 199 || parseInt(project_id) == 85 || parseInt(project_id) == 84) {  // Sanghipuram (199), Panvel (85), Muldwarka (84)
      port_development_layer_layer_id_arr = [
        //'Port Buildings-10', // Doubt
        'Sub-Station & DG-2600',
        'Water Storage-2200',
        'Gates-1300'
      ];
    } else if (parseInt(project_id) == 224) {  // Khavda_A5
      port_development_layer_layer_id_arr = [
        'Plant Buildings-6',
        'Roads and Pathways-32',
        'Parking-19',
        'Landscape-21',
        'Labour Colony-33',
        'Employee Township-34'
      ];
    } else if (parseInt(project_id) == 12 || parseInt(project_id) == 1) {  // Dhamra (12) and Mundra (1)
      port_development_layer_layer_id_arr = [
        //'Port Buildings-30',
        'Port Facilities-34',
        //'Parking-31',
        'Pathways-81',
        //'Lawn-33',
        //'Port Amenities-52',
        'Sub-Station & DG-38',
        'Water Pumping Station-40',
        'Water Storage-41',
        'Fire Pumping Station-42',
        'Fire Water Storage-43',
        'Gate Complex-44',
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

        //console.log(this.port_development_layer);
      } else {
        for (var i = 0; i < port_development_layer_layer_id_arr.length; i++) {
          var port_development_layer_feature:any;
          if (port_development_layer_layer_id_arr[i].split('-')[1] == 'Station & DG') {
            port_development_layer_feature = await new FeatureLayer({
              url:
                this.projectPlanService.getCurrentProjectServiceUrl() +
                parseInt(port_development_layer_layer_id_arr[i].split('-')[2]),
                //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
                outFields: ['*'],
            });
            if (isMergedService) {
              port_development_layer_feature.definitionExpression = `Location='${locationValue}'`;
            }
          } else {
            port_development_layer_feature = await new FeatureLayer({
              url:
                this.projectPlanService.getCurrentProjectServiceUrl() +
                parseInt(port_development_layer_layer_id_arr[i].split('-')[1]),
                //url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
                outFields: ['*'],
            });
            if (isMergedService) {
              port_development_layer_feature.definitionExpression = `Location='${locationValue}'`;
            }
          }
          this.map.add(port_development_layer_feature);
          this.port_development_layer['ports_layer_' + port_development_layer_layer_id_arr[i]] = port_development_layer_feature;
          this.opts_layer.include.push(port_development_layer_feature);
          this.active_layer_on_map[port_development_layer_layer_id_arr[i]] = port_development_layer_feature;
        }
        this.updateLegend();
        //console.log(this.port_development_layer);
      }
    
  }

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
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");

    let development_status_key = 'Developmen';

    if (parseInt(project_id) == 7) {
      this.LAND_DEVELOPMENT_STATUS_GIS_ID = 157;
    }else if (parseInt(project_id) == 199 || parseInt(project_id) == 85 || parseInt(project_id) == 84) {
      this.LAND_DEVELOPMENT_STATUS_GIS_ID = 6500;
    }
    else if(parseInt(project_id) == 12 || parseInt(project_id) == 1){ // Dhamra (12) and Mundra (1)
      this.LAND_DEVELOPMENT_STATUS_GIS_ID = 157;
      development_status_key = 'Development_Status';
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
      //console.log(this.graphicsLayer.graphics._items);
      for (var j = 0; j < this.land_development_layer_arr.length; j++) {
        this.view.graphics.remove(this.land_development_layer_arr[j]);
      }
      this.updateLegend();
    } else {
      this.land_development_layer = new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectServiceUrl() + this.LAND_DEVELOPMENT_STATUS_GIS_ID,
        //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
        outFields: ['*'],
      });
      if (isMergedService) {
        this.land_development_layer.definitionExpression = `Location='${locationValue}'`;
      }
      let query = this.land_development_layer.createQuery();
      if(isMergedService){
        //query.where = "Developmen IN ( 'Developed' , 'In-Progress' , 'Proposed' ) AND Location='" + locationValue + "'";
        query.where = `${development_status_key} IN ('Developed','In-Progress','Proposed') AND Location='${locationValue}'`;
      }
      else{
        //query.where = "Developmen IN ( 'Developed' , 'In-Progress' , 'Proposed' )";
        query.where = `${development_status_key} IN ('Developed','In-Progress','Proposed')`;
      }
      //query.where = "state_name IN ( 'California' , 'New York' )";
      this.land_development_layer_arr = [];
      this.land_development_layer.queryFeatures(query).then((response: any) => {
        //console.log(response);
        response.features.forEach((feature: any) => {
          if (feature.geometry.type == 'polygon') {
            if (feature.attributes[development_status_key] == 'Developed') {  // feature.attributes['Developmen']
              var polygon = new SimpleFillSymbol({
                color: [75, 247, 41, 0.5],
                style: 'solid',
                outline: {
                  color: 'white',
                  width: 1,
                },
              });
            } else if (feature.attributes[development_status_key] == 'In-Progress') {  // feature.attributes['Developmen']
              var polygon = new SimpleFillSymbol({
                color: [255, 119, 0, 0.5],
                style: 'solid',
                outline: {
                  color: 'white',
                  width: 1,
                },
              });
            } else if (feature.attributes[development_status_key] == 'Proposed') { // feature.attributes['Developmen']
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
  infoFeatureHighlight_arr: any = [];

  async layer_info_click_ftn() {
    this.autoCloseLayerPanel();
    const [FeatureTable, FeatureLayer, Swipe, Graphic] = await loadModules([
      'esri/widgets/FeatureTable',
      'esri/layers/FeatureLayer',
      'esri/widgets/Swipe',
      'esri/Graphic',
    ]);
    this.layer_info_click = !this.layer_info_click;
    this.chart_asset_click = false;
    if (this.layer_info_click == true) {
      this.clicked_layers_on_map = [];
      var infoFeatureHighlight;
      this.infoFeatureHighlight_arr = [];
      this.autoCloseLayerPanel();
      

      this.map_info_click_handler = this.view.on('click', (event: any) => {
        this.infoFeatureHighlight_arr.forEach((item) => {
          this.view.graphics.remove(item);
        });
        this.info_value_of_layer = [];
        var tableTemplateofLayer: any[] = [];
        if (this.layer_info_click == true) {
          this.view.hitTest(event).then((response: any) => {
            if (response.results.length) {
              this.showAllInformation = false;
              this.info_value_of_layer = [];
              this.clicked_layer_attributes = [];
              this.clicked_layers_on_map = [];
              const graphic = response.results[0].graphic;

              if (graphic.layer != undefined) {
                if (graphic.layer.layerId != undefined) {
                  this.gis_layer_id_for_edit_feature = graphic.layer.layerId;
                  this.gis_layer_name_for_edit_feature =
                    response.results[0].layer.source.sourceJSON.name;

                  var info_with_alias = [];
                  
                  for (var i = 0; i < graphic.layer.fields.length; i++) {
                    var alias = graphic.layer.fields[i].alias;
                    if (graphic.layer.fields[i].type == "double" ||graphic.layer.fields[i].type == "single") {
                      if(graphic.attributes[graphic.layer.fields[i].name]){
                        this.clicked_layer_attributes[alias] = parseFloat(graphic.attributes[graphic.layer.fields[i].name].toFixed(2));
                      }
                    }
                    else {
                      this.clicked_layer_attributes[alias] = graphic.attributes[graphic.layer.fields[i].name];
                    }
                  }

                  //this.clicked_layer_attributes = graphic.attributes;
                  //this.clicked_layer_attributes = info_with_alias;
                  this.layer_name =
                    response.results[0].layer.source.sourceJSON.name;
                  this.feature_id = response.results[0].layer.layerId;
                  !this.isElementVisible(this.information) &&
                    this.toggleInformation();
                  for (var i = 0; i < response.results.length; i++) {
                    if (response.results[i].layer.hasOwnProperty('layerId')) {
                      this.clicked_layers_on_map.push(response.results[i]);

                      if (
                        !this.exclude_layer_gis_id_info.includes(
                          response.results[i].layer.layerId
                        )
                      ) {
                        if (
                          response.results[i].graphic.geometry.type ===
                          'polygon'
                        ) {
                          infoFeatureHighlight = new Graphic({
                            geometry: response.results[i].graphic.geometry,
                            symbol: {
                              type: 'simple-fill',
                              color: [0, 255, 255, 0.5],
                              style: 'solid',
                              outline: { color: 'white', width: 1 },
                            },
                          });
                        } else if (
                          response.results[i].graphic.geometry.type ===
                          'polyline'
                        ) {
                          infoFeatureHighlight = new Graphic({
                            geometry: response.results[i].graphic.geometry,
                            symbol: {
                              type: 'simple-line',
                              color: [255, 255, 0],
                              width: 2,
                            },
                          });
                        } else if (
                          response.results[i].graphic.geometry.type === 'point'
                        ) {
                          infoFeatureHighlight = new Graphic({
                            geometry: response.results[i].graphic.geometry,
                            symbol: {
                              type: 'simple-marker',
                              color: 'green',
                              size: '8px',
                              outline: { color: 'white', width: 1 },
                            },
                          });
                        }
                        this.infoFeatureHighlight_arr.push(
                          infoFeatureHighlight
                        );
                        this.view.graphics.add(infoFeatureHighlight);
                      }
                    } else {
                      // this.info_value_of_feature = [];
                      // const graphic = response.results[i].graphic;
                      // this.clicked_feature_attributes = graphic.attributes;
                      // console.log('Feature Attributes:', this.clicked_feature_attributes);
                      // var feature_info_div = document.getElementById("feature_info_div");
                      // feature_info_div.classList.remove('d-none');
                      // feature_info_div.classList.add('d-block');
                      // console.log(this.clicked_layers_on_map);
                      // for (var i = 0; i < Object.keys(this.clicked_feature_attributes).length; i++) {
                      //   this.info_value_of_feature.push({
                      //     "key": Object.keys(this.clicked_feature_attributes)[i].toUpperCase(), "value": this.clicked_feature_attributes[Object.keys(this.clicked_feature_attributes)[i]],
                      //     "type": typeof this.clicked_feature_attributes[Object.keys(this.clicked_feature_attributes)[i]]
                      //   });
                      // }
                    }
                  }

                  //console.log(this.clicked_layers_on_map);

                  for (
                    var i = 0;
                    i < Object.keys(this.clicked_layer_attributes).length;
                    i++
                  ) {
                    this.info_value_of_layer.push({
                      key: Object.keys(this.clicked_layer_attributes)[
                        i
                      ].toUpperCase(),
                      value:
                        this.clicked_layer_attributes[
                        Object.keys(this.clicked_layer_attributes)[i]
                        ],
                      type: typeof this.clicked_layer_attributes[
                        Object.keys(this.clicked_layer_attributes)[i]
                      ],
                    });
                    // tableTemplateofLayer.push({
                    //   type: "field",
                    //   fieldName: Object.keys(attributes)[i],
                    //   label: Object.keys(attributes)[i].toUpperCase(),
                    //   visible: true
                    // })
                  }
                } else {
                  // this.info_value_of_feature = [];
                  // const graphic = response.results[0].graphic;
                  // this.clicked_feature_attributes = graphic.attributes;
                  // console.log('Feature Attributes:', this.clicked_feature_attributes);
                  // this.isElementVisible(this.information) && this.toggleInformation();
                  // var feature_info_div = document.getElementById("feature_info_div");
                  // feature_info_div.classList.remove('d-none');
                  // feature_info_div.classList.add('d-block');
                  // console.log(this.clicked_layers_on_map);
                  // for (var i = 0; i < Object.keys(this.clicked_feature_attributes).length; i++) {
                  //   this.info_value_of_feature.push({
                  //     "key": Object.keys(this.clicked_feature_attributes)[i].toUpperCase(), "value": this.clicked_feature_attributes[Object.keys(this.clicked_feature_attributes)[i]],
                  //     "type": typeof this.clicked_feature_attributes[Object.keys(this.clicked_feature_attributes)[i]]
                  //   });
                  // }
                }
              } else {
                // this.info_value_of_feature = [];
                // const graphic = response.results[0].graphic;
                // this.clicked_feature_attributes = graphic.attributes;
                // console.log('Feature Attributes:', this.clicked_feature_attributes);
                // this.isElementVisible(this.information) && this.toggleInformation();
                // var feature_info_div = document.getElementById("feature_info_div");
                // feature_info_div.classList.remove('d-none');
                // feature_info_div.classList.add('d-block');
                // console.log(this.clicked_layers_on_map);
                // for (var i = 0; i < Object.keys(this.clicked_feature_attributes).length; i++) {
                //   this.info_value_of_feature.push({
                //     "key": Object.keys(this.clicked_feature_attributes)[i].toUpperCase(), "value": this.clicked_feature_attributes[Object.keys(this.clicked_feature_attributes)[i]],
                //     "type": typeof this.clicked_feature_attributes[Object.keys(this.clicked_feature_attributes)[i]]
                //   });
                // }
              }
            }
          });
        }
      });

      this.layer_info_dashboard_click = this.layer_info_dashboard_click + 1;

      // if (environment.performance_service) {
      //   var form_data = {
      //     flag: "add",
      //     tools_name: 'Layer Info'
      //   }

      //   this.performanceDashboardService.getDashboardUtilization(form_data).subscribe((data: any) => {
      //     if (data.responseCode === 200) {
      //     }
      //   }, (error: any) => {
      //   });
      // }
    } else {
      this.isElementVisible(this.information) && this.toggleInformation();
    }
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
            if (graphic.layer.fields[i].type == "double" || graphic.layer.fields[i].type == "single" ) {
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
        this.router.navigate(['/project-plan-3d']);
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
  async showFeatureTableContainer(
    id: any,
    gis_id: any,
    name: any,
    query: any,
    from: any,
    isCorridorAnalysis: any
  ) {
    this.isFullLayerInfo = false;
    if (from == '') {
      this.view.graphics.removeAll();
    }

    this.is_featuretable_action = false; // Simplify:  Reset always
    this.autoCloseLayerPanel();

    const container = this.featureTableContainer.nativeElement;
    if (!container.classList.contains('show')) {
      const collapseInstance = new bootstrap.Collapse(container, {
        toggle: false,
      });
      collapseInstance.show();
    }

    this.isLoadedTbl = true;

    // **Crucial Part:  Check if ID exists and Update or Add**
    const existingIndex = this.feature_table_arr.findIndex(item => item.id === id);

    if (existingIndex > -1) {
      // ID already exists:  Update the existing entry
      this.feature_table_arr[existingIndex] = {
        id: id,
        gis_id: gis_id,
        name: name,
        gridData: [],
        allData: [],
        displayedColumns: [],
        pageSize: 8,
        skip: 0,
        total: 0,
      };
    } else {
      // ID doesn't exist: Add a new entry
      this.feature_table_arr.push({
        id: id,
        gis_id: gis_id,
        name: name,
        gridData: [],
        allData: [],
        displayedColumns: [],
        pageSize: 8,
        skip: 0,
        total: 0,
      });
    }


    const [FeatureTable, FeatureLayer] = await loadModules([
      'esri/widgets/FeatureTable',
      'esri/layers/FeatureLayer',
    ]);

    var featureLayer;
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");

    if (query == '') {
      featureLayer = new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
        outFields: ['*'],
      });
      await featureLayer.load();
    } else if (query != '') {
      featureLayer = new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_id),
        definitionExpression: query,
      });

      await featureLayer.load();
    }

    this.isLoadedTbl = false;
    const query1 = featureLayer.createQuery();
    query1.returnGeometry = false;
    query1.outFields = ['*'];
    //query1.where = query == '' ? '1=1' : query;  //Simplified where clause

    if (isMergedService && locationValue) {
      if(query != ''){
        query = query + ` AND Location = '${locationValue}'`;
        query1.where = query;
      }else{
        query1.where = `Location = '${locationValue}'`;
      }
      //query1.where = query == '' ? `Location = '${locationValue}'` : query ;  
      //query1.where = `Location = '${locationValue}'`;
    } else {
      query1.where = query === '' ? '1=1' : query;
    }

    const featureTableObj = this.feature_table_arr.find(item => item.id === id);  // Get it *after* the update/add

    if (from == '') {
      this.isFullLayerInfo = true;
      const results = await featureLayer.queryFeatures(query1);


      // If results are returned
      if (results.features.length > 0) {
        // Extract attributes (data) from the features
        const data = results.features.map((feature) => feature.attributes);
        // Extract dynamic column names from the first data item
        featureTableObj.displayedColumns = Object.keys(data[0]);
        // Get fields alias value
        results.fields.forEach((field) => {
          this.fieldAliasMap[field.name] = field.alias;
        });
        featureTableObj.allData = data;
        featureTableObj.total = data.length;
        this.loadPagedData(featureTableObj);
      }
    } else {
      // Rest of your `from` condition logic (Spatial Analysis), largely unchanged.
      if (!isCorridorAnalysis) {
        this.isFullLayerInfo = false;
        this.is_featuretable_action = true;

        var project_id: any = localStorage.getItem('project_id');

        // If results are returned
        var feature_attribute;
        var extracted_feature_attribute = [];
        if (from.features.length > 0) {
          for (var i = 0; i < from.features.length; i++) {
            feature_attribute = from.features[i].attributes;
            var filteredfeature_attribute = {};
            for (var key in feature_attribute) {
              if ((parseInt(gis_id) == 149 || parseInt(gis_id) == 157) && project_id == 7 ) {
                if (
                  this.spatialAnalysisForm.controls?.['area_unit'].value ==
                  'square-meters'
                ) {
                  if (key === 'Level_3' || key === 'Area_Sqm' || key === 'Plot_A_Sqm') {
                    filteredfeature_attribute['OBJECTID'] =
                      feature_attribute['OBJECTID'];
                    filteredfeature_attribute[key] = feature_attribute[key];
                  }
                } else if (
                  this.spatialAnalysisForm.controls?.['area_unit'].value ==
                  'hectares'
                ) {
                  if (key === 'Level_3' || key === 'Area_Ha' || key === 'Plot_A_Ha') {
                    filteredfeature_attribute['OBJECTID'] =
                      feature_attribute['OBJECTID'];
                    filteredfeature_attribute[key] = feature_attribute[key];
                  }
                } else if (
                  this.spatialAnalysisForm.controls?.['area_unit'].value ==
                  'acres'
                ) {
                  if (key === 'Level_3' || key === 'Area_Acre' || key === 'Plot_A_Ac') {
                    filteredfeature_attribute['OBJECTID'] =
                      feature_attribute['OBJECTID'];
                    filteredfeature_attribute[key] = feature_attribute[key];
                  }
                }
              } else if (parseInt(gis_id) == 151 && project_id == 7) {
                if (
                  this.spatialAnalysisForm.controls?.['area_unit'].value ==
                  'square-meters'
                ) {
                  if (
                    key === 'Revenue_Nu' ||
                    key === 'Procurem_1' ||
                    key === 'Plot_A_Sqm' ||
                    key === 'Ownership' ||
                    key === 'Holding_St'
                  ) {
                    filteredfeature_attribute['OBJECTID'] =
                      feature_attribute['OBJECTID'];
                    filteredfeature_attribute[key] = feature_attribute[key];
                  }
                } else if (
                  this.spatialAnalysisForm.controls?.['area_unit'].value ==
                  'hectares'
                ) {
                  if (
                    key === 'Revenue_Nu' ||
                    key === 'Procurem_1' ||
                    key === 'Plot_A_Ha' ||
                    key === 'Ownership' ||
                    key === 'Holding_St'
                  ) {
                    filteredfeature_attribute['OBJECTID'] =
                      feature_attribute['OBJECTID'];
                    filteredfeature_attribute[key] = feature_attribute[key];
                  }
                } else if (
                  this.spatialAnalysisForm.controls?.['area_unit'].value ==
                  'acres'
                ) {
                  if (
                    key === 'Revenue_Nu' ||
                    key === 'Procurem_1' ||
                    key === 'Plot_A_Ac' ||
                    key === 'Ownership' ||
                    key === 'Holding_St'
                  ) {
                    filteredfeature_attribute['OBJECTID'] =
                      feature_attribute['OBJECTID'];
                    filteredfeature_attribute[key] = feature_attribute[key];
                  }
                }
              }
              else{

                if (
                  this.spatialAnalysisForm.controls?.['area_unit'].value ==
                  'square-meters'
                ) {
                  if (key === 'Level_3' || key === 'Area_Sqm' || key === 'Plot_A_Sqm' || key === 'Area_Sqm') {
                    filteredfeature_attribute['OBJECTID'] =
                      feature_attribute['OBJECTID'];
                    filteredfeature_attribute[key] = feature_attribute[key];
                  }
                } else if (
                  this.spatialAnalysisForm.controls?.['area_unit'].value ==
                  'hectares'
                ) {
                  if (key === 'Level_3' || key === 'Area_Ha' || key === 'Plot_A_Ha') {
                    filteredfeature_attribute['OBJECTID'] =
                      feature_attribute['OBJECTID'];
                    filteredfeature_attribute[key] = feature_attribute[key];
                  }
                } else if (
                  this.spatialAnalysisForm.controls?.['area_unit'].value ==
                  'acres'
                ) {
                  if (key === 'Level_3' || key === 'Area_Acre' || key === 'Plot_A_Ac' || key === 'Area_Ac') {
                    filteredfeature_attribute['OBJECTID'] =
                      feature_attribute['OBJECTID'];
                    filteredfeature_attribute[key] = feature_attribute[key];
                  }
                }

              }
            }
            extracted_feature_attribute.push(filteredfeature_attribute);
          }

          for (
            var j = 0;
            j < Object.keys(this.individual_area_arr).length;
            j++
          ) {
            if (
              Object.keys(this.individual_area_arr)[j].split(
                'object_id_'
              )[1] == extracted_feature_attribute[j].OBJECTID
            ) {
              extracted_feature_attribute[j]['Area of Intersection'] =
                this.individual_area_arr[
                'object_id_' + extracted_feature_attribute[j].OBJECTID
                ];
            }
          }

          featureTableObj.displayedColumns = Object.keys(
            extracted_feature_attribute[0]
          );
          from.fields.forEach((field) => {
            this.fieldAliasMap[field.name] = field.alias;
          });
          featureTableObj.allData = extracted_feature_attribute;
          featureTableObj.total = extracted_feature_attribute.length;
          this.loadPagedData(featureTableObj);
        }
      } else {

        if (id == '14-1') {

          this.isFullLayerInfo = true;
          this.is_featuretable_action = true;

          //console.log(from);

          // If results are returned
          if (from.length > 0) {
            // Extract attributes (data) from the features
            const final_data: any[] = [];
            const data = from.map((feature) => feature.attributes);

            for (var k = 0; k < data.length; k++) {
              if (!final_data[k]) {
                final_data[k] = {};
              }
              for (var l = 0; l < Object.keys(data[k]).length; l++) {

                if (
                  Object.keys(data[k])[l] == 'Level_1' ||
                  Object.keys(data[k])[l] == 'Level_2' ||
                  Object.keys(data[k])[l] == 'Level_3' ||
                  Object.keys(data[k])[l] == 'Connection' ||
                  Object.keys(data[k])[l] == 'Connection_Id' ||
                  Object.keys(data[k])[l] == 'Sub_Classification' ||
                  Object.keys(data[k])[l] == 'Classification' ||
                  Object.keys(data[k])[l] == 'Category' ||
                  Object.keys(data[k])[l] == 'Name'
                ) {
                  final_data[k][Object.keys(data[k])[l]]
                    = Object.values(data[k])[l];
                }
              }
            }
            //console.log(final_data);

            //console.log('Corridor' + data);
            var tbl_columns: any[] = [];
            for (var i = 0; i < Object.keys(data[0]).length; i++) {
              if (
                Object.keys(data[0])[i] == 'Level_1' ||
                Object.keys(data[0])[i] == 'Level_2' ||
                Object.keys(data[0])[i] == 'Level_3' ||
                Object.keys(data[0])[i] == 'Connection' ||
                Object.keys(data[0])[l] == 'Connection_Id' ||
                Object.keys(data[0])[l] == 'Sub_Classification' ||
                Object.keys(data[0])[l] == 'Classification' ||
                Object.keys(data[0])[l] == 'Category' ||
                Object.keys(data[0])[i] == 'Name'
              ) {
                tbl_columns.push(Object.keys(data[0])[i]);
              }
            }

            // Extract dynamic column names from the first data item
            featureTableObj.displayedColumns = tbl_columns;
            // Get fields alias value
            // from.forEach(field => {
            //   this.fieldAliasMap[field.attributes] = field.alias;
            // });
            featureTableObj.allData = final_data;
            featureTableObj.gridData.data = final_data;
            featureTableObj.total = final_data.length;
            this.loadPagedData(featureTableObj);
          }
        }
        else if (id == '16-1' || id == '17-1') {

          const data = from.features.map((feature) => feature.attributes);
          // Extract dynamic column names from the first data item
          featureTableObj.displayedColumns = Object.keys(data[0]);
          // Get fields alias value
          from.fields.forEach((field) => {
            this.fieldAliasMap[field.name] = field.alias;
          });
          featureTableObj.allData = data;
          featureTableObj.total = data.length;
          this.loadPagedData(featureTableObj);
        }
      }
    }


  }

  getAlias(fieldName: string): string {
    return this.fieldAliasMap[fieldName] || fieldName;
  }

  onSearch(tableId: number, event: any): void {
    const searchTerm = event.target.value.toLowerCase();
    const featureTableObj = this.feature_table_arr.find(
      (item) => item.id === tableId
    );

    if (featureTableObj) {
      // If there's no search term, reset to the original data
      if (!searchTerm) {
        featureTableObj.gridData = featureTableObj.allData;
      } else {
        // Filter the data based on search term
        featureTableObj.gridData = featureTableObj.allData.filter((item) => {
          return Object.values(item).some((val) =>
            String(val).toLowerCase().includes(searchTerm)
          );
        });
      }
    }
  }

  onSortChange(sort: any, featureTableObj: any): void {
    // Store the current sort order in the feature table object
    featureTableObj.sort = sort;

    // Get the field to sort by and the direction (asc or desc)
    const { field, dir } = sort[0]; // Kendo Grid uses an array, so we pick the first sort object

    // Perform the sort based on the selected field and direction
    featureTableObj.gridData = [...featureTableObj.allData].sort((a, b) => {
      const valueA = a[field];
      const valueB = b[field];

      // Compare values based on the sort direction
      if (valueA == null || valueB == null) {
        return valueA == null ? -1 : 1;
      }

      if (dir === 'asc') {
        return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
      } else {
        return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
      }
    });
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
      //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + 1,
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
    //console.log(id, index);
    if (index !== -1) {
      this.feature_table_arr.splice(index, 1);
      //console.log('Removed item. Updated array:', this.feature_table_arr);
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

    if (subCategory.gis_id == 10000) {
      this.loadRasterDataFromLayerPanel(10000, false, 'Concept Master Plan Proposal');
      //console.log(subCategory);
      //console.log(this.menuItems);
      event.preventDefault();
      event.stopPropagation(); // Prevent event propagation
      // Locate the parent category using parentIndex
      const parentCategory = this.selectedLayerList[parentIndex];
      if (parentCategory && parentCategory.items) {
        // Remove the subcategory using subCategoryIndex
        parentCategory.items.splice(subCategoryIndex, 1);
        this.deactivateMenuItem(this.menuItems, subCategory);
        if (parentCategory.items.length === 0) {
          delete this.module_name[parentCategory.name];
          this.swipeTool('panel');
          this.selectedOpacityLayer = '';
          //console.log('All subcategories removed for:', parentCategory);
        }
      }
    }
    else {

      //console.log(subCategory);
      //console.log(this.menuItems);
      event.preventDefault();
      event.stopPropagation(); // Prevent event propagation
      // Locate the parent category using parentIndex
      const parentCategory = this.selectedLayerList[parentIndex];
      if (parentCategory && parentCategory.items) {
        // Remove the subcategory using subCategoryIndex
        parentCategory.items.splice(subCategoryIndex, 1);
        this.deactivateMenuItem(this.menuItems, subCategory);
        if (parentCategory.items.length === 0) {
          delete this.module_name[parentCategory.name];
          this.swipeTool('panel');
          this.selectedOpacityLayer = '';
          //console.log('All subcategories removed for:', parentCategory);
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
      if(project_id == 7 && subCategory.gis_id != this.default_layer_on[0]){
        localStorage.setItem("selectedLayerList", JSON.stringify(this.selectedLayerList));
      }
      if(project_id == 199 && subCategory.gis_id != this.default_layer_on[0]){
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
              url: environment.externalServiceUrl + '/getfile/kml/' + this.kml_file_name.name, // working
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
      var project_id:any = localStorage.getItem('project_id');
      var legend_json_arr_: any = LegendJson.layers;
      let layer:any;
      if(project_id == 7){
        layer = legend_json_arr_.find(
          (layer) => layer.layerId === 'power_tool_land_development'
        );
      }else if(project_id == 199){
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

  async zoomToLayerWithFilter(featureLayer: any){
    const query = featureLayer.createQuery();
    query.where = featureLayer.definitionExpression;
    query.returnGeometry = true;
    const result = await featureLayer.queryExtent(query);
    if (result.extent) {
        this.view.goTo(result.extent, { duration: 2000 });
    }
  }

  async zoomToHome() {
    await this.view.goTo({
      center: this.center,
      zoom: this.zoom,
      duration: 3000,
    });
  }
  // Swipe Tool
  swipeToolForm: FormGroup;
  swipeToolArr: any[] = [];

  module_name_arr: any[] = [];

  swipeTool(from: any) {
    this.swipeToolArr = [];
    this.module_name_arr = [];

    //console.log(this.swipe);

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

    //console.log(this.selectedLayerList);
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

      //console.log(value);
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

        //console.log(rings);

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
        //console.log(this.active_layer_on_map[event.target.value]);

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
        //console.log(this.active_layer_on_map[event.target.value]);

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
        //console.log(this.field_name_arr);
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
    const isMergedService = localStorage.getItem("is_merged_service") === "true";
    const locationValue = localStorage.getItem("location");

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
      if (isMergedService) {
        query.where = `Location='${locationValue}'`;
      }else{
        query.where = '1=1';
      }
      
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
          //console.log(this.source_layer_value_arr);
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
    const isMergedService = localStorage.getItem('is_merged_service') === 'true';
    const locationValue = localStorage.getItem('location');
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
      if(this.source_column_data_type == "single" || this.source_column_data_type == "integer" || this.source_column_data_type == "double"){
        if(isMergedService){
          query.where = this.geoSearchForm.controls?.['sourceColumn'].value + " = " +  this.geoSearchForm.controls?.['sourceValue'].value + "AND Location = '" + locationValue + "'";
        }
        else{
          query.where = this.geoSearchForm.controls?.['sourceColumn'].value + ' = ' +  this.geoSearchForm.controls?.['sourceValue'].value;
        }
        
      }
      else{
        if(isMergedService){
          query.where = this.geoSearchForm.controls?.['sourceColumn'].value + ' = ' + "'" + this.geoSearchForm.controls?.['sourceValue'].value + "'"+ "AND Location = '" + locationValue + "'";
        }
        else{
          query.where = this.geoSearchForm.controls?.['sourceColumn'].value + ' = ' + "'" + this.geoSearchForm.controls?.['sourceValue'].value + "'";
        }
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
              //const url = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Utilities/Geometry/GeometryServer";
              const url =  environment.serviceUrl + 'Utilities/Geometry/GeometryServer';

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
  featureGraphicAttributeQuery_arr: any[] = [];

  clear_attribute_query_data() {
    this.attributeForm.reset();

    for (var j = 0; j < this.featureGraphicAttributeQuery_arr.length; j++) {
      this.view.graphics.remove(this.featureGraphicAttributeQuery_arr[j]);
    }
  }
  where_condition: any;
  async get_attribute_query_feature() {
    const isMergedService = localStorage.getItem('is_merged_service') === 'true';
    const locationValue = localStorage.getItem('location');

    if (this.featureGraphicAttributeQuery) {
      this.view.graphics.remove(this.featureGraphicAttributeQuery);
    }

    this.featureGraphicAttributeQuery_arr = [];

    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);

    var query_tbl = "";
    let query =
      this.active_layer_on_map[
        this.attributeForm.controls?.['layer'].value
      ].createQuery();
      query.where = "";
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
    if(isMergedService){
      query.where = "(" + query.where + ")" +  " AND Location = '" + locationValue + "'";
      query_tbl = "(" + query.where + ")" +  " AND Location = '" + locationValue + "'";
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

    //console.log(form_data);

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

    //console.log(form_data);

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
      project_id:project_id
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
          //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + parseInt(event.target.attributes.gis_id.value),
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
          //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + parseInt(event.target.attributes.feature_gis_id.value),
          url:
            this.projectPlanService.getCurrentProjectServiceUrl() +
            parseInt(event.target.attributes.feature_gis_id.value),
          outFields: ['*'],
        });

        const boundaryLayer = new FeatureLayer({
          //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + parseInt(event.target.attributes.boundary_layer_gis_id.value),
          url:
            this.projectPlanService.getCurrentProjectServiceUrl() +
            parseInt(event.target.attributes.feature_gis_id.value),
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

  @ViewChild('landInformationCollapse', { static: true })
  landInformationCollapse: ElementRef;
  @ViewChild('landInformationBtn', { static: true }) landInformationBtn: ElementRef;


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
  UnderGroundUtilityGeojsonData:any;
  async addundergroundUtilityOverlaps(): Promise<void> {
    var project_id: any = localStorage.getItem('project_id');
      if(parseInt(project_id) == 7){
      this.UnderGroundUtilityGeojsonData = UnderGroundUtilityGeoJson_7;
    }else if(parseInt(project_id) == 199){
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

      const url = environment.serviceUrl + 'Utilities/Geometry/GeometryServer';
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

        const url = environment.serviceUrl + 'Utilities/Geometry/GeometryServer';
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

            const url = environment.serviceUrl + 'Utilities/Geometry/GeometryServer';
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

    for (var i = 0; i < this.intersectedCorridorSearchedFeature_arr.length; i++) {
      this.view.graphics.remove(this.intersectedCorridorSearchedFeature_arr[i]);
    }

    this.CorridorIntersectFeature_arr = [];
    this.intersectedCorridorSearchedFeature_arr = [];

    const corridorLayer = new MapImageLayer({
      url: this.projectPlanService.getCurrentProjectServiceUrl(),
      sublayers: this.gis_layer_id_arr_by_module,
    });

    await corridorLayer.load();

    if (this.drawn_polyline_corridor_analysis != undefined) {
   
      for (var i = 0; i < corridorLayer.sublayers.length; i++) {
        //var sublayer = corridorLayer.findSublayerById(corridorLayer.sublayers.items[i].id);

        if (
          corridorLayer.sublayers.items[i].id != 63 && corridorLayer.sublayers.items[i].id != 144
        ) {
          var sublayer = new FeatureLayer({
            //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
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
          //console.log(response.features.length);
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
      var dummy_gis_id: any;
      if(this.gis_layer_id_arr_by_module.length > 0){
        dummy_gis_id = this.gis_layer_id_arr_by_module[0].id
      }
      this.showFeatureTableContainer(
        '14-1',
        dummy_gis_id,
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
          //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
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
          //console.log(response.features.length);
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
  spatialAnalysisLayers: any [] = [];

  async toggleSpatialAnalysisCollapse(): Promise<void> {
    this.spatialAnalysisLayers = [];
    this.view.graphics.removeAll();
    var project_id: any = localStorage.getItem('project_id');
    if (parseInt(project_id) == 7 || parseInt(project_id) == 12 || parseInt(project_id) == 1) { // Vizhinzam (7) // Dhamra (12) // Mundra(1)
      this.spatialAnalysisLayers.push({"name":"Revenue Boundary","value":151},{"name":"CRZ Category","value":149},{"name":"Master Plan Zoning","value":157});
    }else if(parseInt(project_id) == 199 || parseInt(project_id) == 85 || parseInt(project_id) == 84){ // Sanghipuram (199) // Panvel(85) // Muldwarka (Cement) (84)
      this.spatialAnalysisLayers.push({"name":"Revenue Records","value":6300},{"name":"CRZ Category","value":6400},{"name":"Master Plan Zoning","value":6500});
    } 
    // else if(parseInt(project_id) == 85 || parseInt(project_id) == 84){ // Panvel// Muldwarka (Cement)
    //   this.spatialAnalysisLayers.push({"name":"Revenue Records","value":6300},{"name":"CRZ Category","value":6400},{"name":"Master Plan Zoning","value":6500});
    // }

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
      this.getFormValuesForRevenueLandSearch('village');
      this.getFormValuesForRevenueLandSearch('procurement_status');
      this.getFormValuesForRevenueLandSearch('holding_status');
      this.getFormValuesForRevenueLandSearch('revenue_no');
  
    //}
  }

  landInformationForm: FormGroup;
  async toggleLandInformationCollapse(): Promise<void> {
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
      this.getFormValuesForMasterPlanningZoning('classification');
      this.getFormValuesForMasterPlanningZoning('sub_classification');
      this.getFormValuesForMasterPlanningZoning('development_status');
      this.getFormValuesForMasterPlanningZoning('phasing');
    //}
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
      //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/" + parseInt(this.spatialAnalysisForm.controls?.['layer'].value),
      url:
        this.projectPlanService.getCurrentProjectServiceUrl() +
        parseInt(this.spatialAnalysisForm.controls?.['layer'].value),
      outFields: ['*'],
    });
    await spatialLayer.load();

    //const url = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Utilities/Geometry/GeometryServer";
    const url = environment.serviceUrl + 'Utilities/Geometry/GeometryServer';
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

    //const url = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Utilities/Geometry/GeometryServer";
    const url = environment.serviceUrl + 'Utilities/Geometry/GeometryServer';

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
                  //console.log(area);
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
    const gisIdExists = this.selectedLayerList.some((itemGroup) =>
      itemGroup.items.some((item) => item.gis_id === this.default_layer_on[0])
    );
    // this.default_layer_map['Master Planning Boundaries-10'] = 10;
    // localStorage.setItem('default_layer_map' , JSON.stringify(this.default_layer_map));
    // console.log(gisIdExists ? 'Layer exists' : 'Layer does not exist');
    if (!gisIdExists) {
      const buttonElement = document.getElementById(
        'default-' + this.default_layer_on[0]
      ) as HTMLButtonElement;
      if (buttonElement) {
        buttonElement.click(); // Programmatically trigger the click event
        setTimeout(() => {
          this.zoomToHome();
        }, 1000);
      } else {
        //console.error(`Button with ID ${buttonId} not found.`);
      }
    }
    //}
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
    //console.log(event);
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
              if(data.data[i].gis_layer_id){
              this.gis_layer_id_arr_by_module.push({
                id: data.data[i].gis_layer_id,
              });
            }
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
    const [EsriMap, EsriMapView, MapImageLayer,TileLayer] = await loadModules([
      'esri/Map',
      'esri/views/MapView',
      'esri/layers/MapImageLayer',
      'esri/layers/TileLayer'
    ]);


    let project_id: any = localStorage.getItem('project_id');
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
          this.active_ortho_image[type] = orthoImageLayer;
          //this.map?.reorder(orthoImageLayer, 0);
          this.reOrderLayerList();
          orthoImageLayer.when(() => {
            this.view.goTo(orthoImageLayer.fullExtent).catch((error) => { });
          });
          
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
          this.active_ortho_image[type] = orthoImageLayer;
          //this.map?.reorder(orthoImageLayer, 0);
          this.reOrderLayerList();
          orthoImageLayer.when(() => {
            this.view.goTo(orthoImageLayer.fullExtent).catch((error) => { });
          });
          
        }
      }

    });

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
          //console.log('name ' + item.name + ' gis id ' + item.gis_id);

          if (item.active) {

            if (
              !this.active_layer_on_map.hasOwnProperty(
                item.name + '-' + item.gis_id
              )
            ) {
              try {
                const adaniLayer = await new FeatureLayer({
                  //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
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

                // const layerIndex = this.selectedLayerList.findIndex(l => l.items[0].gis_id === item.gis_id);
                // this.map?.reorder(adaniLayer,layerIndex);
                this.reOrderLayerList();
              } catch (e) {
                console.log(e);
              }
            }
          }
        });
      }
    });
    //console.log(this.selectedLayerList);
  }

  /*
  reOrderLayerList1() {
    // Sort selectedLayerList by gis_id in descending order
    this.selectedLayerList.forEach((layersLst) => {
      if (layersLst.items.length > 0) {
        layersLst.items.sort((a, b) => b.gis_id - a.gis_id);
        //Reorder Each Layer Category
        layersLst.items.forEach((item) => {
          if (
            this.active_layer_on_map.hasOwnProperty(item.name + '-' + item.gis_id)
          ) {
            const adaniLayer = this.active_layer_on_map[item.name + '-' + item.gis_id];
            const layerIndex = this.selectedLayerList.reduce((acc, layer) => acc.concat(layer.items), []).findIndex((l) => l.gis_id === item.gis_id);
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
  }*/

  reOrderLayerList() {
    const allItems = this.selectedLayerList.reduce((acc, layer) => acc.concat(layer.items), []);
    allItems.sort((a, b) => b.gis_id - a.gis_id);
    // Reorder layers in map according to sorted order
    allItems.forEach((item, idx) => {
      const key = item.name + '-' + item.gis_id;
      if (this.active_layer_on_map.hasOwnProperty(key)) {
        const adaniLayer = this.active_layer_on_map[key];
        // Place smallest gis_id at top (idx = 0), largest at bottom
        this.map?.reorder(adaniLayer, idx);
      }
      
      // Step 2: Always keep graphicsLayer on top
      if (this.graphicsLayer) {
        this.map?.reorder(this.graphicsLayer, this.map.layers.length - 1);
      }
      
      // Step 3: ✅ Push ortho/mono layers to index 0 (absolute bottom)
      // Use index 0 instead of layers.length-1 to guarantee bottom position
      Object.values(this.active_ortho_image).forEach((orthoLayer: any) => {
        if (orthoLayer) {
          this.map?.reorder(orthoLayer, 0);
        }
      });
      
    });
  }


  toolsStatusList: ToolStatus[] = [];
  async getGISToolsStatus() {
    const project_id: any = localStorage.getItem('project_id');
    const form_data: any = { "project_id": project_id  };
    this.projectPlanService.get_gis_tools_status(form_data).subscribe((data: any) => {
      if (data.responseCode == 200 && Array.isArray(data.data)) {  
        this.toolsStatusList = data.data.map((tool: any) => ({
          tools_id: tool.tools_id,
          tools_name: tool.tools_name,
          is_enable: tool.is_enable
        }));
      }
    },(error: any) => { });
  }

  getToolStatus(toolName: string): boolean {
    const tool = this.toolsStatusList.find(t => t.tools_name === toolName);
    return tool ? tool.is_enable : false;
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
    this.clearChartData();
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
      // Check if this item is in the selectedLayerList
      const isInSelectedList = this.isItemInSelectedLayerList(item);
      item.active = isInSelectedList; // Keep active if in selectedLayerList
      if (item.items) {
        this.resetActiveStates(item.items);
      }
    });
  }

  private isItemInSelectedLayerList(item: any): boolean {
    return this.selectedLayerList.some((layer) => {
      // Check if item is in the layer's items
      return layer.items && layer.items.some((selectedItem: any) => selectedItem.id === item.id);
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
        const isInSelectedList = this.isItemInSelectedLayerList(item);
        filtered.push({
          ...item,
          active: isInSelectedList, // Preserve active state for items in selectedLayerList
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

  slidelefttoggle() {
    this.leftslidebox = !this.leftslidebox;
    this.isToolsDisabled = this.leftslidebox;
    if (this.leftslidebox) {
      this.uncheckedAllOperationalLayers();
    }
    else {
      this.clearChartData();
    }
    setTimeout(() => {
      this.initializeChartFilterData();
      this.chartInitialize(this.activeTab);
      //this.initializeChartCountData();
    }, 300);
  }

  togglefilter() {
    this.filterform = !this.filterform;
  }

  containersData = {
    months: [
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
      'Jan',
      'Feb',
      'Mar',
    ],
    container: [80, 85, 90, 88, 86, 92, 94, 96, 95, 93, 90, 89],
    dry: [60, 62, 65, 64, 66, 70, 72, 75, 74, 71, 69, 68],
    liquid: [40, 42, 44, 43, 45, 48, 50, 52, 51, 49, 47, 46],
  };

  utilizationData = {
    sts: [
      'STS 01',
      'STS 02',
      'STS 03',
      'STS 04',
      'STS 05',
      'STS 06',
      'STS 07',
      'STS 08',
    ],
    containerHandled: [10, 12, 8, 11, 14, 13, 10, 12],
    containerPerHour: [2, 3, 2.5, 3.2, 3.8, 3.5, 3, 2.4],
  };

  /** Initialize containers Chart */
  initContainersChart(xAxisData: any, yAxisData: any, averageData: any): void {
    const containersDom = document.getElementById('containersTrendChart')!;
    this.containersChart = echarts.init(containersDom);

    // Calculate max values from data
    const maxBoxesMoved = Math.max(...yAxisData.map(Number));
    const maxAvgLine = Math.max(...averageData.map(Number));
    const getRoundedMax = (maxVal: number) => {
      if (maxVal <= 10) return 10;
      const magnitude = Math.pow(10, Math.floor(Math.log10(maxVal)));
      return Math.ceil(maxVal / magnitude) * magnitude;
    };
    const roundedMaxBoxes = getRoundedMax(maxBoxesMoved);
    const roundedMaxAvg = getRoundedMax(maxAvgLine);


    const option = {
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['Container Handled', 'Container per hr'],
        textStyle: { color: '#fff' },
        icon: 'circle',
        bottom: 0,
        itemWidth: 10,
        itemHeight: 10,
      },
      xAxis: {
        type: 'category',
        //data: this.containersData.months,
        data: xAxisData,
        axisLabel: { color: '#fff' },
        axisTick: { show: false },
        axisLine: { show: true },
        splitLine: { show: false },
      },
      yAxis: [
        {
          type: 'value',
          name: " ",
          nameLocation: 'middle',
          nameTextStyle: { color: '#fff', lineHeight: 40, fontSize: 12 },
          axisLabel: { color: '#fff' },
          axisTick: { show: false },
          axisLine: { show: true },
          splitLine: { show: false },
          max: roundedMaxBoxes,
          min: 0,
          splitNumber: 2,
        },
        {
          type: 'value',
          name: '(Hrs)',
          nameLocation: 'middle',
          nameTextStyle: { color: '#fff', lineHeight: 40, fontSize: 12 },
          axisLabel: { color: '#fff' },
          axisTick: { show: false },
          axisLine: { show: true },
          splitLine: { show: false },
          max: roundedMaxAvg,
          min: 0,
          splitNumber: 2,
        },
      ],
      grid: {
        containLabel: false,
        right: '50',
        left: '60',
        bottom: '45',
        top: '20',
      },
      series: [
        {
          name: 'Container Handled',
          type: 'bar',
          //data: this.containersData.container,
          data: yAxisData,
          barMaxWidth: 4,
          barGap: 2,
          itemStyle: { color: '#028BC3' },
        },
        {
          name: 'Container per hr',
          type: 'line',
          yAxisIndex: 1,
          //data: this.containersData.dry,
          data: averageData,
          itemStyle: { color: '#D91E73' },
        },
      ],
    };
    this.containersChart.setOption(option);
  }

  /** Initialize Utilization Chart */
  initUtilizationChart(xAxisData: any, yAxisData: any, averageData: any): void {
    const utilizationDom = document.getElementById('utilizationChart')!;
    this.utilizationChart = echarts.init(utilizationDom);

    // Calculate max values from data for each Y-axis
    const maxUtilization = Math.max(...yAxisData.map(Number));
    const maxWorkingHrs = Math.max(...averageData.map(Number));
    // Round up to nearest multiple of 10 or appropriate value
    const getRoundedMax = (maxVal: number) => {
      if (maxVal <= 10) return 10;
      const magnitude = Math.pow(10, Math.floor(Math.log10(maxVal)));
      return Math.ceil(maxVal / magnitude) * magnitude;
    };
    const roundedMaxUtil = getRoundedMax(maxUtilization);
    const roundedMaxHrs = getRoundedMax(maxWorkingHrs);

    const option = {
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['Utilization', 'Working hrs'],
        textStyle: { color: '#fff' },
        icon: 'circle',
        bottom: 0,
        itemWidth: 10,
        itemHeight: 10,
      },
      xAxis: {
        type: 'category',
        //data: this.utilizationData.sts,
        data: xAxisData,
        axisLabel: { color: '#fff' },
        axisTick: { show: false },
        axisLine: { show: true },
        splitLine: { show: false },
      },
      yAxis: [
        {
          type: 'value',
          name: '(%)',
          nameLocation: 'middle',
          nameTextStyle: { color: '#fff', lineHeight: 40, fontSize: 12 },
          axisLabel: { color: '#fff' },
          axisTick: { show: false },
          axisLine: { show: true },
          splitLine: { show: false },
          max: roundedMaxUtil,
          min: 0,
          splitNumber: 2
        },
        {
          type: 'value',
          name: '(Hrs)',
          position: 'right',
          nameLocation: 'middle',
          nameGap: 50,
          nameTextStyle: { color: '#fff', lineHeight: 40, fontSize: 12 },
          axisLabel: { color: '#fff' },
          axisTick: { show: false },
          axisLine: { show: true },
          splitLine: { show: false },
          max: roundedMaxHrs,
          min: 0,
          splitNumber: 2 // Max 3 values
        },
      ],
      grid: {
        containLabel: false,
        right: '80',
        left: '60',
        bottom: '45',
        top: '20',
      },
      series: [
        {
          name: 'Utilization',
          type: 'bar',
          //data: this.utilizationData.containerHandled,
          data: yAxisData,
          barMaxWidth: 4,
          barGap: 2,
          itemStyle: { color: '#E69200' },
        },
        {
          name: 'Working hrs',
          type: 'line',
          yAxisIndex: 1,
          //data: this.utilizationData.containerPerHour,
          data: averageData,
          itemStyle: { color: '#D91E73' },
        },
      ],
    };

    this.utilizationChart.setOption(option);
  }

  resizeChart(): void {
    setTimeout(() => {
      if (this.containersChart) this.containersChart.resize();
      if (this.utilizationChart) this.utilizationChart.resize();
    }, 300);
  }

  asset_name: string = '';
  activeTab: string = 'utilization'; // Default active tab
  activeSubType: string = '';
  activeYear: any;
  activeMonth: any = "";
  value_above_count: any = "Port";
  tab_category: any = "month";

  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.resetMonthAnyYearDropDown();
    this.selected_year = this.activeYear;
    this.activeMonth = "";
    this.selected_month = "";
    this.chartInitialize(tab);
    if (this.selected_asset_name != "" && this.selected_year != "") {
      this.initializeChartCountData();
    }
    // setTimeout(()=>{
    //   this.initializeChart('not_first_load');
    // },400);
  }

  setActiveTabCategory(tab: string){
    this.tab_category = tab;
    this.chartInitialize(this.activeTab);
  }

  chartInitialize(activeTab: string) {
    setTimeout(() => {
      if (activeTab === 'containerstrend') {
        if (this.containersChart) {
          this.containersChart.dispose(); // Dispose of existing containers chart
        }
        if (this.selected_asset_name == "") {
          this.initializeChart('');
        }
        else {
          this.initializeChart('not_first_load');
        }
        //this.initContainersChart(); // Initialize new containers chart
      } else if (activeTab === 'utilization') {
        if (this.utilizationChart) {
          this.utilizationChart.dispose(); // Dispose of existing utilization chart
        }
        if (this.selected_asset_name == "") {
          this.initializeChart('');
        }
        else {
          this.initializeChart('not_first_load');
        }
        //this.initUtilizationChart(); // Initialize new utilization chart
      }

      window.addEventListener('resize', () => this.resizeChart());
    }, 200);
  }



  updateActiveTab(activeTab: string) {
    this.isUtilizationActive = activeTab === 'utilization';
    this.isContainersTrendActive = activeTab === 'containerstrend';
  }

  isexpandfullscreen() {
    this.isexpandchart = !this.isexpandchart;
    setTimeout(() => {
      this.chartInitialize(this.activeTab);
      setTimeout(() => {
        if (this.utilizationChart) {
          this.utilizationChart.resize();
        }
        else {
          this.containersChart.resize();
        }
      }, 100);
    }, 300);
  }

  chart_year: any[] = [];
  initializeChartFilterData() {
    this.terminalType = [{ "name": "Container Terminal", "value": "ContainerTerminal" }];
    this.terminalNo = [{ "name": "CT 01", "value": "CT01" }];
    //this.assets = [{"name": "RMQC","value":"rmqc"},{"name": "CRMG","value":"crmg"},{"name": "Container Yard","value":"containersyard"}];
    //this.subType = [{"name":"RMQC 01","value":"STS01"},{"name":"RMQC 02","value":"STS02"},{"name":"RMQC 03","value":"STS03"},{"name":"RMQC 04","value":"STS04"},{"name":"RMQC 05","value":"STS05"},{"name":"RMQC 06","value":"STS06"},{"name":"RMQC 07","value":"STS07"},{"name":"RMQC 08","value":"STS08"}]; 

    // Initialize Asset Data
    let reqAssetData = { "flag": "asset_type" };
    this.projectPlanService.get_chart_master_data(reqAssetData).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.assets = data.data;
        }
      },
      (error: any) => { }
    );

    // Initialize subType Data
    let reqJson = { "flag": "asset_sub_type", "asset_value": this.selected_asset_name };
    this.projectPlanService.get_chart_master_data(reqJson).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.subType = data.data;
        }
      },
      (error: any) => { }
    );

    let yearReqJson = { "flag": "get_year" }
    this.projectPlanService.get_chart_master_data(yearReqJson).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.chart_year = data.data;
          this.selected_year = data.data[0].year;
          this.activeYear = data.data[0].year;
          this.latest_year = data.data[0].year;
        }
      },
      (error: any) => { }
    );
  }

  async onChangeSubType(event: any) {

    if (event.target.selectedOptions[0].attributes.gis_layer_id) {

      const gis_layer_id = event.target.selectedOptions[0].attributes.gis_layer_id.value;

      const [FeatureTable, FeatureLayer, Swipe, Graphic] = await loadModules([
        'esri/widgets/FeatureTable',
        'esri/layers/FeatureLayer',
        'esri/widgets/Swipe',
        'esri/Graphic',
      ]);

      for (var i = 0; i < this.chartFeatureHighlight_arr.length; i++) {
        this.view.graphics.remove(this.chartFeatureHighlight_arr[i]);
      }
      this.chartFeatureHighlight_arr = [];

      if (this.selected_asset_name == 'rmqc') {
        var chartFeatureLayer: any = new FeatureLayer({
          url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_layer_id)
        });
        this.view.graphics.remove(this.chartFeatureHighLight);
        let query = chartFeatureLayer.createQuery();
        query.where = "Asset_No = '" + this.selected_sub_type + "'";

        chartFeatureLayer.queryFeatures(query).then((response: any) => {

          response.features.forEach((feature: any) => {

            if (feature.geometry.type == 'polygon') {
              this.chartFeatureHighLight = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-fill',
                  color: [0, 255, 255, 0.5],
                  style: 'solid',
                  outline: { color: 'white', width: 1 },
                },
              });
              this.view.graphics.add(this.chartFeatureHighLight);
              this.chartFeatureHighlight_arr.push(this.chartFeatureHighLight);
            }
          });
        });
      }
      else if (this.selected_asset_name == 'crmg'){
       
        var chartFeatureLayer: any = new FeatureLayer({
          url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_layer_id)
        });
        this.view.graphics.remove(this.chartFeatureHighLight);
        let query = chartFeatureLayer.createQuery();
        query.where = "Asset_No = '" + this.selected_sub_type + "'";

        chartFeatureLayer.queryFeatures(query).then((response: any) => {

          response.features.forEach((feature: any) => {

            if (feature.geometry.type == 'polygon') {
              this.chartFeatureHighLight = new Graphic({
                geometry: feature.geometry,
                symbol: {
                  type: 'simple-fill',
                  color: [0, 255, 255, 0.5],
                  style: 'solid',
                  outline: { color: 'white', width: 1 },
                },
              });
              this.view.graphics.add(this.chartFeatureHighLight);
              this.chartFeatureHighlight_arr.push(this.chartFeatureHighLight);
            }
          });
        });
        
      }
      else if (this.selected_asset_name == 'containersyard') {
      }

      this.activeSubType = event.target.value;
      this.initializeChart('not_first_load');
      if (this.selected_year != "") {
        this.initializeChartCountData();
      }
    }
    else {

      for (var i = 0; i < this.chartFeatureHighlight_arr.length; i++) {
        this.view.graphics.remove(this.chartFeatureHighlight_arr[i]);
      }
      this.chartFeatureHighlight_arr = [];

      this.activeSubType = event.target.value;
      this.initializeChart('not_first_load');
      if (this.selected_year != "") {
        this.initializeChartCountData();
      }
    }
  }
  selected_month: any = "";
  changeUtilizationYear(event: any) {
    this.activeYear = event.target.value;
    this.trendYearBtnClick = false;
    this.financialYearBtnClick = false;
    if (this.activeYear == "") {
      this.selected_month = "";
      this.activeMonth = "";
      this.isYearSelected = false;
    }
    else {
      this.isYearSelected = true;
    }

    if (this.selected_asset_name == "") {
      this.initializeChart('');
    }
    else {
      this.initializeChart('not_first_load');
      this.initializeChartCountData();
    }
  }

  changeUtilizationMonth(event: any) {
    this.activeMonth = event.target.value;
    if (this.selected_asset_name == "") {
      this.initializeChart('');
    }
    else {
      this.initializeChart('not_first_load');
      this.initializeChartCountData();
    }
  }

  changeContainerTrendYear(event: any) {
    this.activeYear = event.target.value;
    if (this.selected_asset_name == "") {
      this.initializeChart('');
    }
    else {
      this.initializeChart('not_first_load');
    }
  }

  resetMonthAnyYearDropDown() {
    this.activeYear = this.selected_year;
    this.activeMonth = "";
  }

  utilization_chart_excel_data: any[] = [];
  containersTrends_excel_data: any[] = [];
  initializeChart(asset_name: any) {

    if (asset_name != '' && asset_name != 'containersyard') {
      if (this.activeMonth == "") {
        this.activeMonth = "";
      }
      if (this.activeYear == "") {
        this.activeYear = this.selected_year;
      }

      if (!this.trendYearBtnClick && !this.financialYearBtnClick) {

        let reqJson = { "asset_name": this.selected_asset_name, "active_tab": this.activeTab, "financial_year": this.activeYear, "sub_type": this.selected_sub_type, "month": this.activeMonth, "category_tab": this.tab_category };
        this.projectPlanService.get_chart_filter_data(reqJson).subscribe(
          (data: any) => {
            if (data.responseCode === 200) {
              if (this.activeTab === 'utilization') {
                const months: string[] = data.data.map(item => item.month_name);
                const utilization: string[] = data.data.map(item => item.qc_utilization);
                const workingHrs: string[] = data.data.map(item => item.working_hrs);
                this.initUtilizationChart(months, utilization, workingHrs);
                this.utilization_chart_excel_data = data.data;
              } else if (this.activeTab === 'containerstrend') {
                const qc_name: string[] = data.data.map(item => item.qc_name);
                const boxes_moved_sum: string[] = data.data.map(item => item.boxes_moved_sum);
                const avg_line: string[] = data.data.map(item => item.avg_line);
                this.initContainersChart(qc_name, boxes_moved_sum, avg_line);
                this.containersTrends_excel_data = data.data;
              }
            }
          },
          (error: any) => { }
        );
      }
      else {

        if (this.trendYearBtnClick) {

          let reqJson = {
            "asset_name": this.selected_asset_name,
            "active_tab": this.activeTab,
            "sub_type": this.selected_sub_type
          };
          this.selected_month = "";
          this.selected_year = "";
          this.activeYear = "";
          this.projectPlanService.get_chart_filter_data_for_trend_year(reqJson).subscribe(
            (data: any) => {
              if (data.responseCode === 200) {
                if (this.activeTab === 'utilization') {
                  const year: string[] = data.data.map(item => item.year);
                  const utilization: string[] = data.data.map(item => item.qc_utilization);
                  const workingHrs: string[] = data.data.map(item => item.working_hrs);
                  this.initUtilizationChart(year, utilization, workingHrs);
                  this.utilization_chart_excel_data = data.data;
                } else if (this.activeTab === 'containerstrend') {
                  const year: string[] = data.data.map(item => item.year);
                  const boxes_moved_sum: string[] = data.data.map(item => item.boxes_moved_sum);
                  const avg_line: string[] = data.data.map(item => item.avg_line);
                  this.initContainersChart(year, boxes_moved_sum, avg_line);
                  this.containersTrends_excel_data = data.data;
                }
              }
            },
            (error: any) => { }
          );
        }
        else if (this.financialYearBtnClick) {

          let reqJson = {
            "asset_name": this.selected_asset_name,
            "active_tab": this.activeTab,
            "sub_type": this.selected_sub_type
          };
          this.selected_month = "";
          this.selected_year = "";
          this.activeYear = "";

          this.projectPlanService.get_chart_filter_data_for_financial_year(reqJson).subscribe(
            (data: any) => {
              if (data.responseCode === 200) {
                if (this.activeTab === 'utilization') {
                  const year: string[] = data.data.map(item => item.year);
                  const utilization: string[] = data.data.map(item => item.qc_utilization);
                  const workingHrs: string[] = data.data.map(item => item.working_hrs);
                  this.initUtilizationChart(year, utilization, workingHrs);
                  this.utilization_chart_excel_data = data.data;
                } else if (this.activeTab === 'containerstrend') {
                  const year: string[] = data.data.map(item => item.year);
                  const boxes_moved_sum: string[] = data.data.map(item => item.boxes_moved_sum);
                  const avg_line: string[] = data.data.map(item => item.avg_line);
                  this.initContainersChart(year, boxes_moved_sum, avg_line);
                  this.containersTrends_excel_data = data.data;
                }
              }
            },
            (error: any) => { }
          );

        }

      }
    }
    else if (asset_name == '' || asset_name == 'containersyard') {
      {

        if (this.activeTab === 'utilization') {
          const months: string[] = [];
          const utilization: string[] = [];
          const workingHrs: string[] = [];
          this.initUtilizationChart(months, utilization, workingHrs);
        } else if (this.activeTab === 'containerstrend') {
          const qc_name: string[] = [];
          const boxes_moved_sum: string[] = [];
          const avg_line: string[] = [];
          this.initContainersChart(qc_name, boxes_moved_sum, avg_line);
        }
      }

    }
  }

  initializeChartCountData() {
    if(this.selected_asset_name == "containersyard"){
      let reqJson = { "flag": "port", "asset_name": this.selected_asset_name };
      this.projectPlanService.get_chart_statistics_count_containeryard_data(reqJson).subscribe((data: any) => {
          if (data && data.length > 0) {
            const resdata = data[0];
            this.cardData =
              [
                { value: `${resdata.Occupancy_percentage}%`, label: "Occupancy", tooltip: true },
                { value: '36960 TEUs', label: "Total Capacity", tooltip: true }
              ];
          }
        },
        (error: any) => { }
      );      
    }else{
      let reqJson = { "flag": "port", "sub_type": this.selected_sub_type, "financial_year": this.activeYear, "month": this.activeMonth, "asset_name": this.selected_asset_name };
      this.projectPlanService.get_chart_statistics_count_data(reqJson).subscribe(
        (data: any) => {
          if (data.responseCode === 200) {
            const resdata = data.data[0];
            this.cardData =
              [
                { value: resdata.qc_nos.toString(), label: "QC Nos", tooltip: null },
                { value: resdata.ctr_hr_per_qc.toString(), label: "CTR/Hr per QC", tooltip: null },
                { value: resdata.qc_utilization.toString(), label: "QC Utilization", tooltip: null },
                { value: resdata.teus.toString(), label: "TEU's", tooltip: null }
              ];
          }
        },
        (error: any) => { }
      );
    }
    
  }

  chartFeatureLayer: any = null;
  async addChartLayerOnMap(event: any) {
    this.asset_name = event.target.value;
    if (event.target.value == "") {
      this.value_above_count = "Port"
    }
    else {
      this.value_above_count = event.target.value;
    }
    this.initializeChart(this.asset_name);
    this.initializeChartCountData();
    let reqJson = { "flag": "asset_sub_type", "asset_value": this.selected_asset_name };
    this.projectPlanService.get_chart_master_data(reqJson).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          this.subType = data.data;
        }
      },
      (error: any) => { }
    );
    this.view.graphics.remove(this.chartFeatureHighLight);
    this.view.graphics.remove(this.chartFeatureHighLight);
    this.selected_sub_type = "";
    this.subType = [];
    const gis_layer_id = event.target.selectedOptions[0].attributes.gis_layer_id.value;
    if (this.chartFeatureLayer != null) {
      this.map.remove(this.chartFeatureLayer);
    }
    const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer']);
    if (event.target.selectedOptions[0].attributes.name.value == "RMQC" || event.target.selectedOptions[0].attributes.name.value == "CRMG") {
      this.chartFeatureLayer = new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_layer_id),
        definitionExpression: "Equipment LIKE '%" + event.target.selectedOptions[0].attributes.name.value + "%'",
        outFields: ['*'],
      });
      this.map.add(this.chartFeatureLayer);
    }
    else if (event.target.selectedOptions[0].attributes.name.value == "Container Yard") {
      this.chartFeatureLayer = new FeatureLayer({
        url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(gis_layer_id),
        //definitionExpression: "Type  = '" + event.target.selectedOptions[0].attributes.name.value + "'",
        outFields: ['*'],
      });
      this.map.add(this.chartFeatureLayer);
    }
  }

  chart_asset_click: boolean = false;
  selected_asset_name: any = "";
  selected_sub_type: any = "";
  chartFeatureHighLight: any = null;
  chartFeatureHighlight_arr: any[] = [];

  async chartAssetClickFtn() {

    const [FeatureTable, FeatureLayer, Swipe, Graphic] = await loadModules([
      'esri/widgets/FeatureTable',
      'esri/layers/FeatureLayer',
      'esri/widgets/Swipe',
      'esri/Graphic',
    ]);

    this.chart_asset_click = true;
    this.layer_info_click = false;
    this.view.graphics.remove(this.chartFeatureHighLight);

    this.view.on('click', (event: any) => {

      for (var i = 0; i < this.chartFeatureHighlight_arr.length; i++) {
        this.view.graphics.remove(this.chartFeatureHighlight_arr[i]);
      }
      this.chartFeatureHighlight_arr = [];

      if (this.chart_asset_click) {
        this.view.hitTest(event).then((response: any) => {
          if (response.results.length) {
            //response.results[0].graphic.attributes.Asset_No
            //console.log(this.selected_asset_name);
            if (this.selected_asset_name == "rmqc") { // || this.selected_asset_name == "crmg"
              this.activeSubType = response.results[0].graphic.attributes.Asset_No;
              this.activeTab === 'utilization';

              for (var i = 0; i < response.results.length; i++) {
                if (response.results[i].layer.layerId == 47) {

                  if (response.results[i].graphic.geometry.type === 'polygon') {
                    this.chartFeatureHighLight = new Graphic({
                      geometry: response.results[i].graphic.geometry,
                      symbol: {
                        type: 'simple-fill',
                        color: [0, 255, 255, 0.5],
                        style: 'solid',
                        outline: { color: 'white', width: 1 },
                      },
                    });
                  } else if (
                    response.results[i].graphic.geometry.type ===
                    'polyline'
                  ) {
                    this.chartFeatureHighLight = new Graphic({
                      geometry: response.results[i].graphic.geometry,
                      symbol: {
                        type: 'simple-line',
                        color: [255, 255, 0],
                        width: 2,
                      },
                    });
                  } else if (
                    response.results[i].graphic.geometry.type === 'point'
                  ) {
                    this.chartFeatureHighLight = new Graphic({
                      geometry: response.results[i].graphic.geometry,
                      symbol: {
                        type: 'simple-marker',
                        color: 'green',
                        size: '8px',
                        outline: { color: 'white', width: 1 },
                      },
                    });
                  }
                  this.view.graphics.add(this.chartFeatureHighLight);
                  this.chartFeatureHighlight_arr.push(this.chartFeatureHighLight);
                  this.selected_sub_type = response.results[i].graphic.attributes.Asset_No;
                  this.initializeChart('not_first_load');
                  this.initializeChartCountData();
                }
              }
            }
            else if(this.selected_asset_name == "crmg") {
              this.activeSubType = response.results[0].graphic.attributes.Asset_No;
              this.activeTab === 'utilization';
              for (var i = 0; i < response.results.length; i++) {
                if (response.results[i].layer.layerId == 47) {

                  if (response.results[i].graphic.geometry.type === 'polygon') {
                    this.chartFeatureHighLight = new Graphic({
                      geometry: response.results[i].graphic.geometry,
                      symbol: {
                        type: 'simple-fill',
                        color: [0, 255, 255, 0.5],
                        style: 'solid',
                        outline: { color: 'white', width: 1 },
                      },
                    });
                  } else if (
                    response.results[i].graphic.geometry.type ===
                    'polyline'
                  ) {
                    this.chartFeatureHighLight = new Graphic({
                      geometry: response.results[i].graphic.geometry,
                      symbol: {
                        type: 'simple-line',
                        color: [255, 255, 0],
                        width: 2,
                      },
                    });
                  } else if (
                    response.results[i].graphic.geometry.type === 'point'
                  ) {
                    this.chartFeatureHighLight = new Graphic({
                      geometry: response.results[i].graphic.geometry,
                      symbol: {
                        type: 'simple-marker',
                        color: 'green',
                        size: '8px',
                        outline: { color: 'white', width: 1 },
                      },
                    });
                  }
                  this.view.graphics.add(this.chartFeatureHighLight);
                  this.chartFeatureHighlight_arr.push(this.chartFeatureHighLight);
                  this.selected_sub_type = response.results[i].graphic.attributes.Asset_No;
                  this.initializeChart('not_first_load');
                  this.initializeChartCountData();
                }
              }
            }
            // else if (this.selected_asset_name == "containerstrend") {
            //   this.activeTab === 'containerstrend';
            //   this.initializeChart('not_first_load');
            //   this.initializeChartCountData();
            // }
          }
        });
      }

    });

  }
  selected_year: any = 2024;
  latest_year: any;
  clearChartData() {
    for (var i = 0; i < this.chartFeatureHighlight_arr.length; i++) {
      this.view.graphics.remove(this.chartFeatureHighlight_arr[i]);
    }
    this.view.graphics.remove(this.chartFeatureHighLight);
    this.map.remove(this.chartFeatureLayer);
    this.selected_asset_name = "";
    this.selected_sub_type = "";
    this.subType = [];
    this.selected_month = "";
    this.activeMonth = "";
    this.activeYear = "";
    this.value_above_count = "Port";
    this.selected_year = this.latest_year;
    this.chart_asset_click = false;
    this.trendYearBtnClick = false;
    this.financialYearBtnClick = false;
    this.initializeChart('');
    this.cardData = [
      { value: '-', label: 'QC Nos', tooltip: null },
      { value: '-', label: 'CTR/Hr per QC', tooltip: null },
      { value: '-', label: 'TEUs', tooltip: null },
      { value: '-', label: 'QC Utilization', tooltip: null },
    ];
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
  downloadChart(from: any) {

    if (from == 'utilization') {

      var excel_data_utilization: any[] = [];
      for (var i = 0; i < this.utilization_chart_excel_data.length; i++) {
        var modifiedObject = {};
        for (var j = 0; j < Object.keys(this.utilization_chart_excel_data[i]).length; j++) {
          var originalKey = Object.keys(this.utilization_chart_excel_data[i])[j];
          var changedKey;
          if (originalKey == "qc_utilization") {
            changedKey = originalKey.replace("qc_utilization", "Utilization");
          }
          else if (originalKey == "working_hrs") {
            changedKey = originalKey.replace("working_hrs", "Working Hours");
          }
          else if (originalKey == "month_name") {
            changedKey = originalKey.replace("month_name", "Month Name");
          }
          else if (originalKey == "year") {
            changedKey = originalKey.replace("year", "Year");
          }
          modifiedObject[changedKey] = this.utilization_chart_excel_data[i][originalKey];
          if (this.selected_year != "") {
            modifiedObject["Year"] = this.selected_year;
          }
          if (this.selected_month != "") {
            modifiedObject["Month"] = this.selected_month;
          }
          if (this.selected_sub_type != "") {
            modifiedObject["Name"] = this.selected_sub_type;
          }
        }
        this.utilization_chart_excel_data[i] = modifiedObject;
        excel_data_utilization.push(modifiedObject);
      }

      if (this.utilizationChart) {
        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excel_data_utilization);
        //console.log('worksheet', worksheet);
        const workbook: XLSX.WorkBook = {
          Sheets: { data: worksheet },
          SheetNames: ['data'],
        };
        const excelBuffer: any = XLSX.write(workbook, {
          bookType: 'xlsx',
          type: 'array',
        });
        //const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
        this.saveAsExcelFileChart(excelBuffer, 'UtilizationData');
        // const imageURL = this.utilizationChart.getDataURL({
        //   type: 'png',
        //   pixelRatio: 2,
        //   backgroundColor: '#0000'
        // });

        // const link = document.createElement('a');
        // link.href = imageURL;
        // link.download = 'utilization_chart.png';
        // document.body.appendChild(link);
        // link.click();
        // document.body.removeChild(link);
      }
    }
    else if (from == 'containersTrend') {

      var excel_data_containerTrends: any[] = [];

      for (var i = 0; i < this.containersTrends_excel_data.length; i++) {
        var modifiedObject = {};
        for (var j = 0; j < Object.keys(this.containersTrends_excel_data[i]).length; j++) {
          var originalKey = Object.keys(this.containersTrends_excel_data[i])[j];
          var changedKey;
          if (originalKey == "qc_name") {
            changedKey = originalKey.replace("qc_name", "Name");
          }
          else if (originalKey == "boxes_moved_sum") {
            changedKey = originalKey.replace("boxes_moved_sum", "Container Handled");
          }
          else if (originalKey == "avg_line") {
            changedKey = originalKey.replace("avg_line", "Container Per Hour");
          }
          else if (originalKey == "year") {
            changedKey = originalKey.replace("year", "Year");
          }
          modifiedObject[changedKey] = this.containersTrends_excel_data[i][originalKey];
          if (this.selected_year != "") {
            modifiedObject["Year"] = this.selected_year;
          }
          if (this.selected_month != "") {
            modifiedObject["Month"] = this.selected_month;
          }
          if (this.selected_sub_type != "") {
            modifiedObject["Name"] = this.selected_sub_type;
          }
        }
        this.containersTrends_excel_data[i] = modifiedObject;
        excel_data_containerTrends.push(modifiedObject);

      }



      if (this.containersChart) {

        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excel_data_containerTrends);
        //console.log('worksheet', worksheet);
        const workbook: XLSX.WorkBook = {
          Sheets: { data: worksheet },
          SheetNames: ['data'],
        };
        const excelBuffer: any = XLSX.write(workbook, {
          bookType: 'xlsx',
          type: 'array',
        });
        //const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
        this.saveAsExcelFileChart(excelBuffer, 'ContainerTrendsData');

        // const imageURL = this.containersChart.getDataURL({
        //   type: 'png',
        //   pixelRatio: 2,
        //   backgroundColor: '#0000'
        // });

        // const link = document.createElement('a');
        // link.href = imageURL;
        // link.download = 'ContainersTrend.png';
        // document.body.appendChild(link);
        // link.click();
        // document.body.removeChild(link);
      }

    }

  }

  isYearSelected: boolean = true;

  saveAsExcelFileChart(buffer: any, fileName: string) {
    const data: Blob = new Blob([buffer], {
      type: '.xlsx'
    });
    saveAs.saveAs(data, fileName + '.xlsx');
  }
  trendYearBtnClick: boolean = false;
  getChartDataForTrendYear(tab_name: any) {

    this.trendYearBtnClick = !this.trendYearBtnClick;
    this.financialYearBtnClick = false;

    let reqJson = {
      "asset_name": this.selected_asset_name,
      "active_tab": this.activeTab,
      "sub_type": this.selected_sub_type
    };
    this.selected_month = "";
    this.selected_year = "";
    this.activeYear = "";

    if (this.trendYearBtnClick) {

      this.projectPlanService.get_chart_filter_data_for_trend_year(reqJson).subscribe(
        (data: any) => {
          if (data.responseCode === 200) {
            if (this.activeTab === 'utilization') {
              const year: string[] = data.data.map(item => item.year);
              const utilization: string[] = data.data.map(item => item.qc_utilization);
              const workingHrs: string[] = data.data.map(item => item.working_hrs);
              this.initUtilizationChart(year, utilization, workingHrs);
              this.utilization_chart_excel_data = data.data;
            } else if (this.activeTab === 'containerstrend') {
              const year: string[] = data.data.map(item => item.year);
              const boxes_moved_sum: string[] = data.data.map(item => item.boxes_moved_sum);
              const avg_line: string[] = data.data.map(item => item.avg_line);
              this.initContainersChart(year, boxes_moved_sum, avg_line);
              this.containersTrends_excel_data = data.data;
            }
          }
        },
        (error: any) => { }
      );
    }
    else {
      this.selected_year = this.latest_year;
      this.initializeChart('not_first_load');
      this.initializeChartCountData();
    }

  }

  financialYearBtnClick: boolean = false;

  getChartDataForFinancialYear() {

    this.financialYearBtnClick = !this.financialYearBtnClick;
    this.trendYearBtnClick = false;
    let reqJson = {
      "asset_name": this.selected_asset_name,
      "active_tab": this.activeTab,
      "sub_type": this.selected_sub_type
    };
    this.selected_month = "";
    this.selected_year = "";
    this.activeYear = "";

    if (this.financialYearBtnClick) {

      this.projectPlanService.get_chart_filter_data_for_financial_year(reqJson).subscribe(
        (data: any) => {
          if (data.responseCode === 200) {
            if (this.activeTab === 'utilization') {
              const year: string[] = data.data.map(item => item.year);
              const utilization: string[] = data.data.map(item => item.qc_utilization);
              const workingHrs: string[] = data.data.map(item => item.working_hrs);
              this.initUtilizationChart(year, utilization, workingHrs);
              this.utilization_chart_excel_data = data.data;
            } else if (this.activeTab === 'containerstrend') {
              const year: string[] = data.data.map(item => item.year);
              const boxes_moved_sum: string[] = data.data.map(item => item.boxes_moved_sum);
              const avg_line: string[] = data.data.map(item => item.avg_line);
              this.initContainersChart(year, boxes_moved_sum, avg_line);
              this.containersTrends_excel_data = data.data;
            }
          }
        },
        (error: any) => { }
      );


    }
    else {
      this.selected_year = this.latest_year;
      this.initializeChart('not_first_load');
      this.initializeChartCountData();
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

      //console.log(url);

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

    //console.log(selected_value);

    var url: any = 'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?';
    url += 'SingleLine=' + selected_value.text;
    url += '&magicKey=' + selected_value.magicKey;
    url += '&maxLocations=6';
    url += '&outFields=Addr_type,Match_addr,StAddr,City';
    url += '&outSR=%7B%22latestWkid%22%3A3857%2C%22wkid%22%3A102100%7D';
    url += '&f=json';

    //console.log(url);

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
  LAND_QUERY_GIS_ID:any = 151;

//   async getFormValuesForRevenueLandSearch(for_field: any) {

//     var project_id: any = localStorage.getItem('project_id');
//     const isMergedService = localStorage.getItem("is_merged_service") === "true";
//     const locationValue = localStorage.getItem("location");
//     let village_key = "Village";

//     if (parseInt(project_id) == 7) {
//       this.LAND_QUERY_GIS_ID = 151;
//       village_key = "Village_1";
//     }else if (parseInt(project_id) == 199 || parseInt(project_id) == 85 || parseInt(project_id) == 84) {
//       this.LAND_QUERY_GIS_ID = 6300;
//       village_key = "Village";
//     } else if (parseInt(project_id) == 224) {
//       this.LAND_QUERY_GIS_ID = 50;
//     } else if(parseInt(project_id) == 12 || parseInt(project_id) == 1){
//       this.LAND_QUERY_GIS_ID = 151;
//     }

//     const [Graphic, GraphicsLayer, FeatureLayer, geometryEngine] = await loadModules([
//       'esri/Graphic',
//       'esri/layers/GraphicsLayer',
//       'esri/layers/FeatureLayer',
//       'esri/geometry/geometryEngine'
//     ]);

//     for (var j = 0; j < this.featureGraphicLandSearch_arr.length; j++) {
//       this.view.graphics.remove(this.featureGraphicLandSearch_arr[j]);
//     }

//     this.featureGraphicLandSearch_arr = [];

//     const revenueBoundaryLayer = await new FeatureLayer({
//       url: this.projectPlanService.getCurrentProjectServiceUrl() + this.LAND_QUERY_GIS_ID,
//       outFields: ['*'],
//     });
//     let query = revenueBoundaryLayer.createQuery();

//     if (isMergedService) {
//       revenueBoundaryLayer.definitionExpression = `Location='${locationValue}'`;
//     }

//     if (for_field == 'village') {

//       this.village_dd_value = [];
//       if (isMergedService) {
//         query.where = `1=1 AND Location='${locationValue}'`;
//       }else{
//         query.where = '1=1';
//       }
//       query.outFields = [village_key] //['Village_1'];
//       query.returnDistinctValues = true;
//       query.returnGeometry = false;
//       query.f = 'pjson';
//       revenueBoundaryLayer.queryFeatures(query).then((result) => {
//         if (result.features.length > 0) {
//           for (var i = 0; i < result.features.length; i++) {
//             const attributes: any = result.features[i].attributes;
//             //this.village_dd_value.push(attributes);
//             this.village_dd_value.push({
//               village: attributes[village_key]  
//             });
//           }
//         }
//       });
//     }
//     else if (for_field == 'procurement_status') {

//       this.procurement_dd_value = [];
//       const village_name =
//       this.landSearchForm.controls?.['village'].value;
    
//     let whereConditions: string[] = ['1=1'];
    
//     // Village filter
//     if (village_name?.trim()) {
//       whereConditions.push(`${village_key}='${village_name.trim()}'`);
//     }
    
//     // Merged service filter
//     if (isMergedService) {
//       whereConditions.push(`Location='${locationValue}'`);
//     }
    
//     // Final WHERE clause
//       query.where = whereConditions.join(' AND ');
//       //query.where = "Village_1=" + "'" + village_name + "'";
//       query.outFields = ['Procurem_1'];
//       query.returnDistinctValues = true;
//       query.returnGeometry = false;
//       query.f = 'pjson';

//       revenueBoundaryLayer.queryFeatures(query).then((result) => {
//         if (result.features.length > 0) {
//           for (var i = 0; i < result.features.length; i++) {
//             var attributes: any = result.features[i].attributes;
//             this.procurement_dd_value.push(attributes);
//           }
//         }
//       });

//     }

//     else if (for_field == 'holding_status') {

//       this.holding_status_dd_value = [];
//       const village_name =
//       this.landSearchForm.controls?.['village'].value;
    
//     const procurement_value =
//       this.landSearchForm.controls?.['procurement_status'].value;
    
//     let whereConditions: string[] = ['1=1'];
    
//     // Village
//     if (village_name?.trim()) {
//       whereConditions.push(`${village_key}='${village_name.trim()}'`);
//     }
    
//     // Procurement status
//     if (procurement_value?.trim()) {
//       whereConditions.push(`Procurem_1='${procurement_value.trim()}'`);
//     }
    
//     // ✅ Merged service
//     if (isMergedService) {
//       whereConditions.push(`Location='${locationValue}'`);
//     }
    
//     // Final WHERE clause
//     this.landSearchQueryWhereCondition = whereConditions.join(' AND ');
//       query.outFields = ['Holding_St'];
//       query.returnDistinctValues = true;
//       query.returnGeometry = false;
//       query.f = 'pjson';
//       revenueBoundaryLayer.queryFeatures(query).then((result) => {
//         if (result.features.length > 0) {
//           for (var i = 0; i < result.features.length; i++) {
//             var attributes: any = result.features[i].attributes;
//             this.holding_status_dd_value.push(attributes);
//           }
//         }
//       });
//     }
//     else if (for_field == 'revenue_no') {
//       this.revenue_number_value = [];
//       let whereConditions: string[] = ['1=1'];

//       const village_name =
//       this.landSearchForm.controls?.['village'].value;
    
//     const procurement_value =
//       this.landSearchForm.controls?.['procurement_status'].value;
    
//     const holding_status =
//       this.landSearchForm.controls?.['holding_status'].value;
    
//     const revenue_no =
//       this.landSearchForm.controls?.['revenue_no'].value;
    

//       // Village
//       if (village_name?.trim()) {
//         whereConditions.push(`${village_key}='${village_name.trim()}'`);
//       }
      
//       // Procurement
//       if (procurement_value?.trim()) {
//         whereConditions.push(`Procurem_1='${procurement_value.trim()}'`);
//       }
      
//       // Holding Status
//       if (holding_status?.trim()) {
//         whereConditions.push(`Holding_St='${holding_status.trim()}'`);
//       }
      
//       // ✅ Merged service condition
//       if (isMergedService) {
//         whereConditions.push(`Location='${locationValue}'`);
//       }
      
//       // Final WHERE clause
//       const whereClause = whereConditions.join(' AND ');
//       this.landSearchQueryWhereCondition = whereClause;
//       query.where = whereClause;
//       query.outFields = ['Revenue_Nu'];
//       query.returnDistinctValues = true;
//       query.returnGeometry = false;
//       query.f = 'pjson';

//       revenueBoundaryLayer.queryFeatures(query).then((result) => {
//         if (result.features.length > 0) {
//           for (var i = 0; i < result.features.length; i++) {
//             var attributes: any = result.features[i].attributes;
//             this.revenue_number_value.push(attributes);
//           }
//         }
//       });
//     }

//     else if (for_field == 'submit') {

//       let allGeometries = [];

//       const village_name =
//   this.landSearchForm.controls?.['village'].value;

// const procurement_value =
//   this.landSearchForm.controls?.['procurement_status'].value;

// const holding_status =
//   this.landSearchForm.controls?.['holding_status'].value;

// const revenue_no =
//   this.landSearchForm.controls?.['revenue_no'].value;

// let whereConditions: string[] = [];

// // Village
// if (village_name?.trim()) {
//   whereConditions.push(`${village_key}='${village_name.trim()}'`);
// }

// // Procurement
// if (procurement_value?.trim()) {
//   whereConditions.push(`Procurem_1='${procurement_value.trim()}'`);
// }

// // Holding status
// if (holding_status?.trim()) {
//   whereConditions.push(`Holding_St='${holding_status.trim()}'`);
// }

// // Revenue number
// if (revenue_no?.trim()) {
//   whereConditions.push(`Revenue_Nu='${revenue_no.trim()}'`);
// }

// // ✅ Merged service condition
// if (isMergedService) {
//   whereConditions.push(`Location='${locationValue}'`);
// }

// // Final WHERE clause
// query.where =
//   whereConditions.length > 0
//     ? whereConditions.join(' AND ')
//     : this.landSearchQueryWhereCondition;
//       query.outFields = ['*'];
//       query.returnDistinctValues = false;
//       query.returnGeometry = true;
//       query.f = 'pjson';

//       //var url: any = this.projectPlanService.getCurrentProjectServiceUrl() + this.LAND_QUERY_GIS_ID + "/query?f=pjson"


//       revenueBoundaryLayer.queryFeatures(query)
//         .then((response) => {
//           response.features.forEach((feature: any) => {
//             allGeometries.push(feature.geometry);
//             if (feature.geometry.type === 'polygon') {
//               this.featureGraphicLandSearch = new Graphic({
//                 geometry: feature.geometry,
//                 symbol: {
//                   type: 'simple-fill',
//                   color: [0, 255, 255, 0.5],
//                   style: 'solid',
//                   outline: {
//                     color: 'white',
//                     width: 1,
//                   },
//                 },
//                 attributes: feature.attributes,
//               });
//             } else if (feature.geometry.type === 'polyline') {
//               this.featureGraphicLandSearch = new Graphic({
//                 geometry: feature.geometry,
//                 symbol: {
//                   type: 'simple-line',
//                   color: [255, 255, 0],
//                   width: 2,
//                 },
//                 attributes: feature.attributes,
//               });
//             } else if (feature.geometry.type === 'point') {
//               this.featureGraphicLandSearch = new Graphic({
//                 geometry: feature.geometry,
//                 symbol: {
//                   type: 'simple-marker',
//                   color: 'green',
//                   size: '8px',
//                   outline: {
//                     color: 'white',
//                     width: 1,
//                   },
//                 },
//                 attributes: feature.attributes,
//               });
//             }
//             if (this.featureGraphicLandSearch) {
//               this.view.graphics.add(this.featureGraphicLandSearch);
//               this.featureGraphicLandSearch_arr.push(
//                 this.featureGraphicLandSearch
//               );
//             }
//           });
//           if (allGeometries.length > 0) {
//             const unionGeometry = geometryEngine.union(allGeometries);
//             const extent = unionGeometry.extent;

//             if (extent) {
//               this.view.goTo(extent.expand(1.2));
//             }
//           }
//           this.showFeatureTableContainer(
//             '17-1',
//             this.LAND_QUERY_GIS_ID,
//             'Land Search Info',
//             '',
//             response,
//             true
//           );
//         })
//         .catch(function (error) {
//           console.error('Error querying distinct values:', error);
//         });
//     }
//   }

private buildRevenueWhereClause(
  villageKey: string,
  procurement_status_key,
  holding_status_key,
  revenue_number_key,
  isMergedService: boolean,
  locationValue: string | null,
  filters: {
    village?: string;
    procurement?: string;
    holding?: string;
    revenue?: string;
  }
): string {
  const where: string[] = ['1=1'];

  const safe = (v: string) => v.replace(/'/g, "''");

  if (filters.village?.trim()) {
    where.push(`${villageKey}='${safe(filters.village.trim())}'`);
  }

  if (filters.procurement?.trim()) {
    where.push(`${procurement_status_key}='${safe(filters.procurement.trim())}'`);
  }

  if (filters.holding?.trim()) {
    where.push(`${holding_status_key}='${safe(filters.holding.trim())}'`);
  }

  if (filters.revenue?.trim()) {
    where.push(`${revenue_number_key}='${safe(filters.revenue.trim())}'`);
  }

  if (isMergedService && locationValue) {
    where.push(`Location='${safe(locationValue)}'`);
  }

  return where.join(' AND ');
}

async getFormValuesForRevenueLandSearch(for_field: string) {

  const project_id = Number(localStorage.getItem('project_id'));
  const isMergedService = localStorage.getItem('is_merged_service') === 'true';
  const locationValue = localStorage.getItem('location');

  let village_key = 'Village';
  let procurement_status_key = 'Procurem_1';
  let holding_status_key = 'Holding_St';
  let revenue_number_key = 'Revenue_Nu';

  if (project_id === 7) { // Vizhinzam (7)
    this.LAND_QUERY_GIS_ID = 151;
    village_key = 'Village_1';
  } else if ([199, 85, 84].includes(project_id)) {  // Sanghipuram (199) , Panvel (85), Muldwarka (84)
    this.LAND_QUERY_GIS_ID = 6300;
  } else if (project_id === 224) { // Khavda (224)
    this.LAND_QUERY_GIS_ID = 50;
  } else if ([12, 1].includes(project_id)) { // Dhamra (12) and Mundra (1)
    this.LAND_QUERY_GIS_ID = 151;
    procurement_status_key = 'Procurement_Status';
    holding_status_key = 'Holding_Status';
    revenue_number_key = 'Revenue_Number';
  }

  const [Graphic, FeatureLayer, geometryEngine] = await loadModules([
    'esri/Graphic',
    'esri/layers/FeatureLayer',
    'esri/geometry/geometryEngine'
  ]);

  // Clear previous graphics
  this.featureGraphicLandSearch_arr.forEach(g => this.view.graphics.remove(g));
  this.featureGraphicLandSearch_arr = [];

  const revenueLayer = new FeatureLayer({
    url: this.projectPlanService.getCurrentProjectServiceUrl() + this.LAND_QUERY_GIS_ID,
    outFields: ['*']
  });

  const query = revenueLayer.createQuery();

  var form: any = this.landSearchForm.controls;

  const filters = {
    village: form?.['village']?.value,
    procurement: form?.['procurement_status']?.value,
    holding: form?.['holding_status']?.value,
    revenue: form?.['revenue_no']?.value
  };

  // ---------------------------------------
  // VILLAGE DROPDOWN
  // ---------------------------------------
  if (for_field === 'village') {

    this.village_dd_value = [];

    query.where = this.buildRevenueWhereClause(
      village_key,
      procurement_status_key,
      holding_status_key,
      revenue_number_key,
      isMergedService,
      locationValue,
      {}
    );

    query.outFields = [village_key];
    query.returnDistinctValues = true;
    query.returnGeometry = false;

    const result = await revenueLayer.queryFeatures(query);

    result.features.forEach(f => {
      this.village_dd_value.push({ village: f.attributes[village_key] });
    });
  }

  // ---------------------------------------
  // PROCUREMENT DROPDOWN
  // ---------------------------------------
  else if (for_field === 'procurement_status') {

    this.procurement_dd_value = [];

    query.where = this.buildRevenueWhereClause(
      village_key,
      procurement_status_key,
      holding_status_key,
      revenue_number_key,
      isMergedService,
      locationValue,
      { village: filters.village }
    );

    query.outFields = [procurement_status_key]; //['Procurem_1']
    query.returnDistinctValues = true;
    query.returnGeometry = false;

    const result = await revenueLayer.queryFeatures(query);
    //result.features.forEach(f => this.procurement_dd_value.push(f.attributes));
    result.features.forEach(f => {
      this.procurement_dd_value.push({ procurement_status: f.attributes[procurement_status_key] });
    });
  }

  // ---------------------------------------
  // HOLDING STATUS DROPDOWN
  // ---------------------------------------
  else if (for_field === 'holding_status') {

    this.holding_status_dd_value = [];

    query.where = this.buildRevenueWhereClause(
      village_key,
      procurement_status_key,
      holding_status_key,
      revenue_number_key,
      isMergedService,
      locationValue,
      {
        village: filters.village,
        procurement: filters.procurement
      }
    );

    query.outFields = [holding_status_key];  // ['Holding_St']
    query.returnDistinctValues = true;
    query.returnGeometry = false;

    const result = await revenueLayer.queryFeatures(query);
    //result.features.forEach(f => this.holding_status_dd_value.push(f.attributes));
    result.features.forEach(f => {
      this.holding_status_dd_value.push({ holding_status: f.attributes[holding_status_key] });
    });
  }

  // ---------------------------------------
  // REVENUE NUMBER DROPDOWN
  // ---------------------------------------
  else if (for_field === 'revenue_no') {

    this.revenue_number_value = [];

    query.where = this.buildRevenueWhereClause(
      village_key,
      procurement_status_key,
      holding_status_key,
      revenue_number_key,
      isMergedService,
      locationValue,
      {
        village: filters.village,
        procurement: filters.procurement,
        holding: filters.holding
      }
    );

    query.outFields = [revenue_number_key]; // ['Revenue_Nu']
    query.returnDistinctValues = true;
    query.returnGeometry = false;

    const result = await revenueLayer.queryFeatures(query);
    //result.features.forEach(f => this.revenue_number_value.push(f.attributes));
    result.features.forEach(f => {
      this.revenue_number_value.push({ revenue_number : f.attributes[revenue_number_key] });
    });
  }

  // ---------------------------------------
  // SUBMIT (FINAL SEARCH)
  // ---------------------------------------
  else if (for_field === 'submit') {

    query.where = this.buildRevenueWhereClause(
      village_key,
      procurement_status_key,
      holding_status_key,
      revenue_number_key,
      isMergedService,
      locationValue,
      filters
    );

    query.outFields = ['*'];
    query.returnGeometry = true;

    const response = await revenueLayer.queryFeatures(query);

    const allGeometries: any[] = [];

    response.features.forEach((feature: any) => {
      allGeometries.push(feature.geometry);

      const graphic = new Graphic({
        geometry: feature.geometry,
        symbol: feature.geometry.type === 'polygon'
          ? {
              type: 'simple-fill',
              color: [0, 255, 255, 0.5],
              outline: { color: 'white', width: 1 }
            }
          : feature.geometry.type === 'polyline'
          ? { type: 'simple-line', color: [255, 255, 0], width: 2 }
          : {
              type: 'simple-marker',
              color: 'green',
              size: '8px',
              outline: { color: 'white', width: 1 }
            },
        attributes: feature.attributes
      });

      this.view.graphics.add(graphic);
      this.featureGraphicLandSearch_arr.push(graphic);
    });

    if (allGeometries.length) {
      const extent = geometryEngine.union(allGeometries)?.extent;
      if (extent) this.view.goTo(extent.expand(1.2));
    }

    this.showFeatureTableContainer(
      '17-1',
      this.LAND_QUERY_GIS_ID,
      'Land Search Info',
      '',
      response,
      true
    );
  }
}


  classification_dd_value: any[] = [];
  sub_classification_dd_value: any[] = [];
  development_status_dd_value: any[] = [];
  phasing_value: any[] = [];

  featureGraphicLandSearchInformation_arr: any[] = [];
  featureGraphicLandSearchInformation: any;
  landSearchInformationQueryWhereCondition: any;
  LAND_INFORMATION_QUERY_GIS_ID:any = 157;

  private buildMasterPlanningWhereClause(
    classification_key,
    sub_classification_key,
    development_status_key,
    phasing_key,
    isMergedService: boolean,
    locationValue: string | null,
    filters: {
      classification?: string;
      subClassification?: string;
      development?: string;
      phasing?: string;
    }
  ): string {
    const where: string[] = ['1=1'];
  
    const safe = (v: string) => v.replace(/'/g, "''");
  
    if (filters.classification?.trim()) {
      where.push(`${classification_key}='${safe(filters.classification.trim())}'`);
    }
  
    if (filters.subClassification?.trim()) {
      where.push(`${sub_classification_key}='${safe(filters.subClassification.trim())}'`);
    }
  
    if (filters.development?.trim()) {
      where.push(`${development_status_key}='${safe(filters.development.trim())}'`);
    }
  
    if (filters.phasing?.trim()) {
      where.push(`${phasing_key}='${safe(filters.phasing.trim())}'`);
    }
  
    if (isMergedService && locationValue) {
      where.push(`Location='${safe(locationValue)}'`);
    }
  
    return where.join(' AND ');
  }

  // async getFormValuesForMasterPlanningZoning(for_field: any) {

  //   // Classification -> Level_2
  //   // Sub_Classification -> Level_3
  //   // Development_Status
  //   // Phasing 

  //   var project_id: any = localStorage.getItem('project_id');
  //   const isMergedService = localStorage.getItem("is_merged_service") === "true";
  //   const locationValue = localStorage.getItem("location");
  //   if (parseInt(project_id) == 7) {
  //     this.LAND_INFORMATION_QUERY_GIS_ID = 157;
  //   }else if (parseInt(project_id) == 199 || parseInt(project_id) == 85 || parseInt(project_id) == 84) {
  //     this.LAND_INFORMATION_QUERY_GIS_ID = 6500;
  //   }else if(parseInt(project_id) == 12|| parseInt(project_id) == 1){
  //     this.LAND_INFORMATION_QUERY_GIS_ID = 157;
  //   }

  //   const [Graphic, GraphicsLayer, FeatureLayer, geometryEngine] = await loadModules([
  //     'esri/Graphic',
  //     'esri/layers/GraphicsLayer',
  //     'esri/layers/FeatureLayer',
  //     'esri/geometry/geometryEngine'
  //   ]);

  //   for (var j = 0; j < this.featureGraphicLandSearchInformation_arr.length; j++) {
  //     this.view.graphics.remove(this.featureGraphicLandSearchInformation_arr[j]);
  //   }

  //   this.featureGraphicLandSearchInformation_arr = [];

  //   const revenueBoundaryLayer = await new FeatureLayer({
  //     url: this.projectPlanService.getCurrentProjectServiceUrl() + this.LAND_INFORMATION_QUERY_GIS_ID,
  //     outFields: ['*'],
  //   });
  //   let query = revenueBoundaryLayer.createQuery();

  //   if (isMergedService) {
  //     revenueBoundaryLayer.definitionExpression = `Location='${locationValue}'`;
  //   }

  //   if (for_field == 'classification') {

  //     this.classification_dd_value = [];
  //     if(isMergedService) {
  //       query.where = '1=1 AND Location=' + "'" + locationValue + "'";
  //     }
  //     else{
  //       query.where = '1=1';
  //     }
      
  //     query.outFields = ['Level_2'];
  //     query.returnDistinctValues = true;
  //     query.returnGeometry = false;
  //     query.f = 'pjson';
  //     revenueBoundaryLayer.queryFeatures(query).then((result) => {
  //       if (result.features.length > 0) {
  //         for (var i = 0; i < result.features.length; i++) {
  //           var attributes: any = result.features[i].attributes;
  //           this.classification_dd_value.push(attributes);
  //         }
  //       }
  //     });
  //   }
  //   else if (for_field == 'sub_classification') {

  //     this.sub_classification_dd_value = [];
  //     const classification_name: any =
  //       this.landInformationForm.controls?.['classification'].value;

  //     let whereConditions: string[] = ['1=1'];

  //     // classification filter
  //     if (classification_name && classification_name !== '') {
  //       whereConditions.push(`Level_2='${classification_name}'`);
  //     }

  //     // merged service filter
  //     if (isMergedService) {
  //       whereConditions.push(`Location='${locationValue}'`);
  //     }

  //   // final where clause
  //     query.where = whereConditions.join(' AND ');
  //     //query.where = "Level_2=" + "'" + classification_name + "'";
  //     query.outFields = ['Level_3'];
  //     query.returnDistinctValues = true;
  //     query.returnGeometry = false;
  //     query.f = 'pjson';

  //     revenueBoundaryLayer.queryFeatures(query).then((result) => {
  //       if (result.features.length > 0) {
  //         for (var i = 0; i < result.features.length; i++) {
  //           var attributes: any = result.features[i].attributes;
  //           this.sub_classification_dd_value.push(attributes);
  //         }
  //       }
  //     });

  //   }

  //   else if (for_field == 'development_status') {

  //     this.development_status_dd_value = [];
  //     const classification_name =
  //     this.landInformationForm.controls?.['classification'].value;
    
  //   const sub_classification_value =
  //     this.landInformationForm.controls?.['sub_classification'].value;
    
  //   let whereConditions: string[] = ['1=1']; // base condition
    
  //   // Level 2 filter
  //   if (classification_name && classification_name !== '') {
  //     whereConditions.push(`Level_2='${classification_name}'`);
  //   }
    
  //   // Level 3 filter
  //   if (sub_classification_value && sub_classification_value !== '') {
  //     whereConditions.push(`Level_3='${sub_classification_value}'`);
  //   }
    
  //   // Merged service filter
  //   if (isMergedService) {
  //     whereConditions.push(`Location='${locationValue}'`);
  //   }
    
  //   // Final where clause
  //   query.where = whereConditions.join(' AND ');
  //     query.outFields = ['Developmen'];
  //     query.returnDistinctValues = true;
  //     query.returnGeometry = false;
  //     query.f = 'pjson';
  //     revenueBoundaryLayer.queryFeatures(query).then((result) => {
  //       if (result.features.length > 0) {
  //         for (var i = 0; i < result.features.length; i++) {
  //           var attributes: any = result.features[i].attributes;
  //           this.development_status_dd_value.push(attributes);
  //         }
  //       }
  //     });
  //   }

  //   else if (for_field == 'phasing') {

  //     this.phasing_value = [];
  //     const classification_name =
  //     this.landInformationForm.controls?.['classification'].value;
    
  //   const sub_classification_value =
  //     this.landInformationForm.controls?.['sub_classification'].value;
    
  //   const development_status =
  //     this.landInformationForm.controls?.['development'].value;
    
  //   let whereConditions: string[] = ['1=1'];
    
  //   // Level 2
  //   if (classification_name?.trim()) {
  //     whereConditions.push(`Level_2='${classification_name.trim()}'`);
  //   }
    
  //   // Level 3
  //   if (sub_classification_value?.trim()) {
  //     whereConditions.push(`Level_3='${sub_classification_value.trim()}'`);
  //   }
    
  //   // Development
  //   if (development_status?.trim()) {
  //     whereConditions.push(`Developmen='${development_status.trim()}'`);
  //   }
    
  //   // Merged service
  //   if (isMergedService) {
  //     whereConditions.push(`Location='${locationValue}'`);
  //   }
    
  //   // Final where clause
  //   query.where = whereConditions.join(' AND ');
  //     query.outFields = ['Phasing'];
  //     query.returnDistinctValues = true;
  //     query.returnGeometry = false;
  //     query.f = 'pjson';

  //     revenueBoundaryLayer.queryFeatures(query).then((result) => {
  //       if (result.features.length > 0) {
  //         for (var i = 0; i < result.features.length; i++) {
  //           var attributes: any = result.features[i].attributes;
  //           this.phasing_value.push(attributes);
  //         }
  //       }
  //     });
  //   }

  //   else if (for_field == 'submit') {

  //     let allGeometries = [];
  //     const classification_name =
  //     this.landInformationForm.controls?.['classification'].value;
    
  //   const sub_classification_value =
  //     this.landInformationForm.controls?.['sub_classification'].value;
    
  //   const development_status =
  //     this.landInformationForm.controls?.['development'].value;
    
  //   const phasing_value =
  //     this.landInformationForm.controls?.['phasing'].value;
    
  //   let whereConditions: string[] = ['1=1'];
    
  //   // Level 2
  //   if (classification_name?.trim()) {
  //     whereConditions.push(`Level_2='${classification_name.trim()}'`);
  //   }
    
  //   // Level 3
  //   if (sub_classification_value?.trim()) {
  //     whereConditions.push(`Level_3='${sub_classification_value.trim()}'`);
  //   }
    
  //   // Development
  //   if (development_status?.trim()) {
  //     whereConditions.push(`Developmen='${development_status.trim()}'`);
  //   }
    
  //   // Phasing
  //   if (phasing_value?.trim()) {
  //     whereConditions.push(`Phasing='${phasing_value.trim()}'`);
  //   }
    
  //   // ✅ Merged service condition
  //   if (isMergedService) {
  //     whereConditions.push(`Location='${locationValue}'`);
  //   }
    
  //   // Final WHERE clause
  //   query.where = whereConditions.join(' AND ');
  //     query.outFields = ['*'];
  //     query.returnDistinctValues = false;
  //     query.returnGeometry = true;
  //     query.f = 'pjson';

  //     revenueBoundaryLayer.queryFeatures(query)
  //       .then((response) => {
  //         response.features.forEach((feature: any) => {
  //           allGeometries.push(feature.geometry);
  //           if (feature.geometry.type === 'polygon') {
  //             this.featureGraphicLandSearchInformation = new Graphic({
  //               geometry: feature.geometry,
  //               symbol: {
  //                 type: 'simple-fill',
  //                 color: [0, 255, 255, 0.5],
  //                 style: 'solid',
  //                 outline: {
  //                   color: 'white',
  //                   width: 1,
  //                 },
  //               },
  //               attributes: feature.attributes,
  //             });
  //           } else if (feature.geometry.type === 'polyline') {
  //             this.featureGraphicLandSearchInformation = new Graphic({
  //               geometry: feature.geometry,
  //               symbol: {
  //                 type: 'simple-line',
  //                 color: [255, 255, 0],
  //                 width: 2,
  //               },
  //               attributes: feature.attributes,
  //             });
  //           } else if (feature.geometry.type === 'point') {
  //             this.featureGraphicLandSearchInformation = new Graphic({
  //               geometry: feature.geometry,
  //               symbol: {
  //                 type: 'simple-marker',
  //                 color: 'green',
  //                 size: '8px',
  //                 outline: {
  //                   color: 'white',
  //                   width: 1,
  //                 },
  //               },
  //               attributes: feature.attributes,
  //             });
  //           }
  //           if (this.featureGraphicLandSearchInformation) {
  //             this.view.graphics.add(this.featureGraphicLandSearchInformation);
  //             this.featureGraphicLandSearchInformation_arr.push(
  //               this.featureGraphicLandSearchInformation
  //             );
  //           }
  //         });
  //         if (allGeometries.length > 0) {
  //           const unionGeometry = geometryEngine.union(allGeometries);
  //           const extent = unionGeometry.extent;

  //           if (extent) {
  //             this.view.goTo(extent.expand(1.2));
  //           }
  //         }

  //         this.showFeatureTableContainer(
  //           '16-1',
  //           this.LAND_INFORMATION_QUERY_GIS_ID,
  //           'Land Information',
  //           '',
  //           response,
  //           true
  //         );

  //       })
  //       .catch(function (error) {
  //         console.error('Error querying distinct values:', error);
  //       });
  //   }

  // }
  async getFormValuesForMasterPlanningZoning(for_field: string) {

    const project_id = Number(localStorage.getItem('project_id'));
    const isMergedService = localStorage.getItem('is_merged_service') === 'true';
    const locationValue = localStorage.getItem('location');

    let classification_key = 'Level_2';
    let sub_classification_key = 'Level_3';
    let development_status_key = 'Developmen';
    let phasing_key = 'Phasing';
  
    if ([7].includes(project_id)) {  // Vizhinzam (7)
      this.LAND_INFORMATION_QUERY_GIS_ID = 157;
    } else if ([199, 85, 84].includes(project_id)) {  // Sanghipuram (199) , Panvel (85), Muldwarka (84)
      this.LAND_INFORMATION_QUERY_GIS_ID = 6500;
    }else if ([12, 1].includes(project_id)) { // Dhamra (12) and Mundra (1)
      this.LAND_INFORMATION_QUERY_GIS_ID = 157;
      classification_key = 'Classification';
      sub_classification_key = 'Sub_Classification';
      development_status_key = 'Development_Status';
      phasing_key = 'Phasing';
    }
  
    const [Graphic, FeatureLayer, geometryEngine] = await loadModules([
      'esri/Graphic',
      'esri/layers/FeatureLayer',
      'esri/geometry/geometryEngine'
    ]);
  
    // Clear previous graphics
    this.featureGraphicLandSearchInformation_arr.forEach(g =>
      this.view.graphics.remove(g)
    );
    this.featureGraphicLandSearchInformation_arr = [];
  
    const layer = new FeatureLayer({
      url: this.projectPlanService.getCurrentProjectServiceUrl() +
        this.LAND_INFORMATION_QUERY_GIS_ID,
      outFields: ['*']
    });
  
    const query = layer.createQuery();
  
    const form = this.landInformationForm.controls;
  
    const filters = {
      classification: form?.['classification']?.value,
      subClassification: form?.['sub_classification']?.value,
      development: form?.['development']?.value,
      phasing: form?.['phasing']?.value
    };
  
    // ---------------- CLASSIFICATION ----------------
    if (for_field === 'classification') {
  
      this.classification_dd_value = [];
  
      query.where = this.buildMasterPlanningWhereClause(
        classification_key,
        sub_classification_key,
        development_status_key,
        phasing_key,
        isMergedService,
        locationValue,
        {}
      );
  
      query.outFields = [classification_key];  // ['Level_2']
      query.returnDistinctValues = true;
      query.returnGeometry = false;
  
      const result = await layer.queryFeatures(query);
      result.features.forEach(f => {
        this.classification_dd_value.push({ classification: f.attributes[classification_key] });
      });
    }
  
    // ---------------- SUB CLASSIFICATION ----------------
    else if (for_field === 'sub_classification') {
  
      this.sub_classification_dd_value = [];
  
      query.where = this.buildMasterPlanningWhereClause(
        classification_key,
        sub_classification_key,
        development_status_key,
        phasing_key,
        isMergedService,
        locationValue,
        { classification: filters.classification }
      );
  
      query.outFields = [sub_classification_key]; // ['Level_3']
      query.returnDistinctValues = true;
      query.returnGeometry = false;
  
      const result = await layer.queryFeatures(query);
      result.features.forEach(f => {
        this.sub_classification_dd_value.push({ sub_classification: f.attributes[sub_classification_key] });
      });
    }
  
    // ---------------- DEVELOPMENT STATUS ----------------
    else if (for_field === 'development_status') {
  
      this.development_status_dd_value = [];
  
      query.where = this.buildMasterPlanningWhereClause(
        classification_key,
        sub_classification_key,
        development_status_key,
        phasing_key,
        isMergedService,
        locationValue,
        {
          classification: filters.classification,
          subClassification: filters.subClassification
        }
      );
  
      query.outFields = [development_status_key]; //['Developmen']
      query.returnDistinctValues = true;
      query.returnGeometry = false;
  
      const result = await layer.queryFeatures(query);
      result.features.forEach(f => {
        this.development_status_dd_value.push({ development_status: f.attributes[development_status_key] });
      });
    }
  
    // ---------------- PHASING ----------------
    else if (for_field === 'phasing') {
  
      this.phasing_value = [];
  
      query.where = this.buildMasterPlanningWhereClause(
        classification_key,
        sub_classification_key,
        development_status_key,
        phasing_key,
        isMergedService,
        locationValue,
        {
          classification: filters.classification,
          subClassification: filters.subClassification,
          development: filters.development
        }
      );
  
      query.outFields = [phasing_key];  // ['Phasing']
      query.returnDistinctValues = true;
      query.returnGeometry = false;
  
      const result = await layer.queryFeatures(query);
      result.features.forEach(f => {
        this.phasing_value.push({ phasing: f.attributes[phasing_key] });
      });
    }
  
    // ---------------- SUBMIT ----------------
    else if (for_field === 'submit') {
  
      query.where = this.buildMasterPlanningWhereClause(
        classification_key,
        sub_classification_key,
        development_status_key,
        phasing_key,
        isMergedService,
        locationValue,
        filters
      );
  
      query.outFields = ['*'];
      query.returnGeometry = true;
  
      const response = await layer.queryFeatures(query);
      const geometries: any[] = [];
  
      response.features.forEach((feature: any) => {
        geometries.push(feature.geometry);
  
        const symbol =
          feature.geometry.type === 'polygon'
            ? {
                type: 'simple-fill',
                color: [0, 255, 255, 0.5],
                outline: { color: 'white', width: 1 }
              }
            : feature.geometry.type === 'polyline'
            ? { type: 'simple-line', color: [255, 255, 0], width: 2 }
            : {
                type: 'simple-marker',
                color: 'green',
                size: '8px',
                outline: { color: 'white', width: 1 }
              };
  
        const graphic = new Graphic({
          geometry: feature.geometry,
          symbol,
          attributes: feature.attributes
        });
  
        this.view.graphics.add(graphic);
        this.featureGraphicLandSearchInformation_arr.push(graphic);
      });
  
      if (geometries.length) {
        const extent = geometryEngine.union(geometries)?.extent;
        if (extent) this.view.goTo(extent.expand(1.2));
      }
  
      this.showFeatureTableContainer(
        '16-1',
        this.LAND_INFORMATION_QUERY_GIS_ID,
        'Land Information',
        '',
        response,
        true
      );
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
    localStorage.setItem("location",this.project_details.location);
    localStorage.setItem("is_merged_service",this.project_details.is_merged_service);
    this.current_project_name = this.project_details.project_name;

    var project_id: any = localStorage.getItem("project_id");

    if (parseInt(project_id) == 7) {
      this.business_name = "Port"
      this.operationalDashboardStatus = true;
      this.default_layer_on = [10];
    }
    else if (parseInt(project_id) == 199 || parseInt(project_id) == 85 || parseInt(project_id) == 84) {
      this.business_name = "Cement";
      this.operationalDashboardStatus = false;
      this.default_layer_on = [300];
    }else if (parseInt(project_id) == 213) {
      this.business_name = "RMRW";
      // this.operationalDashboardStatus = false;
      this.default_layer_on = [8];
    } else if (parseInt(project_id) == 12 || parseInt(project_id) == 1) {
      this.business_name = "Port"
      this.operationalDashboardStatus = false;
      this.default_layer_on = [10];
    }
    
    if (this.project_details.project_id == 224) {
      this.router.navigate(['/khavda-plan']);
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
    this.getGISToolsStatus();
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
        service_url: event.target.selectedOptions[0].attributes.service_url.value,
        location: event.target.selectedOptions[0].attributes.location.value,
        is_merged_service: event.target.selectedOptions[0].attributes.is_merged_service.value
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

      if (level1.items && level1.items.length > 0) {
        for (let j = 0; j < level1.items.length; j++) {
          const level2 = level1.items[j];

          // Match at level 1
          if (level2.id === selected_item.id) {
            this.setActiveItem(level1.id - 1);
            this.searchAndFlag(level2.name, level1.id - 1);
            this.searchQuery[level1.id - 1] = level2.name;
            //console.log(level2.name);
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
                //console.log(level3.name);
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
                    //console.log(level4.name);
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

  search_asset_feature_graphic: any;
  async highlightSearchAssetOnMap(event: any) {

    this.view.graphics.remove(this.search_asset_feature_graphic);

    const [Graphic, GraphicsLayer, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/GraphicsLayer',
      'esri/layers/FeatureLayer',
    ]);

    var adaniLayer = await new FeatureLayer({
      url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(this.selected_layerid_for_asset_search),
      outFields: ['*'],
    });

    let query = adaniLayer.createQuery();

    query.where = `${this.selected_fields_for_asset_search} = '${event}'`;
    query.outFields = ['*'];
    query.returnGeometry = true;
    //      query.where = "state_name IN ( 'California' )";
    adaniLayer.queryFeatures(query).then((response) => {
      response.features.forEach((feature: any) => {
        if (feature.geometry.type === 'polygon') {
          this.search_asset_feature_graphic = new Graphic({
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
          this.search_asset_feature_graphic = new Graphic({
            geometry: feature.geometry,
            symbol: {
              type: 'simple-line',
              color: [255, 255, 0],
              width: 2,
            },
            attributes: feature.attributes,
          });
        } else if (feature.geometry.type === 'point') {
          this.search_asset_feature_graphic = new Graphic({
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
        if (this.search_asset_feature_graphic) {
          this.view.graphics.add(this.search_asset_feature_graphic);
          this.view.extent = this.search_asset_feature_graphic.geometry.extent;

        }
      });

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

      const orthoImageLayer = new MapImageLayer({
        url: environment.serviceUrl + "Gati_Shakti/Sanghipuram_Master_plan/MapServer",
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
            //url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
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
          this.map?.reorder(this.graphicsLayer, this.map.layers.length - 1);
          // const layerIndex = layerList.findIndex(l => l.items[0].gis_id === item.gis_id);
          // this.map?.reorder(adaniLayer,layerIndex);
          this.reOrderLayerList();
        } catch (e) {
          console.log(e);
        }
      }
      var selected_layer_list: any = JSON.parse(localStorage.getItem("selectedLayerList"));
      if(selected_layer_list.length){
        this.selectedLayerList = selected_layer_list;
        this.activateMenuItems(this.menuItems, selected_layer_list);
      }
    }
  }
}
