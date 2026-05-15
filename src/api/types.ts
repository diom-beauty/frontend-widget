export interface ServiceCategory {
  id: string;
  name: string;
  emoji: string;
  order: number;
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  durationMinutes: number;
  priceFrom: number;
  priceTo?: number;
}

export interface Master {
  id: string;
  name: string;
  title: string;
  avatarUrl?: string;
  rating: number;
  reviewsCount: number;
  serviceIds: string[];
}

export interface TimeSlot {
  time: string; // "HH:mm"
  masterId: string;
  available: boolean;
}

export interface AvailabilityResponse {
  date: string;
  slots: TimeSlot[];
}

export interface CreateBookingRequest {
  tenantSlug: string;
  serviceIds: string[];
  masterId: string | null;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  customerName: string;
  customerPhone: string;
  customerComment?: string;
  locationId?: string;
  applyLoyaltyPoints?: number;
  referralCode?: string;
}

export interface CreateBookingResponse {
  id: string;
  confirmationCode: string;
  date: string;
  time: string;
  serviceName: string;
  masterName: string;
  totalPrice: number;
  salonName: string;
  salonAddress?: string;
}

export interface CatalogResponse {
  salonName: string;
  salonTagline?: string;
  categories: ServiceCategory[];
  services: Service[];
}

export interface MastersResponse {
  masters: Master[];
}

export interface Review {
  id: string;
  customerFirstName: string;
  date: string; // ISO date string
  ratingOverall: number;
  text?: string;
  photoUrls?: string[];
}

export interface ReviewsResponse {
  reviews: Review[];
  total: number;
}

export interface CustomerLoyaltyInfo {
  balance: number; // points (1 point = 1 ₽)
  tier: string; // "Бронза" | "Серебро" | "Золото" | "Платина"
  tierEmoji: string;
  availableForBooking: number; // max redeemable points for current booking
  firstName?: string;
}

export interface CustomerLookupResponse {
  exists: boolean;
  loyalty?: CustomerLoyaltyInfo;
}

export interface ReferralValidateResponse {
  valid: boolean;
  referralCode: string;
  expiresAt?: string;
}
