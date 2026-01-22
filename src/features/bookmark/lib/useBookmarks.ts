import { useState, useEffect } from 'react';
import { LocationEntity } from '../../../entities/location/model';

const BOOKMARK_STORAGE_KEY = 'weather_app_bookmarks';
const MAX_BOOKMARKS = 6;

export const useBookmarks = () => {
  const [bookmarks, setBookmarks] = useState<LocationEntity[]>(() => {
    try {
      const storedBookmarks = localStorage.getItem(BOOKMARK_STORAGE_KEY);
      return storedBookmarks ? JSON.parse(storedBookmarks) : [];
    } catch (error) {
      console.error('Failed to parse bookmarks from localStorage', error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch (error) {
      console.error('Failed to save bookmarks to localStorage', error);
    }
  }, [bookmarks]);

  const addBookmark = (location: LocationEntity) => {
    if (bookmarks.length >= MAX_BOOKMARKS) {
      alert('즐겨찾기는 최대 6개까지 추가할 수 있습니다.');
      return;
    }
    if (!bookmarks.some(b => b.latitude === location.latitude && b.longitude === location.longitude)) {
      setBookmarks(prev => [...prev, { ...location, alias: location.name }]);
    }
  };

  const removeBookmark = (latitude: number, longitude: number) => {
    setBookmarks(prev => prev.filter(b => !(b.latitude === latitude && b.longitude === longitude)));
  };

  const updateBookmarkAlias = (latitude: number, longitude: number, newAlias: string) => {
    setBookmarks(prev =>
      prev.map(b =>
        (b.latitude === latitude && b.longitude === longitude)
          ? { ...b, alias: newAlias }
          : b
      )
    );
  };

  const isBookmarked = (latitude: number, longitude: number) => {
    return bookmarks.some(b => b.latitude === latitude && b.longitude === longitude);
  };

  return {
    bookmarks,
    addBookmark,
    removeBookmark,
    updateBookmarkAlias,
    isBookmarked,
    maxBookmarksReached: bookmarks.length >= MAX_BOOKMARKS,
  };
};
