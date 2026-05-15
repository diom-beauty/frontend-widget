import type {
  CatalogResponse,
  MastersResponse,
  AvailabilityResponse,
  CreateBookingRequest,
  CreateBookingResponse,
} from "./types";

// TODO: Replace MOCK_DELAY + mock data with real API calls once backend
// public endpoints are live: GET /api/v1/public/{slug}/catalog, etc.
const MOCK_DELAY = 600;
const USE_MOCKS = true;

const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_CATALOG: CatalogResponse = {
  salonName: "Veselova Beauty",
  salonTagline: "Премиум-салон в Санкт-Петербурге",
  categories: [
    { id: "hair", name: "Волосы", emoji: "💇", order: 1 },
    { id: "nails", name: "Ногти", emoji: "💅", order: 2 },
    { id: "skin", name: "Кожа", emoji: "✨", order: 3 },
    { id: "brows", name: "Брови", emoji: "🪮", order: 4 },
  ],
  services: [
    {
      id: "s1",
      categoryId: "hair",
      name: "Стрижка и укладка",
      description: "Стрижка с укладкой профессиональными средствами",
      durationMinutes: 60,
      priceFrom: 3500,
    },
    {
      id: "s2",
      categoryId: "hair",
      name: "Окрашивание",
      description: "Окрашивание + уход за волосами",
      durationMinutes: 90,
      priceFrom: 5500,
      priceTo: 9000,
    },
    {
      id: "s3",
      categoryId: "hair",
      name: "Балаяж",
      description: "Окрашивание балаяж премиум-уровня",
      durationMinutes: 180,
      priceFrom: 8500,
      priceTo: 14000,
    },
    {
      id: "s4",
      categoryId: "hair",
      name: "Кератиновое выпрямление",
      description: "Выпрямление и восстановление структуры волос",
      durationMinutes: 240,
      priceFrom: 7000,
      priceTo: 12000,
    },
    {
      id: "s5",
      categoryId: "nails",
      name: "Маникюр с покрытием",
      description: "Маникюр + гель-лак",
      durationMinutes: 90,
      priceFrom: 2500,
    },
    {
      id: "s6",
      categoryId: "nails",
      name: "Педикюр",
      description: "Классический педикюр с покрытием",
      durationMinutes: 90,
      priceFrom: 3000,
    },
    {
      id: "s7",
      categoryId: "skin",
      name: "Чистка лица",
      description: "Глубокое очищение и увлажнение",
      durationMinutes: 60,
      priceFrom: 4000,
    },
    {
      id: "s8",
      categoryId: "brows",
      name: "Коррекция бровей",
      description: "Придание формы и окрашивание",
      durationMinutes: 45,
      priceFrom: 1800,
    },
  ],
};

const MOCK_MASTERS = [
  {
    id: "m1",
    name: "Ольга Веселова",
    title: "Топ-стилист",
    rating: 4.9,
    reviewsCount: 247,
    serviceIds: ["s1", "s2", "s3", "s4"],
  },
  {
    id: "m2",
    name: "Анна Петрова",
    title: "Колорист",
    rating: 4.8,
    reviewsCount: 183,
    serviceIds: ["s2", "s3"],
  },
  {
    id: "m3",
    name: "Мария Иванова",
    title: "Мастер маникюра",
    rating: 4.9,
    reviewsCount: 312,
    serviceIds: ["s5", "s6"],
  },
  {
    id: "m4",
    name: "Дарья Смирнова",
    title: "Бьюти-мастер",
    rating: 4.7,
    reviewsCount: 145,
    serviceIds: ["s7", "s8"],
  },
];

function generateMockSlots(): AvailabilityResponse["slots"] {
  const slots = [];
  const times = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
    "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
    "18:00", "18:30",
  ];
  const unavailable = new Set(["11:00", "12:00", "14:00", "16:00"]);
  for (const time of times) {
    slots.push({ time, masterId: "m1", available: !unavailable.has(time) });
  }
  return slots;
}

// ─── API Client ───────────────────────────────────────────────────────────────

export class WidgetApiClient {
  constructor(
    private baseUrl: string,
    public readonly tenantSlug: string,
  ) {}

  async getCatalog(): Promise<CatalogResponse> {
    if (USE_MOCKS) {
      await delay(MOCK_DELAY);
      return MOCK_CATALOG;
    }
    // TODO: implement real endpoint
    const res = await fetch(
      `${this.baseUrl}/api/v1/public/${this.tenantSlug}/catalog`,
    );
    if (!res.ok) throw new Error("Не удалось загрузить каталог");
    return res.json() as Promise<CatalogResponse>;
  }

  async getMasters(): Promise<MastersResponse> {
    if (USE_MOCKS) {
      await delay(MOCK_DELAY);
      return { masters: MOCK_MASTERS };
    }
    // TODO: implement real endpoint
    const res = await fetch(
      `${this.baseUrl}/api/v1/public/${this.tenantSlug}/masters`,
    );
    if (!res.ok) throw new Error("Не удалось загрузить мастеров");
    return res.json() as Promise<MastersResponse>;
  }

  async getAvailability(params: {
    masterId: string | null;
    date: string;
    serviceIds: string[];
  }): Promise<AvailabilityResponse> {
    if (USE_MOCKS) {
      await delay(MOCK_DELAY);
      return { date: params.date, slots: generateMockSlots() };
    }
    // TODO: implement real endpoint
    const search = new URLSearchParams({
      date: params.date,
      service_ids: params.serviceIds.join(","),
      ...(params.masterId ? { master_id: params.masterId } : {}),
    });
    const res = await fetch(
      `${this.baseUrl}/api/v1/public/${this.tenantSlug}/availability?${search}`,
    );
    if (!res.ok) throw new Error("Не удалось загрузить расписание");
    return res.json() as Promise<AvailabilityResponse>;
  }

  async createBooking(
    data: CreateBookingRequest,
  ): Promise<CreateBookingResponse> {
    if (USE_MOCKS) {
      await delay(1000);
      return {
        id: "bk_" + Math.random().toString(36).slice(2, 10),
        confirmationCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
        date: data.date,
        time: data.time,
        serviceName: "Выбранные услуги",
        masterName: data.masterId ? "Выбранный мастер" : "Любой свободный",
        totalPrice: 8500,
        salonName: "Veselova Beauty",
        salonAddress: "Санкт-Петербург, Невский пр., 25",
      };
    }
    // TODO: implement real endpoint
    const res = await fetch(
      `${this.baseUrl}/api/v1/public/${this.tenantSlug}/bookings`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(
        (err as { detail?: string }).detail ?? "Ошибка при создании записи",
      );
    }
    return res.json() as Promise<CreateBookingResponse>;
  }
}
