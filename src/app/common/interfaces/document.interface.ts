export interface UploadedFile {
    title: string;
    icon: string;
    filename: string;
  }
  
  export interface Section {
    title: string;
    fetchText: string;
    uploaded: UploadedFile | null;
  }
  
  export interface DocumentItem {
    type: 'document';
    sections: Section[];
  }
  
  export type DocumentDataItem = DocumentItem;
  