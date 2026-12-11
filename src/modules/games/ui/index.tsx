"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { mechanics } from "@/src/content/games";
import type { GameSnapshot, GameSummary, GameRound } from "../types";
import { acceptGameResponse, reconcileGameResponses, rememberGameResponses } from "../client-snapshot";
import styles from "./games.module.css";

async function api<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    method: body ? "POST" : "GET", cache: "no-store",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(result.error?.message ?? "Refresh and try again.");
  return result.data;
}
export function GameList({ connectionId }: { connectionId: string }) {
  return <GameListSession key={connectionId} connectionId={connectionId} />;
}
function GameListSession({ connectionId }: { connectionId: string }) {
  const [games, setGames] = useState<GameSummary[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deeper, setDeeper] = useState(false);
  const [publicTopics, setPublicTopics] = useState(false);
  const invitationLock = useRef(false);
  const requestGeneration = useRef(0);
  const knownGames = useRef(new Map<string, GameSummary>());
  const activeConnectionId = useRef<string | null>(null);
  const invalidateRequests = useCallback(() => { requestGeneration.current++; activeConnectionId.current = null; }, []);
  const refresh = useCallback(async () => {
    if (activeConnectionId.current !== connectionId) return;
    const generation = ++requestGeneration.current;
    try {
      const result = await api<GameSummary[]>(`/connections/${connectionId}/activities`);
      if (activeConnectionId.current !== connectionId) return;
      const latest = requestGeneration.current;
      const remembered = rememberGameResponses(knownGames.current, result, generation, latest);
      setGames(old => reconcileGameResponses(old, remembered, generation, latest));
      if (generation === latest) setError("");
    }
    catch (e) { if (generation === requestGeneration.current) setError((e as Error).message); }
  }, [connectionId]);
  useEffect(() => {
    activeConnectionId.current = connectionId;
    let cancelled = false;
    const generation = ++requestGeneration.current;
    void api<GameSummary[]>(`/connections/${connectionId}/activities`).then(
      result => { if (!cancelled) {
        const latest = requestGeneration.current;
        const remembered = rememberGameResponses(knownGames.current, result, generation, latest);
        setGames(old => reconcileGameResponses(old, remembered, generation, latest));
        if (generation === latest) setError("");
      } },
      e => { if (!cancelled && generation === requestGeneration.current) setError((e as Error).message); },
    );
    return () => { cancelled = true; invalidateRequests(); };
  }, [connectionId, invalidateRequests]);
  async function invite(mechanic: string) {
    if (invitationLock.current) return;
    invitationLock.current = true;
    setBusy(true); setError("");
    try {
      await api(`/connections/${connectionId}/activities`, { mechanic, deeperConsent: deeper, publicTopicsConsent: publicTopics, requestId: crypto.randomUUID() });
      await refresh();
    } catch (e) { setError((e as Error).message); } finally { invitationLock.current = false; setBusy(false); }
  }
  return <section className={styles.space}>
    <header className={styles.intro}><p className={styles.eyebrow}>A little room for curiosity</p>
      <h1>Two choices.<br />A conversation between them.</h1>
      <p>Three short rounds, at your own pace. Pick independently, reveal together, then ask why. No scores, no right answers. Games are optional; chat is already open.</p>
    </header>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <div className={styles.actions}><button onClick={() => void refresh()}>Refresh invitations</button></div>
    <div className={styles.history}><h2>Your activities</h2>
      {!games.length && <p>No invitations yet. Choose an activity below to invite your partner.</p>}
      {games.map(game => <p key={game.id}><Link className={styles.link} href={`/connections/${connectionId}/activities/${game.id}`}>
        {mechanics.find(m => m.id === game.mechanic)?.name} · {game.stage}
      </Link></p>)}
    </div>
    <label className={styles.option}><input type="checkbox" checked={publicTopics} onChange={e => setPublicTopics(e.target.checked)} />
      Use only positions we have each explicitly marked shareable about leisure interests, free-day planning and meeting availability, if my partner also agrees for this activity. Otherwise use generic scenes. Private answers and bios are never used.</label>
    <label className={styles.option}><input type="checkbox" checked={deeper} onChange={e => setDeeper(e.target.checked)} />
      I’m comfortable inviting a hypothetical future-planning activity. My partner must also opt in.</label>
    <div className={styles.grid}>{mechanics.map(m => <article className={styles.card} key={m.id}>
      <h2>{m.name}</h2><p>{m.description}</p>
      <button disabled={busy || (m.id === "life" && !deeper)} onClick={() => void invite(m.id)}>Invite partner</button>
    </article>)}</div>
  </section>;
}

