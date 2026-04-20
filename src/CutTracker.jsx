import { useState, useEffect } from "react";

const START_DATE = new Date("2026-04-20");
const END_DATE = new Date("2026-08-20");

function formatDate(d) {
  return d.toISOString().split("T")[0];
}

function getDayIndex(dateStr) {
  const d = new Date(dateStr);
  return Math.floor((d - START_DATE) / 86400000);
}

function getWeekNumber(dateStr) {
  return Math.floor(getDayIndex(dateStr) / 7) + 1;
}

function isWeighInDay(dateStr) {
  const idx = getDayIndex(dateStr);
  return idx % 3 === 0;
}

function getAllDates() {
  const dates = [];
  let d = new Date(START_DATE);
  while (d <= END_DATE) {
    dates.push(formatDate(d));
    d = new Date(d.getTime() + 86400000);
  }
  return dates;
}

const SUPPLEMENTS = ["Vitamin C", "Magnesium", "Collagen", "Creatine"];
const WEEKLY_SUPPS = ["Vitamin D3"];

const BONUS_FIELDS = [
  { key: "mood", label: "Mood", type: "select", options: ["😤 Locked in", "😐 Neutral", "😩 Off day", "🔥 Peak"] },
  { key: "hunger", label: "Hunger Level", type: "select", options: ["Low", "Moderate", "High", "Ravenous"] },
  { key: "energy", label: "Energy", type: "select", options: ["High", "Medium", "Low", "Crashed"] },
  { key: "hydration", label: "Water (L)", type: "number" },
];

const WORKOUT_TYPES = ["Push", "Pull", "Legs", "Full Body", "Cardio", "Rest"];

const defaultDay = () => ({
  cal1500: false,
  steps10k: false,
  gym: false,
  calsOut: "",
  weight: "",
  protein: "",
  workout: "",
  workoutType: "",
  sleep: "",
  supps: {},
  notes: "",
  work: "",
  mood: "",
  hunger: "",
  energy: "",
  hydration: "",
});

