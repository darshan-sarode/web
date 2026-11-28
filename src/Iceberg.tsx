import { useEffect, useState } from "react";

export const meltDurationSeconds = 120;
const meltDuration = meltDurationSeconds * 1000;
const completionMessageDuration = 8_000;
const climateClockUrl = "https://api.climateclock.world/v2/widget/clock.json";
const completionMessages: { text: string; translation?: string }[] = [
  { text: "chu medh na yul medh", translation: "without water there is no life" },
  { text: "Once we cross 1.5°C, climate impacts may be irreversible." },
  { text: "Climate change is no longer a projection,it is an unfolding reality across the globe." },
  { text: "Act now to protect a livable future for generations to come." },
  { text: "Live in sync with the nature, not the other way around." },
];

type ClimateClockResponse = {
  data?: {
    modules?: {
      carbon_deadline_1?: {
        timestamp?: string;
      };
    };
  };
};

function formatGlobalRemaining(totalSeconds: number) {
  const second = Math.max(0, Math.floor(totalSeconds));
  const year = 365.2425 * 24 * 60 * 60;
  const years = Math.floor(second / year);
  const days = Math.floor((second - years * year) / 86_400);
  const hours = Math.floor((second % 86_400) / 3_600);
  const minutes = Math.floor((second % 3_600) / 60);
  const seconds = second % 60;
  return `${years}y ${String(days).padStart(3, "0")}d ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

const icebergPath = `
  M47 210
  C60 189 76 163 89 139
  C97 125 106 120 119 117
  C133 113 140 107 147 94
  L174 46
  C181 33 191 26 205 20
  L232 7
  C246 1 257 6 267 16
  L286 34
  C296 43 306 46 319 49
  L336 53
  C348 57 356 67 363 78
  L383 106
  C392 118 405 119 418 122
  L437 127
  C449 131 457 141 463 154
  L484 210
  C473 228 458 248 443 264
  C433 275 421 279 411 287
  C399 296 392 310 387 325
  L373 361
  C368 373 359 380 348 388
  L320 407
  C308 416 300 427 293 440
  L282 456
  C276 466 269 472 260 461
  C252 461 244 457 235 451
  C223 445 216 437 209 426
  L175 375
  C168 364 162 356 151 350
  L131 339
  C120 332 115 323 111 311
  L104 291
  C100 280 93 272 83 266
  L66 256
  C56 249 51 239 47 227
  L42 214
  C43 212 45 211 47 210Z
`;

export default function Iceberg({ onMelt, onReplay }: { onMelt: () => void; onReplay: () => void }) {
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [deadline, setDeadline] = useState<{ timestamp: number } | null>(null);
  const [deadlineUnavailable, setDeadlineUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    void fetch(climateClockUrl, { signal: AbortSignal.timeout(6000) })
      .then((response) => {
        if (!response.ok) throw new Error(`Climate Clock API returned ${response.status}.`);
        return response.json() as Promise<ClimateClockResponse>;
      })
      .then((data) => {
        const module = data.data?.modules?.carbon_deadline_1;
        const timestamp = module?.timestamp;
        if (!timestamp || !Number.isFinite(Date.parse(timestamp))) {
          throw new Error("Climate Clock API response did not include a valid carbon deadline.");
        }
        if (!active) return;
        setDeadline({ timestamp: Date.parse(timestamp) });
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.warn("Could not load the Climate Clock deadline.", error);
        setDeadlineUnavailable(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setProgress(0);
    setMessageIndex(0);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      setProgress(1);
      return;
    }

    const start = performance.now();
    let frame = 0;
    let lastUpdate = 0;

    const animate = (now: number) => {
      if (now - lastUpdate >= 32 || now - start >= meltDuration) {
        lastUpdate = now;
        const nextProgress = Math.min(Math.max((now - start) / meltDuration, 0), 1);
        setProgress(nextProgress);
        if (nextProgress === 1) return;
      }
      frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [replayKey]);

  const complete = progress >= 1;
  useEffect(() => {
    if (complete) onMelt();
  }, [complete, onMelt]);

  useEffect(() => {
    if (!complete) {
      setMessageIndex(0);
      return;
    }
    if (messageIndex >= completionMessages.length - 1) return;

    const timeout = window.setTimeout(
      () => setMessageIndex((index) => Math.min(index + 1, completionMessages.length - 1)),
      completionMessageDuration,
    );
    return () => window.clearTimeout(timeout);
  }, [complete, messageIndex]);

  const scale = 1 - progress * 0.88;
  const waterline = 210 - progress * 110;
  const opacity = progress < 0.88 ? 1 : Math.max(0, (1 - progress) / 0.12);
  const sadness = Math.min(Math.max((progress - 0.56) / 0.14, 0), 1);
  const secondsLeft = Math.ceil(((1 - progress) * meltDuration) / 1000);
  const completionMessage = completionMessages[messageIndex] ?? completionMessages[0];
  const acceleratedGlobalSeconds = complete
    ? 0
    : deadline
      ? ((deadline.timestamp - Date.now()) / 1000) * (1 - progress)
      : null;
  const globalClockReadout = acceleratedGlobalSeconds === null
    ? deadlineUnavailable ? "UNAVAILABLE" : "SYNCING…"
    : formatGlobalRemaining(acceleratedGlobalSeconds);

  return (
    <div className={`iceberg-stage${complete ? " is-melted" : ""}`}>
      <div
        className="sr-only"
        role="timer"
        aria-label={`Global Climate Clock hyperlapse: ${globalClockReadout} remaining; ${secondsLeft} seconds until the iceberg melts.`}
      />
      <svg
        className="iceberg"
        viewBox="0 0 512 470"
        role="img"
        aria-label={complete ? "The iceberg has melted." : "A smiling iceberg slowly melting as the waterline rises."}
      >
        <defs>
          <clipPath id="iceberg-shape">
            <path d={icebergPath} />
          </clipPath>
          <clipPath id="ice-above-water">
            <rect x="0" y="0" width="512" height={waterline} />
          </clipPath>
        </defs>
        {!complete && (
          <>
            <g
              className="iceberg-motion"
              transform={`translate(256 110) scale(${scale}) translate(-256 -110)`}
              opacity={opacity}
            >
              <path d={icebergPath} fill="#a8e1f2" />
              <path d={icebergPath} fill="#e9e9e9" clipPath="url(#ice-above-water)" />
              <path
                d="m252 12-51 70M191 76C185 90 178 102 167 110L140 129C128 137 123 146 126 159L137 201C140 211 139 220 136 230 133 240 134 249 138 260L151 294C155 304 162 309 172 314L194 325C205 331 210 337 216 347L240 386C245 396 246 406 244 417L241 436C240 445 243 452 249 460"
                fill="none"
                stroke="#050505"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="14"
                clipPath="url(#iceberg-shape)"
              />
              <path
                d="M474 210 442 257M416 276 397 290C386 298 381 311 376 326L363 360C358 374 349 381 338 389L315 405C302 414 295 426 288 440L277 455C273 459 267 461 261 461"
                fill="none"
                stroke="#050505"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="14"
                clipPath="url(#iceberg-shape)"
              />
              <path
                d={icebergPath}
                fill="none"
                stroke="#050505"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="14"
              />
              <g fill="#050505">
                <circle cx="230" cy="158" r="7" />
                <circle cx="369" cy="158" r="7" />
              </g>
              <path
                d="M282 161q18 17 36 0"
                fill="none"
                stroke="#050505"
                strokeLinecap="round"
                strokeWidth="14"
                opacity={1 - sadness}
              />
              <path
                d="M282 161q18-17 36 0"
                fill="none"
                stroke="#050505"
                strokeLinecap="round"
                strokeWidth="14"
                opacity={sadness}
              />
            </g>
          </>
        )}
      </svg>
      {complete ? (
        <div key={messageIndex} className="melt-message" role="status" aria-live="polite" aria-atomic="true">
          <p>{completionMessage.text}</p>
          {completionMessage.translation && <span>{completionMessage.translation}</span>}
          {messageIndex === completionMessages.length - 1 && (
            <button
              type="button"
              className="melt-replay-button"
              aria-label="Replay iceberg animation"
              onClick={() => {
                setReplayKey((key) => key + 1);
                onReplay();
              }}
            >
              ↻ Replay
            </button>
          )}
        </div>
      ) : (
        <span className="iceberg-caption">what you see / what you don&apos;t</span>
      )}
      <div className="melt-clock-backdrop" aria-hidden="true">
        <span className="melt-clock-backdrop-label">1.5°C CLIMATE CLOCK · {meltDurationSeconds}-SECOND HYPERLAPSE</span>
        <span className="melt-clock-backdrop-readout">{globalClockReadout}</span>
      </div>
    </div>
  );
}
