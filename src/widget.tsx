import React from "react";
import ReactDOM from "react-dom/client";
import { App, type DiomWidgetConfig } from "./App";
import "./styles/widget.css";

interface InitConfig extends Omit<DiomWidgetConfig, "tenantSlug"> {
  tenantSlug?: string;
  mountPoint?: string | HTMLElement;
}

function getMountPoint(config: InitConfig): HTMLElement {
  if (config.mountPoint) {
    if (typeof config.mountPoint === "string") {
      const el = document.querySelector<HTMLElement>(config.mountPoint);
      if (!el) throw new Error(`[DiomBookingWidget] Mount point not found: ${config.mountPoint}`);
      return el;
    }
    return config.mountPoint;
  }
  // Default: find by id or data-tenant
  const el = document.getElementById("diom-booking-widget");
  if (el) return el;
  throw new Error("[DiomBookingWidget] No mount point found. Provide mountPoint or add <div id='diom-booking-widget'>");
}

function resolveTenantSlug(config: InitConfig, mountPoint: HTMLElement): string {
  if (config.tenantSlug) return config.tenantSlug;
  const dataSlug = mountPoint.dataset["tenant"];
  if (dataSlug) return dataSlug;
  throw new Error("[DiomBookingWidget] tenantSlug is required");
}

const DiomBookingWidget = {
  init(config: InitConfig = {}) {
    const mountEl = getMountPoint(config);
    const tenantSlug = resolveTenantSlug(config, mountEl);

    const widgetConfig: DiomWidgetConfig = {
      tenantSlug,
      apiBaseUrl: config.apiBaseUrl ?? "https://api.diombeauty.io",
      locationId: config.locationId,
      primaryColor: config.primaryColor,
      language: config.language ?? "ru",
      showMasterStep: config.showMasterStep ?? true,
      preselectedServiceId: config.preselectedServiceId,
      onSuccess: config.onSuccess,
    };

    const root = ReactDOM.createRoot(mountEl);
    root.render(
      React.createElement(
        React.StrictMode,
        null,
        React.createElement(App, { config: widgetConfig }),
      ),
    );

    return {
      unmount: () => root.unmount(),
    };
  },
};

// Expose globally for script-tag usage
if (typeof window !== "undefined") {
  (window as unknown as Record<string, unknown>)["DiomBookingWidget"] =
    DiomBookingWidget;
}

export default DiomBookingWidget;
export { DiomBookingWidget };
