import { useQuery } from "@tanstack/react-query";
import { useWidgetClient } from "./useWidgetClient";

export function useServices() {
  const client = useWidgetClient();
  return useQuery({
    queryKey: ["catalog", client.tenantSlug],
    queryFn: () => client.getCatalog(),
    staleTime: 5 * 60 * 1000,
  });
}
