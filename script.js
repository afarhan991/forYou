
/* =====================================
   ELEMENTS & VARIABLES
===================================== */

/*
  EMAILJS CONFIGURATION
  Isi tiga nilai ini dari dashboard EmailJS:
  1. publicKey  : Account > General > Public Key
  2. serviceId  : Email Services
  3. templateId: Email Templates

  Di template EmailJS:
  - To Email: {{to_email}}
  - Subject: It's a Date!! <3
  - Content/body: {{message}}
*/
const EMAILJS_PUBLIC_KEY = "uvb65z9Pvdn9NtYcE";
const EMAILJS_SERVICE_ID = "service_kkqsp0t";
const EMAILJS_TEMPLATE_ID = "template_gfpzyeq";

const noBtn = document.getElementById("noBtn");
const yesBtn = document.getElementById("yesBtn");
const buttonArea = document.getElementById("buttonArea");
const counter = document.getElementById("counter");
const successScreen = document.getElementById("successScreen");
const musicBtn = document.getElementById("musicBtn");
const againBtn = document.getElementById("againBtn");

let escapes = 0;
let audioContext = null;
let musicTimer = null;
let musicOn = false;
let lastEscape = 0;
let selectedDateOption = null;

const notes = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 880, 698.46,
  523.25, 659.25, 783.99, 1046.5,
  880, 783.99, 659.25, 587.33
];


/* =====================================
   NO BUTTON ESCAPE
===================================== */

function moveNoButton(force = false) {
  const now = Date.now();

  if (!force && now - lastEscape < 180) return;

  lastEscape = now;

  const area = buttonArea.getBoundingClientRect();
  const btn = noBtn.getBoundingClientRect();

  const padding = 5;
  const gap = 12;
  const yesRect = yesBtn.getBoundingClientRect();
  const areaRect = area;
  const yesBox = {
    left: yesRect.left - areaRect.left - gap,
    right: yesRect.right - areaRect.left + gap,
    top: yesRect.top - areaRect.top - gap,
    bottom: yesRect.bottom - areaRect.top + gap
  };

  const maxX = Math.max(
    padding,
    area.width - btn.width - padding
  );

  const maxY = Math.max(
    padding,
    area.height - btn.height - padding
  );

  const oldX = parseFloat(noBtn.style.left) || area.width * .58;
  const oldY = parseFloat(noBtn.style.top) || 34;

  let x = padding;
  let y = padding;
  let scale = 1;
  let rotation = 0;

  for (let i = 0; i < 20; i++) {
    scale = 0.65 + Math.random() * 0.85;
    rotation = -18 + Math.random() * 36;
    const scaledWidth = noBtn.offsetWidth * scale;
    const scaledHeight = noBtn.offsetHeight * scale;
    const visualLeft = padding + Math.random() * Math.max(0, maxX - padding);
    const visualTop = padding + Math.random() * Math.max(0, maxY - padding);
    const candidate = {
      left: visualLeft - (scaledWidth - noBtn.offsetWidth) / 2,
      right: visualLeft + noBtn.offsetWidth + (scaledWidth - noBtn.offsetWidth) / 2,
      top: visualTop - (scaledHeight - noBtn.offsetHeight) / 2,
      bottom: visualTop + noBtn.offsetHeight + (scaledHeight - noBtn.offsetHeight) / 2
    };

    x = visualLeft;
    y = visualTop;

    const overlapsYes = candidate.left < yesBox.right &&
      candidate.right > yesBox.left &&
      candidate.top < yesBox.bottom &&
      candidate.bottom > yesBox.top;

    if (!overlapsYes && Math.hypot(x - oldX, y - oldY) > 75) break;
  }

  noBtn.style.left = x + "px";
  noBtn.style.top = y + "px";

  noBtn.style.transform =
    `rotate(${rotation}deg) scale(${scale})`;

  escapes++;

  counter.textContent =
    `NO escape attempts: ${escapes} 😈`;

  const yesScale = Math.min(
    1 + escapes * 0.055,
    1.75
  );

  yesBtn.style.transform = `scale(${yesScale})`;

  createFloating("💨");
}

document.addEventListener("pointermove", (event) => {

  if (successScreen.style.display === "flex") return;

  const rect = noBtn.getBoundingClientRect();

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const distance = Math.hypot(
    event.clientX - centerX,
    event.clientY - centerY
  );

  if (distance < 105) {
    moveNoButton();
  }

});

noBtn.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  event.stopPropagation();

  // Keep the touch sequence attached to NO after it moves. Without capture,
  // mobile browsers can release the tap over YES and synthesize a YES click.
  if (event.pointerType === "touch" && noBtn.setPointerCapture) {
    noBtn.setPointerCapture(event.pointerId);
  }

  moveNoButton(true);
});

