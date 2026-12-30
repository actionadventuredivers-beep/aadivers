/*!
 * Clair — AI dive assistant widget for Action Adventure Divers
 * https://actionadventuredivers-beep.github.io/aadivers/
 * 
 * Dependency-free, Shadow-DOM isolated, streaming-capable chat widget.
 * v1.1.0 — Lazy-load + FAQ cache + token optimization
 * 
 * Configure before load:
 *   <script>
 *     window.ClairConfig = { endpoint: '...', maxTokens: 300, temperature: 0.1, ... };
 *   </script>
 *   <script src="js/clair-faq-cache.js"></script>
 *   <script src="js/clair-widget.js"></script>
 * 
 * Lazy-load: call window.Clair.init() on first user interaction
 */
(function () {
  'use strict';

  if (window.__clairBooted) return;
  window.__clairBooted = true;

  // ---- Config with new token-optimization options ----
  var CFG = Object.assign(
    {
      endpoint: '',
      model: '',
      title: 'Clair',
      subtitle: 'Virtual assistant · Action Adventure Divers',
      avatarUrl: '',
      greeting:
        "Hi, I'm Clair, Action Adventure Divers' virtual assistant. Whether you're planning " +
        'your first dive or your hundredth, I can help with courses, trips, and bookings. ' +
        'What are you looking for today?',
      quickReplies: [
        'Help me choose a course',
        'What do dives cost?',
        "I haven't dived in years",
        'Where do you dive?'
      ],
      accent: '#2FD8C4',
      position: 'right',
      teaser: 'Need help planning your dive?',
      teaserDelay: 6000,
      persist: true,
      demo: false,
      systemPrompt: '',
      maxHistory: 20,
      // NEW: Token optimization options
      maxTokens: 300,
      temperature: 0.1,
      stop: ["\n\n", "Would you like", "Can I help", "Is there anything else"],
      contact: {
        phone: '+1 (758) 485-1317',
        tel: '+17584851317',
        email: 'info@aadivers.net',
        bookUrl: '/#contact'
      }
    },
    window.ClairConfig || {}
  );

  // ---- CSS (unchanged, kept for brevity) ----
  var CSS = ''
    + ':host{all:initial}'
    + '.cw,.cw *{box-sizing:border-box;margin:0;padding:0}'
    + '.cw{'
    + '--acc:' + CFG.accent + ';'
    + '--acc2:#1FA8B8;--bg1:#0A2331;--bg2:#061A24;--line:rgba(130,205,210,.14);'
    + '--txt:#E6F3F1;--mut:#8FB0B6;--err:#FF9B8A;'
    + 'position:fixed;bottom:0;z-index:2147483000;'
    + 'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,Roboto,Helvetica,Arial,sans-serif;'
    + 'font-size:15px;line-height:1.5;text-align:left;'
    + (CFG.position === 'left' ? 'left:22px;right:auto;' : 'right:22px;left:auto;')
    + '}'
    + '.cw button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}'
    + 'svg{display:block}'
    + '.lch{position:fixed;bottom:22px;width:58px;height:58px;border-radius:50%;'
    + 'display:grid;place-items:center;color:#04211D;'
    + 'background:linear-gradient(160deg,#4BE8D2,#16A2B4);'
    + 'box-shadow:0 12px 28px -8px rgba(35,200,190,.65),0 4px 12px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.45);'
    + 'transition:transform .22s cubic-bezier(.34,1.56,.64,1),box-shadow .22s ease;'
    + (CFG.position === 'left' ? 'left:22px;' : 'right:22px;')
    + '}'
    + '.lch:hover{transform:translateY(-2px) scale(1.04)}'
    + '.lch:active{transform:scale(.97)}'
    + '.lch:focus-visible{outline:2px solid #fff;outline-offset:3px}'
    + '.lch .ic-x{display:none}'
    + '.cw.open .lch .ic-x{display:block}'
    + '.cw.open .lch .ic-c{display:none}'
    + '.dot{position:absolute;top:-1px;right:-1px;width:14px;height:14px;border-radius:50%;'
    + 'background:#3BE38C;border:2.5px solid #071A24;box-shadow:0 0 0 0 rgba(59,227,140,.6);'
    + 'animation:pulse 2.4s infinite}'
    + '.cw.open .dot{opacity:0}'
    + '@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(59,227,140,.55)}70%{box-shadow:0 0 0 9px rgba(59,227,140,0)}100%{box-shadow:0 0 0 0 rgba(59,227,140,0)}}'
    + '.tsr{position:fixed;bottom:92px;max-width:250px;padding:11px 34px 11px 13px;border-radius:14px;'
    + 'background:rgba(12,42,54,.97);border:1px solid var(--line);color:var(--txt);font-size:13.5px;'
    + 'box-shadow:0 16px 34px -14px rgba(0,0,0,.8);backdrop-filter:blur(6px);'
    + 'opacity:0;transform:translateY(8px);pointer-events:none;transition:opacity .3s,transform .3s;'
    + (CFG.position === 'left' ? 'left:26px;' : 'right:26px;')
    + '}'
    + '.tsr.show{opacity:1;transform:none;pointer-events:auto}'
    + '.tsr b{color:var(--acc);font-weight:600}'
    + '.tsr .close{position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:6px;'
    + 'display:grid;place-items:center;color:var(--mut);font-size:15px;line-height:1}'
    + '.tsr .close:hover{background:rgba(255,255,255,.07);color:#fff}'
    + '.pn{position:fixed;bottom:92px;width:392px;height:640px;max-height:calc(100vh - 200px);'
    + 'display:flex;flex-direction:column;overflow:hidden;'
    + 'background:linear-gradient(180deg,var(--bg1),var(--bg2) 72%);'
    + 'border:1px solid var(--line);border-radius:20px;'
    + 'box-shadow:0 30px 70px -18px rgba(0,0,0,.8),0 2px 8px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.05);'
    + 'opacity:0;transform:translateY(14px) scale(.985);pointer-events:none;'
    + 'transition:opacity .26s ease,transform .26s cubic-bezier(.22,1,.36,1);'
    + (CFG.position === 'left' ? 'left:22px;' : 'right:22px;')
    + '}'
    + '.cw.open .pn{opacity:1;transform:none;pointer-events:auto}'
    + '@supports (height:100dvh){.pn{max-height:calc(100dvh - 200px)}}'
    + '.hd{position:relative;display:flex;align-items:center;gap:11px;padding:14px 12px 13px 14px;'
    + 'border-bottom:1px solid var(--line);'
    + 'background:radial-gradient(130% 150% at 0% 0%,rgba(47,216,196,.16),transparent 62%)}'
    + '.hd::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1px;'
    + 'background:linear-gradient(90deg,transparent,rgba(47,216,196,.45),transparent)}'
    + '.av{flex:0 0 auto;width:40px;height:40px;border-radius:13px;overflow:hidden;display:grid;place-items:center;'
    + 'background:linear-gradient(160deg,#123a4b,#0a2531);border:1px solid rgba(47,216,196,.38);'
    + 'color:var(--acc);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}'
    + '.av img{width:100%;height:100%;object-fit:cover}'
    + '.idn{flex:1 1 auto;min-width:0}'
    + '.idn .nm{font-size:15.5px;font-weight:650;color:var(--txt);letter-spacing:.1px}'
    + '.idn .st{font-size:11.5px;color:var(--mut);display:flex;align-items:center;gap:5px;margin-top:1px;'
    + 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.idn .st i{width:6px;height:6px;border-radius:50%;background:#3BE38C;flex:0 0 auto}'
    + '.hact{display:flex;gap:2px;flex:0 0 auto}'
    + '.hact button{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;color:var(--mut);'
    + 'transition:background .15s,color .15s}'
    + '.hact button:hover{background:rgba(255,255,255,.08);color:#fff}'
    + '.hact button:focus-visible{outline:2px solid var(--acc);outline-offset:1px}'
    + '.lg{flex:1 1 auto;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px 6px;'
    + 'display:flex;flex-direction:column;gap:9px;scrollbar-width:thin;scrollbar-color:rgba(120,190,195,.35) transparent}'
    + '.lg::-webkit-scrollbar{width:7px}'
    + '.lg::-webkit-scrollbar-thumb{background:rgba(120,190,195,.28);border-radius:9px}'
    + '.m{max-width:87%;padding:10px 13px;border-radius:15px;font-size:14.2px;line-height:1.55;'
    + 'overflow-wrap:anywhere;animation:pop .24s ease both}'
    + '@keyframes pop{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
    + '.m.a{align-self:flex-start;background:rgba(255,255,255,.058);border:1px solid rgba(255,255,255,.075);'
    + 'color:var(--txt);border-bottom-left-radius:5px}'
    + '.m.u{align-self:flex-end;background:linear-gradient(165deg,#43E4CF,#1BA5B6);color:#04211D;'
    + 'font-weight:550;border-bottom-right-radius:5px;box-shadow:0 6px 16px -8px rgba(35,200,190,.7)}'
    + '.m.e{align-self:flex-start;background:rgba(255,120,100,.11);border:1px solid rgba(255,140,120,.32);color:#FFCDC4}'
    + '.m a{color:var(--acc);text-decoration:underline;text-underline-offset:2px}'
    + '.m.u a{color:#04211D}'
    + '.m strong{font-weight:680}'
    + '.m ul{margin:4px 0 2px;padding-left:17px}'
    + '.m .p+.p,.m .p+ul,.m ul+.p{margin-top:8px}'
    + '.m li{margin:2px 0}'
    + '.m code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.6px;'
    + 'background:rgba(255,255,255,.09);padding:1px 5px;border-radius:5px}'
    + '.typ{align-self:flex-start;display:flex;gap:4px;padding:13px 15px;border-radius:15px;'
    + 'background:rgba(255,255,255,.058);border:1px solid rgba(255,255,255,.075);border-bottom-left-radius:5px}'
    + '.typ span{width:6px;height:6px;border-radius:50%;background:var(--mut);animation:bl 1.3s infinite}'
    + '.typ span:nth-child(2){animation-delay:.16s}.typ span:nth-child(3){animation-delay:.32s}'
    + '@keyframes bl{0%,80%,100%{opacity:.28;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}'
    + '.hf{align-self:flex-start;max-width:92%;border:1px solid var(--line);border-radius:14px;'
    + 'background:rgba(47,216,196,.06);padding:11px 13px;font-size:13.4px;color:var(--txt)}'
    + '.hf .t{font-weight:650;margin-bottom:4px;font-size:13px;color:var(--acc);letter-spacing:.2px}'
    + '.hf a{display:inline-block;margin:6px 8px 0 0;padding:6px 11px;border-radius:9px;'
    + 'background:rgba(255,255,255,.07);border:1px solid var(--line);color:var(--txt);'
    + 'text-decoration:none;font-size:12.8px;font-weight:550}'
    + '.hf a:hover{background:rgba(47,216,196,.16);border-color:rgba(47,216,196,.4)}'
    + '.chp{display:flex;flex-wrap:wrap;gap:7px;padding:2px 14px 10px}'
    + '.chp:empty{display:none;padding:0}'
    + '.chp button{border:1px solid rgba(47,216,196,.34);background:rgba(47,216,196,.07);'
    + 'color:#CFEDE9;font-size:12.9px;padding:7px 12px;border-radius:999px;transition:background .16s,transform .16s}'
    + '.chp button:hover{background:rgba(47,216,196,.18);transform:translateY(-1px)}'
    + '.chp button:focus-visible{outline:2px solid var(--acc);outline-offset:1px}'
    + '.cp{display:flex;align-items:flex-end;gap:8px;padding:10px 10px 8px;'
    + 'border-top:1px solid var(--line);background:rgba(3,16,22,.55)}'
    + '.cp textarea{flex:1 1 auto;resize:none;max-height:118px;min-height:42px;padding:10px 12px;'
    + 'border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05);'
    + 'color:var(--txt);font:inherit;font-size:14.2px;line-height:1.45;outline:none;transition:border-color .16s,background .16s}'
    + '.cp textarea::placeholder{color:#7A9AA0}'
    + '.cp textarea:focus{border-color:rgba(47,216,196,.55);background:rgba(255,255,255,.075)}'
    + '.snd{flex:0 0 auto;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;'
    + 'background:linear-gradient(160deg,#43E4CF,#18A6B7);color:#04211D;'
    + 'transition:transform .16s,opacity .16s,box-shadow .16s;box-shadow:0 6px 16px -8px rgba(35,200,190,.8)}'
    + '.snd:hover:not(:disabled){transform:translateY(-1px)}'
    + '.snd:disabled{opacity:.35;cursor:default;box-shadow:none}'
    + '.ft{font-size:10.7px;line-height:1.4;color:#6E8B91;text-align:center;padding:0 12px 9px;background:rgba(3,16,22,.55)}'
    + '.ft a{color:#8FB0B6}'
    + '.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'
    + '@media (max-width:540px){'
    + '.cw{left:0;right:0;bottom:0}'
    + '.lch{right:18px;bottom:18px;left:auto;width:56px;height:56px}'
    + '.tsr{right:16px;left:auto;bottom:86px}'
    + '.pn{left:0;right:0;bottom:0;width:100%;height:100%;height:100dvh;max-height:none;'
    + 'border-radius:0;border:0;transform:translateY(3%)}'
    + '.lg{padding-top:14px}'
    + '.cw.open .lch{display:none}'
    + '.cp{padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}'
    + '.ft{padding-bottom:calc(9px + env(safe-area-inset-bottom,0px))}'
    + '}'
    + '@media (prefers-reduced-motion:reduce){'
    + '.cw *{animation-duration:.001ms!important;animation-iteration-count:1!important;'
    + 'transition-duration:.001ms!important;scroll-behavior:auto!important}'
    + '}';

  // ---- Icons ----
  var ICON_CHAT = '<svg class="ic-c" width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">'
    + '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.6 9.6 0 0 1-2.6-.4L4 21l1.5-4.3A8.2 8.2 0 0 1 3.6 11 8.4 8.4 0 0 1 12 2.6a8.4 8.4 0 0 1 9 8.9Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>'
    + '<circle cx="8.6" cy="11.4" r="1.15" fill="currentColor"/><circle cx="12" cy="11.4" r="1.15" fill="currentColor"/>'
    + '<circle cx="15.4" cy="11.4" r="1.15" fill="currentColor"/></svg>';

  var ICON_X = '<svg class="ic-x" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">'
    + '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>';

  var ICON_RESET = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">'
    + '<path d="M20 11.5A8 8 0 1 1 17.6 5.9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="M20.4 4v5.2h-5.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var ICON_MASK = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">'
    + '<path d="M3 13.2c0-3.6 2-6.2 5.3-6.2h7.4c3.3 0 5.3 2.6 5.3 6.2 0 3-1.5 4.6-3.7 4.6-2 0-2.7-1.5-3.1-3.1-.2-.9-.7-1.3-1.6-1.3h-.2c-.9 0-1.4.4-1.6 1.3-.4 1.6-1.1 3.1-3.1 3.1C4.5 17.8 3 16.2 3 13.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'
    + '<path d="M5.5 4.2a7.5 7.5 0 0 1 13 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

  var ICON_SEND = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">'
    + '<path d="M4.2 11.6 20 4.5l-7.1 15.8-2-6.6-6.7-2.1Z" stroke="currentColor" stroke-width="1.85" '
    + 'stroke-linejoin="round" stroke-linecap="round"/></svg>';

  // ---- DOM Setup ----
  var host = document.createElement('div');
  host.setAttribute('data-clair', '');
  var root = host.attachShadow({ mode: 'open' });

  root.innerHTML = '<style>' + CSS + '</style>'
    + '<div class="cw" lang="en">'
    + '<button class="lch" type="button" aria-label="Open chat with Clair" aria-expanded="false" aria-controls="clair-panel">'
    + ICON_CHAT + ICON_X + '<span class="dot" aria-hidden="true"></span></button>'
    + '<div class="tsr" role="status"><b>Clair</b> · ' + esc(CFG.teaser) + '<button class="close" type="button" aria-label="Dismiss">&times;</button></div>'
    + '<section class="pn" id="clair-panel" role="dialog" aria-modal="false" aria-label="Chat with Clair, the Action Adventure Divers assistant">'
    + '<header class="hd">'
    + '<div class="av" aria-hidden="true">' + (CFG.avatarUrl ? '<img src="' + esc(CFG.avatarUrl) + '" alt="">' : ICON_MASK) + '</div>'
    + '<div class="idn"><div class="nm">' + esc(CFG.title) + '</div>'
    + '<div class="st"><i aria-hidden="true"></i>' + esc(CFG.subtitle) + '</div></div>'
    + '<div class="hact">'
    + '<button type="button" class="rst" aria-label="Start a new conversation" title="New conversation">' + ICON_RESET + '</button>'
    + '<button type="button" class="cls" aria-label="Close chat" title="Close">'
    + '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>'
    + '</button></div></header>'
    + '<div class="lg" role="log" aria-live="polite" aria-relevant="additions text" tabindex="0"></div>'
    + '<div class="chp" aria-label="Suggested questions"></div>'
    + '<form class="cp" novalidate>'
    + '<label class="sr" for="clair-input">Message Clair</label>'
    + '<textarea id="clair-input" rows="1" placeholder="Ask about courses, dives or booking…" '
    + 'maxlength="1200" enterkeyhint="send" autocomplete="off"></textarea>'
    + '<button class="snd" type="submit" aria-label="Send message" disabled>' + ICON_SEND + '</button>'
    + '</form>'
    + '<p class="ft">AI assistant · answers can be wrong. Safety questions? Call '
    + '<a href="tel:' + esc(CFG.contact.tel) + '">' + esc(CFG.contact.phone) + '</a></p>'
    + '</section></div>';

  var el = {
    wrap: root.querySelector('.cw'),
    launcher: root.querySelector('.lch'),
    teaser: root.querySelector('.tsr'),
    panel: root.querySelector('.pn'),
    log: root.querySelector('.lg'),
    chips: root.querySelector('.chp'),
    form: root.querySelector('.cp'),
    input: root.querySelector('#clair-input'),
    send: root.querySelector('.snd'),
    reset: root.querySelector('.rst'),
    close: root.querySelector('.cls')
  };

  // ---- State ----
  var STORE_KEY = 'clair.thread.v1';
  var state = { messages: [], busy: false, open: false, abort: null, greeted: false, initialized: false, handedOff: false };
  var timers = {};

  // ---- Utils ----
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmt(text) {
    var s = esc(text);
    var blocks = s.split(/\n{2,}/);
    var out = [];
    blocks.forEach(function (block) {
      var lines = block.split('\n');
      var buf = [];
      var list = null;
      function flushBuf() {
        if (buf.length) { out.push('<div class="p">' + buf.join('<br>') + '</div>'); buf = []; }
      }
      function flushList() {
        if (list) { out.push('<ul>' + list.join('') + '</ul>'); list = null; }
      }
      lines.forEach(function (line) {
        var bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
        if (bullet) {
          flushBuf();
          if (!list) list = [];
          list.push('<li>' + inline(bullet[1]) + '</li>');
          return;
        }
        flushList();
        buf.push(inline(line));
      });
      flushBuf();
      flushList();
    });
    return out.join('');
  }

  function inline(s) {
    return s
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|tel:[^\s)]+|\/[^\s)]*)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  }

  function scrollDown(force) {
    if (!el.log) return;
    var near = el.log.scrollHeight - el.log.scrollTop - el.log.clientHeight < 140;
    if (force || near) el.log.scrollTop = el.log.scrollHeight;
  }

  function addMessage(role, text, opts) {
    opts = opts || {};
    var node = document.createElement('div');
    node.className = 'm ' + (role === 'user' ? 'u' : role === 'error' ? 'e' : 'a');
    node.innerHTML = opts.raw ? esc(text) : fmt(text);
    el.log.appendChild(node);
    scrollDown(true);
    return node;
  }

  function addHandoff(reason, userText) {
    var digits = String(CFG.contact.tel || '').replace(/[^\d]/g, '');
    var base = 'https://wa.me/' + digits;
    var prefill = '';
    if (userText && String(userText).trim()) {
      var msg = "Hi, I'm interested via the website chat (Clair). I asked: " + String(userText).trim().slice(0, 200);
      prefill = '?text=' + encodeURIComponent(msg);
    }
    var card = document.createElement('div');
    card.className = 'hf';
    card.innerHTML =
      '<div class="t">Talk to the team (WhatsApp)</div>' +
      esc(reason || "Our team can take it from here on WhatsApp (best for booking/availability). If you want a live call, open WhatsApp and tap the call icon.") +
      '<div><a href="' + base + prefill + '" target="_blank" rel="noopener">WhatsApp ' + esc(CFG.contact.phone) + '</a>' +
      '<a href="mailto:' + esc(CFG.contact.email) + '">Email us</a>' +
      '<a href="' + esc(CFG.contact.bookUrl) + '">Booking form</a></div>';
    el.log.appendChild(card);
    scrollDown(true);
  }

  function setTyping(on) {
    var t = el.log.querySelector('.typ');
    if (on && !t) {
      t = document.createElement('div');
      t.className = 'typ';
      t.setAttribute('aria-label', 'Clair is typing');
      t.innerHTML = '<span></span><span></span><span></span>';
      el.log.appendChild(t);
      scrollDown(true);
    } else if (!on && t) { t.remove(); }
  }

  function setChips(list) {
    el.chips.innerHTML = '';
    (list || []).forEach(function (label) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.addEventListener('click', function () { send(label); });
      el.chips.appendChild(b);
    });
  }

  function save() {
    if (!CFG.persist) return;
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state.messages.slice(-24))); } catch (e) {}
  }

  function load() {
    if (!CFG.persist) return null;
    try { var raw = sessionStorage.getItem(STORE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  // ---- FAQ Cache Integration ----
  function checkFAQCache(question) {
    if (window.ClairFAQ && window.ClairFAQ.hasAnswer(question)) {
      return window.ClairFAQ.getAnswer(question);
    }
    return null;
  }

  // ---- Contact sign-off: every LLM reply ends with a warm invitation to get in touch ----
  var CONTACT_RE = /485[\s.\-]?1317|459[\s.\-]?5599|info@aadivers\.net/i;

  function signoff() {
    return (
      'Still have a question? Chester and the crew are always happy to help — ' +
      'WhatsApp or call **' + CFG.contact.phone + '**, or email **' + CFG.contact.email + '**. ' +
      'We usually reply within about two hours on business days (closed Saturdays).'
    );
  }

  function endsWithContact(t) {
    var re = new RegExp(CONTACT_RE.source, 'gi'), m, last = null;
    while ((m = re.exec(t))) last = m;
    if (!last) return false;
    var after = t.slice(last.index + last[0].length);
    if (after.length > 160) return false; // contact was mentioned earlier, not as the closing
    if (after.indexOf('?') > -1) return false; // the reply closes with a question instead
    return true;
  }

  function withSignoff(text) {
    var t = String(text || '').replace(/\s+$/, '');
    if (!t) return t;
    // Skip only when the reply's own closing sentence already gives the contact details.
    if (endsWithContact(t)) return t;
    return t + '\n\n' + signoff();
  }

  // ---- Transport ----
  function sid() {
    try {
      var k = 'clair.sid', v = sessionStorage.getItem(k);
      if (!v) { v = 'c_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); sessionStorage.setItem(k, v); }
      return v;
    } catch (e) { return 'c_local'; }
  }

  function buildPayload() {
    var history = state.messages
      .filter(function (m) { return m.role === 'user' || m.role === 'assistant'; })
      .slice(-CFG.maxHistory);

    var payload = { messages: history, sessionId: sid() };
    if (CFG.model) payload.model = CFG.model;
    if (CFG.systemPrompt) payload.system = CFG.systemPrompt;
    // NEW: Token optimization params
    if (CFG.maxTokens) payload.max_tokens = CFG.maxTokens;
    if (CFG.temperature !== undefined) payload.temperature = CFG.temperature;
    if (CFG.stop && CFG.stop.length) payload.stop = CFG.stop;
    return payload;
  }

  function pickText(data) {
    if (!data) return '';
    if (typeof data === 'string') return data;
    if (typeof data.reply === 'string') return data.reply;
    if (typeof data.content === 'string') return data.content;
    if (typeof data.message === 'string') return data.message;
    var c = data.choices && data.choices[0];
    if (c) {
      if (c.message && typeof c.message.content === 'string') return c.message.content;
      if (typeof c.text === 'string') return c.text;
      if (c.delta && typeof c.delta.content === 'string') return c.delta.content;
    }
    return '';
  }

  function streamChat(onDelta) {
    if (!CFG.endpoint) return Promise.reject(new Error('No chat endpoint configured'));

    var opts = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(buildPayload())
    };

    state.abort = typeof AbortController !== 'undefined' ? new AbortController() : null;
    if (state.abort) opts.signal = state.abort.signal;

    return fetch(CFG.endpoint, opts).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          var hint = '';
          try { var j = JSON.parse(t); hint = j.error || j.message || ''; } catch (e) { hint = t ? t.slice(0, 140) : ''; }
          throw new Error('HTTP ' + res.status + (hint ? ' — ' + hint : ''));
        });
      }

      var ct = (res.headers.get('content-type') || '').toLowerCase();

      if (ct.indexOf('text/event-stream') === -1 && ct.indexOf('json') > -1) {
        return res.json().then(function (data) {
          var text = pickText(data);
          if (!text) throw new Error('Empty reply');
          onDelta(text);
        });
      }

      if (!res.body || typeof res.body.getReader !== 'function') {
        return res.text().then(function (raw) {
          var text = textFromSse(raw) || raw;
          if (!text || !text.trim()) throw new Error('Empty reply');
          onDelta(text);
        });
      }

      var reader = res.body.getReader();
      var dec = new TextDecoder('utf-8');
      var buf = '';
      var finished = false;

      function consume(chunk) {
        chunk.split('\n').forEach(function (line) {
          if (line.indexOf('data:') !== 0 || finished) return;
          var d = line.slice(5).trim();
          if (!d) return;
          if (d === '[DONE]') { finished = true; return; }
          var j;
          try { j = JSON.parse(d); } catch (e) { return; }
          var piece =
            (j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content) ||
            (j.choices && j.choices[0] && j.choices[0].text) ||
            (j.delta && j.delta.text) ||
            (j.delta && j.delta.content) ||
            (typeof j.reply === 'string' ? j.reply : '');
          if (piece) onDelta(piece);
          if (j.error) throw new Error(j.error);
        });
      }

      function pump() {
        return reader.read().then(function (r) {
          if (r.done) { if (buf.trim()) consume(buf); return; }
          buf += dec.decode(r.value, { stream: true }).replace(/\r\n/g, '\n');
          var i;
          while ((i = buf.indexOf('\n\n')) > -1) { consume(buf.slice(0, i)); buf = buf.slice(i + 2); }
          return pump();
        });
      }

      return pump();
    });
  }

  function textFromSse(raw) {
    var out = '';
    String(raw || '').replace(/\r\n/g, '\n').split('\n').forEach(function (line) {
      if (line.indexOf('data:') !== 0) return;
      var d = line.slice(5).trim();
      if (!d || d === '[DONE]') return;
      try {
        var j = JSON.parse(d);
        out += (j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content) ||
               (j.choices && j.choices[0] && j.choices[0].text) ||
               (j.delta && j.delta.text) || '';
      } catch (e) {}
    });
    return out;
  }

  // ---- Demo Mode ----
  function demoAnswer(q) {
    var s = String(q || '').toLowerCase();
    if (/medical|asthma|heart|diabet|epilep|pregnan|ear|sinus|surg|medication/.test(s)) return 'Thanks for telling me — diving needs medical clearance, and only a doctor can give that. Please check with a physician, ideally one trained in dive medicine, before you book. We ask every diver to complete a medical questionnaire. Want me to point you to the team in the meantime?';
    if (/price|cost|how much|\$|fee|expensive|budget/.test(s)) return 'Prices are in USD, with tanks, weights, full gear and a PADI guide included:\n\n- Single tank dive **$75**\n- Two-tank dive **$150** (most popular)\n- Night dive **$115**\n- Discover Scuba **$125**\n- Open Water course **$375**\n- Advanced Open Water **$315**\n\nMarine park fees are included and nitrox is $15 a tank. Which one are you eyeing?';
    if (/beginner|never|first time|try|discover|no cert|uncertified/.test(s)) return "Discover Scuba is made for that: about three hours, a pool session, then a supervised open-water dive — no certification needed, **$125**. If you think you'll want to keep diving, the Open Water course is **$375** and certifies you for life. Have you been in the water much before?";
    if (/refresher|haven't dived|not dived|years|reactivate|rusty/.test(s)) return "Very common — we run Refresher (ReActivate) sessions that review the key skills in shallow water in about an hour before you head out. Malgretoute and Fairlyland are lovely gentle sites for a first dive back. How long has it been?";
    if (/where|site|location|reef|wreck|wall|drift|pinnacle|trou|superman|fairlyland|malgretoute|chastanet|chili|chester/.test(s)) return 'We dive eight sites, all 2–5 minutes from the shop on Hummingbird Beach:\n\n- **Fairlyland** and **Anse Chastanet Reef** — shallow, great for beginners and snorkelling\n- **Malgretoute** — gentle wall, superb macro life\n- **Superman\'s Flight** and **Chester\'s Fave** — drift and wall dives for Open Water divers\n- **The Pinnacles**, **Chili\'s Fave** and **Trou Diable** — advanced sites down to 40 m\n\nWhat kind of diving do you enjoy?';
    if (/night/.test(s)) return "The night dive is **$115**, torch included, departing 5:45 PM. Fairlyland is the favourite — octopus hunting across the sand, slipper lobsters, basket stars. Are you certified?";
    if (/book|avail|reserve|date|when|tomorrow|next week/.test(s)) return "I can't see live availability, but booking is quick: send the form at [aadivers.net/#contact](/#contact) or WhatsApp **+1 (758) 485-1317** with your dates and certification level. The team replies within about two hours on business days. We're closed Saturdays. What dates are you thinking?";
    if (/weather|rain|storm|hurricane|current|visib/.test(s)) return 'Soufrière Bay is naturally protected, so we dive most days year-round. If conditions are unsafe the team reschedules or adjusts the plan, and a weather cancellation means alternative dates or a full refund. December to May usually has the best visibility.';
    if (/group|family|discount|six|6\+/.test(s)) return 'Groups of six or more get a discounted rate, and we can mix divers, snorkellers and course students in one booking. Send the group size and dates to the team for a quote — WhatsApp **+1 (758) 485-1317**.';
    if (/equipment|gear|rent|wetsuit|size|bring|pack/.test(s)) return "All gear is included — mask, fins, BCD, regulator, wetsuit, tank and weights — in a wide range of sizes, and dive computers can be rented. Bring a swimsuit, towel and reef-safe sunscreen; we sell reef-safe options at the shop.";
    if (/open water|course|certif|advanced|learn|padi/.test(s)) return "Three routes depending on where you are:\n\n- **Discover Scuba $125** — no certification, one supervised dive\n- **Open Water $375** — full PADI certification\n- **Advanced Open Water $315** — five adventure dives including Deep and Navigation\n\nReferral is $300 if you've done the classroom part elsewhere. Which stage are you at?";
    return "I can help with courses, dive sites, prices and booking — for anything specific to your trip, Chester and the crew answer within about two hours on business days at **+1 (758) 485-1317** or **info@aadivers.net**. What would you like to know first?";
  }

  // ---- Send / Receive (with FAQ cache check) ----
  function syncSend() { el.send.disabled = state.busy || state.handedOff || !el.input.value.trim(); }

  function detectHandoffIntent(text) {
    var s = String(text || '').toLowerCase();
    return /\b(book|booking|reserve|reservation|availability|available\s+on|schedule|dates?\s+for)\b/.test(s)
      || /\bwant to (dive|book|go|reserve)\b/.test(s)
      || /\b(let's|lets)\s+book\b/.test(s)
      || /\bready to book\b/.test(s)
      || /\btalk to (someone|a person|human|team|staff)\b/.test(s)
      || /\b(speak to|call me|whatsapp me|contact (me|you) now|talk on whatsapp)\b/.test(s)
      || /\btalk to someone on whatsapp\b/.test(s);
  }

  function doHandoff(userText) {
    if (state.handedOff) return;
    hideTeaser();
    setChips([]);

    var polite =
      "Thanks for reaching out to Action Adventure Divers. I'm glad I could help so far. " +
      "For the fastest personal help (booking, availability, or anything specific), I'll connect you with our team on WhatsApp now. " +
      "Tap the button below to continue in WhatsApp — a team member will take it from there. I'll step away so you get live help.";
    addMessage('assistant', polite);
    state.messages.push({ role: 'assistant', content: polite });
    save();
    document.dispatchEvent(new CustomEvent('clair:message', { detail: { role: 'assistant', text: polite } }));

    addHandoff(
      "Our team replies quickly on WhatsApp (business days). If you want a live call, open WhatsApp and tap the call icon.",
      userText
    );

    state.handedOff = true;
    state.busy = true;
    el.input.disabled = true;
    el.input.placeholder = 'Continued on WhatsApp';
    el.send.disabled = true;
    document.dispatchEvent(new CustomEvent('clair:handoff', { detail: { fromText: userText || '' } }));
  }

  function send(raw) {
    var text = String(raw || '').trim();
    if (!text || state.busy || state.handedOff) return;

    if (detectHandoffIntent(text)) {
      hideTeaser();
      el.input.value = '';
      autoGrow();
      syncSend();
      setChips([]);
      addMessage('user', text);
      state.messages.push({ role: 'user', content: text });
      save();
      document.dispatchEvent(new CustomEvent('clair:message', { detail: { role: 'user', text: text } }));
      doHandoff(text);
      return;
    }

    // FAQ CACHE CHECK — Zero-token response for verified answers
    var cached = checkFAQCache(text);
    if (cached) {
      hideTeaser();
      el.input.value = '';
      autoGrow();
      syncSend();
      setChips([]);

      addMessage('user', text);
      state.messages.push({ role: 'user', content: text });
      save();
      document.dispatchEvent(new CustomEvent('clair:message', { detail: { role: 'user', text: text } }));

      addMessage('assistant', cached);
      state.messages.push({ role: 'assistant', content: cached });
      save();
      document.dispatchEvent(new CustomEvent('clair:message', { detail: { role: 'assistant', text: cached } }));
      setChips(CFG.quickReplies.slice(0, 2));
      return;
    }

    // Normal LLM path
    hideTeaser();
    el.input.value = '';
    autoGrow();
    syncSend();
    setChips([]);

    addMessage('user', text);
    state.messages.push({ role: 'user', content: text });
    save();
    document.dispatchEvent(new CustomEvent('clair:message', { detail: { role: 'user', text: text } }));

    state.busy = true;
    syncSend();
    setTyping(true);

    var node = null, acc = '';
    var onDelta = function (piece) {
      if (!node) node = addMessage('assistant', '');
      acc += piece;
      node.innerHTML = fmt(acc);
      scrollDown();
    };

    var work = CFG.demo
      ? demoReplyStream(state.messages, onDelta)
      : streamChat(onDelta);

    work
      .then(function () {
        setTyping(false);
        if (!node || !acc.trim()) {
          addMessage('error', "Sorry — I lost that reply. Could you ask again, or reach the team on WhatsApp?");
          addHandoff();
        } else {
          var full = withSignoff(acc);
          if (full !== acc) {
            acc = full;
            if (node) { node.innerHTML = fmt(acc); scrollDown(); }
          }
          state.messages.push({ role: 'assistant', content: acc });
          save();
          document.dispatchEvent(new CustomEvent('clair:message', { detail: { role: 'assistant', text: acc } }));
          if (acc.length < 240) setChips(CFG.quickReplies.slice(0, 2));
        }
      })
      .catch(function (err) {
        setTyping(false);
        if (err && err.name === 'AbortError') return;
        if (node && acc.trim()) {
          state.messages.push({ role: 'assistant', content: acc });
          save();
        }
        var msg = err && err.message ? String(err.message) : '';
        if (/daily limit|message limit|neuron|quota|HTTP 429/i.test(msg)) {
          addMessage('error', "Clair has reached today's message limit. She is back tomorrow, and the crew can help right now:");
          addHandoff('The team answers WhatsApp and email within about 2 hours on business days.');
          if (window.console && console.warn) console.warn('[Clair] quota reached');
          return;
        }
        addMessage('error', "I couldn't reach the assistant just now. You can try again, or contact the team directly:");
        addHandoff('The crew answers WhatsApp and email within about 2 hours on business days.');
        if (window.console && console.warn) console.warn('[Clair]', err && err.message ? err.message : err);
      })
      .then(function () {
        state.busy = false;
        setTyping(false);
        syncSend();
      });
  }

  function demoReplyStream(messages, onDelta) {
    var last = messages[messages.length - 1] || {};
    var answer = demoAnswer(last.content);
    return new Promise(function (resolve) {
      var i = 0;
      function step() {
        if (i >= answer.length) return resolve();
        var n = 2 + Math.floor(Math.random() * 5);
        onDelta(answer.slice(i, i + n));
        i += n;
        setTimeout(step, 14);
      }
      step();
    });
  }

  // ---- Open / Close / Reset ----
  function greet() {
    state.greeted = true;
    var stored = load();
    if (stored && stored.length) {
      stored.forEach(function (m) { if (m && typeof m.content === 'string') addMessage(m.role, m.content); });
      state.messages = stored.filter(function (m) { return m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'; });
      setChips(CFG.quickReplies.slice(0, 3));
      return;
    }
    addMessage('assistant', CFG.greeting);
    state.messages.push({ role: 'assistant', content: CFG.greeting });
    setChips(CFG.quickReplies);
    save();
  }

  function open() {
    if (state.open) return;
    state.open = true;
    el.wrap.classList.add('open');
    el.launcher.setAttribute('aria-expanded', 'true');
    el.launcher.setAttribute('aria-label', 'Close chat with Clair');
    hideTeaser();
    if (!state.greeted) greet();
    scrollDown(true);
    setTimeout(function () { if (window.matchMedia && window.matchMedia('(min-width: 541px)').matches) el.input.focus(); }, 300);
    document.dispatchEvent(new CustomEvent('clair:open'));
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    el.wrap.classList.remove('open');
    el.launcher.setAttribute('aria-expanded', 'false');
    el.launcher.setAttribute('aria-label', 'Open chat with Clair');
    el.launcher.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('clair:close'));
  }

  function reset() {
    if (state.abort) state.abort.abort();
    state.busy = false;
    state.messages = [];
    state.greeted = false;
    state.handedOff = false;
    el.input.disabled = false;
    el.input.placeholder = 'Ask about courses, dives or booking…';
    el.log.innerHTML = '';
    setChips([]);
    setTyping(false);
    syncSend();
    try { sessionStorage.removeItem(STORE_KEY); } catch (e) {}
    greet();
    el.input.focus();
  }

  // ---- Teaser ----
  var TEASER_KEY = 'clair.teaser.dismissed';
  function hideTeaser() { el.teaser.classList.remove('show'); clearTimeout(timers.teaser); }
  function maybeTease() {
    if (!CFG.teaser || !CFG.teaserDelay) return;
    try { if (sessionStorage.getItem(TEASER_KEY)) return; } catch (e) {}
    timers.teaser = setTimeout(function () {
      if (state.open) return;
      el.teaser.classList.add('show');
      timers.teaserHide = setTimeout(hideTeaser, 9000);
    }, CFG.teaserDelay);
  }
  el.teaser.querySelector('.close').addEventListener('click', function (e) {
    e.stopPropagation(); hideTeaser();
    try { sessionStorage.setItem(TEASER_KEY, '1'); } catch (err) {}
  });

  // ---- Composer ----
  function autoGrow() { el.input.style.height = 'auto'; el.input.style.height = Math.min(el.input.scrollHeight, 118) + 'px'; }
  el.input.addEventListener('input', function () { autoGrow(); syncSend(); });
  el.input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(el.input.value); } });
  el.form.addEventListener('submit', function (e) { e.preventDefault(); send(el.input.value); });

  // ---- Launcher / Events ----
  el.launcher.addEventListener('click', function () { state.open ? close() : open(); });
  el.close.addEventListener('click', close);
  el.reset.addEventListener('click', reset);
  el.teaser.addEventListener('click', open);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.open) close();
    if (e.key === '/' && state.open && document.activeElement !== el.input) { e.preventDefault(); el.input.focus(); }
  });

  document.addEventListener('pointerdown', function (e) {
    if (!state.open) return;
    var path = e.composedPath ? e.composedPath() : [];
    if (path.indexOf(host) === -1 && path.indexOf(el.panel) === -1) {
      if (window.matchMedia && window.matchMedia('(max-width: 540px)').matches) close();
    }
  }, true);

  // ---- LAZY-LOAD PUBLIC API ----
  // Does NOT auto-mount. Call window.Clair.init() to initialize.
  window.Clair = {
    init: function () {
      if (state.initialized) return;
      state.initialized = true;
      document.body.appendChild(host);
      syncSend();
      maybeTease();
      var hash = String(location.hash || '').toLowerCase();
      var query = String(location.search || '').toLowerCase();
      if (hash.indexOf('clair') > -1 || query.indexOf('clair=open') > -1) setTimeout(open, 400);
      console.log('[Clair] Widget initialized (lazy-loaded)');
    },
    open: open,
    close: close,
    toggle: function () { state.open ? close() : open(); },
    reset: reset,
    send: function (t) { open(); send(t); },
    config: CFG,
    element: host,
    // Expose FAQ cache for debugging
    faq: window.ClairFAQ
  };

  // Auto-init on first interaction with launcher/teaser (lazy-load trigger)
  var interactionEvents = ['click', 'touchstart', 'keydown'];
  var launcherOrTeaser = [el.launcher, el.teaser];
  
  function autoInit() {
    if (state.initialized) return;
    window.Clair.init();
    // Remove listeners after init
    interactionEvents.forEach(function (evt) {
      launcherOrTeaser.forEach(function (el) {
        if (el) el.removeEventListener(evt, autoInit, { passive: true });
      });
      document.removeEventListener(evt, autoInit, { passive: true });
    });
  }

  // Attach lazy-load triggers
  interactionEvents.forEach(function (evt) {
    launcherOrTeaser.forEach(function (el) { if (el) el.addEventListener(evt, autoInit, { passive: true }); });
    document.addEventListener(evt, function (e) {
      // Also init if user presses '/' key anywhere
      if (evt === 'keydown' && e.key === '/') autoInit();
    }, { passive: true });
  });

  console.log('[Clair] Widget loaded (lazy-load mode) — call Clair.init() to activate');
})();