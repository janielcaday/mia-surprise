(function () {
var me = document.currentScript, page = me.getAttribute('data-packed-page'), modules = me.hasAttribute('data-packed-modules');
me.remove();
var ROOT = 'https://packed.invalid/', ID = 'packed-file:', files = Object.create(null), blobs = window.__resourceBlobs || {}, any = false;
Object.keys(window.__resources || {}).forEach(function (k) { if (k.indexOf(ID) === 0) { files[k.slice(ID.length)] = window.__resources[k]; any = true; } });
var enc = function (p) { return p.split('/').map(encodeURIComponent).join('/'); };
var spell = function (p) { return p.replace(/[%?#\\\t\n\r]/g, encodeURIComponent); };
var dec = function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } };
var base = ROOT + spell(page), here = location.href.split(/[?#]/)[0], depth = page.split('/').length - 1, served = /^https?:$/.test(location.protocol);
var baseTag = document.querySelector('base[href]');
try { if (baseTag) base = new URL(baseTag.getAttribute('href'), base).href; } catch (e) {}
var folders = [];
try { for (var up = './'; folders.length <= depth; up += '../') folders.push([new URL(up, here).href, new URL(up, ROOT + spell(page)).href]); } catch (e) {}
var moved = function (s, from) { for (var i = 0; i < folders.length; i += 1) if (s.indexOf(folders[i][from]) === 0) return folders[i][1 - from] + s.slice(folders[i][from].length); return s; };

var named = function (v) {
var s = String(v), u;
if (/^(data|blob|about|javascript):/i.test(s)) return null;
s = s.trim();
if (s === '' || s.charAt(0) === '#' || s.split(/[?#]/)[0] === here) return null;
try { u = new URL(moved(s, 0), base); } catch (e) { return null; }
return u.href.indexOf(ROOT) === 0 ? { path: u.pathname.slice(1).split('/').map(dec).join('/'), search: u.search, hash: u.hash } : null;
};
var one = function (v) { var n = v == null ? null : named(v), u = n && files[n.path]; return u ? u + n.hash : v; };
var linked = folders.length > 0 && window.__packedPages;
var at = function (path, search, hash) { return here + (path === page && page === linked.first ? search : '?__page=' + encodeURIComponent(path) + search.replace('?', '&')) + hash; };
var toPage = function (v) {
var n = linked && v != null ? named(v) : null, path = n && n.path.replace(/(^|\/)$/, '$1index.html');
return n && (path === linked.first || linked.others.indexOf(path) >= 0) ? at(path, n.search, n.hash) : v;
};
document.querySelectorAll('meta[data-packed-refresh]').forEach(function (m) {
var again = document.createElement('meta');
again.httpEquiv = 'refresh';
again.content = m.content.replace(/(url\s*=\s*["']?)([^"']*)/i, function (all, lead, to) { return lead + toPage(to); });
m.replaceWith(again);
});
var set = function (v) { return String(v).split(',').map(function (part) { return part.replace(/\S+/, one); }).join(','); };
var css = function (v) {
var s = String(v);
return s.indexOf('url(') < 0 && s.indexOf('@import') < 0 && s.indexOf('image-set(') < 0 ? v : s.replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^"'()\s][^()]*))\s{0,9}\)|(@import\s+|image-set\(\s*|x\s*,\s*)(?:"([^"]*)"|'([^']*)')/gi, function (m, a, b, c, lead, d, e) {
var was = (a || b || c || d || e || '').trim(), now = one(was);
return now === was ? m : (lead || '') + 'url("' + now + '")';
});
};

var nativeFetch = window.fetch;
window.fetch = function (input, init) {
var req = input instanceof Request, method = String((init && init.method) || (req && input.method) || 'GET').toUpperCase();
var n = method === 'GET' || method === 'HEAD' ? named(req ? input.url : input) : null, u = n && files[n.path], blob = u && blobs[u];
if (blob) return Promise.resolve(new Response(method === 'HEAD' ? null : blob, { headers: { 'content-type': blob.type, 'content-length': String(blob.size) } }));
if (u) return nativeFetch.call(window, u);
if (n && (!served || String(req ? input.url : input).indexOf(ROOT) === 0)) return Promise.resolve(new Response('', { status: 404 }));
return nativeFetch.apply(window, arguments);
};

if (any || linked) {
var open = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (method, url) {
var args = Array.prototype.slice.call(arguments);
if (/^get$/i.test(method)) args[1] = one(url);
return open.apply(this, args);
};
[['Worker', 0, one], ['SharedWorker', 0, one], ['Audio', 0, one], ['FontFace', 1, function (v) { return typeof v === 'string' ? css(v) : v; }]].forEach(function (c) {
if (typeof window[c[0]] === 'function') window[c[0]] = new Proxy(window[c[0]], { construct: function (t, args, made) { if (args.length > c[1]) args[c[1]] = c[2](args[c[1]]); return Reflect.construct(t, args, made); } });
});

var ATTRS = { img: { src: one, srcset: set }, source: { src: one, srcset: set }, video: { src: one, poster: one }, audio: { src: one }, track: { src: one }, script: { src: one }, link: { href: one, imagesrcset: set },
iframe: { src: toPage }, input: { src: one }, embed: { src: one }, object: { data: one }, image: { href: one, 'xlink:href': one }, use: { href: one, 'xlink:href': one }, feImage: { href: one, 'xlink:href': one } };
var TAGS = Object.keys(ATTRS).join(',') + ',style,[style*="url("]';
var rule = function (el, name) { var n = String(name).toLowerCase(), a = Object.prototype.hasOwnProperty.call(ATTRS, el.localName) ? ATTRS[el.localName] : null; return n === 'style' ? css : a && Object.prototype.hasOwnProperty.call(a, n) ? a[n] : null; };
var setAttr = Element.prototype.setAttribute, setAttrNS = Element.prototype.setAttributeNS;
Element.prototype.setAttribute = function (name, value) { var r = rule(this, name); return r && arguments.length > 1 ? setAttr.call(this, name, r(value)) : setAttr.apply(this, arguments); };
Element.prototype.setAttributeNS = function (ns, name, value) { var r = rule(this, name); return r && arguments.length > 2 ? setAttrNS.call(this, ns, name, r(value)) : setAttrNS.apply(this, arguments); };
var around = function (proto, prop, wrap) { var d = proto && Object.getOwnPropertyDescriptor(proto, prop); if (d && d.set) { d.set = wrap(d.set); Object.defineProperty(proto, prop, d); } };
[['HTMLImageElement', 'src', one], ['HTMLImageElement', 'srcset', set], ['HTMLSourceElement', 'src', one], ['HTMLSourceElement', 'srcset', set], ['HTMLMediaElement', 'src', one], ['HTMLVideoElement', 'poster', one],
['HTMLTrackElement', 'src', one], ['HTMLScriptElement', 'src', one], ['HTMLLinkElement', 'href', one], ['HTMLIFrameElement', 'src', toPage], ['HTMLInputElement', 'src', one], ['HTMLEmbedElement', 'src', one], ['HTMLObjectElement', 'data', one]].forEach(function (p) {
around(window[p[0]] && window[p[0]].prototype, p[1], function (native) { return function (v) { native.call(this, p[2](v)); }; });
});

var fix = function (el) {
var i, a, r, now;
if (el.localName === 'style') for (i = 0; i < el.childNodes.length; i += 1) { a = el.childNodes[i]; if (a.nodeType === 3 && (now = css(a.data)) !== a.data) a.data = now; }
for (i = 0; i < el.attributes.length; i += 1) { a = el.attributes[i]; r = rule(el, a.name); if (r && (now = r(a.value)) !== a.value) a.value = now; }
};
var fixAll = function (n) {
if (!n || !n.querySelectorAll) return;
if (n.nodeType === 1) fix(n);
for (var all = n.querySelectorAll(TAGS), i = 0; i < all.length; i += 1) fix(all[i]);
};
var watcher = new MutationObserver(function (records) {
var changed = new Set();
records.forEach(function (m) {
var t = m.target.nodeType === 3 ? m.target.parentNode : m.target;
if (t && t.nodeType === 1 && (m.type === 'attributes' || t.localName === 'style')) changed.add(t);
for (var i = 0; i < m.addedNodes.length; i += 1) fixAll(m.addedNodes[i]);
});
changed.forEach(fix);
});
var WATCH = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style'] };
watcher.observe(document, WATCH);
var attachShadow = Element.prototype.attachShadow;
Element.prototype.attachShadow = function () { var root = attachShadow.apply(this, arguments); watcher.observe(root, WATCH); return root; };
[Element.prototype, ShadowRoot.prototype].forEach(function (proto) { around(proto, 'innerHTML', function (native) { return function (v) { native.call(this, v); fixAll(this); }; }); });
var adjacent = Element.prototype.insertAdjacentHTML;
Element.prototype.insertAdjacentHTML = function () { adjacent.apply(this, arguments); if (!this.isConnected) fixAll(this.parentNode || this); };
['appendChild', 'insertBefore'].forEach(function (m) {
var native = Node.prototype[m];
Node.prototype[m] = function (node) { if (node && (node.localName === 'link' || node.localName === 'script')) fix(node); return native.apply(this, arguments); };
});
['insertRule', 'replace', 'replaceSync'].forEach(function (m) {
var native = CSSStyleSheet.prototype[m];
if (native) CSSStyleSheet.prototype[m] = function () { var args = Array.prototype.slice.call(arguments); if (args.length > 0) args[0] = css(args[0]); return native.apply(this, args); };
});
fixAll(document);

var shows = function (type) { return /^(image\/|video\/|audio\/|text\/plain)/.test(type) || (/^application\/pdf/.test(type) && window.navigator.pdfViewerEnabled !== false); };
var follow = function (e) {
var a = e.composedPath().filter(function (n) { return (n.localName === 'a' || n.localName === 'area') && n.hasAttribute('href'); })[0];
var was = a && !e.defaultPrevented && a.getAttribute('href'), to = was && toPage(was), name = null;
if (!was) return;
if (to === was) { to = one(was); name = a.getAttribute('download'); }
if (to === was) return;
var saves = to.indexOf('blob:') === 0 && !name && (name === '' || !shows((blobs[to.split('#')[0]] || {}).type));
setAttr.call(a, 'href', to);
if (saves) setAttr.call(a, 'download', named(was).path.split('/').pop());
setTimeout(function () { setAttr.call(a, 'href', was); if (saves) { if (name === null) a.removeAttribute('download'); else setAttr.call(a, 'download', name); } }, 0);
};
var lastly = function (type, then) { window.addEventListener(type, function () { window.addEventListener(type, then, { once: true }); setTimeout(function () { window.removeEventListener(type, then); }, 0); }, true); };
['click', 'auxclick', 'contextmenu'].forEach(function (type) { lastly(type, follow); });
['stopPropagation', 'stopImmediatePropagation'].forEach(function (m) {
var native = Event.prototype[m];
Event.prototype[m] = function () { if (this.type === 'click' || this.type === 'auxclick') follow(this); return native.call(this); };
});
var click = HTMLElement.prototype.click;
HTMLElement.prototype.click = function () { if (!this.isConnected) this.addEventListener('click', follow, { once: true }); return click.call(this); };
var openWindow = window.open;
window.open = function (url) { var args = Array.prototype.slice.call(arguments); if (url) args[0] = one(toPage(url)); return openWindow.apply(window, args); };
lastly('submit', function (e) {
var f = e.target, by = e.submitter, action = (by && by.getAttribute('formaction')) || Element.prototype.getAttribute.call(f, 'action') || page.split('/').pop();
var query = /^post$/i.test(Element.prototype.getAttribute.call(f, 'method')) ? '' : '?' + new URLSearchParams(new FormData(f, by)), wanted = action.split(/[?#]/)[0] + query, to = toPage(wanted);
if (e.defaultPrevented || to === wanted || /^dialog$/i.test(Element.prototype.getAttribute.call(f, 'method'))) return;
e.preventDefault();
openWindow.call(window, to, Element.prototype.getAttribute.call(f, 'target') || '_self');
});
var staying = function (url) { var u = new URL(url, location.href); return u.href.split(/[?#]/)[0] === here && !u.searchParams.has('__page') && page !== linked.first ? at(page, u.search, u.hash) : toPage(url); };
if (linked && window.navigation) window.navigation.addEventListener('navigate', function (e) {
var to = staying(e.destination.url);
if (to === e.destination.url || !e.cancelable || e.destination.sameDocument || e.navigationType === 'traverse') return;
e.preventDefault();
setTimeout(function () { location[e.navigationType === 'replace' ? 'replace' : 'assign'](to); }, 0);
});
if (linked) ['pushState', 'replaceState'].forEach(function (m) {
var native = history[m];
history[m] = function (state, title, url) { return url == null ? native.apply(history, arguments) : native.call(history, state, title, staying(url)); };
});

if (modules) {
var tag = document.querySelector('script[type="importmap" i]'), map = {};
try { map = (tag && JSON.parse(tag.textContent)) || {}; } catch (e) {}
var point = function (specifiers) {
Object.keys(specifiers || {}).forEach(function (k) {
var to = specifiers[k], n = typeof to === 'string' ? named(to) : null;
if (n && /\/$/.test(k)) Object.keys(files).forEach(function (p) { var rest = p.slice(n.path.length); [k + rest, k + enc(rest)].forEach(function (key) { if (p.indexOf(n.path) === 0 && !(key in specifiers)) specifiers[key] = files[p]; }); });
else if (n) specifiers[k] = one(to);
});
};
map.imports = map.imports || {};
point(map.imports);
Object.keys(map.scopes || {}).forEach(function (s) { point(map.scopes[s]); });
Object.keys(files).forEach(function (p) {
if (!/\.(m?js|json|css)$/i.test(p)) return;
var parts = spell(p).split('/');
parts.forEach(function (_, n) {
var spelt = new URL(ROOT + parts.map(function (s, i) { return i < n ? s.replace(/'/g, '%27') : s; }).join('/')).href;
map.imports[spelt] = map.imports[moved(spelt, 1)] = files[p];
});
});
if (tag) tag.textContent = JSON.stringify(map);
else { tag = document.createElement('script'); tag.type = 'importmap'; tag.textContent = JSON.stringify(map); document.head.appendChild(tag); }
}
}

var state = 'loading', loaded = document.readyState === 'complete', parsed = false;
var complete = function () { become('complete'); delete document.readyState; };
window.addEventListener('DOMContentLoaded', function (e) { if (e.isTrusted) e.stopImmediatePropagation(); });
window.addEventListener('load', function (e) {
if (!e.isTrusted) return;
loaded = true;
if (parsed) return complete();
var handler = window.onload;
window.onload = null;
setTimeout(function () { if (window.onload === null) window.onload = handler; }, 0);
}, true);
var waiting = [];
window.addEventListener = function (type) { if (!parsed && type === 'load' && (!this || this === window)) waiting.push(arguments); else EventTarget.prototype.addEventListener.apply(this || window, arguments); };
window.removeEventListener = function (type, fn) { waiting = waiting.filter(function (a) { return a[0] !== type || a[1] !== fn; }); EventTarget.prototype.removeEventListener.apply(this || window, arguments); };
document.addEventListener('readystatechange', function (e) { if (e.isTrusted) e.stopImmediatePropagation(); }, true);
Object.defineProperty(document, 'readyState', { configurable: true, get: function () { return state; } });
var become = function (s) { state = s; document.dispatchEvent(new Event('readystatechange')); };
if (document.body && document.body.hasAttribute('onload')) document.body.setAttribute('onload', document.body.getAttribute('onload'));
document.querySelectorAll('script[data-packed-spot]').forEach(function (s) { var spot = document.querySelector('template[data-packed-spot="' + s.getAttribute('data-packed-spot') + '"]'); s.removeAttribute('data-packed-spot'); if (spot) spot.replaceWith(s); });
document.querySelectorAll('script[data-packed-step]').forEach(function (s) { document.head.appendChild(s); });
Array.prototype.forEach.call(document.scripts, function (s) { s.replaceWith = function (n) { if (s.isConnected) Element.prototype.replaceWith.call(s, n); else (document.body || document.head).appendChild(n); }; });
var typed = Element.prototype.setAttribute;
Element.prototype.setAttribute = function (name, value) { if (state !== 'complete' && this.localName === 'script' && name === 'type' && value === 'module') this.async = false; return typed.apply(this, arguments); };

var readyBabel = function () {
var B = window.Babel;
var run = B && B.transformScriptTags;
if (run) B.transformScriptTags = function () { B.transformScriptTags = run; };
var plugins = window.Babel && /^7\./.test(window.Babel.version) && window.Babel.availablePlugins;
if (!plugins) return;
var kept = [plugins['transform-class-properties'] ? 'transform-class-properties' : 'proposal-class-properties', 'transform-flow-strip-types'].filter(function (p) { return plugins[p]; }).join(',');
var plain = function (preset) { return /^(react|flow|typescript|es2016|es2017|)$/.test(preset.trim()); };
for (var s = document.querySelectorAll('script[data-presets]:not([data-plugins])'), i = 0; kept && i < s.length; i += 1) {
if (/^text\/(babel|jsx)$/.test(s[i].type.split(';')[0]) && s[i].getAttribute('data-presets').split(',').every(plain)) s[i].setAttribute('data-plugins', kept);
}
};
var finish = function () {
var waits = Array.prototype.filter.call(document.querySelectorAll('img'), function (i) { return !i.complete && i.loading !== 'lazy'; }).map(function (i) {
return new Promise(function (done) { i.addEventListener('load', done); i.addEventListener('error', done); });
});
Promise.race([Promise.all(waits), new Promise(function (done) { setTimeout(done, 5000); })]).then(function () {
complete();
window.dispatchEvent(new Event('load'));
});
};
var wroteAfter = null, writer = null;
document.write = document.writeln = function () {
var at = document.currentScript, made = document.createRange().createContextualFragment(Array.prototype.join.call(arguments, ''));
if (at !== writer) { writer = wroteAfter = at; }
if (fixAll) fixAll(made);
made.querySelectorAll('script').forEach(function (s) {
s.async = false;
if (s.src.indexOf('blob:') === 0 && s.type !== 'module') try { var x = new XMLHttpRequest(); x.open('GET', s.src, false); x.send(); s.removeAttribute('src'); s.textContent = x.responseText; } catch (e) {}
});
var end = made.lastChild, inHead = wroteAfter && wroteAfter.parentNode === document.head;
if (inHead && made.querySelector(':not(script, link, style, meta, title, base)')) document.body.prepend(made);
else if (wroteAfter && wroteAfter.parentNode) wroteAfter.after(made);
else document.body.appendChild(made);
wroteAfter = end || wroteAfter;
};
window.__packedStep = function (step, last) {
if (step === 'parsed') { delete document.write; delete document.writeln; return become('interactive'); }
if (step === 'deferred') readyBabel();
if (!last) return;
delete window.__packedStep;
Promise.resolve().then(function () {
document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
parsed = true;
delete window.addEventListener;
delete window.removeEventListener;
waiting.forEach(function (a) { window.addEventListener.apply(window, a); });
if (loaded) setTimeout(finish, 0);
});
};
})();
