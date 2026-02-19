import { buildRequest, queryPublicRecords } from "@/lib/cloudkit-s2s";

export type AuthMethod = "cloudkit-js" | "cloudkit-s2s";

export interface OnboardingResult {
  projectId: string;
  labelIds: string[];
  settingsId: string;
}

const CLOUDKIT_CONTAINER = process.env.CLOUDKIT_CONTAINER || "iCloud.task-manager";
const CLOUDKIT_BASE_URL = "https://api.apple-cloudkit.com";

function getSavePath(): string {
  const environment =
    process.env.NODE_ENV === "production" ? "production" : "development";
  return `/database/1/${CLOUDKIT_CONTAINER}/${environment}/public/records/modify`;
}

async function saveRecord(
  recordType: string,
  fields: Record<string, { value: unknown }>,
): Promise<string> {
  const path = getSavePath();
  const body = {
    operations: [
      {
        operationType: "create",
        record: {
          recordType,
          fields,
        },
      },
    ],
  };

  const bodyString = JSON.stringify(body);

  let url: string;
  let init: RequestInit;

  const built = buildRequest(path, body);
  if (built && built.url) {
    url = built.url;
    init = built.init;
  } else {
    url = `${CLOUDKIT_BASE_URL}${path}`;
    init = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: bodyString,
    };
  }

  const response = await fetch(url, init);

  if (!response.ok) {
    throw new Error(`Failed to save ${recordType} record`);
  }

  const data = await response.json();
  return data.records[0].recordName;
}

export async function isOnboardingComplete(userId: string): Promise<boolean> {
  const records = await queryPublicRecords("OnboardingComplete", { userId });
  return records.length > 0;
}

export async function performFirstLaunchSetup(options: {
  authMethod: AuthMethod;
  userId: string;
}): Promise<OnboardingResult> {
  const { userId } = options;

  // Check idempotency - if already complete, return early
  const alreadyComplete = await isOnboardingComplete(userId);
  if (alreadyComplete) {
    return {
      projectId: "",
      labelIds: [],
      settingsId: "",
    };
  }

  // Check if user already has projects (duplicate safety check)
  const existingProjects = await queryPublicRecords("Project", { userId });
  if (existingProjects.length > 0) {
    return {
      projectId: "",
      labelIds: [],
      settingsId: "",
    };
  }

  // Create Inbox project
  const projectId = await saveRecord("Project", {
    name: { value: "Inbox" },
    userId: { value: userId },
  });

  // Create 3 default labels
  const labelNames = ["Personal", "Work", "Urgent"];
  const labelIds: string[] = [];
  for (const labelName of labelNames) {
    const labelId = await saveRecord("Label", {
      name: { value: labelName },
      userId: { value: userId },
    });
    labelIds.push(labelId);
  }

  // Create UserSettings
  const settingsId = await saveRecord("UserSettings", {
    userId: { value: userId },
    theme: { value: "system" },
    notificationsEnabled: { value: 1 },
  });

  // Save onboarding-complete marker
  await saveRecord("OnboardingComplete", {
    userId: { value: userId },
    complete: { value: 1 },
  });

  return {
    projectId,
    labelIds,
    settingsId,
  };
}
