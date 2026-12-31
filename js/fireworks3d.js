(function () {
  const canvas = document.getElementById("scene3d");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const FOV = 420;
  const PALETTE = ["#ffd27d", "#ff8a3d", "#f4efe6", "#ffb5a7", "#9bf6ff"];

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let stars = [];
  let particles = [];
  let cameraYaw = 0;
  let targetYaw = 0;
  let cameraPitch = 0;
  let targetPitch = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initStars(count) {
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: (Math.random() - 0.5) * 1800,
        y: (Math.random() - 0.5) * 1200,
        z: Math.random() * 1200 + 80,
        size: Math.random() * 1.6 + 0.5,
        alpha: Math.random() * 0.65 + 0.25
      });
    }
  }

  function project(x, y, z) {
    // Apply subtle 3D camera rotation
    const cosY = Math.cos(cameraYaw);
    const sinY = Math.sin(cameraYaw);
    const rx = x * cosY - z * sinY;
    const rz1 = x * sinY + z * cosY;

    const cosP = Math.cos(cameraPitch);
    const sinP = Math.sin(cameraPitch);
    const ry = y * cosP - rz1 * sinP;
    const rz = y * sinP + rz1 * cosP;

    const depth = FOV + rz;
    if (depth <= 10) return null;

    const scale = FOV / depth;
    return {
      sx: width / 2 + rx * scale,
      sy: height / 2 + ry * scale,
      scale
    };
  }

  function spawnFirework3D(screenX, screenY) {
    const cx = typeof screenX === "number" ? screenX - width / 2 : (Math.random() - 0.5) * width * 0.65;
    const cy = typeof screenY === "number" ? screenY - height / 2 : (Math.random() - 0.55) * height * 0.5;
    const cz = Math.random() * 260 + 80;
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    const count = 68;

    for (let i = 0; i < count; i++) {
      // Uniform-ish 3D sphere distribution
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2.2 + Math.random() * 4.4;

      particles.push({
        x: cx,
        y: cy,
        z: cz,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.sin(phi) * Math.sin(theta) * speed,
        vz: Math.cos(phi) * speed,
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        color,
        size: 1.8 + Math.random() * 2
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);

    cameraYaw += (targetYaw - cameraYaw) * 0.05;
    cameraPitch += (targetPitch - cameraPitch) * 0.05;

    // 3D Starfield drifting forward
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.z -= 0.7;
      if (s.z < 40) {
        s.z = 1200;
        s.x = (Math.random() - 0.5) * 1800;
        s.y = (Math.random() - 0.5) * 1200;
      }

      const p = project(s.x, s.y, s.z);
      if (!p) continue;
      if (p.sx < -20 || p.sx > width + 20 || p.sy < -20 || p.sy > height + 20) continue;

      ctx.globalAlpha = s.alpha * Math.min(1, p.scale * 1.4);
      ctx.fillStyle = "#f4efe6";
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, Math.max(0.5, s.size * p.scale), 0, Math.PI * 2);
      ctx.fill();
    }

    // 3D Firework Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.z += pt.vz;

      pt.vx *= 0.982;
      pt.vy = pt.vy * 0.982 + 0.055; // 3D gravity
      pt.vz *= 0.982;
      pt.life -= pt.decay;

      if (pt.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const p = project(pt.x, pt.y, pt.z);
      if (!p) continue;

      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, Math.max(0.7, pt.size * p.scale), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }

  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    targetYaw = nx * 0.14;
    targetPitch = ny * 0.09;
  });

  canvas.addEventListener("click", (e) => {
    spawnFirework3D(e.clientX, e.clientY);
  });

  window.addEventListener("resize", resize);

  resize();
  initStars(150);
  tick();

  // Expose burst helper for unlock & button triggers
  window.Scene3D = {
    burst: (x, y) => spawnFirework3D(x, y),
    celebrate: () => {
      spawnFirework3D();
      setTimeout(() => spawnFirework3D(), 240);
      setTimeout(() => spawnFirework3D(), 520);
    }
  };
})();
