import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getCurrentWeather, getWeatherForecast } from '../../shared/lib/api';
import { WeatherData, CurrentWeatherData, ForecastData } from '../../entities/weather/model';
import { useBookmarks } from '../../features/bookmark/lib/useBookmarks';

export const DetailPage: React.FC = () => {
  const { latitude, longitude, name } = useParams<{ latitude: string; longitude: string; name: string }>();
  const navigate = useNavigate();
  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();

  const lat = parseFloat(latitude || '0');
  const lon = parseFloat(longitude || '0');
  const decodedName = decodeURIComponent(name || '');

  const handleBookmarkToggle = () => {
    if (isBookmarked(decodedName)) {
      removeBookmark(decodedName);
    } else {
      addBookmark({
        name: decodedName,
        latitude: lat,
        longitude: lon,
      });
    }
  };

  const { data, isLoading, error } = useQuery<WeatherData>({
    queryKey: ['detailWeather', lat, lon],
    queryFn: async () => {
      if (isNaN(lat) || isNaN(lon)) {
        throw new Error('Invalid latitude or longitude');
      }

      // 동시에 두 개의 API 호출
      const [currentResponse, forecastResponse] = await Promise.all([
        getCurrentWeather(lat, lon),
        getWeatherForecast(lat, lon)
      ]);

      return {
        current: currentResponse.data as CurrentWeatherData,
        forecast: forecastResponse.data as ForecastData
      };
    },
    enabled: !isNaN(lat) && !isNaN(lon),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  if (isLoading) {
    return <div className="text-center p-4">상세 날씨 정보를 불러오는 중...</div>;
  }

  if (error) {
    return (
      <div className="text-center p-4 text-red-500">
        날씨 정보를 가져오는 데 실패했습니다: {error.message}
      </div>
    );
  }

  if (!data) {
    return <div className="text-center p-4">상세 날씨 정보가 없습니다.</div>;
  }

  const current = data.current;
  const forecastList = data.forecast.list;

  // 오늘의 최저/최고 기온 계산
  const todayForecasts = forecastList.slice(0, 8);
  const minTemp = Math.min(...todayForecasts.map(f => f.main.temp_min));
  const maxTemp = Math.max(...todayForecasts.map(f => f.main.temp_max));

  return (
    <div className="container mx-auto p-4 space-y-8">
      <button onClick={() => navigate(-1)} className="mb-4 p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
        뒤로 가기
      </button>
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
            src={`http://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png`}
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

      {/* 시간대별 기온 */}
      <section className="bg-white shadow-lg rounded-lg p-4">
        <h3 className="text-xl font-semibold mb-4">시간대별 기온</h3>
        <div className="flex overflow-x-auto space-x-4 p-2">
          {forecastList.slice(0, 8).map((item, index) => (
            <div key={index} className="flex-shrink-0 text-center w-20">
              <p className="text-sm">{new Date(item.dt * 1000).getHours()}시</p>
              <img
                src={`http://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                alt={item.weather[0].description}
                className="w-10 h-10 mx-auto"
              />
              <p className="font-semibold">{Math.round(item.main.temp)}°C</p>
            </div>
          ))}
        </div>
      </section>

      {/* 일별 예보 */}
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
            const weather = dayForecasts[Math.floor(dayForecasts.length / 2)].weather[0]; // 중간 시간대의 날씨 사용

            return (
              <div key={dayIndex} className="flex items-center justify-between border-b pb-2 last:border-b-0">
                <p className="w-1/4">
                  {new Date(dayForecasts[0].dt * 1000).toLocaleDateString('ko-KR', { weekday: 'short' })}
                </p>
                <img
                  src={`http://openweathermap.org/img/wn/${weather.icon}.png`}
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
