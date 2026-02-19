"use client";

import React from "react";

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
}

export default function DatePicker({
  value,
  onChange,
  label = "Due Date",
  disabled = false,
}: DatePickerProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-sm font-medium text-gray-700">{label}</label>
      )}
      <input
        type="date"
        value={value ? value.slice(0, 10) : ""}
        onChange={(e) => {
          const dateValue = e.target.value;
          if (dateValue) {
            onChange(new Date(dateValue).toISOString());
          } else {
            onChange("");
          }
        }}
        disabled={disabled}
        className="rounded border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
      />
    </div>
  );
}
