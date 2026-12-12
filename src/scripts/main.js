/*
 * Top Star CRM — demo interactions.
 * Kept apart from the HTML: pages only carry data-* / ARIA hooks, this file adds behaviour.
 * In React each block becomes component state (useState) instead.
 */

// Switches and checkbox chips: click toggles aria-checked ("Keep me signed in", Skills Covered).
document.addEventListener('click', (e) => {
  const el = e.target.closest('[role="switch"], [role="checkbox"]');
  if (!el || el.disabled) return;
  const checked = el.getAttribute('aria-checked') !== 'true';
  el.setAttribute('aria-checked', String(checked));
  const day = el.closest('.ts-availday');
  if (day) {
    const times = day.querySelector('.ts-availday-times');
    if (times) times.style.display = checked ? 'flex' : 'none';
    day.querySelector('[data-day-off-label]')?.toggleAttribute('hidden', checked);
    const dayHours = day.querySelector('[data-day-hours]');
    if (dayHours) dayHours.textContent = checked ? '5 hrs' : '';
    day.classList.toggle('ts-availday-off', !checked);
  }
});

// Sign-in password visibility control appears once the user enters a password.
document.querySelectorAll('[data-password-toggle]').forEach((button) => {
  const input = button.closest('.ts-password-control')?.querySelector('input[type="password"], input[type="text"]');
  const eye = button.querySelector('[data-password-eye]');
  const eyeOff = button.querySelector('[data-password-eye-off]');
  if (!input) return;
  const sync = () => {
    button.hidden = !input.value;
    if (!input.value && input.type === 'text') input.type = 'password';
    const visible = input.type === 'text';
    button.setAttribute('aria-pressed', String(visible));
    button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
    if (eye) eye.hidden = visible;
    if (eyeOff) eyeOff.hidden = !visible;
  };
  input.addEventListener('input', sync);
  button.addEventListener('click', () => {
    input.type = input.type === 'password' ? 'text' : 'password';
    sync();
    input.focus();
  });
  sync();
});

// Branch switcher: opens its menu; picking a branch updates the button.
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-branch-button]');
  const option = e.target.closest('[data-branch-option]');
  if (option) {
    const name = option.dataset.branchOption;
    document.querySelectorAll('[data-branch-name]').forEach((n) => (n.textContent = name));
    document.querySelectorAll('[data-branch-button]').forEach((b) => b.setAttribute('aria-label', `Branch: ${name}`));
    document.querySelectorAll('[data-branch-option]').forEach((o) => o.setAttribute('aria-selected', String(o.dataset.branchOption === name)));
  }
  document.querySelectorAll('[data-branch-button]').forEach((b) => {
    const open = b === button && b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    b.nextElementSibling.hidden = !open;
  });
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  document.querySelectorAll('[data-branch-button][aria-expanded="true"]').forEach((b) => {
    b.setAttribute('aria-expanded', 'false');
    b.nextElementSibling.hidden = true;
    b.focus();
  });
});

// Log Lesson: duration is worked out from Start Time and End Time (30-minute steps).
const times = document.querySelector('[data-lesson-times]');
if (times) {
  const start = times.querySelector('[data-time="start"]');
  const end = times.querySelector('[data-time="end"]');
  const hours = (n) => `${n.toFixed(1)} ${n === 1 ? 'hr' : 'hrs'}`;
  const update = () => {
    const s = Number(start.value);
    // End must be after start: earlier end times are disabled, and a too-early end moves to start + 1 hr.
    [...end.options].forEach((o) => (o.disabled = Number(o.value) <= s));
    if (Number(end.value) <= s) {
      const next = [...end.options].find((o) => Number(o.value) >= s + 60) ?? [...end.options].find((o) => !o.disabled);
      if (next) end.value = next.value;
    }
    const length = (Number(end.value) - s) / 60;
    document.querySelectorAll('[data-duration]').forEach((n) => (n.textContent = hours(length)));
    document.querySelectorAll('[data-hours-after]').forEach((n) => {
      n.textContent = (Number(n.dataset.hoursAfter) + length).toFixed(1);
    });
  };
  start.addEventListener('change', update);
  end.addEventListener('change', update);
  update();
}

// Log Lesson summary card: browse the sample student's recent lesson logs.
const lessonLogPreview = document.querySelector('[data-lesson-log-preview]');
if (lessonLogPreview) {
  const logs = [
    { date: 'Thu, 5 Nov', notes: 'Good mirror checks. Next time: left turns at busy intersections.' },
    { date: 'Thu, 12 Nov', notes: 'City Turns, Lane Changes · 1.5 hrs logged.' },
  ];
  let currentLog = 0;
  const previous = lessonLogPreview.querySelector('[data-lesson-log-prev]');
  const next = lessonLogPreview.querySelector('[data-lesson-log-next]');
  const renderLog = () => {
    const log = logs[currentLog];
    lessonLogPreview.querySelector('[data-lesson-log-date]').textContent = `${currentLog === 0 ? 'Last Lesson' : 'Lesson Log'} · ${log.date}`;
    lessonLogPreview.querySelector('[data-lesson-log-notes]').textContent = log.notes;
    lessonLogPreview.querySelector('[data-lesson-log-position]').textContent = `${currentLog + 1} of ${logs.length} logs`;
    previous.disabled = currentLog === 0;
    next.disabled = currentLog === logs.length - 1;
  };
  previous.addEventListener('click', () => {
    if (currentLog > 0) { currentLog -= 1; renderLog(); }
  });
  next.addEventListener('click', () => {
    if (currentLog < logs.length - 1) { currentLog += 1; renderLog(); }
  });
  renderLog();
}

