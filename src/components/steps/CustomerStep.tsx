import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useBookingStore } from "../../store/booking-store";
import { useCreateBooking } from "../../hooks/useCreateBooking";
import { useWidgetClient } from "../../hooks/useWidgetClient";
import { SummaryCard } from "../SummaryCard";
import { getTotalPrice } from "../../store/booking-store";
import type { CustomerLoyaltyInfo } from "../../api/types";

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

// ─── Loyalty Section ─────────────────────────────────────────────────────────

function LoyaltySection({
  loyalty,
  totalPrice,
  useLoyalty,
  onToggle,
  pointsToRedeem,
  onPointsChange,
}: {
  loyalty: CustomerLoyaltyInfo;
  totalPrice: number;
  useLoyalty: boolean;
  onToggle: () => void;
  pointsToRedeem: number;
  onPointsChange: (n: number) => void;
}) {
  const maxPoints = Math.min(loyalty.availableForBooking, loyalty.balance);
  const savings = useLoyalty ? Math.min(pointsToRedeem, maxPoints) : 0;
  const finalPrice = totalPrice - savings;

  return (
    <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-xl p-4 space-y-3">
      <div className="flex items-start gap-2">
        <span className="text-xl flex-shrink-0">{loyalty.tierEmoji}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">
            {loyalty.firstName ? `Здравствуйте, ${loyalty.firstName}!` : "Здравствуйте!"}
          </p>
          <p className="text-xs text-gray-600 mt-0.5">
            У вас{" "}
            <span className="font-semibold text-brand-primary">
              {loyalty.balance.toLocaleString("ru-RU")} баллов
            </span>{" "}
            ({loyalty.tier} {loyalty.tierEmoji})
          </p>
          <p className="text-xs text-gray-400 mt-0.5">1 балл = 1 ₽</p>
        </div>
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={useLoyalty}
          onChange={onToggle}
          className="w-4 h-4 rounded accent-brand-primary flex-shrink-0"
        />
        <span className="text-sm text-gray-700">Использовать баллы для оплаты</span>
      </label>

      {useLoyalty && maxPoints > 0 && (
        <div className="space-y-2">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Сколько баллов потратить?{" "}
              <span className="text-gray-400 font-normal">
                (максимум {maxPoints.toLocaleString("ru-RU")})
              </span>
            </label>
            <input
              type="number"
              min={0}
              max={maxPoints}
              value={pointsToRedeem || ""}
              onChange={(e) => {
                const val = Math.min(
                  Math.max(0, parseInt(e.target.value, 10) || 0),
                  maxPoints,
                );
                onPointsChange(val);
              }}
              placeholder="0"
              className="w-full px-3 py-2 rounded-lg border border-brand-primary/30 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary bg-white"
            />
          </div>

          {savings > 0 && (
            <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-brand-primary/20">
              <span className="text-xs text-gray-500">К оплате</span>
              <div className="text-right">
                <span className="text-sm font-bold text-brand-primary">
                  {finalPrice.toLocaleString("ru-RU")} ₽
                </span>
                <span className="text-xs text-gray-400 ml-1.5 line-through">
                  {totalPrice.toLocaleString("ru-RU")} ₽
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {useLoyalty && maxPoints === 0 && (
        <p className="text-xs text-gray-500">
          Доступные баллы не могут быть применены к этому заказу
        </p>
      )}
    </div>
  );
}

// ─── Referral Section ────────────────────────────────────────────────────────

type ReferralStatus = "idle" | "loading" | "valid" | "invalid";

function ReferralSection({
  code,
  status,
  onCodeChange,
}: {
  code: string;
  status: ReferralStatus;
  onCodeChange: (v: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="text-xs text-brand-primary hover:underline focus:outline-none text-left"
      >
        Есть код приглашения?
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-gray-700 mb-1.5">
        Код приглашения
      </label>
      <div className="relative">
        <input
          type="text"
          value={code}
          onChange={(e) => onCodeChange(e.target.value.toUpperCase())}
          placeholder="FRIEND2026"
          autoCapitalize="characters"
          className={[
            "w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 transition pr-8",
            status === "valid"
              ? "border-success focus:ring-success/20 bg-success/5"
              : status === "invalid"
                ? "border-error focus:ring-error/20 bg-error-subtle/30"
                : "border-gray-200 focus:ring-brand-primary/20 focus:border-brand-primary",
          ].join(" ")}
        />
        {status === "loading" && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-gray-300 border-t-brand-primary rounded-full animate-spin" />
        )}
        {status === "valid" && (
          <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-success fill-current" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        )}
      </div>
      {status === "valid" && (
        <p className="text-xs text-success font-medium">
          ✓ Получите 500 баллов после первого визита
        </p>
      )}
      {status === "invalid" && code.length > 0 && (
        <p className="text-xs text-error">Код не найден</p>
      )}
    </div>
  );
}

// ─── CustomerStep ────────────────────────────────────────────────────────────

export function CustomerStep() {
  const {
    selectedServices,
    selectedMaster,
    selectedDate,
    selectedTime,
    setConfirmed,
    goBack,
  } = useBookingStore();

  const client = useWidgetClient();
  const createBooking = useCreateBooking();
  const totalPrice = getTotalPrice(selectedServices);

  // Loyalty state
  const [loyaltyInfo, setLoyaltyInfo] = useState<CustomerLoyaltyInfo | null>(null);
  const [useLoyalty, setUseLoyalty] = useState(false);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const lastLookedUpPhone = useRef("");

  // Referral state
  const [referralCode, setReferralCode] = useState("");
  const [referralStatus, setReferralStatus] = useState<ReferralStatus>("idle");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { phone: "+7" },
  });

  // Debounced referral code validation
  useEffect(() => {
    if (!referralCode.trim()) {
      setReferralStatus("idle");
      return;
    }
    setReferralStatus("loading");
    const timer = setTimeout(async () => {
      try {
        await client.validateReferralCode(referralCode.trim());
        setReferralStatus("valid");
      } catch {
        setReferralStatus("invalid");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [referralCode, client]);

  const handlePhoneLookup = async (phone: string) => {
    const normalized = normalizePhone(phone);
    if (normalized === lastLookedUpPhone.current) return;
    // Basic check: at least 11 digits
    if (normalized.replace(/\D/g, "").length < 11) return;
    lastLookedUpPhone.current = normalized;
    try {
      const result = await client.lookupCustomer(normalized);
      if (result.exists && result.loyalty) {
        setLoyaltyInfo(result.loyalty);
      } else {
        setLoyaltyInfo(null);
        setUseLoyalty(false);
        setLoyaltyPoints(0);
      }
    } catch {
      // Graceful degradation — hide loyalty section silently
      setLoyaltyInfo(null);
    }
  };

  const phoneRegister = register("phone");

  const onSubmit = async (data: FormData) => {
    if (!selectedDate || !selectedTime) return;
    try {
      const result = await createBooking.mutateAsync({
        tenantSlug: "",
        serviceIds: selectedServices.map((s) => s.id),
        masterId: selectedMaster?.id ?? null,
        date: format(selectedDate, "yyyy-MM-dd"),
        time: selectedTime,
        customerName: data.name,
        customerPhone: normalizePhone(data.phone),
        customerComment: data.comment,
        applyLoyaltyPoints: useLoyalty && loyaltyPoints > 0 ? loyaltyPoints : undefined,
        referralCode: referralStatus === "valid" && referralCode ? referralCode : undefined,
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
          <h3 className="text-sm font-medium text-gray-700">Ваши данные</h3>
          <p className="text-xs text-gray-500 mt-1">Нужны для подтверждения записи</p>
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
                {...phoneRegister}
                onBlur={(e) => {
                  void phoneRegister.onBlur(e);
                  void handlePhoneLookup(e.target.value);
                }}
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

          {/* Loyalty section — shown only for returning customers */}
          {loyaltyInfo && (
            <LoyaltySection
              loyalty={loyaltyInfo}
              totalPrice={totalPrice}
              useLoyalty={useLoyalty}
              onToggle={() => {
                setUseLoyalty((v) => !v);
                if (useLoyalty) setLoyaltyPoints(0);
              }}
              pointsToRedeem={loyaltyPoints}
              onPointsChange={setLoyaltyPoints}
            />
          )}

          {/* Referral code */}
          <ReferralSection
            code={referralCode}
            status={referralStatus}
            onCodeChange={setReferralCode}
          />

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
