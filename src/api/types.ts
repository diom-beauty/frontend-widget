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
