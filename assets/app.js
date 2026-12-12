(() => {
const episodes = window.EPISODES || [];
const $ = s => document.querySelector(s);
const content = $("#content"), showSelect = $("#showSelect"), seasonSelect = $("#seasonSelect"), select = $("#episodeSelect"), searchBox = $("#globalSearch");
const STORE = "friendsEnglishStudy.v1";
let state = loadState(), view = "overview", currentCard = null, reveal = false;
function loadState() { try { return JSON.parse(localStorage.getItem(STORE)) || { known: {}, difficult: {}, checklist: {} } } catch (e) { return { known: {}, difficult: {}, checklist: {} } } }
function save() { localStorage.setItem(STORE, JSON.stringify(state)) }
function key(e, term) { return e.id + "::" + term }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])) }
function epCode(e) { return `S${String(e.season).padStart(2, "0")}E${String(e.episode).padStart(2, "0")}` }
function allWords() { return episodes.flatMap(e => (e.vocabulary || []).map(v => ({ episode: e, term: v[0], meaning: v[1], example: v[2] }))) }
function allExpressions() { return episodes.flatMap(e => (e.expressions || []).map(x => ({ episode: e, term: x[0], meaning: x[1], note: x[2], example: x[3] }))) }
function filteredEpisodes() { return episodes.filter(e => (showSelect.value === "all" || e.series === showSelect.value) && (seasonSelect.value === "all" || String(e.season) === seasonSelect.value) && (select.value === "all" || e.id === select.value)) }
function activeEpisode() { return filteredEpisodes()[0] || episodes[0] }
function counts() { let words = allWords(); return { total: words.length, known: words.filter(w => state.known[key(w.episode, w.term)]).length, difficult: words.filter(w => state.difficult[key(w.episode, w.term)]).length, remaining: words.filter(w => !state.known[key(w.episode, w.term)]).length } }
function setView(v) { view = v; document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("active", b.dataset.view === v)); render() }
function sourceLabel(e) { return `<span class="source-pill">${esc(e.series || "Show")} <b>· ${epCode(e)}</b></span>` }
function itemActions(e, term) { let k = key(e, term); return `<div class="item-actions"><button class="mini-btn ${state.known[k] ? "selected" : ""}" data-action="known" data-key="${esc(k)}">${state.known[k] ? "✓ Learned" : "Mark learned"}</button><button class="mini-btn ${state.difficult[k] ? "selected-warn" : ""}" data-action="difficult" data-key="${esc(k)}">${state.difficult[k] ? "★ Practise again" : "Add to practice"}</button></div>` }
function statCards() { let c = counts(), pct = c.total ? Math.round(c.known / c.total * 100) : 0; return `<div class="stats"><div class="stat-card"><div class="stat-icon lavender">▤</div><div><strong>${c.total}</strong><span>Vocabulary items</span></div></div><div class="stat-card"><div class="stat-icon mint">✓</div><div><strong>${c.known}</strong><span>Learned</span></div></div><div class="stat-card"><div class="stat-icon peach">↻</div><div><strong>${c.remaining}</strong><span>Still to practise</span></div></div><div class="stat-card"><div class="stat-icon blue">★</div><div><strong>${c.difficult}</strong><span>Needs extra attention</span></div></div></div><div class="overall-progress"><div class="progress-heading"><span>Overall vocabulary progress</span><b>${pct}%</b></div><div class="progress"><span style="width:${pct}%"></span></div></div>` }
function vocabItem(w) { let k = key(w.episode, w.term); return `<article class="vocab-card"><div class="vocab-card-top"><span class="word-index">${esc(w.term.slice(0, 1).toUpperCase())}</span><div class="vocab-heading"><div class="term">${esc(w.term)}</div><div class="meaning">${esc(w.meaning)}</div></div><div class="vocab-status">${state.known[k] ? '<span class="status-known">Learned</span>' : state.difficult[k] ? '<span class="status-difficult">Practise</span>' : ''}</div></div><div class="example-label">EXAMPLE</div><p class="example">${esc(w.example)}</p><div class="vocab-card-bottom">${sourceLabel(w.episode)}${itemActions(w.episode, w.term)}</div></article>` }
function expressionItem(x) { return `<article class="expression-card"><div class="expression-top"><div class="term">${esc(x.term)}</div>${sourceLabel(x.episode)}</div><div class="meaning">${esc(x.meaning)}</div><p>${esc(x.note)}</p><div class="try-it"><b>USE IT</b><span>${esc(x.example)}</span></div></article>` }
function overview() {
    const visibleEpisodes = filteredEpisodes(); let groups = [...new Set(visibleEpisodes.map(e => e.series || "Other"))]; let c = counts(); let next = visibleEpisodes.find(e => !e.studyPlan?.every((_, i) => state.checklist[e.id + "::" + i])) || visibleEpisodes[0] || episodes[0]; let seriesCards = groups.map(show => { let list = visibleEpisodes.filter(e => (e.series || "Other") === show); let n = list.reduce((sum, e) => sum + (e.vocabulary || []).length, 0); return `<div class="show-heading"><div><div class="eyebrow">YOUR SHOW LIBRARY</div><h2>${esc(show)}</h2><p>${list.length} episode${list.length === 1 ? "" : "s"} · ${n} vocabulary items</p></div><span class="show-initial">${esc(show.slice(0, 1).toUpperCase())}</span></div><div class="episode-grid">${list.map(e => { let total = (e.vocabulary || []).length, learned = (e.vocabulary || []).filter(v => state.known[key(e, v[0])]).length; return `<article class="episode-card"><div class="episode-card-top"><span class="episode-code">${epCode(e)}</span><span class="level-tag">${esc(e.level || "Study")}</span></div><h3>${esc(e.title)}</h3>${e.alternateTitle ? `<p class="alt-title">${esc(e.alternateTitle)}</p>` : ""}<p class="episode-summary">${esc(e.summary)}</p><div class="episode-progress"><div><span>${learned} / ${total} words learned</span><b>${total ? Math.round(learned / total * 100) : 0}%</b></div><div class="progress"><span style="width:${total ? learned / total * 100 : 0}%"></span></div></div><button class="btn primary full" data-open-episode="${esc(e.id)}">Open this lesson <span>→</span></button></article>` }).join("")}</div>` }).join("");
    return `<section class="welcome-banner"><div class="welcome-copy"><div class="eyebrow light">YOUR PERSONAL ENGLISH NOTEBOOK</div><h2>Learn English through the shows you love.</h2><p>Build listening, vocabulary and speaking skills with practical expressions you can use in everyday life and at work.</p><div class="welcome-actions"><button class="btn white-btn" data-goto="review">Start vocabulary review <span>→</span></button><button class="text-btn" data-goto="vocabulary">Explore vocabulary</button></div></div><div class="welcome-art"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-note note-one">Hello!</div><div class="art-note note-two">How's it going?</div><div class="art-book"><div class="book-spine"></div><b>EN</b><span>everyday<br>English</span></div></div></section>${statCards()}<div class="section-head"><div><div class="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Your learning library</h2><p>Choose a show and continue with an episode.</p></div></div>${seriesCards || '<div class="empty">No episodes match these filters.</div>'}<div class="home-bottom-grid"><div class="home-feature"><div class="feature-icon">✦</div><div><div class="eyebrow">SUGGESTED NEXT STEP</div><h3>${esc(next?.series || "Your library")} · ${next ? epCode(next) : ""}</h3><p>${next ? `Continue with <b>${esc(next.title)}</b>. Review a few words, practise useful expressions, then speak for one minute.` : "Choose an episode to begin."}</p>${next ? `<button class="link-btn" data-open-episode="${esc(next.id)}">Continue learning →</button>` : ""}</div></div><div class="home-feature soft"><div class="feature-icon">☷</div><div><div class="eyebrow">A SIMPLE ROUTINE</div><h3>15 minutes a day</h3><p>5 min vocabulary · 5 min listening · 5 min speaking. Keep it practical and consistent.</p><button class="link-btn" data-goto="practice">Open practice area →</button></div></div></div>`
}
function vocabulary() { let q = searchBox.value.trim().toLowerCase(), ids = new Set(filteredEpisodes().map(e => e.id)); let words = allWords().filter(w => ids.has(w.episode.id) && (!q || [w.term, w.meaning, w.example, w.episode.title, w.episode.series, epCode(w.episode)].join(" ").toLowerCase().includes(q))); return `<div class="page-intro"><div class="eyebrow">BUILD YOUR WORD BANK</div><h2>Vocabulary library</h2><p>Learn words in context. Each card shows its meaning, a practical example and exactly where it came from.</p></div><div class="library-toolbar"><span>${words.length} vocabulary items</span><span class="muted">Filter by show, season and episode; search any word or phrase.</span></div><div class="vocab-grid">${words.length ? words.map(vocabItem).join("") : '<div class="empty">No matching vocabulary found. Try another filter or search.</div>'}</div>` }
function expressions() { let q = searchBox.value.trim().toLowerCase(), ids = new Set(filteredEpisodes().map(e => e.id)); let xs = allExpressions().filter(x => ids.has(x.episode.id) && (!q || [x.term, x.meaning, x.note, x.example, x.episode.title, x.episode.series, epCode(x.episode)].join(" ").toLowerCase().includes(q))); return `<div class="page-intro"><div class="eyebrow">SOUND MORE NATURAL</div><h2>Useful expressions</h2><p>Everyday phrases with explanations and examples you can adapt to your own conversations.</p></div><div class="library-toolbar"><span>${xs.length} expressions</span><span class="muted">Episode source is shown on every card</span></div><div class="expression-grid">${xs.length ? xs.map(expressionItem).join("") : '<div class="empty">No matching expressions found.</div>'}</div>` }
function review() { let ids = new Set(filteredEpisodes().map(e => e.id)); let pool = allWords().filter(w => ids.has(w.episode.id) && !state.known[key(w.episode, w.term)]); if (!currentCard || !pool.some(w => key(w.episode, w.term) === key(currentCard.episode, currentCard.term))) currentCard = pool[0] || null; if (!currentCard) return `<div class="page-intro"><div class="eyebrow">YOU'VE GOT THIS</div><h2>Vocabulary review</h2><p>All words in the current filter are marked as learned, or there are no matching lesson words yet.</p></div><div class="empty-card">Great work! Keep practising by using the words in your own sentences.</div>`; let w = currentCard, k = key(w.episode, w.term), c = counts(); return `<div class="page-intro"><div class="eyebrow">A LITTLE PRACTICE GOES A LONG WAY</div><h2>Vocabulary review</h2><p>Try to remember the meaning first. Reveal the answer, then decide whether you know the word.</p></div><div class="review-meta"><span>${pool.length} words to review in this filter</span><span>${c.known} of ${c.total} learned overall</span></div><div class="progress"><span style="width:${c.total ? c.known / c.total * 100 : 0}%"></span></div><div class="review-card"><div class="review-source">${esc(w.episode.series)} · ${epCode(w.episode)} · ${esc(w.episode.title)}</div><div class="review-term">${esc(w.term)}</div>${reveal ? `<div class="review-answer"><b>${esc(w.meaning)}</b><p>${esc(w.example)}</p></div>` : `<p class="review-hint">Can you explain this word in English or Chinese?</p>`}<div class="review-actions">${reveal ? `<button class="btn" data-action="difficult" data-key="${esc(k)}">Need more practice</button><button class="btn primary" data-action="known" data-key="${esc(k)}">I know this</button>` : `<button class="btn primary" data-action="reveal">Reveal answer</button>`}<button class="btn subtle-btn" data-action="next">Next word →</button></div></div>` }
// function practiceEpisode(e){let passage=e.passage||{},text=passage.text||"Practice passage is being prepared for this episode.",sentences=text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[text];let excerpt=e.episodeQuote?`<div class="episode-excerpt"><div class="eyebrow">A SHORT LINE FROM THE EPISODE</div><blockquote>“${esc(e.episodeQuote)}”</blockquote><a href="${esc(e.transcriptUrl||"https://www.friends-tv.org/transcripts.html")}" target="_blank" rel="noopener">Open the original transcript ↗</a><p class="muted">Brief quotation for context; use the transcript link to read the scene in full.</p></div>`:"";return `<article class="lesson-practice-card"><div class="practice-source">${sourceLabel(e)} <span>${esc(e.title)}</span></div><div class="practice-panel"><div class="eyebrow">${esc(passage.title||"Reading practice")}</div><p class="practice-text">${esc(text)}</p><div class="reading-steps"><div class="eyebrow">READING WORKOUT</div><ol><li><b>First read:</b> Read the whole passage slowly without stopping.</li><li><b>Second read:</b> Read sentence by sentence. Notice pauses at commas and full stops.</li><li><b>Third read:</b> Read again with a natural speaking rhythm. Try not to translate every word.</li></ol></div><details><summary>Show Chinese explanation</summary><p class="muted">${esc(passage.translation||"")}</p></details></div>${excerpt}<div class="reading-sentence-box"><div class="eyebrow">SENTENCE-BY-SENTENCE PRACTICE</div>${sentences.map((line,i)=>`<div class="reading-line"><span>${String(i+1).padStart(2,"0")}</span><p>${esc(line.trim())}</p></div>`).join("")}</div><div class="reading-exercise-grid"><div class="reading-exercise"><div class="eyebrow">CHECK YOUR UNDERSTANDING</div><p>In your own words, what is the main situation in this passage?</p><p>Which sentence gives the most important information?</p><p>Can you explain the passage without looking at it?</p></div><div class="reading-exercise"><div class="eyebrow">RETELL IT</div><p>Close the passage and retell the situation in 3–5 sentences.</p><p>Then add your own opinion or a similar experience.</p></div></div><div class="reading-focus"><div class="eyebrow">WORDS TO REUSE</div><div class="focus-words">${(e.vocabulary||[]).slice(0,5).map(v=>`<span>${esc(v[0])}</span>`).join("")}</div></div><div class="section-head"><div><div class="eyebrow">SPEAK OUT LOUD</div><h3>Speaking prompts</h3></div></div><div class="prompt-grid">${(e.speaking||[]).map((s,i)=>`<div class="prompt-card"><span>0${i+1}</span><p>${esc(s)}</p></div>`).join("")}</div></article>`}

