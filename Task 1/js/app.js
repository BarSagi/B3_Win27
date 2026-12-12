// app.js
// Main logic: hash routing between the screens, rendering, filters,
// the questionnaire, the application form and the municipality admin page.

// Current filter values (changed by the filter sidebar and the questionnaire)
const state = {
  filters: { municipality: "", roleType: "", scope: "", education: "", experience: "" },
  quizMode: false,      // true after the questionnaire, shows only the top 5
  adminMunicipality: "carmiel", // fake login: the municipality admin's own area
};

const STATUS_LABEL = { active: "פעילה", frozen: "מוקפאת", filled: "אוישה" };
const STATUS_STYLE = {
  active: "bg-emerald-100 text-emerald-800",
  frozen: "bg-amber-100 text-amber-800",
  filled: "bg-slate-200 text-slate-700",
};

// ---------- small helpers ----------

// Shortcut for querySelector
function $(selector) {
  return document.querySelector(selector);
}

// Fill a <select> with options. The first option is the "all" choice.
function fillSelect(selectId, options, allLabel) {
  const select = document.getElementById(selectId);
  const items = options.map((o) => {
    const value = typeof o === "string" ? o : o.id;
    const label = typeof o === "string" ? o : o.name;
    return `<option value="${value}">${label}</option>`;
  });
  select.innerHTML = `<option value="">${allLabel}</option>` + items.join("");
}

function municipalityName(id) {
  const m = MUNICIPALITIES.find((x) => x.id === id);
  return m ? m.name : "";
}

function getApplications() {
  return JSON.parse(localStorage.getItem("applications") || "[]");
}

function saveApplications(list) {
  localStorage.setItem("applications", JSON.stringify(list));
}

// Returns all applications (sample data + the ones sent through the form)
function allApplications() {
  return [...SAMPLE_APPLICATIONS, ...getApplications()];
}

// ---------- routing ----------

// URL looks like #jobs or #job/3. Only the section with the same name is shown.
function route() {
  const hash = location.hash.replace("#", "") || "home";
  const [page, param] = hash.split("/");

  document.querySelectorAll("[data-page]").forEach((section) => {
    section.classList.toggle("hidden", section.dataset.page !== page);
  });

  // Highlight the active link in the top menu
  document.querySelectorAll("[data-nav]").forEach((link) => {
    const active = link.dataset.nav === page;
    link.classList.toggle("text-indigo-600", active);
    link.classList.toggle("font-bold", active);
  });

  if (page === "jobs") renderJobs();
  if (page === "job") renderJobDetail(Number(param));
  if (page === "apply") renderApplyPage(Number(param));
  if (page === "admin") renderAdmin();

  window.scrollTo(0, 0);
}

// ---------- home page: questionnaire ----------

function setupHome() {
  fillSelect("q-municipality", MUNICIPALITIES, "כל הרשויות");

  $("#quiz-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    // Save the answers as filters, then go to the jobs page
    state.filters = {
      municipality: form.elements["q-municipality"].value,
      roleType: "",
      scope: form.elements["q-scope"].value,
      education: "ללא דרישת תואר",
      experience: form.elements["q-experience"].value,
    };
    state.quizMode = true;
    location.hash = "#jobs";
  });
}

// ---------- jobs page: filters and list ----------

function setupJobsFilters() {
  fillSelect("f-municipality", MUNICIPALITIES, "כל הרשויות");
  fillSelect("f-roleType", ROLE_TYPES, "כל התחומים");
  fillSelect("f-education", EDUCATION_LEVELS, "כל רמות ההשכלה");
  fillSelect("f-experience", EXPERIENCE_LEVELS, "כל רמות הניסיון");

  // Any change in the sidebar updates the filters and the list
  document.querySelectorAll("#filters select").forEach((select) => {
    select.addEventListener("change", () => {
      state.quizMode = false;
      state.filters = {
        municipality: $("#f-municipality").value,
        roleType: $("#f-roleType").value,
        scope: $("#f-scope").value,
        education: $("#f-education").value,
        experience: $("#f-experience").value,
      };
      renderJobs();
    });
  });

  $("#f-reset").addEventListener("click", () => {
    state.quizMode = false;
    state.filters = { municipality: "", roleType: "", scope: "", education: "", experience: "" };
    document.querySelectorAll("#filters select").forEach((s) => (s.value = ""));
    renderJobs();
  });
}

