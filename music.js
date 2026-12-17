"use strict";

const musicAudio = new Audio();
musicAudio.preload = "metadata";
const fullSpotify = {player:null,device:"",source:"",title:""};

const musicState = {
  consent: false,
  queue: [],
  index: -1,
  playing: false,
  progress: 0,
  deck: false,
  panel: false,
  status: "",
  render: null,
  controller: null,
  disposeEmbed: null,
  spotifyApi: null,
  embedGeneration: 0,
  token: null,
};

function spotifyItem(value, label) {
  const input = String(value || "").trim();
  let match = input.match(/^spotify:(track|album|playlist):([a-zA-Z0-9]{22})$/);
  if (!match) {
    let url;
    try { url = new URL(input); } catch { return null; }
    if (url.origin !== "https://open.spotify.com") return null;
    match = url.pathname.match(/^\/(?:intl-[a-z]+\/)?(?:embed\/)?(track|album|playlist)\/([a-zA-Z0-9]{22})\/?$/i);
  }
  if (!match) return null;
  const [,type,id] = match;
  return {
    kind:"spotify",
    type,
    id,
    url:"https://open.spotify.com/" + type + "/" + id,
    label:label || "Spotify " + type,
  };
}

function selectedMusic() { return musicState.queue[musicState.index]; }
function spotifyCollectionActive() {
  const item = selectedMusic();
  return Boolean(fullSpotify.source && fullSpotify.source === item?.url && item.type !== "track");
}

function pauseFullSpotify() {
  if (!fullSpotify.source) return;
  fullSpotify.source = fullSpotify.title = "";
  musicState.playing = false;
  fullSpotify.player?.pause().catch(() => {});
}

function updateMusic() {
  const item = selectedMusic();
  $("#music-deck").hidden = !musicState.deck;
  const title = fullSpotify.title || item?.label || "Music";
  $("#music-current").textContent = title;
  $("#music-current").title = title;
  const collection = spotifyCollectionActive();
  $("#music-prev").disabled = !collection && musicState.index < 1;
  $("#music-next").disabled = !collection && (musicState.index < 0 || musicState.index >= musicState.queue.length - 1);
  $("#music-prev").setAttribute("aria-label",collection ? "Previous Spotify track" : "Previous queue item");
  $("#music-next").setAttribute("aria-label",collection ? "Next Spotify track" : "Next queue item");
  $("#music-play").disabled = !item;
  $("#music-play").textContent = item?.kind === "spotify" && !musicState.controller && !fullSpotify.device ? "Show player" : musicState.playing ? "Pause" : "Play";
  $("#music-progress").value = musicState.progress;
  $("#music-panel-toggle").hidden = item?.kind !== "spotify";
  $("#music-panel-toggle").setAttribute("aria-expanded",String(musicState.panel));
  $("#spotify-panel").hidden = !musicState.panel;
  musicState.render?.();
}

function enableSpotify() {
  musicState.consent = true;
  musicState.deck = true;
  musicState.status = "Spotify player enabled. Add a track, album, or playlist link.";
  updateMusic();
}

function loadSpotifyApi() {
  if (musicState.spotifyApi) return musicState.spotifyApi;
  musicState.spotifyApi = new Promise((resolve,reject) => {
    const script = create("script");
    const cleanup = () => { clearTimeout(timer); delete window.onSpotifyIframeApiReady; };
    const fail = () => { cleanup(); script.remove(); reject(Error("Spotify player unavailable")); };
    const timer = setTimeout(fail,7500);
    window.onSpotifyIframeApiReady = api => { cleanup(); resolve(api); };
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.onerror = fail;
    document.head.append(script);
  });
  return musicState.spotifyApi;
}

function addFallbackFrame(host,item) {
  const frame = create("iframe");
  frame.src = "https://open.spotify.com/embed/" + item.type + "/" + item.id;
  frame.title = "Spotify " + item.type + " player";
  frame.allow = "encrypted-media; autoplay; fullscreen; picture-in-picture";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  host.replaceChildren(frame);
}

function unloadSpotify() {
  musicState.embedGeneration++;
  musicState.disposeEmbed?.();
  musicState.disposeEmbed = null;
  musicState.controller = null;
  $("#spotify-frame-host").replaceChildren();
}

