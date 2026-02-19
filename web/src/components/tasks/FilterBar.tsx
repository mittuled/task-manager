// FilterBar component (T148) — priority, label, and due date filters

"use client";

import { useState } from "react";
import { useLabelStore } from "@/lib/store";
import type { Priority } from "@/types/models";

export interface FilterState {
  priority: Priority | null;
  labelId: string | null;
  dueDate: "overdue" | "today" | "upcoming" | null;
}

interface FilterBarProps {
  value: FilterState;
  onChange: (filters: FilterState) => void;
}

export default function FilterBar({ value, onChange }: FilterBarProps) {
  const labels = useLabelStore((s) => s.labels);
  const [open, setOpen] = useState<"priority" | "label" | "due" | null>(null);

  const toggle = (menu: "priority" | "label" | "due") => {
    setOpen((prev) => (prev === menu ? null : menu));
  };

  const priorities: { value: Priority; label: string }[] = [
    { value: 1, label: "Urgent" },
    { value: 2, label: "High" },
    { value: 3, label: "Medium" },
    { value: 4, label: "Low" },
  ];

  const dueDateOptions: { value: "overdue" | "today" | "upcoming"; label: string }[] = [
    { value: "overdue", label: "Overdue" },
    { value: "today", label: "Today" },
    { value: "upcoming", label: "Upcoming" },
  ];

  return (
    <div className="flex items-center gap-2 py-2">
      {/* Priority Filter */}
      <div className="relative">
        <button
          onClick={() => toggle("priority")}
          className={`rounded border px-3 py-1 text-sm ${
            value.priority !== null ? "border-blue-500 bg-blue-50 text-blue-700" : ""
          }`}
        >
          Priority{value.priority !== null ? `: ${priorities.find((p) => p.value === value.priority)?.label}` : ""}
        </button>
        {open === "priority" && (
          <ul className="absolute left-0 top-full z-10 mt-1 w-36 rounded border bg-white shadow">
            <li>
              <button
                className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100"
                onClick={() => { onChange({ ...value, priority: null }); setOpen(null); }}
              >
                All
              </button>
            </li>
            {priorities.map((p) => (
              <li key={p.value}>
                <button
                  className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100"
                  onClick={() => { onChange({ ...value, priority: p.value }); setOpen(null); }}
                >
                  {p.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Label Filter */}
      <div className="relative">
        <button
          onClick={() => toggle("label")}
          className={`rounded border px-3 py-1 text-sm ${
            value.labelId !== null ? "border-blue-500 bg-blue-50 text-blue-700" : ""
          }`}
        >
          Label{value.labelId !== null ? `: ${labels.find((l) => l.id === value.labelId)?.name ?? ""}` : ""}
        </button>
        {open === "label" && (
          <ul className="absolute left-0 top-full z-10 mt-1 w-44 rounded border bg-white shadow">
            <li>
              <button
                className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100"
                onClick={() => { onChange({ ...value, labelId: null }); setOpen(null); }}
              >
                All
              </button>
            </li>
            {labels.map((l) => (
              <li key={l.id}>
                <button
                  className="flex w-full items-center gap-2 px-3 py-1 text-left text-sm hover:bg-gray-100"
                  onClick={() => { onChange({ ...value, labelId: l.id }); setOpen(null); }}
                >
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ backgroundColor: l.colorHex }}
                  />
                  {l.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Due Date Filter */}
      <div className="relative">
        <button
          onClick={() => toggle("due")}
          className={`rounded border px-3 py-1 text-sm ${
            value.dueDate !== null ? "border-blue-500 bg-blue-50 text-blue-700" : ""
          }`}
        >
          Due{value.dueDate !== null ? `: ${dueDateOptions.find((d) => d.value === value.dueDate)?.label}` : ""}
        </button>
        {open === "due" && (
          <ul className="absolute left-0 top-full z-10 mt-1 w-36 rounded border bg-white shadow">
            <li>
              <button
                className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100"
                onClick={() => { onChange({ ...value, dueDate: null }); setOpen(null); }}
              >
                All
              </button>
            </li>
            {dueDateOptions.map((d) => (
              <li key={d.value}>
                <button
                  className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100"
                  onClick={() => { onChange({ ...value, dueDate: d.value }); setOpen(null); }}
                >
                  {d.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Clear filters */}
      {(value.priority !== null || value.labelId !== null || value.dueDate !== null) && (
        <button
          onClick={() => onChange({ priority: null, labelId: null, dueDate: null })}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
