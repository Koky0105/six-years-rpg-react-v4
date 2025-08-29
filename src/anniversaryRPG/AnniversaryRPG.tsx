import { useEffect, useMemo, useRef, useState } from "react";
import { DrawerStage, NPC } from "./types";
import MagicCircle from "./components/MagicCircle";
import PortalParticles from "./components/PortalParticles";
import CuteXi from "./components/CuteXi";
import TypewriterText from "./components/TypewriterText";
import {
  MAP_H,
  MAP_W,
  NPCS_BY_YEAR,
  PHOTO_QUESTS,
  QUIZZES,
  TILE,
} from "./constant";
import { buildMapForYear, loadProgress, saveProgress } from "./utils";

const YEARS = Object.keys(NPCS_BY_YEAR).map(Number).sort();

const YEAR_QUEST_IDS: Record<number, string[]> = YEARS.reduce((acc, y) => {
  acc[y] = PHOTO_QUESTS.filter((q) => q.year === y).map((q) => q.npcOrObjectId);
  return acc;
}, {} as Record<number, string[]>);

const PORTAL_POS: Record<number, { x: number; y: number }> = YEARS.reduce(
  (m, y) => {
    m[y] = { x: MAP_W - 2, y: Math.floor(MAP_H / 2) };
    return m;
  },
  {} as Record<number, { x: number; y: number }>
);

