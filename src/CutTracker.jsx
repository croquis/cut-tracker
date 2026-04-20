import { useState, useEffect } from "react";

const START_DATE = new Date("2026-04-20");
const END_DATE = new Date("2026-08-20");

function formatDate(d) { return d.toISOString().split("T")[0]; }
function getDayIndex(dateStr) { return Math.floor((new Date(dateStr) - START_DATE) / 86400000); }
function getWeekNumber(dateStr) { return Math.floor(getDayIndex(dateStr) / 7) + 1; }
function isWeighInDay(dateStr) { return getDayIndex(dateStr) % 3 === 0; }

function getAllDates() {
  const dates = [];
  let d = new Date(START_DATE);
  while (d <= END_DATE) { dates.push(formatDate(d)); d = new Date(d.getTime() + 86400000); }
  return dates;
}

const ALL_DATES = getAllDates();
const SUPPLEMENTS = ["Vitamins", "Magnesium", "Collagen", "Creatine"];
const WEEKLY_SUPPS = ["Vit D3"];
const WORKOUT_TYPES = ["Push", "Pull", "Legs", "Full Body", "Cardio", "Rest"];
const MOOD_OPTS = ["😤 Locked in", "😐 Neutral", "😩 Off day", "🔥 Peak"];
const HUNGER_OPTS = ["Low", "Moderate", "High", "Ravenous"];
const ENERGY_OPTS = ["High", "Medium", "Low", "Crashed"];

const defaultDay = () => ({
  cal1500: false, steps10k: false, gym: false,
  calsOut: "", weight: "", protein: "", workout: "",
  workoutType: "", sleep: "", supps: {}, notes: "",
  work: "", mood: "", hunger: "", energy: "", hydration: "",
});

function groupByWeek(dates) {
  const weeks = {};
  dates.forEach(d => {
    const w = getWeekNumber(d);
    if (!weeks[w]) weeks[w] = [];
    weeks[w].push(d);
  });
  return weeks;
}

