import { Calendar, UserCheck, Video, Gift, ArrowRight } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: Calendar,
    title: "Select Package & Date",
    description: "Choose your preferred seva tier (Individual or Family) and select an auspicious muhurat date.",
  },
  {
    step: "02",
    icon: UserCheck,
    title: "Enter Gotra & Sankalp",
    description: "Provide the names and Gotras of all family members along with your sincere prayer or intention.",
  },
  {
    step: "03",
    icon: Video,
    title: "Vedic Puja & Live Darshan",
    description: "Certified Shastri performs the puja invoking your gotra. Join live via private link or receive full HD video.",
  },
  {
    step: "04",
    icon: Gift,
    title: "Sanctified Prasad at Home",
    description: "Consecrated dry prasad, sanctified raksha sutra, and deity tokens are packed hygienically and shipped to you.",
  },
];

export default function PujaBookingSteps() {
  return (
    <section className="rounded-3xl border border-saffron-200/90 bg-white p-6 sm:p-8 lg:p-10 shadow-card space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-xs font-bold text-saffron-800 uppercase tracking-wider">
          How Online Puja Works
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Simple, Transparent 4-Step Booking Journey
        </h2>
        <p className="text-xs sm:text-sm text-ink-soft">
          From gotra sankalp to home delivery of blessed prasad, experience sacred Vedic rituals from anywhere in the world.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
        {STEPS.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div
              key={s.step}
              className="relative flex flex-col items-center text-center rounded-2xl border border-saffron-100 bg-saffron-50/20 p-5 shadow-2xs hover:border-saffron-300 transition-all"
            >
              <span className="absolute top-3 right-3 text-xs font-black text-saffron-300/80">
                {s.step}
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-saffron-500 to-amber-500 text-white shadow-soft mb-4">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="font-bold text-base text-slate-900 leading-snug">
                {s.title}
              </h3>
              <p className="mt-2 text-xs text-ink-soft leading-relaxed">
                {s.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
