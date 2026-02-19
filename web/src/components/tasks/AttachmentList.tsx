"use client";

// T207: AttachmentList component — displays attachments for a task (stub)

import { useAttachmentStore } from "@/lib/store";

interface AttachmentListProps {
  taskId: string;
}

export function AttachmentList({ taskId }: AttachmentListProps) {
  const { getAttachmentsForTask } = useAttachmentStore();
  const attachments = getAttachmentsForTask(taskId);

  if (attachments.length === 0) {
    return (
      <div className="text-sm text-gray-500" data-testid={`attachment-list-${taskId}`}>
        No attachments
      </div>
    );
  }

  return (
    <ul className="space-y-1" data-testid={`attachment-list-${taskId}`}>
      {attachments.map((att) => (
        <li key={att.id} className="text-sm flex items-center gap-2">
          <span>{att.attachmentType === 1 ? "link" : "file"}</span>
          <span>{att.name}</span>
        </li>
      ))}
    </ul>
  );
}

export default AttachmentList;
