// =====================================================================
// 0. TYPES
// =====================================================================

interface Option {
  value: number;
  label: string;
}

interface Field {
  key: string;
  type: 'count' | 'time' | 'minutes' | 'choice' | 'list' | 'text' | 'note';
  label: string;
  hint?: string;
  add?: string;
  options?: Option[];
}

interface ListItem {
  start: string;
  minutes: number | string;
}

// One night's answers. Each key is optional because a question may be unanswered.
interface Day {
  [key: string]: unknown;
  caffeine?: number;
  caffeineLast?: string;
  alcohol?: number;
  alcoholLast?: string;
  naps?: ListItem[];
  exercise?: ListItem[];
  dayAlert?: number;
  stress?: number;
  mood?: number;
  screens?: number;
  eveningNote?: string;
  bedTime?: string;
  upTime?: string;
  fallAsleep?: number;
  awakenings?: number;
  awakeMinutes?: number;
  medicines?: string;
  quality?: number;
  wakeAlert?: number;
  dreams?: number;
  morningNote?: string;
}

interface Calc {
  inBed: number | null;
  asleep: number | null;
  efficiency: number | null;
}

interface Point {
  date: string;
  value: number | null;
  extra?: number | null;
}

interface ChartOptions {
  kind?: 'bar' | 'line';
  min: number;
  max: number;
  ticks: number[];
  describe: (point: Point) => string;
  legend?: string;
}

type WeekRow =
  | { section: string }
  | {
      label: string;
      text: (day: Day, numbers: Calc) => string;
      number?: (day: Day, numbers: Calc) => number | null | undefined;
      show?: (value: number) => string;
    };

// Gets a page element by its id. The page always contains these ids.
function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

// =====================================================================
// 1. WHAT THE DIARY ASKS
//    Each line below is one question. To reword a question, change its
//    label. To add one, copy a line and give it a new key.
//    Types: count, time, minutes, choice, list, text, note.
// =====================================================================

const eveningFields: Field[] = [
  { key: 'caffeine', type: 'count', label: 'Caffeinated drinks today', hint: 'Coffee, tea, cola' },
  { key: 'caffeineLast', type: 'time', label: 'Time of the last caffeinated drink' },
  { key: 'alcohol', type: 'count', label: 'Alcoholic drinks today' },
  { key: 'alcoholLast', type: 'time', label: 'Time of the last alcoholic drink' },
  { key: 'naps', type: 'list', label: 'Naps today', add: 'Add a nap' },
  { key: 'exercise', type: 'list', label: 'Exercise today', add: 'Add exercise' },
  { key: 'dayAlert', type: 'choice', label: 'How sleepy did I feel during the day?', options: [
    { value: 1, label: 'Struggled to stay awake' },
    { value: 2, label: 'Somewhat tired' },
    { value: 3, label: 'Fairly alert' },
    { value: 4, label: 'Alert' } ] },
  { key: 'stress', type: 'choice', label: 'Stress today', options: [
    { value: 1, label: 'Calm' },
    { value: 2, label: 'Mild' },
    { value: 3, label: 'Moderate' },
    { value: 4, label: 'High' },
    { value: 5, label: 'Very high' } ] },
  { key: 'mood', type: 'choice', label: 'Mood today', options: [
    { value: 1, label: 'Very low' },
    { value: 2, label: 'Low' },
    { value: 3, label: 'OK' },
    { value: 4, label: 'Good' },
    { value: 5, label: 'Very good' } ] },
  { key: 'screens', type: 'choice', label: 'Screens in the hour before bed', options: [
    { value: 0, label: 'None' },
    { value: 1, label: 'A little' },
    { value: 2, label: 'Most of the hour' } ] },
  { key: 'eveningNote', type: 'note', label: 'Notes' }
];

const morningFields: Field[] = [
  { key: 'bedTime', type: 'time', label: 'Time I went to bed' },
  { key: 'upTime', type: 'time', label: 'Time I got out of bed' },
  { key: 'fallAsleep', type: 'minutes', label: 'How long I took to fall asleep', hint: 'Minutes' },
  { key: 'awakenings', type: 'count', label: 'Number of awakenings' },
  { key: 'awakeMinutes', type: 'minutes', label: 'Total time awake in the night', hint: 'Minutes' },
  { key: 'medicines', type: 'text', label: 'Medicines taken last night' },
  { key: 'quality', type: 'choice', label: 'How well did I sleep?', options: [
    { value: 1, label: 'Very poorly' },
    { value: 2, label: 'Poorly' },
    { value: 3, label: 'Fairly' },
    { value: 4, label: 'Well' },
    { value: 5, label: 'Very well' } ] },
  { key: 'wakeAlert', type: 'choice', label: 'How alert did I feel when I got up?', options: [
    { value: 1, label: 'Sleepy' },
    { value: 2, label: 'Alert but a little tired' },
    { value: 3, label: 'Alert' } ] },
  { key: 'dreams', type: 'choice', label: 'Dreams', options: [
    { value: 0, label: 'None recalled' },
    { value: 1, label: 'Some' },
    { value: 2, label: 'Vivid' },
    { value: 3, label: 'Nightmare' } ] },
  { key: 'morningNote', type: 'note', label: 'Notes', hint: 'Dreams, or anything else' }
];

