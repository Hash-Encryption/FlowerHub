import { useState, useRef, useCallback, useEffect } from 'react';

const MAX_HISTORY = 30;
const DEBOUNCE_MS = 500;

export function useDraftHistory(storageKey, initialState) {
  const [published, setPublished] = useState(initialState);
  const [draft, setDraft] = useState(initialState);
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [hasStaleLocalDraft, setHasStaleLocalDraft] = useState(false);

  const draftRef = useRef(draft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  const debounceTimerRef = useRef(null);
  const pendingBaselineRef = useRef(null);

  const persistLocal = useCallback(
    (nextDraft) => {
      if (!storageKey) return;
      try {
        localStorage.setItem(storageKey, JSON.stringify(nextDraft));
      } catch {
        // ignore quota errors
      }
    },
    [storageKey]
  );

  const clearLocal = useCallback(() => {
    if (!storageKey) return;
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [storageKey]);

  const flushPendingContinuous = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (pendingBaselineRef.current !== null) {
      const baseline = pendingBaselineRef.current;
      pendingBaselineRef.current = null;
      setPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), baseline]);
      setFuture([]);
    }
  }, []);

  const initFromPublished = useCallback(
    (serverState) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      pendingBaselineRef.current = null;
      setPublished(serverState);
      setPast([]);
      setFuture([]);

      if (storageKey) {
        try {
          const saved = localStorage.getItem(storageKey);
          if (saved) {
            const parsed = JSON.parse(saved);
            if (JSON.stringify(parsed) !== JSON.stringify(serverState)) {
              setDraft({ ...serverState, ...parsed });
              setHasStaleLocalDraft(true);
              return;
            }
          }
        } catch {
          // ignore corrupted storage
        }
      }

      setDraft(serverState);
      setHasStaleLocalDraft(false);
    },
    [storageKey]
  );

  const updateDiscrete = useCallback(
    (updater) => {
      flushPendingContinuous();
      const prev = draftRef.current;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (JSON.stringify(prev) === JSON.stringify(next)) return;
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), prev]);
      setFuture([]);
      setDraft(next);
      persistLocal(next);
    },
    [flushPendingContinuous, persistLocal]
  );

  const updateContinuous = useCallback(
    (updater) => {
      const prev = draftRef.current;
      if (pendingBaselineRef.current === null) {
        pendingBaselineRef.current = prev;
      }
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setDraft(next);
      persistLocal(next);

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        flushPendingContinuous();
      }, DEBOUNCE_MS);
    },
    [flushPendingContinuous, persistLocal]
  );

  const undo = useCallback(() => {
    flushPendingContinuous();
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      const current = draftRef.current;
      setFuture((prevFuture) => [current, ...prevFuture.slice(0, MAX_HISTORY - 1)]);
      setDraft(previous);
      persistLocal(previous);
      return prevPast.slice(0, -1);
    });
  }, [flushPendingContinuous, persistLocal]);

  const redo = useCallback(() => {
    flushPendingContinuous();
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      const current = draftRef.current;
      setPast((prevPast) => [...prevPast.slice(-(MAX_HISTORY - 1)), current]);
      setDraft(next);
      persistLocal(next);
      return prevFuture.slice(1);
    });
  }, [flushPendingContinuous, persistLocal]);

  const markPublished = useCallback(
    (newServerState) => {
      flushPendingContinuous();
      setPublished(newServerState);
      setDraft(newServerState);
      setHasStaleLocalDraft(false);
      clearLocal();
    },
    [flushPendingContinuous, clearLocal]
  );

  const discardDraft = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    pendingBaselineRef.current = null;
    setDraft(published);
    setPast([]);
    setFuture([]);
    setHasStaleLocalDraft(false);
    clearLocal();
  }, [published, clearLocal]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(published);

  return {
    draft,
    published,
    isDirty,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    hasStaleLocalDraft,
    initFromPublished,
    updateDiscrete,
    updateContinuous,
    undo,
    redo,
    markPublished,
    discardDraft,
  };
}