noBtn.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  moveNoButton(true);
});


/* =====================================
   YES BUTTON
===================================== */

yesBtn.addEventListener("click", () => {

  const clickedAt = new Date();

  renderAnniversaryCalendar(clickedAt);

  successScreen.style.display = "flex";

  launchConfetti();

});


/* =====================================
   ANNIVERSARY CALENDAR
===================================== */

function renderAnniversaryCalendar(date) {

  const calendar =
    document.getElementById("anniversaryCalendar");

  const anniversaryDate =
    document.getElementById("anniversaryDate");

  if (!calendar || !anniversaryDate) return;

  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  anniversaryDate.textContent =
    date.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  calendar.innerHTML = "";

  const monthTitle = document.createElement("div");

  monthTitle.className = "calendar-month";

  monthTitle.textContent =
    date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });

  calendar.appendChild(monthTitle);

  const grid = document.createElement("div");

  grid.className = "calendar-grid";

  const weekdays = [
    "SUN", "MON", "TUE",
    "WED", "THU", "FRI", "SAT"
  ];

  weekdays.forEach(name => {

    const el = document.createElement("div");

    el.className = "calendar-day weekday";
    el.textContent = name;

    grid.appendChild(el);

  });

  const firstDay = new Date(
    year,
    month,
    1
  ).getDay();

  const totalDays = new Date(
    year,
    month + 1,
    0
  ).getDate();

  // Empty spaces
  for (let i = 0; i < firstDay; i++) {

    grid.appendChild(
      document.createElement("div")
    );

  }

  // Generate dates
  for (let i = 1; i <= totalDays; i++) {

    const el = document.createElement("div");

    el.className = "calendar-day";
    el.textContent = i;

    if (i === day) {

      el.classList.add("special-day");

      el.title = "The day you said YES! 💗";

    }

    grid.appendChild(el);

  }

  calendar.appendChild(grid);

}


/* =====================================
   DATE INVITATION ELEMENTS
===================================== */

const dateOptions =
  document.querySelectorAll(".date-option");

const confirmDateBtn =
  document.getElementById("confirmDateBtn");

const dateForm =
  document.getElementById("dateForm");

const dateResult =
  document.getElementById("dateResult");

const thankyouModal = document.getElementById("thankyouModal");
const closeThankyouBtn = document.getElementById("closeThankyouBtn");

function openThankyouModal() {
  if (!thankyouModal) return;
  thankyouModal.classList.add("show");
  thankyouModal.setAttribute("aria-hidden", "false");
}

function closeThankyouModal() {
  if (!thankyouModal) return;
  thankyouModal.classList.remove("show");
  thankyouModal.setAttribute("aria-hidden", "true");
}

if (closeThankyouBtn) closeThankyouBtn.addEventListener("click", closeThankyouModal);
if (thankyouModal) {
  thankyouModal.addEventListener("click", (event) => {
    if (event.target === thankyouModal) closeThankyouModal();
  });
}

const dateInput =
  document.getElementById("dateInput");

const timeInput =
  document.getElementById("timeInput");

const emailInput =
  document.getElementById("emailInput");


/* =====================================
   DATE PICKER MINIMUM DATE
===================================== */

function getLocalDateString(date = new Date()) {

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;

}

const localToday = getLocalDateString();

dateInput.min = localToday;


/* =====================================
   DATE LOCATION SELECTION
===================================== */

dateOptions.forEach(option => {

  option.addEventListener("click", () => {

    dateOptions.forEach(item => {
      item.classList.remove("selected");
    });

    option.classList.add("selected");

    selectedDateOption = option.dataset.value;

    updateConfirmButton();

    dateResult.textContent = "";

  });

});


/* =====================================
   DATE & TIME VALIDATION
===================================== */

function updateConfirmButton() {

  const validPlace =
    Boolean(selectedDateOption);

  const validDate =
    Boolean(dateInput.value) &&
    dateInput.value >= getLocalDateString();

  const validTime =
    Boolean(timeInput.value);

  const validEmail =
    Boolean(emailInput && emailInput.validity.valid && emailInput.value.trim());

  confirmDateBtn.disabled = !(
    validPlace &&
    validDate &&
    validTime &&
    validEmail
  );

}

dateInput.addEventListener("change", () => {

  updateConfirmButton();

  dateResult.textContent = "";

});

timeInput.addEventListener("change", () => {

  updateConfirmButton();

  dateResult.textContent = "";

});

emailInput.addEventListener("input", () => {
  updateConfirmButton();
  dateResult.textContent = "";
});


