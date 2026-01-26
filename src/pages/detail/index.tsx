import React from 'react';
import { useParams } from 'react-router-dom';
import { useWeatherData } from '../../shared/lib/useWeatherData';
import { useBookmarks } from '../../features/bookmark/lib/useBookmarks';
import { LoadingSpinner } from '../../shared/ui/LoadingSpinner';
import { ErrorMessage } from '../../shared/ui/ErrorMessage';
import { calculateMinMaxTemp, getWeatherIconUrl } from '../../shared/lib/weatherUtils';
import { HOURLY_FORECAST_COUNT } from '../../shared/lib/constants';

export const DetailPage: React.FC = () => {
  const params = useParams<{ latitude: string; longitude: string; name: string }>();
  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();

  const lat = params.latitude ? parseFloat(params.latitude) : null;
  const lon = params.longitude ? parseFloat(params.longitude) : null;
  const decodedName = params.name ? decodeURIComponent(params.name) : '';

  const isValidCoordinates = lat !== null && lon !== null && !isNaN(lat) && !isNaN(lon);

  const { data, isLoading, error } = useWeatherData(lat, lon, {
    queryKeyPrefix: 'detailWeather',
    enabled: isValidCoordinates
  });

  if (!isValidCoordinates) {
    return (
      <ErrorMessage
        message="잘못된 위치 정보입니다"
        description="URL을 확인해주세요."
      />
    );
  }

  const handleBookmarkToggle = () => {
    if (isBookmarked(decodedName)) {
      removeBookmark(decodedName);
    } else {
      addBookmark({
        name: decodedName,
        latitude: lat!,
        longitude: lon!,
      });
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="상세 날씨 정보를 불러오는 중..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        message="날씨 정보를 가져오는 데 실패했습니다"
        description={error.message}
      />
    );
  }

  if (!data) {
    return <div className="text-center p-4">상세 날씨 정보가 없습니다.</div>;
  }

  const current = data.current;
  const forecastList = data.forecast.list;

  const { minTemp, maxTemp } = calculateMinMaxTemp(forecastList, HOURLY_FORECAST_COUNT);

  return (
    <div className="container mx-auto p-4 space-y-8">
      <h1 className="text-4xl font-extrabold text-center text-gray-800 mb-8">{decodedName}의 상세 날씨</h1>

      <section className="bg-white shadow-lg rounded-lg p-4 text-center relative">
        <div className="absolute top-4 right-4">
          <button
            onClick={handleBookmarkToggle}
            className="text-2xl hover:scale-110 transition-transform"
            title={isBookmarked(decodedName) ? "즐겨찾기에서 제거" : "즐겨찾기에 추가"}
          >
            {isBookmarked(decodedName) ? "⭐" : "☆"}
          </button>
        </div>
        <h2 className="text-2xl font-bold mb-2">현재 날씨</h2>
        <div className="flex items-center justify-center mb-2">
          <img
            src={getWeatherIconUrl(current.weather[0].icon, '2x')}
            alt={current.weather[0].description}
            className="w-20 h-20"
          />
          <p className="text-6xl font-bold">{Math.round(current.main.temp)}°C</p>
        </div>
        <p className="text-2xl capitalize mb-2">{current.weather[0].description}</p>
        <div className="flex justify-center space-x-4 text-xl">
          <p>최저: {Math.round(minTemp)}°C</p>
          <p>최고: {Math.round(maxTemp)}°C</p>
        </div>
      </section>

      <section className="bg-white shadow-lg rounded-lg p-4">
        <h3 className="text-xl font-semibold mb-4">시간대별 기온</h3>
        <div className="flex overflow-x-auto space-x-4 p-2 justify-center">
          {forecastList.slice(0, HOURLY_FORECAST_COUNT).map((item, index) => (
            <div key={index} className="flex-shrink-0 text-center w-20">
              <p className="text-sm">{new Date(item.dt * 1000).getHours()}시</p>
              <img
                src={getWeatherIconUrl(item.weather[0].icon, '1x')}
                alt={item.weather[0].description}
                className="w-10 h-10 mx-auto"
              />
              <p className="font-semibold">{Math.round(item.main.temp)}°C</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white shadow-lg rounded-lg p-4">
        <h3 className="text-xl font-semibold mb-4">5일 예보</h3>
        <div className="space-y-4">
          {Array.from({ length: 5 }, (_, dayIndex) => {
            const dayForecasts = forecastList.filter(item => {
              const itemDate = new Date(item.dt * 1000);
              const targetDate = new Date();
              targetDate.setDate(targetDate.getDate() + dayIndex + 1);
              return itemDate.toDateString() === targetDate.toDateString();
            });

            if (dayForecasts.length === 0) return null;

            const minTemp = Math.min(...dayForecasts.map(f => f.main.temp_min));
            const maxTemp = Math.max(...dayForecasts.map(f => f.main.temp_max));
            const weather = dayForecasts[Math.floor(dayForecasts.length / 2)].weather[0];

            return (
              <div key={dayIndex} className="flex items-center justify-between border-b pb-2 last:border-b-0">
                <p className="w-1/4">
                  {new Date(dayForecasts[0].dt * 1000).toLocaleDateString('ko-KR', { weekday: 'short' })}
                </p>
                <img
                  src={getWeatherIconUrl(weather.icon, '1x')}
                  alt={weather.description}
                  className="w-12 h-12"
                />
                <p className="w-1/4 text-center capitalize">{weather.description}</p>
                <p className="w-1/4 text-right">
                  <span className="text-blue-500">{Math.round(minTemp)}°C</span> / <span className="text-red-500">{Math.round(maxTemp)}°C</span>
                </p>
              </div>
            );
          }).filter(Boolean)}
        </div>
      </section>
    </div>
  );
};