// =====================================================================
// 2. DATES AND FORMATTING
// =====================================================================

// Turns a date into text like "2026-11-16"
function dateText(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

// Turns text like "2026-11-16" back into a date
function parseDate(text: string): Date {
  const parts = text.split('-');
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

// Moves a date text forward or back by a number of days
function addDays(text: string, count: number): string {
  const date = parseDate(text);
  date.setDate(date.getDate() + count);
  return dateText(date);
}

// "Mon 16 Nov"
function niceDate(text: string): string {
  return parseDate(text).toLocaleDateString(undefined,
    { weekday: 'short', day: 'numeric', month: 'short' });
}

// "Mon"
function weekday(text: string): string {
  return parseDate(text).toLocaleDateString(undefined, { weekday: 'short' });
}

// "23:15" becomes 1395 (minutes since midnight)
function toMinutes(time: string): number {
  const parts = time.split(':');
  return Number(parts[0]) * 60 + Number(parts[1]);
}

// "23:15" becomes "11:15 PM" or "23:15", following the phone's settings
function niceTime(time: string | undefined): string {
  if (!time) {
    return '';
  }
  const parts = time.split(':');
  return new Date(2000, 0, 1, Number(parts[0]), Number(parts[1]))
    .toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

// 450 becomes "7h 30m"
function niceDuration(minutes: number): string {
  const whole = Math.round(minutes);
  const hours = Math.floor(whole / 60);
  const rest = whole % 60;
  if (hours === 0) {
    return rest + 'm';
  }
  if (rest === 0) {
    return hours + 'h';
  }
  return hours + 'h ' + rest + 'm';
}

// =====================================================================
// 3. SAVING AND LOADING
//    Every name in storage starts with "sleep-", so this app never
//    touches data belonging to another app at the same address.
// =====================================================================

const PREFIX = 'sleep-';

function loadDay(date: string): Day {
  const saved = localStorage.getItem(PREFIX + 'day-' + date);
  if (saved === null) {
    return {};
  }
  return JSON.parse(saved) as Day;
}

function saveDay(date: string, day: Day): void {
  if (Object.keys(day).length === 0) {
    localStorage.removeItem(PREFIX + 'day-' + date);
  } else {
    localStorage.setItem(PREFIX + 'day-' + date, JSON.stringify(day));
  }
}

// =====================================================================
// 4. CALCULATIONS
// =====================================================================

// True if any of the given questions has an answer
function hasAny(day: Day, fields: Field[]): boolean {
  return fields.some(function (field) {
    return day[field.key] !== undefined;
  });
}
function hasEvening(day: Day): boolean { return hasAny(day, eveningFields); }
function hasMorning(day: Day): boolean { return hasAny(day, morningFields); }

// Adds up the minutes in a list of naps or exercise
function totalMinutes(list: ListItem[] | undefined): number {
  let total = 0;
  (list || []).forEach(function (item) {
    total = total + (Number(item.minutes) || 0);
  });
  return total;
}

// Works out the numbers that are not typed in
function calculate(day: Day): Calc {
  const result: Calc = { inBed: null, asleep: null, efficiency: null };
  if (day.bedTime && day.upTime) {
    let inBed = toMinutes(day.upTime) - toMinutes(day.bedTime);
    if (inBed <= 0) {
      inBed = inBed + 24 * 60;   // went to bed before midnight
    }
    const awake = (Number(day.fallAsleep) || 0) + (Number(day.awakeMinutes) || 0);
    result.inBed = inBed;
    result.asleep = Math.max(0, inBed - awake);
    result.efficiency = Math.round(100 * result.asleep / inBed);
  }
  return result;
}

// =====================================================================
// 5. THE ENTRY VIEW
// =====================================================================

const today = dateText(new Date());

// Before 3pm, open on last night's morning questions.
// After 3pm, open on today's before-bed questions.
let currentDate = today;
let currentTab: 'evening' | 'morning' = 'evening';
if (new Date().getHours() < 15) {
  currentDate = addDays(today, -1);
  currentTab = 'morning';
}

let currentDay: Day = {};

// Small helper: makes a page element, with a class and text if given
function make<K extends keyof HTMLElementTagNameMap>(
  tag: K, className?: string, text?: string | number
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = String(text);
  }
  return element;
}

// Called after every change: save, refresh the summary, show "Saved"
let savedTimer: number | undefined = undefined;
function changed(): void {
  saveDay(currentDate, currentDay);
  showSummary();
  const saved = byId('saved');
  saved.textContent = 'Saved';
  clearTimeout(savedTimer);
  savedTimer = window.setTimeout(function () { saved.textContent = ''; }, 1200);
}

// --- One function per type of question. Each returns the control. ---

function countControl(field: Field): HTMLElement {
  const box = make('div', 'stepper');
  const minus = make('button', '', '−');
  const value = make('span', '', (currentDay[field.key] as number | undefined) || 0);
  const plus = make('button', '', '+');
  function step(amount: number): void {
    const next = Math.max(0, ((currentDay[field.key] as number | undefined) || 0) + amount);
    currentDay[field.key] = next;
    value.textContent = String(next);
    changed();
  }
  minus.addEventListener('click', function () { step(-1); });
  plus.addEventListener('click', function () { step(1); });
  box.appendChild(minus);
  box.appendChild(value);
  box.appendChild(plus);
  return box;
}

// Used for time, minutes, text and note questions
function inputControl(field: Field): HTMLInputElement | HTMLTextAreaElement {
  let input: HTMLInputElement | HTMLTextAreaElement;
  if (field.type === 'note') {
    const area = make('textarea');
    area.rows = 3;
    input = area;
  } else {
    const line = make('input');
    line.type = ({ time: 'time', minutes: 'number', text: 'text' } as Record<string, string>)[field.type];
    input = line;
  }
  if (field.type === 'minutes') {
    const number = input as HTMLInputElement;
    number.min = '0';
    number.step = '5';
    number.inputMode = 'numeric';
  }
  const stored = currentDay[field.key];
  if (stored !== undefined) {
    input.value = String(stored);
  }
  input.addEventListener('input', function () {
    if (input.value === '') {
      delete currentDay[field.key];
    } else if (field.type === 'minutes') {
      currentDay[field.key] = Number(input.value);
    } else {
      currentDay[field.key] = input.value;
    }
    changed();
  });
  return input;
}

function choiceControl(field: Field): HTMLElement {
  const box = make('div', 'row');
  const options = field.options || [];
  options.forEach(function (option) {
    const button = make('button', '', option.label);
    if (currentDay[field.key] === option.value) {
      button.className = 'on';
    }
    button.addEventListener('click', function () {
      // Tapping the selected answer again clears it
      if (currentDay[field.key] === option.value) {
        delete currentDay[field.key];
      } else {
        currentDay[field.key] = option.value;
      }
      Array.from(box.children).forEach(function (other, index) {
        other.className = currentDay[field.key] === options[index].value ? 'on' : '';
      });
      changed();
    });
    box.appendChild(button);
  });
  return box;
}

// A list of naps or exercise: each has a start time and a length
function listControl(field: Field): HTMLElement {
  const box = make('div');
  function draw(): void {
    box.innerHTML = '';
    const items = (currentDay[field.key] as ListItem[] | undefined) || [];
    items.forEach(function (item, index) {
      const row = make('div', 'item');

      const start = make('input');
      start.type = 'time';
      start.value = item.start;
      start.addEventListener('input', function () {
        item.start = start.value;
        changed();
      });

      const length = make('input');
      length.type = 'number';
      length.min = '0';
      length.step = '5';
      length.inputMode = 'numeric';
      length.value = String(item.minutes);
      length.addEventListener('input', function () {
        item.minutes = length.value === '' ? '' : Number(length.value);
        changed();
      });

      const remove = make('button', 'remove', '×');
      remove.setAttribute('aria-label', 'Remove');
      remove.addEventListener('click', function () {
        const current = currentDay[field.key] as ListItem[];
        current.splice(index, 1);
        if (current.length === 0) {
          delete currentDay[field.key];
        }
        draw();
        changed();
      });

      row.appendChild(make('span', 'hint', 'at'));
      row.appendChild(start);
      row.appendChild(make('span', 'hint', 'for'));
      row.appendChild(length);
      row.appendChild(make('span', 'hint', 'min'));
      row.appendChild(remove);
      box.appendChild(row);
    });

    const add = make('button', 'plain', field.add);
    add.addEventListener('click', function () {
      if (!currentDay[field.key]) {
        currentDay[field.key] = [];
      }
      (currentDay[field.key] as ListItem[]).push({ start: '', minutes: '' });
      draw();
      changed();
    });
    box.appendChild(add);
  }
  draw();
  return box;
}

// Builds one half of the form from its list of questions
function drawForm(container: HTMLElement, fields: Field[]): void {
  container.innerHTML = '';
  fields.forEach(function (field) {
    const wrap = make('div', 'field');
    const label = make('div', 'label', field.label);
    if (field.hint) {
      label.appendChild(make('div', 'hint', field.hint));
    }
    wrap.appendChild(label);

    if (field.type === 'count') {
      wrap.appendChild(countControl(field));
    } else if (field.type === 'choice') {
      wrap.appendChild(choiceControl(field));
    } else if (field.type === 'list') {
      wrap.appendChild(listControl(field));
    } else {
      wrap.appendChild(inputControl(field));
    }
    container.appendChild(wrap);
  });
}

// The calculated line under the morning questions
function showSummary(): void {
  const summary = document.getElementById('summary');
  if (!summary) {
    return;
  }
  const numbers = calculate(currentDay);
  if (numbers.inBed === null || numbers.asleep === null || numbers.efficiency === null) {
    summary.textContent = 'Enter both times to see hours in bed.';
  } else {
    summary.textContent = 'In bed ' + niceDuration(numbers.inBed) +
      ' · asleep about ' + niceDuration(numbers.asleep) +
      ' · sleep efficiency ' + numbers.efficiency + '%';
  }
}

// Draws the whole entry view for the current date and tab
function drawEntry(): void {
  currentDay = loadDay(currentDate);
  const nextDate = addDays(currentDate, 1);

  byId('dayTitle').textContent = 'Night of ' + niceDate(currentDate);
  byId<HTMLButtonElement>('nextDay').disabled = currentDate >= today;

  const tabEvening = byId('tabEvening');
  const tabMorning = byId('tabMorning');
  tabEvening.textContent = 'Before bed · ' + weekday(currentDate);
  tabMorning.textContent = 'Next morning · ' + weekday(nextDate);
  tabEvening.className = currentTab === 'evening' ? 'on' : '';
  tabMorning.className = currentTab === 'morning' ? 'on' : '';

  const eveningForm = byId('eveningForm');
  const morningForm = byId('morningForm');
  eveningForm.hidden = currentTab !== 'evening';
  morningForm.hidden = currentTab !== 'morning';

  drawForm(eveningForm, eveningFields);
  drawForm(morningForm, morningFields);

  // Put the calculated line just after the two time questions
  const summary = make('div', 'summary');
  summary.id = 'summary';
  morningForm.insertBefore(summary, morningForm.children[2]);
  showSummary();
}

byId('prevDay').addEventListener('click', function () {
  currentDate = addDays(currentDate, -1);
  drawEntry();
});
byId('nextDay').addEventListener('click', function () {
  currentDate = addDays(currentDate, 1);
  drawEntry();
});
byId('tabEvening').addEventListener('click', function () {
  currentTab = 'evening';
  drawEntry();
});
byId('tabMorning').addEventListener('click', function () {
  currentTab = 'morning';
  drawEntry();
});

byId('submitButton').addEventListener('click', function () {
  saveDay(currentDate, currentDay);

  const message = byId('messageText');
  if (currentTab === 'evening') {
    message.textContent = 'Sleep well :)';
  } else {
    message.textContent = 'Have a good start to the day!';
  }

  showView('message');
  window.scrollTo(0, 0);
});

byId('messageBack').addEventListener('click', function () {
  showView('entry');
});

// =====================================================================
// 6. THE WEEK VIEW
// =====================================================================

// Finds the label for a choice answer, such as "Vivid" for dreams 2
function choiceLabel(fields: Field[], key: string, value: number | null | undefined): string {
  if (value === undefined || value === null) {
    return '';
  }
  const field = fields.find(function (f) { return f.key === key; });
  const option = field!.options!.find(function (o) { return o.value === value; });
  return option ? option.label : '';
}

// "2, last 3:00 PM"
function drinksText(day: Day, countKey: 'caffeine' | 'alcohol', timeKey: 'caffeineLast' | 'alcoholLast'): string {
  if (!hasEvening(day)) {
    return '';
  }
  const count = day[countKey] || 0;
  const time = day[timeKey];
  if (count > 0 && time) {
    return count + ', last ' + niceTime(time);
  }
  return String(count);
}

// "45m" for naps and exercise
function listText(day: Day, key: 'naps' | 'exercise'): string {
  if (!hasEvening(day)) {
    return '';
  }
  const total = totalMinutes(day[key]);
  if (total > 0) {
    return niceDuration(total);
  }
  return day[key] ? 'Yes' : 'None';
}

function blankIfMissing(value: number | string | null | undefined, suffix?: string): string {
  return value === undefined || value === null ? '' : value + (suffix || '');
}

function oneDecimal(value: number): string { return value.toFixed(1); }

// Each line is one row of the week table.
//   text:   what to show for a day
//   number: the value used for the average (leave out for no average)
//   show:   how to write the average
const weekRows: WeekRow[] = [
  { section: 'Before bed' },
  { label: 'Caffeine',
    text: function (day) { return drinksText(day, 'caffeine', 'caffeineLast'); },
    number: function (day) { return hasEvening(day) ? (day.caffeine || 0) : null; },
    show: oneDecimal },
  { label: 'Alcohol',
    text: function (day) { return drinksText(day, 'alcohol', 'alcoholLast'); },
    number: function (day) { return hasEvening(day) ? (day.alcohol || 0) : null; },
    show: oneDecimal },
  { label: 'Naps',
    text: function (day) { return listText(day, 'naps'); },
    number: function (day) { return hasEvening(day) ? totalMinutes(day.naps) : null; },
    show: niceDuration },
  { label: 'Exercise',
    text: function (day) { return listText(day, 'exercise'); },
    number: function (day) { return hasEvening(day) ? totalMinutes(day.exercise) : null; },
    show: niceDuration },
  { label: 'Daytime alertness (1–4)',
    text: function (day) { return blankIfMissing(day.dayAlert); },
    number: function (day) { return day.dayAlert; },
    show: oneDecimal },
  { label: 'Stress (1–5)',
    text: function (day) { return blankIfMissing(day.stress); },
    number: function (day) { return day.stress; },
    show: oneDecimal },
  { label: 'Mood (1–5)',
    text: function (day) { return blankIfMissing(day.mood); },
    number: function (day) { return day.mood; },
    show: oneDecimal },
  { label: 'Screens before bed',
    text: function (day) { return choiceLabel(eveningFields, 'screens', day.screens); } },

  { section: 'Night and morning' },
  { label: 'Went to bed',
    text: function (day) { return niceTime(day.bedTime); } },
  { label: 'Got up',
    text: function (day) { return niceTime(day.upTime); } },
  { label: 'In bed',
    text: function (_day, numbers) { return numbers.inBed === null ? '' : niceDuration(numbers.inBed); },
    number: function (_day, numbers) { return numbers.inBed; },
    show: niceDuration },
  { label: 'Fell asleep in',
    text: function (day) { return blankIfMissing(day.fallAsleep, 'm'); },
    number: function (day) { return day.fallAsleep; },
    show: niceDuration },
  { label: 'Awakenings',
    text: function (day) {
      if (!hasMorning(day)) {
        return '';
      }
      const count = day.awakenings || 0;
      return day.awakeMinutes ? count + ', ' + niceDuration(day.awakeMinutes) : String(count);
    },
    number: function (day) { return hasMorning(day) ? (day.awakenings || 0) : null; },
    show: oneDecimal },
  { label: 'Asleep (estimate)',
    text: function (_day, numbers) { return numbers.asleep === null ? '' : niceDuration(numbers.asleep); },
    number: function (_day, numbers) { return numbers.asleep; },
    show: niceDuration },
  { label: 'Sleep efficiency',
    text: function (_day, numbers) { return blankIfMissing(numbers.efficiency, '%'); },
    number: function (_day, numbers) { return numbers.efficiency; },
    show: function (value) { return Math.round(value) + '%'; } },
  { label: 'Sleep quality (1–5)',
    text: function (day) { return blankIfMissing(day.quality); },
    number: function (day) { return day.quality; },
    show: oneDecimal },
  { label: 'Alertness on waking (1–3)',
    text: function (day) { return blankIfMissing(day.wakeAlert); },
    number: function (day) { return day.wakeAlert; },
    show: oneDecimal },
  { label: 'Dreams',
    text: function (day) { return choiceLabel(morningFields, 'dreams', day.dreams); } },
  { label: 'Medicines',
    text: function (day) { return day.medicines || ''; } },
  { label: 'Notes',
    text: function (day) { return day.eveningNote || day.morningNote ? '✎' : ''; } }
];

// The Monday of the week that contains a date
function mondayOf(date: string): string {
  const daysSinceMonday = (parseDate(date).getDay() + 6) % 7;
  return addDays(date, -daysSinceMonday);
}

let weekStart = mondayOf(currentDate);

function drawWeek(): void {
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(weekStart, i));
  }
  const days = dates.map(loadDay);
  const numbers = days.map(calculate);

  byId('weekTitle').textContent = niceDate(dates[0]) + ' – ' + niceDate(dates[6]);
  byId<HTMLButtonElement>('nextWeek').disabled = addDays(weekStart, 7) > today;

  const table = byId<HTMLTableElement>('weekTable');
  table.innerHTML = '';

  // Top row: the seven days, each a button that opens that day
  const header = table.insertRow();
  header.insertCell();
  dates.forEach(function (date) {
    const cell = header.insertCell();
    if (date > today) {
      cell.innerHTML = weekday(date) + '<br>' + parseDate(date).getDate();
      cell.className = 'avg';
    } else {
      const button = make('button');
      button.innerHTML = weekday(date) + '<br>' + parseDate(date).getDate();
      button.addEventListener('click', function () {
        currentDate = date;
        showView('entry');
      });
      cell.appendChild(button);
    }
  });
  header.insertCell().textContent = 'Average';

  weekRows.forEach(function (rowInfo) {
    const row = table.insertRow();

    if ('section' in rowInfo) {
      const cell = row.insertCell();
      cell.textContent = rowInfo.section;
      cell.className = 'section';
      cell.colSpan = 9;
      return;
    }

    row.insertCell().textContent = rowInfo.label;

    let total = 0;
    let howMany = 0;
    days.forEach(function (day, index) {
      row.insertCell().textContent = rowInfo.text(day, numbers[index]);
      if (rowInfo.number) {
        const value = rowInfo.number(day, numbers[index]);
        if (value !== null && value !== undefined) {
          total = total + value;
          howMany = howMany + 1;
        }
      }
    });

    const average = row.insertCell();
    average.className = 'avg';
    if (howMany > 0 && rowInfo.show) {
      average.textContent = rowInfo.show(total / howMany);
    }
  });
}

