import { PAGE_SIZE } from "@/components/shared/pagination";
import { api } from "@/lib/api/client";

import type { ItineraryFormValues } from "./schemas";
import type {
  CreateBudgetEntryInput,
  CreateItineraryActivityInput,
  CreateItineraryDayInput,
  CreateTransportCostInput,
  ItineraryDetail,
  ItineraryListItem,
  ItineraryListResponse,
  ItineraryVisibility,
  PublicItineraryDetail,
  PublicItinerarySearchResponse,
} from "./types";

export const itinerariesApi = {
  list: (page = 1) =>
    api.get<ItineraryListResponse>("/itineraries", {
      query: { page, limit: PAGE_SIZE },
    }),

  searchPublic: (
    query: {
      page?: number;
      limit?: number;
      city?: string;
      country?: string;
      from?: string;
      to?: string;
    } = {},
  ) =>
    api.get<PublicItinerarySearchResponse>("/itineraries/public/search", {
      query,
    }),

  getPublic: (itineraryId: string) =>
    api.get<PublicItineraryDetail>(
      `/itineraries/public/${itineraryId}`,
    ),

  clonePublic: (itineraryId: string, startDate?: string) =>
    api.post<ItineraryDetail>(
      `/itineraries/${itineraryId}/clone`,
      startDate ? { startDate } : {},
    ),

  create: (values: ItineraryFormValues) =>
    api.post<ItineraryListItem>("/itineraries", values),

  update: (
    itineraryId: string,
    values: Partial<ItineraryFormValues> & {
      visibility?: ItineraryVisibility;
      displayCurrency?: string;
    },
  ) =>
    api.patch<ItineraryDetail>(`/itineraries/${itineraryId}`, values),

  remove: (itineraryId: string) =>
    api.delete<{ id: string; deleted: boolean }>(
      `/itineraries/${itineraryId}`,
    ),

  addDay: (itineraryId: string, values: CreateItineraryDayInput) =>
    api.post<ItineraryDetail>(`/itineraries/${itineraryId}/days`, values),

  updateDay: (
    itineraryId: string,
    dayId: string,
    values: Partial<CreateItineraryDayInput>,
  ) =>
    api.patch<ItineraryDetail>(
      `/itineraries/${itineraryId}/days/${dayId}`,
      values,
    ),

  deleteDay: (itineraryId: string, dayId: string) =>
    api.delete<ItineraryDetail>(
      `/itineraries/${itineraryId}/days/${dayId}`,
    ),

  reorderDays: (itineraryId: string, dayIds: string[]) =>
    api.patch<ItineraryDetail>(
      `/itineraries/${itineraryId}/days/reorder`,
      { dayIds },
    ),

  addActivity: (
    itineraryId: string,
    dayId: string,
    values: CreateItineraryActivityInput,
  ) =>
    api.post<ItineraryDetail>(
      `/itineraries/${itineraryId}/days/${dayId}/activities`,
      values,
    ),

  updateActivity: (
    activityId: string,
    values: Partial<CreateItineraryActivityInput>,
  ) => api.patch<ItineraryDetail>(`/activities/${activityId}`, values),

  deleteActivity: (activityId: string) =>
    api.delete<ItineraryDetail>(`/activities/${activityId}`),

  addBudgetEntry: (
    itineraryId: string,
    dayId: string,
    values: CreateBudgetEntryInput,
  ) =>
    api.post<ItineraryDetail>(
      `/itineraries/${itineraryId}/days/${dayId}/budgets`,
      values,
    ),

  updateBudgetEntry: (
    entryId: string,
    values: Partial<CreateBudgetEntryInput>,
  ) => api.patch<ItineraryDetail>(`/budgets/${entryId}`, values),

  deleteBudgetEntry: (entryId: string) =>
    api.delete<ItineraryDetail>(`/budgets/${entryId}`),

  addTransportCost: (
    itineraryId: string,
    values: CreateTransportCostInput,
  ) =>
    api.post<ItineraryDetail>(
      `/itineraries/${itineraryId}/transport-costs`,
      values,
    ),

  updateTransportCost: (
    costId: string,
    values: Partial<CreateTransportCostInput>,
  ) =>
    api.patch<ItineraryDetail>(`/transport-costs/${costId}`, values),

  deleteTransportCost: (costId: string) =>
    api.delete<ItineraryDetail>(`/transport-costs/${costId}`),
};