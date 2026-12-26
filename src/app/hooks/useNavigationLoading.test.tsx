import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useNavigationLoading } from '@/app/hooks/useNavigationLoading';

describe('useNavigationLoading', () => {
  it('throws when used outside a NavigationLoadingProvider', () => {
    expect(() => renderHook(() => useNavigationLoading())).toThrow(
      'useNavigationLoading must be used within a NavigationLoadingProvider',
    );
  });
});
