import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Clock3,
  House,
  LayoutDashboard,
  Menu,
  Paintbrush,
  Refrigerator,
  Scissors,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { homePathFor } from "@/routes/login-page";

const services = [
  {
    title: "Appliance repair",
    detail: "Fridges, washing machines, ACs and more.",
    icon: Refrigerator,
    tone: "bg-blue-50 text-blue-700",
  },
  {
    title: "Electrical work",
    detail: "Safe repairs, installation and wiring.",
    icon: Zap,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    title: "Home cleaning",
    detail: "A fresh, comfortable space, top to bottom.",
    icon: Sparkles,
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Beauty at home",
    detail: "Book a beautician for care at your place.",
    icon: Paintbrush,
    tone: "bg-rose-50 text-rose-700",
  },
  {
    title: "Haircut & grooming",
    detail: "Personal grooming without the trip.",
    icon: Scissors,
    tone: "bg-violet-50 text-violet-700",
  },
  {
    title: "Everyday fixes",
    detail: "Plumbing, fitting and household help.",
    icon: Wrench,
    tone: "bg-orange-50 text-orange-700",
  },
];

const steps = [
  ["01", "Choose a service", "Tell us what needs attention around your home."],
  ["02", "Pick a time", "Find a convenient time for a trusted local professional."],
  ["03", "Relax, it’s handled", "Follow your booking and updates in one place."],
];

