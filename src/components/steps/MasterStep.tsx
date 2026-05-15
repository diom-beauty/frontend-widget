import { useState } from "react";
import { useMasters } from "../../hooks/useMasters";
import { useBookingStore } from "../../store/booking-store";
import { MasterReviewsDrawer } from "../MasterReviewsDrawer";
import type { Master } from "../../api/types";

function StarIcon() {
  return (
    <svg className="w-3 h-3 fill-current text-yellow-400" viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

function MasterAvatar({ master }: { master: Master }) {
  const initials = master.name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("");

  if (master.avatarUrl) {
    return (
      <img
        src={master.avatarUrl}
        alt={master.name}
        className="w-12 h-12 rounded-full object-cover flex-shrink-0"
      />
    );
  }

  const colors = [
    "bg-diom-blue-100 text-diom-blue-700",
    "bg-beauty-gold-100 text-beauty-gold-700",
    "bg-emerald-100 text-emerald-700",
    "bg-rose-100 text-rose-700",
  ];
  const color = colors[parseInt(master.id.replace(/\D/g, ""), 10) % colors.length];

  return (
    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0 ${color}`}>
      {initials}
    </div>
  );
}

function MasterCard({
  master,
  selected,
  onSelect,
  serviceIds,
  onViewReviews,
}: {
  master: Master;
  selected: boolean;
  onSelect: () => void;
  serviceIds: string[];
  onViewReviews: () => void;
}) {
  const servesAll = serviceIds.every((id) => master.serviceIds.includes(id));

  return (
    <div
      onClick={servesAll ? onSelect : undefined}
      className={[
        "rounded-xl p-4 transition-all",
        servesAll ? "cursor-pointer" : "opacity-50 cursor-not-allowed",
        selected
          ? "bg-brand-primary/5 border-2 border-brand-primary"
          : "bg-white border border-gray-200 hover:shadow-sm hover:border-gray-300",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-center gap-3">
        <MasterAvatar master={master} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-gray-900 truncate">
              {master.name}
            </h4>
            {selected && (
              <span className="w-4 h-4 bg-success rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-2.5 h-2.5 text-white fill-current" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500">{master.title}</p>
          <div className="flex items-center gap-1 mt-1">
            <StarIcon />
            <span className="text-xs font-medium text-gray-700">
              {master.rating.toFixed(1)}
            </span>
            <span className="text-xs text-gray-400">
              · {master.reviewsCount} отзывов
            </span>
            {servesAll && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewReviews();
                }}
                className="ml-1 text-xs text-brand-primary hover:underline focus:outline-none"
              >
                Посмотреть
              </button>
            )}
          </div>
          {!servesAll && (
            <p className="text-xs text-warning-strong mt-1">
              Не выполняет все выбранные услуги
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function MasterStep() {
  const { data, isLoading, isError } = useMasters();
  const {
    selectedServices,
    selectedMaster,
    setMaster,
    setStep,
    goBack,
  } = useBookingStore();

  const [reviewDrawerMaster, setReviewDrawerMaster] = useState<Master | null>(null);

  const serviceIds = selectedServices.map((s) => s.id);

  const handleContinue = () => {
    setStep("date");
  };

  return (
    <>
      <div className="flex-1 widget-scroll">
        <div className="px-6 pt-4 pb-2">
          <h3 className="text-sm font-medium text-gray-700">
            Выберите мастера
          </h3>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center space-y-3">
              <div className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-gray-500">Загружаем мастеров...</p>
            </div>
          </div>
        ) : isError ? (
          <div className="flex items-center justify-center py-16 px-6">
            <div className="text-center space-y-2">
              <p className="text-2xl">⚠️</p>
              <p className="text-sm text-gray-700">Не удалось загрузить мастеров</p>
            </div>
          </div>
        ) : (
          <div className="px-6 pb-4 space-y-3 step-enter">
            {/* Any master option */}
            <div
              onClick={() => setMaster(null)}
              className={[
                "rounded-xl p-4 cursor-pointer transition-all",
                selectedMaster === null
                  ? "bg-brand-primary/5 border-2 border-brand-primary"
                  : "bg-white border border-gray-200 hover:shadow-sm hover:border-gray-300",
              ].join(" ")}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl flex-shrink-0">
                  🎲
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-gray-900">
                      Любой свободный мастер
                    </h4>
                    {selectedMaster === null && (
                      <span className="w-4 h-4 bg-success rounded-full flex items-center justify-center flex-shrink-0">
                        <svg className="w-2.5 h-2.5 text-white fill-current" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    Система подберёт оптимальное время
                  </p>
                </div>
              </div>
            </div>

            {/* Individual masters */}
            {data?.masters.map((master) => (
              <MasterCard
                key={master.id}
                master={master}
                selected={selectedMaster?.id === master.id}
                onSelect={() => setMaster(master)}
                serviceIds={serviceIds}
                onViewReviews={() => setReviewDrawerMaster(master)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sticky footer */}
      <div
        className="px-6 py-4 bg-white border-t border-gray-100 flex items-center justify-between gap-4"
        style={{ boxShadow: "0 -4px 12px rgba(0,0,0,0.05)" }}
      >
        <button
          onClick={goBack}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Назад
        </button>
        <button
          onClick={handleContinue}
          className="bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-semibold px-5 py-2.5 rounded-md flex items-center gap-2 transition shadow-sm"
        >
          Продолжить
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Reviews drawer — rendered outside the scroll container */}
      {reviewDrawerMaster && (
        <MasterReviewsDrawer
          masterId={reviewDrawerMaster.id}
          masterName={reviewDrawerMaster.name}
          onClose={() => setReviewDrawerMaster(null)}
        />
      )}
    </>
  );
}