/* =====================================
   DATE FORM SUBMISSION + EMAILJS
===================================== */

dateForm.addEventListener("submit", async (event) => {

  event.preventDefault();
  updateConfirmButton();

  if (confirmDateBtn.disabled) return;

  // Prevent duplicate submissions while the email is being sent.
  confirmDateBtn.disabled = true;
  confirmDateBtn.textContent = "Sending our little plan...";

  const selectedDate = new Date(dateInput.value + "T00:00:00");

  const formattedDate = selectedDate.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const [hours, minutes] = timeInput.value.split(":");
  const formattedTime = new Date(
    2000, 0, 1, Number(hours), Number(minutes)
  ).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });

  // Keep the invitation wording exactly as requested.
  const message =
    `Hiiii youuu!! <3\n\n` +
    `Sooo... I guess we're officially going on a date?! HEHE :)\n\n` +
    `Here's our little plan:\n\n` +
    `* The plan: ${selectedDateOption}\n` +
    `* The day: ${formattedDate}\n` +
    `* The time: ${formattedTime}\n\n` +
    `No backing out nowww! :p\n\n` +
    `You better be ready, because I'm claiming some quality time with you. Hehe.\n\n` +
    `See you, date partnerrr!\n` +
    `Can't wait <3`;

  // Show a sending status while EmailJS processes the request.
  dateResult.textContent = "Sending our little date plan to your inbox...";

  try {
    if (
      !window.emailjs ||
      EMAILJS_PUBLIC_KEY === "YOUR_EMAILJS_PUBLIC_KEY" ||
      EMAILJS_SERVICE_ID === "YOUR_EMAILJS_SERVICE_ID" ||
      EMAILJS_TEMPLATE_ID === "YOUR_EMAILJS_TEMPLATE_ID"
    ) {
      throw new Error("EmailJS belum dikonfigurasi. Isi Public Key, Service ID, dan Template ID di script.js.");
    }

    // Initialize with the EmailJS public key.
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        to_email: emailInput.value.trim(),
        subject: "It's a Date!! <3",
        message: message,
        selected_date_option: selectedDateOption,
        formatted_date: formattedDate,
        formatted_time: formattedTime
      }
    );

    dateResult.textContent = "";
    openThankyouModal();

    createFloating("💖", 20);

  } catch (error) {
    console.error("Email sending failed:", error);
    dateResult.textContent =
      "Oops! The email couldn't be sent just yet. Please check the email address or try again in a moment.";
  } finally {
    confirmDateBtn.textContent = "This one! 💗";
    updateConfirmButton();
  }

});


/* =====================================
   RESET DATE INVITATION
===================================== */

function resetDateInvitation() {

  closeThankyouModal();
  selectedDateOption = null;

  // Reset location selection
  dateOptions.forEach(option => {
    option.classList.remove("selected");
  });

  // Reset date
  dateInput.value = "";

  // Reset time
  timeInput.value = "";

  // Reset email
  emailInput.value = "";

  // Disable confirmation
  confirmDateBtn.disabled = true;

  // Clear result
  dateResult.textContent = "";

}


/* =====================================
   AGAIN BUTTON / RESET
===================================== */

againBtn.addEventListener("click", () => {

  successScreen.style.display = "none";

  escapes = 0;

  counter.textContent =
    "NO escape attempts: 0";

  yesBtn.style.transform = "scale(1)";

  noBtn.style.left = "58%";
  noBtn.style.top = "34px";
  noBtn.style.transform = "none";

  resetDateInvitation();

});


/* =====================================
   FLOATING PARTICLES
===================================== */

function createFloating(symbol, amount = 1) {

  for (let i = 0; i < amount; i++) {

    const el = document.createElement("div");

    el.className = "floating";

    el.textContent = symbol;

    el.style.left =
      Math.random() * 100 + "vw";

    el.style.bottom = "-35px";

    el.style.fontSize =
      (15 + Math.random() * 22) + "px";

    el.style.animationDuration =
      (4 + Math.random() * 4) + "s";

    document.body.appendChild(el);

    setTimeout(() => {
      el.remove();
    }, 8500);

  }

}


// Automatic floating particles
setInterval(() => {

  const symbols = [
    "💗", "💕", "✨", "🌸", "💖"
  ];

  const random =
    symbols[Math.floor(Math.random() * symbols.length)];

  createFloating(random);

}, 850);


/* =====================================
   BACKGROUND MUSIC
===================================== */

