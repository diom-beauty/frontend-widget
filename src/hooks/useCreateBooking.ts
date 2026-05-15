import { useMutation } from "@tanstack/react-query";
import { useWidgetClient } from "./useWidgetClient";
import type { CreateBookingRequest } from "../api/types";

export function useCreateBooking() {
  const client = useWidgetClient();
  return useMutation({
    mutationFn: (data: CreateBookingRequest) => client.createBooking(data),
  });
}
