import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

// Mock the API client so tests don't need real network
vi.mock("../src/api/client", () => ({
  WidgetApiClient: vi.fn().mockImplementation(() => ({
    tenantSlug: "test-salon",
    getCatalog: vi.fn().mockResolvedValue({
      salonName: "Test Salon",
      salonTagline: "Test tagline",
      categories: [{ id: "hair", name: "Волосы", emoji: "💇", order: 1 }],
      services: [
        {
          id: "s1",
          categoryId: "hair",
          name: "Стрижка",
          description: "Описание",
          durationMinutes: 60,
          priceFrom: 3500,
        },
      ],
    }),
    getMasters: vi.fn().mockResolvedValue({ masters: [] }),
    getAvailability: vi.fn().mockResolvedValue({ date: "2026-05-20", slots: [] }),
    createBooking: vi.fn().mockResolvedValue({
      id: "bk_test",
      confirmationCode: "TEST01",
      date: "2026-05-20",
      time: "10:00",
      serviceName: "Стрижка",
      masterName: "Любой",
      totalPrice: 3500,
      salonName: "Test Salon",
    }),
  })),
}));

import { App } from "../src/App";
import { useBookingStore } from "../src/store/booking-store";

const testConfig = {
  tenantSlug: "test-salon",
  apiBaseUrl: "http://localhost:8000",
};

describe("widget mount", () => {
  beforeEach(() => {
    useBookingStore.getState().reset();
  });

  it("renders without crashing", () => {
    const { container } = render(
      <App config={testConfig} />,
    );
    expect(container.firstChild).toBeTruthy();
  });

  it("has diom-widget-root class for style isolation", () => {
    const { container } = render(<App config={testConfig} />);
    const root = container.querySelector(".diom-widget-root");
    expect(root).toBeTruthy();
  });

  it("shows step 1 progress", () => {
    render(<App config={testConfig} />);
    expect(screen.getByText(/Шаг 1 из 5/i)).toBeTruthy();
  });

  it("mounts into arbitrary div element", () => {
    const mountEl = document.createElement("div");
    document.body.appendChild(mountEl);
    render(<App config={testConfig} />, { container: mountEl });
    expect(mountEl.querySelector(".diom-widget-root")).toBeTruthy();
    document.body.removeChild(mountEl);
  });
});
