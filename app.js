"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const create = (tag, content, className) => {
  const node = document.createElement(tag);
  if (content != null) node.textContent = content;
  if (className) node.className = className;
  return node;
};
const iconPaths = {
  folder:'<path d="M3 7V5h6l2 2h10v13H3z"/><path d="M3 10h18"/>',
  chart:'<path d="M4 4v16h16M8 15l4-4 3 2 5-6"/>',
  system:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v5m-7 3v-3h14v3"/>',
  video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  route:'<circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h9a3 3 0 0 1 0 6h-10a3 3 0 0 0 0 6h9"/>',
  link:'<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>',
  radio:'<path d="M3 11v2m4-5v8m5-12v16m5-12v8m4-5v2"/>',
  file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  note:'<path d="M4 4h16v10l-6 6H4zM14 20v-6h6M8 9h8"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9m-9 4h4"/>',
  book:'<path d="M12 6v15m0-15c-3-3-6-3-9-2v14c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2Z"/>',
  music:'<path d="M9 18V5l11-2v13M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  moon:'<path d="M20 15A8.5 8.5 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>',
  play:'<path d="m8 5 11 7-11 7z"/>',
  more:'<path d="M5 12h.1m6.9 0h.1m6.9 0h.1" stroke-width="3"/>',
  desktop:'<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M8 21h8m-4-4v4"/>',
  home:'<path d="M3 11 12 3l9 8M6 10v11h12V10M10 21v-6h4v6"/>',
  game:'<rect x="2" y="6" width="20" height="12" rx="5"/><path d="M8 10v4m-2-2h4m5 1h.1m3-2h.1"/>',
  chat:'<path d="M4 4h16v12H9l-5 4zM8 9h8m-8 3h5"/>',
};
function draw(name, node = create("span")) {
  node.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (iconPaths[name] || iconPaths.file) + '</svg>';
  return node;
}
document.querySelectorAll("[data-icon]").forEach(node => draw(node.dataset.icon, node));
const apps = [
  ["projects","Projects","Selected work","folder","#e4c2ff"],
  ["results","Results","Outcomes & metrics","chart","#a7e0bd"],
  ["systems","Systems","Working method","system","#abc7ff"],
  ["proof","Proof","Testimonials","video","#ffb8bf"],
  ["journey","Journey","Career timeline","route","#ffd19f"],
  ["socials","Socials","Public profiles","link","#b9b9ff"],
  ["voice","AI Voice Agent","Voice demos","radio","#e3a9ee"],
  ["founder","About Me","Bio, education and skills","file","#f3c8aa"],
  ["whiteboard","Whiteboard","Local sticky notes","note","#f0d498"],
  ["calendar","Calendar","Dates & booking","calendar","#f6a5b5"],
  ["browser","Browser","Project bookmarks","globe","#92dceb"],
  ["contact","Contact","Start a conversation","mail","#c4aefd"],
  ["cases","Case Files","Browse case studies","archive","#efbe8d"],
  ["notes","AI Field Notes","Articles & ideas","book","#a8d8bd"],
  ["music","Music","Listen and build a queue","music","#f4bdf5"],
  ["games","Games","Play Fall Line","game","#bbd6a0"],
  ["assistant","Assistant","Ask about the portfolio","chat","#d9aefe"],
].map(([id,name,description,icon,color]) => ({id,name,description,icon,color}));
const appById = Object.fromEntries(apps.map(app => [app.id, app]));
const profile = ownerProfile;
const enabledApps = apps.filter(app => profile.enabledApps.includes(app.id));
const isEnabled = id => profile.enabledApps.includes(id);
const windows = new Map();
const maxNote = 280;
const personalOSKey = key => "fieldwork-preview-" + key + "-v1";
function readState(key, fallback, store = localStorage) {
  try { return JSON.parse(store.getItem(personalOSKey(key))) ?? fallback; } catch { return fallback; }
}
function saveState(key, value, store = localStorage) {
  try { store.setItem(personalOSKey(key), JSON.stringify(value)); return true; } catch { return false; }
}
function say(message) { $("#announcer").textContent = message; }
function button(text, action, className) {
  const node = create("button",text,className);
  node.type = "button";
  if (action) node.addEventListener("click",action);
  return node;
}
function webUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, location.href);
    return ["http:","https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}
function link(text, href, className = "secondary") {
  const url = webUrl(href);
  if (!url) return "";
  const node = create("a",text,className);
  node.href = url;
  node.target = "_blank";
  node.rel = "noopener noreferrer";
  return node;
}
function intro(root, title, description) {
  root.append(create("h2",title));
  if (description) root.append(create("p",description));
}
function empty(root, message) {
  root.append(create("div",message,"entry"));
}
function entry(root, heading, detail) {
  const node = create("section",null,"entry");
  node.append(create("h3",heading));
  if (detail) node.append(create("p",detail));
  root.append(node);
  return node;
}
function action(root, text, id) {
  root.append(button(text,event => openApp(id,event.currentTarget),"secondary"));
}

const osName = profile.identity.osName || "AFTERHOURS";
$("#brand-name").textContent = osName;
const brandLogoUrl = webUrl(profile.identity.logo);
if (brandLogoUrl) {
  const brandLogo = $("#brand-logo");
  brandLogo.referrerPolicy = "no-referrer";
  brandLogo.addEventListener("error",() => { brandLogo.src = "assets/mark.svg"; },{once:true});
  brandLogo.src = brandLogoUrl;
}
$("#start-name").textContent = osName;
$("#start-owner").textContent = profile.identity.fullName || "";
$("#boot-name").textContent = osName;
$("#owner-name").textContent = profile.identity.fullName || osName;
$("#about-sticky-name").textContent = profile.identity.fullName || osName;
$("#about-sticky-role").textContent = profile.identity.profession;
if (profile.identity.fullName) document.title = profile.identity.fullName + " · " + osName;
$("#availability").textContent = profile.conversion.availability || "Availability · TBD";
if (webUrl(profile.conversion.resumeUrl)) $("#resume-link").append(link("Résumé PDF ↗",profile.conversion.resumeUrl,"text-button"));
document.querySelectorAll("[data-app]").forEach(node => { node.hidden = !isEnabled(node.dataset.app); });
$("#booking-demo").hidden = !isEnabled("calendar");
function clock() {
  const now = new Date();
  const format = options => {
    try { return new Intl.DateTimeFormat(undefined,{...options,timeZone:profile.identity.timezone || undefined}).format(now); }
    catch { return new Intl.DateTimeFormat(undefined,options).format(now); }
  };
  $("#clock").replaceChildren(create("span",format({hour:"numeric",minute:"2-digit"})),create("span",format({month:"short",day:"numeric"})));
  $("#clock").title = format({timeZoneName:"short",hour:"numeric",minute:"2-digit"});
  $("#clock").dateTime = now.toISOString();
  $("#widget-date").textContent = format({weekday:"short",month:"short",day:"numeric"});
  $("#transmission-copy").textContent = profile.transmissions[Math.floor(now.getTime()/86400000) % profile.transmissions.length] || "Make the next step small enough to start.";
}
clock();
setInterval(clock,15000);

function launcher(app, desktop) {
  const node = button(desktop ? null : "",null,desktop ? "app-card" : "");
  node.dataset.app = app.id;
  node.title = app.name;
  node.setAttribute("aria-label",app.name);
  node.style.setProperty("--app-color",app.color);
  node.append(draw(app.icon,create("span",null,desktop ? "app-icon" : "")));
  if (desktop) node.append(create("strong",app.name),create("small",app.description));
  return node;
}
const defaultOrder = enabledApps.filter(app => app.id !== "assistant").map(app => app.id);
const storedOrder = readState("icons",[]);
let iconOrder = Array.isArray(storedOrder) ? [...new Set(storedOrder.filter(id => defaultOrder.includes(id)))].concat(defaultOrder.filter(id => !storedOrder.includes(id))) : [...defaultOrder];
function renderIcons() {
  $("#app-grid").replaceChildren(...iconOrder.map(id => launcher(appById[id],true)));
  syncLaunchers();
}
const pinnedButtons = new Map(["projects","cases","music","games","founder","journey","systems","whiteboard","socials","contact"]
  .filter(isEnabled).map(id => [id,launcher(appById[id],false)]));
$("#dock").append(...pinnedButtons.values());
$("#start-apps").append(...enabledApps.map(app => {
  const item = launcher(app,false);
  item.append(create("span",app.name));
  return item;
}));
renderIcons();

let topWindow = 2;
function syncLaunchers() {
  const front = frontWindow();
  document.querySelectorAll(".app-card,.dock button").forEach(node => {
    node.dataset.open = String(windows.has(node.dataset.app));
  });
  pinnedButtons.forEach((node,id) => {
    if (windows.has(id)) return;
    node.dataset.state = "idle";
    node.setAttribute("aria-pressed","false");
    node.title = "Open " + appById[id].name;
  });
  windows.forEach(record => {
    const active = record === front;
    record.node.dataset.active = String(active);
    record.task.dataset.state = record.node.hidden ? "minimized" : active ? "active" : "open";
    record.task.setAttribute("aria-pressed",String(active));
    record.task.title = record.name + (active ? " · Minimize" : " · Show window");
  });
  $("#running-apps").hidden = !$("#running-apps").childElementCount;
}
function focusWindow(record, moveFocus = true) {
  const wasHidden = record.node.hidden;
  record.node.hidden = false;
  if (wasHidden) fitPositionedWindow(record.node);
  record.node.style.zIndex = String(3 + ++topWindow);
  if (topWindow > 17) {
    [...windows.values()].sort((a,b) => Number(a.node.style.zIndex) - Number(b.node.style.zIndex))
      .forEach((item,index) => { item.node.style.zIndex = String(index + 3); });
    topWindow = windows.size;
  }
  if (moveFocus) record.node.focus();
  syncLaunchers();
}
function frontWindow(omit) {
  return [...windows.values()].filter(record => !record.node.hidden && record !== omit)
    .sort((a,b) => Number(b.node.style.zIndex) - Number(a.node.style.zIndex))[0];
}
function restoreFocus(record) {
  const next = frontWindow(record);
  if (next) focusWindow(next);
  else if (record.launcher?.getClientRects().length) record.launcher.focus();
  else $("#home").focus();
  syncLaunchers();
}
function clamp(value,min,max) { return Math.max(min,Math.min(value,max)); }
function workspaceBounds() {
  return {
    left:4,
    top:$(".system-bar").getBoundingClientRect().bottom + 4,
    right:innerWidth - 4,
    bottom:$(".taskbar").getBoundingClientRect().top - 4,
  };
}
function setWindowGeometry(node,rect,bounds = workspaceBounds()) {
  const maxWidth = Math.max(1,bounds.right - bounds.left);
  const maxHeight = Math.max(1,bounds.bottom - bounds.top);
  const width = clamp(rect.width,Math.min(224,maxWidth),maxWidth);
  const height = clamp(rect.height,Math.min(166,maxHeight),maxHeight);
  const left = clamp(rect.left,bounds.left,bounds.right - width);
  const top = clamp(rect.top,bounds.top,bounds.bottom - height);
  for (const [property,value] of Object.entries({left,top,width,height})) {
    node.style.setProperty("--window-" + property,value + "px");
  }
  node.classList.add("positioned");
}
function fitPositionedWindow(node) {
  if (node.classList.contains("positioned") && !node.classList.contains("maximized")) {
    setWindowGeometry(node,node.getBoundingClientRect());
  }
}
function addWindowGestures(node,bar,grip) {
  let moving;
  bar.addEventListener("pointerdown",() => { moving = node.getBoundingClientRect(); });
  drag(bar,(dx,dy) => {
    if (node.classList.contains("maximized")) return;
    setWindowGeometry(node,{
      left:moving.left + dx,top:moving.top + dy,width:moving.width,height:moving.height,
    });
  });

  function resizeFrom(rect,dx,dy) {
    const bounds = workspaceBounds();
    setWindowGeometry(node,{
      left:rect.left,top:rect.top,
      width:Math.min(rect.width + dx,bounds.right - rect.left),
      height:Math.min(rect.height + dy,bounds.bottom - rect.top),
    },bounds);
  }
  let resizing;
  grip.addEventListener("pointerdown",() => { resizing = node.getBoundingClientRect(); });
  drag(grip,(dx,dy) => resizeFrom(resizing,dx,dy));
  const directions = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  grip.addEventListener("keydown",event => {
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const step = event.shiftKey ? 4 : 16;
    resizeFrom(node.getBoundingClientRect(),direction[0] * step,direction[1] * step);
  });
}
function drag(handle,onMove,onEnd) {
  handle.addEventListener("pointerdown",event => {
    if (event.button !== 0 || event.target.closest("button,input,textarea,a") && event.target.closest("button,input,textarea,a") !== handle) return;
    const startX = event.clientX, startY = event.clientY;
    let moved = false;
    const move = next => {
      if (next.pointerId !== event.pointerId) return;
      const dx = next.clientX - startX, dy = next.clientY - startY;
      if (!moved && Math.hypot(dx,dy) < 6) return;
      if (!moved) handle.setPointerCapture(next.pointerId);
      moved = true;
      next.preventDefault();
      onMove(dx,dy,next);
    };
    const stop = next => {
      if (next.pointerId !== event.pointerId) return;
      window.removeEventListener("pointermove",move);
      window.removeEventListener("pointerup",stop);
      window.removeEventListener("pointercancel",stop);
      if (moved) onEnd?.(next);
    };
    window.addEventListener("pointermove",move,{passive:false});
    window.addEventListener("pointerup",stop);
    window.addEventListener("pointercancel",stop);
  });
}
function openApp(id, launcher, options = {}) {
  const app = appById[id];
  if (!app || !isEnabled(id)) return;
  if (id === "assistant") {
    openAssistant(launcher);
    return;
  }
  let record = windows.get(id);
  if (!record) {
    const node = create("section",null,"app-window");
    node.dataset.window = id;
    node.style.setProperty("--window-color",app.color);
    node.tabIndex = -1;
    node.setAttribute("role","dialog");
    node.setAttribute("aria-label",app.name);
    const bar = create("header",null,"window-bar");
    const label = create("div",null,"window-label");
    label.append(draw(app.icon),create("span",app.name));
    const windowType = {projects:"Project library",cases:"File browser",founder:"Profile",journey:"Timeline",systems:"Development notes",whiteboard:"Local workspace"};
    const controls = create("div",null,"window-actions");
    const content = create("div",null,"window-body");
    const pinned = pinnedButtons.get(id);
    const task = pinned || button(null,() => {
      if (frontWindow() === record) minimize();
      else focusWindow(record);
    },"task-button");
    if (!pinned) {
      task.setAttribute("aria-label",app.name + " window");
      task.append(draw(app.icon));
      $("#running-apps").append(task);
    }
    record = {node, content, launcher, task, name:app.name};
    windows.set(id,record);
    const minimize = () => {
      node.hidden = true;
      restoreFocus(record);
      task.focus();
    };
    record.minimize = minimize;
    const close = () => {
      if (typeof record.dispose === "function") record.dispose();
      node.remove();
      if (!pinned) task.remove();
      windows.delete(id);
      restoreFocus(record);
    };
    record.close = close;
    const min = button("−",minimize);
    min.setAttribute("aria-label","Minimize " + app.name);
    const max = button("□",() => {
      const maximized = node.classList.toggle("maximized");
      max.setAttribute("aria-label",(maximized ? "Restore " : "Maximize ") + app.name);
      if (!maximized) fitPositionedWindow(node);
    });
    max.setAttribute("aria-label","Maximize " + app.name);
    const closeButton = button("×",close);
    closeButton.setAttribute("aria-label","Close " + app.name);
    controls.append(closeButton,min,max);
    bar.append(controls,label,create("span",windowType[id] || "Application","window-type"));
    const grip = button(null,null,"window-grip");
    grip.setAttribute("aria-label","Resize " + app.name + " window");
    grip.title = "Drag to resize, or use the arrow keys";
    node.append(bar,content,grip);
    $("#window-layer").append(node);
    if (innerWidth > 680) {
      const rect = node.getBoundingClientRect();
      const offset = ((windows.size - 1) % 5) * 29;
      setWindowGeometry(node,{left:rect.left + offset,top:rect.top + offset,width:rect.width,height:rect.height});
    }
    node.addEventListener("pointerdown",() => focusWindow(record,false));
    node.addEventListener("focusin",() => { if (frontWindow() !== record) focusWindow(record,false); });
    addWindowGestures(node,bar,grip);
    record.dispose = renderers[id](content);
  }
  if (launcher?.isConnected && !launcher.closest("#palette")) record.launcher = launcher;
  if (options.project) projectDetail(record.content,options.project);
  focusWindow(record);
  if (options.quick) $("#new-note",record.content)?.focus();
}
window.addEventListener("resize",() => windows.forEach(({node}) => {
  if (!node.hidden) fitPositionedWindow(node);
}));
document.addEventListener("click",event => {
  const node = event.target.closest("[data-app]");
  if (!node || node.dataset.dragged === "true") return;
  const record = windows.get(node.dataset.app);
  if (node.closest("#dock") && record && frontWindow() === record) {
    record.minimize();
    return;
  }
  openApp(node.dataset.app,node,{quick:node.dataset.quick === "true"});
  if (node.closest("#start-panel")) showStart(false);
});
function showDesktop() {
  const visible = [...windows.values()].filter(({node}) => !node.hidden);
  if (visible.length) {
    desktopRestore = visible.map(record => record.node.dataset.window);
    visible.forEach(({node}) => { node.hidden = true; });
  } else {
    desktopRestore.forEach(id => {
      const record = windows.get(id);
      if (!record) return;
      record.node.hidden = false;
      fitPositionedWindow(record.node);
    });
    desktopRestore = [];
  }
  showStart(false);
  syncLaunchers();
}
let desktopRestore = [];
function showStart(open) {
  $("#start-panel").hidden = !open;
  $("#start").setAttribute("aria-expanded",String(open));
  if (open) $("#start-apps button")?.focus();
}
$("#home").addEventListener("click",() => openApp("founder",$("#home")));
$("#show-desktop").addEventListener("click",showDesktop);
$("#start-desktop").addEventListener("click",() => { showDesktop(); $("#show-desktop").focus(); });
$("#start").addEventListener("click",() => {
  const open = $("#start-panel").hidden;
  showStart(open);
  if (!open) $("#start").focus();
});
$("#start-search").addEventListener("click",() => { showStart(false); launchSearch(); });
document.addEventListener("pointerdown",event => {
  if (!event.target.closest(".start-wrap")) showStart(false);
});
document.addEventListener("keydown",event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    $("#palette").open ? $("#palette").close() : launchSearch();
  } else if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
    if (!$("#start-panel").hidden) { showStart(false); $("#start").focus(); }
    else if (!$("#assistant-panel").hidden) closeAssistant();
    else if (!$("#theme-menu").hidden) showThemes(false);
    else frontWindow()?.close();
  }
});
function syncDragIcons() {
  document.querySelectorAll(".app-card").forEach(node => {
    let target;
    drag(node,(dx,dy,event) => {
      if (!matchMedia("(min-width:1100px) and (pointer:fine)").matches || event.pointerType === "touch") return;
      node.dataset.dragged = "true";
      node.style.opacity = ".55";
      target = document.elementFromPoint(event.clientX,event.clientY)?.closest(".app-card");
    },() => {
      if (node.dataset.dragged !== "true") return;
      const from = iconOrder.indexOf(node.dataset.app);
      const to = iconOrder.indexOf(target?.dataset.app);
      if (to >= 0 && to !== from) {
        iconOrder.splice(to,0,iconOrder.splice(from,1)[0]);
        saveState("icons",iconOrder);
        renderIcons();
        syncDragIcons();
        say("Application order saved.");
      }
      node.style.opacity = "";
      target = null;
      setTimeout(() => delete node.dataset.dragged,100);
    });
  });
}
syncDragIcons();
function aboutMe(root) {
  const top = create("div",null,"welcome-main");
  const identity = create("div");
  identity.append(create("p",profile.identity.roles.join(" / "),"welcome-kicker"));
  identity.append(create("h2",profile.identity.fullName));
  identity.append(create("p",profile.identity.positioning));
  const actions = create("div",null,"hero-actions");
  const explore = button("Explore projects",event => openApp("projects",event.currentTarget),"primary");
  explore.prepend(draw("folder"));
  actions.append(explore,button("Get in touch",event => openApp("contact",event.currentTarget),"secondary"));
  identity.append(actions);
  top.append(identity);
  root.append(top);

  const bio = create("div",null,"about-bio");
  bio.append(create("p",profile.founderNote,"plain-note"));
  const portraitUrl = webUrl(profile.identity.portrait);
  if (portraitUrl) {
    const portrait = create("img",null,"owner-portrait");
    portrait.src = portraitUrl;
    portrait.alt = profile.identity.fullName ? "Portrait of " + profile.identity.fullName : "Owner portrait";
    portrait.addEventListener("error",() => {
      bio.classList.remove("with-portrait");
      portrait.remove();
    },{once:true});
    bio.classList.add("with-portrait");
    bio.append(portrait);
  }
  root.append(bio);

  const files = create("section",null,"welcome-files");
  files.append(create("h3","Featured projects"));
  const tiles = create("div",null,"welcome-file-grid");
  profile.projects.filter(project => project.featured).forEach(project => {
    const name = project.name.split(" – ")[0];
    const tile = button(null,event => openApp("projects",event.currentTarget,{project}),"welcome-file");
    const text = create("span");
    text.append(create("strong",name),create("small",project.status));
    tile.append(draw(project.id === "documind" ? "file" : "folder"),text,create("span","↗","file-arrow"));
    tiles.append(tile);
  });
  files.append(tiles);
  root.append(files);
  const status = create("footer",null,"welcome-status");
  if (profile.conversion.availability) status.append(create("span",profile.conversion.availability));
  if (webUrl(profile.conversion.resumeUrl)) status.append(link("Résumé PDF ↗",profile.conversion.resumeUrl,"text-button"));
  root.append(status);
  const education = profile.identity.education;
  if (education) {
    const card = entry(root,"Education",education.degree);
    card.append(create("p",education.institution + " (" + education.university + ")"));
    card.append(create("p","Expected graduation · " + education.graduationYear));
  }
  if (profile.skillGroups?.length) {
    const card = entry(root,"Technical skills","Technologies I’ve used in projects or explored.");
    const groups = create("dl",null,"skill-groups");
    profile.skillGroups.forEach(group => {
      const row = create("div");
      row.append(create("dt",group.label),create("dd",group.tools.join(" · ")));
      groups.append(row);
    });
    card.append(groups);
    relatedProject(card,profile.skillsProjectId);
  }
}
function projects(root) {
  root.replaceChildren();
  const heading = create("header",null,"project-intro");
  heading.append(create("span","Projects / Selected work","project-path"),create("h2","Projects"),create("p","Applications, research, and experiments."));
  root.append(heading);
  const selected = profile.projects.filter(project => project.featured);
  if (!selected.length) {
    const card = entry(root,"[Project name]","Placeholder · Add a project summary, your role, screenshots, and an approved outcome in profile.js.");
    const image = create("img");
    image.src = "assets/case-study.webp";
    image.alt = "Illustrative arrangement of glass and metal modules";
    image.width = 720;
    image.height = 480;
    image.loading = "lazy";
    card.append(image,create("p","Illustrative preview artwork"));
  }
  const featured = create("div",null,"project-cards");
  function addProject(target,project) {
    const card = entry(target,project.name,[project.category,project.status,project.role,project.dates].filter(Boolean).join(" · "));
    card.classList.add("project-card");
    if (project.problem) card.append(create("p",project.problem));
    card.append(button("Open case file",() => projectDetail(root,project),"secondary"));
  }
  selected.forEach(project => addProject(featured,project));
  root.append(featured);
  const research = profile.projects.filter(project => !project.featured);
  if (research.length) {
    root.append(create("h3","Research & collaboration"));
    research.forEach(project => addProject(root,project));
  }
  if (profile.otherProjects?.length) {
    root.append(create("h3","Other Projects"));
    const grid = create("div",null,"other-projects");
    profile.otherProjects.forEach(project => {
      const card = entry(grid,project.name,project.description);
      if (webUrl(project.repository)) card.append(link("View repository ↗",project.repository,"text-button"));
    });
    root.append(grid);
  }
}
function mediaGallery(items,title,variant = "") {
  const images = (items || []).filter(item => webUrl(item.src));
  if (!images.length) return null;
  const section = create("section",null,"media-gallery");
  if (variant) section.classList.add(variant);
  section.append(create("h3",title));
  const grid = create("div",null,"media-gallery-grid");
  images.forEach(item => {
    const figure = create("figure");
    const preview = link(null,item.src,"media-gallery-link");
    preview.setAttribute("aria-label","Open larger image: " + item.caption);
    const image = create("img");
    image.src = webUrl(item.src);
    image.alt = item.alt;
    image.width = item.width;
    image.height = item.height;
    image.loading = "lazy";
    image.decoding = "async";
    preview.append(image);
    figure.append(preview,create("figcaption",item.caption));
    grid.append(figure);
  });
  section.append(grid);
  return section;
}
function projectDetail(root,project) {
  root.replaceChildren();
  root.append(button("← All projects",() => projects(root),"secondary"));
  intro(root,project.name,[project.category,project.status,project.role,project.dates].filter(Boolean).join(" · "));
  if (webUrl(project.image)) {
    const image = create("img",null,"case-image");
    image.src = webUrl(project.image);
    image.alt = project.imageAlt || "";
    root.append(image);
  }
  if (project.problem) entry(root,"What it does",project.problem);
  if (project.intervention) entry(root,"What I built",project.intervention);
  const gallery = mediaGallery(project.gallery,"Screenshots","project-gallery");
  if (gallery) root.append(gallery);
  if (project.stack?.length) entry(root,"Tech stack",project.stack.join(" · "));
  if (project.outcome && project.outcomeStatus !== "private") {
    const outcome = entry(root,"Current status and outcome",project.outcome);
    const status = project.outcomeStatus === "creator-reported" ? "Creator-reported" : project.outcomeStatus;
    if (status || !project.release) outcome.append(create("small",status || "Verification status pending"));
  }
  const resources = entry(root,"Project links and media");
  const urls = create("div",null,"toolbar");
  const live = link(project.archived ? "Open archived work ↗" : project.release ? "Visit website ↗" : "Visit project ↗",project.url);
  const source = link(project.release ? "GitHub repository ↗" : "Project repository ↗",project.repository);
  const release = link("Windows release ↗",project.release,"primary");
  urls.append(...[live,source,release].filter(Boolean));
  if (urls.childElementCount) resources.append(urls);
  if (project.resourceStatus) resources.append(create("p",project.resourceStatus));
  else {
    if (!live) resources.append(create("p","Live demo · TBD"));
    if (!source) resources.append(create("p","Project repository · TBD"));
    if (!gallery && !webUrl(project.image)) resources.append(create("p","Screenshots · TBD"));
  }
}
function listApp(root,title,description,items,placeholder,drawItem) {
  intro(root,title,description);
  if (!items.length) empty(root,placeholder);
  else items.forEach(item => drawItem(item));
}
function videoList(root) {
  listApp(root,"Proof","Approved testimonials and supporting context.",profile.testimonials,"[Approved testimonial or proof video]",item => {
    const card = entry(root,item.title,item.context);
    if (webUrl(item.url)) card.append(link("Watch at source ↗",item.url));
    if (webUrl(item.embedUrl)) {
      const mount = button("Load video",() => {
        const iframe = create("iframe");
        iframe.src = webUrl(item.embedUrl);
        iframe.title = item.title;
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "no-referrer";
        mount.replaceWith(iframe);
      },"secondary");
      card.append(" ",mount);
    }
  });
}
function whiteboard(root) {
  intro(root,"Whiteboard","Notes are stored on this device. Use Contact to send a message.");
  const form = create("form");
  const label = create("label","New sticky note");
  const input = create("textarea");
  input.id = "new-note"; input.maxLength = maxNote; input.required = true;
  label.append(input);
  const toolbar = create("div",null,"toolbar");
  const color = create("select");
  color.setAttribute("aria-label","Sticky color");
  ["sand","lilac","mint"].forEach(value => { const option = create("option",value); option.value = value; color.append(option); });
  color.style.width = "auto";
  const add = button("Add sticky",null,"primary");
  add.type = "submit";
  const board = create("div",null,"note-grid");
  const stored = readState("stickies",[]);
  let notes = Array.isArray(stored) ? stored.filter(note => note && typeof note.id === "string" && typeof note.text === "string").slice(0,60) : [];
  const persist = () => { if (!saveState("stickies",notes)) say("Local storage is unavailable. Notes will last while this window is open."); };
  function render() {
    board.replaceChildren();
    notes.forEach((note,index) => {
      const card = create("section",null,"note");
      card.dataset.id = note.id;
      card.dataset.color = note.color;
      const handle = create("div","Drag to reorder","note-handle");
      const text = create("textarea");
      text.setAttribute("aria-label","Sticky note " + (index+1));
      text.maxLength = maxNote;
      text.value = note.text;
      text.addEventListener("input",() => { note.text = text.value; persist(); });
      function move(to) {
        if (to < 0 || to >= notes.length || to === index) return;
        notes.splice(to,0,notes.splice(index,1)[0]);
        persist(); render();
        [...board.children].find(item => item.dataset.id === note.id)?.querySelector("textarea").focus();
        say("Sticky note moved.");
      }
      let target;
      drag(handle,(_x,_y,event) => { target = document.elementFromPoint(event.clientX,event.clientY)?.closest(".note"); },() => move(notes.findIndex(item => item.id === target?.dataset.id)));
      const remove = button("Delete",() => { notes.splice(index,1); persist(); render(); input.focus(); });
      remove.setAttribute("aria-label","Delete sticky note " + (index+1));
      const earlier = button("↑",() => move(index-1));
      earlier.setAttribute("aria-label","Move sticky earlier");
      earlier.disabled = index === 0;
      const later = button("↓",() => move(index+1));
      later.setAttribute("aria-label","Move sticky later");
      later.disabled = index === notes.length-1;
      card.append(handle,text,earlier,later,remove);
      board.append(card);
    });
  }
  form.addEventListener("submit",event => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value || notes.length >= 60) { say("Enter a note. The board can hold up to 60 notes."); return; }
    notes.push({id:crypto.randomUUID?.() || String(Date.now()),text:value,color:color.value});
    persist(); input.value = ""; render(); input.focus(); say("Sticky note added.");
  });
  const reset = button("Clear notes",() => {
    if (notes.length && confirm("Delete the notes stored on this device?")) { notes = []; persist(); render(); input.focus(); }
  },"secondary");
  toolbar.append(color,add,reset,button("Reset desktop icons",() => {
    iconOrder = [...defaultOrder]; saveState("icons",iconOrder); renderIcons(); syncDragIcons(); say("Application order reset.");
  },"secondary"));
  form.append(label,toolbar);
  root.append(form,board); render();
}
function calendar(root) {
  intro(root,"Calendar","Availability and booking.");
  const now = new Date();
  let month = new Date(now.getFullYear(),now.getMonth(),1);
  const toolbar = create("div",null,"toolbar");
  const title = create("strong");
  const dates = create("div",null,"calendar-grid");
  const events = create("div");
  function render() {
    title.textContent = month.toLocaleDateString(undefined,{month:"long",year:"numeric"});
    dates.replaceChildren(...["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(day => create("span",day)));
    for (let i=0;i<month.getDay();i++) dates.append(create("span"));
    const count = new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
    const monthKey = month.getFullYear() + "-" + String(month.getMonth()+1).padStart(2,"0");
    for (let day=1;day<=count;day++) {
      const key = monthKey + "-" + String(day).padStart(2,"0");
      const event = profile.specialDates.find(item => item.date === key);
      const cell = create("span",event ? day + " •" : day);
      if (event) cell.title = event.title;
      if (day === now.getDate() && month.getMonth() === now.getMonth() && month.getFullYear() === now.getFullYear()) cell.setAttribute("aria-current","date");
      dates.append(cell);
    }
    events.replaceChildren();
    profile.specialDates.filter(item => item.date.startsWith(monthKey)).forEach(item => entry(events,item.title,item.date));
  }
  const shift = offset => { month = new Date(month.getFullYear(),month.getMonth()+offset,1); render(); };
  toolbar.append(button("Previous month",() => shift(-1),"secondary"),title,button("Next month",() => shift(1),"secondary"));
  root.append(toolbar,dates,events); render();
  const booking = link("Open booking in a new tab ↗",profile.conversion.bookingUrl);
  if (booking) {
    const card = entry(root,"Book a call",profile.conversion.availability);
    card.append(booking,button("Load calendar",event => {
      const frame = create("iframe"); frame.title = "Booking calendar"; frame.src = webUrl(profile.conversion.bookingUrl);
      event.currentTarget.replaceWith(frame);
    },"secondary"));
  } else empty(root,"[Booking URL and availability pending]");
}
function browser(root) {
  intro(root,"Browser","Browse approved project links. Some sites restrict embedding.");
  const bookmarks = profile.projects.filter(project => webUrl(project.url));
  const current = create("div");
  const field = create("input");
  field.setAttribute("aria-label","Approved project URL");
  const controls = create("form",null,"toolbar");
  const home = "";
  let history = [home], index = 0;
  const back = button("Back",() => { index--; render(); },"secondary");
  const forward = button("Forward",() => { index++; render(); },"secondary");
  function go(url) {
    if (history[index] !== url) { history = [...history.slice(0,index+1),url]; index++; }
    render();
  }
  function render() {
    const url = history[index];
    field.value = url;
    back.disabled = index <= 0; forward.disabled = index >= history.length-1;
    current.replaceChildren();
    const project = bookmarks.find(item => webUrl(item.url) === url);
    if (project) {
      const card = entry(current,project.name,url);
      card.append(link("Open externally ↗",url));
      if (project.embedApproved) {
        const frame = create("iframe"); frame.src = url; frame.title = project.name;
        frame.setAttribute("sandbox","allow-scripts allow-forms"); card.append(frame);
      }
    } else {
      intro(current,"Bookmarks");
      if (!bookmarks.length) empty(current,"[Approved project bookmarks]");
      bookmarks.forEach(item => current.append(button(item.name,() => go(webUrl(item.url)),"secondary")));
    }
  }
  controls.addEventListener("submit",event => {
    event.preventDefault();
    const url = webUrl(field.value);
    if (bookmarks.some(item => webUrl(item.url) === url)) go(url); else say("Choose an approved project bookmark.");
  });
  controls.append(back,forward,button("Home",() => go(home),"secondary"),button("Refresh",render,"secondary"),field);
  root.append(controls,current); render();
}
function contact(root) {
  const conversion = profile.conversion;
  const social = profile.socials.find(item => item.network === conversion.contactNetwork);
  const preferredContact = social && link("Contact me on " + social.network + " ↗",social.url,"primary");
  intro(root,"Contact",conversion.availability || "Share what you’re building and what success would look like.");
  if (conversion.opportunities) root.append(create("p",conversion.opportunities));
  const links = create("div",null,"toolbar");
  if (preferredContact) links.append(preferredContact);
  links.append(link("Book a call ↗",conversion.bookingUrl),link("WhatsApp ↗",conversion.whatsappUrl));
  const github = profile.socials.find(item => item.network === "GitHub");
  if (github) links.append(link("Find me on GitHub ↗",github.url));
  if (webUrl(conversion.resumeUrl)) links.append(link("View résumé ↗",conversion.resumeUrl));
  if (!preferredContact && !conversion.email && !conversion.phone) links.append(create("span","[Contact email and approved links pending]"));
  root.append(links);

  const details = create("dl",null,"contact-details");
  function addContactRow(label,...actions) {
    const row = create("div");
    const value = create("dd");
    value.append(...actions);
    row.append(create("dt",label),value);
    details.append(row);
  }
  if (conversion.email) {
    const email = create("a",conversion.email,"secondary"); email.href = "mailto:" + conversion.email;
    addContactRow("Email ID:",email,button("Copy email",async () => {
      try { await navigator.clipboard.writeText(conversion.email); say("Email copied."); } catch { say("Select and copy the email address."); }
    },"secondary"));
  }
  if (conversion.phone) {
    const phone = create("a",conversion.phone,"secondary");
    phone.href = "tel:" + conversion.phone.replace(/[^+\d]/g,"");
    addContactRow("Phone no.:",phone);
  }
  if (details.childElementCount) root.append(details);
  if (!webUrl(conversion.resumeUrl)) root.append(create("p","Résumé · TBD"));
  profile.services.forEach(service => entry(root,service.name || service,service.description));
  const endpoint = webUrl(conversion.formEndpoint);
  if (preferredContact && !endpoint) return;
  const form = create("form");
  [["name","Name","text"],["email","Email","email"],["build","What do you want to build?","textarea"],["budget","Budget or operating range","text"],["timeline","Timeline","text"],["context","Current stack or context","textarea"],["success","What would success look like?","textarea"]].forEach(([name,caption,type],index) => {
    const label = create("label",caption);
    const field = create(type === "textarea" ? "textarea" : "input");
    if (type !== "textarea") field.type = type;
    field.name = name; field.required = index < 3; field.maxLength = 1500;
    label.append(field); form.append(label);
  });
  const trap = create("input"); trap.name = "website"; trap.hidden = true; trap.tabIndex = -1; trap.autocomplete = "off";
  const result = create("p"); result.setAttribute("role","status");
  const submit = button(endpoint ? "Send brief" : "Validate preview brief",null,"primary");
  submit.type = "submit";
  form.addEventListener("submit",async event => {
    event.preventDefault();
    if (trap.value) return;
    if (!endpoint) { result.textContent = "Preview brief is valid. Delivery is pending configuration."; return; }
    submit.disabled = true;
    try {
      const response = await fetch(endpoint,{method:"POST",body:new FormData(form),headers:{Accept:"application/json"}});
      if (!response.ok) throw new Error("Delivery failed");
      form.reset(); result.textContent = "Brief sent.";
    } catch { result.textContent = "Delivery failed. Try again or use the email link above."; }
    finally { submit.disabled = false; }
  });
  form.append(trap,submit,result); root.append(form);
}
function caseFiles(root) {
  const cases = profile.projects;
  if (!cases.length) { empty(root,"[Approved case studies]"); action(root,"Open Projects","projects"); return; }
  const toolbar = create("div",null,"finder-toolbar");
  const path = create("div",null,"finder-path");
  path.append(draw("desktop"),create("span","Desktop / Case Files"));
  const search = create("input"); search.type = "search"; search.placeholder = "Filter case files"; search.setAttribute("aria-label","Filter case files");
  toolbar.append(path,search);
  const split = create("div",null,"finder-split");
  const files = create("div",null,"finder-files");
  const preview = create("section",null,"finder-preview");
  let selected = cases[0];
  function showPreview() {
    preview.replaceChildren();
    if (!selected) return;
    preview.append(draw("file",create("span",null,"finder-file-art")),create("div",selected.category,"micro"));
    preview.append(create("h2",selected.name),create("p",selected.status),create("p",selected.problem));
    preview.append(button("Open case file",event => openApp("projects",event.currentTarget,{project:selected}),"primary"));
  }
  function render() {
    files.replaceChildren();
    const filtered = cases.filter(project => [project.name,project.client,project.category,project.status].some(value => String(value || "").toLowerCase().includes(search.value.toLowerCase())));
    if (!filtered.includes(selected)) selected = filtered[0];
    const rows = filtered.map(project => {
      const row = button(null,() => {
        selected = project;
        rows.forEach((item,index) => item.setAttribute("aria-pressed",String(filtered[index] === selected)));
        showPreview();
      },"finder-row");
      const name = create("span");
      name.append(create("strong",project.name),create("small",project.category));
      row.append(draw("file"),name);
      row.setAttribute("aria-pressed",String(project === selected));
      return row;
    });
    files.append(create("h2","Name","finder-list-heading"),...rows);
    if (!rows.length) files.append(create("p","No matching case files."));
    showPreview();
  }
  split.append(files,preview);
  search.addEventListener("input",render); root.append(toolbar,split); render();
}

function relatedProject(card,projectId) {
  const project = profile.projects.find(item => item.id === projectId);
  if (project && isEnabled("projects")) card.append(button("Open " + project.name,event => {
    openApp("projects",event.currentTarget,{project});
  },"text-button"));
}
const renderers = {
  projects, proof:videoList, whiteboard, calendar, browser, contact, music:renderMusic, games:renderGames, cases:caseFiles,
  results: root => listApp(root,"Results","Approved outcomes and their verification status.",profile.metrics.filter(item => item.public && item.status !== "private"),"[Approved results and sources]",item => {
    entry(root,[item.value,item.label].filter(Boolean).join(" "),[item.status,item.source].filter(Boolean).join(" · "));
  }),
  systems: root => listApp(root,"Systems","How I build, debug, and learn.",profile.systems,"[Owner-approved working method]",item => relatedProject(entry(root,item.title,item.description),item.projectId)),
  journey: root => listApp(root,"Journey","Student life, projects, and teamwork.",profile.journey,"[Approved milestones and dates]",item => {
    const card = entry(root,[item.title,item.date].filter(Boolean).join(" · "),item.story);
    const gallery = mediaGallery(item.gallery,"Club events & recognition");
    if (gallery) card.append(gallery);
    if (item.projectId) relatedProject(card,item.projectId);
  }),
  socials: root => {
    intro(root,"Socials","Approved public profiles.");
    const items = profile.socials.filter(item => webUrl(item.url));
    if (!items.length) { empty(root,"[GitHub URL pending]"); empty(root,"[LinkedIn URL pending]"); }
    else items.forEach(item => entry(root,item.network,item.handle).append(link("Visit profile ↗",item.url)));
  },
  voice: root => {
    intro(root,"AI Voice Agent",profile.voiceAgent.description || "Voice demo setup pending.");
    if (webUrl(profile.voiceAgent.url)) root.append(link("Open approved voice demo ↗",profile.voiceAgent.url));
    else empty(root,"Offline · [Approved voice agent and privacy details]");
    action(root,"Open Contact","contact");
  },
  founder:aboutMe,
  notes: root => {
    listApp(root,"AI Field Notes","Articles and firsthand observations.",profile.articles,"[Owner-approved articles]",item => {
      entry(root,item.title,item.description).append(link("Read article ↗",item.url));
    });
    root.append(link("Open article index ↗","field-notes/"));
  },
};

const themes = ["day","night","dark"];
function setTheme(theme) {
  if (!themes.includes(theme)) theme = "dark";
  document.documentElement.dataset.theme = theme;
  saveState("theme-choice",theme);
  document.querySelectorAll("[data-theme-choice]").forEach(node => node.setAttribute("aria-pressed",String(node.dataset.themeChoice === theme)));
}
function showThemes(show) {
  $("#theme-menu").hidden = !show;
  $("#themes").setAttribute("aria-expanded",String(show));
  if (show) $("#theme-menu button[aria-pressed=true]")?.focus();
}
setTheme(readState("theme-choice",profile.appearance.defaultTheme));
$("#themes").addEventListener("click",() => showThemes($("#theme-menu").hidden));
$("#theme-menu").addEventListener("click",event => {
  if (!event.target.dataset.themeChoice) return;
  setTheme(event.target.dataset.themeChoice); showThemes(false); $("#themes").focus();
});
document.addEventListener("pointerdown",event => {
  if (!event.target.closest("#themes,#theme-menu")) showThemes(false);
});
const palette = $("#palette");
const query = $("#query");
let matching = [], active = 0;
const commands = [
  ...enabledApps.map(app => ({name:app.name,kind:"App",keywords:app.description,icon:app.icon,run:() => openApp(app.id,$("#search"))})),
  ...(isEnabled("projects") ? profile.projects.map(project => ({
    name:project.name,kind:"Project",icon:"folder",
    keywords:[project.client,project.category,project.status,...(project.stack || []),project.release && "Windows release Windows installer"].filter(Boolean).join(" "),
    run:() => openApp("projects",$("#search"),{project}),
  })) : []),
  ...(isEnabled("contact") ? profile.services.map(service => ({name:service.name || service,kind:"Service",keywords:"contact",icon:"mail",run:() => openApp("contact",$("#search"))})) : []),
  ...(isEnabled("notes") ? profile.articles.map(article => ({name:article.title,kind:"Article",keywords:article.description,icon:"book",run:() => openApp("notes",$("#search"))})) : []),
  ...(isEnabled("proof") ? profile.testimonials.map(item => ({name:item.title,kind:"Proof",keywords:item.context,icon:"video",run:() => openApp("proof",$("#search"))})) : []),
  ...themes.map(theme => ({name:theme[0].toUpperCase()+theme.slice(1)+" mode",kind:"Theme",icon:"moon",run:() => setTheme(theme)})),
];
function relevance(item,term) {
  if (!term) return 1;
  const name = item.name.toLowerCase();
  if (name.startsWith(term)) return 4;
  if (name.includes(term)) return 3;
  if (String(item.keywords || "").toLowerCase().includes(term)) return 2;
  let index = 0;
  for (const letter of name) if (letter === term[index]) index++;
  return Number(index === term.length);
}
function selectResult(index,scroll) {
  active = clamp(index,0,matching.length-1);
  [...$("#search-results").children].forEach((node,i) => node.classList.toggle("active",i === active));
  if (scroll) $("#search-results").children[active]?.scrollIntoView({block:"nearest"});
}
function renderSearch() {
  const term = query.value.trim().toLowerCase();
  matching = commands.map(item => ({item,score:relevance(item,term)})).filter(record => record.score).sort((a,b) => b.score-a.score).map(record => record.item);
  const target = $("#search-results");
  target.replaceChildren();
  matching.forEach(item => {
    const row = button(null,() => { palette.close(); item.run(); });
    row.append(draw(item.icon),create("span",item.name),create("small",item.kind)); target.append(row);
  });
  if (!matching.length) target.append(create("p","No matching commands."));
  selectResult(0,false);
}
function launchSearch() {
  if (palette.open) return;
  query.value = ""; renderSearch(); palette.showModal(); query.focus();
}
$("#search").onclick = launchSearch;
$("#close-search").onclick = () => palette.close();
query.addEventListener("input",renderSearch);
query.addEventListener("keydown",event => {
  if (["ArrowDown","ArrowUp","Enter"].includes(event.key)) event.preventDefault();
  if (event.key === "ArrowDown") selectResult(active+1,true);
  if (event.key === "ArrowUp") selectResult(active-1,true);
  if (event.key === "Enter" && matching[active]) $("#search-results").children[active].click();
});

const companion = $("#companion");
const companionPoses = ["standing","waving","jumping","sitting"];
let companionMoved = false;
function showCompanionPose(pose) {
  if (companion.dataset.pose === pose) return;
  companion.dataset.pose = pose;
  $("#companion-art").src = "assets/companion/" + pose + ".webp";
}
function startCompanionIdle() {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;
  for (const pose of companionPoses.slice(1)) {
    const image = new Image();
    image.src = "assets/companion/" + pose + ".webp";
  }
  setInterval(() => {
    if (document.hidden || motion.matches || companionMoved || !$("#assistant-panel").hidden) return;
    showCompanionPose(companionPoses[++index % 3]);
  },4600);
  companion.addEventListener("pointerenter",() => {
    if (!motion.matches && !companionMoved && $("#assistant-panel").hidden) showCompanionPose("waving");
  });
}
companion.addEventListener("click",() => {
  if (companionMoved) return;
  if ($("#assistant-panel").hidden) openApp("assistant",companion);
  else closeAssistant();
});
let base, shiftX = 0, shiftY = 0, oldX, oldY;
const companionWrap = $(".companion");
function resetCompanion() {
  shiftX = shiftY = 0;
  companionWrap.style.transform = "";
  companionWrap.removeAttribute("data-tools-right");
}
companion.addEventListener("pointerdown",() => { base = companionWrap.getBoundingClientRect(); oldX = shiftX; oldY = shiftY; });
drag(companion,(dx,dy,event) => {
  if (event.pointerType === "touch") return;
  companionMoved = true;
  companionWrap.classList.add("dragging");
  shiftX = oldX + clamp(dx,8-base.left,innerWidth-base.right-8);
  shiftY = oldY + clamp(dy,$(".system-bar").offsetHeight+5-base.top,$(".taskbar").getBoundingClientRect().top-base.bottom-5);
  companionWrap.toggleAttribute("data-tools-right",base.left + shiftX - oldX < 111);
  companionWrap.style.transform = "translate(" + shiftX + "px," + shiftY + "px)";
},() => {
  companionWrap.classList.remove("dragging");
  setTimeout(() => { companionMoved = false; },100);
});
window.addEventListener("resize",resetCompanion);
$("#companion-reset").onclick = () => { resetCompanion(); companion.focus(); };
$("#booking-demo").onclick = () => {
  if (readState("booking-demo",false,sessionStorage)) { say("Booking demo already shown in this session."); companion.focus(); return; }
  saveState("booking-demo",true,sessionStorage); $("#booking-ping").hidden = false; showCompanionPose("waving"); $("#dismiss-ping").focus();
};
$("#dismiss-ping").onclick = () => { $("#booking-ping").hidden = true; companion.focus(); };

const boot = $("#boot");
initAssistant();
startCompanionIdle();
startWallpaperSlideshow();
initMusic();
if (!readState("boot",false,sessionStorage) && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const finish = () => { if (boot.open) boot.close(); };
  boot.addEventListener("close",() => saveState("boot",true,sessionStorage),{once:true});
  boot.showModal();
  $("#skip-boot").onclick = finish;
  setTimeout(finish,1200);
}

function startWallpaperSlideshow() {
  const scenes = ["assets/coast.webp","assets/wallpapers/alpine-lake.webp","assets/wallpapers/rose-coast.webp",
    "assets/wallpapers/misty-spruce.webp","assets/wallpapers/highland-valley.webp"];
  const layers = [...document.querySelectorAll(".wallpaper-layer")];
  let current = 0, front = 0, loading = false;
  setInterval(() => {
    if (document.hidden || loading) return;
    const next = (current + 1) % scenes.length;
    const image = new Image();
    loading = true;
    image.onload = () => {
      const layer = layers[1 - front];
      layer.style.backgroundImage = "url(" + scenes[next] + ")";
      layer.classList.add("visible");
      layers[front].classList.remove("visible");
      current = next;
      front = 1 - front;
      loading = false;
    };
    image.onerror = () => { current = next; loading = false; };
    image.src = scenes[next];
  },70000);
}
