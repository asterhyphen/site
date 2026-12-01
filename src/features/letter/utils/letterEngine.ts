import letterDirectory from "../data/letterDirectory.json";
import type { LetterFormState } from "../types";

export const USN_PREFIX = "4MT24";
const BRANCH_DETAILS = letterDirectory.branches as Record<string, { branch: string; department: string }>;
export const PEOPLE_DIRECTORY = letterDirectory.people;
export const COLLEGE_DIRECTORY = letterDirectory.colleges;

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

export const sampleForm: LetterFormState = {
  name: "Ahmed Siddiqua",
  usnSuffix: "IS008",
  teammateNames: "",
  eventName: "",
  eventCollegeName: "",
  startDate: getOffsetDateValue(2),
  endDate: getOffsetDateValue(2),
};

const fixedDetails = {
  collegeName: "Mangalore Institute of Technology and Engineering",
  address: "Moodbidri - 574227",
  recipientTitle: "The Head of Department",
  salutation: "Dear Sir,",
};

export function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow;
}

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

function getFullUsn(usnSuffix: string, fallback = "IS008") {
  return `${USN_PREFIX}${normalizeUsnSuffix(usnSuffix) || fallback}`;
}

function getBranchCodeFromUsn(usn: string) {
  return usn.match(/[A-Z]{2}(?=\d{3}$)/)?.[0] || "IS";
}

function getBranchFromUsn(usn: string) {
  return BRANCH_DETAILS[getBranchCodeFromUsn(usn)]?.branch || BRANCH_DETAILS.IS.branch;
}

function getDepartmentFromUsn(usn: string) {
  return BRANCH_DETAILS[getBranchCodeFromUsn(usn)]?.department || BRANCH_DETAILS.IS.department;
}

function getSectionFromUsn(usn: string) {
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

  return ` I will be attending with ${formatList(teammateDescriptions)}, and we are coordinating our participation as a team.`;
}

export function buildLetter(form: LetterFormState, letterDate: string) {
  const usn = getFullUsn(form.usnSuffix);
  const branch = getBranchFromUsn(usn);
  const section = getSectionFromUsn(usn);
  const name = titleCaseName(form.name.trim()) || "Ahmed Siddiqua";
  const eventName = form.eventName.trim() || "[Event Name]";
  const eventCollegeName =
    findCollege(form.eventCollegeName)?.name || form.eventCollegeName.trim() || "[Event College Name]";
  const eventDates = formatEventDates(form.startDate, form.endDate);
  const datePreposition =
    form.startDate && form.endDate && form.startDate !== form.endDate ? "from" : "on";
  const dayWord =
    form.startDate && form.endDate && form.startDate !== form.endDate ? "days" : "day";
  const teammateSentence = buildTeammateSentence(form, usn);

  return `${name}
${usn}
${fixedDetails.collegeName}
${fixedDetails.address}

${letterDate}

${fixedDetails.recipientTitle}
${branch}
${fixedDetails.collegeName}
${fixedDetails.address}

${fixedDetails.salutation}

Sub: Request for granting attendance in accordance to attending ${eventName} at ${eventCollegeName}.

I am from 4th semester studying in ${section} section in the ${branch} branch. I am writing this letter to inform you that I have registered for the ${eventName} event taking place at ${eventCollegeName} ${datePreposition} ${eventDates}, which will result in me missing my classes on the ${dayWord} of the event.${teammateSentence} So kindly excuse me and grant me attendance for the classes taken on the ${dayWord} of the event. 

I hope you consider my request and grant me with the attendance for the ${dayWord}.

Yours faithfully,
${name}`;
}
