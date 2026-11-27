export const states = ["draft", "review", "changes", "approved"] as const;
export type Status = typeof states[number];
export type Event = { to: Status; note: string; at: string };
export type Course = { id: string; title: string; school: string; term: string; credits: number; status: Status; history: Event[] };
export const labels: Record<Status, string> = { draft: "Draft", review: "In review", changes: "Changes requested", approved: "Approved" };
export const next: Record<Status, readonly Status[]> = { draft: ["review"], review: ["changes", "approved"], changes: ["review"], approved: [] };
export function transition(course: Course, to: Status, rawNote: string, at = new Date().toISOString()): Course {
  if (!next[course.status].includes(to)) throw Error("This transition is not allowed.");
  const note = rawNote.trim();
  if (to === "changes" && !note) throw Error("Add a reason before requesting changes.");
  if (note.length > 400) throw Error("Keep the note within 400 characters.");
  return { ...course, status: to, history: [...course.history, { to, note, at }] };
}
const row = (id: string, title: string, school: string, term: string, credits: number, status: Status, history: Event[] = []): Course => ({id,title,school,term,credits,status,history});
export function demo(): Course[] {
  return [
    row("CR-104", "Database Systems", "Northbridge University", "Spring 2027", 5, "review", [{ to: "review", note: "Ready for curriculum review.", at: "2026-11-18T08:30:00Z" }]),
    row("CR-103", "Web Application Design", "Riverside Institute", "Spring 2027", 4, "changes", [{ to: "review", note: "", at: "2026-11-14T08:00:00Z" }, { to: "changes", note: "Add measurable outcomes for the practical assessment.", at: "2026-11-17T10:00:00Z" }]),
    row("CR-102", "Software Quality", "Northbridge University", "Spring 2027", 3, "approved", [{ to: "review", note: "", at: "2026-11-11T08:00:00Z" }, { to: "approved", note: "Credits and outcomes confirmed.", at: "2026-11-13T08:00:00Z" }]),
    row("CR-101", "Applied Statistics", "Riverside Institute", "Autumn 2027", 5, "draft"),
  ];
}
export function isCourseList(input: unknown): input is Course[] {
  const object = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
  const status = (v: unknown): v is Status => typeof v === "string" && states.some(s => s === v);
  if (!Array.isArray(input)) return false;
  const ids = new Set<string>();
  return input.every(v => {
    if (!object(v) || typeof v.id !== "string" || ids.has(v.id) || typeof v.title !== "string" ||
      typeof v.school !== "string" || typeof v.term !== "string" || typeof v.credits !== "number" ||
      !Number.isInteger(v.credits) || v.credits < 1 || v.credits > 15 || !status(v.status) || !Array.isArray(v.history)) return false;
    if (!v.history.every(e => object(e) && status(e.to) && typeof e.note === "string" && typeof e.at === "string" && Number.isFinite(Date.parse(e.at)))) return false;
    ids.add(v.id);
    return true;
  });
}
