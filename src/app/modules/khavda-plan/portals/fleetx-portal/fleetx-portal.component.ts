import { Component, Inject, OnInit, EventEmitter, Output } from '@angular/core';
import { loadModules } from 'esri-loader';
import { KhavdaPlanComponent } from '../../khavda-plan.component';
import { ToastService } from '../../../../common/services/toast.service';
import { DOCUMENT } from '@angular/common';
import { OperationalPlatformService } from '../../../../common/services/operational-platform.service';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-fleetx-portal',
  templateUrl: './fleetx-portal.component.html',
  styleUrl: './fleetx-portal.component.scss'
})
export class FleetxPortalComponent {

  constructor(
    private operationalPlatformService: OperationalPlatformService,
    public khavdaPlanComponent: KhavdaPlanComponent,
    public toastService: ToastService,
    private fb: FormBuilder,
    @Inject(DOCUMENT) private document: Document
  ) { }

  fleetxPortalForm: FormGroup;
  total_vehicles: any = 194;
  public started: number = 0;
  public scheduled: number = 0;
  public late: number = 0;
  public completed: number = 0;
  public graphicsLayer: any;
  public activeStatusFilter: any = null;
  public vehicleStatusList: any[] = [];
  public lastUpdatedTowerDateTime: any = Date.now();
  public firstLocation: any = null;


