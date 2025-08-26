import React, { useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../components/ui/tooltip";
import { toast } from "../hooks/use-toast";
import { Clock, Pencil, Trash2, Check, X } from "lucide-react";
import { colorsForStatus, format12h } from "../mock/mock";

const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
const minutes = ["00", "15", "30", "45"];
const ampmList = ["AM", "PM"];

function TimePicker({ value, onChange }) {
  return (
    <div className="flex gap-2 items-center">
      <Select value={String(value.h)} onValueChange={(v) => onChange({ ...value, h: parseInt(v, 10) })}>
        <SelectTrigger className="w-16"><SelectValue /></SelectTrigger>
        <SelectContent>
          {hours.map((h) => (
            <SelectItem key={h} value={h}>{h}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span>:</span>
      <Select value={String(value.m).padStart(2, "0")} onValueChange={(v) => onChange({ ...value, m: parseInt(v, 10) })}>
        <SelectTrigger className="w-16"><SelectValue /></SelectTrigger>
        <SelectContent>
          {minutes.map((m) => (
            <SelectItem key={m} value={m}>{m}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={value.ampm} onValueChange={(v) => onChange({ ...value, ampm: v })}>
        <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
        <SelectContent>
          {ampmList.map((p) => (
            <SelectItem key={p} value={p}>{p}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function TaskTable({
  dateStr,
  tasks,
  onAdd,
  onUpdate,
  onDelete,
  onStatus,
}) {
  const [adding, setAdding] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    from: { h: 9, m: 0, ampm: "AM" },
    to: { h: 10, m: 0, ampm: "AM" },
    status: "working",
  });
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const sortedTasks = useMemo(() => {
    const score = (t) => (t.from.ampm === "PM" ? 12 : 0) + t.from.h + t.from.m / 60;
    return [...tasks].sort((a, b) => score(a) - score(b));
  }, [tasks]);

  const statusPill = (status) => (
    <Badge style={{ backgroundColor: colorsForStatus(status), color: "white" }} className="font-medium">
      {status === "done" ? "Done" : status === "not_done" ? "Not done" : "Working"}
    </Badge>
  );

  const resetAdd = () => {
    setNewTask({ title: "", from: { h: 9, m: 0, ampm: "AM" }, to: { h: 10, m: 0, ampm: "AM" }, status: "working" });
    setAdding(false);
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Tasks for {dateStr}</h3>
        {!adding ? (
          <Button onClick={() => setAdding(true)} size="sm">Add task</Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={resetAdd}>Cancel</Button>
            <Button
              size="sm"
              onClick={async () => {
                if (!newTask.title.trim()) return toast({ title: "Task name required" });
                await onAdd(newTask);
                toast({ title: "Task added" });
                resetAdd();
              }}
            >Save</Button>
          </div>
        )}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[40%]">Task</TableHead>
            <TableHead>From</TableHead>
            <TableHead>Until</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {adding && (
            <TableRow>
              <TableCell>
                <Input placeholder="Task title" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} />
              </TableCell>
              <TableCell>
                <TimePicker value={newTask.from} onChange={(v) => setNewTask({ ...newTask, from: v })} />
              </TableCell>
              <TableCell>
                <TimePicker value={newTask.to} onChange={(v) => setNewTask({ ...newTask, to: v })} />
              </TableCell>
              <TableCell>
                <Select value={newTask.status} onValueChange={(v) => setNewTask({ ...newTask, status: v })}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="done">Done</SelectItem>
                    <SelectItem value="not_done">Not done</SelectItem>
                    <SelectItem value="working">Working</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="text-right">
                <TooltipProvider>
                  <div className="flex justify-end gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="icon" variant="secondary" onClick={resetAdd}><X className="h-4 w-4" /></Button>
                      </TooltipTrigger>
                      <TooltipContent>Cancel</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="icon" onClick={async () => {
                          if (!newTask.title.trim()) return toast({ title: "Task name required" });
                          await onAdd(newTask);
                          toast({ title: "Task added" });
                          resetAdd();
                        }}><Check className="h-4 w-4" /></Button>
                      </TooltipTrigger>
                      <TooltipContent>Save</TooltipContent>
                    </Tooltip>
                  </div>
                </TooltipProvider>
              </TableCell>
            </TableRow>
          )}

          {sortedTasks.map((t) => (
            editingId === t.id ? (
              <TableRow key={t.id} className="bg-muted/40">
                <TableCell>
                  <Input value={editDraft.title} onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })} />
                </TableCell>
                <TableCell>
                  <TimePicker value={editDraft.from} onChange={(v) => setEditDraft({ ...editDraft, from: v })} />
                </TableCell>
                <TableCell>
                  <TimePicker value={editDraft.to} onChange={(v) => setEditDraft({ ...editDraft, to: v })} />
                </TableCell>
                <TableCell>
                  <Select value={editDraft.status} onValueChange={(v) => setEditDraft({ ...editDraft, status: v })}>
                    <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="done">Done</SelectItem>
                      <SelectItem value="not_done">Not done</SelectItem>
                      <SelectItem value="working">Working</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="icon" onClick={() => { setEditingId(null); setEditDraft(null); }}><X className="h-4 w-4" /></Button>
                    <Button size="icon" onClick={async () => {
                      await onUpdate(t.id, editDraft);
                      setEditingId(null);
                      setEditDraft(null);
                      toast({ title: "Task updated" });
                    }}><Check className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              <TableRow key={t.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div className="font-medium">{t.title}</div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">{format12h(t.from)}</TableCell>
                <TableCell className="whitespace-nowrap">{format12h(t.to)}</TableCell>
                <TableCell>{statusPill(t.status)}</TableCell>
                <TableCell className="text-right">
                  <TooltipProvider>
                    <div className="flex justify-end gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="secondary" size="icon" onClick={() => { setEditingId(t.id); setEditDraft({ ...t }); }}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Edit</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="destructive" size="icon" onClick={async () => { await onDelete(t.id); toast({ title: "Task deleted" }); }}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete</TooltipContent>
                      </Tooltip>
                    </div>
                  </TooltipProvider>
                </TableCell>
              </TableRow>
            )
          ))}

          {sortedTasks.length === 0 && !adding && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">No tasks yet. Add your first task.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}