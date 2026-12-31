"use client";

import {
  AcademicTask,
  SubjectItem,
  SyllabusTopic,
  TopicStatus,
} from "@/types/tracker";
import {
  BookOpen,
  CalendarClock,
  CheckSquare,
  ExternalLink,
  Flame,
  GraduationCap,
  Link2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";

interface AcademicsViewProps {
  subjects: SubjectItem[];
  todayDate: string;
  onChange: (subjects: SubjectItem[]) => void;
}

const TOPIC_STATUSES: TopicStatus[] = [
  "Not Started",
  "In Progress",
  "Revised",
  "Mastered",
];

const STATUS_BADGE: Record<TopicStatus, string> = {
  "Not Started": "bg-black/8 dark:bg-white/10 text-[#5C637A] dark:text-[#9AA3BF]",
  "In Progress": "bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF]",
  Revised: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  Mastered: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

export function AcademicsView({
  subjects,
  todayDate,
  onChange,
}: AcademicsViewProps) {
  const [examPrepMode, setExamPrepMode] = useState(false);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(
    subjects[0]?.id ?? null
  );

  // Subject form fields
  const [subName, setSubName] = useState("");
  const [subCode, setSubCode] = useState("");
  const [subCredits, setSubCredits] = useState(4);
  const [subExamDate, setSubExamDate] = useState("");

  // Per-subject inline add states
  const [topicInput, setTopicInput] = useState<Record<string, string>>({});
  const [taskTitleInput, setTaskTitleInput] = useState<Record<string, string>>({});
  const [taskKindInput, setTaskKindInput] = useState<
    Record<string, "Lecture" | "Assignment">
  >({});
  const [taskDueInput, setTaskDueInput] = useState<Record<string, string>>({});
  const [taskPrioInput, setTaskPrioInput] = useState<
    Record<string, "High" | "Medium" | "Low">
  >({});
  const [linkLabelInput, setLinkLabelInput] = useState<Record<string, string>>({});
  const [linkUrlInput, setLinkUrlInput] = useState<Record<string, string>>({});

  // Header Stats
  const stats = useMemo(() => {
    const allTopics = subjects.flatMap((s) => s.topics);
    const completedTopics = allTopics.filter(
      (t) => t.status === "Revised" || t.status === "Mastered"
    ).length;
    const completionPct =
      allTopics.length > 0
        ? Math.round((completedTopics / allTopics.length) * 100)
        : 0;

    const allTasks = subjects.flatMap((s) => s.tasks);
    const lecturesWatched = allTasks.filter(
      (t) => t.kind === "Lecture" && t.done
    ).length;
    const pendingAssignments = allTasks.filter(
      (t) => t.kind === "Assignment" && !t.done
    ).length;

    // Closest upcoming exam date
    let nextExamDays: number | null = null;
    let nextExamLabel = "None set";
    if (todayDate) {
      const todayMs = new Date(`${todayDate}T12:00:00`).getTime();
      for (const s of subjects) {
        if (!s.examDate) continue;
        const diffDays = Math.ceil(
          (new Date(`${s.examDate}T12:00:00`).getTime() - todayMs) / 86400000
        );
        if (diffDays >= 0 && (nextExamDays === null || diffDays < nextExamDays)) {
          nextExamDays = diffDays;
          nextExamLabel = `${s.code || s.name} (${diffDays}d)`;
        }
      }
    }

    return {
      completionPct,
      lecturesWatched,
      pendingAssignments,
      nextExamLabel,
    };
  }, [subjects, todayDate]);

  const openAddSubject = () => {
    setEditingSubjectId(null);
    setSubName("");
    setSubCode("");
    setSubCredits(4);
    setSubExamDate("");
    setShowSubjectForm(true);
  };

  const openEditSubject = (s: SubjectItem) => {
    setEditingSubjectId(s.id);
    setSubName(s.name);
    setSubCode(s.code);
    setSubCredits(s.credits);
    setSubExamDate(s.examDate ?? "");
    setShowSubjectForm(true);
  };

  const saveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    if (editingSubjectId) {
      onChange(
        subjects.map((s) =>
          s.id === editingSubjectId
            ? {
                ...s,
                name: subName.trim(),
                code: subCode.trim().toUpperCase(),
                credits: Number(subCredits) || 4,
                examDate: subExamDate || undefined,
              }
            : s
        )
      );
    } else {
      const created: SubjectItem = {
        id: `subj-${Date.now()}`,
        name: subName.trim(),
        code: subCode.trim().toUpperCase() || "CS-4XX",
        credits: Number(subCredits) || 4,
        examDate: subExamDate || undefined,
        attendancePct: 100,
        notes: "",
        topics: [],
        tasks: [],
        links: [],
      };
      onChange([...subjects, created]);
      setExpandedId(created.id);
    }
    setShowSubjectForm(false);
  };

  const deleteSubject = (id: string) => {
    onChange(subjects.filter((s) => s.id !== id));
  };

  const updateSubject = (id: string, fn: (s: SubjectItem) => SubjectItem) => {
    onChange(subjects.map((s) => (s.id === id ? fn(s) : s)));
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF] flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">
              IIT Patna — BS CS &amp; DA (Semester 4)
            </h2>
            <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
              Syllabus mastery, lectures, assignments &amp; exam prep mode.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setExamPrepMode((v) => !v)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              examPrepMode
                ? "bg-[#FF7A45] text-white shadow-md"
                : "bg-white/75 dark:bg-white/10 text-[#5C637A] dark:text-[#9AA3BF]"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Exam Prep Mode: {examPrepMode ? "ON" : "OFF"}
          </button>
          <button
            onClick={openAddSubject}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Subject
          </button>
        </div>
      </div>

      {/* Header Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Sem 4 Completion
            </span>
            <Sparkles className="w-4 h-4 text-[#5B62F6]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {stats.completionPct}%
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Lectures Watched
            </span>
            <BookOpen className="w-4 h-4 text-[#00C4F0]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {stats.lecturesWatched}
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Pending Assignments
            </span>
            <CheckSquare className="w-4 h-4 text-[#FF7A45]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {stats.pendingAssignments}
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Next Exam / Quiz
            </span>
            <CalendarClock className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-base sm:text-lg font-extrabold mt-2 truncate">
            {stats.nextExamLabel}
          </p>
        </div>
      </div>

      {/* Add/Edit Subject Form */}
      {showSubjectForm && (
        <form
          onSubmit={saveSubject}
          className="glass-card rounded-3xl p-5 space-y-3"
        >
          <h3 className="text-sm font-extrabold">
            {editingSubjectId ? "Edit Subject" : "Add Semester 4 Subject"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Subject Name (e.g. Machine Learning)"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="sm:col-span-2 rounded-2xl px-3.5 py-2.5 text-xs bg-white/80 dark:bg-white/10"
            />
            <input
              type="text"
              placeholder="Code (e.g. DA204)"
              value={subCode}
              onChange={(e) => setSubCode(e.target.value)}
              className="rounded-2xl px-3.5 py-2.5 text-xs bg-white/80 dark:bg-white/10"
            />
            <input
              type="number"
              min={1}
              max={10}
              placeholder="Credits"
              value={subCredits}
              onChange={(e) => setSubCredits(Number(e.target.value))}
              className="rounded-2xl px-3.5 py-2.5 text-xs bg-white/80 dark:bg-white/10"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                Exam Date:
              </label>
              <input
                type="date"
                value={subExamDate}
                onChange={(e) => setSubExamDate(e.target.value)}
                className="rounded-xl px-3 py-1.5 text-xs bg-white/80 dark:bg-white/10"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowSubjectForm(false)}
                className="px-4 py-2 rounded-full text-xs font-bold bg-black/5 dark:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full text-xs font-bold bg-[#5B62F6] text-white glow-indigo cursor-pointer"
              >
                Save Subject
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 text-center space-y-3">
          <p className="text-base font-extrabold">
            Semester 4 Grid Ready for Your Subjects
          </p>
          <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] max-w-md mx-auto">
            Click <strong>Add Subject</strong> above to add your exact IIT Patna
            BS CS &amp; DA Semester 4 courses, syllabus units, lectures, and
            assignments.
          </p>
          <button
            onClick={openAddSubject}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add First Subject
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {subjects.map((subj) => {
            const isExpanded = expandedId === subj.id || examPrepMode;
            const visibleTopics = examPrepMode
              ? subj.topics.filter(
                  (t) =>
                    t.status === "Not Started" || t.status === "In Progress"
                )
              : subj.topics;
            const masteredCount = subj.topics.filter(
              (t) => t.status === "Revised" || t.status === "Mastered"
            ).length;
            const subjPct =
              subj.topics.length > 0
                ? Math.round((masteredCount / subj.topics.length) * 100)
                : 0;

            return (
              <div key={subj.id} className="glass-card rounded-3xl p-5 space-y-4">
                {/* Subject Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    onClick={() =>
                      setExpandedId(expandedId === subj.id ? null : subj.id)
                    }
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF]">
                        {subj.code}
                      </span>
                      <span className="text-[11px] font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                        {subj.credits} Credits
                      </span>
                      {subj.examDate && (
                        <span className="text-[11px] font-bold text-[#FF7A45]">
                          Exam: {subj.examDate}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold mt-1">
                      {subj.name}
                    </h3>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-extrabold text-[#5B62F6] dark:text-[#989DFF]">
                      {subjPct}%
                    </span>
                    <button
                      onClick={() => openEditSubject(subj)}
                      className="w-8 h-8 rounded-full bg-white/70 dark:bg-white/10 flex items-center justify-center cursor-pointer"
                      aria-label="Edit subject"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteSubject(subj.id)}
                      className="w-8 h-8 rounded-full bg-white/70 dark:bg-white/10 hover:bg-rose-500 hover:text-white flex items-center justify-center cursor-pointer"
                      aria-label="Delete subject"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-black/5 dark:border-white/10">
                    {/* Syllabus / Modules Tracker */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF]">
                        Syllabus / Modules {examPrepMode ? "(Weak Topics Only)" : ""}
                      </h4>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={topicInput[subj.id] ?? ""}
                          onChange={(e) =>
                            setTopicInput((p) => ({
                              ...p,
                              [subj.id]: e.target.value,
                            }))
                          }
                          placeholder="Add unit or topic..."
                          className="flex-1 text-xs rounded-xl px-3 py-2 bg-white/75 dark:bg-white/10"
                        />
                        <button
                          onClick={() => {
                            const val = (topicInput[subj.id] ?? "").trim();
                            if (!val) return;
                            const newTopic: SyllabusTopic = {
                              id: `top-${Date.now()}`,
                              title: val,
                              status: "Not Started",
                            };
                            updateSubject(subj.id, (s) => ({
                              ...s,
                              topics: [...s.topics, newTopic],
                            }));
                            setTopicInput((p) => ({ ...p, [subj.id]: "" }));
                          }}
                          className="px-3 py-2 rounded-xl bg-[#5B62F6] text-white text-xs font-bold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        {visibleTopics.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2 bg-white/55 dark:bg-white/5"
                          >
                            <span className="text-xs font-semibold truncate">
                              {t.title}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <select
                                value={t.status}
                                onChange={(e) =>
                                  updateSubject(subj.id, (s) => ({
                                    ...s,
                                    topics: s.topics.map((top) =>
                                      top.id === t.id
                                        ? {
                                            ...top,
                                            status: e.target.value as TopicStatus,
                                          }
                                        : top
                                    ),
                                  }))
                                }
                                className={`text-[11px] font-bold rounded-full px-2.5 py-0.5 cursor-pointer ${
                                  STATUS_BADGE[t.status]
                                }`}
                              >
                                {TOPIC_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() =>
                                  updateSubject(subj.id, (s) => ({
                                    ...s,
                                    topics: s.topics.filter(
                                      (top) => top.id !== t.id
                                    ),
                                  }))
                                }
                                className="text-[#5C637A] hover:text-rose-500 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Lectures & Assignments + Attendance/Notes/Links */}
                    <div className="space-y-4">
                      {!examPrepMode && (
                        <>
                          <div className="space-y-2">
                            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF]">
                              Lectures &amp; Assignments
                            </h4>
                            <div className="flex flex-wrap gap-1.5">
                              <input
                                type="text"
                                value={taskTitleInput[subj.id] ?? ""}
                                onChange={(e) =>
                                  setTaskTitleInput((p) => ({
                                    ...p,
                                    [subj.id]: e.target.value,
                                  }))
                                }
                                placeholder="Lecture # or Assignment..."
                                className="flex-1 min-w-[140px] text-xs rounded-xl px-3 py-1.5 bg-white/75 dark:bg-white/10"
                              />
                              <select
                                value={taskKindInput[subj.id] ?? "Lecture"}
                                onChange={(e) =>
                                  setTaskKindInput((p) => ({
                                    ...p,
                                    [subj.id]: e.target.value as
                                      | "Lecture"
                                      | "Assignment",
                                  }))
                                }
                                className="text-xs rounded-xl px-2 py-1.5 bg-white/75 dark:bg-white/10"
                              >
                                <option value="Lecture">Lecture</option>
                                <option value="Assignment">Assignment</option>
                              </select>
                              <select
                                value={taskPrioInput[subj.id] ?? "Medium"}
                                onChange={(e) =>
                                  setTaskPrioInput((p) => ({
                                    ...p,
                                    [subj.id]: e.target.value as
                                      | "High"
                                      | "Medium"
                                      | "Low",
                                  }))
                                }
                                className="text-xs rounded-xl px-2 py-1.5 bg-white/75 dark:bg-white/10"
                              >
                                <option value="High">High</option>
                                <option value="Medium">Med</option>
                                <option value="Low">Low</option>
                              </select>
                              <input
                                type="date"
                                value={taskDueInput[subj.id] ?? ""}
                                onChange={(e) =>
                                  setTaskDueInput((p) => ({
                                    ...p,
                                    [subj.id]: e.target.value,
                                  }))
                                }
                                className="text-xs rounded-xl px-2 py-1.5 bg-white/75 dark:bg-white/10"
                              />
                              <button
                                onClick={() => {
                                  const val = (
                                    taskTitleInput[subj.id] ?? ""
                                  ).trim();
                                  if (!val) return;
                                  const newTask: AcademicTask = {
                                    id: `at-${Date.now()}`,
                                    title: val,
                                    kind: taskKindInput[subj.id] ?? "Lecture",
                                    priority: taskPrioInput[subj.id] ?? "Medium",
                                    dueDate: taskDueInput[subj.id] || undefined,
                                    done: false,
                                  };
                                  updateSubject(subj.id, (s) => ({
                                    ...s,
                                    tasks: [...s.tasks, newTask],
                                  }));
                                  setTaskTitleInput((p) => ({
                                    ...p,
                                    [subj.id]: "",
                                  }));
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#5B62F6] text-white text-xs font-bold cursor-pointer"
                              >
                                Add
                              </button>
                            </div>

                            <div className="space-y-1.5">
                              {subj.tasks.map((tk) => (
                                <div
                                  key={tk.id}
                                  className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2 bg-white/55 dark:bg-white/5"
                                >
                                  <label className="flex items-center gap-2 min-w-0 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={tk.done}
                                      onChange={() =>
                                        updateSubject(subj.id, (s) => ({
                                          ...s,
                                          tasks: s.tasks.map((item) =>
                                            item.id === tk.id
                                              ? { ...item, done: !item.done }
                                              : item
                                          ),
                                        }))
                                      }
                                      className="rounded accent-[#5B62F6]"
                                    />
                                    <span
                                      className={`text-xs font-semibold truncate ${
                                        tk.done
                                          ? "line-through opacity-60"
                                          : ""
                                      }`}
                                    >
                                      [{tk.kind}] {tk.title}
                                    </span>
                                  </label>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF7A45]/15 text-[#FF7A45]">
                                      {tk.priority}
                                    </span>
                                    {tk.dueDate && (
                                      <span className="text-[10px] text-[#5C637A] dark:text-[#9AA3BF]">
                                        {tk.dueDate}
                                      </span>
                                    )}
                                    <button
                                      onClick={() =>
                                        updateSubject(subj.id, (s) => ({
                                          ...s,
                                          tasks: s.tasks.filter(
                                            (item) => item.id !== tk.id
                                          ),
                                        }))
                                      }
                                      className="text-[#5C637A] hover:text-rose-500 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Attendance, Notes & Resource Links */}
                          <div className="space-y-2 pt-2 border-t border-black/5 dark:border-white/10">
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                                Attendance %
                              </span>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={subj.attendancePct ?? 100}
                                onChange={(e) =>
                                  updateSubject(subj.id, (s) => ({
                                    ...s,
                                    attendancePct: Number(e.target.value),
                                  }))
                                }
                                className="w-20 text-xs font-bold rounded-xl px-2.5 py-1 bg-white/75 dark:bg-white/10 text-right"
                              />
                            </div>

                            <textarea
                              rows={2}
                              value={subj.notes}
                              onChange={(e) =>
                                updateSubject(subj.id, (s) => ({
                                  ...s,
                                  notes: e.target.value,
                                }))
                              }
                              placeholder="Quick subject notes, professor tips..."
                              className="w-full text-xs rounded-2xl p-2.5 bg-white/75 dark:bg-white/10"
                            />

                            <div className="flex flex-wrap gap-1.5">
                              <input
                                type="text"
                                placeholder="Link label (Drive/YT)"
                                value={linkLabelInput[subj.id] ?? ""}
                                onChange={(e) =>
                                  setLinkLabelInput((p) => ({
                                    ...p,
                                    [subj.id]: e.target.value,
                                  }))
                                }
                                className="w-32 text-xs rounded-xl px-2.5 py-1.5 bg-white/75 dark:bg-white/10"
                              />
                              <input
                                type="url"
                                placeholder="https://..."
                                value={linkUrlInput[subj.id] ?? ""}
                                onChange={(e) =>
                                  setLinkUrlInput((p) => ({
                                    ...p,
                                    [subj.id]: e.target.value,
                                  }))
                                }
                                className="flex-1 text-xs rounded-xl px-2.5 py-1.5 bg-white/75 dark:bg-white/10"
                              />
                              <button
                                onClick={() => {
                                  const url = (linkUrlInput[subj.id] ?? "").trim();
                                  const label =
                                    (linkLabelInput[subj.id] ?? "").trim() ||
                                    "Resource";
                                  if (!url) return;
                                  updateSubject(subj.id, (s) => ({
                                    ...s,
                                    links: [
                                      ...s.links,
                                      { id: `lnk-${Date.now()}`, label, url },
                                    ],
                                  }));
                                  setLinkLabelInput((p) => ({ ...p, [subj.id]: "" }));
                                  setLinkUrlInput((p) => ({ ...p, [subj.id]: "" }));
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#00C4F0] text-white text-xs font-bold cursor-pointer"
                              >
                                <Link2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {subj.links.map((l) => (
                                <span
                                  key={l.id}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/70 dark:bg-white/10 text-[11px] font-bold"
                                >
                                  <a
                                    href={l.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[#5B62F6] dark:text-[#989DFF] hover:underline"
                                  >
                                    {l.label} <ExternalLink className="w-3 h-3" />
                                  </a>
                                  <button
                                    onClick={() =>
                                      updateSubject(subj.id, (s) => ({
                                        ...s,
                                        links: s.links.filter(
                                          (item) => item.id !== l.id
                                        ),
                                      }))
                                    }
                                    className="text-[#5C637A] hover:text-rose-500 cursor-pointer"
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