// Checks one job against the current filters
function matchesFilters(job) {
  const f = state.filters;
  if (job.status === "filled") return false;
  if (f.municipality && job.municipality !== f.municipality) return false;
  if (f.roleType && job.roleType !== f.roleType) return false;
  if (f.education && job.education !== f.education) return false;
  if (f.experience && job.experience !== f.experience) return false;
  if (f.scope === "part" && job.scope >= 100) return false;
  if (f.scope === "full" && job.scope < 100) return false;
  return true;
}

// Score used to sort the questionnaire results (more matching fields = higher)
function matchScore(job) {
  let score = 0;
  const f = state.filters;
  if (f.municipality && job.municipality === f.municipality) score++;
  if (f.experience && job.experience === f.experience) score++;
  if (f.scope === "part" && job.scope < 100) score++;
  if (f.scope === "full" && job.scope === 100) score++;
  if (job.education === "ללא דרישת תואר") score++;
  return score;
}

function jobCardHTML(job) {
  return `
    <article class="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col gap-3 hover:shadow-md transition">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold px-2 py-1 rounded-full ${STATUS_STYLE[job.status]}">${STATUS_LABEL[job.status]}</span>
        <span class="text-xs text-slate-500">${job.roleType}</span>
      </div>
      <h3 class="text-lg font-bold text-slate-800">${job.title}</h3>
      <p class="text-sm text-slate-600">${municipalityName(job.municipality)} · ${job.location}</p>
      <div class="flex flex-wrap gap-2 text-xs">
        <span class="bg-slate-100 rounded-md px-2 py-1">היקף ${job.scope}%</span>
        <span class="bg-slate-100 rounded-md px-2 py-1">${job.education}</span>
        <span class="bg-slate-100 rounded-md px-2 py-1">${job.experience}</span>
        <span class="bg-slate-100 rounded-md px-2 py-1">${job.distanceKm} ק"מ מכרמיאל</span>
      </div>
      <a href="#job/${job.id}" class="mt-auto text-center bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 text-sm font-semibold">לפרטים</a>
    </article>`;
}

function renderJobs() {
  let jobs = JOBS.filter(matchesFilters);

  // After the questionnaire, sort by match and keep the top 5
  if (state.quizMode) {
    jobs = jobs.sort((a, b) => matchScore(b) - matchScore(a)).slice(0, 5);
  }

  $("#jobs-count").textContent = `נמצאו ${jobs.length} משרות`;
  $("#jobs-banner").classList.toggle("hidden", !state.quizMode);

  $("#jobs-list").innerHTML = jobs.length
    ? jobs.map(jobCardHTML).join("")
    : `<p class="col-span-full text-center text-slate-500 py-10">לא נמצאו משרות עם הסינון הזה. נסו לשנות את הבחירות.</p>`;

  // Simple "map" placeholder: one dot per job, grouped by municipality
  $("#jobs-map").innerHTML = MUNICIPALITIES.map((m) => {
    const count = jobs.filter((j) => j.municipality === m.id).length;
    return `<div class="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-slate-200">
      <span class="text-sm font-semibold">${m.name}</span>
      <span class="text-xs bg-indigo-100 text-indigo-700 rounded-full px-2 py-1">${count} משרות</span>
    </div>`;
  }).join("");
}

// ---------- job detail page ----------

