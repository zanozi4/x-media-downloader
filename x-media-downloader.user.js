// ==UserScript==
// @name         X Media Downloader
// @namespace    https://downloadmediax.local/
// @version      1.3.0
// @description  Adds a download icon to the X post action bar: photos, GIFs and videos are saved to the browser download folder.
// @author       X Media Downloader
// @license      MIT
// @match        https://x.com/*
// @match        https://twitter.com/*
// @match        https://mobile.twitter.com/*
// @grant        unsafeWindow
// @grant        GM_download
// @grant        GM_info
// @connect      pbs.twimg.com
// @connect      video.twimg.com
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
  'use strict';

  /*
   * DOM is taken from unsafeWindow (the page world) so we can read the React
   * fiber and pull original-quality media links out of it. If the script runs
   * outside Tampermonkey (for example during debugging), the regular window is used.
   */
  const win = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  const doc = win.document || document;

  const STYLE_ID = 'xmd-style';
  const BUTTON_TESTID = 'xmd-download';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /*
   * GIF encoder: gifenc v1.0.3 (https://github.com/mattdesl/gifenc)
   * MIT License, Copyright (c) 2017 Matt DesLauriers.
   * X serves animated GIFs as MP4 streams only, so this encoder is used to
   * turn them back into real .gif files right in the browser.
   */
  const Gifenc = (function () {
    return (function () {
          var X={signature:"GIF",version:"89a",trailer:59,extensionIntroducer:33,applicationExtensionLabel:255,graphicControlExtensionLabel:249,imageSeparator:44,signatureSize:3,versionSize:3,globalColorTableFlagMask:128,colorResolutionMask:112,sortFlagMask:8,globalColorTableSizeMask:7,applicationIdentifierSize:8,applicationAuthCodeSize:3,disposalMethodMask:28,userInputFlagMask:2,transparentColorFlagMask:1,localColorTableFlagMask:128,interlaceFlagMask:64,idSortFlagMask:32,localColorTableSizeMask:7};function F(t=256){let e=0,s=new Uint8Array(t);return{get buffer(){return s.buffer},reset(){e=0},bytesView(){return s.subarray(0,e)},bytes(){return s.slice(0,e)},writeByte(r){n(e+1),s[e]=r,e++},writeBytes(r,o=0,i=r.length){n(e+i);for(let c=0;c<i;c++)s[e++]=r[c+o]},writeBytesView(r,o=0,i=r.byteLength){n(e+i),s.set(r.subarray(o,o+i),e),e+=i}};function n(r){var o=s.length;if(o>=r)return;var i=1024*1024;r=Math.max(r,o*(o<i?2:1.125)>>>0),o!=0&&(r=Math.max(r,256));let c=s;s=new Uint8Array(r),e>0&&s.set(c.subarray(0,e),0)}}var O=12,J=5003,lt=[0,1,3,7,15,31,63,127,255,511,1023,2047,4095,8191,16383,32767,65535];function at(t,e,s,n,r=F(512),o=new Uint8Array(256),i=new Int32Array(J),c=new Int32Array(J)){let x=i.length,a=Math.max(2,n);o.fill(0),c.fill(0),i.fill(-1);let l=0,f=0,g=a+1,h=g,b=!1,w=h,_=(1<<w)-1,u=1<<g-1,k=u+1,B=u+2,p=0,A=s[0],z=0;for(let y=x;y<65536;y*=2)++z;z=8-z,r.writeByte(a),I(u);let d=s.length;for(let y=1;y<d;y++){t:{let m=s[y],v=(m<<O)+A,M=m<<z^A;if(i[M]===v){A=c[M];break t}let V=M===0?1:x-M;for(;i[M]>=0;)if(M-=V,M<0&&(M+=x),i[M]===v){A=c[M];break t}I(A),A=m,B<1<<O?(c[M]=B++,i[M]=v):(i.fill(-1),B=u+2,b=!0,I(u))}}return I(A),I(k),r.writeByte(0),r.bytesView();function I(y){for(l&=lt[f],f>0?l|=y<<f:l=y,f+=w;f>=8;)o[p++]=l&255,p>=254&&(r.writeByte(p),r.writeBytesView(o,0,p),p=0),l>>=8,f-=8;if((B>_||b)&&(b?(w=h,_=(1<<w)-1,b=!1):(++w,_=w===O?1<<w:(1<<w)-1)),y==k){for(;f>0;)o[p++]=l&255,p>=254&&(r.writeByte(p),r.writeBytesView(o,0,p),p=0),l>>=8,f-=8;p>0&&(r.writeByte(p),r.writeBytesView(o,0,p),p=0)}}}var $=at;function D(t,e,s){return t<<8&63488|e<<2&992|s>>3}function G(t,e,s,n){return t>>4|e&240|(s&240)<<4|(n&240)<<8}function j(t,e,s){return t>>4<<8|e&240|s>>4}function R(t,e,s){return t<e?e:t>s?s:t}function T(t){return t*t}function tt(t,e,s){var n=0,r=1e100;let o=t[e],i=o.cnt,c=o.ac,x=o.rc,a=o.gc,l=o.bc;for(var f=o.fw;f!=0;f=t[f].fw){let h=t[f],b=h.cnt,w=i*b/(i+b);if(!(w>=r)){var g=0;s&&(g+=w*T(h.ac-c),g>=r)||(g+=w*T(h.rc-x),!(g>=r)&&(g+=w*T(h.gc-a),!(g>=r)&&(g+=w*T(h.bc-l),!(g>=r)&&(r=g,n=f))))}}o.err=r,o.nn=n}function Q(){return{ac:0,rc:0,gc:0,bc:0,cnt:0,nn:0,fw:0,bk:0,tm:0,mtm:0,err:0}}function ut(t,e){let s=e==="rgb444"?4096:65536,n=new Array(s),r=t.length;if(e==="rgba4444")for(let o=0;o<r;++o){let i=t[o],c=i>>24&255,x=i>>16&255,a=i>>8&255,l=i&255,f=G(l,a,x,c),g=f in n?n[f]:n[f]=Q();g.rc+=l,g.gc+=a,g.bc+=x,g.ac+=c,g.cnt++}else if(e==="rgb444")for(let o=0;o<r;++o){let i=t[o],c=i>>16&255,x=i>>8&255,a=i&255,l=j(a,x,c),f=l in n?n[l]:n[l]=Q();f.rc+=a,f.gc+=x,f.bc+=c,f.cnt++}else for(let o=0;o<r;++o){let i=t[o],c=i>>16&255,x=i>>8&255,a=i&255,l=D(a,x,c),f=l in n?n[l]:n[l]=Q();f.rc+=a,f.gc+=x,f.bc+=c,f.cnt++}return n}function H(t,e,s={}){let{format:n="rgb565",clearAlpha:r=!0,clearAlphaColor:o=0,clearAlphaThreshold:i=0,oneBitAlpha:c=!1}=s;if(!t||!t.buffer)throw new Error("quantize() expected RGBA Uint8Array data");if(!(t instanceof Uint8Array)&&!(t instanceof Uint8ClampedArray))throw new Error("quantize() expected RGBA Uint8Array data");let x=new Uint32Array(t.buffer),a=s.useSqrt!==!1,l=n==="rgba4444",f=ut(x,n),g=f.length,h=g-1,b=new Uint32Array(g+1);for(var w=0,u=0;u<g;++u){let C=f[u];if(C!=null){var _=1/C.cnt;l&&(C.ac*=_),C.rc*=_,C.gc*=_,C.bc*=_,f[w++]=C}}T(e)/w<.022&&(a=!1);for(var u=0;u<w-1;++u)f[u].fw=u+1,f[u+1].bk=u,a&&(f[u].cnt=Math.sqrt(f[u].cnt));a&&(f[u].cnt=Math.sqrt(f[u].cnt));var k,B,p;for(u=0;u<w;++u){tt(f,u,!1);var A=f[u].err;for(B=++b[0];B>1&&(p=B>>1,!(f[k=b[p]].err<=A));B=p)b[B]=k;b[B]=u}var z=w-e;for(u=0;u<z;){for(var d;;){var I=b[1];if(d=f[I],d.tm>=d.mtm&&f[d.nn].mtm<=d.tm)break;d.mtm==h?I=b[1]=b[b[0]--]:(tt(f,I,!1),d.tm=u);var A=f[I].err;for(B=1;(p=B+B)<=b[0]&&(p<b[0]&&f[b[p]].err>f[b[p+1]].err&&p++,!(A<=f[k=b[p]].err));B=p)b[B]=k;b[B]=I}var y=f[d.nn],m=d.cnt,v=y.cnt,_=1/(m+v);l&&(d.ac=_*(m*d.ac+v*y.ac)),d.rc=_*(m*d.rc+v*y.rc),d.gc=_*(m*d.gc+v*y.gc),d.bc=_*(m*d.bc+v*y.bc),d.cnt+=y.cnt,d.mtm=++u,f[y.bk].fw=y.fw,f[y.fw].bk=y.bk,y.mtm=h}let M=[];var V=0;for(u=0;;++V){let L=R(Math.round(f[u].rc),0,255),C=R(Math.round(f[u].gc),0,255),Y=R(Math.round(f[u].bc),0,255),E=255;if(l){if(E=R(Math.round(f[u].ac),0,255),c){let st=typeof c=="number"?c:127;E=E<=st?0:255}r&&E<=i&&(L=C=Y=o,E=0)}let K=l?[L,C,Y,E]:[L,C,Y];if(xt(M,K)||M.push(K),(u=f[u].fw)==0)break}return M}function xt(t,e){for(let s=0;s<t.length;s++){let n=t[s],r=n[0]===e[0]&&n[1]===e[1]&&n[2]===e[2],o=n.length>=4&&e.length>=4?n[3]===e[3]:!0;if(r&&o)return!0}return!1}function U(t,e){var s=0,n;for(n=0;n<t.length;n++){let r=t[n]-e[n];s+=r*r}return s}function P(t,e){return e>1?Math.round(t/e)*e:t}function et(t,{roundRGB:e=5,roundAlpha:s=10,oneBitAlpha:n=null}={}){let r=new Uint32Array(t.buffer);for(let o=0;o<r.length;o++){let i=r[o],c=i>>24&255,x=i>>16&255,a=i>>8&255,l=i&255;if(c=P(c,s),n){let f=typeof n=="number"?n:127;c=c<=f?0:255}l=P(l,e),a=P(a,e),x=P(x,e),r[o]=c<<24|x<<16|a<<8|l<<0}}function nt(t,e,s="rgb565"){if(!t||!t.buffer)throw new Error("quantize() expected RGBA Uint8Array data");if(!(t instanceof Uint8Array)&&!(t instanceof Uint8ClampedArray))throw new Error("quantize() expected RGBA Uint8Array data");if(e.length>256)throw new Error("applyPalette() only works with 256 colors or less");let n=new Uint32Array(t.buffer),r=n.length,o=s==="rgb444"?4096:65536,i=new Uint8Array(r),c=new Array(o),x=s==="rgba4444";if(s==="rgba4444")for(let a=0;a<r;a++){let l=n[a],f=l>>24&255,g=l>>16&255,h=l>>8&255,b=l&255,w=G(b,h,g,f),_=w in c?c[w]:c[w]=gt(b,h,g,f,e);i[a]=_}else{let a=s==="rgb444"?j:D;for(let l=0;l<r;l++){let f=n[l],g=f>>16&255,h=f>>8&255,b=f&255,w=a(b,h,g),_=w in c?c[w]:c[w]=bt(b,h,g,e);i[l]=_}}return i}function gt(t,e,s,n,r){let o=0,i=1e100;for(let c=0;c<r.length;c++){let x=r[c],a=x[3],l=q(a-n);if(l>i)continue;let f=x[0];if(l+=q(f-t),l>i)continue;let g=x[1];if(l+=q(g-e),l>i)continue;let h=x[2];l+=q(h-s),!(l>i)&&(i=l,o=c)}return o}function bt(t,e,s,n){let r=0,o=1e100;for(let i=0;i<n.length;i++){let c=n[i],x=c[0],a=q(x-t);if(a>o)continue;let l=c[1];if(a+=q(l-e),a>o)continue;let f=c[2];a+=q(f-s),!(a>o)&&(o=a,r=i)}return r}function rt(t,e,s=5){if(!t.length||!e.length)return;let n=t.map(i=>i.slice(0,3)),r=s*s,o=t[0].length;for(let i=0;i<e.length;i++){let c=e[i];c.length<o?c=[c[0],c[1],c[2],255]:c.length>o?c=c.slice(0,3):c=c.slice();let x=N(n,c.slice(0,3),U),a=x[0],l=x[1];l>0&&l<=r&&(t[a]=c)}}function q(t){return t*t}function W(t,e,s=U){let n=Infinity,r=-1;for(let o=0;o<t.length;o++){let i=t[o],c=s(e,i);c<n&&(n=c,r=o)}return r}function N(t,e,s=U){let n=Infinity,r=-1;for(let o=0;o<t.length;o++){let i=t[o],c=s(e,i);c<n&&(n=c,r=o)}return[r,n]}function ot(t,e,s=U){return t[W(t,e,s)]}function ct(t={}){let{initialCapacity:e=4096,auto:s=!0}=t,n=F(e),r=5003,o=new Uint8Array(256),i=new Int32Array(r),c=new Int32Array(r),x=!1;return{reset(){n.reset(),x=!1},finish(){n.writeByte(X.trailer)},bytes(){return n.bytes()},bytesView(){return n.bytesView()},get buffer(){return n.buffer},get stream(){return n},writeHeader:a,writeFrame(l,f,g,h={}){let{transparent:b=!1,transparentIndex:w=0,delay:_=0,palette:u=null,repeat:k=0,colorDepth:B=8,dispose:p=-1}=h,A=!1;if(s?x||(A=!0,a(),x=!0):A=Boolean(h.first),f=Math.max(0,Math.floor(f)),g=Math.max(0,Math.floor(g)),A){if(!u)throw new Error("First frame must include a { palette } option");pt(n,f,g,u,B),it(n,u),k>=0&&dt(n,k)}let z=Math.round(_/10);wt(n,p,z,b,w);let d=Boolean(u)&&!A;ht(n,f,g,d?u:null),d&&it(n,u),yt(n,l,f,g,B,o,i,c)}};function a(){ft(n,"GIF89a")}}function wt(t,e,s,n,r){t.writeByte(33),t.writeByte(249),t.writeByte(4),r<0&&(r=0,n=!1);var o,i;n?(o=1,i=2):(o=0,i=0),e>=0&&(i=e&7),i<<=2;let c=0;t.writeByte(0|i|c|o),S(t,s),t.writeByte(r||0),t.writeByte(0)}function pt(t,e,s,n,r=8){let o=1,i=0,c=Z(n.length)-1,x=o<<7|r-1<<4|i<<3|c,a=0,l=0;S(t,e),S(t,s),t.writeBytes([x,a,l])}function dt(t,e){t.writeByte(33),t.writeByte(255),t.writeByte(11),ft(t,"NETSCAPE2.0"),t.writeByte(3),t.writeByte(1),S(t,e),t.writeByte(0)}function it(t,e){let s=1<<Z(e.length);for(let n=0;n<s;n++){let r=[0,0,0];n<e.length&&(r=e[n]),t.writeByte(r[0]),t.writeByte(r[1]),t.writeByte(r[2])}}function ht(t,e,s,n){if(t.writeByte(44),S(t,0),S(t,0),S(t,e),S(t,s),n){let r=0,o=0,i=Z(n.length)-1;t.writeByte(128|r|o|0|i)}else t.writeByte(0)}function yt(t,e,s,n,r=8,o,i,c){$(s,n,e,r,t,o,i,c)}function S(t,e){t.writeByte(e&255),t.writeByte(e>>8&255)}function ft(t,e){for(var s=0;s<e.length;s++)t.writeByte(e.charCodeAt(s))}function Z(t){return Math.max(Math.ceil(Math.log2(t)),1)}var Bt=ct;
          return { GIFEncoder: ct, quantize: H, applyPalette: nt };
        })();
  })();

  const ICONS = [
    '<g data-xmd-icon="idle"><path d="M11 3h2v9.17l2.59-2.59L17 11l-5 5-5-5 1.41-1.41L11 12.17V3zM4 19h16v2H4v-2z"></path></g>',
    '<g data-xmd-icon="progress" style="display:none"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" opacity="0.25"></circle><circle class="xmd-ring" cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="56.55" stroke-dashoffset="56.55" transform="rotate(-90 12 12)"></circle></g>',
    '<g data-xmd-icon="done" style="display:none"><path d="M9.55 17.6 5 13.05l1.4-1.4 3.15 3.14L17.6 6.7 19 8.1z"></path></g>',
    '<g data-xmd-icon="error" style="display:none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 5h2v7h-2V7zm0 9h2v2h-2v-2z"></path></g>'
  ].join('');

  const CSS = `
    [data-testid="${BUTTON_TESTID}"] {
      color: rgb(113, 118, 123) !important;
      background-color: transparent !important;
      transition: color 0.15s ease;
    }
    [data-testid="${BUTTON_TESTID}"] > div[dir] {
      color: inherit !important;
    }
    [data-testid="${BUTTON_TESTID}"] .xmd-hover-circle {
      background-color: transparent;
      transition: background-color 0.15s ease;
    }
    [data-testid="${BUTTON_TESTID}"]:hover {
      color: rgb(29, 155, 240) !important;
    }
    [data-testid="${BUTTON_TESTID}"]:hover .xmd-hover-circle {
      background-color: rgba(29, 155, 240, 0.1) !important;
    }
    [data-testid="${BUTTON_TESTID}"][data-xmd-state="done"] {
      color: rgb(0, 186, 124) !important;
    }
    [data-testid="${BUTTON_TESTID}"][data-xmd-state="done"]:hover .xmd-hover-circle {
      background-color: rgba(0, 186, 124, 0.1) !important;
    }
    [data-testid="${BUTTON_TESTID}"][data-xmd-state="error"] {
      color: rgb(244, 33, 46) !important;
    }
    [data-testid="${BUTTON_TESTID}"][data-xmd-state="error"]:hover .xmd-hover-circle {
      background-color: rgba(244, 33, 46, 0.1) !important;
    }
    [data-testid="${BUTTON_TESTID}"].xmd-spin svg {
      animation: xmd-spin 0.9s linear infinite;
    }
    @keyframes xmd-spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @media (prefers-reduced-motion: reduce) {
      [data-testid="${BUTTON_TESTID}"].xmd-spin svg {
        animation-duration: 2.4s;
      }
    }
  `;

  const resetTimers = new WeakMap();
  const buttonData = new WeakMap();
  let scanTimer = null;

  function log() {
    try {
      const args = Array.prototype.slice.call(arguments);
      console.log.apply(console, ['[X Media Downloader]'].concat(args));
    } catch (_) {
      /* ignore */
    }
  }

  function addStyle() {
    if (doc.getElementById(STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(style);
  }

  /* -------------------------------------------------------------------------
   * Extracting media data from X's React tree
   * ---------------------------------------------------------------------- */

  function isTweetLike(value) {
    return !!(
      value &&
      typeof value === 'object' &&
      (value.id_str || value.rest_id || (value.legacy && value.legacy.id_str))
    );
  }

  function getArticleFiber(article) {
    let keys;
    try {
      keys = Object.keys(article);
    } catch (_) {
      return null;
    }
    const fiberKey = keys.find(function (key) {
      return key.startsWith('__reactFiber$') || key.startsWith('__reactInternalInstance$');
    });
    if (!fiberKey) return null;
    try {
      return article[fiberKey] || null;
    } catch (_) {
      return null;
    }
  }

  /* -------------------------------------------------------------------------
   * New X interface: tweet data lives in the Relay store. Props only carry
   * fragment references (objects with __id), while the full normalized Tweet
   * record (media_entities2, quoted_tweet_results, core, legacy, ...) can be
   * read from the Relay record source stored on the fragment hook. These
   * helpers find that environment and unwrap {__ref} / {__refs} pointers.
   * ---------------------------------------------------------------------- */

  function findRelayEnvironmentInFiber(fiber) {
    let hook;
    try {
      hook = fiber.memoizedState;
    } catch (_) {
      return null;
    }
    for (let guard = 0; hook && typeof hook === 'object' && guard < 100; guard++) {
      let state = null;
      try {
        state = hook.memoizedState;
      } catch (_) {
        state = null;
      }
      if (
        state &&
        typeof state === 'object' &&
        state.environment &&
        typeof state.environment === 'object' &&
        state.environment._store
      ) {
        return state.environment;
      }
      let next = null;
      try {
        next = hook.next;
      } catch (_) {
        next = null;
      }
      if (!next || next === hook) break;
      hook = next;
    }
    return null;
  }

  function findRelayEnvironment(chain, articleFiber) {
    for (let i = 0; i < chain.length; i++) {
      const env = findRelayEnvironmentInFiber(chain[i]);
      if (env) return env;
    }
    if (!articleFiber) return null;

    // Fallback: scan the article's fiber subtree (hooks of child components).
    const queue = [];
    if (articleFiber.child) queue.push(articleFiber.child);
    const seen = new Set();
    for (let count = 0; queue.length && count < 500; count++) {
      const node = queue.shift();
      if (!node || typeof node !== 'object' || seen.has(node)) continue;
      seen.add(node);
      const env = findRelayEnvironmentInFiber(node);
      if (env) return env;
      let child = null;
      try {
        child = node.child;
      } catch (_) {
        child = null;
      }
      while (child) {
        queue.push(child);
        try {
          child = child.sibling;
        } catch (_) {
          child = null;
        }
      }
    }
    return null;
  }

  function getRelayRecords(env) {
    try {
      const store = env && env._store;
      if (!store) return null;
      const source = typeof store.getSource === 'function' ? store.getSource() : store._recordSource;
      if (!source) return null;
      if (source._records && typeof source._records.get === 'function') return source._records;
      if (typeof source.get === 'function') return source;
      if (source._records) return source._records;
    } catch (_) {
      /* ignore */
    }
    return null;
  }

  function relayGetRecord(records, id) {
    if (!records || !id || typeof id !== 'string') return null;
    try {
      if (typeof records.get === 'function') {
        const rec = records.get(id);
        if (rec) return rec;
      }
      if (records[id]) return records[id];
    } catch (_) {
      /* ignore */
    }
    return null;
  }

  function relayGetRecordAny(records, id) {
    let rec = relayGetRecord(records, id);
    if (rec) return rec;
    if (!records || !id || typeof id !== 'string') return null;
    try {
      const decoded = win.atob(id);
      if (decoded && decoded !== id) {
        rec = relayGetRecord(records, decoded);
        if (rec) return rec;
        rec = relayGetRecord(records, win.btoa(decoded));
        if (rec) return rec;
      }
    } catch (_) {
      /* ignore */
    }
    return null;
  }

  function unwrapRelayRef(records, value, maxSteps) {
    let current = value;
    const limit = typeof maxSteps === 'number' ? maxSteps : 8;
    for (
      let i = 0;
      i < limit && current && typeof current === 'object' && typeof current.__ref === 'string';
      i++
    ) {
      current = relayGetRecord(records, current.__ref);
    }
    return current;
  }

  function resolveRelayArray(records, value) {
    let current = value;
    for (let i = 0; i < 6; i++) {
      if (!current) return [];
      if (Array.isArray(current)) break;
      if (typeof current !== 'object') return [];
      if (Array.isArray(current.__refs)) {
        return current.__refs.map(function (item) {
          if (typeof item === 'string') return relayGetRecord(records, item);
          if (item && typeof item.__ref === 'string') return relayGetRecord(records, item.__ref);
          return item;
        });
      }
      if (typeof current.__ref === 'string') {
        current = relayGetRecord(records, current.__ref);
        continue;
      }
      if (Array.isArray(current.items)) {
        current = current.items;
        continue;
      }
      return [];
    }
    if (!Array.isArray(current)) return [];
    return current.map(function (item) {
      if (typeof item === 'string') return relayGetRecord(records, item);
      if (item && typeof item.__ref === 'string') return relayGetRecord(records, item.__ref);
      return item;
    });
  }

  function getRelayAuthor(records, tweetRecord) {
    function fromUser(userValue) {
      const user = unwrapRelayRef(records, userValue);
      if (!user || typeof user !== 'object') return '';
      const core = unwrapRelayRef(records, user.core);
      if (core && core.screen_name) return String(core.screen_name);
      const legacy = unwrapRelayRef(records, user.legacy);
      if (legacy && legacy.screen_name) return String(legacy.screen_name);
      if (user.screen_name) return String(user.screen_name);
      return '';
    }
    try {
      const core = unwrapRelayRef(records, tweetRecord.core);
      if (core) {
        const userResults = unwrapRelayRef(records, core.user_results);
        if (userResults) {
          const result = unwrapRelayRef(records, userResults.result);
          const name = fromUser(result);
          if (name) return name;
          if (userResults.legacy && userResults.legacy.screen_name) {
            return String(userResults.legacy.screen_name);
          }
        }
        if (core.user) {
          const name = fromUser(core.user);
          if (name) return name;
        }
      }
      const legacy = unwrapRelayRef(records, tweetRecord.legacy);
      if (legacy) {
        if (legacy.user) {
          const name = fromUser(legacy.user);
          if (name) return name;
        }
        if (legacy.screen_name) return String(legacy.screen_name);
      }
      if (tweetRecord.user) {
        const name = fromUser(tweetRecord.user);
        if (name) return name;
      }
    } catch (_) {
      /* ignore */
    }
    return '';
  }

  function getRelayMediaList(records, tweetRecord) {
    const out = [];
    const seen = new Set();

    function addList(listValue) {
      if (!listValue) return;
      const list = resolveRelayArray(records, listValue);
      for (let i = 0; i < list.length; i++) {
        const mediaRecord = unwrapRelayRef(records, list[i]);
        if (!mediaRecord || typeof mediaRecord !== 'object') continue;

        const dedupeKey = mediaRecord.id_str || mediaRecord.media_url_https || '';
        if (dedupeKey) {
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);
        }

        const media = {
          type: mediaRecord.type || (mediaRecord.video_info ? 'video' : 'photo'),
          media_url_https: mediaRecord.media_url_https || mediaRecord.media_url,
          media_url: mediaRecord.media_url || mediaRecord.media_url_https,
          id_str: mediaRecord.id_str || ''
        };

        if (mediaRecord.video_info) {
          const videoInfo = unwrapRelayRef(records, mediaRecord.video_info);
          if (videoInfo && videoInfo.variants) {
            const variants = resolveRelayArray(records, videoInfo.variants);
            media.video_info = {
              variants: variants
                .map(function (variantValue) {
                  const variant = unwrapRelayRef(records, variantValue);
                  if (!variant || typeof variant !== 'object') return null;
                  return {
                    bitrate: variant.bitrate,
                    content_type: variant.content_type,
                    url: variant.url
                  };
                })
                .filter(Boolean)
            };
          }
        }

        if (media.media_url_https || (media.video_info && media.video_info.variants.length)) {
          out.push(media);
        }
      }
    }

    addList(tweetRecord.media_entities2);
    addList(tweetRecord.media_entities);

    const legacy = unwrapRelayRef(records, tweetRecord.legacy);
    if (legacy && typeof legacy === 'object') {
      const extended = unwrapRelayRef(records, legacy.extended_entities);
      if (extended && extended.media) addList(extended.media);
      if (!out.length) {
        const entities = unwrapRelayRef(records, legacy.entities);
        if (entities && entities.media) addList(entities.media);
      }
    }

    return out;
  }

  function getRelayQuotedTweetRecord(records, tweetRecord) {
    if (!tweetRecord || !tweetRecord.quoted_tweet_results) return null;
    let node = unwrapRelayRef(records, tweetRecord.quoted_tweet_results);
    for (let i = 0; node && typeof node === 'object' && i < 6; i++) {
      if (node.__typename === 'TweetWithVisibilityResults' && node.tweet) {
        node = unwrapRelayRef(records, node.tweet);
        continue;
      }
      if (
        node.__typename === 'Tweet' ||
        node.media_entities2 ||
        node.extended_entities ||
        (node.legacy && !node.result)
      ) {
        return node;
      }
      if (node.result) {
        node = unwrapRelayRef(records, node.result);
        continue;
      }
      if (node.tweet) {
        node = unwrapRelayRef(records, node.tweet);
        continue;
      }
      break;
    }
    return null;
  }

  function buildRelayTweet(records, value, depth) {
    if (!records || !value) return null;
    const level = typeof depth === 'number' ? depth : 0;
    if (level > 2) return null;

    let record = typeof value === 'string' ? relayGetRecordAny(records, value) : value;
    record = unwrapRelayRef(records, record);
    for (let i = 0; record && typeof record === 'object' && i < 5; i++) {
      if (record.__typename === 'TweetWithVisibilityResults' && record.tweet) {
        record = unwrapRelayRef(records, record.tweet);
        continue;
      }
      if (record.__typename === 'TweetResults' && record.result) {
        record = unwrapRelayRef(records, record.result);
        continue;
      }
      break;
    }
    if (!record || typeof record !== 'object') return null;

    const legacy = unwrapRelayRef(records, record.legacy);
    const id =
      String(record.rest_id || record.id_str || (legacy && legacy.id_str) || '')
        .replace(/[^0-9A-Za-z]/g, '')
        .slice(0, 30) || '';
    if (!id) return null;

    const tweet = {
      id_str: id,
      user: { screen_name: getRelayAuthor(records, record) },
      extended_entities: { media: getRelayMediaList(records, record) }
    };
    if (legacy && typeof legacy === 'object') {
      tweet.legacy = { id_str: String(legacy.id_str || id), user: tweet.user };
    }

    const quotedRecord = getRelayQuotedTweetRecord(records, record);
    if (quotedRecord && level < 2) {
      const quoted = buildRelayTweet(records, quotedRecord, level + 1);
      if (quoted) tweet.quoted_status_result = { result: quoted };
    }
    return tweet;
  }

  /**
   * X renders posts with React. The DOM node <article> holds a reference to its
   * fiber. Older X builds expose the normalized tweet object directly in fiber
   * props (extended_entities.media). The newer build (Relay store) only keeps
   * fragment references in props, so the full Tweet record is read from the
   * Relay store instead.
   */
  function getTweetFromArticle(article) {
    const articleFiber = getArticleFiber(article);
    if (!articleFiber) return null;

    const chain = [];
    let fiber = articleFiber;
    for (let depth = 0; fiber && depth < 120; depth++) {
      chain.push(fiber);
      let props = null;
      try {
        props = fiber.memoizedProps;
      } catch (_) {
        props = null;
      }
      if (props) {
        if (isTweetLike(props.tweet)) return props.tweet;
        const alt = props.tweetResult && props.tweetResult.result;
        if (alt) {
          if (isTweetLike(alt.tweet)) return alt.tweet;
          if (isTweetLike(alt)) return alt;
        }
      }
      try {
        fiber = fiber.return;
      } catch (_) {
        break;
      }
    }

    // New X interface: props.tweet is a Relay fragment reference (has __id).
    const candidates = [];
    function addCandidate(value) {
      if (
        value &&
        typeof value === 'object' &&
        typeof value.__id === 'string' &&
        candidates.indexOf(value.__id) === -1 &&
        candidates.length < 10
      ) {
        candidates.push(value.__id);
      }
    }
    for (let i = 0; i < chain.length && candidates.length < 10; i++) {
      let props = null;
      try {
        props = chain[i].memoizedProps;
      } catch (_) {
        props = null;
      }
      if (!props) continue;
      addCandidate(props.tweet);
      if (props.tweetResults) {
        addCandidate(props.tweetResults);
        addCandidate(props.tweetResults.result);
        if (props.tweetResults.result) addCandidate(props.tweetResults.result.tweet);
      }
      if (props.tweetResult) {
        addCandidate(props.tweetResult);
        addCandidate(props.tweetResult.result);
        if (props.tweetResult.result) addCandidate(props.tweetResult.result.tweet);
      }
    }
    if (!candidates.length) return null;

    const env = findRelayEnvironment(chain, articleFiber);
    if (!env) return null;
    const records = getRelayRecords(env);
    if (!records) return null;

    for (let i = 0; i < candidates.length; i++) {
      const record = relayGetRecordAny(records, candidates[i]);
      if (!record) continue;
      const tweet = buildRelayTweet(records, record, 0);
      if (tweet) return tweet;
    }
    return null;
  }

  function mediaFromTweet(tweet) {
    if (!tweet) return [];
    const lists = [
      tweet.extended_entities && tweet.extended_entities.media,
      tweet.legacy && tweet.legacy.extended_entities && tweet.legacy.extended_entities.media,
      tweet.mediaDetails,
      tweet.entities && tweet.entities.media,
      tweet.legacy && tweet.legacy.entities && tweet.legacy.entities.media
    ];
    for (let i = 0; i < lists.length; i++) {
      if (Array.isArray(lists[i]) && lists[i].length) return lists[i];
    }
    return [];
  }

  /**
   * If the post has no media of its own but quotes a post that has media,
   * use the media from the quoted post (up to two levels deep).
   */
  function resolveMediaSource(tweet) {
    if (!tweet) return null;

    let media = mediaFromTweet(tweet);
    if (media.length) return { source: tweet, media: media };

    let current = tweet;
    for (let depth = 0; depth < 2; depth++) {
      let quoted = null;
      try {
        quoted =
          current.quoted_status ||
          (current.quoted_status_result &&
            current.quoted_status_result.result &&
            (current.quoted_status_result.result.tweet || current.quoted_status_result.result));
      } catch (_) {
        quoted = null;
      }
      if (!quoted || quoted === current) break;

      media = mediaFromTweet(quoted);
      if (media.length) return { source: quoted, media: media };
      current = quoted;
    }
    return null;
  }

  /**
   * Turns the tweet's media array into a list of files to download:
   *  - photo: original (name=orig) in its native format (jpg/png/webp/...);
   *  - video: the MP4 variant with the highest bitrate;
   *  - animated_gif: X serves GIFs as MP4, so it is saved as .mp4.
   */
  function normalizeMediaList(mediaList, sourceTweet) {
    if (!Array.isArray(mediaList) || !mediaList.length) return [];

    const legacy = (sourceTweet && sourceTweet.legacy) || {};
    const user = (sourceTweet && sourceTweet.user) || legacy.user || {};
    const author =
      String(user.screen_name || '')
        .replace(/[^A-Za-z0-9_]/g, '')
        .slice(0, 30) || 'x';
    const tweetId =
      String(
        (sourceTweet && (sourceTweet.id_str || sourceTweet.rest_id)) || legacy.id_str || ''
      )
        .replace(/[^0-9A-Za-z]/g, '')
        .slice(0, 30) || 'tweet';

    const files = [];

    for (let i = 0; i < mediaList.length; i++) {
      const m = mediaList[i];
      if (!m) continue;

      const type = m.type || (m.video_info ? 'video' : 'photo');
      let url = null;
      let ext = null;
      let kind = null;

      if (type === 'photo') {
        const raw = m.media_url_https || m.media_url;
        if (!raw) continue;
        try {
          const u = new URL(raw, win.location.href);
          if (u.protocol !== 'https:' && u.protocol !== 'http:') continue;

          let fmt = String(u.searchParams.get('format') || '').toLowerCase();
          if (!fmt) {
            const match = u.pathname.match(/\.([a-z0-9]{3,5})$/i);
            if (match) fmt = match[1].toLowerCase();
          }
          if (fmt === 'jpeg') fmt = 'jpg';
          if (!/^(jpg|png|webp|gif|avif)$/.test(fmt)) fmt = 'jpg';

          u.pathname = u.pathname.replace(/\.(jpe?g|png|webp|gif|avif)$/i, '');
          u.search = '?format=' + fmt + '&name=orig';
          u.hash = '';
          if (u.protocol === 'http:') u.protocol = 'https:';

          url = u.href;
          ext = fmt;
          kind = 'photo';
        } catch (_) {
          continue;
        }
      } else if (type === 'video' || type === 'animated_gif') {
        const variants =
          m.video_info && Array.isArray(m.video_info.variants)
            ? m.video_info.variants.slice()
            : [];
        if (!variants.length) continue;

        const mp4 = variants
          .filter(function (v) {
            if (!v || typeof v.url !== 'string') return false;
            return (
              (v.content_type && /mp4/i.test(v.content_type)) ||
              /\.mp4(\?|$)/i.test(v.url)
            );
          })
          .sort(function (a, b) {
            return (Number(b.bitrate) || 0) - (Number(a.bitrate) || 0);
          });

        const progressive = variants.filter(function (v) {
          return (
            v &&
            typeof v.url === 'string' &&
            !/mpegurl|m3u8/i.test(String(v.content_type || '') + ' ' + v.url)
          );
        });

        const pick =
          mp4[0] ||
          progressive[0] ||
          variants.find(function (v) {
            return v && typeof v.url === 'string';
          });
        if (!pick) continue;

        try {
          const u = new URL(pick.url, 'https://video.twimg.com');
          if (u.protocol === 'http:') u.protocol = 'https:';
          if (u.protocol !== 'https:') continue;

          const isHls =
            (pick.content_type && /mpegurl/i.test(pick.content_type)) ||
            /\.m3u8(\?|$)/i.test(u.pathname + u.search);

          url = u.href;
          ext = isHls ? 'm3u8' : 'mp4';
          kind = type === 'animated_gif' ? 'gif' : 'video';
        } catch (_) {
          continue;
        }
      }

      if (url) files.push({ kind: kind, url: url, ext: ext, mediaIndex: i });
    }

    const total = files.length;
    return files.map(function (file, index) {
      return {
        kind: file.kind,
        url: file.url,
        ext: file.ext,
        name: author + '_' + tweetId + (total > 1 ? '_' + (index + 1) : '') + '.' + file.ext,
        mediaIndex: file.mediaIndex,
        tweetId: tweetId
      };
    });
  }

  /**
   * Fallback used when the React fiber is unavailable: collect photos from the DOM.
   * (Videos and GIFs cannot be recovered from the DOM because <video> only has a blob URL.)
   */
  function extractDomFiles(article) {
    const urls = [];
    const seen = new Set();
    let imgs;
    try {
      imgs = article.querySelectorAll('img');
    } catch (_) {
      return [];
    }
    for (let i = 0; i < imgs.length; i++) {
      const img = imgs[i];
      const src = img.currentSrc || img.src || '';
      if (!/^https?:\/\/pbs\.twimg\.com\/media\//i.test(src)) continue;
      if (seen.has(src)) continue;
      seen.add(src);
      urls.push(src);
    }
    if (!urls.length) return [];

    let author = 'x';
    let tweetId = 'tweet';
    const links = article.querySelectorAll('a[href*="/status/"]');
    for (let i = 0; i < links.length; i++) {
      const href = links[i].getAttribute('href') || '';
      const match = href.match(/(?:^|\/)([A-Za-z0-9_]+)\/status\/(\d+)/);
      if (match) {
        author = match[1];
        tweetId = match[2];
        break;
      }
    }

    return normalizeMediaList(
      urls.map(function (src) {
        return { type: 'photo', media_url_https: src };
      }),
      { id_str: tweetId, user: { screen_name: author } }
    );
  }

  function extractFiles(article) {
    let tweet = null;
    try {
      tweet = getTweetFromArticle(article);
    } catch (_) {
      tweet = null;
    }

    if (tweet) {
      const resolved = resolveMediaSource(tweet);
      if (resolved) {
        const files = normalizeMediaList(resolved.media, resolved.source);
        if (files.length) return files;
      }
    }
    return extractDomFiles(article);
  }

  /* -------------------------------------------------------------------------
   * Action bar button
   * ---------------------------------------------------------------------- */

  function findActionGroup(article) {
    const testIds = ['reply', 'retweet', 'like'];
    for (let i = 0; i < testIds.length; i++) {
      let btn = null;
      try {
        btn = article.querySelector('[data-testid="' + testIds[i] + '"]');
      } catch (_) {
        btn = null;
      }
      if (!btn) continue;
      const group = btn.closest('[role="group"]');
      if (group && article.contains(group)) return group;
    }
    // New X interface: engagement buttons are marked with data-engagement-action.
    // Some timelines render the action bar without role="group", so find the
    // lowest common ancestor of the engagement buttons instead.
    const actionNames = ['reply', 'retweet', 'like', 'bookmark', 'share'];
    const nodes = [];
    for (let i = 0; i < actionNames.length; i++) {
      let el = null;
      try {
        el = article.querySelector('[data-engagement-action="' + actionNames[i] + '"]');
      } catch (_) {
        el = null;
      }
      if (el) {
        const group = el.closest('[role="group"]');
        if (group && article.contains(group)) return group;
        nodes.push(el);
      }
    }
    if (!nodes.length) return null;
    if (nodes.length === 1) {
      const parent = nodes[0].parentElement;
      return parent && parent !== article && article.contains(parent) ? parent : null;
    }
    let candidate = nodes[0];
    while (candidate && candidate !== article) {
      let containsAll = true;
      for (let i = 1; i < nodes.length; i++) {
        if (!candidate.contains(nodes[i])) {
          containsAll = false;
          break;
        }
      }
      if (containsAll) return candidate;
      candidate = candidate.parentElement;
    }
    return null;
  }

  function closestDirectChild(group, node) {
    let cur = node;
    while (cur && cur.parentElement && cur.parentElement !== group) cur = cur.parentElement;
    return cur && cur.parentElement === group ? cur : null;
  }

  function findBookmarkElement(group) {
    try {
      const oldButton = group.querySelector('[data-testid="bookmark"]');
      if (oldButton) return oldButton;
      return group.querySelector('[data-engagement-action="bookmark"]');
    } catch (_) {
      return null;
    }
  }

  function findShareButton(group) {
    let byAction = null;
    try {
      byAction = group.querySelector('[data-engagement-action="share"]');
    } catch (_) {
      byAction = null;
    }
    if (byAction) {
      if (byAction.tagName === 'BUTTON') return byAction;
      const inner = byAction.querySelector('button');
      if (inner) return inner;
    }
    const buttons = group.querySelectorAll('button');
    for (let i = 0; i < buttons.length; i++) {
      const label = buttons[i].getAttribute('aria-label') || '';
      if (/share/i.test(label)) return buttons[i];
    }
    return null;
  }

  function isInsideModal(article) {
    try {
      if (!article) return false;
      // Newer X builds render the full-screen viewer inside role="dialog"
      // without aria-modal, so fall back to a plain dialog ancestor.
      return !!article.closest('[role="dialog"][aria-modal="true"], [role="dialog"]');
    } catch (_) {
      return false;
    }
  }

  /**
   * Returns the 0-based index of the media opened in the full-screen viewer,
   * taken from URLs like /user/status/<tweetId>/photo/1 or /video/1.
   * Returns null when the URL does not point to a specific media of this tweet.
   */
  function getOpenedMediaIndex(tweetId) {
    try {
      const path = String(win.location.pathname || '');
      const match = path.match(/\/status\/(\d+)\/(?:photo|video|gif)\/(\d+)\/?$/i);
      if (!match) return null;
      if (tweetId && match[1] !== String(tweetId)) return null;
      const position = parseInt(match[2], 10);
      return position >= 1 ? position - 1 : null;
    } catch (_) {
      return null;
    }
  }

  /**
   * Decides what a button should download right now:
   *  - inside the opened media viewer (dialog) and the URL points to a specific
   *    media (photo/1, photo/2, video/1, ...) -> only that media;
   *  - on the post itself -> all media of the post.
   */
  function getButtonContext(button) {
    const data = buttonData.get(button);
    if (!data || !data.files || !data.files.length) {
      return { files: [], label: 'Download media', single: false };
    }

    const files = data.files;
    if (isInsideModal(data.article)) {
      const openedIndex = getOpenedMediaIndex(files[0].tweetId || '');
      if (openedIndex !== null) {
        let target = null;
        for (let i = 0; i < files.length; i++) {
          if (files[i].mediaIndex === openedIndex) {
            target = files[i];
            break;
          }
        }
        if (!target && files.length === 1) target = files[0];
        if (target) {
          return { files: [target], label: makeLabel([target]), single: true };
        }
      }
    }

    return { files: files, label: makeLabel(files), single: false };
  }

  function refreshButtonLabel(button) {
    const context = getButtonContext(button);
    if (!context.files.length) return;
    const previous = button.getAttribute('data-xmd-label');
    if (previous === context.label) return;
    button.setAttribute('data-xmd-label', context.label);
    if ((button.getAttribute('data-xmd-state') || 'idle') === 'idle') {
      button.setAttribute('aria-label', context.label);
      button.setAttribute('title', context.label);
    }
  }

  function makeLabel(files) {
    const count = files.length;
    if (count === 1) {
      const kind = files[0].kind;
      if (kind === 'photo') return 'Download photo';
      if (kind === 'gif') return 'Download GIF';
      return 'Download video';
    }
    const kinds = new Set(
      files.map(function (file) {
        return file.kind;
      })
    );
    if (kinds.size === 1 && kinds.has('photo')) return 'Download all photos (' + count + ')';
    if (kinds.size === 1 && kinds.has('gif')) return 'Download all GIFs (' + count + ')';
    if (kinds.size === 1 && kinds.has('video')) return 'Download all videos (' + count + ')';
    return 'Download media (' + count + ')';
  }

  /**
   * Clones the bookmark button (or Share) so the new button inherits X's current
   * classes: sizing, focus ring and hover backdrop. Its content is replaced with
   * our SVG and click handler.
   */
  function createButton(group, label) {
    const bookmark = findBookmarkElement(group);
    const bookmarkButton =
      bookmark && bookmark.tagName === 'BUTTON'
        ? bookmark
        : bookmark
          ? bookmark.querySelector('button')
          : null;
    const share = bookmarkButton ? null : findShareButton(group);
    const template = bookmarkButton || share;
    if (!template) return null;

    const templateWrap = closestDirectChild(group, template);
    if (!templateWrap) return null;

    const isNewLayout = !!(bookmark && !bookmark.hasAttribute('data-testid'));
    let wrap;
    if (template.parentElement && template.parentElement.parentElement === group && !isNewLayout) {
      wrap = template.parentElement.cloneNode(false);
    } else if (isNewLayout) {
      // New X interface: buttons sit in flex rows, so the wrapper is layout-neutral.
      wrap = doc.createElement('div');
      wrap.className = 'contents';
    } else {
      wrap = doc.createElement('div');
      if (templateWrap.classList) wrap.className = templateWrap.className;
    }
    wrap.setAttribute('data-xmd-wrap', '');

    const btn = template.cloneNode(true);
    const attrsToRemove = [
      'aria-label',
      'aria-expanded',
      'aria-haspopup',
      'aria-pressed',
      'aria-controls',
      'aria-describedby',
      'aria-labelledby',
      'data-testid',
      'data-slot',
      'data-engagement-action',
      'data-base-ui-tooltip-trigger',
      'title',
      'id',
      'name',
      'value'
    ];
    attrsToRemove.forEach(function (attr) {
      btn.removeAttribute(attr);
    });
    btn.setAttribute('type', 'button');
    btn.setAttribute('data-testid', BUTTON_TESTID);
    btn.setAttribute('data-xmd-state', 'idle');
    btn.classList.add('xmd-btn');

    const inner = btn.querySelector('div[dir]') || btn.firstElementChild;
    let svg = null;

    if (inner) {
      inner.style.setProperty('color', 'inherit', 'important');

      const divs = inner.querySelectorAll('div');
      for (let i = 0; i < divs.length; i++) {
        const d = divs[i];
        if (!d.querySelector('svg') && d.children.length === 0) {
          d.classList.add('xmd-hover-circle');
          break;
        }
      }

      svg = inner.querySelector('svg');
      if (!svg) {
        const holder = inner.querySelector('div') || inner;
        svg = doc.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        holder.appendChild(svg);
      }

      if (isNewLayout) {
        // The bookmark template can include an engagement counter; keep the
        // download button icon-only and give the pill the native 40px width.
        const nodes = Array.prototype.slice.call(inner.childNodes);
        for (let i = 0; i < nodes.length; i++) {
          if (nodes[i] !== svg) inner.removeChild(nodes[i]);
        }
        if (inner.classList && inner.classList.contains('x-engagement-pill')) {
          Array.prototype.slice.call(inner.classList).forEach(function (cls) {
            if (/^p[xse]-/.test(cls)) inner.classList.remove(cls);
          });
          inner.classList.add('w-10', 'justify-center', 'px-0');
        }
      }
    } else {
      svg = doc.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      btn.appendChild(svg);
    }

    svg.innerHTML = ICONS;
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.classList.add('xmd-svg');

    wrap.appendChild(btn);
    btn.setAttribute('data-xmd-label', label);
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);

    return { wrap: wrap, btn: btn };
  }

  /**
   * Inserts the button right before Bookmark, i.e. immediately after the element
   * highlighted on the screenshot (the Grok actions icon / 4th item).
   */
  function injectButton(article, group, files) {
    if (!group || group.querySelector('[data-testid="' + BUTTON_TESTID + '"]')) return;

    const built = createButton(group, makeLabel(files));
    if (!built) return;

    buttonData.set(built.btn, { article: article, files: files });
    const initial = getButtonContext(built.btn);
    built.btn.setAttribute('data-xmd-label', initial.label);
    built.btn.setAttribute('aria-label', initial.label);
    built.btn.setAttribute('title', initial.label);

    const bookmark = findBookmarkElement(group);
    let anchor = null;
    if (bookmark) {
      if (bookmark.hasAttribute('data-testid')) {
        anchor = closestDirectChild(group, bookmark);
      } else {
        // New X interface: the bookmark sits inside a flex row shared with the
        // Grok and Share buttons, so insert right before the bookmark's item.
        let top = bookmark;
        while (top.parentElement && top.parentElement !== group) top = top.parentElement;
        if (top.parentElement === group && top !== bookmark && top.querySelectorAll('button').length > 1) {
          anchor = closestDirectChild(top, bookmark);
        } else if (top.parentElement === group) {
          anchor = top;
        }
      }
    }
    if (!anchor) {
      const share = findShareButton(group);
      if (share) {
        let top = share;
        while (top.parentElement && top.parentElement !== group) top = top.parentElement;
        if (top.parentElement === group && top !== share && top.querySelectorAll('button').length > 1) {
          anchor = closestDirectChild(top, share);
        } else if (top.parentElement === group) {
          anchor = top;
        }
      }
    }
    if (anchor && anchor !== built.wrap && anchor.parentElement) {
      anchor.parentElement.insertBefore(built.wrap, anchor);
    } else {
      group.appendChild(built.wrap);
    }

    setButtonState(built.btn, 'idle');

    built.btn.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (built.btn.getAttribute('data-xmd-state') === 'downloading') return;

      // Resolve the file list at click time: the viewer can switch slides
      // (photo/1 -> photo/2) or close without the button being re-created.
      const current = getButtonContext(built.btn);
      if (!current.files.length) return;
      built.btn.setAttribute('data-xmd-label', current.label);
      if ((built.btn.getAttribute('data-xmd-state') || 'idle') === 'idle') {
        built.btn.setAttribute('aria-label', current.label);
        built.btn.setAttribute('title', current.label);
      }

      runDownload(built.btn, current.files).catch(function (err) {
        log('Unexpected download error', err);
        showFinalState(built.btn, 'error', 'Download failed');
      });
    });

    built.btn.addEventListener('pointerenter', function () {
      refreshButtonLabel(built.btn);
    });
    built.btn.addEventListener('focus', function () {
      refreshButtonLabel(built.btn);
    });
  }

  function setButtonState(button, state, options) {
    const opt = options || {};
    const iconState = state === 'downloading' ? 'progress' : state;

    button.setAttribute('data-xmd-state', state);
    button.setAttribute('aria-busy', state === 'downloading' ? 'true' : 'false');

    const icons = button.querySelectorAll('g[data-xmd-icon]');
    for (let i = 0; i < icons.length; i++) {
      icons[i].style.display =
        icons[i].getAttribute('data-xmd-icon') === iconState ? '' : 'none';
    }

    const defaultLabel = button.getAttribute('data-xmd-label') || 'Download media';
    let label = defaultLabel;
    let title = defaultLabel;

    if (state === 'downloading') {
      const pct =
        typeof opt.percent === 'number' && isFinite(opt.percent)
          ? Math.max(0, Math.min(100, opt.percent))
          : null;
      label = pct === null ? 'Downloading…' : 'Downloading… ' + Math.round(pct) + '%';
      title = label;
      button.classList.toggle('xmd-spin', pct === null);

      const ring = button.querySelector('.xmd-ring');
      if (ring) {
        if (pct === null) {
          ring.style.strokeDasharray = '14 43';
          ring.style.strokeDashoffset = '0';
        } else {
          ring.style.strokeDasharray = '56.55';
          ring.style.strokeDashoffset = String(56.55 * (1 - pct / 100));
        }
      }
    } else {
      button.classList.remove('xmd-spin');
      if (state === 'done') {
        label = 'Downloaded';
        title = 'Downloaded';
      } else if (state === 'error') {
        label = 'Download failed';
        title = opt.title || label;
      }
    }

    button.setAttribute('aria-label', label);
    button.setAttribute('title', title);
  }

  function showFinalState(button, state, errorTitle) {
    const previous = resetTimers.get(button);
    if (previous) clearTimeout(previous);
    resetTimers.delete(button);

    setButtonState(button, state, errorTitle ? { title: errorTitle } : undefined);

    const timer = setTimeout(function () {
      resetTimers.delete(button);
      setButtonState(button, 'idle');
    }, state === 'error' ? 4000 : 2000);
    resetTimers.set(button, timer);
  }

  /* -------------------------------------------------------------------------
   * Downloading
   * ---------------------------------------------------------------------- */

  function gmDownload(file, onProgress) {
    return new Promise(function (resolve, reject) {
      let settled = false;
      function done(fn, value) {
        if (settled) return;
        settled = true;
        fn(value);
      }
      function fail(err) {
        const e = new Error(
          'GM_download: ' + ((err && (err.error || err.details || err.message)) || 'error')
        );
        e.gm = true;
        e.reason = err && err.error;
        e.details = err && err.details;
        done(reject, e);
      }

      try {
        GM_download({
          url: file.url,
          name: file.name,
          saveAs: false,
          conflictAction: 'uniquify',
          onload: function () {
            done(resolve);
          },
          onerror: fail,
          ontimeout: function () {
            fail({ error: 'timeout', details: 'timeout' });
          },
          onprogress: function (evt) {
            if (!onProgress || !evt) return;
            const total = Number(evt.total) || 0;
            if (total > 0) onProgress(Number(evt.loaded) || 0, total);
          }
        });
      } catch (err) {
        fail(err);
      }
    });
  }

  /* -------------------------------------------------------------------------
   * GIF conversion
   * X converts every animated GIF to an MP4 stream (there is no .gif URL on the
   * CDN), so we decode that MP4 in a hidden <video>, capture frames on a canvas
   * and encode a real GIF with gifenc. If anything fails, the MP4 is saved.
   * ---------------------------------------------------------------------- */

  const GIF_MAX_FPS = 15;
  const GIF_MAX_DIMENSION = 480;
  const GIF_MAX_FRAMES = 300;
  const GIF_LOAD_TIMEOUT = 20000;
  const GIF_SEEK_TIMEOUT = 8000;

  function loadVideoElement(url) {
    return new Promise(function (resolve, reject) {
      const video = doc.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      try {
        video.crossOrigin = 'anonymous';
        video.setAttribute('crossorigin', 'anonymous');
      } catch (_) {
        /* ignore */
      }
      video.setAttribute('playsinline', '');
      video.style.cssText =
        'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;';

      let settled = false;
      let timer = null;

      function cleanup() {
        if (timer) clearTimeout(timer);
        video.removeEventListener('loadedmetadata', onLoaded);
        video.removeEventListener('error', onError);
      }

      function fail(message) {
        if (settled) return;
        settled = true;
        cleanup();
        try {
          if (video.parentNode) video.parentNode.removeChild(video);
        } catch (_) {
          /* ignore */
        }
        reject(new Error(message));
      }

      function onLoaded() {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(video);
      }

      function onError() {
        fail('Video load error');
      }

      timer = setTimeout(function () {
        fail('Video load timeout');
      }, GIF_LOAD_TIMEOUT);
      video.addEventListener('loadedmetadata', onLoaded);
      video.addEventListener('error', onError);

      (doc.body || doc.documentElement).appendChild(video);
      video.src = url;
      video.load();
    });
  }

  function seekVideo(video, time) {
    return new Promise(function (resolve, reject) {
      let settled = false;
      let timer = null;

      function cleanup() {
        if (timer) clearTimeout(timer);
        video.removeEventListener('seeked', onSeeked);
      }

      function onSeeked() {
        if (settled) return;
        settled = true;
        cleanup();
        resolve();
      }

      timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Video seek timeout'));
      }, GIF_SEEK_TIMEOUT);
      video.addEventListener('seeked', onSeeked);
      video.currentTime = time;
    });
  }

  async function convertMp4ToGif(file, onProgress) {
    const video = await loadVideoElement(file.url);
    try {
      const duration = Number(video.duration);
      const srcWidth = Number(video.videoWidth) || 0;
      const srcHeight = Number(video.videoHeight) || 0;
      if (!isFinite(duration) || duration <= 0) throw new Error('Unknown video duration');
      if (!srcWidth || !srcHeight) throw new Error('Unknown video dimensions');

      const scale = Math.min(1, GIF_MAX_DIMENSION / Math.max(srcWidth, srcHeight));
      const width = Math.max(1, Math.round(srcWidth * scale));
      const height = Math.max(1, Math.round(srcHeight * scale));
      // 15 fps for normal clips; longer ones get a lower frame rate so they
      // still fit into GIF_MAX_FRAMES instead of being cut off.
      const fps = Math.min(
        GIF_MAX_FPS,
        Math.max(2, Math.floor(GIF_MAX_FRAMES / Math.max(duration, 1)))
      );
      const frameCount = Math.max(1, Math.min(GIF_MAX_FRAMES, Math.round(duration * fps)));
      const delay = Math.round(1000 / fps);

      const canvas = doc.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('Canvas unavailable');

      const encoder = Gifenc.GIFEncoder();
      for (let i = 0; i < frameCount; i++) {
        let time = i === 0 ? 0.001 : i / fps;
        if (time > duration - 0.001) time = Math.max(0, duration - 0.001);
        await seekVideo(video, time);
        ctx.drawImage(video, 0, 0, width, height);
        const rgba = ctx.getImageData(0, 0, width, height).data;
        const palette = Gifenc.quantize(rgba, 256, { format: 'rgb565' });
        const index = Gifenc.applyPalette(rgba, palette, 'rgb565');
        encoder.writeFrame(index, width, height, { palette: palette, delay: delay });
        if (onProgress) onProgress(i + 1, frameCount);
        // Yield to the event loop so the button can repaint its progress.
        await new Promise(function (resolve) {
          setTimeout(resolve, 0);
        });
      }
      encoder.finish();
      const bytes = encoder.bytes();
      if (!bytes || bytes.length < 32) throw new Error('GIF encoder returned no data');

      return {
        blob: new Blob([bytes], { type: 'image/gif' }),
        width: width,
        height: height,
        frames: frameCount,
        bytes: bytes.length
      };
    } finally {
      try {
        video.pause();
      } catch (_) {
        /* ignore */
      }
      try {
        video.removeAttribute('src');
        video.load();
      } catch (_) {
        /* ignore */
      }
      try {
        if (video.parentNode) video.parentNode.removeChild(video);
      } catch (_) {
        /* ignore */
      }
    }
  }

  function createBlobUrl(blob) {
    try {
      if (win && win.URL && typeof win.URL.createObjectURL === 'function') {
        return win.URL.createObjectURL(blob);
      }
    } catch (_) {
      /* ignore */
    }
    return URL.createObjectURL(blob);
  }

  function revokeBlobUrl(url) {
    try {
      if (win && win.URL && typeof win.URL.revokeObjectURL === 'function') {
        win.URL.revokeObjectURL(url);
        return;
      }
    } catch (_) {
      /* ignore */
    }
    try {
      URL.revokeObjectURL(url);
    } catch (_) {
      /* ignore */
    }
  }

  /**
   * Saves a Blob produced in the page (the converted GIF). Tries GM_download
   * first so the file goes through the native download manager; if that does
   * not work with blob URLs, falls back to a hidden <a download> click.
   */
  async function saveBlobFile(blob, name) {
    const blobUrl = createBlobUrl(blob);
    if (!blobUrl) throw new Error('Could not create blob URL');

    try {
      let saved = false;
      if (
        typeof GM_download === 'function' &&
        !(typeof GM_info !== 'undefined' && GM_info && GM_info.downloadMode === 'disabled')
      ) {
        try {
          await gmDownload({ url: blobUrl, name: name }, null);
          saved = true;
        } catch (err) {
          log(
            'GM_download failed for blob, using anchor fallback:',
            name,
            err && err.reason,
            err && err.details
          );
        }
      }

      if (!saved) {
        const a = doc.createElement('a');
        a.href = blobUrl;
        a.download = name;
        a.rel = 'noopener';
        a.style.display = 'none';
        (doc.body || doc.documentElement).appendChild(a);
        a.click();
        a.remove();
      }
    } finally {
      setTimeout(function () {
        revokeBlobUrl(blobUrl);
      }, 60000);
    }
  }

  /**
   * Fallback: fetch -> Blob -> <a download>. Uses the page's fetch so the request
   * originates from x.com (the CDN allows CORS for both photos and videos).
   */
  async function fetchDownload(file, onProgress) {
    const options = { credentials: 'omit', cache: 'force-cache' };
    let response = null;

    try {
      if (win && win !== window && typeof win.fetch === 'function') {
        response = await Reflect.apply(win.fetch, win, [file.url, options]);
      } else {
        response = await fetch(file.url, options);
      }
    } catch (err) {
      if (win && win !== window && typeof fetch === 'function') {
        response = await fetch(file.url, options);
      } else {
        throw err;
      }
    }

    if (!response || !response.ok) {
      throw new Error('HTTP ' + (response ? response.status : 'error'));
    }

    const headerTotal = Number(response.headers.get('content-length')) || 0;
    let blob;

    if (response.body && headerTotal > 0 && typeof response.body.getReader === 'function') {
      const reader = response.body.getReader();
      const chunks = [];
      let loaded = 0;
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        chunks.push(part.value);
        loaded += part.value.byteLength || part.value.length || 0;
        if (onProgress) onProgress(loaded, headerTotal);
      }
      blob = new Blob(chunks, {
        type: response.headers.get('content-type') || ''
      });
    } else {
      blob = await response.blob();
      if (onProgress) onProgress(blob.size, blob.size);
    }

    if (!blob || blob.size === 0) throw new Error('Empty file');

    const blobUrl = win.URL.createObjectURL(blob);
    const a = doc.createElement('a');
    a.href = blobUrl;
    a.download = file.name;
    a.rel = 'noopener';
    a.style.display = 'none';
    (doc.body || doc.documentElement).appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      try {
        win.URL.revokeObjectURL(blobUrl);
      } catch (_) {
        /* ignore */
      }
    }, 60000);
  }

  async function convertGifFile(file, onProgress) {
    const gifName = file.name.replace(/\.mp4$/i, '.gif');
    try {
      const converted = await convertMp4ToGif(file, onProgress);
      await saveBlobFile(converted.blob, gifName);
      log(
        'Saved GIF:',
        gifName +
          ' (' +
          converted.width +
          'x' +
          converted.height +
          ', ' +
          converted.frames +
          ' frames, ' +
          converted.bytes +
          ' bytes)'
      );
      return { ok: true, via: 'gif' };
    } catch (err) {
      log(
        'GIF conversion failed, downloading the original MP4 instead:',
        file.name,
        (err && err.message) || err
      );
      return null;
    }
  }

  async function downloadOne(file, onProgress) {
    // Animated GIFs are stored by X as MP4 streams: convert them back to .gif.
    if (file.kind === 'gif' && /\.mp4$/i.test(file.name)) {
      const gifResult = await convertGifFile(file, onProgress);
      if (gifResult) return gifResult;
    }

    let gmError = null;

    if (
      typeof GM_download === 'function' &&
      !(typeof GM_info !== 'undefined' && GM_info && GM_info.downloadMode === 'disabled')
    ) {
      try {
        await gmDownload(file, onProgress);
        return { ok: true, via: 'gm' };
      } catch (err) {
        gmError = err;
        const reason = String((err && err.reason) || '').toLowerCase();
        const details = String((err && err.details) || '').toLowerCase();

        // The user cancelled the download themselves, so do not run the fallback.
        if (reason === 'not_succeeded' && /cancel|abort/.test(details)) {
          return { ok: false, error: err };
        }
        log(
          'GM_download failed, trying the fallback method:',
          file.name,
          err && err.reason,
          err && err.details
        );
      }
    }

    try {
      await fetchDownload(file, onProgress);
      return { ok: true, via: 'fetch' };
    } catch (err) {
      const error = new Error((err && err.message) || 'download failed');
      if (gmError) error.gm = gmError;
      return { ok: false, error: error };
    }
  }

  async function runDownload(button, files) {
    if (!files || !files.length) return;
    if (button.getAttribute('data-xmd-state') === 'downloading') return;

    const pendingReset = resetTimers.get(button);
    if (pendingReset) clearTimeout(pendingReset);
    resetTimers.delete(button);

    setButtonState(button, 'downloading');

    const failures = [];
    let lastPercent = null;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const onProgress = function (loaded, total) {
        if (files.length !== 1 || !total) return;
        const pct = Math.round(Math.max(0, Math.min(1, loaded / total)) * 100);
        if (pct === lastPercent) return;
        lastPercent = pct;
        if (button.getAttribute('data-xmd-state') === 'downloading') {
          setButtonState(button, 'downloading', { percent: pct });
        }
      };

      const result = await downloadOne(file, onProgress);
      if (!result.ok) {
        failures.push({ file: file, error: result.error });
      }
    }

    if (failures.length === 0) {
      log(
        'Downloaded:',
        files
          .map(function (f) {
            return f.name;
          })
          .join(', ')
      );
      showFinalState(button, 'done');
    } else {
      const reason = failures
        .map(function (f) {
          return f.file.name + ': ' + ((f.error && f.error.message) || 'error');
        })
        .join('; ');
      log('Download failed:', failures);
      showFinalState(button, 'error', 'Download failed: ' + reason);
    }
  }

  /* -------------------------------------------------------------------------
   * Watching the timeline (X is an SPA; posts are loaded and re-rendered)
   * ---------------------------------------------------------------------- */

  function scan() {
    if (!doc || !doc.body) return;
    let articles;
    try {
      articles = doc.querySelectorAll('article');
    } catch (_) {
      return;
    }

    for (let i = 0; i < articles.length; i++) {
      const article = articles[i];
      if (!article.isConnected) continue;

      try {
        const group = findActionGroup(article);
        if (!group) continue;

        const existing = group.querySelector('[data-testid="' + BUTTON_TESTID + '"]');
        if (existing) {
          // Keep the label in sync with the viewer state (opened/closed, slide switched).
          refreshButtonLabel(existing);
          continue;
        }

        const files = extractFiles(article);
        if (!files.length) continue;

        injectButton(article, group, files);
      } catch (err) {
        log('Failed to process post:', err);
      }
    }
  }

  function scheduleScan(delay) {
    if (scanTimer !== null) return;
    scanTimer = setTimeout(function () {
      scanTimer = null;
      scan();
    }, typeof delay === 'number' ? delay : 150);
  }

  function init() {
    addStyle();
    scan();
    scheduleScan(250);

    const target = doc.body || doc.documentElement;
    if (target && typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(function (mutations) {
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.type === 'childList' && (m.addedNodes.length || m.removedNodes.length)) {
            scheduleScan(150);
            return;
          }
        }
      });
      observer.observe(target, { childList: true, subtree: true });
    }

    // Safety net in case the action bar is re-rendered without new nodes in body.
    setInterval(scan, 3000);
    win.addEventListener('popstate', function () {
      scheduleScan(150);
    });
  }

  init();
})();
