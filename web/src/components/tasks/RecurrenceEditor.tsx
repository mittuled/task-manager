"use client";

import React, { useState } from "react";
import type {
  RecurrenceRule,
  RecurrenceFrequency,
  RecurrenceEndType,
} from "@/types/models";
import { serializeRule } from "@/lib/recurrence";

interface RecurrenceEditorProps {
  initialRule?: RecurrenceRule;
  initialEndType?: RecurrenceEndType;
  initialEndValue?: string;
  onSave: (rule: string, endType: RecurrenceEndType, endValue?: string) => void;
  onCancel: () => void;
}

const FREQUENCIES: { value: RecurrenceFrequency; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

export default function RecurrenceEditor({
  initialRule,
  initialEndType = 0,
  initialEndValue,
  onSave,
  onCancel,
}: RecurrenceEditorProps) {
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(
    initialRule?.frequency ?? "daily",
  );
  const [interval, setInterval] = useState<number>(
    initialRule?.interval ?? 1,
  );
  const [endType, setEndType] = useState<RecurrenceEndType>(initialEndType);
  const [endValue, setEndValue] = useState<string>(initialEndValue ?? "");

  const handleSave = () => {
    const rule: RecurrenceRule = { frequency, interval };
    const serialized = serializeRule(rule);
    onSave(serialized, endType, endValue || undefined);
  };

  return (
    <div className="space-y-4 rounded border bg-white p-4 shadow-sm">
      <h3 className="font-semibold">Recurrence</h3>

      {/* Frequency */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Frequency</label>
        <select
          value={frequency}
          onChange={(e) => setFrequency(e.target.value as RecurrenceFrequency)}
          className="rounded border px-3 py-2 text-sm"
        >
          {FREQUENCIES.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {/* Interval */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">
          Every (interval)
        </label>
        <input
          type="number"
          min={1}
          value={interval}
          onChange={(e) => setInterval(Math.max(1, parseInt(e.target.value, 10) || 1))}
          className="rounded border px-3 py-2 text-sm"
        />
      </div>

      {/* End Type */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Ends</label>
        <select
          value={endType}
          onChange={(e) => setEndType(Number(e.target.value) as RecurrenceEndType)}
          className="rounded border px-3 py-2 text-sm"
        >
          <option value={0}>Never</option>
          <option value={1}>On Date</option>
          <option value={2}>After Count</option>
        </select>
      </div>

      {/* End Value */}
      {endType === 1 && (
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">End Date</label>
          <input
            type="date"
            value={endValue ? endValue.slice(0, 10) : ""}
            onChange={(e) => {
              if (e.target.value) {
                setEndValue(new Date(e.target.value).toISOString());
              } else {
                setEndValue("");
              }
            }}
            className="rounded border px-3 py-2 text-sm"
          />
        </div>
      )}
      {endType === 2 && (
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">
            Number of occurrences
          </label>
          <input
            type="number"
            min={1}
            value={endValue || "1"}
            onChange={(e) => setEndValue(e.target.value)}
            className="rounded border px-3 py-2 text-sm"
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Save
        </button>
        <button
          onClick={onCancel}
          className="rounded border px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
