"use client";
import { useState } from "react";

export function QuickFindDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    Array<{ type: string; id: string; title: string }>
  >([]);

  if (!open) return null;

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (!q) {
      setResults([]);
      return;
    }
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    if (res.ok) {
      const data = await res.json();
      setResults(data.results ?? []);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-32 bg-black/30">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 w-full max-w-lg">
        <input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search tasks, projects, labels..."
          className="w-full p-2 border rounded"
          autoFocus
        />
        {results.length > 0 ? (
          <ul className="mt-2 max-h-64 overflow-y-auto">
            {results.map((r) => (
              <li
                key={r.id}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer"
              >
                <span className="text-xs uppercase text-gray-400 mr-2">
                  {r.type}
                </span>
                <span>{r.title}</span>
              </li>
            ))}
          </ul>
        ) : query ? (
          <p className="mt-2 text-sm text-gray-400">No results</p>
        ) : null}
      </div>
    </div>
  );
}