function mountSpotify(item) {
  unloadSpotify();
  const generation = musicState.embedGeneration;
  const host = $("#spotify-frame-host");
  host.append(create("p","Loading the Spotify player…"));
  let pendingController, timer, timedOut = false;
  function dispose() {
    clearTimeout(timer);
    pendingController?.destroy();
    pendingController = null;
  }
  musicState.disposeEmbed = dispose;
  // Keep the iframe outside the app window so moving or closing Music preserves playback.
  function fallback() {
    if (timedOut || generation !== musicState.embedGeneration) return;
    timedOut = true;
    dispose();
    musicState.controller = null;
    addFallbackFrame(host,item);
    musicState.status = "Use the controls in the Spotify player.";
    updateMusic();
  }
  loadSpotifyApi().then(api => {
    if (generation !== musicState.embedGeneration) return;
    const mount = create("div");
    host.replaceChildren(mount);
    timer = setTimeout(fallback,6000);
    api.createController(mount,{url:item.url,width:"100%",height:item.type === "track" ? 152 : 310},controller => {
      if (timedOut || generation !== musicState.embedGeneration) { controller.destroy(); return; }
      pendingController = controller;
      controller.addListener("ready",() => {
        if (timedOut || generation !== musicState.embedGeneration) return;
        clearTimeout(timer);
        musicState.controller = controller;
        musicState.status = "Spotify controls playback availability and previews.";
        updateMusic();
      });
      controller.addListener("playback_update",event => {
        if (generation !== musicState.embedGeneration || musicState.controller !== controller) return;
        musicState.playing = !event.data.isPaused;
        musicState.progress = event.data.duration ? Math.min(1,event.data.position / event.data.duration) : 0;
        updateMusic();
      });
    });
  }).catch(fallback);
}

function selectMusic(index,play = false) {
  const item = musicState.queue[index];
  if (!item) return;
  musicAudio.pause();
  if (play && item.kind === "spotify" && fullSpotify.device) fullSpotify.source = fullSpotify.title = "";
  else pauseFullSpotify();
  musicState.index = index;
  musicState.playing = false;
  musicState.progress = 0;
  musicState.deck = true;
  musicState.panel = item.kind === "spotify" && !fullSpotify.device;
  if (item.kind === "spotify") {
    if (fullSpotify.device) {
      unloadSpotify();
      musicState.status = "Press Play to stream with Spotify Premium.";
    } else {
      musicState.status = "Loading the Spotify preview…";
      mountSpotify(item);
    }
  } else {
    unloadSpotify();
    musicAudio.src = item.url;
    musicState.status = "Local audio ready.";
  }
  updateMusic();
  if (play) toggleMusic();
}

function queueMusic(item) {
  const existing = musicState.queue.findIndex(entry => entry.url === item.url);
  if (existing >= 0) {
    if (existing !== musicState.index) selectMusic(existing);
    else { musicState.deck = true; musicState.panel = item.kind === "spotify"; updateMusic(); }
    return;
  }
  musicState.queue.push(item);
  selectMusic(musicState.queue.length - 1);
}

async function toggleMusic() {
  const item = selectedMusic();
  if (!item) return;
  if (item.kind === "spotify") {
    if (fullSpotify.device) { await toggleFullSpotify(item); return; }
    if (musicState.controller) musicState.controller.togglePlay();
    else { musicState.panel = true; updateMusic(); }
    return;
  }
  try {
    if (musicAudio.paused) await musicAudio.play();
    else musicAudio.pause();
  } catch {
    musicState.status = "This file could not be played. Try another audio format.";
    updateMusic();
  }
}

async function stepMusic(direction) {
  if (spotifyCollectionActive()) {
    try {
      if (direction > 0) await fullSpotify.player.nextTrack();
      else await fullSpotify.player.previousTrack();
    } catch { musicState.status = "Spotify couldn’t skip to another track."; updateMusic(); }
    return;
  }
  selectMusic(musicState.index + direction,true);
}

