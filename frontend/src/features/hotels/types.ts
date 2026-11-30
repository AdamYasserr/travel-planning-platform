/** Hotel traveler API contracts (HTL-11/12/15/16/18/20/23/24). */
export interface HotelSearchQuery {
  city?: string;
  country?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms?: number;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sortBy?: "price" | "rating";
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}
export interface HotelSearchItem {
  id: string;
  name: string;
  starClass: number;
  photo: string | null;
  city: { city_id: string; name: string };
  country: { code: string; name: string };
  averageRating: number | null;
  ratingCount: number;
  cheapestPricePerNight: number;
  currency: string;
  freeRooms: number;
  nights: number;
}
export interface AvailableRoom {
  id: string;
  name: string;
  type: string;
  beds: number;
  maxOccupancy: number;
  pricePerNight: number;
  currency: string;
  nights: number;
  totalPrice: number;
}
export interface AvailableRooms {
  hotelId: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  items: AvailableRoom[];
  message?: string;
}
export interface Review {
  id: string;
  rating: number;
  comment?: string;
  author?: { name: string };
  createdAt: string;
  updatedAt: string;
}
export interface ReviewInput { rating: number; comment?: string }
export interface CancellationTier { daysBeforeCheckIn: number; refundPercentage: number }
export interface HotelDetails {
  _id: string;
  name: string;
  address: string;
  cityId: string;
  countryId: string;
  description: string;
  photos: string[];
  starClass: number;
  amenities: string[];
  checkInTime: string;
  checkOutTime: string;
  cancellationTiers: CancellationTier[];
  averageRating: number | null;
  ratingCount: number;
}
export interface BookingRoomInput { roomId: string; adults: number; childrenAges: number[] }
export interface CreateHotelBooking {
  hotelId: string;
  checkInDate: string;
  checkOutDate: string;
  rooms: BookingRoomInput[];
}
export type BookingStatus = "Pending Payment" | "Confirmed" | "Completed" | "Expired" | "Cancelled";
export type BookingGroup = "upcoming" | "past" | "cancelled";
export interface HotelBooking {
  _id: string;
  hotelId: string | HotelDetails;
  checkInDate: string;
  checkOutDate: string;
  checkInTime: string;
  checkOutTime: string;
  rooms: (BookingRoomInput & { roomName: string; pricePerNight: number; currency: string })[];
  totalPrice: number;
  currency: string;
  status: BookingStatus;
  reference?: string;
  holdExpiresAt?: string | null;
  cancellationTiers: CancellationTier[];
}
export interface HotelSearchPage {
  items: HotelSearchItem[];
  page: number;
  limit: number;
  total: number;
  pages: number;
  message?: string;
}
