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
matchMedia('(max-width:1000px)').addEventListener('change', () => showMenu(false));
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
    document.querySelector(".draft").hidden = false;
    document.querySelector("#preview").textContent = message;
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

const queryLevel = Number(new URLSearchParams(location.search).get('level'));
if (inquiry && Number.isInteger(queryLevel) && queryLevel > 0 && queryLevel < 7) {
  inquiry.querySelector('#level').selectedIndex = queryLevel;
  inquiry.dispatchEvent(new Event('change'));
}
const finder = document.querySelector('#finder');
if (finder) {
  const lanes = [...document.querySelectorAll('.lane')];
  function recommend() {
    const level = finder.selectedIndex;
    const selected = [0,1,0,0,0,2,3][level];
    lanes.forEach((lane, i) => { lane.open = i + 1 === selected; });
    const placement = document.querySelector('#placement');
    placement.href = '/trial/?level=' + level;
    const result = document.querySelector('#match');
    result.textContent = !level ? 'Choose your level to see a suggested class, or explore all three.'
      : selected ? 'Suggested class: ' + lanes[selected - 1].querySelector('h3').textContent + '. See details below.'
      : 'Satish can check which group fits this level. ';
    if (level && !selected) {
      const link = placement.cloneNode(true);
      link.removeAttribute('id');
      result.append(link);
    }
  }
  finder.addEventListener('change', recommend);
  if (finder.selectedIndex) recommend();
  const slides = ['start','action-060','action-180'];
  let current = 0;
  document.querySelector('.controls').hidden = false;
  function move(step) {
    current = (current + step + slides.length) % slides.length;
    const file = '/assets/' + slides[current];
    document.querySelector('picture source').srcset = file + (current ? '' : '-small') + '.webp';
    document.querySelector('#action').src = file + '.webp';
    document.querySelector('#count').textContent = '0' + (current + 1) + ' / 03';
  }
  document.querySelector('#prev').onclick = () => move(-1);
  document.querySelector('#next').onclick = () => move(1);
}
