import { parseNaturalDate } from "./date-parser";

export interface ParsedQuickAdd {
  title: string;
  priority?: 1 | 2 | 3 | 4;
  labelNames: string[];
  projectName?: string;
  dueDate?: Date;
  dueDateText?: string;
}

const DATE_KEYWORDS = [
  "today",
  "tomorrow",
];

export function parseQuickAdd(input: string): ParsedQuickAdd {
  const tokens = input.split(/\s+/);

  let priority: 1 | 2 | 3 | 4 | undefined;
  const labelNames: string[] = [];
  let projectName: string | undefined;
  const remainingTokens: string[] = [];

  for (const token of tokens) {
    // Priority: !1, !2, !3, !4
    const priorityMatch = token.match(/^!([1-4])$/);
    if (priorityMatch) {
      priority = parseInt(priorityMatch[1], 10) as 1 | 2 | 3 | 4;
      continue;
    }

    // Label: @name
    const labelMatch = token.match(/^@(\w+)$/);
    if (labelMatch) {
      labelNames.push(labelMatch[1]);
      continue;
    }

    // Project: #name
    const projectMatch = token.match(/^#(\w+)$/);
    if (projectMatch) {
      projectName = projectMatch[1];
      continue;
    }

    remainingTokens.push(token);
  }

  // Try to find date patterns at the end of the remaining text
  const remainingText = remainingTokens.join(" ");
  let dueDate: Date | undefined;
  let dueDateText: string | undefined;
  let title = remainingText;

  // Try progressively longer suffixes to find date patterns
  // Check single-word date keywords first
  for (const keyword of DATE_KEYWORDS) {
    if (remainingText.toLowerCase().endsWith(keyword)) {
      const parsed = parseNaturalDate(keyword);
      if (parsed) {
        dueDate = parsed.date;
        dueDateText = parsed.text;
        title = remainingText.slice(0, remainingText.length - keyword.length).trim();
        break;
      }
    }
  }

  // Check multi-word patterns: "next Monday", "in 3 days", etc.
  if (!dueDate) {
    // Try last 2 tokens, then last 3 tokens
    for (let count = 2; count <= 3; count++) {
      if (remainingTokens.length > count) {
        const candidateTokens = remainingTokens.slice(-count);
        const candidate = candidateTokens.join(" ");
        const parsed = parseNaturalDate(candidate);
        if (parsed) {
          dueDate = parsed.date;
          dueDateText = parsed.text;
          title = remainingTokens.slice(0, -count).join(" ");
          break;
        }
      }
    }
  }

  return {
    title: title.trim(),
    ...(priority !== undefined && { priority }),
    labelNames,
    ...(projectName !== undefined && { projectName }),
    ...(dueDate !== undefined && { dueDate }),
    ...(dueDateText !== undefined && { dueDateText }),
  };
}
