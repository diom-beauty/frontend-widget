import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WidgetClientContext } from "../src/context/WidgetClientContext";
import { CustomerStep } from "../src/components/steps/CustomerStep";
import { useBookingStore } from "../src/store/booking-store";
import type { Service } from "../src/api/types";

const mockCreateBooking = vi.fn();
const mockLookupCustomer = vi.fn();
const mockValidateReferral = vi.fn();

function makeClient() {
  return {
    tenantSlug: "test-salon",
    createBooking: mockCreateBooking,
    lookupCustomer: mockLookupCustomer,
    validateReferralCode: mockValidateReferral,
  };
}

function Wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return (
    <QueryClientProvider client={qc}>
      <WidgetClientContext.Provider value={makeClient() as never}>
        <div className="diom-widget-root">{children}</div>
      </WidgetClientContext.Provider>
    </QueryClientProvider>
  );
}

const mockService: Service = {
  id: "s1",
  categoryId: "hair",
  name: "Стрижка",
  description: "Описание",
  durationMinutes: 60,
  priceFrom: 3500,
};

function setupStore() {
  const store = useBookingStore.getState();
  store.reset();
  store.toggleService(mockService);
  store.setDate(new Date("2026-06-10"));
  store.setTime("10:00");
}

describe("CustomerStep — loyalty section", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupStore();
  });

  it("does not show loyalty section before phone lookup", () => {
    mockLookupCustomer.mockResolvedValue({ exists: false });
    render(<Wrapper><CustomerStep /></Wrapper>);
    expect(screen.queryByText(/баллов/i)).toBeFalsy();
  });

  it("shows loyalty section after phone blur with returning customer", async () => {
    mockLookupCustomer.mockResolvedValue({
      exists: true,
      loyalty: {
        balance: 1250,
        tier: "Серебро",
        tierEmoji: "🥈",
        availableForBooking: 1250,
        firstName: "Анна",
      },
    });

    render(<Wrapper><CustomerStep /></Wrapper>);
    const phoneInput = screen.getByPlaceholderText("+7 (999) 123-45-67");
    await userEvent.type(phoneInput, "+79991234567");
    fireEvent.blur(phoneInput);

    await waitFor(() => expect(screen.getByText(/Здравствуйте, Анна/i)).toBeTruthy());
    expect(screen.getByText(/1 250 баллов/i)).toBeTruthy();
    expect(screen.getByText(/Серебро/i)).toBeTruthy();
  });

  it("hides loyalty section when customer not found", async () => {
    mockLookupCustomer.mockResolvedValue({ exists: false });

    render(<Wrapper><CustomerStep /></Wrapper>);
    const phoneInput = screen.getByPlaceholderText("+7 (999) 123-45-67");
    await userEvent.type(phoneInput, "+79990000000");
    fireEvent.blur(phoneInput);

    await waitFor(() => expect(mockLookupCustomer).toHaveBeenCalled());
    expect(screen.queryByText(/баллов/i)).toBeFalsy();
  });

  it("hides loyalty section silently on lookup error", async () => {
    mockLookupCustomer.mockRejectedValue(new Error("Server error"));

    render(<Wrapper><CustomerStep /></Wrapper>);
    const phoneInput = screen.getByPlaceholderText("+7 (999) 123-45-67");
    await userEvent.type(phoneInput, "+79991234567");
    fireEvent.blur(phoneInput);

    await waitFor(() => expect(mockLookupCustomer).toHaveBeenCalled());
    expect(screen.queryByText(/баллов/i)).toBeFalsy();
  });

  it("loyalty checkbox toggles points input", async () => {
    mockLookupCustomer.mockResolvedValue({
      exists: true,
      loyalty: { balance: 1250, tier: "Серебро", tierEmoji: "🥈", availableForBooking: 1250, firstName: "Анна" },
    });

    render(<Wrapper><CustomerStep /></Wrapper>);
    const phoneInput = screen.getByPlaceholderText("+7 (999) 123-45-67");
    await userEvent.type(phoneInput, "+79991234567");
    fireEvent.blur(phoneInput);

    await waitFor(() => expect(screen.getByText(/Использовать баллы/i)).toBeTruthy());
    const checkbox = screen.getByRole("checkbox", { name: /Использовать баллы/i });
    expect(screen.queryByPlaceholderText("0")).toBeFalsy();

    fireEvent.click(checkbox);
    await waitFor(() => expect(screen.getByPlaceholderText("0")).toBeTruthy());
  });

  it("shows savings calculation when points entered", async () => {
    mockLookupCustomer.mockResolvedValue({
      exists: true,
      loyalty: { balance: 1250, tier: "Серебро", tierEmoji: "🥈", availableForBooking: 1250 },
    });

    render(<Wrapper><CustomerStep /></Wrapper>);
    const phoneInput = screen.getByPlaceholderText("+7 (999) 123-45-67");
    await userEvent.type(phoneInput, "+79991234567");
    fireEvent.blur(phoneInput);

    await waitFor(() => expect(screen.getByText(/Использовать баллы/i)).toBeTruthy());
    fireEvent.click(screen.getByRole("checkbox", { name: /Использовать баллы/i }));
    await waitFor(() => expect(screen.getByPlaceholderText("0")).toBeTruthy());

    const pointsInput = screen.getByPlaceholderText("0");
    await userEvent.clear(pointsInput);
    await userEvent.type(pointsInput, "500");

    await waitFor(() => expect(screen.getByText(/К оплате/i)).toBeTruthy());
    // Total was 3500, minus 500 points = 3000
    expect(screen.getByText(/3 000 ₽/)).toBeTruthy();
  });
});

