import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./styles/widget.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        padding: "2rem 1rem",
        minHeight: "100vh",
        background: "#f4f4f5",
      }}
    >
      <App
        config={{
          tenantSlug: "veselova-beauty",
          apiBaseUrl: "http://localhost:8000",
          showMasterStep: true,
          onSuccess: (id) => console.log("Booking created:", id),
        }}
      />
    </div>
  </React.StrictMode>,
);