function renderJobDetail(id) {
  const job = JOBS.find((j) => j.id === id);
  const box = $("#job-detail");

  if (!job) {
    box.innerHTML = `<p class="text-center py-10">המשרה לא נמצאה. <a class="text-indigo-600 underline" href="#jobs">חזרה למשרות</a></p>`;
    return;
  }

  const canApply = job.status === "active";
  box.innerHTML = `
    <a href="#jobs" class="text-sm text-indigo-600">→ חזרה לרשימת המשרות</a>
    <div class="mt-4 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 grid gap-6 md:grid-cols-3">
      <div class="md:col-span-2 space-y-4">
        <span class="text-xs font-semibold px-2 py-1 rounded-full ${STATUS_STYLE[job.status]}">${STATUS_LABEL[job.status]}</span>
        <h2 class="text-2xl font-bold">${job.title}</h2>
        <p class="text-slate-700">${job.description}</p>
        <h3 class="font-bold">דרישות סף</h3>
        <ul class="list-disc pr-6 text-slate-700">
          ${job.requirements.map((r) => `<li>${r}</li>`).join("")}
        </ul>
      </div>

      <aside class="space-y-3 bg-slate-50 rounded-xl p-4 text-sm">
        <p><strong>רשות:</strong> ${municipalityName(job.municipality)}</p>
        <p><strong>מקום:</strong> ${job.location}</p>
        <p><strong>היקף משרה:</strong> ${job.scope}%</p>
        <p><strong>שעות:</strong> ${job.hours}</p>
        <p><strong>שכר:</strong> ${job.salary}</p>
        <p><strong>השכלה:</strong> ${job.education}</p>
        <p><strong>ניסיון:</strong> ${job.experience}</p>
        <p><strong>תחבורה ציבורית:</strong> ${job.transit}</p>
        <p><strong>מרחק מכרמיאל:</strong> ${job.distanceKm} ק"מ</p>
        <p><strong>תאריך אחרון להגשה:</strong> ${job.deadline}</p>
        ${canApply
          ? `<a href="#apply/${job.id}" class="block text-center bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 font-semibold">הגשת מועמדות</a>`
          : `<button disabled class="w-full bg-slate-300 text-slate-600 rounded-lg py-2 font-semibold cursor-not-allowed">לא ניתן להגיש כרגע</button>`}
      </aside>
    </div>`;
}

// ---------- apply page (form) ----------

function renderApplyPage(id) {
  const job = JOBS.find((j) => j.id === id);
  $("#apply-job-title").textContent = job ? job.title : "משרה לא נמצאה";
  $("#apply-form").dataset.jobId = id;
  $("#apply-result").classList.add("hidden");
}

function setupApplyForm() {
  $("#apply-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const jobId = Number(form.dataset.jobId);
    const name = form.elements["a-name"].value.trim();
    const phone = form.elements["a-phone"].value.trim();

    // Very simple checks. Real validation will come later.
    if (!name || !phone) {
      alert("נא למלא שם ומספר טלפון");
      return;
    }

    const list = getApplications();
    list.push({
      id: Date.now(),
      jobId: jobId,
      name: name,
      phone: phone,
      status: "בבחינה",
      date: new Date().toISOString().slice(0, 10),
      cvFile: form.elements["a-cv"].files[0] ? form.elements["a-cv"].files[0].name : "לא צורף",
    });
    saveApplications(list);

    $("#apply-result").classList.remove("hidden");
    form.reset();
  });
}

// ---------- admin page (municipality) ----------

