import React, { useState } from 'react';
import { useBookmarks } from '../lib/useBookmarks';
import { LocationEntity } from '../../../entities/location/model';
import { useQuery } from '@tanstack/react-query';
import { getCurrentWeather, getWeatherForecast } from '../../../shared/lib/api';
import { WeatherData, CurrentWeatherData, ForecastData } from '../../../entities/weather/model';
import { Link } from 'react-router-dom';

interface BookmarkCardProps {
  location: LocationEntity;
  onRemove: (name: string) => void;
  onUpdateAlias: (name: string, newAlias: string) => void;
}

const BookmarkCard: React.FC<BookmarkCardProps> = ({ location, onRemove, onUpdateAlias }) => {
  const [isEditingAlias, setIsEditingAlias] = useState(false);
  const [newAlias, setNewAlias] = useState(location.alias || location.name);

  const { data: weatherData, isLoading, error } = useQuery<WeatherData>({
    queryKey: ['bookmarkWeather', location.latitude, location.longitude],
    queryFn: async () => {
      const [currentResponse, forecastResponse] = await Promise.all([
        getCurrentWeather(location.latitude, location.longitude),
        getWeatherForecast(location.latitude, location.longitude)
      ]);

      return {
        current: currentResponse.data as CurrentWeatherData,
        forecast: forecastResponse.data as ForecastData
      };
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const handleAliasSave = () => {
    onUpdateAlias(location.name, newAlias);
    setIsEditingAlias(false);
  };

  return (
    <div className="bg-white shadow-lg rounded-lg p-4 flex flex-col justify-between h-48 sm:h-52 md:h-56">
      <div className="flex justify-between items-center mb-2">
        {isEditingAlias ? (
          <input
            type="text"
            value={newAlias}
            onChange={(e) => setNewAlias(e.target.value)}
            onBlur={handleAliasSave}
            onKeyDown={(e) => e.key === 'Enter' && handleAliasSave()}
            className="text-xl font-bold border-b border-gray-300 focus:outline-none bg-transparent px-0 py-0 h-auto"
            style={{ minWidth: 0, width: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
          />
        ) : (
          <h3 className="text-xl font-bold cursor-pointer" onClick={() => setIsEditingAlias(true)}>
            {location.alias}
          </h3>
        )}
        <button onClick={() => onRemove(location.name)} className="text-red-500 hover:text-red-700">
          삭제
        </button>
      </div>
      <Link to={`/detail/${location.latitude}/${location.longitude}/${encodeURIComponent(location.name)}`} className="flex-grow flex flex-col justify-center items-center">
        {isLoading && <p>날씨 로딩 중...</p>}
        {error && <p className="text-red-500">날씨 불러오기 실패</p>}
        {weatherData && (
          <>
            <div className="flex items-center">
              <img
                src={`http://openweathermap.org/img/wn/${weatherData.current.weather[0].icon}.png`}
                alt={weatherData.current.weather[0].description}
                className="w-12 h-12"
              />
              <p className="text-4xl font-bold">{Math.round(weatherData.current.main.temp)}°C</p>
            </div>
            <div className="flex justify-center space-x-2 text-md mt-1">
              <p>최저: {Math.round(Math.min(...weatherData.forecast.list.slice(0, 8).map(f => f.main.temp_min)))}°C</p>
              <p>최고: {Math.round(Math.max(...weatherData.forecast.list.slice(0, 8).map(f => f.main.temp_max)))}°C</p>
            </div>
          </>
        )}
      </Link>
    </div>
  );
};

export const BookmarkList: React.FC = () => {
  const { bookmarks, removeBookmark, updateBookmarkAlias } = useBookmarks();

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">즐겨찾기</h2>
      {bookmarks.length === 0 ? (
        <p className="text-gray-500">아직 즐겨찾는 장소가 없습니다.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {bookmarks.map((bookmark) => (
            <BookmarkCard
              key={bookmark.name}
              location={bookmark}
              onRemove={removeBookmark}
              onUpdateAlias={updateBookmarkAlias}
            />
          ))}
        </div>
      )}
    </div>
  );
};
