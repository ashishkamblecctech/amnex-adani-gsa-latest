export interface SchemeDetails {
    id: string,
    title: string,
    type: 'details' | 'faqs',
    data: Data[],
    selected: boolean
}

export class Data {
    title: string;
    link: string;
    thumbnail?: string;
};