export default function AnniversaryRPG() {
  const [year, setYear] = useState<number>(YEARS[0]);
  const [pos, setPos] = useState<{ [y: number]: { x: number; y: number } }>({
    [YEARS[0]]: { x: 3, y: 3 },
  });
  const [unlocked, setUnlocked] = useState<string[]>(() => loadProgress());
  const [activeNPC, setActiveNPC] = useState<NPC | null>(null);
  const [quizPick, setQuizPick] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const total = YEARS.reduce((s, y) => s + NPCS_BY_YEAR[y].length, 0);
  const done = unlocked.length;
  const finished = YEARS.every((y) =>
    YEAR_QUEST_IDS[y].every((id) => unlocked.includes(id))
  );
  const runeTotal = YEARS.reduce((s, y) => s + YEAR_QUEST_IDS[y].length, 0);
  const runeCount = YEARS.reduce(
    (s, y) =>
      s + YEAR_QUEST_IDS[y].filter((id) => unlocked.includes(id)).length,
    0
  );

  const [muted, setMuted] = useState(false);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const finalRef = useRef<HTMLAudioElement | null>(null);
  const [lastFinished, setLastFinished] = useState(false);
  const [showLetter, setShowLetter] = useState(false);

  useEffect(() => {
    const a = bgmRef.current;
    if (!a) return;
    a.loop = true;
    a.volume = muted ? 0 : 0.6;
    if (!muted) a.play().catch(() => {});
  }, [muted, year]);

  const map = useMemo(() => buildMapForYear(year), [year]);
  const player = pos[year] ?? { x: 3, y: 3 };
  const [walking, setWalking] = useState(false);

  const switchYear = (y: number) => {
    setYear(y);
    setPos((p) => ({ ...p, [y]: p[y] ?? { x: 3, y: 3 } }));
    setActiveNPC(null);
    setQuizPick(null);
    setFeedback("");
  };

  const canWalk = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return false;
    return map[y][x] !== 1;
  };

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        ![
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
          "w",
          "a",
          "s",
          "d",
        ].includes(k)
      )
        return;
      e.preventDefault();
      setWalking(true);
      let { x, y } = player;
      if (k === "arrowup" || k === "w") y -= 1;
      if (k === "arrowdown" || k === "s") y += 1;
      if (k === "arrowleft" || k === "a") x -= 1;
      if (k === "arrowright" || k === "d") x += 1;
      if (canWalk(x, y)) setPos((p) => ({ ...p, [year]: { x, y } }));
      setTimeout(() => setWalking(false), 120);
    };
    window.addEventListener("keydown", onDown);
    return () => window.removeEventListener("keydown", onDown);
  }, [player, year, map]);

  useEffect(() => {
    const npc = NPCS_BY_YEAR[year].find(
      (n) => n.x === player.x && n.y === player.y
    );
    if (npc) {
      setActiveNPC(npc);
    }
    const portal = PORTAL_POS[year];
    const yearCleared = YEAR_QUEST_IDS[year].every((id) =>
      unlocked.includes(id)
    );
    if (yearCleared && player.x === portal.x && player.y === portal.y) {
      const idx = YEARS.indexOf(year);
      if (idx < YEARS.length - 1) {
        switchYear(YEARS[idx + 1]);
      }
    }
  }, [player, year]);

  useEffect(() => {
    if (finished && !lastFinished) {
      setLastFinished(true);
      const s = finalRef.current;
      if (s) {
        s.currentTime = 0;
        s.volume = 0.9;
        s.play().catch(() => {});
      }
      setShowLetter(true);
    }
  }, [finished, lastFinished]);

  const [drawerStage, setDrawerStage] = useState<DrawerStage>("closed");
  useEffect(() => {
    setDrawerStage("closed");
    setQuizPick(null);
    setFeedback("");
  }, [activeNPC?.id]);

  const collectOrSubmit = () => {
    if (!activeNPC) return;
    const id = activeNPC.id;
    const quiz = QUIZZES[id];
    if (!quiz) {
      if (!unlocked.includes(id)) {
        const next = [...unlocked, id];
        setUnlocked(next);
        saveProgress(next);
      }
      setActiveNPC(null);
      setQuizPick(null);
      setFeedback("");
      return;
    }
    if (quizPick == null) {
      setFeedback("請先選擇答案～");
      return;
    }
    if (quizPick === quiz.answerIndex) {
      const next = unlocked.includes(id) ? unlocked : [...unlocked, id];
      setUnlocked(next);
      saveProgress(next);
      setFeedback("答對了！星辰符文入手 ✦");
      setTimeout(() => {
        setActiveNPC(null);
        setQuizPick(null);
        setFeedback("");
      }, 450);
    } else {
      setFeedback("再想想，那晚火把的影子指向哪裡？😉");
    }
  };

  const reset = () => {
    setUnlocked([]);
    saveProgress([]);
    setShowLetter(false);
  };

  const TILE_SIZE = TILE;

  return (
    <div className="w-screen h-screen min-h-screen min-w-screen bg-gradient-to-br from-[var(--stone)] via-[var(--moss)] to-[var(--moss-2)] text-slate-100 flex flex-col">
      <header className="sticky top-0 z-10 border-b border-[rgba(176,141,87,0.35)] bg-black/30 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-xl font-extrabold font-cinzel text-amber-200">
              小熙的六年回憶 · 中世紀謎行
            </div>
            <div className="text-sm opacity-80 font-medieval text-amber-100/90">
              每年一張地圖 · 觸發線索與問答 · 在記憶的霧中尋找那封信
            </div>
          </div>
          <div className="flex items-center gap-3 w-[26rem]">
            <div className="flex-1 h-2 rounded-full bg-[rgba(176,141,87,0.25)] overflow-hidden">
              <div
                className="h-full bg-emerald-600"
                style={{ width: `${Math.round((done / total) * 100)}%` }}
              />
            </div>
            <div className="text-sm tabular-nums shrink-0">
              {done}/{total}｜✦ {runeCount}/{runeTotal}
            </div>
            <button
              onClick={() => setMuted((m) => !m)}
              className="text-xs border px-2 py-1 rounded-lg border-[rgba(176,141,87,0.35)] hover:bg-white/5"
            >
              {muted ? "🔇" : "🔊"}
            </button>
            <button
              onClick={reset}
              className="text-xs border px-2 py-1 rounded-lg border-[rgba(176,141,87,0.35)] hover:bg-white/5"
            >
              重置
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {YEARS.map((y) => (
            <button
              key={y}
              onClick={() => setYear(y)}
              className={`px-3 py-1.5 rounded-full border text-sm ${
                y === year
                  ? "bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-800"
                  : "border-[rgba(176,141,87,0.35)] hover:bg-white/5"
              }`}
            >
              {y}（
              {NPCS_BY_YEAR[y].filter((n) => unlocked.includes(n.id)).length}/
              {NPCS_BY_YEAR[y].length}）
            </button>
          ))}
        </div>

        <div className="mb-2 text-sm text-amber-100/80">
          操作：<kbd>WASD</kbd>/<kbd>方向鍵</kbd> 移動；走到 NPC 身上觸發事件。
        </div>

        {/* Map */}
        <div
          className="relative rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.45)] overflow-hidden border-2 border-[rgba(176,141,87,0.45)] bg-[rgba(12,18,14,0.66)]"
          style={{
            width: MAP_W * TILE_SIZE,
            height: MAP_H * TILE_SIZE,
            maxWidth: "90vw",
            maxHeight: "70vh",
          }}
        >
          {/* Tiles */}
          {Array.from({ length: MAP_H }).map((_, y) =>
            Array.from({ length: MAP_W }).map((__, x) => {
              const t = map[y][x];
              return (
                <div
                  key={`t-${x}-${y}`}
                  className={`absolute ${
                    t === 1
                      ? "bg-[rgba(176,141,87,0.35)]"
                      : t === 2
                      ? "bg-[rgba(16,52,40,0.55)]"
                      : "bg-[rgba(21,26,20,0.7)]"
                  }`}
                  style={{
                    left: x * TILE_SIZE,
                    top: y * TILE_SIZE,
                    width: TILE_SIZE,
                    height: TILE_SIZE,
                  }}
                />
              );
            })
          )}

          {/* Fog of memory + spotlight */}
          <div
            className="absolute inset-0 pointer-events-none transition-all duration-100"
            style={{
              WebkitMaskImage: `radial-gradient(180px 160px at ${
                (pos[year]?.x ?? 3) * TILE_SIZE + TILE_SIZE / 2
              }px ${
                (pos[year]?.y ?? 3) * TILE_SIZE + TILE_SIZE / 2
              }px, rgba(0,0,0,1), rgba(0,0,0,0.4) 60%, rgba(0,0,0,0.08) 75%, rgba(0,0,0,0) 78%)`,
              maskImage: `radial-gradient(180px 160px at ${
                (pos[year]?.x ?? 3) * TILE_SIZE + TILE_SIZE / 2
              }px ${
                (pos[year]?.y ?? 3) * TILE_SIZE + TILE_SIZE / 2
              }px, rgba(0,0,0,1), rgba(0,0,0,0.4) 60%, rgba(0,0,0,0.08) 75%, rgba(0,0,0,0) 78%)`,
              background:
                "radial-gradient(ellipse at center, rgba(7,10,18,0.9), rgba(7,10,18,0.96) 60%, rgba(7,10,18,1) 100%)",
            }}
          ></div>

          {/* Vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,0,0.35) 95%)",
            }}
          ></div>

          {/* NPCs */}
          {NPCS_BY_YEAR[year].map((n) => {
            const isDone = unlocked.includes(n.id);
            return (
              <div
                key={n.id}
                className="absolute"
                style={{
                  left: n.x * TILE_SIZE,
                  top: n.y * TILE_SIZE,
                  width: TILE_SIZE,
                  height: TILE_SIZE,
                }}
                title={n.name}
              >
                <div
                  className={`w-8 h-8 wax grid place-items-center text-xs font-bold ${
                    isDone
                      ? "bg-amber-600/90 text-yellow-100"
                      : "bg-red-900/90 text-red-100"
                  } border border-black/20`}
                >
                  {isDone ? "✪" : "✸"}
                </div>
              </div>
            );
          })}

          {/* Magic Portal when cleared */}
          {YEAR_QUEST_IDS[year].every((id) => unlocked.includes(id)) && (
            <>
              <MagicCircle
                x={PORTAL_POS[year].x}
                y={PORTAL_POS[year].y}
                tile={TILE_SIZE}
                visible
              />
              <PortalParticles
                x={PORTAL_POS[year].x}
                y={PORTAL_POS[year].y}
                tile={TILE_SIZE}
                visible
              />
            </>
          )}

          {/* Player */}
          <div
            className="absolute transition-transform duration-100"
            style={{
              transform: `translate(${(pos[year]?.x ?? 3) * TILE_SIZE}px, ${
                (pos[year]?.y ?? 3) * TILE_SIZE
              }px)`,
            }}
          >
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-sm grid place-items-center">
              <CuteXi walking={walking} />
            </div>
          </div>
        </div>

        {/* All-clear hint */}
        <div className="mt-4">
          {!finished && (
            <div className="text-sm opacity-80 font-medieval text-amber-100/80">
              尚有{" "}
              {YEARS.reduce(
                (s, y) =>
                  s +
                  YEAR_QUEST_IDS[y].filter((id) => !unlocked.includes(id))
                    .length,
                0
              )}{" "}
              個回憶未解鎖……星辰符文仍在沉睡。
            </div>
          )}
        </div>
      </main>

      <footer className="py-6 text-center opacity-70 text-sm">
        Made with 💙 — React 多地圖可愛解謎 RPG（中世紀神秘版）
      </footer>

      {/* NPC Modal — Drawer -> Note -> Quiz flow */}
      {activeNPC && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm grid place-items-center p-4 z-20"
          onClick={(e) => {
            if (e.currentTarget === e.target) {
              setActiveNPC(null);
              setQuizPick(null);
              setFeedback("");
            }
          }}
        >
          <div className="w-full max-w-xl rounded-2xl parchment text-ink border-2 border-[rgba(176,141,87,0.6)] p-4 relative overflow-hidden">
            <button
              className="absolute top-2 right-2 px-2 py-1 rounded-lg border border-[rgba(176,141,87,0.5)] text-sm"
              onClick={() => {
                setActiveNPC(null);
                setQuizPick(null);
                setFeedback("");
              }}
            >
              ✕
            </button>
            <h3 className="text-lg font-extrabold font-cinzel text-amber-900 mb-1">
              {activeNPC.title}
            </h3>
            <div className="text-sm opacity-80 mb-2">
              {activeNPC.date} · {activeNPC.place}
            </div>
            <p className="mb-3">{activeNPC.details}</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {activeNPC.tags?.map((t) => (
                <span
                  key={t}
                  className="text-xs border px-2 py-0.5 rounded-full border-[rgba(176,141,87,0.5)]"
                >
                  #{t}
                </span>
              ))}
            </div>

            {QUIZZES[activeNPC.id] ? (
              <div className="rounded-xl border-2 border-[rgba(176,141,87,0.55)] p-0 overflow-hidden parchment">
                {drawerStage === "closed" && (
                  <div className="p-4">
                    <div className="mb-2 font-bold font-cinzel text-amber-900">
                      魔法書櫃
                    </div>
                    <div className="mb-3 text-sm opacity-80">
                      抽屜有點卡……試著拉開看看？
                    </div>
                    <div className="h-20 relative bg-gradient-to-b from-amber-50 to-amber-100 rounded-lg border">
                      <div className="absolute inset-x-0 bottom-0 h-2 bg-[rgba(176,141,87,0.5)]" />
                      <div className="absolute inset-0 grid place-items-center">
                        <button
                          onClick={() => setDrawerStage("note")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-amber-100 font-semibold animate-pulse"
                        >
                          拉開抽屜
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {drawerStage === "note" && (
                  <div className="p-4">
                    <div className="mb-2 font-bold font-cinzel text-amber-900">
                      羊皮紙
                    </div>
                    {(QUIZZES[activeNPC.id].where ||
                      QUIZZES[activeNPC.id].hint) && (
                      <div className="mb-2 text-xs opacity-80">
                        線索：{QUIZZES[activeNPC.id].where}｜
                        {QUIZZES[activeNPC.id].hint}
                      </div>
                    )}
                    {QUIZZES[activeNPC.id].photoUrl && (
                      <img
                        src={QUIZZES[activeNPC.id].photoUrl!}
                        alt="clue"
                        className="mb-2 w-full rounded-lg border"
                      />
                    )}
                    <div className="flex justify-end">
                      <button
                        onClick={() => setDrawerStage("quiz")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-amber-100 font-semibold"
                      >
                        開始作答
                      </button>
                    </div>
                  </div>
                )}
                {drawerStage === "quiz" && (
                  <div className="p-4">
                    <div className="font-bold mb-2">小問答 🧩</div>
                    <div className="mb-2">{QUIZZES[activeNPC.id].question}</div>
                    <div className="space-y-1">
                      {QUIZZES[activeNPC.id].options.map((opt, i) => (
                        <label
                          key={i}
                          className="flex items-center gap-2 cursor-pointer select-none"
                        >
                          <input
                            type="radio"
                            name={`quiz-${activeNPC.id}`}
                            onChange={() => setQuizPick(i)}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    <div className="min-h-[1.25rem] text-sm mt-2 opacity-90">
                      {feedback}
                    </div>
                    <div className="mt-3 flex justify-end">
                      <button
                        className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-amber-100 font-semibold"
                        onClick={collectOrSubmit}
                      >
                        送出答案
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex justify-end">
                <button
                  className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-amber-100 font-semibold"
                  onClick={collectOrSubmit}
                >
                  收下回憶碎片 ✨
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Final Letter Modal */}
      {showLetter && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 backdrop-blur-sm p-4">
          <div className="max-w-2xl w-full parchment border-2 border-[rgba(176,141,87,0.6)] rounded-2xl p-6 shadow-[0_0_40px_rgba(0,0,0,0.6)] relative">
            <button
              className="absolute top-3 right-3 text-sm px-2 py-1 rounded border border-[rgba(176,141,87,0.5)] hover:bg-black/10"
              onClick={() => setShowLetter(false)}
            >
              ✕
            </button>
            <div className="font-cinzel text-amber-900 text-xl mb-2">
              致我最愛的妳
            </div>
            <div className="text-[15px] leading-relaxed text-black">
              <TypewriterText
                text={`親愛的：
這六年，我們走過好多城市、跨過好多海，也走過彼此的任性與笨拙。謝謝妳一直牽著我的手，哪怕在沙漠迷路、在雪地發抖、在雨裡狼狽，我們最後還是會一起笑。
未來還有好多未知，但我確定的一件事是：我想要和妳，把每一個「第一次」都變成「無數次」。
六周年快樂。以後的每一年，都想再陪妳走一遍。`}
                speed={18}
              />
              <div className="text-right mt-3 opacity-80 font-medieval">
                — 永遠的同伴
              </div>
            </div>
            <div className="mt-4 text-right">
              <button
                className="px-3 py-1.5 rounded bg-emerald-800 hover:bg-emerald-700 text-amber-100"
                onClick={() => setShowLetter(false)}
              >
                收起信件
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audio */}
      <audio ref={bgmRef} src="/audio/bgm.mp3" />
      <audio ref={finalRef} src="/audio/final.mp3" />
    </div>
  );
}
