import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Stock from "./pages/Stock";
import Sales from "./pages/Sales";
import Clients from "./pages/Clients";
import Channels from "./pages/Channels";
import Ads from "./pages/Ads";
import Calendar from "./pages/Calendar";
import Finances from "./pages/Finances";
import Goals from "./pages/Goals";
import Tasks from "./pages/Tasks";
import MyRoom from "./pages/MyRoom";
import Settings from "./pages/Settings";
import "./styles/app.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/stock" element={<Stock />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/channels" element={<Channels />} />
          <Route path="/ads" element={<Ads />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/finances" element={<Finances />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/my-room" element={<MyRoom />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: "#1e293b",
          color: "#e2e8f0",
          border: "1px solid #334155",
          fontSize: "14px",
        },
      }}
    />
  </React.StrictMode>
);
