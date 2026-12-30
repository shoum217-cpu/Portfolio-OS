"use strict";

let assistantProject = null;
let assistantLauncher = null;

const assistantDestinations = [
  ["cases","Case Files",["case files","case file","case studies","case study","finder"]],
  ["founder","About Me",["founder txt","founder","bio","welcome","about","about shoumil","about me","profile","home","desktop"]],
  ["projects","Projects",["projects","portfolio","project folder","work"]],
  ["journey","Journey",["journey","timeline","sdg club","club photos","certificates"]],
  ["systems","Systems",["systems","workflow","working method","tech workflow"]],
  ["socials","Socials",["socials","social media","social links"]],
  ["contact","Contact",["contact","get in touch","contact info"]],
  ["whiteboard","Whiteboard",["whiteboard","sticky notes","sticky note"]],
  ["music","Music",["music","spotify","player","media player"]],
  ["games","Games",["games","game","arcade","fall line","shooter"]],
];

const normalizeAssistantText = text => text.normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
  .toLowerCase().replace(/[^a-z0-9]+/g," ").trim();

function assistantApp(id,label,project) { return {id,label,project}; }
function assistantLink(label,url) { return {label,url}; }
function assistantReply(text,actions = [],opening = null) { return {text,actions,opening}; }
function projectName(project) { return project.name.split(" – ")[0]; }

function assistantMatcher(text,allowTypos = false) {
  const tokens = text.split(" ");
  return (...phrases) => phrases.some(phrase => {
    const terms = normalizeAssistantText(phrase).split(" ");
    return tokens.some((_,start) => start + terms.length <= tokens.length && terms.every((term,index) => {
      const token = tokens[start + index];
      return token === term || (allowTypos && closeAssistantWord(token,term));
    }));
  });
}

function closeAssistantWord(word,expected) {
  if (expected.length < 5 || Math.abs(word.length-expected.length) > 1) return false;
  if (word.length === expected.length) {
    const different = [...expected].map((letter,index) => letter === word[index] ? -1 : index).filter(index => index >= 0);
    if (different.length === 1) return true;
    if (different.length !== 2) return false;
    const [a,b] = different;
    return b === a + 1 && word[a] === expected[b] && word[b] === expected[a];
  }
  const [long,short] = word.length > expected.length ? [word,expected] : [expected,word];
  const first = [...short].findIndex((letter,index) => letter !== long[index]);
  return first < 0 || long.slice(first + 1) === short.slice(first);
}

const portfolioIntents = {
  repository:["repository","repo","source code","source files","github repo","where is the code","codebase"],
  release:["release","released","version","v1.0.0","download","installer","install","runs on windows","work on windows","available for windows"],
  website:["website","homepage","project site","landing page"],
  capabilities:["features","capabilities","what can it do","what can documind do","understand images","read screenshots","analyze images","analyze screenshots","streaming","cancel","setup wizard","model management","authentication","semantic search","retrieval","rag","embeddings","quizzes","flashcards","summaries","offline","without internet"],
  stack:["stack","technology","technologies","built with","made with","tech","tools","frameworks","language","languages","what did he use","what did you use","powered by","implemented in"],
  contribution:["contribution","contributions","contributed","contribute","responsible for","role","part in","his part","your part","what part","what did he do","what did you do","what did shoumil do","what he did","worked on","do on","build on","who did what","built by","what did he build","what he built","what did he work on","did he make","did he build","did he create","did shoumil build","did he own","did he develop","did shoumil make","which bits","own work"],
  status:["status","outcome","results","working","offline","without internet","air gapped","live demo","demo link","deployed","deployment","publicly available","ready to use","is it live","is this live","is it online","can i try","where can i try","how can i use","can i use","does it run"],
  media:["picture","pictures","screenshot","screenshots","gallery","photos","what it looks like","what does it look like","see what it looks like","what do they look like"],
  definition:["what is","what does","how does","what do","explain","describe","tell me","walk me through","overview","whats","what s","how it works"],
  resume:["resume","cv","curriculum vitae","download his cv"],
  contact:["email","gmail","phone","phone number","contact","reach","get hold of","get ahold of","get in touch","message him","message shoumil","how do i connect","how can i connect","say hello","call him"],
  socials:["socials","social media","social links","online profiles","social profiles","find him online"],
  opportunities:["internship","internships","hire","hiring","freelance","collaboration","collaborate","availability","available","opportunities","work with","open to work","join my team","looking for work"],
  club:["sdg club","sdg","student club","club","events head","events","leadership","agentops","cryptnite","certificate","certificates","club photos","organize","organise","volunteer","extracurricular","outside of coding"],
  education:["college","university","degree","education","study","studies","studying","school","graduation","graduate","graduating","finish college","finish his degree","finish your degree","degree done","manipal","class of","b tech","cse course","academic background"],
  skills:["skills","skill","stack","tech stack","technologies","languages","tools","frameworks","technical strengths","what can he do","what is he good at","what are you good at","what can you build","what do you work with"],
  projects:["projects","portfolio","case files","case studies","other projects","work samples","examples of his work","what has he built","what has shoumil built","what has shoumil made","what have you made","what have you built","anything he made","what did he make","what did shoumil make","what did he build","what does he build","things he built","showcase"],
  about:["who is shoumil","who s shoumil","whos shoumil","who is he","who s he","who are you","who made this website","whose portfolio","who runs this","who is behind","who s behind","person behind","introduce","about shoumil","about him","about yourself","about me","bio","tell me about shoumil","background"],
  interests:["hobby","hobbies","interests","curious","working style","approach","workflow","journey","timeline","learning","what does he enjoy","what is he learning","what are you learning","what does he like","how does he work","how do you work"],
};

