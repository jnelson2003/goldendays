// Paste the ticket checkout URL between the quotes when sales open.
const DUCKIE_TICKET_URL = "";

// Paste the final business URLs here. Empty values use the existing page or email link.
const BUSINESS_LINKS = {
  sponsor: "",
  parade: "",
  streetFair: "",
  duckies: "",
  event: "",
  promotion: ""
};

document.querySelectorAll('[data-business]').forEach(link => {
  const url = BUSINESS_LINKS[link.dataset.business].trim();
  if (url) link.href = url;
});

// Golden Days site interactions

const header = document.querySelector(".site-header");
const menuButton = document.getElementById("menuButton");
const mobileMenu = document.getElementById("mobileMenu");

function updateHeader() {
  if (window.scrollY > 90) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
}
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

menuButton.addEventListener("click", () => {
  const open = mobileMenu.classList.toggle("open");
  document.body.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
});

mobileMenu.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
    document.body.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// Reveal on scroll
document.documentElement.classList.add("motion");
const revealItems = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0, rootMargin: "0px 0px -40px 0px" }
);

revealItems.forEach(item => revealObserver.observe(item));

// Current year
document.getElementById("year").textContent = new Date().getFullYear();


// Use directory URLs online and explicit files when previewing a downloaded copy.
if (location.protocol === 'file:') {
  for (const link of document.links) {
    const url = new URL(link.href);
    if (url.protocol === 'file:' && url.pathname.endsWith('/')) {
      url.pathname += 'index.html';
      link.href = url.href;
    }
  }
}
for (const link of document.querySelectorAll('header a, footer a')) {
  if (link.href === location.href.split('#')[0]) link.setAttribute('aria-current', 'page');
}
function closeMenu() {
  if (mobileMenu.classList.contains('open')) menuButton.click();
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeMenu();
    if (header.contains(document.activeElement)) header.querySelector('.brand').focus();
  }
});
matchMedia('(max-width: 1040px)').addEventListener('change', closeMenu);

const strip = document.getElementById('countdown-strip');
if (strip) {
  const entries = [...document.querySelectorAll('.clue-entry')].map((row, index) => {
    const button = row.querySelector('button');
    const player = row.querySelector('.clue-player');
    const time = row.querySelector('time');
    const utc = Date.parse(time.dateTime);
    button.addEventListener('click', () => {
      if (Date.now() < utc) return;
      const open = player.hidden;
      player.replaceChildren();
      if (open) {
        const video = document.createElement('iframe');
        video.title = 'Poke of Gold clue ' + (index + 1);
        video.src = row.dataset.video;
        video.allowFullscreen = true;
        player.append(video);
      }
      player.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? 'Close video ×' : 'Watch clue ' + (index + 1) + ' ▶';
    });
    return {row, utc, button, time, status: row.querySelector('.clue-status')};
  });

  let previous;
  function updateClues() {
    const now = Date.now();
    const next = entries.find(item => item.utc > now);
    if (previous !== next || !next) {
      previous = next;
      entries.forEach(item => {
        const released = now >= item.utc;
        const ready = released && !!item.row.dataset.video && !item.row.dataset.video.includes('YOUR_VIDEO_ID');
        item.button.hidden = !ready;
        item.status.hidden = ready;
        item.status.textContent = released ? 'Video coming soon' : item === next ? 'Next at 8 AM' : '8 AM';
        item.row.classList.toggle('next-clue', item === next);
      });
      strip.hidden = !next;
      if (!next) return;
      document.getElementById('release-label').textContent = next === entries[0] ? 'FIRST CLUE' : 'NEXT CLUE';
      strip.querySelector('.countdown-strip-label span').textContent = next.time.textContent + ', 2027 · 8 AM AKDT';
    }
    const seconds = Math.ceil((next.utc - now) / 1000);
    const values = [seconds / 86400, seconds / 3600 % 24, seconds / 60 % 60, seconds % 60];
    ['days','hours','mins','secs'].forEach((unit, i) => {
      document.getElementById('cd-' + unit).textContent = String(Math.floor(values[i])).padStart(2,'0');
    });
    setTimeout(updateClues, 1000);
  }
  updateClues();
}

