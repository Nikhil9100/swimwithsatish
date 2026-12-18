const button = document.querySelector('#hamburger');
const menu = document.querySelector('#mobileMenu');
function showMenu(open) {
  menu.classList.toggle('open', open);
  button.setAttribute('aria-expanded', String(open));
}
button.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!button.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    button.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && event.target !== button) showMenu(false);
});
matchMedia('(max-width:1080px)').addEventListener('change', () => showMenu(false));
const oldLinks = {'#shop':'/swimming-gear/','#achievements':'/about/#achievements','#about':'/about/','#awards':'/about/#awards','#proof-of-work':'/gallery/'};
if (location.pathname === '/' && Object.hasOwn(oldLinks,location.hash)) location.replace(oldLinks[location.hash]);
for (const video of document.querySelectorAll('video')) {
  video.addEventListener('play', () => {
    document.querySelectorAll('video').forEach(other => { if (video !== other) other.pause(); });
  });
}

const inquiry = document.querySelector('#inquiry');
if (inquiry) {
  function updateInquiry() {
    const level = document.querySelector('#level').value;
    const batch = document.querySelector('#batch').value;
    const message = 'Hi Coach Satish, could you confirm trial dates and fees in Sigra? Level: ' + level + '. Batch: ' + batch + '.';
    document.querySelector('#send-inquiry').href = 'https://wa.me/919026354993?text=' + encodeURIComponent(message);
  }
  inquiry.addEventListener('change', updateInquiry);
  window.addEventListener('pageshow', updateInquiry);
  updateInquiry();
}

// Only emit action categories, never the message or form entries.
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  const action = link.hostname === 'wa.me' ? 'whatsapp_click'
    : link.hostname === 'docs.google.com' ? 'registration_open'
    : link.protocol === 'tel:' ? 'phone_click' : null;
  if (action) (window.dataLayer ||= []).push({event:action, page:location.pathname});
});
