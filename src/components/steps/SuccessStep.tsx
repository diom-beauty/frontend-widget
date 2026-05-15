import { useState } from "react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useBookingStore } from "../../store/booking-store";

function CheckCircle() {
  return (
    <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
      <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    </div>
  );
}

interface Props {
  onSuccess?: (bookingId: string) => void;
}

export function SuccessStep({ onSuccess }: Props) {
  const {
    selectedServices,
    selectedMaster,
    selectedDate,
    selectedTime,
    confirmedBookingId,
    confirmedCode,
    reset,
  } = useBookingStore();

  const [noReviewRequest, setNoReviewRequest] = useState(false);

  const handleReset = () => {
    if (confirmedBookingId) onSuccess?.(confirmedBookingId);
    reset();
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center step-enter">
      <CheckCircle />

      <div className="mt-6 space-y-1">
        <h2 className="text-xl font-bold text-gray-900">Запись подтверждена!</h2>
        <p className="text-sm text-gray-500">
          Ждём вас. СМС с подтверждением отправлено на ваш телефон.
        </p>
      </div>

      {confirmedCode && (
        <div className="mt-5 bg-brand-primary/5 border border-brand-primary/20 rounded-xl px-6 py-4">
          <p className="text-xs text-gray-500 mb-1">Код записи</p>
          <p className="text-2xl font-bold tracking-widest text-brand-primary">
            {confirmedCode}
          </p>
        </div>
      )}

      <div className="mt-5 w-full bg-gray-50 rounded-xl p-4 text-left space-y-2">
        {selectedServices.map((s) => (
          <div key={s.id} className="flex justify-between text-sm">
            <span className="text-gray-700">{s.name}</span>
            <span className="text-gray-500">{s.durationMinutes} мин</span>
          </div>
        ))}

        {(selectedMaster !== undefined || selectedDate || selectedTime) && (
          <div className="pt-2 border-t border-gray-200 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Мастер</span>
              <span className="font-medium text-gray-900">
                {selectedMaster ? selectedMaster.name : "Любой свободный"}
              </span>
            </div>
            {selectedDate && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Дата</span>
                <span className="font-medium text-gray-900">
                  {format(selectedDate, "d MMMM yyyy", { locale: ru })}
                </span>
              </div>
            )}
            {selectedTime && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Время</span>
                <span className="font-medium text-gray-900">{selectedTime}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review request notice */}
      {!noReviewRequest && (
        <div className="mt-5 w-full bg-gray-50 rounded-xl px-4 py-3 text-left border border-gray-100">
          <p className="text-xs text-gray-600 leading-relaxed">
            💬 После визита мы пришлём ссылку для отзыва — это поможет другим клиентам выбрать мастера.
          </p>
          <button
            onClick={() => setNoReviewRequest(true)}
            className="mt-2 text-xs text-gray-400 hover:text-gray-500 underline focus:outline-none"
          >
            Не присылать запрос отзыва
          </button>
        </div>
      )}

      <button
        onClick={handleReset}
        className="mt-6 w-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-semibold py-3 rounded-xl transition shadow-sm"
      >
        Записаться ещё раз
      </button>

      <p className="mt-3 text-xs text-gray-400">
        Powered by{" "}
        <span className="font-semibold text-gray-500">DIOM Beauty</span>
      </p>
    </div>
  );
}
