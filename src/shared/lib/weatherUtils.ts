import { ForecastListItem } from '../../entities/weather/model';


export const calculateMinMaxTemp = (
  forecastList: ForecastListItem[],
  count: number = 8
): { minTemp: number; maxTemp: number } => {
  const forecasts = forecastList.slice(0, count);
  if (forecasts.length === 0) {
    return { minTemp: 0, maxTemp: 0 };
  }
  const minTemp = Math.min(...forecasts.map(f => f.main.temp_min));
  const maxTemp = Math.max(...forecasts.map(f => f.main.temp_max));
  return { minTemp, maxTemp };
};


export const getWeatherIconUrl = (iconCode: string, size: '1x' | '2x' = '2x'): string => {
  const sizeSuffix = size === '2x' ? '@2x' : '';
  return `https://openweathermap.org/img/wn/${iconCode}${sizeSuffix}.png`;
};
