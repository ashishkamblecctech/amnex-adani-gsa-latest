import { Component, ElementRef, OnInit, HostListener, ViewChild, AfterViewInit, Renderer2 } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';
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

declare const bootstrap: any;

@Component({
  selector: 'app-project-plan-3d',
  templateUrl: './project-plan-3d.component.html',
  styleUrl: './project-plan-3d.component.scss',
  animations: [
    trigger('menuState', [
      state('open', style({
        transform: 'translateX(100%) translateY(-100%)',
        opacity: 1
      })),
      state('closed', style({
        transform: 'translateX(0) translateY(0)',
        opacity: 0.9
      })),
      transition('open <=> closed', [
        animate('300ms ease-in-out')
      ])
    ]),
    trigger('itemState', [
      state('visible', style({
        opacity: 1,
        transform: 'scale(1) translateX(0%)',
        marginLeft: 0
      })),
      state('hidden', style({
        opacity: 0.5,
        transform: 'scale(0) translateX(-100%)',
        marginLeft: -15,
        width: 0
      })),
      transition('hidden => visible', [
        animate('200ms ease-in')  // Delayed start for a smoother appearance
      ]),
      transition('visible => hidden', [
        animate('300ms ease-out')  // Quicker disappearance for a snappy feel
      ])
    ])
  ]
})
export class ProjectPlan3dComponent implements OnInit {

  @ViewChild('mapLive', { static: true }) private mapLiveEl!: ElementRef;
  @ViewChild('measurementBtn', { static: true }) measurementBtn: ElementRef;
  @ViewChild('measurementModal', { static: true }) measurementModal: ElementRef;
  @ViewChild('elevationBtn', { static: true }) elevationBtn: ElementRef;

  // Operational Layer List
  @ViewChild('operationalLayerListsCollapse', { static: true }) operationalLayerListsCollapse: ElementRef;
  @ViewChild('operationalLayerListsBtn', { static: true }) operationalLayerListsBtn: ElementRef;

  // Layer Transparency
  @ViewChild('layerTransparency', { static: true }) layerTransparency: ElementRef;
  @ViewChild('togglLayerTransparencyBtn', { static: true }) togglLayerTransparencyBtn: ElementRef;

  // Legend
  @ViewChild('legends', { static: true }) legends: ElementRef;
  @ViewChild('togglLegendsBtn', { static: true }) togglLegendsBtn: ElementRef;

  // Info
  @ViewChild('information', { static: true }) information: ElementRef;
  @ViewChild('toggleInformationBtn', { static: true }) toggleInformationBtn: ElementRef;

  @ViewChild('sliceContainer', { static: true }) private sliceContainer!: ElementRef;

  token: string = '';

