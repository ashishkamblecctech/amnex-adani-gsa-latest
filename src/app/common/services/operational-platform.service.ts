import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class OperationalPlatformService {

  private token: string | null = null;
  constructor(private http: HttpClient) {}

  getAccessToken() {
    this.token = localStorage.getItem("token");
    return new HttpHeaders().set("Authorization", this.token);
  }

  get_equipment_categorys(data:any) {
    return this.http.post<any>(environment.baseUrl + '/ext/get_machinary_details',data, {headers: this.getAccessToken()})
      .pipe(map((result: any) => {
        return result;
      }));
  }

  async getExternalAccessToken() {
    var externalAccessToken: any = await  this.http.get<any>(environment.baseUrl + '/ext/get_external_service_token', {headers: this.getAccessToken()} ).toPromise();
    return externalAccessToken;
  }

  getExternalPlatformAccessToken(token:any){
    //const token = environment.machinaryApiToken;
    return new HttpHeaders().set("X-Auth-Token", token);
  }

  getExternalPlatformEnergyAccessToken(token: string | null): HttpHeaders {
    let headers = new HttpHeaders();
  
    if (token && token.length > 0) {
      headers = headers.set('idToken', token);
    }
  
    return headers;
  }

  get_machine_processed_data(endPointUrl: any) {
    return this.http.post<any>(environment.baseUrl + '/ext/get_machinary_service_call', endPointUrl)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  get_plot_boundary_geojson(){
    return this.http.get<any>('assets/data/plot_boundary.geojson')
    .pipe(map((result: any) => {
      return result;
    }));
  }

  get_vehicle_count(data:any) {
    return this.http.post<any>(environment.baseUrl + '/ext/get_vehicle_count_data',data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  get_machinary_chart_data(data:any) {
    return this.http.post<any>(environment.baseUrl + '/ext/get_machinary_chart_data',data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  get_machinary_summary_details(data:any) {
    return this.http.post<any>(environment.baseUrl + '/ext/get_machinary_summary_details',data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  get_machine_alert_data(endPointUrl: any) {
    return this.http.post<any>(environment.baseUrl + '/ext/get_machinary_service_call', endPointUrl, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

   get_machinary_drildown_chart_data(data:any) {
    return this.http.post<any>(environment.baseUrl + '/ext/get_machinary_drildown_chart_data',data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  get_last_seven_days_average_info_of_iot_device(data:any) {
    return this.http.post<any>(environment.baseUrl + '/ext/get_last_seven_days_average_info_of_iot_device',data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  get_live_machine_data_update(equipmentCategory: any){
    return this.http.post<any>(environment.baseUrl + '/ext/get_machinary_service_call', equipmentCategory, { headers: this.getExternalPlatformAccessToken(localStorage.getItem('machinary_token')) })
    .pipe(map((result: any) => {
      return result;
    }));
  }
  
  getEnergyIcRawData(data:any) {
    return this.http.post<any>(environment.energyicApiUrl + 'dataexplorer/v2/raw/data' ,  data , { headers: this.getExternalPlatformEnergyAccessToken(localStorage.getItem('energy_token')) })
    .pipe(map((result: any) => {
      return result;
    }));
  }

  generateExternalEnergyIcToken() {
    return this.http.get<any>(environment.baseUrl + '/extEnergyApi/generate_energy_ic_token' ).pipe(map((result: any) => {
      return result;
    }));
  }

  generateMachinaryToken() {
    return this.http.get<any>(environment.baseUrl + '/ext/generate_machinary_token' , {headers: this.getAccessToken()} ).pipe(map((result: any) => {
      return result;
    }));
  }

  getEnergyProductoinAllPowerValues(form_data: any){
    return this.http.post<any>(environment.baseUrl + '/extEnergyApi/get_energy_service_call' ,  form_data , { headers: this.getAccessToken() })
    .pipe(map((result: any) => {
      return result;
    }));
  }

  getPowerRawData(form_data: any){
    return this.http.post<any>(environment.baseUrl + '/extEnergyApi/get_energy_service_call' ,  form_data , { headers: this.getAccessToken() })
    .pipe(map((result: any) => {
      return result;
    }));
  }

  getPowerKPIData(form_data: any){
    return this.http.post<any>(environment.baseUrl + '/extEnergyApi/get_energy_service_call' ,  form_data , { headers: this.getAccessToken() })
    .pipe(map((result: any) => {
      return result;
    }));
  }

  getAssetidBySourceid(form_data: any){
    return this.http.post<any>(environment.baseUrl + '/extEnergyApi/get_assetid_by_sourceid' , form_data ,{ headers: this.getAccessToken() } ).pipe(map((result: any) => {
      return result;
    }));
  }

  getMachineStatusCount(siteName: string) {
    return this.http.post<any>(environment.baseUrl + '/ext/get_machinary_service_call' , siteName, { headers: this.getAccessToken() }).pipe(map((result: any) => {
      return result;
    }));
  }

  generateExternalTelecomToken() {
    return this.http.get<any>(environment.baseUrl + '/extTelecomApi/generate_torApi_token' ).pipe(map((result: any) => {
      return result;
    }));
  }

  get_telecom_tower_data(data:any) {
    return this.http.post<any>(environment.baseUrl + '/extTelecomApi/get_telecom_service_call', data , { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      },(error: any) => {

      }));
  }

  get_master_planning_boundary_geojson(){
    return this.http.get<any>('assets/data/master_planning_boundary.geojson')
    .pipe(map((result: any) => {
      return result;
    }));
  }
  
  getAlarmsCountByRootAssetId(url: any){    
    return this.http.post<any>(environment.baseUrl + '/extEnergyApi/get_energy_service_call_param', url,
      { headers: this.getAccessToken()      })
    .pipe(map((result: any) => {
      return result;
    }));
  }

  getFleetxPortalData(url: any) {
    return this.http.post<any>(environment.baseUrl + '/fleet/get_fleetx_service_call', url,{ headers: this.getAccessToken()})
    .pipe(map((result: any) => {
      return result;
    }));
  }

  get_drone_survey_data(data: any) {
    return this.http.post<any>(environment.baseUrl + '/extDroneSurveyApi/get_dronesurvey_service_call_param', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

}
