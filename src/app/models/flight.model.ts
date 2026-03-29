export interface Flight {
  icao24: string;
  callsign: string;
  originCountry: string;
  timePosition: number | null;
  lastContact: number;
  longitude: number;
  latitude: number;
  baroAltitude: number | null;
  onGround: boolean;
  velocity: number | null;
  trueTrack: number | null;
  verticalRate: number | null;
  geoAltitude: number | null;
  squawk: string | null;
  altitudeFeet: number | null;
  speedKnots: number | null;
}

export interface Airport {
  icaoCode: string | null;
  iataCode: string | null;
  name: string | null;
  municipality: string | null;
  countryName: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface AircraftDetail {
  icao24: string;
  registration: string | null;
  manufacturerName: string | null;
  model: string | null;
  registeredOwners: string | null;
  operator: string | null;
  type: string | null;
  icaoTypeCode: string | null;
  yearBuilt: string | null;
  aircraftAge: number | null;
  callsign: string | null;
  originCountry: string | null;
  latitude: number | null;
  longitude: number | null;
  baroAltitude: number | null;
  altitudeFeet: number | null;
  velocity: number | null;
  speedKnots: number | null;
  trueTrack: number | null;
  verticalRate: number | null;
  onGround: boolean | null;
  squawk: string | null;
  origin: Airport | null;
  destination: Airport | null;
  photos: AircraftPhoto[];
}

export interface AircraftPhoto {
  thumbnailUrl: string;
  fullUrl: string;
  photographer: string;
  link: string;
}