// Payment amount (P3): choosing the other option opens its page.
document.addEventListener('change', (e) => {
  const href = e.target.closest('input[data-href]')?.dataset.href;
  if (href) window.location.href = href;
});

// Forms in this static prototype only navigate to a canned screen. Prevent the
// browser's default GET submission so passwords, codes, IDs, and other inputs
// are never copied into the address bar or browser history.
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || event.defaultPrevented || form.method.toLowerCase() !== 'get') return;
  const action = form.getAttribute('action');
  if (!action) return;
  const target = new URL(action, window.location.href);
  if (target.origin !== window.location.origin) return;
  event.preventDefault();
  if (target.pathname === window.location.pathname) {
    showNotice('This form is a preview; entered values were not sent or saved.');
    return;
  }
  window.location.assign(`${target.pathname}${target.hash}`);
});

// Six-digit verification codes: enter one digit per box, move focus forward,
// allow full-code paste/autofill, and support backspace/arrow navigation.
document.querySelectorAll('.ts-code').forEach((group) => {
  const fields = [...group.querySelectorAll('input')];
  const focusField = (index) => {
    const field = fields[Math.max(0, Math.min(index, fields.length - 1))];
    if (!field) return;
    fields.forEach((item) => item.classList.remove('is-focus'));
    field.classList.add('is-focus');
    field.focus();
  };
  const distribute = (startIndex, value) => {
    const digits = value.replace(/\D/g, '').slice(0, fields.length - startIndex);
    [...digits].forEach((digit, offset) => { fields[startIndex + offset].value = digit; });
    if (digits) focusField(Math.min(startIndex + digits.length, fields.length - 1));
  };
  fields.forEach((field, index) => {
    field.addEventListener('input', () => {
      const digits = field.value.replace(/\D/g, '');
      if (digits.length > 1) {
        field.value = '';
        distribute(index, digits);
        return;
      }
      field.value = digits.slice(0, 1);
      if (field.value && index < fields.length - 1) focusField(index + 1);
    });
    field.addEventListener('paste', (event) => {
      const text = event.clipboardData?.getData('text') || '';
      const digits = text.replace(/\D/g, '');
      if (!digits) return;
      event.preventDefault();
      distribute(index, digits);
    });
    field.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !field.value && index > 0) {
        fields[index - 1].value = '';
        focusField(index - 1);
      } else if (event.key === 'ArrowLeft' && index > 0) {
        event.preventDefault(); focusField(index - 1);
      } else if (event.key === 'ArrowRight' && index < fields.length - 1) {
        event.preventDefault(); focusField(index + 1);
      }
    });
    field.addEventListener('focus', () => {
      fields.forEach((item) => item.classList.remove('is-focus'));
      field.classList.add('is-focus');
    });
  });
});

// Student list: these tabs filter the existing records in place, as they do in
// the client's CRM wireframe. Search works together with the selected status.
const studentSearch = document.querySelector('#search');
const studentFilters = [...document.querySelectorAll('[aria-label="Filter students"] button')];
let studentStatus = 'all';
const filterStudents = () => {
  const query = (studentSearch?.value ?? '').trim().toLowerCase();
  document.querySelectorAll('.ts-studentitem, .ts-studenttable tbody tr').forEach((row) => {
    const completed = [...row.querySelectorAll('.ts-badge')].some((badge) => /complete/i.test(badge.textContent));
    const statusMatch = studentStatus === 'all' || (studentStatus === 'done' ? completed : !completed);
    row.hidden = !statusMatch || !row.textContent.toLowerCase().includes(query);
  });
};
studentFilters.forEach((button) => button.addEventListener('click', () => {
  studentStatus = /completed/i.test(button.textContent) ? 'done' : /in progress/i.test(button.textContent) ? 'active' : 'all';
  studentFilters.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  filterStudents();
}));
studentSearch?.addEventListener('input', filterStudents);

