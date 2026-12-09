import { GraduationCap, School } from "lucide-react";

// Ordered bottom-to-top (index 0 = lowest, index 3 = current/top)
export const EDU_LEVELS = [
  {
    key: "10th",
    label: "10th",
    tag: "70%",
    status: "Completed",
    statusOk: true,
    title: "Secondary (10th)",
    institute: "Swami Vivekanand Sr. Sec. School",
    period: undefined,       // TODO: add real value
    board: undefined,        // TODO: add real value
    tiles: [
      { caption: "Level",   value: "Secondary" },
      { caption: "Score",   value: "70%"        },
      { caption: "Status",  value: "Completed"  },
    ],
    desc: "Completed secondary education with a solid academic base across core subjects with consistent performance.",
    highlights: [
      "Solid base across core subjects",
      "Consistent performance",
      "Scored 70% overall",
    ],
    subjects: ["Mathematics", "Science", "English", "Hindi"],
    accent: "#14b8a6",
    accentRgb: "20,184,166",
    Icon: School,
  },
  {
    key: "12th",
    label: "12th",
    tag: "78%",
    status: "Completed",
    statusOk: true,
    title: "Higher Secondary (12th)",
    institute: "Swami Vivekanand Sr. Sec. School",
    period: undefined,       // TODO: add real value
    board: undefined,        // TODO: add real value
    stream: undefined,       // TODO: add real value
    tiles: [
      { caption: "Level",   value: "Higher Secondary" },
      { caption: "Score",   value: "78%"               },
      { caption: "Status",  value: "Completed"         },
    ],
    desc: "Completed higher secondary education with a strong academic foundation and consistent performance across all subjects.",
    highlights: [
      "Strong academic foundation",
      "Consistent across all subjects",
      "Scored 78% overall",
    ],
    subjects: ["Science", "Mathematics", "English", "Hindi"],
    accent: "#3b82f6",
    accentRgb: "59,130,246",
    Icon: School,
  },
  {
    key: "bca",
    label: "BCA",
    tag: "Graduate",
    status: "Completed",
    statusOk: true,
    title: "Bachelor of Computer Applications (BCA)",
    institute: "Modi Institute of Management and Technology",
    period: undefined,       // TODO: add real value
    university: undefined,   // TODO: add real value
    grade: undefined,        // TODO: add real value
    tiles: [
      { caption: "Level",   value: "Graduate"          },
      { caption: "Focus",   value: "Web and Software"  },
      { caption: "Status",  value: "Completed"         },
    ],
    desc: "Completed BCA with strong foundations in programming, data structures, web development, and modern software engineering practices.",
    highlights: [
      "Programming foundations",
      "Data structures",
      "Web development",
      "Modern software engineering practices",
    ],
    subjects: ["Web Development", "Programming", "DBMS", "Networking"],
    accent: "#9333ea",
    accentRgb: "147,51,234",
    Icon: GraduationCap,
  },
  {
    key: "now",
    label: "Now",
    tag: "10 months",
    status: "In progress",
    statusOk: false,
    title: "Full Stack Developer",
    institute: "MERN stack, self-learning and real projects",
    tiles: [
      { caption: "Level",       value: "Working"   },
      { caption: "Experience",  value: "10 months" },
      { caption: "Projects",    value: "10+"       },
    ],
    desc: "Building real-world projects with the MERN stack and modern technologies like Next.js, Redux Toolkit and JWT authentication.",
    highlights: [
      "Built 10+ real-world projects",
      "Freelance and full-stack work",
      "Next.js, Tailwind CSS, Node.js, MongoDB",
    ],
    subjects: ["React", "Next.js", "Node.js", "MongoDB", "Tailwind CSS"],
    accent: "#f59e0b",
    accentRgb: "245,158,11",
    Icon: GraduationCap,
  },
];