function startSpotifySdk() {
  if (fullSpotify.player) return;
  const setup = () => {
    const player = new window.Spotify.Player({
      name:"AFTERHOURS",volume:.65,getOAuthToken:callback => callback(musicState.token || ""),
    });
    fullSpotify.player = player;
    player.addListener("ready",({device_id}) => {
      fullSpotify.device = device_id;
      musicState.status = "Spotify Premium player ready. Choose a track, album, or playlist and press Play.";
      updateMusic();
    });
    player.addListener("not_ready",() => { fullSpotify.device = ""; pauseFullSpotify(); updateMusic(); });
    player.addListener("player_state_changed",state => {
      if (!state || fullSpotify.source !== selectedMusic()?.url) return;
      fullSpotify.title = state.track_window.current_track?.name || "";
      musicState.playing = !state.paused;
      musicState.progress = state.duration ? Math.min(1,state.position / state.duration) : 0;
      updateMusic();
    });
    const fail = () => {
      fullSpotify.device = "";
      pauseFullSpotify();
      musicState.status = "Full Spotify playback isn’t available. The embedded preview is still available.";
      if (selectedMusic()?.kind === "spotify" && !$("#spotify-frame-host").childElementCount) mountSpotify(selectedMusic());
      updateMusic();
    };
    for (const event of ["initialization_error","authentication_error","account_error","playback_error"]) player.addListener(event,fail);
    player.connect().then(connected => { if (!connected) fail(); }).catch(fail);
  };
  if (window.Spotify?.Player) setup();
  else {
    const script = create("script");
    window.onSpotifyWebPlaybackSDKReady = setup;
    script.src = "https://sdk.scdn.co/spotify-player.js";
    script.onerror = () => {
      musicState.status = "Spotify Premium player could not load. Shared links can still use the preview.";
      updateMusic();
    };
    document.head.append(script);
  }
}

async function toggleFullSpotify(item) {
  try {
    await fullSpotify.player.activateElement();
    if (fullSpotify.source === item.url) {
      await fullSpotify.player.togglePlay();
      return;
    }
    const uri = "spotify:" + item.type + ":" + item.id;
    fullSpotify.source = item.url;
    const response = await fetch("https://api.spotify.com/v1/me/player/play?device_id=" + encodeURIComponent(fullSpotify.device),{
      method:"PUT",
      headers:{Authorization:"Bearer " + musicState.token,"Content-Type":"application/json"},
      body:JSON.stringify(item.type === "track" ? {uris:[uri]} : {context_uri:uri}),
    });
    if (!response.ok) throw Error();
    unloadSpotify();
    musicState.panel = false;
    musicState.status = "Playing through Spotify Premium.";
    updateMusic();
  } catch {
    fullSpotify.source = fullSpotify.title = "";
    musicState.status = "Spotify didn’t start playback. Check the connected account or open the Spotify preview.";
    updateMusic();
  }
}

const spotifyFlow = "spotify-flow";
const spotifyRedirect = () => new URL(location.pathname,location.origin).href;
function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
}

async function authorizeSpotify() {
  const clientId = ownerProfile.spotify?.clientId;
  if (!clientId || !crypto.subtle) return;
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
  const state = base64url(crypto.getRandomValues(new Uint8Array(24)));
  const challenge = base64url(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))));
  if (!saveState(spotifyFlow,{state,verifier},sessionStorage)) {
    musicState.status = "Spotify sign-in requires session storage.";
    updateMusic();
    return;
  }
  const endpoint = new URL("https://accounts.spotify.com/authorize");
  endpoint.search = new URLSearchParams({
    response_type:"code",client_id:clientId,redirect_uri:spotifyRedirect(),state,
    scope:"playlist-read-private playlist-read-collaborative streaming user-read-private user-read-email user-modify-playback-state",
    code_challenge_method:"S256",code_challenge:challenge,
  });
  location.assign(endpoint);
}

async function finishSpotifyAuthorization() {
  const params = new URLSearchParams(location.search);
  const flow = readState(spotifyFlow,null,sessionStorage);
  const clientId = ownerProfile.spotify?.clientId;
  if (!clientId || !flow || !params.has("code") && !params.has("error")) return;
  saveState(spotifyFlow,null,sessionStorage);
  const clean = new URL(location.href);
  for (const key of ["code","error","state"]) clean.searchParams.delete(key);
  history.replaceState(null,"",clean);
  musicState.consent = true;
  musicState.deck = true;
  openApp("music",$("#companion"));
  try {
    if (params.get("state") !== flow.state || !params.get("code")) throw Error();
    const response = await fetch("https://accounts.spotify.com/api/token",{
      method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({
        client_id:clientId,code:params.get("code"),redirect_uri:spotifyRedirect(),
        grant_type:"authorization_code",code_verifier:flow.verifier,
      }),
    });
    if (!response.ok) throw Error();
    const data = await response.json();
    if (!data.access_token) throw Error();
    musicState.token = data.access_token;
    musicState.status = "Spotify connected. Search for tracks or load your playlists.";
    startSpotifySdk();
  } catch { musicState.status = "Spotify sign-in didn’t complete. You can try again or use a share link."; }
  renderMusic(windows.get("music")?.content);
  updateMusic();
}

