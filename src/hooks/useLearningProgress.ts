import { useState, useEffect } from 'react';
import type { LearningState } from '../types/cfop';
import {
  getStoredLearningMap,
  saveCaseLearningState,
  LEARNING_UPDATED_EVENT,
} from '../utils/storage';

export function getCaseStorageKey(caseId: string): string {
  return `multi-${caseId}`;
}

export function useLearningProgress() {
  const [learningMap, setLearningMap] = useState<Record<string, LearningState>>(() =>
    getStoredLearningMap()
  );

  useEffect(() => {
    const onCustomUpdate = () => setLearningMap({ ...getStoredLearningMap() });
    const onStorageUpdate = () => setLearningMap({ ...getStoredLearningMap() });

    window.addEventListener(LEARNING_UPDATED_EVENT, onCustomUpdate);
    window.addEventListener('storage', onStorageUpdate);
    return () => {
      window.removeEventListener(LEARNING_UPDATED_EVENT, onCustomUpdate);
      window.removeEventListener('storage', onStorageUpdate);
    };
  }, []);

  const getStatus = (caseId: string): LearningState => {
    return learningMap[getCaseStorageKey(caseId)] || 'unlearned';
  };

  const setStatus = (caseId: string, state: LearningState) => {
    const updated = saveCaseLearningState(getCaseStorageKey(caseId), state);
    setLearningMap({ ...updated });
  };

  const cycleStatus = (caseId: string): LearningState => {
    const current = getStatus(caseId);
    const next: LearningState =
      current === 'unlearned' ? 'learning' : current === 'learning' ? 'mastered' : 'unlearned';
    setStatus(caseId, next);
    return next;
  };

  return { learningMap, getStatus, setStatus, cycleStatus };
}
