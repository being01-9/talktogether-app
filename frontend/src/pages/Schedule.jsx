import React, { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Separator } from "../components/ui/separator";
import { Toaster } from "../components/ui/toaster";
import { Sun, Moon, ChevronLeft, ChevronRight } from "lucide-react";
import TaskTable from "../components/TaskTable";
import HistoryGrid from "../components/HistoryGrid";
import { addTask, getTasksForDate, getWeekStartingMonday, initMockData, setTaskStatus, toDateStr, updateTask, deleteTask as removeTask } from "../mock/mock";

function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? "dark" : "light"));
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("theme", theme);
  }, [theme]);
  return { theme, setTheme };
}

function WeekStrip({ baseDate, selected, onSelect, onPrev, onNext }) {
  const week = useMemo(() => getWeekStartingMonday(baseDate), [baseDate]);
  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">Week of {toDateStr(week[0])}</div>
        <div className="flex gap-2">
          <Button variant="secondary" size="icon" onClick={onPrev}><ChevronLeft className="h-4 w-4" /></Button>
          <Button size="icon" onClick={onNext}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-2">
        {week.map((d) => {
          const ds = toDateStr(d);
          const label = d.toLocaleDateString(undefined, { weekday: "short" });
          return (
            <button
              key={ds}
              onClick={() => onSelect(d)}
              className={`rounded-md border px-3 py-2 text-left hover:shadow transition-colors ${toDateStr(selected) === ds ? "bg-primary text-primary-foreground" : "bg-card"}`}
            >
              <div className="text-xs opacity-70">{label}</div>
              <div className="text-sm font-medium">{d.getDate()}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Schedule() {
  const { theme, setTheme } = useTheme();
  const [baseDate, setBaseDate] = useState(() => {
    const now = new Date();
    // shift back to Monday for the strip base
    const day = now.getDay();
    const diffToMonday = (day + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - diffToMonday);
    return monday;
  });
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    initMockData();
  }, []);

  useEffect(() => {
    getTasksForDate(toDateStr(selectedDate)).then(setTasks);
  }, [selectedDate]);

  const dayStr = useMemo(() => toDateStr(selectedDate), [selectedDate]);

  async function handleAdd(task) {
    const created = await addTask(dayStr, task);
    setTasks((prev) => [...prev, created]);
  }
  async function handleUpdate(id, patch) {
    const updated = await updateTask(dayStr, id, patch);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }
  async function handleDelete(id) {
    await removeTask(dayStr, id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }
  async function handleStatus(id, status) {
    const updated = await setTaskStatus(dayStr, id, status);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Daily Schedule</h1>
            <p className="text-sm text-muted-foreground">Plan the day; track progress in a clean timetable.</p>
          </div>
          <Button variant="outline" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun className="h-4 w-4 mr-2" /> : <Moon className="h-4 w-4 mr-2" />}
            {theme === "dark" ? "Light" : "Dark"} mode
          </Button>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Select a day (Mon–Sun)</CardTitle>
          </CardHeader>
          <CardContent>
            <WeekStrip
              baseDate={baseDate}
              selected={selectedDate}
              onSelect={(d) => setSelectedDate(d)}
              onPrev={() => {
                const prev = new Date(baseDate);
                prev.setDate(baseDate.getDate() - 7);
                setBaseDate(prev);
                setSelectedDate(prev);
              }}
              onNext={() => {
                const next = new Date(baseDate);
                next.setDate(baseDate.getDate() + 7);
                setBaseDate(next);
                setSelectedDate(next);
              }}
            />
            <Separator className="my-4" />
            <TaskTable
              dateStr={dayStr}
              tasks={tasks}
              onAdd={handleAdd}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onStatus={handleStatus}
            />
          </CardContent>
        </Card>

        <HistoryGrid />
      </div>
      <Toaster />
    </div>
  );
}