export default function CutTracker() {
  const today = formatDate(new Date());
  const [selectedDate, setSelectedDate] = useState(ALL_DATES.includes(today) ? today : ALL_DATES[0]);
  const [data, setData] = useState(() => {
    try { const s = localStorage.getItem("cut_tracker_v2"); return s ? JSON.parse(s) : {}; }
    catch { return {}; }
  });
  const [view, setView] = useState("day");
  const [showPicker, setShowPicker] = useState(false);
  const weeks = groupByWeek(ALL_DATES);

  useEffect(() => {
    try { localStorage.setItem("cut_tracker_v2", JSON.stringify(data)); } catch {}
  }, [data]);

  const getDay = (date) => data[date] || defaultDay();
  const updateField = (date, field, value) =>
    setData(prev => ({ ...prev, [date]: { ...defaultDay(), ...(prev[date] || {}), [field]: value } }));
  const updateSupp = (date, supp, val) => {
    const cur = getDay(date).supps || {};
    setData(prev => ({ ...prev, [date]: { ...defaultDay(), ...(prev[date] || {}), supps: { ...cur, [supp]: val } } }));
  };

  const dayData = getDay(selectedDate);
  const dayIdx = getDayIndex(selectedDate);
  const weekNum = getWeekNumber(selectedDate);
  const isWeighIn = isWeighInDay(selectedDate);
  const dow = new Date(selectedDate).toLocaleDateString("en-US", { weekday: "long" });
  const weekDates = ALL_DATES.filter(d => getWeekNumber(d) === weekNum);
  const weekGymDays = weekDates.filter(d => getDay(d).gym).length;
  const lastWeight = [...ALL_DATES].reverse().find(d => getDay(d).weight);
  const lastWeightVal = lastWeight ? getDay(lastWeight).weight : null;
  const streak = (() => {
    let s = 0;
    const idx = ALL_DATES.indexOf(today);
    for (let i = idx; i >= 0; i--) {
      const dd = getDay(ALL_DATES[i]);
      if (dd.cal1500 && dd.steps10k) s++; else break;
    }
    return s;
  })();
  const navTo = (dir) => {
    const i = ALL_DATES.indexOf(selectedDate);
    if (ALL_DATES[i + dir]) setSelectedDate(ALL_DATES[i + dir]);
  };

  return (
    <div style={{ fontFamily: "'DM Mono','Fira Code','Courier New',monospace", background: "#0a0a0a", height: "100dvh", color: "#e8e3d8", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Fraunces:ital,wght@0,400;0,700;1,400&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
        html, body { height: 100%; overflow: hidden; overscroll-behavior: none; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }

        .chk { display: none; }
        .chk-label {
          display: inline-flex; align-items: center; gap: 12px;
          cursor: pointer; padding: 14px 16px;
          border: 1px solid #1e1e1e; border-radius: 10px;
          transition: background 0.12s, border-color 0.12s;
          font-size: 15px; width: 100%; background: #111;
          -webkit-user-select: none; user-select: none;
        }
        .chk-label:active { opacity: 0.8; }
        .chk:checked + .chk-label { background: #c8ff00; color: #0a0a0a; border-color: #c8ff00; font-weight: 500; }
        .chk-box { width: 20px; height: 20px; border: 1.5px solid #333; border-radius: 5px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
        .chk:checked + .chk-label .chk-box { background: #0a0a0a; border-color: #0a0a0a; }

        input[type=number], input[type=text], textarea, select {
          background: #111; border: 1px solid #1e1e1e; color: #e8e3d8;
          border-radius: 10px; padding: 13px 14px;
          font-family: inherit; font-size: 15px; width: 100%;
          outline: none; transition: border-color 0.12s;
          -moz-appearance: textfield; -webkit-appearance: none; appearance: none;
        }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; }
        input:focus, textarea:focus, select:focus { border-color: #c8ff00; }
        select option { background: #111; }
        textarea { resize: none; }

        .tag { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; background: #1a1a1a; border: 1px solid #2a2a2a; color: #666; }
        .tag.lime { background: #c8ff0012; border-color: #c8ff0035; color: #c8ff00; }

        .supp-chk { display: none; }
        .supp-label { padding: 12px 10px; border: 1px solid #1e1e1e; border-radius: 10px; font-size: 12px; cursor: pointer; transition: all 0.12s; background: #111; display: block; text-align: center; -webkit-user-select: none; user-select: none; }
        .supp-label:active { opacity: 0.7; }
        .supp-chk:checked + .supp-label { background: #152000; border-color: #c8ff0050; color: #c8ff00; }

        .bottom-nav {
          display: flex; background: #0c0c0c; border-top: 1px solid #1a1a1a;
          padding: 10px 0; padding-bottom: max(10px, env(safe-area-inset-bottom));
          flex-shrink: 0;
        }
        .nav-btn { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 4px; cursor: pointer; border: none; background: none; color: #444; font-family: inherit; font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; transition: color 0.12s; }
        .nav-btn.active { color: #c8ff00; }
        .nav-icon { font-size: 22px; line-height: 1.2; }

        .sheet-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 50; backdrop-filter: blur(2px); }
        .sheet { position: fixed; bottom: 0; left: 0; right: 0; background: #111; border-top: 1px solid #222; border-radius: 20px 20px 0 0; z-index: 51; max-height: 75vh; display: flex; flex-direction: column; padding-bottom: max(16px, env(safe-area-inset-bottom)); transition: transform 0.32s cubic-bezier(0.32,0.72,0,1); transform: translateY(100%); }
        .sheet.open { transform: translateY(0); }
        .sheet-handle { width: 40px; height: 4px; background: #2a2a2a; border-radius: 2px; margin: 14px auto 10px; flex-shrink: 0; }
        .sheet-body { overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 16px 16px; }

        .day-pill { border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; border: 1px solid #1a1a1a; transition: all 0.1s; font-family: inherit; padding: 6px 4px; position: relative; -webkit-user-select: none; }
        .day-pill:active { opacity: 0.7; }

        .section-label { font-size: 10px; letter-spacing: 0.14em; color: #3a3a3a; text-transform: uppercase; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #161616; }
        .field-label { font-size: 11px; color: #4a4a4a; margin-bottom: 6px; letter-spacing: 0.04em; }
        .field-label.hi { color: #c8ff00; }

        @media (min-width: 768px) {
          .mobile-only { display: none !important; }
          .desktop-only { display: flex !important; }
        }
        @media (max-width: 767px) {
          .desktop-only { display: none !important; }
        }
      `}</style>

      {/* ─── DESKTOP ─── */}
      <div className="desktop-only" style={{ display: "none", flexDirection: "column", height: "100dvh" }}>
        <div style={{ borderBottom: "1px solid #1a1a1a", padding: "14px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
          <div>
            <span style={{ fontFamily: "Fraunces,serif", fontSize: 20, fontWeight: 700 }}>THE CUT <span style={{ color: "#c8ff00" }}>↓</span></span>
            <span style={{ fontSize: 10, color: "#333", marginLeft: 12, letterSpacing: "0.1em" }}>APR 20 — AUG 20 · {ALL_DATES.length} DAYS</span>
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            {[["STREAK", streak, !!streak], ["WK GYM", `${weekGymDays}/5`, weekGymDays >= 5], ["WEIGHT", lastWeightVal ? `${lastWeightVal}kg` : "—", false]].map(([l, v, hi]) => (
              <div key={l} style={{ textAlign: "right" }}>
                <div style={{ fontSize: 16, fontFamily: "Fraunces,serif", color: hi ? "#c8ff00" : "#e8e3d8" }}>{v}</div>
                <div style={{ fontSize: 9, color: "#444", letterSpacing: "0.08em" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding: "8px 24px", borderBottom: "1px solid #1a1a1a", display: "flex", gap: 8, flexShrink: 0 }}>
          {["day", "overview"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{ padding: "5px 16px", background: view === v ? "#c8ff0010" : "none", border: `1px solid ${view === v ? "#c8ff00" : "#222"}`, color: view === v ? "#c8ff00" : "#555", cursor: "pointer", fontFamily: "inherit", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", borderRadius: 3, transition: "all 0.12s" }}>
              {v}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          <div style={{ width: 190, borderRight: "1px solid #1a1a1a", overflowY: "auto", flexShrink: 0 }}>
            {Object.entries(weeks).map(([wk, dates]) => (
              <div key={wk}>
                <div style={{ padding: "5px 14px", fontSize: 9, color: "#333", letterSpacing: "0.1em", background: "#0c0c0c" }}>WEEK {wk}</div>
                {dates.map(d => {
                  const dd = getDay(d); const isSel = d === selectedDate; const isT = d === today;
                  return (
                    <div key={d} onClick={() => { setSelectedDate(d); setView("day"); }}
                      style={{ padding: "7px 14px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", background: isSel ? "#c8ff0010" : "transparent", borderLeft: `2px solid ${isSel ? "#c8ff00" : "transparent"}` }}>
                      <div>
                        <div style={{ fontSize: 11, color: isSel ? "#c8ff00" : isT ? "#aaa" : "#555" }}>{new Date(d).toLocaleDateString("en-US", { weekday: "short" })}{isT ? " ·" : ""}</div>
                        <div style={{ fontSize: 10, color: "#2a2a2a" }}>{new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</div>
                      </div>
                      <div style={{ display: "flex", gap: 2 }}>
                        {dd.cal1500 && <span style={{ color: "#c8ff00", fontSize: 8 }}>C</span>}
                        {dd.steps10k && <span style={{ color: "#c8ff00", fontSize: 8 }}>S</span>}
                        {dd.gym && <span style={{ color: "#c8ff00", fontSize: 8 }}>G</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            {view === "day" ? (
              <div>
                <div style={{ padding: "20px 24px 0", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontFamily: "Fraunces,serif", fontSize: 26, fontWeight: 700 }}>{dow}</div>
                    <div style={{ fontSize: 11, color: "#444", marginTop: 3, letterSpacing: "0.06em" }}>
                      {new Date(selectedDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · Day {dayIdx + 1} · Wk {weekNum}
                      {isWeighIn && <span style={{ color: "#c8ff00", marginLeft: 8 }}>⚖ WEIGH-IN</span>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => navTo(-1)} style={{ background: "#111", border: "1px solid #1e1e1e", color: "#666", padding: "6px 12px", borderRadius: 4, cursor: "pointer", fontFamily: "inherit", fontSize: 11 }}>← Prev</button>
                    <button onClick={() => navTo(1)} style={{ background: "#111", border: "1px solid #1e1e1e", color: "#666", padding: "6px 12px", borderRadius: 4, cursor: "pointer", fontFamily: "inherit", fontSize: 11 }}>Next →</button>
                  </div>
                </div>
                <DayContent date={selectedDate} dayData={dayData} isWeighIn={isWeighIn} weekGymDays={weekGymDays} updateField={updateField} updateSupp={updateSupp} />
              </div>
            ) : (
              <OverviewContent weeks={weeks} getDay={getDay} allDates={ALL_DATES} today={today} selectedDate={selectedDate} onSelect={(d) => { setSelectedDate(d); setView("day"); }} />
            )}
          </div>
        </div>
      </div>

      {/* ─── MOBILE ─── */}
      <div className="mobile-only" style={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
        {/* Header */}
        <div style={{ flexShrink: 0, background: "#0a0a0a", paddingTop: "env(safe-area-inset-top)" }}>
          {/* Stats bar */}
          <div style={{ padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #161616" }}>
            <span style={{ fontFamily: "Fraunces,serif", fontSize: 17, fontWeight: 700 }}>THE CUT <span style={{ color: "#c8ff00" }}>↓</span></span>
            <div style={{ display: "flex", gap: 8 }}>
              {[["🔥", streak, "STREAK"], [`${weekGymDays}/5`, null, "GYM"], [lastWeightVal ? `${lastWeightVal}kg` : "—", null, "WT"]].map(([v, hi, l]) => (
                <div key={l} style={{ background: "#111", border: "1px solid #1a1a1a", borderRadius: 8, padding: "6px 10px", textAlign: "center", minWidth: 44 }}>
                  <div style={{ fontSize: 13, fontFamily: "Fraunces,serif", color: (l === "STREAK" && streak > 0) || (l === "GYM" && weekGymDays >= 5) ? "#c8ff00" : "#e8e3d8" }}>{v}</div>
                  <div style={{ fontSize: 8, color: "#333", letterSpacing: "0.08em" }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
          {/* Date nav */}
          <div style={{ padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={() => navTo(-1)} style={{ background: "#111", border: "1px solid #1e1e1e", color: "#555", padding: "10px 16px", borderRadius: 10, cursor: "pointer", fontFamily: "inherit", fontSize: 20, lineHeight: 1 }}>‹</button>
            <button onClick={() => setShowPicker(true)} style={{ background: "none", border: "none", cursor: "pointer", textAlign: "center", flex: 1, padding: "0 12px" }}>
              <div style={{ fontFamily: "Fraunces,serif", fontSize: 24, fontWeight: 700, lineHeight: 1.1 }}>{dow}</div>
              <div style={{ fontSize: 12, color: "#555", marginTop: 3 }}>
                {new Date(selectedDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · Day {dayIdx + 1}/{ALL_DATES.length}
                {isWeighIn && <span style={{ color: "#c8ff00" }}> · ⚖</span>}
              </div>
            </button>
            <button onClick={() => navTo(1)} style={{ background: "#111", border: "1px solid #1e1e1e", color: "#555", padding: "10px 16px", borderRadius: 10, cursor: "pointer", fontFamily: "inherit", fontSize: 20, lineHeight: 1 }}>›</button>
          </div>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
          {view === "day" && <DayContent date={selectedDate} dayData={dayData} isWeighIn={isWeighIn} weekGymDays={weekGymDays} updateField={updateField} updateSupp={updateSupp} mobile />}
          {view === "overview" && <OverviewContent weeks={weeks} getDay={getDay} allDates={ALL_DATES} today={today} selectedDate={selectedDate} onSelect={(d) => { setSelectedDate(d); setView("day"); }} />}
        </div>

        {/* Bottom Nav */}
        <div className="bottom-nav">
          <button className={`nav-btn ${view === "day" ? "active" : ""}`} onClick={() => setView("day")}>
            <span className="nav-icon">📋</span>TODAY
          </button>
          <button className={`nav-btn ${view === "overview" ? "active" : ""}`} onClick={() => setView("overview")}>
            <span className="nav-icon">📅</span>OVERVIEW
          </button>
          <button className="nav-btn" onClick={() => setShowPicker(true)}>
            <span className="nav-icon">🗓</span>JUMP TO
          </button>
        </div>
      </div>

      {/* Date Picker Sheet */}
      {showPicker && <div className="sheet-backdrop" onClick={() => setShowPicker(false)} />}
      <div className={`sheet ${showPicker ? "open" : ""}`}>
        <div className="sheet-handle" />
        <div style={{ padding: "0 16px 10px", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
          <span style={{ fontSize: 11, color: "#555", letterSpacing: "0.1em" }}>JUMP TO DAY</span>
          <button onClick={() => setShowPicker(false)} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 22, padding: "0 4px", lineHeight: 1 }}>×</button>
        </div>
        <div className="sheet-body">
          {Object.entries(weeks).map(([wk, dates]) => {
            const wkGym = dates.filter(d => getDay(d).gym).length;
            const wkClean = dates.filter(d => { const dd = getDay(d); return dd.cal1500 && dd.steps10k; }).length;
            return (
              <div key={wk} style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 9, color: "#3a3a3a", letterSpacing: "0.12em", marginBottom: 8, display: "flex", gap: 6, alignItems: "center" }}>
                  WK {wk}
                  <span className={`tag ${wkClean > 0 ? "lime" : ""}`}>{wkClean}✓</span>
                  <span className={`tag ${wkGym >= 5 ? "lime" : ""}`}>{wkGym}/5</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5 }}>
                  {dates.map(d => {
                    const dd = getDay(d);
                    const isSel = d === selectedDate;
                    const isT = d === today;
                    const clean = dd.cal1500 && dd.steps10k;
                    return (
                      <div key={d} className="day-pill"
                        onClick={() => { setSelectedDate(d); setShowPicker(false); setView("day"); }}
                        style={{ background: clean && dd.gym ? "#152000" : clean ? "#0c1800" : "#0f0f0f", border: `1px solid ${isSel ? "#c8ff00" : isT ? "#444" : "#181818"}`, color: clean ? "#c8ff00" : "#333" }}>
                        <span style={{ fontSize: 11, fontWeight: isSel ? 600 : 400 }}>{new Date(d).getDate()}</span>
                        <span style={{ fontSize: 8, color: "#2a2a2a" }}>{new Date(d).toLocaleDateString("en-US", { weekday: "short" })[0]}</span>
                        {dd.gym && <span style={{ position: "absolute", top: 2, right: 3, fontSize: 6, color: "#f84" }}>●</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DayContent({ date, dayData, isWeighIn, weekGymDays, updateField, updateSupp, mobile }) {
  const isSunday = new Date(date).getDay() === 0;
  return (
    <div style={{ padding: mobile ? "16px 16px 0" : "20px 24px 0", maxWidth: 680, margin: "0 auto" }}>

      <div style={{ marginBottom: 22 }}>
        <div className="section-label">PRIMARY GOALS</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[["cal1500", "🍽", "≤ 1500 Calories"], ["steps10k", "👟", "10,000+ Steps"], ["gym", "🏋", "Gym Session"]].map(([f, e, l]) => (
            <div key={f}>
              <input type="checkbox" id={`${f}-${date}`} className="chk" checked={!!dayData[f]} onChange={ev => updateField(date, f, ev.target.checked)} />
              <label htmlFor={`${f}-${date}`} className="chk-label">
                <div className="chk-box">{dayData[f] && <span style={{ fontSize: 12 }}>✓</span>}</div>
                {e} {l}
              </label>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 10, padding: "10px 14px", background: "#0f0f0f", borderRadius: 8, border: "1px solid #161616", fontSize: 12, color: "#444", display: "flex", gap: 16 }}>
          <span>Week gym: <b style={{ color: weekGymDays >= 5 ? "#c8ff00" : "#e8e3d8" }}>{weekGymDays}/5</b></span>
          <span style={{ color: "#2a2a2a" }}>{Math.max(0, 5 - weekGymDays)} sessions left</span>
        </div>
      </div>

      <div style={{ marginBottom: 22 }}>
        <div className="section-label">METRICS</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div><div className="field-label">Cals Burnt</div><input type="number" placeholder="kcal" value={dayData.calsOut} onChange={e => updateField(date, "calsOut", e.target.value)} /></div>
          <div><div className="field-label">Protein (g)</div><input type="number" placeholder="160g+" value={dayData.protein} onChange={e => updateField(date, "protein", e.target.value)} /></div>
          {isWeighIn && <div><div className="field-label hi">⚖ Weight (kg)</div><input type="number" placeholder="e.g. 76.4" value={dayData.weight} onChange={e => updateField(date, "weight", e.target.value)} /></div>}
          <div><div className="field-label">Sleep (hrs)</div><input type="number" placeholder="7.5" value={dayData.sleep} onChange={e => updateField(date, "sleep", e.target.value)} /></div>
          <div><div className="field-label">Water (L)</div><input type="number" placeholder="3.5" value={dayData.hydration} onChange={e => updateField(date, "hydration", e.target.value)} /></div>
        </div>
      </div>

      {dayData.gym && (
        <div style={{ marginBottom: 22 }}>
          <div className="section-label">WORKOUT</div>
          <div><div className="field-label">Session Type</div>
            <select value={dayData.workoutType} onChange={e => updateField(date, "workoutType", e.target.value)}>
              <option value="">Select...</option>
              {WORKOUT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div style={{ marginTop: 10 }}><div className="field-label">Performance Notes</div>
            <textarea rows={3} placeholder="PRs, sets/reps, how it felt..." value={dayData.workout} onChange={e => updateField(date, "workout", e.target.value)} />
          </div>
        </div>
      )}

      <div style={{ marginBottom: 22 }}>
        <div className="section-label">SUPPLEMENTS</div>
        <div style={{ fontSize: 10, color: "#333", marginBottom: 8, letterSpacing: "0.06em" }}>DAILY</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {SUPPLEMENTS.map(s => (
            <div key={s}>
              <input type="checkbox" id={`supp-${s}-${date}`} className="supp-chk" checked={!!dayData.supps?.[s]} onChange={e => updateSupp(date, s, e.target.checked)} />
              <label htmlFor={`supp-${s}-${date}`} className="supp-label">{s}</label>
            </div>
          ))}
        </div>
        {isSunday && <>
          <div style={{ fontSize: 10, color: "#333", margin: "12px 0 8px", letterSpacing: "0.06em" }}>WEEKLY (SUNDAY)</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {WEEKLY_SUPPS.map(s => (
              <div key={s}>
                <input type="checkbox" id={`supp-${s}-${date}`} className="supp-chk" checked={!!dayData.supps?.[s]} onChange={e => updateSupp(date, s, e.target.checked)} />
                <label htmlFor={`supp-${s}-${date}`} className="supp-label">💊 {s}</label>
              </div>
            ))}
          </div>
        </>}
      </div>

      <div style={{ marginBottom: 22 }}>
        <div className="section-label">VITALS & STATE</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[["mood", "Mood", MOOD_OPTS], ["energy", "Energy", ENERGY_OPTS], ["hunger", "Hunger", HUNGER_OPTS]].map(([k, l, opts]) => (
            <div key={k}><div className="field-label">{l}</div>
              <select value={dayData[k] || ""} onChange={e => updateField(date, k, e.target.value)}>
                <option value="">—</option>
                {opts.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 22 }}>
        <div className="section-label">WORK & STUDY</div>
        <textarea rows={2} placeholder="CAT prep sessions, work tasks, study hours..." value={dayData.work} onChange={e => updateField(date, "work", e.target.value)} />
      </div>

      <div style={{ marginBottom: 22 }}>
        <div className="section-label">NOTES</div>
        <textarea rows={3} placeholder="Cravings, reflections, wins, social eating..." value={dayData.notes} onChange={e => updateField(date, "notes", e.target.value)} />
      </div>

      {(dayData.calsOut || dayData.protein) && (
        <div style={{ padding: "14px 16px", background: "#0c0c0c", border: "1px solid #161616", borderRadius: 10, marginBottom: 22 }}>
          <div style={{ fontSize: 9, color: "#3a3a3a", marginBottom: 8, letterSpacing: "0.1em" }}>DAY SUMMARY</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 13 }}>
            {dayData.calsOut && <span>Deficit: <b style={{ color: "#c8ff00" }}>{1500 - parseInt(dayData.calsOut || 0)} kcal</b></span>}
            {dayData.protein && <span>Protein: <b style={{ color: parseInt(dayData.protein) >= 160 ? "#c8ff00" : "#e8e3d8" }}>
              {dayData.protein}g {parseInt(dayData.protein) >= 160 ? "✓" : `(${160 - parseInt(dayData.protein)}g short)`}
            </b></span>}
          </div>
        </div>
      )}
      <div style={{ height: 16 }} />
    </div>
  );
}

function OverviewContent({ weeks, getDay, allDates, today, selectedDate, onSelect }) {
  const weighIns = allDates.filter(d => isWeighInDay(d) && getDay(d).weight).map(d => ({ date: d, weight: parseFloat(getDay(d).weight) }));
  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontFamily: "Fraunces,serif", fontSize: 20, marginBottom: 16 }}>4-Month Overview</div>
      {Object.entries(weeks).map(([wk, dates]) => {
        const wkGym = dates.filter(d => getDay(d).gym).length;
        const wkClean = dates.filter(d => { const dd = getDay(d); return dd.cal1500 && dd.steps10k; }).length;
        return (
          <div key={wk} style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 9, color: "#3a3a3a", letterSpacing: "0.12em", marginBottom: 8, display: "flex", gap: 6 }}>
              WK {wk} <span className={`tag ${wkClean > 0 ? "lime" : ""}`}>{wkClean}✓</span><span className={`tag ${wkGym >= 5 ? "lime" : ""}`}>{wkGym}/5</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5 }}>
              {dates.map(d => {
                const dd = getDay(d); const clean = dd.cal1500 && dd.steps10k;
                return (
                  <div key={d} className="day-pill" onClick={() => onSelect(d)}
                    style={{ background: clean && dd.gym ? "#152000" : clean ? "#0c1800" : "#0f0f0f", border: `1px solid ${d === selectedDate ? "#c8ff00" : d === today ? "#444" : "#181818"}`, color: clean ? "#c8ff00" : "#333" }}>
                    <span style={{ fontSize: 11 }}>{new Date(d).getDate()}</span>
                    <span style={{ fontSize: 7, color: "#2a2a2a" }}>{new Date(d).toLocaleDateString("en-US", { weekday: "short" })[0]}</span>
                    {dd.gym && <span style={{ position: "absolute", top: 2, right: 3, fontSize: 6, color: "#f84" }}>●</span>}
                    {isWeighInDay(d) && dd.weight && <span style={{ position: "absolute", bottom: 2, left: 3, fontSize: 6, color: "#4af" }}>W</span>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {weighIns.length >= 2 && (
        <div style={{ marginTop: 20, padding: 14, background: "#0c0c0c", border: "1px solid #161616", borderRadius: 10 }}>
          <div style={{ fontSize: 9, color: "#3a3a3a", letterSpacing: "0.1em", marginBottom: 12 }}>WEIGHT TREND</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 60, borderBottom: "1px solid #161616", overflowX: "auto", paddingBottom: 2 }}>
            {weighIns.map(w => {
              const min = Math.min(...weighIns.map(x => x.weight));
              const max = Math.max(...weighIns.map(x => x.weight));
              const h = max === min ? 30 : ((w.weight - min) / (max - min)) * 45 + 8;
              return (
                <div key={w.date} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, flexShrink: 0 }}>
                  <div style={{ fontSize: 7, color: "#3a3a3a" }}>{w.weight}</div>
                  <div style={{ width: 14, height: h, background: "#c8ff00", borderRadius: "2px 2px 0 0", opacity: 0.85 }} />
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 11, color: "#444", marginTop: 8 }}>
            {weighIns[0].weight}kg → {weighIns[weighIns.length - 1].weight}kg &nbsp;({(weighIns[weighIns.length - 1].weight - weighIns[0].weight).toFixed(1)}kg)
          </div>
        </div>
      )}
      <div style={{ height: 16 }} />
    </div>
  );
}
