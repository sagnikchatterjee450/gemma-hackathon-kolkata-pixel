"use client";

import { motion } from "framer-motion";
import jsPDF from "jspdf";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  Award,
  Bell,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  CloudOff,
  Download,
  Flame,
  GraduationCap,
  Languages,
  Lightbulb,
  Menu,
  Mic,
  Play,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Star,
  Users,
  Wifi
} from "lucide-react";

type TutorMessage = {
  role: "student" | "tutor";
  text: string;
};

type Language = "English" | "Hindi" | "Bengali";

type SpeechRecognitionResultLike = {
  0: {
    transcript: string;
  };
};

type SpeechRecognitionEventLike = {
  results: {
    [index: number]: SpeechRecognitionResultLike;
    length: number;
  };
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
};

type SpeechRecognitionWindow = Window &
  typeof globalThis & {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };

const learningPath = [
  {
    id: "fractions",
    title: "Fractions in daily life",
    subject: "Math",
    progress: 76,
    level: "Class 7",
    time: "22 min",
    status: "Continue",
    summary: "Use rotis, seed packets, and market weights to compare halves, quarters, and three-fourths.",
    activity: "Drag 4 seed packets into equal groups, then write the fraction used.",
    nextStep: "Complete 3 practice questions to unlock equivalent fractions."
  },
  {
    id: "soil",
    title: "Soil, crops, and nutrients",
    subject: "Science",
    progress: 48,
    level: "Class 7",
    time: "18 min",
    status: "Practice",
    summary: "Learn nitrogen, phosphorus, and potassium through crops seen around the village.",
    activity: "Match each nutrient to a crop symptom and choose the best recovery action.",
    nextStep: "Review nitrogen first because the quiz predicts a weak spot there."
  },
  {
    id: "reading",
    title: "Reading: The village well",
    subject: "English",
    progress: 91,
    level: "Class 6",
    time: "12 min",
    status: "Review",
    summary: "Practice inference and vocabulary with a short story about sharing water fairly.",
    activity: "Read one paragraph aloud, then answer two meaning questions.",
    nextStep: "Try the voice tutor to practice pronunciation."
  },
  {
    id: "hindi",
    title: "Hindi grammar: संज्ञा और क्रिया",
    subject: "Hindi",
    progress: 64,
    level: "Class 7",
    time: "15 min",
    status: "Start",
    summary: "Identify nouns and verbs in simple classroom and farming sentences.",
    activity: "Tap each word in a sentence and classify it as noun or verb.",
    nextStep: "Ask the tutor for three practice sentences in Hindi."
  }
];

const weeklyProgress = [
  { day: "Mon", score: 62 },
  { day: "Tue", score: 68 },
  { day: "Wed", score: 71 },
  { day: "Thu", score: 69 },
  { day: "Fri", score: 82 },
  { day: "Sat", score: 88 },
  { day: "Sun", score: 92 }
];

const masteryData = [
  { topic: "Fractions", value: 82, color: "#2f7d5c" },
  { topic: "Reading", value: 74, color: "#2563eb" },
  { topic: "Science", value: 61, color: "#d97706" },
  { topic: "Hindi", value: 68, color: "#be123c" }
];

const quizQuestions = [
  {
    question: "A farmer used 3/4 of a field for wheat. What part is left?",
    answer: "1/4",
    hint: "One whole field is 4/4.",
    options: ["1/4", "2/4", "3/4"]
  },
  {
    question: "Which nutrient helps plants grow strong leaves?",
    answer: "Nitrogen",
    hint: "It is often marked as N in fertilizer.",
    options: ["Potassium", "Nitrogen", "Calcium"]
  },
  {
    question: "Choose the correct past tense: She ___ to school.",
    answer: "went",
    hint: "It is the irregular past form of go.",
    options: ["go", "went", "going"]
  }
];

