import React, { useState } from 'react';
import { useLocationSearch } from '../lib/useLocationSearch';
import { District } from '../../../entities/location/model';
import { getLocationCoordinates } from '../../../shared/lib/korea_districts';

interface LocationSearchInputProps {
  onSelectLocation: (location: District) => void;
}

export const LocationSearchInput: React.FC<LocationSearchInputProps> = ({ onSelectLocation }) => {
  const [query, setQuery] = useState('');
  const { data: searchResults, isLoading } = useLocationSearch(query);

  const handleSelect = async (location: District) => {
    setQuery(''); // 검색창 초기화

    // 실제 좌표 정보 얻기 (실패해도 기본 좌표는 이미 설정되어 있음)
    const coordinates = await getLocationCoordinates(location.name);
    if (coordinates) {
      const locationWithCoords: District = {
        ...location,
        latitude: coordinates.lat,
        longitude: coordinates.lon
      };

      onSelectLocation(locationWithCoords);
    } else {
      // API 호출 실패 시 searchKoreaDistricts에서 설정한 기본 좌표 사용
      console.log('API 좌표 정보를 얻지 못하여 기본 좌표 사용:', location.name, {
        lat: location.latitude,
        lon: location.longitude
      });
      onSelectLocation(location);
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      <input
        type="text"
        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="장소를 검색하세요 (예: 서울특별시, 종로구)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {isLoading && query && (
        <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 shadow-lg">
          <p className="p-2 text-gray-500">검색 중...</p>
        </div>
      )}
      {searchResults && searchResults.length > 0 && query && (
        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 shadow-lg max-h-60 overflow-y-auto">
          {searchResults.map((location) => (
            <li
              key={location.name}
              className="p-2 cursor-pointer hover:bg-gray-100"
              onClick={() => handleSelect(location)}
            >
              {location.sido_name} {location.sigungu_name} {location.eupmyundong_name}
            </li>
          ))}
        </ul>
      )}
      {searchResults && searchResults.length === 0 && query && !isLoading && (
        <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 shadow-lg">
          <p className="p-2 text-gray-500">해당 장소의 정보가 제공되지 않습니다.</p>
        </div>
      )}
    </div>
  );
};