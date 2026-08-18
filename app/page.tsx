"use client";

import { useEffect, useMemo, useState } from "react";

type Tab = "explore" | "dex" | "missions" | "profile";
type CaptureStage = "ready" | "throwing" | "caught";
type Rarity = "일반" | "희귀" | "신비";

type Mokemon = {
  id: string;
  name: string;
  icon: string;
  type: string;
  rarity: Rarity;
  color: string;
  habitat: string;
  description: string;
  xp: number;
};

type GameState = {
  level: number;
  xp: number;
  balls: number;
  caught: Record<string, number>;
  totalCaught: number;
  streak: number;
  todayCaught: number;
  questClaimed: boolean;
  starterPackClaimed: boolean;
  dayKey: string;
};

const MOKEMONS: Mokemon[] = [
  { id: "porong", name: "포롱", icon: "☁️", type: "바람", rarity: "일반", color: "#dff5ff", habitat: "산책길", description: "기분이 좋으면 작은 구름 꼬리를 흔든다.", xp: 70 },
  { id: "tobi", name: "토비", icon: "🌱", type: "풀", rarity: "일반", color: "#e1f2b9", habitat: "공원", description: "발자국마다 조그만 새싹을 남기는 숲 친구.", xp: 75 },
  { id: "jjirit", name: "찌릿", icon: "⚡", type: "전기", rarity: "일반", color: "#fff0ad", habitat: "상점가", description: "신나면 볼에서 반짝이는 스파크가 튄다.", xp: 80 },
  { id: "mongshil", name: "몽실", icon: "🌙", type: "꿈", rarity: "희귀", color: "#e8ddff", habitat: "밤 산책길", description: "졸린 사람 곁에 포근한 꿈가루를 뿌린다.", xp: 130 },
  { id: "kokoring", name: "코코링", icon: "🫧", type: "물", rarity: "일반", color: "#d7f3f1", habitat: "물가", description: "물방울 고리를 통과하며 재주를 부린다.", xp: 85 },
  { id: "bulkko", name: "불꼬", icon: "🔥", type: "불", rarity: "희귀", color: "#ffe0c2", habitat: "따뜻한 골목", description: "꼬리 불꽃으로 어두운 길을 밝혀 준다.", xp: 140 },
  { id: "danpung", name: "단풍이", icon: "🍁", type: "숲", rarity: "일반", color: "#f6dfbd", habitat: "나무 아래", description: "바람의 방향에 따라 귀 색깔이 변한다.", xp: 90 },
  { id: "dolkong", name: "돌콩", icon: "🪨", type: "바위", rarity: "희귀", color: "#e7e2d6", habitat: "광장", description: "작지만 단단한 몸으로 친구를 지켜 준다.", xp: 145 },
  { id: "kkulbi", name: "꿀비", icon: "🍯", type: "달콤", rarity: "일반", color: "#ffe8a6", habitat: "꽃밭", description: "꽃향기를 모아 반짝이는 꿀방울을 만든다.", xp: 95 },
  { id: "haerong", name: "해롱", icon: "☀️", type: "빛", rarity: "희귀", color: "#fff3bd", habitat: "햇살 광장", description: "구름 낀 날에도 혼자 환하게 빛난다.", xp: 150 },
  { id: "byeolchong", name: "별총", icon: "⭐", type: "별", rarity: "신비", color: "#d9e6ff", habitat: "어디든", description: "아주 가끔 지도 위에 떨어지는 별의 아이.", xp: 230 },
  { id: "borami", name: "보라미", icon: "💜", type: "마음", rarity: "신비", color: "#ead7f7", habitat: "비밀 장소", description: "좋은 마음을 발견하면 보랏빛으로 반짝인다.", xp: 250 },
];

const storageKey = "mokemon-go-save-v1";

function todayKey() {
  return new Date().toLocaleDateString("sv-SE");
}

function initialGame(): GameState {
  return {
    level: 3,
    xp: 260,
    balls: 15,
    caught: {},
    totalCaught: 0,
    streak: 0,
    todayCaught: 0,
    questClaimed: false,
    starterPackClaimed: false,
    dayKey: todayKey(),
  };
}

