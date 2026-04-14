export interface UserMenual {
  id: string;
  title: string;
  type: 'user-manual' | 'video-demonstration'; // Define other types if needed
  data: UserMenualItem[];
  selected: boolean;
}
export interface UserMenualItem {
  sr?: number;
  title: string;
  thumbnail?: string;
  link: string;
}
