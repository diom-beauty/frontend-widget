import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WidgetClientContext } from "../src/context/WidgetClientContext";
import { MasterReviewsDrawer } from "../src/components/MasterReviewsDrawer";

const mockMasterReviews = vi.fn();

function makeClient() {
  return {
    tenantSlug: "test-salon",
    getMasterReviews: mockMasterReviews,
  };
}

function Wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={qc}>
      <WidgetClientContext.Provider value={makeClient() as never}>
        <div className="diom-widget-root">{children}</div>
      </WidgetClientContext.Provider>
    </QueryClientProvider>
  );
}

const MOCK_REVIEWS = [
  { id: "r1", customerFirstName: "Анна", date: "2026-05-01", ratingOverall: 5, text: "Отличная работа!" },
  { id: "r2", customerFirstName: "Мария", date: "2026-04-20", ratingOverall: 4, text: "Хорошо." },
  { id: "r3", customerFirstName: "Елена", date: "2026-04-10", ratingOverall: 5 },
];

describe("MasterReviewsDrawer", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockMasterReviews.mockResolvedValue({ reviews: MOCK_REVIEWS, total: 3 });
  });

  it("shows loading state initially", () => {
    mockMasterReviews.mockReturnValue(new Promise(() => {}));
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    expect(screen.getByText(/Загружаем отзывы/i)).toBeTruthy();
  });

  it("renders reviews after loading", async () => {
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    await waitFor(() => expect(screen.getByText("Анна")).toBeTruthy());
    expect(screen.getByText("Отличная работа!")).toBeTruthy();
    expect(screen.getByText("Мария")).toBeTruthy();
  });

  it("shows master name in header", async () => {
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    expect(screen.getByText("Ольга Веселова")).toBeTruthy();
  });

  it("calls onClose when close button clicked", async () => {
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    const closeBtn = screen.getByLabelText("Закрыть");
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when backdrop clicked", async () => {
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    const backdrop = document.querySelector(".diom-drawer-backdrop");
    expect(backdrop).toBeTruthy();
    fireEvent.click(backdrop!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows empty state when no reviews", async () => {
    mockMasterReviews.mockResolvedValue({ reviews: [], total: 0 });
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    await waitFor(() => expect(screen.getByText(/Пока нет отзывов/i)).toBeTruthy());
  });

  it("shows error state on fetch failure", async () => {
    mockMasterReviews.mockRejectedValue(new Error("Network error"));
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    await waitFor(() => expect(screen.getByText(/Не удалось загрузить/i)).toBeTruthy());
  });

  it("switches filter and refetches", async () => {
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    await waitFor(() => expect(screen.getByText("Анна")).toBeTruthy());

    const filterBtn = screen.getByText("5 ★");
    fireEvent.click(filterBtn);

    await waitFor(() => expect(mockMasterReviews).toHaveBeenCalledWith("m1", {
      page: 1,
      ratingFilter: "5",
    }));
  });

  it("shows 'Загрузить ещё' when hasMore is true", async () => {
    mockMasterReviews.mockResolvedValue({ reviews: MOCK_REVIEWS, total: 10 });
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    await waitFor(() => expect(screen.getByText(/Загрузить ещё/i)).toBeTruthy());
  });

  it("does not show 'Загрузить ещё' when all loaded", async () => {
    mockMasterReviews.mockResolvedValue({ reviews: MOCK_REVIEWS, total: 3 });
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    await waitFor(() => expect(screen.queryByText(/Загрузить ещё/i)).toBeFalsy());
  });

  it("displays review without text gracefully", async () => {
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    await waitFor(() => expect(screen.getByText("Елена")).toBeTruthy());
    // Review r3 has no text — should not crash
  });

  it("shows review count", async () => {
    render(
      <Wrapper>
        <MasterReviewsDrawer masterId="m1" masterName="Ольга Веселова" onClose={onClose} />
      </Wrapper>,
    );
    await waitFor(() => expect(screen.getByText(/3 отзыва/i)).toBeTruthy());
  });
});
