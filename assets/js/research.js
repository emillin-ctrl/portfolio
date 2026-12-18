// All images retain a direct link if dialogs or scripts are unavailable.
if (window.HTMLDialogElement && HTMLDialogElement.prototype.showModal) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Full-size image');
  dialog.innerHTML = '<button type="button" aria-label="Close image" autofocus>×</button><img alt="">';
  const image = dialog.querySelector('img');
  document.body.append(dialog);
  dialog.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => image.removeAttribute('src'));
  document.querySelectorAll('a.zoom').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.alt = link.querySelector('img').alt;
      image.src = link.href;
      dialog.showModal();
    });
  });
}