async function spotifyRequest(path) {
  const response = await fetch("https://api.spotify.com/v1" + path,{
    headers:{Authorization:"Bearer " + musicState.token},
  });
  if (response.status === 401) {
    musicState.token = null;
    throw Error("Spotify sign-in expired. Reopen Music to reconnect.");
  }
  if (response.status === 429) throw Error("Spotify is rate-limiting requests. Try again shortly.");
  if (!response.ok) throw Error("Spotify couldn’t complete this request for the connected account.");
  return response.json();
}

function renderMusic(root) {
  if (!root) return;
  root.replaceChildren();
  intro(root,"Music","Play Spotify share links in the browser, or choose audio files from your device.");
  const spotify = entry(root,"Connect to Spotify?","Enable Spotify’s embedded player. Playback and sign-in prompts are handled by Spotify.");
  const consent = button("Enable Spotify player",() => { enableSpotify(); renderMusic(root); },"primary");
  const spotifyControls = create("div");
  const info = create("p","Paste a track, album, or playlist share link. For an embedded preview, use the Spotify player’s collection controls. With Premium connected, the toolbar can skip tracks.");
  const urlForm = create("form");
  const urlLabel = create("label","Spotify share link");
  const url = create("input"); url.type = "text"; url.required = true; url.placeholder = "https://open.spotify.com/…";
  urlLabel.append(url);
  const add = button("Add to queue",null,"secondary"); add.type = "submit";
  urlForm.append(urlLabel,add);
  urlForm.addEventListener("submit",event => {
    event.preventDefault();
    const item = spotifyItem(url.value);
    if (!item) { musicState.status = "Use an open.spotify.com track, album, or playlist link."; updateMusic(); return; }
    queueMusic(item); url.value = "";
  });
  const searchForm = create("form");
  const searchLabel = create("label","Find a song");
  const search = create("input"); search.type = "search"; search.required = true; search.placeholder = "Song or artist";
  searchLabel.append(search);
  const searchButton = button(musicState.token ? "Search Spotify" : "Find on Spotify ↗",null,"secondary"); searchButton.type = "submit";
  searchForm.append(searchLabel,searchButton);
  const results = create("div",null,"music-results");
  function showResults(items, heading) {
    results.replaceChildren(create("h3",heading));
    const entries = (items || []).map(item => spotifyItem(item?.uri,item?.name)).filter(Boolean);
    if (!entries.length) results.append(create("p","No results found."));
    entries.forEach(item => results.append(button(item.label,() => queueMusic(item),"secondary")));
  }
  searchForm.addEventListener("submit",async event => {
    event.preventDefault();
    if (!search.value.trim()) return;
    if (!musicState.token) {
      window.open("https://open.spotify.com/search/" + encodeURIComponent(search.value.trim()),"_blank","noopener,noreferrer");
      musicState.status = "Copy a result’s Spotify share link to add it here."; updateMusic(); return;
    }
    searchButton.disabled = true;
    try {
      const query = new URLSearchParams({q:search.value.trim(),type:"track",limit:"8"});
      showResults((await spotifyRequest("/search?" + query)).tracks?.items,"Track results");
    } catch (error) { musicState.status = error.message; updateMusic(); }
    finally { searchButton.disabled = false; }
  });
  spotifyControls.append(info,urlForm,searchForm);
  if (musicState.token) spotifyControls.append(button("My Spotify playlists",async event => {
    const trigger = event.currentTarget; trigger.disabled = true;
    try { showResults((await spotifyRequest("/me/playlists?limit=20")).items,"Your playlists"); }
    catch (error) { musicState.status = error.message; updateMusic(); }
    finally { trigger.disabled = false; }
  },"secondary"));
  if (ownerProfile.spotify?.clientId) {
    spotifyControls.append(button(musicState.token ? "Reconnect Spotify" : "Connect Spotify account",authorizeSpotify,"secondary"));
  } else {
    spotifyControls.append(create("p","Spotify shared links use Spotify’s preview player. Full playback, album track skipping, library browsing, and in-app search require a configured Spotify app and a connected Premium account."));
  }
  spotifyControls.append(results);
  spotify.append(consent,spotifyControls);

  const local = entry(root,"Local audio","Choose a folder to queue its audio tracks in filename order, or select multiple files. Your files stay on your device.");
  const folderLabel = create("label","Choose audio folder");
  const folder = create("input"); folder.type = "file"; folder.setAttribute("webkitdirectory","");
  folderLabel.append(folder);
  local.append(folderLabel);
  const localLabel = create("label","Choose audio files");
  const localFiles = create("input"); localFiles.type = "file"; localFiles.accept = "audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.opus"; localFiles.multiple = true;
  localLabel.append(localFiles); local.append(localLabel);
  function addLocalAudio(input,fromFolder) {
    const tracks = [...input.files].filter(file => (!fromFolder || file.webkitRelativePath.split("/").length === 2) &&
      (file.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac|aac|opus|oga|aif|aiff|weba)$/i.test(file.name)));
    tracks.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
    input.value = "";
    if (!tracks.length) { musicState.deck = true; musicState.status = "No audio files found in that selection."; updateMusic(); return; }
    const items = tracks.map(file => ({kind:"local",url:URL.createObjectURL(file),label:file.name}));
    const index = musicState.queue.length;
    musicState.queue.push(...items);
    selectMusic(index);
  }
  localFiles.addEventListener("change",() => addLocalAudio(localFiles,false));
  folder.addEventListener("change",() => addLocalAudio(folder,true));
  const queue = entry(root,"Playback queue");
  const list = create("ol",null,"music-queue");
  const status = create("p"); status.setAttribute("role","status");
  queue.append(list,status,button("Show playback toolbar",() => { musicState.deck = true; updateMusic(); },"secondary"),button("Clear queue",() => {
    pauseFullSpotify(); musicAudio.pause(); musicAudio.removeAttribute("src"); musicAudio.load();
    musicState.queue.filter(item => item.kind === "local").forEach(item => URL.revokeObjectURL(item.url));
    musicState.queue = []; musicState.index = -1; musicState.playing = false; musicState.panel = false; musicState.progress = 0;
    musicState.status = "Queue cleared."; unloadSpotify(); updateMusic();
  },"secondary"));

  let previousQueue, previousIndex;
  musicState.render = () => {
    if (!root.isConnected) return;
    consent.hidden = musicState.consent;
    spotifyControls.hidden = !musicState.consent;
    if (status.textContent !== musicState.status) status.textContent = musicState.status;
    if (previousQueue === musicState.queue.length && previousIndex === musicState.index) return;
    previousQueue = musicState.queue.length; previousIndex = musicState.index;
    list.replaceChildren();
    musicState.queue.forEach((item,index) => {
      const row = create("li");
      const itemButton = button(item.label,() => selectMusic(index),"text-button");
      itemButton.setAttribute("aria-pressed",String(index === musicState.index));
      row.append(itemButton); list.append(row);
    });
    if (!list.childElementCount) list.append(create("li","Add a Spotify link or local audio file."));
  };
  updateMusic();
}

