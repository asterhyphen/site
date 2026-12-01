import geocamIcon from "../../assets/icons/Geocam.svg";
import hisaabIcon from "../../assets/icons/Hisaab.svg";
import icqsIcon from "../../assets/icons/ICQS.svg";
import migraineIcon from "../../assets/icons/Migraine Tracker.svg";
import adhkarIcon from "../../assets/icons/Adhkar.svg";
import fileIcon from "../../assets/icons/File Sorter.svg";
import facultyIcon from "../../assets/icons/Faculty Availability Checker.svg";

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
    description: "Add to home screen and recite your adhkars with ease. The site switches between morning adhkars, evening adhkars and sleep adhkars automatically according to the time of the day.",
  },
  {
    label: "File Sorter According to Date",
    href: "https://github.com/asterhyphen/sort",
    category: "tools",
    icon: fileIcon,
    description: "Sort and rename files in a folder according to date of creation.",
  },
  {
    label: "Hisaab",
    href: "https://github.com/asterhyphen/hisaab",
    category: "websites-apps",
    icon: hisaabIcon,
    description: "Easy to use expense tracker to manage from whom you are supposed to take or give money. Also shows statistics and detailed insights and analytics.",
  },
  {
    label: "In-Campus Queue System",
    href: "https://github.com/asterhyphen/campus-queue-priority",
    category: "college-projects",
    icon: icqsIcon,
    description: "Manage different queues and assign different roles to different email IDs. Also manage priority.",
  },
  {
    label: "Geo-Tag Camera",
    href: "https://github.com/asterhyphen/geotag-camera",
    category: "websites-apps",
    icon: geocamIcon,
    description: "Click geotag pictures and add frames or filters without being interrupted by any ads.",
  },
  {
    label: "Migraine Tracker",
    href: "https://github.com/asterhyphen/migraine-tracker",
    category: "websites-apps",
    icon: migraineIcon,
    description: "Track your migraines and triggers. Also shows statistics and detailed insights and analytics.",
  },
  {
    label: "Faculty Availability Checker",
    href: "https://github.com/asterhyphen/faculty-availability",
    category: "college-projects",
    icon: facultyIcon,
    description: "Login using your USN and verify if the faculties of your department are available or not.",
  },
];
