// The rules behind a user's journey: pure functions, so what the admin reads can be checked without a database.

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
// Steps closer together than this are one sitting.
const SITTING = 30 * MINUTE;

export const journeyStatuses = ["stuck", "paying", "quiet", "activated", "exploring"] as const;
export type JourneyStatus = (typeof journeyStatuses)[number];

export type JourneySignals = {
  paying: boolean;
  lastDownloadAt: Date | null;
  // An error, a blocked download, a failed AI run or a problem report.
  lastBlockedAt: Date | null;
  lastSaveBlockedAt: Date | null;
  lastSavedAt: Date | null;
  lastActiveAt: Date | null;
};

const time = (date: Date | null) => date?.getTime() ?? 0;

export function journeyStatus(signals: JourneySignals, now = new Date()): JourneyStatus {
  // A blocked save counts only while nothing has been saved since.
  const saveBlocked = time(signals.lastSaveBlockedAt) > time(signals.lastSavedAt) ? time(signals.lastSaveBlockedAt) : 0;
  const blocked = Math.max(time(signals.lastBlockedAt), saveBlocked);
  const since = now.getTime() - blocked;
  // Stuck comes before paying: a paying user who can't get their PDF is the one to write to first.
  if (blocked > time(signals.lastDownloadAt) && since >= SITTING && since < 30 * DAY) return "stuck";
  if (signals.paying) return "paying";
  if (now.getTime() - time(signals.lastActiveAt) > 14 * DAY) return "quiet";
  return signals.lastDownloadAt ? "activated" : "exploring";
}

export type JourneyEvent = {
  at: Date;
  until: Date;
  count: number;
  tone: "good" | "bad" | "neutral";
  // Safe to send to an AI model: fixed wording and codes.
  text: string;
  // For the admin's eyes only: words the user wrote.
  note: string | null;
};

export const event = (
  at: Date,
  text: string,
  tone: JourneyEvent["tone"] = "neutral",
  note: string | null = null,
): JourneyEvent => ({ at, until: at, count: 1, tone, text, note });

// In order, with repeats of the same step in one sitting folded into one line: 80 autosaves read as one edit.
export function foldEvents(events: JourneyEvent[]): JourneyEvent[] {
  const folded: JourneyEvent[] = [];
  for (const next of [...events].sort((a, b) => a.at.getTime() - b.at.getTime())) {
    const last = folded.at(-1);
    if (
      last &&
      !last.note &&
      !next.note &&
      last.text === next.text &&
      next.at.getTime() - last.until.getTime() <= SITTING
    ) {
      last.until = next.until;
      last.count += next.count;
    } else folded.push({ ...next });
  }
  return folded;
}

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// One line per step, with durations and gaps worked out here because small models get them wrong.
export function journeyFacts(status: JourneyStatus, events: JourneyEvent[]) {
  const lines = events.map((step, index) => {
    const minutes = Math.round((step.until.getTime() - step.at.getTime()) / MINUTE);
    const previous = events[index - 1];
    const gap = previous ? step.at.getTime() - previous.until.getTime() : 0;
    const later =
      gap >= DAY
        ? `${Math.round(gap / DAY)} days later`
        : gap >= SITTING
          ? `${(gap / (60 * MINUTE)).toFixed(1)} hours later`
          : "";
    return [
      `- ${clock.format(step.at)}: ${step.text}`,
      step.count > 1 && `${step.count} times`,
      minutes > 0 && `over ${minutes} minutes`,
      later && `(${later})`,
    ]
      .filter(Boolean)
      .join(" ");
  });
  return `Status: ${status}\n\nSteps, oldest first:\n${lines.join("\n")}`;
}