byId('prevWeek').addEventListener('click', function () {
  weekStart = addDays(weekStart, -7);
  drawWeek();
});
byId('nextWeek').addEventListener('click', function () {
  weekStart = addDays(weekStart, 7);
  drawWeek();
});

// =====================================================================
// 7. THE TRENDS VIEW
// =====================================================================

let range = 14;

// Draws one chart.
//   points:  one per night, each { date, value, extra }, value null if missing
//   options: kind ('bar' or 'line'), min, max, ticks, describe, legend
function drawChart(container: HTMLElement, title: string, points: Point[], options: ChartOptions): void {
  const box = make('div', 'chart');
  box.appendChild(make('h3', '', title));

  if (options.legend) {
    const legend = make('div', 'legend');
    legend.innerHTML = options.legend;
    box.appendChild(legend);
  }

  const readout = make('div', 'readout', 'Tap the chart for details');
  box.appendChild(readout);

  // The drawing area, in the chart's own units
  const width = 340, height = 130;
  const left = 26, right = 6, top = 8, bottom = 20;
  const step = (width - left - right) / points.length;
  const base = height - bottom;

  function x(index: number): number {
    return left + (index + 0.5) * step;
  }
  function y(value: number): number {
    return top + (base - top) * (1 - (value - options.min) / (options.max - options.min));
  }

  let svg = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + title + '">';

  // Grid lines and their numbers
  options.ticks.forEach(function (tick) {
    svg += '<line x1="' + left + '" x2="' + (width - right) + '" y1="' + y(tick) + '" y2="' + y(tick) +
      '" stroke="var(--line)" stroke-width="1"/>';
    svg += '<text x="' + (left - 5) + '" y="' + (y(tick) + 3) + '" text-anchor="end">' + tick + '</text>';
  });

  // A date under each Monday
  points.forEach(function (point, index) {
    const date = parseDate(point.date);
    if (date.getDay() === 1) {
      const label = date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
      svg += '<text x="' + x(index) + '" y="' + (height - 5) + '" text-anchor="middle">' + label + '</text>';
    }
  });

  // A vertical guide that follows your finger
  svg += '<line class="guide" y1="' + top + '" y2="' + base +
    '" stroke="var(--muted)" stroke-width="1" visibility="hidden"/>';

  const barWidth = Math.min(step - 2, 14);

  if (options.kind === 'bar') {
    points.forEach(function (point, index) {
      if (point.value === null) {
        return;
      }
      if (point.value <= options.min) {
        // A small dot marks a recorded zero
        svg += '<circle cx="' + x(index) + '" cy="' + base + '" r="1.5" fill="var(--muted)"/>';
      } else {
        // A bar with rounded top corners
        const x0 = x(index) - barWidth / 2;
        const x1 = x(index) + barWidth / 2;
        const yTop = y(Math.min(point.value, options.max));
        const r = Math.min(3, base - yTop);
        svg += '<path fill="var(--asleep)" d="M' + x0 + ',' + base +
          ' V' + (yTop + r) + ' Q' + x0 + ',' + yTop + ' ' + (x0 + r) + ',' + yTop +
          ' H' + (x1 - r) + ' Q' + x1 + ',' + yTop + ' ' + x1 + ',' + (yTop + r) +
          ' V' + base + ' Z"/>';
      }
      // A second value drawn as a short line across the bar
      if (point.extra !== null && point.extra !== undefined) {
        const yExtra = y(Math.min(point.extra, options.max));
        svg += '<line x1="' + (x(index) - barWidth / 2 - 1) + '" x2="' + (x(index) + barWidth / 2 + 1) +
          '" y1="' + yExtra + '" y2="' + yExtra +
          '" stroke="var(--inbed)" stroke-width="2.5" stroke-linecap="round"/>';
      }
    });
  } else {
    // A line joining nights next to each other, with a gap where a night is missing
    let path = '';
    let pen = 'M';
    points.forEach(function (point, index) {
      if (point.value === null) {
        pen = 'M';
      } else {
        path += pen + x(index) + ',' + y(point.value) + ' ';
        pen = 'L';
      }
    });
    svg += '<path d="' + path + '" fill="none" stroke="var(--asleep)" stroke-width="2"' +
      ' stroke-linejoin="round" stroke-linecap="round"/>';
    points.forEach(function (point, index) {
      if (point.value !== null) {
        svg += '<circle cx="' + x(index) + '" cy="' + y(point.value) +
          '" r="4" fill="var(--asleep)" stroke="var(--card)" stroke-width="2"/>';
      }
    });
  }

  // Invisible full-height strips, one per night, to catch taps
  points.forEach(function (_point, index) {
    svg += '<rect data-index="' + index + '" x="' + (left + index * step) + '" y="0" width="' + step +
      '" height="' + height + '" fill="transparent"/>';
  });

  svg += '</svg>';

  const holder = make('div');
  holder.innerHTML = svg;
  box.appendChild(holder);

  function show(event: Event): void {
    const index = event.target instanceof Element ? event.target.getAttribute('data-index') : null;
    if (index === null || index === undefined) {
      return;
    }
    const point = points[Number(index)];
    const guide = holder.querySelector('.guide') as SVGLineElement;
    guide.setAttribute('x1', String(x(Number(index))));
    guide.setAttribute('x2', String(x(Number(index))));
    guide.setAttribute('visibility', 'visible');
    readout.textContent = niceDate(point.date) + ': ' +
      (point.value === null ? 'no entry' : options.describe(point));
  }
  holder.addEventListener('pointerdown', show);
  holder.addEventListener('pointermove', show);

  container.appendChild(box);
}

