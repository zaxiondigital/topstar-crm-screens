/*
 * Top Star CRM — demo interactions.
 * Kept apart from the HTML: pages only carry data-* / ARIA hooks, this file adds behaviour.
 * In React each block becomes component state (useState) instead.
 */

// Switches and checkbox chips: click toggles aria-checked ("Keep me signed in", Skills Covered).
document.addEventListener('click', (e) => {
  const el = e.target.closest('[role="switch"], [role="checkbox"]');
  if (!el || el.disabled) return;
  el.setAttribute('aria-checked', String(el.getAttribute('aria-checked') !== 'true'));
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

// Payment amount (P3): choosing the other option opens its page.
document.addEventListener('change', (e) => {
  const href = e.target.closest('input[data-href]')?.dataset.href;
  if (href) window.location.href = href;
});
