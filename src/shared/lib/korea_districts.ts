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
  // 하이픈을 공백으로 바꾸고, 시/군/구 단위로 간단하게 검색
  const parsed = parseDistrictString(locationName);
  const searchQuery = parsed.sigungu_name
    ? `${parsed.sido_name} ${parsed.sigungu_name}, KR`
    : `${parsed.sido_name}, KR`;

  console.log('Geocoding search query:', searchQuery);

  try {
    const response = await geocodingApi.get('/direct', {
      params: {
        q: searchQuery,
        limit: 1
      }
    });
    const data = response.data;
    if (data && data.length > 0) {
      console.log('Found coordinates:', { lat: data[0].lat, lon: data[0].lon });
      return {
        lat: data[0].lat,
        lon: data[0].lon
      };
    }
    console.log('No coordinates found for:', searchQuery);
    return null;
  } catch (error) {
    console.error('Error getting coordinates for', searchQuery, ':', error);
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

// 시/군/구 단위 기본 좌표 (더 정확한 위치 지정)
const defaultCoordinates: { [key: string]: { lat: number; lon: number } } = {
  // 서울특별시
  '서울특별시 종로구': { lat: 37.5730, lon: 126.9794 },
  '서울특별시 중구': { lat: 37.5636, lon: 126.9974 },
  '서울특별시 용산구': { lat: 37.5326, lon: 126.9907 },
  '서울특별시 성동구': { lat: 37.5635, lon: 127.0368 },
  '서울특별시 광진구': { lat: 37.5385, lon: 127.0823 },
  '서울특별시 동대문구': { lat: 37.5744, lon: 127.0396 },
  '서울특별시 중랑구': { lat: 37.6066, lon: 127.0927 },
  '서울특별시 성북구': { lat: 37.5894, lon: 127.0167 },
  '서울특별시 강북구': { lat: 37.6396, lon: 127.0257 },
  '서울특별시 도봉구': { lat: 37.6688, lon: 127.0471 },
  '서울특별시 노원구': { lat: 37.6542, lon: 127.0568 },
  '서울특별시 은평구': { lat: 37.6028, lon: 126.9292 },
  '서울특별시 서대문구': { lat: 37.5791, lon: 126.9368 },
  '서울특별시 마포구': { lat: 37.5663, lon: 126.9015 },
  '서울특별시 양천구': { lat: 37.5172, lon: 126.8664 },
  '서울특별시 강서구': { lat: 37.5509, lon: 126.8495 },
  '서울특별시 구로구': { lat: 37.4954, lon: 126.8875 },
  '서울특별시 금천구': { lat: 37.4519, lon: 126.9020 },
  '서울특별시 영등포구': { lat: 37.5264, lon: 126.8964 },
  '서울특별시 동작구': { lat: 37.5124, lon: 126.9393 },
  '서울특별시 관악구': { lat: 37.4784, lon: 126.9516 },
  '서울특별시 서초구': { lat: 37.4837, lon: 127.0324 },
  '서울특별시 강남구': { lat: 37.5172, lon: 127.0473 },
  '서울특별시 송파구': { lat: 37.5145, lon: 127.1058 },
  '서울특별시 강동구': { lat: 37.5301, lon: 127.1238 },

  // 부산광역시
  '부산광역시 중구': { lat: 35.1064, lon: 129.0324 },
  '부산광역시 서구': { lat: 35.0979, lon: 129.0244 },
  '부산광역시 동구': { lat: 35.1294, lon: 129.0453 },
  '부산광역시 영도구': { lat: 35.0912, lon: 129.0683 },
  '부산광역시 부산진구': { lat: 35.1629, lon: 129.0533 },
  '부산광역시 동래구': { lat: 35.2056, lon: 129.0836 },
  '부산광역시 남구': { lat: 35.1366, lon: 129.0844 },
  '부산광역시 북구': { lat: 35.1972, lon: 128.9903 },
  '부산광역시 강서구': { lat: 35.2122, lon: 128.9805 },
  '부산광역시 해운대구': { lat: 35.1631, lon: 129.1636 },
  '부산광역시 사하구': { lat: 35.1046, lon: 128.9747 },
  '부산광역시 금정구': { lat: 35.2431, lon: 129.0921 },
  '부산광역시 연제구': { lat: 35.1763, lon: 129.0798 },
  '부산광역시 수영구': { lat: 35.1458, lon: 129.1131 },
  '부산광역시 사상구': { lat: 35.1527, lon: 128.9912 },
  '부산광역시 기장군': { lat: 35.2445, lon: 129.2220 },

  // 기타 주요 도시
  '대구광역시': { lat: 35.8714, lon: 128.6014 },
  '인천광역시': { lat: 37.4563, lon: 126.7052 },
  '광주광역시': { lat: 35.1595, lon: 126.8526 },
  '대전광역시': { lat: 36.3504, lon: 127.3845 },
  '울산광역시': { lat: 35.5384, lon: 129.3114 },
  '세종특별자치시': { lat: 36.4800, lon: 127.2890 },

  // 도 단위 (시/군/구가 없을 때 사용)
  '서울특별시': { lat: 37.5665, lon: 126.9780 },
  '부산광역시': { lat: 35.1796, lon: 129.0756 },
  '경기도': { lat: 37.4138, lon: 127.5183 },
  '강원도': { lat: 37.8228, lon: 128.1555 },
  '충청북도': { lat: 36.6357, lon: 127.4914 },
  '충청남도': { lat: 36.5184, lon: 126.8000 },
  '전라북도': { lat: 35.7175, lon: 127.1530 },
  '전라남도': { lat: 34.8679, lon: 126.9910 },
  '경상북도': { lat: 36.4919, lon: 128.8889 },
  '경상남도': { lat: 35.4606, lon: 128.2132 },
  '제주특별자치도': { lat: 33.4996, lon: 126.5312 },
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
    .map(districtString => {
      const parsed = parseDistrictString(districtString);

      // 시/도/시군구 조합으로 더 정확한 좌표 찾기
      const sidoSigunguKey = `${parsed.sido_name} ${parsed.sigungu_name || ''}`.trim();
      const defaultCoord = defaultCoordinates[sidoSigunguKey] ||
                          defaultCoordinates[parsed.sido_name] ||
                          { lat: 37.5665, lon: 126.9780 };

      return {
        name: districtString,
        ...parsed,
        latitude: defaultCoord.lat,
        longitude: defaultCoord.lon
      };
    });
};