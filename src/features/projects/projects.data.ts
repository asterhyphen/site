import geocamIcon from "../../assets/icons/Geocam.svg";
import hisaabIcon from "../../assets/icons/Hisaab.svg";
import icqsIcon from "../../assets/icons/ICQS.svg";
import migraineIcon from "../../assets/icons/Migraine Tracker.svg";
import adhkarIcon from "../../assets/icons/Adhkar.svg";
import fileIcon from "../../assets/icons/File Sorter.svg";
import facultyIcon from "../../assets/icons/Faculty Availability Checker.svg";
import calmoraIcon from "../../assets/icons/Calmora.svg";

export type ProjectCategory = "websites-apps" | "tools" | "college-projects";

export type ProjectItem = {
  label: string;
  href: string;
  category: ProjectCategory;
  icon: string;
  description: string;
};

export const projectGroups: ReadonlyArray<{ key: ProjectCategory; title: string }> = [
  { key: "websites-apps", title: "Apps" },
  { key: "tools", title: "Tools" },
  { key: "college-projects", title: "College Projects" },
];

export const projects: ProjectItem[] = [
  {
    label: "Adhkar",
    href: "https://adhkar.asterhyphen.xyz/",
    category: "websites-apps",
    icon: adhkarIcon,
    description: "Recite daily adhkars right from your home screen, automatically switching between morning, evening, and sleep modes.",
  },
  {
    label: "File Sorter According to Date",
    href: "https://github.com/asterhyphen/sort",
    category: "tools",
    icon: fileIcon,
    description: "Sort and rename files in any directory automatically by their creation date.",
  },
  {
    label: "Hisaab",
    href: "https://github.com/asterhyphen/hisaab",
    category: "websites-apps",
    icon: hisaabIcon,
    description: "Track shared expenses, money owed or due, and view detailed spending breakdowns.",
  },
  {
    label: "In-Campus Queue System",
    href: "https://github.com/asterhyphen/campus-queue-priority",
    category: "college-projects",
    icon: icqsIcon,
    description: "Manage multi-role campus queues with email-based permissions and priority routing.",
  },
  {
    label: "Geo-Tag Camera",
    href: "https://github.com/asterhyphen/geotag-camera",
    category: "websites-apps",
    icon: geocamIcon,
    description: "Capture geotagged photos with custom frames and filters, completely ad-free.",
  },
  {
    label: "Migraine Tracker",
    href: "https://github.com/asterhyphen/migraine-tracker",
    category: "websites-apps",
    icon: migraineIcon,
    description: "Log migraines and triggers alongside clear visual patterns and analytics.",
  },
  {
    label: "Faculty Availability Checker",
    href: "https://github.com/asterhyphen/faculty-availability",
    category: "college-projects",
    icon: facultyIcon,
    description: "Verify real-time department faculty availability using your student USN login.",
  },
  {
    label: "Calmora",
    href: "https://github.com/asterhyphen/psychology-assist/",
    category: "college-projects",
    icon: calmoraIcon,
    description: "Psychology assistance platform offering guided mental wellness support and check-ins.",
  },
];
