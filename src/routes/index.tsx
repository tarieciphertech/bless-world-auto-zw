import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type SyntheticEvent, type TransitionEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, CarFront, Check, ChevronLeft, ChevronRight, CircleCheck, Handshake, MapPin, Menu, MessageCircle, Phone, Repeat2, ShieldCheck, Tag, X, Mail } from "lucide-react";
import hero from "../assets/drive-hero.asset.json";
import suv from "../assets/sample-suv.asset.json";
import sedan from "../assets/sample-sedan.asset.json";
import pickup from "../assets/sample-pickup.asset.json";
import { demoEnquirySchema, demoConfirmation } from "../lib/demo-enquiry";

const whatsapp = "https://wa.me/263781194316";
const maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Cnr Chiremba and Robert Mugabe, Zimbabwe");
const navigation = [{ name: "Home", id: "home" }, { name: "Vehicles", id: "vehicles" }, { name: "Our Services", id: "services" }, { name: "About Us", id: "about" }, { name: "Contact", id: "contact" }];
const vehicles = [
  { name: "Toyota Land Cruiser Prado", type: "SUV", image: "https://commons.wikimedia.org/wiki/Special:FilePath/2024%20Toyota%20Land%20Cruiser%20Prado%202.4%20Turbo%20in%20Black%20Mica%2C%20front%20left.jpg", images: ["https://commons.wikimedia.org/wiki/Special:FilePath/2024%20Toyota%20Land%20Cruiser%20Prado%202.4%20Turbo%20in%20Black%20Mica%2C%20front%20left.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/2024%20Toyota%20Land%20Cruiser%20Prado%202.4%20Turbo%20in%20Avant%20Garde%20Bronze%2C%20rear%20left.jpg"], description: "Room for the family, the open road and the next big adventure." },
  { name: "Mercedes-Benz C-Class", type: "Luxury sedan", image: "https://www.mercedes-benz.com.au/content/dam/australia/passengercars/buy/latest-offers/q2-retail-2026/c-300-amg-line-plus-edition-hp-campaign-module-1200x1200.jpg/1773984111471.jpg?im=Crop%2Crect%3D%280%2C0%2C1200%2C1200%29%3BResize%3D%28800%2C800%29", images: ["https://www.mercedes-benz.com.au/content/dam/australia/passengercars/buy/latest-offers/q2-retail-2026/c-300-amg-line-plus-edition-hp-campaign-module-1200x1200.jpg/1773984111471.jpg?im=Crop%2Crect%3D%280%2C0%2C1200%2C1200%29%3BResize%3D%28800%2C800%29", "https://p7.itc.cn/images01/20210224/cf2895b61f9d4ca4bdadb0dc52a91a05.jpeg"], description: "A refined everyday drive with a little extra presence." },
  { name: "Toyota Hilux Double Cab", type: "Pickup", image: "https://assets-eu-01.kc-usercontent.com/3b3d460e-c5ae-0195-6b86-3ac7fb9d52db/56a7e85f-eaaf-4624-b317-f097b302e72f/Toyota_Hilux_14.jpg", images: ["https://assets-eu-01.kc-usercontent.com/3b3d460e-c5ae-0195-6b86-3ac7fb9d52db/56a7e85f-eaaf-4624-b317-f097b302e72f/Toyota_Hilux_14.jpg", "https://img.philcarprice.com/2022/03/07/n9UJtbyg/toyota-hilux-2022-8f46.jpg"], description: "Made for demanding workdays and weekends beyond the city." },
  { name: "Volkswagen Golf GTI", type: "Hatchback", image: "https://s.auto.drom.ru/i24307/c/photos/fullsize/volkswagen/golf/volkswagen_golf_1285520.jpg", images: ["https://s.auto.drom.ru/i24307/c/photos/fullsize/volkswagen/golf/volkswagen_golf_1285520.jpg", "https://precious.ismcdn.jp/mwimgs/f/4/-/img_f4a1c2f2d3348402a9cdfdee8af0859456164.jpg", "https://ph-classic-prod-images.s3.amazonaws.com/nimg/43536/27807-VWGOLF8GTIDEANSMITH037.jpg"], description: "Compact, confident and ready to make every trip more fun." },
  { name: "BMW 3 Series", type: "Sports sedan", image: "https://webcg.ismcdn.jp/mwimgs/d/9/640wm/img_d9aa7cdad7c7d05c95407fb136684dd9175065.jpg", images: ["https://webcg.ismcdn.jp/mwimgs/d/9/640wm/img_d9aa7cdad7c7d05c95407fb136684dd9175065.jpg", "https://xehay.vn/uploads/images/2019/1/02/xehay-2019-bmw-3-series-11012019-1.jpg", "https://carsguide-res.cloudinary.com/image/upload/c_fit%2Ch_841%2Cw_1490%2Cf_auto%2Ct_cg_base/v1/editorial/2019-BMW-3-series-G20-sedan-blue-Press-Image-1001x565p-2.jpg"], description: "A sporty balance of comfort, performance and everyday practicality." },
  { name: "Range Rover Sport", type: "Premium SUV", image: "https://commons.wikimedia.org/wiki/Special:FilePath/2023%20Range%20Rover%20Sport.jpg?width=1600", images: ["https://commons.wikimedia.org/wiki/Special:FilePath/2023%20Range%20Rover%20Sport.jpg?width=1600", "https://commons.wikimedia.org/wiki/Special:FilePath/2023%20Range%20Rover%20Sport%20(39954).jpg?width=1600"], description: "A commanding road presence with room to travel in comfort." },
  { name: "Toyota Corolla", type: "Sedan", image: "https://www.businessday.co.za/resizer/v2/A25BA4K7WBNVLH2WSODBPXIL2Y.jpg?auth=3c5cf4001a4ca8672049c06c1b1dd7ecec0dfbf144377a7a191d3f51c54bbe91&height=533&smart=true&width=800", images: ["https://www.businessday.co.za/resizer/v2/A25BA4K7WBNVLH2WSODBPXIL2Y.jpg?auth=3c5cf4001a4ca8672049c06c1b1dd7ecec0dfbf144377a7a191d3f51c54bbe91&height=533&smart=true&width=800", "https://2.bp.blogspot.com/-chQLICGTiI0/XJqNau5m5xI/AAAAAAAAt48/KcdxYCbJ_Q8F50w74lgXDJeWFCpppG5bQCEwYBhgL/s1600/Toyota-Corolla_Sedan-2020-1024-1b.jpg"], description: "A practical, familiar choice for commuting and everyday life." },
  { name: "Ford Ranger", type: "Pickup", image: "https://img.autotrader.co.za/47113615/Fit1920x1080", images: ["https://img.autotrader.co.za/47113615/Fit1920x1080", "https://cdn-s3.autocarindia.com/legacy/cdni/ExtraImages/20211124043236_2022ford_nextgenranger_wildtrak_front3qtr_static3.jpg?fm=auto&q=75&w=728"], description: "Versatile pickup capability for business, travel and everything between." },
];

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Bless World Auto ZW | Buy • Sell • Trade in Zimbabwe" },
    { name: "description", content: "Find your next drive with Bless World Auto ZW. Explore our visual dealership demo for buying, selling and trade-ins. Cnr Chiremba and Robert Mugabe. Call +263 78 119 4316." },
    { property: "og:title", content: "Bless World Auto ZW | Find Your Next Drive." },
    { property: "og:description", content: "BUY • SELL • TRADE. Explore the Bless World Auto ZW visual dealership demo and get in touch in Zimbabwe." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Brand({ footer = false }: { footer?: boolean }) {
  return <a className={`brand ${footer ? "brand-footer" : ""}`} href="#home" aria-label="Bless World Auto ZW home">
    <img className="brand-mark" src="/bless-world-auto-zw/logo.svg" alt="" width="58" height="58" />
    <span className="brand-text">BLESS WORLD<span>AUTO <b>ZW</b></span></span>
  </a>;
}

type VehicleGalleryImageProps = { src: string; alt: string; priority?: boolean };

function VehicleGalleryImage({ src, alt, priority = false }: VehicleGalleryImageProps) {
  const [displayedSrc, setDisplayedSrc] = useState(src);
  const [incomingSrc, setIncomingSrc] = useState<string | null>(null);
  const [incomingReady, setIncomingReady] = useState(false);

  useEffect(() => {
    if (src === displayedSrc) {
      setIncomingSrc(null);
      setIncomingReady(false);
      return;
    }
    setIncomingReady(false);
    setIncomingSrc(src);
  }, [src, displayedSrc]);

  function handleIncomingLoad(event: SyntheticEvent<HTMLImageElement>) {
    if (event.currentTarget.getAttribute("src") !== incomingSrc || !incomingSrc) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayedSrc(incomingSrc);
      setIncomingSrc(null);
      setIncomingReady(false);
      return;
    }
    setIncomingReady(true);
  }

  function handleIncomingError() {
    setIncomingSrc(null);
    setIncomingReady(false);
  }

  function finishCrossfade(event: TransitionEvent<HTMLImageElement>) {
    if (event.propertyName !== "opacity" || !incomingReady || !incomingSrc) return;
    setDisplayedSrc(incomingSrc);
    setIncomingSrc(null);
    setIncomingReady(false);
  }

  return <>
    <img className={`gallery-photo gallery-photo-base${incomingSrc ? " is-fading-out" : ""}`} src={displayedSrc} alt={alt} width={1536} height={1024} loading={priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority ? "high" : "low"} />
    {incomingSrc && <img className={`gallery-photo gallery-photo-incoming${incomingReady ? " is-visible" : ""}`} src={incomingSrc} alt={alt} width={1536} height={1024} loading="eager" decoding="async" onLoad={handleIncomingLoad} onError={handleIncomingError} onTransitionEnd={finishCrossfade} />}
  </>;
}