// Ticket controls share one destination. An empty URL opens the pre-sale note.
const widget = document.querySelector('.duck-widget');
const mascot = widget.querySelector('.duck-toggle');
const bubble = widget.querySelector('.duck-bubble');
const action = widget.querySelector('.duck-action');
const ticketButtons = document.querySelectorAll('[data-ticket]');
let opener = mascot;
let hoverTimer;
let hovering = false;
let restoringFocus = false;
function setBubble(open, source = mascot) {
  clearTimeout(hoverTimer);
  if (open) closeMenu();
  bubble.hidden = !open;
  mascot.setAttribute('aria-expanded', String(open));
  if (open) {
    opener = source;
    if (source !== mascot) action.focus({preventScroll: true});
  }
}
if (DUCKIE_TICKET_URL) {
  action.href = DUCKIE_TICKET_URL;
  action.textContent = 'Buy Duckie Tickets →';
  document.getElementById('duck-message').textContent =
    'Ready to race? Get your duck in the water for July 24!';
} else if (document.body.classList.contains('duck-page')) {
  action.href = document.querySelector('.announcement a').href.split('#')[0] + '#newsletter';
  action.textContent = 'Get Golden Days updates →';
}
ticketButtons.forEach(button => {
  if (!DUCKIE_TICKET_URL) button.setAttribute('aria-controls', 'duck-bubble');
  button.addEventListener('click', () => {
    if (DUCKIE_TICKET_URL) location.assign(DUCKIE_TICKET_URL);
    else setBubble(true, button);
  });
});
widget.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return;
  hovering = true;
  clearTimeout(hoverTimer);
  if (bubble.hidden) setBubble(true);
});
widget.addEventListener('pointerleave', () => {
  if (!hovering) return;
  hovering = false;
  hoverTimer = setTimeout(() => {
    if (!widget.contains(document.activeElement)) setBubble(false);
  }, 300);
});
mascot.addEventListener('focus', () => {
  if (!restoringFocus && mascot.matches(':focus-visible')) setBubble(true);
});
mascot.addEventListener('click', event => {
  if (hovering && event.pointerType !== 'touch' && !bubble.hidden) {
    action.click();
  } else if (!event.detail) {
    setBubble(true);
    action.focus({preventScroll:true});
  } else {
    setBubble(bubble.hidden);
  }
});
function dismissBubble() {
  setBubble(false);
  restoringFocus = true;
  opener.focus({preventScroll:true});
  restoringFocus = false;
}
widget.querySelector('.duck-close').addEventListener('click', dismissBubble);
action.addEventListener('click', () => setBubble(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !bubble.hidden) dismissBubble();
});
document.addEventListener('click', event => {
  if (!widget.contains(event.target) && !event.target.closest('[data-ticket]')) setBubble(false);
});
document.addEventListener('focusin', event => {
  if (!widget.contains(event.target) && !bubble.hidden) setBubble(false);
});


// For Businesses opens by mouse, keyboard or touch.
const businessMenu = document.querySelector('.business-menu');
const trigger = businessMenu.querySelector('button');
const links = businessMenu.querySelector('.business-links');
let pinned = false;
function showBusinessMenu(open) {
  links.hidden = !open;
  trigger.setAttribute('aria-expanded', String(open));
  if (!open) pinned = false;
}
businessMenu.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') showBusinessMenu(true);
});
businessMenu.addEventListener('pointerleave', () => {
  if (!pinned && !links.contains(document.activeElement)) showBusinessMenu(false);
});
trigger.addEventListener('click', () => {
  pinned = !pinned;
  showBusinessMenu(pinned);
});
trigger.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    showBusinessMenu(true);
    links.querySelector('a').focus();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !links.hidden) {
    showBusinessMenu(false);
    trigger.focus();
  }
});
for (const type of ['pointerdown', 'focusin']) {
  document.addEventListener(type, event => {
    if (!businessMenu.contains(event.target)) showBusinessMenu(false);
  });
}
links.addEventListener('click', () => showBusinessMenu(false));
matchMedia('(max-width:1040px)').addEventListener('change', () => showBusinessMenu(false));
