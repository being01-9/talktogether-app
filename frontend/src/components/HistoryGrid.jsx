import React, { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from "../components/ui/drawer";
import { Separator } from "../components/ui/separator";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { colorsForStatus, format12h, getMonthSummary } from "../mock/mock";

function useMonth(yearInit, monthInit) {
  const [year, setYear] = useState(yearInit);
  const [month, setMonth] = useState(monthInit);

  function prev() {
    const m = month - 1;
    if (m < 0) {
      setMonth(11);
      setYear(year - 1);
    } else setMonth(m);
  }

  function next() {
    const m = month + 1;
    if (m > 11) {
      setMonth(0);
      setYear(year + 1);
    } else setMonth(m);
  }

  return { year, month, prev, next };
}

function startMondayIndex(year, month) {
  const first = new Date(year, month, 1);
  const day = first.getDay(); // 0 Sun .. 6 Sat
  return (day + 6) % 7; // 0 if Monday
}

export default function HistoryGrid() {
  const now = new Date();
  const { year, month, prev, next } = useMonth(now.getFullYear(), now.getMonth());
  const [summary, setSummary] = useState({});
  const [open, setOpen] = useState(false);
  const [detailDate, setDetailDate] = useState(null);

  useEffect(() => {
    getMonthSummary(year, month).then(setSummary);
  }, [year, month]);

  const daysInMonth = useMemo(() => new Date(year, month + 1, 0).getDate(), [year, month]);
  const blanks = useMemo(() => Array.from({ length: startMondayIndex(year, month) }, () => null), [year, month]);

  const title = useMemo(() => new Date(year, month, 1).toLocaleString(undefined, { month: "long", year: "numeric" }), [year, month]);

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold">History</h3>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="icon" onClick={prev}><ChevronLeft className="h-4 w-4" /></Button>
          <div className="min-w-[160px] text-center text-sm text-muted-foreground">{title}</div>
          <Button size="icon" onClick={next}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="text-xs text-muted-foreground">{d}</div>
        ))}
        {blanks.map((_, i) => (
          <div key={`b-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
          const tasks = summary[dateStr] || [];
          return (
            <button
              key={dateStr}
              data-testid={`history-cell-${dateStr}`}
              onClick={() => { setDetailDate(dateStr); setOpen(true); }}
              className="group text-left border rounded-lg p-2 hover:shadow-sm transition-colors bg-card"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">{dayNum}</div>
                <div className="flex gap-1">
                  {tasks.slice(0, 3).map((t) => (
                    <span key={t.id} className="h-2 w-2 rounded-full" style={{ backgroundColor: colorsForStatus(t.status) }} />
                  ))}
                </div>
              </div>
              <div className="mt-1 text-xs text-muted-foreground line-clamp-2">
                {tasks.length === 0 ? (
                  <span className="opacity-70">No tasks</span>
                ) : (
                  tasks.slice(0, 2).map((t) => (
                    <div key={t.id} className="truncate">• {t.title}</div>
                  ))
                )}
              </div>
            </button>
          );
        })}
      </div>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="sm:max-w-[560px] ml-auto mr-0">
          <DrawerHeader>
            <DrawerTitle>Tasks on {detailDate}</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-6 space-y-3">
            {(summary[detailDate] || []).length === 0 ? (
              <div className="text-sm text-muted-foreground">No tasks logged.</div>
            ) : (
              (summary[detailDate] || []).map((t) => (
                <div key={t.id} className="border rounded-md p-3 bg-card">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{t.title}</div>
                    <div className="text-xs" style={{ color: colorsForStatus(t.status) }}>{t.status.replace("_", " ")}</div>
                  </div>
                  <Separator className="my-2" />
                  <div className="text-sm text-muted-foreground">{format12h(t.from)} - {format12h(t.to)}</div>
                </div>
              ))
            )}
          </div>
          <div className="px-4 pb-4">
            <DrawerClose asChild>
              <Button variant="secondary" className="w-full">Close</Button>
            </DrawerClose>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}