export function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [activeVehicle, setActiveVehicle] = useState<string | null>(null);
  const [galleryIndex, setGalleryIndex] = useState<Record<string, number>>({});
  const [visibleVehicles, setVisibleVehicles] = useState<string[]>([]);
  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>(".vehicle-card");
    const galleryObserver = new IntersectionObserver(entries => {
      setVisibleVehicles(current => {
        const next = new Set(current);
        entries.forEach(entry => {
          const name = entry.target.querySelector("h3")?.textContent;
          if (!name) return;
          if (entry.isIntersecting) next.add(name);
          else next.delete(name);
        });
        return [...next];
      });
    }, { rootMargin: "180px 0px", threshold: 0.01 });
    cards.forEach(card => galleryObserver.observe(card));
    return () => galleryObserver.disconnect();
  }, []);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible" || visibleVehicles.length === 0) return;
      setGalleryIndex(current => {
        const next = { ...current };
        visibleVehicles.forEach(name => {
          const vehicle = vehicles.find(item => item.name === name);
          if (vehicle) next[name] = ((current[name] ?? 0) + 1) % vehicle.images.length;
        });
        return next;
      });
    }, 6000);
    return () => window.clearInterval(timer);
  }, [visibleVehicles]);
  useEffect(() => {
    visibleVehicles.forEach(name => {
      const vehicle = vehicles.find(item => item.name === name);
      if (!vehicle || vehicle.images.length < 2) return;
      const nextIndex = ((galleryIndex[name] ?? 0) + 1) % vehicle.images.length;
      const image = new Image();
      image.decoding = "async";
      image.src = vehicle.images[nextIndex];
    });
  }, [visibleVehicles, galleryIndex]);
  const [formStatus, setFormStatus] = useState("");
  const [formError, setFormError] = useState("");
  useEffect(() => {
    setReady(true);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActiveSection(entry.target.id); });
    }, { rootMargin: "-20% 0px -55% 0px" });
    navigation.forEach(item => { const element = document.getElementById(item.id); if (element) observer.observe(element); });
    const vehicleObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          vehicleObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".vehicle-card").forEach(card => vehicleObserver.observe(card));
    return () => { observer.disconnect(); vehicleObserver.disconnect(); };
  }, []);

  function previewEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = demoEnquirySchema.safeParse({ name: data.get("name"), phone: data.get("phone"), vehicle: data.get("vehicle"), message: data.get("message") });
    setFormStatus("");
    if (!result.success) { setFormError(result.error.issues[0]?.message ?? "Please check your enquiry details."); return; }
    setFormError("");
    setFormStatus(demoConfirmation);
  }

  return <div className="dealership" data-testid={ready ? "website-ready" : "website-loading"}>
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="topbar"><div className="page-width topbar-inner"><span><MapPin size={12} /> Cnr Chiremba and Robert Mugabe</span><span className="topbar-right"><span className="demo-pill">WEBSITE DEMO</span><a href="tel:+263781194316"><Phone size={12} /> +263 78 119 4316</a></span></div></div>
    <header className="site-header"><div className="page-width header-inner"><Brand />
      <nav className="desktop-nav" aria-label="Main navigation">{navigation.map(item => <a key={item.id} href={`#${item.id}`} className={activeSection === item.id ? "active" : ""}>{item.name}</a>)}</nav>
      <a className="button button-red header-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> Let's Talk <ArrowUpRight size={15} /></a>
      <button className="menu-button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
    </div>
    {menuOpen && <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">{navigation.map(item => <a key={item.id} href={`#${item.id}`} onClick={() => setMenuOpen(false)}>{item.name}<ChevronRight size={16} /></a>)}<a href={whatsapp} target="_blank" rel="noopener noreferrer">Talk on WhatsApp <MessageCircle size={16}/></a></nav>}
    </header>
    <main id="main">
      <section className="hero" id="home">
        <img className="hero-image" src={hero.url} alt="Illustrative black SUV in a cinematic automotive studio" width={1792} height={1008} fetchPriority="high" />
        <div className="hero-shade" />
        <div className="page-width hero-content"><div className="eyebrow"><span /> YOUR JOURNEY. YOUR NEXT CHAPTER.</div><h1>Find Your<br />Next <em>Drive.</em></h1><p>New roads. New possibilities.<br />Buy, sell or trade with Bless World Auto ZW.</p><div className="hero-actions"><a href="#vehicles" className="button button-red">Browse Vehicles <ArrowUpRight size={18}/></a><a href="#sell-trade" className="button button-outline">Sell or Trade <Repeat2 size={18}/></a></div><div className="hero-proposition"><span>BUY</span><i /> <span>SELL</span><i /><span>TRADE</span><span className="hero-proposition-note">Your next move starts here.</span></div></div>
        <div className="hero-bottom page-width"><a href="#vehicles"><span className="scroll-circle"><ArrowDown size={15}/></span> EXPLORE WHAT'S NEXT</a><span>ILLUSTRATIVE IMAGERY · WEBSITE DEMO</span></div>
      </section>
      <div className="intro-strip"><div className="page-width intro-strip-inner"><span>Different journeys.<br /><strong>One place to start.</strong></span><a href="#services"><CarFront/><span>Looking to <b>buy?</b></span><ArrowUpRight size={18}/></a><a href="#sell-trade"><Tag/><span>Ready to <b>sell?</b></span><ArrowUpRight size={18}/></a><a href="#sell-trade"><Repeat2/><span>Time to <b>trade?</b></span><ArrowUpRight size={18}/></a></div></div>
      <section className="section vehicles-section page-width" id="vehicles"><div className="section-heading"><div><div className="eyebrow dark-eyebrow"><span/> THE NEXT DRIVE COLLECTION</div><h2>A taste of what's possible.</h2></div><a className="text-link" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask about current vehicles <ArrowUpRight size={17}/></a></div><p className="section-intro">From everyday drives to something a little more adventurous. What will your next chapter look like?</p>
        <div className="sample-notice"><span className="small-demo-label">DEMO COLLECTION</span><span>These are sample vehicles, not actual inventory. Images are illustrative; availability and prices are not confirmed.</span></div>
        <div className="vehicle-stack">{vehicles.map((vehicle, index) => { const currentImage = galleryIndex[vehicle.name] ?? 0; return <article className={`vehicle-card${activeVehicle === vehicle.name ? " is-active" : ""}`} key={vehicle.name} style={{ zIndex: index + 1 }}><div className="vehicle-image-wrap"><VehicleGalleryImage src={vehicle.images[currentImage]} alt={`Illustrative ${vehicle.name} — sample gallery photo ${currentImage + 1} of ${vehicle.images.length}`} priority={index === 0}/><span className="vehicle-badge">SAMPLE VEHICLE</span><span className="vehicle-type">{vehicle.type}</span><button className="gallery-arrow gallery-prev" type="button" aria-label={`Previous ${vehicle.name} photo`} onClick={() => setGalleryIndex(state => ({ ...state, [vehicle.name]: (currentImage + vehicle.images.length - 1) % vehicle.images.length }))}><ChevronLeft size={20}/></button><button className="gallery-arrow gallery-next" type="button" aria-label={`Next ${vehicle.name} photo`} onClick={() => setGalleryIndex(state => ({ ...state, [vehicle.name]: (currentImage + 1) % vehicle.images.length }))}><ChevronRight size={20}/></button><div className="gallery-count">{currentImage + 1} / {vehicle.images.length}</div><button className="vehicle-touch-trigger" type="button" aria-expanded={activeVehicle === vehicle.name} aria-label={`${activeVehicle === vehicle.name ? "Collapse" : "Explore"} ${vehicle.name} presentation`} onClick={() => setActiveVehicle(activeVehicle === vehicle.name ? null : vehicle.name)}><span>{activeVehicle === vehicle.name ? "Close details" : "Tap to explore"}</span><ArrowUpRight size={15}/></button></div><div className="vehicle-details"><span className="card-kicker">EXPLORE THE POSSIBILITIES</span><h3>{vehicle.name}</h3><p>{vehicle.description}</p><div className="gallery-dots" aria-label={`Photo selection for ${vehicle.name}`}>{vehicle.images.map((_, photoIndex) => <button key={photoIndex} type="button" className={photoIndex === currentImage ? "active" : ""} aria-label={`Show photo ${photoIndex + 1}`} aria-pressed={photoIndex === currentImage} onClick={() => setGalleryIndex(state => ({ ...state, [vehicle.name]: photoIndex }))}/>)}</div><div className="vehicle-card-bottom"><span>Demo listing · Not for sale</span><a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`Ask about ${vehicle.name}`}><ArrowUpRight size={21}/></a></div></div></article>; })}</div>
        <div className="collection-footer"><span>Have a particular vehicle in mind?</span><a href={whatsapp} target="_blank" rel="noopener noreferrer">Let's start a conversation <ArrowRight size={16}/></a></div>
      </section>
      <section className="services-section" id="services"><div className="page-width section"><div className="section-heading"><div><div className="eyebrow"><span/> MORE THAN THE NEXT CAR</div><h2>Whatever your next move.</h2></div><p>Buying, selling or starting fresh.<br/>Let's explore your options together.</p></div><div className="service-grid">{[
        { n: "01", title: "Buy a vehicle", icon: CarFront, text: "Looking for your next drive? Talk to us about what you need, your preferences and the vehicles currently available.", action: "Explore vehicles", href: "#vehicles" },
        { n: "02", title: "Sell your vehicle", icon: Tag, text: "Ready for a change? Share your vehicle details and start a conversation about selling your car.", action: "Start the conversation", href: "#sell-trade" },
        { n: "03", title: "Trade & move forward", icon: Repeat2, text: "Thinking about a different drive? Tell us about your current vehicle and let's discuss trade-in possibilities.", action: "Explore a trade-in", href: "#sell-trade" },
      ].map(service => <article className="service-card" key={service.n}><div className="service-card-top"><service.icon size={30} strokeWidth={1.4}/><span>{service.n}</span></div><h3>{service.title}</h3><p>{service.text}</p><a href={service.href}>{service.action}<ArrowUpRight size={18}/></a></article>)}</div></div></section>
      <section className="section page-width sell-section" id="sell-trade"><div className="sell-copy"><div className="eyebrow dark-eyebrow"><span/> TURN THE PAGE</div><h2>Your next chapter<br/>starts with <em>your car.</em></h2><p>Thinking of selling or trading in? Tell us a little about your vehicle and what you have in mind.</p><div className="sell-steps"><div><span>1</span><p><b>Tell us about your vehicle</b><small>Make, model, year and any useful details.</small></p></div><div><span>2</span><p><b>Let's talk about your next move</b><small>Contact us directly to discuss your options.</small></p></div></div><a className="text-link" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/> Prefer a conversation? WhatsApp us <ArrowUpRight size={16}/></a><div className="sell-watermark" aria-hidden="true">NEXT<br/>CHAPTER.</div></div>
      <div className="form-panel"><div className="form-title"><h3>Sell or trade your vehicle</h3><span className="small-demo-label">DEMO FORM</span></div><p className="form-description">Try the enquiry experience. No details are sent or saved.</p><form onSubmit={previewEnquiry}><div className="form-row"><label>Your name <span>*</span><input name="name" placeholder="Full name" autoComplete="name" required minLength={2} maxLength={100}/></label><label>Phone number <span>*</span><input name="phone" type="tel" placeholder="e.g. 0781194316" autoComplete="tel" required minLength={7} maxLength={25}/></label></div><label>Vehicle details <span>*</span><input name="vehicle" placeholder="Make, model, year and mileage" required minLength={3} maxLength={250}/></label><label>Your message <span className="optional">(optional)</span><textarea name="message" placeholder="Are you looking to sell or trade? Tell us more…" rows={4} maxLength={1000}/></label><button className="button button-red form-submit" type="submit">Preview Enquiry <ArrowUpRight size={18}/></button><div aria-live="polite">{formError && <p className="form-error" role="alert">{formError}</p>}{formStatus && <p className="form-success" role="status"><CircleCheck size={20}/><span>{formStatus}</span></p>}</div><p className="form-note"><ShieldCheck size={14}/> Demo only. This is not a live enquiry submission.</p></form></div></section>
      <section className="about-section" id="about"><div className="page-width section"><div className="about-heading"><div><div className="eyebrow dark-eyebrow"><span/> BLESS WORLD AUTO ZW</div><h2>Real conversations.<br/>New possibilities.</h2></div><p>Your car is part of your story. Whether you're searching for your next vehicle or ready to move on from your current one, start your next chapter with us.</p></div><div className="why-grid"><div><Handshake size={25}/><h3>A personal conversation</h3><p>Tell us what matters to you. Let's discuss the right next step for your journey.</p></div><div><Repeat2 size={25}/><h3>Buy. Sell. Trade.</h3><p>One place to explore your options, whichever direction you're heading.</p></div><div><MapPin size={25}/><h3>Right here in Zimbabwe</h3><p>Find us at Cnr Chiremba and Robert Mugabe, or connect directly on WhatsApp.</p></div></div></div></section>
      <section className="section page-width contact-section" id="contact"><div className="contact-copy"><div className="eyebrow dark-eyebrow"><span/> LET'S CONNECT</div><h2>The next drive<br/>starts <em>here.</em></h2><p>Visit us, give us a call, or drop us a message.<br/>We'd love to hear what you have in mind.</p><div className="contact-list"><div><span className="contact-icon"><MapPin size={19}/></span><div><small>FIND US</small><p>Cnr Chiremba and Robert Mugabe</p></div></div><div><span className="contact-icon"><Phone size={19}/></span><div><small>CALL US</small><a href="tel:+263781194316">+263 78 119 4316 <span className="local-number">/ 0781194316</span></a></div></div><div><span className="contact-icon"><Mail size={19}/></span><div><small>EMAIL US</small><a href="mailto:muzahfatso@gmail.com">muzahfatso@gmail.com</a></div></div></div><a className="button button-red" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/> Chat on WhatsApp <ArrowUpRight size={17}/></a></div><div className="location-card"><div className="map-art" aria-hidden="true"><div className="map-grid"/><span className="map-road road-one"/><span className="map-road road-two"/><span className="map-road-label road-label-one">ROBERT MUGABE</span><span className="map-road-label road-label-two">CHIREMBA</span><span className="map-pin"><MapPin size={31} fill="currentColor"/><span>BLESS WORLD AUTO ZW</span></span><span className="map-caption">STYLISED LOCATION ILLUSTRATION · NOT TO SCALE</span></div><div className="location-card-bottom"><div><span>COME SAY HELLO</span><h3>Cnr Chiremba and Robert Mugabe</h3><p>Open Google Maps to find your way.</p></div><a href={maps} className="map-link" target="_blank" rel="noopener noreferrer" aria-label="Get directions on Google Maps"><ArrowUpRight size={24}/></a></div></div></section>
      <section className="closing-banner"><div className="page-width"><div><span>BUY • SELL • TRADE</span><h2>Ready for your next drive?</h2></div><a href={whatsapp} className="button button-light" target="_blank" rel="noopener noreferrer">Let's Talk <ArrowUpRight size={18}/></a></div></section>
    </main>
    <footer className="footer"><div className="page-width"><div className="footer-main"><div><Brand footer/><p>Your journey. Your next chapter.</p></div><nav aria-label="Footer navigation">{navigation.slice(1).map(item => <a key={item.id} href={`#${item.id}`}>{item.name}</a>)}</nav><a className="footer-social" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Bless World Auto ZW on WhatsApp"><MessageCircle size={22}/></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Bless World Auto ZW.</span><span>Visual website demo. Sample vehicles. No live submissions.</span><a href="#home">BACK TO TOP <ArrowUpRight size={13}/></a></div></div></footer>
    <a className="floating-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with Bless World Auto ZW on WhatsApp"><MessageCircle size={25}/></a>
  </div>;
}