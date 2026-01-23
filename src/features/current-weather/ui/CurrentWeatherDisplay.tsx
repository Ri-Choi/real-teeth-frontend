import React from 'react';
import { useCurrentWeather } from '../lib/useCurrentWeather';

export const CurrentWeatherDisplay: React.FC = () => {
  const { data, isLoading, error } = useCurrentWeather();

  if (isLoading) {
    return <div className="text-center p-4">현재 위치 날씨 정보를 불러오는 중...</div>;
  }

  if (error) {
    return (
      <div className="text-center p-4 text-red-500">
        날씨 정보를 가져오는 데 실패했습니다: {error.message}
        <p>위치 권한을 허용했는지 확인해주세요.</p>
      </div>
    );
  }

  if (!data) {
    return <div className="text-center p-4">날씨 정보가 없습니다.</div>;
  }

  const current = data.current;
  const forecastList = data.forecast.list;

  // 오늘의 최저/최고 기온 계산 (다음 24시간 데이터에서)
  const todayForecasts = forecastList.slice(0, 8); // 다음 24시간 (3시간 간격 × 8)
  const minTemp = Math.min(...todayForecasts.map(f => f.main.temp_min));
  const maxTemp = Math.max(...todayForecasts.map(f => f.main.temp_max));

  return (
    <div className="p-4 bg-white shadow-lg rounded-lg text-center">
      <h2 className="text-2xl font-bold mb-2">현재 날씨</h2>
      <p className="text-lg mb-1">
        <span className="font-semibold">위치:</span> {current.name}
      </p>
      <div className="flex items-center justify-center mb-2">
        <img
          src={`http://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png`}
          alt={current.weather[0].description}
          className="w-16 h-16"
        />
        <p className="text-5xl font-bold">{Math.round(current.main.temp)}°C</p>
      </div>
      <p className="text-xl capitalize mb-2">{current.weather[0].description}</p>
      <div className="flex justify-center space-x-4 text-lg">
        <p>최저: {Math.round(minTemp)}°C</p>
        <p>최고: {Math.round(maxTemp)}°C</p>
      </div>
      <h3 className="text-xl font-semibold mt-4 mb-2">시간대별 기온</h3>
      <div className="flex overflow-x-auto space-x-4 p-2 justify-center">
        {forecastList.slice(0, 8).map((item, index) => (
          <div key={index} className="flex-shrink-0 text-center">
            <p>{new Date(item.dt * 1000).getHours()}시</p>
            <img
              src={`http://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
              alt={item.weather[0].description}
              className="w-10 h-10 mx-auto"
            />
            <p>{Math.round(item.main.temp)}°C</p>
          </div>
        ))}
      </div>
    </div>
  );
};