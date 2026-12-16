/* Calendar dates are evaluated in Singapore, the university's local time. */
function singaporeDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map(({type, value}) => [type, value]));
  return [value.year, value.month, value.day].join('-');
}

function partitionPresentations(rows, today) {
  const upcoming = [];
  const past = [];
  for (const row of rows) {
    const start = row.dataset.startDate || '';
    const end = row.dataset.endDate || start;
    if (end && end >= today) upcoming.push(row);
    else past.push(row);
  }
  const compareStart = (a,b) => (a.dataset.startDate || '').localeCompare(b.dataset.startDate || '');
  upcoming.sort(compareStart);
  past.sort((a,b) => compareStart(b,a));
  return {upcoming, past};
}

function refreshPresentations() {
  const upcomingList = document.getElementById('upcoming-presentations');
  const pastList = document.getElementById('past-presentations');
  const upcomingGroup = document.getElementById('upcoming-group');
  const pastGroup = document.getElementById('past-group');
  if (!upcomingList || !pastList || !upcomingGroup || !pastGroup) return;
  const today = singaporeDate();
  const {upcoming, past} = partitionPresentations([...upcomingList.children, ...pastList.children], today);
  upcomingList.replaceChildren(...upcoming);
  pastList.replaceChildren(...past);
  upcomingGroup.hidden = upcoming.length === 0;
  const placeholder = document.getElementById("upcoming-placeholder");
  if (placeholder) placeholder.hidden = upcoming.length > 0;
  pastGroup.hidden = past.length === 0;
  const label = document.getElementById('upcoming-title');
  if (label) {
    const ongoing = upcoming.some(row => row.dataset.startDate <= today);
    label.textContent = ongoing ? 'Upcoming and ongoing presentations' : 'Upcoming presentations';
  }
}

refreshPresentations();

document.querySelectorAll('[data-expand]').forEach(button => {
  const region = document.getElementById(button.dataset.expand);
  if (!region) return;
  const hint = region.nextElementSibling;
  button.addEventListener('click', () => {
    const isExpanded = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(isExpanded));
    button.textContent = isExpanded ? 'Show less' : 'Show all';
    region.classList.toggle('expanded', isExpanded);
    if (isExpanded) region.scrollTop = 0;
    if (hint?.classList.contains('scroll-hint')) hint.hidden = isExpanded;
  });
});

/* Accessible theme switch. The OS theme is used until a visitor chooses one. */
function setupTheme() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const key = 'sophia-theme';
  let choice = null;
  try { choice = localStorage.getItem(key); } catch (_) {}
  if (!['light', 'dark'].includes(choice)) choice = null;
  const render = (theme) => {
    const dark = theme === 'dark';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#171f24' : '#faf9f7');
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  };
  render(choice || (media.matches ? 'dark' : 'light'));
  toggle.addEventListener('click', () => {
    choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, choice); } catch (_) {}
    render(choice);
  });
  const followSystem = event => { if (!choice) render(event.matches ? 'dark' : 'light'); };
  if (media.addEventListener) media.addEventListener('change', followSystem);
  else if (media.addListener) media.addListener(followSystem);
}
setupTheme();


/* The native details element provides keyboard-accessible mobile navigation. */
const mobileMenu = document.getElementById('mobile-menu');
if (mobileMenu) {
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => { mobileMenu.open = false; });
  });
  document.addEventListener('click', event => {
    if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
  });
  mobileMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileMenu.open) {
      mobileMenu.open = false;
      mobileMenu.querySelector('summary')?.focus();
    }
  });
}
