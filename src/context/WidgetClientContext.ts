import { createContext } from "react";
import type { WidgetApiClient } from "../api/client";

export const WidgetClientContext = createContext<WidgetApiClient | null>(null);
