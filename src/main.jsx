import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Plus,
  Check,
  Bookmark,
  MapPin,
  Menu,
  X,
  Clock,
  Route,
  ChevronUp,
  Trash2,
  Headphones,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/newsreader/latin-400.css";
import "@fontsource/newsreader/latin-400-italic.css";
import "./style.css";
import { activities, routeIds, foodIds, descriptions, access } from "./data";
import { copy } from "./copy";
import Map from "./Map";
const slides = [
  [14, "Sant Miquel del Fai"],
  [19, "Vall del Tenes"],
  [5, "Can Traver"],
];

function Photo({ id, alt, ...props }) {
  return <img loading="lazy" src={"./images/" + id + ".webp"} alt={alt} {...props} />;
}
function Header({ count, open, t, lang, setLang }) {
  const [menu, set] = useState(false);
  return (
    <header onKeyDown={(e) => e.key === "Escape" && set(false)}>
      <a className="brand" href="#inici" onClick={() => set(false)}>
        <svg
          viewBox="0 0 56 56"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <circle cx="28" cy="28" r="26" />
          <circle cx="34" cy="14" r="4" />
          <path d="M3 24l9-5 12 1 5 5h10l6-5h7M4 28l9-5 10 1 5 5h11l7-5h7M7 34l9-5h5v9l-5 6m8-18v15l-4 5m8-17v13l-3 6m6-17v9l6 4m-2-14 3 8 6 3M12 41l4-6m26-6 7 6M22 48h11" />
        </svg>
        <span>El Fai</span>
      </a>
      <nav className={menu ? "open" : ""}>
        {Object.entries(t.nav).map(([id, t]) => (
          <a key={id} href={"#" + id} onClick={() => set(false)}>
            {t}
          </a>
        ))}
      </nav>
      <div className="languages" role="group" aria-label={t.language}>
        {["ca", "en"].map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-label={code === "ca" ? "Català" : "English"}
            aria-pressed={lang === code}
            onClick={() => setLang(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        className="pill"
        onClick={() => {
          set(false);
          open();
        }}
      >
        <Bookmark />
        {t.day} <b>{count}</b>
      </button>
      <button
        aria-expanded={menu}
        className="mobile"
        aria-label={t.menu}
        onClick={() => set(!menu)}
      >
        {menu ? <X /> : <Menu />}
      </button>
    </header>
  );
}
function Hero({ t }) {
  const [n, set] = useState(0);
  return (
    <section id="inici" className="cover">
      <div className="mast">
        <div>
          <small>
            {t.notebook} <em>·</em> Vallès Oriental
          </small>
          <h1>
            {t.discover} <i>el Fai</i>
          </h1>
        </div>
        <p>{t.intro}</p>
        <a href="#ruta" className="pill explore">
          {t.explore} <ArrowDown />
        </a>
      </div>
      <figure className="panorama">
        <Photo
          key={n}
          id={slides[n][0]}
          alt={slides[n][1]}
          loading="eager"
          fetchPriority="high"
        />
        <figcaption className="slider">
          <span aria-live="polite">
            <strong>0{n + 1} / 03</strong>
            <MapPin />
            {slides[n][1]}
          </span>
          <button aria-label={t.previous} onClick={() => set((n + 2) % 3)}>
            <ArrowLeft />
          </button>
          <button aria-label={t.next} onClick={() => set((n + 1) % 3)}>
            <ArrowRight />
          </button>
        </figcaption>
      </figure>
    </section>
  );
}
function duration(m, t) {
  return [
    m >= 60 && Math.floor(m / 60) + " " + t.hour,
    (m % 60 || !m) && (m % 60) + " " + t.minute,
  ]
    .filter(Boolean)
    .join(" ");
}
function Planner({ dialog, plan, setPlan, t, lang }) {
  function up(i) {
    const a = plan.map((x) => x.id);
    a.splice(i - 1, 0, ...a.splice(i, 1));
    setPlan(a);
  }
  return (
    <dialog aria-labelledby="plan" ref={dialog}>
      <div className="row">
        <h2 id="plan">{t.day}</h2>
        <button aria-label={t.close} onClick={() => dialog.current.close()}>
          <X />
        </button>
      </div>
      <p>
        {plan.length} {plan.length === 1 ? t.stop : t.stops} ·{" "}
        {duration(
          plan.reduce((t, a) => t + a.min, 0),
          t,
        )}{" "}
        {t.travel}
      </p>
      {!plan.length && <p>{t.empty}</p>}
      {plan.map((a, i) => (
        <div className="item" key={a.id}>
          <Photo id={a.img} alt="" />
          <div>
            {a.name}
            <br />
            {duration(a.min, t)}
          </div>
          {i > 0 && (
            <button aria-label={t.up + a.name} onClick={() => up(i)}>
              <ChevronUp />
            </button>
          )}
          <button
            aria-label={t.delete + a.name}
            onClick={() =>
              setPlan(plan.filter((x) => x !== a).map((x) => x.id))
            }
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {plan.some((x) => x.id === routeIds[0]) && (
        <p>Sant Miquel del Fai · {access[lang]}</p>
      )}
      <p>{t.times}</p>
      <button className="pill" onClick={() => setPlan(routeIds)}>
        {plan.length ? t.replace : t.load}
      </button>
      {!!plan.length && (
        <button className="clear" onClick={() => setPlan([])}>
          {t.clear}
        </button>
      )}
    </dialog>
  );
}
function readPlan() {
  try {
    return [
      ...new Set(
        JSON.parse(localStorage.getItem("fai") || "[]")
          // Accepta també els noms desats a la versió anterior.
          .map((n) =>
            Object.keys(activities).find(
              (id) => id === n || activities[id].name === n,
            ),
          )
          .filter(Boolean),
      ),
    ];
  } catch {
    return [];
  }
}
function Landscape({ t }) {
  const [edited, change] = useState(true);
  return (
    <section id="escolta" className="hero">
      <Photo id={edited ? "vall" : 19} alt={t.valley} />
      <div className="copy">
        <small>
          <Headphones /> {t.sound}
        </small>
        <h2>{t.listen}</h2>
        <p>{t.seconds}</p>
        <audio controls preload="none" src="./audio/tenes.mp3" aria-label={t.audio} />
        <button className="compare" onClick={() => change(!edited)}>
          {edited ? t.original : t.edited}
        </button>
      </div>
    </section>
  );
}
function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem("fai.lang") === "en" ? "en" : "ca";
    } catch {
      return "ca";
    }
  });
  const t = copy[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.discover + " el Fai · Bigues i Riells del Fai";
    document.querySelector('meta[name="description"]').content = t.meta;
    try {
      localStorage.setItem("fai.lang", lang);
    } catch {}
  }, [lang, t]);
  function localize(id) {
    return { id, ...activities[id], ...descriptions[lang][id] };
  }
  const route = routeIds.map(localize),
    food = foodIds.map(localize);
  const [ids, setPlan] = useState(readPlan),
    [index, select] = useState(0);
  const plan = ids.map(localize);
  const dialog = useRef(null),
    a = route[index];
  useEffect(() => {
    try {
      localStorage.setItem("fai", JSON.stringify(ids));
    } catch {}
  }, [ids]);
  function add(x, compact = false) {
    const saved = ids.includes(x.id);
    return (
      <button
        className={compact ? "round" : "pill"}
        aria-label={(saved ? t.remove : t.add) + x.name}
        aria-pressed={saved}
        onClick={() =>
          setPlan(saved ? ids.filter((id) => id !== x.id) : [...ids, x.id])
        }
      >
        {saved ? <Check /> : <Plus />}
        {!compact && (saved ? t.saved : t.include)}
      </button>
    );
  }
  return (
    <>
      <Header
        {...{ lang, setLang, t }}
        count={plan.length}
        open={() => dialog.current.showModal()}
      />
      <Planner {...{ dialog, plan, setPlan, t, lang }} />
      <main>
        <Hero t={t} />
        <section id="ruta" className="wrap">
          <div className="intro">
            <div>
              <small>{t.route}</small>
              <h2>{t.nav.ruta}</h2>
            </div>
            <p>{t.pick}</p>
          </div>
          <div className="grid">
            <div>
              <Map {...{ index, select, ids, route }} labels={t.mapLabels} />
              <div className="note">
                <Route /> {t.sketch}
              </div>
            </div>
            <article aria-live="polite">
              <Photo id={a.img} alt={a.name} />
              <small>
                {index + 1} / 6 · {a.kind}
              </small>
              <h3>{a.name}</h3>
              <span>
                <Clock />
                {a.time} · {duration(a.min, t)}
              </span>
              <p>{a.description}</p>
              {add(a)}
            </article>
          </div>
        </section>
        <section id="poble" className="dark">
          <div className="wrap">
            <div className="intro">
              <h2>
                {t.meet}
                <br />
                {t.andRiells}
              </h2>
              <p>{t.villages}</p>
            </div>
            <div className="strip">
              {[
                [3, t.aerial],
                [2, "Sant Pere de Bigues"],
                [1, t.tower],
              ].map(([id, t]) => (
                <figure key={id}>
                  <Photo id={id} alt={t} />
                  <figcaption>{t}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
        <section id="natura" className="wrap">
          <small>{t.heritage}</small>
          <h2>{t.stone}</h2>
          <Photo id={6} alt={t.cliffAlt} />
          <div className="pair">
            <div>
              <h3>{t.cliffs}</h3>
              <p>{t.rocks}</p>
            </div>
            <Photo id={17} alt={t.church} />
            <Photo id={12} alt={t.bridge} />
            <div>
              <h3>{t.river}</h3>
              <p>{t.water}</p>
            </div>
          </div>
        </section>
        <section id="sabors" className="wrap">
          <small>{t.local}</small>
          <h2>{t.tastes}</h2>
          <div className="pair">
            <div>
              <Photo id={5} alt={t.fields} />
              <h3>Can Traver</h3>
              <p>{t.farm}</p>
              {add(route[2])}
            </div>
            <Photo id={4} alt={t.yard} />
          </div>
          <p>{t.hours}</p>
          {food.map((x) => (
            <div key={x.id} className="item">
              <Photo id={x.img} alt={x.name} />
              <div>
                <h3>{x.name}</h3>
                {x.kind} · {duration(x.min, t)}
              </div>
              <p>{x.description}</p>
              {add(x, true)}
            </div>
          ))}
        </section>
        <section id="montbui" className="dark">
          <div className="wrap">
            <small>{t.model}</small>
            <h2>{t.montbui}</h2>
            <video
              controls
              playsInline
              preload="none"
              src="./videos/montbui.mp4"
              poster="./images/poster.webp"
              aria-label={t.orbit}
            />
            <div className="pair">
              <Photo id={25} alt={t.stairs} />
              <div>
                <h3>{t.hill}</h3>
                <p>{t.history}</p>
                <p>{t.details}</p>
              </div>
            </div>
          </div>
        </section>
        <Landscape t={t} />
      </main>
      <footer>
        <a href="#inici">↑ {t.back}</a>
        <a href="./credits.txt">{t.credits}</a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
