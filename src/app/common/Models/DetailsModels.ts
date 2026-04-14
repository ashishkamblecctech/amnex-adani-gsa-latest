export interface fields {
  id: string;
  title: string;
  data: any;
  remark:string;
  type: string;
  dataType?: string;
  dependOn?: string;
  correct: boolean;
  authorizedBy: string;
  updatedData: string;
  action1:string,
  status :string,
  department_url:string
}
export interface groupData {
  id: string;
  title: string;
  fields: fields[];
}
export interface DetailsData {
  id: string;
  title: string;
  groupData?: groupData[];
}
export interface ListItem {
  id: string;
  name: string;
  relatedId?: string;
}
