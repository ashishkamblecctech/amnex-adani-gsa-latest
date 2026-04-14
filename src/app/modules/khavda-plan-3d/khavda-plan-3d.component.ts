import {
  Component,
  ElementRef,
  OnInit,
  OnDestroy,
  HostListener,
  ViewChild,
  AfterViewInit,
  Renderer2,
} from '@angular/core';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import esri = __esri;
import { ToastService } from '../../common/services/toast.service';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { DevelopmentService } from '../../common/services/development.service';
import { ProjectPlanService } from '../../common/services/project-plan.service';
import { PlatformService } from '../../common/services/platform.service';
import { CommonService } from '../../common/services/common.service';
import { DashboardService } from '../../common/services/dashboard.service';
import { LoginService } from '../../common/services/login.service';
import { loadModules } from 'esri-loader';
import { environment } from '../../../environments/environment.development';
import { _3dMenuData } from '../project-plan/menu-data';
import { ItemChange } from '@progress/kendo-angular-charts/common/collection.service';
import { AdminService } from '../../common/services/admin.service';
import { AuthService } from '../../guards/auth.service';
import { PerformanceDashboardService } from '../../common/services/performance-dashboard.service';
import { WorkspaceService1 } from '../../common/services/workspace1.service';
import { LoaderService } from '../../common/services/loader';
import { layerInfoData } from './layerInfoData';
import { layer } from 'esri/views/3d/support/LayerPerformanceInfo';
import { KhavdaPlanService } from '../../common/services/khavda-plan.service';
import opacity from 'esri/smartMapping/renderers/opacity';

declare const bootstrap: any;