// Lesson History controls filter both responsive copies of the lesson list.
const historyTable = document.querySelector('.ts-history-table');
const filterLessonHistory = () => {
  if (!historyTable) return;
  const student = document.querySelector('#student span')?.textContent.trim() || 'All Students';
  const studentName = student === 'All Students' ? '' : student.split(' · ')[0].toLowerCase();
  const period = document.querySelector('#period span')?.textContent.trim() || 'This Month';
  const ranges = {
    'This Week': [new Date(2026, 10, 8), new Date(2026, 10, 14)],
    'Last Week': [new Date(2026, 10, 1), new Date(2026, 10, 7)],
    'This Month': [new Date(2026, 10, 1), new Date(2026, 10, 30)],
    'Last Month': [new Date(2026, 9, 1), new Date(2026, 9, 31)],
    'This Year': [new Date(2026, 0, 1), new Date(2026, 11, 31)],
  };
  const range = ranges[period];
  const matchesDate = (text) => {
    if (!range) return true;
    const match = text.match(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/i);
    if (!match) return true;
    const month = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(match[2].toLowerCase());
    const date = new Date(2026, month, Number(match[1]));
    return date >= range[0] && date <= range[1];
  };
  const matches = (row, dateText = row.textContent) => (!studentName || row.textContent.toLowerCase().includes(studentName)) && matchesDate(dateText);
  const cards = [...document.querySelectorAll('.ts-item')];
  cards.forEach((card) => {
    const dateText = card.closest('section[aria-labelledby^="d"]')?.querySelector('h2')?.textContent || card.textContent;
    card.hidden = !matches(card, dateText);
  });
  document.querySelectorAll('section[aria-labelledby^="d"]').forEach((section) => {
    section.hidden = ![...section.querySelectorAll('.ts-item')].some((card) => !card.hidden);
  });
  historyTable.querySelectorAll('tbody tr').forEach((row) => { row.hidden = !matches(row); });
};
if (historyTable) filterLessonHistory();

// Keep availability edits and added time-off entries in this browser preview,
// so Save/Add behave consistently after returning to the page.
const availabilityForm = document.querySelector('#weekly-hours');
if (availabilityForm) {
  try {
    const saved = JSON.parse(localStorage.getItem('topstar-availability-preview') || 'null');
    saved?.forEach(({ day, enabled, start, end }) => {
      const row = [...availabilityForm.querySelectorAll('.ts-availday')].find((item) => item.getAttribute('aria-label') === day);
      if (!row) return;
      const toggle = row.querySelector('[role="switch"]');
      toggle?.setAttribute('aria-checked', String(enabled));
      const times = row.querySelector('.ts-availday-times');
      if (times) times.style.display = enabled ? 'flex' : 'none';
      row.querySelector('[data-day-off-label]')?.toggleAttribute('hidden', enabled);
      const dayHours = row.querySelector('[data-day-hours]');
      if (dayHours) dayHours.textContent = enabled ? '5 hrs' : '';
      if (start) row.querySelector(`[aria-label="${day} start"] span`).textContent = start;
      if (end) row.querySelector(`[aria-label="${day} end"] span`).textContent = end;
    });
  } catch { /* Ignore invalid local preview data. */ }
  availabilityForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const saved = [...availabilityForm.querySelectorAll('.ts-availday')].map((row) => ({
      day: row.getAttribute('aria-label'),
      enabled: row.querySelector('[role="switch"]')?.getAttribute('aria-checked') === 'true',
      start: row.querySelector('[aria-label$=" start"] span')?.textContent,
      end: row.querySelector('[aria-label$=" end"] span')?.textContent,
    }));
    localStorage.setItem('topstar-availability-preview', JSON.stringify(saved));
    showNotice('Weekly availability saved in this browser preview.');
  });
}

const timeOffForm = document.querySelector('#from')?.closest('form');
if (timeOffForm) timeOffForm.addEventListener('submit', () => {
  const values = JSON.parse(localStorage.getItem('topstar-timeoff-preview') || '[]');
  const oneDay = timeOffModes.some((button) => /one day/i.test(button.textContent) && button.getAttribute('aria-pressed') === 'true');
  const from = document.querySelector('#from span')?.textContent || 'Selected date';
  const to = oneDay ? from : document.querySelector('#to span')?.textContent || from;
  values.push({ id: `${Date.now()}`, from, to, reason: document.querySelector('#reason')?.value || '', status: 'in-review' });
  localStorage.setItem('topstar-timeoff-preview', JSON.stringify(values));
});

try {
  const timeOffSection = document.querySelector('[aria-labelledby="timeoff-title"]');
  const timeOffList = timeOffSection?.querySelector('article')?.parentElement;
  const saved = JSON.parse(localStorage.getItem('topstar-timeoff-preview') || '[]');
  saved.forEach((item) => {
    const extra = document.createElement('article');
    extra.className = 'ts-item';
    extra.dataset.timeOffId = item.id;
    const status = ['approved', 'in-review', 'cancelled'].includes(item.status) ? item.status : 'in-review';
    const statusLabels = { approved: 'Approved', 'in-review': 'In Review', cancelled: 'Cancelled' };
    extra.innerHTML = `<div class="ts-item-top"><p class="ts-item-title"></p><span class="ts-badge ts-badge-${status === 'in-review' ? 'pending' : status} ts-badge-label"></span></div><p class="ts-item-meta"></p><button type="button" class="ts-btn ts-btn-ghost ts-btn-sm ml-0 px-0 self-start">Remove</button>`;
    extra.querySelector('.ts-badge').textContent = statusLabels[status];
    extra.querySelector('.ts-item-title').textContent = item.from === item.to ? item.from : `${item.from} – ${item.to}`;
    extra.querySelector('.ts-item-meta').textContent = item.reason || 'Time off';
    timeOffList?.append(extra);
  });
} catch { /* Ignore invalid local preview data. */ }