  //Map Property's
  private map: esri.Map | undefined;
  private view: any;
  private basemap: string = "satellite"; //satellite // streets-navigation-vector
  private baseURL: any;
  basemapActive: boolean = true;
  isFullScreen: boolean = false;
  //menuItems = _3dMenuData;
  menuItems = [];
  private center: Array<number>;
  private defaultcenter: Array<number>;
  private lat: any = 8.37339;
  private long: any = 76.996546;
  activeWidgetAreaMeasurement3D = null;
  activeWidgetDirectLineMeasurement3D = null;
  elevation_click: boolean = false;
  elevation_tool: any;
  project_id: any = localStorage.getItem("project_id");
  public selectedLayerList = [];
  public sliceWidget;
  public legend_array = [{ "name": "Electric", "icon": "Electric.svg" }, { "name": "Water", "icon": "Water.svg" }, { "name": "Storm Water", "icon": "Storm-Water.svg" }, { "name": "Sewerage", "icon": "Sewerage.svg" }, { "name": "Fire-Fighting", "icon": "Fire-Fighting.svg" }];
  public info_array = [{ "id": "53405", "name": "XYZ Building" }];
  profile_pic_url: any = localStorage.getItem("profile_pic");
  business_name: any = "";
  current_project_name: any = "";
  local_role_id: any;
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
    private loaderService: LoaderService
  ) { }

  ngOnInit(): void {
    this.baseURL = environment.serviceUrl3d;
    this.lat = localStorage.getItem("project_lat");
    this.long = localStorage.getItem("project_long");
    var project_name: any = localStorage.getItem("project_name");
    this.current_project_name = project_name;
    var project_id: any = localStorage.getItem("project_id");
    this.project_id = project_id;
    if (parseInt(project_id) == 7) { // Vizhinjam Port
      this.baseURL = environment.serviceUrl3d;
      this.business_name = "Port"
      this.legend_array = [{ "name": "Electric", "icon": "Electric.svg" }, { "name": "Water", "icon": "Water.svg" }, { "name": "Storm Water", "icon": "Storm-Water.svg" }, { "name": "Sewerage", "icon": "Sewerage.svg" }, { "name": "Fire-Fighting", "icon": "Fire-Fighting.svg" }];
    }
    else if (parseInt(project_id) == 199) { // Sanghipuram
      this.baseURL = environment.serviceUrl3d;
      this.business_name = "Cement";
      this.legend_array = [{ "name": "Electric", "icon": "Electric.svg" }, { "name": "Water", "icon": "Water.svg" }, { "name": "Fire-Fighting", "icon": "Fire-Fighting.svg" }, { "name": "Compressed Air Line", "icon": "Compressed-Airline.svg" }, { "name": "OFC", "icon": "OFC.svg" }, { "name": "Conveyor Line", "icon": "Conveying-Line.svg" }];
    }
    else if (parseInt(project_id) == 85) { // Panvel
      this.baseURL = environment.serviceUrl3d;
      this.business_name = "Cement";
      this.legend_array = [{ "name": "Storm Water", "icon": "Storm-Water.svg" }, { "name": "Fire-Fighting", "icon": "Fire-Fighting.svg" }, { "name": "Diesel Network", "icon": "Diesel-Network.svg" }, { "name": "Lawn", "icon": "Lawn.svg" }, { "name": "Harbor and Gear", "icon": "Harbor-and-Gear.svg" }];
    }
    else if (parseInt(project_id) == 84) { // Muldwarka
      this.baseURL = environment.serviceUrl3d;
      this.business_name = "Cement";
      this.legend_array = [{ "name": "Water", "icon": "Storm-Water.svg" }, { "name": "Fire-Fighting", "icon": "Fire-Fighting.svg" }];
    }


    if (this.lat != '' || this.long != '') {
      this.center = [this.long, this.lat];
    } else {
      this.center = [this.long, this.lat];
    }

    this.DS.initializeTooltips();
    if (this.platformService.isBrowser()) {
      this.getProfileDetails();
      this.initializeMap();
      this.get_notification_count();
      this.init3dLayerPanel();

      // setTimeout(() => {
      //   if(environment.service_accessible){
      //     this.initializeSurface();
      //   }
      // }, 2000);

    }
  }

  @HostListener('window:beforeunload')
  pageWiseDropOff() {
    var form_data = {
      flag: "insert",
      page_name: "Project Plan - 3D"
    }
    this.performanceDashboardService.page_wise_drop_count(form_data).subscribe((data: any) => {
    });
  }

  email_id: any
  show_userName: any;
  getProfileDetails() {
    this.email_id = localStorage.getItem("email_id");
    if (this.email_id != "" && this.email_id != null) {
      let data = { "email_id": this.email_id, "flag": "fetch" };
      this.workspaceService.get_profile_details(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.show_userName = data.data[0].firstname + " " + data.data[0].lastname;
        }
      }, (error: any) => {
      })
    }
  }

  isElementVisible(elementRef: ElementRef): boolean {
    return elementRef.nativeElement.classList.contains('show');
  }

  info_value_of_layer: any[] = [];
  layer_info_click: boolean = false;
  layer_name: any;
  hoverHighlight: any;
  async initializeMap() {
    const [Graphic, FeatureLayer] = await loadModules([
      'esri/Graphic',
      'esri/layers/FeatureLayer',
    ]);

    try {
      const [Map, EsriMapView, SceneView, Slice, Basemap] = await loadModules([
        "esri/Map",
        "esri/views/MapView",
        "esri/views/SceneView",
        "esri/widgets/Slice",
        "esri/Basemap",
      ]);
      const blankBasemap = new Basemap({
        baseLayers: [] // No layers for a blank basemap
      });

      this.map = new Map({
        //basemap: this.basemap,
        //basemap: this.basemapActive ? this.basemap : null,
        basemap: this.basemapActive ? this.basemap : null,
        //ground: "world-elevation"
      });
      this.view = new SceneView({
        container: this.mapLiveEl.nativeElement,  // Reference to the HTML element
        map: this.map,  // Set the map object
        center: this.center, //[76.9929, 8.3600],
        camera: {
          position: {
            x: this.long,  // Longitude //76.9929
            y: this.lat,   // Latitude // 8.3600
            z: 500         // Zoom level in meters - 1000
          },
          heading: 0,
          tilt: 60  // Tilt angle of the view
        },
        ui: {
          components: ["zoom", "compass"] // Exclude "zoom" to remove the +/- buttons
          //components: ["compass", "attribution"] // Exclude "zoom" to remove the +/- buttons
          //components: ["scaleBar"]
        }
      });
      this.view.when(() => {
        this.zoomToLatLongFrom2D();

        if (this.project_id == 7) {

          this.view.on("pointer-move", (event) => {
            if (this.hoverHighlight) {
              this.hoverHighlight?.remove();
            }
            const mapPoint = this.view.toMap({ x: event.x, y: event.y });
            //this.loaderService.show(2);
            this.view.hitTest(event).then((response) => {
              let popupContent = "";
              if (response.results.length) {

                if (response.results[0].graphic.layer.title == 'POB' || response.results[0].graphic.layer.title == "Parking" || response.results[0].graphic.layer.title == "FIRE TENDER & AMBULANCE PARKING"
                  || response.results[0].graphic.layer.title == "Tug_Fuel_station" || response.results[0].graphic.layer.title == "Leaking Bay" ||
                  response.results[0].graphic.layer.title == "Pump attendent room" || response.results[0].graphic.layer.title == "Toilet -1" ||
                  response.results[0].graphic.layer.title == "Workers Amenity" || response.results[0].graphic.layer.title == "ITV workshop" ||
                  response.results[0].graphic.layer.title == "fire_Fighting and portable  water tank" || response.results[0].graphic.layer.title == "Canteen" ||
                  response.results[0].graphic.layer.title == "Toilet -2" || response.results[0].graphic.layer.title == "Custom Scanner Building" ||
                  response.results[0].graphic.layer.title == "PUB Building" || response.results[0].graphic.layer.title == "Fire_Tender"
                ) {

                  const graphic = response.results[0].graphic;

                  this.view.whenLayerView(graphic.layer).then((layerView) => {
                    // Remove any previous highlight, if it exists
                    this.hoverHighlight?.remove();
                    // Highlight the hit features with the temporary highlight options, which are pre-configured for this use case
                    this.hoverHighlight = layerView.highlight(graphic, { name: "temporary" });
                  });

                  if (graphic && graphic.layer.visible && graphic.layer.type === "scene") {
                    popupContent += `
                  <div class="pt-3 pb-1 px-3">
                    <h6 class="text-capitalize mb-0">${layerInfoData[response.results[0].graphic.layer.title]}</h6>                    
                  </div>`;
                  }

                }

              }

              if (popupContent) {
                //this.loaderService.hide();
                this.view.popup.open({
                  title: `<span style="font-size: 16px; font-weight: bold; color: #333;">Selected Features</span>`,
                  content: popupContent,
                  location: mapPoint
                });
              } else {
                this.view.popup.close();
                //this.loaderService.hide();
              }

            }).catch((error) => {
              //this.loaderService.hide();
              this.view.popup.close();
              //this.toastService.show("Error", "Something Went Wrong", "error");
            });

          });
        }

        else {

          const project_id: any = localStorage.getItem("project_id");
          //const isMergedService = localStorage.getItem("is_merged_service") === "true";
          //const locationValue = localStorage.getItem("location");



          this.view.on("click", (event) => {
            
  if (this.isElementVisible(this.information)) {
    this.toggleInformation();
  }

            if (this.hoverHighlight) {
              this.hoverHighlight?.remove();
            }
            this.info_value_of_layer = [];

            if (this.layer_info_click) {

              const mapPoint = this.view.toMap({ x: event.x, y: event.y });

              this.view.hitTest(event).then((response) => {

                if (response.results.length) {
                  if (response.results[0].graphic) {

                    const graphic = response.results[0].graphic;
                    this.view.whenLayerView(graphic.layer).then((layerView) => {
                      // Remove any previous highlight, if it exists
                      this.hoverHighlight?.remove();
                      // Highlight the hit features with the temporary highlight options, which are pre-configured for this use case
                      this.hoverHighlight = layerView.highlight(graphic, { name: "temporary" });
                    });

                    if (parseInt(project_id) == 199) {
                      var layer_name_attr: any = response.results[0].graphic.attributes.Layer;

                      var form_data: any = {
                        "layer_name": layer_name_attr,
                        "project_id": this.project_id
                      }
                      this.layer_name = response.results[0].graphic.layer.title;
                      this.projectPlanService.get_gis_layer_id_3d_info(form_data).subscribe((data: any) => {

                        if (data.responseCode == 200) {
                          var query_id: any = data.data[0].gis_id;
                          var featureLayer = new FeatureLayer({
                            // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
                            url: this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(query_id),
                            outFields: ["*"]
                          });
                          let query = featureLayer.createQuery();
                          query.where = "Connection_Id = '" + response.results[0].graphic.attributes.Connection_Id + "'";
                          query.outFields = ['*'];
                          query.f = 'pjson';
                          query.returnGeometry = false;
                          featureLayer.queryFeatures(query).then((result) => {
                            //var alias_arr: any = result.fieldAliases;
                            result.features.forEach((feature: any) => {
                              // for (var i = 0; i < Object.keys(result.features[0].attributes).length; i++) {
                              //   //var alias: any = alias_arr[Object.keys(result.features[0].attributes)[i]];
                              //   this.info_value_of_layer.push({
                              //     key: Object.keys(result.features[0].attributes)[i].toUpperCase(), //key: Object.keys(result.features[0].attributes)[i].toUpperCase(),
                              //     value: result.features[0].attributes[Object.keys(result.features[0].attributes)[i]],
                              //     type: typeof result.features[0].attributes[Object.keys(result.features[0].attributes)[i]],
                              //   });
                              // } 
                              for (var i = 0; i < feature.layer.fields.length; i++) {
                                this.info_value_of_layer.push({
                                  key: feature.layer.fields[i].alias.toUpperCase(),
                                  value: result.features[0].attributes[feature.layer.fields[i].name],
                                  type: typeof result.features[0].attributes[Object.keys(result.features[0].attributes)[i]],
                                });
                              }
                              !this.isElementVisible(this.information) &&
                                this.toggleInformation();
                            });
                          }).catch(function (error) {
                            console.error('Error querying distinct values:', error);
                          });
                        }
                        else {
                          //this.toastService.show('Error', 'Something Went Wrong', 'error');
                        }
                      });
                    } else {
                      if (response.results[0].graphic.attributes.Gis_Id) {
                        var query_id: any = response.results[0].graphic.attributes.Gis_Id;
                        var Connection_Id: any = response.results[0].graphic.attributes.Connection_Id;
                        //this.layer_name = response.results[0].graphic.attributes.Name ?? "";

                        var service_url = this.projectPlanService.getCurrentProjectServiceUrl() + parseInt(query_id);

                        fetch(service_url + '?f=json').then(res => res.json()).then(layerInfo => {
                          this.layer_name = layerInfo.name.replace(/_/g, ' ');
                        }).catch(err => console.error('Error fetching layer info:', err));

                        var featureLayer = new FeatureLayer({
                          // url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2",
                          url: service_url,
                          outFields: ["*"]
                        });
                        let query = featureLayer.createQuery();
                        query.where = "Connection_Id = '" + Connection_Id + "'";
                        query.outFields = ['*'];
                        query.f = 'pjson';
                        query.returnGeometry = false;
                        featureLayer.queryFeatures(query).then((result) => {
                          //var alias_arr: any = result.fieldAliases;
                          result.features.forEach((feature: any) => {
                            // for (var i = 0; i < Object.keys(result.features[0].attributes).length; i++) {
                            //   //var alias: any = alias_arr[Object.keys(result.features[0].attributes)[i]];
                            //   this.info_value_of_layer.push({
                            //     key: Object.keys(result.features[0].attributes)[i].toUpperCase(),
                            //     value: result.features[0].attributes[Object.keys(result.features[0].attributes)[i]],
                            //     type: typeof result.features[0].attributes[Object.keys(result.features[0].attributes)[i]],
                            //   });
                            // }       
                            for (var i = 0; i < feature.layer.fields.length; i++) {
                              this.info_value_of_layer.push({
                                key: feature.layer.fields[i].alias.toUpperCase(),
                                value: result.features[0].attributes[feature.layer.fields[i].name],
                                type: typeof result.features[0].attributes[Object.keys(result.features[0].attributes)[i]],
                              });
                            }
                            !this.isElementVisible(this.information) &&
                              this.toggleInformation();
                          });
                        }).catch(function (error) {
                          //console.error('Error querying distinct values:', error);
                        });
                      }
                    }
                  }
                }
                else {
                  this.layer_name = "";
                }
              });


            }
          });

        }

      });
      // Move zoom and compass to the bottom-right position
      this.view.ui.move("zoom", "bottom-right");
      this.view.ui.move("compass", "bottom-right");

      // Initialize the Slice widget and add it to the view
      // this.initializeSliceWidget(Slice);
    } catch (error) {
      console.log(error);
    }
  }

  init3dLayerPanel() {
    this.selectedLayerList = [];
    let data = { "project_id": localStorage.getItem("project_id") };
    this.projectPlanService.get_3d_layer_panel_data(data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        //this.selectedLayerList = data.data;
        this.menuItems = data.data;

        if (environment.service_accessible) {
          this.initializeSurface();
        }

      }
    }, (error: any) => { })

  }

  async initializeSurface() {
    this.menuItems.forEach(menuItem => {
      if (menuItem.is_default_loading) {
        menuItem.active = true;
        this.onOffLayer(menuItem, 'first_load');
        this.manageGroupArray(menuItem);
      }
    })
  }

  async onBasemapOnOff(event: any) {
    const [Basemap] = await loadModules(["esri/Basemap"]);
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
    const [Map, EsriMapView, SceneView, IntegratedMeshLayer, GroupLayer, WebScene, SceneLayer] = await loadModules([
      "esri/Map",
      "esri/views/MapView",
      "esri/views/SceneView",
      "esri/layers/IntegratedMeshLayer",
      "esri/layers/GroupLayer",
      "esri/WebScene",
      "esri/layers/SceneLayer"
    ]);

    if (event.target.checked) { //checkbox checked
      if (event.target.attributes.service_id.value != '') {

        const _3d_scene_layer = new SceneLayer({
          url: this.baseURL + service_id + '/SceneServer',
          title: title,
          popupEnabled: false
        })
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
    const [Map, EsriMapView, SceneView, IntegratedMeshLayer, GroupLayer, WebScene, SceneLayer] = await loadModules([
      "esri/Map",
      "esri/views/MapView",
      "esri/views/SceneView",
      "esri/layers/IntegratedMeshLayer",
      "esri/layers/GroupLayer",
      "esri/WebScene",
      "esri/layers/SceneLayer"
    ]);

    var project_id: any = localStorage.getItem("project_id");

    if (menuItem.active) {

      const layerList = menuItem.items;
      this.manageGroupArray(menuItem);

      layerList.forEach(async (layerService) => {
        if (layerService.service_id != '' && layerService.service_id != null && layerService.service_id != '0') {
          // const _3d_scene_layer = new SceneLayer({
          //   url : this.baseURL +  layerService.service_id + '/SceneServer',
          //   title : layerService.name,
          //   popupEnabled: false,
          //   outFields: ["*"],
          //   // elevationInfo: {
          //   //   mode: "relative-to-ground",
          //   //   offset: 1
          //   // }
          // })

          const sceneLayerConfig: any = {
            url: this.baseURL + layerService.service_id + '/SceneServer',
            title: layerService.name,
            popupEnabled: false,
            outFields: ["*"]
          };

          if (parseInt(project_id) == 85) {
            sceneLayerConfig.elevationInfo = {
              mode: "relative-to-ground",
              offset: 1
            };
          }

          const _3d_scene_layer = new SceneLayer(sceneLayerConfig);

          _3d_scene_layer.popupEnabled = false;
          // Add layer to the map and store it in the array
          this._3d_selected_layer_arr[layerService.service_id] = _3d_scene_layer;
          this.view.map.add(_3d_scene_layer);
          if (from != 'first_load') {
            this.zoomTo3dSceneLayer(_3d_scene_layer);
          }
        }
        await this.delay(150);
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
          this.view.map.remove(this._3d_selected_layer_arr[layerService.service_id]);
          delete this._3d_selected_layer_arr[layerService.service_id];
        }
      })
    }
  }

  delay(ms: number) {
    return new Promise((resolve: any) => setTimeout(resolve, ms));
  }

  manageGroupArray(newObject) {
    // Check if the object already exists in the array
    const existingIndex = this.group_layer_arr.findIndex(item => item.id === newObject.id);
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
    this.onOffLayer(menuItem, 'not_first_load');
  }

  selectedOption: string = '3D'; // Default option set to '2D'
  toggleCheckbox(option: string) {
    if (this.selectedOption === option) {
      this.selectedOption = '';
    } else {
      this.selectedOption = option;
      if (this.selectedOption == '2D') {
        this.router.navigate(['/project-plan']);
      }
    }
  }


  allOpacityLayer: any = '';
  active_layer_on_map: any[] = [];
  toggleLayerTransparency(): boolean {
    for (var j = 0; j < Object.keys(this._3d_selected_layer_arr).length; j++) {
      this._3d_selected_layer_arr[Object.keys(this._3d_selected_layer_arr)[j]].opacity = 1;
    }
    if (this.allOpacityLayer != "") {
      this._3d_selected_layer_arr[this.allOpacityLayer].opacity = 1;
    }
    this.enable_opacity_tool();
    return this.toggleLayer(this.layerTransparency, this.togglLayerTransparencyBtn);
  }

  selectedLayerGroup: any = '';
  enable_opacity_tool() {

    for (var j = 0; j < Object.keys(this._3d_selected_layer_arr).length; j++) {
      this._3d_selected_layer_arr[Object.keys(this._3d_selected_layer_arr)[j]].opacity = 1;
    }
    const sliderAll: any = document.getElementById('rangeAll') as HTMLInputElement;
    sliderAll.value = 0;
    sliderAll.addEventListener('input', (event: Event) => {
      const value: any = (event.target as HTMLInputElement).value;
      for (var j = 0; j < Object.keys(this._3d_selected_layer_arr).length; j++) {
        this._3d_selected_layer_arr[Object.keys(this._3d_selected_layer_arr)[j]].opacity = (10 - value) / 10;
      }
      //console.log(value);
    });
    const sliderindividual: any = document.getElementById('rangeOpcaity') as HTMLInputElement;
    sliderindividual.value = 0;


    // Group Layer Opacity
    const slider = document.getElementById('rangeOpcaity') as HTMLInputElement;
    slider.addEventListener('input', (event: Event) => {
      const value: any = (event.target as HTMLInputElement).value;
      this.group_layer_arr.forEach(layer_arr => {
        if (layer_arr.id == this.selectedLayerGroup) {
          layer_arr.items.forEach(layer => {
            if (layer.service_id != "0") {
              this._3d_selected_layer_arr[layer.service_id].opacity = (10 - value) / 10;
            }
          });
        }
      })
      //console.log(value);
    });

  }

  toggleLayer(elementRef: ElementRef, buttonRef: ElementRef): boolean {
    const collapseElement = elementRef.nativeElement;
    const buttonElement = buttonRef.nativeElement;
    const isCollapsed = collapseElement.classList.contains('show');

    const toggleClass = (el: any, add: string[], remove: string[]) => {
      add.forEach(c => this.renderer.addClass(el, c));
      remove.forEach(c => this.renderer.removeClass(el, c));
    };

    if (isCollapsed) {
      toggleClass(collapseElement, ['d-none'], ['show']);
      toggleClass(buttonElement, ['btn-lighter'], ['btn-harvest-gold', 'text-white']);
    } else {
      this.collapseOthers(elementRef, buttonRef);
      toggleClass(collapseElement, ['show'], ['d-none']);
      toggleClass(buttonElement, ['btn-harvest-gold', 'text-white'], ['btn-lighter']);
    }

    return !isCollapsed;
  }

  collapseOthers(activeElementRef: ElementRef, activeButtonRef: ElementRef): void {
    const allLayers = [
      { element: this.layerTransparency, button: this.togglLayerTransparencyBtn },
      { element: this.information, button: this.toggleInformationBtn },
      //{ element: this.information, button: this.togglInformationBtn },
      { element: this.legends, button: this.togglLegendsBtn }
    ];

    allLayers.forEach(({ element, button }) => {
      if (element !== activeElementRef) {
        const collapseElement = element.nativeElement;
        const buttonElement = button.nativeElement;

        if (collapseElement.classList.contains('show')) {
          const bsCollapse = new bootstrap.Collapse(collapseElement, { toggle: false });
          bsCollapse.hide();

          // Reset the button's classes when collapsing
          this.renderer.removeClass(buttonElement, 'btn-harvest-gold');
          this.renderer.removeClass(buttonElement, 'text-white');
          this.renderer.addClass(buttonElement, 'btn-lighter');
        }
      }
    });
  }

  toggleModal(modalRef: ElementRef, buttonRef: ElementRef): [open: boolean, ele: any] {
    const modalElement: any = modalRef.nativeElement;
    const buttonElement = buttonRef.nativeElement;
    const bsModal = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement, { backdrop: false, focus: false });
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
    const modalToggled = await this.toggleModal(this.measurementModal, this.measurementBtn);
    if (modalToggled[0]) {
      console.log('Measurement modal Opened');
    } else {
      console.log('Measurement modal closed');
    }
  }

  async toggleElevationModal() {

    const [ElevationProfile] = await loadModules([
      "esri/widgets/ElevationProfile"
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
            type: "view"
          }
        ],
        visibleElements: {
          selectButton: false
        }
      });
      this.view.ui.add(this.elevation_tool, "top-right");

    }
    else {
      this.view.ui.remove(this.elevation_tool, "top-right");
      this.renderer.removeClass(buttonElement, 'btn-harvest-gold');
      this.renderer.removeClass(buttonElement, 'text-white');
      this.renderer.addClass(buttonElement, 'bg-lighter');
      this.renderer.addClass(buttonElement, 'bg-opacity-25');
      this.renderer.addClass(buttonElement, 'btn-lighter');
      //this.elevation_click = false;
    }
  }

  clearElevationProfile() {
    if (this.elevation_tool) {
      // Remove from UI
      this.view.ui.remove(this.elevation_tool);
      // Destroy the widget instance (recommended)
      if (this.elevation_tool.destroy) {
        this.elevation_tool.destroy();
      }
      this.elevation_tool = null;
    }

    // Reset button styles
    const buttonElement = this.elevationBtn.nativeElement;
    this.renderer.removeClass(buttonElement, 'btn-harvest-gold');
    this.renderer.removeClass(buttonElement, 'text-white');
    this.renderer.addClass(buttonElement, 'btn-lighter');
    this.renderer.addClass(buttonElement, 'bg-lighter');
    this.renderer.addClass(buttonElement, 'bg-opacity-25');
    this.elevation_click = false;
  }

  toggleLegends() {
    return this.toggleLayer(this.legends, this.togglLegendsBtn);
  }

  // toggleInformation(){
  //   return this.toggleLayer(this.information, this.togglInformationBtn);
  // }

  layer_info_click_ftn() {
    this.layer_info_click = !this.layer_info_click;
    // if(this.layer_info_click){
    //   !this.isElementVisible(this.information) &&
    //   this.toggleInformation();
    // }
    // else{
    //   this.isElementVisible(this.information) && this.toggleInformation();
    // }
    if (!this.layer_info_click) {
      this.isElementVisible(this.information) && this.toggleInformation();
      this.info_value_of_layer = [];
    }


  }

  // Toggle operationalLayerLists collapse
  async toggleOperationalLayerListsCollapse(): Promise<void> {
    const operationalLayerListsToggled = await this.toggleOperationalLayerLists(this.operationalLayerListsCollapse, this.operationalLayerListsBtn);
    if (operationalLayerListsToggled[0]) {
      console.log('Operational Layer Lists Collapse Closed');
    } else {
      console.log('Operational Layer Lists Collapse Closed');
    }
  }

  toggleOperationalLayerLists(operationalLayerListsRef: ElementRef, buttonRef: ElementRef): [open: boolean, ele: any] {
    const operationalLayerListsElement = operationalLayerListsRef.nativeElement;
    const buttonElement = buttonRef.nativeElement;
    const bsOperationalLayerLists = bootstrap.Collapse.getInstance(operationalLayerListsElement) || new bootstrap.Collapse(operationalLayerListsElement, { toggle: false });
    const isOperationalLayerListsVisible = this.isOperationalLayerListsVisible(operationalLayerListsRef);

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

  collapseOperationalLayerLists(activeOperationalLayerListsRef: ElementRef): void {
    const allOperationalLayerLists = [
      { operationalLayerLists: this.operationalLayerListsCollapse, method: 'toggleOperationalLayerListsCollapse' }
    ];

    allOperationalLayerLists.forEach(({ operationalLayerLists, method }) => {
      if (operationalLayerLists !== activeOperationalLayerListsRef) {
        const operationalLayerListsElement = operationalLayerLists.nativeElement;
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
    // this.view.goTo({position: { x: 76.997812, y: 8.363093,  z: 500 ,scale: 6000 }, heading: 0, tilt: 60  }, { // , , 
    //   duration: 5000  
    // });
    this.view.goTo({
      center: [76.997893, 8.369344],
      heading: 0,
      zoom: 17,
      tilt: 60
    }, { duration: 5000 });
  }

  async zoomToLatLongFrom2D() {
    var latLong = this.projectPlanService.latLong;
    if (latLong != undefined) {
      if (latLong.length == 2) {
        // this.view.goTo({position: { x: latLong[0], y: latLong[1], z: (this.projectPlanService.zoom * 15) }, heading: 0, tilt: 0 }, {
        //   duration: 5000  
        // });
        if (this.projectPlanService.zoom > 16) {
          this.view.goTo({ position: { x: latLong[0], y: latLong[1], z: (this.projectPlanService.zoom * 25) }, heading: 0, tilt: 0 }, {
            duration: 5000
          });
        }
        else {
          this.view.goTo({ position: { x: latLong[0], y: latLong[1], z: this.projectPlanService.zoom + 5000 }, heading: 0, tilt: 0 }, {
            duration: 5000
          });
        }
      }
    }
    else {
      var long: any = localStorage.getItem("project_long");
      var lat: any = localStorage.getItem("project_lat");
      this.view.goTo({ position: { x: parseFloat(long), y: parseFloat(lat), z: 1000, scale: 1500 }, heading: 0, tilt: 0 }, { // , , 
        duration: 5000
      });
    }
  }

  toggleFullScreen() {
    let elem = document.documentElement;
    if (!document.fullscreenElement) {
      let methodToBeInvoked = elem.requestFullscreen ||
        elem['webkitRequestFullscreen'] || elem['mozRequestFullScreen'] ||
        elem['msRequestFullscreen'];
      if (methodToBeInvoked) methodToBeInvoked.call(elem);
      this.isFullScreen = true;
    } else {
      // Exit fullscreen
      let exitFullscreen = document.exitFullscreen ||
        document['webkitExitFullscreen'] || document['mozCancelFullScreen'] ||
        document['msExitFullscreen'];
      if (exitFullscreen) exitFullscreen.call(document);
      this.isFullScreen = false;
    }
  }

  universal_clear_btn(){
    this.clear_measurement();
    this.clearElevationProfile();
    this.hoverHighlight?.remove();
  }

  logout() {
    this.loginService.IDAMlogOut(this.token);
    //localStorage.removeItem('user_id');
    localStorage.removeItem('token');
    this.authservice.logout();
    this.router.navigate(['/home']);
  }



  async measure_area() {
    const [WebScene, SceneView, DirectLineMeasurement3D, AreaMeasurement3D, promiseUtils] = await loadModules([
      "esri/WebScene",
      "esri/views/SceneView",
      "esri/widgets/DirectLineMeasurement3D",
      "esri/widgets/AreaMeasurement3D",
      "esri/core/promiseUtils"
    ]);
    if (this.activeWidgetAreaMeasurement3D != null) {
      this.activeWidgetAreaMeasurement3D.destroy();
    }

    if (this.activeWidgetDirectLineMeasurement3D != null) {
      this.activeWidgetDirectLineMeasurement3D.destroy();
    }

    this.activeWidgetAreaMeasurement3D = new AreaMeasurement3D({
      view: this.view
    });
    this.activeWidgetAreaMeasurement3D.viewModel.start().catch((error) => {
      if (promiseUtils.isAbortError(error)) {
        return; // don't display abort errors
      }
      throw error; // throw other errors since they are of interest
    });
    this.view.ui.add(this.activeWidgetAreaMeasurement3D, "top-right");
  }

  async measure_distance() {
    const [WebScene, SceneView, DirectLineMeasurement3D, AreaMeasurement3D, promiseUtils] = await loadModules([
      "esri/WebScene",
      "esri/views/SceneView",
      "esri/widgets/DirectLineMeasurement3D",
      "esri/widgets/AreaMeasurement3D",
      "esri/core/promiseUtils"
    ]);

    if (this.activeWidgetDirectLineMeasurement3D != null) {
      this.activeWidgetDirectLineMeasurement3D.destroy();
    }
    if (this.activeWidgetAreaMeasurement3D != null) {
      this.activeWidgetAreaMeasurement3D.destroy();
    }
    this.activeWidgetDirectLineMeasurement3D = new DirectLineMeasurement3D({
      view: this.view
    });
    this.activeWidgetDirectLineMeasurement3D.viewModel.start().catch((error) => {
      if (promiseUtils.isAbortError(error)) {
        return; // don't display abort errors
      }
      throw error; // throw other errors since they are of interest
    });
    this.view.ui.add(this.activeWidgetDirectLineMeasurement3D, "top-right");
  }

  async measure_angle() {

  }

  async clear_measurement() {
    const [WebScene, SceneView, DirectLineMeasurement3D, AreaMeasurement3D, promiseUtils] = await loadModules([
      "esri/WebScene",
      "esri/views/SceneView",
      "esri/widgets/DirectLineMeasurement3D",
      "esri/widgets/AreaMeasurement3D",
      "esri/core/promiseUtils"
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
      visible: false
    });
    this.view.ui.add(sliceWidget, "top-right");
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

    this.local_role_id = localStorage.getItem("role_id");
    let data = {
      flag: "fetch_count",
      "user_id": localStorage.getItem("user_id")
    };

    if (this.local_role_id == 1 || this.local_role_id == 2) {

      this.adminService.get_notification_details_by_user(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          if (data.data[0].count != 0) {
            this.notification_count = data.data[0].count;
          }
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      });
    }
    else {

      this.adminService.getIssueFeedbackNotification(data).subscribe((data: any) => {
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
    const promises = layers.map(layer => {
      return this.view.hitTest(event, layer).then((response) => {
        if (response.results.length) {
          // Handle the result for the clicked layer
          //console.log(`Clicked on layer: ${layer.title}`, response.results);
        }
      });
    });
    await Promise.all(promises);
  }

  showAllInformation: boolean = false;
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

  reset_info_button_click() {
    this.layer_info_click = false;
  }

}
