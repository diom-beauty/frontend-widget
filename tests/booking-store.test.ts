import { describe, it, expect, beforeEach } from "vitest";
import { useBookingStore, getTotalPrice, getTotalDuration } from "../src/store/booking-store";
import type { Service } from "../src/api/types";

const mockService: Service = {
  id: "s1",
  categoryId: "hair",
  name: "Стрижка",
  description: "Тест",
  durationMinutes: 60,
  priceFrom: 3500,
};

const mockService2: Service = {
  id: "s2",
  categoryId: "hair",
  name: "Окрашивание",
  description: "Тест 2",
  durationMinutes: 90,
  priceFrom: 5500,
};

describe("booking store", () => {
  beforeEach(() => {
    useBookingStore.getState().reset();
  });

  it("starts on service step", () => {
    expect(useBookingStore.getState().step).toBe("service");
  });

  it("toggles services", () => {
    const { toggleService } = useBookingStore.getState();
    toggleService(mockService);
    expect(useBookingStore.getState().selectedServices).toHaveLength(1);
    toggleService(mockService);
    expect(useBookingStore.getState().selectedServices).toHaveLength(0);
  });

  it("can select multiple services", () => {
    const { toggleService } = useBookingStore.getState();
    toggleService(mockService);
    toggleService(mockService2);
    expect(useBookingStore.getState().selectedServices).toHaveLength(2);
  });

  it("sets master to null for any available", () => {
    useBookingStore.getState().setMaster(null);
    expect(useBookingStore.getState().selectedMaster).toBeNull();
  });

  it("navigates steps forward and back", () => {
    useBookingStore.getState().setStep("master");
    expect(useBookingStore.getState().step).toBe("master");
    useBookingStore.getState().goBack();
    expect(useBookingStore.getState().step).toBe("service");
  });

  it("goBack does nothing on first step", () => {
    useBookingStore.getState().goBack();
    expect(useBookingStore.getState().step).toBe("service");
  });

  it("sets confirmed and moves to success", () => {
    useBookingStore.getState().setConfirmed("bk_123", "ABC123");
    expect(useBookingStore.getState().step).toBe("success");
    expect(useBookingStore.getState().confirmedBookingId).toBe("bk_123");
    expect(useBookingStore.getState().confirmedCode).toBe("ABC123");
  });

  it("resets all state", () => {
    useBookingStore.getState().toggleService(mockService);
    useBookingStore.getState().setStep("date");
    useBookingStore.getState().reset();
    expect(useBookingStore.getState().step).toBe("service");
    expect(useBookingStore.getState().selectedServices).toHaveLength(0);
  });
});

describe("getTotalPrice", () => {
  it("returns 0 for empty selection", () => {
    expect(getTotalPrice([])).toBe(0);
  });

  it("sums priceFrom for all services", () => {
    expect(getTotalPrice([mockService, mockService2])).toBe(9000);
  });
});

describe("getTotalDuration", () => {
  it("sums durations", () => {
    expect(getTotalDuration([mockService, mockService2])).toBe(150);
  });
});
