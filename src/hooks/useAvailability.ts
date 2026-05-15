import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useWidgetClient } from "./useWidgetClient";

export function useAvailability(params: {
  masterId: string | null;
  date: Date | null;
  serviceIds: string[];
}) {
  const client = useWidgetClient();
  const enabled =
    params.date !== null && params.serviceIds.length > 0;

  return useQuery({
    queryKey: [
      "availability",
      client.tenantSlug,
      params.masterId,
      params.date ? format(params.date, "yyyy-MM-dd") : null,
      params.serviceIds,
    ],
    queryFn: () =>
      client.getAvailability({
        masterId: params.masterId,
        date: format(params.date!, "yyyy-MM-dd"),
        serviceIds: params.serviceIds,
      }),
    enabled,
    staleTime: 60 * 1000,
  });
}