function assistantNavigation(text,project,context) {
  const cleaned = text.replace(/^(?:(?:hey|please|can you|could you|would you|will you|i want to|i d like to|id like to|let me|just) )+/,"");
  if (/\b(?:don t|do not|never|without) (?:open|launch|show|load)\b/.test(cleaned)) return null;
  const command = cleaned.match(/^(open up|open|launch|load|start|go to|take me to|navigate to|jump to|switch to|pull up|bring up|show me|show|view|let s see|let s play)(?: |$)(.*)$/);
  if (!command) return null;
  const [,verb,target] = command;
  if (/^(?:how|why|when|where|who|what|whether|if)\b/.test(target)) return null;
  if (project && target === normalizeAssistantText(project.name)) return assistantApp("projects","Open " + projectName(project),project);
  if (assistantMatcher(target)(...portfolioIntents.repository,...portfolioIntents.resume,...portfolioIntents.stack,...portfolioIntents.status,...portfolioIntents.contribution,...portfolioIntents.media)) return null;
  if (project?.release && assistantMatcher(target)(...portfolioIntents.release,...portfolioIntents.website)) return null;

  const name = target.replace(/\b(?:the|my|me|a|an|please|now|for|about|section|page|app|window|folder|file|project|details|case study|case file)\b/g," ").replace(/\s+/g," ").trim();
  const direct = ["show me","show","view","let s see"].includes(verb);
  if (project && (!direct || assistantMatcher(name,true)(projectName(project),"docu mind","find it","lost and found") && name.split(" ").length <= 5)) {
    return assistantApp("projects","Open " + projectName(project),project);
  }
  if (context && /^(?:it|that|this|same)$/.test(name)) return assistantApp("projects","Open " + projectName(context),context);
  const match = assistantDestinations.find(([id,,aliases]) => isEnabled(id) && aliases.some(alias => {
    const normalized = normalizeAssistantText(alias);
    return assistantMatcher(target,true)(alias) && (!direct || name === normalized || assistantMatcher(name,true)(alias) && name.split(" ").length <= normalized.split(" ").length);
  }));
  return match ? assistantApp(match[0],"Open " + match[1]) : null;
}

const assistantGuides = [
  { id:"whiteboard", cues:["add a sticky","make a note","save a note","stickies","sticky note","whiteboard"], text:"Open Whiteboard, write a note, and choose Add sticky. Notes are saved in your browser." },
  { id:"music", cues:["play music","listen to music","spotify","audio file","music player"], text:"Open Music to queue a Spotify share link or an audio file from your device." },
  { id:"games", cues:["play a game","fall line","shoot","shooter","arcade"], text:"Open Games, click the turret to start, move your mouse to aim, and click to fire." },
];
const filler = new Set("a an and are as at about been can could did do does for had has have he her him his how i in is it its me my of on or our please she should tell than that the their them there they this to use using was were what when where which who why will with would you your shoumil mandal".split(" "));
function assistantWords(text) {
  return [...new Set(normalizeAssistantText(text).split(" ").filter(word => word.length > 2 && !filler.has(word)))];
}

