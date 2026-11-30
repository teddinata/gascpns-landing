import React from "react";
import NavbarComp from "./components/NavbarComp";
import HeroComp from "./components/HeroComp";
import FreeTryoutComp from "./components/FreeTryoutComp";
import FormasiComp from "./components/FormasiComp";
import ScoreCalculatorComp from "./components/ScoreCalculatorComp";
import ContentComp from "./components/ContentComp";
import TryoutComp from "./components/TryoutComp";
import RoadmapLeadComp from "./components/RoadmapLeadComp";
import TestimoniComp from "./components/TestimoniComp";
import FooterComp from "./components/FooterComp";
import "./styles/pages.css";
import { matchRoute } from "./pages/routes";
import { FormasiIndexPage, FormasiJenjangPage, FormasiProdiPage } from "./pages/FormasiPages";
import { KalkulatorPage, NotFoundPage, TryoutSkdPage } from "./pages/InfoPages";

const Home = () => (
  <>
    <HeroComp />
    <FreeTryoutComp />
    <FormasiComp />
    <ScoreCalculatorComp />
    <RoadmapLeadComp />
    <ContentComp />
    <TryoutComp />
    <TestimoniComp />
  </>
);

// `url` and `page` come from the prerender on the server, and from the page itself in the browser (index.js).
function App({ url, page }) {
  const route = matchRoute(url ?? (typeof window !== "undefined" ? window.location.pathname : "/"));
  const body = {
    home: <Home />,
    kalkulator: <KalkulatorPage />,
    tryout: <TryoutSkdPage />,
    "formasi-index": <FormasiIndexPage page={page} />,
    "formasi-jenjang": <FormasiJenjangPage page={page} />,
    "formasi-prodi": <FormasiProdiPage page={page} />,
    "not-found": <NotFoundPage />,
  }[route.name];

  return (
    <>
      <NavbarComp home={route.name === "home"} />
      <main id="main-content" tabIndex={-1}>
        {body}
      </main>
      <FooterComp />
    </>
  );
}

export default App;