function initMusic() {
  $("#music-prev").onclick = () => stepMusic(-1);
  $("#music-next").onclick = () => stepMusic(1);
  $("#music-play").onclick = toggleMusic;
  $("#music-hide").onclick = () => { musicState.deck = false; musicState.panel = false; updateMusic(); };
  $("#music-panel-toggle").onclick = () => {
    if (fullSpotify.source) {
      musicState.status = "Spotify Premium is playing through the toolbar.";
      openApp("music",$("#music-panel-toggle"));
    } else {
      const item = selectedMusic();
      if (item?.kind === "spotify" && !$("#spotify-frame-host").childElementCount) mountSpotify(item);
      musicState.panel = !musicState.panel;
    }
    updateMusic();
  };
  $("#spotify-panel-close").onclick = () => { musicState.panel = false; updateMusic(); };
  for (const type of ["play","pause","ended","timeupdate"]) musicAudio.addEventListener(type,() => {
    if (selectedMusic()?.kind === "local") {
      if (type === "ended" && musicState.queue[musicState.index + 1]?.kind === "local") {
        selectMusic(musicState.index + 1,true);
        return;
      }
      musicState.playing = !musicAudio.paused;
      musicState.progress = musicAudio.duration ? musicAudio.currentTime / musicAudio.duration : 0;
      updateMusic();
    }
  });
  finishSpotifyAuthorization();
}
