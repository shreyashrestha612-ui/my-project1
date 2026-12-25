const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

$$("[data-to]").forEach(el => el.textContent = gift.to);
$$("[data-from]").forEach(el => el.textContent = gift.from);
$("#greeting").textContent = gift.greeting;

/* ---------- Keychain drawing, with the name engraved ---------- */
function keychain(text, size = 30) {
  const holder = document.createElement("span");
  holder.className = "charm";
  holder.innerHTML = `<svg viewBox="0 0 120 210" aria-hidden="true">
    <defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8d6c30"/><stop offset=".4" stop-color="#f3e2ae"/><stop offset=".65" stop-color="#c9a45c"/><stop offset="1" stop-color="#85662b"/>
    </linearGradient></defs>
    <g fill="none" stroke="url(#metal)">
      <circle cx="60" cy="30" r="24" stroke-width="7"/>
      <ellipse cx="60" cy="62" rx="7" ry="11" stroke-width="4"/>
      <ellipse cx="60" cy="77" rx="4" ry="10" stroke-width="5"/>
      <ellipse cx="60" cy="92" rx="7" ry="11" stroke-width="4"/>
    </g>
    <rect x="14" y="100" width="92" height="102" rx="40" fill="url(#metal)"/>
    <rect x="21" y="107" width="78" height="88" rx="34" fill="none" stroke="#7a5b25"/>
    <circle cx="60" cy="112" r="5" fill="#6b5020"/>
    <text x="60" y="160" text-anchor="middle" fill="#4d3712" font-family="Cormorant Garamond, serif" font-style="italic" font-weight="600"></text>
  </svg>`;
  const label = holder.querySelector("text");
  label.textContent = text;
  label.style.fontSize = Math.min(size, 130 / Math.max(text.length, 1)) + "px";
  return holder;
}
$("[data-keychain]").append(keychain(gift.to));

/* ---------- Unboxing ---------- */
const wrapper = $("#wrapper"), parcel = $("#parcel"), hint = $("#hint");
const openTime = gift.openAt ? new Date(gift.openAt) : null;
const locked = () => openTime && Date.now() < openTime;
if (locked()) hint.textContent = "no peeking until " + openTime.toLocaleString([], { dateStyle: "long", timeStyle: "short" });

$("#ribbon").onclick = () => {
  if (locked()) return;
  wrapper.classList.add("untied");
  $("#ribbon").disabled = true;
  hint.textContent = "now tear the paper";
};

$$(".half").forEach(half => half.onclick = () => {
  if (!wrapper.classList.contains("untied")) return;
  wrapper.classList.add("torn");
  parcel.disabled = false;
  hint.textContent = "lift the lid";
  setTimeout(() => wrapper.hidden = true, 1000);
});

parcel.onclick = () => {
  parcel.classList.add("open");
  parcel.disabled = true;
  hint.textContent = "";
  setTimeout(() => {
    $("#cover").hidden = true;
    $("#desk").hidden = false;
    setTimeout(reveal, 500);
  }, 1900);
};

/* ---------- Items come out one at a time ---------- */
const items = [...$$(".item")];
let shown = 0;
function reveal() {
  if (shown >= items.length) return;
  items[shown++].hidden = false;
  if (shown === items.length) {
    $("#next").hidden = true;
    $("#reply").hidden = false;
  }
}
$("#next").onclick = reveal;

// Opens WhatsApp with the reply already typed
$$("[data-reply]").forEach(link => {
  link.href = "https://wa.me/?text=" + encodeURIComponent(link.dataset.reply);
  link.target = "_blank";
  link.rel = "noopener";
});

/* ---------- Close-up ---------- */
const view = $("#view"), content = $("#content");

function add(tag, props = {}, parent = content) {
  const el = Object.assign(document.createElement(tag), props);
  parent.append(el);
  return el;
}

function embedUrl(link) {
  const spotify = link.match(/spotify\.com\/(?:intl-\w+\/)?track\/(\w+)/);
  if (spotify) return { src: `https://open.spotify.com/embed/track/${spotify[1]}`, height: 152 };
  const youtube = link.match(/(?:youtu\.be\/|[?&]v=|shorts\/)([\w-]{11})/);
  if (youtube) return { src: `https://www.youtube.com/embed/${youtube[1]}`, height: 220 };
  return null;
}

