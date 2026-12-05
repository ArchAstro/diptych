// Shared fictional product for every demo: "Relay", a multi-user project tracker
// used by the workspace "Halcyon Labs". Reuse these so demos feel like one app.

export interface Person {
  id: string;
  name: string;
  initials: string;
  hue: number; // OKLCH hue for avatar
  role: "Owner" | "Admin" | "Member" | "Guest";
  email: string;
}

export const PEOPLE: Person[] = [
  { id: "ada", name: "Ada Okafor", initials: "AO", hue: 25, role: "Owner", email: "ada@halcyon.test" },
  { id: "mina", name: "Mina Park", initials: "MP", hue: 290, role: "Admin", email: "mina@halcyon.test" },
  { id: "tomas", name: "Tomás Reyes", initials: "TR", hue: 200, role: "Member", email: "tomas@halcyon.test" },
  { id: "priya", name: "Priya Shah", initials: "PS", hue: 140, role: "Member", email: "priya@halcyon.test" },
  { id: "leo", name: "Leo Brandt", initials: "LB", hue: 60, role: "Guest", email: "leo@studio.test" },
  { id: "sam", name: "Sam Whitfield", initials: "SW", hue: 330, role: "Member", email: "sam@halcyon.test" },
];
export const ME = PEOPLE[1];
export const person = (id: string) => PEOPLE.find((p) => p.id === id)!;

export type Status = "Backlog" | "Todo" | "In progress" | "In review" | "Done";
export type Priority = "Urgent" | "High" | "Medium" | "Low" | "None";

export interface Issue {
  key: string;
  title: string;
  status: Status;
  priority: Priority;
  assignee: string;
  project: string;
  estimate: number;
  updated: string; // ISO
  labels: string[];
}

export const PROJECTS = [
  { id: "atlas", name: "Atlas launch", color: 263 },
  { id: "billing", name: "Billing v2", color: 155 },
  { id: "mobile", name: "Mobile onboarding", color: 27 },
  { id: "infra", name: "Infra hardening", color: 70 },
];

export const ISSUES: Issue[] = [
  { key: "REL-142", title: "Invoice PDF renders wrong currency symbol", status: "In progress", priority: "Urgent", assignee: "tomas", project: "billing", estimate: 3, updated: "2026-12-05T09:12:00Z", labels: ["bug"] },
  { key: "REL-141", title: "Add SSO enforcement toggle to workspace settings", status: "In review", priority: "High", assignee: "mina", project: "infra", estimate: 5, updated: "2026-12-05T08:40:00Z", labels: ["security"] },
  { key: "REL-139", title: "Onboarding checklist skips team invite step", status: "Todo", priority: "High", assignee: "priya", project: "mobile", estimate: 2, updated: "2026-12-04T22:05:00Z", labels: ["bug", "mobile"] },
  { key: "REL-137", title: "Launch page hero copy review", status: "Todo", priority: "Medium", assignee: "ada", project: "atlas", estimate: 1, updated: "2026-12-04T17:30:00Z", labels: ["copy"] },
  { key: "REL-136", title: "Proration preview for mid-cycle plan changes", status: "Backlog", priority: "Medium", assignee: "sam", project: "billing", estimate: 8, updated: "2026-12-03T15:00:00Z", labels: ["feature"] },
  { key: "REL-133", title: "Rate-limit public API tokens per workspace", status: "In progress", priority: "High", assignee: "mina", project: "infra", estimate: 5, updated: "2026-12-03T11:20:00Z", labels: ["security"] },
  { key: "REL-130", title: "Push notification permission pre-prompt", status: "Done", priority: "Low", assignee: "priya", project: "mobile", estimate: 2, updated: "2026-12-02T10:00:00Z", labels: ["mobile"] },
  { key: "REL-128", title: "Press kit download page", status: "Done", priority: "Low", assignee: "leo", project: "atlas", estimate: 1, updated: "2026-12-01T09:45:00Z", labels: ["copy"] },
  { key: "REL-125", title: "Dunning emails for failed card payments", status: "Backlog", priority: "None", assignee: "tomas", project: "billing", estimate: 3, updated: "2026-11-29T14:10:00Z", labels: ["feature"] },
  { key: "REL-121", title: "Audit log export to CSV", status: "Todo", priority: "Medium", assignee: "sam", project: "infra", estimate: 3, updated: "2026-11-28T16:55:00Z", labels: ["feature"] },
];

export const WORKSPACES = [
  { id: "halcyon", name: "Halcyon Labs", initials: "H", hue: 263, plan: "Business" },
  { id: "studio", name: "Brandt Studio", initials: "B", hue: 60, plan: "Free" },
  { id: "oss", name: "Relay OSS", initials: "R", hue: 155, plan: "Team" },
];
