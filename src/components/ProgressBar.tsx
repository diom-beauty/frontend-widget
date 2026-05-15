import type { BookingStep } from "../store/booking-store";

const STEPS: { key: BookingStep; label: string }[] = [
  { key: "service", label: "Услуга" },
  { key: "master", label: "Мастер" },
  { key: "date", label: "Дата" },
  { key: "time", label: "Время" },
  { key: "customer", label: "Данные" },
];

interface Props {
  currentStep: BookingStep;
}

export function ProgressBar({ currentStep }: Props) {
  const currentIdx = STEPS.findIndex((s) => s.key === currentStep);

  if (currentStep === "success") return null;

  return (
    <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-gray-600">
          Шаг {currentIdx + 1} из {STEPS.length}:{" "}
          <span className="text-gray-900">{STEPS[currentIdx]?.label}</span>
        </p>
        <div className="flex items-center gap-1.5">
          {STEPS.map((step, idx) => (
            <div
              key={step.key}
              className={[
                "rounded-full transition-all duration-300",
                idx === currentIdx
                  ? "w-5 h-2 bg-brand-primary"
                  : idx < currentIdx
                    ? "w-2 h-2 bg-brand-primary/50"
                    : "w-2 h-2 bg-gray-300",
              ].join(" ")}
            />
          ))}
        </div>
      </div>
      <div className="h-0.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-primary rounded-full transition-all duration-500"
          style={{ width: `${((currentIdx + 1) / STEPS.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
