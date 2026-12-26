import { useCallback, useEffect, useState } from 'react';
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
    const refresh = () => setLearningMap({ ...getStoredLearningMap() });
    window.addEventListener(LEARNING_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(LEARNING_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  /** Status for a full storage key: `f2l-1`, `oll-21`, `pll-T` or `multi-<caseId>`. */
  const getKeyStatus = useCallback(
    (key: string): LearningState => learningMap[key] || 'unlearned',
    [learningMap]
  );
  const setKeyStatus = useCallback((key: string, state: LearningState) => {
    setLearningMap({ ...saveCaseLearningState(key, state) });
  }, []);

  /** Status for a catalog case id (adds the `multi-` prefix). */
  const getStatus = useCallback(
    (caseId: string) => getKeyStatus(getCaseStorageKey(caseId)),
    [getKeyStatus]
  );
  const setStatus = useCallback(
    (caseId: string, state: LearningState) => setKeyStatus(getCaseStorageKey(caseId), state),
    [setKeyStatus]
  );

  return { learningMap, getKeyStatus, setKeyStatus, getStatus, setStatus };
}
