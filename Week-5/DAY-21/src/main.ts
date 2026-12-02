import "./style.css";

const modulesGrid = document.querySelector<HTMLDivElement>("#modules-grid");
const summaryBadge = document.querySelector<HTMLSpanElement>("#summary-badge");
const trackFilters = document.querySelector<HTMLDivElement>("#track-filters");

const curriculumData: {
  day: number;
  title: string;
  track: "HTML" | "CSS" | "JavaScript" | "TypeScript";
  hours: number;
  completed: boolean;
}[] = [
  {
    day: 5,
    title: "Semantic HTML & Accessibility Audit",
    track: "HTML",
    hours: 2.5,
    completed: true
  },
  {
    day: 10,
    title: "Responsive Flexbox & CSS Grid Portfolio",
    track: "CSS",
    hours: 3,
    completed: true
  },
  {
    day: 15,
    title: "Console Expense Analyzer & Error Handling",
    track: "JavaScript",
    hours: 3,
    completed: true
  },
  {
    day: 20,
    title: "RepoPulse API Dashboard & Pull Request",
    track: "JavaScript",
    hours: 3.5,
    completed: true
  },
  {
    day: 21,
    title: "Vite TypeScript Setup & Everyday Types",
    track: "TypeScript",
    hours: 2.5,
    completed: false
  }
];

let selectedTrack: "All" | "HTML" | "CSS" | "JavaScript" | "TypeScript" = "All";

function isValidTrack(
  value: string | undefined
): value is "All" | "HTML" | "CSS" | "JavaScript" | "TypeScript" {
  return (
    value === "All" ||
    value === "HTML" ||
    value === "CSS" ||
    value === "JavaScript" ||
    value === "TypeScript"
  );
}

function formatSummary(count: number, totalHours: number): string {
  const unit = count === 1 ? "milestone" : "milestones";
  return `${count} ${unit} (${totalHours} hrs)`;
}

function renderDashboard(): void {
  if (!modulesGrid || !summaryBadge) return;

  modulesGrid.replaceChildren();

  const visibleModules =
    selectedTrack === "All"
      ? curriculumData
      : curriculumData.filter(item => item.track === selectedTrack);

  const totalHours = visibleModules.reduce((sum, item) => sum + item.hours, 0);
  summaryBadge.textContent = formatSummary(visibleModules.length, totalHours);

  for (const item of visibleModules) {
    const card = document.createElement("article");
    card.className = "module-card";

    const header = document.createElement("div");
    header.className = "card-header";

    const dayLabel = document.createElement("span");
    dayLabel.className = "day-label";
    dayLabel.textContent = `Day ${item.day} • ${item.track}`;

    const statusPill = document.createElement("span");
    statusPill.className = item.completed ? "status-pill done" : "status-pill active";
    statusPill.textContent = item.completed ? "Completed" : "In Progress";

    header.append(dayLabel, statusPill);

    const heading = document.createElement("h2");
    heading.className = "module-title";
    heading.textContent = item.title;

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const trackText = document.createElement("span");
    trackText.textContent = `Track: ${item.track}`;

    const hoursText = document.createElement("span");
    hoursText.textContent = `${item.hours} hrs`;

    footer.append(trackText, hoursText);
    card.append(header, heading, footer);
    modulesGrid.appendChild(card);
  }
}

if (trackFilters) {
  trackFilters.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const button = target.closest<HTMLButtonElement>(".filter-btn");
    if (!button) return;

    const nextTrack = button.dataset.track;
    if (!isValidTrack(nextTrack)) return;

    selectedTrack = nextTrack;

    for (const btn of trackFilters.querySelectorAll<HTMLButtonElement>(".filter-btn")) {
      btn.classList.toggle("active", btn === button);
    }

    renderDashboard();
  });
}

renderDashboard();