import assert from "node:assert/strict";
import test from "node:test";
import { summarizeDashboard, summarizeTasks } from "../src/lib/dashboard-summary.ts";

const project = (id, status = "ACTIVE", updatedAt = "2027-01-01T01:00:00Z") => ({
  id, name: id, status, updatedAt, viewerRole: "MEMBER",
});
const task = (id, projectId, status, assigneeId, updatedAt = "2027-01-01T01:00:00Z") => ({
  id, title: id, projectId, status, assigneeId, updatedAt,
});

test("empty workspace has no fabricated completion rate", () => {
  const summary = summarizeDashboard([], [], "viewer");
  assert.equal(summary.projectCount, 0);
  assert.deepEqual(summary.team, { total: 0, done: 0, inProgress: 0, todo: 0, percent: null });
  assert.deepEqual(summary.personalRows, []);
  assert.deepEqual(summary.recentRows, []);
});
test("computes team totals, distinct personal totals and each project's progress", () => {
  const projects = [project("A"), project("B", "ARCHIVED"), project("C", "COMPLETED")];
  const tasks = [task("a", "A", "DONE", "viewer"), task("b", "A", "IN_PROGRESS", "other"), task("c", "B", "TODO", null)];
  const summary = summarizeDashboard(projects, tasks, "viewer");
  assert.equal(summary.projectCount, 3);
  assert.equal(summary.activeProjects, 1);
  assert.deepEqual(summary.team, { total: 3, done: 1, inProgress: 1, todo: 1, percent: 33 });
  assert.deepEqual(summary.personal, { total: 1, done: 1, inProgress: 0, todo: 0, percent: 100 });
  assert.equal(summary.projectRows[0].progress.percent, 50);
  assert.equal(summary.projectRows[1].progress.percent, 0);
  assert.equal(summary.projectRows[2].progress.percent, null);
});
test("ignores unmatched or duplicated tasks and uses authorized project names", () => {
  const t = task("a", "A", "TODO", "viewer");
  const s = summarizeDashboard([project("A")], [t, t, task("private", "B", "DONE", "viewer")], "viewer");
  assert.equal(s.team.total, 1);
  assert.equal(s.personalRows.length, 1);
  assert.equal(s.personalRows[0].projectName, "A");
  assert.equal(s.recentRows.length, 1);
});
test("status change updates progress without changing task count and assignment changes personal scope", () => {
  const projects = [project("A")];
  const tasks = [task("a", "A", "TODO", "viewer")];
  assert.equal(summarizeDashboard(projects, tasks, "viewer").team.percent, 0);
  const updated = [{ ...tasks[0], status: "DONE" }];
  assert.equal(summarizeDashboard(projects, updated, "viewer").team.percent, 100);
  assert.equal(summarizeDashboard(projects, [{ ...updated[0], assigneeId: "other" }], "viewer").personal.total, 0);
});
test("latest rows sorted without mutating source arrays, and updates capped at four", () => {
  const projects = [project("A", "ACTIVE", "2027-01-01T01:00:00Z"), project("B", "ACTIVE", "2027-01-01T02:00:00Z")];
  const tasks = Array.from({ length: 7 }, (_, i) => task(String(i), "A", "TODO", "viewer", `2027-01-01T0${i}:00:00Z`));
  const summary = summarizeDashboard(projects, tasks, "viewer");
  assert.equal(summary.projectRows[0].project.id, "B");
  assert.deepEqual(summary.recentRows.map(row => row.task.id), ["6", "5", "4", "3"]);
  assert.equal(summary.personalRows[0].task.id, "6");
  assert.equal(tasks[0].id, "0");
  assert.equal(projects[0].id, "A");
  assert.equal(summarizeTasks([task("x", "A", "DONE", null), task("y", "A", "DONE", null), task("z", "A", "TODO", null)]).percent, 67);
});
