'use client';

import { useSyncExternalStore } from 'react';
import { TRIPOD_GRADES, type TripodGrade } from '../model/constants';

const STORAGE_KEY = 'tripod-grade';
const DEFAULT_GRADE: TripodGrade = 'Max';

// 같은 탭 내 여러 컴포넌트(현황판·신호 이력)가 등급을 공유하도록 모듈 레벨 구독자 관리
const listeners = new Set<() => void>();

const isGrade = (v: string | null): v is TripodGrade => TRIPOD_GRADES.some((g) => g === v);

const readGrade = (): TripodGrade => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return isGrade(saved) ? saved : DEFAULT_GRADE;
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  window.addEventListener('storage', onChange); // 다른 탭 동기화
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
};

/** 선택한 등급(Max/Core/Base) — localStorage에 저장. 판정은 동일하고 보유 종목만 달라진다 */
export const useTripodGrade = () => {
  const grade = useSyncExternalStore(subscribe, readGrade, () => DEFAULT_GRADE);

  const setGrade = (next: TripodGrade) => {
    localStorage.setItem(STORAGE_KEY, next);
    listeners.forEach((l) => l());
  };

  return [grade, setGrade] as const;
};