function playNote(frequency, startTime, duration) {

  const oscillator =
    audioContext.createOscillator();

  const gain =
    audioContext.createGain();

  oscillator.type = "triangle";

  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(
    0.0001,
    startTime
  );

  gain.gain.exponentialRampToValueAtTime(
    0.075,
    startTime + 0.025
  );

  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    startTime + duration
  );

  oscillator.connect(gain);

  gain.connect(audioContext.destination);

  oscillator.start(startTime);

  oscillator.stop(
    startTime + duration + 0.03
  );

}


function melodyLoop() {

  if (!musicOn || !audioContext) return;

  const start =
    audioContext.currentTime + 0.05;

  const beat = 0.22;

  notes.forEach((note, index) => {

    playNote(
      note,
      start + index * beat,
      beat * 0.85
    );

  });

  musicTimer = setTimeout(
    melodyLoop,
    notes.length * beat * 1000
  );

}


const musicPanel = document.getElementById("musicPanel");
const spotifyPlayer = document.getElementById("spotifyPlayer");
const musicTrackTitle = document.getElementById("musicTrackTitle");
const musicTrackArtist = document.getElementById("musicTrackArtist");
const musicTrackCount = document.getElementById("musicTrackCount");
const musicSelect = document.getElementById("musicSelect");
const hideMusicBtn = document.getElementById("hideMusicBtn");
const prevTrackBtn = document.getElementById("prevTrackBtn");
const nextTrackBtn = document.getElementById("nextTrackBtn");

// Spotify's official embeds keep the music licensed and playable in-browser.
const playlistTracks = [
  {
    title: "Metafora Berpelukan",
    artist: "Dongker",
    type: "track",
    id: "4sO6fCMER2FByNbcUnKkOS"
  },
  {
    title: "MALU MALU",
    artist: "dia, INDAHKUS",
    type: "track",
    id: "4nx5dujfgjriMeQg1OWMsp"
  },
  {
    title: "Cupid (Twin Ver.)",
    artist: "FIFTY FIFTY",
    type: "track",
    id: "7FbrGaHYVDmfr7KoLIZnQ7"
  },
  {
    title: "Viral Hits Indonesia",
    artist: "Spotify Playlist · updated picks",
    type: "playlist",
    id: "37i9dQZEVXbObFQZ3JLcXt"
  }
];

let currentTrackIndex = 0;

function renderPlaylistTrack(index) {
  currentTrackIndex = (index + playlistTracks.length) % playlistTracks.length;
  const track = playlistTracks[currentTrackIndex];
  const embedType = track.type === "playlist" ? "playlist" : "track";
  spotifyPlayer.src = `https://open.spotify.com/embed/${embedType}/${track.id}?utm_source=generator&theme=0`;
  spotifyPlayer.title = `${track.title} by ${track.artist} on Spotify`;
  spotifyPlayer.height = track.type === "playlist" ? "352" : "152";
  musicTrackTitle.textContent = track.title;
  musicTrackArtist.textContent = track.artist;
  musicTrackCount.textContent = `${String(currentTrackIndex + 1).padStart(2, "0")} / ${String(playlistTracks.length).padStart(2, "0")}`;
  musicSelect.value = String(currentTrackIndex);
}

function setMusicPanelOpen(isOpen) {
  musicPanel.classList.toggle("show", isOpen);
  musicBtn.setAttribute("aria-expanded", String(isOpen));
  musicPanel.setAttribute("aria-hidden", String(!isOpen));
  musicBtn.textContent = isOpen ? "♫ Hide playlist" : "♫ Our little playlist";
}

musicBtn.addEventListener("click", () => {
  setMusicPanelOpen(!musicPanel.classList.contains("show"));
});

hideMusicBtn.addEventListener("click", () => setMusicPanelOpen(false));
prevTrackBtn.addEventListener("click", () => renderPlaylistTrack(currentTrackIndex - 1));
nextTrackBtn.addEventListener("click", () => renderPlaylistTrack(currentTrackIndex + 1));
musicSelect.addEventListener("change", (event) => renderPlaylistTrack(Number(event.target.value)));
renderPlaylistTrack(0);


/* =====================================
   CONFETTI
===================================== */

function launchConfetti() {

  const pieces = [
    "💖", "💕", "💗",
    "✨", "🌸", "🎉"
  ];

  for (let i = 0; i < 65; i++) {

    setTimeout(() => {

      const el = document.createElement("div");

      el.className = "floating";

      el.textContent =
        pieces[Math.floor(Math.random() * pieces.length)];

      el.style.left =
        Math.random() * 100 + "vw";

      el.style.bottom = "-30px";

      el.style.fontSize =
        (18 + Math.random() * 24) + "px";

      el.style.animationDuration =
        (3 + Math.random() * 3) + "s";

      document.body.appendChild(el);

      setTimeout(() => {
        el.remove();
      }, 6500);

    }, i * 25);

  }

}
