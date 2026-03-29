export interface Spot {
  id: string;
  icao24: string;
  registration: string | null;
  aircraftModel: string | null;
  airline: string | null;
  imagePath: string;
  imageUrl: string;
  notes: string | null;
  spotLatitude: number | null;
  spotLongitude: number | null;
  spotLocation: string | null;
  altitude: number | null;
  speed: number | null;
  createdAt: string;
  username: string;
  displayName: string;
  userId: string;
}

export interface SpotRequest {
  icao24?: string;
  registration?: string;
  aircraftModel?: string;
  airline?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  last: boolean;
  first: boolean;
}
