// REVIEW (⌘⇧R): any page in the ReSurf look, as Google's results are (search.js): where everything stands
// is left as the site made it, but no backgrounds (the window's glass shows through), the words in M PLUS 1p
// and the desk's white ink (the quieter ones fainter), pictures square and plain, no shadows, no colour.
// The app turns it on or off in every tab with window.__resurfReview(true / false); a page loading starts as
// window.__resurfReviewOn says (put before this script by Tabs.swift).
(() => {
	if (window.__resurfReview) return;
	const root = document.documentElement;
	// Google's results have their own look already
	if (/(^|\.)google\.[a-z.]+$/.test(location.hostname) && location.pathname === '/search') {
		window.__resurfReview = () => {};
		return;
	}

	const ink = 'rgba(255, 255, 255, 0.8)';
	const quiet = 'rgba(255, 255, 255, 0.5)';
	const line = 'rgba(255, 255, 255, 0.18)';
	// icon fonts keep their letters (else their glyphs turn into words)
	const notIcon = ':not([class*="icon" i]):not([class*="fa-"]):not([class*="fa "]):not([class*="material" i]):not([class*="symbol" i]):not([class*="glyph" i])';
	// the rules, for the page (P: its root, with an id's weight, stronger than the site's own) and for the parts
	// a site keeps in shadow roots (P: :host), which the page's rules don't reach
	const rules = (P) => `
		@import url('https://fonts.googleapis.com/css2?family=M+PLUS+1p:wght@300;400;500;700&display=swap');
		${P} { color-scheme: dark !important; }
		${P}, ${P} body { background: transparent !important; }
		${P} *, ${P} *::before, ${P} *::after {
			background-color: transparent !important;
			box-shadow: none !important; text-shadow: none !important;
			border-radius: 0 !important;
			color: ${ink} !important; -webkit-text-fill-color: currentColor !important;
			caret-color: ${ink} !important; accent-color: #fff !important;
			backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
			text-decoration-color: ${quiet} !important;
			scrollbar-color: ${quiet} transparent;
		}
		${P} *${notIcon} {
			font-family: 'M PLUS 1p', 'Hiragino Sans', -apple-system, sans-serif !important;
			-webkit-font-smoothing: antialiased;
		}
		${P} :is(pre, code, kbd, samp, tt, pre *, code *) { font-family: ui-monospace, Menlo, monospace !important; }
		/* gradients and colour washes drawn as backgrounds: gone (pictures given as backgrounds stay) */
		${P} [data-re-wash] { background-image: none !important; }
		${P} [data-re-wash-before]::before, ${P} [data-re-wash-after]::after { background-image: none !important; }
		/* the lines the site drew (only those it shows): faint white */
		/* what floats over the page (bars kept in sight, menus, notices): on the paper, so the words under it
		   don't show through */
		${P} [data-re-float] {
			background-color: rgba(26, 27, 30, 0.96) !important;
		}
		${P} [data-re-line] { border-color: ${line} !important; }
		/* icons drawn as a colour through a mask: the colour is the ink */
		${P} [data-re-mask] { background-color: ${ink} !important; }
		${P} [data-re-mask-before]::before, ${P} [data-re-mask-after]::after { background-color: ${ink} !important; }
		/* the quieter words: fainter, as the Re apps' secondary ones */
		${P} [data-re-quiet] { color: ${quiet} !important; }
		${P} a { text-decoration-thickness: 1px !important; text-underline-offset: 0.2em; }
		${P} a:hover { text-decoration-line: underline !important; }
		${P} ::selection { background: rgba(255, 255, 255, 0.25) !important; }
		/* pictures: square, plain, as they are */
		${P} :is(img, picture, video, canvas, iframe, figure, image) {
			border-radius: 0 !important; filter: none !important; box-shadow: none !important; mix-blend-mode: normal !important;
		}
		/* drawn icons: in the ink (only those that ask for a fill or a line; the rest keep theirs) */
		${P} svg { color: ${ink} !important; }
		${P} svg:not([fill]) { fill: currentColor; }
		${P} svg [fill]:not([fill="none"]) { fill: currentColor !important; }
		${P} svg [stroke]:not([stroke="none"]) { stroke: currentColor !important; }
		/* the fields and buttons: a thin line round them, nothing filled */
		${P} :is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]), textarea, select) {
			background: transparent !important; border: 1px solid ${quiet} !important; appearance: none !important;
		}
		${P} hr { border: 0 !important; border-top: 1px solid ${line} !important; background: none !important; }
	`;
	const css = rules('html.resurf-review:not(#re-0)');
	const shadowCss = rules(':host').replace(/@import[^;]*;/, '');

	let style = null;
	let shadowSheet = null;
	const shadows = new Set();
	// backgrounds taken away in the element's own style (stronger than any rule, layered ones too), each with
	// what it was, to be given back
	const cleared = new Map();
	const restore = () => {
		for (const [el, [value, priority]] of cleared) {
			if (value) el.style.setProperty('background-color', value, priority); else el.style.removeProperty('background-color');
		}
		cleared.clear();
	};
	/** every element, those inside shadow roots too (each shadow root given our rules) */
	const everything = () => {
		const out = [];
		const walk = (root) => {
			for (const el of root.querySelectorAll('*')) {
				out.push(el);
				if (el.shadowRoot) {
					if (!shadows.has(el.shadowRoot)) {
						if (!shadowSheet) { shadowSheet = new CSSStyleSheet(); shadowSheet.replaceSync(shadowCss); }
						el.shadowRoot.adoptedStyleSheets = [...el.shadowRoot.adoptedStyleSheets, shadowSheet];
						shadows.add(el.shadowRoot);
					}
					walk(el.shadowRoot);
				}
			}
		};
		walk(document.body);
		return out;
	};
	let done = new WeakSet();
	let on = false;
	let queued = false;

	const luminance = (c) => {
		const m = c.match(/[\d.]+/g);
		if (!m) return null;
		const [r, g, b] = m.slice(0, 3).map((v) => {
			v = Number(v) / 255;
			return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
		});
		const a = m.length > 3 ? Number(m[3]) : 1;
		return { l: 0.2126 * r + 0.7152 * g + 0.0722 * b, a };
	};

	/** what the page itself painted behind an element: the nearest background that isn't see-through */
	const ground = (el, read) => {
		for (let e = el; e && e.nodeType === 1; e = e.parentElement || e.getRootNode()?.host) {
			const bg = read(e).backgroundColor;
			const lum = luminance(bg);
			if (lum && lum.a > 0.5) return lum.l;
		}
		return 1;
	};

	/** Which words are the quiet ones, and which backgrounds are washes: read from the page as the site made
	 * it (our style switched off a moment, which the screen never sees), for the elements not looked at yet. */
	function pass(full) {
		queued = false;
		if (full === true) done = new WeakSet();
		if (!on || !style || !document.body) return;
		const fresh = [];
		for (const el of everything()) if (!done.has(el)) fresh.push(el);
		if (!fresh.length) return;
		style.disabled = true;
		if (shadowSheet) shadowSheet.disabled = true;
		if (full === true) restore();
		const cache = new Map();
		const read = (e) => {
			let s = cache.get(e);
			if (!s) cache.set(e, (s = getComputedStyle(e)));
			return s;
		};
		// over the page: in something kept in sight, raised above the rest, or a dialog (asked of each once)
		const floating = new Map();
		const floats = (el) => {
			const path = [];
			let found = false;
			for (let e = el; e && e.nodeType === 1 && e !== document.body; e = e.parentElement || e.getRootNode()?.host) {
				if (floating.has(e)) { found = floating.get(e); break; }
				path.push(e);
				const st = read(e);
				if (st.position === 'fixed' || st.position === 'sticky'
					|| e.getAttribute('role') === 'dialog' || e.getAttribute('aria-modal') === 'true' || e.tagName === 'DIALOG') {
					// a bar, a menu, a notice: over part of the page; one as big as half of it is the page's own
					// frame (as a mail app's), not something over it
					const r = e.getBoundingClientRect();
					found = r.width * r.height > 0 && r.width * r.height < 0.5 * innerWidth * innerHeight;
					if (found) break;
				}
			}
			for (const e of path) floating.set(e, found);
			return found;
		};
		const marks = [];
		const clear = [];
		const floaters = new Set();
		const mark = (el, name) => marks.push([el, name]);
		const gradient = (image) => image && image !== 'none' && !/url\(/.test(image);
		const masked = (st) => (st.webkitMaskImage && st.webkitMaskImage !== 'none') || (st.maskImage && st.maskImage !== 'none');
		for (const el of fresh) {
			done.add(el);
			const s = read(el);
			if (gradient(s.backgroundImage)) mark(el, 'data-re-wash');
			if (masked(s)) mark(el, 'data-re-mask');
			for (const side of ['before', 'after']) {
				const p = getComputedStyle(el, '::' + side);
				if (p.content === 'none' || p.content === 'normal') continue;
				if (gradient(p.backgroundImage)) mark(el, 'data-re-wash-' + side);
				if (masked(p)) mark(el, 'data-re-mask-' + side);
			}
			// floating over the page on a ground of its own
			const bg = luminance(s.backgroundColor);
			// (only the outermost: one glass, not one on another)
			if (bg && bg.a > 0.5 && floats(el)) {
				let inside = false;
				for (let up = el.parentElement; up; up = up.parentElement) if (floaters.has(up)) { inside = true; break; }
				if (!inside) { floaters.add(el); mark(el, 'data-re-float'); }
			} else if (bg && bg.a > 0 && !masked(s)) clear.push(el);
			// a line the site shows (not one it left see-through)
			for (const edge of ['Top', 'Right', 'Bottom', 'Left']) {
				const c = luminance(s['border' + edge + 'Color']);
				if (parseFloat(s['border' + edge + 'Width']) > 0 && s['border' + edge + 'Style'] !== 'none' && c && c.a > 0.05) { mark(el, 'data-re-line'); break; }
			}
			// only what holds words of its own
			let words = false;
			for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { words = true; break; }
			if (!words) continue;
			const text = luminance(s.color);
			if (!text) continue;
			const size = parseFloat(s.fontSize) || 16;
			// far from its ground (black on white, white on black): a main word; grey, faint, or small: a quiet one
			const contrast = Math.abs(text.l - ground(el, read)) * Math.min(1, text.a * (parseFloat(s.opacity) || 1));
			if (contrast < 0.55 || size < 12.5) mark(el, 'data-re-quiet');
		}
		style.disabled = false;
		if (shadowSheet) shadowSheet.disabled = false;
		for (const el of clear) {
			if (cleared.has(el)) continue;
			cleared.set(el, [el.style.getPropertyValue('background-color'), el.style.getPropertyPriority('background-color')]);
			el.style.setProperty('background-color', 'transparent', 'important');
		}
		if (full === true) for (const el of fresh) for (const name of [...el.getAttributeNames()]) if (name.startsWith('data-re-')) el.removeAttribute(name);
		for (const [el, name] of marks) el.setAttribute(name, '');
	}

	const soon = () => {
		if (queued || !on) return;
		queued = true;
		setTimeout(() => requestAnimationFrame(pass), 250);
	};

	const observer = new MutationObserver(soon);

	function set(value) {
		on = !!value;
		if (on) {
			if (!style) {
				style = document.createElement('style');
				style.id = 'resurf-review';
				style.textContent = css;
			}
			if (!style.isConnected) root.appendChild(style);
			root.classList.add('resurf-review');
			observer.observe(root, { childList: true, subtree: true });
			if (document.body) pass(); else document.addEventListener('DOMContentLoaded', pass, { once: true });
			// the site's own styles may come late (a notice shown, a bar fixed later): looked at again, all of it
			const again = () => pass(true);
			addEventListener('load', () => { again(); setTimeout(again, 1500); setTimeout(again, 4000); });
			if (document.readyState === 'complete') { setTimeout(again, 300); setTimeout(again, 1500); }
			// what comes inside shadow roots isn't seen coming: looked for now and then
			clearInterval(window.__resurfReviewTick);
			window.__resurfReviewTick = setInterval(() => pass(), 2000);
		} else {
			observer.disconnect();
			clearInterval(window.__resurfReviewTick);
			root.classList.remove('resurf-review');
			style?.remove();
			restore();
			for (const sr of shadows) sr.adoptedStyleSheets = sr.adoptedStyleSheets.filter((x) => x !== shadowSheet);
			shadows.clear();
			done = new WeakSet();
		}
	}

	// kept on the page's root whatever the page does with its classes, and our style last of all
	new MutationObserver(() => {
		if (!on) return;
		if (!root.classList.contains('resurf-review')) root.classList.add('resurf-review');
	}).observe(root, { attributes: true, attributeFilter: ['class'] });
	document.addEventListener('DOMContentLoaded', () => { if (on && style) root.appendChild(style); });

	window.__resurfReview = set;
	if (window.__resurfReviewOn) set(true);
})();