function tile(container: HTMLElement, value: string, caption: string): void {
  const box = make('div', 'tile');
  box.appendChild(make('b', '', value));
  box.appendChild(make('span', '', caption));
  container.appendChild(box);
}

// The average of the values that are present, or null if there are none
function average(values: (number | null | undefined)[]): number | null {
  const present = values.filter(function (value): value is number {
    return value !== null && value !== undefined;
  });
  if (present.length === 0) {
    return null;
  }
  let total = 0;
  present.forEach(function (value) { total = total + value; });
  return total / present.length;
}

function valueOrNull(value: unknown): number | null {
  return value === undefined ? null : (value as number | null);
}

interface Night {
  date: string;
  day: Day;
  numbers: Calc;
}

function drawTrends(): void {
  Array.from(byId('rangeButtons').children).forEach(function (button) {
    const element = button as HTMLElement;
    element.className = Number(element.dataset.range) === range ? 'on' : '';
  });

  // Gather the nights, oldest first, ending today
  const nights: Night[] = [];
  for (let i = range - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    const day = loadDay(date);
    nights.push({ date: date, day: day, numbers: calculate(day) });
  }

  const body = byId('trendsBody');
  body.innerHTML = '';

  const anything = nights.some(function (night) {
    return Object.keys(night.day).length > 0;
  });
  if (!anything) {
    body.appendChild(make('p', 'hint', 'No entries in this period yet. Charts appear once you have filled in a day.'));
    return;
  }

  // Headline numbers
  const tiles = make('div', 'tiles');
  const asleep = average(nights.map(function (n) { return n.numbers.asleep; }));
  const inBed = average(nights.map(function (n) { return n.numbers.inBed; }));
  const efficiency = average(nights.map(function (n) { return n.numbers.efficiency; }));
  const quality = average(nights.map(function (n) { return n.day.quality; }));
  tile(tiles, asleep === null ? '–' : niceDuration(asleep), 'Average sleep per night');
  tile(tiles, inBed === null ? '–' : niceDuration(inBed), 'Average time in bed');
  tile(tiles, efficiency === null ? '–' : Math.round(efficiency) + '%', 'Average sleep efficiency');
  tile(tiles, quality === null ? '–' : quality.toFixed(1) + ' / 5', 'Average sleep quality');
  body.appendChild(tiles);

  // Hours asleep, with time in bed marked across each bar
  const mostHours = Math.max(...nights.map(function (n) {
    return n.numbers.inBed === null ? 0 : n.numbers.inBed / 60;
  }));
  const hoursMax = Math.max(10, Math.ceil(mostHours / 2) * 2);
  const hourTicks: number[] = [];
  for (let h = 0; h <= hoursMax; h = h + 2) {
    hourTicks.push(h);
  }
  drawChart(body, 'Hours of sleep',
    nights.map(function (n) {
      return {
        date: n.date,
        value: n.numbers.asleep === null ? null : n.numbers.asleep / 60,
        extra: n.numbers.inBed === null ? null : n.numbers.inBed / 60
      };
    }),
    { kind: 'bar', min: 0, max: hoursMax, ticks: hourTicks,
      legend: '<span><i style="height: 10px; background: var(--asleep); border-radius: 2px;"></i>Asleep (estimate)</span>' +
              '<span><i style="height: 3px; background: var(--inbed); border-radius: 2px;"></i>In bed</span>',
      describe: function (point) {
        return 'asleep about ' + niceDuration((point.value || 0) * 60) +
          ', in bed ' + niceDuration((point.extra || 0) * 60);
      } });

  // A helper for the simpler charts: one answer per night
  function simple(
    title: string, kind: 'bar' | 'line', pick: (n: Night) => unknown,
    min: number, max: number, ticks: number[], describe: (point: Point) => string
  ): void {
    drawChart(body, title,
      nights.map(function (n) { return { date: n.date, value: valueOrNull(pick(n)) }; }),
      { kind: kind, min: min, max: max, ticks: ticks, describe: describe });
  }

  function rating(fields: Field[], key: string): (point: Point) => string {
    return function (point) { return choiceLabel(fields, key, point.value); };
  }

  simple('Sleep quality', 'line',
    function (n) { return n.day.quality; }, 1, 5, [1, 2, 3, 4, 5], rating(morningFields, 'quality'));

  const slowest = Math.max(...nights.map(function (n) { return n.day.fallAsleep || 0; }));
  const minutesMax = Math.max(60, Math.ceil(slowest / 30) * 30);
  const minuteTicks: number[] = [];
  for (let m = 0; m <= minutesMax; m = m + 30) {
    minuteTicks.push(m);
  }
  simple('Time to fall asleep (minutes)', 'bar',
    function (n) { return n.day.fallAsleep; }, 0, minutesMax, minuteTicks,
    function (point) { return point.value + ' minutes'; });

  simple('Alertness on waking', 'line',
    function (n) { return n.day.wakeAlert; }, 1, 3, [1, 2, 3], rating(morningFields, 'wakeAlert'));

  simple('Daytime alertness', 'line',
    function (n) { return n.day.dayAlert; }, 1, 4, [1, 2, 3, 4], rating(eveningFields, 'dayAlert'));

  simple('Stress', 'line',
    function (n) { return n.day.stress; }, 1, 5, [1, 2, 3, 4, 5], rating(eveningFields, 'stress'));

  simple('Mood', 'line',
    function (n) { return n.day.mood; }, 1, 5, [1, 2, 3, 4, 5], rating(eveningFields, 'mood'));

  function drinks(title: string, key: 'caffeine' | 'alcohol'): void {
    const most = Math.max(...nights.map(function (n) { return n.day[key] || 0; }));
    const top = Math.max(4, Math.ceil(most / 2) * 2);
    const ticks: number[] = [];
    for (let t = 0; t <= top; t = t + 2) {
      ticks.push(t);
    }
    simple(title, 'bar',
      function (n) { return hasEvening(n.day) ? (n.day[key] || 0) : null; }, 0, top, ticks,
      function (point) { return point.value + (point.value === 1 ? ' drink' : ' drinks'); });
  }
  drinks('Caffeinated drinks', 'caffeine');
  drinks('Alcoholic drinks', 'alcohol');
}