function xpNeeded(level: number) {
  return Math.min(2400, 250 + level * 50);
}

function addXp(base: GameState, reward: number) {
  let level = base.level;
  let xp = base.xp + reward;
  let balls = base.balls;
  const bonusLevels: number[] = [];

  while (level < 100 && xp >= xpNeeded(level)) {
    xp -= xpNeeded(level);
    level += 1;
    if (level % 5 === 0) {
      balls += 5;
      bonusLevels.push(level);
    }
  }

  if (level === 100) xp = 0;
  return { level, xp, balls, bonusLevels };
}

export default function Home() {
  const [game, setGame] = useState<GameState>(initialGame);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<Tab>("explore");
  const [scan, setScan] = useState(0);
  const [encounter, setEncounter] = useState<Mokemon | null>(null);
  const [captureStage, setCaptureStage] = useState<CaptureStage>("ready");
  const [bagOpen, setBagOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [supplyCooldown, setSupplyCooldown] = useState(0);

  useEffect(() => {
    let savedGame: GameState | null = null;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = { ...initialGame(), ...JSON.parse(saved) } as GameState;
        if (parsed.dayKey !== todayKey()) {
          parsed.dayKey = todayKey();
          parsed.todayCaught = 0;
          parsed.questClaimed = false;
        }
        parsed.level = Math.min(100, Math.max(1, parsed.level));
        savedGame = parsed;
      }
    } catch {
      localStorage.removeItem(storageKey);
    }
    const timer = window.setTimeout(() => {
      if (savedGame) setGame(savedGame);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(storageKey, JSON.stringify(game));
  }, [game, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (supplyCooldown <= 0) return;
    const timer = window.setInterval(
      () => setSupplyCooldown((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [supplyCooldown]);

  const nearby = useMemo(
    () => [0, 1, 2].map((offset) => MOKEMONS[(scan * 3 + offset) % MOKEMONS.length]),
    [scan],
  );
  const foundCount = Object.keys(game.caught).filter((id) => game.caught[id] > 0).length;
  const progress = game.level === 100 ? 100 : Math.min(100, (game.xp / xpNeeded(game.level)) * 100);
  const missionDone = game.todayCaught >= 1;

  function showToast(message: string) {
    setToast("");
    window.setTimeout(() => setToast(message), 10);
  }

  function openEncounter(monster: Mokemon) {
    setEncounter(monster);
    setCaptureStage("ready");
  }

  function capture() {
    if (!encounter || captureStage !== "ready") return;
    if (game.balls <= 0) {
      showToast("미션에서 마스터볼을 무료로 받아보세요!");
      setTab("missions");
      setEncounter(null);
      return;
    }

    setCaptureStage("throwing");
    window.setTimeout(() => {
      const leveled = addXp(game, encounter.xp);
      const next: GameState = {
        ...game,
        level: leveled.level,
        xp: leveled.xp,
        balls: leveled.balls - 1,
        caught: { ...game.caught, [encounter.id]: (game.caught[encounter.id] ?? 0) + 1 },
        totalCaught: game.totalCaught + 1,
        todayCaught: game.todayCaught + 1,
        streak: game.streak + 1,
      };
      setGame(next);
      setCaptureStage("caught");
      if (leveled.bonusLevels.length) {
        showToast(`LV.${leveled.level}! 마스터볼 5개 보너스`);
      }
    }, 1050);
  }

  function claimDailyQuest() {
    if (!missionDone) {
      showToast("지도에서 모코몬 한 마리를 만나보세요");
      return;
    }
    if (game.questClaimed) {
      showToast("오늘 보상은 이미 받았어요");
      return;
    }
    setGame((value) => ({ ...value, balls: value.balls + 3, questClaimed: true }));
    showToast("마스터볼 3개가 가방에 쏙!");
  }

  function claimStarterPack() {
    if (game.starterPackClaimed) {
      showToast("첫 탐험 선물은 이미 받았어요");
      return;
    }
    setGame((value) => ({ ...value, balls: value.balls + 10, starterPackClaimed: true }));
    showToast("첫 탐험 선물: 마스터볼 10개!");
  }

  function claimSupply() {
    if (supplyCooldown > 0) {
      showToast(`${supplyCooldown}초 뒤에 다시 받을 수 있어요`);
      return;
    }
    setGame((value) => ({ ...value, balls: value.balls + 3 }));
    setSupplyCooldown(20);
    showToast("빠른 보급: 마스터볼 3개!");
  }

  function rescan() {
    setScan((value) => (value + 1) % 4);
    showToast("주변의 새로운 모코몬을 찾았어요");
  }

  return (
    <main className="game-shell">
      <section className="phone-stage" aria-label="MokemonGo 게임 화면">
        <header className="topbar">
          <button className="brand-lockup" type="button" onClick={() => setTab("explore")} aria-label="탐험 지도로 이동">
            <span className="brand-mark">M</span>
            <span>
              <small className="eyebrow">오늘도 가까이</small>
              <strong className="brand-name">MokemonGo</strong>
            </span>
          </button>
          <button className="ball-counter" type="button" onClick={() => setBagOpen(true)} aria-label={`마스터볼 ${game.balls}개 보유`}>
            <span className="master-ball small"><i /></span>
            <strong>{game.balls}</strong>
            <span className="plus">＋</span>
          </button>
        </header>

        <div className="level-strip" aria-label={`레벨 ${game.level}, 최대 레벨 100`}>
          <span>LV. {game.level}</span>
          <div className="xp-track"><i style={{ width: `${progress}%` }} /></div>
          <strong>{game.level === 100 ? "MAX" : `${game.xp} / ${xpNeeded(game.level)} XP`}</strong>
        </div>

        {tab === "explore" && (
          <section className="explore-screen" aria-label="탐험">
            <div className="map-caption">
              <div><span className="live-dot" /> 서울 · 새싹 공원</div>
              <button type="button" onClick={rescan}>새로 찾기 ↻</button>
            </div>
            <div className={`world-map map-${scan}`} aria-label="모코몬 탐험 지도">
              <div className="water-shape" />
              <div className="road road-one" />
              <div className="road road-two" />
              <div className="road road-three" />
              <div className="park"><span>새싹 공원</span></div>
              <div className="building b1" />
              <div className="building b2" />
              <div className="building b3" />
              <div className="building b4" />

              <button className="mission-pin" type="button" onClick={claimSupply} aria-label="마스터볼 빠른 보급">
                <span>🎁</span><b>{supplyCooldown ? supplyCooldown : "+3"}</b>
              </button>

              {nearby.map((monster, index) => (
                <button
                  className={`monster-pin monster-${index + 1}`}
                  key={monster.id}
                  type="button"
                  onClick={() => openEncounter(monster)}
                  aria-label={`${monster.name} 만나기`}
                >
                  <span className="monster-bubble" style={{ background: monster.color }}>{monster.icon}</span>
                  <small>{[12, 28, 41][index]}m</small>
                </button>
              ))}

              <div className="player-marker" aria-label="내 위치">
                <i className="scan-ring" />
                <span>🧢</span>
              </div>
              <button className="locate-button" type="button" onClick={rescan} aria-label="주변 다시 탐색">⌖</button>
            </div>

            <section className={`quest-card ${game.questClaimed ? "claimed" : ""}`}>
              <div className="quest-icon">🎒</div>
              <div className="quest-copy">
                <span className="quest-label">오늘의 탐험</span>
                <h2>모코몬 1마리 만나기</h2>
                <p><b>마스터볼 3개</b> · {Math.min(1, game.todayCaught)} / 1</p>
              </div>
              <button type="button" onClick={claimDailyQuest} disabled={game.questClaimed}>
                {game.questClaimed ? "완료" : missionDone ? "받기" : "진행 중"}
              </button>
            </section>
          </section>
        )}

        {tab === "dex" && (
          <section className="panel-screen dex-screen">
            <div className="panel-heading">
              <span className="section-kicker">MY COLLECTION</span>
              <h2>모코몬 도감</h2>
              <p><b>{foundCount}</b> / {MOKEMONS.length} 발견</p>
            </div>
            <div className="dex-grid">
              {MOKEMONS.map((monster, index) => {
                const count = game.caught[monster.id] ?? 0;
                return (
                  <article className={`dex-card ${count ? "" : "locked"}`} key={monster.id}>
                    <span className="dex-number">#{String(index + 1).padStart(3, "0")}</span>
                    <div className="dex-monster" style={{ background: monster.color }}>{count ? monster.icon : "?"}</div>
                    <strong>{count ? monster.name : "미발견"}</strong>
                    <small>{count ? `${monster.type} · ${monster.rarity}` : "탐험해서 만나보세요"}</small>
                    {count > 0 && <b className="count-badge">×{count}</b>}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {tab === "missions" && (
          <section className="panel-screen mission-screen">
            <div className="panel-heading">
              <span className="section-kicker">EASY SUPPLY</span>
              <h2>마스터볼 보급소</h2>
              <p>모자라면 언제든 금방 채울 수 있어요.</p>
            </div>

            <button className="starter-gift" type="button" onClick={claimStarterPack} disabled={game.starterPackClaimed}>
              <span className="gift-emoji">🎉</span>
              <span>
                <small>초보 탐험가 환영 선물</small>
                <strong>마스터볼 10개 바로 받기</strong>
              </span>
              <b>{game.starterPackClaimed ? "받음" : "무료"}</b>
            </button>

            <div className="mission-list">
              <article className="mission-item">
                <div className="mission-symbol green">✓</div>
                <div>
                  <small>오늘의 미션</small>
                  <strong>모코몬 1마리 만나기</strong>
                  <div className="mini-track"><i style={{ width: missionDone ? "100%" : "0%" }} /></div>
                  <span>{Math.min(1, game.todayCaught)} / 1 · 마스터볼 3개</span>
                </div>
                <button type="button" onClick={claimDailyQuest} disabled={game.questClaimed}>
                  {game.questClaimed ? "완료" : "받기"}
                </button>
              </article>

              <article className="mission-item">
                <div className="mission-symbol purple">M</div>
                <div>
                  <small>빠른 보급</small>
                  <strong>20초마다 다시 받기</strong>
                  <span>버튼 한 번에 마스터볼 3개</span>
                </div>
                <button type="button" onClick={claimSupply} disabled={supplyCooldown > 0}>
                  {supplyCooldown ? `${supplyCooldown}초` : "+3 받기"}
                </button>
              </article>

              <article className="mission-item level-reward">
                <div className="mission-symbol orange">↑</div>
                <div>
                  <small>레벨 보너스</small>
                  <strong>5레벨마다 마스터볼 +5</strong>
                  <span>다음 보너스: LV.{Math.min(100, Math.ceil((game.level + 1) / 5) * 5)}</span>
                </div>
                <b>LV.100</b>
              </article>
            </div>
          </section>
        )}

        {tab === "profile" && (
          <section className="panel-screen profile-screen">
            <div className="profile-hero">
              <div className="avatar"><span>🧢</span><i>LV.{game.level}</i></div>
              <span className="section-kicker">MOKEMON TRAINER</span>
              <h2>동네 탐험가</h2>
              <p>최고 레벨 100을 향해 오늘도 한 걸음!</p>
            </div>
            <div className="big-progress">
              <div><strong>레벨 {game.level}</strong><span>/ 100</span></div>
              <div className="xp-track"><i style={{ width: `${progress}%` }} /></div>
              <small>{game.level === 100 ? "최고 레벨 달성!" : `다음 레벨까지 ${xpNeeded(game.level) - game.xp} XP`}</small>
            </div>
            <div className="stat-grid">
              <article><span>🧭</span><strong>{game.totalCaught}</strong><small>총 포획</small></article>
              <article><span>📖</span><strong>{foundCount}</strong><small>도감 발견</small></article>
              <article><span>🔥</span><strong>{game.streak}</strong><small>연속 포획</small></article>
              <article><span className="master-ball tiny"><i /></span><strong>{game.balls}</strong><small>마스터볼</small></article>
            </div>
            <article className="max-level-card">
              <span>🏔️</span>
              <div><small>최종 목표</small><strong>레벨 100 마스터 탐험가</strong><p>모든 모코몬을 만나고 최고의 탐험가가 되어보세요.</p></div>
            </article>
          </section>
        )}

        <nav className="bottom-nav" aria-label="주요 메뉴">
          <button className={tab === "explore" ? "active" : ""} type="button" onClick={() => setTab("explore")}><span>⌖</span>탐험</button>
          <button className={tab === "dex" ? "active" : ""} type="button" onClick={() => setTab("dex")}><span>▦</span>도감</button>
          <button className="main-action" type="button" onClick={() => setBagOpen(true)} aria-label="마스터볼 가방 열기">
            <span className="master-ball"><i /></span>
          </button>
          <button className={tab === "missions" ? "active" : ""} type="button" onClick={() => setTab("missions")}><span>◇</span>미션</button>
          <button className={tab === "profile" ? "active" : ""} type="button" onClick={() => setTab("profile")}><span>☺</span>내 정보</button>
        </nav>

        {encounter && (
          <div className="modal-layer encounter-layer" role="dialog" aria-modal="true" aria-label={`${encounter.name} 포획`}>
            <div className="encounter-sky"><i /><i /><i /></div>
            <button className="close-button" type="button" onClick={() => captureStage !== "throwing" && setEncounter(null)} aria-label="포획 화면 닫기">×</button>
            <div className={`encounter-monster rarity-${encounter.rarity}`} style={{ "--monster-color": encounter.color } as React.CSSProperties}>
              <span>{encounter.icon}</span>
              <i className="shadow" />
            </div>
            <div className="encounter-info">
              <span className="rarity-pill">{encounter.rarity} · {encounter.type}</span>
              <h2>{captureStage === "caught" ? `${encounter.name} 포획 성공!` : encounter.name}</h2>
              <p>{captureStage === "caught" ? `+${encounter.xp} XP를 얻었어요. 도감에 기록 완료!` : encounter.description}</p>
            </div>
            {captureStage !== "caught" ? (
              <button className={`throw-button ${captureStage}`} type="button" onClick={capture} disabled={captureStage === "throwing"}>
                <span className="master-ball"><i /></span>
                <b>{captureStage === "throwing" ? "포획 중…" : "마스터볼 던지기"}</b>
                <small>{game.balls}개 보유 · 포획률 100%</small>
              </button>
            ) : (
              <button className="continue-button" type="button" onClick={() => { setEncounter(null); setCaptureStage("ready"); }}>
                지도에서 계속 탐험하기
              </button>
            )}
          </div>
        )}

        {bagOpen && (
          <div className="modal-layer sheet-layer" role="dialog" aria-modal="true" aria-label="마스터볼 가방">
            <section className="bag-sheet">
              <div className="sheet-handle" />
              <button className="sheet-close" type="button" onClick={() => setBagOpen(false)} aria-label="가방 닫기">×</button>
              <div className="bag-ball"><span className="master-ball"><i /></span></div>
              <span className="section-kicker">MY ITEM</span>
              <h2>마스터볼 <b>{game.balls}</b>개</h2>
              <p>모든 모코몬을 한 번에 포획하는 특별한 탐험 도구예요.</p>
              <div className="supply-tips">
                <span>🎁 빠른 보급 <b>+3</b></span>
                <span>✓ 오늘 미션 <b>+3</b></span>
                <span>↑ 5레벨마다 <b>+5</b></span>
              </div>
              <button className="bag-cta" type="button" onClick={() => { setBagOpen(false); setTab("missions"); }}>
                무료 마스터볼 받으러 가기
              </button>
            </section>
          </div>
        )}

        {toast && <div className="toast" role="status">{toast}</div>}
        {!hydrated && <div className="save-loader" aria-hidden="true" />}
      </section>
    </main>
  );
}