@Component({
  selector: 'app-khavda-plan-3d',
  templateUrl: './khavda-plan-3d.component.html',
  styleUrl: './khavda-plan-3d.component.scss',
  animations: [
    trigger('menuState', [
      state(
        'open',
        style({
          transform: 'translateX(100%) translateY(-100%)',
          opacity: 1,
        }),
      ),
      state(
        'closed',
        style({
          transform: 'translateX(0) translateY(0)',
          opacity: 0.9,
        }),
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
        }),
      ),
      state(
        'hidden',
        style({
          opacity: 0.5,
          transform: 'scale(0) translateX(-100%)',
          marginLeft: -15,
          width: 0,
        }),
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
export class KhavdaPlan3dComponent implements OnInit, OnDestroy {
  @ViewChild('mapLive', { static: true }) private mapLiveEl!: ElementRef;
  @ViewChild('measurementBtn', { static: true }) measurementBtn: ElementRef;
  @ViewChild('measurementModal', { static: true }) measurementModal: ElementRef;
  @ViewChild('elevationBtn', { static: true }) elevationBtn: ElementRef;

  // Operational Layer List
  @ViewChild('operationalLayerListsCollapse', { static: true })
  operationalLayerListsCollapse: ElementRef;
  @ViewChild('operationalLayerListsBtn', { static: true })
  operationalLayerListsBtn: ElementRef;

  // Layer Transparency
  @ViewChild('layerTransparency', { static: true })
  layerTransparency: ElementRef;
  @ViewChild('togglLayerTransparencyBtn', { static: true })
  togglLayerTransparencyBtn: ElementRef;

  // Legend
  @ViewChild('legends', { static: true }) legends: ElementRef;
  @ViewChild('togglLegendsBtn', { static: true }) togglLegendsBtn: ElementRef;

  // Info
  @ViewChild('information', { static: true }) information: ElementRef;
  @ViewChild('toggleInformationBtn', { static: true })
  toggleInformationBtn: ElementRef;

  @ViewChild('sliceContainer', { static: true })
  private sliceContainer!: ElementRef;

  token: string = '';

  //Map Property's
  private map: esri.Map | undefined;
  private view: any;
  private basemap: string = 'satellite'; //satellite // streets-navigation-vector
  basemapActive: boolean = true;
  isFullScreen: boolean = false;
  //menuItems = _3dMenuData;
  menuItems = [];
  private center: Array<number>;
  private defaultcenter: Array<number>;
  private lat: any = 8.37339;
  private long: any = 76.996546;
  private readonly fixed3DCameraPose = {
    latitude: 24.115794,
    longitude: 69.346342,
    elevation: 76.23,
    heading: 331.35,
    tilt: 82.01,
  };
  private readonly entryCameraDelayMs = 1000;
  private readonly entryCameraLiftMeters = 2200;
  activeWidgetAreaMeasurement3D = null;
  activeWidgetDirectLineMeasurement3D = null;
  elevation_click: boolean = false;
  elevation_tool: any;
  project_id: any = localStorage.getItem('project_id');
  public selectedLayerList = [];
  public sliceWidget;
  public legend_array = [
    { name: 'Electric', icon: 'Electric.svg' },
    { name: 'Water', icon: 'Water.svg' },
    { name: 'Storm Water', icon: 'Storm-Water.svg' },
    { name: 'Sewerage', icon: 'Sewerage.svg' },
  ];
  public info_array = [{ id: '53405', name: 'XYZ Building' }];
  profile_pic_url: any = localStorage.getItem('profile_pic');
  business_name: any = '';
  current_project_name: any = '';
  local_role_id: any;

  // ✅ information
  FeatureLayer: any;
  layerCache: any = {};
  private debounceTimer: any;

  private debounce(fn: Function, delay = 200) {
    return (...args: any[]) => {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => fn(...args), delay);
    };
  }
  private getFixed3DCameraConfig() {
    return {
      position: {
        x: this.fixed3DCameraPose.longitude,
        y: this.fixed3DCameraPose.latitude,
        z: this.fixed3DCameraPose.elevation,
      },
      heading: this.fixed3DCameraPose.heading,
      tilt: this.fixed3DCameraPose.tilt,
    };
  }

  private getEntry3DCameraConfig() {
    return {
      position: {
        x: this.fixed3DCameraPose.longitude,
        y: this.fixed3DCameraPose.latitude,
        z: this.fixed3DCameraPose.elevation + this.entryCameraLiftMeters,
      },
      heading: this.fixed3DCameraPose.heading,
      tilt: 35,
    };
  }

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private loginService: LoginService,
    private projectPlanService: ProjectPlanService,
    private platformService: PlatformService,
    public toastService: ToastService,
    private el: ElementRef,
    private renderer: Renderer2,
    private commonService: CommonService,
    private dashboardService: DashboardService,
    private DS: DevelopmentService,
    private authservice: AuthService,
    private adminService: AdminService,
    private performanceDashboardService: PerformanceDashboardService,
    private workspaceService: WorkspaceService1,
    private loaderService: LoaderService,
    private khavdaPlanService: KhavdaPlanService,
  ) { }

  ngOnInit(): void {
    this.lat = localStorage.getItem('project_lat');
    this.long = localStorage.getItem('project_long');
    var project_name: any = localStorage.getItem('project_name');
    this.current_project_name = project_name;
    var project_id: any = localStorage.getItem('project_id');
    this.project_id = project_id;
    if (parseInt(project_id) == 7) {
      this.business_name = 'Port';
      this.legend_array = [
        { name: 'Electric', icon: 'Electric.svg' },
        { name: 'Water', icon: 'Water.svg' },
        { name: 'Storm Water', icon: 'Storm-Water.svg' },
        { name: 'Sewerage', icon: 'Sewerage.svg' },
        { name: 'Fire-Fighting', icon: 'Fire-Fighting.svg' },
      ];
    } else if (parseInt(project_id) == 199) {
      this.business_name = 'Cement';
      this.legend_array = [
        { name: 'Electric', icon: 'Electric.svg' },
        { name: 'Water', icon: 'Water.svg' },
        { name: 'Fire-Fighting', icon: 'Fire-Fighting.svg' },
        { name: 'Compressed Air Line', icon: 'Compressed-Airline.svg' },
        { name: 'OFC', icon: 'OFC.svg' },
        { name: 'Conveyor Line', icon: 'Conveying-Line.svg' },
      ];
    } else if (parseInt(project_id) == 224) {
      this.business_name = 'Hybrid';
    }

    const parsedLat = Number(this.lat);
    const parsedLong = Number(this.long);
    if (Number.isFinite(parsedLat) && Number.isFinite(parsedLong)) {
      this.center = [parsedLong, parsedLat];
    } else {
      this.center = [69.32944444, 24.11416667];
    }
    this.defaultcenter = [...this.center];

    this.DS.initializeTooltips();
    if (this.platformService.isBrowser()) {
      this.getProfileDetails();
      this.initializeMap();
      this.get_notification_count();
      this.init3dLayerPanel();
      // this.initialize3dSceneLayer(); // Testing with Dummy Data

      // setTimeout(() => {
      //   if(environment.service_accessible){
      //     this.initializeSurface();
      //   }
      // }, 2000);
    }
  }

  ngOnDestroy(): void {
    if (this.cameraWatchHandle) {
      this.cameraWatchHandle.remove();
      this.cameraWatchHandle = null;
    }
  }

  private enableCameraMovementLogging(): void {
    if (!this.view) return;
    if (this.cameraWatchHandle) {
      this.cameraWatchHandle.remove();
    }

    this.cameraWatchHandle = this.view.watch('camera', (camera: any) => {
      if (!camera || !camera.position) return;

      const position = camera.position;
      const longitude = position.longitude ?? position.x;
      const latitude = position.latitude ?? position.y;
      const elevation = position.z ?? 0;

      console.log('[3D Camera]', {
        latitude: Number(latitude).toFixed(6),
        longitude: Number(longitude).toFixed(6),
        elevation: Number(elevation).toFixed(2),
        heading: Number(camera.heading ?? 0).toFixed(2),
        tilt: Number(camera.tilt ?? 0).toFixed(2),
      });
    });
  }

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
  showPlotSelectionPopup: boolean = true;

  selectedPlotChange = () => {
    this.showPlotSelectionPopup = this.selectedPlots.length === 0;
    console.log(this.selectedPlots);
    this.menuItems.forEach((item) => {
      console.log(item);
      if (item.active) {
        this.onOffLayer(item, 'selected_plot_change');
      }
    });
  };

  onSelectBoundsReached = (event: any) => {
    this.toastService.show('Info', event.message, 'info', true);
  };

  @HostListener('window:beforeunload')
  pageWiseDropOff() {
    var form_data = {
      flag: 'insert',
      page_name: 'Project Plan - 3D',
    };
    this.performanceDashboardService
      .page_wise_drop_count(form_data)
      .subscribe((data: any) => { });
  }

  email_id: any;
  show_userName: any;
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
        (error: any) => { },
      );
    }
  }

  isElementVisible(elementRef: ElementRef): boolean {
    return elementRef.nativeElement.classList.contains('show');
  }

  info_value_of_layer: any[] = [];
  layer_info_click: boolean = false;
  layer_name: any;
  connectionId: any;
  hoverHighlight: any;
  async initializeMap() {
    try {
      const [
        Map,
        EsriMapView,
        SceneView,
        Slice,
        Basemap,
        FeatureLayer,
        MapImageLayer,
      ] = await loadModules([
        'esri/Map',
        'esri/views/MapView',
        'esri/views/SceneView',
        'esri/widgets/Slice',
        'esri/Basemap',
        'esri/layers/FeatureLayer',
        'esri/layers/MapImageLayer', // ✅ Added MapImageLayer module
      ]);
      const plotBoundaries = new FeatureLayer({
        url: 'https://gatishaktiadani-agel.adani.com/server/rest/services/Gati_Shakti/Khavda_Plant_A5/MapServer/44',
        elevationInfo: {
          mode: 'relative-to-ground', // sits on top of ground surface
          offset: 4.2, // lift slightly
        },
      });
      const blockBoundaries = new FeatureLayer({
        url: 'https://gatishaktiadani-agel.adani.com/server/rest/services/Gati_Shakti/Khavda_Plant_A5/MapServer/45',
        elevationInfo: {
          mode: 'relative-to-ground', // sits on top of ground surface
          offset: 4, // lift slightly
        },
      });
      const masterPlanningBoundaries = new FeatureLayer({
        url: 'https://gatishaktiadani-agel.adani.com/server/rest/services/Gati_Shakti/Khavda_Plant_A5/MapServer/48',
        elevationInfo: {
          mode: 'relative-to-ground', // sits on top of ground surface
          offset: 4, // lift slightly
        },
      });

      // Optional: Blank basemap configuration
      const blankBasemap = new Basemap({
        baseLayers: [],
      });

      // ✅ Create India States Boundary layer
      // const indiaStatesBoundaryLayer = new MapImageLayer({
      //   url: "https://achgisapp.adani.com/agserver/rest/services/TEST/IndiaStatesBoundary/MapServer",
      //   title: "India States Boundary",
      // });

      // Initialize map and add the India States Boundary layer
      this.map = new Map({
        basemap: this.basemapActive ? this.basemap : null,
        // layers: [blockBoundaries, plotBoundaries, masterPlanningBoundaries]
      });

      // ✅ Create the SceneView
      this.view = new SceneView({
        container: this.mapLiveEl.nativeElement,
        map: this.map,
        center: this.center,
        camera: this.getEntry3DCameraConfig(),
        ui: {
          components: ['zoom', 'compass'],
        },
      });

      // // ✅ Optional: Confirm when the layer has loaded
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

      this.view.when(() => {
        this.enableCameraMovementLogging();
        this.zoomToLatLongFrom2D();

        // ---------------------------------
        // INTERACTION HANDLING STARTS HERE
        // ---------------------------------
        if (this.project_id == 7) {
          this.view.on('pointer-move', (event) => {
            if (this.hoverHighlight) {
              this.hoverHighlight?.remove();
            }

            const mapPoint = this.view.toMap({ x: event.x, y: event.y });

            this.view
              .hitTest(event)
              .then((response) => {
                let popupContent = '';

                if (response.results.length) {
                  const graphic = response.results[0].graphic;
                  const layerTitle = graphic.layer.title;

                  if (
                    [
                      'POB',
                      'Parking',
                      'FIRE TENDER & AMBULANCE PARKING',
                      'Tug_Fuel_station',
                      'Leaking Bay',
                      'Pump attendent room',
                      'Toilet -1',
                      'Workers Amenity',
                      'ITV workshop',
                      'fire_Fighting and portable  water tank',
                      'Canteen',
                      'Toilet -2',
                      'Custom Scanner Building',
                      'PUB Building',
                      'Fire_Tender',
                    ].includes(layerTitle)
                  ) {
                    this.view.whenLayerView(graphic.layer).then((layerView) => {
                      this.hoverHighlight?.remove();
                      this.hoverHighlight = layerView.highlight(graphic, {
                        name: 'temporary',
                      });
                    });

                    if (
                      graphic &&
                      graphic.layer.visible &&
                      graphic.layer.type === 'scene'
                    ) {
                      popupContent += `
                    <div class="pt-3 pb-1 px-3">
                      <h6 class="text-capitalize mb-0">${layerInfoData[layerTitle]}</h6>
                    </div>`;
                    }
                  }
                }

                if (popupContent) {
                  this.view.popup.open({
                    title: `<span style="font-size: 16px; font-weight: bold; color: #333;">Selected Features</span>`,
                    content: popupContent,
                    location: mapPoint,
                  });
                } else {
                  this.view.popup.close();
                }
              })
              .catch((error) => {
                this.view.popup.close();
                console.error('Pointer move error:', error);
              });
          });
        } else {
          // ====================================
          // DEFAULT CLICK EVENT HANDLING
          // ====================================
          this.view.on('click', (event) => {
            if (this.hoverHighlight) {
              this.hoverHighlight?.remove();
            }

            this.info_value_of_layer = [];

            if (this.layer_info_click) {
              this.view.on('click', (event) => {
                if (this.hoverHighlight) {
                  this.hoverHighlight?.remove();
                }
                this.info_value_of_layer = [];
              });
        
              const excludeTitles = [
                'Terrain',
                'Khavda Plant A5 - Block Boundaries',
                'Khavda Plant A5 - Plot Boundaries',
                'Khavda Plant A5 - Master Planning Boundaries',
              ];
              // ✅ Get actual layer objects that should be excluded
              const excludeLayers = this.view.map.layers.filter((l) =>
                excludeTitles.includes(l.title),
              );

              this.view
                .hitTest(event, { exclude: excludeLayers })
                .then(async (response: any) => {
                  if (response.results.length && response.results[0].graphic) {
                    const graphic = response.results[0].graphic;

                    this.view.whenLayerView(graphic.layer).then((layerView) => {
                      this.hoverHighlight?.remove();
                      this.hoverHighlight = layerView.highlight(graphic, {
                        name: 'temporary',
                      });
                    });

                    const baseUrl =
                      this.projectPlanService.getCurrentProjectServiceUrl();
                    this.connectionId = graphic.attributes.Connection_ID;

                    if (this.project_id == 224) {
                      const [FeatureLayer] = await loadModules([
                        'esri/layers/FeatureLayer',
                      ]);

                      try {
                        // ✅ Step 1: Get GIS ID by matching the connection prefix
                        const gisId = graphic.attributes.GIS_ID;
                        // ✅ Step 2: Build the layer URL directly (e.g. baseUrl + layerId)
                        const layerUrl = `${baseUrl}${gisId}`;
                        const featureLayer = new FeatureLayer({
                          url: layerUrl,
                          outFields: ['*'],
                        });

                        // ✅ Step 3: Query using GIS_ID
                        const query = featureLayer.createQuery();
                        query.where = `Connection_ID = '${this.connectionId}'`;
                        query.outFields = ['*'];
                        query.returnGeometry = true;

                        const result = await featureLayer.queryFeatures(query);

                        if (result.features.length > 0) {
                          console.log(
                            `✅ Found ${result.features.length} feature(s) in layer GIS_ID: ${gisId}`,
                          );

                          for (const key of Object.keys(
                            result.features[0].attributes,
                          )) {
                            if (key == "Sub_Classification"){
                              this.layer_name =  result.features[0].attributes[key];
                            }
                            this.info_value_of_layer.push({
                              key: key.toUpperCase(),
                              value: result.features[0].attributes[key],
                              type: typeof result.features[0].attributes[key],
                            });
                          }
                          !this.isElementVisible(this.information) &&
                            this.toggleInformation();

                          return {
                            layerName: this.layer_name,
                            layerId: gisId,
                            features: result.features,
                          };
                        }

                        console.log('❌ No matching features found in layer.');
                        return null;
                      } catch (err) {
                        console.error('Error querying layer:', err);
                        return null;
                      }
                    }
                  } else {
                    this.connectionId = '';
                  }

                  return null;
                });
            }
          });
        }
      });

      // ✅ Move zoom & compass UI
      this.view.ui.move('zoom', 'bottom-right');
      this.view.ui.move('compass', 'bottom-right');
    } catch (error) {
      console.error(error);
    }
  }

  init3dLayerPanel() {
    this.selectedLayerList = [];
    // this.selectedLayerList.push({
    //   'id': '1',
    //   "name": 'Business Assets',
    //   "is_parent": true,
    //   "isExpanded": true,
    //   "items": [{"id": '1',"gis_id": '10',"name": 'Port Building'},{"id": '2',"gis_id": '11',"name": 'Crains'}]
    // },
    // {
    //   'id': '2',
    //   "name": 'Electric',
    //   "is_parent": true,
    //   "isExpanded": true,
    //   "items": [{"id": '3',"gis_id": '12',"name": 'Sub Station'},{"id": '4',"gis_id": '13',"name": 'High Tension Line'}]
    // });

    let data = { project_id: localStorage.getItem('project_id') };
    this.projectPlanService.get_3d_layer_panel_data(data).subscribe(
      (data: any) => {
        if (data.responseCode === 200) {
          //this.selectedLayerList = data.data;
          this.menuItems = data.data;

          if (environment.service_accessible) {
            this.initializeSurface();
          }
        }
      },
      (error: any) => { },
    );
  }

  async initializeSurface() {
    this.menuItems.forEach((menuItem) => {
      if (menuItem.is_default_loading) {
        menuItem.active = true;
        this.onOffLayer(menuItem, 'first_load');
        this.manageGroupArray(menuItem);
      }
    });
  }

  async initialize3dSceneLayer() {
    try {
      const [
        Map,
        EsriMapView,
        SceneView,
        IntegratedMeshLayer,
        GroupLayer,
        WebScene,
        SceneLayer,
      ] = await loadModules([
        'esri/Map',
        'esri/views/MapView',
        'esri/views/SceneView',
        'esri/layers/IntegratedMeshLayer',
        'esri/layers/GroupLayer',
        'esri/WebScene',
        'esri/layers/SceneLayer',
        'esri/Graphic',
        'esri/layers/FeatureLayer',
        'esri/layers/FeatureLayer',
      ]);

      const _3d_layer = new SceneLayer({
        url: 'https://map.bhagalpursmartcity.co.in/server/rest/services/Hosted/BSCL_Building_3D/SceneServer',
        //url: 'https://achgisapp.adani.com/agserver/rest/services/Hosted/Scene_WSL6/SceneServer',
        outFields: ['*'],
      });
      _3d_layer.popupEnabled = false;
      await _3d_layer.load();

      // Create a new WebScene
      const webScene = new WebScene({
        basemap: this.basemap, // Basemap for the 3D map
        layers: [_3d_layer], // 👈 order: bottom → top
      });

      this.view = new SceneView({
        container: 'mapLive',
        map: webScene,
        zoom: 13,
        center: this.center,
        minZoom: 11,
        maxZoom: 21,
        tilt: 60,
        qualityProfile: 'high',
      });

      this.view.map.add(_3d_layer);
      this._3d_selected_layer_arr['3d_building'] = _3d_layer;

      this.view.whenLayerView(_3d_layer).then((layerView) => {
        layerView.layer.when(() => {
          const layerExtent = _3d_layer.fullExtent;
          this.view.goTo(layerExtent, { duration: 4000 });
        });
      });

      // Handle the click event for 3D layer
      // this.view.on('click', (event) => {
      //   //this.handleClick(event,_3d_layer);
      //   this.handleClick1(event);
      // });
    } catch (error) {
      console.log(error);
    }
  }

  async onBasemapOnOff(event: any) {
    const [Basemap] = await loadModules(['esri/Basemap']);
    this.basemapActive = event.target.checked;
    if (this.basemapActive) {
      this.map.basemap = Basemap.fromId(this.basemap);
    } else {
      this.map.basemap = null;
    }
  }

  _3d_selected_layer_arr = [];
  async showHideLayer(event, subCategory) {
    let title = event.target.attributes.name.value;
    let service_id = event.target.attributes.service_id.value;
    const [
      Map,
      EsriMapView,
      SceneView,
      IntegratedMeshLayer,
      GroupLayer,
      WebScene,
      SceneLayer,
    ] = await loadModules([
      'esri/Map',
      'esri/views/MapView',
      'esri/views/SceneView',
      'esri/layers/IntegratedMeshLayer',
      'esri/layers/GroupLayer',
      'esri/WebScene',
      'esri/layers/SceneLayer',
    ]);

    if (event.target.checked) {
      //checkbox checked
      if (event.target.attributes.service_id.value != '') {
        const _3d_scene_layer = new SceneLayer({
          url: environment.serviceUrl3d + service_id + '/SceneServer',
          title: title,
          popupEnabled: false,
        });
        _3d_scene_layer.popupEnabled = false;
        // Add layer to the map and store it in the array
        this._3d_selected_layer_arr[service_id] = _3d_scene_layer;
        this.view.map.add(_3d_scene_layer);
        this.zoomTo3dSceneLayer(_3d_scene_layer);
      }
    } else {
      if (this._3d_selected_layer_arr[service_id]) {
        // Remove layer from the map
        this.view.map.remove(this._3d_selected_layer_arr[service_id]);
        delete this._3d_selected_layer_arr[service_id];
      }
    }
  }

  group_layer_arr = [];
  async onOffLayer(menuItem: any, from: any) {
    const [
      Map,
      EsriMapView,
      SceneView,
      IntegratedMeshLayer,
      GroupLayer,
      WebScene,
      SceneLayer,
    ] = await loadModules([
      'esri/Map',
      'esri/views/MapView',
      'esri/views/SceneView',
      'esri/layers/IntegratedMeshLayer',
      'esri/layers/GroupLayer',
      'esri/WebScene',
      'esri/layers/SceneLayer',
    ]);

    // 3D layers are get loaded while refreshing the page
    if (!this.view || !this.view.map) {
      console.error('SceneView not initialized yet.');
      setTimeout(() => this.onOffLayer(menuItem, from), 500);
      return;
    }

    console.log(from);

    if (this.selectedPlots.length == 0 && from != 'first_load') {
      // Do not block default layers when no plot is selected.
      // Only controlled plot layers (A4/A5/A7/A8) will stay hidden.
      this.toastService.show('Info', 'Select plot to add Model', 'info', true);
    }

    if (menuItem.active) {
      const layerList = menuItem.items;
      this.manageGroupArray(menuItem);

      console.log(layerList);
      let selectedPlotValues = this.selectedPlots.map((x) => x.value);

      layerList.forEach(async (layerService) => {
        if (
          layerService.service_id != '' &&
          layerService.service_id != null &&
          layerService.service_id != '0'
        ) {
          const serviceId: string = layerService.service_id;
          // Only service IDs containing A4/A5/A7/A8 are plot-controlled.
          // Any other service_id is treated as default and should load.
          const upperServiceId = (serviceId || '').toUpperCase();
          const controlledPlotTags = ['A4', 'A5', 'A7', 'A8'];
          const hasControlledPlotTag = controlledPlotTags.some((tag) =>
            upperServiceId.includes(tag),
          );
          const hasSelectedControlledPlot = selectedPlotValues.some((plot) =>
            upperServiceId.includes(`A${plot}`),
          );
          const shouldShowLayer =
            !hasControlledPlotTag || hasSelectedControlledPlot;
          const existingLayer = this._3d_selected_layer_arr[serviceId];

          // Remove layer if it does not belong to the currently selected plot.
          if (!shouldShowLayer) {
            if (existingLayer) {
              this.view.map.remove(existingLayer);
              delete this._3d_selected_layer_arr[serviceId];
            }
            return;
          }

          // Skip re-adding if layer is already on map.
          if (existingLayer) {
            return;
          }

          // Add layer when it matches selected plot OR is a non-plot default layer.
          if (shouldShowLayer) {
            const _3d_scene_layer = new SceneLayer({
              url: environment.serviceUrl3d + serviceId + '/SceneServer',
              //url : 'https://map.bhagalpursmartcity.co.in/server/rest/services/Hosted/BSCL_ElectricPole_3D/SceneServer',
              title: layerService.name,
              popupEnabled: false,
              outFields: ['*'],
            });
            _3d_scene_layer.popupEnabled = false;
            // Add layer to the map and store it in the array
            this._3d_selected_layer_arr[layerService.service_id] =
              _3d_scene_layer;
            this.view.map.add(_3d_scene_layer);
            if (from != 'first_load') {
              this.zoomTo3dSceneLayer(_3d_scene_layer);
            }
          }
        }
        await this.delay(1000);
      });

      // Handle the click event for all layers after adding
      // this.view.on('click', (event) => {
      //   this.handleClick1(event);
      // });
    } else {
      const layerList = menuItem.items;
      this.manageGroupArray(menuItem);
      layerList.forEach((layerService) => {
        if (this._3d_selected_layer_arr[layerService.service_id]) {
          // Remove layer from the map
          this.view.map.remove(
            this._3d_selected_layer_arr[layerService.service_id],
          );
          delete this._3d_selected_layer_arr[layerService.service_id];
        }
      });
    }
  }

  delay(ms: number) {
    return new Promise((resolve: any) => setTimeout(resolve, ms));
  }

  manageGroupArray(newObject) {
    // Check if the object already exists in the array
    const existingIndex = this.group_layer_arr.findIndex(
      (item) => item.id === newObject.id,
    );
    if (newObject.active === false) {
      // If the newObject is not active, remove it from the array if it exists
      if (existingIndex !== -1) {
        this.group_layer_arr.splice(existingIndex, 1);
      }
    } else {
      // If active, add the object to the array if it doesn't already exist
      if (existingIndex === -1) {
        this.group_layer_arr.push(newObject);
      }
    }
  }

  zoomTo3dSceneLayer(_3d_scene_layer: any) {
    if (_3d_scene_layer != '') {
      this.view.whenLayerView(_3d_scene_layer).then((layerView) => {
        layerView.layer.when(() => {
          const layerExtent = _3d_scene_layer.fullExtent;
          this.view.goTo(layerExtent, { duration: 4000 });
        });
      });
    }
  }

  setActiveItem(index: number, menuItem: any): void {
    /*
    this.menuItems.forEach((item, i) => {
      if (i === index) {
        if (item.active) {
          item.active = false;
        } else {
          item.active = true;
        }
      } else {
        item.active = i === index;
      }
    });
    */
    this.menuItems.forEach((item, i) => {
      if (i === index) {
        // Toggle the active state of the clicked item
        item.active = !item.active;
      }
      // No need to deactivate other items
    });
    console.log(menuItem);
    this.onOffLayer(menuItem, 'not_first_load');
  }

  selectedOption: string = '3D'; // Default option set to '2D'
  toggleCheckbox(option: string) {
    if (this.selectedOption === option) {
      this.selectedOption = '';
    } else {
      this.selectedOption = option;
      if (this.selectedOption == '2D') {
        this.router.navigate(['/khavda-plan']);
      }
    }
  }

  allOpacityLayer: any = '';
  active_layer_on_map: any[] = [];
  toggleLayerTransparency(): boolean {
    for (var j = 0; j < Object.keys(this._3d_selected_layer_arr).length; j++) {
      this._3d_selected_layer_arr[
        Object.keys(this._3d_selected_layer_arr)[j]
      ].opacity = 1;
    }
    if (this.allOpacityLayer != '') {
      this._3d_selected_layer_arr[this.allOpacityLayer].opacity = 1;
    }
    this.enable_opacity_tool();
    return this.toggleLayer(
      this.layerTransparency,
      this.togglLayerTransparencyBtn,
    );
  }

  selectedLayerGroup: any = '';
  private cameraWatchHandle: any = null;
  enable_opacity_tool() {
    for (var j = 0; j < Object.keys(this._3d_selected_layer_arr).length; j++) {
      const key = Object.keys(this._3d_selected_layer_arr)[j];
      const layer = this._3d_selected_layer_arr[key];
      layer.opacity = 1;
    }
    const sliderAll: any = document.getElementById(
      'rangeAll',
    ) as HTMLInputElement;
    sliderAll.value = 0;
    sliderAll.addEventListener('input', (event: Event) => {
      const value: any = (event.target as HTMLInputElement).value;
      for (
        var j = 0;
        j < Object.keys(this._3d_selected_layer_arr).length;
        j++
      ) {
        this._3d_selected_layer_arr[
          Object.keys(this._3d_selected_layer_arr)[j]
        ].opacity = (10 - value) / 10;
      }
      //console.log(value);
    });
    const sliderindividual: any = document.getElementById(
      'rangeOpcaity',
    ) as HTMLInputElement;
    sliderindividual.value = 0;

    // Group Layer Opacity
    const slider = document.getElementById('rangeOpcaity') as HTMLInputElement;
    slider.addEventListener('input', (event: Event) => {
      const value: any = (event.target as HTMLInputElement).value;
      this.group_layer_arr.forEach((layer_arr) => {
        if (layer_arr.id == this.selectedLayerGroup) {
          layer_arr.items.forEach((layer) => {
            if (layer.service_id != '0') {
              this._3d_selected_layer_arr[layer.service_id].opacity =
                (10 - value) / 10;
            }
          });
        }
      });
      console.log(value);
    });
  }

  onLayerChange(event: any) {
    const selectedGroupId = event.target.value;
    this.selectedLayerGroup = selectedGroupId;

    // Find selected group
    const selectedGroup = this.group_layer_arr.find(
      (g) => g.id == selectedGroupId,
    );
    if (!selectedGroup) return;

    const slider = document.getElementById('rangeOpcaity') as HTMLInputElement;
    if (slider) slider.value = '0';

    // Reset opacity for all layers in the selected group
    selectedGroup.items.forEach((layer: any) => {
      if (
        layer.service_id !== '0' &&
        this._3d_selected_layer_arr[layer.service_id]
      ) {
        this._3d_selected_layer_arr[layer.service_id].opacity = 1;
      }
    });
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
        ['btn-harvest-gold', 'text-white'],
      );
    } else {
      if (elementRef !== this.information && this.layer_info_click) {
        this.layer_info_click = false;
        this.info_value_of_layer = [];
      }
      this.collapseOthers(elementRef, buttonRef);
      toggleClass(collapseElement, ['show'], ['d-none']);
      toggleClass(
        buttonElement,
        ['btn-harvest-gold', 'text-white'],
        ['btn-lighter'],
      );
    }

    return !isCollapsed;
  }

  collapseOthers(
    activeElementRef: ElementRef,
    activeButtonRef: ElementRef,
  ): void {
    const allLayers = [
      {
        element: this.layerTransparency,
        button: this.togglLayerTransparencyBtn,
      },
      { element: this.information, button: this.toggleInformationBtn },
      //{ element: this.information, button: this.togglInformationBtn },
      { element: this.legends, button: this.togglLegendsBtn },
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

  toggleModal(
    modalRef: ElementRef,
    buttonRef: ElementRef,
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

  collapseModals(activeModalRef: ElementRef): void {
    const allModals = [
      //{ modal: this.exportModal, method: 'toggleExportModal' },
      //{ modal: this.bookmarkModal, method: 'toggleBookmarkModal' },
      //{ modal: this.importModal, method: 'toggleImportModal' },
      { modal: this.measurementModal, method: 'toggleToolsModal' },
      //{ modal: this.specialToolsModal, method: 'toggleSpecialToolsModal' }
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

  async toggleMeasurementModal() {
    const modalToggled = await this.toggleModal(
      this.measurementModal,
      this.measurementBtn,
    );
    if (modalToggled[0]) {
      console.log('Measurement modal Opened');
    } else {
      console.log('Measurement modal closed');
    }
  }

  async toggleElevationModal() {
    const [ElevationProfile] = await loadModules([
      'esri/widgets/ElevationProfile',
    ]);
    const buttonElement = this.elevationBtn.nativeElement;
    this.elevation_click = !this.elevation_click;
    if (this.elevation_click) {
      this.renderer.removeClass(buttonElement, 'btn-lighter');
      this.renderer.removeClass(buttonElement, 'bg-lighter');
      this.renderer.removeClass(buttonElement, 'bg-opacity-25');
      this.renderer.addClass(buttonElement, 'btn-harvest-gold');
      this.renderer.addClass(buttonElement, 'text-white');

      this.elevation_tool = new ElevationProfile({
        view: this.view,
        profiles: [
          {
            type: 'view',
          },
        ],
        visibleElements: {
          selectButton: false,
        },
      });
      this.view.ui.add(this.elevation_tool, 'top-right');
    } else {
      this.view.ui.remove(this.elevation_tool, 'top-right');
      this.renderer.removeClass(buttonElement, 'btn-harvest-gold');
      this.renderer.removeClass(buttonElement, 'text-white');
      this.renderer.addClass(buttonElement, 'bg-lighter');
      this.renderer.addClass(buttonElement, 'bg-opacity-25');
      this.renderer.addClass(buttonElement, 'btn-lighter');
    }
  }

  toggleLegends() {
    return this.toggleLayer(this.legends, this.togglLegendsBtn);
  }

  // toggleInformation(){
  //   return this.toggleLayer(this.information, this.togglInformationBtn);
  // }

  async layer_info_click_ftn() {
    this.layer_info_click = !this.layer_info_click;
    // if(this.layer_info_click){
    //   !this.isElementVisible(this.information) &&
    //   this.toggleInformation();
    // }
    // else{
    //   this.isElementVisible(this.information) && this.toggleInformation();
    // }
    //     this.view.map.layers.forEach(layer => {
    //   console.log("🗂️ Layer Info:");
    //   console.log("  → ID:", layer.id);
    //   console.log("  → Title:", layer.title);
    //   console.log("  → Type:", layer.type);
    // });
    //     this.view.map.layers.forEach(layer => {
    //   if (layer.title === "Terrain" || layer.title === "Khavda Plant A5 - Block Boundaries"|| layer.title === "Khavda Plant A5 - Plot Boundariesn" || layer.title === "Khavda Plant A5 - Master Planning Boundaries") {
    //     this.view.map.remove(layer);
    //   }
    // });
    if (this.layer_info_click) {
      if (this.isElementVisible(this.legends)) {
        this.toggleLegends();
      }
      if (this.isElementVisible(this.layerTransparency)) {
        this.toggleLayerTransparency();
      }
    } else {
      this.isElementVisible(this.information) && this.toggleInformation();
      this.info_value_of_layer = [];
    }
  }

  // Toggle operationalLayerLists collapse
  async toggleOperationalLayerListsCollapse(): Promise<void> {
    const operationalLayerListsToggled = await this.toggleOperationalLayerLists(
      this.operationalLayerListsCollapse,
      this.operationalLayerListsBtn,
    );
    if (operationalLayerListsToggled[0]) {
      console.log('Operational Layer Lists Collapse Closed');
    } else {
      console.log('Operational Layer Lists Collapse Closed');
    }
  }

  toggleOperationalLayerLists(
    operationalLayerListsRef: ElementRef,
    buttonRef: ElementRef,
  ): [open: boolean, ele: any] {
    const operationalLayerListsElement = operationalLayerListsRef.nativeElement;
    const buttonElement = buttonRef.nativeElement;
    const bsOperationalLayerLists =
      bootstrap.Collapse.getInstance(operationalLayerListsElement) ||
      new bootstrap.Collapse(operationalLayerListsElement, { toggle: false });
    const isOperationalLayerListsVisible = this.isOperationalLayerListsVisible(
      operationalLayerListsRef,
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

  isOperationalLayerListsVisible(elementRef: ElementRef): boolean {
    const operationalLayerListsElement = elementRef.nativeElement;
    return operationalLayerListsElement.classList.contains('show'); // For collapse, 'show' indicates visibility
  }

  collapseOperationalLayerLists(
    activeOperationalLayerListsRef: ElementRef,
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

  onCollapseToggle(category, isExpanded) {
    category.isExpanded = isExpanded;
  }

  // toggleAllItems(event: Event, categoryIndex: number, subCategoryIndex: number) {
  //   const isChecked = (event.target as HTMLInputElement).checked;

  //   if (isChecked) {
  //     this.checkAllSubCategory(categoryIndex, subCategoryIndex);
  //   } else {
  //     this.uncheckAllSubCategory(categoryIndex, subCategoryIndex);
  //   }
  // }

  // Method to check all items in a subcategory
  // checkAllSubCategory(categoryIndex: number, subCategoryIndex: number) {
  //   const subCategory = this.selectedLayerList[categoryIndex].items[subCategoryIndex];
  //   subCategory.items.forEach(item => {
  //     item.checked = true;
  //   });
  // }

  // Method to uncheck all items in a subcategory
  // uncheckAllSubCategory(categoryIndex: number, subCategoryIndex: number) {
  //   const subCategory = this.selectedLayerList[categoryIndex].items[subCategoryIndex];
  //   subCategory.items.forEach(item => {
  //     item.checked = false;
  //   });
  // }

  async zoomToHome() {
    this.view.goTo(
      this.getFixed3DCameraConfig(),
      { duration: 5000 },
    );
  }

  async zoomToLatLongFrom2D() {
    await new Promise((resolve) =>
      setTimeout(resolve, this.entryCameraDelayMs),
    );
    this.view.goTo(this.getFixed3DCameraConfig(), { duration: 6000 });
  }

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

  logout() {
    this.loginService.IDAMlogOut(this.token);
    //localStorage.removeItem('user_id');
    localStorage.removeItem('token');
    this.authservice.logout();
    this.router.navigate(['/home']);
  }

  async measure_area() {
    const [
      WebScene,
      SceneView,
      DirectLineMeasurement3D,
      AreaMeasurement3D,
      promiseUtils,
    ] = await loadModules([
      'esri/WebScene',
      'esri/views/SceneView',
      'esri/widgets/DirectLineMeasurement3D',
      'esri/widgets/AreaMeasurement3D',
      'esri/core/promiseUtils',
    ]);
    if (this.activeWidgetAreaMeasurement3D != null) {
      this.activeWidgetAreaMeasurement3D.destroy();
    }

    if (this.activeWidgetDirectLineMeasurement3D != null) {
      this.activeWidgetDirectLineMeasurement3D.destroy();
    }

    this.activeWidgetAreaMeasurement3D = new AreaMeasurement3D({
      view: this.view,
    });
    this.activeWidgetAreaMeasurement3D.viewModel.start().catch((error) => {
      if (promiseUtils.isAbortError(error)) {
        return; // don't display abort errors
      }
      throw error; // throw other errors since they are of interest
    });
    this.view.ui.add(this.activeWidgetAreaMeasurement3D, 'top-right');
  }

  async measure_distance() {
    const [
      WebScene,
      SceneView,
      DirectLineMeasurement3D,
      AreaMeasurement3D,
      promiseUtils,
    ] = await loadModules([
      'esri/WebScene',
      'esri/views/SceneView',
      'esri/widgets/DirectLineMeasurement3D',
      'esri/widgets/AreaMeasurement3D',
      'esri/core/promiseUtils',
    ]);

    if (this.activeWidgetDirectLineMeasurement3D != null) {
      this.activeWidgetDirectLineMeasurement3D.destroy();
    }
    if (this.activeWidgetAreaMeasurement3D != null) {
      this.activeWidgetAreaMeasurement3D.destroy();
    }
    this.activeWidgetDirectLineMeasurement3D = new DirectLineMeasurement3D({
      view: this.view,
    });
    this.activeWidgetDirectLineMeasurement3D.viewModel
      .start()
      .catch((error) => {
        if (promiseUtils.isAbortError(error)) {
          return; // don't display abort errors
        }
        throw error; // throw other errors since they are of interest
      });
    this.view.ui.add(this.activeWidgetDirectLineMeasurement3D, 'top-right');
  }

  async measure_angle() { }

  async clear_measurement() {
    const [
      WebScene,
      SceneView,
      DirectLineMeasurement3D,
      AreaMeasurement3D,
      promiseUtils,
    ] = await loadModules([
      'esri/WebScene',
      'esri/views/SceneView',
      'esri/widgets/DirectLineMeasurement3D',
      'esri/widgets/AreaMeasurement3D',
      'esri/core/promiseUtils',
    ]);

    // If you have stored the instances of measurement widgets, destroy them
    if (this.activeWidgetDirectLineMeasurement3D) {
      this.view.ui.remove(this.activeWidgetDirectLineMeasurement3D); // Remove widget from the UI
      this.activeWidgetDirectLineMeasurement3D.destroy(); // Destroy the widget instance
      this.activeWidgetDirectLineMeasurement3D = null; // Clear reference
    }

    if (this.activeWidgetAreaMeasurement3D) {
      this.view.ui.remove(this.activeWidgetAreaMeasurement3D); // Remove widget from the UI
      this.activeWidgetAreaMeasurement3D.destroy(); // Destroy the widget instance
      this.activeWidgetAreaMeasurement3D = null; // Clear reference
    }

    // Clear any graphics that were added by the measurements
    this.view.graphics.removeAll();
  }

  async initializeSliceWidget(Slice) {
    const sliceWidget = new Slice({
      view: this.view,
      container: this.sliceContainer.nativeElement,
      visible: false,
    });
    this.view.ui.add(sliceWidget, 'top-right');
    this.sliceWidget = sliceWidget;
  }

  startSlice() {
    this.sliceWidget.viewModel.start();
  }

  goToNotificationModule() {
    this.router.navigate(['/admin/notification']);
  }

  notification_count: any = 0;

  // get_notification_count(){

  //   let data = {
  //     flag: "fetch_count",
  //     "user_id": localStorage.getItem("user_id")
  //   };

  //   this.adminService.get_notification_details_by_user(data).subscribe((data: any) => {
  //     if (data.responseCode === 200) {
  //       if(data.data[0].count != 0){
  //         this.notification_count = data.data[0].count;
  //       }
  //     } else {
  //       this.toastService.show('Error', data.responseMessage, 'error');
  //     }
  //   });

  // }

  get_notification_count() {
    this.local_role_id = localStorage.getItem('role_id');
    let data = {
      flag: 'fetch_count',
      user_id: localStorage.getItem('user_id'),
    };

    if (this.local_role_id == 1 || this.local_role_id == 2) {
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

  // async handleClick(event,layer) {
  //   this.view.on('click', (event) => {
  //     this.view.hitTest(event, layer).then((response) => {
  //         if (response.results.length) {
  //           //console.log('Clicked on a response :', response.results);
  //         }
  //     });
  //   });
  // }

  async handleClick1(event) {
    const layers = this.view.map.layers.toArray(); // Get all layers in the map
    const promises = layers.map((layer) => {
      return this.view.hitTest(event, layer).then((response) => {
        if (response.results.length) {
          // Handle the result for the clicked layer
          console.log(`Clicked on layer: ${layer.title}`, response.results);
        }
      });
    });
    await Promise.all(promises);
  }

  showAllInformation: boolean = false;
  toggleInformation(): boolean {
    const infoStatus = this.toggleLayer(
      this.information,
      this.toggleInformationBtn,
    );
    // this.layer_info_click = infoStatus;
    // this.infoFeatureHighlight_arr.forEach(item => {
    //   this.view.graphics.remove(item);
    // })
    this.showAllInformation = false;
    return infoStatus;
  }

  reset_info_button_click() {
    this.layer_info_click = false;
  }

}

