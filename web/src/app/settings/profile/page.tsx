"use client";

import { useState } from "react";

interface NotificationPreferences {
  email: boolean;
  push: boolean;
  reminders: boolean;
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("User");
  const [notifications, setNotifications] = useState<NotificationPreferences>({
    email: true,
    push: true,
    reminders: false,
  });

  const toggleNotification = (key: keyof NotificationPreferences) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-20 w-20 bg-gray-200 rounded-full" />
          <div className="h-6 bg-gray-200 rounded w-1/2" />
          <div className="h-6 bg-gray-200 rounded w-2/3" />
          <div className="h-6 bg-gray-200 rounded w-1/4" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Profile Settings</h1>

      <section className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 rounded-full bg-gray-300 flex items-center justify-center text-2xl text-gray-600">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <label htmlFor="display-name" className="block text-sm font-medium text-gray-700">
              Display Name
            </label>
            <input
              id="display-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Notification Preferences</h2>

        <div className="space-y-2">
          {(
            Object.entries(notifications) as [
              keyof NotificationPreferences,
              boolean,
            ][]
          ).map(([key, enabled]) => (
            <label key={key} className="flex items-center justify-between">
              <span className="capitalize">{key} notifications</span>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => toggleNotification(key)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  enabled ? "bg-blue-600" : "bg-gray-200"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    enabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
