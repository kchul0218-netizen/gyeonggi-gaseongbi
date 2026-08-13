export interface KakaoPlace {
  id: string;
  placeName: string;
  categoryName: string;
  addressName: string;
  roadAddressName: string;
  phone: string;
  lat: number;
  lng: number;
  placeUrl: string;
}

export interface KakaoPlaceSearchResponse {
  places: KakaoPlace[];
  query: string;
  success: boolean;
  message?: string;
}

export interface KakaoGeocodeResult {
  query: string;
  lat: number;
  lng: number;
  placeName: string;
  addressName: string;
  roadAddressName: string;
  kakaoPlaceId: string;
  success: boolean;
  message?: string;
}