// Small, non-blocking status message for actions that are only simulated in
// this static prototype (there is no CRM service connected to these pages).
const showNotice = (message) => {
  let notice = document.querySelector('[data-demo-notice]');
  if (!notice) {
    notice = document.createElement('div');
    notice.dataset.demoNotice = '';
    notice.className = 'fixed inset-x-4 bottom-20 z-50 mx-auto max-w-md rounded-lg bg-ink px-4 py-3 text-center text-small text-white shadow-lg';
    notice.setAttribute('role', 'status');
    document.body.append(notice);
  }
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(() => (notice.hidden = true), 2600);
};

// Demo verification-code resend countdown. This keeps the disabled-looking
// resend control from being permanently unavailable in the static prototype.
const resendButton = [...document.querySelectorAll('button[disabled]')].find((button) => /resend (email|code) in/i.test(button.textContent));
if (resendButton) {
  let seconds = Number(resendButton.textContent.match(/0:(\d{2})/)?.[1] || 45);
  const resendLabel = /email/i.test(resendButton.textContent) ? 'Resend Email' : 'Resend Code';
  const tick = () => {
    if (seconds <= 0) {
      resendButton.disabled = false;
      resendButton.textContent = resendLabel;
      return;
    }
    resendButton.textContent = `${resendLabel} in 0:${String(seconds).padStart(2, '0')}`;
    seconds -= 1;
    setTimeout(tick, 1000);
  };
  tick();
  resendButton.addEventListener('click', () => {
    seconds = 45;
    resendButton.disabled = true;
    tick();
    showNotice('A new verification message was requested in this preview.');
  });
}

// The time-off dialog switches between a single date and a date range.
const timeOffModes = [...document.querySelectorAll('[aria-label="Time off length"] button')];
timeOffModes.forEach((button) => button.addEventListener('click', () => {
  const oneDay = /one day/i.test(button.textContent);
  timeOffModes.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  const toField = document.querySelector('#to')?.closest('.ts-field');
  if (toField) toField.style.display = oneDay ? 'none' : '';
}));

document.addEventListener('click', (event) => {
  const resend = event.target.closest('button');
  if (resend && /^resend email$/i.test(resend.textContent.trim())) {
    showNotice('A new password reset email was requested in this preview.');
  }
});

