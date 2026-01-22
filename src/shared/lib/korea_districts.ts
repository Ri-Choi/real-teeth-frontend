import { District } from '../../entities/location/model';
import { geocodingApi } from './api';

let koreaDistrictsData: string[] | null = null;

export const loadKoreaDistricts = async (): Promise<string[]> => {
  if (koreaDistrictsData) {
    return koreaDistrictsData;
  }
  try {
    const response = await fetch('/korea_districts.json');
    if (!response.ok) {
      throw new Error(`Failed to load korea_districts.json: ${response.statusText}`);
    }
    koreaDistrictsData = await response.json() as string[];
    return koreaDistrictsData;
  } catch (error) {
    console.error('Error loading korea_districts.json:', error);
    return [];
  }
};

// OpenWeatherMap Geocoding API를 사용하여 좌표 정보 얻기
export const getLocationCoordinates = async (locationName: string): Promise<{ lat: number; lon: number } | null> => {
  console.log("locationName", locationName);

  // 하이픈을 공백으로 바꾸고, 한국으로 지정
  const searchQuery = `${locationName.replace(/-/g, ' ')}, South Korea`;

  console.log("searchQuery", searchQuery); // 예: "서울특별시 종로구 청운동, South Korea"

  try {
    const response = await geocodingApi.get('/direct', {
      params: {
        q: searchQuery,
        limit: 1
      }
    });
    const data = response.data;
    if (data && data.length > 0) {
      return {
        lat: data[0].lat,
        lon: data[0].lon
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting coordinates:', error);
    return null;
  }
};

// 문자열을 파싱해서 District 객체로 변환
const parseDistrictString = (districtString: string): { sido_name: string; sigungu_name?: string; eupmyundong_name?: string } => {
  const parts = districtString.split('-');
  return {
    sido_name: parts[0],
    sigungu_name: parts.length > 1 ? parts[1] : undefined,
    eupmyundong_name: parts.length > 2 ? parts[2] : undefined
  };
};

export const searchKoreaDistricts = async (query: string): Promise<District[]> => {
  const data = await loadKoreaDistricts();

  if (!query) {
    return [];
  }
  const lowerCaseQuery = query.toLowerCase();
  return data
    .filter(districtString => districtString.toLowerCase().includes(lowerCaseQuery))
    .slice(0, 10) // 최대 10개의 결과만 반환
    .map(districtString => ({
      name: districtString,
      ...parseDistrictString(districtString),
      latitude: 0, // 임시 값, 실제로는 getLocationCoordinates로 얻음
      longitude: 0  // 임시 값, 실제로는 getLocationCoordinates로 얻음
    }));
};