export interface OpenSkyResponse {
  time: number;
  states: (string | number | boolean | number[] | null)[][] | null;
}

export interface AircraftState {
  icao24: string;
  callsign: string | null;
  originCountry: string;
  timePosition: number | null;
  lastContact: number;
  longitude: number | null;
  latitude: number | null;
  baroAltitude: number | null;
  onGround: boolean;
  velocity: number | null;
  trueTrack: number | null;
  verticalRate: number | null;
  geoAltitude: number | null;
  squawk: string | null;
}

export interface InterpolatedAircraft {
  icao24: string;
  callsign: string | null;
  originCountry: string;
  lat: number;
  lon: number;
  alt: number;
  heading: number;
  velocity: number;
  verticalRate: number;
  onGround: boolean;
}
