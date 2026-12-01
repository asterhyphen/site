export type SocialItem = {
  label: string;
  href: string;
  icon: "linkedin" | "github" | "instagram" | "email";
};

export const intro = [
  { text: "Professional Pani Puri Enjoyer, Coffee enthusiast and Doomscroller." },
];

export const about = [
  "Third-year Information Science and Engineering student.",
  "Student of Life for life.",
  "I read code, I write bugs.",
  "I can't be no ethical hacker, i will try breaking into things and end up breaking things.",
];

export const socials: SocialItem[] = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ahmed-s-284bb7359",
    icon: "linkedin",
  },
  { label: "Github", href: "https://github.com/asterhyphen", icon: "github" },
  {
    label: "Instagram",
    href: "https://www.instagram.com/aster.hyphen/",
    icon: "instagram",
  },
  {
    label: "Email",
    href: "mailto&#58;ahmed&#64;asterhyphen&#46;xyz",
    icon: "email",
  },
];
