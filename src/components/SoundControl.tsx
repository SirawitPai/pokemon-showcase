import { Music, VolumeX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useAudio } from "../state/AudioProvider";

/** Music on/off with a live equalizer, a volume slider on wide screens and a first-visit hint. */
export function SoundControl() {
  const audio = useAudio();
  const showHint = audio.enabled && !audio.unlocked;

  return (
    <div data-sound-control className="relative flex items-center gap-2">
      <motion.button
        type="button"
        onClick={audio.toggle}
        aria-pressed={audio.playing}
        aria-label={audio.playing ? `Pause music: ${audio.trackTitle}` : "Play music"}
        title={audio.playing ? `Now playing: ${audio.trackTitle}` : "Play music"}
        whileTap={{ scale: 0.9 }}
        className={`relative grid h-9 w-9 place-items-center rounded-full transition-colors ${
          audio.playing ? "bg-[#fbebe6] text-coral" : "bg-[#f2f3f6] text-[#7b8593] hover:text-ink"
        }`}
      >
        {audio.playing ? (
          <span aria-hidden="true" className="flex h-4 items-end gap-[2px]">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="eq-bar block w-[3px] rounded-full bg-current"
                style={{ animationDelay: `${i * -0.22}s` }}
              />
            ))}
          </span>
        ) : audio.enabled ? (
          <Music size={17} aria-hidden="true" />
        ) : (
          <VolumeX size={17} aria-hidden="true" />
        )}
        {showHint && (
          <span aria-hidden="true" className="absolute inset-0 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-coral/30" />
        )}
      </motion.button>

      <label className="hidden items-center xl:flex">
        <span className="sr-only">Music volume</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(audio.volume * 100)}
          onChange={(e) => audio.setVolume(Number(e.target.value) / 100)}
          className="h-1 w-[74px] cursor-pointer accent-[#e47b63]"
        />
      </label>

      <AnimatePresence>
        {showHint && (
          <motion.span
            role="note"
            initial={{ opacity: 0, y: -6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ delay: 1.2, type: "spring", stiffness: 400, damping: 24 }}
            className="pointer-events-none absolute right-0 top-[calc(100%+10px)] z-50 w-max max-w-[220px] rounded-[10px] bg-[#293f50] px-3 py-2 text-[11px] font-medium leading-snug text-white shadow-[0_8px_20px_#1a2d4330]"
          >
            <span aria-hidden="true" className="absolute -top-1 right-3 h-2.5 w-2.5 rotate-45 bg-[#293f50]" />
            Tap anywhere to start the music ♪
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
