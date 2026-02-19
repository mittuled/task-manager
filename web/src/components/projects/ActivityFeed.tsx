"use client";

// T242: ActivityFeed component — displays project activity feed (stub)

interface ActivityFeedProps {
  projectId: string;
}

export function ActivityFeed({ projectId }: ActivityFeedProps) {
  return (
    <div
      className="space-y-2"
      data-testid={`activity-feed-${projectId}`}
    >
      <p className="text-sm text-gray-500">No recent activity</p>
    </div>
  );
}

export default ActivityFeed;
