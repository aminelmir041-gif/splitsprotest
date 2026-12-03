import { lazy, Suspense, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, MemoryRouter, Routes, Route, useLocation, useParams, Navigate } from "react-router-dom";
import { ReactLenis, useLenis } from "lenis/react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet, HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/sonner";

import Navbar from "@/components/Navbar";
import AnalyticsTracking from "@/components/AnalyticsTracking";
import Footer from "@/components/Footer";
import AfterHoursCallback from "@/components/AfterHoursCallback";
import FloatingCTA from "@/components/FloatingCTA";
import CustomCursor from "@/components/CustomCursor";
import { LOGO } from "@/lib/data";

import searchPages from "@/lib/search-pages.json";
import westernSydneyAreas from "@/lib/western-sydney-areas.json";
import Home from "@/pages/Home";
const About = lazy(() => import("@/pages/About"));
const Workmanship = lazy(() => import("@/pages/Workmanship"));
const SplitSystems = lazy(() => import("@/pages/SplitSystems"));
const Ducted = lazy(() => import("@/pages/Ducted"));
const DuctedDaikinRinnai = lazy(() => import("@/pages/DuctedDaikinRinnai"));
const Cleaning = lazy(() => import("@/pages/Cleaning"));
const SplitSystemCleaning = lazy(() => import("@/pages/SplitSystemCleaning"));
const CleaningCheckout = lazy(() => import("@/pages/CleaningCheckout"));
const ColonyFormingUnits = lazy(() => import("@/pages/ColonyFormingUnits"));
const AirconColonyStudy = lazy(() => import("@/pages/AirconColonyStudy"));
const DuctedCleaning = lazy(() => import("@/pages/DuctedCleaning"));
const Repairs = lazy(() => import("@/pages/Repairs"));
const Servicing = lazy(() => import("@/pages/Servicing"));
const Gallery = lazy(() => import("@/pages/Gallery"));
const Reviews = lazy(() => import("@/pages/Reviews"));
const ServiceAreas = lazy(() => import("@/pages/ServiceAreas"));
const FAQ = lazy(() => import("@/pages/FAQ"));
const Contact = lazy(() => import("@/pages/Contact"));
const BrandPage = lazy(() => import("@/pages/BrandPage"));
const ZenaSpecial = lazy(() => import("@/pages/ZenaSpecial"));
const GoogleAdsLanding = lazy(() => import("@/pages/GoogleAdsLanding"));
const AirconDeals = lazy(() => import("@/pages/AirconDeals"));
const PaymentOptions = lazy(() => import("@/pages/PaymentOptions"));
const DealPayment = lazy(() => import("@/pages/DealPayment"));

const ScrollToTop = () => {
  const { pathname } = useLocation();
  const lenis = useLenis();
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname, lenis]);
  return null;
};

const SplitInstallationPage = () => {
  const { search, hash } = useLocation();
  useEffect(() => {
    window.location.replace(`/split-system-installation-sydney/${search}${hash}`);
  }, [search, hash]);
  return <a href={`/split-system-installation-sydney/${search}${hash}`}>Open split system installation prices</a>;
};

