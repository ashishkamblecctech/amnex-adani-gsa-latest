import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';
import { PlatformService } from './platform.service'; // Adjust the path accordingly

@Injectable({
  providedIn: 'root'
})
export class ProjectPlanService {
  private token: string | null = null;
  public latLong: any;
  public zoom: any;

  constructor(
    private http: HttpClient,
    private platformService: PlatformService
  ) {
    if (this.platformService.isBrowser()) {
      this.token = window.localStorage.getItem("token"); 
    }

  }

  public getCurrentProjectServiceUrl(): string {
    const baseServiceUrl = localStorage.getItem('service_url');
    return environment.serviceUrl + baseServiceUrl +'/MapServer/';
  }

  getAccessToken() {
    this.token = localStorage.getItem("token");
    return new HttpHeaders().set("Authorization", this.token);
  }

  public get_profile_details(data: any) {
    return this.http.post<any>(environment.baseUrl + '/getUserProfile', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  //2D Layer Panel
  public get_layer_panel_data(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/get_layer_panel_data', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  //3D Layer Panel
  public get_3d_layer_panel_data(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/get_3dlayer_panel_data', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public bookmark_management(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/bookmark_management', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public edit_feature_management(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/edit_feature_management', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_legend_service() {
    // if(environment.is_arcgis_service_authentication){
    //   const esri_token = localStorage.getItem("arcgis_token");
    //   const url = this.getCurrentProjectServiceUrl() + `legend?f=pjson&token=${esri_token}`;
    //   return this.http.get<any>(url)
    //   .pipe(map((result: any) => {
    //     return result;
    //   }));
    // }else{
    //   return this.http.get<any>(this.getCurrentProjectServiceUrl() + 'legend?f=pjson')
    //   .pipe(map((result: any) => {
    //     return result;
    //   }));
    // }
    return this.http.get<any>(this.getCurrentProjectServiceUrl() + 'legend?f=pjson')
      .pipe(map((result: any) => {
        return result;
    }));
    // return this.http.get<any>('https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/legend?f=pjson')
    // .pipe(map((result: any) => {
    //   return result;
    // }));
  }


  public post_layer_feedback(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/postLayerFeedback', data , { headers:this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public egovernance_contract_management(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/contract_management', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public egovernance_statutory_management(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/statutory_management', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_coordinate_search_point_from_service(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/read_excel', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
    // return this.http.post<any>('http://localhost:8080/uplaod_excel', data, { headers: this.getAccessToken() })
    // .pipe(map((result: any) => {
    //   return result;
    // }));
   
  }

  public save_query_data(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/save_attribute_query', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }


  public save_spatial_query_data(data:any){
    return this.http.post<any>(environment.baseUrl + '/project/save_spatial_query', data, { headers: this.getAccessToken() })
    .pipe(map((result: any) => {
      return result;
    }));
  }

  public upload_file(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/upload_file', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public upload_file_external(data: any) {
    return this.http.post<any>(environment.externalServiceUrl + '/upload_file', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_file(folder_name: any , file_name: any) {
    return this.http.get<any>(environment.baseUrl + '/project/getfile/' + folder_name + '/' + file_name)
      .pipe(map((result: any) => {
        return result;
    }));
    //return this.http.get(environment.baseUrl + '/project/getfile/' + folder_name + '/' + file_name , { responseType: 'text' });
  }

  public save_operational_layer_list(data: any) {
    return this.http.post<any>(environment.baseUrl + '/project/save_operational_layer_list', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }
  public get_file_coordinate_template() {
    return this.http.get(environment.baseUrl + '/project/getfile/template/Co-Ordinate-Template.xlsx', { responseType: 'blob' });
   }
   
   public get_all_module_master() {
    return this.http.get(environment.baseUrl + '/project/get_all_module_master',{ headers: this.getAccessToken() });
   }

   public get_all_sublayers_corridor(data) {
    return this.http.post<any>(environment.baseUrl + '/project/get_all_sublayers_corridor', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_document_egovernance(folder_name: any , file_name: any) {
    return this.http.get<any>(environment.baseUrl + '/project/getfile/' + folder_name + '/' + file_name, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }


  public get_chart_filter_data(reqData: any) {
    return this.http.post<any>(environment.baseUrl + '/dashboard/get_cargoyard_filter_data', reqData, { headers: this.getAccessToken()})
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_chart_statistics_count_data(reqData: any) {
    return this.http.post<any>(environment.baseUrl + '/dashboard/get_chart_statistics_count', reqData, { headers: this.getAccessToken()})
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_chart_statistics_count_containeryard_data(reqData: any) {
    return this.http.post<any>(environment.baseUrl + '/dashboard/get_chart_statistics_count_containeryard_data', reqData, { headers: this.getAccessToken()})
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_chart_master_data(reqData: any) {
    return this.http.post<any>(environment.baseUrl + '/dashboard/get_chart_master_data', reqData, { headers: this.getAccessToken()})
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_chart_filter_data_for_trend_year(reqData: any) {
    return this.http.post<any>(environment.baseUrl + '/dashboard/get_chart_filter_data_for_trend_year', reqData, { headers: this.getAccessToken()})
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_chart_filter_data_for_financial_year(reqData: any) {
    return this.http.post<any>(environment.baseUrl + '/dashboard/get_chart_filter_data_for_financial_year', reqData, { headers: this.getAccessToken()})
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_search_address_place_data(url:any){
    return this.http.get(url);
  }

  public get_search_address_place_extent(url: any){
    return this.http.get(url);
  }

  public fetchOrthoMonoImage(reqData: any) {
    return this.http.post<any>(environment.baseUrl + '/project/get_satellite_layer', reqData, { headers: this.getAccessToken()})
      .pipe(map((result: any) => {
        return result;
      }));
  } 

  public get_assest_search_layers(data:any) {
    return this.http.post<any>(environment.baseUrl + '/project/get_assest_search_data',data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  
  public get_gis_layer_id_3d_info(data:any) {
    return this.http.post<any>(environment.baseUrl + '/project/get_gis_id_for_3d',data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_gis_tools_status(data:any){
    return this.http.post<any>(environment.baseUrl + '/project/get_tools_status',data, { headers: this.getAccessToken() })
    .pipe(map((result: any) => {
      return result;
    }));
  }

  public getCurrentProjectFeatureServiceUrl(): string {
    const baseServiceUrl = localStorage.getItem('service_url');
    return environment.serviceUrl + baseServiceUrl +'/FeatureServer/';
  }

}
