import {
  SiReact, SiNextdotjs, SiJavascript, SiHtml5, SiCss,
  SiTailwindcss, SiRedux, SiNodedotjs, SiExpress,
  SiMongodb, SiMongoose, SiGit, SiGithub, SiPostman, SiJsonwebtokens,
} from "react-icons/si";
import { Plug, Code2 } from "lucide-react";

export const TABS = [
  {
    id: "frontend",
    label: "Frontend",
    accent: "#3b82f6",
    accentRgb: "59,130,246",
    skills: [
      { name: "React.js",      Icon: SiReact,        level: 85 },
      { name: "Next.js",       Icon: SiNextdotjs,    level: 88 },
      { name: "JavaScript",    Icon: SiJavascript,   level: 88 },
      { name: "HTML5",         Icon: SiHtml5,        level: 95 },
      { name: "CSS3",          Icon: SiCss,          level: 98 },
      { name: "Tailwind CSS",  Icon: SiTailwindcss,  level: 85 },
      { name: "Redux Toolkit", Icon: SiRedux,        level: 75 },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    accent: "#22c55e",
    accentRgb: "34,197,94",
    skills: [
      { name: "Node.js",    Icon: SiNodedotjs, level: 85 },
      { name: "Express.js", Icon: SiExpress,   level: 85 },
      { name: "REST API",   Icon: Plug,        level: 90 },
      { name: "JWT Auth",   Icon: SiJsonwebtokens, level: 80 },
    ],
  },
  {
    id: "database",
    label: "Database",
    accent: "#a855f7",
    accentRgb: "168,85,247",
    skills: [
      { name: "MongoDB",  Icon: SiMongodb,  level: 80 },
      { name: "Mongoose", Icon: SiMongoose, level: 80 },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    accent: "#f59e0b",
    accentRgb: "245,158,11",
    skills: [
      { name: "Git",     Icon: SiGit,     level: 85 },
      { name: "GitHub",  Icon: SiGithub,  level: 85 },
      { name: "Postman", Icon: SiPostman, level: 80 },
      { name: "VS Code", Icon: Code2,     level: 90 },
    ],
  },
];
