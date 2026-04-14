import { isPlatformBrowser } from '@angular/common';
import { Component, HostListener, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WorkspaceService } from '../../../common/services/workspace.service';
// Esri
import { loadModules } from "esri-loader";
import esri = __esri;
import { LoginService } from '../../../common/services/login.service';
import { WorkSpaceLayoutComponent } from '../../../layout/work-space-layout/work-space-layout.component';
import { Router } from '@angular/router';
import { ToastService } from '../../../common/services/toast.service';
import { AuthService } from '../../../guards/auth.service';
import { WorkspaceService1 } from '../../../common/services/workspace1.service';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';
import { DropDownsModule } from '@progress/kendo-angular-dropdowns';


declare const bootstrap: any;
interface Gallery {
  id: string,
  title: string,
  type: 'access' | 'request',
  status: boolean
  selected: boolean
}
@Component({
  selector: 'app-workspace-home',
  templateUrl: './workspace-home.component.html',
  styleUrl: './workspace-home.component.scss'
})
export class WorkspaceHomeComponent implements OnInit {

  accessForm: FormGroup;
  requestForm: FormGroup;
  raiseRequest: any;
  gallery: Gallery[] = [
    {
      id: 'access',
      title: 'Access',
      type: 'access',
      status: false,
      selected: true,
    },
    {
      id: 'request',
      title: 'Request',
      type: 'request',
      status: true,
      selected: false,
    },
  ];
  profile_pic: string;
  email_id: string;
  employee_id: string;
  fullname: string;

  projects = [];

  businesses_access = [];
  project_access = [];
  businesses = [];
  locations = [];

  //Esri Map
  private map: esri.Map | undefined;
  private mapViewProperties: esri.MapViewProperties | undefined;
  private view: any;
  private basemap: string = "dark-gray-vector";
  private center: Array<number> = [79.0888, 21.1466];
  private zoom: number = 3.9;
  private minZoom: number = 2;
  private maxZoom: number = 15;
  public profile_pic_url: any;
  public get_profile_url: any;
  public _hoverHandlerAdded: boolean = false;
  private tooltip:any;
  //

  //constructor(private fb: FormBuilder, @Inject(PLATFORM_ID) private platformId: object, private workspaceService: WorkspaceService, private loginservice: LoginService) {

  constructor(
    private fb: FormBuilder,
    @Inject(PLATFORM_ID) private platformId: object,
    private workspaceService: WorkspaceService1,
    private router: Router,
    private toastService: ToastService,
    private authService: AuthService,
    private performanceDashboardService: PerformanceDashboardService
  ) {

    this.accessForm = this.fb.group({
      business_id: ['', Validators.required],
      location_type: ['', Validators.required]
    })
    this.requestForm = this.fb.group({
      business_type: [[], Validators.required],
      location_type: [[], Validators.required]
    })
  }
  ngOnInit() {
    this.profile_pic_url = localStorage.getItem("profile_pic");

    if (this.profile_pic_url == "") {
      this.profile_pic_url = "assets/images/png/user-img.png";
    }

    // if (isPlatformBrowser(this.platformId)) {
    //   const modalElement = document.getElementById('raiseRequest');
    //   this.raiseRequest! = new bootstrap.Modal(modalElement, { backdrop: false, focus: false, keyboard: false });
    //   this.raiseRequest && this.raiseRequest.show();
    // }

    this.getProfileDetails();
    this.get_all_access_businesses();
    this.get_all_businesses();
    this.initializeMap();

  }
  ngAfterViewInit(): void {
    //this.raiseRequest.show();
  }
  key: any = 'disabled';
  toggleGallerySelection(selectedGalleryId: string) {
    this.gallery.forEach((g) => {
      if (g.id === selectedGalleryId) {
        g.selected = true;
      } else {
        g.selected = false;
      }
    });
  }

  @HostListener('window:beforeunload')
  pageWiseDropOff() {
    var form_data = {
      flag: "insert",
      page_name: "Workspace Page"
    }
    this.performanceDashboardService.page_wise_drop_count(form_data).subscribe((data: any) => {
    });
  }