// Availability time controls use the browser's native time picker. The chosen
// value is written back into the existing button, preserving the screen style.
document.addEventListener('click', (event) => {
  const timeButton = event.target.closest('[aria-label$=" start"], [aria-label$=" end"]');
  if (timeButton && timeButton.closest('.ts-availday')) {
    const input = document.createElement('input');
    input.type = 'time';
    const match = timeButton.textContent.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (match) {
      let hour = Number(match[1]) % 12;
      if (match[3].toUpperCase() === 'PM') hour += 12;
      input.value = `${String(hour).padStart(2, '0')}:${match[2]}`;
    } else input.value = '08:00';
    input.style.cssText = 'position:fixed;left:-10000px;top:0';
    document.body.append(input);
    input.addEventListener('change', () => {
      if (!input.value) return;
      const [hour, minute] = input.value.split(':').map(Number);
      const suffix = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      timeButton.querySelector('span')?.replaceChildren(`${hour12}:${String(minute).padStart(2, '0')} ${suffix}`);
      const day = timeButton.closest('.ts-availday');
      day?.classList.add('ring-1', 'ring-brand');
    });
    if (input.showPicker) input.showPicker(); else input.click();
    setTimeout(() => input.remove(), 60000);
    return;
  }

  const dateButton = event.target.closest('button[aria-haspopup="dialog"]');
  if (dateButton) {
    const input = document.createElement('input');
    input.type = 'date';
    input.value = dateButton.id === 'from' ? '2026-12-24' : dateButton.id === 'to' ? '2027-01-01' : '2026-11-12';
    input.style.cssText = 'position:fixed;left:-10000px;top:0';
    document.body.append(input);
    input.addEventListener('change', () => {
      if (!input.value) return;
      const date = new Date(`${input.value}T12:00:00`);
      const span = dateButton.querySelector('span');
      if (span) span.textContent = date.toLocaleDateString('en-CA', { weekday: 'short', day: 'numeric', month: 'short', ...(dateButton.id === 'date' ? { year: 'numeric' } : {}) });
    });
    if (input.showPicker) input.showPicker(); else input.click();
    setTimeout(() => input.remove(), 60000);
    return;
  }

  const listButton = event.target.closest('button[aria-haspopup="listbox"]:not([data-branch-button])');
  if (listButton) {
    document.querySelector('[data-demo-listbox]')?.remove();
    const field = listButton.closest('.ts-field') || listButton.parentElement;
    const choices = listButton.id === 'student'
      ? ['All Students', 'Ethan Brooks · TS-2026-0455', 'Jordan Patel · TS-2026-0412', 'Maya Lin · TS-2026-0398', 'Priya Sharma · TS-2026-0311', 'Sarah Khan · TS-2026-0491']
      : listButton.id === 'category'
        ? ['Lesson Correction', 'Attendance', 'Student Record', 'Other']
        : listButton.id === 'year'
          ? ['2026', '2025', '2024']
          : ['This Week', 'Last Week', 'This Month', 'Last Month', 'This Year'];
    const menu = document.createElement('div');
    menu.dataset.demoListbox = '';
    menu.setAttribute('role', 'listbox');
    menu.className = 'fixed z-50 max-h-64 overflow-auto rounded-lg border border-border bg-surface-raised p-1 shadow-lg';
    const rect = listButton.getBoundingClientRect();
    menu.style.left = `${Math.max(8, rect.left)}px`;
    menu.style.top = `${rect.bottom + 4}px`;
    menu.style.minWidth = `${rect.width}px`;
    choices.forEach((choice) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.setAttribute('role', 'option');
      option.className = 'block w-full rounded-md px-3 py-2 text-left text-small hover:bg-surface-sunken focus:bg-surface-sunken';
      option.textContent = choice;
      option.addEventListener('click', () => {
        const label = listButton.querySelector('span');
        if (label) label.textContent = choice;
        menu.remove();
        listButton.setAttribute('aria-expanded', 'false');
        if (historyTable && ['student', 'period'].includes(listButton.id)) filterLessonHistory();
        if (listButton.id === 'student') showNotice(`${choice} selected.`);
      });
      menu.append(option);
    });
    document.body.append(menu);
    listButton.setAttribute('aria-expanded', 'true');
    setTimeout(() => document.addEventListener('click', function closeMenu(e) {
      if (!menu.contains(e.target) && e.target !== listButton) {
        menu.remove();
        listButton.setAttribute('aria-expanded', 'false');
        document.removeEventListener('click', closeMenu);
      }
    }), 0);
    return;
  }

  // Collapsible daily-session rows and summary panels.
  const accordion = event.target.closest('button[aria-expanded]');
  if (accordion && accordion.classList.contains('ts-dayhead')) {
    const open = accordion.getAttribute('aria-expanded') !== 'true';
    accordion.setAttribute('aria-expanded', String(open));
    const sibling = accordion.nextElementSibling;
    if (sibling && !sibling.matches('button')) sibling.hidden = !open;
    return;
  }
  if (accordion && accordion.classList.contains('ts-card')) {
    const open = accordion.getAttribute('aria-expanded') !== 'true';
    accordion.setAttribute('aria-expanded', String(open));
    let panel = accordion.nextElementSibling;
    if (!panel || !panel.matches('[data-rules-panel]')) {
      panel = document.createElement('div');
      panel.dataset.rulesPanel = '';
      panel.className = 'ts-card mt-3 p-4 text-small text-ink-muted';
      panel.textContent = 'Sample pay rules: lesson hours are paid at the instructor rate. Deposits are issued after the weekly cutoff.';
      accordion.after(panel);
    }
    panel.hidden = !open;
    return;
  }

  const removeButton = event.target.closest('button');
  if (removeButton && /^remove$/i.test(removeButton.textContent.trim())) {
    const card = removeButton.closest('article');
    const id = card?.dataset.timeOffId;
    if (id) {
      try {
        const saved = JSON.parse(localStorage.getItem('topstar-timeoff-preview') || '[]').filter((item) => item.id !== id);
        localStorage.setItem('topstar-timeoff-preview', JSON.stringify(saved));
      } catch { /* Ignore invalid local preview data. */ }
    }
    card?.remove();
    showNotice('Time off removed from this preview.');
    return;
  }

  if (removeButton && /^change$/i.test(removeButton.textContent.trim())) {
    const lesson = removeButton.closest('[role="group"]')?.querySelector('.ts-lessonref-body');
    if (lesson) showNotice('Lesson picker is a preview; no other lesson is available in this sample.');
  }

  if (removeButton && /^change photo$/i.test(removeButton.textContent.trim())) {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'image/jpeg,image/png';
    picker.addEventListener('change', () => {
      const file = picker.files?.[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) return showNotice('Choose an image smaller than 2 MB.');
      const avatar = document.querySelector('[aria-label="Photo"] .ts-avatar img');
      if (avatar) avatar.src = URL.createObjectURL(file);
    });
    picker.click();
  }

  if (removeButton && /^call$/i.test(removeButton.textContent.trim())) {
    const phone = removeButton.closest('.ts-contact')?.querySelector('strong')?.textContent || removeButton.closest('section[aria-label="Student"]')?.querySelector('.ts-contact-text strong')?.textContent || removeButton.closest('.ts-item, .ts-calevent, .ts-card')?.querySelector('[href^="tel:"]')?.getAttribute('href')?.slice(4);
    const digits = phone?.replace(/\D/g, '');
    if (digits) window.location.href = `tel:${digits}`;
    else showNotice('A phone number is not included in this sample record.');
    return;
  }

  if (removeButton && /^navigate$/i.test(removeButton.textContent.trim())) {
    const address = removeButton.closest('.ts-contact')?.querySelector('strong')?.textContent || removeButton.closest('section[aria-label="Student"]')?.querySelectorAll('.ts-contact-text strong')?.[1]?.textContent || removeButton.closest('.ts-calevent')?.querySelector('.ts-calevent-place')?.textContent?.trim();
    if (address) window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, '_blank', 'noopener');
    else showNotice('A destination is not included in this sample record.');
    return;
  }

});

