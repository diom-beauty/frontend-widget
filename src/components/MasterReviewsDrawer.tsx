import { useState, useEffect, useCallback } from "react";
import type { Review } from "../api/types";
import { useWidgetClient } from "../hooks/useWidgetClient";

type RatingFilter = "all" | "5" | "4+";

function StarRating({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} из ${max}`}>
      {Array.from({ length: max }).map((_, i) => (
        <svg
          key={i}
          className={`w-3.5 h-3.5 flex-shrink-0 ${i < rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const date = new Date(review.date);
  const formatted = date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="py-4 border-b border-gray-100 last:border-0">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium text-gray-900">{review.customerFirstName}</span>
        <span className="text-xs text-gray-400">{formatted}</span>
      </div>
      <StarRating rating={review.ratingOverall} />
      {review.text && (
        <p className="text-sm text-gray-600 mt-2 leading-relaxed">{review.text}</p>
      )}
      {review.photoUrls && review.photoUrls.length > 0 && (
        <div className="flex gap-2 mt-2 flex-wrap">
          {review.photoUrls.map((url, i) => (
            <img
              key={i}
              src={url}
              alt={`Фото ${i + 1}`}
              className="w-16 h-16 rounded-lg object-cover border border-gray-100"
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface Props {
  masterId: string;
  masterName: string;
  onClose: () => void;
}

export function MasterReviewsDrawer({ masterId, masterName, onClose }: Props) {
  const client = useWidgetClient();
  const [filter, setFilter] = useState<RatingFilter>("all");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const fetchReviews = useCallback(
    async (targetPage: number, targetFilter: RatingFilter, append: boolean) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(false);
      try {
        const data = await client.getMasterReviews(masterId, {
          page: targetPage,
          ratingFilter: targetFilter,
        });
        setReviews((prev) => (append ? [...prev, ...data.reviews] : data.reviews));
        setTotal(data.total);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [client, masterId],
  );

  useEffect(() => {
    setPage(1);
    fetchReviews(1, filter, false);
  }, [filter, fetchReviews]);

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchReviews(next, filter, true);
  };

  const hasMore = reviews.length < total;

  const filterLabels: Record<RatingFilter, string> = {
    all: "Все",
    "5": "5 ★",
    "4+": "4+",
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="diom-drawer-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        className="diom-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Отзывы — ${masterName}`}
      >
        <div className="diom-drawer-handle" />

        {/* Header */}
        <div className="px-5 pt-3 pb-3 flex items-center justify-between border-b border-gray-100 flex-shrink-0">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Отзывы</h2>
            <p className="text-xs text-gray-500">{masterName}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition"
            aria-label="Закрыть"
          >
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Filter chips */}
        <div className="px-5 py-3 flex gap-2 flex-shrink-0">
          {(["all", "5", "4+"] as RatingFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={[
                "px-3 py-1.5 rounded-full text-xs font-medium transition",
                filter === f
                  ? "bg-brand-primary text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200",
              ].join(" ")}
            >
              {filterLabels[f]}
            </button>
          ))}
          {!loading && total > 0 && (
            <span className="ml-auto text-xs text-gray-400 self-center">
              {total} {total === 1 ? "отзыв" : total < 5 ? "отзыва" : "отзывов"}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="diom-drawer-scroll px-5 pb-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="w-7 h-7 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-400">Загружаем отзывы...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-2xl mb-2">⚠️</p>
              <p className="text-sm text-gray-500">Не удалось загрузить отзывы</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-3xl mb-3">💬</p>
              <p className="text-sm font-medium text-gray-700">Пока нет отзывов</p>
              <p className="text-xs text-gray-400 mt-1">
                {filter !== "all" ? "Попробуйте другой фильтр" : "Станьте первым!"}
              </p>
            </div>
          ) : (
            <>
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}

              {hasMore && (
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="w-full mt-4 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
                >
                  {loadingMore ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                      Загружаем...
                    </span>
                  ) : (
                    "Загрузить ещё"
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
