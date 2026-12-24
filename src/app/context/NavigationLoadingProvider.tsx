import { useNavigation } from 'react-router-dom';
import { NavigationLoadingContext } from '@/app/context/NavigationLoadingContext';
import type { NavigationLoadingProviderProps } from './NavigationLoadingProvider.types';

export function NavigationLoadingProvider({ children }: NavigationLoadingProviderProps) {
  const navigation = useNavigation();
  const isLoading = navigation.state !== 'idle';

  return (
    <NavigationLoadingContext.Provider value={isLoading}>
      {children}
    </NavigationLoadingContext.Provider>
  );
}
