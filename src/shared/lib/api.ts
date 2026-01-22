import axios from 'axios';

const OPEN_WEATHER_MAP_API_KEY = 'e8378c5909a12cc990ccdb62e127406b';
const OPEN_WEATHER_MAP_BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const openWeatherMapApi = axios.create({
  baseURL: OPEN_WEATHER_MAP_BASE_URL,
  params: {
    appid: OPEN_WEATHER_MAP_API_KEY,
    units: 'metric', // 섭씨 온도로 설정
    lang: 'kr', // 한국어 설정
  },
});

// Geocoding API용 별도 인스턴스
export const geocodingApi = axios.create({
  baseURL: 'https://api.openweathermap.org/geo/1.0',
  params: {
    appid: OPEN_WEATHER_MAP_API_KEY,
  },
});

// One Call API 대신 Current Weather와 Forecast API를 사용
export const getCurrentWeather = (lat: number, lon: number) => {
  return openWeatherMapApi.get('/weather', {
    params: { lat, lon }
  });
};

export const getWeatherForecast = (lat: number, lon: number) => {
  return openWeatherMapApi.get('/forecast', {
    params: { lat, lon }
  });
};
