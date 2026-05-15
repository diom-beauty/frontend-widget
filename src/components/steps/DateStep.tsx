import { useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  isToday,
  isPast,
  addMonths,
  subMonths,
  startOfDay,
} from "date-fns";
import { ru } from "date-fns/locale";
import { useBookingStore } from "../../store/booking-store";

const DOW = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function ChevronIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d={dir === "left" ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
      />
    </svg>
  );
}

interface CalendarProps {
  value: Date | null;
  onChange: (date: Date) => void;
}

function Calendar({ value, onChange }: CalendarProps) {
  const [viewDate, setViewDate] = useState(value ?? new Date());
  const today = startOfDay(new Date());

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  return (
    <div className="diom-calendar">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setViewDate((d) => subMonths(d, 1))}
          disabled={
            viewDate.getMonth() === today.getMonth() &&
            viewDate.getFullYear() === today.getFullYear()
          }
          className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition text-gray-600"
        >
          <ChevronIcon dir="left" />
        </button>
        <h3 className="text-sm font-semibold text-gray-900 capitalize">
          {format(viewDate, "LLLL yyyy", { locale: ru })}
        </h3>
        <button
          onClick={() => setViewDate((d) => addMonths(d, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition text-gray-600"
        >
          <ChevronIcon dir="right" />
        </button>
      </div>

      {/* DOW headers */}
      <div className="diom-calendar-grid mb-1">
        {DOW.map((d) => (
          <div
            key={d}
            className="text-xs font-medium text-gray-400 text-center py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="diom-calendar-grid">
        {days.map((day) => {
          const disabled = isPast(day) && !isToday(day);
          const selected = value ? isSameDay(day, value) : false;
          const todayDay = isToday(day);
          const otherMonth = !isSameMonth(day, viewDate);

          return (
            <button
              key={day.toISOString()}
              disabled={disabled}
              onClick={() => !disabled && onChange(day)}
              className={[
                "diom-calendar-day",
                selected && "selected",
                todayDay && !selected && "today",
                disabled && "disabled",
                otherMonth && !selected && "other-month",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DateStep() {
  const { selectedDate, selectedServices, selectedMaster, setDate, setStep, goBack } =
    useBookingStore();

  const handleDateSelect = (date: Date) => {
    setDate(date);
  };

  return (
    <>
      <div className="flex-1 widget-scroll">
        <div className="px-6 pt-4 pb-2">
          <h3 className="text-sm font-medium text-gray-700">Выберите дату</h3>
          {selectedMaster && (
            <p className="text-xs text-gray-500 mt-1">
              Мастер: <span className="font-medium">{selectedMaster.name}</span>
            </p>
          )}
        </div>

        <div className="px-6 pb-6 step-enter">
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <Calendar value={selectedDate} onChange={handleDateSelect} />
          </div>

          {selectedDate && (
            <div className="mt-4 bg-brand-primary/5 border border-brand-primary/20 rounded-xl px-4 py-3">
              <p className="text-sm font-medium text-brand-primary">
                {format(selectedDate, "EEEE, d MMMM yyyy", { locale: ru })
                  .replace(/^./, (c) => c.toUpperCase())}
              </p>
            </div>
          )}

          {/* Summary */}
          {selectedServices.length > 0 && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Выбранные услуги
              </p>
              {selectedServices.map((s) => (
                <div key={s.id} className="flex items-center justify-between text-xs py-0.5">
                  <span className="text-gray-700">{s.name}</span>
                  <span className="text-gray-500">{s.durationMinutes} мин</span>
                </div>
              ))}
            </div>
          )}
        </div>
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
        <button
          disabled={!selectedDate}
          onClick={() => setStep("time")}
          className={[
            "text-sm font-semibold px-5 py-2.5 rounded-md flex items-center gap-2 transition",
            selectedDate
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
