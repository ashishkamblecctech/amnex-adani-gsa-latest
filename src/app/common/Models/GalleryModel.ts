export interface Gallery {
  id: string,
  title: string,
  type: 'photo' | 'video',
  data:Data[],
  selected: boolean
}

export class Data{
    title: string;
    link: string;
    thumbnail?: string;
};
