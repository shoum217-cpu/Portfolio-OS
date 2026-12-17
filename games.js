"use strict";

function renderGames(root) {
  const rack = create("section",null,"arcade");
  const hud = create("div",null,"arcade-hud");
  const scoreText = create("span","SCORE 000");
  const livesText = create("span","LIVES 3");
  hud.append(scoreText,livesText);
  const canvas = create("canvas",null,"arcade-canvas");
  let width = 480, pivotX = width / 2;
  const height = 328, pivotY = height - 24;
  canvas.width = width; canvas.height = height; canvas.tabIndex = 0;
  canvas.setAttribute("aria-label","Fall Line playfield");
  canvas.setAttribute("aria-describedby","arcade-hint");
  canvas.dataset.aiming = "false";
  const context = canvas.getContext("2d");
  const hint = create("p",null,"arcade-hint");
  hint.id = "arcade-hint";
  const status = create("p","Ready.","sr-only");
  status.setAttribute("role","status");
  rack.append(hud,canvas,hint,status);
  root.append(rack);

  let mode = "ready", angle = 0, score = 0, lives = 3, elapsed = 0, nextSpawn = 0, lastShot = 0;
  let runningFrame = 0, lastTime = 0, muted = false, sound;
  let targets = [], shots = [];

  function fitCanvas() {
    const {width:displayWidth,height:displayHeight} = canvas.getBoundingClientRect();
    if (!displayWidth || !displayHeight) return;
    const oldWidth = width;
    width = displayWidth / displayHeight * height;
    pivotX = width / 2;
    const scale = Math.min(devicePixelRatio || 1,2);
    canvas.width = Math.round(displayWidth * scale);
    canvas.height = Math.round(displayHeight * scale);
    context.setTransform(canvas.width / width,0,0,canvas.height / height,0,0);
    for (const item of [...targets,...shots]) item.x *= width / oldWidth;
    drawGame();
  }

  function drawGame() {
    context.fillStyle = "#0c0c0c"; context.fillRect(0,0,width,height);
    context.strokeStyle = "#464646"; context.setLineDash([3,7]);
    context.beginPath(); context.moveTo(0,pivotY+10); context.lineTo(width,pivotY+10); context.stroke();
    context.setLineDash([]);
    context.fillStyle = "#fafafa"; context.strokeStyle = "#fafafa"; context.lineWidth = 2;
    for (const target of targets) {
      context.beginPath(); context.arc(target.x,target.y,target.radius,0,Math.PI * 2); context.stroke();
      context.fillRect(target.x-2,target.y-2,4,4);
    }
    for (const shot of shots) context.fillRect(shot.x-2,shot.y-2,4,4);
    context.beginPath(); context.arc(pivotX,pivotY,9,Math.PI,0); context.fill();
    context.lineWidth = 4;
    context.beginPath(); context.moveTo(pivotX,pivotY);
    context.lineTo(pivotX + Math.sin(angle) * 21,pivotY - Math.cos(angle) * 21); context.stroke();
    if (mode !== "playing") {
      context.fillStyle = "#fafafa"; context.textAlign = "center";
      context.font = "bold " + Math.min(27,width / 9) + "px monospace";
      context.fillText(mode === "over" ? "GAME OVER" : mode === "paused" ? "PAUSED" : "FALL LINE",width/2,height/2);
    }
  }

  function setMode(next) {
    mode = next;
    status.textContent = {ready:"Ready.",playing:"Playing.",paused:"Paused.",over:"Game over. Score " + score + "."}[mode];
    canvas.dataset.aiming = String(mode === "playing");
    hint.textContent = {ready:"Click the turret or press Space to start",playing:"",
      paused:"Click the turret or press Space to resume",over:"Click the turret or press Space to play again"}[mode];
    drawGame();
  }
  function toggle() {
    if (mode === "playing") { pause(); return; }
    if (mode !== "paused") {
      angle = 0; score = 0; lives = 3; elapsed = 0; nextSpawn = .35; lastShot = -1;
      targets = []; shots = []; updateHud();
    }
    lastTime = 0;
    setMode("playing");
    canvas.focus();
    runningFrame = requestAnimationFrame(frame);
  }
  function pause() {
    if (mode !== "playing") return;
    cancelAnimationFrame(runningFrame);
    runningFrame = 0;
    setMode("paused");
  }
  function updateHud() {
    const tally = "SCORE " + String(score).padStart(3,"0");
    const remaining = "LIVES " + lives;
    if (scoreText.textContent !== tally) scoreText.textContent = tally;
    if (livesText.textContent !== remaining) livesText.textContent = remaining;
  }
  function beep(kind) {
    if (muted) return;
    try {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return;
      sound ||= new AudioEngine();
      if (sound.state === "suspended") sound.resume().catch(() => {});
      const now = sound.currentTime;
      const tone = sound.createOscillator();
      const level = sound.createGain();
      const hit = kind === "hit";
      const duration = hit ? .14 : .08;
      tone.type = hit ? "triangle" : "square";
      tone.frequency.setValueAtTime(hit ? 620 : 420,now);
      tone.frequency.exponentialRampToValueAtTime(hit ? 960 : 112,now + duration - .01);
      level.gain.setValueAtTime(hit ? .11 : .055,now);
      level.gain.exponentialRampToValueAtTime(.001,now + duration);
      tone.connect(level); level.connect(sound.destination);
      tone.start(now); tone.stop(now + duration + .01);
    } catch { /* Sound is optional if the browser audio engine is unavailable. */ }
  }
  function fire() {
    if (mode !== "playing" || elapsed - lastShot < .13) return;
    lastShot = elapsed;
    const dx = Math.sin(angle), dy = -Math.cos(angle);
    shots.push({x:pivotX+dx*20,y:pivotY+dy*20,dx,dy});
    beep("shot");
  }

  function frame(now) {
    if (!root.isConnected || root.closest(".app-window")?.dataset.active !== "true" || document.hidden) { pause(); return; }
    const dt = lastTime ? Math.min((now-lastTime)/1000,.035) : 0;
    lastTime = now; elapsed += dt;
    if (elapsed >= nextSpawn) {
      const radius = 7 + Math.random() * 4;
      targets.push({x:18 + Math.random() * (width-36),y:-12,radius,speed:35+Math.random()*31+Math.min(72,elapsed*.9)});
      nextSpawn = elapsed + Math.max(.44,1.05-elapsed*.008);
    }

    for (const shot of shots) {
      shot.x += shot.dx * 370 * dt; shot.y += shot.dy * 370 * dt;
      const target = targets.find(item => !item.hit && (shot.x-item.x)**2 + (shot.y-item.y)**2 <= (item.radius+3)**2);
      if (target) {
        target.hit = shot.hit = true;
        score += 10;
        beep("hit");
      }
    }
    shots = shots.filter(shot => !shot.hit && shot.y > -5 && shot.x > -5 && shot.x < width + 5);
    targets = targets.filter(target => {
      if (target.hit) return false;
      target.y += target.speed * dt;
      if (target.y + target.radius < pivotY + 10) return true;
      lives = Math.max(0,lives-1);
      return false;
    });
    updateHud();
    if (!lives) { setMode("over"); return; }
    drawGame();
    runningFrame = requestAnimationFrame(frame);
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return {x:(event.clientX-rect.left)*width/rect.width,y:(event.clientY-rect.top)*height/rect.height};
  }
  function aimAt({x,y}) {
    angle = Math.max(-Math.PI/2,Math.min(Math.PI/2,Math.atan2(x-pivotX,Math.max(0,pivotY-y))));
    drawGame();
  }
  canvas.addEventListener("click",event => {
    canvas.focus();
    const position = point(event);
    const atTurret = Math.hypot(position.x-pivotX,position.y-pivotY) < 26;
    if (mode !== "playing") {
      if (atTurret) toggle();
      return;
    }
    if (!atTurret) aimAt(position);
    fire();
  });
  canvas.addEventListener("pointermove",event => {
    if (mode === "playing") aimAt(point(event));
  });
  canvas.addEventListener("keydown",event => {
    if (event.key.toLowerCase() === "m") {
      muted = !muted;
      status.textContent = muted ? "Sound muted." : "Sound on.";
      return;
    }
    if (!["ArrowLeft","ArrowRight"," "].includes(event.key)) return;
    event.preventDefault();
    if (event.key === " " && mode !== "playing") { toggle(); return; }
    if (mode !== "playing") return;
    if (event.key === " ") fire();
    else {
      angle = Math.max(-Math.PI/2,Math.min(Math.PI/2,angle + (event.key === "ArrowLeft" ? -.11 : .11)));
      drawGame();
    }
  });
  function onVisibility() { if (document.hidden) pause(); }
  document.addEventListener("visibilitychange",onVisibility);
  const resizeObserver = new ResizeObserver(fitCanvas);
  resizeObserver.observe(canvas);
  fitCanvas();
  setMode("ready");
  return () => {
    cancelAnimationFrame(runningFrame);
    document.removeEventListener("visibilitychange",onVisibility);
    resizeObserver.disconnect();
    if (sound) sound.close().catch(() => {});
  };
}
