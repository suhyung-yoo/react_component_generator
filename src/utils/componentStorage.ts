import type { GeneratedComponent } from '../types';

const STORAGE_KEY = 'rcg:components';
const MAX_HISTORY = 30;

export function loadStoredComponents(): GeneratedComponent[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as Array<Omit<GeneratedComponent, 'createdAt'> & { createdAt: string }>;
    return parsed.map((c) => ({ ...c, createdAt: new Date(c.createdAt) }));
  } catch {
    return [];
  }
}

export function saveStoredComponents(components: GeneratedComponent[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(components.slice(0, MAX_HISTORY)));
  } catch {
    // 용량 초과 등으로 저장에 실패해도 메모리 상의 상태는 계속 동작해야 하므로 무시한다.
  }
}
