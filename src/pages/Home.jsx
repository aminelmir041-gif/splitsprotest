import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import westernSydneyAreas from "../lib/western-sydney-areas.json";
import { useLenis } from "lenis/react";
import { motion, useMotionValue, useSpring, useTransform, useScroll, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Phone, ChevronLeft, ChevronRight } from "lucide-react";
import Reveal from "../components/Reveal";
import {
  SectionHeading, Overline, CTASection, ProcessTimeline, BrandStrip, WhyGrid, Airflow,
  GoogleRating, ServiceReviews,
} from "../components/sections";
import QuoteForm from "../components/QuoteForm";
import DuctedPricingCarousel from "../components/DuctedPricingCarousel";
import SplitPricingCarousel from "../components/SplitPricingCarousel";
import {
  IMAGES, FEATURED_SERVICES, PHONE, PHONE_TEL, FEATURED_REVIEW, TRUST_QUOTE,
} from "../lib/data";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "../components/ui/accordion";

const ServiceAreasMap = lazy(() => import("../components/ServiceAreasMap"));

const scrollToEnquiry = (lenis) => {
  const el = document.getElementById("enquiry");
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -20 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
};

const Hero = ({ area }) => {
  const lenis = useLenis();
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 20 });
  const smy = useSpring(my, { stiffness: 60, damping: 20 });

  const imgX = useTransform(smx, [-0.5, 0.5], [-24, 24]);
  const imgY = useTransform(smy, [-0.5, 0.5], [-16, 16]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const zoom = useTransform(scrollYProgress, [0, 1], [1.05, 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section ref={ref} onMouseMove={onMove} data-testid="hero" className={area ? "relative h-screen min-h-[900px] overflow-hidden sm:min-h-[780px] lg:min-h-[680px]" : "relative h-screen min-h-[680px] overflow-hidden"}>
      <motion.div className="absolute inset-0 -z-10" style={{ scale: zoom, x: imgX, y: imgY }}>
        <picture className="block h-full w-full"><source media="(max-width: 480px)" srcSet="/images/home-hero-mobile.webp" /><img src="/images/home-hero-1600.webp" srcSet="/images/home-hero-900.webp 900w, /images/home-hero-1600.webp 1600w" sizes="100vw" fetchPriority="high" loading="eager" decoding="async" width={1600} height={854} alt="Premium modern Australian living room with wall-mounted split system air conditioning" className="h-full w-full scale-110 object-cover" /></picture>
        <div className="absolute inset-0 hero-overlay-lr" />
        <div className="absolute inset-0 hero-overlay-base" />
      </motion.div>

      <Airflow className="z-0 opacity-50" />

      <motion.div className="sp-container relative z-10 flex h-full flex-col justify-center pt-28 pb-36 sm:pt-24 sm:pb-32" style={{ y: contentY, opacity: fade }}>
        <motion.div initial={false}>
          
        </motion.div>

        <h1 className={`mt-6 max-w-4xl font-serif font-medium leading-[1.0] tracking-tight text-white ${area ? "text-4xl sm:text-6xl lg:text-7xl" : "text-5xl sm:text-6xl lg:text-8xl"}`}>
          {[area ? `Air Conditioning ${area.name}` : "Air Conditioning Sydney", "Lifetime Installation Guarantee"].map((line, i) => (
            <span key={line} className="block overflow-hidden py-1">
              <motion.span className="block" initial={false}>
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p initial={false}
          className="mt-7 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">
          {area ? area.intro : "Sydney’s split-system and ducted air conditioning specialists. From South West Sydney to the Eastern Suburbs, across the Inner West, Western Sydney, North Shore and Northern Beaches. We’ll help you choose the right system for your home and install it with precision and care."}
        </motion.p>

        <motion.div initial={false} className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button onClick={() => scrollToEnquiry(lenis)} data-testid="hero-quote-btn" className="btn-glass justify-center !px-7 !py-3">Free Quote &amp; Plan <ArrowUpRight className="h-4 w-4" /></button>
          <a href={PHONE_TEL} data-testid="hero-call-btn" className="btn-glass-outline justify-center !px-7 !py-3"><Phone className="h-4 w-4" /> Call {PHONE}</a>
        </motion.div>

        <motion.div initial={false} className="mt-9 max-w-lg">
          <GoogleRating light />
          <figure data-testid="hero-featured-review" className="mt-5 border-l-2 border-[#FBBC04] pl-4">
            <p className="text-yellow-400 tracking-widest text-sm">{"★".repeat(FEATURED_REVIEW.rating)}</p>
            <blockquote className="mt-2 text-sm leading-relaxed text-white/85 line-clamp-3">&ldquo;{FEATURED_REVIEW.text}&rdquo;</blockquote>
            <figcaption className="mt-2 text-xs font-semibold text-white/70">— {FEATURED_REVIEW.name}, Verified Google Review</figcaption>
          </figure>
        </motion.div>
      </motion.div>

      <motion.div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 lg:block" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
        <motion.div className="flex h-11 w-7 items-start justify-center rounded-full border border-white/40 p-1.5" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>
          <motion.span className="h-2 w-1 rounded-full bg-white" animate={{ y: [0, 12, 0] }} transition={{ duration: 2, repeat: Infinity }} />
        </motion.div>
      </motion.div>
    </section>
  );
};

const TrustBanner = ({ area }) => (
  <section aria-label="Why homeowners trust SplitsPro" className="bg-white py-24 sm:py-32">
    <div className="sp-container max-w-4xl">
      <Reveal><Overline>Free Quote &amp; Plan</Overline></Reveal>
      <Reveal delay={0.05}>
        <h2 className="mt-5 font-serif text-4xl font-medium leading-[1.08] tracking-tight text-[#1D1D1F] md:text-5xl text-balance">
          {area ? `Your air conditioning quote in ${area.name}` : "Trusted by homeowners across Western Sydney"}
        </h2>
      </Reveal>
      <Reveal delay={0.1}><div className="mt-7"><GoogleRating /></div></Reveal>
      <Reveal delay={0.15}>
        <figure className="mt-8 border-l-2 border-[#C8A46A] pl-5">
          <p className="text-[#FBBC04] tracking-widest">{"★".repeat(5)}</p>
          <blockquote className="mt-3 font-serif text-xl leading-relaxed text-[#1D1D1F]">&ldquo;{TRUST_QUOTE}&rdquo;</blockquote>
        </figure>
      </Reveal>
      <Reveal delay={0.2}>
        <p className="mt-8 max-w-md leading-relaxed text-[#6E6E73]">
          Tell us a little about your home. Add a photo of your space or unit and we&apos;ll call you back to arrange a considered consultation and honest quote — no obligation.
        </p>
      </Reveal>
      <BrandStrip />
    </div>
  </section>
);

const EnquirySection = ({ area }) => (
  <section id="enquiry" className="scroll-mt-24 bg-white py-24 sm:py-32" data-testid="enquiry-section">
    <div className="sp-container max-w-3xl">
      <Reveal delay={0.12}>
        <div className="rounded-2xl border border-[#E5E5EA] bg-white p-8 soft-shadow sm:p-10">
          <h3 className="font-serif text-2xl text-[#1D1D1F]">{area ? `Request your free ${area.name} quote` : "Request your free quote"}</h3>
          <p className="mt-2 text-sm text-[#6E6E73]">We&apos;ll be in touch shortly.</p>
          <div className="mt-8"><QuoteForm /></div>
        </div>
      </Reveal>
    </div>
  </section>
);


const SizingCalculatorCard = () => (
  <section className="bg-[#F5F5F7] py-12 sm:py-16" aria-labelledby="sizing-calculator-heading">
    <div className="sp-container">
      <a href="/aircon-installation-guide/" className="group block overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white p-7 transition-colors hover:border-[#C8A46A] sm:p-10" data-testid="sizing-calculator-card">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B754F]">Free air conditioner sizing guide</p>
          <h2 id="sizing-calculator-heading" className="mt-3 font-serif text-3xl leading-tight text-[#1D1D1F] sm:text-4xl">Not sure what size air conditioner you need?</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#6E6E73]">Explore our air conditioner sizing calculator to estimate the right cooling capacity for your room. Check room size, insulation and sun exposure before comparing split system prices.</p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#8B754F] group-hover:underline">Calculate your air conditioner size <ArrowUpRight className="h-4 w-4" /></span>
        </div>
      </a>
    </div>
  </section>
);

const CLEANING_PHOTOS = [
  { src: "/landing/splitspro-process-filter.png", alt: "SplitsPro cleaning job showing opened split system covers and filters", caption: "Opening the unit to reach hidden dirt" },
  { src: "/landing/splitspro-process-coil.png", alt: "SplitsPro cleaning job showing the exposed indoor air conditioner coil", caption: "Cleaning beyond the filters" },
  { src: "/landing/splitspro-process-covers.png", alt: "SplitsPro cleaning job showing cleaned removable air conditioner covers", caption: "Cleaned covers ready for reassembly" },
];

const CleaningMaintenancePreview = ({ area }) => {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const touch = useRef(null);
  const count = CLEANING_PHOTOS.length;
  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => setPhotoIndex(i => (i + 1) % count), 5000);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, count]);
  const move = direction => setPhotoIndex(i => (i + direction + count) % count);
  return (
  <section className="bg-white py-16 sm:py-20" aria-labelledby="cleaning-maintenance-title">
    <div className="sp-container">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B754F]">Air conditioner care</p>
        <h2 id="cleaning-maintenance-title" className="mt-3 font-serif text-3xl text-[#1D1D1F] sm:text-4xl">Air Conditioner Cleaning &amp; Maintenance in {area ? area.name : "Sydney"}</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-[#6E6E73]">A clean air conditioner starts with regular filter care. Check and clean accessible filters according to your manufacturer's instructions, often every few weeks during heavy use. Professional split-system deep cleaning is useful when dust, odours or build-up remain, and routine servicing helps identify drainage and performance issues.</p>
        <p className="mt-4 text-sm leading-relaxed text-[#6E6E73]">{area ? "Cleaning intervals depend on usage, pets, dust, humidity and the manufacturer's guidance. Tell us the unit type and whether you notice odours, reduced airflow or leaks." : "For coastal Sydney homes, inspect outdoor units for salt build-up and corrosion. Cleaning intervals depend on usage, pets, dust, humidity and your manufacturer's guidance."}</p>
        <p className="mt-5 font-serif text-2xl text-[#1D1D1F]">Split-system deep clean — $220 per unit</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/split-system-cleaning" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#1D1D1F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#383838]">Explore split-system cleaning <ArrowUpRight className="h-4 w-4" /></Link>
          <Link to="/ducted-cleaning" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#D9D9D9] px-6 py-3 text-sm font-semibold text-[#1D1D1F] hover:border-[#8B754F]">Ducted cleaning &amp; maintenance <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
      </div>
      <div className="mt-8 max-w-3xl" role="region" aria-label="Real SplitsPro split-system cleaning photos" aria-roledescription="carousel">
        <div className="overflow-hidden touch-pan-y"
          onTouchStart={e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
          onTouchEnd={e => {
            if (!touch.current) return;
            const dx = e.changedTouches[0].clientX - touch.current[0];
            const dy = e.changedTouches[0].clientY - touch.current[1];
            touch.current = null;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
          }}
          onTouchCancel={() => { touch.current = null; }}>
          <motion.div className="flex" initial={false} animate={{ x: `-${photoIndex * 100}%` }} transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeInOut" }}>
            {CLEANING_PHOTOS.map((photo, i) => (
              <figure key={photo.src} aria-hidden={i !== photoIndex} className="w-full shrink-0">
                <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-2xl object-cover sm:aspect-[16/10]" />
                <figcaption className="mt-3 text-sm text-[#6E6E73]">{photo.caption}</figcaption>
              </figure>
            ))}
          </motion.div>
        </div>
        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex items-center" aria-label="Choose cleaning photo">
            {CLEANING_PHOTOS.map((photo, i) => (
              <button key={photo.src} type="button" onClick={() => setPhotoIndex(i)} aria-label={`Show cleaning photo ${i + 1}`} aria-current={i === photoIndex ? "true" : undefined} className="flex h-10 w-6 items-center justify-center">
                <span className={`h-2 rounded-full transition-all ${i === photoIndex ? "w-4 bg-[#1D1D1F]" : "w-2 bg-[#D1D1D6]"}`} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {!reducedMotion && <button type="button" onClick={() => setPaused(v => !v)} className="min-h-[44px] px-2 text-xs text-[#6E6E73]">{paused ? "Play" : "Pause"}</button>}
            <button type="button" onClick={() => move(-1)} aria-label="Previous cleaning photo" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D8C6A8] text-[#1D1D1F]"><ChevronLeft size={18} /></button>
            <button type="button" onClick={() => move(1)} aria-label="Next cleaning photo" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D8C6A8] text-[#1D1D1F]"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>
    </div>
  </section>
  );
};

const BrandAndSmartSEO = ({ area }) => (
  <>
    <section className="bg-white py-16 sm:py-20" aria-labelledby="home-brands-title">
      <div className="sp-container">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B754F]">Systems we install</p>
        <h2 id="home-brands-title" className="mt-3 font-serif text-3xl text-[#1D1D1F] sm:text-4xl">Air Conditioning Brands We Install in {area ? area.name : "Sydney"}</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-[#6E6E73]">Explore split system and ducted air conditioning options for {area ? area.name : "Sydney"} homes, from quiet bedroom cooling to multi-zone, whole-home comfort. Available features depend on the model and installation.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { name: "Daikin", description: "Compare Cora, Alira X and Zena split systems, plus ducted options for whole-home comfort.", split: "/split-systems/daikin", ducted: "/ducted/daikin-rinnai" },
            { name: "Rinnai", description: "Explore Rinnai split system models, installed pricing and ducted air conditioning options.", split: "/split-systems/rinnai", ducted: "/ducted/daikin-rinnai" },
            { name: "Mitsubishi Electric", description: "Discover inverter split system options and quiet indoor cooling for Sydney homes.", split: "/split-systems/mitsubishi" },
            { name: "Mitsubishi Heavy Industries", description: "Explore split system features and Japanese-engineered comfort options.", split: "/split-systems/mitsubishi" },
            { name: "Fujitsu", description: "Compare split system cooling for bedrooms, living spaces and home offices.", split: "/split-systems/fujitsu" },
            { name: "Samsung", description: "Explore split system options and compatible smart-home control features.", split: "/split-systems/samsung" }
          ].map(({ name, description, split, ducted }) => (
            <article key={name} className="group relative isolate flex min-h-[255px] flex-col overflow-hidden rounded-2xl border border-white/20 bg-[#090A0D] p-6 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_28px_rgba(0,0,0,0.16)] transition-transform duration-300 hover:-translate-y-1 sm:p-7">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(145deg,rgba(255,255,255,0.23)_0%,rgba(255,255,255,0.055)_17%,transparent_40%),radial-gradient(ellipse_at_85%_95%,rgba(177,184,201,0.13),transparent_55%),linear-gradient(165deg,#25272D_0%,#0B0C10_40%,#030405_100%)]" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-px h-px bg-gradient-to-r from-transparent via-white/65 to-transparent" />
              <div className="mb-5 flex min-h-[52px] items-center">
                <h3 className="max-w-full break-words text-[clamp(1.3rem,2vw,1.75rem)] font-black leading-tight tracking-tight text-[#F8F9FC] [text-shadow:0_1px_0_rgba(255,255,255,0.4),0_3px_8px_rgba(0,0,0,0.9)]">{name}</h3>
              </div>
              <p className="mb-5 text-sm leading-relaxed text-[#E2E4EA]">{description}</p>
              <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1 border-t border-white/20 pt-4">
                <Link to={split} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#F4D7A3] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  View split pricing &amp; specs <ArrowUpRight className="h-4 w-4" />
                </Link>
                {ducted && <Link to={ducted} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#F4D7A3] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  View ducted options <ArrowUpRight className="h-4 w-4" />
                </Link>}
              </div>
            </article>
          ))}        </div>
      </div>
    </section>
    <section className="bg-[#F5F5F7] py-14 sm:py-20" aria-labelledby="smart-controls-title">
      <div className="sp-container grid items-center gap-7 md:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B754F]">Control your comfort</p>
          <h2 id="smart-controls-title" className="mt-3 font-serif text-3xl text-[#1D1D1F] sm:text-4xl">Smart Air Conditioning Controls &amp; Upgrades</h2>
          <p className="mt-4 leading-relaxed text-[#6E6E73]">Looking for Wi-Fi air conditioner control, smartphone app access or ducted multi-zone control? We can discuss compatible smart wall controllers, zoning options and smart-home features for your system. Compatibility varies by brand and model.</p>
        </div>
        <Link to="/contact" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-7 py-4 text-center font-semibold text-white hover:bg-[#383838]">Ask about smart controls <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
    </section>
  </>
);

const Philosophy = () => (
  <section className="bg-white py-28 sm:py-36" data-testid="philosophy-section">
    <div className="sp-container">
      <Reveal><Overline>Our Philosophy</Overline></Reveal>
      <Reveal delay={0.05}>
        <p className="mt-8 max-w-4xl font-serif text-3xl font-normal leading-[1.25] tracking-tight text-[#1D1D1F] sm:text-4xl lg:text-5xl text-balance">
          We don&apos;t simply install air conditioners. We craft comfort — planning every detail, recommending only what your home truly needs, and finishing each installation with the care of skilled craftsmen.
        </p>
      </Reveal>
    </div>
  </section>
);

const Services = ({ area }) => (
  <section className="bg-[#F5F5F7] py-28 sm:py-36" data-testid="services-section">
    <div className="sp-container">
      <SectionHeading overline="What We Do" title={area ? `Air conditioning services in ${area.name}` : "Considered services, precisely delivered"} />
      <div className="mt-16 grid gap-8 md:grid-cols-2">
        {FEATURED_SERVICES.map((s, i) => (
          <Reveal key={s.slug} delay={(i % 2) * 0.1}>
            <Link to={`/${s.slug}`} data-testid={`service-card-${i}`} className="hover-rise group block h-full overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white soft-shadow-sm">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={s.image} alt={s.title} loading="lazy" decoding="async" className={`h-full w-full object-cover ${s.pos || "object-center"}`} />
              </div>
              <div className="p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3E9D2] text-[#C8A46A]">
                    <s.icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <h3 className="font-serif text-2xl text-[#1D1D1F]">{s.title}</h3>
                </div>
                <p className="mt-4 text-[#6E6E73]">{s.desc}</p>
                <span className="link-line mt-6 inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-[#C8A46A]">
                  Explore <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const WhySplitsPro = () => (
  <section className="bg-white py-28 sm:py-36" data-testid="why-section">
    <div className="sp-container">
      <SectionHeading overline="Why SplitsPro" title="Trust Earned Through Craftsmanship" sub="No inflated claims. No rushed installations. Just thoughtful planning, quality workmanship and genuine care." />
      <div className="mt-16"><WhyGrid /></div>
    </div>
  </section>
);

const GalleryPreview = () => (
  <section className="bg-[#F5F5F7] py-28 sm:py-36" data-testid="gallery-preview">
    <div className="sp-container">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading overline="Real Installations" title="Work we&apos;re proud to show" />
        <Reveal><Link to="/gallery" className="link-line text-sm font-semibold uppercase tracking-wider text-[#C8A46A]">View Full Gallery</Link></Reveal>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          { src: IMAGES.splitLiving, t: "Living Room Install" },
          { src: IMAGES.outdoorRinnai, t: "Rinnai Outdoor Unit" },
          { src: IMAGES.outdoorDaikin, t: "Daikin Condenser" },
        ].map((g, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <div className="group img-reveal relative overflow-hidden rounded-2xl soft-shadow-sm">
              <img src={g.src} alt={g.t} loading="lazy" decoding="async" className="img-zoom aspect-[3/4] w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <span className="font-serif text-lg text-white">{g.t}</span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const Reviews = () => (
  <ServiceReviews title="Kind words from local homeowners" light max={6} />
);

const Process = () => (
  <section className="bg-white py-28 sm:py-36" data-testid="process-section">
    <div className="sp-container">
      <SectionHeading overline="Our Process" title="Thoughtful from first visit to lasting comfort" />
      <div className="mt-16"><ProcessTimeline /></div>
    </div>
  </section>
);

const DeferredServiceMap = () => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "400px" });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="min-h-[360px]">
    {visible && <Suspense fallback={<div className="min-h-[360px]" aria-label="Loading service area map" />}><ServiceAreasMap /></Suspense>}
  </div>;
};

const ServiceAreas = ({ area }) => (
  <section className="bg-[#F5F5F7] py-28 pb-40 sm:py-36" data-testid="areas-section">
    <div className="sp-container">
      <SectionHeading
        overline="Service Areas"
        title={area ? `Servicing ${area.name} and surrounding areas` : "Air Conditioning Across Western Sydney"}
        sub={area ? `SplitsPro is based in Bass Hill and travels to ${area.name}${area.postcode ? ` NSW ${area.postcode}` : ""} for installations, cleaning and repairs. Contact us to discuss your property and appointment availability.` : "Based in Bass Hill, Splits Pro proudly services homes across Western Sydney and surrounding suburbs. If your suburb isn't listed, contact us — we regularly travel outside our primary service areas."}
      />
      <a className="mt-5 inline-block font-semibold underline" href="/split-systems/bass-hill-bankstown/">Split system installation in Bass Hill and Bankstown</a>
      <div className="mt-4"><a className="font-semibold underline" href="/service-areas/">Browse all Western Sydney air conditioning service areas</a></div>
      {area && area.postcode && (
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {westernSydneyAreas.filter(other => other.postcode === area.postcode && other.slug !== area.slug).map(other => (
            <li key={other.slug}><a className="underline" href={`/air-conditioning/${other.slug}/`}>{other.name} air conditioning</a></li>
          ))}
        </ul>
      )}
      <div className="mt-14">
        <DeferredServiceMap />
      </div>
    </div>
  </section>
);

const WORKMANSHIP_HOME_FAQS = [
  {
    "q": "What do I actually get from the free expert consultation?",
    "a": "We talk through the problem room, your home's layout and how you use the space. We discuss whether a split system is right, what size may suit, and where the indoor and outdoor units could go. We also talk about pipe routes, wall penetrations, drain lines and the colour of visible pipe covers. You leave knowing your options and what needs checking before we set a final plan."
  },
  {
    "q": "Do I need to have floor plans ready?",
    "a": "No. If you have a floor plan or photos of the room and outside walls, they can help us give more useful advice. If not, we'll start with a few simple questions. We can arrange an on-site check where one is needed."
  },
  {
    "q": "How do I know I'm choosing the right-sized system?",
    "a": "We look at more than the room's floor area. We ask about windows, sun, insulation, ceiling height and how you use the space. We'll explain the likely size and options in plain English. The final choice is checked against your home and the manufacturer's requirements."
  },
  {
    "q": "Will the installation look good in my home?",
    "a": "Before drilling, we discuss where the units, pipes and covers may go. We measure and plan the visible runs, including trunking colour and where wall penetrations are needed. You can raise concerns about your paint, brickwork or the look of the room before we agree on the layout."
  },
  {
    "q": "Will I have to take a day off and wait around?",
    "a": "We agree on an arrival time and confirm the job details with the installer. We aim to arrive ready, with the right materials and a clear plan. If something changes or we expect a delay, we'll contact you as early as possible so you can plan your day."
  },
  {
    "q": "What if the quote changes halfway through the job?",
    "a": "We explain what is included in your written quote before you book. If access, wiring or pipe runs need extra work, we aim to identify that early. If something unexpected comes up during the install, we explain it and get your approval before doing extra paid work."
  },
  {
    "q": "Who will be working inside my home?",
    "a": "Our installers are licensed and insured for the work they undertake. We confirm who is coming and brief them on the agreed plan, including the areas of your home that need care. You shouldn't have to explain the whole job again when they arrive."
  },
  {
    "q": "What happens if the finished work doesn't match the plan?",
    "a": "We check the visible finish and installation against what we agreed with you. If our workmanship falls short of that agreed plan and our standards, we'll come back and put our work right at no extra cost. We'll also explain the manufacturer's warranty for your chosen system."
  },
  {
    "q": "Will I be pressured to book after the consultation?",
    "a": "No. The consultation is there to help you make a clear decision. You can ask questions, compare the options and take time to think. If SplitsPro is the right fit, we'll explain the next step. If another solution makes more sense, we'll tell you."
  }
];

const HomeFAQ = ({ area }) => (
  <section className="bg-white py-28 sm:py-36" data-testid="faq-section">
    <div className="sp-container grid gap-14 lg:grid-cols-[0.7fr_1.3fr]">
      <SectionHeading overline="FAQ" title={area ? `Air conditioning questions in ${area.name}` : "Answers, before you ask"} />
      <Reveal delay={0.1}>
        <Accordion type="single" collapsible className="w-full">
          {(area ? [{ q: `Do you install air conditioning in ${area.name}?`, a: `Yes. SplitsPro is based in Bass Hill and services ${area.name}${area.postcode ? ` NSW ${area.postcode}` : ""}. Call 0414 698 435 to discuss a split system, ducted installation, cleaning or repair and confirm availability.` }, ...WORKMANSHIP_HOME_FAQS] : WORKMANSHIP_HOME_FAQS).map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`} data-testid={`faq-item-${i}`} className="border-b border-[#E5E5EA]">
              <AccordionTrigger className="py-6 text-left font-serif text-xl font-normal text-[#1D1D1F] hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="pb-6 text-base leading-relaxed text-[#6E6E73]">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </div>
  </section>
);

const Home = ({ area }) => (
  <>
    <Hero area={area} />
    <TrustBanner area={area} />
    <DuctedPricingCarousel area={area} />
    <SplitPricingCarousel area={area} />
    {area && (
      <section className="bg-[#F5F5F7] py-12 sm:py-16" aria-labelledby="local-installation-heading">
        <div className="sp-container">
          <div className="rounded-2xl border border-[#E5E5EA] bg-white p-7 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B754F]">{area.name}{area.postcode ? ` · NSW ${area.postcode}` : ""}</p>
            <h2 id="local-installation-heading" className="mt-3 font-serif text-3xl text-[#1D1D1F] sm:text-4xl">Planning air conditioning installation in {area.name}</h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-[#6E6E73]">{area.advice}</p>
            <p className="mt-4 max-w-3xl leading-relaxed text-[#6E6E73]">We assess your room size, insulation, sun exposure, equipment access and installation requirements before confirming your written quote. Our installation workmanship is backed by our lifetime installation guarantee.</p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold">
              <a className="underline" href="/aircon-installation-guide/">Air conditioner sizing guide</a>
              <a className="underline" href="/split-system-installation-sydney/">Split system installation prices</a>
              <a className="underline" href="/ducted/">Ducted air conditioning</a>
              <a className="underline" href="/installation-guarantee/">Lifetime installation guarantee</a>
            </div>
          </div>
        </div>
      </section>
    )}
    <SizingCalculatorCard />
    <section className="bg-white py-12 sm:py-16" aria-labelledby="home-guides-heading">
      <div className="sp-container">
        <h2 id="home-guides-heading" className="font-serif text-3xl text-[#1D1D1F]">Plan your air conditioning installation</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["/ducted-vs-split-system/", "Compare ducted vs split system air conditioning"],
            ["/aircon-installers-sydney/", "Choosing aircon installers in Sydney"],
            ["/home-air-conditioning-unit-installation/", "Home air conditioning unit installation"],
            ["/ducted-air-conditioning-cost-sydney/", "Calculate ducted installation costs"],
            ["/split-system-installation-sydney/", "Compare installed split system prices"],
            ["/best-air-conditioning-brands/", "Compare air conditioning brands"],
            ["/reverse-cycle-air-conditioning/", "Understand reverse cycle heating and cooling"],
            ["/air-conditioning-maintenance/", "Air conditioner maintenance guide"],
          ].map(([href, label]) => <li key={href}><a className="block rounded-xl border border-[#E5E5EA] p-4 text-[#1D1D1F] underline underline-offset-4 hover:border-[#C8A46A]" href={href}>{label}</a></li>)}
        </ul>
      </div>
    </section>
    <CleaningMaintenancePreview area={area} />
    <BrandAndSmartSEO area={area} />
    <Philosophy />
    <Services area={area} />
    <WhySplitsPro />
    <GalleryPreview />
    <Reviews />
    <Process />
    <ServiceAreas area={area} />
    <HomeFAQ area={area} />
    <CTASection />
    <EnquirySection area={area} />
  </>
);

export default Home;