function findPortfolioExcerpt(text,p) {
  const query = assistantWords(text);
  if (query.length < 2) return null;
  const entries = p.projects.flatMap(project => [project.problem,project.intervention,project.outcome].filter(Boolean)
    .map(excerpt=>({project,excerpt,words:assistantWords(excerpt)})));
  const shortlist = entries.map(entry=>({
    ...entry,
    score:query.filter(word=>entry.words.includes(word)).reduce((score,word)=>
      score + 1 / entries.filter(item=>item.words.includes(word)).length,0),
    matches:query.filter(word=>entry.words.includes(word)).length,
  })).filter(entry=>entry.matches >= Math.max(2,Math.ceil(query.length*.6))).sort((a,b)=>b.score-a.score);
  const [first,second] = shortlist;
  if (!first || second && second.project !== first.project && second.score >= first.score*.85) return null;
  return first;
}

let assistantTopic = null;

function answerPortfolioQuestion(question) {
  const text = normalizeAssistantText(question);
  const mentions = assistantMatcher(text);
  const fuzzy = assistantMatcher(text,true);
  const has = key => mentions(...portfolioIntents[key]);
  const p = ownerProfile;
  const previousTopic = assistantTopic;
  assistantTopic = null;
  const flagship = p.projects.find(item => item.featured);
  const project = p.projects.find(item => fuzzy(projectName(item)) ||
    (item.id === "findit" && fuzzy("find it","lost and found","campus lost and found")) ||
    (item.id === "documind" && fuzzy("docu mind","document assistant","study assistant","pdf assistant")) ||
    (item.id === "zero-latency" && fuzzy("trajectory prediction","nuscenes","traffic prediction"))) ||
    (mentions("flagship","main project","first featured project") ? flagship : null);
  const other = p.otherProjects.find(item => fuzzy(item.name));
  const contextual = mentions("it","its","this","that","its repo","the repo","the project","the team","his part","your part","he handle","what about the");
  const scoped = has("repository") || has("stack") || has("contribution") || has("status") || has("media") ||
    (assistantProject?.release && (has("release") || has("website") || has("capabilities")));
  const globalTopic = has("education") || has("contact") || has("club") || has("opportunities") || has("about") || has("interests") ||
    mentions("does he know","what languages","his skills","your skills","does shoumil know","what are his skills","is he familiar with");
  const context = project || (!other && !globalTopic && (contextual || scoped && !mentions("his skills","your skills","all projects","other projects","what languages")) ? assistantProject : null);
  const noAnswer = () => assistantReply("I don’t have that information in the portfolio. Ask me about Shoumil’s work, education, or SDG Club, or tell me an app to open.");
  if (mentions("age","birthday","date of birth","salary","home address","cgpa","gpa","grades","how many users","how many people use","how many downloads","revenue","adoption numbers","accuracy improvements")) return noAnswer();

  if (project) assistantProject = project;
  else if (!context && (globalTopic || has("projects"))) assistantProject = null;

  const opening = assistantNavigation(text,project,context);
  if (opening) {
    if (opening.id === "projects" && !opening.project) assistantProject = null;
    const label = opening.project ? projectName(opening.project) + " case file" : opening.label.slice(5);
    return assistantReply("Opening " + label + ".",[opening],opening);
  }
  if (has("resume")) {
    return assistantReply("Shoumil’s public résumé covers education, projects, leadership, and technical skills.",
      p.conversion.resumeUrl ? [assistantLink("Open résumé PDF ↗",p.conversion.resumeUrl)] : []);
  }
  if (context) {
    const name = projectName(context);
    const actions = [assistantApp("projects","Open " + name,context)];
    if (has("repository")) return assistantReply(context.repository ? "Here’s the GitHub repository for " + name + "." : "A repository link for " + name + " isn’t listed.",
      context.repository ? [assistantLink("Project repository ↗",context.repository)] : actions);
    if (context.release && has("release")) {
      return assistantReply(name + " · " + context.status + ". The Windows x64 installer is on the GitHub release page.",
        [assistantLink("Windows release ↗",context.release),...actions]);
    }
    if (context.url && has("website")) return assistantReply("Here’s the website for " + name + ".",[assistantLink("Visit website ↗",context.url),...actions]);
    if (has("contribution")) return assistantReply("Shoumil’s role: " + context.role + ".\n\n“" + context.intervention + "”",actions);
    if (context.release && has("capabilities") && !has("stack")) {
      return assistantReply("From Shoumil’s case file:\n“" + context.problem + "”\n\n“" + context.intervention + "”",actions);
    }
    if (has("status")) {
      if (context.url) actions.push(assistantLink("Visit website ↗",context.url));
      if (context.release) actions.push(assistantLink("Windows release ↗",context.release));
      return assistantReply(context.release ? name + " · " + context.status + "." : context.outcome || context.status,actions);
    }
    if (has("stack")) return assistantReply(name + " uses " + context.stack.join(", ") + ".",actions);
    if (has("media")) return assistantReply(context.gallery?.length ? "The " + name + " case file includes " + context.gallery.length + " screenshots." :
      "There aren’t any screenshots in the " + name + " case file yet.",actions);
    if (project || contextual && has("definition")) {
      return assistantReply((context.release ? name + " · " + context.status + ".\n\n" : "") + "“" + context.problem + "”",actions);
    }
  }
  if (other) {
    return assistantReply(other.description,other.repository ? [assistantLink("Project repository ↗",other.repository)] :
      [assistantApp("projects","Open Projects")]);
  }
  const social = p.socials.find(item => fuzzy(item.network));
  if (social) return assistantReply("Here’s Shoumil’s " + social.network + " profile.",[assistantLink(social.network + " ↗",social.url)]);
  if (has("contact") || fuzzy("email","contact")) {
    const wantsEmail = mentions("email","gmail"), wantsPhone = mentions("phone","phone number","call him");
    const details = [(!wantsPhone || wantsEmail) && p.conversion.email ? "Email: " + p.conversion.email : "",
      (!wantsEmail || wantsPhone) && p.conversion.phone ? "Phone: " + p.conversion.phone : ""].filter(Boolean);
    return assistantReply(details.join("\n") || "Shoumil’s contact details are in the Contact app.",[assistantApp("contact","Open Contact")]);
  }
  if (has("socials")) {
    return assistantReply("Shoumil’s listed profiles are " + p.socials.map(item => item.network).join(", ") + ".",[assistantApp("socials","Open Socials")]);
  }
  if (has("opportunities")) return assistantReply(p.conversion.opportunities,[assistantApp("contact","Open Contact")]);
  if (has("club")) {
    const club = p.journey.find(item => item.title.includes("SDG Club"));
    assistantTopic = "club";
    return assistantReply("From Shoumil’s Journey entry:\n“" + club.story + "”",[assistantApp("journey","Open Journey and photos")]);
  }
  if (has("education") || previousTopic === "education" && mentions("when","what year") && mentions("finish","done","complete")) {
    assistantTopic = "education";
    const e = p.identity.education;
    return assistantReply(p.identity.fullName + " studies " + e.degree.replace("B.Tech in ","") + " at " + e.institution +
      " (" + e.university + "). His expected graduation year is " + e.graduationYear + ".",[assistantApp("founder","Open About Me")]);
  }
  const skill = p.skillGroups.flatMap(group=>group.tools.map(tool=>({tool,group:group.label})))
    .find(({tool})=>normalizeAssistantText(tool).length > 1 && mentions(tool,tool.replace(/\.js$/i,"")));
  if (skill && mentions("know","knows","use","uses","used","familiar","work with","experience","skill","learned","learning")) {
    return assistantReply("Shoumil lists " + skill.tool + " under " + skill.group + " in his portfolio.",[assistantApp("founder","Open skills in About Me")]);
  }
  if (has("skills") || fuzzy("skills","technologies")) {
    return assistantReply(p.skillGroups.map(group => group.label + ": " + group.tools.join(", ") + ".").join("\n"),
      [assistantApp("founder","Open skills in About Me")]);
  }
  if (has("projects")) {
    return assistantReply(p.projects.map(item=>projectName(item) + " · " + item.status).join("\n"),[assistantApp("projects","Open Projects")]);
  }
  if (has("about")) {
    return assistantReply("Here’s how Shoumil introduces himself:\n“" + p.founderNote.split("\n\n").slice(0,2).join("\n\n") + "”",[assistantApp("founder","Open About Me")]);
  }
  if (has("interests")) {
    return assistantReply(p.systems.map(item=>item.title + ": “" + item.description + "”").join("\n\n"),[assistantApp("systems","Open Systems")]);
  }
  const guide = assistantGuides.find(item => mentions(...item.cues));
  if (guide) return assistantReply(guide.text,[assistantApp(guide.id,"Open " + appById[guide.id].name)]);
  const excerpt = findPortfolioExcerpt(text,p);
  if (excerpt) {
    assistantProject = excerpt.project;
    const name = projectName(excerpt.project);
    return assistantReply("From the " + name + " case file:\n“" + excerpt.excerpt + "”",[assistantApp("projects","Open " + name,excerpt.project)]);
  }
  if (/^(hi|hey|hello|hiya|yo)(?: there)?$/.test(text)) return assistantReply("Hey! Ask me about Shoumil’s work, education, or skills. I can also open a project or app for you.");
  if (mentions("assistant","help","website","afterhours","what can you","what do you do")) {
    return assistantReply("I can answer questions about Shoumil and his work, or open parts of AFTERHOURS. Try “What has Shoumil made?”, “Pull up DocuMind”, or “How can I reach him?”");
  }
  return noAnswer();
}


