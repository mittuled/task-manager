"use client";

// T034: Header component

export function Header({ title }: { title: string }) {
  return (
    <header className="flex h-14 items-center border-b border-border px-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="ml-auto flex items-center gap-2">
        {/* Quick Add button — implemented in T125 */}
        {/* Search button — implemented in T131 */}
      </div>
    </header>
  );
}