describe("CustomerStep — referral code section", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupStore();
    mockLookupCustomer.mockResolvedValue({ exists: false });
  });

  it("shows collapsed referral link by default", () => {
    render(<Wrapper><CustomerStep /></Wrapper>);
    expect(screen.getByText(/Есть код приглашения/i)).toBeTruthy();
    expect(screen.queryByPlaceholderText("FRIEND2026")).toBeFalsy();
  });

  it("expands referral input on click", async () => {
    render(<Wrapper><CustomerStep /></Wrapper>);
    fireEvent.click(screen.getByText(/Есть код приглашения/i));
    expect(screen.getByPlaceholderText("FRIEND2026")).toBeTruthy();
  });

  it("shows valid state for correct code", async () => {
    mockValidateReferral.mockResolvedValue({ valid: true, referralCode: "FRIEND2026" });

    render(<Wrapper><CustomerStep /></Wrapper>);
    fireEvent.click(screen.getByText(/Есть код приглашения/i));

    const input = screen.getByPlaceholderText("FRIEND2026");
    fireEvent.change(input, { target: { value: "FRIEND2026" } });

    await waitFor(
      () => expect(screen.getByText(/Получите 500 баллов/i)).toBeTruthy(),
      { timeout: 2000 },
    );
  }, 8000);

  it("shows invalid state for wrong code", async () => {
    mockValidateReferral.mockRejectedValue(new Error("NOT_FOUND"));

    render(<Wrapper><CustomerStep /></Wrapper>);
    fireEvent.click(screen.getByText(/Есть код приглашения/i));

    const input = screen.getByPlaceholderText("FRIEND2026");
    fireEvent.change(input, { target: { value: "BADCODE" } });

    await waitFor(
      () => expect(screen.getByText(/Код не найден/i)).toBeTruthy(),
      { timeout: 2000 },
    );
  }, 8000);

  it("uppercases referral input value", async () => {
    render(<Wrapper><CustomerStep /></Wrapper>);
    fireEvent.click(screen.getByText(/Есть код приглашения/i));

    const input = screen.getByPlaceholderText("FRIEND2026") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "friend2026" } });
    expect(input.value).toBe("FRIEND2026");
  });
});

describe("CustomerStep — form integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupStore();
    mockLookupCustomer.mockResolvedValue({ exists: false });
  });

  it("renders all form fields", () => {
    render(<Wrapper><CustomerStep /></Wrapper>);
    expect(screen.getByPlaceholderText("Ваше имя")).toBeTruthy();
    expect(screen.getByPlaceholderText("+7 (999) 123-45-67")).toBeTruthy();
    expect(screen.getByPlaceholderText(/Пожелания/i)).toBeTruthy();
  });

  it("shows validation error for short name", async () => {
    render(<Wrapper><CustomerStep /></Wrapper>);
    const nameInput = screen.getByPlaceholderText("Ваше имя");
    await userEvent.type(nameInput, "A");

    // Submit via form element directly (external submit button + form= attr has jsdom limitations)
    const form = document.getElementById("customer-form")!;
    fireEvent.submit(form);

    await waitFor(() => expect(screen.getByText(/минимум 2 символа/i)).toBeTruthy());
  });
});
