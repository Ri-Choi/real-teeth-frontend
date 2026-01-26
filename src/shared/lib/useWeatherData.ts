import { useQuery } from '@tanstack/react-query';
import { getCurrentWeather, getWeatherForecast } from './api';
import { WeatherData, CurrentWeatherData, ForecastData } from '../../entities/weather/model';
import { WEATHER_STALE_TIME, WEATHER_GC_TIME } from './constants';

interface UseWeatherDataOptions {
  enabled?: boolean;
  queryKeyPrefix?: string;
}

/**
 * 위도/경도를 기반으로 날씨 데이터를 가져오는 공통 훅
 * @param latitude 위도
 * @param longitude 경도
 * @param options 옵션
 * @returns 날씨 데이터, 로딩 상태, 에러
 */
export const useWeatherData = (
  latitude: number | null | undefined,
  longitude: number | null | undefined,
  options: UseWeatherDataOptions = {}
) => {
  const { enabled = true, queryKeyPrefix = 'weather' } = options;

  const { data, isLoading, error } = useQuery<WeatherData>({
    queryKey: [queryKeyPrefix, latitude, longitude],
    queryFn: async () => {
      if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
        throw new Error('Invalid latitude or longitude');
      }

      const [currentResponse, forecastResponse] = await Promise.all([
        getCurrentWeather(latitude, longitude),
        getWeatherForecast(latitude, longitude)
      ]);

      return {
        current: currentResponse.data as CurrentWeatherData,
        forecast: forecastResponse.data as ForecastData
      };
    },
    enabled: enabled && !!latitude && !!longitude && !isNaN(latitude) && !isNaN(longitude),
    staleTime: WEATHER_STALE_TIME,
    gcTime: WEATHER_GC_TIME,
  });

  return { data, isLoading, error };
};
