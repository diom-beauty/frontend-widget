import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useBookingStore } from "../../store/booking-store";
import { useCreateBooking } from "../../hooks/useCreateBooking";
import { SummaryCard } from "../SummaryCard";

const schema = z.object({
  name: z.string().min(2, "Введите имя (минимум 2 символа)"),
  phone: z
    .string()
    .regex(
      /^(\+7|8)?[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/,
      "Введите корректный номер телефона",
    ),
  comment: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("8")) return "+7" + digits.slice(1);
  if (digits.startsWith("7")) return "+" + digits;
  return "+" + digits;
}

export function CustomerStep() {
  const {
    selectedServices,
    selectedMaster,
    selectedDate,
    selectedTime,
    setConfirmed,
    goBack,
  } = useBookingStore();

  const createBooking = useCreateBooking();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { phone: "+7" },
  });

  const onSubmit = async (data: FormData) => {
    if (!selectedDate || !selectedTime) return;
    try {
      const result = await createBooking.mutateAsync({
        tenantSlug: "", // injected by context — client handles this
        serviceIds: selectedServices.map((s) => s.id),
        masterId: selectedMaster?.id ?? null,
        date: format(selectedDate, "yyyy-MM-dd"),
        time: selectedTime,
        customerName: data.name,
        customerPhone: normalizePhone(data.phone),
        customerComment: data.comment,
      });
      setConfirmed(result.id, result.confirmationCode);
    } catch {
      // error shown via mutation state
    }
  };

  return (
    <>
      <div className="flex-1 widget-scroll">
        <div className="px-6 pt-4 pb-2">
          <h3 className="text-sm font-medium text-gray-700">
            Ваши данные
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Нужны для подтверждения записи
          </p>
        </div>

        <form id="customer-form" onSubmit={handleSubmit(onSubmit)} className="px-6 pb-6 space-y-4 step-enter">
          {/* Summary */}
          <SummaryCard
            services={selectedServices}
            master={selectedMaster}
            date={selectedDate}
            time={selectedTime}
          />

          {/* Fields */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Имя <span className="text-error">*</span>
              </label>
              <input
                {...register("name")}
                type="text"
                placeholder="Ваше имя"
                autoComplete="given-name"
                className={[
                  "w-full px-3 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2",
                  errors.name
                    ? "border-error focus:ring-error/20 bg-error-subtle/30"
                    : "border-gray-200 focus:ring-brand-primary/20 focus:border-brand-primary",
                ].join(" ")}
              />
              {errors.name && (
                <p className="text-xs text-error mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Телефон <span className="text-error">*</span>
              </label>
              <input
                {...register("phone")}
                type="tel"
                placeholder="+7 (999) 123-45-67"
                autoComplete="tel"
                className={[
                  "w-full px-3 py-2.5 rounded-lg border text-sm transition focus:outline-none focus:ring-2",
                  errors.phone
                    ? "border-error focus:ring-error/20 bg-error-subtle/30"
                    : "border-gray-200 focus:ring-brand-primary/20 focus:border-brand-primary",
                ].join(" ")}
              />
              {errors.phone && (
                <p className="text-xs text-error mt-1">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Комментарий
              </label>
              <textarea
                {...register("comment")}
                placeholder="Пожелания к записи (необязательно)"
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition resize-none"
              />
            </div>
          </div>

          {/* Error from mutation */}
          {createBooking.isError && (
            <div className="bg-error-subtle border border-error/20 rounded-lg px-4 py-3">
              <p className="text-xs text-error-strong font-medium">
                {createBooking.error instanceof Error
                  ? createBooking.error.message
                  : "Ошибка при создании записи. Попробуйте ещё раз."}
              </p>
            </div>
          )}

          <p className="text-xs text-gray-400 leading-relaxed">
            Нажимая «Записаться», вы соглашаетесь с{" "}
            <span className="text-brand-primary cursor-pointer">
              условиями использования
            </span>{" "}
            сервиса DIOM Beauty.
          </p>
        </form>
      </div>

      <div
        className="px-6 py-4 bg-white border-t border-gray-100 flex items-center justify-between gap-4"
        style={{ boxShadow: "0 -4px 12px rgba(0,0,0,0.05)" }}
      >
        <button
          onClick={goBack}
          disabled={createBooking.isPending}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition disabled:opacity-40"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Назад
        </button>
        <button
          type="submit"
          form="customer-form"
          disabled={createBooking.isPending}
          className="bg-brand-primary hover:bg-brand-primary-hover disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-md flex items-center gap-2 transition shadow-sm"
        >
          {createBooking.isPending ? (
            <>
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Отправляем...
            </>
          ) : (
            <>
              Записаться
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </>
          )}
        </button>
      </div>
    </>
  );
}