function renderAdmin() {
  const muni = state.adminMunicipality;
  $("#admin-muni-name").textContent = municipalityName(muni);

  // Only this municipality's jobs are shown
  const myJobs = JOBS.filter((j) => j.municipality === muni);
  const applications = allApplications();

  $("#admin-jobs").innerHTML = myJobs.map((job) => {
    const count = applications.filter((a) => a.jobId === job.id).length;
    return `
      <tr class="border-t border-slate-200">
        <td class="p-3 font-semibold">${job.title}</td>
        <td class="p-3"><span class="text-xs px-2 py-1 rounded-full ${STATUS_STYLE[job.status]}">${STATUS_LABEL[job.status]}</span></td>
        <td class="p-3">${count}</td>
        <td class="p-3 space-x-2 space-x-reverse">
          <button data-action="freeze" data-id="${job.id}" class="text-xs border rounded-md px-2 py-1 hover:bg-slate-100">הקפא</button>
          <button data-action="activate" data-id="${job.id}" class="text-xs border rounded-md px-2 py-1 hover:bg-slate-100">הפעל מחדש</button>
          <button data-action="filled" data-id="${job.id}" class="text-xs border rounded-md px-2 py-1 hover:bg-slate-100">סמן כאוישה</button>
        </td>
      </tr>`;
  }).join("");

  // Applicants only for this municipality's jobs
  const myJobIds = myJobs.map((j) => j.id);
  const myApplicants = applications.filter((a) => myJobIds.includes(a.jobId));
  $("#admin-applicants").innerHTML = myApplicants.length
    ? myApplicants.map((a) => {
        const job = JOBS.find((j) => j.id === a.jobId);
        return `<tr class="border-t border-slate-200">
          <td class="p-3">${a.name}</td>
          <td class="p-3">${job ? job.title : ""}</td>
          <td class="p-3">${a.date}</td>
          <td class="p-3">${a.status}</td>
        </tr>`;
      }).join("")
    : `<tr><td colspan="4" class="p-4 text-center text-slate-500">אין מועמדים עדיין</td></tr>`;

  // Simple stats for the top of the page
  $("#admin-stats").innerHTML = [
    { label: "משרות פעילות", value: myJobs.filter((j) => j.status === "active").length },
    { label: "מועמדים", value: myApplicants.length },
    { label: "משרות מוקפאות", value: myJobs.filter((j) => j.status === "frozen").length },
  ].map((s) => `<div class="bg-white rounded-xl border border-slate-200 p-4">
      <p class="text-sm text-slate-500">${s.label}</p>
      <p class="text-3xl font-bold text-indigo-700">${s.value}</p>
    </div>`).join("");
}

// Status buttons in the admin table
function setupAdminActions() {
  $("#admin-jobs").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const job = JOBS.find((j) => j.id === Number(button.dataset.id));
    if (!job) return;

    const action = button.dataset.action;
    if (action === "freeze") job.status = "frozen";
    if (action === "activate") job.status = "active";
    if (action === "filled") job.status = "filled";
    renderAdmin();
  });

  // Form for publishing a new job (scenario 2)
  fillSelect("n-roleType", ROLE_TYPES, "בחרו תחום");
  fillSelect("n-education", EDUCATION_LEVELS, "בחרו השכלה");
  fillSelect("n-experience", EXPERIENCE_LEVELS, "בחרו ניסיון");

  $("#new-job-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const f = event.target.elements;
    if (!f["n-title"].value.trim()) {
      alert("נא להזין כותרת למשרה");
      return;
    }
    JOBS.push({
      id: Date.now(),
      title: f["n-title"].value.trim(),
      municipality: state.adminMunicipality,
      roleType: f["n-roleType"].value,
      scope: Number(f["n-scope"].value),
      location: f["n-location"].value.trim(),
      education: f["n-education"].value,
      experience: f["n-experience"].value,
      hours: "לא צוין",
      transit: "לא צוין",
      distanceKm: 0,
      salary: "לא צוין",
      status: "active",
      deadline: f["n-deadline"].value,
      description: "",
      requirements: [],
    });
    event.target.reset();
    renderAdmin();
  });
}

// ---------- start ----------

document.addEventListener("DOMContentLoaded", () => {
  setupHome();
  setupJobsFilters();
  setupApplyForm();
  setupAdminActions();
  window.addEventListener("hashchange", route);
  route();
});
