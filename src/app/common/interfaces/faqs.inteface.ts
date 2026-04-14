export interface Question {
    title: string;
    details: string;
}

export interface Scheme {
    id:number;
    name: string;
    questions: Question[];
}

export interface Department {
    id:number;
    name: string;
    schemes: Scheme[];
}

export interface DepartmentFaqs {
    departments: Department[];
}
