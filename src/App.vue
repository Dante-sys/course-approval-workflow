<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { demo, isCourseList, labels, next, states, transition, type Course, type Status } from "./workflow";
const key = "course-review-desk.v1";
function restore(): Course[] {
  try { const data: unknown = JSON.parse(localStorage.getItem(key) ?? "null"); if (isCourseList(data)) return data; } catch { /* Browser storage is optional. */ }
  return demo();
}
const courses = ref(restore());
const query = ref("");
const filter = ref<Status | "all">("all");
const chosen = ref(courses.value[0]?.id ?? "");
const note = ref("");
const error = ref("");
const notification = ref("");
const storageWarning = ref("");
const selected = computed(() => courses.value.find(x => x.id === chosen.value));
const visible = computed(() => {
  const q = query.value.trim().toLowerCase();
  return courses.value.filter(c => (filter.value === "all" || c.status === filter.value) &&
    [c.id, c.title, c.school, c.term].some(x => x.toLowerCase().includes(q)));
});
watch(courses, value => {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { storageWarning.value = "Browser storage is unavailable; changes will last for this session."; }
});
watch(visible, value => {
  if (!value.some(c => c.id === chosen.value)) chosen.value = value[0]?.id ?? "";
});
const count = (status: Status) => courses.value.filter(c => c.status === status).length;
function change(to: Status) {
  if (!selected.value) return;
  error.value = "";
  try {
    const item = transition(selected.value, to, note.value);
    courses.value = courses.value.map(c => c.id === item.id ? item : c);
    note.value = "";
    notification.value = `${item.id}: ${labels[to]}`;
  } catch (e) { error.value = e instanceof Error ? e.message : "Could not update the record."; }
}
function select(id: string) { chosen.value = id; note.value = ""; error.value = ""; }
watch(chosen, () => { note.value = ""; error.value = ""; });
const actions: Partial<Record<Status, string>> = { review: "Submit for review", changes: "Request changes", approved: "Approve course" };
const displayDate = (iso: string) => new Intl.DateTimeFormat("en", { dateStyle:"medium", timeStyle:"short", timeZone:"UTC" }).format(new Date(iso)) + " UTC";
</script>
<template>
  <header><div class="wrap top"><span class="mark" aria-hidden="true">CR</span><strong>Course Review Desk</strong><span class="badge">PORTFOLIO DEMO</span></div></header>
  <main class="wrap">
    <p class="eyebrow">ACADEMIC OPERATIONS / 01</p>
    <h1>Course approvals</h1><p class="subtitle">Track draft courses, review decisions, and the reason behind each change.</p>
    <nav class="metrics" aria-label="Filter by workflow status">
      <button v-for="item in states" :key="item" class="metric" :aria-pressed="filter === item" @click="filter = filter === item ? 'all' : item">
        <span>{{ labels[item] }}</span><strong>{{ count(item) }}</strong>
      </button>
    </nav>
    <p role="status" class="notice" v-if="notification || storageWarning">{{ [notification, storageWarning].filter(Boolean).join(" · ") }}</p>
    <div class="columns">
      <section class="panel" aria-labelledby="queue">
        <h2 id="queue">Review queue <small>{{ visible.length }} of {{ courses.length }}</small></h2>
        <label for="search">Search courses</label><input v-model="query" id="search" type="search" placeholder="Title, ID or institution" />
        <label for="status">Status</label><select v-model="filter" id="status"><option value="all">All statuses</option><option v-for="item in states" :value="item" :key="item">{{ labels[item] }}</option></select>
        <ul v-if="visible.length" class="queue">
          <li v-for="course in visible" :key="course.id">
            <button class="record" :aria-pressed="course.id === chosen" @click="select(course.id)">
              <span class="record-meta"><span>{{ course.id }}</span><span :class="'pill '+course.status">{{ labels[course.status] }}</span></span>
              <strong>{{ course.title }}</strong><span class="muted">{{ course.school }}</span>
            </button>
          </li>
        </ul><p v-else class="muted">No courses match your search.</p>
      </section>
      <section class="panel detail" aria-labelledby="course-detail">
        <template v-if="selected">
          <p class="eyebrow">{{ selected.id }} <span :class="'pill '+selected.status">{{ labels[selected.status] }}</span></p>
          <h2 id="course-detail">{{ selected.title }}</h2>
          <dl class="facts"><div><dt>Institution</dt><dd>{{ selected.school }}</dd></div><div><dt>Term</dt><dd>{{ selected.term }}</dd></div><div><dt>Credits</dt><dd>{{ selected.credits }}</dd></div></dl>
          <div class="decision" v-if="next[selected.status].length">
            <label for="note">Decision note <span class="muted">(required to request changes)</span></label>
            <textarea id="note" v-model="note" maxlength="400" rows="3" placeholder="e.g. Confirm the credit allocation."></textarea>
            <p v-if="error" role="alert" class="error">{{ error }}</p>
            <div class="buttons"><button v-for="target in next[selected.status]" :key="target" :class="target === 'changes' ? 'secondary' : 'primary'" @click="change(target)">{{ actions[target] }}</button></div>
          </div>
          <h3>Decision history</h3>
          <ol v-if="selected.history.length" class="history"><li v-for="(event, i) of [...selected.history].reverse()" :key="i"><strong>{{ labels[event.to] }}</strong><time :datetime="event.at">{{ displayDate(event.at) }}</time><p v-if="event.note">{{ event.note }}</p></li></ol>
          <p v-else class="muted">No decisions recorded yet.</p>
        </template><h2 v-else id="course-detail">Select a course to inspect</h2>
      </section>
    </div>
    <footer>Browser-local prototype. All records and institutions are fictional.</footer>
  </main>
</template>
