import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { Observable, of , forkJoin } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class KhavdaPlanService {
  private token: string | null = null;
  constructor(private http: HttpClient) {
  }
  private getCurrentProjectServiceUrl(): string {
    const baseServiceUrl = localStorage.getItem('service_url');
    return environment.serviceUrl + baseServiceUrl + '/MapServer/';
  }

  getAccessToken() {
    this.token = localStorage.getItem("token");
    return new HttpHeaders().set("Authorization", this.token);
  }

  // ✅ GIS ID ↔ Connection ID 3D to 2D Mapping
  public connectionMap3DTo2D: { gis_id: number; connection_id: string, LayerName: string }[] = [
    { gis_id: 35, connection_id: "KP_SLR_CR", LayerName: "Cleaning Robots" },
    { gis_id: 39, connection_id: "KP_SLR_RDS", LayerName: "Robot Docking Station" },
    { gis_id: 28, connection_id: "KP_E_IDT", LayerName: "Invert Duty Transformer (IDT)" },
    { gis_id: 23, connection_id: "KP_E_Inv", LayerName: "String Inverters" },
    { gis_id: 0, connection_id: "KP_SLR_Str", LayerName: "Solar Module Strings" },
    { gis_id: 41, connection_id: "KP_SLR_PF", LayerName: "Pile Foundations" },
    { gis_id: 37, connection_id: "KP_SLR__RB", LayerName: "Robot Bridges" },
    { gis_id: 38, connection_id: "KP_SLR_RDSP", LayerName: "Robot Docking Station Pile" },
    { gis_id: 36, connection_id: "KP_SLR_RS", LayerName: "Robot Return Station" },
    { gis_id: 42, connection_id: "KP_SLR_SMT", LayerName: "Solar Module Tracker" },
    { gis_id: 29, connection_id: "KP_E_Sw", LayerName: "Switchyard" },
    { gis_id: 18, connection_id: "KP_E_Tr", LayerName: "Transformers" },
    { gis_id: 2, connection_id: "KP_Wind_WTG", LayerName: "Wind Turbine Generator (WTG)" },
    { gis_id: 12, connection_id: "KP_E_MW", LayerName: "Messenger Wires" },
    { gis_id: 24, connection_id: "KP_E_TP_DCT", LayerName: "Electric Trenches" },
    { gis_id: 43, connection_id: "KP_ROW", LayerName: "Right of Way" },
    { gis_id: 4, connection_id: "KP_TC_MT", LayerName: "Mobile Towers" },
    { gis_id: 17, connection_id: "KP_SW_OD", LayerName: "Open Drains" },
    { gis_id: 21, connection_id: "KP_AM_Ls", LayerName: "Landscape" },
    { gis_id: 6, connection_id: "KP_AM_PB", LayerName: "Plant Buildings" },
    { gis_id: 32, connection_id: "KP_AM_RP", LayerName: "Roads & Pathways" },
    { gis_id: 25, connection_id: "KP_E_TP_HP", LayerName: "Hume Pipes" },
    { gis_id: 26, connection_id: "KP_E_TP_HDPE", LayerName: "HDPE Pipes" }
  ];

 getLayerAttributes(queryUrl: string, params?: HttpParams, offset: number = 0, buffer: any[] = []): Observable<any[]> {

  const updatedParams = params
    ?.set("resultOffset", offset)
    ?.set("resultRecordCount", 2000); // Fetch 2000 per request (ArcGIS max)

  return this.http.get<any>(this.getCurrentProjectServiceUrl() + queryUrl, { params: updatedParams })
    .pipe(
      switchMap((result: any) => {
        const current = result.features || [];
        const merged = [...buffer, ...current];

        // If fewer than 2000 features returned → THIS IS THE LAST PAGE
        if (current.length < 2000) {
          return of(merged);
        }

        // Otherwise fetch next page recursively
        return this.getLayerAttributes(queryUrl, params, offset + 2000, merged);
      })
    );
}
//Helper function — Extract number from string
extractNumber(str: string): number {
  const match = str.match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}
  //Helper function — Prefix-based match (case-insensitive)
  getGisIdByConnectionId(connectionId: string) {
    if (!connectionId) return null;
    const idLower = connectionId.toLowerCase();
    const found = this.connectionMap3DTo2D.find(item =>
      idLower.startsWith(item.connection_id.toLowerCase())
    );
    return found ? found.gis_id : null;
  }
  //Help function -Get Layer Name using gis id 
  getLayerNameByGisId(gisId: number): string | null {
    if (gisId === null || gisId === undefined) return null;

    const found = this.connectionMap3DTo2D.find(item => item.gis_id === gisId);
    return found ? found.LayerName : null;
  }

}