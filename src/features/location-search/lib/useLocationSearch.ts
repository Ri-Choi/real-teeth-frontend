import { useQuery } from '@tanstack/react-query';
import { searchKoreaDistricts } from '../../../shared/lib/korea_districts';
import { District } from '../../../entities/location/model';
import { useEffect, useState } from 'react';

export const useLocationSearch = (searchQuery: string) => {
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500); // 500ms debounce

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  const { data, isLoading, error } = useQuery<District[]>({
    queryKey: ['locationSearch', debouncedSearchQuery],
    queryFn: () => searchKoreaDistricts(debouncedSearchQuery),
    enabled: !!debouncedSearchQuery,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return { data, isLoading, error };
};