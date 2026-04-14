export interface DetialStructure {
  mode: number;
  id: number;
  citizenid:string;
  jsonData?:any;
}

export interface CitizenData {
  mode: number;
  citizenid: string;
  data: string;
  keyValue: string;
  remarksValue: string;
}
