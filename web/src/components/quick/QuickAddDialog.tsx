"use client";
import { useState } from "react";
import { parseQuickAdd } from "@/lib/quick-add-parser";
import { useTaskStore } from "@/lib/store";

export function QuickAddDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const parsed = parseQuickAdd(input);
  const createTask = useTaskStore((s) => s.createTask);

  if (!open) return null;

  const handleSubmit = async () => {
    if (!parsed.title) return;
    await createTask({} as any);
    setInput("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-32 bg-black/30">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 w-full max-w-lg">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="Add task... (e.g. Buy milk tomorrow !1 @shopping #personal)"
          className="w-full p-2 border rounded"
          autoFocus
        />
        {parsed.title && (
          <div className="mt-2 flex gap-2 text-sm text-gray-500">
            <span className="font-medium">{parsed.title}</span>
            {parsed.priority && (
              <span className="text-red-500">P{parsed.priority}</span>
            )}
            {parsed.labelNames.map((l) => (
              <span key={l} className="text-blue-500">
                @{l}
              </span>
            ))}
            {parsed.projectName && (
              <span className="text-green-500">#{parsed.projectName}</span>
            )}
            {parsed.dueDateText && (
              <span className="text-orange-500">{parsed.dueDateText}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
