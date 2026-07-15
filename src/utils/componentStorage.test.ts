import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadStoredComponents, saveStoredComponents } from './componentStorage';
import type { GeneratedComponent } from '../types';

describe('loadStoredComponents', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('저장된 값이 없으면 빈 배열을 반환한다', () => {
    expect(loadStoredComponents()).toEqual([]);
  });

  it('저장한 컴포넌트를 그대로 불러오고 createdAt은 Date 인스턴스다', () => {
    const components: GeneratedComponent[] = [
      { id: '1', prompt: '프로필 카드', code: 'const A = () => null;', createdAt: new Date('2026-01-01T00:00:00.000Z') },
    ];

    saveStoredComponents(components);
    const loaded = loadStoredComponents();

    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('1');
    expect(loaded[0].prompt).toBe('프로필 카드');
    expect(loaded[0].code).toBe('const A = () => null;');
    expect(loaded[0].createdAt).toBeInstanceOf(Date);
    expect(loaded[0].createdAt.toISOString()).toBe('2026-01-01T00:00:00.000Z');
  });

  it('저장 시 배열 앞부분(최신) 기준 최근 30개까지만 유지한다', () => {
    const components: GeneratedComponent[] = Array.from({ length: 35 }, (_, i) => ({
      id: String(i),
      prompt: `프롬프트 ${i}`,
      code: 'x',
      createdAt: new Date(),
    }));

    saveStoredComponents(components);
    const loaded = loadStoredComponents();

    expect(loaded).toHaveLength(30);
    expect(loaded[0].id).toBe('0');
    expect(loaded[29].id).toBe('29');
  });

  it('저장된 값이 손상된 JSON이면 예외 없이 빈 배열을 반환한다', () => {
    localStorage.setItem('rcg:components', '{ this is not valid json');

    expect(loadStoredComponents()).toEqual([]);
  });
});

describe('saveStoredComponents', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('localStorage.setItem이 예외를 던져도 예외를 전파하지 않는다', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(() => saveStoredComponents([])).not.toThrow();

    setItemSpy.mockRestore();
  });
});
