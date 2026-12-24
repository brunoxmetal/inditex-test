import { useContext } from 'react';
import { NavigationLoadingContext } from '@/app/context/NavigationLoadingContext';

export function useNavigationLoading(): boolean {
  const isLoading = useContext(NavigationLoadingContext);

  if (isLoading === null) {
    throw new Error('useNavigationLoading must be used within a NavigationLoadingProvider');
  }

  return isLoading;
}
