'use client';

import {useCallback, useEffect, useState} from 'react';

const approverStorageKey = 'perfflags-approver';
const approverChangeEvent = 'perfflags-approver-change';

export function useApproverName(): [string, (approverName: string) => void] {
  const [approverName, setApproverNameState] = useState('');

  useEffect(() => {
    const syncFromStorage = () => setApproverNameState(localStorage.getItem(approverStorageKey) ?? '');
    syncFromStorage();
    window.addEventListener(approverChangeEvent, syncFromStorage);

    return () => window.removeEventListener(approverChangeEvent, syncFromStorage);
  }, []);

  const setApproverName = useCallback((nextApproverName: string) => {
    localStorage.setItem(approverStorageKey, nextApproverName);
    window.dispatchEvent(new Event(approverChangeEvent));
  }, []);

  return [approverName, setApproverName];
}
