import { useEffect, useRef } from 'react';
import { fetchAircraftStates, RateLimitError } from '../utils/api';
import { useFlightStore } from '../store/useFlightStore';
import { POLL_INTERVAL_MS } from '../constants';

export function useAircraftPoller() {
  const pushNewStates = useFlightStore((s) => s.pushNewStates);
  const setApiStatus = useFlightStore((s) => s.setApiStatus);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const abortRef = useRef<AbortController>(undefined);

  useEffect(() => {
    let active = true;

    async function poll() {
      if (!active) return;
      abortRef.current = new AbortController();
      setApiStatus('fetching');

      try {
        const states = await fetchAircraftStates(abortRef.current.signal);
        if (!active) return;
        pushNewStates(states);
        setApiStatus('ok');
        timerRef.current = setTimeout(poll, POLL_INTERVAL_MS);
      } catch (err) {
        if (!active) return;
        if (err instanceof RateLimitError) {
          setApiStatus('rate-limited', err.message);
          timerRef.current = setTimeout(
            poll,
            err.retryAfterSeconds * 1000
          );
        } else if (
          err instanceof DOMException &&
          err.name === 'AbortError'
        ) {
          // unmounted
        } else {
          setApiStatus('error', (err as Error).message);
          timerRef.current = setTimeout(poll, POLL_INTERVAL_MS * 3);
        }
      }
    }

    poll();

    return () => {
      active = false;
      clearTimeout(timerRef.current);
      abortRef.current?.abort();
    };
  }, [pushNewStates, setApiStatus]);
}
