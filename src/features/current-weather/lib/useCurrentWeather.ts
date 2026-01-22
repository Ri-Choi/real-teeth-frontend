import { useQuery } from '@tanstack/react-query';
import { getCurrentWeather, getWeatherForecast } from '../../../shared/lib/api';
import { WeatherData, CurrentWeatherData, ForecastData } from '../../../entities/weather/model';
import { useGeolocation } from '@uidotdev/usehooks';

export const useCurrentWeather = () => {
  const geoState = useGeolocation();

  const { data, isLoading, error } = useQuery<WeatherData>({
    queryKey: ['currentWeather', geoState.latitude, geoState.longitude],
    queryFn: async () => {
      if (!geoState.latitude || !geoState.longitude) {
        throw new Error('Geolocation not available');
      }

      // 동시에 두 개의 API 호출
      const [currentResponse, forecastResponse] = await Promise.all([
        getCurrentWeather(geoState.latitude, geoState.longitude),
        getWeatherForecast(geoState.latitude, geoState.longitude)
      ]);

      return {
        current: currentResponse.data as CurrentWeatherData,
        forecast: forecastResponse.data as ForecastData
      };
    },
    enabled: !!geoState.latitude && !!geoState.longitude, // 위도와 경도가 있을 때만 쿼리 실행
    staleTime: 5 * 60 * 1000, // 5분 동안 데이터 유효
    gcTime: 10 * 60 * 1000, // 10분 동안 캐시 유지
  });

  return { data, isLoading: isLoading || geoState.loading, error: error || geoState.error };
};