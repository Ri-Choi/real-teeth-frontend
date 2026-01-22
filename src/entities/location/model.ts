export interface District {
  name: string; // 전체 이름 (예: "서울특별시-종로구-청운동")
  sido_name: string; // 시/도 이름
  sigungu_name?: string; // 시/군/구 이름
  eupmyundong_name?: string; // 읍/면/동 이름
  latitude: number;
  longitude: number;
}

export interface LocationEntity {
  name: string;
  latitude: number;
  longitude: number;
  alias?: string; // 즐겨찾기 별칭
}