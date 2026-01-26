import { useState, useEffect } from 'react';
import { LocationEntity } from '../../../entities/location/model';
import { BOOKMARK_STORAGE_KEY, MAX_BOOKMARKS } from '../../../shared/lib/constants';

export const useBookmarks = () => {
  const [bookmarks, setBookmarks] = useState<LocationEntity[]>(() => {
    try {
      const storedBookmarks = localStorage.getItem(BOOKMARK_STORAGE_KEY);
      const parsed = storedBookmarks ? JSON.parse(storedBookmarks) : [];

      const filtered = parsed.filter((b: any) =>
        typeof b.latitude === 'number' &&
        typeof b.longitude === 'number' &&
        !isNaN(b.latitude) &&
        !isNaN(b.longitude)
      );

      if (filtered.length !== parsed.length) {
        localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(filtered));
      }

      return filtered;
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

    const exists = bookmarks.some(b => b.name === location.name);

    if (!exists) {
      setBookmarks(prev => [...prev, { ...location, alias: location.name }]);
    }
  };

  const removeBookmark = (name: string) => {
    setBookmarks(prev => prev.filter(b => b.name !== name));
  };

  const updateBookmarkAlias = (name: string, newAlias: string) => {
    setBookmarks(prev =>
      prev.map(b =>
        b.name === name ? { ...b, alias: newAlias } : b
      )
    );
  };

  const isBookmarked = (name: string) => {
    return bookmarks.some(b => b.name === name);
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
