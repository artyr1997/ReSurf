// Google's results in the ReSurf look: a quiet list (title, site, a line; ReSurf shows the query above), on the
// paper, without the ads, the panels and Google's own header. ↑ / ↓ choose one, Enter opens it, ← / → turn the
// page. Google's markup changes often and its class names mean nothing, so the results are found by what they
// are (a link out of Google with a heading in it), and when too few turn up the page is left as Google made it.
(() => {
	if (window.__resurfSearch) return;
	window.__resurfSearch = true;

	const isGoogle = /(^|\.)google\.[a-z.]+$/.test(location.hostname) && location.pathname === '/search';
	if (!isGoogle) return;
	const params = new URLSearchParams(location.search);
	const query = params.get('q') || '';
	if (!query) return;

	// the "Web" filter (udm=14): just the links, no AI answer or panels; Google's other tabs (tbm) are left alone
	if (isGoogle && !params.has('udm') && !params.has('tbm')) {
		params.set('udm', '14');
		location.replace(location.pathname + '?' + params.toString());
		return;
	}
	// the web's pages only (Google's pictures and videos are left as Google made them)
	if (params.get('udm') !== '14') return;
	const kind = 'all';

	const svg = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
	const left = svg(`__BRUSH_LEFT__`);
	const mid = svg(`__BRUSH_MID__`);
	const right = svg(`__BRUSH_RIGHT__`);
	const darkLeft = svg(`__DARK_LEFT__`);
	const darkMid = svg(`__DARK_MID__`);
	const darkRight = svg(`__DARK_RIGHT__`);
	const top = svg(`__BRUSH_TOP__`);
	const midV = svg(`__BRUSH_MID_V__`);
	const bottom = svg(`__BRUSH_BOTTOM__`);

	const css = `
		@import url('https://fonts.googleapis.com/css2?family=Kurale&family=Noto+Sans+JP:wght@300;400&family=M+PLUS+1p:wght@300;400&display=swap');
		/* held while the results are found: Google's page hidden, and see-through too, as some of its bits
		   (the ⋮ menus) make themselves visible again inside a hidden part; opacity can't be undone from inside.
		   The buttons at the sides stay, so they don't blink away while another kind or page loads. */
		html.resurf-hold, html.resurf-hold body { background: transparent !important; }
		html.resurf-hold body > :not(#resurf-kinds) { visibility: hidden !important; opacity: 0 !important; }
		html.resurf-search, html.resurf-hold {
			--bg: #F4F4F4; --text: #474747; --line: #57585A; --ink: #4a4a4a; color-scheme: light;
			--mark-left: ${left}; --mark-mid: ${mid}; --mark-right: ${right};
		}
		@media (prefers-color-scheme: dark) {
			html.resurf-search, html.resurf-hold {
				--bg: #1d1d1d; --text: #808080; --line: #747474; --ink: #767676; color-scheme: dark;
				--mark-left: ${darkLeft}; --mark-mid: ${darkMid}; --mark-right: ${darkRight};
			}
		}
		/* clear: the page lies on ReSurf's own paper (no card around it, see App.svelte) */
		html.resurf-search, html.resurf-search body {
			margin: 0 !important; padding: 0 !important; height: 100% !important; overflow: hidden !important;
			background: transparent !important; color: var(--text) !important;
		}
		html.resurf-search body > :not(#resurf-search):not(#resurf-kinds):not(#resurf-pictures):not(#resurf-line):not(#resurf-view) { display: none !important; }
		/* the list scrolls in a box that fades out at its top and bottom, as the lists in the Re apps do */
		#resurf-search {
			position: fixed; inset: 0 24px; overflow-y: auto; scrollbar-width: none;
			-webkit-mask-image: linear-gradient(to bottom, transparent, #000 40px, #000 calc(100% - 40px), transparent);
			font-family: 'Kurale', Georgia, serif; -webkit-font-smoothing: antialiased;
		}
		#resurf-search::-webkit-scrollbar { display: none; }
		/* room at the sides for the chosen title's brushstroke, which reaches past its letters */
		#resurf-search > div { max-width: 1040px; margin: 0 auto; padding: 48px 16px 64px; }
		#resurf-search ol { list-style: none; margin: 0; padding: 0; }
		#resurf-search li { margin: 0 0 28px; }
		/* the results come in one after another, each rising a little as it shows (as on getrespace.app) */
		@keyframes re-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
		#resurf-search li { animation: re-rise 0.8s ease both; animation-delay: calc(var(--i, 0) * 0.26s); }
		@media (prefers-reduced-motion: reduce) { #resurf-search li { animation: none; } }
		#resurf-search a.re-result { display: block; color: inherit; text-decoration: none; outline: none; }
		#resurf-search .re-title {
			font-size: 20px; line-height: 30px; padding: 0.15em 0.45em; margin: -0.15em -0.45em;
			-webkit-box-decoration-break: clone; box-decoration-break: clone;
		}
		#resurf-search .re-site {
			display: block; margin-top: 4px; font: 300 12px/18px 'Noto Sans JP', sans-serif;
			letter-spacing: 0.08em; opacity: 0.6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
		}
		#resurf-search .re-line { margin: 6px 0 0; font-size: 15px; line-height: 23px; opacity: 0.8; }
		#resurf-search a.re-result:hover .re-title { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; }
		/* the chosen one: the ink brushstroke over its title, the letters cut out of it in the paper's colour;
		   drawn as the Re apps draw it (.ink-mark), so a title on two lines gets a stroke on each */
		#resurf-search li.re-on .re-title {
			color: var(--bg); text-decoration: none;
			background: var(--mark-left) left center / auto 100% no-repeat, var(--mark-right) right center / auto 100% no-repeat,
				var(--mark-mid) 0.65em center / calc(100% - 1.3em) 100% no-repeat;
		}
		#resurf-search .re-more { margin: 8px 0 40px; text-align: center; font-size: 18px; letter-spacing: 0.3em; opacity: 0.5; }
		#resurf-search .re-none { margin: 40px 0; text-align: center; font-size: 18px; opacity: 0.6; }
		html.resurf-full #resurf-search { top: calc(3.125vh + 30px); left: calc(6.25vw + 40px); right: calc(6.25vw + 40px); }
		/* a small window (ReSurf's, less its margins): closer to the edges */
		@media (max-width: 687px), (max-height: 471px) {
			#resurf-kinds { display: none; }
			#resurf-search { inset: 0 16px; }
		}
		/* glass (html.resurf-glass, from lib.rs): written on it as ReSurf's own page is, in the desk's white
		   ink and M PLUS 1p; no brush: the chosen title underlined */
		html.resurf-glass.resurf-search, html.resurf-glass.resurf-hold {
			--bg: #1f2023; --text: rgba(255, 255, 255, 0.8); --line: rgba(255, 255, 255, 0.5);
			--ink: rgba(255, 255, 255, 0.8); color-scheme: dark;
		}
		html.resurf-glass #resurf-search, html.resurf-glass #resurf-search .re-site { font-family: 'M PLUS 1p', sans-serif; }
		/* the pictures beside the links (⌘H puts them away): the links on the left, a short line, the pictures
		   on the right, the line as far from each as the list is from the window's side (--line, --gap: split()) */
		html.resurf-pics #resurf-search { left: var(--gap); right: calc(100% - var(--line) + var(--gap)); }
		html.resurf-pics #resurf-search > div { max-width: none; margin: 0; padding: 48px 0 64px; }
		#resurf-pictures, #resurf-line { display: none; }
		html.resurf-pics #resurf-pictures {
			display: block; position: fixed; top: 0; bottom: 0; left: calc(var(--line) + var(--gap)); right: var(--gap);
			overflow-y: auto; scrollbar-width: none;
			-webkit-mask-image: linear-gradient(to bottom, transparent, #000 40px, #000 calc(100% - 40px), transparent);
		}
		#resurf-pictures::-webkit-scrollbar { display: none; }
		#resurf-pictures ul { display: flex; flex-wrap: wrap; gap: 12px; margin: 0; padding: 48px 0 64px; list-style: none; }
		/* rows of the same height, each filled across; the last one left as it is */
		#resurf-pictures ul::after { content: ''; flex: 10 1 0; }
		#resurf-pictures li { flex: 1 1 auto; height: 132px; animation: re-rise 0.8s ease both; animation-delay: calc(var(--i, 0) * 0.08s); }
		@media (prefers-reduced-motion: reduce) { #resurf-pictures li { animation: none; } }
		#resurf-pictures a { display: block; height: 100%; outline: none; transition: opacity 200ms ease; }
		#resurf-pictures img { display: block; width: 100%; height: 100%; min-width: 80px; object-fit: cover; }
		#resurf-pictures a:hover { opacity: 0.75; }
		/* a picture taken: large in the pictures' place, what it is under it (as a file chosen in ReFile: its
		   picture, then each name small and spaced with its value beside it); a click on it opens its page */
		#resurf-view { display: none; }
		html.resurf-pics.resurf-viewing #resurf-pictures { visibility: hidden; }
		html.resurf-pics.resurf-viewing #resurf-view {
			display: flex; position: fixed; top: 0; bottom: 0; left: calc(var(--line) + var(--gap)); right: var(--gap);
			flex-direction: column; align-items: center; justify-content: center; gap: 28px; padding: 48px 0;
			box-sizing: border-box; animation: re-rise 0.5s ease both;
		}
		#resurf-view img {
			display: block; max-width: 100%; max-height: calc(100vh - 340px); min-height: 0; object-fit: contain;
			cursor: pointer; flex: 0 1 auto;
		}
		#resurf-view dl {
			display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 10px 24px; align-items: baseline;
			margin: 0; max-width: 100%; flex: none;
		}
		#resurf-view dt {
			font: 400 12px/18px 'Noto Sans JP', sans-serif; letter-spacing: 0.3em; text-transform: uppercase;
			color: var(--text); opacity: 0.55;
		}
		#resurf-view dd {
			margin: 0; font: 400 16px/23px 'M PLUS 1p', sans-serif; color: var(--text);
			overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
		}
		#resurf-view dd a { color: inherit; text-decoration: none; }
		#resurf-view dd a:hover { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; }
		@media (prefers-reduced-motion: reduce) { #resurf-view { animation: none !important; } }
		#resurf-pictures .re-none { margin: 48px 0; text-align: center; font-size: 15px; opacity: 0.5; }
		/* the line: as the one between a list and what is shown in the other Re apps, 2 wide, 128 tall, in the
		   middle of the height; dragged across (a double click puts it back), or ⌃⇧← / ⌃⇧→ */
		html.resurf-pics #resurf-line {
			display: block; position: fixed; z-index: 2; left: calc(var(--line) - 7px); width: 14px;
			top: calc(50% - 64px); height: 128px; cursor: col-resize;
		}
		#resurf-line::after {
			content: ''; position: absolute; left: 6px; top: 0; bottom: 0; width: 2px; background: var(--line); opacity: 0.5;
		}
		html.resurf-glass #resurf-line::after { background: rgba(255, 255, 255, 0.25); opacity: 1; }
		@media (max-width: 687px), (max-height: 471px) {
			html.resurf-pics #resurf-search { inset: 0 16px; }
			html.resurf-pics #resurf-search > div { max-width: 1040px; margin: 0 auto; padding: 48px 16px 64px; }
			html.resurf-pics #resurf-pictures, html.resurf-pics #resurf-line, html.resurf-pics #resurf-view { display: none !important; }
		}
		html.resurf-glass #resurf-search li.re-on .re-title {
			background: none; color: var(--text); text-decoration: underline;
			text-decoration-thickness: 1.5px; text-underline-offset: 0.3em;
		}
	`;
	const style = document.createElement('style');
	style.textContent = css;
	document.documentElement.appendChild(style);
	document.documentElement.classList.add('resurf-hold');

	const isOut = (href) => {
		try {
			const u = new URL(href);
			return /^https?:$/.test(u.protocol) && !/(^|\.)google\.[a-z.]+$/.test(u.hostname) && !/(^|\.)(googleusercontent|gstatic)\.com$/.test(u.hostname);
		} catch {
			return false;
		}
	};
	// Google's own redirects (/url?q=…, /imgres?imgrefurl=…) → the page itself
	const target = (a) => {
		try {
			const u = new URL(a.href);
			if (/(^|\.)google\./.test(u.hostname)) {
				if (u.pathname === '/url') return u.searchParams.get('q') || u.searchParams.get('url') || '';
				if (u.pathname === '/imgres') return u.searchParams.get('imgrefurl') || '';
			}
		} catch {}
		return a.href;
	};
	// textContent: innerText is empty while the page is held hidden
	const text = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
	const resultsRoot = (doc = document) => doc.querySelector('#rso') || doc.querySelector('#search') || doc.querySelector('#main') || doc.body;

	/** the results in a page: this one, or one fetched (the next ten, as the list scrolls) */
	function findPages(doc = document) {
		const root = resultsRoot(doc);
		const heads = [...root.querySelectorAll('h3, [role="heading"][aria-level="3"]')];
		const seen = new Set();
		const found = [];
		for (const heading of heads) {
			const title = text(heading);
			// its link: the one around it, or else the first one out of Google in the block it sits in
			let a = heading.closest('a[href]');
			for (let up = heading.parentElement; !a && up && up !== root; up = up.parentElement) {
				a = [...up.querySelectorAll('a[href]')].find((l) => isOut(target(l))) || null;
			}
			if (!a || !title) continue;
			const href = target(a);
			if (!isOut(href) || seen.has(href)) continue;
			// the result: the biggest block around it that holds no other result's heading
			let box = a.contains(heading) ? a : heading;
			while (box.parentElement && box.parentElement !== root && heads.filter((h) => box.parentElement.contains(h)).length <= 1) {
				box = box.parentElement;
			}
			// its line: the longest piece of text in it that isn't the link or the heading
			let line = '';
			for (const el of box.querySelectorAll('div, span')) {
				if (el.contains(heading) || a.contains(el) || heading.contains(el) || el.querySelector('div, style, script')) continue;
				if (el.closest('[aria-hidden="true"]')) continue;
				try {
					if ((doc.defaultView || window).getComputedStyle(el).display === 'none') continue;
				} catch {}
				const t = text(el);
				if (t.length > line.length && t !== title && !/^https?:\/\//.test(t)) line = t;
			}
			seen.add(href);
			found.push({ href, title, line });
		}
		return found;
	}


	// pictures: Google's thumbnails (inline data or encrypted-tbn), each with the page it comes from (its
	// block's data-lpage), read out of Google's Images page for the same words
	/** What Google keeps of each picture in its page's scripts, by its id: the picture itself at full size and
	 * its size, the site and the file's weight, the page it is on and that page's title */
	function pictureDetails(doc) {
		const out = new Map();
		const code = [...doc.scripts].map((el) => el.textContent).join('\n');
		const word = (w) => {
			try {
				return JSON.parse('"' + w + '"');
			} catch {
				return w;
			}
		};
		const head = /\[[01],"([\w-]+)",\["(https:[^"]+)",(\d+),(\d+)\],\["(https?:[^"]+)",(\d+),(\d+)\]/g;
		let m;
		while ((m = head.exec(code))) {
			if (out.has(m[1])) continue;
			// the rest of it: up to the next picture's
			let rest = code.slice(head.lastIndex, head.lastIndex + 4000);
			const next = rest.search(/\[[01],"[\w-]+",\["https:/);
			if (next > 0) rest = rest.slice(0, next);
			const site = rest.match(/"2000":\[null,"([^"]*)","([^"]*)"\]/);
			const page = rest.match(/"2003":\[null,"[^"]*","([^"]*)","([^"]*)"/);
			out.set(m[1], {
				thumb: word(m[2]), thumbRatio: Number(m[4]) / Number(m[3]) || 0,
				full: word(m[5]), height: Number(m[6]), width: Number(m[7]),
				host: site ? word(site[1]) : '', weight: site ? word(site[2]) : '',
				page: page ? word(page[1]) : '', title: page ? word(page[2]) : '',
			});
		}
		return out;
	}

	function findPictures(doc = document) {
		const root = resultsRoot(doc);
		const seen = new Set();
		const found = [];
		const details = pictureDetails(doc);
		const usable = (src) => /^(data:image\/(jpeg|png|webp|gif)|https:\/\/encrypted-tbn)/.test(src);
		// each picture's block (data-lpage: the page it is on); those further down not drawn yet (Google puts
		// them in as they scroll into sight): their thumbnails out of the page's data
		for (const box of root.querySelectorAll('[data-lpage]')) {
			const href = box.getAttribute('data-lpage') || '';
			if (!isOut(href)) continue;
			const more = details.get(box.getAttribute('data-docid') || '') || {};
			// the picture: the first one in it (the site's little icon comes after)
			const img = box.querySelector('img');
			const drawn = img ? img.currentSrc || img.src || '' : '';
			const src = usable(drawn) && (img.getBoundingClientRect().width >= 60 || (img.naturalWidth || 0) >= 60) ? drawn : more.thumb || '';
			if (!src || seen.has(href + src)) continue;
			seen.add(href + src);
			const w = (usable(drawn) && (img.naturalWidth || img.getBoundingClientRect().width)) || 0;
			const h = (usable(drawn) && (img.naturalHeight || img.getBoundingClientRect().height)) || 0;
			// the title and the site's name as Google writes them under the picture
			const words = [...box.querySelectorAll('div, span')].filter((el) => el.children.length === 0).map(text).filter(Boolean);
			found.push({
				href, src, ...more, ratio: w && h ? w / h : more.thumbRatio || (more.width && more.height ? more.width / more.height : 1),
				title: more.title || words[0] || img?.alt || '',
				// the site's name: the last of the words under it (the first is the page's title)
				name: words.length > 1 ? words[words.length - 1] : '',
			});
		}
		return found;
	}

	const find = findPages;
	const enough = 3;

	function site(href) {
		const u = new URL(href);
		const parts = u.pathname.split('/').filter(Boolean).map((p) => {
			try {
				return decodeURIComponent(p);
			} catch {
				return p;
			}
		});
		return [u.hostname.replace(/^www\./, ''), ...parts].join(' › ');
	}

	/** no buttons at the sides: an empty place for them (the page lays itself out the same) */
	function kinds() {
		const box = document.createElement('div');
		box.id = 'resurf-kinds';
		return box;
	}
	function list(results) {
		const ol = document.createElement('ol');
		for (const [i, r] of results.entries()) {
			const li = document.createElement('li');
			// the first ones one after another, the rest (out of sight below) with the last of them
			li.style.setProperty('--i', String(Math.min(i, 8)));
			const a = document.createElement('a');
			a.className = 're-result';
			a.href = r.href;
			const title = document.createElement('span');
			title.className = 're-title';
			title.textContent = r.title;
			const where = document.createElement('span');
			where.className = 're-site';
			where.textContent = site(r.href);
			const words = document.createElement('span');
			words.className = 're-words';
			words.append(title, where);
			if (r.line) {
				const p = document.createElement('p');
				p.className = 're-line';
				p.textContent = r.line;
				words.append(p);
			}
			a.append(words);
			li.append(a);
			ol.append(li);
		}
		return ol;
	}


	function render(results) {
		const main = document.createElement('main');
		main.id = 'resurf-search';
		const items = list(results);
		const column = document.createElement('div');
		column.append(items);
		if (!results.length) {
			const none = document.createElement('p');
			none.className = 're-none';
			none.textContent = 'Nothing found.';
			column.append(none);
		}

		main.append(column);
		const { side, prevAt, nextAt } = sides(results.length);
		// the early buttons give way to these (in the same moment, nothing blinks)
		early?.remove();
		early = null;
		const { pane, line, view } = pictures();
		document.body.append(main, side, pane, line, view);
		// Google's scripts may redraw the body later: ours stays
		new MutationObserver(() => {
			for (const el of [main, side, pane, line, view]) if (!el.isConnected) document.body.append(el);
		}).observe(document.documentElement, { childList: true, subtree: true });
		finishRender(main, items, prevAt, nextAt);
		endless(main, items, results);
	}

	// ── the pictures beside the links, and the line between them ──

	const store = (key, value) => {
		try {
			value === null ? localStorage.removeItem(key) : localStorage.setItem(key, String(value));
		} catch {}
	};
	const stored = (key) => {
		try {
			return localStorage.getItem(key);
		} catch {
			return null;
		}
	};
	// where the line stands, as a share of the page's width: a little left of the middle, the pictures wider
	const PLAIN = 0.42;
	let share = Number(stored('resurf.split')) || PLAIN;
	/** the line and the gaps put where the share says: as far from the line to each side as from the window's
	 * side to the list (the other Re apps' spacing), neither side narrower than it can be */
	function split() {
		const W = innerWidth;
		const gap = Math.max(28, (W / 2) * 0.1);
		const least = 2 * gap + 140;
		const at = W > 2 * least ? Math.min(Math.max(W * share, least), W - least) : W / 2;
		document.documentElement.style.setProperty('--gap', gap + 'px');
		document.documentElement.style.setProperty('--line', at + 'px');
	}
	const setShare = (s) => {
		share = Math.min(Math.max(s, 0.15), 0.8);
		store('resurf.split', share);
		split();
	};
	const showPictures = (on) => {
		document.documentElement.classList.toggle('resurf-pics', on);
		if (!on) document.documentElement.classList.remove('resurf-viewing');
		store('resurf.pictures', on ? null : 'off');
	};
	// ⌘H (ReSurf): the pictures away, the links the whole width, or back
	window.__resurfPictures = () => showPictures(!document.documentElement.classList.contains('resurf-pics'));

	function pictures() {
		const pane = document.createElement('div');
		pane.id = 'resurf-pictures';
		const ul = document.createElement('ul');
		pane.append(ul);
		const line = document.createElement('div');
		line.id = 'resurf-line';
		split();
		addEventListener('resize', split);
		showPictures(stored('resurf.pictures') !== 'off');
		line.addEventListener('mousedown', (e) => {
			e.preventDefault();
			const move = (m) => setShare(m.clientX / innerWidth);
			const up = () => {
				removeEventListener('mousemove', move, true);
				removeEventListener('mouseup', up, true);
			};
			addEventListener('mousemove', move, true);
			addEventListener('mouseup', up, true);
		});
		line.addEventListener('dblclick', () => {
			store('resurf.split', null);
			share = PLAIN;
			split();
		});
		// Google's Images page for the same words, read out of sight; each picture opens the page it is from
		const p = new URLSearchParams(params);
		p.set('udm', '2');
		p.delete('start');
		const view = document.createElement('div');
		view.id = 'resurf-view';
		let shown = [];
		let open = -1;
		const close = () => {
			open = -1;
			document.documentElement.classList.remove('resurf-viewing');
		};
		const go = (r) => (location.href = r.href);
		/** the i-th picture large, what it is under it; at full size once that has come (the small one till then) */
		const look = (i) => {
			if (i < 0 || i >= shown.length) return;
			open = i;
			const r = shown[i];
			view.replaceChildren();
			const big = document.createElement('img');
			big.src = r.src;
			big.alt = r.title;
			big.title = site(r.href);
			big.addEventListener('click', () => go(r));
			// as large as the room lets it be, the small one drawn up to that size until the full one comes
			const ratio = r.width && r.height ? r.width / r.height : r.ratio || 1;
			big.dataset.ratio = String(ratio);
			if (r.full) {
				const full = new Image();
				full.onload = () => open === i && (big.src = r.full);
				full.src = r.full;
			}
			const dl = document.createElement('dl');
			const row = (name, value, link) => {
				if (!value) return;
				const dt = document.createElement('dt');
				dt.textContent = name;
				const dd = document.createElement('dd');
				if (link) {
					const a = document.createElement('a');
					a.href = link;
					a.textContent = value;
					dd.append(a);
				} else dd.textContent = value;
				dl.append(dt, dd);
			};
			row('Title', r.title);
			row('Site', r.name || r.host || new URL(r.href).hostname.replace(/^www\./, ''));
			row('Size', [r.width && r.height ? `${r.width} × ${r.height}` : '', r.weight].filter(Boolean).join(' · '));
			row('Link', site(r.href), r.href);
			view.append(big, dl);
			fit();
			// again from its start, as it rises
			view.style.animation = 'none';
			void view.offsetWidth;
			view.style.animation = '';
			document.documentElement.classList.add('resurf-viewing');
			fit();
		};
		function fit() {
			const big = view.querySelector('img');
			if (!big) return;
			const ratio = Number(big.dataset.ratio) || 1;
			const room = view.clientWidth || innerWidth / 2;
			const tall = Math.max(120, innerHeight - 340);
			const w = Math.min(room, tall * ratio, Infinity);
			big.style.width = Math.round(w) + 'px';
			big.style.height = Math.round(w / ratio) + 'px';
		}
		addEventListener('resize', fit);
		// a click beside the picture and what it is: back to them all
		view.addEventListener('click', (e) => e.target === view && close());
		// Esc back to them all; ← / → the picture before or after (not the page of links, while one is open)
		addEventListener('keydown', (e) => {
			if (open < 0 || !document.documentElement.classList.contains('resurf-viewing') || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
			if (e.key === 'Escape') close();
			else if (e.key === 'ArrowLeft') look(Math.max(0, open - 1));
			else if (e.key === 'ArrowRight') look(Math.min(shown.length - 1, open + 1));
			else if (e.key === 'Enter') go(shown[open]);
			else return;
			e.preventDefault();
			e.stopImmediatePropagation();
		}, true);
		const known = new Set();
		/** pictures put at the grid's end (the ones already in it left out); how many were new */
		const add = (found) => {
			const fresh = found.filter((r) => !known.has(r.href) && !known.has(r.src));
			const from = shown.length;
			for (const [k, r] of fresh.entries()) {
				const i = from + k;
				known.add(r.href);
				known.add(r.src);
				shown.push(r);
				const li = document.createElement('li');
				li.style.setProperty('--i', String(Math.min(k, 24)));
				// as wide as the picture is at the row's height, so the rows fill across without cutting much
				li.style.flexBasis = Math.round(132 * Math.min(Math.max(r.ratio || 1, 0.6), 2.4)) + 'px';
				const a = document.createElement('a');
				a.href = r.href;
				a.title = r.title || site(r.href);
				const img = document.createElement('img');
				img.src = r.src;
				img.alt = r.title;
				a.append(img);
				// once: large, with what it is; a click on it then opens its page
				a.addEventListener('click', (e) => {
					e.preventDefault();
					look(i);
				});
				li.append(a);
				ul.append(li);
			}
			return fresh.length;
		};
		// Google's Images pages one after another (start=10, 20 …, as its own next link counts them, each
		// bringing about a hundred): the next read ahead, out of sight, and put in as the grid scrolls near its
		// end, as the links go on; until a couple of pages in a row bring nothing new
		const page = (start) => {
			const q = new URLSearchParams(p);
			if (start) q.set('start', String(start));
			return readPage(location.href.split('?')[0] + '?' + q.toString(), findPictures, 6);
		};
		let next = 10;
		let coming = null;
		let loading = false;
		let ended = false;
		let empty = 0;
		const near = () => pane.scrollTop + pane.clientHeight > pane.scrollHeight - 1200;
		async function more() {
			if (loading || ended || !coming || !near()) return;
			loading = true;
			const found = await coming.catch(() => []);
			empty = add(found) ? 0 : empty + 1;
			next += 10;
			if (empty >= 2 || next > 400) ended = true;
			coming = ended ? null : page(next);
			loading = false;
			setTimeout(more, 60);
		}
		page(0).then((found) => {
			add(found);
			if (!found.length) {
				const none = document.createElement('p');
				none.className = 're-none';
				none.textContent = 'No pictures.';
				pane.append(none);
				return;
			}
			coming = page(next);
			pane.addEventListener('scroll', more, { passive: true });
			const every = setInterval(() => (pane.isConnected && !ended ? more() : ended && clearInterval(every)), 700);
		});
		return { pane, line, view };
	}

	/** Google's page at `url`, opened out of sight (an iframe of the same site: Google draws its results with
	 * its scripts, so a page only fetched has none), its results read once they stop coming; then it goes.
	 * Sandboxed: it can't take the tab away. */
	function readPage(url, finder = findPages, least = enough) {
		return new Promise((resolve) => {
			const f = document.createElement('iframe');
			f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
			f.setAttribute('aria-hidden', 'true');
			f.tabIndex = -1;
			f.style.cssText = 'position:fixed;left:-10000px;top:0;width:1000px;height:2400px;border:0;visibility:hidden;pointer-events:none';
			f.src = url;
			const begun = Date.now();
			let last = -1;
			let still = 0;
			const look = () => {
				let found = [];
				try {
					if (f.contentDocument?.body) found = finder(f.contentDocument);
				} catch {}
				still = found.length >= least && found.length === last ? still + 1 : 0;
				last = found.length;
				if (still >= 2 || Date.now() - begun > 8000) {
					f.remove();
					return resolve(found);
				}
				setTimeout(look, 250);
			};
			document.documentElement.append(f);
			setTimeout(look, 500);
		});
	}

	/** Scrolled near the list's end, the next ten come in under it (Google's next page, read as this one
	 * was, the ones already shown left out); until a few pages in a row bring nothing new. */
	function endless(main, items, results) {
		const shown = new Set(results.map((r) => r.href));
		let next = (Number(params.get('start')) || 0) + 10;
		let loading = false;
		let ended = !results.length;
		let empty = 0;
		const more = document.createElement('p');
		more.className = 're-more';
		more.textContent = '⋯';
		more.hidden = true;
		items.after(more);
		const near = () => main.scrollTop + main.clientHeight > main.scrollHeight - 900;
		// the next page read ahead, while this one is looked at: there when the list is scrolled to its end
		const ahead = () => {
			const p = new URLSearchParams(params);
			p.set('start', String(next));
			next += 10;
			return readPage(location.href.split('?')[0] + '?' + p.toString());
		};
		let coming = ended ? null : ahead();
		async function load() {
			if (loading || ended || !coming || !near()) return;
			loading = true;
			more.hidden = false;
			try {
				const found = (await coming).filter((r) => !shown.has(r.href));
				empty = found.length ? 0 : empty + 1;
				if (empty >= 2 || next > 400) ended = true;
				coming = ended ? null : ahead();
				found.forEach((r) => shown.add(r.href));
				// they rise one after another, as the first ones did
				const ol = list(found);
				[...ol.children].forEach((li, k) => {
					li.style.setProperty('--i', String(Math.min(k, 8) * 0.4));
					items.append(li);
				});
			} catch {
				ended = true;
			}
			loading = false;
			more.hidden = true;
			// a list still too short to scroll: the next ten too
			setTimeout(load, 60);
		}
		main.addEventListener('scroll', load, { passive: true });
		// and now and then besides (a scroll the page wasn't told of: the window out of sight, a key held)
		const every = setInterval(() => (main.isConnected && !ended ? load() : ended && clearInterval(every)), 700);
		setTimeout(load, 60);
	}

	/** The buttons at the sides: the kinds; and where the pages before and after are (← / →). Pages: Google's counted by start= (ten results
	 * at a time, or as many pictures as came), Marginalia's by page= (from 1, and it says how many there are). */
	function sides(found) {
		const side = kinds();
		let prevAt = null;
		let nextAt = null;
		const at = (key, n, first) => {
			const p = new URLSearchParams(params);
			n > first ? p.set(key, String(n)) : p.delete(key);
			// (not location.origin: a resurf: address has none)
			return location.href.split('?')[0] + '?' + p.toString();
		};
		const start = Number(params.get('start')) || 0;
		if (start > 0) prevAt = at('start', Math.max(0, start - 10), 0);
		nextAt = at('start', start + 10, 0);
		// the pages turn with ← / → (no buttons)
		return { side, prevAt, nextAt };
	}

	function finishRender(main, items, prevAt, nextAt) {
		document.documentElement.classList.add('resurf-search');
		document.title = query;
		// Google puts the cursor in its search box, now hidden: out of it, so the keys reach the page
		if (document.activeElement && document.activeElement !== document.body && !main.contains(document.activeElement)) {
			document.activeElement.blur();
		}

		// (the list grows as it scrolls: its items counted each time)
		let all = [...items.children];
		let chosen = -1;
		const choose = (i) => {
			all = [...items.children];
			all[chosen]?.classList.remove('re-on');
			chosen = Math.max(0, Math.min(all.length - 1, i));
			all[chosen].classList.add('re-on');
			all[chosen].scrollIntoView({ block: 'nearest' });
		};
		addEventListener('keydown', (e) => {
			// ⌃⇧← / ⌃⇧→: the line between the links and the pictures a step that way
			if (e.ctrlKey && e.shiftKey && !e.metaKey && !e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
				if (document.documentElement.classList.contains('resurf-pics')) setShare(share + (e.key === 'ArrowRight' ? 0.02 : -0.02));
				e.preventDefault();
				e.stopImmediatePropagation();
				return;
			}
			// Google's own (hidden) search box may hold the focus: only a field of ours would keep the keys
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			const field = document.activeElement;
			if (/^(INPUT|TEXTAREA)$/.test(field?.tagName) && main.contains(field)) return;
			// ↑ / ↓ a result, ← / → a page
			if (e.key === 'ArrowDown') choose(chosen + 1);
			else if (e.key === 'ArrowUp') choose(chosen - 1);
			else if (e.key === 'Enter' && chosen >= 0) location.href = all[chosen].querySelector('a').href;
			else if (e.key === 'ArrowLeft' && prevAt) location.href = prevAt;
			else if (e.key === 'ArrowRight' && nextAt) location.href = nextAt;
			else return;
			e.preventDefault();
			// and not Google's: it would put them into its hidden search box
			e.stopImmediatePropagation();
		}, true);
	}

	// Google draws its results with scripts, some after the page has loaded: look each time the page
	// changes, and draw ours once there are enough and no new ones for a moment
	let done = false;
	let count = 0;
	// the buttons at the sides from the start, while the results are still coming
	let early = null;
	function showEarly() {
		if (early || done || !document.body) return;
		early = sides(0).side;
		document.body.append(early);
	}
	let settle = 0;
	function finish() {
		if (done) return;
		done = true;
		watch.disconnect();
		const results = find();
		if (results.length >= enough) render(results);
		// Google's own page after all: no buttons of ours
		early?.remove();
		early = null;
		document.documentElement.classList.remove('resurf-hold');
	}
	function look() {
		if (done || !document.body) return;
		showEarly();
		const n = find().length;
		if (n !== count) {
			count = n;
			clearTimeout(settle);
			if (n >= enough) settle = setTimeout(finish, 300);
		}
	}
	let queued = false;
	const watch = new MutationObserver(() => {
		if (queued) return;
		queued = true;
		setTimeout(() => ((queued = false), look()), 50);
	});
	watch.observe(document.documentElement, { childList: true, subtree: true });
	// the focus page has all it holds as soon as it is read
	addEventListener('DOMContentLoaded', look);
	addEventListener('load', () => setTimeout(look, 100));
	// never a blank page for long, whatever Google sends
	setTimeout(finish, 4000);
})();