function RevealedRound({ round, viewerId }: { round: GameRound; viewerId: string }) {
  return <><div className={styles.reveal}>{round.answers.map(a => <div key={a.user_id} className={styles.pick}>
    <span className={styles.eyebrow}>{a.user_id === viewerId ? "Your pick" : "Partner’s pick"}</span>
    <strong>{round.snapshot.options[a.choice]}</strong>
    {a.prediction !== null && <p>Optional prediction: {round.snapshot.options[a.prediction]}. This isn’t a score.</p>}
  </div>)}</div>
    <p className={styles.note}>{round.branch_prompt}</p>
    {round.arrangement && <p className={styles.note}>Proposed arrangement: {round.arrangement}<br />
      {round.arrangement_accepted ? "You both agreed to this fictional arrangement." : "Not agreed yet. Separate picks are equally welcome."}</p>}
    {round.reflections.map(f => <blockquote key={f.id}><small>{f.user_id === viewerId ? "You shared" : "Partner shared"} · {f.kind}</small><p>{f.body}</p></blockquote>)}
  </>;
}
export function GameDiscoveries({ connectionId }: { connectionId: string }) {
  return <DiscoveriesSession key={connectionId} connectionId={connectionId} />;
}
function DiscoveriesSession({ connectionId }: { connectionId: string }) {
  const [games, setGames] = useState<GameSnapshot[]>([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const requestGeneration = useRef(0);
  const knownGames = useRef(new Map<string, GameSnapshot>());
  const activeConnectionId = useRef<string | null>(null);
  const invalidateRequests = useCallback(() => { requestGeneration.current++; activeConnectionId.current = null; }, []);
  const load = useCallback(async () => {
    const summaries = await api<GameSummary[]>(`/connections/${connectionId}/activities`);
    return Promise.all(summaries.slice(0, 20).map(g => api<GameSnapshot>(`/games/${g.id}`)));
  }, [connectionId]);
  useEffect(() => {
    activeConnectionId.current = connectionId;
    let cancelled = false;
    const generation = ++requestGeneration.current;
    void load().then(result => { if (!cancelled) {
      const latest = requestGeneration.current;
      const remembered = rememberGameResponses(knownGames.current, result, generation, latest);
      setGames(old => reconcileGameResponses(old, remembered, generation, latest));
      if (generation === latest) setLoaded(true);
    } },
      e => { if (!cancelled && generation === requestGeneration.current) setError((e as Error).message); });
    return () => { cancelled = true; invalidateRequests(); };
  }, [load, invalidateRequests, connectionId]);
  async function refresh() {
    if (activeConnectionId.current !== connectionId) return;
    const generation = ++requestGeneration.current;
    try {
      const result = await load();
      if (activeConnectionId.current !== connectionId) return;
      const latest = requestGeneration.current;
      const remembered = rememberGameResponses(knownGames.current, result, generation, latest);
      setGames(old => reconcileGameResponses(old, remembered, generation, latest));
      if (generation === latest) { setError(""); setLoaded(true); }
    }
    catch (e) { if (generation === requestGeneration.current) setError((e as Error).message); }
  }
  const revealed = games.flatMap(g => g.rounds.filter(r => r.state === "revealed").map(round => ({ game: g, round })));
  return <section className={styles.space}><p className={styles.eyebrow}>Shared, not inferred</p><h1>Your discoveries</h1>
    <p>Revealed choices and explicitly shared words from your latest 20 activities. These don’t update either person’s profile.</p>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <button onClick={() => void refresh()}>Refresh discoveries</button>
    {!revealed.length && <p>{loaded ? "Nothing revealed yet. An activity is optional; chat is always another way to get to know each other." : "Loading shared discoveries…"}</p>}
    {revealed.map(({ game, round }) => <details className={styles.history} key={round.id}><summary>{round.snapshot.scene}</summary><RevealedRound round={round} viewerId={game.viewer_id} /></details>)}
  </section>;
}
export function GameView({ gameId }: { gameId: string }) {
  return <GameSession key={gameId} gameId={gameId} />;
}
function GameSession({ gameId }: { gameId: string }) {
  const [game, setGame] = useState<GameSnapshot | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [prediction, setPrediction] = useState("");
  const [body, setBody] = useState("");
  const [deeper, setDeeper] = useState(false);
  const [publicTopics, setPublicTopics] = useState(false);
  const [alternative, setAlternative] = useState("");
  const currentId = useRef("");
  const requestLock = useRef(false);
  const requestGeneration = useRef(0);
  const activeGameId = useRef<string | null>(null);
  const invalidateRequests = useCallback(() => { requestGeneration.current++; activeGameId.current = null; }, []);
  const acceptedSnapshots = useRef(new Map<string, GameSnapshot>());
  const apply = useCallback((snapshot: GameSnapshot, generation: number) => {
    if (snapshot.id !== gameId || snapshot.id !== activeGameId.current ||
      !acceptGameResponse(acceptedSnapshots.current.get(snapshot.id), snapshot, generation, requestGeneration.current)) return;
    acceptedSnapshots.current.set(snapshot.id, snapshot);
    const id = snapshot.rounds.find(r => r.ordinal === snapshot.current_round)?.id ?? "";
    if (id !== currentId.current) {
      currentId.current = id; setChoice(null); setPrediction(""); setBody(""); setAlternative("");
    }
    setGame(snapshot);
  }, [gameId]);
  const refresh = useCallback(async () => {
    // Polls cannot supersede an in-flight mutation or its recovery fetch.
    if (requestLock.current) return;
    const generation = ++requestGeneration.current;
    try {
      apply(await api<GameSnapshot>(`/games/${gameId}`), generation);
      if (generation === requestGeneration.current) setError("");
    }
    catch (e) { if (generation === requestGeneration.current) setError((e as Error).message); throw e; }
  }, [gameId, apply]);
  useEffect(() => {
    activeGameId.current = gameId;
    let stopped = false, attempts = 0, failures = 0;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      if (stopped || attempts >= 120) return;
      if (document.visibilityState === "visible") {
        attempts++;
        try { await refresh(); failures = 0; } catch { failures++; }
      }
      if (!stopped && failures < 5) timer = setTimeout(poll, Math.min(60000, 8000 * 2 ** failures));
    }
    void poll();
    return () => { stopped = true; clearTimeout(timer); invalidateRequests(); };
  }, [refresh, invalidateRequests, gameId]);
  async function action(name: string, payload: object = {}, roundId?: string) {
    if (!game || requestLock.current) return;
    requestLock.current = true; setBusy(true); setError("");
    const generation = ++requestGeneration.current;
    try {
      const path = roundId ? `/games/${gameId}/rounds/${roundId}/${name}` : `/games/${gameId}/${name}`;
      const snapshot = await api<GameSnapshot>(path, { ...payload, version: game.state_version, requestId: crypto.randomUUID() });
      if (generation !== requestGeneration.current) return;
      apply(snapshot, generation);
      if (name === "reflect" || name === "arrange") setBody("");
    } catch (e) {
      if (generation !== requestGeneration.current) return;
      setError((e as Error).message);
      const recoveryGeneration = ++requestGeneration.current;
      try { apply(await api<GameSnapshot>(`/games/${gameId}`), recoveryGeneration); } catch { /* Keep the actionable mutation error. */ }
    } finally { requestLock.current = false; setBusy(false); }
  }
  if (!game) return <section className={styles.space}><h1>Your activity</h1>
    <p role="status">{error || "Loading your saved activity…"}</p><button onClick={() => void refresh().catch(() => {})}>Try again</button></section>;
  const round = game.rounds?.find(r => r.ordinal === game.current_round);
  const own = round?.answers.find(a => a.user_id === game.viewer_id);
  const me = game.participants.find(p => p.user_id === game.viewer_id)!;
  const paused = game.participants.some(p => p.paused);
  const active = game.stage === "active";
  const title = mechanics.find(m => m.id === game.mechanic)?.name;
  const reflectionKind = game.mechanic === "perspectives" ? "perspective" : game.mechanic === "new" ? "recommendation" : "why";
  return <section className={styles.space}>
    <Link href={`/connections/${game.connection_id}`}>← Back to your shared space</Link>
    <header className={styles.intro}><p className={styles.eyebrow}>{title} · {game.stage}</p><h1>A choice, then a why.</h1>
      <p>Your progress is saved. You can stop, skip, or chat instead without affecting your connection.</p>
    </header>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <div className={styles.actions}><button disabled={busy} onClick={() => void refresh().catch(() => {})}>Refresh saved state</button>
      {active && <button disabled={busy} onClick={() => void action(me.paused ? "resume" : "pause")}>{me.paused ? "Resume" : "Pause"}</button>}
      {["active", "invited"].includes(game.stage) && <button disabled={busy} onClick={() => void action("close")}>End activity</button>}
      {me.public_topics_consent && <button disabled={busy} onClick={() => void action("withdraw_personalization")}>Withdraw topic permission and end activity</button>}
    </div>
    {game.stage === "invited" && <div className={styles.card}><h2>An invitation, not an obligation</h2>
      <p>{me.consent ? "Your invitation is waiting for your partner. No scene needs answering yet." : "Would you like to join three short rounds? Declining leaves your chat open."}</p>
      {game.mechanic === "life" && !me.consent && <label className={styles.option}><input type="checkbox" checked={deeper} onChange={e => setDeeper(e.target.checked)} />I independently opt into hypothetical future planning.</label>}
      {!me.consent && <label className={styles.option}><input type="checkbox" checked={publicTopics} onChange={e => setPublicTopics(e.target.checked)} />Optionally use only our explicitly shareable leisure, free-day planning and meeting-availability positions. Both must independently allow this activity. No private answers or bio parsing.</label>}
      <div className={styles.actions}>{!me.consent && <button disabled={busy || (game.mechanic === "life" && !deeper)} onClick={() => void action("join", { deeperConsent: deeper, publicTopicsConsent: publicTopics })}>Join activity</button>}
        <button disabled={busy} onClick={() => void action("join", { decision: "decline" })}>Decline invitation</button></div>
    </div>}
    {active && round && <article className={styles.card} key={round.id}>
      <p className={styles.eyebrow}>Round {round.ordinal} of {game.rounds.length}</p>
      <p>{game.personalization_source === "mutually_shared_positions" ? "Everyday topics selected from explicitly shareable positions with both people’s permission. Different choices do not tell us why, or imply agreement." : "Generic scenes selected independently of private profile or assessment answers."}</p>
      {paused && <p role="status" className={styles.note}>This activity is paused. Both people must be ready before answering or continuing.</p>}
      <h2>{round.snapshot.scene}</h2>
      {round.state === "open" && <>
        {round.branch_prompt && <p className={styles.note}>{round.branch_prompt}</p>}
        {own ? <p role="status" className={styles.note}>Your choice is saved: {round.snapshot.options[own.choice]}. Waiting for partner; neither person can see the other’s answer until both submit.</p> : <>
          <fieldset className={styles.options} disabled={busy || paused}><legend>Choose privately</legend>
            {round.snapshot.options.map((option, i) => <label className={styles.option} key={option}><input type="radio" name={`choice-${round.id}`} checked={choice === i} onChange={() => setChoice(i)} />{option}</label>)}
          </fieldset>
          {game.mechanic === "mind" && <label>Optional: predict your partner’s choice
            <select value={prediction} disabled={busy || paused} onChange={e => setPrediction(e.target.value)}><option value="">No prediction</option>
              {round.snapshot.options.map((o, i) => <option key={o} value={i}>{o}</option>)}</select></label>}
          <button className={styles.primary} disabled={busy || paused || choice === null} onClick={() => void action("answer", { choice, prediction: prediction === "" ? null : Number(prediction) }, round.id)}>Save private choice</button>
        </>}
        <div className={styles.actions}><button disabled={busy || paused} onClick={() => void action("skip", {}, round.id)}>Skip this round for both</button></div>
      </>}
      {round.state === "revealed" && <>
        <RevealedRound round={round} viewerId={game.viewer_id} />
        {game.mechanic === "perspectives" && <p>Try describing what might appeal about your partner’s pick, without assuming their reason. They can correct or pass.</p>}
        {game.mechanic === "perspectives" && <label>After considering their perspective, which approach might you explore? Keeping your first pick is welcome.
          <select value={alternative} disabled={busy || paused} onChange={e => setAlternative(e.target.value)}><option value="">Choose an optional alternative</option>
            {round.snapshot.options.map((o, i) => <option key={o} value={i}>{o}</option>)}</select>
          <button disabled={busy || paused || alternative === ""} onClick={() => void action("perspective", { choice: Number(alternative) })}>Share this perspective</button>
        </label>}
        {game.mechanic === "story" && <p>You chose a doorway, not an obligation to disclose. An invented example or no explanation is welcome.</p>}
        {game.mechanic === "new" && <p>Offer a specific recommendation, or suggest a small experiment. An invitation is not a commitment.</p>}
        <label>{game.mechanic === "new" ? "Share a recommendation (optional)" : game.mechanic === "perspectives" ? "Explore another perspective (optional)" : "What makes that choice appealing? (optional)"}
          <textarea maxLength={1000} rows={3} value={body} onChange={e => setBody(e.target.value)} disabled={busy || paused} /></label>
        <p>Only press share if you want your partner to read this. It won’t update your profile.</p>
        <div className={styles.actions}><button disabled={busy || paused || !body.trim()} onClick={() => void action("reflect", { body, kind: reflectionKind })}>Share with partner</button>
          {game.mechanic === "adventure" && <button disabled={busy || paused || !body.trim()} onClick={() => void action("arrange", { body })}>Propose shared arrangement</button>}
          {game.mechanic === "adventure" && round.arrangement && round.arrangement_by !== game.viewer_id && !round.arrangement_accepted &&
            <button disabled={busy || paused} onClick={() => void action("agree")}>Agree to this arrangement</button>}
        </div>
      </>}
      {round.state === "skipped" && <p className={styles.note}>This round was skipped. No partner answers will be shown. Both people choose whether to continue.</p>}
      {["revealed", "skipped"].includes(round.state) && <div className={styles.actions}>
        <button className={styles.primary} disabled={busy || paused || round.continuing.includes(game.viewer_id)} onClick={() => void action("advance")}>
          {round.continuing.includes(game.viewer_id) ? "Waiting for partner to continue" : game.mechanic === "adventure" && !round.arrangement_accepted ? "Keep separate picks and continue" : "Continue when we’re both ready"}
        </button>
      </div>}
    </article>}
    {game.stage === "completed" && <p className={styles.note}>Three rounds, no verdict. Continue the conversation in your shared space whenever you like.</p>}
    {["declined", "closed"].includes(game.stage) && <p>This activity has ended. Your connection and chat are unchanged.</p>}
    <section className={styles.history}><h2>Discoveries you shared</h2><p>Only revealed choices and explicitly shared words appear here. Private assessment answers never do.</p>
      {game.rounds.filter(r => r.state === "revealed" && (!active || r.ordinal !== game.current_round)).map(r => <details key={r.id}><summary>{r.snapshot.scene}</summary><RevealedRound round={r} viewerId={game.viewer_id} /></details>)}
      {!game.rounds.some(r => r.state === "revealed") && <p>Nothing revealed yet.</p>}
    </section>
  </section>;
}
