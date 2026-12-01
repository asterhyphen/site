import letterDirectory from "../data/letterDirectory.json";
import type { BuiltLetterParts, LetterFormState, LetterPreset, SemesterOption } from "../types";

export const USN_PREFIX = "4MT24";
const BRANCH_DETAILS = letterDirectory.branches as Record<string, { branch: string; department: string }>;
export const PEOPLE_DIRECTORY = letterDirectory.people;
export const COLLEGE_DIRECTORY = letterDirectory.colleges;

export const SEMESTER_OPTIONS: SemesterOption[] = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

export const RECIPIENT_OPTIONS = [
  "The Head of Department",
  "The Class Advisor",
  "The Principal",
  "The Dean - Academics",
];

export const SALUTATION_OPTIONS = [
  "Dear Sir,",
  "Dear Madam,",
  "Respected Sir/Madam,",
];

export const PRESET_META: Record<LetterPreset, { label: string; eventLabel: string; eventPlaceholder: string }> = {
  hackathon: {
    label: "Hackathon / Event",
    eventLabel: "Event / Hackathon Name",
    eventPlaceholder: "e.g. HackFest 2026",
  },
  workshop: {
    label: "Workshop / Seminar",
    eventLabel: "Workshop / Seminar Title",
    eventPlaceholder: "e.g. Cloud Architecture Bootcamp",
  },
  duty: {
    label: "On-Duty / Club",
    eventLabel: "Activity / Duty Description",
    eventPlaceholder: "e.g. Technical Fest Coordination",
  },
  medical: {
    label: "Medical / Leave",
    eventLabel: "Leave Reason",
    eventPlaceholder: "e.g. Fever & recovery",
  },
};

export const EVENT_COLLEGE_OPTIONS = COLLEGE_DIRECTORY.flatMap((college) => [
  college.name,
  ...college.aliases.map((alias) => alias.toUpperCase()),
]);
export const PERSON_OPTIONS = PEOPLE_DIRECTORY.flatMap((person) => [person.name, ...person.aliases]);

