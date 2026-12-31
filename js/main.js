(function () {
  // Change this 4-digit passcode anytime
  const PASSCODE = "2027";

  const WISHES = [
    "“More late-night food trips and zero stress with you this 2027.”",
    "“Sana laging may good news at ngiti ka palagi, Tutut.”",
    "“Peace of mind, healthy days, at unli lambing ngayong 2027.”",
    "“Plot twists na puro maganda lang para sa atin, love!”",
    "“Mas maraming tawa kaysa overthinking this year, promise.”",
    "“Ikaw pa rin ang favorite kong kasama sa lahat ng 2027 adventures.”"
  ];

  const TUTUT_NOTES = [
    {
      tag: "01 // YUNG TAWA MO",
      prompt: "Tap to open ♡",
      msg: "Kahit gaano ka-stress yung araw ko, isang tawa mo lang, okay na agad lahat."
    },
    {
      tag: "02 // PAGOD DAYS",
      prompt: "Tap to open ♡",
      msg: "Thank you kasi kahit pagod ka na minsan, may oras ka pa rin para sa'kin."
    },
    {
      tag: "03 // IKAW PALAGI",
      prompt: "Tap to open ♡",
      msg: "Sa dami ng pwedeng mangyari sa 2027, ikaw pa rin ang gusto kong kasama."
    },
    {
      tag: "04 // PROUD OF YOU",
      prompt: "Tap to open ♡",
      msg: "Super proud ako sa'yo, Tutut. Kinaya mo yung 2026, at mas kaya mo ang 2027!"
    }
  ];

  const COUPONS = [
    {
      title: "Unli Food Trip Pass",
      desc: "Libre ko cravings mo, kahit anong oras mo gusto.",
      claimed: false
    },
    {
      title: "Zero Tampo / Peace Pass",
      desc: "Automatic lambing + usap agad, walang matutulog na may tampo.",
      claimed: false
    },
    {
      title: "Movie & Cuddle Night",
      desc: "Ikaw pipili ng papanoorin, bawal ako magreklamo.",
      claimed: false
    },
    {
      title: "100% Support Pass",
      desc: "Kahit anong goal mo this 2027, cheerleader mo ako palagi.",
      claimed: false
    }
  ];

  const lockScreen = document.getElementById("lockScreen");
  const lockCard = document.getElementById("lockCard");
  const greetingScreen = document.getElementById("greetingScreen");
  const bottomDock = document.getElementById("bottomDock");
  const lockBtn = document.getElementById("lockBtn");
  const pinDots = Array.from(document.querySelectorAll("#pinDots span"));
  const pinFeedback = document.getElementById("pinFeedback");
  const keypad = document.querySelector(".keypad");

  const card3d = document.getElementById("card3d");
  const flipToBack = document.getElementById("flipToBack");
  const flipToFront = document.getElementById("flipToFront");
  const launchFirework = document.getElementById("launchFirework");
  const nextWishBtn = document.getElementById("nextWishBtn");
  const wishText = document.getElementById("wishText");

  const notesGrid = document.getElementById("notesGrid");
  const notesCount = document.getElementById("notesCount");
  const couponsList = document.getElementById("couponsList");
  const kissBtn = document.getElementById("kissBtn");
  const kissCountEl = document.getElementById("kissCount");
  const dockButtons = Array.from(document.querySelectorAll(".dock-btn"));
  const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));

  let entered = "";
  let isFlipped = false;
  let wishIndex = 0;
  let isUnlocked = false;
  let kissCount = 0;
  const openedNotes = new Set();

  function renderDots(errorState = false) {
    pinDots.forEach((dot, i) => {
      dot.classList.toggle("is-filled", i < entered.length);
      dot.classList.toggle("is-error", errorState);
    });
  }

  function unlock() {
    isUnlocked = true;
    pinFeedback.textContent = "Pasok, Tutut! Happy New Year ✨";
    pinFeedback.classList.remove("is-error");
    lockCard.classList.add("is-unlocking");

    if (window.MusicPlayer) window.MusicPlayer.play();
    if (window.Scene3D) window.Scene3D.celebrate();

    setTimeout(() => {
      lockScreen.hidden = true;
      lockCard.classList.remove("is-unlocking");
      greetingScreen.hidden = false;
      bottomDock.hidden = false;
      lockBtn.hidden = false;
    }, 360);
  }

  function handleInput(digit) {
    if (isUnlocked || entered.length >= 4) return;
    entered += digit;
    renderDots(false);

    if (entered.length === 4) {
      if (entered === PASSCODE) {
        unlock();
      } else {
        renderDots(true);
        pinFeedback.textContent = "Mali yata, try ulit!";
        pinFeedback.classList.add("is-error");
        lockCard.classList.remove("is-shake");
        void lockCard.offsetWidth;
        lockCard.classList.add("is-shake");
        setTimeout(() => {
          entered = "";
          renderDots(false);
        }, 480);
      }
    }
  }

  function lockAgain() {
    isUnlocked = false;
    isFlipped = false;
    entered = "";
    renderDots(false);
    pinFeedback.textContent = "Hint: Bagong taon (2027)";
    pinFeedback.classList.remove("is-error");
    card3d.style.transform = "rotateY(0deg)";
    greetingScreen.hidden = true;
    bottomDock.hidden = true;
    lockBtn.hidden = true;
    lockScreen.hidden = false;
  }

  keypad.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const key = btn.dataset.key;
    const action = btn.dataset.action;

    if (key !== undefined) handleInput(key);
    else if (action === "clear") {
      entered = "";
      renderDots(false);
      pinFeedback.textContent = "Hint: Bagong taon (2027)";
      pinFeedback.classList.remove("is-error");
    } else if (action === "back") {
      entered = entered.slice(0, -1);
      renderDots(false);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (isUnlocked) return;
    if (/^[0-9]$/.test(e.key)) handleInput(e.key);
    else if (e.key === "Backspace") {
      entered = entered.slice(0, -1);
      renderDots(false);
    } else if (e.key === "Escape") {
      entered = "";
      renderDots(false);
    }
  });

  lockBtn.addEventListener("click", lockAgain);

  // 3D Card Tilt (Mouse + iPhone 11 Touch Drag)
  function applyCardTransform(rx = 0, ry = 0) {
    const baseFlip = isFlipped ? 180 : 0;
    card3d.style.transform = `rotateX(${rx}deg) rotateY(${baseFlip + ry}deg)`;
  }

  function tiltFromPoint(clientX, clientY) {
    const rect = card3d.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * 18;
    const rx = (0.5 - py) * 16;

    card3d.classList.add("is-tilting");
    applyCardTransform(rx, ry);
    card3d.style.setProperty("--glare-x", `${Math.round(px * 100)}%`);
    card3d.style.setProperty("--glare-y", `${Math.round(py * 100)}%`);
  }

  function resetTilt() {
    card3d.classList.remove("is-tilting");
    applyCardTransform(0, 0);
  }

  card3d.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    tiltFromPoint(e.clientX, e.clientY);
  });
  card3d.addEventListener("pointerleave", resetTilt);

  card3d.addEventListener("touchmove", (e) => {
    if (!e.touches.length) return;
    tiltFromPoint(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  card3d.addEventListener("touchend", resetTilt);

  flipToBack.addEventListener("click", () => {
    isFlipped = true;
    resetTilt();
  });

  flipToFront.addEventListener("click", () => {
    isFlipped = false;
    resetTilt();
  });

  launchFirework.addEventListener("click", () => {
    if (window.Scene3D) window.Scene3D.celebrate();
  });

  nextWishBtn.addEventListener("click", () => {
    wishIndex = (wishIndex + 1) % WISHES.length;
    wishText.textContent = WISHES[wishIndex];
    if (window.Scene3D) window.Scene3D.burst();
  });

  // Render Tappable Notes for Tutut
  function renderNotes() {
    notesGrid.innerHTML = "";
    TUTUT_NOTES.forEach((item, idx) => {
      const isOpen = openedNotes.has(idx);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `note-tile${isOpen ? " is-open" : ""}`;
      btn.innerHTML = `
        <span class="note-label">${item.tag}</span>
        <span class="note-msg">${isOpen ? item.msg : item.prompt}</span>
      `;
      btn.addEventListener("click", () => {
        openedNotes.add(idx);
        notesCount.textContent = `${openedNotes.size} / ${TUTUT_NOTES.length}`;
        renderNotes();
        if (window.Scene3D) window.Scene3D.burst();
      });
      notesGrid.appendChild(btn);
    });
  }

  // Render Claimable 2027 Coupons for Tutut
  function renderCoupons() {
    couponsList.innerHTML = "";
    COUPONS.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `coupon-item${c.claimed ? " is-claimed" : ""}`;
      btn.innerHTML = `
        <span>
          <span class="coupon-title">${c.title}</span>
          <span class="coupon-desc">${c.desc}</span>
        </span>
        <span class="coupon-status">${c.claimed ? "CLAIMED ✓" : "CLAIM"}</span>
      `;
      btn.addEventListener("click", () => {
        c.claimed = !c.claimed;
        renderCoupons();
        if (c.claimed && window.Scene3D) window.Scene3D.celebrate();
      });
      couponsList.appendChild(btn);
    });
  }

  kissBtn.addEventListener("click", () => {
    kissCount++;
    kissCountEl.textContent = String(kissCount);
    if (window.Scene3D) window.Scene3D.burst();
  });

  // Bottom Dock Navigation
  dockButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      dockButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      tabPanels.forEach((panel) => {
        const active = panel.id === targetId;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });
    });
  });

  renderNotes();
  renderCoupons();
})();
