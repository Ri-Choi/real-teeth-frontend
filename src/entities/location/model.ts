export interface District {
  name: string;
  sido_name: string;
  sigungu_name?: string;
  eupmyundong_name?: string;
  latitude: number;
  longitude: number;
}

export interface LocationEntity {
  name: string;
  latitude: number;
  longitude: number;
  alias?: string;
}