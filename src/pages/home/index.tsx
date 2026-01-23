import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CurrentWeatherDisplay } from '../../features/current-weather/ui/CurrentWeatherDisplay';
import { LocationSearchInput } from '../../features/location-search/ui/LocationSearchInput';
import { BookmarkList } from '../../features/bookmark/ui/BookmarkList';
import { District } from '../../entities/location/model';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const handleSelectLocation = (location: District) => {
    // 검색 결과를 클릭하면 detail 페이지로 이동
    const locationName = `${location.sido_name} ${location.sigungu_name || ''} ${location.eupmyundong_name || ''}`.trim();
    navigate(`/detail/${location.latitude}/${location.longitude}/${encodeURIComponent(locationName)}`);
  };

  return (
    <div className="container mx-auto p-4 space-y-8">
      <h1 className="text-4xl font-extrabold text-center text-gray-800 mb-8">날씨 앱</h1>

      {/* 현재 위치 날씨 */}
      <section>
        <CurrentWeatherDisplay />
      </section>

      {/* 장소 검색 */}
      <section>
        <h2 className="text-2xl font-bold text-gray-700 mb-4 text-center">장소 검색</h2>
        <LocationSearchInput onSelectLocation={handleSelectLocation} />
      </section>

      {/* 즐겨찾기 목록 */}
      <section>
        <BookmarkList />
      </section>
    </div>
  );
};
