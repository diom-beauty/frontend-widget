import { useQuery } from "@tanstack/react-query";
import { useWidgetClient } from "./useWidgetClient";

export function useMasters() {
  const client = useWidgetClient();
  return useQuery({
    queryKey: ["masters", client.tenantSlug],
    queryFn: () => client.getMasters(),
    staleTime: 5 * 60 * 1000,
  });
}