const initialTutorMessages: TutorMessage[] = [
  {
    role: "student",
    text: "I understand 1/2, but 3/4 still feels confusing."
  },
  {
    role: "tutor",
    text: "Imagine four equal rotis. If three are eaten, 3 out of 4 parts are used. The number on top tells how many parts."
  },
  {
    role: "student",
    text: "So 1/4 is one roti out of four?"
  },
  {
    role: "tutor",
    text: "Exactly. Now try: if two out of four are eaten, that is 2/4, which is also 1/2."
  }
];

const students = [
  { name: "Asha", className: "7A", risk: "On track", score: 88, focus: "Equivalent fractions", attendance: "96%" },
  { name: "Ravi", className: "7A", risk: "Needs help", score: 54, focus: "Fraction basics", attendance: "68%" },
  { name: "Meena", className: "6B", risk: "Improving", score: 72, focus: "Reading fluency", attendance: "84%" },
  { name: "Iqbal", className: "8A", risk: "On track", score: 81, focus: "Crop nutrients", attendance: "91%" }
];

const StatCard = ({
  icon: Icon,
  label,
  value,
  tone
}: {
  icon: typeof Sparkles;
  label: string;
  value: string;
  tone: string;
}) => (
  <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
      </div>
      <div className={`grid h-11 w-11 place-items-center rounded-lg ${tone}`}>
        <Icon aria-hidden="true" className="h-5 w-5" />
      </div>
    </div>
  </div>
);

const IconButton = ({
  label,
  onClick,
  children
}: {
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
}) => (
  <button
    aria-label={label}
    className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700"
    onClick={onClick}
    title={label}
    type="button"
  >
    {children}
  </button>
);