  onAccessSubmit() {
    this.accessForm.value['user_id'] = localStorage.getItem('user_id');
    this.accessForm.value['project_id'] = this.accessForm.controls['location_type'].value;
    delete this.accessForm.value['location_type'];
    if (this.accessForm.valid) {
      this.workspaceService.check_project_location_access(this.accessForm.value).subscribe((data: any) => {
        if (data.responseCode === 200) {
          // this.toastService.show('Success', data.responseMessage, 'success');
          if (data.data.length != 0) {
            localStorage.setItem("project_lat", data.data[0].latitude);
            localStorage.setItem("project_long", data.data[0].longitude);
            localStorage.setItem("project_name", data.data[0].project_name);
            localStorage.setItem('project_id', data.data[0].project_id);
            localStorage.setItem('service_url', data.data[0].service_url);
            localStorage.setItem('location',data.data[0].location);
            localStorage.setItem('is_merged_service',data.data[0].is_merged_service);
          }
          if (data.data[0].project_id === 224) {
            this.router.navigate(["/khavda-plan"])
          } else {
            this.router.navigate([data.redirectUrl]);
            //window.location.href = data.redirectUrl;
          }
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      }, (error: any) => {
      })
    }
  }


  onRequestSubmit() {
    this.requestForm.value;
    this.requestForm.value['flag'] = 'request_access';
    this.requestForm.value['user_id'] = localStorage.getItem('user_id');
    let location_project_name = [];
    location_project_name.push({ 'project_id': this.requestForm.controls['location_type'].value })
    //this.requestForm.value['projectLocation'] = location_project_name;
    if (this.requestForm.valid) {
      this.workspaceService.request_to_project_access(this.requestForm.value).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show('Success', data.responseMessage, 'success');
          this.resetRequestForm();
        }
      }, (error: any) => {

      })
    }
  }


  close() {
    this.raiseRequest.hide();
  }

  getProfileDetails() {
    this.email_id = localStorage.getItem("email_id");
    if (this.email_id != "" && this.email_id != null) {
      let data = { "email_id": this.email_id, "flag": "fetch" };
      this.workspaceService.get_profile_details(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.profile_pic = '';
          this.email_id = data.data[0].email_id;
          this.employee_id = data.data[0].employee_id;
          this.fullname = data.data[0].firstname + " " + data.data[0].lastname;
        }
      }, (error: any) => {
      })
    }
  }

  get_all_access_businesses() {
    let data = { "user_id": localStorage.getItem("user_id") };
    this.workspaceService.get_access_businesses_by_user(data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.businesses_access = data.data;
      }
    }, (error: any) => {
    })
  }

  get_all_businesses() {
    this.workspaceService.get_all_businesses().subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.businesses = data.data;
      }
    }, (error: any) => {
    })
  }

  onAccessBusinessChange(event: any) {
    if (event.target.value != null) {
      this.project_access = [];
      let data = { "business_id": event.target.value, "user_id": localStorage.getItem("user_id") };
      this.workspaceService.get_access_project_or_location_by_user(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.project_access = data.data;
        }
      }, (error: any) => {
      })
      this.accessForm.value.location_type = ""
      this.getProjectLocationDetails();
    }
  }
  onAccessLocationChange(event: any) {
    if (event.target.value != null) {
      this.getProjectLocationDetails();
    }
  }

  onRequestBusinessChange(event: any) {
    if (event.target.value != null) {
      this.projects = [];
      let data = { "business_id": event.target.value, "user_id": localStorage.getItem("user_id") };
      this.workspaceService.get_request_project_or_location_by_user(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.projects = data.data;
        }
      }, (error: any) => {
      })
    }
  }

  resetRequestForm() {
    this.requestForm.reset({
      business_id: '', location_type: ''
    });
  }


  async initializeMap() {
    try {
      const [EsriMap, EsriMapView, Graphic, GraphicsLayer, MapImageLayer] = await loadModules([
        "esri/Map",
        "esri/views/MapView",
        "esri/Graphic",
        "esri/layers/GraphicsLayer",
        "esri/layers/MapImageLayer"
      ]);
      const mapProperties: esri.MapProperties = {
        basemap: this.basemap
      };
      this.map = new EsriMap(mapProperties);
      this.mapViewProperties = {
        container: 'mapLive',
        center: this.center,
        zoom: this.zoom,
        constraints: {
          minZoom: this.minZoom,
          maxZoom: this.maxZoom
        },
        map: this.map
      };
      this.view = new EsriMapView(this.mapViewProperties);
      // --- Tooltip on hover (custom floating box) ---
      if (!this._hoverHandlerAdded) {
        this._hoverHandlerAdded = true;

        // Create tooltip div only once
        this.tooltip = document.createElement("div");
        this.tooltip.className = "map-tooltip";
        this.tooltip.style.position = "absolute";
        this.tooltip.style.pointerEvents = "none";
        this.tooltip.style.padding = "4px 8px";
        this.tooltip.style.background = "#ffe8a1"; // light yellow
        this.tooltip.style.border = "1px solid #d6b65a";
        this.tooltip.style.borderRadius = "6px";
        this.tooltip.style.fontFamily = "sans-serif";
        this.tooltip.style.fontSize = "12px";
        this.tooltip.style.color = "#333";
        this.tooltip.style.boxShadow = "0 2px 4px rgba(0,0,0,0.2)";
        this.tooltip.style.whiteSpace = "nowrap";
        this.tooltip.style.display = "none";
        this.tooltip.style.transform = "translate(-50%, -120%)"; // position above point
        this.tooltip.style.zIndex = "999";
        document.body.appendChild(this.tooltip);

        // Add pointer-move handler
        this.view.on("pointer-move", async (event: any) => {
          const screenPoint = { x: event.x, y: event.y };
          const response = await this.view.hitTest(screenPoint);
          const graphic = response.results[0]?.graphic;

          if (graphic && graphic.attributes?.project_name) {
            const mapPoint = this.view.toMap(screenPoint);
            const screenCoords = this.view.toScreen(mapPoint);

            this.tooltip.innerText = graphic.attributes.project_name;
            this.tooltip.style.left = `${screenCoords.x}px`;
            this.tooltip.style.top = `${screenCoords.y}px`;
            this.tooltip.style.transform = "translate(-50%, 20%)";
            this.tooltip.style.display = "block";
          } else {
            this.tooltip.style.display = "none";
          }
        });
      }

      this.view.on('click', (event: any) => {
         this.tooltip.style.display = "none";
        this.view.hitTest(event).then((response: any) => {
          //console.log(response);
          if (response.results[0].graphic.attributes) {
            localStorage.setItem("project_lat", response.results[0].graphic.geometry.latitude);
            localStorage.setItem("project_long", response.results[0].graphic.geometry.longitude);
            localStorage.setItem("project_name", response.results[0].graphic.attributes.project_name);
            localStorage.setItem('project_id', response.results[0].graphic.attributes.project_id);
            localStorage.setItem('service_url', response.results[0].graphic.attributes.service_url);
            localStorage.setItem('location',response.results[0].graphic.attributes.location);
            localStorage.setItem('is_merged_service',response.results[0].graphic.attributes.is_merged_service);
            if (response.results[0].graphic.attributes.project_id === 224) {
              this.router.navigate(['/khavda-plan']);
            } else {
              this.router.navigate(['/project-plan']);
            }
          }

        });
      });

      this.getProjectLocationDetails();
    } catch (error) {
      console.log(error);
    }
  }

  async getProjectLocationDetails() {
    let data = { "user_id": localStorage.getItem("user_id") };
    await this.workspaceService.get_business_and_project_details(data).subscribe(async (data: any) => {
      if (data.responseCode === 200) {
        let business_data = data.data;
        business_data.forEach(business => {
          business.projectLocation.forEach(proj => {
            //console.log(business)
            //console.log("latitude " + proj.latitude);
            //console.log("longitude " + proj.longitude);
            //console.log(data)
            if (proj.latitude != "" && proj.longitude != "") {

              //if(proj.project_name == 'Vizhinjam Port'){
              if (this.accessForm.value.business_id == business.business_id) {
                // remove points if any 
                if (this.accessForm.value.business_id != "") {
                  this.view.graphics.removeAll();
                }
                if (this.accessForm.value.location_type == proj.project_id) {
                  this.initializeProjectLocationMarker(proj.longitude, proj.latitude, proj.project_name, proj.project_id, proj.project_status, proj.service_url,proj.location,proj.is_merged_service);
                } else if (this.accessForm.value.location_type == "") {
                  this.initializeProjectLocationMarker(proj.longitude, proj.latitude, proj.project_name, proj.project_id, proj.project_status, proj.service_url,proj.location,proj.is_merged_service);
                }
              }
              else if (this.accessForm.value.business_id == "") {
                this.initializeProjectLocationMarker(proj.longitude, proj.latitude, proj.project_name, proj.project_id, proj.project_status, proj.service_url,proj.location,proj.is_merged_service);
              }

              // }
              // else if(proj.project_name == 'Sanghipuram'){
              //   this.initializeProjectLocationMarker(proj.longitude, proj.latitude , 'Sanghipuram-' + proj.project_id , proj.project_id);
              // }
              // else{
              //   this.initializeProjectLocationMarker(proj.longitude, proj.latitude , '');
              // }
            }
          });
        });
      }
    }, (error: any) => {
      console.log(error);
    })
  }


  async initializeProjectLocationMarker(longitude: number, latitude: number, project_name: any, project_id: any, project_status: any, service_url: any,location:any,is_merged_service:any) {
    if (!this.view) {
      console.log('Map view is not initialized.');
      return;
    }
    const [Graphic] = await loadModules([
      "esri/Graphic"
    ]);

    // Define the point geometry for the marker
    const point = {
      type: "point",
      longitude: longitude,
      latitude: latitude
    };

    // Define the symbol for the marker (a green point)
    var markerSymbol: any;

    if (project_status == 303) {
      markerSymbol = {
        type: "simple-marker",
        color: "green",
        outline: {
          color: [255, 255, 255], // white outline
          width: 1
        }
      };
    }
    else if (project_status == 302) {
      markerSymbol = {
        type: "simple-marker",
        color: "yellow",
        outline: {
          color: [255, 255, 255], // white outline
          width: 1
        }
      };
    }
    else if (project_status == 301) {
      markerSymbol = {
        type: "simple-marker",
        color: "red",
        outline: {
          color: [255, 255, 255], // white outline
          width: 1
        }
      };
    }

    // Create a Graphic and add it to the GraphicsLayer
    if (project_name != '') {
      const pointGraphic = new Graphic({
        geometry: point,
        symbol: markerSymbol,
        attributes: {
          'project_name': project_name,
          'project_id': project_id,
          'service_url': service_url,
          'location': location,
          'is_merged_service': is_merged_service
        }
      });
      this.view.graphics.add(pointGraphic);
    }
    else {
      const pointGraphic = new Graphic({
        geometry: point,
        symbol: markerSymbol,
        attributes: {
          projectName: project_name
        }
      });
      this.view.graphics.add(pointGraphic);
    }
  }

  form!: FormGroup;

  selectedBusinesses: number[] = [];
  selectedLocations: number[] = [];

  allBusinessSelected = false;
  isBusinessIndeterminate = false;

  allLocationSelected = false;
  isLocationIndeterminate = false;

  /*
  businesses = [
    { business_id: 1, business_name: 'Retail' },
    { business_id: 2, business_name: 'Manufacturing' },
    { business_id: 3, business_name: 'IT Services' },
    { business_id: 4, business_name: 'Healthcare' }
  ];
  
  locations:any[] = [
    { location_id: 1, location_name: 'Vizhinjam Port' },
    { location_id: 2, location_name: 'Mundra Port' },
    { location_id: 3, location_name: 'Mormugao Terminal' },
    { location_id: 4, location_name: 'Kattupalli Port' },
    { location_id: 5, location_name: 'Dhamra Port' },
    { location_id: 6, location_name: 'Gangavaram Port' },
    { location_id: 7, location_name: 'Karaikal Port' },
    { location_id: 8, location_name: 'Tuna Terminal' },
    { location_id: 9, location_name: 'Hazira Port' },
    { location_id: 10, location_name: 'Dahej Port' },
    { location_id: 11, location_name: 'Ennore Terminal' },
    { location_id: 12, location_name: 'Krishnapatnam Port' },
    { location_id: 13, location_name: 'Dighi Port' }
  ];*/

  toggleSelectAllBusiness(event: Event) {
    if (!this.requestForm) return;
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedBusinesses = this.toggleSelectAllGeneric(
      checked,
      this.businesses,
      'business_id',
      this.selectedBusinesses,
      'business_name'
    );

    const state = this.onSelectionChangeGeneric(this.selectedBusinesses, this.businesses.length);
    this.allBusinessSelected = state.allSelected;
    this.isBusinessIndeterminate = state.isIndeterminate;

    // this.form.patchValue({ business_type: this.selectedBusinesses });
    this.requestForm.patchValue({ business_type: this.selectedBusinesses });

    this.locations = [];
    let data = { "business_id": this.selectedBusinesses, "user_id": localStorage.getItem("user_id") };
    this.workspaceService.get_request_project_or_location_by_user(data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.locations = data.data;
      }
    }, (error: any) => {
    })

  }

  toggleSelectAllLocations(event: Event) {
    if (!this.requestForm) return;
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedLocations = this.toggleSelectAllGeneric(
      checked,
      this.locations,
      'location_id',
      this.selectedLocations,
      'location_name'
    );

    const state = this.onSelectionChangeGeneric(this.selectedLocations, this.locations.length);
    this.allLocationSelected = state.allSelected;
    this.isLocationIndeterminate = state.isIndeterminate;

    this.requestForm.patchValue({ location_type: this.selectedLocations });
  }

  onBusinessChange() {
    const state = this.onSelectionChangeGeneric(this.selectedBusinesses, this.businesses.length);
    this.allBusinessSelected = state.allSelected;
    this.isBusinessIndeterminate = state.isIndeterminate;

    // this.locations = [];
    // let data = { "business_id": this.selectedBusinesses };
    // this.workspaceService.get_project_by_location_by_business(data).subscribe((data: any) => {
    //   if (data.responseCode === 200) {
    //     this.locations = data.data;
    //   }
    // }, (error: any) => {
    // })

    this.locations = [];
    let data = { "business_id": this.selectedBusinesses, "user_id": localStorage.getItem("user_id") };
    this.workspaceService.get_request_project_or_location_by_user(data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.locations = data.data;
      }
    }, (error: any) => {
    })
  }

  onLocationChange() {
    const state = this.onSelectionChangeGeneric(this.selectedLocations, this.locations.length);
    this.allLocationSelected = state.allSelected;
    this.isLocationIndeterminate = state.isIndeterminate;
    this.getProjectLocationDetails();
  }



  tagMapper = (tags: any[]): any[] => {
    if (!tags) return [];

    const total = this.businesses.length;

    if (tags.length === total) {
      return [{ business_name: `All Selected (${total})`, business_id: 'all' }];
    }

    if (tags.length > 1) {
      return [
        tags[0],
        { business_name: `+${tags.length - 1} more`, business_id: 'summary' }
      ];
    }

    return tags;
  };


  locationTagMapper = (tags: any[]): any[] => {
    if (!tags) return [];

    const total = this.locations.length;

    if (tags.length === total) {
      return [{ location_name: `All Selected (${total})`, location_id: 'all' }];
    }

    if (tags.length > 1) {
      return [
        tags[0],
        { location_name: `+${tags.length - 1} more`, location_id: 'summary' }
      ];
    }

    return tags;
  };

  toggleSelectAllGeneric(
    checked: boolean,
    items: any[],
    idField: string,
    _selected: any[],
    _nameField: string
  ): any[] {
    return checked ? items.map(item => item[idField]) : [];
  }

  onSelectionChangeGeneric(selected: any[], total: number) {
    return {
      allSelected: selected.length === total,
      isIndeterminate: selected.length > 0 && selected.length < total
    };
  }

}