byId('rangeButtons').addEventListener('click', function (event) {
  const target = event.target as HTMLElement;
  if (target.dataset.range) {
    range = Number(target.dataset.range);
    drawTrends();
  }
});

// =====================================================================
// 8. SWITCHING BETWEEN THE THREE VIEWS
// =====================================================================

type ViewName = 'entry' | 'week' | 'trends' | 'message';

function showView(name: ViewName): void {
  byId('entryView').hidden = name !== 'entry';
  byId('weekView').hidden = name !== 'week';
  byId('trendsView').hidden = name !== 'trends';
  byId('messageView').hidden = name !== 'message';

  Array.from(byId('viewButtons').children).forEach(function (button) {
    const element = button as HTMLElement;
    element.className = element.dataset.view === name ? 'on' : '';
  });

  if (name === 'entry') {
    drawEntry();
  } else if (name === 'week') {
    weekStart = mondayOf(currentDate);
    drawWeek();
  } else if (name === 'trends') {
    drawTrends();
  }
}

byId('viewButtons').addEventListener('click', function (event) {
  const target = event.target as HTMLElement;
  if (target.dataset.view) {
    showView(target.dataset.view as ViewName);
  }
});

// =====================================================================
// 9. BACKUP AND RESTORE
//    Only names starting with "sleep-" are saved or replaced.
// =====================================================================

function sleepKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key !== null && key.startsWith(PREFIX)) {
      keys.push(key);
    }
  }
  return keys;
}

byId('backupButton').addEventListener('click', function () {
  const data: Record<string, string | null> = {};
  sleepKeys().forEach(function (key) {
    data[key] = localStorage.getItem(key);
  });

  const fileName = 'sleep-diary-backup-' + today + '.txt';
  const file = new File([JSON.stringify(data, null, 2)], fileName, { type: 'text/plain' });

  // On phones, open the share sheet. Otherwise, download the file.
  const onPhone = /Android|iPhone|iPad/.test(navigator.userAgent);
  if (onPhone && navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file] }).catch(function () {});
  } else {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = fileName;
    link.click();
  }
});

byId('restoreButton').addEventListener('click', function () {
  byId('restoreFile').click();
});

byId('restoreFile').addEventListener('change', function (event) {
  const input = event.target as HTMLInputElement;
  const file = input.files ? input.files[0] : undefined;
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.addEventListener('load', function () {
    let data: unknown;
    try {
      data = JSON.parse(String(reader.result));
    } catch (error) {
      data = null;
    }

    const backup = data as Record<string, string> | null;
    const keys = backup && typeof backup === 'object'
      ? Object.keys(backup).filter(function (key) { return key.startsWith(PREFIX); })
      : [];
    if (keys.length === 0) {
      alert('That file is not a sleep diary backup.');
      return;
    }

    if (!confirm('Replace the sleep diary on this device with the backup?')) {
      return;
    }

    sleepKeys().forEach(function (key) {
      localStorage.removeItem(key);
    });
    keys.forEach(function (key) {
      localStorage.setItem(key, backup![key]);
    });
    location.reload();
  });
  reader.readAsText(file);
});

// =====================================================================
// 10. START
// =====================================================================

// The dark mode switch. The choice is stored under "diary-theme",
// which does not start with "sleep-", so backups leave it alone.
const themeToggle = byId('themeToggle');

function showTheme(dark: boolean): void {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-checked', dark ? 'true' : 'false');
}

//showTheme(document.documentElement.dataset.theme === 'light');

themeToggle.addEventListener('click', function () {
  const dark = document.documentElement.dataset.theme !== 'dark';
  showTheme(dark);
  try { localStorage.setItem('diary-theme', dark ? 'dark' : 'light'); } catch (e) {}
});

showView('entry');
