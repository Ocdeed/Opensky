import { create } from 'zustand';
import type { AircraftState } from '../types/aircraft';

interface FlightStore {
  previousStates: Map<string, AircraftState>;
  currentStates: Map<string, AircraftState>;
  lastUpdateTime: number;
  totalCount: number;
  apiStatus: 'idle' | 'fetching' | 'ok' | 'error' | 'rate-limited';
  lastError: string | null;
  selectedIcao24: string | null;

  pushNewStates: (states: AircraftState[]) => void;
  selectAircraft: (icao24: string | null) => void;
  setApiStatus: (
    status: FlightStore['apiStatus'],
    error?: string
  ) => void;
}

export const useFlightStore = create<FlightStore>((set, get) => ({
  previousStates: new Map(),
  currentStates: new Map(),
  lastUpdateTime: 0,
  totalCount: 0,
  apiStatus: 'idle',
  lastError: null,
  selectedIcao24: null,

  pushNewStates: (states) => {
    const { currentStates } = get();
    const newMap = new Map<string, AircraftState>();
    for (const s of states) {
      newMap.set(s.icao24, s);
    }
    set({
      previousStates: currentStates,
      currentStates: newMap,
      lastUpdateTime: performance.now(),
      totalCount: states.length,
    });
  },

  selectAircraft: (icao24) => set({ selectedIcao24: icao24 }),

  setApiStatus: (status, error) =>
    set({ apiStatus: status, lastError: error ?? null }),
}));
