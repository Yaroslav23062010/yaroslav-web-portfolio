document.documentElement.classList.add('js');
const activityTabs = [...document.querySelectorAll('[data-activity]')];
function selectActivity(tab, focus = false) {
  for (const item of activityTabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.dataset.activity).hidden = !selected;
  }
  if (focus) tab.focus();
}
activityTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectActivity(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % activityTabs.length;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + activityTabs.length) % activityTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = activityTabs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      selectActivity(activityTabs[next], true);
    }
  });
});
function selectLinkedActivity() {
  const tab = activityTabs.find(item => '#' + item.dataset.activity === location.hash);
  if (tab) selectActivity(tab);
}
selectActivity(activityTabs[0]);
selectLinkedActivity();
window.addEventListener('hashchange', selectLinkedActivity);

const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
function closeMenu(restoreFocus = false) {
  const wasOpen = !mobileNav.hidden;
  mobileNav.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Открыть меню');
  if (restoreFocus && wasOpen) menuToggle.focus();
}
menuToggle.addEventListener('click', () => {
  mobileNav.hidden = !mobileNav.hidden;
  menuToggle.setAttribute('aria-expanded', String(!mobileNav.hidden));
  menuToggle.setAttribute('aria-label', mobileNav.hidden ? 'Открыть меню' : 'Закрыть меню');
});
mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(true); });
window.matchMedia('(min-width: 901px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

document.querySelectorAll('[data-direction]').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('#direction').value = link.dataset.direction;
    document.querySelector('#plan').value = link.dataset.plan || '';
    updatePlanField();
    form.dispatchEvent(new Event('input', { bubbles: true }));
  });
});
function updatePlanField() {
  const isMembership = document.querySelector('#direction').value === 'Абонемент';
  document.querySelector('#plan-field').hidden = !isMembership;
  if (!isMembership) document.querySelector('#plan').value = '';
}
document.querySelector('#direction').addEventListener('change', updatePlanField);
document.querySelector('#year').textContent = new Date().getFullYear();

const privacy = document.querySelector('#privacy-dialog');
document.querySelector('#privacy-open').addEventListener('click', () => privacy.showModal());
document.querySelectorAll('#privacy-close, #privacy-done').forEach(button => button.addEventListener('click', () => privacy.close()));
privacy.addEventListener('click', event => { if (event.target === privacy) { const r = privacy.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) privacy.close(); } });

const form = document.querySelector('#lead-form');
const submit = form.querySelector('[type=submit]');
const submitLabel = submit.querySelector('span');
const status = document.querySelector('#form-status');
const fieldControls = Object.fromEntries(['name', 'phone', 'direction', 'plan', 'consent'].map(id => [id, {
  control: document.querySelector(`#${id}`),
  error: document.querySelector(`#${id}-error`)
}]));
function setFieldError(id, message) {
  const field = fieldControls[id];
  if (!field) return false;
  field.error.textContent = message;
  field.error.hidden = false;
  field.control.setAttribute('aria-invalid', 'true');
  return true;
}
function clearFieldError(id) {
  const field = fieldControls[id];
  if (!field) return;
  field.error.textContent = '';
  field.error.hidden = true;
  field.control.removeAttribute('aria-invalid');
}
function clearFieldErrors() { Object.keys(fieldControls).forEach(clearFieldError); }
form.addEventListener('invalid', event => {
  const id = event.target.id;
  if (!fieldControls[id]) return;
  const validity = event.target.validity;
  const messages = {
    name: validity.valueMissing ? 'Укажи своё имя.' : 'Имя должно содержать не меньше 2 символов.',
    phone: validity.valueMissing ? 'Укажи номер телефона.' : 'Проверь номер телефона.',
    consent: 'Подтверди согласие на связь по заявке.'
  };
  setFieldError(id, messages[id] || event.target.validationMessage);
}, true);
form.addEventListener('input', event => clearFieldError(event.target.id));
form.addEventListener('change', event => clearFieldError(event.target.id));
let sending = false;
function showStatus(text, kind = '') { status.textContent = text; status.className = `form-status ${kind}`; }
form.addEventListener('input', () => { if (status.classList.contains('success')) showStatus('Можно отправить новую демо-заявку.'); });
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending) return;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const phone = String(values.get('phone')).trim();
  const digits = phone.replace(/\D/g, '');
  if (phone && (digits.length < 10 || digits.length > 15 || !/^[+\d\s().-]+$/.test(phone))) {
    setFieldError('phone', 'Проверь номер: нужно от 10 до 15 цифр.');
    fieldControls.phone.control.focus();
    return;
  }
  sending = true;
  submit.disabled = true;
  submitLabel.textContent = 'Отправляем…';
  form.setAttribute('aria-busy', 'true');
  showStatus('Отправляем демо-заявку автору портфолио в Telegram.');
  try {
    const data = await window.PortfolioTelegram.submit('impuls', form, {
      name: values.get('name'), contact: phone, direction: values.get('direction'),
      plan: values.get('plan') || '', consent: values.get('consent') === 'on', website: values.get('website')
    });
    if (!data) return;
    form.reset();
    clearFieldErrors();
    updatePlanField();
    showStatus('Демо-заявка № ' + data.reference + ' отправлена автору портфолио в Telegram. Реальный абонемент или запись не создаются.', 'success');
  } catch (error) {
    if (setFieldError(error.field, error.message)) {
      fieldControls[error.field].control.focus();
      showStatus('Проверь отмеченное поле.', 'error');
    } else {
      showStatus(error.name === 'TimeoutError' || error.name === 'AbortError' ? 'Подтверждение не пришло вовремя. Возможно, заявка уже доставлена. Попробуй проверить чуть позже.' : error instanceof TypeError ? 'Нет связи с сайтом. Проверь интернет и попробуй ещё раз.' : error.message, 'error');
    }
  } finally {
    sending = false;
    submit.disabled = false;
    submitLabel.textContent = 'Хочу в Импульс';
    form.removeAttribute('aria-busy');
  }
});
