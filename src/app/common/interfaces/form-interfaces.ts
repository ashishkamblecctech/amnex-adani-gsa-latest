export interface Field {
    label: string;
    formControlName: string;
    type: string;
    validators?: string[];
    value: any;
    dependency?: string,
    api: string,
    dataList?: {
        id: string,
        name: string
    }[]
}

export interface FormDataStructure {
    name: string;
    formGroupName: string;
    fields: Field[];
    selected: boolean;
}

export interface FieldType {
    id: number;
    label: string;
    type: string;
    icon: string;
}