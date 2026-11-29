import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import App from "./App.jsx";
import SurahReader from "./pages/SurahReader.jsx";
import Hifz from "./pages/Hifz.jsx";

import "./index.css";
import "./App.css";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<App />}
        />

        <Route
          path="/surah/:number"
          element={<SurahReader />}
        />

        <Route
          path="/hifz"
          element={<Hifz />}
        />

      </Routes>
    </BrowserRouter>
  </StrictMode>
);