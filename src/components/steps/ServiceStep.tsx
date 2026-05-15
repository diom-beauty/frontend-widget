import { useState, useMemo } from "react";
import { useServices } from "../../hooks/useServices";
import { useBookingStore, getTotalPrice } from "../../store/booking-store";
import type { Service, ServiceCategory } from "../../api/types";

function ClockIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
  );
}

function ServiceCard({ service, selected, onToggle }: {
  service: Service;
  selected: boolean;
  onToggle: () => void;
}) {
  const formatPrice = (n: number) => n.toLocaleString("ru-RU") + " ₽";
  const formatDuration = (m: number) => {
    if (m < 60) return `${m} мин`;
    const h = Math.floor(m / 60);
    const min = m % 60;
    return min ? `${h} ч ${min} мин` : `${h} ч`;
  };

  return (
    <div
      onClick={onToggle}
      className={[
        "rounded-xl p-4 cursor-pointer transition-all relative",
        selected
          ? "bg-brand-primary/5 border-2 border-brand-primary"
          : "bg-white border border-gray-200 hover:shadow-sm hover:border-gray-300",
      ].join(" ")}
    >
      {selected && (
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-success rounded-full flex items-center justify-center text-white shadow-md">
          <CheckIcon />
        </div>
      )}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 mb-0.5 leading-snug">
            {service.name}
          </h4>
          <p className="text-xs text-gray-500 leading-snug line-clamp-2">
            {service.description}
          </p>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onToggle(); }}
          className={[
            "flex-shrink-0 text-sm font-medium px-3 py-1.5 rounded-md transition-all text-xs",
            selected
              ? "bg-brand-primary text-white"
              : "bg-white text-gray-800 border border-gray-200 hover:bg-gray-50",
          ].join(" ")}
        >
          {selected ? "✓ Выбрано" : "Выбрать"}
        </button>
      </div>
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <ClockIcon />
          {formatDuration(service.durationMinutes)}
        </span>
        <span className="font-semibold text-gray-900">
          от {formatPrice(service.priceFrom)}
          {service.priceTo && ` — ${formatPrice(service.priceTo)}`}
        </span>
      </div>
    </div>
  );
}

function ServiceCategory({
  category,
  services,
  selectedIds,
  onToggle,
}: {
  category: ServiceCategory;
  services: Service[];
  selectedIds: Set<string>;
  onToggle: (s: Service) => void;
}) {
  return (
    <div>
      <div className="px-6 py-3 flex items-center gap-2">
        <span className="text-base">{category.emoji}</span>
        <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wide">
          {category.name}
        </h3>
        <span className="text-xs text-gray-400">{services.length}</span>
      </div>
      <div className="px-6 pb-4 space-y-2">
        {services.map((s) => (
          <ServiceCard
            key={s.id}
            service={s}
            selected={selectedIds.has(s.id)}
            onToggle={() => onToggle(s)}
          />
        ))}
      </div>
    </div>
  );
}

export function ServiceStep() {
  const { data, isLoading, isError } = useServices();
  const { selectedServices, toggleService, setStep } = useBookingStore();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const selectedIds = useMemo(
    () => new Set(selectedServices.map((s) => s.id)),
    [selectedServices],
  );

  const filteredServices = useMemo(() => {
    if (!data) return [];
    let services = data.services;
    if (activeCategory) {
      services = services.filter((s) => s.categoryId === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      services = services.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q),
      );
    }
    return services;
  }, [data, activeCategory, search]);

  const servicesByCategory = useMemo(() => {
    if (!data) return [];
    const cats = data.categories.sort((a, b) => a.order - b.order);
    return cats
      .map((cat) => ({
        category: cat,
        services: filteredServices.filter((s) => s.categoryId === cat.id),
      }))
      .filter((g) => g.services.length > 0);
  }, [data, filteredServices]);

  const totalPrice = getTotalPrice(selectedServices);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center py-16">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-500">Загружаем каталог...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex-1 flex items-center justify-center py-16 px-6">
        <div className="text-center space-y-3">
          <p className="text-2xl">⚠️</p>
          <p className="text-sm text-gray-700 font-medium">Не удалось загрузить услуги</p>
          <p className="text-xs text-gray-500">Проверьте подключение к интернету</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 widget-scroll">
        {/* Search */}
        <div className="px-6 pt-4 pb-3">
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
              <SearchIcon />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск услуг..."
              className="w-full bg-gray-100 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:outline-none transition text-gray-900 placeholder-gray-400"
            />
          </div>
        </div>

        {/* Category chips */}
        <div className="px-6 pb-4">
          <div className="chip-scroll">
            <button
              onClick={() => setActiveCategory(null)}
              className={[
                "flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition",
                activeCategory === null
                  ? "bg-brand-primary text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200",
              ].join(" ")}
            >
              Все
            </button>
            {data?.categories.sort((a, b) => a.order - b.order).map((cat) => (
              <button
                key={cat.id}
                onClick={() =>
                  setActiveCategory(activeCategory === cat.id ? null : cat.id)
                }
                className={[
                  "flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition",
                  activeCategory === cat.id
                    ? "bg-brand-primary text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200",
                ].join(" ")}
              >
                {cat.emoji} {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Services list */}
        {servicesByCategory.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-sm text-gray-500">Услуги не найдены</p>
          </div>
        ) : (
          <div className="step-enter">
            {servicesByCategory.map(({ category, services }) => (
              <ServiceCategory
                key={category.id}
                category={category}
                services={services}
                selectedIds={selectedIds}
                onToggle={toggleService}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sticky footer */}
      <div className="px-6 py-4 bg-white border-t border-gray-100 flex items-center justify-between gap-4"
        style={{ boxShadow: "0 -4px 12px rgba(0,0,0,0.05)" }}>
        <div className="flex-1 min-w-0">
          {selectedServices.length > 0 ? (
            <>
              <p className="text-xs text-gray-500 truncate">
                Выбрано: {selectedServices.length}{" "}
                {selectedServices.length === 1 ? "услуга" : "услуги"}
              </p>
              <p className="text-sm font-semibold text-gray-900">
                от {totalPrice.toLocaleString("ru-RU")} ₽
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-400">Выберите услугу</p>
          )}
        </div>
        <button
          disabled={selectedServices.length === 0}
          onClick={() => setStep("master")}
          className={[
            "flex-shrink-0 text-sm font-semibold px-5 py-2.5 rounded-md flex items-center gap-2 transition",
            selectedServices.length > 0
              ? "bg-brand-primary hover:bg-brand-primary-hover text-white shadow-sm"
              : "bg-gray-100 text-gray-400 cursor-not-allowed",
          ].join(" ")}
        >
          Продолжить
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </>
  );
}
