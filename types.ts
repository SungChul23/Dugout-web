export interface Team {
  id: string;
  name: string;
  koreanName?: string;
  code: string;
  rank: number;
  winRate: number;
  gamesBehind: number;
  color: string;
  ticketUrl?: string;
}

export interface Feature {
  id: string;
  category: string;
  title: string;
  description: string;
}