export default function CutTracker() {
  const allDates = getAllDates();
  const today = formatDate(new Date());
  const [selectedDate, setSelectedDate] = useState(
    allDates.includes(today) ? today : allDates[0]
  );
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem("cut_tracker_v1");
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });
  const [view, setView] = useState("day"); // day | overview
  const [expandedWeeks, setExpandedWeeks] = useState({});

  useEffect(() => {
    try { localStorage.setItem("cut_tracker_v1", JSON.stringify(data)); } catch {}
  }, [data]);

  const getDay = (date) => data[date] || defaultDay();

  const updateField = (date, field, value) => {
    setData(prev => ({
      ...prev,
      [date]: { ...defaultDay(), ...(prev[date] || {}), [field]: value }
    }));
  };

  const updateSupp = (date, supp, val) => {
    const cur = getDay(date).supps || {};
    setData(prev => ({
      ...prev,
      [date]: { ...defaultDay(), ...(prev[date] || {}), supps: { ...cur, [supp]: val } }
    }));
  };

  const dayData = getDay(selectedDate);
  const dayIdx = getDayIndex(selectedDate);
  const weekNum = getWeekNumber(selectedDate);
  const isWeighIn = isWeighInDay(selectedDate);
  const dow = new Date(selectedDate).toLocaleDateString("en-US", { weekday: "long" });

  // Stats
  const totalDays = allDates.length;
  const completedDays = allDates.filter(d => {
    const dd = getDay(d);
    return dd.cal1500 && dd.steps10k;
  }).length;
  const gymDays = allDates.filter(d => getDay(d).gym).length;

  // Week gym count
  const weekDates = allDates.filter(d => getWeekNumber(d) === weekNum);
  const weekGymDays = weekDates.filter(d => getDay(d).gym).length;

  // Last weight
  const lastWeight = [...allDates].reverse().find(d => getDay(d).weight);
  const lastWeightVal = lastWeight ? getDay(lastWeight).weight : null;

  const streak = (() => {
    let s = 0;
    const idx = allDates.indexOf(today);
    for (let i = idx; i >= 0; i--) {
      const dd = getDay(allDates[i]);
      if (dd.cal1500 && dd.steps10k) s++;
      else break;
    }
    return s;
  })();

  // Group dates by week
  const weeks = {};
  allDates.forEach(d => {
    const w = getWeekNumber(d);
    if (!weeks[w]) weeks[w] = [];
    weeks[w].push(d);
  });

  return (
    <div style={{
      fontFamily: "'DM Mono', 'Fira Code', 'Courier New', monospace",
      background: "#0a0a0a",
      minHeight: "100vh",
      color: "#e8e3d8",
      padding: "0",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Fraunces:ital,wght@0,400;0,700;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        .chk { display: none; }
        .chk-label {
          display: inline-flex; align-items: center; gap: 10px;
          cursor: pointer; padding: 10px 16px;
          border: 1px solid #222; border-radius: 4px;
          transition: all 0.15s; font-size: 13px; width: 100%;
          background: #111;
        }
        .chk-label:hover { border-color: #c8ff00; }
        .chk:checked + .chk-label {
          background: #c8ff00; color: #0a0a0a;
          border-color: #c8ff00; font-weight: 500;
        }
        .chk-box {
          width: 16px; height: 16px; border: 1.5px solid #444;
          border-radius: 3px; flex-shrink: 0; display: flex;
          align-items: center; justify-content: center;
        }
        .chk:checked + .chk-label .chk-box {
          background: #0a0a0a; border-color: #0a0a0a;
        }
        input[type=number], input[type=text], textarea, select {
          background: #111; border: 1px solid #222; color: #e8e3d8;
          border-radius: 4px; padding: 8px 12px;
          font-family: inherit; font-size: 13px; width: 100%;
          outline: none; transition: border-color 0.15s;
          -moz-appearance: textfield;
        }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; }
        input:focus, textarea:focus, select:focus { border-color: #c8ff00; }
        select option { background: #111; }
        .tag {
          display: inline-block; padding: 2px 8px; border-radius: 2px;
          font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
          background: #1a1a1a; border: 1px solid #2a2a2a; color: #888;
        }
        .tag.lime { background: #c8ff0015; border-color: #c8ff0040; color: #c8ff00; }
        .tab-btn {
          padding: 8px 20px; background: none; border: 1px solid #222;
          color: #666; cursor: pointer; font-family: inherit; font-size: 12px;
          letter-spacing: 0.1em; text-transform: uppercase; border-radius: 3px;
          transition: all 0.15s;
        }
        .tab-btn.active { border-color: #c8ff00; color: #c8ff00; background: #c8ff0010; }
        .tab-btn:hover:not(.active) { border-color: #444; color: #aaa; }
        .nav-btn {
          background: #111; border: 1px solid #222; color: #888;
          padding: 6px 12px; cursor: pointer; font-family: inherit;
          font-size: 12px; border-radius: 3px; transition: all 0.15s;
        }
        .nav-btn:hover { border-color: #c8ff00; color: #c8ff00; }
        .week-toggle {
          background: none; border: none; cursor: pointer; font-family: inherit;
          color: #666; font-size: 11px; text-transform: uppercase;
          letter-spacing: 0.1em; padding: 4px 0;
        }
        .day-dot {
          width: 28px; height: 28px; border-radius: 3px;
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; cursor: pointer; border: 1px solid #1a1a1a;
          transition: all 0.1s; font-family: inherit;
        }
        .supp-chk { display: none; }
        .supp-label {
          padding: 6px 10px; border: 1px solid #1d1d1d; border-radius: 3px;
          font-size: 11px; cursor: pointer; transition: all 0.15s;
          background: #111; letter-spacing: 0.05em;
        }
        .supp-label:hover { border-color: #444; }
        .supp-chk:checked + .supp-label {
          background: #1a2a00; border-color: #c8ff0060; color: #c8ff00;
        }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #1a1a1a", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>
            THE CUT <span style={{ color: "#c8ff00" }}>↓</span>
          </div>
          <div style={{ fontSize: 11, color: "#444", letterSpacing: "0.1em", marginTop: 2 }}>
            APR 20 — AUG 20, 2026 · {totalDays} DAYS
          </div>
        </div>
        <div style={{ display: "flex", gap: 24, textAlign: "right" }}>
          <div>
            <div style={{ fontSize: 20, fontFamily: "Fraunces, serif", color: "#c8ff00" }}>{streak}</div>
            <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.08em" }}>STREAK</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontFamily: "Fraunces, serif" }}>{completedDays}</div>
            <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.08em" }}>CLEAN DAYS</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontFamily: "Fraunces, serif" }}>{lastWeightVal ? `${lastWeightVal}kg` : "—"}</div>
            <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.08em" }}>LAST WEIGHT</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontFamily: "Fraunces, serif", color: weekGymDays >= 5 ? "#c8ff00" : "#e8e3d8" }}>{weekGymDays}/5</div>
            <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.08em" }}>WK GYM</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ padding: "12px 24px", borderBottom: "1px solid #1a1a1a", display: "flex", gap: 8 }}>
        <button className={`tab-btn ${view === "day" ? "active" : ""}`} onClick={() => setView("day")}>Day View</button>
        <button className={`tab-btn ${view === "overview" ? "active" : ""}`} onClick={() => setView("overview")}>Calendar</button>
      </div>

      <div style={{ display: "flex", height: "calc(100vh - 120px)" }}>

        {/* Sidebar — date nav */}
        <div style={{ width: 220, borderRight: "1px solid #1a1a1a", overflowY: "auto", padding: "16px 0", flexShrink: 0 }}>
          {Object.entries(weeks).map(([wk, dates]) => {
            const isExpanded = expandedWeeks[wk] !== false;
            const wkGym = dates.filter(d => getDay(d).gym).length;
            const wkClean = dates.filter(d => { const dd = getDay(d); return dd.cal1500 && dd.steps10k; }).length;
            return (
              <div key={wk}>
                <div style={{ padding: "6px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <button className="week-toggle" onClick={() => setExpandedWeeks(p => ({ ...p, [wk]: !isExpanded }))}>
                    {isExpanded ? "▾" : "▸"} WK {wk}
                  </button>
                  <div style={{ display: "flex", gap: 6 }}>
                    <span className={`tag ${wkClean > 0 ? "lime" : ""}`}>{wkClean}✓</span>
                    <span className={`tag ${wkGym >= 5 ? "lime" : ""}`}>{wkGym}gym</span>
                  </div>
                </div>
                {isExpanded && dates.map(d => {
                  const dd = getDay(d);
                  const isToday = d === today;
                  const isSel = d === selectedDate;
                  const allGreen = dd.cal1500 && dd.steps10k;
                  const dateObj = new Date(d);
                  const dayLabel = dateObj.toLocaleDateString("en-US", { weekday: "short" });
                  const dateLabel = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                  return (
                    <div
                      key={d}
                      onClick={() => { setSelectedDate(d); setView("day"); }}
                      style={{
                        padding: "7px 16px", cursor: "pointer", display: "flex",
                        justifyContent: "space-between", alignItems: "center",
                        background: isSel ? "#c8ff0012" : "transparent",
                        borderLeft: isSel ? "2px solid #c8ff00" : "2px solid transparent",
                        transition: "all 0.1s",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 12, color: isSel ? "#c8ff00" : isToday ? "#aaa" : "#666" }}>
                          {dayLabel} {isToday && <span style={{ color: "#c8ff00" }}>·</span>}
                        </div>
                        <div style={{ fontSize: 11, color: "#333" }}>{dateLabel}</div>
                      </div>
                      <div style={{ display: "flex", gap: 3 }}>
                        {dd.cal1500 && <span style={{ color: "#c8ff00", fontSize: 10 }}>C</span>}
                        {dd.steps10k && <span style={{ color: "#c8ff00", fontSize: 10 }}>S</span>}
                        {dd.gym && <span style={{ color: "#c8ff00", fontSize: 10 }}>G</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Main content */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {view === "day" && (
            <div style={{ maxWidth: 720, margin: "0 auto", padding: "24px" }}>
              {/* Date header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                <div>
                  <div style={{ fontFamily: "Fraunces, serif", fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em" }}>
                    {dow}
                  </div>
                  <div style={{ fontSize: 12, color: "#444", marginTop: 4, letterSpacing: "0.08em" }}>
                    {new Date(selectedDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                    {" · "} DAY {dayIdx + 1} OF {totalDays} · WK {weekNum}
                    {isWeighIn && <span style={{ marginLeft: 8, color: "#c8ff00" }}>⚖ WEIGH-IN DAY</span>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="nav-btn" onClick={() => {
                    const i = allDates.indexOf(selectedDate);
                    if (i > 0) setSelectedDate(allDates[i - 1]);
                  }}>← Prev</button>
                  <button className="nav-btn" onClick={() => {
                    const i = allDates.indexOf(selectedDate);
                    if (i < allDates.length - 1) setSelectedDate(allDates[i + 1]);
                  }}>Next →</button>
                </div>
              </div>

              {/* PRIMARY: Big 3 */}
              <Section label="PRIMARY GOALS">
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { field: "cal1500", emoji: "🍽", label: "≤ 1500 Calories Eaten" },
                    { field: "steps10k", emoji: "👟", label: "10,000+ Steps" },
                    { field: "gym", emoji: "🏋", label: "Gym Session" },
                  ].map(({ field, emoji, label }) => (
                    <div key={field}>
                      <input
                        type="checkbox" id={`${field}-${selectedDate}`}
                        className="chk"
                        checked={!!dayData[field]}
                        onChange={e => updateField(selectedDate, field, e.target.checked)}
                      />
                      <label htmlFor={`${field}-${selectedDate}`} className="chk-label">
                        <div className="chk-box">
                          {dayData[field] && <span style={{ fontSize: 10 }}>✓</span>}
                        </div>
                        {emoji} {label}
                      </label>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 12, padding: "10px 14px", background: "#111", borderRadius: 4, border: "1px solid #1a1a1a", fontSize: 12, color: "#555", display: "flex", gap: 16 }}>
                  <span>Week gym: <b style={{ color: weekGymDays >= 5 ? "#c8ff00" : "#e8e3d8" }}>{weekGymDays}/5</b></span>
                  <span>Remaining: <b style={{ color: "#aaa" }}>{Math.max(0, 5 - weekGymDays)}</b> this week</span>
                </div>
              </Section>

              {/* METRICS */}
              <Section label="METRICS">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <Field label="Calories Out (burnt)">
                    <input type="number" placeholder="e.g. 600 kcal"
                      value={dayData.calsOut}
                      onChange={e => updateField(selectedDate, "calsOut", e.target.value)} />
                  </Field>
                  <Field label="Protein (g)">
                    <input type="number" placeholder="target: 160g+"
                      value={dayData.protein}
                      onChange={e => updateField(selectedDate, "protein", e.target.value)} />
                  </Field>
                  {isWeighIn && (
                    <Field label="⚖ Weigh-in (kg)" highlight>
                      <input type="number" placeholder="e.g. 76.4"
                        value={dayData.weight}
                        onChange={e => updateField(selectedDate, "weight", e.target.value)} />
                    </Field>
                  )}
                  <Field label="Sleep (hrs)">
                    <input type="number" placeholder="e.g. 7.5"
                      value={dayData.sleep}
                      onChange={e => updateField(selectedDate, "sleep", e.target.value)} />
                  </Field>
                  <Field label="Water (L)">
                    <input type="number" placeholder="e.g. 3.5"
                      value={dayData.hydration}
                      onChange={e => updateField(selectedDate, "hydration", e.target.value)} />
                  </Field>
                </div>
              </Section>

              {/* WORKOUT */}
              {dayData.gym && (
                <Section label="WORKOUT LOG">
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <Field label="Session Type">
                      <select value={dayData.workoutType} onChange={e => updateField(selectedDate, "workoutType", e.target.value)}>
                        <option value="">Select...</option>
                        {WORKOUT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <Field label="Performance Notes">
                      <textarea rows={3} placeholder="PRs, sets/reps, how it felt, what to improve..."
                        value={dayData.workout}
                        onChange={e => updateField(selectedDate, "workout", e.target.value)}
                        style={{ resize: "vertical" }} />
                    </Field>
                  </div>
                </Section>
              )}

              {/* SUPPLEMENTS */}
              <Section label="SUPPLEMENTS">
                <div style={{ marginBottom: 8, fontSize: 11, color: "#444", letterSpacing: "0.06em" }}>DAILY</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {SUPPLEMENTS.map(s => (
                    <div key={s}>
                      <input type="checkbox" id={`supp-${s}-${selectedDate}`} className="supp-chk"
                        checked={!!dayData.supps?.[s]}
                        onChange={e => updateSupp(selectedDate, s, e.target.checked)} />
                      <label htmlFor={`supp-${s}-${selectedDate}`} className="supp-label">{s}</label>
                    </div>
                  ))}
                </div>
                {new Date(selectedDate).getDay() === 0 && (
                  <>
                    <div style={{ marginTop: 12, marginBottom: 8, fontSize: 11, color: "#444", letterSpacing: "0.06em" }}>WEEKLY (SUNDAY)</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      {WEEKLY_SUPPS.map(s => (
                        <div key={s}>
                          <input type="checkbox" id={`supp-${s}-${selectedDate}`} className="supp-chk"
                            checked={!!dayData.supps?.[s]}
                            onChange={e => updateSupp(selectedDate, s, e.target.checked)} />
                          <label htmlFor={`supp-${s}-${selectedDate}`} className="supp-label">💊 {s}</label>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </Section>

              {/* VITALS / BONUS */}
              <Section label="VITALS & STATE">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {BONUS_FIELDS.filter(f => f.type === "select").map(f => (
                    <Field key={f.key} label={f.label}>
                      <select value={dayData[f.key] || ""}
                        onChange={e => updateField(selectedDate, f.key, e.target.value)}>
                        <option value="">Select...</option>
                        {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </Field>
                  ))}
                </div>
              </Section>

              {/* WORK & STUDY */}
              <Section label="WORK & STUDY">
                <Field label="Sessions Completed (CAT prep, work, etc.)">
                  <textarea rows={2} placeholder="e.g. 2hr QA practice, 1hr DILR sets, completed sprint task X..."
                    value={dayData.work}
                    onChange={e => updateField(selectedDate, "work", e.target.value)}
                    style={{ resize: "vertical" }} />
                </Field>
              </Section>

              {/* NOTES */}
              <Section label="DAILY NOTES">
                <textarea rows={3} placeholder="Anything else — cravings, social eating, energy crashes, wins, reflections..."
                  value={dayData.notes}
                  onChange={e => updateField(selectedDate, "notes", e.target.value)}
                  style={{ resize: "vertical", width: "100%" }} />
              </Section>

              {/* Net cal */}
              {(dayData.calsOut || dayData.protein) && (
                <div style={{ marginTop: 16, padding: "12px 16px", background: "#0f0f0f", border: "1px solid #1a1a1a", borderRadius: 4 }}>
                  <div style={{ fontSize: 11, color: "#444", marginBottom: 8, letterSpacing: "0.08em" }}>DAY SUMMARY</div>
                  <div style={{ display: "flex", gap: 24, fontSize: 13 }}>
                    {dayData.calsOut && (
                      <span>Net cals: <b style={{ color: "#c8ff00" }}>
                        {1500 - parseInt(dayData.calsOut || 0)} kcal deficit
                      </b></span>
                    )}
                    {dayData.protein && (
                      <span>Protein: <b style={{ color: parseInt(dayData.protein) >= 160 ? "#c8ff00" : "#e8e3d8" }}>
                        {dayData.protein}g {parseInt(dayData.protein) >= 160 ? "✓" : `(${160 - parseInt(dayData.protein)}g short)`}
                      </b></span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {view === "overview" && (
            <div style={{ padding: "24px" }}>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 24, marginBottom: 20 }}>
                4-Month Overview
              </div>
              <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
                {[
                  { label: "C", color: "#c8ff00", desc: "Cals" },
                  { label: "S", color: "#4af", desc: "Steps" },
                  { label: "G", color: "#f84", desc: "Gym" },
                  { label: "W", color: "#c8ff00", desc: "Weigh-in" },
                ].map(i => (
                  <div key={i.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#666" }}>
                    <span style={{ background: i.color, color: "#000", padding: "1px 6px", borderRadius: 2, fontSize: 10, fontWeight: 600 }}>{i.label}</span>
                    {i.desc}
                  </div>
                ))}
              </div>
              {Object.entries(weeks).map(([wk, dates]) => {
                const wkGym = dates.filter(d => getDay(d).gym).length;
                const wkClean = dates.filter(d => { const dd = getDay(d); return dd.cal1500 && dd.steps10k; }).length;
                return (
                  <div key={wk} style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, color: "#444", letterSpacing: "0.1em", marginBottom: 8, display: "flex", gap: 12 }}>
                      WEEK {wk}
                      <span className={`tag ${wkClean > 0 ? "lime" : ""}`}>{wkClean} clean</span>
                      <span className={`tag ${wkGym >= 5 ? "lime" : ""}`}>{wkGym}/5 gym</span>
                    </div>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                      {dates.map(d => {
                        const dd = getDay(d);
                        const isToday = d === today;
                        const isSel = d === selectedDate;
                        const allPrimary = dd.cal1500 && dd.steps10k;
                        const dateObj = new Date(d);
                        return (
                          <div key={d}
                            onClick={() => { setSelectedDate(d); setView("day"); }}
                            className="day-dot"
                            style={{
                              background: allPrimary && dd.gym ? "#1a2a00" : allPrimary ? "#0a1a00" : "#111",
                              border: isSel ? "1px solid #c8ff00" : isToday ? "1px solid #555" : "1px solid #1a1a1a",
                              color: allPrimary ? "#c8ff00" : "#444",
                              position: "relative",
                            }}
                          >
                            <span style={{ fontSize: 9 }}>{dateObj.getDate()}</span>
                            {dd.gym && <span style={{ position: "absolute", top: 1, right: 2, fontSize: 7, color: "#f84" }}>●</span>}
                            {isWeighInDay(d) && dd.weight && <span style={{ position: "absolute", bottom: 1, left: 2, fontSize: 7, color: "#4af" }}>W</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Weight trend */}
              {(() => {
                const weighIns = allDates.filter(d => isWeighInDay(d) && getDay(d).weight)
                  .map(d => ({ date: d, weight: parseFloat(getDay(d).weight) }));
                if (weighIns.length < 2) return null;
                return (
                  <div style={{ marginTop: 32 }}>
                    <div style={{ fontSize: 11, color: "#444", letterSpacing: "0.1em", marginBottom: 16 }}>WEIGHT TREND</div>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 80, borderBottom: "1px solid #1a1a1a" }}>
                      {weighIns.map((w, i) => {
                        const min = Math.min(...weighIns.map(x => x.weight));
                        const max = Math.max(...weighIns.map(x => x.weight));
                        const h = max === min ? 40 : ((w.weight - min) / (max - min)) * 60 + 10;
                        return (
                          <div key={w.date} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                            <div style={{ fontSize: 9, color: "#444" }}>{w.weight}</div>
                            <div style={{ width: 20, height: h, background: "#c8ff00", borderRadius: "2px 2px 0 0", opacity: 0.8 }} />
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ fontSize: 11, color: "#555", marginTop: 8 }}>
                      {weighIns.length} check-ins · {weighIns[0].weight}kg → {weighIns[weighIns.length - 1].weight}kg
                      {" ("}{(weighIns[weighIns.length - 1].weight - weighIns[0].weight).toFixed(1)}kg{")"}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 10, letterSpacing: "0.14em", color: "#444", textTransform: "uppercase", marginBottom: 10, paddingBottom: 6, borderBottom: "1px solid #1a1a1a" }}>
        {label}
      </div>
      {children}
    </div>
  );
}

function Field({ label, children, highlight }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: highlight ? "#c8ff00" : "#555", marginBottom: 6, letterSpacing: "0.05em" }}>{label}</div>
      {children}
    </div>
  );
}
