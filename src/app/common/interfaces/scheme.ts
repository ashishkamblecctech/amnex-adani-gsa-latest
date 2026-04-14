import { Scheme } from './landingScheme';

export interface SchemeData{
    id: string;
    title: string;
    type: 'suggested' | 'department';
    data: Scheme[];
    selected: boolean
}

// export class Data {
//     title: string;
//     department: string;
//     description: string;
//     tags: string[];
//     link: string;
//     status?: string;
//     image?: string;
// };