// Schedule calendar mirrors the wireframe's Day/Week/Month/Year switch and
// lets the user open a lesson detail popover from a calendar event.
const schedule = document.querySelector('[aria-labelledby="schedule-title"]');
if (schedule) {
  const calendar = schedule.querySelector('.ts-timeline');
  const dayMarkup = calendar?.innerHTML || '';
  const dateLabel = schedule.querySelector('.text-body.font-semibold.whitespace-nowrap');
  const viewButtons = [...schedule.querySelectorAll('[aria-label="View"] button')];
  const scheduleState = { view: 'Day', date: new Date(2026, 10, 12) };
  const formatDate = (date, options) => date.toLocaleDateString('en-CA', options);
  const updateDateLabel = () => {
    if (!dateLabel) return;
    const d = scheduleState.date;
    if (scheduleState.view === 'Year') dateLabel.textContent = `Year ${d.getFullYear()}`;
    else if (scheduleState.view === 'Month') dateLabel.textContent = formatDate(d, { month: 'long', year: 'numeric' });
    else if (scheduleState.view === 'Week') {
      const start = new Date(d); start.setDate(d.getDate() - d.getDay());
      const end = new Date(start); end.setDate(start.getDate() + 6);
      dateLabel.textContent = `${formatDate(start, { month: 'short', day: 'numeric' })} – ${formatDate(end, { month: 'short', day: 'numeric', year: 'numeric' })}`;
    } else dateLabel.textContent = formatDate(d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  };
  const eventButton = (date) => `<button type="button" data-calendar-event data-date="${date.toISOString().slice(0,10)}" class="block w-full rounded px-1 py-1 text-left text-[11px] font-medium text-red-700 hover:bg-red-100">${date.getDate() === 12 && date.getMonth() === 10 ? '2 lessons' : 'Lesson'}</button>`;
  const renderCalendar = () => {
    if (!calendar) return;
    calendar.style.display = 'block';
    calendar.innerHTML = '';
    const y = scheduleState.date.getFullYear();
    if (scheduleState.view === 'Day') {
      calendar.className = 'ts-timeline';
      calendar.style.display = '';
      calendar.innerHTML = dayMarkup;
      updateDateLabel();
      return;
    }
    calendar.className = 'grid gap-3';
    if (scheduleState.view === 'Year') {
      calendar.style.gridTemplateColumns = 'repeat(auto-fit,minmax(150px,1fr))';
      for (let month = 0; month < 12; month += 1) {
        const first = new Date(y, month, 1);
        const days = new Date(y, month + 1, 0).getDate();
        const card = document.createElement('section');
        card.className = 'rounded-lg border border-border bg-surface-raised p-3';
        const title = document.createElement('h3');
        title.className = 'mb-2 text-center text-small font-semibold';
        title.textContent = first.toLocaleDateString('en-CA', { month: 'long' });
        const grid = document.createElement('div');
        grid.style.cssText = 'display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px';
        for (let pad = 0; pad < first.getDay(); pad += 1) grid.append(document.createElement('span'));
        for (let day = 1; day <= days; day += 1) {
          const date = new Date(y, month, day);
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.dataset.calendarDate = date.toISOString().slice(0,10);
          cell.className = 'rounded py-1 text-center text-[11px] hover:bg-surface-sunken';
          cell.textContent = String(day);
          if (month === 10 && day === 12) cell.className += ' bg-red-100 font-bold text-red-700';
          grid.append(cell);
        }
        card.append(title, grid);
        calendar.append(card);
      }
    } else if (scheduleState.view === 'Month') {
      calendar.style.gridTemplateColumns = 'repeat(7,minmax(0,1fr))';
      const first = new Date(y, scheduleState.date.getMonth(), 1);
      const days = new Date(y, scheduleState.date.getMonth() + 1, 0).getDate();
      ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach((day) => {
        const heading = document.createElement('strong'); heading.className = 'p-2 text-center text-small'; heading.textContent = day; calendar.append(heading);
      });
      for (let i = 0; i < first.getDay(); i += 1) calendar.append(document.createElement('span'));
      for (let day = 1; day <= days; day += 1) {
        const cell = document.createElement('button'); cell.type = 'button'; cell.dataset.calendarDate = new Date(y, scheduleState.date.getMonth(), day).toISOString().slice(0,10);
        cell.className = 'min-h-14 rounded border border-border p-2 text-left text-small hover:bg-surface-sunken'; cell.textContent = String(day);
        if (day === 12 && scheduleState.date.getMonth() === 10) { cell.className += ' bg-red-50'; cell.dataset.calendarEvent = ''; cell.textContent = '12 · 2 lessons'; }
        calendar.append(cell);
      }
    } else {
      calendar.style.gridTemplateColumns = 'repeat(auto-fit,minmax(125px,1fr))';
      const weekStart = new Date(scheduleState.date); weekStart.setDate(scheduleState.date.getDate() - scheduleState.date.getDay());
      for (let i = 0; i < 7; i += 1) {
        const date = new Date(weekStart); date.setDate(weekStart.getDate() + i);
        const card = document.createElement('section'); card.className = 'rounded-lg border border-border p-3';
        const title = document.createElement('button'); title.type = 'button'; title.dataset.calendarDate = date.toISOString().slice(0,10); title.className = 'mb-2 font-semibold'; title.textContent = date.toLocaleDateString('en-CA', { weekday:'short', day:'numeric' });
        card.append(title);
        if (date.toDateString() === new Date(2026,10,12).toDateString()) card.insertAdjacentHTML('beforeend', eventButton(date));
        calendar.append(card);
      }
    }
    updateDateLabel();
  };
  const timeLabel = (value) => {
    const [hours, minutes] = value.split(':').map(Number);
    return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`;
  };
  const showLessonDetails = (popup) => {
    const duration = (Number(popup.dataset.end.split(':')[0]) * 60 + Number(popup.dataset.end.split(':')[1]) - Number(popup.dataset.start.split(':')[0]) * 60 - Number(popup.dataset.start.split(':')[1])) / 60;
    const time = `${timeLabel(popup.dataset.start)} – ${timeLabel(popup.dataset.end)} · ${duration.toFixed(1)}h`;
    popup.innerHTML = `<div class="mb-2 flex items-start justify-between"><div><h3 class="font-semibold"></h3><p class="text-small text-ink-muted"></p></div><button type="button" data-close-lesson class="rounded px-2 text-ink-muted" aria-label="Close">×</button></div><p class="mb-1 text-small"></p><p class="mb-1 text-small text-ink-muted"></p><p class="mb-3 text-small text-ink-muted"></p><div class="flex gap-2"><a class="ts-btn ts-btn-sm" href="./n3-student-card.html">Student Card (N3)</a><button type="button" data-edit-lesson class="ts-btn ts-btn-sm">Edit (24h)</button></div>`;
    popup.querySelector('h3').textContent = popup.dataset.student;
    popup.querySelector('h3 + p').textContent = popup.dataset.studentId;
    popup.querySelectorAll('p')[1].textContent = `${time} · ${popup.dataset.date}`;
    popup.querySelectorAll('p')[2].textContent = popup.dataset.location;
    popup.querySelectorAll('p')[3].textContent = `Lesson ${popup.dataset.lesson}`;
  };
  const openLessonPopup = (anchor, dateText) => {
    schedule.querySelector('[data-lesson-popup]')?.remove();
    const isSarah = anchor.closest('.ts-calevent')?.textContent.includes('Sarah Khan');
    const student = isSarah ? 'Sarah Khan' : 'Ethan Brooks';
    const studentId = isSarah ? 'TS-2026-0491' : 'TS-2026-0455';
    const time = isSarah ? '12:00 PM – 1:30 PM' : '10:00 AM – 11:30 AM';
    const place = isSarah ? 'Dixie Rd & Burnhamthorpe Rd' : 'Queen St & Airport Rd';
    const popup = document.createElement('aside');
    popup.dataset.lessonPopup = '';
    popup.setAttribute('role', 'dialog'); popup.setAttribute('aria-label', `${student} lesson details`);
    popup.className = 'fixed z-50 w-[min(350px,calc(100vw-24px))] rounded-lg border border-border bg-surface-raised p-4 shadow-lg';
    const rect = anchor.getBoundingClientRect();
    popup.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - 362))}px`;
    popup.style.top = `${Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - 240))}px`;
    popup.innerHTML = `<div class="mb-2 flex items-start justify-between"><div><h3 class="font-semibold"></h3><p class="text-small text-ink-muted"></p></div><button type="button" data-close-lesson class="rounded px-2 text-ink-muted" aria-label="Close">×</button></div><p class="mb-1 text-small"></p><p class="mb-1 text-small text-ink-muted"></p><p class="mb-3 text-small text-ink-muted"></p><div class="flex gap-2"><a class="ts-btn ts-btn-sm" href="./n3-student-card.html">Student Card (N3)</a><button type="button" data-edit-lesson class="ts-btn ts-btn-sm">Edit (24h)</button></div>`;
    popup.dataset.student = student;
    popup.dataset.studentId = studentId;
    popup.dataset.location = place;
    popup.dataset.lesson = '2 of 10';
    popup.dataset.date = dateText || 'Scheduled';
    const savedTime = JSON.parse(localStorage.getItem(`topstar-lesson-${studentId}`) || 'null');
    popup.dataset.start = savedTime?.start || (isSarah ? '12:00' : '10:00');
    popup.dataset.end = savedTime?.end || (isSarah ? '13:30' : '11:30');
    showLessonDetails(popup);
    schedule.append(popup);
  };
  schedule.addEventListener('click', (event) => {
    const editButton = event.target.closest('[data-edit-lesson]');
    if (editButton) {
      const popup = editButton.closest('[data-lesson-popup]');
      popup.innerHTML = `<div class="mb-3 flex items-center justify-between"><h3 class="font-semibold">Edit lesson</h3><button type="button" data-close-lesson class="rounded px-2 text-ink-muted" aria-label="Close">×</button></div><form data-lesson-edit-form class="flex flex-col gap-3"><label class="flex flex-col gap-1 text-small">Start time<input class="ts-input" name="start" type="time" required value="${popup.dataset.start}"></label><label class="flex flex-col gap-1 text-small">End time<input class="ts-input" name="end" type="time" required value="${popup.dataset.end}"></label><div class="flex gap-2"><button type="submit" class="ts-btn ts-btn-primary ts-btn-sm">Save Changes</button><button type="button" data-cancel-edit class="ts-btn ts-btn-sm">Cancel</button></div></form>`;
      return;
    }
    const cancelEdit = event.target.closest('[data-cancel-edit]');
    if (cancelEdit) { const popup = cancelEdit.closest('[data-lesson-popup]'); showLessonDetails(popup); return; }
    const studentLink = event.target.closest('.ts-calevent-student');
    if (studentLink) { event.preventDefault(); openLessonPopup(studentLink); return; }
    const eventCard = event.target.closest('.ts-calevent');
    if (eventCard && !event.target.closest('button')) { openLessonPopup(eventCard); return; }
    const eventBtn = event.target.closest('[data-calendar-event]');
    if (eventBtn) { event.stopPropagation(); openLessonPopup(eventBtn, eventBtn.dataset.date); return; }
    const dateButton = event.target.closest('[data-calendar-date]');
    if (dateButton) { scheduleState.date = new Date(`${dateButton.dataset.calendarDate}T12:00:00`); scheduleState.view = 'Day'; viewButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.textContent.trim() === 'Day'))); renderCalendar(); return; }
    const viewButton = event.target.closest('[aria-label="View"] button');
    if (viewButton) { scheduleState.view = viewButton.textContent.trim(); viewButtons.forEach((button) => button.setAttribute('aria-pressed', String(button === viewButton))); renderCalendar(); return; }
    const button = event.target.closest('button');
    if (button && (button.textContent.trim() === 'Today' || ['Previous day','Next day'].includes(button.getAttribute('aria-label')))) {
      if (button.textContent.trim() === 'Today') scheduleState.date = new Date(2026,10,12);
      else {
        const delta = button.getAttribute('aria-label') === 'Next day' ? 1 : -1;
        if (scheduleState.view === 'Year') scheduleState.date.setFullYear(scheduleState.date.getFullYear() + delta);
        else if (scheduleState.view === 'Month') scheduleState.date.setMonth(scheduleState.date.getMonth() + delta);
        else if (scheduleState.view === 'Week') scheduleState.date.setDate(scheduleState.date.getDate() + delta * 7);
        else scheduleState.date.setDate(scheduleState.date.getDate() + delta);
      }
      renderCalendar();
    }
  });
  schedule.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-lesson-edit-form]');
    if (!form) return;
    event.preventDefault();
    const start = form.elements.start.value;
    const end = form.elements.end.value;
    const toMinutes = (time) => Number(time.slice(0,2)) * 60 + Number(time.slice(3));
    if (toMinutes(end) <= toMinutes(start)) return showNotice('End time must be later than start time.');
    const popup = form.closest('[data-lesson-popup]');
    popup.dataset.start = start;
    popup.dataset.end = end;
    localStorage.setItem(`topstar-lesson-${popup.dataset.studentId}`, JSON.stringify({ start, end }));
    showLessonDetails(popup);
    showNotice('Lesson time updated in this browser preview.');
  });
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-lesson]')) schedule.querySelector('[data-lesson-popup]')?.remove();
    else if (!event.target.closest('[data-lesson-popup]') && !event.target.closest('.ts-calevent-student')) schedule.querySelector('[data-lesson-popup]')?.remove();
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') schedule.querySelector('[data-lesson-popup]')?.remove(); });
  updateDateLabel();
}