  // Initialize the form on component initialization
  ngOnInit() {
    this.fleetxPortalForm = this.fb.group({
      state: ['24296'],
    });
    setTimeout(() => {
      var view: any = this.khavdaPlanComponent.view;
      view.on("click", (event) => {
        view.hitTest(event).then((response) => {
          const tooltipDetails = document.getElementById('fleetTooltipDetails') as HTMLElement;
          tooltipDetails.style.display = 'none';
          const result = response.results.find(r => r.graphic.layer === this.flletXFeatureLayer);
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
    }, 3000);
  }

  // fetching data from FleetX API and populating the portal
  fetchFleetXPortalData(group_id: any) {

    this.started = 0;
    this.scheduled = 0;
    this.late = 0;
    this.completed = 0;

    const now = new Date();
    var from = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes()).getTime();
    var size = 1000;
    var sort = "startDate,desc";
    //var status = "COMPLETED";
    var rfidMismatch = false;
    var includePastRunning = true;
    var byCreatedDate = false;
    var getERPBillData = false;
    var fetchWorkOrder = false;
    var groupId = group_id;

    //&groupId=${groupId}
    //&status=${status}
    //&groupId=${groupId}
    var url: any = `/api/v1/dispatch/listing?size=${size}&from=${from}&to=${to}&sort=${sort}&rfidMismatch=${rfidMismatch}&groupId=${groupId}
    &includePastRunning=${includePastRunning}&byCreatedDate=${byCreatedDate}&getERPBillData=${getERPBillData}&fetchWorkOrder=${fetchWorkOrder}`;

    this.operationalPlatformService.getFleetxPortalData(url).subscribe({
      next: (response: any) => {
        if (response && response.content && response.content.length > 0) {
          const features = [];
          this.total_vehicles = response.content.length;
          response.content.forEach((job: any) => {

            if (job.status == "STARTED") {
              this.started++
            }
            else if (job.status == "COMPLETED") {
              this.completed++;
            }

            const analytics = job.jobAnalytics;
            if (analytics && analytics.length > 0) {
              const first = analytics[0];
              const last = analytics[analytics.length - 1];
              const lat = last.routePoint?.latitude;
              const lon = last.routePoint?.longitude;
              if (analytics[0].status == "SCHEDULED") {
                this.scheduled++;
              }
              else if (analytics[0].status == "LATE") {
                this.late++;
              }

              if (lat && lon) {
                if (!this.firstLocation) {
                  this.firstLocation = { latitude: lat, longitude: lon };
                }

                features.push({
                  geometry: {
                    type: 'point',
                    longitude: lon,
                    latitude: lat
                  },
                  attributes: {
                    id: job.id,
                    licensePlate: job.vehicle?.licensePlate,
                    driver: job.driver?.name,
                    status: job.status,
                    route: job.route?.name,
                    driverNumber: job.driver?.phoneNumber,
                    address: last.routePoint?.address,
                    distance: last.actualDistance ? `${(last.actualDistance).toFixed(2)} km` : "N/A",
                    departure: first.actualDeparture ? new Date(first.actualDeparture).toLocaleString() : "N/A",
                    arrival: last.actualArrival ? new Date(last.actualArrival).toLocaleString() : "N/A",
                    jobStatus: analytics[0].status,
                  }
                });
              }
            }
          });

          this.addClusterLayer(features);
          if (this.firstLocation) {
            this.khavdaPlanComponent.view.goTo({
              center: [this.firstLocation.longitude, this.firstLocation.latitude],
              zoom: 10
            }, {
              duration: 4000,   // 4 seconds slow zoom
              easing: "ease-in-out"
            });
          }
        }
      },
      error: (err) => {
        //this.toastService.show("Info", "Please Try Again.", "info");
      }
    });
  }

  flletXFeatureLayer: any;

  async addClusterLayer(features: any[]) {
    const [FeatureLayer, Graphic] = await loadModules([
      "esri/layers/FeatureLayer",
      "esri/Graphic"
    ]);
    const baseHref = this.document.getElementsByTagName('base')[0].href;
    const startedIcon = `${baseHref}assets/images/svg/Fleet/Started.svg`;
    const completedIcon = `${baseHref}assets/images/svg/Fleet/Completed.svg`;
    const clusterIcon = `${baseHref}assets/images/svg/Cluster.svg`;

    this.flletXFeatureLayer = new FeatureLayer({
      source: features.map(f => new Graphic(f)),
      objectIdField: "id",
      geometryType: "point",
      outFields: ["*"],
      popupEnabled: false,
      fields: [
        { name: "id", type: "oid" },
        { name: "licensePlate", type: "string" },
        { name: "driver", type: "string" },
        { name: "status", type: "string" },
        { name: "route", type: "string" },
        { name: "driverNumber", type: "string" },
        { name: "address", type: "string" },
        { name: "distance", type: "string" },
        { name: "departure", type: "string" },
        { name: "arrival", type: "string" },
        { name: "jobStatus", type: "string" }
      ],

      // -------------------------
      // VEHICLE ICON RENDERER
      // -------------------------
      renderer: {
        type: "unique-value",
        field: "status",
        uniqueValueInfos: [
          {
            value: "STARTED",
            symbol: {
              type: "picture-marker",
              url: startedIcon,
              width: "20px",
              height: "32px"
            }
          },
          {
            value: "COMPLETED",
            symbol: {
              type: "picture-marker",
              url: completedIcon,
              width: "20px",
              height: "32px"
            }
          }
        ],
        defaultSymbol: {
          type: "picture-marker",
          url: startedIcon,
          width: "20px",
          height: "32px"
        }
      },

      // Labeling for last 4 digits of license plate
      labelingInfo: [
        {
          labelExpressionInfo: {
            expression: "Right($feature.licensePlate, 4)"
          },
          symbol: {
            type: "text",
            color: "white",
            haloColor: "black",
            haloSize: 3,
            font: {
              size: 13,
              weight: "bold",
              family: "Arial"
            }
          },
          labelPlacement: "below-center"
        }
      ],

      // -------------------------
      // CLUSTER CONFIGURATION
      // -------------------------
      featureReduction: {
        type: "cluster",
        clusterRadius: "80px",
        clusterMinSize: "40px",
        clusterMaxSize: "40px",
        labelingInfo: [
          {
            labelExpressionInfo: {
              expression: "Text($feature.cluster_count, '#,###')"
            },
            symbol: {
              type: "text",
              color: "white",
              font: {
                size: 12,
                weight: "bold"
              }
            },
            labelPlacement: "center-center"
          }
        ],

        // cluster symbol ONLY
        symbol: {
          type: "picture-marker",
          url: clusterIcon,
          width: "40px",
          height: "40px"
        }
      }
    });
    this.khavdaPlanComponent.view.map.add(this.flletXFeatureLayer);
  }



  fleetFixedTooltipGraphic: any;
  activeFleetClickMapPoint: any;
  fleet_info_key_value: any = {};
  clickedFleetxVechicleNummber: any = "";
  telecomStatus: any = "";
  driverName: any = "";
  vechileId: any = "";
  address: any = "";

  public fleetXClickListener(response: any, event: any) {
    this.fleet_info_key_value = [];
    this.fleetFixedTooltipGraphic = undefined;
    const tooltipDetails = document.getElementById('fleetTooltipDetails') as HTMLElement;
    tooltipDetails.style.display = 'none';
    if (!tooltipDetails) return;

    if (response.results[0].graphic.attributes.cluster_count) {
      const tooltipDetails = document.getElementById('fleetTooltipDetails') as HTMLElement;
      tooltipDetails.style.display = 'none';
      return;
    }

    this.fleetFixedTooltipGraphic = response.results[0].graphic;
    this.activeFleetClickMapPoint = event.mapPoint;
    this.updateFleetTooltipPositionFromGraphic(tooltipDetails);
    var attrs: any = response.results[0].graphic.attributes;
    this.clickedFleetxVechicleNummber = attrs.licensePlate ?? "N/A";
    this.driverName = attrs.driver ?? "N/A";
    this.vechileId = attrs.id ?? "N/A";
    this.address = attrs.address ?? "N/A";
    const fieldsToShow = ['licensePlate', 'driver', 'status', 'driverNumber', 'distance', 'departure', 'arrival'];
    fieldsToShow.forEach(field => {
      const value = attrs[field] ?? 'N/A';
      this.fleet_info_key_value.push({ key: this.formatFieldName(field), value });
    });
    tooltipDetails.style.display = 'block';
    this.khavdaPlanComponent.view.watch('extent', (event: any) => {
      if (this.fleetFixedTooltipGraphic) {
        if (event) {
          this.updateFleetTooltipPositionFromGraphic(tooltipDetails);
        }
      }
    });
  }

  updateFleetTooltipPositionFromGraphic(tooltip: any) {
    if (!this.activeFleetClickMapPoint && !this.fleetFixedTooltipGraphic) return;
    const screenPoint = this.khavdaPlanComponent.view.toScreen(this.activeFleetClickMapPoint);
    const rect = tooltip.parentElement.getBoundingClientRect();
    tooltip.style.left = (screenPoint.x - rect.left + 10) + 'px';
    tooltip.style.top = (screenPoint.y - rect.top + 10) + 'px';
    tooltip.style.display = "block";
  }

  private formatFieldName(field: string): string {
    return field.charAt(0).toUpperCase() + field.slice(1);
  }

  async toggelFleetTooltilPortal(type: any) {
    const tooltipDetails = document.getElementById('fleetTooltipDetails') as HTMLElement;
    tooltipDetails!.style.display = 'none';
    this.fleetFixedTooltipGraphic = undefined;

    if (type == 'all') {

      if (this.flletXFeatureLayer) {
        const objectIds = this.flletXFeatureLayer.source.items.map(
          (g: any) => g.attributes.id
        );

        if (objectIds.length === 0) return;

        await this.flletXFeatureLayer.applyEdits({
          deleteFeatures: objectIds.map(id => ({ objectId: id }))
        });
      }

      this.fleet_info_key_value = [];
    }
  }


  isFleet = false;
  @Output() portalTelecomeToggled = new EventEmitter<boolean>();

  toggleFleetX() {
    this.isFleet = !this.isFleet;
    this.portalTelecomeToggled.emit(this.isFleet);
    this.khavdaPlanComponent.portalFleetxToggled = true;
  }

  onChangeState(event: any) {
    this.toggelFleetTooltilPortal('all');
    const selectedState = event.target.value;
    this.firstLocation = null; // Reset first location when state changes

    if (selectedState) {
      this.fetchFleetXPortalData(selectedState);
    }

  }

  clearFleetGraphicsLayer() {
    if (this.graphicsLayer) {
      this.graphicsLayer.removeAll();
    }
    this.vehicleStatusList = [];
  }

  // Filter Vehicles
  filterStatus(status: any) {

  const selectedStatus = status.toUpperCase();

  // Toggle filter
  if (this.activeStatusFilter === selectedStatus) {
    this.activeStatusFilter = null;
    this.flletXFeatureLayer.definitionExpression = "1=1"; // show all
    return;
  }

  this.activeStatusFilter = selectedStatus;

  switch (selectedStatus) {

    case "STARTED":
      this.flletXFeatureLayer.definitionExpression = "status = 'STARTED'";
      break;

    case "COMPLETED":
      this.flletXFeatureLayer.definitionExpression = "status = 'COMPLETED'";
      break;

    case "SCHEDULED":
      this.flletXFeatureLayer.definitionExpression = "jobStatus = 'SCHEDULED'";
      break;

    case "LATE":
      this.flletXFeatureLayer.definitionExpression = "jobStatus = 'LATE'";
      break;

    default:
      this.flletXFeatureLayer.definitionExpression = "1=1";
  }

}

}
