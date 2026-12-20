"use strict";
const $ = (id) => document.getElementById(id);
const statusText = (msg) =>
  (document.querySelector("output").textContent = msg);
const sast = (t) => new Date((t + 7200) * 1000).toISOString().slice(0, 16);
let entries = [],
  categories = {};
const label = (entry) =>
  entry[1][0] + " · " + entry[1][2].toFixed(2) + ", " + entry[1][3].toFixed(2);
function places() {
  const q = $("search").value.trim().toLowerCase();
  const list = entries.filter(
    ([, p]) => p[1] === $("province").value && p[0].toLowerCase().includes(q),
  );
  $("place").replaceChildren(
    new Option("Choose a centre", ""),
    ...list.slice(0, 80).map((e) => new Option(label(e), e[0])),
  );
  $("location").textContent =
    list.length > 80
      ? "Showing 80 matches. Type more letters to narrow your search."
      : list.length === 1
        ? "1 matching centre"
        : list.length + " matching centres";
  $("consent").checked = false;
}
async function start() {
  const r = await fetch("/v1/options");
  if (!r.ok) throw Error();
  const data = await r.json();
  entries = Object.entries(data.places).sort((a, b) =>
    a[1][0].localeCompare(b[1][0]),
  );
  categories = data.categories;
  $("province").add(new Option("Choose a province", ""));
  for (const p of [...new Set(entries.map(([, v]) => v[1]))].sort())
    $("province").add(new Option(p, p));
  $("province").value = "";
  $("search").value = "";
  $("category").add(new Option("Select category", ""));
  $("severity").add(new Option("Select severity", ""));
  for (const [k, v] of Object.entries(categories))
    $("category").add(new Option(v, k));
  for (const v of data.levels) $("severity").add(new Option(v, v));
  $("time").max = sast(Date.now() / 1000);
  $("time").min = sast(Date.now() / 1000 - 29 * 86400);
  places();
  $("send").disabled = false;
}
$("province").onchange = () => {
  $("search").value = "";
  places();
};
$("search").oninput = places;
$("place").onchange = () => {
  $("consent").checked = false;
};
async function api(path, body) {
  const code = $("code").value.trim();
  if (!code) throw Error("Enter your access code.");
  const res = await fetch("/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + code,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    credentials: "omit",
    redirect: "error",
  });
  if (!res.ok)
    throw Error(
      {
        400: "Check your entries, date and time.",
        403: "Check your access code and role.",
        409: "Already reviewed. Reload the queue.",
        429: "Queue or submission limit reached. Try later.",
      }[res.status] || "Service unavailable.",
    );
  return res.json();
}
function mode(review) {
  $("code").value = "";
  $("role").textContent = review ? "Moderator code" : "Contributor code";
  $("submission").hidden = review;
  $("queue").hidden = !review;
  $("heading").textContent = review ? "Review reports" : "Community report";
  $("intro").textContent = review
    ? "Check permission, area, timing and possible duplicates before publishing. Withdraw any identifying or inaccurate reports."
    : "Use an invitation from your local operator. For emergencies contact emergency services directly.";
  $("new").setAttribute("aria-pressed", !review);
  $("review").setAttribute("aria-pressed", review);
  $("reports").replaceChildren();
  statusText("");
}
$("new").onclick = () => mode(false);
$("review").onclick = () => mode(true);
$("submission").onsubmit = async (e) => {
  e.preventDefault();
  $("send").disabled = true;
  try {
    await api("submit", {
      place: $("place").value,
      category: $("category").value,
      severity: $("severity").value,
      time: $("time").value + ":00+02:00",
      consent: $("consent").checked,
    });
    $("consent").checked = false;
    $("time").value = "";
    $("code").value = "";
    statusText(
      "Submitted for moderation. No emergency services were notified.",
    );
  } catch (e) {
    statusText(e.message);
  } finally {
    $("send").disabled = false;
  }
};
async function queue() {
  try {
    const rows = await api("review");
    if ($("queue").hidden) return;
    const root = $("reports");
    root.replaceChildren();
    let limit = 50;
    function render() {
      root.replaceChildren();
      for (const r of rows.slice(0, limit)) {
        const el = document.createElement("article");
        const h = document.createElement("strong");
        h.textContent = categories[r.category] + " · " + r.severity;
        const info = document.createElement("span");
        info.textContent =
          r.status +
          " · " +
          r.origin +
          " · " +
          r.province +
          " · " +
          r.lat +
          ", " +
          r.lon +
          " · " +
          sast(r.time).replace("T", " ") +
          " SAST";
        el.append(h, info);
        for (const action of r.status === "pending"
          ? ["Approve", "Reject"]
          : ["Withdraw"]) {
          const b = document.createElement("button");
          b.textContent = action;
          b.onclick = async () => {
            if (
              !confirm(
                action +
                  " this report?" +
                  (action === "Approve"
                    ? " It will appear in the public feed."
                    : ""),
              )
            )
              return;
            try {
              await api("decision", {
                id: r.id,
                decision: action.toLowerCase(),
              });
              await queue();
            } catch (e) {
              statusText(e.message);
            }
          };
          el.append(b);
        }
        root.append(el);
      }
      if (rows.length > limit) {
        const more = document.createElement("button");
        more.textContent = "Show more";
        more.onclick = () => {
          limit += 50;
          render();
        };
        root.append(more);
      }
    }
    render();
    statusText(
      rows.filter((r) => r.status === "pending").length +
        " pending · " +
        rows.length +
        " total",
    );
  } catch (e) {
    statusText(e.message);
  }
}
$("load").onclick = queue;
start().catch(() =>
  statusText("Could not load the area directory. Reload this page."),
);
