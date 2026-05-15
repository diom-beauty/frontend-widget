import { format } from "date-fns";
import { ru } from "date-fns/locale";
import type { Service, Master } from "../api/types";
import { getTotalDuration, getTotalPrice } from "../store/booking-store";

interface Props {
  services: Service[];
  master: Master | null;
  date: Date | null;
  time: string | null;
  compact?: boolean;
}

function formatPrice(n: number) {
  return n.toLocaleString("ru-RU") + " ₽";
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} мин`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} ч ${m} мин` : `${h} ч`;
}

export function SummaryCard({ services, master, date, time, compact }: Props) {
  if (services.length === 0) return null;

  const total = getTotalPrice(services);
  const duration = getTotalDuration(services);

  if (compact) {
    return (
      <div className="flex-1">
        <p className="text-xs text-gray-500">
          {services.length === 1 ? services[0].name : `${services.length} услуги`}
        </p>
        <p className="text-base font-semibold text-gray-900">
          от {formatPrice(total)}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
        Выбрано
      </p>

      {services.map((s) => (
        <div key={s.id} className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-gray-900">{s.name}</p>
            <p className="text-xs text-gray-500">{formatDuration(s.durationMinutes)}</p>
          </div>
          <p className="text-sm font-semibold text-gray-900 flex-shrink-0">
            от {formatPrice(s.priceFrom)}
          </p>
        </div>
      ))}

      {services.length > 1 && (
        <div className="pt-2 border-t border-gray-200 flex justify-between">
          <span className="text-sm font-semibold text-gray-700">Итого</span>
          <span className="text-sm font-semibold text-gray-900">
            от {formatPrice(total)}
          </span>
        </div>
      )}

      {(master !== undefined || date || time) && (
        <div className="pt-2 border-t border-gray-200 space-y-1">
          {master !== undefined && (
            <p className="text-xs text-gray-600">
              Мастер:{" "}
              <span className="font-medium">
                {master ? master.name : "Любой свободный"}
              </span>
            </p>
          )}
          {date && (
            <p className="text-xs text-gray-600">
              Дата:{" "}
              <span className="font-medium">
                {format(date, "d MMMM yyyy", { locale: ru })}
              </span>
            </p>
          )}
          {time && (
            <p className="text-xs text-gray-600">
              Время: <span className="font-medium">{time}</span>
            </p>
          )}
        </div>
      )}

      <p className="text-xs text-gray-400">
        Длительность: {formatDuration(duration)}
      </p>
    </div>
  );
}
