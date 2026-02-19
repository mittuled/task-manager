// Labels page (T147) — lists all labels with task counts

"use client";

import { useEffect } from "react";
import { useLabelStore } from "@/lib/store";

export default function LabelsPage() {
  const labels = useLabelStore((s) => s.labels);
  const fetchLabels = useLabelStore((s) => s.fetchLabels);
  const getTaskCountForLabel = useLabelStore((s) => s.getTaskCountForLabel);
  const togglePublic = useLabelStore((s) => s.togglePublic);
  const deleteLabelAsync = useLabelStore((s) => s.deleteLabelAsync);

  useEffect(() => {
    fetchLabels();
  }, [fetchLabels]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Labels</h1>

      {labels.length === 0 ? (
        <p className="text-gray-500">No labels yet.</p>
      ) : (
        <ul className="space-y-2">
          {labels.map((label) => (
            <li
              key={label.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="inline-block h-4 w-4 rounded-full"
                  style={{ backgroundColor: label.colorHex }}
                />
                <span className="font-medium">{label.name}</span>
                <span className="text-sm text-gray-400">
                  {getTaskCountForLabel(label.id)} task
                  {getTaskCountForLabel(label.id) !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => togglePublic(label.id)}
                  className="rounded px-2 py-1 text-xs hover:bg-gray-100"
                >
                  {label.isPublic ? "Public" : "Private"}
                </button>
                <button
                  onClick={() => deleteLabelAsync(label.id)}
                  className="rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