export function getOffsetDateValue(daysAhead: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export const defaultFormState: LetterFormState = {
  preset: "hackathon",
  name: "Ahmed Siddiqua",
  usnSuffix: "IS008",
  semester: "5th",
  teammateNames: "",
  eventName: "",
  eventCollegeName: "",
  startDate: getOffsetDateValue(2),
  endDate: getOffsetDateValue(2),
  letterDateInput: getOffsetDateValue(1),
  recipientTitle: "The Head of Department",
  salutation: "Dear Sir,",
  reasonNote: "",
};

const fixedDetails = {
  collegeName: "Mangalore Institute of Technology and Engineering",
  address: "Moodbidri - 574227",
};

function getDayOrdinal(day: number) {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;

  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export function formatLetterDate(date: Date) {
  const day = getDayOrdinal(date.getDate());
  const month = new Intl.DateTimeFormat("en-IN", { month: "long" }).format(date);
  const year = date.getFullYear();
  return `${day} ${month}, ${year}`;
}

function normalizeLookup(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ");
}

export function titleCaseName(value: string) {
  return value
    .split(/(\s+)/)
    .map((part) => {
      if (!part.trim()) return part;
      return part
        .split("-")
        .map((word) => {
          if (!word) return word;
          return `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`;
        })
        .join("-");
    })
    .join("");
}

export function findPerson(value: string) {
  const normalized = normalizeLookup(value);
  if (!normalized) return undefined;

  return PEOPLE_DIRECTORY.find((person) => {
    const options = [person.name, person.usnSuffix, `${USN_PREFIX}${person.usnSuffix}`, ...person.aliases];
    return options.some((option) => normalizeLookup(option) === normalized);
  });
}

export function findCollege(value: string) {
  const normalized = normalizeLookup(value);
  if (!normalized) return undefined;

  return COLLEGE_DIRECTORY.find((college) => {
    const options = [college.name, ...college.aliases];
    return options.some((option) => normalizeLookup(option) === normalized);
  });
}

export function normalizeUsnSuffix(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(new RegExp(`^${USN_PREFIX}`), "")
    .replace(/[^A-Z0-9]/g, "");
}

export function getFullUsn(usnSuffix: string, fallback = "IS008") {
  return `${USN_PREFIX}${normalizeUsnSuffix(usnSuffix) || fallback}`;
}

function getBranchCodeFromUsn(usn: string) {
  return usn.match(/[A-Z]{2}(?=\d{3}$)/)?.[0] || "IS";
}

export function getBranchFromUsn(usn: string) {
  return BRANCH_DETAILS[getBranchCodeFromUsn(usn)]?.branch || BRANCH_DETAILS.IS.branch;
}

function getDepartmentFromUsn(usn: string) {
  return BRANCH_DETAILS[getBranchCodeFromUsn(usn)]?.department || BRANCH_DETAILS.IS.department;
}

export function getSectionFromUsn(usn: string) {
  const digits = usn.match(/(\d{3})$/)?.[1];
  if (!digits) return "A";
  return Number(digits) > 63 ? "B" : "A";
}

function parseDdMmYyyy(value: string) {
  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return new Date(NaN);

  const [, day, month, year] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
}

function formatDisplayDate(date: string) {
  if (!date) return "";
  const parsed = parseDdMmYyyy(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return formatLetterDate(parsed);
}

export function normalizeDateInput(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";

  const ddMmYyyy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (ddMmYyyy) return trimmed;

  const yyyyMmDd = trimmed.match(/^(\d{4})[-/](\d{2})[-/](\d{2})$/);
  if (yyyyMmDd) {
    const [, year, month, day] = yyyyMmDd;
    return `${day}/${month}/${year}`;
  }

  return trimmed;
}

function formatEventDates(startDate: string, endDate: string) {
  const formattedStart = formatDisplayDate(startDate);
  const formattedEnd = formatDisplayDate(endDate);

  if (!formattedStart && !formattedEnd) return "the scheduled date";
  if (!formattedEnd || startDate === endDate) return formattedStart;
  if (!formattedStart) return formattedEnd;

  return `${formattedStart} to ${formattedEnd}`;
}

export function slugifyFilenamePart(value: string, fallback: string) {
  const normalized = value
    .trim()
    .split(/\s+/)[0]
    .replace(/[^a-zA-Z0-9]/g, "");

  return (normalized || fallback).toUpperCase();
}

export function parseTeammates(value: string) {
  return value
    .split(/[\n,]+/)
    .map((name) => name.trim())
    .filter(Boolean)
    .map((entry) => {
      const person = findPerson(entry);
      return {
        name: person?.name || titleCaseName(entry),
        usn: person ? getFullUsn(person.usnSuffix) : "",
      };
    });
}

function formatList(items: string[]) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function buildTeammateSentence(form: LetterFormState, studentUsn: string) {
  if (form.preset === "medical") return "";

  const teammates = parseTeammates(form.teammateNames);
  if (teammates.length === 0) return "";

  const studentBranchCode = getBranchCodeFromUsn(studentUsn);
  const teammateDescriptions = teammates.map((teammate) => {
    if (!teammate.usn) return `${teammate.name}, one of my teammates`;

    if (getBranchCodeFromUsn(teammate.usn) === studentBranchCode) {
      return `${teammate.name} (${teammate.usn})`;
    }

    return `${teammate.name}, a friend from the ${getDepartmentFromUsn(teammate.usn)} department`;
  });

  if (form.preset === "duty") {
    return ` I will be coordinating alongside ${formatList(teammateDescriptions)}.`;
  }

  return ` I will be attending with ${formatList(teammateDescriptions)}, and we are coordinating our participation as a team.`;
}

export function buildLetterParts(form: LetterFormState): BuiltLetterParts {
  const usn = getFullUsn(form.usnSuffix);
  const branch = getBranchFromUsn(usn);
  const section = getSectionFromUsn(usn);
  const name = titleCaseName(form.name.trim()) || "Ahmed Siddiqua";
  const letterDate = formatDisplayDate(form.letterDateInput) || formatLetterDate(new Date());
  const recipientTitle = form.recipientTitle.trim() || "The Head of Department";
  const salutation = form.salutation.trim() || "Dear Sir,";

  const eventName =
    form.eventName.trim() ||
    (form.preset === "medical" ? "[Leave Reason]" : form.preset === "duty" ? "[Activity / Duty]" : "[Event Name]");

  const eventCollegeName =
    findCollege(form.eventCollegeName)?.name ||
    form.eventCollegeName.trim() ||
    (form.preset === "duty" ? fixedDetails.collegeName : "[Event College Name]");

  const eventDates = formatEventDates(form.startDate, form.endDate);
  const datePreposition: "on" | "from" =
    form.startDate && form.endDate && form.startDate !== form.endDate ? "from" : "on";
  const dayWord: "day" | "days" =
    form.startDate && form.endDate && form.startDate !== form.endDate ? "days" : "day";

  const teammateSentence = buildTeammateSentence(form, usn);
  const extraNote = form.reasonNote.trim() ? ` ${form.reasonNote.trim().replace(/\.*$/, ".")}` : "";

  let subjectLine = "";
  let anchorBeforeTeammates = "";
  let bodyParagraph = "";
  let closingParagraph = "";

  if (form.preset === "workshop") {
    subjectLine = `Sub: Request for granting attendance for attending ${eventName} at ${eventCollegeName}.`;
    anchorBeforeTeammates = `which will result in me missing my classes on the ${dayWord} of the workshop.`;
    bodyParagraph = `I am from ${form.semester} semester studying in ${section} section in the ${branch} branch. I am writing this letter to inform you that I have registered for the ${eventName} workshop taking place at ${eventCollegeName} ${datePreposition} ${eventDates}, ${anchorBeforeTeammates}${teammateSentence}${extraNote} So kindly excuse me and grant me attendance for the classes taken on the ${dayWord} of the session.`;
    closingParagraph = `I hope you consider my request and grant me attendance for the ${dayWord}.`;
  } else if (form.preset === "duty") {
    subjectLine = `Sub: Request for On-Duty attendance for ${eventName}.`;
    anchorBeforeTeammates = `requiring my presence away from regular classes ${datePreposition} ${eventDates}.`;
    bodyParagraph = `I am from ${form.semester} semester studying in ${section} section in the ${branch} branch. I am writing to request On-Duty permission as I am involved in ${eventName} at ${eventCollegeName}, ${anchorBeforeTeammates}${teammateSentence}${extraNote} Kindly excuse my absence and grant me attendance for the classes held during the ${dayWord}.`;
    closingParagraph = `I hope you consider my request and grant me On-Duty attendance for the ${dayWord}.`;
  } else if (form.preset === "medical") {
    subjectLine = `Sub: Request for granting leave and attendance consideration (${eventName}).`;
    anchorBeforeTeammates = `due to ${eventName}.`;
    bodyParagraph = `I am from ${form.semester} semester studying in ${section} section in the ${branch} branch. I am writing to inform you that I will be unable to attend classes ${datePreposition} ${eventDates} ${anchorBeforeTeammates}${extraNote} Kindly excuse my absence and consider granting attendance for the missed ${dayWord}.`;
    closingParagraph = `I assure you that I will catch up on all missed coursework and practicals promptly.`;
  } else {
    subjectLine = `Sub: Request for granting attendance in accordance to attending ${eventName} at ${eventCollegeName}.`;
    anchorBeforeTeammates = `which will result in me missing my classes on the ${dayWord} of the event.`;
    bodyParagraph = `I am from ${form.semester} semester studying in ${section} section in the ${branch} branch. I am writing this letter to inform you that I have registered for the ${eventName} event taking place at ${eventCollegeName} ${datePreposition} ${eventDates}, ${anchorBeforeTeammates}${teammateSentence}${extraNote} So kindly excuse me and grant me attendance for the classes taken on the ${dayWord} of the event.`;
    closingParagraph = `I hope you consider my request and grant me with the attendance for the ${dayWord}.`;
  }

  const fullText = `${name}
${usn}
${fixedDetails.collegeName}
${fixedDetails.address}

${letterDate}

${recipientTitle}
${branch}
${fixedDetails.collegeName}
${fixedDetails.address}

${salutation}

${subjectLine}

${bodyParagraph}

${closingParagraph}

Yours faithfully,
${name}`;

  return {
    fullText,
    name,
    usn,
    branch,
    section,
    semester: form.semester,
    letterDate,
    recipientTitle,
    salutation,
    subjectLine,
    eventName,
    eventCollegeName,
    eventDates,
    datePreposition,
    dayWord,
    teammateSentence,
    anchorBeforeTeammates,
  };
}

/**
 * Patches the user's current preview text in parallel whenever a form field changes,
 * preserving manual edits made directly in the preview pane.
 */
export function syncPreviewWithFormChange(
  currentText: string,
  prevParts: BuiltLetterParts,
  nextParts: BuiltLetterParts,
  presetChanged: boolean
): string {
  // If user has no custom divergence or explicitly switched letter preset, regenerate cleanly
  if (presetChanged || currentText.trim() === prevParts.fullText.trim()) {
    return nextParts.fullText;
  }

  let updated = currentText;

  const replaceExact = (from: string, to: string) => {
    if (!from || from === to) return;
    if (updated.includes(from)) {
      updated = updated.split(from).join(to);
    }
  };

  // Patch sender header & footer name carefully so partial matches don't collide
  if (prevParts.name !== nextParts.name) {
    const lines = updated.split("\n");
    if (lines[0]?.trim() === prevParts.name) {
      lines[0] = nextParts.name;
    }
    const lastIdx = lines.length - 1;
    if (lastIdx >= 0 && lines[lastIdx]?.trim() === prevParts.name) {
      lines[lastIdx] = nextParts.name;
    }
    updated = lines.join("\n");
  }

  // Patch subject line holistically first if intact
  if (prevParts.subjectLine !== nextParts.subjectLine && updated.includes(prevParts.subjectLine)) {
    updated = updated.replace(prevParts.subjectLine, nextParts.subjectLine);
  }

  replaceExact(prevParts.usn, nextParts.usn);
  replaceExact(prevParts.branch, nextParts.branch);
  replaceExact(`${prevParts.semester} semester`, `${nextParts.semester} semester`);
  replaceExact(`in ${prevParts.section} section`, `in ${nextParts.section} section`);
  replaceExact(prevParts.letterDate, nextParts.letterDate);
  replaceExact(prevParts.recipientTitle, nextParts.recipientTitle);
  replaceExact(prevParts.salutation, nextParts.salutation);

  // Patch event name & college name in remaining text
  replaceExact(prevParts.eventName, nextParts.eventName);
  replaceExact(prevParts.eventCollegeName, nextParts.eventCollegeName);

  // Patch date range + singular/plural day phrasing
  replaceExact(
    `${prevParts.datePreposition} ${prevParts.eventDates}`,
    `${nextParts.datePreposition} ${nextParts.eventDates}`
  );
  replaceExact(prevParts.eventDates, nextParts.eventDates);
  replaceExact(`on the ${prevParts.dayWord} of the event`, `on the ${nextParts.dayWord} of the event`);
  replaceExact(`on the ${prevParts.dayWord} of the session`, `on the ${nextParts.dayWord} of the session`);
  replaceExact(`for the ${prevParts.dayWord}.`, `for the ${nextParts.dayWord}.`);

  // Patch teammates dynamically (handles empty -> non-empty, edit, and non-empty -> empty)
  if (prevParts.teammateSentence !== nextParts.teammateSentence) {
    if (prevParts.teammateSentence && updated.includes(prevParts.teammateSentence)) {
      updated = updated.replace(prevParts.teammateSentence, nextParts.teammateSentence);
    } else if (!prevParts.teammateSentence && nextParts.teammateSentence) {
      if (updated.includes(nextParts.anchorBeforeTeammates)) {
        updated = updated.replace(
          nextParts.anchorBeforeTeammates,
          `${nextParts.anchorBeforeTeammates}${nextParts.teammateSentence}`
        );
      } else if (updated.includes(prevParts.anchorBeforeTeammates)) {
        updated = updated.replace(
          prevParts.anchorBeforeTeammates,
          `${prevParts.anchorBeforeTeammates}${nextParts.teammateSentence}`
        );
      }
    }
  }

  return updated;
}

/**
 * Extracts recognized structural edits typed directly in the output preview back into
 * the form state so editing either side keeps both panes synchronized in parallel.
 */
export function extractFormPatchFromText(
  text: string,
  currentForm: LetterFormState
): Partial<LetterFormState> | null {
  const lines = text.split("\n");
  const patch: Partial<LetterFormState> = {};
  let changed = false;

  // Line 1: Sender Name
  const firstLine = lines[0]?.trim();
  if (firstLine && firstLine.length <= 60 && firstLine !== currentForm.name) {
    patch.name = firstLine;
    changed = true;
  }

  // Line 2: USN
  const secondLine = lines[1]?.trim().toUpperCase();
  if (secondLine && secondLine.startsWith(USN_PREFIX)) {
    const suffix = normalizeUsnSuffix(secondLine);
    if (suffix && suffix !== currentForm.usnSuffix) {
      patch.usnSuffix = suffix;
      changed = true;
    }
  }

  // Semester match inside body
  const semMatch = text.match(/\b(1st|2nd|3rd|4th|5th|6th|7th|8th)\s+semester\b/i);
  if (semMatch) {
    const matchedSem = semMatch[1].toLowerCase() as SemesterOption;
    if (SEMESTER_OPTIONS.includes(matchedSem) && matchedSem !== currentForm.semester) {
      patch.semester = matchedSem;
      changed = true;
    }
  }

  return changed ? patch : null;
}

export function getTextStats(text: string) {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = text.split("\n").length;
  const estimatedPages = Math.max(1, Math.ceil(lines / 34));
  return { words, lines, estimatedPages };
}