export default function Home() {
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [lessonStarted, setLessonStarted] = useState(false);
  const [selectedLessonId, setSelectedLessonId] = useState(learningPath[0].id);
  const [syncing, setSyncing] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Ready for today's lesson.");
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [language, setLanguage] = useState<Language>("English");
  const [tutorInput, setTutorInput] = useState("");
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>(initialTutorMessages);
  const [tutorStarted, setTutorStarted] = useState(false);
  const [tutorTyping, setTutorTyping] = useState(false);
  const [voiceState, setVoiceState] = useState<"idle" | "listening" | "unsupported">("idle");
  const [revealedAnswers, setRevealedAnswers] = useState<number[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [masteryFocus, setMasteryFocus] = useState(masteryData[0].topic);
  const [selectedStudentName, setSelectedStudentName] = useState(students[0].name);

  const subjects = useMemo(() => ["All", ...Array.from(new Set(learningPath.map((lesson) => lesson.subject)))], []);
  const selectedLesson = learningPath.find((lesson) => lesson.id === selectedLessonId) ?? learningPath[0];
  const selectedStudent = students.find((student) => student.name === selectedStudentName) ?? students[0];
  const quizScore = quizQuestions.reduce(
    (score, question, index) => score + (quizAnswers[index] === question.answer ? 1 : 0),
    0
  );
  const filteredLessons = learningPath.filter((lesson) => {
    const matchesSubject = subjectFilter === "All" || lesson.subject === subjectFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      lesson.title.toLowerCase().includes(query) ||
      lesson.subject.toLowerCase().includes(query) ||
      lesson.summary.toLowerCase().includes(query);

    return matchesSubject && matchesSearch;
  });

  const languageLabel: Record<Language, string> = {
    English: "Ask in English",
    Hindi: "हिंदी में पूछें",
    Bengali: "বাংলায় প্রশ্ন করুন"
  };

  const getTutorReply = (question: string) => {
    const lowerQuestion = question.toLowerCase();
    const opener =
      language === "Hindi"
        ? "अच्छा सवाल है।"
        : language === "Bengali"
          ? "ভালো প্রশ্ন।"
          : "That is a good question.";

    const lessonContext = `Since you are working on "${selectedLesson.title}", I will connect it to that lesson.`;

    if (lowerQuestion.includes("fraction") || lowerQuestion.includes("1/") || lowerQuestion.includes("3/4")) {
      return `${opener} ${lessonContext} Think of one whole field as 4 equal parts. If wheat uses 3 parts, only 1 part is left, so the leftover is 1/4. Quick check for you: if 2 of the 4 parts are used, what fraction is left?`;
    }

    if (lowerQuestion.includes("soil") || lowerQuestion.includes("crop") || lowerQuestion.includes("nitrogen")) {
      return `${opener} ${lessonContext} Nitrogen is like leaf food for the plant. When a crop has pale leaves and weak growth, that is often a clue that nitrogen is low. A village example would be adding compost or the right fertilizer before the next watering. What symptom did you notice in the question?`;
    }

    if (
      lowerQuestion.includes("read") ||
      lowerQuestion.includes("english") ||
      lowerQuestion.includes("grammar") ||
      lowerQuestion.includes("verb") ||
      lowerQuestion.includes("tense")
    ) {
      return `${opener} Read the sentence once for meaning first, not for marks. Then ask: who is doing something, and what action are they doing? That action word usually tells you the verb and tense. Send me one sentence and I will mark it with you.`;
    }

    if (lowerQuestion.includes("hint") || lowerQuestion.includes("help") || lowerQuestion.includes("stuck")) {
      return `${opener} No problem. Tell me the exact line where you got stuck. I will give you only the next small hint first, then we can solve it together if you still want help.`;
    }

    if (lowerQuestion.includes("quiz") || lowerQuestion.includes("answer")) {
      return `${opener} I will not just give the answer immediately. First, look at the hint and remove one option that cannot be right. Then choose between the remaining two. Which option are you leaning toward?`;
    }

    if (language === "Hindi") {
      return `अच्छा, चलो इसे धीरे-धीरे समझते हैं। तुम अभी "${selectedLesson.title}" पढ़ रहे हो, इसलिए मैं उसी पाठ से उदाहरण दूंगा। पहले बताओ: सवाल में तुम्हें कौन सा शब्द या कदम सबसे मुश्किल लग रहा है?`;
    }

    if (language === "Bengali") {
      return `ঠিক আছে, আমরা ধাপে ধাপে করব। তুমি এখন "${selectedLesson.title}" পড়ছ, তাই ওই পাঠ থেকেই উদাহরণ নেব। কোন অংশটা সবচেয়ে কঠিন লাগছে?`;
    }

    return `${opener} I am with you. Let me understand your doubt first: are you confused about the idea, the calculation, or the wording of the question? If you tell me that, I can explain it in the shortest useful way.`;
  };

  const scrollToSection = (label: string) => {
    setActiveSection(label);
    const sectionId = label.toLowerCase().replaceAll(" ", "-");
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const startLesson = () => {
    setLessonStarted(true);
    setStatusMessage(`Lesson started: ${selectedLesson.title}. AI hints are ready.`);
    scrollToSection("Learning Path");
  };

  const syncContent = () => {
    setSyncing(true);
    setStatusMessage("Syncing offline lessons and quiz attempts...");
    window.setTimeout(() => {
      setSyncing(false);
      setStatusMessage("Sync complete: 18 lessons and 9 quizzes are ready offline.");
    }, 900);
  };

  const startAiTutor = () => {
    setTutorStarted(true);
    setStatusMessage("AI tutor session started.");
    setTutorMessages((messages) => {
      if (tutorStarted) {
        return messages;
      }

      return [
        ...messages,
        {
          role: "tutor",
          text: "I am ready. Ask me a question, or use Voice Tutor and I will turn your speech into a lesson."
        }
      ];
    });
    scrollToSection("AI Tutor");
  };

  const sendTutorMessage = async (text = tutorInput) => {
    const cleanText = text.trim();

    if (!cleanText) {
      setStatusMessage("Type or speak a question for the AI tutor.");
      return;
    }

    setTutorMessages((messages) => [...messages, { role: "student", text: cleanText }]);
    setTutorInput("");
    setTutorStarted(true);
    setTutorTyping(true);
    setStatusMessage("AI tutor is thinking...");
    scrollToSection("AI Tutor");

    try {
      const res = await fetch("http://localhost:8000/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: cleanText, language, lessonTitle: selectedLesson.title })
      });

      if (res.ok) {
        const data = await res.json();
        const reply = data.reply ?? getTutorReply(cleanText);
        setTutorMessages((messages) => [...messages, { role: "tutor", text: reply }]);
        setStatusMessage("AI tutor answered. Try the follow-up question.");
      } else {
        // fallback to local reply generator
        setTutorMessages((messages) => [...messages, { role: "tutor", text: getTutorReply(cleanText) }]);
        setStatusMessage("AI tutor answered (local fallback).");
      }
    } catch (err) {
      setTutorMessages((messages) => [...messages, { role: "tutor", text: getTutorReply(cleanText) }]);
      setStatusMessage("AI tutor answered (offline fallback).");
    } finally {
      setTutorTyping(false);
    }
  };

  const startVoiceTutor = () => {
    const speechWindow = window as SpeechRecognitionWindow;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

    scrollToSection("AI Tutor");

    if (!Recognition) {
      setVoiceState("unsupported");
      setStatusMessage("Voice tutor needs a browser with speech recognition. You can still type the question.");
      setTutorMessages((messages) => [
        ...messages,
        {
          role: "tutor",
          text: "Voice input is not available in this browser, but I am ready here. Type your doubt and I will explain it."
        }
      ]);
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setTutorInput(transcript);
      sendTutorMessage(transcript);
    };
    recognition.onerror = () => {
      setVoiceState("idle");
      setStatusMessage("Voice tutor could not hear clearly. Try again or type the question.");
    };
    recognition.onend = () => {
      setVoiceState("idle");
    };

    setVoiceState("listening");
    setStatusMessage("Voice tutor is listening...");
    recognition.start();
  };

  const toggleAnswer = (index: number) => {
    setRevealedAnswers((answers) =>
      answers.includes(index) ? answers.filter((answer) => answer !== index) : [...answers, index]
    );
  };

  const answerQuiz = (index: number, answer: string) => {
    setQuizAnswers((answers) => ({ ...answers, [index]: answer }));
    setStatusMessage(
      answer === quizQuestions[index].answer
        ? "Correct. Your quiz score updated."
        : "Good try. Check the hint and try another answer."
    );
  };

  const resetQuiz = () => {
    setQuizAnswers({});
    setRevealedAnswers([]);
    setStatusMessage("Quiz reset. Try it again from question 1.");
  };

  const chooseLesson = (lessonId: string) => {
    const lesson = learningPath.find((item) => item.id === lessonId);
    setSelectedLessonId(lessonId);
    setLessonStarted(false);
    setStatusMessage(lesson ? `Opened lesson: ${lesson.title}` : "Opened lesson.");
  };

  const downloadReport = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("RuralAI Teacher - Student Progress Report", 18, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text("Student: Asha Kumari | Class 7A | Village Learning Center", 18, 32);
    doc.text("Overall mastery: 82% | Streak: 14 days | Offline lessons synced: 18", 18, 42);
    learningPath.forEach((item, index) => {
      const y = 58 + index * 16;
      doc.setFont("helvetica", "bold");
      doc.text(item.title, 18, y);
      doc.setFont("helvetica", "normal");
      doc.text(`${item.subject} - ${item.progress}% complete - ${item.status}`, 18, y + 7);
    });
    doc.save("ruralai-progress-report.pdf");
    setStatusMessage("PDF report downloaded.");
  };

  return (
    <main className="min-h-screen bg-[#f5f7f2] text-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-r border-slate-200 bg-[#10231c] p-6 text-white lg:block">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-400 text-[#10231c]">
              <GraduationCap aria-hidden="true" className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-bold">RuralAI Teacher</p>
              <p className="text-sm text-emerald-100">Village Learning Hub</p>
            </div>
          </div>

          <nav className="mt-10 space-y-2">
            {[
              ["Dashboard", BookOpen],
              ["AI Tutor", BrainCircuit],
              ["Quiz Lab", ClipboardCheck],
              ["Teacher View", Users],
              ["Reports", Award]
            ].map(([label, Icon]) => (
              <button
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold transition ${
                  activeSection === label ? "bg-white/15 text-white" : "text-emerald-50 hover:bg-white/10"
                }`}
                key={label as string}
                onClick={() => {
                  if (label === "AI Tutor") {
                    startAiTutor();
                    return;
                  }

                  if (label === "Reports") {
                    downloadReport();
                    return;
                  }

                  scrollToSection(label as string);
                }}
                type="button"
              >
                <Icon aria-hidden="true" className="h-5 w-5" />
                {label as string}
              </button>
            ))}
          </nav>

          <div className="mt-10 rounded-lg bg-white/10 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CloudOff aria-hidden="true" className="h-4 w-4 text-amber-300" />
              Offline pack ready
            </div>
            <p className="mt-3 text-sm leading-6 text-emerald-50">
              42 lessons, 9 quizzes, and voice prompts are cached for low-network classrooms.
            </p>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-[#f5f7f2]/95 px-4 py-4 backdrop-blur md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <IconButton label="Open navigation" onClick={() => scrollToSection("Dashboard")}>
                  <Menu aria-hidden="true" className="h-5 w-5" />
                </IconButton>
                <div>
                  <p className="text-sm font-semibold text-emerald-700">Good morning, Asha</p>
                  <h1 className="text-xl font-bold md:text-2xl">Learning Dashboard</h1>
                  <p className="mt-1 text-sm text-slate-500">{statusMessage}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label className="hidden h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-500 shadow-sm sm:flex">
                  <Search aria-hidden="true" className="h-4 w-4" />
                  <input
                    aria-label="Search lessons"
                    className="w-36 bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search lessons"
                    value={searchQuery}
                  />
                </label>
                <div className="hidden gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm md:flex">
                  {(["English", "Hindi", "Bengali"] as Language[]).map((item) => (
                    <button
                      className={`rounded-md px-3 py-2 text-xs font-bold transition ${
                        language === item ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"
                      }`}
                      key={item}
                      onClick={() => {
                        setLanguage(item);
                        setStatusMessage(`Tutor language set to ${item}.`);
                      }}
                      type="button"
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <IconButton label="Sync content" onClick={syncContent}>
                  <RefreshCw aria-hidden="true" className={`h-5 w-5 ${syncing ? "animate-spin" : ""}`} />
                </IconButton>
                <IconButton label="Notifications" onClick={() => setNotificationsOpen((open) => !open)}>
                  <Bell aria-hidden="true" className="h-5 w-5" />
                </IconButton>
                <button
                  className="flex h-10 items-center gap-2 rounded-lg bg-[#10231c] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#19382d]"
                  onClick={downloadReport}
                  type="button"
                >
                  <Download aria-hidden="true" className="h-4 w-4" />
                  Report
                </button>
              </div>
            </div>
            {notificationsOpen ? (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
                Ravi needs fraction practice, Meena completed the science quiz, and the offline pack is ready.
              </div>
            ) : null}
          </header>

          <div className="space-y-6 p-4 md:p-8">
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" id="dashboard">
              <StatCard icon={Star} label="Mastery" tone="bg-emerald-100 text-emerald-800" value="82%" />
              <StatCard icon={Flame} label="Learning streak" tone="bg-amber-100 text-amber-800" value="14 days" />
              <StatCard icon={Wifi} label="Synced lessons" tone="bg-blue-100 text-blue-800" value="18" />
              <StatCard icon={Languages} label="Tutor language" tone="bg-rose-100 text-rose-800" value={language} />
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
                initial={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.4 }}
              >
                <div className="grid gap-5 p-5 lg:grid-cols-[1fr_300px]">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                      <Sparkles aria-hidden="true" className="h-4 w-4" />
                      Gemma guided plan
                    </div>
                    <h2 className="mt-3 max-w-2xl text-3xl font-bold leading-tight">
                      {selectedLesson.title}
                    </h2>
                    <p className="mt-4 max-w-2xl leading-7 text-slate-600">
                      {selectedLesson.summary}
                    </p>
                    <div className="mt-4 rounded-lg bg-emerald-50 p-4 text-sm font-medium leading-6 text-emerald-900">
                      {selectedLesson.activity}
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button className="flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-bold text-white transition hover:bg-emerald-800" onClick={startLesson} type="button">
                        <Play aria-hidden="true" className="h-4 w-4" />
                        {lessonStarted ? "Lesson Running" : "Start Lesson"}
                      </button>
                      <button className="flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700" onClick={startVoiceTutor} type="button">
                        <Mic aria-hidden="true" className="h-4 w-4" />
                        {voiceState === "listening" ? "Listening..." : "Voice Tutor"}
                      </button>
                    </div>
                  </div>
                  <div className="relative min-h-[250px] overflow-hidden rounded-lg bg-[#efe5d0] p-4">
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-[#88b06a]" />
                    <div className="absolute left-8 top-9 h-20 w-28 rounded-lg bg-[#d97706] shadow-lg" />
                    <div className="absolute left-4 top-16 h-16 w-36 rounded-lg bg-[#f8fafc] shadow-md" />
                    <div className="absolute right-5 top-7 h-32 w-24 rounded-lg bg-[#2563eb] shadow-lg" />
                    <div className="absolute right-10 top-16 h-14 w-14 rounded-full bg-[#facc15]" />
                    <div className="absolute bottom-7 left-7 right-7 rounded-lg bg-white/90 p-3 shadow-lg">
                      <p className="text-sm font-bold text-slate-900">Local example</p>
                      <p className="mt-1 text-xs leading-5 text-slate-600">3 of 4 seed packets = 3/4 of the supply</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">Weekly growth</p>
                    <h2 className="mt-1 text-xl font-bold">Score trend</h2>
                  </div>
                  <CheckCircle2 aria-hidden="true" className="h-6 w-6 text-emerald-700" />
                </div>
                <div className="mt-4 h-64">
                  <ResponsiveContainer height="100%" width="100%">
                    <AreaChart data={weeklyProgress} margin={{ left: -20, right: 8, top: 10 }}>
                      <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                      <XAxis dataKey="day" tickLine={false} />
                      <YAxis domain={[40, 100]} tickLine={false} />
                      <Tooltip />
                      <Area dataKey="score" fill="#bbf7d0" stroke="#2f7d5c" strokeWidth={3} type="monotone" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
              <div className="scroll-mt-28 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" id="learning-path">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">Today</p>
                    <h2 className="mt-1 text-xl font-bold">Learning Path</h2>
                  </div>
                  <BookOpen aria-hidden="true" className="h-6 w-6 text-emerald-700" />
                </div>
                <div className="mt-5 space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {subjects.map((subject) => (
                      <button
                        className={`rounded-md px-3 py-2 text-xs font-bold transition ${
                          subjectFilter === subject
                            ? "bg-emerald-700 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-emerald-50"
                        }`}
                        key={subject}
                        onClick={() => setSubjectFilter(subject)}
                        type="button"
                      >
                        {subject}
                      </button>
                    ))}
                  </div>
                  {filteredLessons.map((item) => (
                    <button
                      className={`w-full rounded-lg border p-4 text-left transition hover:border-emerald-300 hover:bg-emerald-50 ${
                        selectedLessonId === item.id ? "border-emerald-400 bg-emerald-50" : "border-slate-200"
                      }`}
                      key={item.title}
                      onClick={() => chooseLesson(item.id)}
                      type="button"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold">{item.title}</p>
                          <p className="mt-1 text-sm text-slate-500">
                            {item.subject} • {item.level} • {item.time}
                          </p>
                        </div>
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">
                          {item.status}
                        </span>
                      </div>
                      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${item.progress}%` }} />
                      </div>
                    </button>
                  ))}
                  {filteredLessons.length === 0 ? (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-500">
                      No lessons match that search.
                    </div>
                  ) : null}
                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm font-bold text-slate-900">Selected lesson plan</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{selectedLesson.nextStep}</p>
                  </div>
                </div>
              </div>

              <div className="scroll-mt-28 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" id="ai-tutor">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">Gemma Tutor</p>
                    <h2 className="mt-1 text-xl font-bold">Conversation</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-bold text-white transition hover:bg-blue-800"
                      onClick={startAiTutor}
                      type="button"
                    >
                      {tutorStarted ? "Tutor Active" : "Start AI Tutor"}
                    </button>
                    <BrainCircuit aria-hidden="true" className="h-6 w-6 text-blue-700" />
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  {tutorMessages.map((message, index) => (
                    <div
                      className={`max-w-[86%] rounded-lg px-4 py-3 text-sm leading-6 ${
                        message.role === "tutor"
                          ? "bg-blue-50 text-slate-800"
                          : "ml-auto bg-emerald-700 text-white"
                      }`}
                      key={`${message.role}-${index}`}
                    >
                      {message.text}
                    </div>
                  ))}
                  {tutorTyping ? (
                    <div className="max-w-[86%] rounded-lg bg-blue-50 px-4 py-3 text-sm font-medium text-slate-600">
                      Gemma Tutor is thinking...
                    </div>
                  ) : null}
                </div>
                <div className="mt-5 flex gap-2">
                  <input
                    aria-label="Ask the AI tutor"
                    className="min-h-11 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white"
                    onChange={(event) => setTutorInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        sendTutorMessage();
                      }
                    }}
                    placeholder="Ask in Hindi, English, or voice..."
                    value={tutorInput}
                  />
                  <button
                    aria-label="Voice tutor"
                    className={`grid h-11 w-11 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700 ${
                      voiceState === "listening" ? "ring-2 ring-emerald-300" : ""
                    }`}
                    onClick={startVoiceTutor}
                    type="button"
                  >
                    <Mic aria-hidden="true" className="h-5 w-5" />
                  </button>

                  <button aria-label="Send message" className="grid h-11 w-11 place-items-center rounded-lg bg-blue-700 text-white transition hover:bg-blue-800" onClick={() => sendTutorMessage()} type="button">
                    <Send aria-hidden="true" className="h-5 w-5" />
                  </button>
                </div>
                {voiceState === "unsupported" ? (
                  <p className="mt-3 text-sm font-medium text-amber-700">
                    Voice input is unavailable in this browser, so text chat is active.
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  {[languageLabel[language], "Explain fractions", "Give me a science hint"].map((prompt) => (
                    <button
                      className="rounded-md bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
                      key={prompt}
                      onClick={() => sendTutorMessage(prompt)}
                      type="button"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-3">
              <div className="scroll-mt-28 rounded-lg border border-slate-200 bg-white p-5 shadow-sm xl:col-span-1" id="quiz-lab">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Mastery Map</h2>
                  <Award aria-hidden="true" className="h-6 w-6 text-amber-700" />
                </div>
                <div className="mt-5 h-64">
                  <ResponsiveContainer height="100%" width="100%">
                    <BarChart data={masteryData} layout="vertical" margin={{ left: 12, right: 18 }}>
                      <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                      <XAxis domain={[0, 100]} type="number" />
                      <YAxis dataKey="topic" type="category" width={72} />
                      <Tooltip />
                      <Bar
                        dataKey="value"
                        radius={[0, 6, 6, 0]}
                        onClick={(data: unknown) => {
                          const entry = data as { topic?: string; payload?: { topic?: string } };
                          const topic = entry?.topic ?? entry?.payload?.topic;
                          if (typeof topic === "string") setMasteryFocus(topic);
                        }}
                      >
                        {masteryData.map((entry) => (
                          <Cell fill={entry.color} key={entry.topic} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm font-medium text-slate-600">
                  Focus topic: <span className="font-bold text-slate-900">{masteryFocus}</span>
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm xl:col-span-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">Quiz Lab</h2>
                    <p className="mt-1 text-sm font-semibold text-slate-500">
                      Score: {quizScore}/{quizQuestions.length}
                    </p>
                  </div>
                  <button
                    aria-label="Reset quiz"
                    className="grid h-9 w-9 place-items-center rounded-lg bg-amber-100 text-amber-800 transition hover:bg-amber-200"
                    onClick={resetQuiz}
                    type="button"
                  >
                    <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-5 space-y-3">
                  {quizQuestions.map((item, index) => (
                    <div className="rounded-lg bg-amber-50 p-4" key={item.question}>
                      <p className="text-xs font-bold uppercase text-amber-700">Question {index + 1}</p>
                      <p className="mt-2 font-semibold">{item.question}</p>
                      <p className="mt-2 text-sm text-slate-600">Hint: {item.hint}</p>
                      <div className="mt-3 grid gap-2">
                        {item.options.map((option) => {
                          const selected = quizAnswers[index] === option;
                          const correct = option === item.answer;

                          return (
                            <button
                              className={`rounded-md border px-3 py-2 text-left text-sm font-bold transition ${
                                selected && correct
                                  ? "border-emerald-300 bg-emerald-100 text-emerald-900"
                                  : selected
                                    ? "border-rose-200 bg-rose-100 text-rose-800"
                                    : "border-transparent bg-white text-slate-700 hover:border-amber-200"
                              }`}
                              key={option}
                              onClick={() => answerQuiz(index, option)}
                              type="button"
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        className="mt-3 rounded-md bg-white px-3 py-2 text-xs font-bold text-amber-800 shadow-sm transition hover:bg-amber-100"
                        onClick={() => toggleAnswer(index)}
                        type="button"
                      >
                        {revealedAnswers.includes(index) ? "Hide Answer" : "Show Answer"}
                      </button>
                      {revealedAnswers.includes(index) ? (
                        <p className="mt-2 text-sm font-bold text-slate-900">Answer: {item.answer}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              <div className="scroll-mt-28 rounded-lg border border-slate-200 bg-white p-5 shadow-sm xl:col-span-1" id="teacher-view">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Teacher Watchlist</h2>
                  <Users aria-hidden="true" className="h-6 w-6 text-rose-700" />
                </div>
                <div className="mt-5 space-y-3">
                  {students.map((student) => (
                    <button
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition hover:border-rose-200 hover:bg-rose-50 ${
                        selectedStudentName === student.name ? "border-rose-300 bg-rose-50" : "border-slate-200"
                      }`}
                      key={student.name}
                      onClick={() => {
                        setSelectedStudentName(student.name);
                        setStatusMessage(`Teacher view opened for ${student.name}.`);
                      }}
                      type="button"
                    >
                      <div>
                        <p className="font-bold">{student.name}</p>
                        <p className="text-sm text-slate-500">{student.className} • {student.risk}</p>
                      </div>
                      <p className="text-lg font-bold text-slate-900">{student.score}%</p>
                    </button>
                  ))}
                </div>
                <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                  <p className="font-bold text-slate-900">{selectedStudent.name}</p>
                  <p>Focus: {selectedStudent.focus}</p>
                  <p>Attendance: {selectedStudent.attendance}</p>
                </div>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
