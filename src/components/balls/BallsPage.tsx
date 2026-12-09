import { ChevronDown, Sparkles, Target } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import { useCountUp } from "../../hooks/useCountUp";
import { BALL_GROUPS, BALLS, ballsFor, SITUATIONS, type Ball, type BallGroupId, type Situation } from "../../lib/balls";
import { loadItem } from "../../lib/items";
import { ItemSprite } from "../items/ItemSprite";
import { PageHeading, SourceNote } from "../PageHeading";

const MAIN_SERIES: BallGroupId[] = ["everyday", "apricorn", "situational", "limited"];

export function BallsPage() {
  const count = (groups: BallGroupId[]) => BALLS.filter((b) => groups.includes(b.group)).length;
  const stats = [
    { value: count(MAIN_SERIES), label: "main-series balls", hint: "Gen I to IX" },
    { value: count(["hisui"]), label: "Hisuian balls", hint: "Legends: Arceus" },
    { value: count(["anime"]), label: "anime & movie balls", hint: "Never sold in shops" },
    { value: count(["side"]), label: "side-game balls", hint: "GO, UNITE, Snap, Orre" },
  ];

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-[1440px] px-[5%] pb-16 pt-5 outline-none sm:pt-8">
      <PageHeading
        eyebrow="Catch guide"
        title="Poké Ball guide"
        hint="Every ball from the games, Legends: Arceus, the anime and the side games, with what each one is best at."
      />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Stat key={s.label} {...s} index={i} />
        ))}
      </ul>

      <BallFinder />

      <HowCatchingWorks />

      {BALL_GROUPS.map((group) => {
        const balls = BALLS.filter((b) => b.group === group.id);
        return (
          <section key={group.id} aria-labelledby={`balls-${group.id}`} className="mt-10">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              className="mb-4 flex flex-wrap items-end justify-between gap-2"
            >
              <div>
                <span className="eyebrow eyebrow-small">{balls.length} balls</span>
                <h2 id={`balls-${group.id}`} className="mt-[5px] text-[20px] font-bold tracking-[-0.5px] text-ink-strong">
                  {group.label}
                </h2>
              </div>
              <p className="max-w-[60ch] text-[12px] text-[#96a0ae]">{group.blurb}</p>
            </motion.div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {balls.map((ball, i) => (
                <BallCard key={ball.slug} ball={ball} index={i} />
              ))}
            </ul>
          </section>
        );
      })}

      <SourceNote>
        Catch modifiers reflect the latest main-series games and come from{" "}
        <a className="underline underline-offset-2" href="https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9_Ball" target="_blank" rel="noreferrer">
          Bulbapedia’s Poké Ball article
        </a>{" "}
        and its anime pages; sprites and in-game descriptions load live from{" "}
        <a className="underline underline-offset-2" href="https://pokeapi.co/" target="_blank" rel="noreferrer">
          PokéAPI
        </a>
        . Some values changed between generations.
      </SourceNote>
    </main>
  );
}

function Stat({ value, label, hint, index }: { value: number; label: string; hint: string; index: number }) {
  const shown = useCountUp(value, 900, 200 + index * 120, 0);
  return (
    <motion.li
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.08 }}
      className="rounded-[13px] border border-line bg-white px-4 py-4"
    >
      <strong className="block text-[28px] font-extrabold leading-none tracking-[-1px] text-coral tabular-nums">{shown}</strong>
      <span className="mt-2 block text-[12px] font-semibold text-ink">{label}</span>
      <span className="block text-[11px] text-faint">{hint}</span>
    </motion.li>
  );
}

