"use client";

import { api } from "@/lib/api/client";
import { toPage, type Page } from "@/lib/api/shared";
import type { AvailableRooms, BookingGroup, CreateHotelBooking, HotelBooking, HotelDetails, HotelSearchPage, HotelSearchQuery, Review, ReviewInput } from "./types";

export const hotelsApi = {
  search: (query: HotelSearchQuery) => api.get<HotelSearchPage>("/hotels/search", { query: { ...query, limit: 10 } }),
  details: (id: string) => api.get<HotelDetails>(`/hotels/${encodeURIComponent(id)}`),
  rooms: (id: string, checkIn: string, checkOut: string) => api.get<AvailableRooms>(`/hotels/${encodeURIComponent(id)}/rooms/available`, { query: { checkIn, checkOut } }),
  createBooking: (input: CreateHotelBooking) => api.post<HotelBooking>("/hotel-bookings", input),
  bookings: async (group: BookingGroup, page = 1) => toPage(await api.get<{ items: HotelBooking[]; pagination: { page: number; limit: number; totalItems: number; totalPages: number } }>("/hotel-bookings", { query: { group, page, limit: 10 } })),
  booking: (id: string) => api.get<HotelBooking>(`/hotel-bookings/${encodeURIComponent(id)}`),
  cancel: (id: string) => api.post<unknown>(`/hotel-bookings/${encodeURIComponent(id)}/cancel`),
  reviews: (id: string, page = 1) => api.get<Page<Review> & { averageRating: number | null; ratingCount: number }>(`/hotels/${encodeURIComponent(id)}/reviews`, { query: { page, limit: 10 } }),
  createReview: (bookingId: string, input: ReviewInput) => api.post<Review>(`/hotel-bookings/${encodeURIComponent(bookingId)}/review`, input),
  updateReview: (id: string, input: ReviewInput) => api.patch<Review>(`/reviews/${encodeURIComponent(id)}`, input),
  deleteReview: (id: string) => api.delete<{ id: string; deleted: boolean }>(`/reviews/${encodeURIComponent(id)}`),
};
