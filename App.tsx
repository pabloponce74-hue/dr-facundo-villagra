import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize } from "lucide-react";
import heroImg from "container:///mnt/data/src/assets/4b457151cb7ef17d-image_9a7362fb354e.webp";
import manosImg from "container:///mnt/data/src/assets/47676b7ffe5612d2-image_263fb1305028.webp";
import vacaImg from "container:///mnt/data/src/assets/612aaf6cae797709-image_25c9bc0eb836.webp";

/* Parallax suave: cada capa se mueve a distinta velocidad según su posición en pantalla */
function useParallax<T extends HTMLElement>(speed = 0.12) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (el) {
        const r = el.parentElement?.getBoundingClientRect();
        if (r) {
          const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -speed;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.18)`;
        }
      }
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, [speed]);
  return ref;
}

function Reveal({ children, delay = 0, className = "", side }: { children: React.ReactNode; delay?: number; className?: string; side?: "left" | "right" }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) el.classList.add("is-in");
        else el.classList.remove("is-in");
      }),
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const sideClass = side === "left" ? " reveal-l" : side === "right" ? " reveal-r" : "";
  return <div ref={ref} className={`reveal${sideClass} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

/* Letras del hero: llegan desarmadas desde distintos costados y se encuadran en su lugar */
const LETTER_DIRS = [
  { x: -64, y: 0, r: -5 }, { x: 64, y: 0, r: 5 }, { x: 0, y: -46, r: 0 }, { x: 0, y: 46, r: 0 },
  { x: -46, y: -28, r: -4 }, { x: 46, y: 28, r: 4 }, { x: -34, y: 32, r: 3 }, { x: 34, y: -32, r: -3 },
];

function HeroLetters({ text, inView, baseDelay = 0 }: { text: string; inView: boolean; baseDelay?: number }) {
  return (
    <span className="block">
      {text.split("").map((ch, i) => {
        const d = LETTER_DIRS[i % LETTER_DIRS.length];
        return (
          <span
            key={i}
            className="inline-block will-change-transform"
            style={{
              transform: inView ? "translate3d(0,0,0) rotate(0deg)" : `translate3d(${d.x}px, ${d.y}px, 0) rotate(${d.r}deg)`,
              opacity: inView ? 1 : 0,
              transition: `transform 1.55s cubic-bezier(.22,1,.36,1) ${baseDelay + i * 78}ms, opacity 1.15s ease ${baseDelay + i * 78}ms`,
            }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </span>
  );
}

/* Máquina de escribir: las líneas de trayectoria se escriben al entrar en pantalla */
function Typewriter({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [started, setStarted] = useState(false);
  const [lineIdx, setLineIdx] = useState(0);
  const [chars, setChars] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setStarted(true);
        } else {
          setStarted(false);
          setLineIdx(0);
          setChars(0);
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started || lineIdx >= lines.length) return;
    const current = lines[lineIdx];
    if (chars < current.length) {
      const t = setTimeout(() => setChars((c) => c + 1), 58);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => { setLineIdx((i) => i + 1); setChars(0); }, 620);
    return () => clearTimeout(t);
  }, [started, lineIdx, chars, lines]);

  return (
    <div ref={ref} className="mt-12">
      {lines.map((line, i) => {
        const done = i < lineIdx || (i === lines.length - 1 && lineIdx >= lines.length);
        const active = started && i === lineIdx && lineIdx < lines.length;
        const shown = done ? line : active ? line.slice(0, chars) : "";
        return (
          <div key={line} className="flex items-baseline gap-4 border-t py-4" style={{ borderColor: "var(--gold-soft)" }}>
            <span style={{ color: "var(--gold)" }}>—</span>
            <span className="font-cinzel min-h-[1.4em] text-lg tracking-[0.14em] text-[var(--petrol)] sm:text-xl">
              {shown}
              {active && <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] animate-pulse" style={{ background: "var(--gold)" }} />}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <div className="flex items-center gap-4">
      <span className="h-px w-10" style={{ background: "var(--gold)" }} />
      <span className="font-cinzel text-[11px] tracking-[0.42em] uppercase" style={{ color: light ? "#d8c49a" : "var(--gold)" }}>{children}</span>
    </div>
  );
}

const AREAS = [
  { n: "I", t: "Clínica médica", d: "Diagnóstico, seguimiento y tratamiento de las patologías del adulto, con tiempo para escuchar y criterio para decidir." },
  { n: "II", t: "Medicina preventiva", d: "Controles periódicos, detección temprana y planes de cuidado pensados antes de que aparezca la enfermedad." },
  { n: "III", t: "Medicina laboral y preocupacional", d: "Exámenes preocupacionales y periódicos, aptitud laboral y seguimiento de la salud en el trabajo." },
  { n: "IV", t: "Salud integral", d: "Cuerpo, hábitos y conciencia en una misma mirada: dormir, moverse, comer y pensar también son medicina." },
];

const ARTICULOS = [
  { t: "Prevenir antes que curar", tag: "Prevención", d: "La mayoría de las enfermedades crónicas se gestan años antes de dar síntomas. Controlarse a tiempo es la decisión más simple.", extra: "Un control anual bien hecho —presión, glucemia, lípidos, peso— detecta lo que todavía no duele." },
  { t: "El cuerpo avisa antes", tag: "Escucha", d: "Cansancio que no se va, sueño liviano, digestión pesada, ánimo bajo. El cuerpo habla en voz baja mucho antes de gritar.", extra: "Aprender a registrar esas señales cambia la consulta: se llega antes y se decide mejor." },
  { t: "Envejecer con lucidez", tag: "Longevidad", d: "Cumplir años no es sinónimo de perder capacidades. Con controles y hábitos, la mente también se entrena.", extra: "Memoria, audición, ánimo y movilidad se siguen de cerca: envejecer bien se planifica." },
  { t: "Ciencia y conciencia", tag: "Mirada integral", d: "Los análisis dicen qué pasa; la persona cuenta por qué. Una buena medicina escucha ambas cosas.", extra: "Rigor científico sin deshumanizar: el paciente no es un laboratorio, es una historia." },
  { t: "Dormir, moverse, respirar", tag: "Hábitos", d: "Tres verbos que parecen obvios y que casi nadie cumple. Ahí se juega buena parte de la salud.", extra: "No hace falta perfección: constancia pequeña, todos los días, sostenida en el tiempo." },
  { t: "La salud en el trabajo", tag: "Medicina laboral", d: "Jornadas largas, turnos rotativos, lejos de casa. El trabajo también puede cuidar o puede enfermar.", extra: "Los exámenes preocupacionales y periódicos existen para detectar a tiempo, no para frenar a nadie." },
];

type SavedRecord = { id: string; value: Record<string, unknown>; created_at?: string };

async function callRecords(action: string, args: Record<string, unknown>) {
  const response = await fetch("actions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({action, args}),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload || payload.error) {
    throw new Error(payload?.error || "No se pudo completar la operación.");
  }
  return payload.data;
}

export default function App() {
  const [isFs, setIsFs] = useState(false);
  const [fsFallback, setFsFallback] = useState(false);
  const [menu, setMenu] = useState(false);
  const [darkHeader, setDarkHeader] = useState(true);
  const [heroIn, setHeroIn] = useState(false);
  const [openArt, setOpenArt] = useState<number | null>(null);
  const [phone, setPhone] = useState("5492990000000");
  const [savedPhone, setSavedPhone] = useState<string | null>(null);
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneStatus, setPhoneStatus] = useState("");
  const [nombre, setNombre] = useState("");
  const [motivo, setMotivo] = useState("Consulta clínica");
  const [mensaje, setMensaje] = useState("");
  const [tilt, setTilt] = useState<{ i: number; x: number; y: number } | null>(null);

  const heroRef = useParallax<HTMLImageElement>(0.16);
  const manosRef = useParallax<HTMLImageElement>(0.1);
  const vacaRef = useParallax<HTMLImageElement>(0.12);
  const heroTextRef = useRef<HTMLDivElement | null>(null);

  const fsActive = isFs || fsFallback;

  useEffect(() => {
    const onFs = () => {
      const on = Boolean(document.fullscreenElement);
      setIsFs(on);
      if (on) setFsFallback(false);
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  /* Encabezado: detecta si bajo él hay sección oscura (foto) o clara, y cambia el vidrio y las letras */
  useEffect(() => {
    const update = () => {
      const y = 110;
      let dark = true;
      document.querySelectorAll<HTMLElement>("[data-theme]").forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) dark = s.dataset.theme === "dark";
      });
      setDarkHeader(dark);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  /* Las letras del hero se arman al cargar y cada vez que se vuelve a la portada */
  useEffect(() => {
    const el = heroTextRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setHeroIn(entries[0].isIntersecting),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* El número de WhatsApp editable se guarda compartido: al abrir, se carga el último guardado */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await callRecords("records.list", { collection: "configuracion_turnos" });
        const records: SavedRecord[] = Array.isArray(data?.records) ? data.records : [];
        const withPhone = records.filter((r) => typeof r.value?.phone === "string" && (r.value.phone as string).replace(/\D/g, ""));
        withPhone.sort((a, b) => String(a.created_at || "").localeCompare(String(b.created_at || "")));
        const latest = withPhone[withPhone.length - 1];
        if (!cancelled && latest) {
          setPhone(latest.value.phone as string);
          setSavedPhone(latest.value.phone as string);
        }
      } catch {
        /* Sin conexión con los registros se mantiene el número de ejemplo del boceto */
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const savePhone = async () => {
    const clean = phone.replace(/\D/g, "");
    if (clean.length < 8) {
      setPhoneStatus("Revisá el número: parece incompleto.");
      return;
    }
    if (savedPhone === phone) {
      setPhoneStatus("Ese número ya está guardado.");
      return;
    }
    setSavingPhone(true);
    setPhoneStatus("");
    try {
      const created = await callRecords("records.create", {
        collection: "configuracion_turnos",
        value: { phone },
        idempotency_key: `whatsapp-${clean}-${Date.now()}`,
      });
      const stored = typeof created?.value?.phone === "string" ? created.value.phone : phone;
      setSavedPhone(stored);
      setPhoneStatus("Número guardado.");
    } catch {
      setPhoneStatus("No se pudo guardar. Probá de nuevo en un momento.");
    } finally {
      setSavingPhone(false);
    }
  };

  const toggleFs = async () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (fsFallback) {
      setFsFallback(false);
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      try {
        await document.documentElement.requestFullscreen({ navigationUI: "hide" } as FullscreenOptions);
      } catch {
        /* El iframe bloquea pantalla completa: la página ya ocupa todo el viewport */
        setFsFallback(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const waText = encodeURIComponent(
    `Hola, soy ${nombre.trim() || "—"}. Quisiera pedir un turno (${motivo}).${mensaje.trim() ? " " + mensaje.trim() : ""}`
  );
  const waHref = `https://wa.me/${phone.replace(/\D/g, "")}?text=${waText}`;

  const nav = [
    ["Sobre él", "#sobre"], ["Áreas", "#areas"], ["Mirada integral", "#mirada"],
    ["Medicina laboral", "#laboral"], ["Artículos", "#articulos"], ["Turnos", "#turnos"],
  ] as const;

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", background: "var(--ivory)" }}>

      {/* Encabezado: vidrio oscuro con letras blancas sobre foto/secciones oscuras;
          vidrio claro con letras petróleo sobre fondos claros */}
      <header
        data-safe-area-sticky-top
        className="fixed left-0 right-0 z-50"
        style={{
          top: "var(--safe-area-inset-top)",
          background: darkHeader
            ? "linear-gradient(180deg, rgba(13,43,51,.36), rgba(13,43,51,.17))"
            : "rgba(247,243,234,.82)",
          backdropFilter: "blur(14px) saturate(1.15)",
          WebkitBackdropFilter: "blur(14px) saturate(1.15)",
          borderBottom: darkHeader ? "1px solid rgba(185,151,91,.4)" : "1px solid rgba(185,151,91,.35)",
          color: darkHeader ? "#ffffff" : "#03161c",
          transition: "background .7s ease, color .7s ease, border-color .7s ease",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <a href="#inicio" className="font-cinzel text-[13px] tracking-[0.3em] uppercase whitespace-nowrap">
            F. Villagra
          </a>
          <nav className="hidden items-center gap-7 lg:flex">
            {nav.map(([label, href]) => (
              <a key={href} href={href} className="text-[12px] tracking-[0.22em] uppercase transition hover:opacity-100" style={{ opacity: darkHeader ? 0.82 : 1, fontWeight: darkHeader ? 300 : 400 }}>{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              onClick={toggleFs}
              aria-label={fsActive ? "Salir de pantalla completa" : "Ver en pantalla completa"}
              title={fsActive ? "Salir de pantalla completa" : "Ver en pantalla completa"}
              className="flex h-10 w-10 items-center justify-center border transition hover:bg-[var(--gold)] hover:text-white"
              style={{ borderColor: "var(--gold)", background: fsActive ? "var(--gold)" : "transparent", color: fsActive ? "#fff" : undefined }}
            >
              {fsActive ? <Minimize size={15} strokeWidth={1.4} /> : <Maximize size={15} strokeWidth={1.4} />}
            </button>
            <a href="#turnos" className="hidden border px-4 py-2 font-cinzel text-[11px] tracking-[0.28em] uppercase transition hover:bg-[var(--gold)] hover:text-white sm:block" style={{ borderColor: "var(--gold)" }}>
              Pedir turno
            </a>
            <button onClick={() => setMenu(!menu)} aria-label="Abrir menú" className="font-cinzel text-[11px] tracking-[0.28em] uppercase lg:hidden">
              {menu ? "Cerrar" : "Menú"}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            className="flex flex-col gap-1 px-5 pb-5 lg:hidden"
            style={{ background: darkHeader ? "rgba(13,43,51,.55)" : "rgba(247,243,234,.95)", transition: "background .7s ease" }}
          >
            {nav.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenu(false)} className="border-t py-3 font-cinzel text-[12px] tracking-[0.3em] uppercase" style={{ borderColor: "var(--gold-soft)" }}>{label}</a>
            ))}
          </nav>
        )}
      </header>

      {/* 1 · Hero */}
      <section id="inicio" data-theme="dark" className="relative flex min-h-[100svh] items-end overflow-hidden" style={{ background: "var(--petrol)" }}>
        <div className="absolute inset-0 overflow-hidden">
          <img ref={heroRef} src={heroImg} alt="Consultorio luminoso con vista al río y la meseta neuquina" className="h-full w-full object-cover will-change-transform" />
        </div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(13,43,51,.42) 0%, rgba(13,43,51,.05) 38%, rgba(13,43,51,.72) 100%)" }} />
        <div ref={heroTextRef} className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-16 pt-36 text-[#f7f3ea] sm:px-8 sm:pb-24">
          <Reveal>
            <p className="font-cinzel text-[11px] tracking-[0.5em] uppercase" style={{ color: "#d8c49a" }}>Medicina clínica · Neuquén</p>
          </Reveal>
          <h1 className="font-cinzel mt-6 font-normal leading-[1.04] [overflow-wrap:anywhere]" style={{ fontSize: "clamp(2.4rem, 7.5vw, 5.6rem)", letterSpacing: "0.04em" }}>
            <HeroLetters text="Dr. Facundo" inView={heroIn} baseDelay={150} />
            <HeroLetters text="Villagra" inView={heroIn} baseDelay={650} />
          </h1>
          <Reveal delay={1150}>
            <div className="mt-8 h-px w-24" style={{ background: "var(--gold)" }} />
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-[#efe8d8]/90 sm:text-xl">
              Médico científico, con una mirada consciente e integral de la salud.
              Ciencia rigurosa, trato humano, tiempo para cada persona.
            </p>
          </Reveal>
          <Reveal delay={1300}>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a href="#turnos" className="border px-7 py-3.5 font-cinzel text-[12px] tracking-[0.3em] uppercase transition hover:bg-[var(--gold)] hover:text-white" style={{ borderColor: "var(--gold)" }}>
                Pedir turno por WhatsApp
              </a>
              <a href="#sobre" className="text-[12px] tracking-[0.28em] uppercase text-[#efe8d8]/80 underline-offset-8 transition hover:text-white hover:underline">
                Conocer su trayectoria
              </a>
            </div>
          </Reveal>
        </div>
        <div className="absolute bottom-24 right-6 z-10 hidden font-cinzel text-[10px] tracking-[0.4em] uppercase text-[#efe8d8]/60 sm:block" style={{ writingMode: "vertical-rl" }}>
          Deslizar
        </div>
      </section>

      {/* 2 · Sobre él */}
      <section id="sobre" data-theme="light" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-36">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal side="left">
              <Eyebrow>Sobre él</Eyebrow>
              <h2 className="font-cinzel mt-6 font-normal leading-snug text-[var(--petrol)]" style={{ fontSize: "clamp(1.8rem,4vw,2.9rem)" }}>
                Dirección médica<br />y consultorio
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal delay={120} side="right">
              <p className="text-xl leading-relaxed text-[var(--ink)]">
                El Dr. Facundo Villagra es médico clínico en Neuquén Capital y se desempeña
                en dirección médica. Atiende además en su consultorio, donde cada
                consulta tiene el tiempo que la medicina bien hecha necesita.
              </p>
              <p className="mt-6 leading-relaxed text-[var(--muted)]">
                Su práctica combina el rigor del método científico con una convicción sencilla:
                nadie se cura del todo si solo se trata el síntoma. Por eso pregunta por el
                sueño, por el trabajo, por los hábitos y por lo que preocupa — y recién después,
                con todo eso sobre la mesa, decide junto al paciente.
              </p>
            </Reveal>
            <Reveal delay={240} side="left">
              <Typewriter lines={["Dirección médica", "Consultorio en Neuquén", "Medicina clínica y preventiva"]} />
            </Reveal>
          </div>
        </div>
      </section>

      <div className="hairline mx-auto max-w-6xl" />

      {/* 3 · Áreas */}
      <section id="areas" data-theme="light" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <Reveal side="left">
          <Eyebrow>Áreas de atención</Eyebrow>
          <h2 className="font-cinzel mt-6 font-normal text-[var(--petrol)]" style={{ fontSize: "clamp(1.8rem,4vw,2.9rem)" }}>Cuatro formas de cuidar</h2>
        </Reveal>
        <div className="mt-14 grid gap-px sm:grid-cols-2" style={{ background: "var(--gold-soft)", perspective: "1200px" }}>
          {AREAS.map((a, i) => (
            <Reveal key={a.t} delay={i * 110} side={i % 2 ? "right" : "left"} className="bg-[var(--ivory)]">
              <article className="group h-full px-7 py-10 transition-colors duration-700 hover:bg-[var(--ivory-2)] sm:px-10">
                <p className="font-cinzel text-sm tracking-[0.3em]" style={{ color: "var(--gold)" }}>{a.n}</p>
                <h3 className="font-cinzel mt-5 text-xl font-normal tracking-wide text-[var(--petrol)]">{a.t}</h3>
                <div className="mt-5 h-px w-10 transition-all duration-700 group-hover:w-20" style={{ background: "var(--gold)" }} />
                <p className="mt-5 leading-relaxed text-[var(--muted)]">{a.d}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 4 · Mirada integral */}
      <section id="mirada" data-theme="dark" className="relative overflow-hidden" style={{ background: "var(--petrol)" }}>
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[52vh] overflow-hidden lg:min-h-[92vh]">
            <img ref={manosRef} src={manosImg} alt="Manos abiertas recibiendo luz dorada" className="absolute inset-0 h-full w-full object-cover will-change-transform" />
            <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, transparent 55%, rgba(13,43,51,.55) 100%)" }} />
          </div>
          <div className="flex items-center px-5 py-20 text-[#f7f3ea] sm:px-12 sm:py-28 lg:px-16">
            <div className="max-w-lg">
              <Reveal side="right">
                <Eyebrow light>Mirada integral</Eyebrow>
                <h2 className="font-cinzel mt-6 font-normal leading-snug" style={{ fontSize: "clamp(1.8rem,3.6vw,2.8rem)" }}>
                  Ciencia y conciencia,<br />en la misma consulta
                </h2>
              </Reveal>
              <Reveal delay={140} side="right">
                <p className="mt-7 leading-relaxed text-[#efe8d8]/85">
                  Prevenir antes que curar. Ordenar los hábitos antes que multiplicar los
                  fármacos. Envejecer bien como proyecto, no como resignación. La medicina
                  integral no reemplaza a la ciencia: la completa, devolviéndole a la persona
                  el centro de la escena.
                </p>
              </Reveal>
              <Reveal delay={260} side="right">
                <ul className="mt-10">
                  {["Prevención y controles a tiempo", "Hábitos: sueño, movimiento, alimentación", "Envejecer bien, con autonomía"].map((item) => (
                    <li key={item} className="flex items-baseline gap-4 border-t py-4 text-[15px] tracking-wide text-[#efe8d8]/90" style={{ borderColor: "rgba(185,151,91,.35)" }}>
                      <span style={{ color: "var(--gold)" }}>—</span>{item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 5 · Medicina laboral */}
      <section id="laboral" data-theme="dark" className="relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <img ref={vacaRef} src={vacaImg} alt="Trabajador de la industria energética en la cuenca neuquina al amanecer" className="h-full w-full object-cover will-change-transform" />
        </div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(13,43,51,.55), rgba(13,43,51,.25) 45%, rgba(13,43,51,.78))" }} />
        <div className="relative z-10 mx-auto flex min-h-[92vh] max-w-6xl flex-col justify-end px-5 pb-20 pt-40 text-[#f7f3ea] sm:px-8 sm:pb-28">
          <Reveal side="left">
            <Eyebrow light>Medicina laboral · Neuquén</Eyebrow>
            <h2 className="font-cinzel mt-6 max-w-3xl font-normal leading-snug" style={{ fontSize: "clamp(1.9rem,4.5vw,3.4rem)" }}>
              Medicina laboral en la cuenca neuquina
            </h2>
          </Reveal>
          <Reveal delay={160} side="right">
            <p className="mt-7 max-w-2xl leading-relaxed text-[#efe8d8]/90">
              Exámenes preocupacionales y periódicos para quienes trabajan en la industria
              de la región: turnos largos, esfuerzo físico y lejos de casa. Detectar a
              tiempo es cuidar a la persona y a su familia.
            </p>
            <a href="#turnos" className="mt-10 inline-block border px-7 py-3.5 font-cinzel text-[12px] tracking-[0.3em] uppercase transition hover:bg-[var(--gold)] hover:text-white" style={{ borderColor: "var(--gold)" }}>
              Consultar por exámenes laborales
            </a>
          </Reveal>
        </div>
      </section>

      {/* 6 · Artículos */}
      <section id="articulos" data-theme="light" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <Reveal side="left">
          <Eyebrow>Artículos y temas</Eyebrow>
          <h2 className="font-cinzel mt-6 font-normal text-[var(--petrol)]" style={{ fontSize: "clamp(1.8rem,4vw,2.9rem)" }}>Lo que escribe, lo que piensa</h2>
          <p className="mt-5 max-w-xl leading-relaxed text-[var(--muted)]">
            Temas de salud explicados con rigor y sin alarmismo. Tocá una tarjeta para leer la idea completa.
          </p>
        </Reveal>
        <div className="mt-14 grid gap-6 sm:grid-cols-2" style={{ perspective: "1400px" }}>
          {ARTICULOS.map((a, i) => {
            const isTilt = tilt?.i === i;
            const open = openArt === i;
            return (
              <Reveal key={a.t} delay={i * 110} side={i % 2 ? "right" : "left"}>
                <article
                  onMouseMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    setTilt({ i, x: ((e.clientX - r.left) / r.width - 0.5) * 7, y: ((e.clientY - r.top) / r.height - 0.5) * -7 });
                  }}
                  onMouseLeave={() => setTilt(null)}
                  className="h-full border bg-white/40 px-7 py-9 transition-shadow duration-500 sm:px-9"
                  style={{
                    borderColor: "var(--gold-soft)",
                    transform: isTilt ? `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg) translateZ(14px)` : "rotateY(0deg) rotateX(0deg)",
                    transformStyle: "preserve-3d",
                    transition: isTilt ? "transform .18s ease-out, box-shadow .5s" : "transform .7s cubic-bezier(.22,1,.36,1), box-shadow .5s",
                    boxShadow: isTilt ? "0 34px 60px -28px rgba(13,43,51,.4)" : "0 10px 30px -22px rgba(13,43,51,.25)",
                  }}
                >
                  <p className="font-cinzel text-[11px] tracking-[0.38em] uppercase" style={{ color: "var(--gold)" }}>{a.tag}</p>
                  <h3 className="font-cinzel mt-4 text-[1.35rem] font-normal leading-snug text-[var(--petrol)] [overflow-wrap:anywhere]">{a.t}</h3>
                  <p className="mt-4 leading-relaxed text-[var(--muted)]">{a.d}</p>
                  {open && <p className="mt-4 border-l pl-4 leading-relaxed text-[var(--ink)]" style={{ borderColor: "var(--gold)" }}>{a.extra}</p>}
                  <button
                    onClick={() => setOpenArt(open ? null : i)}
                    className="mt-6 font-cinzel text-[11px] tracking-[0.3em] uppercase text-[var(--petrol)] underline-offset-8 hover:underline"
                    style={{ textDecorationColor: "var(--gold)" }}
                  >
                    {open ? "Cerrar —" : "Leer la idea +"}
                  </button>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <div className="hairline mx-auto max-w-6xl" />

      {/* 7 · Turnos y contacto */}
      <section id="turnos" data-theme="light" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal side="left">
              <Eyebrow>Turnos y contacto</Eyebrow>
              <h2 className="font-cinzel mt-6 font-normal leading-snug text-[var(--petrol)]" style={{ fontSize: "clamp(1.8rem,4vw,2.9rem)" }}>
                Pedir un turno,<br />sin vueltas
              </h2>
              <p className="mt-6 max-w-md leading-relaxed text-[var(--muted)]">
                Completá estos datos y se abre WhatsApp con el mensaje ya escrito.
                Solo queda enviarlo.
              </p>
              <div className="mt-10 space-y-0">
                {[["Consultorio", "Neuquén Capital"], ["Dirección médica", "Neuquén"], ["Canal de turnos", "WhatsApp"]].map(([a, b]) => (
                  <div key={a} className="flex flex-wrap items-baseline justify-between gap-2 border-t py-4" style={{ borderColor: "var(--gold-soft)" }}>
                    <span className="font-cinzel text-[11px] tracking-[0.3em] uppercase text-[var(--muted)]">{a}</span>
                    <span className="text-[15px] text-[var(--petrol)]">{b}</span>
                  </div>
                ))}
              </div>
              <label className="mt-8 block">
                <span className="font-cinzel text-[11px] tracking-[0.3em] uppercase text-[var(--muted)]">WhatsApp del consultorio · a confirmar</span>
                <input
                  value={phone}
                  onChange={(e) => { setPhone(e.target.value); setPhoneStatus(""); }}
                  inputMode="tel"
                  aria-label="Número de WhatsApp, editable"
                  className="mt-2 w-full border-b bg-transparent py-2 tracking-[0.14em] text-[var(--petrol)] transition"
                  style={{ borderColor: "var(--gold-soft)" }}
                />
                <span className="mt-1 block text-xs text-[var(--muted)]">Número de ejemplo, editable para el boceto.</span>
              </label>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                <button
                  type="button"
                  onClick={savePhone}
                  disabled={savingPhone}
                  className="font-cinzel text-[11px] tracking-[0.3em] uppercase text-[var(--petrol)] underline-offset-8 transition hover:underline disabled:opacity-50"
                  style={{ textDecorationColor: "var(--gold)" }}
                >
                  {savingPhone ? "Guardando…" : "Guardar número"}
                </button>
                {phoneStatus && <span aria-live="polite" className="text-xs text-[var(--muted)]">{phoneStatus}</span>}
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={140} side="right">
              <div className="border bg-white/40 px-6 py-9 sm:px-10" style={{ borderColor: "var(--gold-soft)" }}>
                <label className="block">
                  <span className="font-cinzel text-[11px] tracking-[0.3em] uppercase text-[var(--muted)]">Tu nombre</span>
                  <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre y apellido"
                    className="mt-2 w-full border-b bg-transparent py-2.5 text-lg text-[var(--petrol)] placeholder:text-[var(--muted)]/50 transition" style={{ borderColor: "var(--gold-soft)" }} />
                </label>
                <div className="mt-8">
                  <span className="font-cinzel text-[11px] tracking-[0.3em] uppercase text-[var(--muted)]">Motivo</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["Consulta clínica", "Control preventivo", "Examen laboral", "Otra consulta"].map((m) => (
                      <button key={m} onClick={() => setMotivo(m)}
                        className="border px-4 py-2 text-[13px] tracking-wide transition"
                        style={motivo === m
                          ? { borderColor: "var(--petrol)", background: "var(--petrol)", color: "#f7f3ea" }
                          : { borderColor: "var(--gold-soft)", color: "var(--petrol)" }}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="mt-8 block">
                  <span className="font-cinzel text-[11px] tracking-[0.3em] uppercase text-[var(--muted)]">Mensaje <span className="normal-case tracking-normal">(opcional)</span></span>
                  <textarea value={mensaje} onChange={(e) => setMensaje(e.target.value)} rows={3}
                    placeholder="Días u horarios que te quedan cómodos…"
                    className="mt-2 w-full resize-none border-b bg-transparent py-2.5 leading-relaxed text-[var(--petrol)] placeholder:text-[var(--muted)]/50 transition" style={{ borderColor: "var(--gold-soft)" }} />
                </label>
                <a href={waHref} target="_blank" rel="noopener noreferrer"
                  className="mt-10 block border py-4 text-center font-cinzel text-[12px] tracking-[0.32em] uppercase text-[var(--petrol)] transition hover:bg-[var(--petrol)] hover:text-[#f7f3ea]"
                  style={{ borderColor: "var(--petrol)" }}>
                  Abrir WhatsApp y pedir turno
                </a>
                <p className="mt-4 text-center text-xs leading-relaxed text-[var(--muted)]">
                  Ante una urgencia, concurrí a la guardia más cercana o llamá al 107.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 8 · Footer */}
      <footer data-theme="dark" style={{ background: "var(--petrol)" }} className="text-[#efe8d8]">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="font-cinzel text-lg tracking-[0.22em] uppercase">Dr. Facundo Villagra</p>
              <p className="mt-2 text-sm tracking-[0.18em] uppercase text-[#efe8d8]/60">Medicina clínica · Neuquén</p>
            </div>
            <nav className="flex flex-wrap gap-x-7 gap-y-2">
              {nav.map(([label, href]) => (
                <a key={href} href={href} className="text-[11px] tracking-[0.24em] uppercase text-[#efe8d8]/70 transition hover:text-white">{label}</a>
              ))}
            </nav>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-xs tracking-[0.14em] text-[#efe8d8]/50" style={{ borderColor: "rgba(185,151,91,.35)" }}>
            <span>Dr. Facundo Villagra · Neuquén, Argentina</span>
            <span className="font-cinzel uppercase tracking-[0.26em]">Desarrollado por Journal Capital Project</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
