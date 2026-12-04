export type ItineraryVisibility = "private" | "public";

export interface ItineraryListItem {
  _id: string;
  title: string;
  countryIds: string[];
  startDate: string;
  days: Array<{
    _id: string;
    dayNumber: number;
  }>;
  visibility: ItineraryVisibility;
  updatedAt: string;
}

export interface ItineraryListResponse {
  items: ItineraryListItem[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface CreateItineraryDayInput {
  cityId: string;
  notes?: string;
}

export interface CreateItineraryActivityInput {
  name: string;
  description: string;
  time?: string;
  cost?: number;
}

export interface ItineraryActivity {
  _id: string;
  name: string;
  description: string;
  time?: string;
  cost?: number;
  images: Array<{
    id: string;
    url: string;
  }>;
}

export type BudgetCategory =
  | "food"
  | "accommodation"
  | "in_city_transport"
  | "activities";

export type BudgetEntryType = "planned" | "actual";

export type BudgetBucket = BudgetCategory | "intercity_transport";

export interface PlannedActual {
  planned: number;
  actual: number;
}

export interface ExchangeRateUsed {
  from: string;
  to: string;
  rate: number;
  fetchedAt: string | null;
  stale: boolean;
}

export interface ItineraryBudgetSummary {
  currency: string;
  plannedTotal: number;
  actualTotal: number;
  breakdown: Record<BudgetBucket, PlannedActual>;
  grandTotal: PlannedActual;
  exchangeRates: ExchangeRateUsed[];
  ratesAsOf: string | null;
}
export interface PublicItinerarySearchItem {
  id: string;
  title: string;
  countryIds: string[];
  startDate: string;
  endDate: string | null;
  dayCount: number;
  cities: string[];
  author: {
    name: string;
  };
  clonedFrom?: {
    itineraryId: string;
    authorName: string;
  };
  createdAt: string;
}

export interface PublicItinerarySearchResponse {
  items: PublicItinerarySearchItem[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PublicItineraryDetail {
  id: string;
  title: string;
  countryIds: string[];
  startDate: string;
  endDate: string | null;
  author: {
    name: string;
  };
  clonedFrom?: {
    itineraryId: string;
    authorName: string;
  };
  days: Array<{
    id: string;
    dayNumber: number;
    date: string;
    cityId: string;
    notes: string;
    activities: Array<{
      id: string;
      name: string;
      description: string;
      time: string | null;
      images: Array<{
        id: string;
        url: string;
      }>;
    }>;
  }>;
  cityGroups: ItineraryCityGroup[];
  createdAt: string;
  updatedAt: string;
}
export interface BudgetEntry {
  _id: string;
  description: string;
  category: BudgetCategory;
  amount: number;
  currency: string;
  type: BudgetEntryType;
  incurredAt: string;
  displayAmount: number;
  displayCurrency: string;
}
export interface TransportCost {
  _id: string;
  mode: string;
  fromCityId: string;
  toCityId: string;
  amount: number;
  currency: string;
  dayId: string;
  displayAmount: number;
  displayCurrency: string;
}

export interface ItineraryDay {
  _id: string;
  dayNumber: number;
  cityId: string;
  notes: string;
  date: string;
  activities: ItineraryActivity[];
  budgets: BudgetEntry[];
}

export interface ItineraryCityGroup {
  cityId: string;
  startDate: string;
  endDate: string;
  dayCount: number;
  dayIds: string[];
}

export interface ItineraryDetail extends Omit<ItineraryListItem, "days"> {
  endDate: string | null;
  displayCurrency: string;
  days: ItineraryDay[];
  cityGroups: ItineraryCityGroup[];
  budgetSummary: ItineraryBudgetSummary;
  transportCosts: TransportCost[];
}

export interface CreateBudgetEntryInput {
  description: string;
  category: BudgetCategory;
  amount: number;
  currency: string;
  type?: BudgetEntryType;
}

export interface CreateTransportCostInput {
  mode: string;
  fromCityId: string;
  toCityId: string;
  amount: number;
  currency: string;
  dayId: string;
}