import { useGeolocation } from '@uidotdev/usehooks';
import { useWeatherData } from '../../../shared/lib/useWeatherData';

export const useCurrentWeather = () => {
  const geoState = useGeolocation();

  const { data, isLoading, error } = useWeatherData(
    geoState.latitude,
    geoState.longitude,
    {
      enabled: !!geoState.latitude && !!geoState.longitude,
      queryKeyPrefix: 'currentWeather'
    }
  );

  return { 
    data, 
    isLoading: isLoading || geoState.loading, 
    error: error || geoState.error 
  };
};