const screens = {
  flowers() {
    add("img", { src: "flowers-1.png", className: "bloom", alt: "A bouquet of pink tulips" });
    add("p", { className: "note", textContent: gift.flowerNote });
  },

  camera() {
    let taken = 0;
    const cam = add("div", { className: "cam" });
    add("img", { src: "camera.png", alt: "Pink digital camera" }, cam);
    const screen = add("div", { className: "lcd" }, cam);
    const preview = add("img", { alt: "", src: gift.photos[0] }, screen);
    preview.onerror = () => preview.hidden = true;
    const flash = add("span", { className: "flash" }, cam);
    const shutter = add("button", { className: "action", textContent: "click the shutter" });
    const pile = add("div", { className: "pile" });

    shutter.onclick = () => {
      const i = taken % gift.photos.length;
      flash.classList.remove("on");
      void flash.offsetWidth;                 // restarts the flash
      flash.classList.add("on");

      const card = add("figure", { className: "polaroid" }, pile);
      card.style.setProperty("--tilt", [-5, 4, -2, 6][taken % 4] + "deg");
      const img = add("img", { src: gift.photos[i], alt: "A memory of us" }, card);
      img.onerror = () => img.alt = "Add " + gift.photos[i];
      add("figcaption", { textContent: gift.captions[i] || "" }, card);

      taken++;
      preview.hidden = false;
      preview.src = gift.photos[taken % gift.photos.length];
    };
  },

  keychain() {
    let back = false;
    const button = add("button", { className: "hanging" });
    button.setAttribute("aria-label", "Flip the keychain");
    const draw = () => button.replaceChildren(back ? keychain(gift.keychainBack, 18) : keychain(gift.to));
    button.onclick = () => { back = !back; draw(); };
    draw();
    add("p", { textContent: "tap to swing it round" });
  },

  note() {
    const sheet = add("button", { className: "sheet" });
    sheet.setAttribute("aria-label", "Unfold the note");
    ["top", "middle", "bottom"].forEach((part, i) => {
      const panel = add("span", { className: "panel " + part }, sheet);
      add("span", { textContent: gift.note[i] }, panel);
    });
    const tip = add("p", { textContent: "tap to unfold" });
    let step = 0;
    sheet.onclick = () => {
      step = Math.min(step + 1, 2);
      sheet.classList.add("step" + step);
      tip.textContent = step === 1 ? "once more" : "";
    };
  },

  cassette() {
    const tape = add("div", { className: "tape" });
    add("img", { src: "cassette.png", alt: "Pink cassette tape" }, tape);
    add("span", { className: "spool one" }, tape);
    add("span", { className: "spool two" }, tape);

    const audio = add("audio", { src: gift.voice });
    const play = add("button", { className: "action", textContent: "play my message" });
    const status = add("p");
    audio.onplay = () => { tape.classList.add("playing"); play.textContent = "pause"; };
    audio.onpause = audio.onended = () => { tape.classList.remove("playing"); play.textContent = "play my message"; };
    audio.onerror = () => status.textContent = "Add your recording: " + gift.voice;
    play.onclick = () => audio.paused ? audio.play().catch(() => {}) : audio.pause();

    const player = embedUrl(gift.song);
    if (!player) return;
    const flip = add("button", { className: "action", textContent: "side B: our song" });
    flip.onclick = () => {
      audio.pause();
      flip.remove();
      add("iframe", { src: player.src, height: player.height, title: "Our song", allow: "encrypted-media" });
    };
  },

  letter() {
    const env = add("div", { className: "env" });
    env.innerHTML = `<div class="env-back"></div><div class="paper"></div>
      <div class="pocket"><svg viewBox="0 0 280 180" preserveAspectRatio="none">
        <path d="M0 0L140 100 0 180Z" fill="#d6bc8a"/><path d="M280 0L140 100l140 80Z" fill="#cfb27d"/>
        <path d="M0 180L140 80l140 100Z" fill="#dcc496" stroke="#a8874f"/></svg></div>
      <div class="flap"></div><button class="seal" aria-label="Break the seal"></button>`;
    env.querySelector(".paper").textContent = "Dear " + gift.to + ",";
    const seal = env.querySelector(".seal");
    seal.textContent = gift.from.charAt(0);
    const tip = add("p", { textContent: "break the seal" });
    seal.onclick = () => {
      env.classList.add("opened");
      tip.remove();
      setTimeout(() => {
        if (env.isConnected) add("button", { className: "action", textContent: "unfold the letter", onclick: readLetter });
      }, 1900);
    };
  }
};

function readLetter() {
  content.innerHTML = "";
  const img = add("img", { src: gift.letter, className: "letter", alt: "My letter to you" });
  img.onerror = () => img.replaceWith(
    Object.assign(document.createElement("p"), { className: "note", textContent: gift.letterText })
  );
}

items.forEach(item => item.onclick = () => {
  content.innerHTML = "";
  screens[item.dataset.open]();
  item.classList.add("seen");
  view.showModal();
});

$("#close").onclick = () => view.close();
view.addEventListener("close", () => {
  content.querySelector("audio")?.pause();
  content.innerHTML = "";          // also stops the song
});