const SuburbHome = () => {
  const { suburb } = useParams();
  const area = westernSydneyAreas.find(item => item.slug === suburb);
  return area ? <Home area={area} /> : <Navigate to="/service-areas/" replace />;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={location.pathname === "/" ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <Suspense fallback={<div className="min-h-[50vh]" aria-busy="true" />}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/air-conditioning/:suburb" element={<SuburbHome />} />
          <Route path="/about" element={<About />} />
          <Route path="/our-approach" element={<iframe title="SplitsPro — Our Approach" src="/our-approach/index.html" style={{display:"block",width:"100%",height:"100vh",border:0}} />} />
          <Route path="/workmanship" element={<Workmanship />} />
          <Route path="/workmanship-and-trust" element={<Navigate to="/workmanship" replace />} />
          <Route path="/payment-options" element={<PaymentOptions />} />
          <Route path="/deal-payment" element={<DealPayment />} />
          <Route path="/deals" element={<Navigate to="/aircon-deals" replace />} />
          <Route path="/split-systems" element={<SplitSystems />} />
          <Route path="/split-systems/oran-park" element={<SplitSystems />} />
          <Route path="/split-systems/willoughby-north-sydney" element={<SplitSystems />} />
          <Route path="/split-systems/central-coast-newcastle" element={<SplitSystems />} />
          <Route path="/split-systems/wollongong" element={<SplitSystems />} />
          <Route path="/split-systems/quakers-hill-austral-richmond" element={<SplitSystems />} />
          <Route path="/split-systems/mitsubishi-electric" element={<Navigate to="/split-systems/mitsubishi" replace />} />
          <Route path="/split-systems/mitsubishi-heavy-industries" element={<Navigate to="/split-systems/mitsubishi" replace />} />
          <Route path="/split-systems/rinnai-local-offer" element={<Navigate to="/aircon-deals?brand=rinnai" replace />} />
          <Route path="/book-installation" element={<Navigate to="/split-system-installation-sydney" replace />} />
          <Route path="/secure-installation" element={<Navigate to="/split-system-installation-sydney" replace />} />
          <Route path="/split-system-installation-sydney" element={<SplitInstallationPage />} />
          <Route path="/aircon-deals" element={<AirconDeals />} />
          <Route path="/daikin-zena-special" element={<ZenaSpecial />} />
          <Route path="/split-systems/:slug" element={<BrandPage />} />
          <Route path="/ducted" element={<Ducted />} />
          <Route path="/ducted/daikin-rinnai" element={<DuctedDaikinRinnai />} />
          <Route path="/cleaning" element={<Cleaning />} />
          <Route path="/split-system-cleaning" element={<SplitSystemCleaning />} />
          <Route path="/colony-forming-units" element={<ColonyFormingUnits />} />
          <Route path="/aircon-colony-forming-units" element={<AirconColonyStudy />} />
          <Route path="/secure-cleaning" element={<CleaningCheckout />} />
          <Route path="/ducted-cleaning" element={<DuctedCleaning />} />
          <Route path="/repairs" element={<Repairs />} />
          <Route path="/servicing" element={<Servicing />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/service-areas" element={<ServiceAreas />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};

const SiteShell = () => {
  const { pathname } = useLocation();
  const searchPath = pathname.replace(/\/$/, "") + "/";
  const area = westernSydneyAreas.find(item => searchPath === `/air-conditioning/${item.slug}/`);
  const searchPage = area || searchPages[searchPath];
  const isDealsPage = pathname === "/aircon-deals" || pathname === "/aircon-deals/";
  return (
    <>
      {searchPage && (
        <Helmet>
          <title>{searchPage.title}</title>
          <meta name="description" content={searchPage.description} />
          <meta property="og:title" content={searchPage.title} />
          <meta property="og:description" content={searchPage.description} />
          <link rel="canonical" href={`https://splitspro.com.au${searchPath}`} />
          {area && <meta property="og:url" content={`https://splitspro.com.au${searchPath}`} />}
          {area && <script type="application/ld+json">{JSON.stringify({ "@context": "https://schema.org", "@type": "Service", "@id": `https://splitspro.com.au${searchPath}#service`, name: `Air conditioning installation in ${area.name}`, serviceType: ["Split system installation", "Ducted air conditioning", "Air conditioning cleaning and repairs"], provider: { "@id": "https://splitspro.com.au/#business" }, areaServed: { "@type": "Place", name: area.name, address: { "@type": "PostalAddress", addressLocality: area.name, addressRegion: "NSW", addressCountry: "AU", ...(area.postcode ? { postalCode: area.postcode } : {}) } }, url: `https://splitspro.com.au${searchPath}` })}</script>}
        </Helmet>
      )}
      {isDealsPage ? (
        <header className="sticky top-0 z-[60] border-b border-[#E6E1D9] bg-[#FFFCF7]">
          <div className="sp-container flex min-h-16 items-center justify-between gap-4 py-2">
            <img src={LOGO} alt="SplitsPro Air Conditioning" className="h-11 w-auto object-contain" />
            <span className="max-w-[180px] text-right text-[11px] font-semibold text-[#70552F] sm:max-w-none sm:text-sm">No payment until after installation</span>
          </div>
        </header>
      ) : <Navbar />}
      <main className={isDealsPage ? "" : "pt-[36px]"}>
        <AnimatedRoutes />
      </main>
      {!isDealsPage && <Footer />}
      <AfterHoursCallback />
      <FloatingCTA />
      <Toaster position="top-center" richColors />
    </>
  );
};

function App({ staticPath } = {}) {
  const basename = typeof window !== "undefined" && window.location.hostname.endsWith("github.io") ? "/splitsprotest" : "/";
  const Router = staticPath ? MemoryRouter : BrowserRouter;
  const routerProps = staticPath ? { initialEntries: [staticPath] } : { basename };

  useEffect(() => {
    const handleImageError = (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement) || img.dataset.fallbackApplied === "true" || img.dataset.noFallback === "true") return;
      const src = img.getAttribute("src") || "";
      // Never replace large landing-page imagery with the SplitsPro logo.
      if (src.includes("/landing/")) {
        img.style.display = "none";
        return;
      }
      img.dataset.fallbackApplied = "true";
      img.src = LOGO;
      img.classList.add("site-image-fallback");
    };
    document.addEventListener("error", handleImageError, true);
    return () => document.removeEventListener("error", handleImageError, true);
  }, []);

  return (
    <HelmetProvider>
      <div className="App">
        <CustomCursor />
        <ReactLenis root options={{ lerp: 0.08, smoothWheel: true }}>
          <Router {...routerProps}>
            <ScrollToTop />
            <AnalyticsTracking />
            <SiteShell />
          </Router>
        </ReactLenis>
      </div>
    </HelmetProvider>
  );
}

export default App;
