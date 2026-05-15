import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useAvailability } from "../../hooks/useAvailability";
import { useBookingStore } from "../../store/booking-store";

export function TimeStep() {
  const {
    selectedDate,
    selectedTime,
    selectedMaster,
    selectedServices,
    setTime,
    setStep,
    goBack,
  } = useBookingStore();

  const serviceIds = selectedServices.map((s) => s.id);

  const { data, isLoading, isError } = useAvailability({
    masterId: selectedMaster?.id ?? null,
    date: selectedDate,
    serviceIds,
  });

  const availableSlots = data?.slots.filter((s) => s.available) ?? [];
  const allSlots = data?.slots ?? [];

  const morning = allSlots.filter((s) => {
    const h = parseInt(s.time.split(":")[0], 10);
    return h < 12;
  });
  const afternoon = allSlots.filter((s) => {
    const h = parseInt(s.time.split(":")[0], 10);
    return h >= 12 && h < 17;
  });
  const evening = allSlots.filter((s) => {
    const h = parseInt(s.time.split(":")[0], 10);
    return h >= 17;
  });

  const groups = [
    { label: "Утро", slots: morning },
    { label: "День", slots: afternoon },
    { label: "Вечер", slots: evening },
  ].filter((g) => g.slots.length > 0);

  return (
    <>
      <div className="flex-1 widget-scroll">
        <div className="px-6 pt-4 pb-2">
          <h3 className="text-sm font-medium text-gray-700">Выберите время</h3>
          {selectedDate && (
            <p className="text-xs text-gray-500 mt-1 capitalize">
              {format(selectedDate, "EEEE, d MMMM", { locale: ru })}
              {selectedMaster && ` · ${selectedMaster.name}`}
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center space-y-3">
              <div className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-gray-500">Проверяем доступность...</p>
            </div>
          </div>
        ) : isError ? (
          <div className="flex items-center justify-center py-16 px-6">
            <div className="text-center space-y-2">
              <p className="text-2xl">⚠️</p>
              <p className="text-sm text-gray-700">Не удалось загрузить расписание</p>
            </div>
          </div>
        ) : availableSlots.length === 0 && allSlots.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-sm text-gray-500">Нет доступных слотов на эту дату</p>
          </div>
        ) : (
          <div className="px-6 pb-6 step-enter">
            {/* Legend */}
            <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-brand-primary inline-block" />
                Выбрано
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-white border border-gray-300 inline-block" />
                Свободно
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-gray-100 inline-block" />
                Занято
              </span>
            </div>

            {groups.map(({ label, slots }) => (
              <div key={label} className="mb-5">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  {label}
                </p>
                <div className="time-slot-grid">
                  {slots.map((slot) => {
                    const isSelected = selectedTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        disabled={!slot.available}
                        onClick={() => slot.available && setTime(slot.time)}
                        className={[
                          "py-2 rounded-lg text-sm font-medium transition-all",
                          isSelected
                            ? "bg-brand-primary text-white shadow-sm"
                            : slot.available
                              ? "bg-white border border-gray-200 text-gray-800 hover:border-brand-primary hover:text-brand-primary"
                              : "bg-gray-100 text-gray-300 cursor-not-allowed line-through",
                        ].join(" ")}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
        {selectedTime && (
          <div className="flex-1 text-center">
            <span className="text-sm font-semibold text-brand-primary">
              {selectedTime}
            </span>
          </div>
        )}
        <button
          disabled={!selectedTime}
          onClick={() => setStep("customer")}
          className={[
            "text-sm font-semibold px-5 py-2.5 rounded-md flex items-center gap-2 transition",
            selectedTime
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
