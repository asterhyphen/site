export type LetterPreset = "hackathon" | "workshop" | "duty" | "medical";

export type SemesterOption = "1st" | "2nd" | "3rd" | "4th" | "5th" | "6th" | "7th" | "8th";

export type LetterFormState = {
  preset: LetterPreset;
  name: string;
  usnSuffix: string;
  semester: SemesterOption;
  teammateNames: string;
  eventName: string;
  eventCollegeName: string;
  startDate: string;
  endDate: string;
  letterDateInput: string;
  recipientTitle: string;
  salutation: string;
  reasonNote: string;
};

export type BuiltLetterParts = {
  fullText: string;
  name: string;
  usn: string;
  branch: string;
  section: string;
  semester: SemesterOption;
  letterDate: string;
  recipientTitle: string;
  salutation: string;
  subjectLine: string;
  eventName: string;
  eventCollegeName: string;
  eventDates: string;
  datePreposition: "on" | "from";
  dayWord: "day" | "days";
  teammateSentence: string;
  anchorBeforeTeammates: string;
};

export type PreviewMode = "edit" | "paper";
