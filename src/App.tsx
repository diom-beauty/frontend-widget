import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WidgetClientContext } from "./context/WidgetClientContext";
import { WidgetApiClient } from "./api/client";
import { useBookingStore } from "./store/booking-store";
import { ProgressBar } from "./components/ProgressBar";
import { ServiceStep } from "./components/steps/ServiceStep";
import { MasterStep } from "./components/steps/MasterStep";
import { DateStep } from "./components/steps/DateStep";
import { TimeStep } from "./components/steps/TimeStep";
import { CustomerStep } from "./components/steps/CustomerStep";
import { SuccessStep } from "./components/steps/SuccessStep";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

export interface DiomWidgetConfig {
  tenantSlug: string;
  apiBaseUrl?: string;
  locationId?: string;
  primaryColor?: string;
  language?: "ru" | "en";
  showMasterStep?: boolean;
  preselectedServiceId?: string;
  onSuccess?: (bookingId: string) => void;
}

function WidgetContent({ config }: { config: DiomWidgetConfig }) {
  const { step } = useBookingStore();

  switch (step) {
    case "service":
      return <ServiceStep />;
    case "master":
      if (config.showMasterStep === false) {
        useBookingStore.getState().setStep("date");
        return null;
      }
      return <MasterStep />;
    case "date":
      return <DateStep />;
    case "time":
      return <TimeStep />;
    case "customer":
      return <CustomerStep />;
    case "success":
      return <SuccessStep onSuccess={config.onSuccess} />;
  }
}

function SalonHeader() {
  return (
    <div className="bg-gradient-to-br from-white to-gray-50 px-6 pt-6 pb-5 text-center border-b border-gray-100">
      <div className="flex items-baseline justify-center gap-1.5">
        <span className="text-xl font-bold tracking-tight text-gray-900">
          Veselova
        </span>
        <span className="font-serif-italic text-lg text-brand-accent">Beauty</span>
      </div>
      <p className="font-serif-italic text-sm text-gray-500 mt-0.5">
        Премиум-салон в Санкт-Петербурге
      </p>
    </div>
  );
}

export function App({ config }: { config: DiomWidgetConfig }) {
  const client = new WidgetApiClient(
    config.apiBaseUrl ?? "https://api.diombeauty.io",
    config.tenantSlug,
  );

  const { step } = useBookingStore();

  return (
    <QueryClientProvider client={queryClient}>
      <WidgetClientContext.Provider value={client}>
        <div className="diom-widget-root">
          <div
            className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col mx-auto w-full"
            style={{ maxWidth: 480, maxHeight: "90vh", minHeight: 520 }}
          >
            <SalonHeader />
            <ProgressBar currentStep={step} />
            <div className="flex flex-col flex-1 overflow-hidden min-h-0">
              <WidgetContent config={config} />
            </div>
          </div>
        </div>
      </WidgetClientContext.Provider>
    </QueryClientProvider>
  );
}
