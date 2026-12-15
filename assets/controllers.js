const controllersDialog = document.querySelector('#controllers-dialog');
const controllersLink = document.querySelector('.controllers-link');

if (location.hash === controllersLink.hash) controllersDialog.showModal();
window.addEventListener('hashchange', () => {
  if (location.hash === controllersLink.hash) controllersDialog.showModal();
  else controllersDialog.close();
});
controllersLink.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.pushState({ openedControllers: true }, '', controllersLink.hash);
  controllersDialog.showModal();
});
function closeControllers() {
  controllersDialog.close();
  if (location.hash === controllersLink.hash) {
    if (history.state?.openedControllers) history.back();
    else history.replaceState(history.state, '', location.href.split('#')[0]);
  }
}
controllersDialog.querySelector('.controllers-close').addEventListener('click', closeControllers);
controllersDialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeControllers();
});
controllersDialog.addEventListener('close', () => {
  if (controllersDialog.open) return;
  hideControllerTip();
  controllersLink.focus({ preventScroll: true });
});
controllersDialog.addEventListener('click', event => {
  const bounds = controllersDialog.getBoundingClientRect();
  if (event.target === controllersDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) {
    closeControllers();
  }
});

const controllerHelp = controllersDialog.querySelectorAll('.controller-help');
function hideControllerTip() {
  for (const help of controllerHelp) {
    help.classList.remove('open');
    help.classList.toggle('dismissed', help.matches(':hover, :focus-within'));
  }
}

for (const help of controllerHelp) {
  const button = help.querySelector('button');
  help.addEventListener('mouseenter', () => help.classList.remove('dismissed'));
  button.addEventListener('focus', () => help.classList.remove('dismissed'));
  button.addEventListener('blur', () => help.classList.remove('open'));
  button.addEventListener('click', event => {
    if (event.pointerType === 'mouse') {
      help.classList.remove('dismissed');
      return;
    }
    const wasOpen = help.classList.contains('open');
    hideControllerTip();
    help.classList.toggle('open', !wasOpen);
    help.classList.toggle('dismissed', wasOpen);
  });
}
controllersDialog.addEventListener('pointerdown', event => {
  if (!event.target.closest('.controller-help')) hideControllerTip();
});
controllersDialog.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (![...controllerHelp].some(help => help.querySelector('[role="tooltip"]').offsetWidth)) return;
  event.preventDefault();
  hideControllerTip();
});
controllersDialog.querySelector('.controllers-table-wrap').addEventListener('scroll', () => {
  if (controllersDialog.querySelector('.controller-help.open')) hideControllerTip();
});

const controllerHeaders = [...controllersDialog.querySelectorAll('th')];
const controllerRows = controllersDialog.querySelector('tbody');
for (const [column, header] of controllerHeaders.entries()) {
  header.querySelector(':scope > button').addEventListener('click', () => {
    const direction = header.getAttribute('aria-sort') === 'ascending' ? -1 : 1;
    for (const other of controllerHeaders) other.removeAttribute('aria-sort');
    header.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending');
    const rows = [...controllerRows.rows];
    rows.sort((a, b) => {
      const left = a.cells[column];
      const right = b.cells[column];
      if (left.dataset.sort !== undefined) return direction * (Number(left.dataset.sort) - Number(right.dataset.sort));
      const leftText = left.textContent.trim();
      const rightText = right.textContent.trim();
      return direction * leftText.localeCompare(rightText, 'en', { numeric: true, sensitivity: 'base' });
    });
    controllerRows.append(...rows);
  });
}
