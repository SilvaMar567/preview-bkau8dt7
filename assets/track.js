/* Test copy: visitor counting is switched off. */
(function(){
'use strict';
var ID = 'off', COOKIE = 'cookieadmin_consent', DAYS = 365;
var LIVE = false, doc = document, root = doc.documentElement;
var on = false, loaded = false, bar = null, opener = null;

function answer(){ /* 'yes', 'no' or null when not asked yet */
  var m = doc.cookie.match(new RegExp('(?:^|; )' + COOKIE + '=([^;]*)')), v;
  if (m) try { v = JSON.parse(decodeURIComponent(m[1])); } catch(e){}
  if (v && typeof v === 'object') return v.accept || v.analytics ? 'yes' : 'no';
  return navigator.globalPrivacyControl ? 'no' : null; /* the browser already says "don't track me" */
}
function save(yes){
  doc.cookie = COOKIE + '=' + JSON.stringify(yes ? {accept:'true'} : {reject:'true'}) + '; expires=' + new Date(Date.now() + DAYS * 864e5).toUTCString() + '; path=/preview-bkau8dt7/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
}
function gtag(){ window.dataLayer.push(arguments); }
function start(){
  on = true; window['ga-disable-' + ID] = false;
  if (loaded) return; loaded = true;
  if (!LIVE){ console.info('[visitor counting] would start here, test only'); return; }
  window.dataLayer = window.dataLayer || [];
  gtag('js', new Date()); gtag('config', ID);
  var s = doc.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; doc.head.appendChild(s);
}
function stop(){
  on = false; window['ga-disable-' + ID] = true;
  doc.cookie.split('; ').forEach(function(c){ /* take Google's cookies away again */
    var n = c.split('=')[0]; if (!/^_ga/.test(n)) return;
    ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function(d){ doc.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d; });
  });
}
window.owsTrack = function(name, data){
  if (!on) return;
  if (LIVE) gtag('event', name, data || {}); else console.info('[visitor counting] test only, not sent:', name, JSON.stringify(data || {}));
};
doc.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-cookies],a[href^="tel:"],a[href^="mailto:"]'); if (!t) return;
  if (t.hasAttribute('data-cookies')){ e.preventDefault(); ask(t); return; }
  window.owsTrack(/^tel:/.test(t.getAttribute('href')) ? 'click_to_call' : 'click_email', {link_url:t.getAttribute('href'), page_path:location.pathname});
});

var css = '.ck{position:fixed;z-index:46;left:clamp(20px,4vw,72px);bottom:16px;width:min(392px,calc(100vw - 24px));padding:15px 20px 18px;background:#141210;border:1px solid rgba(237,230,218,.22);border-radius:14px;color:#EDE6DA;font:400 13.5px/1.5 Inter,system-ui,sans-serif;box-shadow:0 24px 60px -20px rgba(0,0,0,.8);transform:translateY(calc(100% + 40px));opacity:0;visibility:hidden;transition:transform .8s cubic-bezier(.2,.7,.2,1),opacity .5s,visibility 0s .8s}'
 + '.ck.on{transform:none;opacity:1;visibility:visible;transition:transform .8s cubic-bezier(.2,.7,.2,1),opacity .5s}'
 + '.ck h2{font:400 23px/1.1 "Instrument Serif",serif;letter-spacing:-.01em;margin:0 0 5px;color:#EDE6DA}'
 + '.ck p{margin:0;color:#A9A296}.ck p a{color:#EDE6DA;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(237,230,218,.4)}.ck p a:hover{text-decoration-color:#C9A25B}'
 + '.ck div{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}'
 + '.ck button{min-height:44px;padding:0 14px;border:1px solid rgba(237,230,218,.4);border-radius:99px;background:none;color:#EDE6DA;font:500 14px/1 Inter,system-ui,sans-serif;cursor:pointer;transition:background .35s,color .35s,border-color .35s,transform .2s}'
 + '.ck button:hover,.ck button:focus-visible{background:#EDE6DA;border-color:#EDE6DA;color:#0D0C0B}.ck button:active{transform:scale(.97)}'
 + '.ck :focus-visible{outline:1.5px solid #C9A25B;outline-offset:3px}'
 + 'html[data-ck] .minimap{opacity:0}'
 + 'html[data-ck] .follow{bottom:calc(var(--ck) + 18px)}@media(max-width:640px){html[data-ck] .follow{bottom:calc(var(--ck) + 28px)}}'
 /* anything wider than a phone: one slim line along the bottom, so it never sits on the headline or the price */
 + '@media(min-width:641px){.ck{left:0;right:0;bottom:0;width:auto;display:flex;align-items:center;gap:8px 24px;padding:7px clamp(20px,4vw,72px);border-width:1px 0 0;border-radius:0}.ck h2{font-size:21px;margin:0;white-space:nowrap}.ck p{flex:1}.ck div{margin:0;flex:none}.ck button{white-space:nowrap}}'
 + '@media(max-width:640px){.ck{left:12px;bottom:calc(12px + env(safe-area-inset-bottom));padding:16px 18px 18px}.ck h2{font-size:22px;margin-bottom:4px}.ck p{font-size:13px}.ck div{margin-top:12px}}'
 + '@media(prefers-reduced-motion:reduce){.ck,.ck.on{transition:none;transform:none}}';

function build(){
  var st = doc.createElement('style'); st.textContent = css; doc.head.appendChild(st);
  bar = doc.createElement('section'); bar.className = 'ck'; bar.setAttribute('aria-labelledby', 'ckH');
  bar.innerHTML = '<h2 id="ckH">Can we count this visit?</h2><p><span></span> <a href="/preview-bkau8dt7/privacy/#cookies">Privacy</a></p><div><button type="button">No thanks</button><button type="button">Yes, that\'s fine</button></div>';
  var b = bar.querySelectorAll('button');
  b[0].addEventListener('click', function(){ choose(false); }); b[1].addEventListener('click', function(){ choose(true); });
  var skip = doc.getElementById('skip'); if (skip) skip.after(bar); else doc.body.prepend(bar);
}
function ask(from){
  if (!bar) build();
  opener = from || null; var now = answer();
  bar.querySelector('span').textContent = (from && now ? 'Right now it\'s ' + (now === 'yes' ? 'on' : 'off') + '. ' : '') + 'Google Analytics shows us which pages people read. It only runs if you say yes.';
  void bar.offsetWidth; bar.classList.add('on');
  root.style.setProperty('--ck', bar.offsetHeight + 'px'); root.setAttribute('data-ck', '');
  if (from) bar.querySelector('button').focus({preventScroll:true});
}
function choose(yes){
  save(yes); if (yes) start(); else stop();
  var back = opener, had = bar.contains(doc.activeElement);
  bar.classList.remove('on'); root.removeAttribute('data-ck'); opener = null;
  if (back) back.focus({preventScroll:true}); else if (had) doc.activeElement.blur();
}

var a = answer();
if (a === 'yes') start();
else if (a === null){ var go = function(){ setTimeout(function(){ if (answer() === null) ask(); }, 1600); }; if (doc.readyState === 'complete') go(); else addEventListener('load', go); }
})();
