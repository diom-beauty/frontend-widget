import type {
  CatalogResponse,
  MastersResponse,
  AvailabilityResponse,
  CreateBookingRequest,
  CreateBookingResponse,
  ReviewsResponse,
  CustomerLookupResponse,
  ReferralValidateResponse,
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

const MOCK_REVIEWS: Record<string, ReviewsResponse["reviews"]> = {
  m1: [
    { id: "r1", customerFirstName: "Анна", date: "2026-05-01", ratingOverall: 5, text: "Ольга — настоящий профессионал! Стрижка получилась идеальной, очень рекомендую." },
    { id: "r2", customerFirstName: "Мария", date: "2026-04-20", ratingOverall: 5, text: "Прекрасный мастер, очень внимательная. Буду приходить только к ней." },
    { id: "r3", customerFirstName: "Елена", date: "2026-04-15", ratingOverall: 4, text: "Хорошая работа, укладка держалась весь день. Немного затянулась по времени." },
    { id: "r4", customerFirstName: "Светлана", date: "2026-03-28", ratingOverall: 5, text: "Лучший мастер по стрижке в городе! Уже третий раз и всегда шикарно." },
    { id: "r5", customerFirstName: "Наталья", date: "2026-03-10", ratingOverall: 4, text: "Довольна результатом, Ольга внимательно выслушала все пожелания." },
    { id: "r6", customerFirstName: "Ирина", date: "2026-02-25", ratingOverall: 5 },
    { id: "r7", customerFirstName: "Юлия", date: "2026-02-14", ratingOverall: 5, text: "Уже 4-й раз у Ольги — каждый раз остаюсь в восторге!" },
    { id: "r8", customerFirstName: "Ксения", date: "2026-02-02", ratingOverall: 5, text: "Атмосфера, сервис, результат — всё на высшем уровне." },
    { id: "r9", customerFirstName: "Дарья", date: "2026-01-18", ratingOverall: 4, text: "Хорошо поработала с непослушными волосами, буду возвращаться." },
    { id: "r10", customerFirstName: "Виктория", date: "2026-01-05", ratingOverall: 5, text: "Невероятно талантливый мастер. Стрижка — произведение искусства." },
  ],
  m2: [
    { id: "r11", customerFirstName: "Алина", date: "2026-05-03", ratingOverall: 5, text: "Анна — волшебник в окрашивании! Балаяж получился невероятный." },
    { id: "r12", customerFirstName: "Полина", date: "2026-04-22", ratingOverall: 5, text: "Цвет держится уже два месяца, очень довольна." },
    { id: "r13", customerFirstName: "Валерия", date: "2026-04-10", ratingOverall: 4, text: "Профессионально, аккуратно. Рекомендую для сложного окрашивания." },
    { id: "r14", customerFirstName: "Анастасия", date: "2026-03-15", ratingOverall: 5, text: "Наконец нашла своего колориста! Именно то, что хотела." },
  ],
  m3: [
    { id: "r15", customerFirstName: "Олеся", date: "2026-05-10", ratingOverall: 5, text: "Маша — лучший мастер маникюра! Покрытие держится три недели." },
    { id: "r16", customerFirstName: "Татьяна", date: "2026-04-28", ratingOverall: 5, text: "Очень аккуратная работа, чистый кутикулярный маникюр." },
    { id: "r17", customerFirstName: "Людмила", date: "2026-04-16", ratingOverall: 4, text: "Всё отлично, пришла ещё раз — довольна." },
  ],
  m4: [
    { id: "r18", customerFirstName: "Вероника", date: "2026-05-07", ratingOverall: 5, text: "Дарья профессионально сделала уход за кожей. Лицо светится!" },
    { id: "r19", customerFirstName: "Кристина", date: "2026-04-30", ratingOverall: 4, text: "Хорошая чистка, результат заметен сразу." },
  ],
};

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

  async getMasterReviews(
    masterId: string,
    opts: { page?: number; ratingFilter?: "all" | "5" | "4+" } = {},
  ): Promise<ReviewsResponse> {
    const { page = 1, ratingFilter = "all" } = opts;
    const PAGE_SIZE = 5;

    if (USE_MOCKS) {
      await delay(MOCK_DELAY);
      const all = MOCK_REVIEWS[masterId] ?? [];
      let filtered = all;
      if (ratingFilter === "5") filtered = all.filter((r) => r.ratingOverall === 5);
      else if (ratingFilter === "4+") filtered = all.filter((r) => r.ratingOverall >= 4);
      const start = (page - 1) * PAGE_SIZE;
      return {
        reviews: filtered.slice(start, start + PAGE_SIZE),
        total: filtered.length,
      };
    }
    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      offset: String((page - 1) * PAGE_SIZE),
      ...(ratingFilter !== "all" ? { rating_min: ratingFilter === "5" ? "5" : "4" } : {}),
    });
    const res = await fetch(
      `${this.baseUrl}/api/v1/public/${this.tenantSlug}/masters/${masterId}/reviews?${params}`,
    );
    if (!res.ok) throw new Error("Не удалось загрузить отзывы");
    const json = (await res.json()) as { data: ReviewsResponse["reviews"]; meta: { count: number } };
    return { reviews: json.data, total: json.meta.count };
  }

  // TODO: Implement on backend — GET /api/v1/public/{tenant_slug}/customers/lookup?phone={phone}
  // Returns { exists, loyalty: { balance, tier, tierEmoji, availableForBooking, firstName } }
  async lookupCustomer(phone: string): Promise<CustomerLookupResponse> {
    if (USE_MOCKS) {
      await delay(400);
      const normalized = phone.replace(/\D/g, "");
      if (normalized.endsWith("9991234567")) {
        return {
          exists: true,
          loyalty: {
            balance: 1250,
            tier: "Серебро",
            tierEmoji: "🥈",
            availableForBooking: 1250,
            firstName: "Анна",
          },
        };
      }
      return { exists: false };
    }
    const params = new URLSearchParams({ phone });
    const res = await fetch(
      `${this.baseUrl}/api/v1/public/${this.tenantSlug}/customers/lookup?${params}`,
    );
    if (!res.ok) throw new Error("lookup_failed");
    const json = (await res.json()) as { data: CustomerLookupResponse };
    return json.data;
  }

  async validateReferralCode(code: string): Promise<ReferralValidateResponse> {
    if (USE_MOCKS) {
      await delay(400);
      if (code.toUpperCase() === "FRIEND2026") {
        return { valid: true, referralCode: code.toUpperCase() };
      }
      throw new Error("NOT_FOUND");
    }
    const res = await fetch(
      `${this.baseUrl}/api/v1/public/loyalty/referral/${encodeURIComponent(code)}`,
    );
    if (!res.ok) throw new Error("NOT_FOUND");
    const json = (await res.json()) as { data: ReferralValidateResponse };
    return json.data;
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