function practiceEpisode(e) {
    let passage = e.passage || {};
    let text = passage.text || "Practice passage is being prepared for this episode.";
    let sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];

    let excerpt = e.episodeQuote
        ? `<div class="episode-excerpt">
            <div class="eyebrow">A SHORT LINE FROM THE EPISODE</div>
            <blockquote>“${esc(e.episodeQuote)}”</blockquote>
            <a href="${esc(e.transcriptUrl || "https://www.friends-tv.org/transcripts.html")}" target="_blank" rel="noopener">Open the original transcript ↗</a>
            <p class="muted">Brief quotation for context; use the transcript link to read the scene in full.</p>
        </div>`
        : "";

    let dialogue = e.dialogue || [];

    let dialogueSection = dialogue.length
        ? `<div class="section-head">
                <div>
                    <div class="eyebrow">LEARN THROUGH CONVERSATION</div>
                    <h3>Dialogue practice</h3>
                    <p>Notice how the characters express themselves in everyday conversations.</p>
                </div>
           </div>
           <div class="dialogue-list">
                ${dialogue.map((d, i) => `
                    <article class="dialogue-card">
                        <div class="dialogue-card-top">
                            <span class="dialogue-index">${String(i + 1).padStart(2, "0")}</span>
                            <b>${esc(d.speaker)}</b>
                        </div>
                        <blockquote class="dialogue-quote">“${esc(d.quote)}”</blockquote>
                        <div class="dialogue-meaning">${esc(d.meaning)}</div>
                        <div class="dialogue-focus">
                            <b>LANGUAGE FOCUS</b>
                            <span>${esc(d.focus)}</span>
                        </div>
                    </article>
                `).join("")}
           </div>`
        : `<div class="empty">Dialogue practice is being prepared for this episode.</div>`;

    return `<article class="lesson-practice-card">
        <div class="practice-source">${sourceLabel(e)} <span>${esc(e.title)}</span></div>

        ${dialogueSection}

        ${excerpt}

        <div class="practice-panel">
            <div class="eyebrow">${esc(passage.title || "Reading practice")}</div>
            <p class="practice-text">${esc(text)}</p>

            <div class="reading-steps">
                <div class="eyebrow">READING WORKOUT</div>
                <ol>
                    <li><b>First read:</b> Read the whole passage slowly without stopping.</li>
                    <li><b>Second read:</b> Read sentence by sentence. Notice pauses at commas and full stops.</li>
                    <li><b>Third read:</b> Read again with a natural speaking rhythm. Try not to translate every word.</li>
                </ol>
            </div>

            <details>
                <summary>Show Chinese explanation</summary>
                <p class="muted">${esc(passage.translation || "")}</p>
            </details>
        </div>

        <div class="reading-sentence-box">
            <div class="eyebrow">SENTENCE-BY-SENTENCE PRACTICE</div>
            ${sentences.map((line, i) => `
                <div class="reading-line">
                    <span>${String(i + 1).padStart(2, "0")}</span>
                    <p>${esc(line.trim())}</p>
                </div>
            `).join("")}
        </div>

        <div class="reading-exercise-grid">
            <div class="reading-exercise">
                <div class="eyebrow">CHECK YOUR UNDERSTANDING</div>
                <p>In your own words, what is the main situation in this passage?</p>
                <p>Which sentence gives the most important information?</p>
                <p>Can you explain the passage without looking at it?</p>
            </div>
            <div class="reading-exercise">
                <div class="eyebrow">RETELL IT</div>
                <p>Close the passage and retell the situation in 3–5 sentences.</p>
                <p>Then add your own opinion or a similar experience.</p>
            </div>
        </div>

        <div class="reading-focus">
            <div class="eyebrow">WORDS TO REUSE</div>
            <div class="focus-words">
                ${(e.vocabulary || []).slice(0, 5).map(v => `<span>${esc(v[0])}</span>`).join("")}
            </div>
        </div>

        <div class="section-head">
            <div>
                <div class="eyebrow">SPEAK OUT LOUD</div>
                <h3>Speaking prompts</h3>
            </div>
        </div>

        <div class="prompt-grid">
            ${(e.speaking || []).map((s, i) => `
                <div class="prompt-card">
                    <span>0${i + 1}</span>
                    <p>${esc(s)}</p>
                </div>
            `).join("")}
        </div>
    </article>`;
}

