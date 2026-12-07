// Mary's Storybook Mad Libs — Core Application Logic (Christmas 2026 Edition)
// Zero-build vanilla JS, strictly scoped to /mary/, compatible with untouched Code.gs proxy.

(function () {
    'use strict';

    // Deployed Google Apps Script proxy endpoint (untouched contract)
    const PROXY_URL = "https://script.google.com/macros/s/AKfycbx0RvsDNaDUlZMWMBTDsFsqtHZx0lsqh285z846FIaulNROk21WSUQbZha3SBhgOGFIpg/exec";

    // Storage keys & IndexedDB config
    const LS_PASSCODE_KEY = 'mary_passcode';
    const LS_SEEN_DEDICATION_KEY = 'mary_seen_dedication';
    const LS_DISMISS_INSTALL_KEY = 'mary_dismiss_install_tip';
    const LS_LEGACY_BOOKSHELF_KEY = 'mary_bookshelf';
    const DB_NAME = 'MaryKeepsakeBookshelf';
    const DB_VERSION = 1;
    const DB_STORE = 'books';

    // Application state
    let passcode = loadStoredPasscode();
    let currentStory = null;
    let currentInputIndex = 0;
    let filledInputs = {};
    let lastSuggestionIndex = {};
    let activeBook = null;
    let readerSlideIndex = 0;
    let pendingDeleteBookId = null;
    let isReillustrating = false;
    let openAfterDedication = false;
    let touchStartX = null;
    let touchStartY = null;
    let cachedBooks = [];
    let deferredInstallPrompt = null;
    let currentScreenId = 'screen-auth';
    let isHandlingPopState = false;
    let suppressNextPopState = false;
    let currentModalHistory = null;

    // -------------------------------------------------------------------------
    // Storage Helpers (Passcode + IndexedDB Keepsake Vault)
    // -------------------------------------------------------------------------

    function loadStoredPasscode() {
        try {
            return localStorage.getItem(LS_PASSCODE_KEY) || sessionStorage.getItem(LS_PASSCODE_KEY) || '';
        } catch (e) {
            return '';
        }
    }

    function persistPasscode(code) {
        passcode = code;
        try {
            localStorage.setItem(LS_PASSCODE_KEY, code);
        } catch (e) {
            // Private browsing fallback
        }
        try {
            sessionStorage.setItem(LS_PASSCODE_KEY, code);
        } catch (e) {
            // Ignore
        }
    }

    function openBookshelfDB() {
        return new Promise((resolve, reject) => {
            if (!('indexedDB' in window)) {
                reject(new Error('IndexedDB unavailable'));
                return;
            }
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(DB_STORE)) {
                    const store = db.createObjectStore(DB_STORE, { keyPath: 'id' });
                    store.createIndex('createdAt', 'createdAt', { unique: false });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
        });
    }

    async function saveBookToDB(book) {
        if (!book.createdAt) {
            book.createdAt = Date.now();
        }
        try {
            const db = await openBookshelfDB();
            await new Promise((resolve, reject) => {
                const tx = db.transaction(DB_STORE, 'readwrite');
                tx.objectStore(DB_STORE).put(book);
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error);
            });
            db.close();
        } catch (e) {
            console.warn('IndexedDB save fallback:', e);
            const idx = cachedBooks.findIndex(b => b.id === book.id);
            if (idx >= 0) cachedBooks[idx] = book;
            else cachedBooks.unshift(book);
            try {
                localStorage.setItem(LS_LEGACY_BOOKSHELF_KEY, JSON.stringify(cachedBooks.slice(0, 6)));
            } catch (err) {
                console.warn('LocalStorage fallback full:', err);
            }
        }
        await refreshBooksCache();
    }

    async function getAllBooksFromDB() {
        try {
            const db = await openBookshelfDB();
            const books = await new Promise((resolve, reject) => {
                const tx = db.transaction(DB_STORE, 'readonly');
                const req = tx.objectStore(DB_STORE).getAll();
                req.onsuccess = () => resolve(req.result || []);
                req.onerror = () => reject(req.error);
            });
            db.close();
            books.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            return books;
        } catch (e) {
            console.warn('IndexedDB read fallback:', e);
            try {
                const legacy = JSON.parse(localStorage.getItem(LS_LEGACY_BOOKSHELF_KEY) || '[]');
                return Array.isArray(legacy) ? legacy : [];
            } catch (err) {
                return cachedBooks;
            }
        }
    }

    async function getBookFromDB(bookId) {
        try {
            const db = await openBookshelfDB();
            const book = await new Promise((resolve, reject) => {
                const tx = db.transaction(DB_STORE, 'readonly');
                const req = tx.objectStore(DB_STORE).get(bookId);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => reject(req.error);
            });
            db.close();
            if (book) return book;
        } catch (e) {
            console.warn('IndexedDB get fallback:', e);
        }
        return cachedBooks.find(b => b.id === bookId) || null;
    }

    async function deleteBookFromDB(bookId) {
        try {
            const db = await openBookshelfDB();
            await new Promise((resolve, reject) => {
                const tx = db.transaction(DB_STORE, 'readwrite');
                tx.objectStore(DB_STORE).delete(bookId);
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error);
            });
            db.close();
        } catch (e) {
            console.warn('IndexedDB delete fallback:', e);
        }
        await refreshBooksCache();
    }

    async function migrateLegacyLocalStorage() {
        let raw = null;
        try {
            raw = localStorage.getItem(LS_LEGACY_BOOKSHELF_KEY);
        } catch (e) {
            return;
        }
        if (!raw) return;

        let legacyBooks = [];
        try {
            legacyBooks = JSON.parse(raw);
        } catch (e) {
            return;
        }
        if (!Array.isArray(legacyBooks) || legacyBooks.length === 0) return;

        try {
            const db = await openBookshelfDB();
            const existing = await new Promise((resolve, reject) => {
                const tx = db.transaction(DB_STORE, 'readonly');
                const req = tx.objectStore(DB_STORE).getAllKeys();
                req.onsuccess = () => resolve(new Set(req.result || []));
                req.onerror = () => reject(req.error);
            });

            const now = Date.now();
            await new Promise((resolve, reject) => {
                const tx = db.transaction(DB_STORE, 'readwrite');
                const store = tx.objectStore(DB_STORE);
                legacyBooks.forEach((b, idx) => {
                    if (b && b.id && !existing.has(b.id)) {
                        const storyMatch = (window.STORIES || []).find(s => s.title === b.title);
                        store.put({
                            ...b,
                            storyId: b.storyId || (storyMatch ? storyMatch.id : ''),
                            badge: b.badge || (storyMatch ? storyMatch.badge : 'Keepsake Edition'),
                            icon: b.icon || (storyMatch ? storyMatch.icon : '📖'),
                            createdAt: b.createdAt || (now - idx * 1000)
                        });
                    }
                });
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error);
            });
            db.close();
            localStorage.removeItem(LS_LEGACY_BOOKSHELF_KEY);
        } catch (e) {
            console.warn('Legacy migration deferred:', e);
        }
    }

    async function refreshBooksCache() {
        cachedBooks = await getAllBooksFromDB();
        updateBookshelfBadge();
        return cachedBooks;
    }

    function updateBookshelfBadge() {
        const badge = document.getElementById('bookshelf-count');
        if (!badge) return;
        const count = cachedBooks.length;
        if (count > 0) {
            badge.textContent = String(count);
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    // -------------------------------------------------------------------------
    // Smart Grammar (a/an), Escaping, Highlighting & Image Prompt Assembly
    // -------------------------------------------------------------------------

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatStaticProse(rawSegment) {
        // Safely escape HTML first, then convert lightweight *italic* pairs into <em>
        const escaped = escapeHtml(rawSegment);
        return escaped.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    }

    function hasLeadingDeterminer(phrase) {
        return /^(a|an|the|my|our|your|his|her|their|some|this|that|these|those|every|one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+/i.test(phrase.trim());
    }

    function pickArticle(phrase, capitalize) {
        const cleaned = String(phrase || '').trim();
        if (!cleaned || hasLeadingDeterminer(cleaned)) {
            return '';
        }
        const stripped = cleaned.replace(/^["'(\[\u201C\u2018]+/, '');
        let article = 'a';
        const consonantVowelPattern = /^(uni([^nmd]|$)|use|user|usu|eu|one($|-|\s)|once|ubiq|ukulele|utensil|uran)/i;
        const silentHPattern = /^(honest|hour|heir|honor|honour|herb)/i;

        if (silentHPattern.test(stripped)) {
            article = 'an';
        } else if (consonantVowelPattern.test(stripped)) {
            article = 'a';
        } else if (/^[aeiou]/i.test(stripped)) {
            article = 'an';
        }
        return capitalize ? (article.charAt(0).toUpperCase() + article.slice(1)) : article;
    }

    function interpolatePlainText(template, inputs) {
        return String(template).replace(/\{\{(a:|A:)?(\w+)\}\}/g, (match, articleFlag, key) => {
            const rawVal = (inputs && inputs[key] != null) ? String(inputs[key]).trim() : '';
            if (!rawVal) return match;
            if (!articleFlag) return rawVal;
            const cap = articleFlag === 'A:';
            const art = pickArticle(rawVal, cap);
            if (!art) {
                return cap ? rawVal.charAt(0).toUpperCase() + rawVal.slice(1) : rawVal;
            }
            return `${art} ${rawVal}`;
        });
    }

    function renderStoryProseHtml(template, inputs) {
        const regex = /\{\{(a:|A:)?(\w+)\}\}/g;
        let result = '';
        let lastIndex = 0;
        let match;

        while ((match = regex.exec(template)) !== null) {
            if (match.index > lastIndex) {
                result += formatStaticProse(template.slice(lastIndex, match.index));
            }
            const articleFlag = match[1] || '';
            const key = match[2];
            const rawVal = (inputs && inputs[key] != null) ? String(inputs[key]).trim() : '';

            if (!rawVal) {
                result += escapeHtml(match[0]);
            } else if (!articleFlag) {
                result += `<mark class="madlib-word">${escapeHtml(rawVal)}</mark>`;
            } else {
                const cap = articleFlag === 'A:';
                const art = pickArticle(rawVal, cap);
                if (!art) {
                    const displayVal = cap ? rawVal.charAt(0).toUpperCase() + rawVal.slice(1) : rawVal;
                    result += `<mark class="madlib-word">${escapeHtml(displayVal)}</mark>`;
                } else {
                    result += `${escapeHtml(art)} <mark class="madlib-word">${escapeHtml(rawVal)}</mark>`;
                }
            }
            lastIndex = regex.lastIndex;
        }

        if (lastIndex < template.length) {
            result += formatStaticProse(template.slice(lastIndex));
        }
        return result;
    }

    function sanitizeForImagePrompt(val) {
        return String(val || '')
            .replace(/[\r\n"']/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 90);
    }

    function buildImagePrompt(story, page, inputs) {
        const cleanInputs = {};
        Object.keys(inputs || {}).forEach((k) => {
            cleanInputs[k] = sanitizeForImagePrompt(inputs[k]);
        });
        const sceneText = interpolatePlainText(page.scene || page.prompt || '', cleanInputs);
        return `STRICT VISUAL MEDIUM & STYLE: ${story.artStyle}. SCENE: ${sceneText}. LIKENESS: Keep the people and dog clearly recognizable from their reference photos while fully transforming them into the exact visual medium, lighting, and color palette described above. COMPOSITION: Pure visual image with absolutely no text, no letters, no captions, no speech bubbles, and no watermarks.`;
    }

    // Expose pure helpers for automated verification tests if needed
    window.__MARY_UTILS__ = {
        pickArticle,
        interpolatePlainText,
        renderStoryProseHtml,
        buildImagePrompt,
        escapeHtml
    };

    // -------------------------------------------------------------------------
    // Image Compression (Canvas -> High-Quality 4:3 JPEG)
    // -------------------------------------------------------------------------

    function compressIllustration(dataUrl, maxWidth = 1200, quality = 0.86) {
        return new Promise((resolve) => {
            if (!dataUrl || dataUrl.startsWith('data:image/svg+xml')) {
                resolve(dataUrl);
                return;
            }
            const img = new Image();
            img.onload = () => {
                try {
                    const scale = img.width > maxWidth ? (maxWidth / img.width) : 1;
                    const width = Math.max(1, Math.round(img.width * scale));
                    const height = Math.max(1, Math.round(img.height * scale));
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#FAF7F2';
                    ctx.fillRect(0, 0, width, height);
                    ctx.drawImage(img, 0, 0, width, height);
                    const compressed = canvas.toDataURL('image/jpeg', quality);
                    resolve(compressed && compressed.length < dataUrl.length ? compressed : dataUrl);
                } catch (err) {
                    console.warn('Image compression skipped:', err);
                    resolve(dataUrl);
                }
            };
            img.onerror = () => resolve(dataUrl);
            img.src = dataUrl;
        });
    }

    function makePlaceholderSvg(label, sublabel) {
        const cleanLabel = escapeHtml(label || 'Illustration Preview');
        const cleanSub = escapeHtml(sublabel || 'Tap Re-illustrate to try generating again');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#F3EFE6"/><rect x="28" y="28" width="744" height="544" rx="18" fill="none" stroke="#D4AF37" stroke-opacity="0.45" stroke-width="2"/><text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="#1E3A2F" font-family="Georgia, serif" font-size="26">${cleanLabel}</text><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="#1E3A2F" fill-opacity="0.6" font-family="sans-serif" font-size="16">${cleanSub}</text></svg>`;
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }

    function safeImgSrc(src, fallbackLabel) {
        if (!src || typeof src !== 'string') {
            return makePlaceholderSvg(fallbackLabel);
        }
        // Repair legacy unencoded SVG placeholders that contained raw double quotes
        if (src.startsWith('data:image/svg+xml;utf8,<svg')) {
            return makePlaceholderSvg(fallbackLabel);
        }
        return src;
    }

    // -------------------------------------------------------------------------
    // Screen Navigation, Header & Status Banners
    // -------------------------------------------------------------------------

    const SCREENS = [
        'screen-auth',
        'screen-select',
        'screen-inputs',
        'screen-loading',
        'screen-reader',
        'screen-bookshelf'
    ];

    function showScreen(id) {
        currentScreenId = id;
        SCREENS.forEach((s) => {
            const el = document.getElementById(s);
            if (el) el.classList.add('hidden');
        });
        const target = document.getElementById(id);
        if (target) {
            target.classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
        updateHeaderVisibility(id !== 'screen-auth');
    }

    function pushAppState(state) {
        if (isHandlingPopState) return;
        try {
            window.history.pushState(state, '');
        } catch (e) {
            // Ignore on restricted origins
        }
    }

    function replaceAppState(state) {
        if (isHandlingPopState) return;
        try {
            window.history.replaceState(state, '');
        } catch (e) {
            // Ignore on restricted origins
        }
    }

    function pushModalHistory(modalName) {
        if (isHandlingPopState || currentModalHistory === modalName) return;
        currentModalHistory = modalName;
        pushAppState({ type: 'modal', modal: modalName });
    }

    function popModalHistory(modalName) {
        if (!isHandlingPopState && currentModalHistory === modalName) {
            currentModalHistory = null;
            suppressNextPopState = true;
            try {
                window.history.back();
            } catch (e) {
                suppressNextPopState = false;
            }
        } else if (currentModalHistory === modalName) {
            currentModalHistory = null;
        }
    }

    function updateHeaderVisibility(isUnlocked) {
        const actions = document.getElementById('header-actions');
        if (actions) {
            actions.classList.toggle('hidden', !isUnlocked);
            actions.classList.toggle('flex', isUnlocked);
        }
    }

    function updateOfflineBanner() {
        const banner = document.getElementById('offline-banner');
        if (!banner) return;
        banner.classList.toggle('hidden', navigator.onLine);
    }

    function renderInstallTip() {
        const tip = document.getElementById('install-tip-banner');
        if (!tip) return;
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        let dismissed = false;
        try {
            dismissed = localStorage.getItem(LS_DISMISS_INSTALL_KEY) === '1';
        } catch (e) {
            dismissed = false;
        }

        const canNativeInstall = Boolean(deferredInstallPrompt);
        if (isStandalone || dismissed || (!isMobile && !canNativeInstall)) {
            tip.classList.add('hidden');
            return;
        }

        const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
        const textEl = document.getElementById('install-tip-text');
        const btnEl = document.getElementById('install-app-btn');

        if (canNativeInstall) {
            if (textEl) {
                textEl.innerHTML = '<strong>Keep this on your Home Screen:</strong> Install Mary\'s Books as an app for one-tap access anytime.';
            }
            if (btnEl) btnEl.classList.remove('hidden');
        } else {
            if (textEl) {
                textEl.innerHTML = isIOS
                    ? '<strong>Keep this on your Home Screen:</strong> Tap the Safari <em>Share</em> button, then choose <em>Add to Home Screen</em>.'
                    : '<strong>Keep this on your Home Screen:</strong> Open your browser menu and tap <em>Install and create shortcut</em>.';
            }
            if (btnEl) btnEl.classList.add('hidden');
        }
        tip.classList.remove('hidden');
    }

    async function triggerInstallPrompt() {
        if (!deferredInstallPrompt) return;
        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        try {
            promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            if (choice && choice.outcome === 'accepted') {
                const tip = document.getElementById('install-tip-banner');
                if (tip) tip.classList.add('hidden');
                return;
            }
        } catch (e) {
            console.warn('Install prompt dismissed or unavailable:', e);
        }
        renderInstallTip();
    }

    function dismissInstallTip() {
        try {
            localStorage.setItem(LS_DISMISS_INSTALL_KEY, '1');
        } catch (e) {
            // Ignore
        }
        const tip = document.getElementById('install-tip-banner');
        if (tip) tip.classList.add('hidden');
    }

    // -------------------------------------------------------------------------
    // Authentication & Christmas Dedication Unboxing
    // -------------------------------------------------------------------------

    async function verifyPasscode() {
        const inputEl = document.getElementById('passcode-input');
        const input = (inputEl ? inputEl.value : '').trim();
        const errEl = document.getElementById('auth-error');
        const btn = document.getElementById('auth-submit-btn');

        if (!input) {
            if (inputEl) inputEl.focus();
            return;
        }
        btn.disabled = true;
        btn.innerText = "Unlocking...";
        errEl.classList.add('hidden');

        try {
            const res = await fetch(PROXY_URL, {
                method: 'POST',
                mode: 'cors',
                credentials: 'omit',
                redirect: 'follow',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ passcode: input, action: 'verify' })
            });
            const data = await res.json();
            if (data.ok) {
                persistPasscode(input);
                await refreshBooksCache();
                let seenDedication = false;
                try {
                    seenDedication = localStorage.getItem(LS_SEEN_DEDICATION_KEY) === '1';
                } catch (e) {
                    seenDedication = false;
                }
                showSelect({ replace: true });
                if (!seenDedication) {
                    openAfterDedication = true;
                    openDedicationDialog();
                }
            } else {
                errEl.innerText = data.error || "Incorrect passcode. Check your Christmas card!";
                errEl.classList.remove('hidden');
            }
        } catch (err) {
            console.error("Passcode verification error:", err);
            errEl.innerText = window.location.protocol === 'file:'
                ? "Connection blocked from local file:// view. Open via https://jcsosia.github.io/mary/ or a local server."
                : "Connection error. Please check your signal and try again.";
            errEl.classList.remove('hidden');
        } finally {
            btn.disabled = false;
            btn.innerText = "Unlock Magic";
        }
    }

    function openDedicationDialog() {
        const dialog = document.getElementById('dialog-dedication');
        if (!dialog) return;
        const alreadyOpen = dialog.open || dialog.hasAttribute('open');
        if (typeof dialog.showModal === 'function') {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute('open', '');
        }
        if (!alreadyOpen) pushModalHistory('dedication');
    }

    function closeDedicationDialog() {
        try {
            localStorage.setItem(LS_SEEN_DEDICATION_KEY, '1');
        } catch (e) {
            // Ignore
        }
        const dialog = document.getElementById('dialog-dedication');
        if (dialog) {
            if (typeof dialog.close === 'function' && dialog.open) {
                dialog.close();
            } else {
                dialog.removeAttribute('open');
            }
        }
        popModalHistory('dedication');
        if (openAfterDedication) {
            openAfterDedication = false;
            showSelect({ replace: true });
        }
    }

    // -------------------------------------------------------------------------
    // Story Library Screen
    // -------------------------------------------------------------------------

    function showSelect(opts = {}) {
        if (!passcode) {
            showScreen('screen-auth');
            return;
        }
        const wasSelect = currentScreenId === 'screen-select';
        showScreen('screen-select');
        if (!opts.skipHistory) {
            if (opts.replace || wasSelect) {
                replaceAppState({ type: 'screen', screen: 'screen-select' });
            } else {
                pushAppState({ type: 'screen', screen: 'screen-select' });
            }
        }
        renderInstallTip();

        const playedIds = new Set(cachedBooks.map(b => b.storyId).filter(Boolean));
        const playedTitles = new Set(cachedBooks.map(b => b.title).filter(Boolean));
        const list = document.getElementById('story-list');

        list.innerHTML = (window.STORIES || []).map((s) => {
            const isPlayed = playedIds.has(s.id) || playedTitles.has(s.title);
            return `
                <button type="button" onclick="startStory('${escapeHtml(s.id)}')"
                    class="w-full text-left bg-white p-5 rounded-2xl border border-forest/10 hover:border-gold/70 hover:shadow-md transition-all duration-200 flex items-start gap-4 page-card group">
                    <div class="w-11 h-11 rounded-xl bg-warmGray flex items-center justify-center text-xl shrink-0 border border-forest/5 group-hover:bg-gold/15 transition">
                        ${s.icon || '📖'}
                    </div>
                    <div class="flex-grow min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-1 min-w-0">
                            <span class="inline-block text-[10px] sm:text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-forest/8 text-forest/80 truncate min-w-0">
                                ${escapeHtml(s.badge || 'Storybook')}
                            </span>
                            ${isPlayed ? `<span class="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gold/20 text-forest whitespace-nowrap shrink-0">★ Played</span>` : ''}
                        </div>
                        <h3 class="font-serif font-bold text-forest text-base leading-snug group-hover:text-forest/90">
                            ${escapeHtml(s.title)}
                        </h3>
                        <p class="text-xs text-forest/65 mt-1 leading-relaxed">${escapeHtml(s.tagline || '')}</p>
                        <p class="text-[11px] text-forest/45 mt-2 font-medium">
                            ${s.pages.length} Illustrated Pages • ${s.inputs.length} Mad Lib Prompts
                        </p>
                    </div>
                    <span class="text-lg text-forest/35 group-hover:text-forest group-hover:translate-x-0.5 transition self-center shrink-0">→</span>
                </button>
            `;
        }).join('');
    }

    // -------------------------------------------------------------------------
    // Card-by-Card Zero-Spoiler Mad Lib Wizard
    // -------------------------------------------------------------------------

    function startStory(id) {
        currentStory = (window.STORIES || []).find(s => s.id === id);
        if (!currentStory) return;
        currentInputIndex = 0;
        filledInputs = {};
        lastSuggestionIndex = {};

        document.getElementById('wizard-story-title').innerText = currentStory.title;
        document.getElementById('wizard-story-badge').innerText = currentStory.badge || 'Storybook';
        showScreen('screen-inputs');
        pushAppState({ type: 'screen', screen: 'screen-inputs', storyId: currentStory.id, step: 0 });
        renderWizardCard('none');
    }

    function renderWizardCard(direction) {
        if (!currentStory) return;
        const inputs = currentStory.inputs;
        const inp = inputs[currentInputIndex];
        const total = inputs.length;
        const isLast = currentInputIndex === total - 1;

        document.getElementById('wizard-step-label').innerText = `Prompt ${currentInputIndex + 1} of ${total}`;

        // Progress dots
        const dotsEl = document.getElementById('wizard-dots');
        dotsEl.innerHTML = inputs.map((item, idx) => {
            const isCurrent = idx === currentInputIndex;
            const isFilled = Boolean((filledInputs[item.key] || '').trim());
            const classes = isCurrent
                ? 'w-6 bg-forest'
                : isFilled
                    ? 'w-2 bg-gold'
                    : 'w-2 bg-forest/15';
            return `<span class="h-2 rounded-full transition-all duration-300 ${classes}"></span>`;
        }).join('');

        // Card content
        const stage = document.getElementById('wizard-card-stage');
        const animClass = direction === 'next'
            ? 'wizard-slide-next'
            : direction === 'prev'
                ? 'wizard-slide-prev'
                : '';

        const existingValue = filledInputs[inp.key] || '';
        stage.innerHTML = `
            <div class="${animClass} space-y-4">
                <div class="space-y-1.5">
                    <label for="wizard-active-input" class="block font-serif text-xl font-bold text-forest leading-snug">
                        ${escapeHtml(inp.label)}
                    </label>
                    <p class="text-xs text-forest/60">${escapeHtml(inp.hint || 'Type whatever makes you smile!')}</p>
                </div>

                <input
                    id="wizard-active-input"
                    type="text"
                    value="${escapeHtml(existingValue)}"
                    placeholder="${escapeHtml(inp.placeholder || 'Fill in the blank...')}"
                    autocomplete="off"
                    class="w-full px-4 py-3.5 rounded-xl border border-forest/20 bg-cream/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/60 focus:border-forest/40 text-base text-forest transition"
                >
                <p id="wizard-error" class="text-xs text-red-600 hidden">Give this blank a fun word—or tap Inspire Me!</p>

                <div class="flex items-center pt-1">
                    <button type="button" onclick="inspireCurrentInput()"
                        class="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-warmGray text-forest hover:bg-gold/25 border border-forest/10 transition active:scale-95">
                        <span>🎲</span>
                        <span>Inspire Me</span>
                    </button>
                </div>
            </div>
        `;

        // Navigation buttons
        const backBtn = document.getElementById('wizard-back-btn');
        backBtn.innerText = currentInputIndex === 0 ? '← Library' : '← Back';

        const nextBtn = document.getElementById('wizard-next-btn');
        nextBtn.innerText = isLast ? 'Illustrate Storybook 🎨' : 'Next Prompt →';

        const inputEl = document.getElementById('wizard-active-input');
        if (inputEl) {
            inputEl.addEventListener('input', () => {
                filledInputs[inp.key] = inputEl.value;
                const err = document.getElementById('wizard-error');
                if (err) err.classList.add('hidden');
                inputEl.classList.remove('border-red-400');
            });
            inputEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    wizardNext();
                }
            });
            // Gentle focus without jarring scroll
            setTimeout(() => inputEl.focus({ preventScroll: true }), 40);
        }
    }

    function inspireCurrentInput() {
        if (!currentStory) return;
        const inp = currentStory.inputs[currentInputIndex];
        const ideas = inp.suggestions || [];
        if (ideas.length === 0) return;

        const prevIdx = lastSuggestionIndex[inp.key];
        let nextIdx = Math.floor(Math.random() * ideas.length);
        if (ideas.length > 1 && nextIdx === prevIdx) {
            nextIdx = (nextIdx + 1) % ideas.length;
        }
        lastSuggestionIndex[inp.key] = nextIdx;

        const chosen = ideas[nextIdx];
        filledInputs[inp.key] = chosen;

        const inputEl = document.getElementById('wizard-active-input');
        if (inputEl) {
            inputEl.value = chosen;
            inputEl.classList.remove('border-red-400');
            inputEl.classList.remove('inspire-pop');
            void inputEl.offsetWidth;
            inputEl.classList.add('inspire-pop');
        }
        const err = document.getElementById('wizard-error');
        if (err) err.classList.add('hidden');
    }

    function wizardBack() {
        if (!currentStory) {
            showSelect();
            return;
        }
        const inputEl = document.getElementById('wizard-active-input');
        if (inputEl) {
            filledInputs[currentStory.inputs[currentInputIndex].key] = inputEl.value;
        }
        if (window.history.state && window.history.state.screen === 'screen-inputs') {
            window.history.back();
            return;
        }
        if (currentInputIndex === 0) {
            showSelect();
        } else {
            currentInputIndex -= 1;
            renderWizardCard('prev');
        }
    }

    function wizardNext() {
        if (!currentStory) return;
        const inp = currentStory.inputs[currentInputIndex];
        const inputEl = document.getElementById('wizard-active-input');
        const val = (inputEl ? inputEl.value : filledInputs[inp.key] || '').trim();

        if (!val) {
            if (inputEl) {
                inputEl.classList.add('border-red-400');
                inputEl.focus();
            }
            const err = document.getElementById('wizard-error');
            if (err) err.classList.remove('hidden');
            return;
        }

        filledInputs[inp.key] = val;

        if (currentInputIndex < currentStory.inputs.length - 1) {
            currentInputIndex += 1;
            pushAppState({ type: 'screen', screen: 'screen-inputs', storyId: currentStory.id, step: currentInputIndex });
            renderWizardCard('next');
        } else {
            submitMadLibs();
        }
    }

    // -------------------------------------------------------------------------
    // Story & Illustration Generation
    // -------------------------------------------------------------------------

    async function submitMadLibs() {
        if (!currentStory) return;

        if (!navigator.onLine) {
            const err = document.getElementById('wizard-error');
            if (err) {
                err.innerText = "You're offline right now—reconnect to illustrate a new book, or tap My Books to re-read your saved collection!";
                err.classList.remove('hidden');
            }
            return;
        }

        showScreen('screen-loading');
        const totalPages = currentStory.pages.length;
        const titleEl = document.getElementById('loading-story-title');
        const progressEl = document.getElementById('loading-progress');
        const quipEl = document.getElementById('loading-quip');
        const barEl = document.getElementById('loading-bar');

        if (titleEl) titleEl.innerText = currentStory.title;
        if (barEl) barEl.style.width = '6%';

        const messages = currentStory.loadingMessages || [
            "Sketching your favorite characters...",
            "Weaving your Mad Lib words into the artwork...",
            "Adding warm heirloom colors...",
            "Binding your keepsake pages together..."
        ];

        const generatedPages = [];
        const cleanInputsCopy = { ...filledInputs };

        for (let i = 0; i < totalPages; i++) {
            const page = currentStory.pages[i];
            const progressPct = Math.max(8, Math.round((i / totalPages) * 100));
            if (barEl) barEl.style.width = `${progressPct}%`;
            if (progressEl) progressEl.innerText = `Illustrating page ${i + 1} of ${totalPages}...`;
            if (quipEl) quipEl.innerText = messages[i % messages.length];

            const plainText = interpolatePlainText(page.text, cleanInputsCopy);
            const fullVisualPrompt = buildImagePrompt(currentStory, page, cleanInputsCopy);
            const result = await generateImage(fullVisualPrompt, page.characters);
            const finalImage = result.ok
                ? await compressIllustration(result.imageBase64)
                : makePlaceholderSvg(`Page ${i + 1} Preview`);

            generatedPages.push({
                text: plainText,
                rawTemplate: page.text,
                scenePrompt: fullVisualPrompt,
                image: finalImage,
                characters: page.characters,
                isPlaceholder: !result.ok,
                lastError: result.ok ? '' : (result.error || '')
            });
        }

        if (barEl) barEl.style.width = '100%';
        if (progressEl) progressEl.innerText = 'Binding your keepsake book...';

        const completedBook = {
            id: `${currentStory.id}_${Date.now()}`,
            storyId: currentStory.id,
            title: currentStory.title,
            badge: currentStory.badge || 'Storybook',
            icon: currentStory.icon || '📖',
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            createdAt: Date.now(),
            inputs: cleanInputsCopy,
            pages: generatedPages
        };

        await saveBookToDB(completedBook);
        currentStory = null;
        openStoryReader(completedBook, 0);
    }

    async function generateImageOnce(scenePrompt, characters) {
        try {
            const res = await fetch(PROXY_URL, {
                method: 'POST',
                mode: 'cors',
                credentials: 'omit',
                redirect: 'follow',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    passcode: passcode,
                    action: 'generate_image',
                    prompt: scenePrompt,
                    characters: characters
                })
            });
            const rawText = await res.text();
            let data = null;
            try {
                data = JSON.parse(rawText);
            } catch (parseErr) {
                const snippet = rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
                console.error("Image proxy returned non-JSON response:", res.status, snippet);
                return {
                    ok: false,
                    imageBase64: '',
                    retryable: true,
                    error: `Proxy returned non-JSON (HTTP ${res.status}): ${snippet || 'empty response'}`
                };
            }
            if (data && data.ok && data.imageBase64) {
                return { ok: true, imageBase64: data.imageBase64, retryable: false, error: '' };
            }
            console.warn("Image generation returned error:", data);
            const apiErr = data && data.details && data.details.error;
            const detailMsg = apiErr
                ? `${apiErr.code ? `HTTP ${apiErr.code} ` : ''}${apiErr.status ? `(${apiErr.status}): ` : ''}${apiErr.message || ''}`.trim()
                : (data && data.details && data.details.candidates && data.details.candidates[0] && data.details.candidates[0].finishReason)
                    ? `Finish reason: ${data.details.candidates[0].finishReason}`
                    : '';
            const reason = detailMsg || (data && data.error) || `HTTP ${res.status}`;
            const isPermanent = /unauthorized passcode|missing gemini_api_key|resource_exhausted|http 429|http 401|http 403/i.test(reason);
            return { ok: false, imageBase64: '', retryable: !isPermanent, error: reason };
        } catch (e) {
            console.error("Image generation error:", e);
            return { ok: false, imageBase64: '', retryable: true, error: (e && e.message) ? e.message : String(e) };
        }
    }

    async function generateImage(scenePrompt, characters, maxAttempts = 2) {
        let lastResult = { ok: false, imageBase64: '', error: '' };
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            lastResult = await generateImageOnce(scenePrompt, characters);
            if (lastResult.ok || !lastResult.retryable || attempt === maxAttempts) {
                return lastResult;
            }
            console.info(`Retrying illustration silently (attempt ${attempt + 1}/${maxAttempts})...`);
            await new Promise((resolve) => setTimeout(resolve, 1500));
        }
        return lastResult;
    }

    // -------------------------------------------------------------------------
    // Page-Turning Picture Book Reader + Re-illustrate + Print PDF
    // -------------------------------------------------------------------------

    function formatCastList(book) {
        const seen = [];
        (book.pages || []).forEach((p) => {
            (p.characters || []).forEach((c) => {
                if (!seen.includes(c)) seen.push(c);
            });
        });
        const names = seen.map(c => (window.CAST_LABELS && window.CAST_LABELS[c]) || c);
        if (names.length === 0) return 'Mary';
        if (names.length === 1) return names[0];
        if (names.length === 2) return `${names[0]} & ${names[1]}`;
        return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
    }

    function openStoryReader(book, startSlide = 0, opts = {}) {
        activeBook = book;
        readerSlideIndex = startSlide;
        renderPrintBook(book);
        const alreadySameBook = currentScreenId === 'screen-reader' && window.history.state && window.history.state.bookId === book.id;
        showScreen('screen-reader');
        if (!opts.skipHistory && !alreadySameBook) {
            pushAppState({ type: 'screen', screen: 'screen-reader', bookId: book.id });
        }
        renderReaderSlide();
    }

    function totalReaderSlides() {
        if (!activeBook) return 0;
        // Slide 0: Cover | Slides 1..N: Story Pages | Slide N+1: The End
        return activeBook.pages.length + 2;
    }

    function renderReaderSlide() {
        if (!activeBook) return;
        const stage = document.getElementById('reader-stage');
        const totalSlides = totalReaderSlides();
        const isCover = readerSlideIndex === 0;
        const isEnd = readerSlideIndex === totalSlides - 1;

        if (isCover) {
            const coverImg = safeImgSrc(activeBook.pages[0] && activeBook.pages[0].image, activeBook.title);
            const castText = formatCastList(activeBook);
            stage.innerHTML = `
                <article class="bg-white rounded-3xl p-6 md:p-8 page-card border border-gold/40 text-center space-y-5 reader-fade">
                    <div class="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-forest text-cream">
                        <span>${activeBook.icon || '✨'}</span>
                        <span>${escapeHtml(activeBook.badge || 'Keepsake Edition')}</span>
                    </div>

                    <div onclick="openPageLightbox(0, true)" role="button" tabindex="0"
                        aria-label="Tap to zoom cover illustration"
                        onkeydown="if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openPageLightbox(0, true); }"
                        class="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-warmGray border border-forest/10 shadow-inner cursor-zoom-in group">
                        <img src="${coverImg}" class="w-full h-full object-cover transition duration-300 group-hover:scale-[1.015]" alt="${escapeHtml(activeBook.title)} Cover">
                        <span aria-hidden="true"
                            class="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full bg-black/45 text-white/90 backdrop-blur-sm text-xs flex items-center justify-center pointer-events-none shadow-sm">
                            ⤢
                        </span>
                    </div>

                    <div class="space-y-2 pt-1">
                        <h2 class="font-serif text-2xl md:text-3xl font-bold text-forest leading-tight">
                            ${escapeHtml(activeBook.title)}
                        </h2>
                        <p class="text-xs font-medium text-forest/65">
                            Starring ${escapeHtml(castText)}
                        </p>
                        <p class="text-[11px] text-forest/45 tracking-wide">
                            Illustrated Edition • ${escapeHtml(activeBook.date || '')}
                        </p>
                    </div>

                    <button type="button" onclick="nextReaderSlide()"
                        class="w-full py-3.5 bg-forest text-white font-semibold rounded-xl hover:bg-forest/90 transition shadow-md shadow-forest/10">
                        Open Storybook →
                    </button>
                </article>
            `;
        } else if (isEnd) {
            const canReplay = Boolean(activeBook.storyId && (window.STORIES || []).some(s => s.id === activeBook.storyId));
            stage.innerHTML = `
                <article class="bg-white rounded-3xl p-8 md:p-10 page-card border border-gold/40 text-center space-y-6 reader-fade">
                    <div class="text-4xl">✨📖✨</div>
                    <div class="space-y-2">
                        <p class="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">The End</p>
                        <h2 class="font-serif text-2xl font-bold text-forest">Saved to Your Keepsake Shelf</h2>
                        <p class="text-sm text-forest/70 max-w-sm mx-auto leading-relaxed">
                            "${escapeHtml(activeBook.title)}" is tucked safely inside your library so you can re-read or print it anytime.
                        </p>
                    </div>

                    <div class="space-y-2.5 pt-2">
                        <button type="button" onclick="printActiveBook()"
                            class="w-full py-3 bg-forest text-white font-semibold rounded-xl hover:bg-forest/90 transition">
                            🖨️ Save Printable PDF
                        </button>
                        ${canReplay ? `
                        <button type="button" onclick="startStory('${escapeHtml(activeBook.storyId)}')"
                            class="w-full py-3 bg-warmGray text-forest font-semibold rounded-xl hover:bg-gold/25 border border-forest/10 transition">
                            ✨ Play Again With New Words
                        </button>` : ''}
                        <button type="button" onclick="showSelect()"
                            class="w-full py-2.5 text-xs font-semibold text-forest/65 hover:text-forest transition">
                            ← Back to Story Library
                        </button>
                    </div>
                </article>
            `;
        } else {
            const pageIdx = readerSlideIndex - 1;
            const page = activeBook.pages[pageIdx];
            const proseHtml = page.rawTemplate && activeBook.inputs
                ? renderStoryProseHtml(page.rawTemplate, activeBook.inputs)
                : formatStaticProse(page.text || '');

            const pageImg = safeImgSrc(page.image, `Page ${pageIdx + 1} Preview`);

            stage.innerHTML = `
                <article class="bg-white rounded-3xl p-5 md:p-6 page-card border border-forest/10 space-y-5 reader-fade">
                    <div onclick="openPageLightbox(${pageIdx}, false)" role="button" tabindex="0"
                        aria-label="Tap to zoom page ${pageIdx + 1} illustration"
                        onkeydown="if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openPageLightbox(${pageIdx}, false); }"
                        class="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-warmGray border border-forest/10 cursor-zoom-in group">
                        <img id="reader-page-img" src="${pageImg}" class="w-full h-full object-cover transition duration-300 group-hover:scale-[1.015]"
                            alt="Story Illustration Page ${pageIdx + 1}">
                        <span aria-hidden="true"
                            class="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full bg-black/45 text-white/90 backdrop-blur-sm text-xs flex items-center justify-center pointer-events-none shadow-sm">
                            ⤢
                        </span>
                        <div id="reillustrate-overlay"
                            class="hidden absolute inset-0 bg-cream/85 backdrop-blur-sm flex flex-col items-center justify-center gap-2 text-forest">
                            <span class="text-3xl animate-spin">🎨</span>
                            <span class="text-xs font-semibold">Painting a fresh illustration...</span>
                        </div>
                    </div>

                    <p class="font-serif text-base md:text-lg leading-relaxed text-forest px-1">
                        ${proseHtml}
                    </p>

                    <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-forest/10">
                        <span class="text-xs font-mono text-forest/45">
                            Page ${pageIdx + 1} of ${activeBook.pages.length}
                        </span>
                        <div class="flex flex-wrap items-center gap-1.5">
                            ${page.previousImage && !page.previousImage.startsWith('data:image/svg+xml') ? `
                            <button type="button" id="btn-revert-art" onclick="revertPageIllustration(${pageIdx})"
                                class="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-warmGray text-forest hover:bg-gold/25 border border-forest/10 transition"
                                title="Switch between this illustration and the previous one">
                                ↩ Revert
                            </button>` : ''}
                            <button type="button" id="btn-reillustrate" onclick="reillustratePage(${pageIdx})"
                                class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-warmGray text-forest hover:bg-gold/25 border border-forest/10 transition disabled:opacity-50"
                                title="Generate a brand-new illustration for this page">
                                🔄 Re-illustrate
                            </button>
                            <button type="button" onclick="downloadPageArt(${pageIdx})"
                                class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-warmGray text-forest hover:bg-forest hover:text-white border border-forest/10 transition"
                                title="Download this illustration">
                                ⬇ Save Art
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }

        // Update pagination bar
        const prevBtn = document.getElementById('reader-prev-btn');
        const nextBtn = document.getElementById('reader-next-btn');
        const dotsEl = document.getElementById('reader-dots');

        if (prevBtn) prevBtn.disabled = readerSlideIndex <= 0;
        if (nextBtn) {
            nextBtn.disabled = readerSlideIndex >= totalSlides - 1;
            nextBtn.innerText = isCover ? 'Start →' : (readerSlideIndex === totalSlides - 2 ? 'Finish →' : 'Next →');
        }

        if (dotsEl) {
            dotsEl.innerHTML = Array.from({ length: totalSlides }, (_, idx) => {
                const active = idx === readerSlideIndex;
                return `<button type="button" onclick="goToReaderSlide(${idx})" aria-label="Go to slide ${idx + 1}"
                    class="h-2 rounded-full transition-all duration-200 ${active ? 'w-6 bg-forest' : 'w-2 bg-forest/20 hover:bg-forest/40'}"></button>`;
            }).join('');
        }
    }

    function prevReaderSlide() {
        if (readerSlideIndex > 0) {
            readerSlideIndex -= 1;
            renderReaderSlide();
        }
    }

    function nextReaderSlide() {
        if (readerSlideIndex < totalReaderSlides() - 1) {
            readerSlideIndex += 1;
            renderReaderSlide();
        }
    }

    function goToReaderSlide(idx) {
        const max = totalReaderSlides() - 1;
        readerSlideIndex = Math.max(0, Math.min(max, idx));
        renderReaderSlide();
    }

    async function reillustratePage(pageIdx) {
        if (!activeBook || isReillustrating) return;
        if (!navigator.onLine) {
            alert("You're currently offline—reconnect to generate a new illustration.");
            return;
        }

        const page = activeBook.pages[pageIdx];
        if (!page) return;

        // Always rebuild from the latest story artStyle when inputs are present so style upgrades apply on Re-illustrate
        const story = (window.STORIES || []).find(s => s.id === activeBook.storyId || s.title === activeBook.title);
        let promptToUse = '';
        if (story && story.pages[pageIdx] && activeBook.inputs && Object.keys(activeBook.inputs).length > 0) {
            promptToUse = buildImagePrompt(story, story.pages[pageIdx], activeBook.inputs);
        } else if (page.scenePrompt) {
            promptToUse = page.scenePrompt;
        } else {
            promptToUse = `Scene: ${page.text || activeBook.title}. Pure visual image with no text or speech bubbles.`;
        }

        isReillustrating = true;
        const overlay = document.getElementById('reillustrate-overlay');
        const btn = document.getElementById('btn-reillustrate');
        if (overlay) overlay.classList.remove('hidden');
        if (btn) btn.disabled = true;

        try {
            const result = await generateImage(promptToUse, page.characters || ['mary']);
            if (result.ok) {
                const compressed = await compressIllustration(result.imageBase64);
                const prevImg = activeBook.pages[pageIdx].image;
                if (prevImg && !activeBook.pages[pageIdx].isPlaceholder && !prevImg.startsWith('data:image/svg+xml')) {
                    activeBook.pages[pageIdx].previousImage = prevImg;
                }
                activeBook.pages[pageIdx].image = compressed;
                activeBook.pages[pageIdx].scenePrompt = promptToUse;
                activeBook.pages[pageIdx].isPlaceholder = false;
                activeBook.pages[pageIdx].lastError = '';
                await saveBookToDB(activeBook);
                renderPrintBook(activeBook);
                renderReaderSlide();
            } else {
                activeBook.pages[pageIdx].lastError = result.error || '';
                const detail = result.error ? `\n\nDetails: ${result.error}` : '';
                alert(`Hmm, the illustrator blinked—please try tapping Re-illustrate again in a moment!${detail}`);
            }
        } finally {
            isReillustrating = false;
            const ov = document.getElementById('reillustrate-overlay');
            const b = document.getElementById('btn-reillustrate');
            if (ov) ov.classList.add('hidden');
            if (b) b.disabled = false;
        }
    }

    async function revertPageIllustration(pageIdx) {
        if (!activeBook || isReillustrating) return;
        const page = activeBook.pages && activeBook.pages[pageIdx];
        if (!page || !page.previousImage) return;

        // Swap current and previous so Mary can toggle back and forth to compare!
        const currentImg = page.image;
        page.image = page.previousImage;
        page.previousImage = (currentImg && !currentImg.startsWith('data:image/svg+xml')) ? currentImg : '';
        page.isPlaceholder = false;

        await saveBookToDB(activeBook);
        renderPrintBook(activeBook);
        renderReaderSlide();
    }

    function downloadPageArt(pageIdx) {
        if (!activeBook || !activeBook.pages[pageIdx]) return;
        const page = activeBook.pages[pageIdx];
        const imgSrc = page.image || '';
        if (page.isPlaceholder || !imgSrc || imgSrc.startsWith('data:image/svg+xml')) {
            alert("This page doesn't have an illustrated image yet—tap Re-illustrate first to generate it!");
            return;
        }
        const slug = (activeBook.storyId || activeBook.title || 'storybook')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
        const ext = imgSrc.startsWith('data:image/png')
            ? 'png'
            : imgSrc.startsWith('data:image/webp')
                ? 'webp'
                : 'jpg';
        const link = document.createElement('a');
        link.href = imgSrc;
        link.download = `${slug}-page-${pageIdx + 1}.${ext}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
    }

    function printActiveBook() {
        const defaultTitle = "Mary's Storybook Mad Libs";
        if (activeBook && activeBook.title) {
            const cleanTitle = String(activeBook.title)
                .replace(/:/g, ' -')
                .replace(/[\\/*?"<>|]/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            const cleanDate = activeBook.date
                ? String(activeBook.date).replace(/[\\/:*?"<>|]/g, '').trim()
                : '';
            document.title = cleanDate ? `${cleanTitle} (${cleanDate})` : cleanTitle;
        }

        const restoreTitle = () => {
            document.title = defaultTitle;
            window.removeEventListener('afterprint', restoreTitle);
        };
        window.addEventListener('afterprint', restoreTitle, { once: true });
        window.print();
        // Fallback restore for mobile browsers that don't always fire afterprint
        setTimeout(restoreTitle, 3000);
    }

    function renderPrintBook(book) {
        const container = document.getElementById('print-book');
        if (!container || !book) return;
        const coverImg = safeImgSrc(book.pages[0] && book.pages[0].image, book.title);
        const castText = formatCastList(book);

        const coverHtml = `
            <section class="print-page text-center py-12 px-6 space-y-6">
                <p style="letter-spacing: 0.18em; text-transform: uppercase; font-size: 11px; color: #6B7280;">
                    Mary's Keepsake Bookshelf • ${escapeHtml(book.badge || 'Storybook Edition')}
                </p>
                <h1 class="font-serif text-4xl font-bold text-forest">${escapeHtml(book.title)}</h1>
                ${coverImg ? `<div style="max-width: 520px; margin: 24px auto; border-radius: 16px; overflow: hidden; border: 1px solid #D4AF37;"><img src="${coverImg}" style="width:100%; display:block;" alt="Cover"></div>` : ''}
                <p class="font-serif text-base text-forest">Starring ${escapeHtml(castText)}</p>
                <p style="font-size: 12px; color: #6B7280;">Created ${escapeHtml(book.date || '')} • Made with ❤️ for Mary — Christmas 2026</p>
            </section>
        `;

        const pagesHtml = (book.pages || []).map((p, idx) => {
            const proseHtml = p.rawTemplate && book.inputs
                ? renderStoryProseHtml(p.rawTemplate, book.inputs)
                : formatStaticProse(p.text || '');
            const pageImg = safeImgSrc(p.image, `Page ${idx + 1} Preview`);
            return `
                <section class="print-page py-8 px-6 space-y-6">
                    <div style="border-radius: 14px; overflow: hidden; border: 1px solid #E5E7EB;">
                        <img src="${pageImg}" style="width:100%; display:block;" alt="Page ${idx + 1}">
                    </div>
                    <p class="font-serif text-xl leading-relaxed text-forest">${proseHtml}</p>
                    <p style="text-align: right; font-size: 12px; color: #6B7280;">Page ${idx + 1} of ${book.pages.length}</p>
                </section>
            `;
        }).join('');

        container.innerHTML = coverHtml + pagesHtml;
    }

    // -------------------------------------------------------------------------
    // Keepsake Bookshelf Screen & Safe Delete Confirmation
    // -------------------------------------------------------------------------

    async function showBookshelf(opts = {}) {
        if (!passcode) {
            showScreen('screen-auth');
            return;
        }
        const wasBookshelf = currentScreenId === 'screen-bookshelf';
        await refreshBooksCache();
        const container = document.getElementById('bookshelf-list');

        if (cachedBooks.length === 0) {
            container.innerHTML = `
                <div class="bg-white rounded-2xl p-10 text-center border border-forest/10 page-card space-y-3">
                    <div class="text-3xl">📚</div>
                    <h3 class="font-serif text-lg font-bold text-forest">Your Shelf Is Ready!</h3>
                    <p class="text-xs text-forest/65 max-w-xs mx-auto leading-relaxed">
                        Every storybook you create is automatically tucked right here so you can re-read or print it forever.
                    </p>
                    <button type="button" onclick="showSelect()"
                        class="inline-block mt-2 px-5 py-2.5 bg-forest text-white text-xs font-semibold rounded-xl hover:bg-forest/90 transition">
                        Start Your First Story →
                    </button>
                </div>
            `;
        } else {
            container.innerHTML = cachedBooks.map((b) => {
                const thumb = safeImgSrc(b.pages && b.pages[0] && b.pages[0].image, b.title);
                const safeIdArg = escapeHtml(JSON.stringify(b.id));
                const safeTitleArg = escapeHtml(JSON.stringify(b.title));
                return `
                    <div onclick="openSavedBook(${safeIdArg})"
                        class="bg-white p-3.5 rounded-2xl border border-forest/10 hover:border-gold/70 cursor-pointer flex items-center gap-3.5 page-card transition group">
                        <div class="w-20 h-16 rounded-xl overflow-hidden bg-warmGray border border-forest/10 shrink-0">
                            <img src="${thumb}" class="w-full h-full object-cover" alt="${escapeHtml(b.title)} thumbnail">
                        </div>
                        <div class="flex-grow min-w-0">
                            <h4 class="font-serif font-bold text-forest text-sm truncate">${escapeHtml(b.title)}</h4>
                            <p class="text-[11px] text-forest/55 mt-0.5">
                                ${escapeHtml(b.date || '')} • ${(b.pages || []).length} pages
                            </p>
                            <span class="inline-block text-[11px] font-semibold text-forest/75 mt-1 group-hover:text-forest">
                                Read Book →
                            </span>
                        </div>
                        <button type="button"
                            onclick="event.stopPropagation(); requestDeleteBook(${safeIdArg}, ${safeTitleArg})"
                            aria-label="Delete ${escapeHtml(b.title)}"
                            title="Remove from bookshelf"
                            class="p-2 rounded-lg text-forest/35 hover:text-red-600 hover:bg-red-50 transition shrink-0">
                            🗑️
                        </button>
                    </div>
                `;
            }).join('');
        }

        showScreen('screen-bookshelf');
        if (!opts.skipHistory && !wasBookshelf) {
            pushAppState({ type: 'screen', screen: 'screen-bookshelf' });
        }
    }

    async function openSavedBook(bookId) {
        const book = await getBookFromDB(bookId);
        if (book) {
            openStoryReader(book, 0);
        }
    }

    function requestDeleteBook(bookId, bookTitle) {
        pendingDeleteBookId = bookId;
        const titleEl = document.getElementById('delete-book-title');
        if (titleEl) titleEl.innerText = bookTitle || 'this storybook';
        const dialog = document.getElementById('dialog-delete');
        if (dialog) {
            const alreadyOpen = dialog.open || dialog.hasAttribute('open');
            if (typeof dialog.showModal === 'function' && !dialog.open) {
                dialog.showModal();
            } else {
                dialog.setAttribute('open', '');
            }
            if (!alreadyOpen) pushModalHistory('delete');
        }
    }

    function cancelDeleteBook() {
        pendingDeleteBookId = null;
        const dialog = document.getElementById('dialog-delete');
        if (dialog) {
            if (typeof dialog.close === 'function' && dialog.open) dialog.close();
            else dialog.removeAttribute('open');
        }
        popModalHistory('delete');
    }

    async function confirmDeleteBook() {
        if (!pendingDeleteBookId) return;
        const idToDelete = pendingDeleteBookId;
        cancelDeleteBook();
        await deleteBookFromDB(idToDelete);
        await showBookshelf({ skipHistory: true });
    }

    // -------------------------------------------------------------------------
    // Touch Swipe, Keyboard Navigation & Service Worker Registration
    // -------------------------------------------------------------------------

    function setupReaderGestures() {
        const stage = document.getElementById('reader-stage');
        if (!stage) return;

        stage.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        stage.addEventListener('touchend', (e) => {
            if (touchStartX === null || e.changedTouches.length !== 1) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            touchStartX = null;
            touchStartY = null;
            // Only treat as horizontal swipe if mostly horizontal and >= 45px
            if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                if (dx < 0) nextReaderSlide();
                else prevReaderSlide();
            }
        }, { passive: true });

        document.addEventListener('keydown', (e) => {
            const readerEl = document.getElementById('screen-reader');
            if (!readerEl || readerEl.classList.contains('hidden')) return;
            const anyDialogOpen = document.querySelector('dialog[open]');
            if (anyDialogOpen) return;
            if (e.key === 'ArrowRight') nextReaderSlide();
            else if (e.key === 'ArrowLeft') prevReaderSlide();
        });
    }

    // -------------------------------------------------------------------------
    // Full-Screen Illustration Lightbox (Pinch, Double-Tap & Pan)
    // -------------------------------------------------------------------------

    const lb = {
        scale: 1,
        tx: 0,
        ty: 0,
        pinching: false,
        panning: false,
        draggingMouse: false,
        moved: false,
        startDist: 0,
        startScale: 1,
        startMidX: 0,
        startMidY: 0,
        startX: 0,
        startY: 0,
        startTx: 0,
        startTy: 0,
        lastTapTime: 0,
        lastTapX: 0,
        lastTapY: 0
    };

    function clampLightboxPan() {
        const viewport = document.getElementById('lightbox-viewport');
        const img = document.getElementById('lightbox-img');
        if (!viewport || !img || lb.scale <= 1.01) {
            lb.tx = 0;
            lb.ty = 0;
            return;
        }
        const maxX = Math.max(0, (img.offsetWidth * lb.scale - viewport.clientWidth) / 2);
        const maxY = Math.max(0, (img.offsetHeight * lb.scale - viewport.clientHeight) / 2);
        lb.tx = Math.max(-maxX, Math.min(maxX, lb.tx));
        lb.ty = Math.max(-maxY, Math.min(maxY, lb.ty));
    }

    function applyLightboxTransform(animate = false) {
        const img = document.getElementById('lightbox-img');
        const viewport = document.getElementById('lightbox-viewport');
        const resetBtn = document.getElementById('lightbox-reset-btn');
        if (!img) return;

        img.style.transition = animate ? 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
        img.style.transform = `translate3d(${lb.tx}px, ${lb.ty}px, 0) scale(${lb.scale})`;

        const zoomed = lb.scale > 1.05;
        if (resetBtn) resetBtn.classList.toggle('hidden', !zoomed);
        if (viewport) {
            viewport.classList.toggle('cursor-zoom-in', !zoomed);
            viewport.classList.toggle('cursor-grab', zoomed);
        }
    }

    function resetLightboxZoom(animate = true) {
        lb.scale = 1;
        lb.tx = 0;
        lb.ty = 0;
        applyLightboxTransform(animate);
    }

    function toggleLightboxZoomAt(clientX, clientY) {
        const viewport = document.getElementById('lightbox-viewport');
        if (!viewport) return;
        if (lb.scale > 1.05) {
            resetLightboxZoom(true);
            return;
        }
        const rect = viewport.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const targetScale = 2.35;
        lb.scale = targetScale;
        lb.tx = (centerX - clientX) * (targetScale - 1);
        lb.ty = (centerY - clientY) * (targetScale - 1);
        clampLightboxPan();
        applyLightboxTransform(true);
    }

    function openPageLightbox(pageIdx, isCover = false) {
        if (!activeBook || isReillustrating) return;
        const page = activeBook.pages && activeBook.pages[pageIdx];
        if (!page) return;

        const dialog = document.getElementById('dialog-lightbox');
        const img = document.getElementById('lightbox-img');
        const captionEl = document.getElementById('lightbox-caption');
        if (!dialog || !img) return;

        const fallbackLabel = isCover ? activeBook.title : `Page ${pageIdx + 1} Preview`;
        img.src = safeImgSrc(page.image, fallbackLabel);
        img.alt = isCover ? `${activeBook.title} Cover` : `Story Illustration Page ${pageIdx + 1}`;
        if (captionEl) {
            captionEl.innerText = isCover
                ? `${activeBook.title} • Cover`
                : `Page ${pageIdx + 1} of ${activeBook.pages.length}`;
        }

        resetLightboxZoom(false);
        const alreadyOpen = dialog.open || dialog.hasAttribute('open');
        if (typeof dialog.showModal === 'function') {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute('open', '');
        }
        if (!alreadyOpen) pushModalHistory('lightbox');
    }

    function closeLightbox() {
        const dialog = document.getElementById('dialog-lightbox');
        if (dialog) {
            if (typeof dialog.close === 'function' && dialog.open) {
                dialog.close();
            } else {
                dialog.removeAttribute('open');
            }
        }
        resetLightboxZoom(false);
        popModalHistory('lightbox');
    }

    function setupLightboxGestures() {
        const dialog = document.getElementById('dialog-lightbox');
        const viewport = document.getElementById('lightbox-viewport');
        if (!dialog || !viewport) return;

        dialog.addEventListener('close', () => resetLightboxZoom(false));

        viewport.addEventListener('touchstart', (e) => {
            if (e.touches.length === 2) {
                lb.pinching = true;
                lb.panning = false;
                lb.moved = true;
                const [t1, t2] = e.touches;
                lb.startDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1;
                lb.startScale = lb.scale;
                lb.startMidX = (t1.clientX + t2.clientX) / 2;
                lb.startMidY = (t1.clientY + t2.clientY) / 2;
                lb.startTx = lb.tx;
                lb.startTy = lb.ty;
            } else if (e.touches.length === 1) {
                const t = e.touches[0];
                const now = Date.now();
                const isDoubleTap = (now - lb.lastTapTime < 300) &&
                    Math.hypot(t.clientX - lb.lastTapX, t.clientY - lb.lastTapY) < 42;

                if (isDoubleTap) {
                    e.preventDefault();
                    lb.lastTapTime = 0;
                    lb.panning = false;
                    lb.moved = true;
                    toggleLightboxZoomAt(t.clientX, t.clientY);
                    return;
                }

                lb.lastTapTime = now;
                lb.lastTapX = t.clientX;
                lb.lastTapY = t.clientY;
                lb.panning = lb.scale > 1.05;
                lb.moved = false;
                lb.startX = t.clientX;
                lb.startY = t.clientY;
                lb.startTx = lb.tx;
                lb.startTy = lb.ty;
            }
        }, { passive: false });

        viewport.addEventListener('touchmove', (e) => {
            if (lb.pinching && e.touches.length === 2) {
                e.preventDefault();
                const [t1, t2] = e.touches;
                const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
                const midX = (t1.clientX + t2.clientX) / 2;
                const midY = (t1.clientY + t2.clientY) / 2;
                lb.scale = Math.max(1, Math.min(4, lb.startScale * (dist / lb.startDist)));
                lb.tx = lb.startTx + (midX - lb.startMidX);
                lb.ty = lb.startTy + (midY - lb.startMidY);
                clampLightboxPan();
                applyLightboxTransform(false);
            } else if (lb.panning && e.touches.length === 1) {
                e.preventDefault();
                const t = e.touches[0];
                const dx = t.clientX - lb.startX;
                const dy = t.clientY - lb.startY;
                if (Math.abs(dx) > 4 || Math.abs(dy) > 4) lb.moved = true;
                lb.tx = lb.startTx + dx;
                lb.ty = lb.startTy + dy;
                clampLightboxPan();
                applyLightboxTransform(false);
            }
        }, { passive: false });

        viewport.addEventListener('touchend', (e) => {
            if (e.touches.length < 2) lb.pinching = false;
            if (e.touches.length === 1 && lb.scale > 1.05) {
                lb.panning = true;
                lb.startX = e.touches[0].clientX;
                lb.startY = e.touches[0].clientY;
                lb.startTx = lb.tx;
                lb.startTy = lb.ty;
            } else if (e.touches.length === 0) {
                lb.panning = false;
                if (lb.scale <= 1.05) {
                    resetLightboxZoom(true);
                }
            }
        });

        // Desktop double-click, wheel zoom, drag-to-pan, and tap-outside-to-close
        viewport.addEventListener('dblclick', (e) => {
            e.preventDefault();
            toggleLightboxZoomAt(e.clientX, e.clientY);
        });

        viewport.addEventListener('wheel', (e) => {
            e.preventDefault();
            const factor = e.deltaY < 0 ? 1.18 : 0.85;
            lb.scale = Math.max(1, Math.min(4, lb.scale * factor));
            clampLightboxPan();
            applyLightboxTransform(false);
        }, { passive: false });

        viewport.addEventListener('mousedown', (e) => {
            if (lb.scale <= 1.05) return;
            lb.draggingMouse = true;
            lb.moved = false;
            lb.startX = e.clientX;
            lb.startY = e.clientY;
            lb.startTx = lb.tx;
            lb.startTy = lb.ty;
        });

        window.addEventListener('mousemove', (e) => {
            if (!lb.draggingMouse) return;
            const dx = e.clientX - lb.startX;
            const dy = e.clientY - lb.startY;
            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) lb.moved = true;
            lb.tx = lb.startTx + dx;
            lb.ty = lb.startTy + dy;
            clampLightboxPan();
            applyLightboxTransform(false);
        });

        window.addEventListener('mouseup', () => {
            lb.draggingMouse = false;
        });

        viewport.addEventListener('click', (e) => {
            if (e.target === viewport && !lb.moved && lb.scale <= 1.05) {
                closeLightbox();
            }
        });
    }

    function registerServiceWorker() {
        if (!('serviceWorker' in navigator)) return;
        if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
            return;
        }
        navigator.serviceWorker.register('./sw.js').catch((err) => {
            console.warn('Service worker registration skipped:', err);
        });
    }

    // -------------------------------------------------------------------------
    // Initialization & Global Exports
    // -------------------------------------------------------------------------

    window.verifyPasscode = verifyPasscode;
    window.openDedicationDialog = openDedicationDialog;
    window.closeDedicationDialog = closeDedicationDialog;
    window.dismissInstallTip = dismissInstallTip;
    window.triggerInstallPrompt = triggerInstallPrompt;
    window.showSelect = showSelect;
    window.startStory = startStory;
    window.inspireCurrentInput = inspireCurrentInput;
    window.wizardBack = wizardBack;
    window.wizardNext = wizardNext;
    window.prevReaderSlide = prevReaderSlide;
    window.nextReaderSlide = nextReaderSlide;
    window.goToReaderSlide = goToReaderSlide;
    window.reillustratePage = reillustratePage;
    window.revertPageIllustration = revertPageIllustration;
    window.downloadPageArt = downloadPageArt;
    window.printActiveBook = printActiveBook;
    window.openPageLightbox = openPageLightbox;
    window.closeLightbox = closeLightbox;
    window.resetLightboxZoom = resetLightboxZoom;
    window.showBookshelf = showBookshelf;
    window.openSavedBook = openSavedBook;
    window.requestDeleteBook = requestDeleteBook;
    window.cancelDeleteBook = cancelDeleteBook;
    window.confirmDeleteBook = confirmDeleteBook;

    window.addEventListener('online', updateOfflineBanner);
    window.addEventListener('offline', updateOfflineBanner);

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        renderInstallTip();
    });

    window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        const tip = document.getElementById('install-tip-banner');
        if (tip) tip.classList.add('hidden');
    });

    async function handlePopState(event) {
        if (suppressNextPopState) {
            suppressNextPopState = false;
            return;
        }

        isHandlingPopState = true;
        try {
            // 1. If any modal/overlay is open, system Back closes it without leaving the screen
            const lightboxDlg = document.getElementById('dialog-lightbox');
            if (lightboxDlg && (lightboxDlg.open || lightboxDlg.hasAttribute('open'))) {
                closeLightbox();
                currentModalHistory = null;
                return;
            }
            const dedicationDlg = document.getElementById('dialog-dedication');
            if (dedicationDlg && (dedicationDlg.open || dedicationDlg.hasAttribute('open'))) {
                closeDedicationDialog();
                currentModalHistory = null;
                return;
            }
            const deleteDlg = document.getElementById('dialog-delete');
            if (deleteDlg && (deleteDlg.open || deleteDlg.hasAttribute('open'))) {
                cancelDeleteBook();
                currentModalHistory = null;
                return;
            }
            currentModalHistory = null;

            // 2. Don't interrupt active AI book generation on an accidental swipe
            if (currentScreenId === 'screen-loading') {
                isHandlingPopState = false;
                pushAppState({ type: 'screen', screen: 'screen-loading' });
                return;
            }

            // 3. Restore the target screen from history state
            const state = (event && event.state) || {};
            if (state.screen === 'screen-inputs') {
                if (currentStory && currentStory.id === state.storyId) {
                    const inputEl = document.getElementById('wizard-active-input');
                    if (inputEl && currentStory.inputs[currentInputIndex]) {
                        filledInputs[currentStory.inputs[currentInputIndex].key] = inputEl.value;
                    }
                    const maxStep = currentStory.inputs.length - 1;
                    currentInputIndex = Math.max(0, Math.min(maxStep, Number(state.step) || 0));
                    showScreen('screen-inputs');
                    renderWizardCard('prev');
                } else {
                    // Wizard was already submitted—skip straight back to the Story Library
                    showSelect({ skipHistory: true });
                    try {
                        window.history.replaceState({ type: 'screen', screen: 'screen-select' }, '');
                    } catch (e) {
                        // Ignore
                    }
                }
            } else if (state.screen === 'screen-bookshelf') {
                await showBookshelf({ skipHistory: true });
            } else if (state.screen === 'screen-reader') {
                if (activeBook && (!state.bookId || activeBook.id === state.bookId)) {
                    openStoryReader(activeBook, readerSlideIndex, { skipHistory: true });
                } else if (state.bookId) {
                    const saved = await getBookFromDB(state.bookId);
                    if (saved) openStoryReader(saved, 0, { skipHistory: true });
                    else showSelect({ skipHistory: true });
                } else {
                    showSelect({ skipHistory: true });
                }
            } else if (passcode) {
                showSelect({ skipHistory: true });
            } else {
                showScreen('screen-auth');
            }
        } finally {
            isHandlingPopState = false;
        }
    }

    window.addEventListener('popstate', handlePopState);

    window.addEventListener('DOMContentLoaded', async () => {
        registerServiceWorker();
        setupReaderGestures();
        setupLightboxGestures();
        updateOfflineBanner();

        // Allow backdrop click & Escape key to close dialogs cleanly with history sync
        ['dialog-dedication', 'dialog-delete'].forEach((id) => {
            const dlg = document.getElementById(id);
            if (!dlg) return;
            dlg.addEventListener('click', (e) => {
                if (e.target === dlg) {
                    if (id === 'dialog-dedication') closeDedicationDialog();
                    else cancelDeleteBook();
                }
            });
            dlg.addEventListener('cancel', (e) => {
                e.preventDefault();
                if (id === 'dialog-dedication') closeDedicationDialog();
                else cancelDeleteBook();
            });
        });

        const lbDlg = document.getElementById('dialog-lightbox');
        if (lbDlg) {
            lbDlg.addEventListener('cancel', (e) => {
                e.preventDefault();
                closeLightbox();
            });
        }

        await migrateLegacyLocalStorage();
        await refreshBooksCache();

        if (passcode) {
            showSelect({ replace: true });
        } else {
            showScreen('screen-auth');
            replaceAppState({ type: 'screen', screen: 'screen-auth' });
        }
    });
})();
