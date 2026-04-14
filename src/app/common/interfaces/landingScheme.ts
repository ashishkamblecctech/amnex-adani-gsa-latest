export interface FilterItem {
  id: number;
  name: string;
  selected: boolean;
  showMoreOrLess?: boolean;
}

export interface Filter {
  id: string;
  title: string;
  items: FilterItem[];
}

export interface Tags {
  tagid: number;
  name: string;
}

export interface Scheme {
  id: number;
  departmentid: number;
  department: string;
  title: string;
  description: string;
  tags: Tags[];
  category: string;
  categoryid: number;
  image?: string;
  startDate: string;
  endDate?: string;
  status?:string;
  appId?:string;
  launchdate?:string;
}