export function PublicHomePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const bookingPath = isAuthenticated && user?.UserRole === 3 ? "/customer/book" : "/login";
  if (isAuthenticated && user?.UserRole === 2) return <Navigate to="/technician" replace />;

  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfaf6] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#fbfaf6]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3" aria-label="Fixora home">
            <span className="flex size-10 items-center justify-center rounded-[14px] bg-[#163b35] text-white shadow-sm">
              <House className="size-5" strokeWidth={2.2} />
            </span>
            <span className="font-display text-[22px] font-extrabold tracking-[-0.06em]">
              fixora<span className="text-[#ef8c59]">.</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            <a className="text-sm font-medium text-slate-600 transition hover:text-[#163b35]" href="#services">Services</a>
            <a className="text-sm font-medium text-slate-600 transition hover:text-[#163b35]" href="#how-it-works">How it works</a>
            <a className="text-sm font-medium text-slate-600 transition hover:text-[#163b35]" href="#why-fixora">Why Fixora</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated && user ? (
              <>
                <Link to={homePathFor(user.UserRole)} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-[#163b35]/30 hover:text-[#163b35]">
                  <LayoutDashboard className="size-4" /> Dashboard
                </Link>
                <button onClick={logout} className="h-11 rounded-full px-4 text-sm font-semibold text-slate-500 transition hover:text-slate-900">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/signup" className="rounded-full px-4 py-3 text-sm font-semibold text-slate-600 transition hover:text-[#163b35]">Create account</Link>
                <Link to="/login" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#163b35] px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#214b42]">
                  Log in <ArrowRight className="size-4" />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 md:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-slate-200 bg-[#fbfaf6] px-5 py-4 md:hidden">
            <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1">
              <a onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-white" href="#services">Services</a>
              <a onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-white" href="#how-it-works">How it works</a>
              <a onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-white" href="#why-fixora">Why Fixora</a>
              <div className="mt-2 flex gap-2">
                {isAuthenticated && user ? (
                  <Link onClick={() => setMenuOpen(false)} to={homePathFor(user.UserRole)} className="flex-1 rounded-full bg-[#163b35] px-4 py-3 text-center text-sm font-semibold text-white">Dashboard</Link>
                ) : (
                  <>
                    <Link onClick={() => setMenuOpen(false)} to="/signup" className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700">Create account</Link>
                    <Link onClick={() => setMenuOpen(false)} to="/login" className="flex-1 rounded-full bg-[#163b35] px-4 py-3 text-center text-sm font-semibold text-white">Log in</Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:min-h-[625px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:pb-24 lg:pt-12">
        <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-20 size-80 rounded-full bg-[#e7efe9] blur-3xl" />
        <div className="relative z-10 max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#dbe8dd] bg-white/85 px-4 py-2 text-xs font-bold tracking-[0.14em] text-[#3a6657] shadow-sm">
            <span className="size-2 rounded-full bg-[#ef8c59]" />
            GOOD HELP, RIGHT AT HOME
          </div>
          <h1 className="max-w-2xl font-display text-[clamp(3.1rem,7vw,5.7rem)] font-extrabold leading-[0.99] tracking-[-0.075em] text-[#153a34]">
            Home feels better when it’s <span className="relative inline-block text-[#e9804d]">taken care of.<span aria-hidden="true" className="absolute -bottom-1 left-1 h-2 w-[94%] -rotate-2 rounded-full bg-[#f6c6a8]/70" /></span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            From a leaky tap to a fresh haircut, find dependable local help for the things that make home, home.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to={bookingPath} className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-[#163b35] px-7 text-sm font-bold text-white shadow-[0_12px_30px_-14px_rgba(22,59,53,.65)] transition hover:-translate-y-0.5 hover:bg-[#214b42]">
              Find a service <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#services" className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/80 px-7 text-sm font-bold text-slate-700 transition hover:border-[#163b35]/30 hover:text-[#163b35]">
              Explore services <ChevronRight className="size-4" />
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-[#32816a]" /> Vetted professionals</span>
            <span className="inline-flex items-center gap-2"><Clock3 className="size-4 text-[#32816a]" /> Easy scheduling</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[530px] lg:ml-auto">
          <div aria-hidden="true" className="absolute -right-5 -top-7 size-28 rounded-full border border-dashed border-[#9eb8a4] sm:-right-8 sm:-top-9 sm:size-36" />
          <div className="relative min-h-[400px] overflow-hidden rounded-[2.2rem] bg-[#dce9dd] p-6 shadow-[0_30px_80px_-38px_rgba(25,57,48,.55)] sm:min-h-[485px] sm:p-9">
            <div aria-hidden="true" className="absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(#94b19c 1px, transparent 1px)", backgroundSize: "21px 21px" }} />
            <div className="absolute -bottom-28 -left-12 size-[360px] rounded-full bg-[#f4e6d7]" />
            <div className="absolute -right-20 top-14 size-60 rounded-full bg-[#f5caaa]/80" />
            <div className="absolute left-8 top-9 z-10 rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-lg backdrop-blur-sm sm:left-10 sm:top-10">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#163b35] text-white"><BadgeCheck className="size-5" /></span>
                <span><span className="block text-xs font-semibold text-slate-500">A little peace of mind</span><span className="mt-0.5 block text-sm font-extrabold text-[#153a34]">Help you can trust</span></span>
              </div>
            </div>
            <div className="absolute inset-x-9 bottom-8 top-28 flex items-end justify-center sm:inset-x-12 sm:top-28">
              <div className="relative flex h-[260px] w-full max-w-[360px] items-end justify-center sm:h-[315px]">
                <div className="absolute bottom-0 h-[205px] w-[285px] rounded-t-[100px] bg-[#f8f4e9] shadow-[inset_0_-8px_0_rgba(22,59,53,.06)] sm:h-[245px] sm:w-[330px]" />
                <div className="absolute bottom-[154px] left-1/2 z-10 h-[135px] w-[220px] -translate-x-1/2 rotate-45 rounded-[2rem] bg-[#f8f4e9] shadow-[0_0_0_12px_#dce9dd] sm:bottom-[183px] sm:h-[156px] sm:w-[254px]" />
                <div className="absolute bottom-0 z-20 flex h-[170px] w-[190px] items-center justify-center rounded-t-[7rem] bg-[#1e5045] sm:h-[205px] sm:w-[220px]">
                  <div className="absolute inset-x-5 top-7 h-24 rounded-t-[5rem] border-[5px] border-[#e8c9a3] bg-[#b7d4c0] sm:inset-x-7 sm:h-28" />
                  <div className="absolute bottom-0 left-1/2 top-[106px] w-px bg-[#e8c9a3] sm:top-[125px]" />
                  <div className="absolute bottom-0 left-1/2 top-[106px] w-px -translate-x-8 bg-[#e8c9a3] sm:top-[125px] sm:-translate-x-10" />
                  <div className="absolute bottom-0 left-1/2 top-[106px] w-px translate-x-8 bg-[#e8c9a3] sm:top-[125px] sm:translate-x-10" />
                </div>
                <div className="absolute bottom-0 right-0 z-30 h-24 w-20 rounded-tl-[3rem] bg-[#e99765] sm:h-28 sm:w-24" />
                <div className="absolute bottom-5 left-0 z-30 h-12 w-24 rounded-full bg-[#3a8066] sm:h-14 sm:w-28" />
                <div className="absolute bottom-14 left-7 z-30 size-7 rounded-full bg-[#f0b281] sm:left-9 sm:size-9" />
                <div className="absolute bottom-0 left-1/2 z-40 flex size-16 -translate-x-1/2 translate-y-1/3 items-center justify-center rounded-2xl border-4 border-[#dce9dd] bg-white text-[#163b35] shadow-lg sm:size-[76px]">
                  <Wrench className="size-7 -rotate-12 sm:size-8" />
                </div>
              </div>
            </div>
            <div className="absolute bottom-7 left-7 z-30 rounded-full border border-white/70 bg-white/90 px-4 py-2 text-xs font-bold text-[#275447] shadow-md sm:bottom-8 sm:left-9 sm:text-sm">
              Your home, in good hands
            </div>
            <div className="absolute bottom-16 right-6 z-30 flex size-12 items-center justify-center rounded-2xl bg-white text-[#df8352] shadow-lg sm:right-9 sm:size-14">
              <Sparkles className="size-6" />
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-extrabold tracking-[0.18em] text-[#e9804d]">A HELPING HAND FOR EVERY DAY</p>
              <h2 className="mt-3 max-w-xl font-display text-3xl font-extrabold tracking-[-0.05em] text-[#153a34] sm:text-5xl">The right help, for whatever home needs.</h2>
            </div>
            <Link to={bookingPath} className="inline-flex w-fit items-center gap-2 pb-1 text-sm font-bold text-[#26624f] hover:text-[#e9804d]">See all services <ArrowRight className="size-4" /></Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ title, detail, icon: Icon, tone }) => (
              <Link key={title} to={bookingPath} className="group flex min-h-[178px] flex-col rounded-[1.5rem] border border-slate-100 bg-[#fbfcfa] p-6 transition duration-200 hover:-translate-y-1 hover:border-[#c9ded0] hover:bg-white hover:shadow-[0_18px_42px_-28px_rgba(22,59,53,.45)] sm:p-7">
                <div className="flex items-start justify-between">
                  <span className={`flex size-12 items-center justify-center rounded-2xl ${tone}`}><Icon className="size-5" /></span>
                  <ArrowRight className="mt-1 size-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#26624f]" />
                </div>
                <h3 className="mt-6 font-display text-lg font-extrabold tracking-tight text-slate-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-500">{detail}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 bg-[#edf3ec] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold tracking-[0.18em] text-[#e9804d]">SIMPLE FROM START TO FINISH</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.05em] text-[#153a34] sm:text-5xl">A better day is three steps away.</h2>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {steps.map(([number, title, detail], index) => (
              <div key={number} className="relative rounded-[1.6rem] border border-white bg-white/85 p-7 shadow-sm sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl font-extrabold tracking-[-0.06em] text-[#c6d8cc]">{number}</span>
                  {index < steps.length - 1 && <ArrowRight className="hidden size-5 text-[#90b3a0] md:block" />}
                </div>
                <h3 className="mt-8 font-display text-xl font-extrabold tracking-tight text-[#153a34]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="why-fixora" className="scroll-mt-24 bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-[#e9f2eb] text-[#2d725d]"><ShieldCheck className="size-7" /></div>
            <p className="mt-6 text-xs font-extrabold tracking-[0.18em] text-[#e9804d]">THOUGHTFUL HELP, RIGHT AT HOME</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-[-0.05em] text-[#153a34] sm:text-5xl">Good people. Clear plans. Less worry.</h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">Fixora brings home services together in one simple place, so getting the help you need feels easy.</p>
            <Link to={bookingPath} className="mt-7 inline-flex h-12 items-center gap-3 rounded-full bg-[#163b35] px-6 text-sm font-bold text-white transition hover:bg-[#214b42]">Get started <ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Local professionals", "Find people who know your neighborhood."],
              ["One easy place", "Keep service details and bookings together."],
              ["Clear updates", "Know what is happening with your request."],
              ["Made for real life", "From everyday upkeep to special care."],
            ].map(([title, detail]) => (
              <div key={title} className="rounded-[1.4rem] border border-slate-100 bg-[#fbfcfa] p-6">
                <span className="flex size-9 items-center justify-center rounded-full bg-[#eaf3ec] text-[#2b725b]"><Check className="size-4" /></span>
                <h3 className="mt-5 font-display text-base font-extrabold text-[#153a34]">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-500">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 overflow-hidden rounded-[2rem] bg-[#163b35] px-7 py-10 text-white sm:px-12 sm:py-14 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold tracking-[0.18em] text-[#f2b28c]">MAKE SPACE FOR THE GOOD STUFF</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.05em] sm:text-5xl">Let’s take care of home.</h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-emerald-50/80 sm:text-base">Tell us what you need and find the right service for your day.</p>
          </div>
          <Link to={bookingPath} className="group inline-flex h-13 shrink-0 items-center gap-3 rounded-full bg-[#f2a176] px-6 py-4 text-sm font-extrabold text-[#183c35] transition hover:bg-[#ffc09c]">Find a service <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-[#153a34] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <Link to="/" className="flex items-center gap-2 font-display text-2xl font-extrabold"><House className="size-5" /> fixora<span className="-ml-2 text-[#ef8c59]">.</span></Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-emerald-50/75">Home services, made a little easier. Local care for the homes and families of Damak.</p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-emerald-50"><a href="#services" className="hover:text-white">Explore services</a><Link to="/signup" className="hover:text-white">Create account</Link><Link to="/login" className="hover:text-white">Log in</Link></div>
            <p className="mt-8 text-xs text-emerald-50/60">© {new Date().getFullYear()} Fixora · Damak, Jhapa, Nepal</p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-2">
            <div className="flex items-center justify-between px-3 py-2"><div><p className="text-sm font-bold">Find us near Araniko Chowk</p><p className="text-xs text-emerald-50/70">Damak 2, Jhapa, Nepal</p></div><a className="text-xs font-bold text-[#f2b28c] hover:text-white" href="https://www.google.com/maps/search/?api=1&query=Araniko+Chowk%2C+Damak-2%2C+Nepal" target="_blank" rel="noreferrer">Open map ↗</a></div>
            <iframe title="Map showing Araniko Chowk, Damak 2" className="h-56 w-full rounded-xl border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=Araniko%20Chowk%2C%20Damak-2%2C%20Nepal&t=&z=15&ie=UTF8&iwloc=&output=embed" />
          </div>
        </div>
      </footer>
    </main>
  );
}