function practice() { let q = searchBox.value.trim().toLowerCase(); let list = filteredEpisodes().filter(e => !q || [e.title, e.summary, e.series, epCode(e), e.passage?.text, e.passage?.title].join(" ").toLowerCase().includes(q)); return `<div class="page-intro"><div class="eyebrow">READ · LISTEN · SPEAK</div><h2>Reading & speaking</h2><p>Read original practice passages inspired by each episode, work through them more than once, and retell the ideas in your own words.</p></div><div class="practice-count">Showing ${list.length} episode practice section${list.length === 1 ? "" : "s"} for the current filters.</div>${list.length ? list.map(practiceEpisode).join("") : '<div class="empty">No reading practice matches these filters or search.</div>'}` }
function workplace() { let q = searchBox.value.trim().toLowerCase(); let list = filteredEpisodes().filter(e => !q || [e.title, e.summary, e.series, epCode(e), (e.workplace || []).flat().join(" "), (e.patterns || []).flat().join(" ")].join(" ").toLowerCase().includes(q)); return `<div class="page-intro"><div class="eyebrow">MAKE IT USEFUL AT WORK</div><h2>Workplace English</h2><p>Turn the language from each episode into natural sentences for meetings, updates and everyday conversations with coworkers.</p></div><div class="practice-count">Showing workplace cards for ${list.length} episode${list.length === 1 ? "" : "s"}.</div>${list.map(e => `<section class="workplace-episode"><div class="workplace-episode-head">${sourceLabel(e)} <b>${esc(e.title)}</b></div><div class="workplace-grid">${(e.workplace || []).map(w => `<article class="work-card"><div class="eyebrow">${esc(w[0])}</div><div class="work-sentence">${esc(w[1])}</div><div class="meaning">${esc(w[2])}</div></article>`).join("")}</div><div class="section-head"><div><div class="eyebrow">REUSABLE LANGUAGE</div><h3>Sentence patterns</h3></div></div><div class="pattern-grid">${(e.patterns || []).map(p => `<article class="pattern-card"><b>${esc(p[0])}</b><span>${esc(p[1])}</span><p>${esc(p[2])}</p></article>`).join("")}</div></section>`).join("") || '<div class="empty">No workplace cards match these filters or search.</div>'}` }
function updateFilterOptions() { let oldShow = showSelect.value, oldSeason = seasonSelect.value, oldEp = select.value; let shows = [...new Set(episodes.map(e => e.series || "Show"))].sort(); showSelect.innerHTML = '<option value="all">All shows</option>' + shows.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join(""); showSelect.value = shows.includes(oldShow) ? oldShow : "all"; let byShow = episodes.filter(e => showSelect.value === "all" || e.series === showSelect.value); let seasons = [...new Set(byShow.map(e => String(e.season)))].sort((a, b) => Number(a) - Number(b)); seasonSelect.innerHTML = '<option value="all">All seasons</option>' + seasons.map(x => `<option value="${x}">Season ${x}</option>`).join(""); seasonSelect.value = seasons.includes(oldSeason) ? oldSeason : "all"; let bySeason = byShow.filter(e => seasonSelect.value === "all" || String(e.season) === seasonSelect.value); select.innerHTML = '<option value="all">All episodes</option>' + bySeason.sort((a, b) => a.season - b.season || a.episode - b.episode).map(e => `<option value="${esc(e.id)}">${epCode(e)} · ${esc(e.title)}</option>`).join(""); select.value = bySeason.some(e => e.id === oldEp) ? oldEp : "all" }
function render() { content.innerHTML = ({ overview, vocabulary, expressions, review, practice, workplace }[view] || overview)() }
function init() { updateFilterOptions(); document.querySelectorAll("#nav button").forEach(b => b.addEventListener("click", () => setView(b.dataset.view))); showSelect.addEventListener("change", () => { seasonSelect.value = "all"; select.value = "all"; updateFilterOptions(); currentCard = null; reveal = false; render() }); seasonSelect.addEventListener("change", () => { select.value = "all"; updateFilterOptions(); currentCard = null; reveal = false; render() }); select.addEventListener("change", () => { currentCard = null; reveal = false; render() }); searchBox.addEventListener("input", render); content.addEventListener("click", ev => { let b = ev.target.closest("[data-action],[data-goto],[data-open-episode]"); if (!b) return; if (b.dataset.goto) { setView(b.dataset.goto); return } if (b.dataset.openEpisode) { let e = episodes.find(x => x.id === b.dataset.openEpisode); if (e) { showSelect.value = e.series || "all"; seasonSelect.value = String(e.season); updateFilterOptions(); select.value = e.id; } currentCard = null; reveal = false; setView("practice"); return } let a = b.dataset.action, k = b.dataset.key; if (a === "reveal") { reveal = true; render() } else if (a === "next") { currentCard = null; reveal = false; render() } else if (a === "known") { state.known[k] = !state.known[k]; if (state.known[k]) delete state.difficult[k]; save(); if (view === "review") { currentCard = null; reveal = false } render() } else if (a === "difficult") { state.difficult[k] = !state.difficult[k]; save(); if (view === "review") { currentCard = null; reveal = false } render() } }); render() }
init();
})();