// Make report actions usable with the sample data: CSV downloads the visible
// hours table; PDF actions open the browser print dialog for Save as PDF.
document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const label = button.textContent.trim();
  if (/^export csv$/i.test(label)) {
    let rows = [...document.querySelectorAll('table tr')].map((row) => [...row.querySelectorAll('th,td')].map((cell) => `"${cell.innerText.replaceAll('"', '""').trim()}"`).join(','));
    if (!rows.length) {
      const sessions = [...document.querySelectorAll('.ts-session')];
      if (sessions.length) {
        const escape = (value) => `"${String(value || '').replaceAll('"', '""').trim()}"`;
        rows = [['Date', 'Student', 'Session', 'Amount'].map(escape).join(',')];
        sessions.forEach((session) => {
          const date = session.closest('.border-b')?.querySelector('.ts-dayhead strong')?.textContent || '';
          rows.push([date, session.querySelector('strong')?.textContent, session.querySelector('small')?.textContent, session.lastElementChild?.textContent].map(escape).join(','));
        });
      }
    }
    if (!rows.length) return showNotice('There is no table data to export on this page.');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([rows.join('\r\n')], { type: 'text/csv' }));
    link.download = 'topstar-report.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  } else if (/download .*pdf|download receipt \(pdf\)/i.test(label)) {
    window.print();
  } else if (/view pay stub/i.test(label)) {
    showNotice('Pay stub preview is not connected to payroll data yet.');
  } else if (/show earlier deposits/i.test(label)) {
    button.remove();
    showNotice('All sample deposits are shown.');
  }
});
