import type { CoordsSource, GeoCoords } from '../utils/amapWeather';

export type RestaurantSortMode = 'rating' | 'distance' | 'price';
export type SearchRadius = 1000 | 3000 | 5000;

export interface RestaurantItem {
  id: string;
  name: string;
  address: string;
  cityName: string;
  district: string;
  businessArea: string;
  location: GeoCoords;
  distanceMeters: number;
  rating: number | null;
  cost: number | null;
  openTimeToday: string;
  tel: string;
  tags: string[];
  photos: string[];
}

export interface LocationSuggestion {
  id: string;
  name: string;
  district: string;
  address: string;
  adcode: string;
  location: GeoCoords | null;
}

export interface ActiveLocation {
  label: string;
  cityHint: string;
  coords: GeoCoords | null;
  source: CoordsSource;
}

export interface RestaurantSearchResult {
  items: RestaurantItem[];
  usedKeyword: string;
  usedFallbackKeyword: boolean;
  usedRadius: SearchRadius;
  expandedRadius: boolean;
  error?: string;
}
