import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useComponentGenerator } from './useComponentGenerator';
import * as storage from '../utils/componentStorage';
import type { GeneratedComponent } from '../types';

vi.mock('../utils/componentStorage');

const seed: GeneratedComponent[] = [
  { id: '1', prompt: '저장된 프롬프트', code: 'const A = () => null;', createdAt: new Date('2026-01-01T00:00:00.000Z') },
];

describe('useComponentGenerator 영속성', () => {
  beforeEach(() => {
    vi.mocked(storage.loadStoredComponents).mockReturnValue(seed);
    vi.mocked(storage.saveStoredComponents).mockImplementation(() => {});
  });

  it('마운트 시 loadStoredComponents가 반환한 값으로 초기 상태를 설정한다', () => {
    const { result } = renderHook(() => useComponentGenerator());

    expect(result.current.components).toEqual(seed);
  });

  it('clearAll 호출 후 saveStoredComponents가 빈 배열로 호출된다', () => {
    const { result } = renderHook(() => useComponentGenerator());

    act(() => {
      result.current.clearAll();
    });

    expect(storage.saveStoredComponents).toHaveBeenCalledWith([]);
  });

  it('removeComponent 호출 후 해당 항목이 제외된 배열로 저장된다', () => {
    const { result } = renderHook(() => useComponentGenerator());

    act(() => {
      result.current.removeComponent('1');
    });

    expect(storage.saveStoredComponents).toHaveBeenCalledWith([]);
    expect(result.current.components).toEqual([]);
  });
});
