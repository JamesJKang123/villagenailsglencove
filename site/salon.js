// The hours below the hero use the same schedule as the salon metadata.
const salon = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' });

function formatTime(value) {
  const [hour, minutes] = value.split(':');
  return (Number(hour) % 12 || 12) + (minutes === '00' ? '' : ':' + minutes) + (hour < 12 ? ' AM' : ' PM');
}

function showHours() {
  const day = weekday.format(new Date());
  const hours = salon.openingHoursSpecification.find(item => [item.dayOfWeek].flat().includes(day));
  if (!hours) return;
  document.querySelector('#day-label').textContent = 'Today’s hours';
  document.querySelector('#today').textContent = formatTime(hours.opens) + ' – ' + formatTime(hours.closes);
}

showHours();
window.addEventListener('pageshow', showHours);
document.addEventListener('visibilitychange', showHours);

// A search can span categories. Clearing it restores the visitor's open sections.
const search = document.querySelector('.search');
const input = search.querySelector('input');
const clear = search.querySelector('button');
const groups = [...document.querySelectorAll('.menu details')];
const results = document.querySelector('.results');
const empty = document.querySelector('.empty');
let previous = null;

function words(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function filterMenu() {
  const query = words(input.value);
  const terms = query.split(' ');
  let matches = 0;
  if (query && !previous) previous = groups.map(group => group.open);
  groups.forEach((group, index) => {
    const title = group.dataset.keywords || words(group.querySelector('summary').textContent);
    let found = 0;
    for (const row of group.querySelectorAll('dl > div, li')) {
      const label = (row.dataset.keywords || title) + ' ' + words(row.textContent);
      row.hidden = !terms.every(term => label.includes(term));
      if (!row.hidden) found++;
    }
    group.hidden = found === 0;
    if (query) group.open = found > 0;
    else if (previous) group.open = previous[index];
    matches += found;
  });
  if (!query) previous = null;
  const services = document.querySelector('#services');
  if (services.getBoundingClientRect().top < 0 && window.matchMedia('(min-width: 56rem)').matches) {
    services.scrollIntoView({ behavior: 'instant' });
  }
  empty.hidden = matches !== 0;
  results.textContent = query ? matches + (matches === 1 ? ' match' : ' matches') : '';
  clear.hidden = !input.value;
}

function resetMenu() {
  input.value = '';
  filterMenu();
  input.focus();
}

input.addEventListener('input', filterMenu);
input.addEventListener('keydown', event => {
  if (event.key === 'Escape') resetMenu();
});
clear.addEventListener('click', resetMenu);
search.hidden = false;

const bar = document.querySelector('.mobile-actions');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    bar.toggleAttribute('data-inactive', entry.boundingClientRect.bottom >= 0);
  });
  observer.observe(document.querySelector('.hero'));
}
