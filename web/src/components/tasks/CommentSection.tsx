"use client";

// T242: CommentSection component — displays and manages comments for a task (stub)

import { useCommentStore } from "@/lib/store";

interface CommentSectionProps {
  taskId: string;
}

export function CommentSection({ taskId }: CommentSectionProps) {
  const { getCommentsForTask } = useCommentStore();
  const comments = getCommentsForTask(taskId);

  if (comments.length === 0) {
    return (
      <div className="text-sm text-gray-500" data-testid={`comment-section-${taskId}`}>
        No comments yet
      </div>
    );
  }

  return (
    <div className="space-y-2" data-testid={`comment-section-${taskId}`}>
      {comments.map((comment) => (
        <div key={comment.id} className="text-sm border rounded p-2">
          <span className="font-medium">{comment.authorName}</span>
          <p>{comment.content}</p>
        </div>
      ))}
    </div>
  );
}

export default CommentSection;
