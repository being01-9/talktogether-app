/* Frontend-only mock data layer using localStorage. No backend calls here. */

const STORAGE_KEY = "schedule_data_v1";

const DEFAULT_COLORS = {
  done: "#22C55E", // green-500
  not_done: "#EF4444", // red-500
  working: "#3B82F6", // blue-500
};

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse storage", e);
    return {};
  }
}

function saveDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function toDateStr(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getStatusColors() {
  return DEFAULT_COLORS;
}

export function initMockData() {
  const db = loadDB();
  if (Object.keys(db).length) return; // already has data
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const d1 = toDateStr(today);
  const d2 = toDateStr(tomorrow);

  db[d1] = [
    {
      id: uid(),
      title: "Deep work block",
      from: { h: 9, m: 0, ampm: "AM" },
      to: { h: 11, m: 0, ampm: "AM" },
      status: "working",
    },
    {
      id: uid(),
      title: "Standup meeting",
      from: { h: 11, m: 30, ampm: "AM" },
      to: { h: 12, m: 0, ampm: "PM" },
      status: "done",
    },
  ];
  db[d2] = [
    {
      id: uid(),
      title: "Workout",
      from: { h: 6, m: 30, ampm: "AM" },
      to: { h: 7, m: 15, ampm: "AM" },
      status: "not_done",
    },
  ];
  saveDB(db);
}

export function getTasksForDate(dateStr) {
  const db = loadDB();
  return new Promise((resolve) => setTimeout(() => resolve(db[dateStr] || []), 120));
}

export function addTask(dateStr, task) {
  const db = loadDB();
  const list = db[dateStr] || [];
  const newTask = { ...task, id: uid() };
  db[dateStr] = [...list, newTask];
  saveDB(db);
  return new Promise((resolve) => setTimeout(() => resolve(newTask), 120));
}

export function updateTask(dateStr, id, patch) {
  const db = loadDB();
  const list = db[dateStr] || [];
  const idx = list.findIndex((t) => t.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...patch };
    db[dateStr] = list;
    saveDB(db);
  }
  return new Promise((resolve) => setTimeout(() => resolve(list[idx] || null), 120));
}

export function deleteTask(dateStr, id) {
  const db = loadDB();
  const list = db[dateStr] || [];
  db[dateStr] = list.filter((t) => t.id !== id);
  saveDB(db);
  return new Promise((resolve) => setTimeout(() => resolve(true), 120));
}

export function setTaskStatus(dateStr, id, status) {
  return updateTask(dateStr, id, { status });
}

export function getWeekStartingMonday(anyDate) {
  const d = new Date(anyDate);
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const diffToMonday = (day + 6) % 7; // converts to 0 for Mon
  const monday = new Date(d);
  monday.setDate(d.getDate() - diffToMonday);
  return Array.from({ length: 7 }, (_, i) => {
    const nd = new Date(monday);
    nd.setDate(monday.getDate() + i);
    return nd;
  });
}

export function getMonthSummary(year, monthIndex0) {
  // returns map of dateStr -> tasks
  const db = loadDB();
  const res = {};
  const d = new Date(year, monthIndex0 + 1, 0); // last day of month
  const last = d.getDate();
  for (let i = 1; i <= last; i++) {
    const dateStr = toDateStr(new Date(year, monthIndex0, i));
    res[dateStr] = db[dateStr] || [];
  }
  return new Promise((resolve) => setTimeout(() => resolve(res), 120));
}

export function format12h({ h, m, ampm }) {
  const hh = String(h).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  return `${hh}:${mm} ${ampm}`;
}

export function parseTimeSafe(str) {
  // Not used by UI pickers; helper for future
  try {
    const [time, ampmRaw] = str.split(" ");
    const [hh, mm] = time.split(":");
    const h = Math.max(1, Math.min(12, parseInt(hh, 10)));
    const m = Math.max(0, Math.min(59, parseInt(mm, 10)));
    const ampm = (ampmRaw || "AM").toUpperCase() === "PM" ? "PM" : "AM";
    return { h, m, ampm };
  } catch (e) {
    return { h: 9, m: 0, ampm: "AM" };
  }
}

export function colorsForStatus(status) {
  const map = getStatusColors();
  return map[status] || "#64748B"; // slate-500 fallback
}