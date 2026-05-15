import { create } from "zustand";
import type { Service, Master } from "../api/types";

export type BookingStep =
  | "service"
  | "master"
  | "date"
  | "time"
  | "customer"
  | "success";

export interface CustomerInfo {
  name: string;
  phone: string;
  comment: string;
}

interface BookingState {
  step: BookingStep;
  selectedServices: Service[];
  selectedMaster: Master | null; // null = any available
  selectedDate: Date | null;
  selectedTime: string | null; // "HH:mm"
  customer: CustomerInfo;
  confirmedBookingId: string | null;
  confirmedCode: string | null;

  // Actions
  setStep: (step: BookingStep) => void;
  goBack: () => void;
  toggleService: (service: Service) => void;
  setMaster: (master: Master | null) => void;
  setDate: (date: Date) => void;
  setTime: (time: string) => void;
  setCustomer: (info: CustomerInfo) => void;
  setConfirmed: (id: string, code: string) => void;
  reset: () => void;
}

const STEP_ORDER: BookingStep[] = [
  "service",
  "master",
  "date",
  "time",
  "customer",
  "success",
];

const initialState = {
  step: "service" as BookingStep,
  selectedServices: [] as Service[],
  selectedMaster: null,
  selectedDate: null,
  selectedTime: null,
  customer: { name: "", phone: "", comment: "" },
  confirmedBookingId: null,
  confirmedCode: null,
};

export const useBookingStore = create<BookingState>((set, get) => ({
  ...initialState,

  setStep: (step) => set({ step }),

  goBack: () => {
    const { step } = get();
    const idx = STEP_ORDER.indexOf(step);
    if (idx > 0) set({ step: STEP_ORDER[idx - 1] });
  },

  toggleService: (service) =>
    set((s) => {
      const exists = s.selectedServices.some((sv) => sv.id === service.id);
      return {
        selectedServices: exists
          ? s.selectedServices.filter((sv) => sv.id !== service.id)
          : [...s.selectedServices, service],
      };
    }),

  setMaster: (master) => set({ selectedMaster: master }),
  setDate: (date) => set({ selectedDate: date, selectedTime: null }),
  setTime: (time) => set({ selectedTime: time }),
  setCustomer: (info) => set({ customer: info }),

  setConfirmed: (id, code) =>
    set({ confirmedBookingId: id, confirmedCode: code, step: "success" }),

  reset: () => set(initialState),
}));

// Derived helpers (not stored, computed on call)
export function getTotalPrice(services: Service[]): number {
  return services.reduce((sum, s) => sum + s.priceFrom, 0);
}

export function getTotalDuration(services: Service[]): number {
  return services.reduce((sum, s) => sum + s.durationMinutes, 0);
}