function BallFinder() {
  const [situation, setSituation] = useState<Situation>("first-turn");
  const picks = ballsFor(situation);
  const scale = Math.max(5, ...picks.map((b) => (b.best && b.best < 100 ? b.best : 0)));

  return (
    <section aria-labelledby="finder-title" className="mt-8 rounded-[18px] border border-[#e7ebed] bg-mist p-5 sm:p-7">
      <div className="flex items-center gap-3">
        <motion.span
          animate={{ rotate: [0, 12, -8, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2 }}
          className="grid h-10 w-10 place-items-center rounded-full bg-white text-coral shadow-[0_4px_15px_#23324a0d]"
        >
          <Target size={20} aria-hidden="true" />
        </motion.span>
        <div>
          <span className="eyebrow eyebrow-small">Ball finder</span>
          <h2 id="finder-title" className="mt-1 text-[18px] font-bold tracking-[-0.5px] text-ink-strong">
            Which ball should I throw?
          </h2>
        </div>
      </div>

      <div role="radiogroup" aria-label="Situation" className="mt-5 flex flex-wrap gap-[7px]">
        {SITUATIONS.map((s) => {
          const checked = s.id === situation;
          return (
            <label
              key={s.id}
              className={`relative rounded-[6px] border px-3 py-[6px] text-[12px] font-medium transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[#92b3fa] ${
                checked ? "border-transparent text-white" : "border-line bg-white text-[#87919e] hover:text-[#5b6776]"
              }`}
            >
              {checked && (
                <motion.span
                  layoutId="situation-chosen"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[6px] bg-navy-deep"
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                />
              )}
              <input type="radio" name="situation" checked={checked} onChange={() => setSituation(s.id)} className="sr-only" />
              <span className="relative">{s.label}</span>
            </label>
          );
        })}
      </div>

      <ol className="mt-5 grid gap-2.5" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          {picks.map((ball, i) => {
            const guaranteed = (ball.best ?? 0) >= 100;
            const width = guaranteed ? 100 : ball.best ? Math.max(8, (ball.best / scale) * 100) : 40;
            return (
              <motion.li
                key={`${situation}-${ball.slug}`}
                layout
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16, transition: { duration: 0.12 } }}
                transition={{ delay: i * 0.06, type: "spring", stiffness: 420, damping: 32 }}
                className="flex items-center gap-3 rounded-[12px] bg-white p-3 shadow-[0_4px_15px_#23324a08]"
              >
                <span className="w-5 text-center text-[12px] font-bold text-coral">{i + 1}</span>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-[#f3f6f5]">
                  <ItemSprite slug={ball.slug} className="h-9 w-9" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <strong className="text-[13px] font-bold text-ink">{ball.name}</strong>
                    <span className="text-[11px] font-semibold text-[#6f7c8a]">{ball.modifier}</span>
                  </span>
                  <span className="mt-1.5 block h-[6px] overflow-hidden rounded-[5px] bg-[#f1f3f6]">
                    <motion.i
                      className={`block h-full rounded-[5px] ${guaranteed ? "bg-sage-dot" : "bg-coral-soft"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${width}%` }}
                      transition={{ delay: 0.1 + i * 0.06, type: "spring", stiffness: 90, damping: 18 }}
                    />
                  </span>
                  <span className="mt-1.5 block text-[11px] text-[#96a0ae]">{ball.bestFor}</span>
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </section>
  );
}

function HowCatchingWorks() {
  const tips = [
    { title: "Lower its HP", text: "The less HP the target has left, the better every ball works. False Swipe leaves it at 1 HP." },
    { title: "Add a status", text: "Sleep and freeze help most (2.5× in recent games); paralysis, poison and burn help a little (1.5×)." },
    { title: "Match the ball", text: "A situational ball at 3–5× usually beats an Ultra Ball at 2×." },
    { title: "Know the species", text: "Every species has its own catch rate. Legendaries are low, common Pokémon are high." },
  ];
  return (
    <section aria-labelledby="how-title" className="mt-8">
      <h2 id="how-title" className="flex items-center gap-2 text-[16px] font-bold text-ink-strong">
        <Sparkles size={17} aria-hidden="true" className="text-[#d7b16e]" /> How catching works
      </h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tips.map((tip, i) => (
          <motion.li
            key={tip.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07 }}
            className="rounded-[13px] border border-line bg-white p-4"
          >
            <strong className="block text-[13px] font-bold text-ink">
              <span className="mr-2 text-coral">0{i + 1}</span>
              {tip.title}
            </strong>
            <p className="mt-1.5 text-[12px] leading-[1.7] text-[#6f7c8a]">{tip.text}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function BallCard({ ball, index }: { ball: Ball; index: number }) {
  const [open, setOpen] = useState(false);
  const live = useAsync(open && ball.api ? `item:${ball.slug}` : null, () => loadItem(ball.slug));
  const flavor = live.state.status === "ready" ? live.state.data.flavor : null;
  const extra = Boolean(ball.note || ball.anime || ball.api);
  const panelId = `ball-${ball.slug}-more`;

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ delay: (index % 6) * 0.05, type: "spring", stiffness: 360, damping: 28 }}
      whileHover={{ y: -3 }}
      className="group flex flex-col rounded-[13px] border border-line bg-white p-4 transition-shadow hover:shadow-[0_9px_20px_#27324412]"
    >
      <div className="flex items-start gap-3">
        <span className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-[#f3f6f5]">
          <span
            aria-hidden="true"
            className="absolute h-11 w-11 rounded-full border-[7px] border-white/70 transition-transform duration-500 group-hover:scale-125"
          />
          <motion.span className="relative" whileHover={{ rotate: [0, -18, 14, -8, 0] }} transition={{ duration: 0.6 }}>
            <ItemSprite slug={ball.slug} className="h-11 w-11" />
          </motion.span>
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-bold text-ink">{ball.name}</h3>
          <span className="mt-0.5 block text-[10px] uppercase tracking-[1px] text-[#a0a7b0]">{ball.intro}</span>
        </div>
      </div>
      <p className="mt-3 inline-flex w-fit rounded-[6px] bg-[#fbebe6] px-2 py-[3px] text-[11px] font-semibold text-[#c9654f]">
        {ball.modifier}
      </p>
      <p className="mt-2 text-[12px] leading-[1.7] text-[#6f7c8a]">
        <strong className="font-semibold text-[#4b5e70]">Best for: </strong>
        {ball.bestFor}
      </p>

      {extra && (
        <>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="mt-auto flex items-center gap-1 self-start pt-3 text-[12px] font-semibold text-coral"
          >
            {open ? "Show less" : "More details"}
            <motion.span animate={{ rotate: open ? 180 : 0 }} className="grid">
              <ChevronDown size={14} aria-hidden="true" />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={panelId}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="space-y-2.5 pt-3 text-[12px] leading-[1.7] text-[#6f7c8a]">
                  {ball.note && <p>{ball.note}</p>}
                  {ball.anime && (
                    <p>
                      <strong className="font-semibold text-[#4b5e70]">In the anime: </strong>
                      {ball.anime}
                    </p>
                  )}
                  {ball.api && (
                    <blockquote className="rounded-[10px] border-l-[3px] border-[#87a59a] bg-[#f6f9f7] px-3 py-2">
                      {live.state.status === "loading" ? (
                        <span className="skeleton block h-3 w-4/5 rounded" />
                      ) : live.state.status === "error" ? (
                        <>
                          In-game text didn’t load.{" "}
                          <button type="button" className="font-semibold text-coral" onClick={live.retry}>
                            Try Again
                          </button>
                        </>
                      ) : flavor ? (
                        <>
                          “{flavor.text}”<footer className="mt-1 text-[10px] text-[#95a0ad]">{flavor.version}</footer>
                        </>
                      ) : (
                        "No in-game text in PokéAPI."
                      )}
                    </blockquote>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.li>
  );
}
