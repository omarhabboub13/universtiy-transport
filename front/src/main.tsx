import { StrictMode } from "react";
import "./index.css";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import TimeTablePage from "./Times.tsx";
import LinesAndPointsPage from "./Lines.tsx";
import TripPage from "./Trips.tsx";
// import { I18nextProvider } from "react-i18next";
import { initializeI18n } from "./i18n.ts";
// import { Languages } from "lucide-react";
import ReactDOM from "react-dom/client";
import BusesPage from "./Bus.tsx";
// import DriverTablePage from "./DriverTablePage";
import DriverTablePage from "./Driver"; // Updated import path
import { Toaster } from "react-hot-toast";
import StudentsPage from "./Students.tsx";

const queryClient = new QueryClient();
const root = ReactDOM.createRoot(document.getElementById("root")!);
initializeI18n().then((Languages: any) => {
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <Toaster />

        <BrowserRouter>
          <Routes>
            <Route path="/" element={<App Languages={Languages} />} />
            <Route
              path="/times"
              element={<TimeTablePage Languages={Languages} />}
            />
            <Route
              path="/lines"
              element={<LinesAndPointsPage Languages={Languages} />}
            />
            <Route path="/trips" element={<TripPage Languages={Languages} />} />
            <Route path="/buses" element={<BusesPage />} />
            <Route
              path="/drivers"
              element={<DriverTablePage Languages={Languages} />}
            />
            <Route
              path="/students"
              element={<StudentsPage Languages={Languages} />}
            />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>
  );
});
