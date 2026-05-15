import { useContext } from "react";
import { WidgetClientContext } from "../context/WidgetClientContext";

export function useWidgetClient() {
  const client = useContext(WidgetClientContext);
  if (!client) throw new Error("WidgetClientContext not found");
  return client;
}