function openAssistant(launcher) {
  const panel = $("#assistant-panel");
  if (panel.hidden) assistantLauncher = launcher;
  panel.hidden = false;
  showCompanionPose("sitting");
  $("#companion").setAttribute("aria-expanded","true");
  $("#assistant-input").focus({preventScroll:true});
  const transcript = $(".assistant-transcript",panel);
  transcript.scrollTop = transcript.scrollHeight;
}

function closeAssistant(restoreFocus = true) {
  $("#assistant-panel").hidden = true;
  const companion = $("#companion");
  showCompanionPose("standing");
  companion.setAttribute("aria-expanded","false");
  if (!restoreFocus) return;
  const target = [assistantLauncher,companion,$("#start")].find(node => node?.getClientRects().length);
  target?.focus();
}

function initAssistant() {
  const root = $("#assistant-content");
  const transcript = create("div",null,"assistant-transcript");
  transcript.setAttribute("role","log");
  transcript.setAttribute("aria-label","Conversation");
  transcript.setAttribute("aria-live","polite");
  const form = create("form",null,"assistant-form");
  const input = create("input");
  input.id = "assistant-input";
  input.type = "text";
  input.maxLength = 280;
  input.required = true;
  input.placeholder = "Ask about Shoumil or open an app…";
  input.setAttribute("aria-label","Ask the portfolio assistant");
  const send = button("Send",null,"primary");
  send.type = "submit";
  form.append(input,send);
  root.append(transcript,form);
  let pending = false;
  $("#assistant-dismiss").addEventListener("click",() => closeAssistant());

  function openFromChat(action) {
    closeAssistant(false);
    openApp(action.id,$("#companion"),{project:action.project});
  }

  function appendMessage(speaker,message) {
    const row = create("div",null,"assistant-message");
    row.dataset.speaker = speaker;
    row.append(create("span",speaker === "user" ? "You" : "Assistant","assistant-speaker"),create("p",message.text));
    if (message.actions?.length) {
      const actions = create("div",null,"assistant-actions");
      message.actions.forEach(action => {
        if (action.id && isEnabled(action.id)) {
          actions.append(button(action.label,() => openFromChat(action),"secondary"));
        } else if (action.url) actions.append(link(action.label,action.url));
      });
      row.append(actions);
    }
    transcript.append(row);
  }
  appendMessage("assistant",assistantReply("Hi! I can answer questions using Shoumil’s portfolio and open apps or case files for you."));
  const suggestions = create("div",null,"assistant-suggestions");
  ["What has Shoumil built?","Open DocuMind","What are his skills?"].forEach(prompt => {
    suggestions.append(button(prompt,() => submit(prompt),"secondary"));
  });
  transcript.append(suggestions);

  function trimTranscript() {
    const rows = transcript.querySelectorAll(".assistant-message");
    if (rows.length > 49) Array.from(rows).slice(0,2).forEach(row => row.remove());
    transcript.scrollTop = transcript.scrollHeight;
  }

  function submit(value) {
    const text = value.trim();
    if (!text || pending) return;
    pending = true;
    send.disabled = true;
    suggestions.remove();
    appendMessage("user",{text});
    const typing = create("div",null,"assistant-thinking");
    typing.append(create("span","Assistant is thinking","sr-only"));
    const dots = create("span",null,"assistant-dots");
    dots.setAttribute("aria-hidden","true");
    dots.append(create("i"),create("i"),create("i"));
    typing.append(dots);
    transcript.append(typing);
    transcript.scrollTop = transcript.scrollHeight;
    input.value = "";
    input.focus({preventScroll:true});
    setTimeout(() => {
      const response = answerPortfolioQuestion(text);
      typing.remove();
      appendMessage("assistant",response);
      pending = false;
      send.disabled = false;
      trimTranscript();
      if (response.opening && !$("#assistant-panel").hidden) openFromChat(response.opening);
    },2000);
  }
  form.addEventListener("submit",event => { event.preventDefault(); submit(input.value); });
}
