import{r as e,t}from"./rolldown-runtime-BLXQ4ufn.js";import{a as n,i as r,n as i,r as a,t as o}from"./vendor-json-view-CJi91P4k.js";import{a as s,c,d as l,f as u,h as d,i as f,l as p,m,n as h,o as g,p as _,r as v,s as y,t as b,u as x}from"./vendor-xyflow-BRd5vmgJ.js";import{a as S,i as C,n as w,o as T,r as E,t as ee}from"./vendor-router-ugPblRUC.js";import{n as D,r as te,t as ne}from"./vendor-panels-Tc7HSHbk.js";import{n as re,r as O,t as k}from"./vendor-markdown-DjJEaqUl.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var A=t((e=>{function t(e,t){var n=e.length;for(e.push(t);0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(e.unstable_now=void 0,typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=!1,_=typeof setTimeout==`function`?setTimeout:null,v=typeof clearTimeout==`function`?clearTimeout:null,y=typeof setImmediate<`u`?setImmediate:null;function b(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function x(e){if(h=!1,b(e),!m){if(n(c)!==null)m=!0,S||(S=!0,D());else{var t=n(l);t!==null&&re(x,t.startTime-e)}}}var S=!1,C=-1,w=5,T=-1;function E(){return g?!0:!(e.unstable_now()-T<w)}function ee(){if(g=!1,S){var t=e.unstable_now();T=t;var i=!0;try{e:{m=!1,h&&(h=!1,v(C),C=-1),p=!0;var a=f;try{t:{for(b(t),d=n(c);d!==null&&!(d.expirationTime>t&&E());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=t);if(t=e.unstable_now(),typeof s==`function`){d.callback=s,b(t),i=!0;break t}d===n(c)&&r(c),b(t)}else r(c);d=n(c)}if(d!==null)i=!0;else{var u=n(l);u!==null&&re(x,u.startTime-t),i=!1}}break e}finally{d=null,f=a,p=!1}i=void 0}}finally{i?D():S=!1}}}var D;if(typeof y==`function`)D=function(){y(ee)};else if(typeof MessageChannel<`u`){var te=new MessageChannel,ne=te.port2;te.port1.onmessage=ee,D=function(){ne.postMessage(null)}}else D=function(){_(ee,0)};function re(t,n){C=_(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):w=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_requestPaint=function(){g=!0},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=0x3fffffff;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(v(C),C=-1):h=!0,re(x,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,S||(S=!0,D()))),r},e.unstable_shouldYield=E,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),j=t(((e,t)=>{t.exports=A()})),M=t((e=>{var t=j(),r=n(),i=d();function a(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function o(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do(t=e).flags&4098&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function s(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function c(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function l(e){if(o(e)!==e)throw Error(a(188))}function u(e){var t=e.alternate;if(!t){if((t=o(e))===null)throw Error(a(188));return t===e?e:null}for(var n=e,r=t;;){var i=n.return;if(i===null)break;var s=i.alternate;if(s===null){if((r=i.return)!==null){n=r;continue}break}if(i.child===s.child){for(s=i.child;s;){if(s===n)return l(i),e;if(s===r)return l(i),t;s=s.sibling}throw Error(a(188))}if(n.return!==r.return)n=i,r=s;else{for(var c=!1,u=i.child;u;){if(u===n){c=!0,n=i,r=s;break}if(u===r){c=!0,r=i,n=s;break}u=u.sibling}if(!c){for(u=s.child;u;){if(u===n){c=!0,n=s,r=i;break}if(u===r){c=!0,r=s,n=i;break}u=u.sibling}if(!c)throw Error(a(189))}}if(n.alternate!==r)throw Error(a(190))}if(n.tag!==3)throw Error(a(188));return n.stateNode.current===n?e:t}function f(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if((t=f(e))!==null)return t;e=e.sibling}return null}var p=Object.assign,m=Symbol.for(`react.element`),h=Symbol.for(`react.transitional.element`),g=Symbol.for(`react.portal`),_=Symbol.for(`react.fragment`),v=Symbol.for(`react.strict_mode`),y=Symbol.for(`react.profiler`),b=Symbol.for(`react.consumer`),x=Symbol.for(`react.context`),S=Symbol.for(`react.forward_ref`),C=Symbol.for(`react.suspense`),w=Symbol.for(`react.suspense_list`),T=Symbol.for(`react.memo`),E=Symbol.for(`react.lazy`),ee=Symbol.for(`react.activity`),D=Symbol.for(`react.memo_cache_sentinel`),te=Symbol.iterator;function ne(e){return typeof e!=`object`||!e?null:typeof(e=te&&e[te]||e[`@@iterator`])==`function`?e:null}var re=Symbol.for(`react.client.reference`);function O(e){if(e==null)return null;if(typeof e==`function`)return e.$$typeof===re?null:e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case _:return`Fragment`;case y:return`Profiler`;case v:return`StrictMode`;case C:return`Suspense`;case w:return`SuspenseList`;case ee:return`Activity`}if(typeof e==`object`)switch(e.$$typeof){case g:return`Portal`;case x:return e.displayName||`Context`;case b:return(e._context.displayName||`Context`)+`.Consumer`;case S:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``)===``?`ForwardRef`:`ForwardRef(`+e+`)`;case T:return(t=e.displayName||null)===null?O(e.type)||`Memo`:t;case E:t=e._payload,e=e._init;try{return O(e(t))}catch{}}return null}var k=Array.isArray,A=r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,M=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,N={pending:!1,data:null,method:null,action:null},P=[],ie=-1;function F(e){return{current:e}}function I(e){0>ie||(e.current=P[ie],P[ie]=null,ie--)}function L(e,t){ie++,P[ie]=e.current,e.current=t}var ae=F(null),oe=F(null),R=F(null),se=F(null);function ce(e,t){switch(L(R,t),L(oe,e),L(ae,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?u4(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=u4(t),e=d4(t,e);else switch(e){case`svg`:e=1;break;case`math`:e=2;break;default:e=0}}I(ae),L(ae,e)}function le(){I(ae),I(oe),I(R)}function z(e){e.memoizedState!==null&&L(se,e);var t=ae.current,n=d4(t,e.type);t!==n&&(L(oe,e),L(ae,n))}function ue(e){oe.current===e&&(I(ae),I(oe)),se.current===e&&(I(se),u6._currentValue=N)}var de,fe;function B(e){if(de===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);de=t&&t[1]||``,fe=-1<e.stack.indexOf(`
    at`)?` (<anonymous>)`:-1<e.stack.indexOf(`@`)?`@unknown:0:0`:``}return`
`+de+e+fe}var pe=!1;function me(e,t){if(!e||pe)return``;pe=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(t){var n=function(){throw Error()};if(Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(n,[])}catch(e){var r=e}Reflect.construct(e,[],n)}else{try{n.call()}catch(e){r=e}e.call(n.prototype)}}else{try{throw Error()}catch(e){r=e}(n=e())&&typeof n.catch==`function`&&n.catch(function(){})}}catch(e){if(e&&r&&typeof e.stack==`string`)return[e.stack,r.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName=`DetermineComponentFrameRoot`;var i=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,`name`);i&&i.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:`DetermineComponentFrameRoot`});var a=r.DetermineComponentFrameRoot(),o=a[0],s=a[1];if(o&&s){var c=o.split(`
`),l=s.split(`
`);for(i=r=0;r<c.length&&!c[r].includes(`DetermineComponentFrameRoot`);)r++;for(;i<l.length&&!l[i].includes(`DetermineComponentFrameRoot`);)i++;if(r===c.length||i===l.length)for(r=c.length-1,i=l.length-1;1<=r&&0<=i&&c[r]!==l[i];)i--;for(;1<=r&&0<=i;r--,i--)if(c[r]!==l[i]){if(r!==1||i!==1)do if(r--,i--,0>i||c[r]!==l[i]){var u=`
`+c[r].replace(` at new `,` at `);return e.displayName&&u.includes(`<anonymous>`)&&(u=u.replace(`<anonymous>`,e.displayName)),u}while(1<=r&&0<=i);break}}}finally{pe=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:``)?B(n):``}function he(e,t){switch(e.tag){case 26:case 27:case 5:return B(e.type);case 16:return B(`Lazy`);case 13:return e.child!==t&&t!==null?B(`Suspense Fallback`):B(`Suspense`);case 19:return B(`SuspenseList`);case 0:case 15:return me(e.type,!1);case 11:return me(e.type.render,!1);case 1:return me(e.type,!0);case 31:return B(`Activity`);default:return``}}function ge(e){try{var t=``,n=null;do t+=he(e,n),n=e,e=e.return;while(e);return t}catch(e){return`
Error generating stack: `+e.message+`
`+e.stack}}var _e=Object.prototype.hasOwnProperty,ve=t.unstable_scheduleCallback,ye=t.unstable_cancelCallback,be=t.unstable_shouldYield,xe=t.unstable_requestPaint,Se=t.unstable_now,Ce=t.unstable_getCurrentPriorityLevel,we=t.unstable_ImmediatePriority,Te=t.unstable_UserBlockingPriority,Ee=t.unstable_NormalPriority,et=t.unstable_LowPriority,tt=t.unstable_IdlePriority,nt=t.log,rt=t.unstable_setDisableYieldValue,it=null,at=null;function ot(e){if(typeof nt==`function`&&rt(e),at&&typeof at.setStrictMode==`function`)try{at.setStrictMode(it,e)}catch{}}var st=Math.clz32?Math.clz32:function(e){return(e>>>=0)==0?32:31-(ct(e)/lt|0)|0},ct=Math.log,lt=Math.LN2,ut=256,dt=262144,ft=4194304;function pt(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&261888;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 0x8000000:return 0x8000000;case 268435456:return 268435456;case 536870912:return 536870912;case 0x40000000:return 0;default:return e}}function mt(e,t,n){var r=e.pendingLanes;if(r===0)return 0;var i=0,a=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var s=r&0x7ffffff;return s===0?(s=r&~a)===0?o===0?n||(n=r&~e)!==0&&(i=pt(n)):i=pt(o):i=pt(s):(r=s&~a)===0?(o&=s)===0?n||(n=s&~e)!==0&&(i=pt(n)):i=pt(o):i=pt(r),i===0?0:t!==0&&t!==i&&(t&a)===0&&(a=i&-i,n=t&-t,a>=n||a===32&&n&4194048)?t:i}function ht(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function gt(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;default:return-1}}function _t(){var e=ft;return!((ft<<=1)&62914560)&&(ft=4194304),e}function vt(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function yt(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function bt(e,t,n,r,i,a){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var s=e.entanglements,c=e.expirationTimes,l=e.hiddenUpdates;for(n=o&~n;0<n;){var u=31-st(n),d=1<<u;s[u]=0,c[u]=-1;var f=l[u];if(f!==null)for(l[u]=null,u=0;u<f.length;u++){var p=f[u];p!==null&&(p.lane&=-536870913)}n&=~d}r!==0&&xt(e,r,0),a!==0&&i===0&&e.tag!==0&&(e.suspendedLanes|=a&~(o&~t))}function xt(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var r=31-st(t);e.entangledLanes|=t,e.entanglements[r]=e.entanglements[r]|0x40000000|n&261930}function St(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-st(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}function Ct(e,t){var n=t&-t;return((n=n&42?1:wt(n))&(e.suspendedLanes|t))===0?n:0}function wt(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=0x8000000;break;default:e=0}return e}function Tt(e){return e&=-e,2<e?8<e?e&0x7ffffff?32:268435456:8:2}function Et(){var e=M.p;return e===0?(e=window.event)===void 0?32:T6(e.type):e}function en(e,t){var n=M.p;try{return M.p=e,t()}finally{M.p=n}}var tn=Math.random().toString(36).slice(2),nn=`__reactFiber$`+tn,rn=`__reactProps$`+tn,an=`__reactContainer$`+tn,on=`__reactEvents$`+tn,sn=`__reactListeners$`+tn,cn=`__reactHandles$`+tn,ln=`__reactResources$`+tn,un=`__reactMarker$`+tn;function dn(e){delete e[nn],delete e[rn],delete e[on],delete e[sn],delete e[cn]}function fn(e){var t=e[nn];if(t)return t;for(var n=e.parentNode;n;){if(t=n[an]||n[nn]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=a3(e);e!==null;){if(n=e[nn])return n;e=a3(e)}return t}e=n,n=e.parentNode}return null}function pn(e){if(e=e[nn]||e[an]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function mn(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(a(33))}function hn(e){var t=e[ln];return t||=e[ln]={hoistableStyles:new Map,hoistableScripts:new Map}}function V(e){e[un]=!0}var gn=new Set,_n={};function vn(e,t){yn(e,t),yn(e+`Capture`,t)}function yn(e,t){for(_n[e]=t,e=0;e<t.length;e++)gn.add(t[e])}var bn=RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),xn={},Sn={};function Cn(e){return _e.call(Sn,e)?!0:_e.call(xn,e)?!1:bn.test(e)?Sn[e]=!0:(xn[e]=!0,!1)}function wn(e,t,n){if(Cn(t)){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:e.removeAttribute(t);return;case`boolean`:var r=t.toLowerCase().slice(0,5);if(r!==`data-`&&r!==`aria-`){e.removeAttribute(t);return}}e.setAttribute(t,``+n)}}}function Tn(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(t);return}e.setAttribute(t,``+n)}}function En(e,t,n,r){if(r===null)e.removeAttribute(n);else{switch(typeof r){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(n);return}e.setAttributeNS(t,n,``+r)}}function er(e){switch(typeof e){case`bigint`:case`boolean`:case`number`:case`string`:case`undefined`:case`object`:return e;default:return``}}function tr(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function nr(e,t,n){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&r!==void 0&&typeof r.get==`function`&&typeof r.set==`function`){var i=r.get,a=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){n=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(e){n=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function rr(e){if(!e._valueTracker){var t=tr(e)?`checked`:`value`;e._valueTracker=nr(e,t,``+e[t])}}function ir(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=tr(e)?e.checked?`true`:`false`:e.value),(e=r)!==n&&(t.setValue(e),!0)}function ar(e){if((e||=typeof document<`u`?document:void 0)===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}var or=/[\n"\\]/g;function sr(e){return e.replace(or,function(e){return`\\`+e.charCodeAt(0).toString(16)+` `})}function cr(e,t,n,r,i,a,o,s){e.name=``,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`?e.type=o:e.removeAttribute(`type`),t==null?o!==`submit`&&o!==`reset`||e.removeAttribute(`value`):o===`number`?(t===0&&e.value===``||e.value!=t)&&(e.value=``+er(t)):e.value!==``+er(t)&&(e.value=``+er(t)),t==null?n==null?r!=null&&e.removeAttribute(`value`):ur(e,o,er(n)):ur(e,o,er(t)),i==null&&a!=null&&(e.defaultChecked=!!a),i!=null&&(e.checked=i&&typeof i!=`function`&&typeof i!=`symbol`),s!=null&&typeof s!=`function`&&typeof s!=`symbol`&&typeof s!=`boolean`?e.name=``+er(s):e.removeAttribute(`name`)}function lr(e,t,n,r,i,a,o,s){if(a!=null&&typeof a!=`function`&&typeof a!=`symbol`&&typeof a!=`boolean`&&(e.type=a),t!=null||n!=null){if(!(a!==`submit`&&a!==`reset`||t!=null)){rr(e);return}n=n==null?``:``+er(n),t=t==null?n:``+er(t),s||t===e.value||(e.value=t),e.defaultValue=t}r??=i,r=typeof r!=`function`&&typeof r!=`symbol`&&!!r,e.checked=s?e.checked:!!r,e.defaultChecked=!!r,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`&&(e.name=o),rr(e)}function ur(e,t,n){t===`number`&&ar(e.ownerDocument)===e||e.defaultValue===``+n||(e.defaultValue=``+n)}function dr(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+er(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function fr(e,t,n){t!=null&&((t=``+er(t))!==e.value&&(e.value=t),n==null)?e.defaultValue!==t&&(e.defaultValue=t):e.defaultValue=n==null?``:``+er(n)}function pr(e,t,n,r){if(t==null){if(r!=null){if(n!=null)throw Error(a(92));if(k(r)){if(1<r.length)throw Error(a(93));r=r[0]}n=r}t=n??=``}n=er(t),e.defaultValue=n,(r=e.textContent)===n&&r!==``&&r!==null&&(e.value=r),rr(e)}function mr(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var hr=new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));function gr(e,t,n){var r=t.indexOf(`--`)===0;n==null||typeof n==`boolean`||n===``?r?e.setProperty(t,``):t===`float`?e.cssFloat=``:e[t]=``:r?e.setProperty(t,n):typeof n!=`number`||n===0||hr.has(t)?t===`float`?e.cssFloat=n:e[t]=(``+n).trim():e[t]=n+`px`}function _r(e,t,n){if(t!=null&&typeof t!=`object`)throw Error(a(62));if(e=e.style,n!=null){for(var r in n)!n.hasOwnProperty(r)||t!=null&&t.hasOwnProperty(r)||(r.indexOf(`--`)===0?e.setProperty(r,``):r===`float`?e.cssFloat=``:e[r]=``);for(var i in t)r=t[i],t.hasOwnProperty(i)&&n[i]!==r&&gr(e,i,r)}else for(var o in t)t.hasOwnProperty(o)&&gr(e,o,t[o])}function vr(e){if(e.indexOf(`-`)===-1)return!1;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var yr=new Map([[`acceptCharset`,`accept-charset`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`],[`crossOrigin`,`crossorigin`],[`accentHeight`,`accent-height`],[`alignmentBaseline`,`alignment-baseline`],[`arabicForm`,`arabic-form`],[`baselineShift`,`baseline-shift`],[`capHeight`,`cap-height`],[`clipPath`,`clip-path`],[`clipRule`,`clip-rule`],[`colorInterpolation`,`color-interpolation`],[`colorInterpolationFilters`,`color-interpolation-filters`],[`colorProfile`,`color-profile`],[`colorRendering`,`color-rendering`],[`dominantBaseline`,`dominant-baseline`],[`enableBackground`,`enable-background`],[`fillOpacity`,`fill-opacity`],[`fillRule`,`fill-rule`],[`floodColor`,`flood-color`],[`floodOpacity`,`flood-opacity`],[`fontFamily`,`font-family`],[`fontSize`,`font-size`],[`fontSizeAdjust`,`font-size-adjust`],[`fontStretch`,`font-stretch`],[`fontStyle`,`font-style`],[`fontVariant`,`font-variant`],[`fontWeight`,`font-weight`],[`glyphName`,`glyph-name`],[`glyphOrientationHorizontal`,`glyph-orientation-horizontal`],[`glyphOrientationVertical`,`glyph-orientation-vertical`],[`horizAdvX`,`horiz-adv-x`],[`horizOriginX`,`horiz-origin-x`],[`imageRendering`,`image-rendering`],[`letterSpacing`,`letter-spacing`],[`lightingColor`,`lighting-color`],[`markerEnd`,`marker-end`],[`markerMid`,`marker-mid`],[`markerStart`,`marker-start`],[`overlinePosition`,`overline-position`],[`overlineThickness`,`overline-thickness`],[`paintOrder`,`paint-order`],[`panose-1`,`panose-1`],[`pointerEvents`,`pointer-events`],[`renderingIntent`,`rendering-intent`],[`shapeRendering`,`shape-rendering`],[`stopColor`,`stop-color`],[`stopOpacity`,`stop-opacity`],[`strikethroughPosition`,`strikethrough-position`],[`strikethroughThickness`,`strikethrough-thickness`],[`strokeDasharray`,`stroke-dasharray`],[`strokeDashoffset`,`stroke-dashoffset`],[`strokeLinecap`,`stroke-linecap`],[`strokeLinejoin`,`stroke-linejoin`],[`strokeMiterlimit`,`stroke-miterlimit`],[`strokeOpacity`,`stroke-opacity`],[`strokeWidth`,`stroke-width`],[`textAnchor`,`text-anchor`],[`textDecoration`,`text-decoration`],[`textRendering`,`text-rendering`],[`transformOrigin`,`transform-origin`],[`underlinePosition`,`underline-position`],[`underlineThickness`,`underline-thickness`],[`unicodeBidi`,`unicode-bidi`],[`unicodeRange`,`unicode-range`],[`unitsPerEm`,`units-per-em`],[`vAlphabetic`,`v-alphabetic`],[`vHanging`,`v-hanging`],[`vIdeographic`,`v-ideographic`],[`vMathematical`,`v-mathematical`],[`vectorEffect`,`vector-effect`],[`vertAdvY`,`vert-adv-y`],[`vertOriginX`,`vert-origin-x`],[`vertOriginY`,`vert-origin-y`],[`wordSpacing`,`word-spacing`],[`writingMode`,`writing-mode`],[`xmlnsXlink`,`xmlns:xlink`],[`xHeight`,`x-height`]]),br=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function xr(e){return br.test(``+e)?`javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`:e}function Sr(){}var Cr=null;function wr(e){return(e=e.target||e.srcElement||window).correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Tr=null,Er=null;function ei(e){var t=pn(e);if(t&&(e=t.stateNode)){var n=e[rn]||null;switch(e=t.stateNode,t.type){case`input`:if(cr(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name="`+sr(``+t)+`"][type="radio"]`),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var i=r[rn]||null;if(!i)throw Error(a(90));cr(r,i.value,i.defaultValue,i.defaultValue,i.checked,i.defaultChecked,i.type,i.name)}}for(t=0;t<n.length;t++)(r=n[t]).form===e.form&&ir(r)}break;case`textarea`:fr(e,n.value,n.defaultValue);break;case`select`:(t=n.value)!=null&&dr(e,!!n.multiple,t,!1)}}}var ti=!1;function ni(e,t,n){if(ti)return e(t,n);ti=!0;try{return e(t)}finally{if(ti=!1,(Tr!==null||Er!==null)&&(_v(),Tr&&(t=Tr,e=Er,Er=Tr=null,ei(t),e)))for(t=0;t<e.length;t++)ei(e[t])}}function ri(e,t){var n=e.stateNode;if(n===null)return null;var r=n[rn]||null;if(r===null)return null;switch(n=r[t],t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(r=!r.disabled)||(e=e.type,r=e!==`button`&&e!==`input`&&e!==`select`&&e!==`textarea`),e=!r;break;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(a(231,t,typeof n));return n}var ii=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0,ai=!1;if(ii)try{var oi={};Object.defineProperty(oi,"passive",{get:function(){ai=!0}}),window.addEventListener(`test`,oi,oi),window.removeEventListener(`test`,oi,oi)}catch{ai=!1}var si=null,ci=null,li=null;function ui(){if(li)return li;var e,t=ci,n=t.length,r,i=`value`in si?si.value:si.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return li=i.slice(e,1<r?1-r:void 0)}function di(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode)===0&&t===13&&(e=13):e=t,e===10&&(e=13),32<=e||e===13?e:0}function fi(){return!0}function pi(){return!1}function mi(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?fi:pi,this.isPropagationStopped=pi,this}return p(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=fi)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=fi)},persist:function(){},isPersistent:fi}),t}var hi={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},gi=mi(hi),_i=p({},hi,{view:0,detail:0}),vi=mi(_i),yi,bi,xi,Si=p({},_i,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:oa,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==xi&&(xi&&e.type===`mousemove`?(yi=e.screenX-xi.screenX,bi=e.screenY-xi.screenY):bi=yi=0,xi=e),yi)},movementY:function(e){return`movementY`in e?e.movementY:bi}}),Ci=mi(Si),wi=mi(p({},Si,{dataTransfer:0})),Ti=mi(p({},_i,{relatedTarget:0})),Ei=mi(p({},hi,{animationName:0,elapsedTime:0,pseudoElement:0})),ea=mi(p({},hi,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),ta=mi(p({},hi,{data:0})),na={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},ra={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},ia={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function aa(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=ia[e])?!!t[e]:!1}function oa(){return aa}var sa=mi(p({},_i,{key:function(e){if(e.key){var t=na[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=di(e))===13?`Enter`:String.fromCharCode(e):e.type===`keydown`||e.type===`keyup`?ra[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:oa,charCode:function(e){return e.type===`keypress`?di(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?di(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),ca=mi(p({},Si,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),la=mi(p({},_i,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:oa})),ua=mi(p({},hi,{propertyName:0,elapsedTime:0,pseudoElement:0})),da=mi(p({},Si,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),fa=mi(p({},hi,{newState:0,oldState:0})),pa=[9,13,27,32],ma=ii&&`CompositionEvent`in window,ha=null;ii&&`documentMode`in document&&(ha=document.documentMode);var ga=ii&&`TextEvent`in window&&!ha,_a=ii&&(!ma||ha&&8<ha&&11>=ha),va=` `,ya=!1;function ba(e,t){switch(e){case`keyup`:return pa.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function xa(e){return typeof(e=e.detail)==`object`&&`data`in e?e.data:null}var Sa=!1;function Ca(e,t){switch(e){case`compositionend`:return xa(t);case`keypress`:return t.which===32?(ya=!0,va):null;case`textInput`:return(e=t.data)===va&&ya?null:e;default:return null}}function wa(e,t){if(Sa)return e===`compositionend`||!ma&&ba(e,t)?(e=ui(),li=ci=si=null,Sa=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return _a&&t.locale!==`ko`?null:t.data;default:return null}}var Ta={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Ea(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!Ta[e.type]:t===`textarea`}function eo(e,t,n,r){Tr?Er?Er.push(r):Er=[r]:Tr=r,t=x2(t,`onChange`),0<t.length&&(n=new gi(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var to=null,no=null;function ro(e){m2(e,0)}function io(e){if(ir(mn(e)))return e}function ao(e,t){if(e===`change`)return t}var oo=!1;if(ii){var so;if(ii){var co=`oninput`in document;if(!co){var lo=document.createElement(`div`);lo.setAttribute(`oninput`,`return;`),co=typeof lo.oninput==`function`}so=co}else so=!1;oo=so&&(!document.documentMode||9<document.documentMode)}function uo(){to&&(to.detachEvent(`onpropertychange`,fo),no=to=null)}function fo(e){if(e.propertyName===`value`&&io(no)){var t=[];eo(t,no,e,wr(e)),ni(ro,t)}}function po(e,t,n){e===`focusin`?(uo(),to=t,no=n,to.attachEvent(`onpropertychange`,fo)):e===`focusout`&&uo()}function mo(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return io(no)}function ho(e,t){if(e===`click`)return io(t)}function go(e,t){if(e===`input`||e===`change`)return io(t)}var _o=typeof Object.is==`function`?Object.is:function(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t};function vo(e,t){if(_o(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!_e.call(t,i)||!_o(e[i],t[i]))return!1}return!0}function yo(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function bo(e,t){var n=yo(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=yo(n)}}function xo(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?xo(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function So(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=ar(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=ar(e.document)}return t}function Co(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}var wo=ii&&`documentMode`in document&&11>=document.documentMode,To=null,Eo=null,es=null,ts=!1;function ns(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;ts||To==null||To!==ar(r)||(r=To,`selectionStart`in r&&Co(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),es&&vo(es,r)||(es=r,r=x2(Eo,`onSelect`),0<r.length&&(t=new gi(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=To)))}function rs(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var is={animationend:rs(`Animation`,`AnimationEnd`),animationiteration:rs(`Animation`,`AnimationIteration`),animationstart:rs(`Animation`,`AnimationStart`),transitionrun:rs(`Transition`,`TransitionRun`),transitionstart:rs(`Transition`,`TransitionStart`),transitioncancel:rs(`Transition`,`TransitionCancel`),transitionend:rs(`Transition`,`TransitionEnd`)},as={},os={};ii&&(os=document.createElement(`div`).style,`AnimationEvent`in window||(delete is.animationend.animation,delete is.animationiteration.animation,delete is.animationstart.animation),`TransitionEvent`in window||delete is.transitionend.transition);function ss(e){if(as[e])return as[e];if(!is[e])return e;var t=is[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in os)return as[e]=t[n];return e}var cs=ss(`animationend`),ls=ss(`animationiteration`),us=ss(`animationstart`),ds=ss(`transitionrun`),fs=ss(`transitionstart`),ps=ss(`transitioncancel`),ms=ss(`transitionend`),hs=new Map,gs=`abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);gs.push(`scrollEnd`);function _s(e,t){hs.set(e,t),vn(t,[e])}var vs=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},ys=[],bs=0,xs=0;function Ss(){for(var e=bs,t=xs=bs=0;t<e;){var n=ys[t];ys[t++]=null;var r=ys[t];ys[t++]=null;var i=ys[t];ys[t++]=null;var a=ys[t];if(ys[t++]=null,r!==null&&i!==null){var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}a!==0&&Es(n,i,a)}}function Cs(e,t,n,r){ys[bs++]=e,ys[bs++]=t,ys[bs++]=n,ys[bs++]=r,xs|=r,e.lanes|=r,(e=e.alternate)!==null&&(e.lanes|=r)}function ws(e,t,n,r){return Cs(e,t,n,r),ec(e)}function Ts(e,t){return Cs(e,null,null,t),ec(e)}function Es(e,t,n){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n);for(var i=!1,a=e.return;a!==null;)a.childLanes|=n,(r=a.alternate)!==null&&(r.childLanes|=n),a.tag===22&&((e=a.stateNode)===null||e._visibility&1||(i=!0)),e=a,a=a.return;return e.tag===3?(a=e.stateNode,i&&t!==null&&(i=31-st(n),e=a.hiddenUpdates,(r=e[i])===null?e[i]=[t]:r.push(t),t.lane=n|536870912),a):null}function ec(e){if(50<cv)throw cv=0,lv=null,Error(a(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var tc={};function nc(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function rc(e,t,n,r){return new nc(e,t,n,r)}function ic(e){return!(!(e=e.prototype)||!e.isReactComponent)}function ac(e,t){var n=e.alternate;return n===null?(n=rc(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&65011712,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function oc(e,t){e.flags&=65011714;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function sc(e,t,n,r,i,o){var s=0;if(r=e,typeof e==`function`)ic(e)&&(s=1);else if(typeof e==`string`)s=t6(e,n,ae.current)?26:e===`html`||e===`head`||e===`body`?27:5;else e:switch(e){case ee:return e=rc(31,n,t,i),e.elementType=ee,e.lanes=o,e;case _:return cc(n.children,i,o,t);case v:s=8,i|=24;break;case y:return e=rc(12,n,t,i|2),e.elementType=y,e.lanes=o,e;case C:return e=rc(13,n,t,i),e.elementType=C,e.lanes=o,e;case w:return e=rc(19,n,t,i),e.elementType=w,e.lanes=o,e;default:if(typeof e==`object`&&e)switch(e.$$typeof){case x:s=10;break e;case b:s=9;break e;case S:s=11;break e;case T:s=14;break e;case E:s=16,r=null;break e}s=29,n=Error(a(130,e===null?`null`:typeof e,``)),r=null}return t=rc(s,n,t,i),t.elementType=e,t.type=r,t.lanes=o,t}function cc(e,t,n,r){return e=rc(7,e,r,t),e.lanes=n,e}function lc(e,t,n){return e=rc(6,e,null,t),e.lanes=n,e}function uc(e){var t=rc(18,null,null,0);return t.stateNode=e,t}function dc(e,t,n){return t=rc(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var fc=new WeakMap;function pc(e,t){if(typeof e==`object`&&e){var n=fc.get(e);return n===void 0?(t={value:e,source:t,stack:ge(t)},fc.set(e,t),t):n}return{value:e,source:t,stack:ge(t)}}var mc=[],hc=0,gc=null,_c=0,vc=[],yc=0,bc=null,xc=1,Sc=``;function Cc(e,t){mc[hc++]=_c,mc[hc++]=gc,gc=e,_c=t}function wc(e,t,n){vc[yc++]=xc,vc[yc++]=Sc,vc[yc++]=bc,bc=e;var r=xc;e=Sc;var i=32-st(r)-1;r&=~(1<<i),n+=1;var a=32-st(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,xc=1<<32-st(t)+i|n<<i|r,Sc=a+e}else xc=1<<a|n<<i|r,Sc=e}function Tc(e){e.return!==null&&(Cc(e,1),wc(e,1,0))}function Ec(e){for(;e===gc;)gc=mc[--hc],mc[hc]=null,_c=mc[--hc],mc[hc]=null;for(;e===bc;)bc=vc[--yc],vc[yc]=null,Sc=vc[--yc],vc[yc]=null,xc=vc[--yc],vc[yc]=null}function el(e,t){vc[yc++]=xc,vc[yc++]=Sc,vc[yc++]=bc,xc=t.id,Sc=t.overflow,bc=e}var tl=null,nl=null,H=!1,rl=null,il=!1,al=Error(a(519));function ol(e){throw fl(pc(Error(a(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?`text`:`HTML`,``)),e)),al}function sl(e){var t=e.stateNode,n=e.type,r=e.memoizedProps;switch(t[nn]=e,t[rn]=r,n){case`dialog`:$(`cancel`,t),$(`close`,t);break;case`iframe`:case`object`:case`embed`:$(`load`,t);break;case`video`:case`audio`:for(n=0;n<f2.length;n++)$(f2[n],t);break;case`source`:$(`error`,t);break;case`img`:case`image`:case`link`:$(`error`,t),$(`load`,t);break;case`details`:$(`toggle`,t);break;case`input`:$(`invalid`,t),lr(t,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case`select`:$(`invalid`,t);break;case`textarea`:$(`invalid`,t),pr(t,r.value,r.defaultValue,r.children)}typeof(n=r.children)!=`string`&&typeof n!=`number`&&typeof n!=`bigint`||t.textContent===``+n||!0===r.suppressHydrationWarning||e4(t.textContent,n)?(r.popover!=null&&($(`beforetoggle`,t),$(`toggle`,t)),r.onScroll!=null&&$(`scroll`,t),r.onScrollEnd!=null&&$(`scrollend`,t),r.onClick!=null&&(t.onclick=Sr),t=!0):t=!1,t||ol(e,!0)}function cl(e){for(tl=e.return;tl;)switch(tl.tag){case 5:case 31:case 13:il=!1;return;case 27:case 3:il=!0;return;default:tl=tl.return}}function ll(e){if(e!==tl)return!1;if(!H)return cl(e),H=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=n===`form`||n===`button`||f4(e.type,e.memoizedProps)),n=!n),n&&nl&&ol(e),cl(e),t===13){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(a(317));nl=i3(e)}else if(t===31){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(a(317));nl=i3(e)}else t===27?(t=nl,y4(e.type)?(e=r3,r3=null,nl=e):nl=t):nl=tl?n3(e.stateNode.nextSibling):null;return!0}function ul(){nl=tl=null,H=!1}function dl(){var e=rl;return e!==null&&(x0===null?x0=e:x0.push.apply(x0,e),rl=null),e}function fl(e){rl===null?rl=[e]:rl.push(e)}var pl=F(null),ml=null,hl=null;function gl(e,t,n){L(pl,t._currentValue),t._currentValue=n}function _l(e){e._currentValue=pl.current,I(pl)}function vl(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function yl(e,t,n,r){var i=e.child;for(i!==null&&(i.return=e);i!==null;){var o=i.dependencies;if(o!==null){var s=i.child;o=o.firstContext;e:for(;o!==null;){var c=o;o=i;for(var l=0;l<t.length;l++)if(c.context===t[l]){o.lanes|=n,(c=o.alternate)!==null&&(c.lanes|=n),vl(o.return,n,e),r||(s=null);break e}o=c.next}}else if(i.tag===18){if((s=i.return)===null)throw Error(a(341));s.lanes|=n,(o=s.alternate)!==null&&(o.lanes|=n),vl(s,n,e),s=null}else s=i.child;if(s!==null)s.return=i;else for(s=i;s!==null;){if(s===e){s=null;break}if((i=s.sibling)!==null){i.return=s.return,s=i;break}s=s.return}i=s}}function bl(e,t,n,r){e=null;for(var i=t,o=!1;i!==null;){if(!o){if(i.flags&524288)o=!0;else if(i.flags&262144)break}if(i.tag===10){var s=i.alternate;if(s===null)throw Error(a(387));if((s=s.memoizedProps)!==null){var c=i.type;_o(i.pendingProps.value,s.value)||(e===null?e=[c]:e.push(c))}}else if(i===se.current){if((s=i.alternate)===null)throw Error(a(387));s.memoizedState.memoizedState!==i.memoizedState.memoizedState&&(e===null?e=[u6]:e.push(u6))}i=i.return}e!==null&&yl(t,e,n,r),t.flags|=262144}function xl(e){for(e=e.firstContext;e!==null;){if(!_o(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Sl(e){ml=e,hl=null,(e=e.dependencies)!==null&&(e.firstContext=null)}function Cl(e){return Tl(ml,e)}function wl(e,t){return ml===null&&Sl(e),Tl(e,t)}function Tl(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},hl===null){if(e===null)throw Error(a(308));hl=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else hl=hl.next=t;return n}var El=typeof AbortController<`u`?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(t,n){e.push(n)}};this.abort=function(){t.aborted=!0,e.forEach(function(e){return e()})}},eu=t.unstable_scheduleCallback,tu=t.unstable_NormalPriority,nu={$$typeof:x,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function ru(){return{controller:new El,data:new Map,refCount:0}}function iu(e){e.refCount--,e.refCount===0&&eu(tu,function(){e.controller.abort()})}var au=null,ou=0,su=0,cu=null;function lu(e,t){if(au===null){var n=au=[];ou=0,su=o2(),cu={status:`pending`,value:void 0,then:function(e){n.push(e)}}}return ou++,t.then(uu,uu),t}function uu(){if(--ou===0&&au!==null){cu!==null&&(cu.status=`fulfilled`);var e=au;au=null,su=0,cu=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function du(e,t){var n=[],r={status:`pending`,value:null,reason:null,then:function(e){n.push(e)}};return e.then(function(){r.status=`fulfilled`,r.value=t;for(var e=0;e<n.length;e++)(0,n[e])(t)},function(e){for(r.status=`rejected`,r.reason=e,e=0;e<n.length;e++)(0,n[e])(void 0)}),r}var fu=A.S;A.S=function(e,t){w0=Se(),typeof t==`object`&&t&&typeof t.then==`function`&&lu(e,t),fu!==null&&fu(e,t)};var pu=F(null);function mu(){var e=pu.current;return e===null?c0.pooledCache:e}function hu(e,t){t===null?L(pu,pu.current):L(pu,t.pool)}function gu(){var e=mu();return e===null?null:{parent:nu._currentValue,pool:e}}var _u=Error(a(460)),vu=Error(a(474)),yu=Error(a(542)),bu={then:function(){}};function xu(e){return(e=e.status)===`fulfilled`||e===`rejected`}function Su(e,t,n){switch((n=e[n])===void 0?e.push(t):n!==t&&(t.then(Sr,Sr),t=n),t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,Eu(e),e;default:if(typeof t.status==`string`)t.then(Sr,Sr);else{if((e=c0)!==null&&100<e.shellSuspendCounter)throw Error(a(482));e=t,e.status=`pending`,e.then(function(e){if(t.status===`pending`){var n=t;n.status=`fulfilled`,n.value=e}},function(e){if(t.status===`pending`){var n=t;n.status=`rejected`,n.reason=e}})}switch(t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,Eu(e),e}throw wu=t,_u}}function Cu(e){try{return(0,e._init)(e._payload)}catch(e){throw typeof e==`object`&&e&&typeof e.then==`function`?(wu=e,_u):e}}var wu=null;function Tu(){if(wu===null)throw Error(a(459));var e=wu;return wu=null,e}function Eu(e){if(e===_u||e===yu)throw Error(a(483))}var ed=null,td=0;function nd(e){var t=td;return td+=1,ed===null&&(ed=[]),Su(ed,e,t)}function rd(e,t){t=t.props.ref,e.ref=t===void 0?null:t}function id(e,t){throw t.$$typeof===m?Error(a(525)):(e=Object.prototype.toString.call(t),Error(a(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e)))}function ad(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function r(e){for(var t=new Map;e!==null;)e.key===null?t.set(e.index,e):t.set(e.key,e),e=e.sibling;return t}function i(e,t){return e=ac(e,t),e.index=0,e.sibling=null,e}function o(t,n,r){return t.index=r,e?(r=t.alternate)===null||(r=r.index)<n?(t.flags|=67108866,n):r:(t.flags|=1048576,n)}function s(t){return e&&t.alternate===null&&(t.flags|=67108866),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=lc(n,e.mode,r),t.return=e,t):(t=i(t,n),t.return=e,t)}function l(e,t,n,r){var a=n.type;return a===_?d(e,t,n.props.children,r,n.key):t!==null&&(t.elementType===a||typeof a==`object`&&a&&a.$$typeof===E&&Cu(a)===t.type)?(t=i(t,n.props),rd(t,n),t.return=e,t):(t=sc(n.type,n.key,n.props,null,e.mode,r),rd(t,n),t.return=e,t)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=dc(n,e.mode,r),t.return=e,t):(t=i(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,a){return t===null||t.tag!==7?(t=cc(n,e.mode,r,a),t.return=e,t):(t=i(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`||typeof t==`bigint`)return t=lc(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case h:return n=sc(t.type,t.key,t.props,null,e.mode,n),rd(n,t),n.return=e,n;case g:return t=dc(t,e.mode,n),t.return=e,t;case E:return t=Cu(t),f(e,t,n)}if(k(t)||ne(t))return t=cc(t,e.mode,n,null),t.return=e,t;if(typeof t.then==`function`)return f(e,nd(t),n);if(t.$$typeof===x)return f(e,wl(e,t),n);id(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`||typeof n==`bigint`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case h:return n.key===i?l(e,t,n,r):null;case g:return n.key===i?u(e,t,n,r):null;case E:return n=Cu(n),p(e,t,n,r)}if(k(n)||ne(n))return i===null?d(e,t,n,r,null):null;if(typeof n.then==`function`)return p(e,t,nd(n),r);if(n.$$typeof===x)return p(e,t,wl(e,n),r);id(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`||typeof r==`bigint`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case h:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case g:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case E:return r=Cu(r),m(e,t,n,r,i)}if(k(r)||ne(r))return e=e.get(n)||null,d(t,e,r,i,null);if(typeof r.then==`function`)return m(e,t,n,nd(r),i);if(r.$$typeof===x)return m(e,t,n,wl(t,r),i);id(t,r)}return null}function v(i,a,s,c){for(var l=null,u=null,d=a,h=a=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(i,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(i,d),a=o(_,a,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(i,d),H&&Cc(i,h),l;if(d===null){for(;h<s.length;h++)(d=f(i,s[h],c))!==null&&(a=o(d,a,h),u===null?l=d:u.sibling=d,u=d);return H&&Cc(i,h),l}for(d=r(d);h<s.length;h++)(g=m(d,i,h,s[h],c))!==null&&(e&&g.alternate!==null&&d.delete(g.key===null?h:g.key),a=o(g,a,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(i,e)}),H&&Cc(i,h),l}function y(i,s,c,l){if(c==null)throw Error(a(151));for(var u=null,d=null,h=s,g=s=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(i,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(i,h),s=o(y,s,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(i,h),H&&Cc(i,g),u;if(h===null){for(;!v.done;g++,v=c.next())(v=f(i,v.value,l))!==null&&(s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return H&&Cc(i,g),u}for(h=r(h);!v.done;g++,v=c.next())(v=m(h,i,g,v.value,l))!==null&&(e&&v.alternate!==null&&h.delete(v.key===null?g:v.key),s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(i,e)}),H&&Cc(i,g),u}function b(e,r,o,c){if(typeof o==`object`&&o&&o.type===_&&o.key===null&&(o=o.props.children),typeof o==`object`&&o){switch(o.$$typeof){case h:e:{for(var l=o.key;r!==null;){if(r.key===l){if((l=o.type)===_){if(r.tag===7){n(e,r.sibling),c=i(r,o.props.children),c.return=e,e=c;break e}}else if(r.elementType===l||typeof l==`object`&&l&&l.$$typeof===E&&Cu(l)===r.type){n(e,r.sibling),c=i(r,o.props),rd(c,o),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}o.type===_?(c=cc(o.props.children,e.mode,c,o.key),c.return=e,e=c):(c=sc(o.type,o.key,o.props,null,e.mode,c),rd(c,o),c.return=e,e=c)}return s(e);case g:e:{for(l=o.key;r!==null;){if(r.key===l){if(r.tag===4&&r.stateNode.containerInfo===o.containerInfo&&r.stateNode.implementation===o.implementation){n(e,r.sibling),c=i(r,o.children||[]),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}c=dc(o,e.mode,c),c.return=e,e=c}return s(e);case E:return o=Cu(o),b(e,r,o,c)}if(k(o))return v(e,r,o,c);if(ne(o)){if(typeof(l=ne(o))!=`function`)throw Error(a(150));return o=l.call(o),y(e,r,o,c)}if(typeof o.then==`function`)return b(e,r,nd(o),c);if(o.$$typeof===x)return b(e,r,wl(e,o),c);id(e,o)}return typeof o==`string`&&o!==``||typeof o==`number`||typeof o==`bigint`?(o=``+o,r!==null&&r.tag===6?(n(e,r.sibling),c=i(r,o),c.return=e,e=c):(n(e,r),c=lc(o,e.mode,c),c.return=e,e=c),s(e)):n(e,r)}return function(e,t,n,r){try{td=0;var i=b(e,t,n,r);return ed=null,i}catch(t){if(t===_u||t===yu)throw t;var a=rc(29,t,null,e.mode);return a.lanes=r,a.return=e,a}}}var od=ad(!0),sd=ad(!1),cd=!1;function ld(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function ud(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function dd(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function fd(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,J&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,t=ec(e),Es(e,null,n),t}return Cs(e,r,t,n),ec(e)}function pd(e,t,n){if((t=t.updateQueue)!==null&&(t=t.shared,n&4194048)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,St(e,n)}}function md(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if((n=n.firstBaseUpdate)!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,callbacks:r.callbacks},e.updateQueue=n}else(e=n.lastBaseUpdate)===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var hd=!1;function gd(){if(hd){var e=cu;if(e!==null)throw e}}function _d(e,t,n,r){hd=!1;var i=e.updateQueue;cd=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,(s=u.lastBaseUpdate)!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var f=s.lane&-536870913,m=f!==s.lane;if(m?(X&f)===f:(r&f)===f){f!==0&&f===su&&(hd=!0),u!==null&&(u=u.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{var h=e,g=s;f=t;var _=n;switch(g.tag){case 1:if(typeof(h=g.payload)==`function`){d=h.call(_,d,f);break e}d=h;break e;case 3:h.flags=h.flags&-65537|128;case 0:if(h=g.payload,(f=typeof h==`function`?h.call(_,d,f):h)==null)break e;d=p({},d,f);break e;case 2:cd=!0}}(f=s.callback)!==null&&(e.flags|=64,m&&(e.flags|=8192),(m=i.callbacks)===null?i.callbacks=[f]:m.push(f))}else m={lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=m,c=d):u=u.next=m,o|=f;if((s=s.next)===null){if((s=i.shared.pending)===null)break;m=s,s=m.next,m.next=null,i.lastBaseUpdate=m,i.shared.pending=null}}while(1);u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,a===null&&(i.shared.lanes=0),h0|=o,e.lanes=o,e.memoizedState=d}}function vd(e,t){if(typeof e!=`function`)throw Error(a(191,e));e.call(t)}function yd(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)vd(n[e],t)}var bd=F(null),xd=F(0);function Sd(e,t){e=p0,L(xd,e),L(bd,t),p0=e|t.baseLanes}function Cd(){L(xd,p0),L(bd,bd.current)}function wd(){p0=xd.current,I(bd),I(xd)}var Td=F(null),Ed=null;function ef(e){var t=e.alternate;L(of,of.current&1),L(Td,e),Ed===null&&(t===null||bd.current!==null||t.memoizedState!==null)&&(Ed=e)}function tf(e){L(of,of.current),L(Td,e),Ed===null&&(Ed=e)}function nf(e){e.tag===22?(L(of,of.current),L(Td,e),Ed===null&&(Ed=e)):rf(e)}function rf(){L(of,of.current),L(Td,Td.current)}function af(e){I(Td),Ed===e&&(Ed=null),I(of)}var of=F(0);function sf(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&((n=n.dehydrated)===null||E4(n)||e3(n)))return t}else if(t.tag===19&&(t.memoizedProps.revealOrder===`forwards`||t.memoizedProps.revealOrder===`backwards`||t.memoizedProps.revealOrder===`unstable_legacy-backwards`||t.memoizedProps.revealOrder===`together`)){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var cf=0,U=null,lf=null,uf=null,df=!1,ff=!1,pf=!1,mf=0,hf=0,gf=null,_f=0;function vf(){throw Error(a(321))}function yf(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!_o(e[n],t[n]))return!1;return!0}function bf(e,t,n,r,i,a){return cf=a,U=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,A.H=e===null||e.memoizedState===null?ch:K,pf=!1,a=n(r,i),pf=!1,ff&&(a=Sf(t,n,r,i)),xf(e),a}function xf(e){A.H=sh;var t=lf!==null&&lf.next!==null;if(cf=0,uf=lf=U=null,df=!1,hf=0,gf=null,t)throw Error(a(300));e===null||Th||(e=e.dependencies)!==null&&xl(e)&&(Th=!0)}function Sf(e,t,n,r){U=e;var i=0;do{if(ff&&(gf=null),hf=0,ff=!1,25<=i)throw Error(a(301));if(i+=1,uf=lf=null,e.updateQueue!=null){var o=e.updateQueue;o.lastEffect=null,o.events=null,o.stores=null,o.memoCache!=null&&(o.memoCache.index=0)}A.H=lh,o=t(n,r)}while(ff);return o}function Cf(){var e=A.H,t=e.useState()[0];return t=typeof t.then==`function`?rp(t):t,e=e.useState()[0],(lf===null?null:lf.memoizedState)!==e&&(U.flags|=1024),t}function wf(){var e=mf!==0;return mf=0,e}function Tf(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function Ef(e){if(df){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}df=!1}cf=0,uf=lf=U=null,ff=!1,hf=mf=0,gf=null}function ep(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return uf===null?U.memoizedState=uf=e:uf=uf.next=e,uf}function tp(){if(lf===null){var e=U.alternate;e=e===null?null:e.memoizedState}else e=lf.next;var t=uf===null?U.memoizedState:uf.next;if(t!==null)uf=t,lf=e;else{if(e===null)throw U.alternate===null?Error(a(467)):Error(a(310));lf=e,e={memoizedState:lf.memoizedState,baseState:lf.baseState,baseQueue:lf.baseQueue,queue:lf.queue,next:null},uf===null?U.memoizedState=uf=e:uf=uf.next=e}return uf}function np(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function rp(e){var t=hf;return hf+=1,gf===null&&(gf=[]),e=Su(gf,e,t),t=U,(uf===null?t.memoizedState:uf.next)===null&&(t=t.alternate,A.H=t===null||t.memoizedState===null?ch:K),e}function ip(e){if(typeof e==`object`&&e){if(typeof e.then==`function`)return rp(e);if(e.$$typeof===x)return Cl(e)}throw Error(a(438,String(e)))}function ap(e){var t=null,n=U.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var r=U.alternate;r!==null&&(r=r.updateQueue)!==null&&(r=r.memoCache)!=null&&(t={data:r.data.map(function(e){return e.slice()}),index:0})}if(t??={data:[],index:0},n===null&&(n=np(),U.updateQueue=n),n.memoCache=t,(n=t.data[t.index])===void 0)for(n=t.data[t.index]=Array(e),r=0;r<e;r++)n[r]=D;return t.index++,n}function op(e,t){return typeof t==`function`?t(e):t}function sp(e){return cp(tp(),lf,e)}function cp(e,t,n){var r=e.queue;if(r===null)throw Error(a(311));r.lastRenderedReducer=n;var i=e.baseQueue,o=r.pending;if(o!==null){if(i!==null){var s=i.next;i.next=o.next,o.next=s}t.baseQueue=i=o,r.pending=null}if(o=e.baseState,i===null)e.memoizedState=o;else{t=i.next;var c=s=null,l=null,u=t,d=!1;do{var f=u.lane&-536870913;if(f===u.lane?(cf&f)===f:(X&f)===f){var p=u.revertLane;if(p===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),f===su&&(d=!0);else if((cf&p)===p){u=u.next,p===su&&(d=!0);continue}else f={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=f,s=o):l=l.next=f,U.lanes|=p,h0|=p;f=u.action,pf&&n(o,f),o=u.hasEagerState?u.eagerState:n(o,f)}else p={lane:f,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=p,s=o):l=l.next=p,U.lanes|=f,h0|=f;u=u.next}while(u!==null&&u!==t);if(l===null?s=o:l.next=c,!_o(o,e.memoizedState)&&(Th=!0,d&&(n=cu)!==null))throw n;e.memoizedState=o,e.baseState=s,e.baseQueue=l,r.lastRenderedState=o}return i===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function lp(e){var t=tp(),n=t.queue;if(n===null)throw Error(a(311));n.lastRenderedReducer=e;var r=n.dispatch,i=n.pending,o=t.memoizedState;if(i!==null){n.pending=null;var s=i=i.next;do o=e(o,s.action),s=s.next;while(s!==i);_o(o,t.memoizedState)||(Th=!0),t.memoizedState=o,t.baseQueue===null&&(t.baseState=o),n.lastRenderedState=o}return[o,r]}function up(e,t,n){var r=U,i=tp(),o=H;if(o){if(n===void 0)throw Error(a(407));n=n()}else n=t();var s=!_o((lf||i).memoizedState,n);if(s&&(i.memoizedState=n,Th=!0),i=i.queue,cm(pp.bind(null,r,i,e),[e]),i.getSnapshot!==t||s||uf!==null&&uf.memoizedState.tag&1){if(r.flags|=2048,rm(9,{destroy:void 0},fp.bind(null,r,i,n,t),null),c0===null)throw Error(a(349));o||cf&127||dp(r,t,n)}return n}function dp(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},(t=U.updateQueue)===null?(t=np(),U.updateQueue=t,t.stores=[e]):(n=t.stores)===null?t.stores=[e]:n.push(e)}function fp(e,t,n,r){t.value=n,t.getSnapshot=r,mp(t)&&hp(e)}function pp(e,t,n){return n(function(){mp(t)&&hp(e)})}function mp(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!_o(e,n)}catch{return!0}}function hp(e){var t=Ts(e,2);t!==null&&fv(t,e,2)}function gp(e){var t=ep();if(typeof e==`function`){var n=e;if(e=n(),pf){ot(!0);try{n()}finally{ot(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:op,lastRenderedState:e},t}function _p(e,t,n,r){return e.baseState=n,cp(e,lf,typeof r==`function`?r:op)}function vp(e,t,n,r,i){if(ih(e))throw Error(a(485));if((e=t.action)!==null){var o={payload:i,action:e,next:null,isTransition:!0,status:`pending`,value:null,reason:null,listeners:[],then:function(e){o.listeners.push(e)}};A.T===null?o.isTransition=!1:n(!0),r(o),(n=t.pending)===null?(o.next=t.pending=o,yp(t,o)):(o.next=n.next,t.pending=n.next=o)}}function yp(e,t){var n=t.action,r=t.payload,i=e.state;if(t.isTransition){var a=A.T,o={};A.T=o;try{var s=n(i,r),c=A.S;c!==null&&c(o,s),bp(e,t,s)}catch(n){Sp(e,t,n)}finally{a!==null&&o.types!==null&&(a.types=o.types),A.T=a}}else try{a=n(i,r),bp(e,t,a)}catch(n){Sp(e,t,n)}}function bp(e,t,n){typeof n==`object`&&n&&typeof n.then==`function`?n.then(function(n){xp(e,t,n)},function(n){return Sp(e,t,n)}):xp(e,t,n)}function xp(e,t,n){t.status=`fulfilled`,t.value=n,Cp(t),e.state=n,(t=e.pending)!==null&&((n=t.next)===t?e.pending=null:(n=n.next,t.next=n,yp(e,n)))}function Sp(e,t,n){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do t.status=`rejected`,t.reason=n,Cp(t),t=t.next;while(t!==r)}e.action=null}function Cp(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function wp(e,t){return t}function Tp(e,t){if(H){var n=c0.formState;if(n!==null){e:{var r=U;if(H){if(nl){t:{for(var i=nl,a=il;i.nodeType!==8;)if(!a||(i=n3(i.nextSibling))===null){i=null;break t}a=i.data,i=a===`F!`||a===`F`?i:null}if(i){nl=n3(i.nextSibling),r=i.data===`F!`;break e}}ol(r)}r=!1}r&&(t=n[0])}}return n=ep(),n.memoizedState=n.baseState=t,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:wp,lastRenderedState:t},n.queue=r,n=th.bind(null,U,r),r.dispatch=n,r=gp(!1),a=rh.bind(null,U,!1,r.queue),r=ep(),i={state:t,dispatch:null,action:e,pending:null},r.queue=i,n=vp.bind(null,U,i,a,n),i.dispatch=n,r.memoizedState=e,[t,n,!1]}function Ep(e){return em(tp(),lf,e)}function em(e,t,n){if(t=cp(e,t,wp)[0],e=sp(op)[0],typeof t==`object`&&t&&typeof t.then==`function`)try{var r=rp(t)}catch(e){throw e===_u?yu:e}else r=t;t=tp();var i=t.queue,a=i.dispatch;return n!==t.memoizedState&&(U.flags|=2048,rm(9,{destroy:void 0},tm.bind(null,i,n),null)),[r,a,e]}function tm(e,t){e.action=t}function nm(e){var t=tp(),n=lf;if(n!==null)return em(t,n,e);tp(),t=t.memoizedState,n=tp();var r=n.queue.dispatch;return n.memoizedState=e,[t,r,!1]}function rm(e,t,n,r){return e={tag:e,create:n,deps:r,inst:t,next:null},(t=U.updateQueue)===null&&(t=np(),U.updateQueue=t),(n=t.lastEffect)===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e),e}function im(){return tp().memoizedState}function am(e,t,n,r){var i=ep();U.flags|=e,i.memoizedState=rm(1|t,{destroy:void 0},n,r===void 0?null:r)}function om(e,t,n,r){var i=tp();r=r===void 0?null:r;var a=i.memoizedState.inst;lf!==null&&r!==null&&yf(r,lf.memoizedState.deps)?i.memoizedState=rm(t,a,n,r):(U.flags|=e,i.memoizedState=rm(1|t,a,n,r))}function sm(e,t){am(8390656,8,e,t)}function cm(e,t){om(2048,8,e,t)}function lm(e){U.flags|=4;var t=U.updateQueue;if(t===null)t=np(),U.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function um(e){var t=tp().memoizedState;return lm({ref:t,nextImpl:e}),function(){if(J&2)throw Error(a(440));return t.impl.apply(void 0,arguments)}}function dm(e,t){return om(4,2,e,t)}function fm(e,t){return om(4,4,e,t)}function pm(e,t){if(typeof t==`function`){e=e();var n=t(e);return function(){typeof n==`function`?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function mm(e,t,n){n=n==null?null:n.concat([e]),om(4,4,pm.bind(null,t,e),n)}function hm(){}function gm(e,t){var n=tp();t=t===void 0?null:t;var r=n.memoizedState;return t!==null&&yf(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function _m(e,t){var n=tp();t=t===void 0?null:t;var r=n.memoizedState;if(t!==null&&yf(t,r[1]))return r[0];if(r=e(),pf){ot(!0);try{e()}finally{ot(!1)}}return n.memoizedState=[r,t],r}function vm(e,t,n){return n===void 0||cf&0x40000000&&!(X&261930)?e.memoizedState=t:(e.memoizedState=n,e=dv(),U.lanes|=e,h0|=e,n)}function ym(e,t,n,r){return _o(n,t)?n:bd.current===null?!(cf&42)||cf&0x40000000&&!(X&261930)?(Th=!0,e.memoizedState=n):(e=dv(),U.lanes|=e,h0|=e,t):(e=vm(e,n,r),_o(e,t)||(Th=!0),e)}function bm(e,t,n,r,i){var a=M.p;M.p=a!==0&&8>a?a:8;var o=A.T,s={};A.T=s,rh(e,!1,t,n);try{var c=i(),l=A.S;l!==null&&l(s,c),typeof c==`object`&&c&&typeof c.then==`function`?nh(e,t,du(c,r),uv(e)):nh(e,t,r,uv(e))}catch(n){nh(e,t,{then:function(){},status:`rejected`,reason:n},uv())}finally{M.p=a,o!==null&&s.types!==null&&(o.types=s.types),A.T=o}}function W(){}function xm(e,t,n,r){if(e.tag!==5)throw Error(a(476));bm(e,Sm(e).queue,t,N,n===null?W:function(){return Cm(e),n(r)})}function Sm(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:N,baseState:N,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:op,lastRenderedState:N},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:op,lastRenderedState:n},next:null},e.memoizedState=t,(e=e.alternate)!==null&&(e.memoizedState=t),t}function Cm(e){var t=Sm(e);t.next===null&&(t=e.alternate.memoizedState),nh(e,t.next.queue,{},uv())}function wm(){return Cl(u6)}function G(){return tp().memoizedState}function Tm(){return tp().memoizedState}function Em(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=uv();e=dd(n);var r=fd(t,e,n);r!==null&&(fv(r,t,n),pd(r,t,n)),t={cache:ru()},e.payload=t;return}t=t.return}}function eh(e,t,n){var r=uv();n={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},ih(e)?ah(t,n):(n=ws(e,t,n,r))!==null&&(fv(n,e,r),oh(n,t,r))}function th(e,t,n){nh(e,t,n,uv())}function nh(e,t,n,r){var i={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(ih(e))ah(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer)!==null)try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,_o(s,o))return Cs(e,t,i,0),c0===null&&Ss(),!1}catch{}if((n=ws(e,t,i,r))!==null)return fv(n,e,r),oh(n,t,r),!0}return!1}function rh(e,t,n,r){if(r={lane:2,revertLane:o2(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},ih(e)){if(t)throw Error(a(479))}else(t=ws(e,n,r,2))!==null&&fv(t,e,2)}function ih(e){var t=e.alternate;return e===U||t!==null&&t===U}function ah(e,t){ff=df=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function oh(e,t,n){if(n&4194048){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,St(e,n)}}var sh={readContext:Cl,use:ip,useCallback:vf,useContext:vf,useEffect:vf,useImperativeHandle:vf,useLayoutEffect:vf,useInsertionEffect:vf,useMemo:vf,useReducer:vf,useRef:vf,useState:vf,useDebugValue:vf,useDeferredValue:vf,useTransition:vf,useSyncExternalStore:vf,useId:vf,useHostTransitionStatus:vf,useFormState:vf,useActionState:vf,useOptimistic:vf,useMemoCache:vf,useCacheRefresh:vf};sh.useEffectEvent=vf;var ch={readContext:Cl,use:ip,useCallback:function(e,t){return ep().memoizedState=[e,t===void 0?null:t],e},useContext:Cl,useEffect:sm,useImperativeHandle:function(e,t,n){n=n==null?null:n.concat([e]),am(4194308,4,pm.bind(null,t,e),n)},useLayoutEffect:function(e,t){return am(4194308,4,e,t)},useInsertionEffect:function(e,t){am(4,2,e,t)},useMemo:function(e,t){var n=ep();t=t===void 0?null:t;var r=e();if(pf){ot(!0);try{e()}finally{ot(!1)}}return n.memoizedState=[r,t],r},useReducer:function(e,t,n){var r=ep();if(n!==void 0){var i=n(t);if(pf){ot(!0);try{n(t)}finally{ot(!1)}}}else i=t;return r.memoizedState=r.baseState=i,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:i},r.queue=e,e=e.dispatch=eh.bind(null,U,e),[r.memoizedState,e]},useRef:function(e){var t=ep();return e={current:e},t.memoizedState=e},useState:function(e){e=gp(e);var t=e.queue,n=th.bind(null,U,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:hm,useDeferredValue:function(e,t){return vm(ep(),e,t)},useTransition:function(){var e=gp(!1);return e=bm.bind(null,U,e.queue,!0,!1),ep().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var r=U,i=ep();if(H){if(n===void 0)throw Error(a(407));n=n()}else{if(n=t(),c0===null)throw Error(a(349));X&127||dp(r,t,n)}i.memoizedState=n;var o={value:n,getSnapshot:t};return i.queue=o,sm(pp.bind(null,r,o,e),[e]),r.flags|=2048,rm(9,{destroy:void 0},fp.bind(null,r,o,n,t),null),n},useId:function(){var e=ep(),t=c0.identifierPrefix;if(H){var n=Sc,r=xc;n=(r&~(1<<32-st(r)-1)).toString(32)+n,t=`_`+t+`R_`+n,n=mf++,0<n&&(t+=`H`+n.toString(32)),t+=`_`}else n=_f++,t=`_`+t+`r_`+n.toString(32)+`_`;return e.memoizedState=t},useHostTransitionStatus:wm,useFormState:Tp,useActionState:Tp,useOptimistic:function(e){var t=ep();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=rh.bind(null,U,!0,n),n.dispatch=t,[e,t]},useMemoCache:ap,useCacheRefresh:function(){return ep().memoizedState=Em.bind(null,U)},useEffectEvent:function(e){var t=ep(),n={impl:e};return t.memoizedState=n,function(){if(J&2)throw Error(a(440));return n.impl.apply(void 0,arguments)}}},K={readContext:Cl,use:ip,useCallback:gm,useContext:Cl,useEffect:cm,useImperativeHandle:mm,useInsertionEffect:dm,useLayoutEffect:fm,useMemo:_m,useReducer:sp,useRef:im,useState:function(){return sp(op)},useDebugValue:hm,useDeferredValue:function(e,t){return ym(tp(),lf.memoizedState,e,t)},useTransition:function(){var e=sp(op)[0],t=tp().memoizedState;return[typeof e==`boolean`?e:rp(e),t]},useSyncExternalStore:up,useId:G,useHostTransitionStatus:wm,useFormState:Ep,useActionState:Ep,useOptimistic:function(e,t){return _p(tp(),lf,e,t)},useMemoCache:ap,useCacheRefresh:Tm};K.useEffectEvent=um;var lh={readContext:Cl,use:ip,useCallback:gm,useContext:Cl,useEffect:cm,useImperativeHandle:mm,useInsertionEffect:dm,useLayoutEffect:fm,useMemo:_m,useReducer:lp,useRef:im,useState:function(){return lp(op)},useDebugValue:hm,useDeferredValue:function(e,t){var n=tp();return lf===null?vm(n,e,t):ym(n,lf.memoizedState,e,t)},useTransition:function(){var e=lp(op)[0],t=tp().memoizedState;return[typeof e==`boolean`?e:rp(e),t]},useSyncExternalStore:up,useId:G,useHostTransitionStatus:wm,useFormState:nm,useActionState:nm,useOptimistic:function(e,t){var n=tp();return lf===null?(n.baseState=e,[e,n.queue.dispatch]):_p(n,lf,e,t)},useMemoCache:ap,useCacheRefresh:Tm};lh.useEffectEvent=um;function uh(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:p({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var dh={enqueueSetState:function(e,t,n){e=e._reactInternals;var r=uv(),i=dd(r);i.payload=t,n!=null&&(i.callback=n),(t=fd(e,i,r))!==null&&(fv(t,e,r),pd(t,e,r))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=uv(),i=dd(r);i.tag=1,i.payload=t,n!=null&&(i.callback=n),(t=fd(e,i,r))!==null&&(fv(t,e,r),pd(t,e,r))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=uv(),r=dd(n);r.tag=2,t!=null&&(r.callback=t),(t=fd(e,r,n))!==null&&(fv(t,e,n),pd(t,e,n))}};function fh(e,t,n,r,i,a,o){return typeof(e=e.stateNode).shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!vo(n,r)||!vo(i,a):!0}function ph(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&dh.enqueueReplaceState(t,t.state,null)}function mh(e,t){var n=t;if(`ref`in t)for(var r in n={},t)r!==`ref`&&(n[r]=t[r]);if(e=e.defaultProps)for(var i in n===t&&(n=p({},n)),e)n[i]===void 0&&(n[i]=e[i]);return n}function hh(e){vs(e)}function gh(e){console.error(e)}function _h(e){vs(e)}function vh(e,t){try{(0,e.onUncaughtError)(t.value,{componentStack:t.stack})}catch(e){setTimeout(function(){throw e})}}function yh(e,t,n){try{(0,e.onCaughtError)(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(function(){throw e})}}function bh(e,t,n){return n=dd(n),n.tag=3,n.payload={element:null},n.callback=function(){vh(e,t)},n}function xh(e){return e=dd(e),e.tag=3,e}function Sh(e,t,n,r){var i=n.type.getDerivedStateFromError;if(typeof i==`function`){var a=r.value;e.payload=function(){return i(a)},e.callback=function(){yh(t,n,r)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch==`function`&&(e.callback=function(){yh(t,n,r),typeof i!=`function`&&(ev===null?ev=new Set([this]):ev.add(this));var e=r.stack;this.componentDidCatch(r.value,{componentStack:e===null?``:e})})}function Ch(e,t,n,r,i){if(n.flags|=32768,typeof r==`object`&&r&&typeof r.then==`function`){if((t=n.alternate)!==null&&bl(t,n,i,!0),(n=Td.current)!==null){switch(n.tag){case 31:case 13:return Ed===null?wv():n.alternate===null&&m0===0&&(m0=3),n.flags&=-257,n.flags|=65536,n.lanes=i,r===bu?n.flags|=16384:((t=n.updateQueue)===null?n.updateQueue=new Set([r]):t.add(r),gy(e,r,i)),!1;case 22:return n.flags|=65536,r===bu?n.flags|=16384:((t=n.updateQueue)===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([r])},n.updateQueue=t):(n=t.retryQueue)===null?t.retryQueue=new Set([r]):n.add(r),gy(e,r,i)),!1}throw Error(a(435,n.tag))}return gy(e,r,i),wv(),!1}if(H)return(t=Td.current)===null?(r!==al&&(t=Error(a(423),{cause:r}),fl(pc(t,n))),e=e.current.alternate,e.flags|=65536,i&=-i,e.lanes|=i,r=pc(r,n),i=bh(e.stateNode,r,i),md(e,i),m0!==4&&(m0=2)):(!(t.flags&65536)&&(t.flags|=256),t.flags|=65536,t.lanes=i,r!==al&&(e=Error(a(422),{cause:r}),fl(pc(e,n)))),!1;var o=Error(a(520),{cause:r});if(o=pc(o,n),b0===null?b0=[o]:b0.push(o),m0!==4&&(m0=2),t===null)return!0;r=pc(r,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=i&-i,n.lanes|=e,e=bh(n.stateNode,r,e),md(n,e),!1;case 1:if(t=n.type,o=n.stateNode,!(n.flags&128)&&(typeof t.getDerivedStateFromError==`function`||o!==null&&typeof o.componentDidCatch==`function`&&(ev===null||!ev.has(o))))return n.flags|=65536,i&=-i,n.lanes|=i,i=xh(i),Sh(i,e,n,r),md(n,i),!1}n=n.return}while(n!==null);return!1}var wh=Error(a(461)),Th=!1;function Eh(e,t,n,r){t.child=e===null?sd(t,null,n,r):od(t,e.child,n,r)}function eg(e,t,n,r,i){n=n.render;var a=t.ref;if(`ref`in r){var o={};for(var s in r)s!==`ref`&&(o[s]=r[s])}else o=r;return Sl(t),r=bf(e,t,n,o,a,i),s=wf(),e!==null&&!Th?(Tf(e,t,i),Cg(e,t,i)):(H&&s&&Tc(t),t.flags|=1,Eh(e,t,r,i),t.child)}function tg(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!ic(a)&&a.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=a,ng(e,t,a,r,i)):(e=sc(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,!wg(e,i)){var o=a.memoizedProps;if(n=n.compare,n=n===null?vo:n,n(o,r)&&e.ref===t.ref)return Cg(e,t,i)}return t.flags|=1,e=ac(a,r),e.ref=t.ref,e.return=t,t.child=e}function ng(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(vo(a,r)&&e.ref===t.ref){if(Th=!1,t.pendingProps=r=a,wg(e,i))e.flags&131072&&(Th=!0);else return t.lanes=e.lanes,Cg(e,t,i)}}return ug(e,t,n,r,i)}function rg(e,t,n,r){var i=r.children,a=e===null?null:e.memoizedState;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode===`hidden`){if(t.flags&128){if(a=a===null?n:a.baseLanes|n,e!==null){for(r=t.child=e.child,i=0;r!==null;)i=i|r.lanes|r.childLanes,r=r.sibling;r=i&~a}else r=0,t.child=null;return ag(e,t,a,n,r)}if(n&536870912)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&hu(t,a===null?null:a.cachePool),a===null?Cd():Sd(t,a),nf(t);else return r=t.lanes=536870912,ag(e,t,a===null?n:a.baseLanes|n,n,r)}else a===null?(e!==null&&hu(t,null),Cd(),rf(t)):(hu(t,a.cachePool),Sd(t,a),rf(t),t.memoizedState=null);return Eh(e,t,i,n),t.child}function ig(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function ag(e,t,n,r,i){var a=mu();return a=a===null?null:{parent:nu._currentValue,pool:a},t.memoizedState={baseLanes:n,cachePool:a},e!==null&&hu(t,null),Cd(),nf(t),e!==null&&bl(e,t,r,!0),t.childLanes=i,null}function og(e,t){return t=vg({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function sg(e,t,n){return od(t,e.child,null,n),e=og(t,t.pendingProps),e.flags|=2,af(t),t.memoizedState=null,e}function cg(e,t,n){var r=t.pendingProps,i=!!(t.flags&128);if(t.flags&=-129,e===null){if(H){if(r.mode===`hidden`)return e=og(t,r),t.lanes=536870912,ig(null,e);if(tf(t),(e=nl)?(e=T4(e,il),(e=e!==null&&e.data===`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:bc===null?null:{id:xc,overflow:Sc},retryLane:536870912,hydrationErrors:null},n=uc(e),n.return=t,t.child=n,tl=t,nl=null)):e=null,e===null)throw ol(t);return t.lanes=536870912,null}return og(t,r)}var o=e.memoizedState;if(o!==null){var s=o.dehydrated;if(tf(t),i){if(t.flags&256)t.flags&=-257,t=sg(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(a(558))}else if(Th||bl(e,t,n,!1),i=(n&e.childLanes)!==0,Th||i){if((r=c0)!==null&&(s=Ct(r,n))!==0&&s!==o.retryLane)throw o.retryLane=s,Ts(e,s),fv(r,e,s),wh;wv(),t=sg(e,t,n)}else e=o.treeContext,nl=n3(s.nextSibling),tl=t,H=!0,rl=null,il=!1,e!==null&&el(t,e),t=og(t,r),t.flags|=4096;return t}return e=ac(e.child,{mode:r.mode,children:r.children}),e.ref=t.ref,t.child=e,e.return=t,e}function lg(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=`function`&&typeof n!=`object`)throw Error(a(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function ug(e,t,n,r,i){return Sl(t),n=bf(e,t,n,r,void 0,i),r=wf(),e!==null&&!Th?(Tf(e,t,i),Cg(e,t,i)):(H&&r&&Tc(t),t.flags|=1,Eh(e,t,n,i),t.child)}function dg(e,t,n,r,i,a){return Sl(t),t.updateQueue=null,n=Sf(t,r,n,i),xf(e),r=wf(),e!==null&&!Th?(Tf(e,t,a),Cg(e,t,a)):(H&&r&&Tc(t),t.flags|=1,Eh(e,t,n,a),t.child)}function fg(e,t,n,r,i){if(Sl(t),t.stateNode===null){var a=tc,o=n.contextType;typeof o==`object`&&o&&(a=Cl(o)),a=new n(r,a),t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,a.updater=dh,t.stateNode=a,a._reactInternals=t,a=t.stateNode,a.props=r,a.state=t.memoizedState,a.refs={},ld(t),o=n.contextType,a.context=typeof o==`object`&&o?Cl(o):tc,a.state=t.memoizedState,typeof(o=n.getDerivedStateFromProps)==`function`&&(uh(t,n,o,r),a.state=t.memoizedState),typeof n.getDerivedStateFromProps==`function`||typeof a.getSnapshotBeforeUpdate==`function`||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(o=a.state,typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount(),o!==a.state&&dh.enqueueReplaceState(a,a.state,null),_d(t,r,a,i),gd(),a.state=t.memoizedState),typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!0}else if(e===null){a=t.stateNode;var s=t.memoizedProps,c=mh(n,s);a.props=c;var l=a.context,u=n.contextType;o=tc,typeof u==`object`&&u&&(o=Cl(u));var d=n.getDerivedStateFromProps;u=typeof d==`function`||typeof a.getSnapshotBeforeUpdate==`function`,s=t.pendingProps!==s,u||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(s||l!==o)&&ph(t,a,r,o),cd=!1;var f=t.memoizedState;a.state=f,_d(t,r,a,i),gd(),l=t.memoizedState,s||f!==l||cd?(typeof d==`function`&&(uh(t,n,d,r),l=t.memoizedState),(c=cd||fh(t,n,c,r,f,l,o))?(u||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount==`function`&&(t.flags|=4194308)):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),a.props=r,a.state=l,a.context=o,r=c):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,ud(e,t),o=t.memoizedProps,u=mh(n,o),a.props=u,d=t.pendingProps,f=a.context,l=n.contextType,c=tc,typeof l==`object`&&l&&(c=Cl(l)),s=n.getDerivedStateFromProps,(l=typeof s==`function`||typeof a.getSnapshotBeforeUpdate==`function`)||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(o!==d||f!==c)&&ph(t,a,r,c),cd=!1,f=t.memoizedState,a.state=f,_d(t,r,a,i),gd();var p=t.memoizedState;o!==d||f!==p||cd||e!==null&&e.dependencies!==null&&xl(e.dependencies)?(typeof s==`function`&&(uh(t,n,s,r),p=t.memoizedState),(u=cd||fh(t,n,u,r,f,p,c)||e!==null&&e.dependencies!==null&&xl(e.dependencies))?(l||typeof a.UNSAFE_componentWillUpdate!=`function`&&typeof a.componentWillUpdate!=`function`||(typeof a.componentWillUpdate==`function`&&a.componentWillUpdate(r,p,c),typeof a.UNSAFE_componentWillUpdate==`function`&&a.UNSAFE_componentWillUpdate(r,p,c)),typeof a.componentDidUpdate==`function`&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=p),a.props=r,a.state=p,a.context=c,r=u):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return a=r,lg(e,t),r=!!(t.flags&128),a||r?(a=t.stateNode,n=r&&typeof n.getDerivedStateFromError!=`function`?null:a.render(),t.flags|=1,e!==null&&r?(t.child=od(t,e.child,null,i),t.child=od(t,null,n,i)):Eh(e,t,n,i),t.memoizedState=a.state,e=t.child):e=Cg(e,t,i),e}function pg(e,t,n,r){return ul(),t.flags|=256,Eh(e,t,n,r),t.child}var q={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function mg(e){return{baseLanes:e,cachePool:gu()}}function hg(e,t,n){return e=e===null?0:e.childLanes&~n,t&&(e|=v0),e}function gg(e,t,n){var r=t.pendingProps,i=!1,o=!!(t.flags&128),s;if((s=o)||(s=e!==null&&e.memoizedState===null?!1:!!(of.current&2)),s&&(i=!0,t.flags&=-129),s=!!(t.flags&32),t.flags&=-33,e===null){if(H){if(i?ef(t):rf(t),(e=nl)?(e=T4(e,il),(e=e!==null&&e.data!==`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:bc===null?null:{id:xc,overflow:Sc},retryLane:536870912,hydrationErrors:null},n=uc(e),n.return=t,t.child=n,tl=t,nl=null)):e=null,e===null)throw ol(t);return e3(e)?t.lanes=32:t.lanes=536870912,null}var c=r.children;return r=r.fallback,i?(rf(t),i=t.mode,c=vg({mode:`hidden`,children:c},i),r=cc(r,i,n,null),c.return=t,r.return=t,c.sibling=r,t.child=c,r=t.child,r.memoizedState=mg(n),r.childLanes=hg(e,s,n),t.memoizedState=q,ig(null,r)):(ef(t),_g(t,c))}var l=e.memoizedState;if(l!==null&&(c=l.dehydrated)!==null){if(o)t.flags&256?(ef(t),t.flags&=-257,t=yg(e,t,n)):t.memoizedState===null?(rf(t),c=r.fallback,i=t.mode,r=vg({mode:`visible`,children:r.children},i),c=cc(c,i,n,null),c.flags|=2,r.return=t,c.return=t,r.sibling=c,t.child=r,od(t,e.child,null,n),r=t.child,r.memoizedState=mg(n),r.childLanes=hg(e,s,n),t.memoizedState=q,t=ig(null,r)):(rf(t),t.child=e.child,t.flags|=128,t=null);else if(ef(t),e3(c)){if(s=c.nextSibling&&c.nextSibling.dataset)var u=s.dgst;s=u,r=Error(a(419)),r.stack=``,r.digest=s,fl({value:r,source:null,stack:null}),t=yg(e,t,n)}else if(Th||bl(e,t,n,!1),s=(n&e.childLanes)!==0,Th||s){if((s=c0)!==null&&(r=Ct(s,n))!==0&&r!==l.retryLane)throw l.retryLane=r,Ts(e,r),fv(s,e,r),wh;E4(c)||wv(),t=yg(e,t,n)}else E4(c)?(t.flags|=192,t.child=e.child,t=null):(e=l.treeContext,nl=n3(c.nextSibling),tl=t,H=!0,rl=null,il=!1,e!==null&&el(t,e),t=_g(t,r.children),t.flags|=4096);return t}return i?(rf(t),c=r.fallback,i=t.mode,l=e.child,u=l.sibling,r=ac(l,{mode:`hidden`,children:r.children}),r.subtreeFlags=l.subtreeFlags&65011712,u===null?(c=cc(c,i,n,null),c.flags|=2):c=ac(u,c),c.return=t,r.return=t,r.sibling=c,t.child=r,ig(null,r),r=t.child,(c=e.child.memoizedState)===null?c=mg(n):((i=c.cachePool)===null?i=gu():(l=nu._currentValue,i=i.parent===l?i:{parent:l,pool:l}),c={baseLanes:c.baseLanes|n,cachePool:i}),r.memoizedState=c,r.childLanes=hg(e,s,n),t.memoizedState=q,ig(e.child,r)):(ef(t),n=e.child,e=n.sibling,n=ac(n,{mode:`visible`,children:r.children}),n.return=t,n.sibling=null,e!==null&&((s=t.deletions)===null?(t.deletions=[e],t.flags|=16):s.push(e)),t.child=n,t.memoizedState=null,n)}function _g(e,t){return t=vg({mode:`visible`,children:t},e.mode),t.return=e,e.child=t}function vg(e,t){return e=rc(22,e,null,t),e.lanes=0,e}function yg(e,t,n){return od(t,e.child,null,n),e=_g(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function bg(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),vl(e.return,t,n)}function xg(e,t,n,r,i,a){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i,treeForkCount:a}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i,o.treeForkCount=a)}function Sg(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;r=r.children;var o=of.current,s=!!(o&2);if(s?(o=o&1|2,t.flags|=128):o&=1,L(of,o),Eh(e,t,r,n),r=H?_c:0,!s&&e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&bg(e,n,t);else if(e.tag===19)bg(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(i){case`forwards`:for(n=t.child,i=null;n!==null;)(e=n.alternate)!==null&&sf(e)===null&&(i=n),n=n.sibling;(n=i)===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),xg(t,!1,i,n,a,r);break;case`backwards`:case`unstable_legacy-backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if((e=i.alternate)!==null&&sf(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}xg(t,!0,n,null,a,r);break;case`together`:xg(t,!1,null,null,void 0,r);break;default:t.memoizedState=null}return t.child}function Cg(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),h0|=t.lanes,(n&t.childLanes)===0){if(e!==null){if(bl(e,t,n,!1),(n&t.childLanes)===0)return null}else return null}if(e!==null&&t.child!==e.child)throw Error(a(153));if(t.child!==null){for(e=t.child,n=ac(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=ac(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function wg(e,t){return(e.lanes&t)!==0||!!((e=e.dependencies)!==null&&xl(e))}function Tg(e,t,n){switch(t.tag){case 3:ce(t,t.stateNode.containerInfo),gl(t,nu,e.memoizedState.cache),ul();break;case 27:case 5:z(t);break;case 4:ce(t,t.stateNode.containerInfo);break;case 10:gl(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,tf(t),null;break;case 13:var r=t.memoizedState;if(r!==null)return r.dehydrated===null?(n&t.child.childLanes)===0?(ef(t),(e=Cg(e,t,n))===null?null:e.sibling):gg(e,t,n):(ef(t),t.flags|=128,null);ef(t);break;case 19:var i=!!(e.flags&128);if(r=(n&t.childLanes)!==0,r||=(bl(e,t,n,!1),(n&t.childLanes)!==0),i){if(r)return Sg(e,t,n);t.flags|=128}if((i=t.memoizedState)!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),L(of,of.current),r)break;return null;case 22:return t.lanes=0,rg(e,t,n,t.pendingProps);case 24:gl(t,nu,e.memoizedState.cache)}return Cg(e,t,n)}function Eg(e,t,n){if(e!==null){if(e.memoizedProps!==t.pendingProps)Th=!0;else{if(!wg(e,n)&&!(t.flags&128))return Th=!1,Tg(e,t,n);Th=!!(e.flags&131072)}}else Th=!1,H&&t.flags&1048576&&wc(t,_c,t.index);switch(t.lanes=0,t.tag){case 16:e:{var r=t.pendingProps;if(e=Cu(t.elementType),t.type=e,typeof e==`function`)ic(e)?(r=mh(e,r),t.tag=1,t=fg(null,t,e,r,n)):(t.tag=0,t=ug(null,t,e,r,n));else{if(e!=null){var i=e.$$typeof;if(i===S){t.tag=11,t=eg(null,t,e,r,n);break e}if(i===T){t.tag=14,t=tg(null,t,e,r,n);break e}}throw t=O(e)||e,Error(a(306,t,``))}}return t;case 0:return ug(e,t,t.type,t.pendingProps,n);case 1:return r=t.type,i=mh(r,t.pendingProps),fg(e,t,r,i,n);case 3:e:{if(ce(t,t.stateNode.containerInfo),e===null)throw Error(a(387));r=t.pendingProps;var o=t.memoizedState;i=o.element,ud(e,t),_d(t,r,null,n);var s=t.memoizedState;if(r=s.cache,gl(t,nu,r),r!==o.cache&&yl(t,[nu],n,!0),gd(),r=s.element,o.isDehydrated){if(o={element:r,isDehydrated:!1,cache:s.cache},t.updateQueue.baseState=o,t.memoizedState=o,t.flags&256){t=pg(e,t,r,n);break e}if(r!==i){i=pc(Error(a(424)),t),fl(i),t=pg(e,t,r,n);break e}for(e=(e=t.stateNode.containerInfo).nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,nl=n3(e.firstChild),tl=t,H=!0,rl=null,il=!0,n=sd(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling}else{if(ul(),r===i){t=Cg(e,t,n);break e}Eh(e,t,r,n)}t=t.child}return t;case 26:return lg(e,t),e===null?(n=m3(t.type,null,t.pendingProps,null))?t.memoizedState=n:H||(n=t.type,e=t.pendingProps,r=l4(R.current).createElement(n),r[nn]=t,r[rn]=e,r4(r,n,e),V(r),t.stateNode=r):t.memoizedState=m3(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return z(t),e===null&&H&&(r=t.stateNode=o3(t.type,t.pendingProps,R.current),tl=t,il=!0,i=nl,y4(t.type)?(r3=i,nl=n3(r.firstChild)):nl=i),Eh(e,t,t.pendingProps.children,n),lg(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&H&&((i=r=nl)&&((r=C4(r,t.type,t.pendingProps,il))===null?i=!1:(t.stateNode=r,tl=t,nl=n3(r.firstChild),il=!1,i=!0)),i||ol(t)),z(t),i=t.type,o=t.pendingProps,s=e===null?null:e.memoizedProps,r=o.children,f4(i,o)?r=null:s!==null&&f4(i,s)&&(t.flags|=32),t.memoizedState!==null&&(i=bf(e,t,Cf,null,null,n),u6._currentValue=i),lg(e,t),Eh(e,t,r,n),t.child;case 6:return e===null&&H&&((e=n=nl)&&((n=w4(n,t.pendingProps,il))===null?e=!1:(t.stateNode=n,tl=t,nl=null,e=!0)),e||ol(t)),null;case 13:return gg(e,t,n);case 4:return ce(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=od(t,null,r,n):Eh(e,t,r,n),t.child;case 11:return eg(e,t,t.type,t.pendingProps,n);case 7:return Eh(e,t,t.pendingProps,n),t.child;case 8:case 12:return Eh(e,t,t.pendingProps.children,n),t.child;case 10:return r=t.pendingProps,gl(t,t.type,r.value),Eh(e,t,r.children,n),t.child;case 9:return i=t.type._context,r=t.pendingProps.children,Sl(t),i=Cl(i),r=r(i),t.flags|=1,Eh(e,t,r,n),t.child;case 14:return tg(e,t,t.type,t.pendingProps,n);case 15:return ng(e,t,t.type,t.pendingProps,n);case 19:return Sg(e,t,n);case 31:return cg(e,t,n);case 22:return rg(e,t,n,t.pendingProps);case 24:return Sl(t),r=Cl(nu),e===null?((i=mu())===null&&(i=c0,o=ru(),i.pooledCache=o,o.refCount++,o!==null&&(i.pooledCacheLanes|=n),i=o),t.memoizedState={parent:r,cache:i},ld(t),gl(t,nu,i)):((e.lanes&n)!==0&&(ud(e,t),_d(t,null,null,n),gd()),i=e.memoizedState,o=t.memoizedState,i.parent===r?(r=o.cache,gl(t,nu,r),r!==i.cache&&yl(t,[nu],n,!0)):(i={parent:r,cache:r},t.memoizedState=i,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=i),gl(t,nu,r))),Eh(e,t,t.pendingProps.children,n),t.child;case 29:throw t.pendingProps}throw Error(a(156,t.tag))}function e_(e){e.flags|=4}function t_(e,t,n,r,i){if((t=!!(e.mode&32))&&(t=!1),t){if(e.flags|=16777216,(i&335544128)===i){if(e.stateNode.complete)e.flags|=8192;else if(xv())e.flags|=8192;else throw wu=bu,vu}}else e.flags&=-16777217}function n_(e,t){if(t.type!==`stylesheet`||t.state.loading&4)e.flags&=-16777217;else if(e.flags|=16777216,!n6(t)){if(xv())e.flags|=8192;else throw wu=bu,vu}}function r_(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag===22?536870912:_t(),e.lanes|=t,y0|=t)}function i_(e,t){if(!H)switch(e.tailMode){case`hidden`:t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case`collapsed`:n=e.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function a_(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&65011712,r|=i.flags&65011712,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function o_(e,t,n){var r=t.pendingProps;switch(Ec(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:case 1:return a_(t),null;case 3:return n=t.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),_l(nu),le(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(ll(t)?e_(t):e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,dl())),a_(t),null;case 26:var i=t.type,o=t.memoizedState;return e===null?(e_(t),o===null?(a_(t),t_(t,i,null,r,n)):(a_(t),n_(t,o))):o?o===e.memoizedState?(a_(t),t.flags&=-16777217):(e_(t),a_(t),n_(t,o)):((e=e.memoizedProps)!==r&&e_(t),a_(t),t_(t,i,e,r,n)),null;case 27:if(ue(t),n=R.current,i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&e_(t);else{if(!r){if(t.stateNode===null)throw Error(a(166));return a_(t),null}e=ae.current,ll(t)?sl(t,e):(e=o3(i,r,n),t.stateNode=e,e_(t))}return a_(t),null;case 5:if(ue(t),i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&e_(t);else{if(!r){if(t.stateNode===null)throw Error(a(166));return a_(t),null}if(o=ae.current,ll(t))sl(t,o);else{var s=l4(R.current);switch(o){case 1:o=s.createElementNS(`http://www.w3.org/2000/svg`,i);break;case 2:o=s.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;default:switch(i){case`svg`:o=s.createElementNS(`http://www.w3.org/2000/svg`,i);break;case`math`:o=s.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;case`script`:o=s.createElement(`div`),o.innerHTML=`<script><\/script>`,o=o.removeChild(o.firstChild);break;case`select`:o=typeof r.is==`string`?s.createElement(`select`,{is:r.is}):s.createElement(`select`),r.multiple?o.multiple=!0:r.size&&(o.size=r.size);break;default:o=typeof r.is==`string`?s.createElement(i,{is:r.is}):s.createElement(i)}}o[nn]=t,o[rn]=r;e:for(s=t.child;s!==null;){if(s.tag===5||s.tag===6)o.appendChild(s.stateNode);else if(s.tag!==4&&s.tag!==27&&s.child!==null){s.child.return=s,s=s.child;continue}if(s===t)break;for(;s.sibling===null;){if(s.return===null||s.return===t)break e;s=s.return}s.sibling.return=s.return,s=s.sibling}switch(t.stateNode=o,r4(o,i,r),i){case`button`:case`input`:case`select`:case`textarea`:r=!!r.autoFocus;break;case`img`:r=!0;break;default:r=!1}r&&e_(t)}}return a_(t),t_(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==r&&e_(t);else{if(typeof r!=`string`&&t.stateNode===null)throw Error(a(166));if(e=R.current,ll(t)){if(e=t.stateNode,n=t.memoizedProps,r=null,(i=tl)!==null)switch(i.tag){case 27:case 5:r=i.memoizedProps}e[nn]=t,(e=!!(e.nodeValue===n||r!==null&&!0===r.suppressHydrationWarning||e4(e.nodeValue,n)))||ol(t,!0)}else e=l4(e).createTextNode(r),e[nn]=t,t.stateNode=e}return a_(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(r=ll(t),n!==null){if(e===null){if(!r)throw Error(a(318));if(e=t.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(a(557));e[nn]=t}else ul(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;a_(t),e=!1}else n=dl(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(af(t),t):(af(t),null);if(t.flags&128)throw Error(a(558))}return a_(t),null;case 13:if(r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(i=ll(t),r!==null&&r.dehydrated!==null){if(e===null){if(!i)throw Error(a(318));if(i=t.memoizedState,!(i=i===null?null:i.dehydrated))throw Error(a(317));i[nn]=t}else ul(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;a_(t),i=!1}else i=dl(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=i),i=!0;if(!i)return t.flags&256?(af(t),t):(af(t),null)}return af(t),t.flags&128?(t.lanes=n,t):(n=r!==null,e=e!==null&&e.memoizedState!==null,n&&(r=t.child,i=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(i=r.alternate.memoizedState.cachePool.pool),o=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(o=r.memoizedState.cachePool.pool),o!==i&&(r.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),r_(t,t.updateQueue),a_(t),null);case 4:return le(),e===null&&_2(t.stateNode.containerInfo),a_(t),null;case 10:return _l(t.type),a_(t),null;case 19:if(I(of),(r=t.memoizedState)===null)return a_(t),null;if(i=!!(t.flags&128),(o=r.rendering)===null){if(i)i_(r,!1);else{if(m0!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if((o=sf(e))!==null){for(t.flags|=128,i_(r,!1),e=o.updateQueue,t.updateQueue=e,r_(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)oc(n,e),n=n.sibling;return L(of,of.current&1|2),H&&Cc(t,r.treeForkCount),t.child}e=e.sibling}r.tail!==null&&Se()>T0&&(t.flags|=128,i=!0,i_(r,!1),t.lanes=4194304)}}else{if(!i){if((e=sf(o))!==null){if(t.flags|=128,i=!0,e=e.updateQueue,t.updateQueue=e,r_(t,e),i_(r,!0),r.tail===null&&r.tailMode===`hidden`&&!o.alternate&&!H)return a_(t),null}else 2*Se()-r.renderingStartTime>T0&&n!==536870912&&(t.flags|=128,i=!0,i_(r,!1),t.lanes=4194304)}r.isBackwards?(o.sibling=t.child,t.child=o):((e=r.last)===null?t.child=o:e.sibling=o,r.last=o)}return r.tail===null?(a_(t),null):(e=r.tail,r.rendering=e,r.tail=e.sibling,r.renderingStartTime=Se(),e.sibling=null,n=of.current,L(of,i?n&1|2:n&1),H&&Cc(t,r.treeForkCount),e);case 22:case 23:return af(t),wd(),r=t.memoizedState!==null,e===null?r&&(t.flags|=8192):e.memoizedState!==null!==r&&(t.flags|=8192),r?n&536870912&&!(t.flags&128)&&(a_(t),t.subtreeFlags&6&&(t.flags|=8192)):a_(t),(n=t.updateQueue)!==null&&r_(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),r=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(r=t.memoizedState.cachePool.pool),r!==n&&(t.flags|=2048),e!==null&&I(pu),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),_l(nu),a_(t),null;case 25:case 30:return null}throw Error(a(156,t.tag))}function s_(e,t){switch(Ec(t),t.tag){case 1:return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 3:return _l(nu),le(),(e=t.flags)&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return ue(t),null;case 31:if(t.memoizedState!==null){if(af(t),t.alternate===null)throw Error(a(340));ul()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 13:if(af(t),(e=t.memoizedState)!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(a(340));ul()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 19:return I(of),null;case 4:return le(),null;case 10:return _l(t.type),null;case 22:case 23:return af(t),wd(),e!==null&&I(pu),(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 24:return _l(nu),null;default:return null}}function c_(e,t){switch(Ec(t),t.tag){case 3:_l(nu),le();break;case 26:case 27:case 5:ue(t);break;case 4:le();break;case 31:t.memoizedState!==null&&af(t);break;case 13:af(t);break;case 19:I(of);break;case 10:_l(t.type);break;case 22:case 23:af(t),wd(),e!==null&&I(pu);break;case 24:_l(nu)}}function l_(e,t){try{var n=t.updateQueue,r=n===null?null:n.lastEffect;if(r!==null){var i=r.next;n=i;do{if((n.tag&e)===e){r=void 0;var a=n.create,o=n.inst;r=a(),o.destroy=r}n=n.next}while(n!==i)}}catch(e){hy(t,t.return,e)}}function u_(e,t,n){try{var r=t.updateQueue,i=r===null?null:r.lastEffect;if(i!==null){var a=i.next;r=a;do{if((r.tag&e)===e){var o=r.inst,s=o.destroy;if(s!==void 0){o.destroy=void 0,i=t;var c=n,l=s;try{l()}catch(e){hy(i,c,e)}}}r=r.next}while(r!==a)}}catch(e){hy(t,t.return,e)}}function d_(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{yd(t,n)}catch(t){hy(e,e.return,t)}}}function f_(e,t,n){n.props=mh(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(n){hy(e,t,n)}}function p_(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;default:r=e.stateNode}typeof n==`function`?e.refCleanup=n(r):n.current=r}}catch(n){hy(e,t,n)}}function m_(e,t){var n=e.ref,r=e.refCleanup;if(n!==null){if(typeof r==`function`)try{r()}catch(n){hy(e,t,n)}finally{e.refCleanup=null,(e=e.alternate)!=null&&(e.refCleanup=null)}else if(typeof n==`function`)try{n(null)}catch(n){hy(e,t,n)}else n.current=null}}function h_(e){var t=e.type,n=e.memoizedProps,r=e.stateNode;try{switch(t){case`button`:case`input`:case`select`:case`textarea`:n.autoFocus&&r.focus();break;case`img`:n.src?r.src=n.src:n.srcSet&&(r.srcset=n.srcSet)}}catch(t){hy(e,e.return,t)}}function g_(e,t,n){try{var r=e.stateNode;i4(r,e.type,n,t),r[rn]=t}catch(t){hy(e,e.return,t)}}function __(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&y4(e.type)||e.tag===4}function v_(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||__(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&y4(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function y_(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).insertBefore(e,t):((t=n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).appendChild(e),(n=n._reactRootContainer)!=null||t.onclick!==null||(t.onclick=Sr));else if(r!==4&&(r===27&&y4(e.type)&&(n=e.stateNode,t=null),(e=e.child)!==null))for(y_(e,t,n),e=e.sibling;e!==null;)y_(e,t,n),e=e.sibling}function b_(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(r!==4&&(r===27&&y4(e.type)&&(n=e.stateNode),(e=e.child)!==null))for(b_(e,t,n),e=e.sibling;e!==null;)b_(e,t,n),e=e.sibling}function x_(e){var t=e.stateNode,n=e.memoizedProps;try{for(var r=e.type,i=t.attributes;i.length;)t.removeAttributeNode(i[0]);r4(t,r,n),t[nn]=e,t[rn]=n}catch(t){hy(e,e.return,t)}}var S_=!1,C_=!1,w_=!1,T_=typeof WeakSet==`function`?WeakSet:Set,E_=null;function e1(e,t){if(e=e.containerInfo,s4=v6,e=So(e),Co(e)){if(`selectionStart`in e)var n={start:e.selectionStart,end:e.selectionEnd};else e:{n=(n=e.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var i=r.anchorOffset,o=r.focusNode;r=r.focusOffset;try{n.nodeType,o.nodeType}catch{n=null;break e}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;t:for(;;){for(var m;f!==n||i!==0&&f.nodeType!==3||(c=s+i),f!==o||r!==0&&f.nodeType!==3||(l=s+r),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break t;if(p===n&&++u===i&&(c=s),p===o&&++d===r&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}n=c===-1||l===-1?null:{start:c,end:l}}else n=null}n||={start:0,end:0}}else n=null;for(c4={focusedElem:e,selectionRange:n},v6=!1,E_=t;E_!==null;)if(t=E_,e=t.child,t.subtreeFlags&1028&&e!==null)e.return=t,E_=e;else for(;E_!==null;){switch(t=E_,o=t.alternate,e=t.flags,t.tag){case 0:if(e&4&&(e=t.updateQueue,(e=e===null?null:e.events)!==null))for(n=0;n<e.length;n++)i=e[n],i.ref.impl=i.nextImpl;break;case 11:case 15:break;case 1:if(e&1024&&o!==null){e=void 0,n=t,i=o.memoizedProps,o=o.memoizedState,r=n.stateNode;try{var h=mh(n.type,i);e=r.getSnapshotBeforeUpdate(h,o),r.__reactInternalSnapshotBeforeUpdate=e}catch(e){hy(n,n.return,e)}}break;case 3:if(e&1024){if(e=t.stateNode.containerInfo,(n=e.nodeType)===9)S4(e);else if(n===1)switch(e.nodeName){case`HEAD`:case`HTML`:case`BODY`:S4(e);break;default:e.textContent=``}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;default:if(e&1024)throw Error(a(163))}if((e=t.sibling)!==null){e.return=t.return,E_=e;break}E_=t.return}}function t1(e,t,n){var r=n.flags;switch(n.tag){case 0:case 11:case 15:g1(e,n),r&4&&l_(5,n);break;case 1:if(g1(e,n),r&4){if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(e){hy(n,n.return,e)}else{var i=mh(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(i,t,e.__reactInternalSnapshotBeforeUpdate)}catch(e){hy(n,n.return,e)}}}r&64&&d_(n),r&512&&p_(n,n.return);break;case 3:if(g1(e,n),r&64&&(e=n.updateQueue)!==null){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:case 1:t=n.child.stateNode}try{yd(e,t)}catch(e){hy(n,n.return,e)}}break;case 27:t===null&&r&4&&x_(n);case 26:case 5:g1(e,n),t===null&&r&4&&h_(n),r&512&&p_(n,n.return);break;case 12:g1(e,n);break;case 31:g1(e,n),r&4&&s1(e,n);break;case 13:g1(e,n),r&4&&c1(e,n),r&64&&(e=n.memoizedState)!==null&&(e=e.dehydrated)!==null&&(n=yy.bind(null,n),t3(e,n));break;case 22:if(!(r=n.memoizedState!==null||S_)){t=t!==null&&t.memoizedState!==null||C_,i=S_;var a=C_;S_=r,(C_=t)&&!a?v1(e,n,!!(n.subtreeFlags&8772)):g1(e,n),S_=i,C_=a}break;case 30:break;default:g1(e,n)}}function n1(e){var t=e.alternate;t!==null&&(e.alternate=null,n1(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode)!==null&&dn(t),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var r1=null,i1=!1;function a1(e,t,n){for(n=n.child;n!==null;)o1(e,t,n),n=n.sibling}function o1(e,t,n){if(at&&typeof at.onCommitFiberUnmount==`function`)try{at.onCommitFiberUnmount(it,n)}catch{}switch(n.tag){case 26:C_||m_(n,t),a1(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&(n=n.stateNode).parentNode.removeChild(n);break;case 27:C_||m_(n,t);var r=r1,i=i1;y4(n.type)&&(r1=n.stateNode,i1=!1),a1(e,t,n),s3(n.stateNode),r1=r,i1=i;break;case 5:C_||m_(n,t);case 6:if(r=r1,i=i1,r1=null,a1(e,t,n),r1=r,i1=i,r1!==null){if(i1)try{(r1.nodeType===9?r1.body:r1.nodeName===`HTML`?r1.ownerDocument.body:r1).removeChild(n.stateNode)}catch(e){hy(n,t,e)}else try{r1.removeChild(n.stateNode)}catch(e){hy(n,t,e)}}break;case 18:r1!==null&&(i1?(e=r1,b4(e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,n.stateNode),_b(e)):b4(r1,n.stateNode));break;case 4:r=r1,i=i1,r1=n.stateNode.containerInfo,i1=!0,a1(e,t,n),r1=r,i1=i;break;case 0:case 11:case 14:case 15:u_(2,n,t),C_||u_(4,n,t),a1(e,t,n);break;case 1:C_||(m_(n,t),typeof(r=n.stateNode).componentWillUnmount==`function`&&f_(n,t,r)),a1(e,t,n);break;case 21:a1(e,t,n);break;case 22:C_=(r=C_)||n.memoizedState!==null,a1(e,t,n),C_=r;break;default:a1(e,t,n)}}function s1(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null){e=e.dehydrated;try{_b(e)}catch(e){hy(t,t.return,e)}}}function c1(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null&&(e=e.dehydrated)!==null)try{_b(e)}catch(e){hy(t,t.return,e)}}function l1(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new T_),t;case 22:return e=e.stateNode,(t=e._retryCache)===null&&(t=e._retryCache=new T_),t;default:throw Error(a(435,e.tag))}}function u1(e,t){var n=l1(e);t.forEach(function(t){if(!n.has(t)){n.add(t);var r=by.bind(null,e,t);t.then(r,r)}})}function d1(e,t){var n=t.deletions;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r],o=e,s=t,c=s;e:for(;c!==null;){switch(c.tag){case 27:if(y4(c.type)){r1=c.stateNode,i1=!1;break e}break;case 5:r1=c.stateNode,i1=!1;break e;case 3:case 4:r1=c.stateNode.containerInfo,i1=!0;break e}c=c.return}if(r1===null)throw Error(a(160));o1(o,s,i),r1=null,i1=!1,(o=i.alternate)!==null&&(o.return=null),i.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)p1(t,e),t=t.sibling}var f1=null;function p1(e,t){var n=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:d1(t,e),m1(e),r&4&&(u_(3,e,e.return),l_(3,e),u_(5,e,e.return));break;case 1:d1(t,e),m1(e),r&512&&(C_||n===null||m_(n,n.return)),r&64&&S_&&(e=e.updateQueue)!==null&&(r=e.callbacks)!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?r:n.concat(r));break;case 26:var i=f1;if(d1(t,e),m1(e),r&512&&(C_||n===null||m_(n,n.return)),r&4){var o=n===null?null:n.memoizedState;if(r=e.memoizedState,n===null){if(r===null){if(e.stateNode===null){e:{r=e.type,n=e.memoizedProps,i=i.ownerDocument||i;t:switch(r){case`title`:(!(o=i.getElementsByTagName(`title`)[0])||o[un]||o[nn]||o.namespaceURI===`http://www.w3.org/2000/svg`||o.hasAttribute(`itemprop`))&&(o=i.createElement(r),i.head.insertBefore(o,i.querySelector(`head > title`))),r4(o,r,n),o[nn]=e,V(o),r=o;break e;case`link`:var s=E3(`link`,`href`,i).get(r+(n.href||``));if(s){for(var c=0;c<s.length;c++)if((o=s[c]).getAttribute(`href`)===(n.href==null||n.href===``?null:n.href)&&o.getAttribute(`rel`)===(n.rel==null?null:n.rel)&&o.getAttribute(`title`)===(n.title==null?null:n.title)&&o.getAttribute(`crossorigin`)===(n.crossOrigin==null?null:n.crossOrigin)){s.splice(c,1);break t}}o=i.createElement(r),r4(o,r,n),i.head.appendChild(o);break;case`meta`:if(s=E3(`meta`,`content`,i).get(r+(n.content||``))){for(c=0;c<s.length;c++)if((o=s[c]).getAttribute(`content`)===(n.content==null?null:``+n.content)&&o.getAttribute(`name`)===(n.name==null?null:n.name)&&o.getAttribute(`property`)===(n.property==null?null:n.property)&&o.getAttribute(`http-equiv`)===(n.httpEquiv==null?null:n.httpEquiv)&&o.getAttribute(`charset`)===(n.charSet==null?null:n.charSet)){s.splice(c,1);break t}}o=i.createElement(r),r4(o,r,n),i.head.appendChild(o);break;default:throw Error(a(468,r))}o[nn]=e,V(o),r=o}e.stateNode=r}else e6(i,e.type,e.stateNode)}else e.stateNode=x3(i,r,e.memoizedProps)}else o===r?r===null&&e.stateNode!==null&&g_(e,e.memoizedProps,n.memoizedProps):(o===null?n.stateNode!==null&&(n=n.stateNode).parentNode.removeChild(n):o.count--,r===null?e6(i,e.type,e.stateNode):x3(i,r,e.memoizedProps))}break;case 27:d1(t,e),m1(e),r&512&&(C_||n===null||m_(n,n.return)),n!==null&&r&4&&g_(e,e.memoizedProps,n.memoizedProps);break;case 5:if(d1(t,e),m1(e),r&512&&(C_||n===null||m_(n,n.return)),e.flags&32){i=e.stateNode;try{mr(i,``)}catch(t){hy(e,e.return,t)}}r&4&&e.stateNode!=null&&(i=e.memoizedProps,g_(e,i,n===null?i:n.memoizedProps)),r&1024&&(w_=!0);break;case 6:if(d1(t,e),m1(e),r&4){if(e.stateNode===null)throw Error(a(162));r=e.memoizedProps,n=e.stateNode;try{n.nodeValue=r}catch(t){hy(e,e.return,t)}}break;case 3:if(T3=null,i=f1,f1=u3(t.containerInfo),d1(t,e),f1=i,m1(e),r&4&&n!==null&&n.memoizedState.isDehydrated)try{_b(t.containerInfo)}catch(t){hy(e,e.return,t)}w_&&(w_=!1,h1(e));break;case 4:r=f1,f1=u3(e.stateNode.containerInfo),d1(t,e),m1(e),f1=r;break;case 12:d1(t,e),m1(e);break;case 31:d1(t,e),m1(e),r&4&&(r=e.updateQueue)!==null&&(e.updateQueue=null,u1(e,r));break;case 13:d1(t,e),m1(e),e.child.flags&8192&&e.memoizedState!==null!=(n!==null&&n.memoizedState!==null)&&(C0=Se()),r&4&&(r=e.updateQueue)!==null&&(e.updateQueue=null,u1(e,r));break;case 22:i=e.memoizedState!==null;var l=n!==null&&n.memoizedState!==null,u=S_,d=C_;if(S_=u||i,C_=d||l,d1(t,e),C_=d,S_=u,m1(e),r&8192)e:for(t=e.stateNode,t._visibility=i?t._visibility&-2:t._visibility|1,i&&(n===null||l||S_||C_||_1(e)),n=null,t=e;;){if(t.tag===5||t.tag===26){if(n===null){l=n=t;try{if(o=l.stateNode,i)typeof(s=o.style).setProperty==`function`?s.setProperty(`display`,`none`,`important`):s.display=`none`;else{c=l.stateNode;var f=l.memoizedProps.style,p=f!=null&&f.hasOwnProperty(`display`)?f.display:null;c.style.display=p==null||typeof p==`boolean`?``:(``+p).trim()}}catch(e){hy(l,l.return,e)}}}else if(t.tag===6){if(n===null){l=t;try{l.stateNode.nodeValue=i?``:l.memoizedProps}catch(e){hy(l,l.return,e)}}}else if(t.tag===18){if(n===null){l=t;try{var m=l.stateNode;i?x4(m,!0):x4(l.stateNode,!1)}catch(e){hy(l,l.return,e)}}}else if((t.tag!==22&&t.tag!==23||t.memoizedState===null||t===e)&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)break e;n===t&&(n=null),t=t.return}n===t&&(n=null),t.sibling.return=t.return,t=t.sibling}r&4&&(r=e.updateQueue)!==null&&(n=r.retryQueue)!==null&&(r.retryQueue=null,u1(e,n));break;case 19:d1(t,e),m1(e),r&4&&(r=e.updateQueue)!==null&&(e.updateQueue=null,u1(e,r));break;case 30:case 21:break;default:d1(t,e),m1(e)}}function m1(e){var t=e.flags;if(t&2){try{for(var n,r=e.return;r!==null;){if(__(r)){n=r;break}r=r.return}if(n==null)throw Error(a(160));switch(n.tag){case 27:var i=n.stateNode;b_(e,v_(e),i);break;case 5:var o=n.stateNode;n.flags&32&&(mr(o,``),n.flags&=-33),b_(e,v_(e),o);break;case 3:case 4:var s=n.stateNode.containerInfo;y_(e,v_(e),s);break;default:throw Error(a(161))}}catch(t){hy(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function h1(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;h1(t),t.tag===5&&t.flags&1024&&t.stateNode.reset(),e=e.sibling}}function g1(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)t1(e,t.alternate,t),t=t.sibling}function _1(e){for(e=e.child;e!==null;){var t=e;switch(t.tag){case 0:case 11:case 14:case 15:u_(4,t,t.return),_1(t);break;case 1:m_(t,t.return);var n=t.stateNode;typeof n.componentWillUnmount==`function`&&f_(t,t.return,n),_1(t);break;case 27:s3(t.stateNode);case 26:case 5:m_(t,t.return),_1(t);break;case 22:t.memoizedState===null&&_1(t);break;default:_1(t)}e=e.sibling}}function v1(e,t,n){for(n&&=!!(t.subtreeFlags&8772),t=t.child;t!==null;){var r=t.alternate,i=e,a=t,o=a.flags;switch(a.tag){case 0:case 11:case 15:v1(i,a,n),l_(4,a);break;case 1:if(v1(i,a,n),r=a,typeof(i=r.stateNode).componentDidMount==`function`)try{i.componentDidMount()}catch(e){hy(r,r.return,e)}if(r=a,(i=r.updateQueue)!==null){var s=r.stateNode;try{var c=i.shared.hiddenCallbacks;if(c!==null)for(i.shared.hiddenCallbacks=null,i=0;i<c.length;i++)vd(c[i],s)}catch(e){hy(r,r.return,e)}}n&&o&64&&d_(a),p_(a,a.return);break;case 27:x_(a);case 26:case 5:v1(i,a,n),n&&r===null&&o&4&&h_(a),p_(a,a.return);break;case 12:v1(i,a,n);break;case 31:v1(i,a,n),n&&o&4&&s1(i,a);break;case 13:v1(i,a,n),n&&o&4&&c1(i,a);break;case 22:a.memoizedState===null&&v1(i,a,n),p_(a,a.return);break;case 30:break;default:v1(i,a,n)}t=t.sibling}}function y1(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&iu(n))}function b1(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==e&&(t.refCount++,e!=null&&iu(e))}function x1(e,t,n,r){if(t.subtreeFlags&10256)for(t=t.child;t!==null;)S1(e,t,n,r),t=t.sibling}function S1(e,t,n,r){var i=t.flags;switch(t.tag){case 0:case 11:case 15:x1(e,t,n,r),i&2048&&l_(9,t);break;case 1:x1(e,t,n,r);break;case 3:x1(e,t,n,r),i&2048&&(e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==e&&(t.refCount++,e!=null&&iu(e)));break;case 12:if(i&2048){x1(e,t,n,r),e=t.stateNode;try{var a=t.memoizedProps,o=a.id,s=a.onPostCommit;typeof s==`function`&&s(o,t.alternate===null?`mount`:`update`,e.passiveEffectDuration,-0)}catch(e){hy(t,t.return,e)}}else x1(e,t,n,r);break;case 31:case 13:x1(e,t,n,r);break;case 23:break;case 22:a=t.stateNode,o=t.alternate,t.memoizedState===null?a._visibility&2?x1(e,t,n,r):(a._visibility|=2,C1(e,t,n,r,!!(t.subtreeFlags&10256)||!1)):a._visibility&2?x1(e,t,n,r):w1(e,t),i&2048&&y1(o,t);break;case 24:x1(e,t,n,r),i&2048&&b1(t.alternate,t);break;default:x1(e,t,n,r)}}function C1(e,t,n,r,i){for(i&&=!!(t.subtreeFlags&10256)||!1,t=t.child;t!==null;){var a=e,o=t,s=n,c=r,l=o.flags;switch(o.tag){case 0:case 11:case 15:C1(a,o,s,c,i),l_(8,o);break;case 23:break;case 22:var u=o.stateNode;o.memoizedState===null?(u._visibility|=2,C1(a,o,s,c,i)):u._visibility&2?C1(a,o,s,c,i):w1(a,o),i&&l&2048&&y1(o.alternate,o);break;case 24:C1(a,o,s,c,i),i&&l&2048&&b1(o.alternate,o);break;default:C1(a,o,s,c,i)}t=t.sibling}}function w1(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,r=t,i=r.flags;switch(r.tag){case 22:w1(n,r),i&2048&&y1(r.alternate,r);break;case 24:w1(n,r),i&2048&&b1(r.alternate,r);break;default:w1(n,r)}t=t.sibling}}var T1=8192;function E1(e,t,n){if(e.subtreeFlags&T1)for(e=e.child;e!==null;)e0(e,t,n),e=e.sibling}function e0(e,t,n){switch(e.tag){case 26:E1(e,t,n),e.flags&T1&&e.memoizedState!==null&&r6(n,f1,e.memoizedState,e.memoizedProps);break;case 5:E1(e,t,n);break;case 3:case 4:var r=f1;f1=u3(e.stateNode.containerInfo),E1(e,t,n),f1=r;break;case 22:e.memoizedState===null&&((r=e.alternate)!==null&&r.memoizedState!==null?(r=T1,T1=16777216,E1(e,t,n),T1=r):E1(e,t,n));break;default:E1(e,t,n)}}function t0(e){var t=e.alternate;if(t!==null&&(e=t.child)!==null){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function n0(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];E_=r,a0(r,e)}t0(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)r0(e),e=e.sibling}function r0(e){switch(e.tag){case 0:case 11:case 15:n0(e),e.flags&2048&&u_(9,e,e.return);break;case 3:case 12:n0(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,i0(e)):n0(e);break;default:n0(e)}}function i0(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];E_=r,a0(r,e)}t0(e)}for(e=e.child;e!==null;){switch((t=e).tag){case 0:case 11:case 15:u_(8,t,t.return),i0(t);break;case 22:(n=t.stateNode)._visibility&2&&(n._visibility&=-3,i0(t));break;default:i0(t)}e=e.sibling}}function a0(e,t){for(;E_!==null;){var n=E_;switch(n.tag){case 0:case 11:case 15:u_(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var r=n.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:iu(n.memoizedState.cache)}if((r=n.child)!==null)r.return=n,E_=r;else for(n=e;E_!==null;){r=E_;var i=r.sibling,a=r.return;if(n1(r),r===n){E_=null;break}if(i!==null){i.return=a,E_=i;break}E_=a}}}var o0={getCacheForType:function(e){var t=Cl(nu),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return Cl(nu).controller.signal}},s0=typeof WeakMap==`function`?WeakMap:Map,J=0,c0=null,Y=null,X=0,Z=0,l0=null,u0=!1,d0=!1,f0=!1,p0=0,m0=0,h0=0,g0=0,_0=0,v0=0,y0=0,b0=null,x0=null,S0=!1,C0=0,w0=0,T0=1/0,E0=null,ev=null,tv=0,nv=null,rv=null,iv=0,av=0,ov=null,sv=null,cv=0,lv=null;function uv(){return J&2&&X!==0?X&-X:A.T===null?Et():o2()}function dv(){if(v0===0){if(!(X&536870912)||H){var e=dt;!((dt<<=1)&3932160)&&(dt=262144),v0=e}else v0=536870912}return(e=Td.current)!==null&&(e.flags|=32),v0}function fv(e,t,n){(e===c0&&(Z===2||Z===9)||e.cancelPendingCommit!==null)&&(yv(e,0),gv(e,X,v0,!1)),yt(e,n),J&2&&e===c0||(e===c0&&(!(J&2)&&(g0|=n),m0===4&&gv(e,X,v0,!1)),Q(e))}function pv(e,t,n){if(J&6)throw Error(a(327));var r=!n&&!(t&127)&&(t&e.expiredLanes)===0||ht(e,t),i=r?ey(e,t):Tv(e,t,!0),o=r;do{if(i===0){d0&&!r&&gv(e,t,0,!1);break}if(n=e.current.alternate,o&&!hv(n))i=Tv(e,t,!1),o=!1;else{if(i===2){if(o=t,e.errorRecoveryDisabledLanes&o)var s=0;else s=e.pendingLanes&-536870913,s=s===0?s&536870912?536870912:0:s;if(s!==0){t=s;e:{var c=e;i=b0;var l=c.current.memoizedState.isDehydrated;if(l&&(yv(c,s).flags|=256),(s=Tv(c,s,!1))!==2){if(f0&&!l){c.errorRecoveryDisabledLanes|=o,g0|=o,i=4;break e}o=x0,x0=i,o!==null&&(x0===null?x0=o:x0.push.apply(x0,o))}i=s}if(o=!1,i!==2)continue}}if(i===1){yv(e,0),gv(e,t,0,!0);break}e:{switch(r=e,o=i){case 0:case 1:throw Error(a(345));case 4:if((t&4194048)!==t)break;case 6:gv(r,t,v0,!u0);break e;case 2:x0=null;break;case 3:case 5:break;default:throw Error(a(329))}if((t&62914560)===t&&(i=C0+300-Se(),10<i)){if(gv(r,t,v0,!u0),mt(r,0,!0)!==0)break e;iv=t,r.timeoutHandle=m4(mv.bind(null,r,n,x0,E0,S0,t,v0,g0,y0,u0,o,`Throttled`,-0,0),i);break e}mv(r,n,x0,E0,S0,t,v0,g0,y0,u0,o,null,-0,0)}break}}while(1);Q(e)}function mv(e,t,n,r,i,a,o,s,c,l,u,d,f,p){if(e.timeoutHandle=-1,(d=t.subtreeFlags)&8192||(d&16785408)==16785408){d={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Sr},e0(t,a,d);var m=(a&62914560)===a?C0-Se():(a&4194048)===a?w0-Se():0;if((m=a6(d,m))!==null){iv=a,e.cancelPendingCommit=m(sy.bind(null,e,t,a,n,r,i,o,s,c,u,d,null,f,p)),gv(e,a,o,!l);return}}sy(e,t,a,n,r,i,o,s,c)}function hv(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue)!==null&&(n=n.stores)!==null)for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!_o(a(),i))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function gv(e,t,n,r){t&=~_0,t&=~g0,e.suspendedLanes|=t,e.pingedLanes&=~t,r&&(e.warmLanes|=t),r=e.expirationTimes;for(var i=t;0<i;){var a=31-st(i),o=1<<a;r[a]=-1,i&=~o}n!==0&&xt(e,n,t)}function _v(){return J&6?!0:(e2(0,!1),!1)}function vv(){if(Y!==null){if(Z===0)var e=Y.return;else e=Y,hl=ml=null,Ef(e),ed=null,td=0,e=Y;for(;e!==null;)c_(e.alternate,e),e=e.return;Y=null}}function yv(e,t){var n=e.timeoutHandle;n!==-1&&(e.timeoutHandle=-1,h4(n)),(n=e.cancelPendingCommit)!==null&&(e.cancelPendingCommit=null,n()),iv=0,vv(),c0=e,Y=n=ac(e.current,null),X=t,Z=0,l0=null,u0=!1,d0=ht(e,t),f0=!1,y0=v0=_0=g0=h0=m0=0,x0=b0=null,S0=!1,t&8&&(t|=t&32);var r=e.entangledLanes;if(r!==0)for(e=e.entanglements,r&=t;0<r;){var i=31-st(r),a=1<<i;t|=e[i],r&=~a}return p0=t,Ss(),n}function bv(e,t){U=null,A.H=sh,t===_u||t===yu?(t=Tu(),Z=3):t===vu?(t=Tu(),Z=4):Z=t===wh?8:typeof t==`object`&&t&&typeof t.then==`function`?6:1,l0=t,Y===null&&(m0=1,vh(e,pc(t,e.current)))}function xv(){var e=Td.current;return e===null?!0:(X&4194048)===X?Ed===null:(X&62914560)===X||X&536870912?e===Ed:!1}function Sv(){var e=A.H;return A.H=sh,e===null?sh:e}function Cv(){var e=A.A;return A.A=o0,e}function wv(){m0=4,u0||(X&4194048)!==X&&Td.current!==null||(d0=!0),!(h0&0x7ffffff)&&!(g0&0x7ffffff)||c0===null||gv(c0,X,v0,!1)}function Tv(e,t,n){var r=J;J|=2;var i=Sv(),a=Cv();(c0!==e||X!==t)&&(E0=null,yv(e,t)),t=!1;var o=m0;e:do try{if(Z!==0&&Y!==null){var s=Y,c=l0;switch(Z){case 8:vv(),o=6;break e;case 3:case 2:case 9:case 6:Td.current===null&&(t=!0);var l=Z;if(Z=0,l0=null,iy(e,s,c,l),n&&d0){o=0;break e}break;default:l=Z,Z=0,l0=null,iy(e,s,c,l)}}Ev(),o=m0;break}catch(t){bv(e,t)}while(1);return t&&e.shellSuspendCounter++,hl=ml=null,J=r,A.H=i,A.A=a,Y===null&&(c0=null,X=0,Ss()),o}function Ev(){for(;Y!==null;)ny(Y)}function ey(e,t){var n=J;J|=2;var r=Sv(),i=Cv();c0!==e||X!==t?(E0=null,T0=Se()+500,yv(e,t)):d0=ht(e,t);e:do try{if(Z!==0&&Y!==null){t=Y;var o=l0;t:switch(Z){case 1:Z=0,l0=null,iy(e,t,o,1);break;case 2:case 9:if(xu(o)){Z=0,l0=null,ry(t);break}t=function(){Z!==2&&Z!==9||c0!==e||(Z=7),Q(e)},o.then(t,t);break e;case 3:Z=7;break e;case 4:Z=5;break e;case 7:xu(o)?(Z=0,l0=null,ry(t)):(Z=0,l0=null,iy(e,t,o,7));break;case 5:var s=null;switch(Y.tag){case 26:s=Y.memoizedState;case 5:case 27:var c=Y;if(s?n6(s):c.stateNode.complete){Z=0,l0=null;var l=c.sibling;if(l!==null)Y=l;else{var u=c.return;u===null?Y=null:(Y=u,ay(u))}break t}}Z=0,l0=null,iy(e,t,o,5);break;case 6:Z=0,l0=null,iy(e,t,o,6);break;case 8:vv(),m0=6;break e;default:throw Error(a(462))}}ty();break}catch(t){bv(e,t)}while(1);return hl=ml=null,A.H=r,A.A=i,J=n,Y===null?(c0=null,X=0,Ss(),m0):0}function ty(){for(;Y!==null&&!be();)ny(Y)}function ny(e){var t=Eg(e.alternate,e,p0);e.memoizedProps=e.pendingProps,t===null?ay(e):Y=t}function ry(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=dg(n,t,t.pendingProps,t.type,void 0,X);break;case 11:t=dg(n,t,t.pendingProps,t.type.render,t.ref,X);break;case 5:Ef(t);default:c_(n,t),t=Y=oc(t,p0),t=Eg(n,t,p0)}e.memoizedProps=e.pendingProps,t===null?ay(e):Y=t}function iy(e,t,n,r){hl=ml=null,Ef(t),ed=null,td=0;var i=t.return;try{if(Ch(e,i,t,n,X)){m0=1,vh(e,pc(n,e.current)),Y=null;return}}catch(t){if(i!==null)throw Y=i,t;m0=1,vh(e,pc(n,e.current)),Y=null;return}t.flags&32768?(H||r===1?e=!0:d0||X&536870912?e=!1:(u0=e=!0,(r===2||r===9||r===3||r===6)&&(r=Td.current)!==null&&r.tag===13&&(r.flags|=16384)),oy(t,e)):ay(t)}function ay(e){var t=e;do{if(t.flags&32768){oy(t,u0);return}e=t.return;var n=o_(t.alternate,t,p0);if(n!==null){Y=n;return}if((t=t.sibling)!==null){Y=t;return}Y=t=e}while(t!==null);m0===0&&(m0=5)}function oy(e,t){do{var n=s_(e.alternate,e);if(n!==null){n.flags&=32767,Y=n;return}if((n=e.return)!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling)!==null){Y=e;return}Y=e=n}while(e!==null);m0=6,Y=null}function sy(e,t,n,r,i,o,s,c,l){e.cancelPendingCommit=null;do fy();while(tv!==0);if(J&6)throw Error(a(327));if(t!==null){if(t===e.current)throw Error(a(177));if(o=t.lanes|t.childLanes,o|=xs,bt(e,n,o,s,c,l),e===c0&&(Y=c0=null,X=0),rv=t,nv=e,iv=n,av=o,ov=i,sv=r,t.subtreeFlags&10256||t.flags&10256?(e.callbackNode=null,e.callbackPriority=0,function(e,t){return ve(e,t)}(Ee,function(){return py(),null})):(e.callbackNode=null,e.callbackPriority=0),r=!!(t.flags&13878),t.subtreeFlags&13878||r){r=A.T,A.T=null,i=M.p,M.p=2,s=J,J|=4;try{e1(e,t,n)}finally{J=s,M.p=i,A.T=r}}tv=1,cy(),ly(),uy()}}function cy(){if(tv===1){tv=0;var e=nv,t=rv,n=!!(t.flags&13878);if(t.subtreeFlags&13878||n){n=A.T,A.T=null;var r=M.p;M.p=2;var i=J;J|=4;try{p1(t,e);var a=c4,o=So(e.containerInfo),s=a.focusedElem,c=a.selectionRange;if(o!==s&&s&&s.ownerDocument&&xo(s.ownerDocument.documentElement,s)){if(c!==null&&Co(s)){var l=c.start,u=c.end;if(u===void 0&&(u=l),`selectionStart`in s)s.selectionStart=l,s.selectionEnd=Math.min(u,s.value.length);else{var d=s.ownerDocument||document,f=d&&d.defaultView||window;if(f.getSelection){var p=f.getSelection(),m=s.textContent.length,h=Math.min(c.start,m),g=c.end===void 0?h:Math.min(c.end,m);!p.extend&&h>g&&(o=g,g=h,h=o);var _=bo(s,h),v=bo(s,g);if(_&&v&&(p.rangeCount!==1||p.anchorNode!==_.node||p.anchorOffset!==_.offset||p.focusNode!==v.node||p.focusOffset!==v.offset)){var y=d.createRange();y.setStart(_.node,_.offset),p.removeAllRanges(),h>g?(p.addRange(y),p.extend(v.node,v.offset)):(y.setEnd(v.node,v.offset),p.addRange(y))}}}}for(d=[],p=s;p=p.parentNode;)p.nodeType===1&&d.push({element:p,left:p.scrollLeft,top:p.scrollTop});for(typeof s.focus==`function`&&s.focus(),s=0;s<d.length;s++){var b=d[s];b.element.scrollLeft=b.left,b.element.scrollTop=b.top}}v6=!!s4,c4=s4=null}finally{J=i,M.p=r,A.T=n}}e.current=t,tv=2}}function ly(){if(tv===2){tv=0;var e=nv,t=rv,n=!!(t.flags&8772);if(t.subtreeFlags&8772||n){n=A.T,A.T=null;var r=M.p;M.p=2;var i=J;J|=4;try{t1(e,t.alternate,t)}finally{J=i,M.p=r,A.T=n}}tv=3}}function uy(){if(tv===4||tv===3){tv=0,xe();var e=nv,t=rv,n=iv,r=sv;t.subtreeFlags&10256||t.flags&10256?tv=5:(tv=0,rv=nv=null,dy(e,e.pendingLanes));var i=e.pendingLanes;if(i===0&&(ev=null),Tt(n),t=t.stateNode,at&&typeof at.onCommitFiberRoot==`function`)try{at.onCommitFiberRoot(it,t,void 0,(t.current.flags&128)==128)}catch{}if(r!==null){t=A.T,i=M.p,M.p=2,A.T=null;try{for(var a=e.onRecoverableError,o=0;o<r.length;o++){var s=r[o];a(s.value,{componentStack:s.stack})}}finally{A.T=t,M.p=i}}iv&3&&fy(),Q(e),i=e.pendingLanes,n&261930&&i&42?e===lv?cv++:(cv=0,lv=e):cv=0,e2(0,!1)}}function dy(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache)!=null&&(e.pooledCache=null,iu(t))}function fy(){return cy(),ly(),uy(),py()}function py(){if(tv!==5)return!1;var e=nv,t=av;av=0;var n=Tt(iv),r=A.T,i=M.p;try{M.p=32>n?32:n,A.T=null,n=ov,ov=null;var o=nv,s=iv;if(tv=0,rv=nv=null,iv=0,J&6)throw Error(a(331));var c=J;if(J|=4,r0(o.current),S1(o,o.current,s,n),J=c,e2(0,!1),at&&typeof at.onPostCommitFiberRoot==`function`)try{at.onPostCommitFiberRoot(it,o)}catch{}return!0}finally{M.p=i,A.T=r,dy(e,t)}}function my(e,t,n){t=pc(n,t),t=bh(e.stateNode,t,2),(e=fd(e,t,2))!==null&&(yt(e,2),Q(e))}function hy(e,t,n){if(e.tag===3)my(e,e,n);else for(;t!==null;){if(t.tag===3){my(t,e,n);break}if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(ev===null||!ev.has(r))){e=pc(n,e),n=xh(2),(r=fd(t,n,2))!==null&&(Sh(n,r,t,e),yt(r,2),Q(r));break}}t=t.return}}function gy(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new s0;var i=new Set;r.set(t,i)}else(i=r.get(t))===void 0&&(i=new Set,r.set(t,i));i.has(n)||(f0=!0,i.add(n),e=_y.bind(null,e,t,n),t.then(e,e))}function _y(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,c0===e&&(X&n)===n&&(m0===4||m0===3&&(X&62914560)===X&&300>Se()-C0?!(J&2)&&yv(e,0):_0|=n,y0===X&&(y0=0)),Q(e)}function vy(e,t){t===0&&(t=_t()),(e=Ts(e,t))!==null&&(yt(e,t),Q(e))}function yy(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),vy(e,n)}function by(e,t){var n=0;switch(e.tag){case 31:case 13:var r=e.stateNode,i=e.memoizedState;i!==null&&(n=i.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(a(314))}r!==null&&r.delete(t),vy(e,n)}var xy=null,Sy=null,Cy=!1,wy=!1,Ty=!1,Ey=0;function Q(e){e!==Sy&&e.next===null&&(Sy===null?xy=Sy=e:Sy=Sy.next=e),wy=!0,Cy||(Cy=!0,_4(function(){J&6?ve(we,t2):n2()}))}function e2(e,t){if(!Ty&&wy){Ty=!0;do for(var n=!1,r=xy;r!==null;){if(!t){if(e!==0){var i=r.pendingLanes;if(i===0)var a=0;else{var o=r.suspendedLanes,s=r.pingedLanes;a=(1<<31-st(42|e)+1)-1,a&=i&~(o&~s),a=a&0xc000095?a&0xc000095|1:a?a|2:0}a!==0&&(n=!0,a2(r,a))}else a=X,!((a=mt(r,r===c0?a:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1))&3)||ht(r,a)||(n=!0,a2(r,a))}r=r.next}while(n);Ty=!1}}function t2(){n2()}function n2(){wy=Cy=!1;var e=0;Ey!==0&&function(){var e=window.event;return e&&e.type===`popstate`?e!==p4&&(p4=e,!0):(p4=null,!1)}()&&(e=Ey);for(var t=Se(),n=null,r=xy;r!==null;){var i=r.next,a=r2(r,t);a===0?(r.next=null,n===null?xy=i:n.next=i,i===null&&(Sy=n)):(n=r,(e!==0||a&3)&&(wy=!0)),r=i}tv!==0&&tv!==5||e2(e,!1),Ey!==0&&(Ey=0)}function r2(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes&-62914561;0<a;){var o=31-st(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=gt(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}if(t=c0,n=X,n=mt(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,n===0||e===t&&(Z===2||Z===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&ye(r),e.callbackNode=null,e.callbackPriority=0;if(!(n&3)||ht(e,n)){if((t=n&-n)===e.callbackPriority)return t;switch(r!==null&&ye(r),Tt(n)){case 2:case 8:n=Te;break;case 32:n=Ee;break;case 268435456:n=tt;break;default:n=Ee}return r=i2.bind(null,e),n=ve(n,r),e.callbackPriority=t,e.callbackNode=n,t}return r!==null&&r!==null&&ye(r),e.callbackPriority=2,e.callbackNode=null,2}function i2(e,t){if(tv!==0&&tv!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(fy()&&e.callbackNode!==n)return null;var r=X;return(r=mt(e,e===c0?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1))===0?null:(pv(e,r,t),r2(e,Se()),e.callbackNode!=null&&e.callbackNode===n?i2.bind(null,e):null)}function a2(e,t){if(fy())return null;pv(e,t,!0)}function o2(){if(Ey===0){var e=su;e===0&&(e=ut,!((ut<<=1)&261888)&&(ut=256)),Ey=e}return Ey}function s2(e){return e==null||typeof e==`symbol`||typeof e==`boolean`?null:typeof e==`function`?e:xr(``+e)}function c2(e,t){var n=t.ownerDocument.createElement(`input`);return n.name=t.name,n.value=t.value,e.id&&n.setAttribute(`form`,e.id),t.parentNode.insertBefore(n,t),e=new FormData(e),n.parentNode.removeChild(n),e}function l2(e,t,n,r,i){if(t===`submit`&&n&&n.stateNode===i){var a=s2((i[rn]||null).action),o=r.submitter;o&&(t=(t=o[rn]||null)?s2(t.formAction):o.getAttribute(`formAction`))!==null&&(a=t,o=null);var s=new gi(`action`,`action`,null,r,i);e.push({event:s,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(Ey!==0){var e=o?c2(i,o):new FormData(i);xm(n,{pending:!0,data:e,method:i.method,action:a},null,e)}}else typeof a==`function`&&(s.preventDefault(),e=o?c2(i,o):new FormData(i),xm(n,{pending:!0,data:e,method:i.method,action:a},a,e))},currentTarget:i}]})}}for(var u2=0;u2<gs.length;u2++){var d2=gs[u2];_s(d2.toLowerCase(),`on`+(d2[0].toUpperCase()+d2.slice(1)))}_s(cs,`onAnimationEnd`),_s(ls,`onAnimationIteration`),_s(us,`onAnimationStart`),_s(`dblclick`,`onDoubleClick`),_s(`focusin`,`onFocus`),_s(`focusout`,`onBlur`),_s(ds,`onTransitionRun`),_s(fs,`onTransitionStart`),_s(ps,`onTransitionCancel`),_s(ms,`onTransitionEnd`),yn(`onMouseEnter`,[`mouseout`,`mouseover`]),yn(`onMouseLeave`,[`mouseout`,`mouseover`]),yn(`onPointerEnter`,[`pointerout`,`pointerover`]),yn(`onPointerLeave`,[`pointerout`,`pointerover`]),vn(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),vn(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),vn(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),vn(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),vn(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),vn(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var f2=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),p2=new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(f2));function m2(e,t){t=!!(t&4);for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;e:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){vs(e)}i.currentTarget=null,a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){vs(e)}i.currentTarget=null,a=c}}}}function $(e,t){var n=t[on];n===void 0&&(n=t[on]=new Set);var r=e+`__bubble`;n.has(r)||(v2(t,e,2,!1),n.add(r))}function h2(e,t,n){var r=0;t&&(r|=4),v2(n,e,r,t)}var g2=`_reactListening`+Math.random().toString(36).slice(2);function _2(e){if(!e[g2]){e[g2]=!0,gn.forEach(function(t){t!==`selectionchange`&&(p2.has(t)||h2(t,!1,e),h2(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[g2]||(t[g2]=!0,h2(`selectionchange`,!1,t))}}function v2(e,t,n,r){switch(T6(t)){case 2:var i=y6;break;case 8:i=b6;break;default:i=x6}n=i.bind(null,t,n,e),i=void 0,!ai||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function y2(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)e:for(;;){if(r===null)return;var s=r.tag;if(s===3||s===4){var c=r.stateNode.containerInfo;if(c===i)break;if(s===4)for(s=r.return;s!==null;){var l=s.tag;if((l===3||l===4)&&s.stateNode.containerInfo===i)return;s=s.return}for(;c!==null;){if((s=fn(c))===null)return;if((l=s.tag)===5||l===6||l===26||l===27){r=a=s;continue e}c=c.parentNode}}r=r.return}ni(function(){var r=a,i=wr(n),s=[];e:{var c=hs.get(e);if(c!==void 0){var l=gi,u=e;switch(e){case`keypress`:if(di(n)===0)break e;case`keydown`:case`keyup`:l=sa;break;case`focusin`:u=`focus`,l=Ti;break;case`focusout`:u=`blur`,l=Ti;break;case`beforeblur`:case`afterblur`:l=Ti;break;case`click`:if(n.button===2)break e;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:l=Ci;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:l=wi;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:l=la;break;case cs:case ls:case us:l=Ei;break;case ms:l=ua;break;case`scroll`:case`scrollend`:l=vi;break;case`wheel`:l=da;break;case`copy`:case`cut`:case`paste`:l=ea;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:l=ca;break;case`toggle`:case`beforetoggle`:l=fa}var d=!!(t&4),f=!d&&(e===`scroll`||e===`scrollend`),p=d?c===null?null:c+`Capture`:c;d=[];for(var m=r,h;m!==null;){var g=m;if(h=g.stateNode,(g=g.tag)!==5&&g!==26&&g!==27||h===null||p===null||(g=ri(m,p))!=null&&d.push(b2(m,g,h)),f)break;m=m.return}0<d.length&&(c=new l(c,u,null,n,i),s.push({event:c,listeners:d}))}}if(!(t&7)){e:{if(c=e===`mouseover`||e===`pointerover`,l=e===`mouseout`||e===`pointerout`,c&&n!==Cr&&(u=n.relatedTarget||n.fromElement)&&(fn(u)||u[an]))break e;if((l||c)&&(c=i.window===i?i:(c=i.ownerDocument)?c.defaultView||c.parentWindow:window,l?(u=n.relatedTarget||n.toElement,l=r,(u=u?fn(u):null)!==null&&(f=o(u),d=u.tag,u!==f||d!==5&&d!==27&&d!==6)&&(u=null)):(l=null,u=r),l!==u)){if(d=Ci,g=`onMouseLeave`,p=`onMouseEnter`,m=`mouse`,(e===`pointerout`||e===`pointerover`)&&(d=ca,g=`onPointerLeave`,p=`onPointerEnter`,m=`pointer`),f=l==null?c:mn(l),h=u==null?c:mn(u),c=new d(g,m+`leave`,l,n,i),c.target=f,c.relatedTarget=h,g=null,fn(i)===r&&(d=new d(p,m+`enter`,u,n,i),d.target=h,d.relatedTarget=f,g=d),f=g,l&&u)t:{for(d=S2,p=l,m=u,h=0,g=p;g;g=d(g))h++;g=0;for(var _=m;_;_=d(_))g++;for(;0<h-g;)p=d(p),h--;for(;0<g-h;)m=d(m),g--;for(;h--;){if(p===m||m!==null&&p===m.alternate){d=p;break t}p=d(p),m=d(m)}d=null}else d=null;l!==null&&C2(s,c,l,d,!1),u!==null&&f!==null&&C2(s,f,u,d,!0)}}e:{if(c=r?mn(r):window,(l=c.nodeName&&c.nodeName.toLowerCase())===`select`||l===`input`&&c.type===`file`)var v=ao;else if(Ea(c)){if(oo)v=go;else{v=mo;var y=po}}else!(l=c.nodeName)||l.toLowerCase()!==`input`||c.type!==`checkbox`&&c.type!==`radio`?r&&vr(r.elementType)&&(v=ao):v=ho;if(v&&=v(e,r)){eo(s,v,n,i);break e}y&&y(e,c,r),e===`focusout`&&r&&c.type===`number`&&r.memoizedProps.value!=null&&ur(c,`number`,c.value)}switch(y=r?mn(r):window,e){case`focusin`:(Ea(y)||y.contentEditable===`true`)&&(To=y,Eo=r,es=null);break;case`focusout`:es=Eo=To=null;break;case`mousedown`:ts=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:ts=!1,ns(s,n,i);break;case`selectionchange`:if(wo)break;case`keydown`:case`keyup`:ns(s,n,i)}var b;if(ma)e:{switch(e){case`compositionstart`:var x=`onCompositionStart`;break e;case`compositionend`:x=`onCompositionEnd`;break e;case`compositionupdate`:x=`onCompositionUpdate`;break e}x=void 0}else Sa?ba(e,n)&&(x=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(x=`onCompositionStart`);x&&(_a&&n.locale!==`ko`&&(Sa||x!==`onCompositionStart`?x===`onCompositionEnd`&&Sa&&(b=ui()):(si=i,ci=`value`in si?si.value:si.textContent,Sa=!0)),y=x2(r,x),0<y.length&&(x=new ta(x,e,null,n,i),s.push({event:x,listeners:y}),(b||(b=xa(n))!==null)&&(x.data=b))),(b=ga?Ca(e,n):wa(e,n))&&(x=x2(r,`onBeforeInput`),0<x.length&&(y=new ta(`onBeforeInput`,`beforeinput`,null,n,i),s.push({event:y,listeners:x}),y.data=b)),l2(s,e,r,n,i)}m2(s,t)})}function b2(e,t,n){return{instance:e,listener:t,currentTarget:n}}function x2(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;if((i=i.tag)!==5&&i!==26&&i!==27||a===null||((i=ri(e,n))!=null&&r.unshift(b2(e,i,a)),(i=ri(e,t))!=null&&r.push(b2(e,i,a))),e.tag===3)return r;e=e.return}return[]}function S2(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function C2(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(s=s.tag,c!==null&&c===r)break;s!==5&&s!==26&&s!==27||l===null||(c=l,i?(l=ri(n,a))!=null&&o.unshift(b2(n,l,c)):i||(l=ri(n,a))!=null&&o.push(b2(n,l,c))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var w2=/\r\n?/g,T2=/\u0000|\uFFFD/g;function E2(e){return(typeof e==`string`?e:``+e).replace(w2,`
`).replace(T2,``)}function e4(e,t){return t=E2(t),E2(e)===t}function t4(e,t,n,r,i,o){switch(n){case`children`:typeof r==`string`?t===`body`||t===`textarea`&&r===``||mr(e,r):(typeof r==`number`||typeof r==`bigint`)&&t!==`body`&&mr(e,``+r);break;case`className`:Tn(e,`class`,r);break;case`tabIndex`:Tn(e,`tabindex`,r);break;case`dir`:case`role`:case`viewBox`:case`width`:case`height`:Tn(e,n,r);break;case`style`:_r(e,r,o);break;case`data`:if(t!==`object`){Tn(e,`data`,r);break}case`src`:case`href`:if(r===``&&(t!==`a`||n!==`href`)||r==null||typeof r==`function`||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=xr(``+r),e.setAttribute(n,r);break;case`action`:case`formAction`:if(typeof r==`function`){e.setAttribute(n,`javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);break}if(typeof o==`function`&&(n===`formAction`?(t!==`input`&&t4(e,t,`name`,i.name,i,null),t4(e,t,`formEncType`,i.formEncType,i,null),t4(e,t,`formMethod`,i.formMethod,i,null),t4(e,t,`formTarget`,i.formTarget,i,null)):(t4(e,t,`encType`,i.encType,i,null),t4(e,t,`method`,i.method,i,null),t4(e,t,`target`,i.target,i,null))),r==null||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=xr(``+r),e.setAttribute(n,r);break;case`onClick`:r!=null&&(e.onclick=Sr);break;case`onScroll`:r!=null&&$(`scroll`,e);break;case`onScrollEnd`:r!=null&&$(`scrollend`,e);break;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(a(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(a(60));e.innerHTML=n}}break;case`multiple`:e.multiple=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`muted`:e.muted=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`defaultValue`:case`defaultChecked`:case`innerHTML`:case`ref`:case`autoFocus`:break;case`xlinkHref`:if(r==null||typeof r==`function`||typeof r==`boolean`||typeof r==`symbol`){e.removeAttribute(`xlink:href`);break}n=xr(``+r),e.setAttributeNS(`http://www.w3.org/1999/xlink`,`xlink:href`,n);break;case`contentEditable`:case`spellCheck`:case`draggable`:case`value`:case`autoReverse`:case`externalResourcesRequired`:case`focusable`:case`preserveAlpha`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``+r):e.removeAttribute(n);break;case`inert`:case`allowFullScreen`:case`async`:case`autoPlay`:case`controls`:case`default`:case`defer`:case`disabled`:case`disablePictureInPicture`:case`disableRemotePlayback`:case`formNoValidate`:case`hidden`:case`loop`:case`noModule`:case`noValidate`:case`open`:case`playsInline`:case`readOnly`:case`required`:case`reversed`:case`scoped`:case`seamless`:case`itemScope`:r&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``):e.removeAttribute(n);break;case`capture`:case`download`:!0===r?e.setAttribute(n,``):!1!==r&&r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`cols`:case`rows`:case`size`:case`span`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`&&!isNaN(r)&&1<=r?e.setAttribute(n,r):e.removeAttribute(n);break;case`rowSpan`:case`start`:r==null||typeof r==`function`||typeof r==`symbol`||isNaN(r)?e.removeAttribute(n):e.setAttribute(n,r);break;case`popover`:$(`beforetoggle`,e),$(`toggle`,e),wn(e,`popover`,r);break;case`xlinkActuate`:En(e,`http://www.w3.org/1999/xlink`,`xlink:actuate`,r);break;case`xlinkArcrole`:En(e,`http://www.w3.org/1999/xlink`,`xlink:arcrole`,r);break;case`xlinkRole`:En(e,`http://www.w3.org/1999/xlink`,`xlink:role`,r);break;case`xlinkShow`:En(e,`http://www.w3.org/1999/xlink`,`xlink:show`,r);break;case`xlinkTitle`:En(e,`http://www.w3.org/1999/xlink`,`xlink:title`,r);break;case`xlinkType`:En(e,`http://www.w3.org/1999/xlink`,`xlink:type`,r);break;case`xmlBase`:En(e,`http://www.w3.org/XML/1998/namespace`,`xml:base`,r);break;case`xmlLang`:En(e,`http://www.w3.org/XML/1998/namespace`,`xml:lang`,r);break;case`xmlSpace`:En(e,`http://www.w3.org/XML/1998/namespace`,`xml:space`,r);break;case`is`:wn(e,`is`,r);break;case`innerText`:case`textContent`:break;default:(!(2<n.length)||n[0]!==`o`&&n[0]!==`O`||n[1]!==`n`&&n[1]!==`N`)&&(n=yr.get(n)||n,wn(e,n,r))}}function n4(e,t,n,r,i,o){switch(n){case`style`:_r(e,r,o);break;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(a(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(a(60));e.innerHTML=n}}break;case`children`:typeof r==`string`?mr(e,r):(typeof r==`number`||typeof r==`bigint`)&&mr(e,``+r);break;case`onScroll`:r!=null&&$(`scroll`,e);break;case`onScrollEnd`:r!=null&&$(`scrollend`,e);break;case`onClick`:r!=null&&(e.onclick=Sr);break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`innerHTML`:case`ref`:case`innerText`:case`textContent`:break;default:if(!_n.hasOwnProperty(n))e:{if(n[0]===`o`&&n[1]===`n`&&(i=n.endsWith(`Capture`),t=n.slice(2,i?n.length-7:void 0),o=e[rn]||null,typeof(o=o==null?null:o[n])==`function`&&e.removeEventListener(t,o,i),typeof r==`function`)){typeof o!=`function`&&o!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(t,r,i);break e}n in e?e[n]=r:!0===r?e.setAttribute(n,``):wn(e,n,r)}}}function r4(e,t,n){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`img`:$(`error`,e),$(`load`,e);var r=!1,i=!1,o;for(o in n)if(n.hasOwnProperty(o)){var s=n[o];if(s!=null)switch(o){case`src`:r=!0;break;case`srcSet`:i=!0;break;case`children`:case`dangerouslySetInnerHTML`:throw Error(a(137,t));default:t4(e,t,o,s,n,null)}}i&&t4(e,t,`srcSet`,n.srcSet,n,null),r&&t4(e,t,`src`,n.src,n,null);return;case`input`:$(`invalid`,e);var c=o=s=i=null,l=null,u=null;for(r in n)if(n.hasOwnProperty(r)){var d=n[r];if(d!=null)switch(r){case`name`:i=d;break;case`type`:s=d;break;case`checked`:l=d;break;case`defaultChecked`:u=d;break;case`value`:o=d;break;case`defaultValue`:c=d;break;case`children`:case`dangerouslySetInnerHTML`:if(d!=null)throw Error(a(137,t));break;default:t4(e,t,r,d,n,null)}}lr(e,o,c,l,u,s,i,!1);return;case`select`:for(i in $(`invalid`,e),r=s=o=null,n)if(n.hasOwnProperty(i)&&(c=n[i])!=null)switch(i){case`value`:o=c;break;case`defaultValue`:s=c;break;case`multiple`:r=c;default:t4(e,t,i,c,n,null)}t=o,n=s,e.multiple=!!r,t==null?n!=null&&dr(e,!!r,n,!0):dr(e,!!r,t,!1);return;case`textarea`:for(s in $(`invalid`,e),o=i=r=null,n)if(n.hasOwnProperty(s)&&(c=n[s])!=null)switch(s){case`value`:r=c;break;case`defaultValue`:i=c;break;case`children`:o=c;break;case`dangerouslySetInnerHTML`:if(c!=null)throw Error(a(91));break;default:t4(e,t,s,c,n,null)}pr(e,r,i,o);return;case`option`:for(l in n)n.hasOwnProperty(l)&&(r=n[l])!=null&&(l===`selected`?e.selected=r&&typeof r!=`function`&&typeof r!=`symbol`:t4(e,t,l,r,n,null));return;case`dialog`:$(`beforetoggle`,e),$(`toggle`,e),$(`cancel`,e),$(`close`,e);break;case`iframe`:case`object`:$(`load`,e);break;case`video`:case`audio`:for(r=0;r<f2.length;r++)$(f2[r],e);break;case`image`:$(`error`,e),$(`load`,e);break;case`details`:$(`toggle`,e);break;case`embed`:case`source`:case`link`:$(`error`,e),$(`load`,e);case`area`:case`base`:case`br`:case`col`:case`hr`:case`keygen`:case`meta`:case`param`:case`track`:case`wbr`:case`menuitem`:for(u in n)if(n.hasOwnProperty(u)&&(r=n[u])!=null)switch(u){case`children`:case`dangerouslySetInnerHTML`:throw Error(a(137,t));default:t4(e,t,u,r,n,null)}return;default:if(vr(t)){for(d in n)n.hasOwnProperty(d)&&(r=n[d])!==void 0&&n4(e,t,d,r,n,void 0);return}}for(c in n)n.hasOwnProperty(c)&&(r=n[c])!=null&&t4(e,t,c,r,n,null)}function i4(e,t,n,r){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`input`:var i=null,o=null,s=null,c=null,l=null,u=null,d=null;for(m in n){var f=n[m];if(n.hasOwnProperty(m)&&f!=null)switch(m){case`checked`:case`value`:break;case`defaultValue`:l=f;default:r.hasOwnProperty(m)||t4(e,t,m,null,r,f)}}for(var p in r){var m=r[p];if(f=n[p],r.hasOwnProperty(p)&&(m!=null||f!=null))switch(p){case`type`:o=m;break;case`name`:i=m;break;case`checked`:u=m;break;case`defaultChecked`:d=m;break;case`value`:s=m;break;case`defaultValue`:c=m;break;case`children`:case`dangerouslySetInnerHTML`:if(m!=null)throw Error(a(137,t));break;default:m!==f&&t4(e,t,p,m,r,f)}}cr(e,s,c,l,u,d,o,i);return;case`select`:for(o in m=s=c=p=null,n)if(l=n[o],n.hasOwnProperty(o)&&l!=null)switch(o){case`value`:break;case`multiple`:m=l;default:r.hasOwnProperty(o)||t4(e,t,o,null,r,l)}for(i in r)if(o=r[i],l=n[i],r.hasOwnProperty(i)&&(o!=null||l!=null))switch(i){case`value`:p=o;break;case`defaultValue`:c=o;break;case`multiple`:s=o;default:o!==l&&t4(e,t,i,o,r,l)}t=c,n=s,r=m,p==null?!!r!=!!n&&(t==null?dr(e,!!n,n?[]:``,!1):dr(e,!!n,t,!0)):dr(e,!!n,p,!1);return;case`textarea`:for(c in m=p=null,n)if(i=n[c],n.hasOwnProperty(c)&&i!=null&&!r.hasOwnProperty(c))switch(c){case`value`:case`children`:break;default:t4(e,t,c,null,r,i)}for(s in r)if(i=r[s],o=n[s],r.hasOwnProperty(s)&&(i!=null||o!=null))switch(s){case`value`:p=i;break;case`defaultValue`:m=i;break;case`children`:break;case`dangerouslySetInnerHTML`:if(i!=null)throw Error(a(91));break;default:i!==o&&t4(e,t,s,i,r,o)}fr(e,p,m);return;case`option`:for(var h in n)p=n[h],n.hasOwnProperty(h)&&p!=null&&!r.hasOwnProperty(h)&&(h===`selected`?e.selected=!1:t4(e,t,h,null,r,p));for(l in r)p=r[l],m=n[l],r.hasOwnProperty(l)&&p!==m&&(p!=null||m!=null)&&(l===`selected`?e.selected=p&&typeof p!=`function`&&typeof p!=`symbol`:t4(e,t,l,p,r,m));return;case`img`:case`link`:case`area`:case`base`:case`br`:case`col`:case`embed`:case`hr`:case`keygen`:case`meta`:case`param`:case`source`:case`track`:case`wbr`:case`menuitem`:for(var g in n)p=n[g],n.hasOwnProperty(g)&&p!=null&&!r.hasOwnProperty(g)&&t4(e,t,g,null,r,p);for(u in r)if(p=r[u],m=n[u],r.hasOwnProperty(u)&&p!==m&&(p!=null||m!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:if(p!=null)throw Error(a(137,t));break;default:t4(e,t,u,p,r,m)}return;default:if(vr(t)){for(var _ in n)p=n[_],n.hasOwnProperty(_)&&p!==void 0&&!r.hasOwnProperty(_)&&n4(e,t,_,void 0,r,p);for(d in r)p=r[d],m=n[d],!r.hasOwnProperty(d)||p===m||p===void 0&&m===void 0||n4(e,t,d,p,r,m);return}}for(var v in n)p=n[v],n.hasOwnProperty(v)&&p!=null&&!r.hasOwnProperty(v)&&t4(e,t,v,null,r,p);for(f in r)p=r[f],m=n[f],!r.hasOwnProperty(f)||p===m||p==null&&m==null||t4(e,t,f,p,r,m)}function a4(e){switch(e){case`css`:case`script`:case`font`:case`img`:case`image`:case`input`:case`link`:return!0;default:return!1}}function o4(){if(typeof performance.getEntriesByType==`function`){for(var e=0,t=0,n=performance.getEntriesByType(`resource`),r=0;r<n.length;r++){var i=n[r],a=i.transferSize,o=i.initiatorType,s=i.duration;if(a&&s&&a4(o)){for(o=0,s=i.responseEnd,r+=1;r<n.length;r++){var c=n[r],l=c.startTime;if(l>s)break;var u=c.transferSize,d=c.initiatorType;u&&a4(d)&&(c=c.responseEnd,o+=u*(c<s?1:(s-l)/(c-l)))}if(--r,t+=8*(a+o)/(i.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&typeof(e=navigator.connection.downlink)==`number`?e:5}var s4=null,c4=null;function l4(e){return e.nodeType===9?e:e.ownerDocument}function u4(e){switch(e){case`http://www.w3.org/2000/svg`:return 1;case`http://www.w3.org/1998/Math/MathML`:return 2;default:return 0}}function d4(e,t){if(e===0)switch(t){case`svg`:return 1;case`math`:return 2;default:return 0}return e===1&&t===`foreignObject`?0:e}function f4(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.children==`bigint`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var p4=null,m4=typeof setTimeout==`function`?setTimeout:void 0,h4=typeof clearTimeout==`function`?clearTimeout:void 0,g4=typeof Promise==`function`?Promise:void 0,_4=typeof queueMicrotask==`function`?queueMicrotask:g4===void 0?m4:function(e){return g4.resolve(null).then(e).catch(v4)};function v4(e){setTimeout(function(){throw e})}function y4(e){return e===`head`}function b4(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8){if((n=i.data)===`/$`||n===`/&`){if(r===0){e.removeChild(i),_b(t);return}r--}else if(n===`$`||n===`$?`||n===`$~`||n===`$!`||n===`&`)r++;else if(n===`html`)s3(e.ownerDocument.documentElement);else if(n===`head`){n=e.ownerDocument.head,s3(n);for(var a=n.firstChild;a;){var o=a.nextSibling,s=a.nodeName;a[un]||s===`SCRIPT`||s===`STYLE`||s===`LINK`&&a.rel.toLowerCase()===`stylesheet`||n.removeChild(a),a=o}}else n===`body`&&s3(e.ownerDocument.body)}n=i}while(n);_b(t)}function x4(e,t){var n=e;e=0;do{var r=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display=`none`):(n.style.display=n._stashedDisplay||``,n.getAttribute(`style`)===``&&n.removeAttribute(`style`)):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=``):n.nodeValue=n._stashedText||``),r&&r.nodeType===8){if((n=r.data)===`/$`){if(e===0)break;e--}else n!==`$`&&n!==`$?`&&n!==`$~`&&n!==`$!`||e++}n=r}while(n)}function S4(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case`HTML`:case`HEAD`:case`BODY`:S4(n),dn(n);continue;case`SCRIPT`:case`STYLE`:continue;case`LINK`:if(n.rel.toLowerCase()===`stylesheet`)continue}e.removeChild(n)}}function C4(e,t,n,r){for(;e.nodeType===1;){var i=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!r&&(e.nodeName!==`INPUT`||e.type!==`hidden`))break}else if(!r){if(t===`input`&&e.type===`hidden`){var a=i.name==null?null:``+i.name;if(i.type===`hidden`&&e.getAttribute(`name`)===a)return e}else return e}else if(!e[un])switch(t){case`meta`:if(!e.hasAttribute(`itemprop`))break;return e;case`link`:if((a=e.getAttribute(`rel`))===`stylesheet`&&e.hasAttribute(`data-precedence`)||a!==i.rel||e.getAttribute(`href`)!==(i.href==null||i.href===``?null:i.href)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin)||e.getAttribute(`title`)!==(i.title==null?null:i.title))break;return e;case`style`:if(e.hasAttribute(`data-precedence`))break;return e;case`script`:if(((a=e.getAttribute(`src`))!==(i.src==null?null:i.src)||e.getAttribute(`type`)!==(i.type==null?null:i.type)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin))&&a&&e.hasAttribute(`async`)&&!e.hasAttribute(`itemprop`))break;return e;default:return e}if((e=n3(e.nextSibling))===null)break}return null}function w4(e,t,n){if(t===``)return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!n||(e=n3(e.nextSibling))===null)return null;return e}function T4(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!t||(e=n3(e.nextSibling))===null)return null;return e}function E4(e){return e.data===`$?`||e.data===`$~`}function e3(e){return e.data===`$!`||e.data===`$?`&&e.ownerDocument.readyState!==`loading`}function t3(e,t){var n=e.ownerDocument;if(e.data===`$~`)e._reactRetry=t;else if(e.data!==`$?`||n.readyState!==`loading`)t();else{var r=function(){t(),n.removeEventListener(`DOMContentLoaded`,r)};n.addEventListener(`DOMContentLoaded`,r),e._reactRetry=r}}function n3(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if((t=e.data)===`$`||t===`$!`||t===`$?`||t===`$~`||t===`&`||t===`F!`||t===`F`)break;if(t===`/$`||t===`/&`)return null}}return e}var r3=null;function i3(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`||n===`/&`){if(t===0)return n3(e.nextSibling);t--}else n!==`$`&&n!==`$!`&&n!==`$?`&&n!==`$~`&&n!==`&`||t++}e=e.nextSibling}return null}function a3(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`||n===`$~`||n===`&`){if(t===0)return e;t--}else n!==`/$`&&n!==`/&`||t++}e=e.previousSibling}return null}function o3(e,t,n){switch(t=l4(n),e){case`html`:if(!(e=t.documentElement))throw Error(a(452));return e;case`head`:if(!(e=t.head))throw Error(a(453));return e;case`body`:if(!(e=t.body))throw Error(a(454));return e;default:throw Error(a(451))}}function s3(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);dn(e)}var c3=new Map,l3=new Set;function u3(e){return typeof e.getRootNode==`function`?e.getRootNode():e.nodeType===9?e:e.ownerDocument}var d3=M.d;M.d={f:function(){var e=d3.f(),t=_v();return e||t},r:function(e){var t=pn(e);t!==null&&t.tag===5&&t.type===`form`?Cm(t):d3.r(e)},D:function(e){d3.D(e),p3(`dns-prefetch`,e,null)},C:function(e,t){d3.C(e,t),p3(`preconnect`,e,t)},L:function(e,t,n){d3.L(e,t,n);var r=f3;if(r&&e&&t){var i=`link[rel="preload"][as="`+sr(t)+`"]`;t===`image`&&n&&n.imageSrcSet?(i+=`[imagesrcset="`+sr(n.imageSrcSet)+`"]`,typeof n.imageSizes==`string`&&(i+=`[imagesizes="`+sr(n.imageSizes)+`"]`)):i+=`[href="`+sr(e)+`"]`;var a=i;switch(t){case`style`:a=h3(e);break;case`script`:a=y3(e)}c3.has(a)||(e=p({rel:`preload`,href:t===`image`&&n&&n.imageSrcSet?void 0:e,as:t},n),c3.set(a,e),r.querySelector(i)!==null||t===`style`&&r.querySelector(g3(a))||t===`script`&&r.querySelector(b3(a))||(t=r.createElement(`link`),r4(t,`link`,e),V(t),r.head.appendChild(t)))}},m:function(e,t){d3.m(e,t);var n=f3;if(n&&e){var r=t&&typeof t.as==`string`?t.as:`script`,i=`link[rel="modulepreload"][as="`+sr(r)+`"][href="`+sr(e)+`"]`,a=i;switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:a=y3(e)}if(!c3.has(a)&&(e=p({rel:`modulepreload`,href:e},t),c3.set(a,e),n.querySelector(i)===null)){switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:if(n.querySelector(b3(a)))return}r=n.createElement(`link`),r4(r,`link`,e),V(r),n.head.appendChild(r)}}},X:function(e,t){d3.X(e,t);var n=f3;if(n&&e){var r=hn(n).hoistableScripts,i=y3(e),a=r.get(i);a||((a=n.querySelector(b3(i)))||(e=p({src:e,async:!0},t),(t=c3.get(i))&&w3(e,t),a=n.createElement(`script`),V(a),r4(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}},S:function(e,t,n){d3.S(e,t,n);var r=f3;if(r&&e){var i=hn(r).hoistableStyles,a=h3(e);t||=`default`;var o=i.get(a);if(!o){var s={loading:0,preload:null};if(o=r.querySelector(g3(a)))s.loading=5;else{e=p({rel:`stylesheet`,href:e,"data-precedence":t},n),(n=c3.get(a))&&C3(e,n);var c=o=r.createElement(`link`);V(c),r4(c,`link`,e),c._p=new Promise(function(e,t){c.onload=e,c.onerror=t}),c.addEventListener(`load`,function(){s.loading|=1}),c.addEventListener(`error`,function(){s.loading|=2}),s.loading|=4,S3(o,t,r)}o={type:`stylesheet`,instance:o,count:1,state:s},i.set(a,o)}}},M:function(e,t){d3.M(e,t);var n=f3;if(n&&e){var r=hn(n).hoistableScripts,i=y3(e),a=r.get(i);a||((a=n.querySelector(b3(i)))||(e=p({src:e,async:!0,type:`module`},t),(t=c3.get(i))&&w3(e,t),a=n.createElement(`script`),V(a),r4(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}};var f3=typeof document>`u`?null:document;function p3(e,t,n){var r=f3;if(r&&typeof t==`string`&&t){var i=sr(t);i=`link[rel="`+e+`"][href="`+i+`"]`,typeof n==`string`&&(i+=`[crossorigin="`+n+`"]`),l3.has(i)||(l3.add(i),e={rel:e,crossOrigin:n,href:t},r.querySelector(i)===null&&(t=r.createElement(`link`),r4(t,`link`,e),V(t),r.head.appendChild(t)))}}function m3(e,t,n,r){var i=(i=R.current)?u3(i):null;if(!i)throw Error(a(446));switch(e){case`meta`:case`title`:return null;case`style`:return typeof n.precedence==`string`&&typeof n.href==`string`?(t=h3(n.href),n=hn(i).hoistableStyles,(r=n.get(t))||(r={type:`style`,instance:null,count:0,state:null},n.set(t,r)),r):{type:`void`,instance:null,count:0,state:null};case`link`:if(n.rel===`stylesheet`&&typeof n.href==`string`&&typeof n.precedence==`string`){e=h3(n.href);var o=hn(i).hoistableStyles,s=o.get(e);if(s||(i=i.ownerDocument||i,s={type:`stylesheet`,instance:null,count:0,state:{loading:0,preload:null}},o.set(e,s),(o=i.querySelector(g3(e)))&&!o._p&&(s.instance=o,s.state.loading=5),c3.has(e)||(n={rel:`preload`,as:`style`,href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},c3.set(e,n),o||v3(i,e,n,s.state))),t&&r===null)throw Error(a(528,``));return s}if(t&&r!==null)throw Error(a(529,``));return null;case`script`:return t=n.async,typeof(n=n.src)==`string`&&t&&typeof t!=`function`&&typeof t!=`symbol`?(t=y3(n),n=hn(i).hoistableScripts,(r=n.get(t))||(r={type:`script`,instance:null,count:0,state:null},n.set(t,r)),r):{type:`void`,instance:null,count:0,state:null};default:throw Error(a(444,e))}}function h3(e){return`href="`+sr(e)+`"`}function g3(e){return`link[rel="stylesheet"][`+e+`]`}function _3(e){return p({},e,{"data-precedence":e.precedence,precedence:null})}function v3(e,t,n,r){e.querySelector(`link[rel="preload"][as="style"][`+t+`]`)?r.loading=1:(t=e.createElement(`link`),r.preload=t,t.addEventListener(`load`,function(){return r.loading|=1}),t.addEventListener(`error`,function(){return r.loading|=2}),r4(t,`link`,n),V(t),e.head.appendChild(t))}function y3(e){return`[src="`+sr(e)+`"]`}function b3(e){return`script[async]`+e}function x3(e,t,n){if(t.count++,t.instance===null)switch(t.type){case`style`:var r=e.querySelector(`style[data-href~="`+sr(n.href)+`"]`);if(r)return t.instance=r,V(r),r;var i=p({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement(`style`),V(r),r4(r,`style`,i),S3(r,n.precedence,e),t.instance=r;case`stylesheet`:i=h3(n.href);var o=e.querySelector(g3(i));if(o)return t.state.loading|=4,t.instance=o,V(o),o;r=_3(n),(i=c3.get(i))&&C3(r,i),o=(e.ownerDocument||e).createElement(`link`),V(o);var s=o;return s._p=new Promise(function(e,t){s.onload=e,s.onerror=t}),r4(o,`link`,r),t.state.loading|=4,S3(o,n.precedence,e),t.instance=o;case`script`:return o=y3(n.src),(i=e.querySelector(b3(o)))?(t.instance=i,V(i),i):(r=n,(i=c3.get(o))&&(r=p({},n),w3(r,i)),e=e.ownerDocument||e,i=e.createElement(`script`),V(i),r4(i,`link`,r),e.head.appendChild(i),t.instance=i);case`void`:return null;default:throw Error(a(443,t.type))}else t.type===`stylesheet`&&!(t.state.loading&4)&&(r=t.instance,t.state.loading|=4,S3(r,n.precedence,e));return t.instance}function S3(e,t,n){for(var r=n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`),i=r.length?r[r.length-1]:null,a=i,o=0;o<r.length;o++){var s=r[o];if(s.dataset.precedence===t)a=s;else if(a!==i)break}a?a.parentNode.insertBefore(e,a.nextSibling):(t=n.nodeType===9?n.head:n).insertBefore(e,t.firstChild)}function C3(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.title??=t.title}function w3(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.integrity??=t.integrity}var T3=null;function E3(e,t,n){if(T3===null){var r=new Map,i=T3=new Map;i.set(n,r)}else i=T3,(r=i.get(n))||(r=new Map,i.set(n,r));if(r.has(e))return r;for(r.set(e,null),n=n.getElementsByTagName(e),i=0;i<n.length;i++){var a=n[i];if(!(a[un]||a[nn]||e===`link`&&a.getAttribute(`rel`)===`stylesheet`)&&a.namespaceURI!==`http://www.w3.org/2000/svg`){var o=a.getAttribute(t)||``;o=e+o;var s=r.get(o);s?s.push(a):r.set(o,[a])}}return r}function e6(e,t,n){(e=e.ownerDocument||e).head.insertBefore(n,t===`title`?e.querySelector(`head > title`):null)}function t6(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case`meta`:case`title`:return!0;case`style`:if(typeof t.precedence!=`string`||typeof t.href!=`string`||t.href===``)break;return!0;case`link`:if(typeof t.rel!=`string`||typeof t.href!=`string`||t.href===``||t.onLoad||t.onError)break;return t.rel!==`stylesheet`||(e=t.disabled,typeof t.precedence==`string`&&e==null);case`script`:if(t.async&&typeof t.async!=`function`&&typeof t.async!=`symbol`&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==`string`)return!0}return!1}function n6(e){return!(e.type===`stylesheet`&&!(e.state.loading&3))}function r6(e,t,n,r){if(n.type===`stylesheet`&&(typeof r.media!=`string`||!1!==matchMedia(r.media).matches)&&!(n.state.loading&4)){if(n.instance===null){var i=h3(r.href),a=t.querySelector(g3(i));if(a){typeof(t=a._p)==`object`&&t&&typeof t.then==`function`&&(e.count++,e=o6.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=a,V(a);return}a=t.ownerDocument||t,r=_3(r),(i=c3.get(i))&&C3(r,i),a=a.createElement(`link`),V(a);var o=a;o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),r4(a,`link`,r),n.instance=a}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&!(n.state.loading&3)&&(e.count++,n=o6.bind(e),t.addEventListener(`load`,n),t.addEventListener(`error`,n))}}var i6=0;function a6(e,t){return e.stylesheets&&e.count===0&&c6(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var r=setTimeout(function(){if(e.stylesheets&&c6(e,e.stylesheets),e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}},6e4+t);0<e.imgBytes&&i6===0&&(i6=62500*o4());var i=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&c6(e,e.stylesheets),e.unsuspend)){var t=e.unsuspend;e.unsuspend=null,t()}},(e.imgBytes>i6?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(i)}}:null}function o6(){if(this.count--,this.count===0&&(this.imgCount===0||!this.waitingForImages)){if(this.stylesheets)c6(this,this.stylesheets);else if(this.unsuspend){var e=this.unsuspend;this.unsuspend=null,e()}}}var s6=null;function c6(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,s6=new Map,t.forEach(l6,e),s6=null,o6.call(e))}function l6(e,t){if(!(t.state.loading&4)){var n=s6.get(e);if(n)var r=n.get(null);else{n=new Map,s6.set(e,n);for(var i=e.querySelectorAll(`link[data-precedence],style[data-precedence]`),a=0;a<i.length;a++){var o=i[a];(o.nodeName===`LINK`||o.getAttribute(`media`)!==`not all`)&&(n.set(o.dataset.precedence,o),r=o)}r&&n.set(null,r)}i=t.instance,o=i.getAttribute(`data-precedence`),(a=n.get(o)||r)===r&&n.set(null,i),n.set(o,i),this.count++,r=o6.bind(this),i.addEventListener(`load`,r),i.addEventListener(`error`,r),a?a.parentNode.insertBefore(i,a.nextSibling):(e=e.nodeType===9?e.head:e).insertBefore(i,e.firstChild),t.state.loading|=4}}var u6={$$typeof:x,Provider:null,Consumer:null,_currentValue:N,_currentValue2:N,_threadCount:0};function d6(e,t,n,r,i,a,o,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=vt(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=vt(0),this.hiddenUpdates=vt(null),this.identifierPrefix=r,this.onUncaughtError=i,this.onCaughtError=a,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.incompleteTransitions=new Map}function f6(e,t,n,r,i,a,o,s,c,l,u,d){return e=new d6(e,t,n,o,c,l,u,d,s),t=1,!0===a&&(t|=24),a=rc(3,null,null,t),e.current=a,a.stateNode=e,t=ru(),t.refCount++,e.pooledCache=t,t.refCount++,a.memoizedState={element:r,isDehydrated:n,cache:t},ld(a),e}function p6(e,t,n,r,i,a){i=function(e){return e?e=tc:tc}(i),r.context===null?r.context=i:r.pendingContext=i,r=dd(t),r.payload={element:n},(a=a===void 0?null:a)!==null&&(r.callback=a),(n=fd(e,r,t))!==null&&(fv(n,e,t),pd(n,e,t))}function m6(e,t){if((e=e.memoizedState)!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function h6(e,t){m6(e,t),(e=e.alternate)&&m6(e,t)}function g6(e){if(e.tag===13||e.tag===31){var t=Ts(e,67108864);t!==null&&fv(t,e,67108864),h6(e,67108864)}}function _6(e){if(e.tag===13||e.tag===31){var t=uv();t=wt(t);var n=Ts(e,t);n!==null&&fv(n,e,t),h6(e,t)}}var v6=!0;function y6(e,t,n,r){var i=A.T;A.T=null;var a=M.p;try{M.p=2,x6(e,t,n,r)}finally{M.p=a,A.T=i}}function b6(e,t,n,r){var i=A.T;A.T=null;var a=M.p;try{M.p=8,x6(e,t,n,r)}finally{M.p=a,A.T=i}}function x6(e,t,n,r){if(v6){var i=S6(r);if(i===null)y2(e,t,r,C6,n),sb(e,r);else if(lb(i,e,t,n,r))r.stopPropagation();else if(sb(e,r),t&4&&-1<ob.indexOf(e)){for(;i!==null;){var a=pn(i);if(a!==null)switch(a.tag){case 3:if((a=a.stateNode).current.memoizedState.isDehydrated){var o=pt(a.pendingLanes);if(o!==0){var s=a;for(s.pendingLanes|=2,s.entangledLanes|=2;o;){var c=1<<31-st(o);s.entanglements[1]|=c,o&=~c}Q(a),!(J&6)&&(T0=Se()+500,e2(0,!1))}}break;case 31:case 13:(s=Ts(a,2))!==null&&fv(s,a,2),_v(),h6(a,2)}if((a=S6(r))===null&&y2(e,t,r,C6,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else y2(e,t,r,null,n)}}function S6(e){return e=wr(e),w6(e)}var C6=null;function w6(e){if(C6=null,(e=fn(e))!==null){var t=o(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if((e=s(t))!==null)return e;e=null}else if(n===31){if((e=c(t))!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return C6=e,null}function T6(e){switch(e){case`beforetoggle`:case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`resize`:case`seeked`:case`submit`:case`toggle`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 2;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`scroll`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 8;case`message`:switch(Ce()){case we:return 2;case Te:return 8;case Ee:case et:return 32;case tt:return 268435456;default:return 32}default:return 32}}var E6=!1,eb=null,tb=null,nb=null,rb=new Map,ib=new Map,ab=[],ob=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);function sb(e,t){switch(e){case`focusin`:case`focusout`:eb=null;break;case`dragenter`:case`dragleave`:tb=null;break;case`mouseover`:case`mouseout`:nb=null;break;case`pointerover`:case`pointerout`:rb.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:ib.delete(t.pointerId)}}function cb(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=pn(t))!==null&&g6(t),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function lb(e,t,n,r,i){switch(t){case`focusin`:return eb=cb(eb,e,t,n,r,i),!0;case`dragenter`:return tb=cb(tb,e,t,n,r,i),!0;case`mouseover`:return nb=cb(nb,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return rb.set(a,cb(rb.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,ib.set(a,cb(ib.get(a)||null,e,t,n,r,i)),!0}return!1}function ub(e){var t=fn(e.target);if(t!==null){var n=o(t);if(n!==null){if((t=n.tag)===13){if((t=s(n))!==null){e.blockedOn=t,en(e.priority,function(){_6(n)});return}}else if(t===31){if((t=c(n))!==null){e.blockedOn=t,en(e.priority,function(){_6(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function db(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=S6(e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);Cr=r,n.target.dispatchEvent(r),Cr=null}else return(t=pn(n))!==null&&g6(t),e.blockedOn=n,!1;t.shift()}return!0}function fb(e,t,n){db(e)&&n.delete(t)}function pb(){E6=!1,eb!==null&&db(eb)&&(eb=null),tb!==null&&db(tb)&&(tb=null),nb!==null&&db(nb)&&(nb=null),rb.forEach(fb),ib.forEach(fb)}function mb(e,n){e.blockedOn===n&&(e.blockedOn=null,E6||(E6=!0,t.unstable_scheduleCallback(t.unstable_NormalPriority,pb)))}var hb=null;function gb(e){hb!==e&&(hb=e,t.unstable_scheduleCallback(t.unstable_NormalPriority,function(){hb===e&&(hb=null);for(var t=0;t<e.length;t+=3){var n=e[t],r=e[t+1],i=e[t+2];if(typeof r!=`function`){if(w6(r||n)===null)continue;break}var a=pn(n);a!==null&&(e.splice(t,3),t-=3,xm(a,{pending:!0,data:i,method:n.method,action:r},r,i))}}))}function _b(e){function t(t){return mb(t,e)}eb!==null&&mb(eb,e),tb!==null&&mb(tb,e),nb!==null&&mb(nb,e),rb.forEach(t),ib.forEach(t);for(var n=0;n<ab.length;n++){var r=ab[n];r.blockedOn===e&&(r.blockedOn=null)}for(;0<ab.length&&(n=ab[0]).blockedOn===null;)ub(n),n.blockedOn===null&&ab.shift();if((n=(e.ownerDocument||e).$$reactFormReplay)!=null)for(r=0;r<n.length;r+=3){var i=n[r],a=n[r+1],o=i[rn]||null;if(typeof a==`function`)o||gb(n);else if(o){var s=null;if(a&&a.hasAttribute(`formAction`)){if(i=a,o=a[rn]||null)s=o.formAction;else if(w6(i)!==null)continue}else s=o.action;typeof s==`function`?n[r+1]=s:(n.splice(r,3),r-=3),gb(n)}}}function vb(){function e(e){e.canIntercept&&e.info===`react-transition`&&e.intercept({handler:function(){return new Promise(function(e){return i=e})},focusReset:`manual`,scroll:`manual`})}function t(){i!==null&&(i(),i=null),r||setTimeout(n,20)}function n(){if(!r&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:`react-transition`,history:`replace`})}}if(typeof navigation==`object`){var r=!1,i=null;return navigation.addEventListener(`navigate`,e),navigation.addEventListener(`navigatesuccess`,t),navigation.addEventListener(`navigateerror`,t),setTimeout(n,100),function(){r=!0,navigation.removeEventListener(`navigate`,e),navigation.removeEventListener(`navigatesuccess`,t),navigation.removeEventListener(`navigateerror`,t),i!==null&&(i(),i=null)}}}function yb(e){this._internalRoot=e}bb.prototype.render=yb.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(a(409));p6(t.current,uv(),e,t,null,null)},bb.prototype.unmount=yb.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;p6(e.current,2,null,e,null,null),_v(),t[an]=null}};function bb(e){this._internalRoot=e}bb.prototype.unstable_scheduleHydration=function(e){if(e){var t=Et();e={blockedOn:null,target:e,priority:t};for(var n=0;n<ab.length&&t!==0&&t<ab[n].priority;n++);ab.splice(n,0,e),n===0&&ub(e)}};var xb=r.version;if(xb!==`19.2.8`)throw Error(a(527,xb,`19.2.8`));M.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(a(188)):(e=Object.keys(e).join(`,`),Error(a(268,e)));return e=u(t),e=e===null?null:f(e),e=e===null?null:e.stateNode};var Sb={bundleType:0,version:`19.2.8`,rendererPackageName:`react-dom`,currentDispatcherRef:A,reconcilerVersion:`19.2.8`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var Cb=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Cb.isDisabled&&Cb.supportsFiber)try{it=Cb.inject(Sb),at=Cb}catch{}}e.createRoot=function(e,t){if(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)throw Error(a(299));var n=!1,r=``,i=hh,o=gh,s=_h;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onUncaughtError!==void 0&&(i=t.onUncaughtError),t.onCaughtError!==void 0&&(o=t.onCaughtError),t.onRecoverableError!==void 0&&(s=t.onRecoverableError)),t=f6(e,1,!1,null,null,n,r,null,i,o,s,vb),e[an]=t.current,_2(e),new yb(t)}})),N=t(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=M()})),P=e(n(),1);n();var ie=N(),F={wrapper:`_wrapper_1xh50_2`,header:`_header_1xh50_10`,headerActions:`_headerActions_1xh50_21`,title:`_title_1xh50_27`,panelGroup:`_panelGroup_1xh50_36`,panelToggle:`_panelToggle_1xh50_43`,helpToggle:`_helpToggle_1xh50_66`,helpButtonWrapper:`_helpButtonWrapper_1xh50_93`,helpTogglePulsing:`_helpTogglePulsing_1xh50_97`,helpPulse:`_helpPulse_1xh50_168`,helpHint:`_helpHint_1xh50_112`,helpHintFading:`_helpHintFading_1xh50_139`,helpHintKbd:`_helpHintKbd_1xh50_144`,resizeHandle:`_resizeHandle_1xh50_153`},I=e=>{try{return!new DOMParser().parseFromString(e.trim(),`text/xml`).querySelector(`parsererror`)}catch{return!1}},L=e=>{try{return JSON.parse(e),!0}catch{return!1}},ae=e=>e.trim()?L(e)?{valid:!0,error:null,type:`json`}:I(e)?{valid:!0,error:null,type:`xml`}:{valid:!1,error:`Invalid JSON/XML format`,type:null}:{valid:!0,error:null,type:null},oe=e=>{try{let t=JSON.parse(e);return JSON.stringify(t,null,2)}catch{return e}},R=`playground-panel-name`;function se(e,t=globalThis.document){return t?.querySelector(`meta[name="${R}"]`)?.content?.trim()||e}var ce=()=>{let[e,t]=P.useState([]),n=P.useRef(0),r=P.useRef(new Set);return P.useEffect(()=>()=>{r.current.forEach(clearTimeout)},[]),{toasts:e,addToast:P.useCallback((e,i=`info`,a)=>{let o=++n.current;t(t=>[...t,{id:o,message:e,type:i,action:a?.action}]);let s=setTimeout(()=>{r.current.delete(s),t(e=>e.filter(e=>e.id!==o))},a?.durationMs??3e3);r.current.add(s)},[]),removeToast:P.useCallback(e=>{t(t=>t.filter(t=>t.id!==e))},[])}},le=(e,t)=>{let n=P.useCallback(()=>{try{let n=window.localStorage.getItem(e);return n?JSON.parse(n):t}catch{return t}},[e]),[r,i]=P.useState(n);return P.useEffect(()=>{i(n())},[e]),P.useEffect(()=>{try{window.localStorage.setItem(e,JSON.stringify(r))}catch(t){console.error(`Error setting localStorage key "${e}":`,t)}},[e,r]),P.useEffect(()=>{let t=t=>{(t.key===e||t.key===null)&&i(n())};return window.addEventListener(`storage`,t),()=>window.removeEventListener(`storage`,t)},[e,n]),P.useEffect(()=>{let e=()=>i(n());return window.addEventListener(`focus`,e),document.addEventListener(`visibilitychange`,e),()=>{window.removeEventListener(`focus`,e),document.removeEventListener(`visibilitychange`,e)}},[n]),[r,i]},z=2e4,ue=[{path:`/json-path`,label:`JSON-Path`,title:`JSON-Path Playground`,wsPath:`/ws/json/path`,storageKeyPayload:`jsonpath-last-payload`,storageKeyHistory:`jsonpath-command-history`,storageKeyTab:`jsonpath-right-tab`,storageKeyHelpTopic:`jsonpath-help-topic`,supportsUpload:!0,supportsHelp:!0,helpContentProfile:`json-path`,tabs:[`payload`]},{path:`/`,label:`Minigraph`,title:`Minigraph Playground`,titleFromServer:!0,wsPath:`/ws/graph/playground`,storageKeyPayload:`minigraph-last-payload`,storageKeyHistory:`minigraph-command-history`,storageKeyTab:`minigraph-right-tab`,storageKeySavedGraphs:`minigraph-saved-graphs`,storageKeyHelpTopic:`minigraph-help-topic`,supportsClipboard:!0,supportsHelp:!0,helpContentProfile:`minigraph`,supportsAuthoring:!0,supportsGraphRun:!0,supportsSessionCollaboration:!0,tabs:[`graph`,`graph-data`]}],de={json_simple:JSON.stringify({name:`John Doe`,age:30,city:`New York`},null,2),json_nested:JSON.stringify({user:{name:`Jane Smith`,profile:{email:`jane@example.com`,address:{city:`San Francisco`,country:`USA`}}}},null,2),json_array:JSON.stringify([{id:1,name:`Item 1`,status:`active`},{id:2,name:`Item 2`,status:`pending`},{id:3,name:`Item 3`,status:`inactive`}],null,2),xml_simple:`<?xml version="1.0" encoding="UTF-8"?>
<person>
  <name>John Doe</name>
  <age>30</age>
  <city>New York</city>
</person>`,xml_nested:`<?xml version="1.0" encoding="UTF-8"?>
<user>
  <name>Jane Smith</name>
  <profile>
    <email>jane@example.com</email>
    <address>
      <city>San Francisco</city>
      <country>USA</country>
    </address>
  </profile>
</user>`,xml_array:`<?xml version="1.0" encoding="UTF-8"?>
<items>
  <item>
    <id>1</id>
    <name>Item 1</name>
    <status>active</status>
  </item>
  <item>
    <id>2</id>
    <name>Item 2</name>
    <status>pending</status>
  </item>
  <item>
    <id>3</id>
    <name>Item 3</name>
    <status>inactive</status>
  </item>
</items>`};function fe(e){return`ws://${window.location.host}${e}`}var B=O();function pe(e,t,n,r){let i=e[t]??{phase:`idle`,connectionEpoch:null,messages:[]},a=[...i.messages,{id:n,raw:r}];return a.length>200&&a.shift(),{...e,[t]:{...i,messages:a}}}function me(e,t){let n=e[t.path]??{phase:`idle`,connectionEpoch:null,messages:[]};switch(t.type){case`CONNECTING`:return{...e,[t.path]:{...n,phase:`connecting`}};case`CONNECTED`:return pe({...e,[t.path]:{...n,phase:`connected`,connectionEpoch:t.id}},t.path,t.id,t.msg);case`MESSAGE_RECEIVED`:return pe(e,t.path,t.id,t.msg);case`DISCONNECTED`:return pe({...e,[t.path]:{...n,phase:`idle`}},t.path,t.id,t.msg);case`CONNECT_ERROR`:return{...e,[t.path]:{...n,phase:`idle`}};case`CLEAR_MESSAGES`:return{...e,[t.path]:{...n,messages:[]}};default:return e}}var he=P.createContext(null);function ge({children:e}){let[t,n]=P.useReducer(me,{}),r=P.useRef({}),i=P.useRef({}),a=P.useRef({});P.useEffect(()=>()=>{Object.entries(r.current).forEach(([e,t])=>{t?.close();let n=i.current[e];n&&clearInterval(n)})},[]);let o=e=>fe(e),s=e=>(a.current[e]=(a.current[e]??0)+1,a.current[e]),c=()=>{let e=new Date,t=e=>String(e).padStart(2,`0`);return`${t(e.getHours())}:${t(e.getMinutes())}:${t(e.getSeconds())}`},l=(e,t)=>JSON.stringify({type:e,message:t,time:c()}),u=e=>{try{let t=JSON.parse(e);if(typeof t==`object`&&t){let e=t.type;return e===`ping`||e===`pong`}}catch{}return!1},d=P.useCallback((e,t)=>{if(!window.WebSocket){t?.(`WebSocket not supported by your browser`,`error`);return}let a=r.current[e];if(a&&(a.readyState===WebSocket.OPEN||a.readyState===WebSocket.CONNECTING)){t?.(`Already connected`,`error`);return}n({type:`CONNECTING`,path:e});let c=new WebSocket(o(e));r.current[e]=c,c.onopen=()=>{n({type:`CONNECTED`,path:e,id:s(e),msg:l(`info`,`connected`)}),t?.(`Connected to WebSocket`,`success`),c.send(JSON.stringify({type:`welcome`})),i.current[e]=setInterval(()=>{c.readyState===WebSocket.OPEN&&c.send(l(`ping`,`keep alive`))},z)},c.onmessage=t=>{u(t.data)||n({type:`MESSAGE_RECEIVED`,path:e,id:s(e),msg:t.data})},c.onerror=()=>{n({type:`CONNECT_ERROR`,path:e})},c.onclose=a=>{let o=i.current[e];o&&(clearInterval(o),i.current[e]=null),n({type:`DISCONNECTED`,path:e,id:s(e),msg:l(`info`,`disconnected - (${a.code}) ${a.reason}`)}),t?.(`Disconnected from WebSocket`,`info`),r.current[e]===c&&(r.current[e]=null)}},[]),f=P.useCallback(e=>{let t=r.current[e];t?t.close():n({type:`MESSAGE_RECEIVED`,path:e,id:s(e),msg:l(`error`,`already disconnected`)})},[]);P.useEffect(()=>(ue.forEach(e=>{d(e.wsPath)}),()=>{ue.forEach(e=>{let t=r.current[e.wsPath];t&&t.close()})}),[]);let p=P.useCallback((e,t)=>{let n=r.current[e];return n&&n.readyState===WebSocket.OPEN?(n.send(t),!0):!1},[]),m=P.useCallback((e,t)=>{n({type:`MESSAGE_RECEIVED`,path:e,id:s(e),msg:t})},[]),h=P.useCallback(e=>{n({type:`CLEAR_MESSAGES`,path:e})},[]),[g,_]=P.useState({}),v=P.useCallback((e,t)=>{_(n=>{if(t===null){let t={...n};return delete t[e],t}return{...n,[e]:t}})},[]),y=P.useCallback(e=>g[e]??null,[g]),b=P.useCallback(e=>{let t=g[e]??null;return t!==null&&_(t=>{let n={...t};return delete n[e],n}),t},[g]),x=P.useCallback(e=>t[e]??{phase:`idle`,connectionEpoch:null,messages:[]},[t]),S=P.useMemo(()=>({getSlot:x,connect:d,disconnect:f,send:p,appendMessage:m,clearMessages:h,setPendingPayload:v,peekPendingPayload:y,takePendingPayload:b}),[x,d,f,p,m,h,v,y,b]);return B.jsx(he.Provider,{value:S,children:e})}function _e(){let e=P.useContext(he);if(!e)throw Error(`useWebSocketContext must be used inside <WebSocketProvider>`);return e}var ve=e=>{try{let t=JSON.parse(e);return{type:t.type||`info`,message:t.message||e,time:t.time,raw:e}}catch{return{type:`raw`,message:e,time:null,raw:e}}},ye=e=>({info:`ℹ️`,error:`❌`,ping:`🔄`,welcome:`👋`,raw:``})[e]??`•`,be=e=>{try{let t=JSON.parse(e);if(typeof t==`object`&&t)return{isJSON:!0,data:t}}catch{}return{isJSON:!1,data:null}};function xe(e){if(!e.includes(`Graph exported to `))return null;let t=Ce(e);if(!t)return null;let n=t.split(`/`)[4];return n?{graphName:n,apiPath:t}:null}function Se(e){let t=be(e);return!t.isJSON||(t.data.type,!1)}function Ce(e){let t=e.match(/\/api\/graph\/model\/([^\s'"]+)/);return t?t[0]:null}function we(e){return Se(e)?Ce(e)!==null:!1}function Te(e){let t=e.match(/\/api\/json\/content\/([\w-]+)/);return t?t[0]:null}function Ee(e){let t=e.match(/Large payload \((\d+)\)\s*->\s*GET\s+(\/api\/inspect\/[^\s]+)/i);if(!t)return null;let n=parseInt(t[1],10),r=t[2];return{apiPath:r,byteSize:n,filename:`${r.split(`/`).filter(Boolean).pop()??`payload`}.json`}}function et(e){if(!e.startsWith(`> `))return!1;let t=e.slice(2).trim().toLowerCase();return t===`help`||t.startsWith(`help `)?!0:t.startsWith(`describe `)?!t.slice(9).trim().startsWith(`graph`):!1}function tt(e){if(!e.startsWith(`> `)||!e.slice(2).trimStart().toLowerCase().startsWith(`import graph from `))return null;let t=e.slice(2).trimStart().slice(18).trim();return t.length>0?t:null}var nt=/^node ([A-Za-z0-9_-]+) created$/i,rt=/^node ([A-Za-z0-9_-]+) already exists$/i,it=/^node ([A-Za-z0-9_-]+) updated$/i,at=/^node ([A-Za-z0-9_-]+) deleted$/i,ot=/^node ([A-Za-z0-9_-]+) connected to ([A-Za-z0-9_-]+)$/i,st=/^node ([A-Za-z0-9_-]+) not found$/i,ct=/^Source and target nodes must be different$/i,lt=/^Syntax: connect \{node-A\} to \{node-B\} with \{relation\}$/i,ut=/^ERROR: (.+)$/;function dt(e){let t=e.trim();if(t.startsWith(`> `))return null;let n=t.match(nt);if(n)return{status:`accepted`,action:`create-node`,alias:n[1],targetAlias:null,message:t};let r=t.match(rt);if(r)return{status:`rejected`,action:`create-node`,alias:r[1],targetAlias:null,message:t};let i=t.match(it);if(i)return{status:`accepted`,action:`edit-node`,alias:i[1],targetAlias:null,message:t};let a=t.match(at);if(a)return{status:`accepted`,action:`delete-node`,alias:a[1],targetAlias:null,message:t};let o=t.match(ot);if(o)return{status:`accepted`,action:`create-connection`,alias:o[1],targetAlias:o[2],message:t};let s=t.match(st);return s?{status:`rejected`,action:null,alias:s[1],targetAlias:null,message:t}:ct.test(t)||lt.test(t)?{status:`rejected`,action:`create-connection`,alias:null,targetAlias:null,message:t}:t.match(ut)?{status:`error`,action:null,alias:null,targetAlias:null,message:t}:null}function ft(e){if(!Se(e)||e.startsWith(`> `)||we(e))return null;let t=e.toLowerCase();return t.includes(`graph model imported as draft`)?`import-graph`:t.includes(` -> `)&&t.includes(`removed`)||t.startsWith(`node `)&&(t.includes(` created`)||t.includes(` updated`)||t.includes(` deleted`)||t.includes(` connected to `)||t.includes(` imported from `)||t.includes(` overwritten by node from `))?`node-mutation`:null}var pt={command:``,historyIndex:-1,draftCommand:``};function mt(e,t){switch(t.type){case`SET_COMMAND`:return{...e,command:t.value,historyIndex:-1,draftCommand:``};case`CLEAR_COMMAND`:return{...e,command:``,historyIndex:-1,draftCommand:``};case`SET_HISTORY_INDEX`:return{...e,historyIndex:t.index,command:t.command};case`ENTER_HISTORY`:return{...e,historyIndex:0,command:t.command,draftCommand:e.command};case`EXIT_HISTORY`:return{...e,historyIndex:-1,command:e.draftCommand,draftCommand:``};default:return e}}function ht({wsPath:e,storageKeyHistory:t,payload:n,addToast:r,bus:i,handleLocalCommand:a}){let o=_e(),{phase:s,connectionEpoch:c,messages:l}=o.getSlot(e),u=s===`connected`,d=s===`connecting`,[f,p]=P.useReducer(mt,pt),{command:m,historyIndex:h}=f,[g,_]=le(t,[]),v=P.useRef(null),y=P.useRef(!1);P.useEffect(()=>{v.current&&(v.current.scrollTop=v.current.scrollHeight)},[l]);let b=P.useCallback(()=>{o.connect(e,r)},[o,e,r]),x=P.useCallback(()=>{o.disconnect(e)},[o,e]),S=P.useCallback(()=>{if(s!==`connected`)return;let t=m.trim();t.length!==0&&(a?.(t)===!0?(g[0]!==t&&_(e=>[t,...e].slice(0,50)),o.appendMessage(e,`> `+t),p({type:`CLEAR_COMMAND`})):(o.send(e,t),g[0]!==t&&_(e=>[t,...e].slice(0,50)),t===`load`&&(n.length===0?o.appendMessage(e,`ERROR: please paste JSON/XML payload in input text area`):o.send(e,n)),p({type:`CLEAR_COMMAND`})))},[o,e,s,m,n,g,_,a]),C=P.useCallback(e=>{if(e.key===`ArrowUp`){if(e.preventDefault(),g.length===0)return;if(h===-1)p({type:`ENTER_HISTORY`,command:g[0]});else if(h<g.length-1){let e=h+1;p({type:`SET_HISTORY_INDEX`,index:e,command:g[e]})}}else if(e.key===`ArrowDown`){if(e.preventDefault(),h<=0)h===0&&p({type:`EXIT_HISTORY`});else{let e=h-1;p({type:`SET_HISTORY_INDEX`,index:e,command:g[e]})}}},[g,h]);P.useEffect(()=>{if(i)return i.on(`upload.contentPath`,t=>{if(!y.current)return;if(y.current=!1,n.length===0){o.appendMessage(e,`ERROR: please paste JSON/XML payload in the input text area`);return}let i;try{i=JSON.stringify(JSON.parse(n))}catch{o.appendMessage(e,`ERROR: payload is not valid JSON — cannot upload`);return}fetch(t.uploadPath,{method:`POST`,headers:{"Content-Type":`application/json`},body:i}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);r(`Payload uploaded successfully`,`success`)}).catch(t=>{o.appendMessage(e,`ERROR: upload failed — ${t.message}`),r(`Upload failed: ${t.message}`,`error`)})})},[i,n,e,o,r]),P.useEffect(()=>{if(i||!y.current||l.length===0)return;let t=Te(l[l.length-1].raw),a;if(t){if(y.current=!1,n.length===0)o.appendMessage(e,`ERROR: please paste JSON/XML payload in the input text area`);else{try{a=JSON.stringify(JSON.parse(n))}catch{o.appendMessage(e,`ERROR: payload is not valid JSON — cannot upload`);return}fetch(t,{method:`POST`,headers:{"Content-Type":`application/json`},body:a}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);r(`Payload uploaded successfully`,`success`)}).catch(t=>{o.appendMessage(e,`ERROR: upload failed — ${t.message}`),r(`Upload failed: ${t.message}`,`error`)})}}},[i,l,n,e,o,r]);let w=P.useCallback(()=>{s===`connected`&&(n.length===0?r(`Nothing to upload — paste a JSON payload first`,`error`):(y.current=!0,o.send(e,`upload`)))},[o,e,s,n,r]),T=P.useCallback(t=>s===`connected`&&o.send(e,t),[o,e,s]),E=P.useCallback(()=>{navigator.clipboard.writeText(l.map(e=>e.raw).join(`
`)),r(`Console copied to clipboard!`,`success`)},[l,r]),ee=P.useCallback(()=>{o.clearMessages(e),r(`Console cleared`,`info`)},[o,e,r]),D=P.useCallback(t=>{o.appendMessage(e,t)},[o,e]);return{connected:u,connecting:d,connectionEpoch:c,messages:l,command:m,setCommand:P.useCallback(e=>p({type:`SET_COMMAND`,value:e}),[]),connect:b,disconnect:x,sendCommand:S,handleKeyDown:C,consoleRef:v,copyMessages:E,clearMessages:ee,uploadPayload:w,sendRawText:T,appendMessage:D,history:g}}function gt(e){let[t,n]=P.useState(()=>window.matchMedia(e).matches);return P.useEffect(()=>{let t=window.matchMedia(e),r=e=>n(e.matches);return t.addEventListener(`change`,r),()=>t.removeEventListener(`change`,r)},[e]),t}function _t(e,t,n){let r=t.includes(n)?n:t[0]??`graph`;return typeof e==`string`&&t.includes(e)?e:r}function vt(e){return typeof e==`object`&&e&&Array.isArray(e.nodes)&&e.nodes.length>0?e:null}function yt(e,t,n,r,i){let[a,o]=P.useState(null),[s,c]=le(i,n),l=_t(s,r,n),[u,d]=P.useState(!1),f=P.useCallback(e=>{c(t=>{let i=_t(t,r,n);return _t(typeof e==`function`?e(i):e,r,n)})},[c,r,n]);P.useEffect(()=>{s!==l&&c(l)},[s,l,c]);let p=P.useRef(e);P.useEffect(()=>{p.current=e},[e]);let m=P.useRef(!1);P.useEffect(()=>{m.current=a!==null},[a]);let h=P.useRef(null);P.useEffect(()=>{if(!e){o(null);return}let t=new AbortController;return o(null),fetch(e,{signal:t.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{let t=vt(e);t&&(o(t),f(`graph`))}).catch(()=>{}),()=>{t.abort()}},[e]);let g=P.useCallback(()=>{let e=p.current;if(!e)return;h.current?.abort();let n=new AbortController;h.current=n,d(!0),fetch(e,{signal:n.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{let t=vt(e),n=t!==null&&!m.current;o(t),n&&f(`graph`),d(!1)}).catch(e=>{e.name!==`AbortError`&&(t(`Graph refresh failed: ${e.message}`,`error`),d(!1))})},[]);return P.useEffect(()=>()=>{h.current?.abort()},[]),{graphData:a,setGraphData:o,rightTab:l,setRightTab:f,isRefreshing:u,refetchGraph:g}}function bt({bus:e,hasGraph:t,connected:n,refetchGraph:r,clearGraph:i,addToast:a}){let o=P.useRef(null),s=P.useRef(t),c=P.useRef(n),l=P.useRef(r);P.useEffect(()=>{s.current=t},[t]),P.useEffect(()=>{c.current=n},[n]),P.useEffect(()=>{l.current=r},[r]),P.useEffect(()=>{!n&&o.current!==null&&(clearTimeout(o.current),o.current=null)},[n]),P.useEffect(()=>e.on(`graph.mutation`,e=>{c.current&&(e.mutationType===`import-graph`?(o.current!==null&&(clearTimeout(o.current),o.current=null),l.current(),a(`Graph imported — refreshing view…`,`info`)):(o.current!==null&&clearTimeout(o.current),o.current=setTimeout(()=>{o.current=null,c.current&&(l.current(),a(s.current?`Graph updated — refreshing…`:`Graph updated — opening Graph tab…`,`info`))},300)))}),[e,a]),P.useEffect(()=>e.on(`session.reset`,()=>{o.current!==null&&(clearTimeout(o.current),o.current=null),i()}),[e,i]),P.useEffect(()=>()=>{o.current!==null&&clearTimeout(o.current)},[])}function xt(e){let t=e.trim(),n=t.toLowerCase();if(n===`help`||n.startsWith(`help `))return t.replace(/^help\s*/i,``).trim().toLowerCase();let[r,i,a,...o]=n.split(/\s+/);return r===`describe`&&i===`skill`&&a!==void 0&&o.length===0?a.replace(/\./g,`-`):null}var St=Object.fromEntries(Object.entries(Object.assign({"../../../src/main/resources/help/help connect.md":`Connect two nodes
-----------------
Create a directional connection from one node to another with a descriptive
relation label.

Syntax
------
\`\`\`
connect {node-A} to {node-B} with {relation}
\`\`\`

Example
-------
\`\`\`
connect root to fetcher with fetch
\`\`\`

Notes
-----
- Connections are directional: 'connect a to b' is different from
  'connect b to a'.
- The relation is a free-form descriptive label (e.g. done, fetch, provider);
  it is not interpreted for skill routing. For data-entity nodes, meaningful
  relation names capture enterprise knowledge.
- Multiple outgoing connections from one node fork traversal into parallel
  branches, one per connection. Synchronize them with a graph.join node
  (see 'help graph-join').
- Every node must connect to at least one other node: a graph with orphan
  nodes cannot be exported for deployment (see 'help export'). Wire config
  nodes (Dictionary, Provider) and data entities under a graph.island node
  so no node is left unconnected (see 'help graph-island').
`,"../../../src/main/resources/help/help create.md":`Create a node
-------------
Add a node to the current graph model. This is a multi-line command: enter
all lines as one block.

Syntax
------
\`\`\`
create node {name}
with type {type}
with properties
{key1}={value1}
{key2}={value2}
\`\`\`

Example
-------
\`\`\`
create node root
with type Root
with properties
name=helloworld
purpose=Demo graph
\`\`\`

Notes
-----
- Node names are matched case-insensitively; use lowercase letters, digits
  and hyphen. The names 'root' and 'end' are reserved: the root node must be
  named 'root' and the end node must be named 'end'.
- Types are descriptive labels, conventionally Capitalized (e.g. Root, End,
  Provider, Dictionary, Fetcher, Island). The type and properties are used
  and validated by the node's skill, if any.
- A node has zero or one skill, set with skill={route}.
- 'with properties' and the key lines are optional. Property values act as
  defaults for the instance model.
- A property key may be composite, using the dot-bracket format; a
  key[]=entry line appends one entry to the list "key" (repeat per entry).
  Values may use the Event Script constant syntax, e.g. text(hello),
  int(100), boolean(true).
- Wrap a multi-line value in triple single quotes (''').
- Best practice: give the root node a "name" property (the graph name) and a
  "purpose" property describing the use case as a one-liner.
`,"../../../src/main/resources/help/help data-dictionary.md":`Data Dictionary
---------------
The data-dictionary method separates WHAT data to get from WHERE it comes
from. It uses three kinds of nodes:

1. Dictionary - defines one data attribute (or set of attributes)
   retrievable from a provider
2. Provider - defines the HTTP endpoint that supplies it
3. Fetcher - a node with skill=graph.api.fetcher that names dictionaries and
   makes the call(s) at run time (see 'help graph-api-fetcher')

Dictionary and Provider are CONFIGURATION nodes: they never execute and are
referenced by name (dictionary[]=..., provider=...). Do not leave them
floating - wire them into the knowledge layer under a graph.island node so
the graph carries its own entity-relationship diagram:
root -[contains]-> island -[data]-> dictionary -[provider]-> provider.
See 'help graph-island'.

Dictionary node
---------------
Defines one data attribute retrievable through a Provider.

\`\`\`
create node {name}
with type Dictionary
with properties
purpose={description}
provider={provider-node-name}
input[]={parameter}
input[]={parameter}:{default}
output[]=response.{path} -> result.{key}
\`\`\`

- input[] entries are BARE parameter names, not source -> target mappings
  (the one exception to the mapping rule). An optional :{default} suffix
  supplies a default value, e.g. input[]=detail:true - that is the ONLY
  meaning of ':' here.
- output[] maps the provider's raw HTTP response body (the response.*
  namespace) into the result set (result.{key}) that the fetcher exposes.
  The source path may be a leaf OR an interior node - an interior path maps
  the WHOLE subtree: response.profile.name -> result.name extracts one
  field, while response.profile -> result.profile captures the entire
  profile object and response.accounts -> result.account_numbers an entire
  array.

Example:

\`\`\`
create node person-profile
with type Dictionary
with properties
purpose=full profile record of a person
provider=mdm-profile
input[]=person_id
input[]=detail:true
output[]=response.profile.name -> result.name
output[]=response.profile.address -> result.address
\`\`\`

Provider node
-------------
Defines the HTTP call - the communication contract with the target system.

\`\`\`
create node {name}
with type Provider
with properties
purpose={description}
url={target url}
method={GET | POST | PUT | PATCH | DELETE | HEAD}
feature[]={feature flag}
input[]={source} -> {target}
\`\`\`

- The url may embed {name} path placeholders - each one is filled by an
  input[] line targeting path_parameter.{name}. Standard
  \${config.key:default} substitution also applies to the url.
- input[] sources: a constant (e.g. text(application/json)), a Dictionary
  parameter name (bare), or a state-machine value (model.*). Targets:
  header.{name}, query.{name}, path_parameter.{name}, body.{key} - or the
  whole "body" (e.g. to send a string or an array as the request body).
  Send a credential in a header.{name} target: the fetcher logs each
  call's URL with its path, a path_parameter.{name} value included, and
  leaves the query string out as a best effort.
- feature[] entries declare capabilities the calling fetcher must support
  (e.g. an auth mechanism). Built-ins: log-request-headers and
  log-response-headers - the fetcher logs request/response headers into the
  "header" section of its properties. The value of a credential header -
  Authorization, Proxy-Authorization, Cookie, Set-Cookie and the names of
  the parameter fetcher.mask.extra.headers - is logged as \`***\`: the log
  shows that the header was there and never holds the credential. That is
  a best effort for the names it knows - see the notes of
  'help graph-api-fetcher'. graph.api.fetcher prints a warning for a
  feature it does not support (a custom fetcher may enforce it).

GET example - a URL path placeholder filled from a dictionary parameter,
plus a JSON accept header:

\`\`\`
create node mdm-profile
with type Provider
with properties
purpose=MDM profile endpoint
url=http://127.0.0.1:\${rest.server.port:8080}/api/mdm/profile/{id}
method=GET
input[]=text(application/json) -> header.accept
input[]=person_id -> path_parameter.id
\`\`\`

POST example - body.{key} targets build the JSON request body; set the
content-type header (no URL placeholder - the parameters travel in the
body):

\`\`\`
create node account-api
with type Provider
with properties
purpose=account management endpoint
url=http://127.0.0.1:\${rest.server.port:8080}/api/account/details
method=POST
input[]=text(application/json) -> header.accept
input[]=text(application/json) -> header.content-type
input[]=person_id -> body.person_id
input[]=account_id -> body.account_id
\`\`\`

Putting it together
-------------------
The fetcher names the dictionary; the dictionary names the provider:

\`\`\`
create node fetcher
with type Fetcher
with properties
skill=graph.api.fetcher
dictionary[]=person-profile
input[]=input.body.person_id -> person_id
output[]=result.name -> output.body.name
output[]=result.address -> output.body.address
\`\`\`

The fetcher's input[] targets must match the dictionary parameter names
exactly, or execution fails. Full fetcher semantics (iterative fetching,
failure routing, deduplication): 'help graph-api-fetcher'.

Notes
-----
- Several Dictionary nodes may share one Provider - e.g. a provider returns
  a complex structure and each dictionary extracts different attributes.
  Identical calls (same provider + same input values) are deduplicated into
  a single HTTP request within a graph instance; only successful responses
  are cached.
- Dictionary and Provider nodes hold configuration only; the result set is
  stored on the FETCHER node ({fetcher}.result), not on the dictionary.
- Wire every dictionary and provider under the island knowledge layer
  (connect island to {dictionary} with data, connect {dictionary} to
  {provider} with provider) - leave no node unconnected.
`,"../../../src/main/resources/help/help delete.md":`Delete a node, a connection or the fetch cache
----------------------------------------------
Remove a node or the connections between two nodes from the current graph
model, or clear the API-fetcher response cache of the current graph instance.

Syntax
------
\`\`\`
delete node {name}
delete connection {node-A} and {node-B}
delete cache
\`\`\`

Example
-------
\`\`\`
delete node fetcher
delete connection root and fetcher
\`\`\`

Notes
-----
- Deleting a node also removes every connection touching it.
- 'delete connection' removes the connections between the two nodes in both
  directions, if any.
- 'delete cache' requires a graph instance (see 'help instantiate'). It
  clears the cache of successful API-fetcher responses, so the next
  identical call makes a real HTTP request instead of reusing a cached
  response.
- 'clear' is an alias of 'delete' (e.g. 'clear cache').
`,"../../../src/main/resources/help/help deploy.md":`Hot deployment of graph sets
============================
Deploy a certified graph set to this running engine without a restart, and
undeploy it by name (RFC-0017). The Playground's "Graph set packaging" panel
has a Deploy view for it in dev mode; two Node scripts in the starter
template do the same for an engine that has no Playground; and three REST
entries serve both.

A hot-deployable set
--------------------
- Exactly one main graph and zero or more subgraphs, and the set is named
  after its main graph: the set name is the main graph's id, so the pack
  file, the record, the undeploy path and the REST path are one string.
  'graph_id' in the manifest, when present, must equal it.
- The main graph is served at POST /api/graph/{graph-id}; its subgraphs are
  private - reached from the set's own graphs through graph.extension, and
  404 at the graph and OpenAPI endpoints and to another set's extension.
- A graph id is unique across the engine: a set that holds a bundled id, or
  an id another hot-deployed set holds, is refused (409) with the owner
  named. Reuse across sets is by reference to a set of its own, never by
  containment; a composable function, by contrast, is reused by every graph
  that names its route.
- A re-upload of the same set name replaces the set all or none; the same
  bytes again change nothing.

The Deploy view
---------------
Open it from the Tools menu: "Graph set deployment". It is the packaging
panel's third view, so "Deploy…" in that panel and "Deploy to this engine"
in its inspect view (a dropped .pack) reach the same place.

- "Pack and deploy" packs the assembled set on the engine and deploys the
  bytes in one step; a dropped .pack is deployed as it is.
- The package's SHA-256 is computed in the browser and shown, so the digest
  can be written to the field's ledger from the same screen. An expected
  digest pasted from the ledger is sent as X-Graph-Set-SHA256, and the
  engine refuses other bytes. Send it: without the header the engine
  accepts any well-formed package, and bytes altered inside a string value
  still read as one.
- The answer shows the set, its version, its graphs, what was replaced, and
  an advisory, never a refusal: the task routes the set names (known here,
  unknown, or remote through server.url) and the graph.extension targets
  outside the set (known, unknown, or another set's private subgraph).
- "Deployed sets" lists the folder's records with a status per set;
  "Undeploy" asks before it removes one.
- When the engine's switches are off, its entries are not served (404) and
  the view says so, naming graph.hot.deploy and graph.hot.undeploy. A 503
  means a switch is on but the engine refused its folder at startup; its
  log says why.

Without the Playground
----------------------
In the starter template's scripts folder, zero dependencies, Node.js 26 LTS
(minimum 22):

\`\`\`bash
node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine \\
     --file settlement.pack --sha256 9f2c... --header "authorization: Bearer $DEPLOY_TOKEN"
node scripts/undeploy-graph-set.mjs --engine https://gateway.example.com/engine --graph settlement
node scripts/undeploy-graph-set.mjs --engine https://gateway.example.com/engine --list
node scripts/deploy-graph-set.mjs --file settlement.pack --digest
\`\`\`

The answer prints as the engine gives it; the exit code is 0 on success, 1
on a refusal with the reasons on stderr, 2 on a usage error.

The engine side
---------------
- Three properties, the switches off by default: graph.hot.deploy (the
  deploy entry), graph.hot.undeploy (the undeploy entry), either the list
  entry; location.graph.deploy (default file:/tmp/deploy), a file:/ folder
  the application can write, outside the Playground's temp folder and every
  manifest's 'unpack' folder - mount it as a persistent volume to survive a
  restart. graph.hot.throttle (ms, default 0) is the least time between
  two reads of a set's record. A key is never set under a switch: in a
  configuration file it would replace the switch's value.
- The folder holds, per set, the package, one file per graph and the
  engine-written record <id>.deployed.yaml. A package copied into the
  folder by hand is ignored with a warning: the records are the allowlist,
  so the deploy entry is the only door at run time, as the manifest is at
  startup.
- Every instance over the same folder converges on demand, with no poll: a
  lookup for a hot-deployed graph reads its set's record and reconciles the
  set when the record changed or is gone; a lookup for an unknown id checks
  whether a record of that name exists; a restart re-registers every
  recorded set from the bytes its digest vouches for.
- A node that consumes a task route (graph.task, graph.suspend,
  graph.resume) may name its function's provider: server.url, the
  provider's Event-over-HTTP endpoint (/api/event supplied when the URL has
  no path), and server.header[] for a gateway's token - so a hot-deployed
  graph reaches a function the static Event-over-HTTP map has never heard
  of. See 'help graph-task'.

See also 'help package', 'help export' and the guides: the configuration
reference and the AI agent guide's deployment section.
`,"../../../src/main/resources/help/help describe.md":`Describe graph, node, connection or skill
-----------------------------------------
Print the structure of the current graph model, the detail of a node or a
connection, or the documentation of a skill.

Syntax
------
\`\`\`
describe graph
describe graph {graph-id}
describe node {name}
describe connection {node-A} and {node-B}
describe skill {skill.route.name}
\`\`\`

- 'describe graph' (no id) describes the CURRENT DRAFT of this session.
- 'describe graph {graph-id}' (discovery, read-only) shows a DEPLOYED
  model's contract view: its purpose, node/connection counts, and the
  input.*/output.* data surface derived from the model's own mappings -
  everything needed to wire an extension= delegation without trial
  execution. Find the available ids with 'list graphs'.

Example
-------
\`\`\`
describe node fetcher
describe skill graph.api.fetcher
\`\`\`

Notes
-----
- 'describe graph' shows the structure of the current draft graph model.
- 'describe node' prints a node's type and properties.
- 'describe connection' reports the connections between the two nodes in
  either direction, or that they are not connected.
- 'describe skill' prints the shipped documentation of a skill by its route
  name - the same content as the hyphenated help topic (e.g.
  'help graph-api-fetcher').
`,"../../../src/main/resources/help/help edit.md":`Edit a node
-----------
A convenience command: prints an existing node as a complete 'update node'
command so you can copy it, edit the text, and submit the update.

Syntax
------
\`\`\`
edit node {name}
\`\`\`

Example
-------
\`\`\`
edit node demo-node
\`\`\`

Sample output
-------------
\`\`\`
update node demo-node
with type Demo
with properties
hello=world
test='''
this is a sample multi-line value
line two
line three
'''
good=day
\`\`\`

Notes
-----
- The printed command carries the node's current type and all properties,
  flattened to one key per line; list properties print one key[]=entry line
  per element, in order.
- Multi-line values are wrapped in triple single quotes.
- Edit the printed text and submit it as-is to apply the change (see
  'help update'). The node must exist, or the command reports an error.
`,"../../../src/main/resources/help/help execute.md":`Execute a single node
---------------------
Run one node's skill in isolation. Graph traversal is paused, so you can
functionally verify a node without walking the whole graph.

Syntax
------
\`\`\`
execute node {name}
execute {name}
\`\`\`

Example
-------
\`\`\`
execute fetcher
\`\`\`

Notes
-----
- Requires a graph instance (see 'help instantiate').
- The node must have a 'skill' property with exactly one skill route, and
  that route must exist at runtime.
- The node reads from and writes to the instance's state machine exactly as
  it would during a run; use 'inspect' to check the outcome (see
  'help inspect').
- On success the console reports the execution time and the node's exit
  path; the node is marked as seen (see 'help seen').
`,"../../../src/main/resources/help/help export.md":`Export a graph model
--------------------
Write the current graph model as a JSON file for deployment or later
re-import.

Syntax
------
\`\`\`
export graph as {name}
\`\`\`

Example
-------
\`\`\`
export graph as helloworld
\`\`\`

Notes
-----
- The name uses letters, digits and hyphen; do not add a ".json" extension.
- The file is written to the Playground temp folder (configuration key
  location.graph.temp, default /tmp/graph).
- The export sets name={name} on the root node. If the root node's "name"
  property differs from {name} and the target file already exists, the
  export is refused - update the root node's name to overwrite the existing
  model. If no root node exists, one is created automatically.
- Export fails when the graph has orphan nodes: every node must connect to
  at least one other node (see 'help connect').
- The reply includes "Described in /api/graph/model/{name}/{token}", a
  read-only HTTP view of the exported model.
- In the Playground UI, the Download button beside Copy (Graph and Raw views)
  saves the model to your computer as {name}.json after asking for the graph
  id; the root node's name in the file becomes that id, as this command does.
  Browsers with a "save as" dialog let you pick the folder; others save to
  the download folder. Drop the file on the canvas, or use "Import Graph", to
  load it into a session again.
`,"../../../src/main/resources/help/help graph-api-fetcher.md":`Skill: Graph API Fetcher
------------------------
Calls an external HTTP API declaratively. The node never holds a URL itself:
it names one or more Dictionary nodes (data attributes), and each Dictionary
names the Provider node (endpoint definition) that supplies it. When
traversal reaches the node, the fetcher resolves the provider through the
dictionary, makes the call(s), and collects the result set into the node's
"result" property.

Authoring the Dictionary and Provider configuration nodes is covered in
'help data-dictionary' - read that first.

Route name
----------
"graph.api.fetcher"

Properties
----------
\`\`\`
skill=graph.api.fetcher
dictionary[]={dictionary-node-name}
input[]={source} -> {dictionary-parameter}
output[]={source} -> {target}
\`\`\`

- dictionary[] (required) - one or more Dictionary node names configured in
  the same graph model. This is the only hard-required property.
- input[] - required whenever the dictionaries declare parameters (the usual
  case). Each entry's TARGET must match a dictionary parameter name exactly,
  or execution fails.
- output[] (optional) - maps the result set onward (e.g. to output.* or
  model.*). Optional because the result set always lands at {node}.result,
  where a later data mapper can pick it up.

Optional:

\`\`\`
for_each[]={array-source} -> model.{var}   (iterative fetching - see below)
concurrency={1-30}                         (parallel fan-out, default 3)
exception={error-handler-node}             (jump on failure instead of abort)
\`\`\`

Result set
----------
On success the result set - the values the Dictionary's output[] mappings
produced as result.{key} - is stored at {node}.result. In this node's own
output[] mappings, result.{key} reads from that set; later nodes read
{node}.result.{key}.

Example
-------
\`\`\`
create node fetcher
with type Fetcher
with properties
skill=graph.api.fetcher
dictionary[]=person-profile
input[]=input.body.person_id -> person_id
output[]=result.name -> output.body.name
output[]=result.address -> output.body.address
\`\`\`

Iterative fetching (for_each)
-----------------------------
A fetcher can execute once per element of a runtime array - the mechanism
for "fetch details for each item in a list obtained from a previous call":

\`\`\`
create node accounts-fetcher
with type Fetcher
with properties
skill=graph.api.fetcher
dictionary[]=account-detail
for_each[]=profile-fetcher.result.accounts -> model.account_id
concurrency=3
input[]=input.body.person_id -> person_id
input[]=model.account_id -> account_id
output[]=result.detail -> model.account_details
\`\`\`

- The for_each source MUST resolve to a list - typically a prior fetcher's
  result ({fetcher}.result.{key}) or a model.* array. Multiple for_each[]
  lines iterate multiple parameters in lock-step.
- Wire the current element into each call with an ordinary input mapping:
  input[]=model.{var} -> {dictionary-parameter}. Non-iterated inputs (like
  person_id above) pass unchanged to every call.
- concurrency bounds the parallel fan-out (1-30, default 3); calls run in
  batches of that size to avoid overwhelming the target service.
- Aggregation is GUARANTEED and ordered: each iteration's result.{key}
  values are appended into a single array on this node's result set - after
  N iterations, result.detail above is an array of N - and the aggregated
  array preserves the source list's order regardless of concurrency.
- One failing element fails the node. When a call fails (HTTP status >= 400)
  or does not answer within the node's deadline (a 408), the batch it belongs
  to runs to its end and no further batch starts. The node carries the status
  and error of the FIRST failing element in list order, whatever the other
  elements answered, and failure routing applies (see below). An element whose
  failure should not fail the whole list is handled by design: run each
  element in a sub-graph (graph.extension with for_each) whose own exception
  handler answers with the element's outcome, and inspect the results after
  the node.

Failure routing (exception)
---------------------------
On a failed call (HTTP status >= 400):

- {node}.status and {node}.error are set (the engine's error record; {node}.stack is
  added when the failure carries a stack trace)
- the output[] mappings are SKIPPED
- with exception={handler-node}, traversal JUMPS to the handler; without
  it, the run ABORTS and the error is returned to the caller.

A fan-out fails as one node. With for_each, the status and error are those of
the first failing element in list order, {node}.result holds only the elements
that succeeded, and the output[] mappings are skipped as for any failure.
Several dictionary[] items are called one after the other and the first that
fails is the node's failure: no later item is called, and {node}.target names
the item that failed.

When traversal jumps to the handler, the engine also stages a generic exception context that
does not name the failing node:

- error.source  - the failing node's alias
- error.code    - the status code
- error.message - the error message
- error.stack   - the stack trace, when the failure carries one

so ONE handler node can serve the "exception" route of every node in the graph. A generic
handler reads the context in its data mapping without naming any failing node:

\`\`\`
mapping[]=error.source -> output.body.failed_at
mapping[]=error.code -> output.body.status
mapping[]=error.message -> output.body.message
\`\`\`

Anchor a shared handler from an island (root -> island -> handler): the handler is reached by
jumping, so the island keeps it non-orphan while plain traversal stops at the island. A handler
node may also connect onward to more nodes for sophisticated recovery (e.g. a graph.task
invoking a composable function). Note that a node is visited at most once per run unless RESET,
so if two parallel branches fail together, only the first jump enters a shared handler. The
alias 'error' is reserved for this namespace - probe it in a dry-run session with
"inspect error". When the failing node is retried successfully, the context resolves to
code=200 with the source kept and the failure details removed - the source match ensures a
parallel node's success never clears a different node's outstanding failure.

A retry handler is typically a graph.math decision node that inspects the
fetcher's status/error, counts attempts, and retries with a bound:

\`\`\`
create node error-handler
with type Decision
with properties
skill=graph.math
statement[]=RESET: {error.source}, error-handler
statement[]=MAPPING: f:defaultValue(model.attempts, int(0)) -> model.attempts
statement[]=MAPPING: f:add(model.attempts, int(1)) -> model.attempts
statement[]='''
IF: {model.attempts} >= 3
THEN: recovery-node
ELSE: next
'''
statement[]=NEXT: {error.source}
statement[]=DELAY: 50
\`\`\`

The handler is fully GENERIC: every statement command resolves {dynamic variables}, so
RESET: {error.source} and NEXT: {error.source} retry whichever node routed here - one handler
serves every fetcher and task in the graph. See tutorial 12 for the full walkthrough.

RESET comes first among the action statements so it runs on every path (a
taken IF jump ends the list) - the attempt counters live in the "model"
namespace, which RESET never touches. If the handler also carries a defensive
check on the failed node's status, that check must come BEFORE the RESET (it
reads state the reset wipes).

Wire the handler back explicitly (connect error-handler to fetcher with
retry) - no node left unconnected. See 'help graph-math' for the statement
grammar and the engine's loop guard.

Notes
-----
- One Provider call is exactly one HTTP request - redirects are never
  followed. A 3xx answer is a non-failure: its status and body are captured
  and traversal proceeds (only >= 400 triggers failure routing). Point the
  Provider url at the redirect target to land on it.
- {node}.status always carries the HTTP status of the fetch, success
  included (a 200 or a 301 is readable there, not just failures). The
  response.* namespace in a Dictionary output[] addresses the BODY only;
  the bare root (response -> result.page) captures a whole non-JSON body
  such as an HTML page.
- Deduplication: identical requests (same provider + same input values)
  within one graph instance are deduplicated into a single HTTP call. Only
  SUCCESSFUL responses are cached - a failed call is never cached, so a
  retry after RESET makes a real call, while an identical successful call
  reuses the cached response.
- Provider feature[] flags declare capabilities this fetcher must support.
  Built-ins: log-request-headers and log-response-headers - the fetcher
  logs request/response headers into the "header" section of its
  properties. The value of a credential header is logged as \`***\`: the
  log shows that the header was there and never holds the credential.
  The names are Authorization, Proxy-Authorization, Cookie and
  Set-Cookie, and those that the parameter fetcher.mask.extra.headers
  adds. That is a best effort for the names it knows. A
  feature is optional: a provider gets one only by listing it, and a
  feature of your own may take a built-in's place. An unsupported feature
  produces a warning (a custom fetcher may enforce it).
- Credentials are a design decision of your application. A credential in
  the graph's state is not the issue: the caller's headers arrive as
  input.header.*, an Authorization header among them. A credential in the
  application log is. The fetcher logs each call's method and URL with
  its path, and never the request's headers or body. In that line a user
  id and password are written as *** and the query string is left out, a
  best effort for the shapes it recognises - so send a credential in a
  header.{name} target, never in query.{name} or path_parameter.{name}:
  a path parameter is written with the path. Never log a request, a
  header or an input that carries one in a function or a feature of your
  own. An output. mapping returns its value to the caller, and a graph
  that suspends saves its model. namespace to the state store.
- Keep chains minimalist: fetchers can be chained to make multiple API
  calls, but an overly complex chain means slow performance. Take only the
  minimal set of data your application requires - don't abuse the
  flexibility of the API fetcher.
- Wire the Dictionary and Provider nodes into the island knowledge layer so
  no node is left unconnected - see 'help graph-island'.
`,"../../../src/main/resources/help/help graph-data-mapper.md":`Skill: Graph Data Mapper
------------------------
Copies and transforms data between state-machine namespaces. Each mapping[]
entry moves one value from a source to a target when the node executes. This
is the workhorse skill for shaping inputs, staging intermediate values in
model.*, and assembling the response in output.body.

Route name
----------
"graph.data.mapper"

Properties
----------
\`\`\`
skill=graph.data.mapper
mapping[]={source} -> {target}
\`\`\`

- mapping[] (required) - one entry per line; entries execute in order,
  so a later entry may read an earlier entry's target (the chain idiom:
  ingest -> transform -> publish inside one mapper).

Sources: input.body / input.header, model.*, a node name (its properties),
{node}.result, a constant, an f:plugin(...) call, or a $. JSONPath
expression. Targets: output.body / output.header, model.*, or a node name.

Example
-------
\`\`\`
create node shape-response
with type Mapper
with properties
skill=graph.data.mapper
mapping[]=input.body.hr_id -> employee.id
mapping[]=fetch-one.result.profile -> output.body.profile[0]
mapping[]=fetch-two.result.profile -> output.body.profile[1]
mapping[]=f:now(text(local)) -> output.body.timestamp
\`\`\`

Decision table lookup
---------------------
A data mapper is also the natural decision node for a static decision table held on a skill-less node
(see "describe skill graph.task" for the table node). The "lookup" simple plugin returns the name of
the first rule whose list contains the value (compared as text, case-insensitively), or the optional
third argument on a miss (null when it is omitted):

\`\`\`
create node select-rule
with type Decision
with properties
skill=graph.data.mapper
mapping[]=f:lookup(state-rules, input.body.state, text(unknown)) -> output.body.rule
\`\`\`

The table's "keys" field lists the rule names in priority order and each rule field lists its values;
each may be a list or a JSON array written as text (keys=[ "a", "b" ]), and the table itself may be
JSON text. One table replaces a ladder of IF-THEN-ELSE and the product owner certifies it on the graph.

When a rule is a band rather than a list of values - a tier by amount, an eligibility threshold, a
time window - f:rangeLookup(table, value, default) returns the first band whose range contains the
value. Each band field is ONE range written as text: min..max runs from min inclusive up to but
excluding max, an omitted end is open, so adjacent bands tile a scale with no gap and no overlap - a
band that ends at a value is written with the next value as its upper bound. A bound is a canonical
number (compared exactly as a decimal; a non-numeric value fails by name), text in single or double quotes
('0020', "2026-11-15" - compared as written, case-sensitively; the quotes keep a zero-padded code as text, and
a quoted bound may hold the other quote character, never its own) or unquoted text (compared without case).
Text orders by Unicode code point. The value must be a number or text - a boolean, a list or a map fails by
name. A table that mixes kinds is refused, and so is a band given as a list. Text compares as written, so a
value must be shaped like the bounds: dates and times in ISO-8601 order and zero-padded, the value carrying the
same parts as the bounds - 9:30 is not 09:30 - and one UTC offset and one precision throughout, UTC by
preference (17:00:00+02:00 sorts after 16:00:00Z; 15:00:00.5Z sorts before 15:00:00Z).

\`\`\`
create node loyalty-tiers
with type DecisionTable
with properties
keys=[ "platinum", "gold", "silver", "standard" ]
platinum=25000..
gold=10000..25000
silver=2500..10000
standard=..2500

mapping[]=f:rangeLookup(loyalty-tiers, input.body.annual_spend, text(unknown)) -> output.body.tier
\`\`\`

The bounds of a band are data too: f:minRange(range, default) and f:maxRange(range, default) read one
range in the same notation and return its lower or upper bound, typed by the notation - a numeric bound
is a long for a number written without a decimal point and the exact decimal text for any other number (the
DECIMAL rule), a text bound is text as written, a quoted one without its quotes - and an open end answers the
optional default, or null when there is none; a null range answers null, never the default. A dynamic key
reads the band the lookup chose:

\`\`\`
mapping[]=f:rangeLookup(loyalty-tiers, input.body.annual_spend, text(unknown)) -> model.tier
mapping[]=f:minRange(loyalty-tiers.{model.tier}, int(0)) -> output.body.tier_from
mapping[]=f:maxRange(loyalty-tiers.{model.tier}) -> output.body.tier_to
\`\`\`

tier_from is 10000 for gold and the default 0 for standard (the lower end of ..2500 is open); tier_to is
25000 for gold and stays unset for platinum (25000.. has no upper bound). On a miss, model.tier is the default
unknown, loyalty-tiers.unknown is nothing, and a null range answers null, never the default, so tier_from and
tier_to stay unset and the run never aborts. A range is refused exactly when rangeLookup would refuse the band -
malformed (a quoted bound holding its own quote character included), a list, mixing kinds (a number and text,
or quoted and unquoted), or empty (3..3 holds nothing, the upper bound being excluded) - and the lookup checks
every band when it reads a table. A decimal bound
stays text so that nothing is rounded; f:double(model.mid_to) in a second mapping converts it when a
floating-point output value is wanted.

Dates
-----
f:addDays(date, days) returns the date a whole number of days later (earlier for a negative number), and
f:daysBetween(from, to) the whole days between two dates as an integer - the earlier date excluded and the
later one included, whatever the order of the arguments, so the same date twice gives 0 and 2027-03-01 to
2027-03-02 gives 1:

\`\`\`
mapping[]=f:addDays(input.body.invoice_date, input.body.term_days) -> model.due_date
mapping[]=f:daysBetween(model.due_date, input.body.paid_on) -> output.body.days_apart
\`\`\`

An invoice of 2027-01-15 on 15-day terms is due 2027-01-30. A date is an ISO-8601 calendar date written
exactly as YYYY-MM-DD, with no time and no time zone (not UTC, not a Unix timestamp); a date-time, a
single-digit month, a day the calendar lacks (2027-02-29), a fractional number of days, a null argument
and a result outside the years 0000 to 9999 abort the node by name. The days may be a number or numeric text.

A month is not a fixed number of days, so calendar months and years have their own plugins.
f:addMonths(date, months) and f:addYears(date, years) return the date that many months or years later
(earlier for a negative number), and f:monthsBetween(from, to) and f:yearsBetween(from, to) the whole
months or years completed between two dates as an integer, whatever the order of the arguments:

\`\`\`
mapping[]=f:addMonths(input.body.start_date, input.body.term_months) -> model.end_date
mapping[]=f:monthsBetween(input.body.start_date, input.body.as_of) -> output.body.months_used
\`\`\`

A 24-month term from 2026-06-01 ends on 2028-06-01, and 2027-05-31 is 11 whole months into it. The day of
the month is kept, and a day the resulting month lacks becomes that month's last day: 2027-01-31 and one
month give 2027-02-28, and 2028-02-29 and one year give 2029-02-28. No other date moves (2027-02-28 and
one month give 2027-03-28), so a monthly schedule adds 1, 2, 3 and so on months to its start date, never
one month to the previous date. A month is complete when the day of the month is reached, and a year when
the month and day are, so a count taken after an addition that ended on a shorter month is one short:
2027-01-31 to 2027-02-28 is 0 whole months, and 2028-02-29 to 2029-02-28 is 11 whole months and 0 whole
years. The months and the years are read as the days are, and the same arguments abort the node by name.

Dynamic keys
------------
A {namespace.key} reference inside a source resolves before the source is read, and its value is
inserted verbatim, never quoted. It composes a key segment, a list index, or text in a constant or a
plugin argument:

\`\`\`
mapping[]=census-2020.{model.state} -> model.population
mapping[]=input.body.items[{model.i}] -> output.body.item
mapping[]=text(Hello {input.body.name}!) -> output.body.greeting
\`\`\`

census-2020.{model.state} reads the property that model.state names: a keyed table (one KEY=value
line per key) answers a value per key, where f:lookup answers which rule lists a value.

- The reference may read any namespace (Event Script accepts model.* only), but only on the source
  side: a target is a literal path.
- An unresolved reference renders the text null, so a composed key misses and a constant reads
  "null". A composed key is case-sensitive, unlike f:lookup.
- Nothing is quoted, whatever a text constant contains ("!", "<", ">", "=="). A JSONPath source is
  the exception: each value is checked where it lands - a key path in a name, an integer in an
  index, escaped inside a string literal, and a text value quoted as a string literal bare in a
  filter - and a value that fails is refused by name.
- A reference never holds a JSONPath query ({$.input.body.x} is refused); map the value to a
  model variable first.
- Keep a fixed prefix before a request value (census-2020.{input.body.state}) so the request
  chooses only within that table. A table value is text, and f:long(null) is -1, so refuse an
  unknown key before converting.

Constants
---------
A constant is valid wherever a source is. This is the full set:

- text(hello world) - string, verbatim (no quoting needed)
- int(100) / long(10000000000) - integer (non-numeric input yields -1; a
  decimal part is dropped)
- float(1.5) / double(1.5) - floating-point number
- boolean(true) - true only for case-insensitive "true"; anything else false
- map(k1=v1, k2=v2) - inline map literal (values are strings)
- map(config.key) - the value of an application-configuration key
- file(text:/tmp/f.txt) / file(json:...) / file(binary:...) - file content
  as text / parsed JSON / bytes
- classpath(text:/data/f.txt) - like file(), resolved against the app's
  resource roots

Beyond constants, two non-constant source forms are valid:

- f:plugin(args...) - a simple-plugin call, e.g. f:uuid(),
  f:now(text(local)), f:concat(model.a, text(!)), f:add(model.n, int(1)),
  f:ternary(...), f:defaultValue(input.body.flag, boolean(false)),
  f:removeKey(model.list, text(key)), f:listOfMap(...).
- $.  - an RFC 9535 JSONPath query over the state machine. Prefer plain
  dot-bracket keys; use JSONPath only when the query needs it. A path
  outside the standard rejects the graph when it is deployed.

Notes
-----
- Composite keys use dot-bracket form on both sides. A numeric index in a
  target creates/sets that list slot (profile[0], profile[1]) - the idiom
  for assembling a JSON list deterministically, e.g. after a fork/join. An
  empty index "[]" appends one element to the end of the list (and creates
  the list with that first element when it does not yet exist).
- An interior (non-leaf) source path maps the ENTIRE subtree, not just
  scalars - fetch-one.result.profile above carries the whole profile object.
- A NULL source (a missing key, or a plugin returning null) CLEARS a "model."
  target (removed; set to null when the source key exists or the target is
  indexed such as model.list[1]) and leaves any other target untouched - the
  same rule as Event Script. Defaults for a model variable come from the
  source side: f:defaultValue(input.body.flag, boolean(false)) -> model.flag,
  or a plugin default such as f:lookup(table, value, text(unknown)) - never
  default-then-overlay, which the null overlay would remove.
- The legacy colon-type suffix ("simple type matching") is deprecated - use
  the f:plugin forms instead.
- Inside a graph.math node, MAPPING: statements use exactly this syntax; see
  'help graph-math'.
`,"../../../src/main/resources/help/help graph-extension.md":`Skill: Graph Extension
----------------------
Delegates to another graph model (a sub-graph) or to an Event Script flow,
so larger capabilities compose from smaller ones. The node passes named
inputs to the target, and the target's response body becomes this node's
result. This is the seam between the knowledge-graph layer and the Event
Script layer beneath it.

The delegated graph or flow inherits the caller's business correlation ID (model.cid), the same
way an Event Script sub-flow does. A delegated subgraph that suspends therefore persists its
state under the shared business correlation ID scoped by its own graph ID - re-invoking with the
same correlation ID resumes it. This makes a parent graph a natural orchestrator of independently
resumable subgraph paths (see the workflow-suspension guide's orchestrator pattern).

Route name
----------
"graph.extension"

Properties
----------
\`\`\`
skill=graph.extension
extension={graph-id}           (a deployed sub-graph ...)
extension=flow://{flow-id}     (... or an Event Script flow)
input[]={source} -> {key}
output[]={source} -> {target}
\`\`\`

- extension (required) - the target. A graph id resolves among DEPLOYED
  graph models only (compiled at startup from the app's resources/graph
  folder - the same ids callable at POST /api/graph/{graph-id}). A session
  draft is NOT addressable: export and deploy it first. A missing id fails
  the node fast at run time. A flow target takes the flow:// prefix, e.g.
  extension=flow://hello-world.
- input[] (required) - each entry's TARGET is a bare key that becomes the
  target's input.body.{key}. There is NO whole-body "*" target on this
  skill - map named keys (the "*" merge idiom is graph.task-only; see
  'help graph-task').
- output[] (optional) - maps the result onward; the result always lands at
  {node}.result regardless.

Optional:

\`\`\`
for_each[]={array-source} -> model.{var}   (iterate over a runtime list)
concurrency={1-30}                         (parallel fan-out, default 3)
exception={error-handler-node}             (jump on failure instead of abort)
async=true                                 (start the target and continue at once)
progress={text}                            (a node.start event for a watching caller)
\`\`\`

With progress, a synchronous subgraph returns its own progress events to the
watching caller through this node, naming itself; an asynchronous target never
inherits the caller's return path.

Result set
----------
This node's result namespace IS the target's output.body:

- bare "result" in an output[] mapping is the whole response body
- result.{key} is a field of it

The same contract applies to both target kinds: the named input keys feed
the sub-graph's or flow's input.body, and result.* is its output.body.

Example
-------
\`\`\`
create node performance-evaluator
with type Extension
with properties
skill=graph.extension
extension=evaluate-sales-performance
input[]=input.body.department_id -> id
output[]=result.sales_performance -> output.body.sales_performance
\`\`\`

Here input.body.department_id feeds the sub-graph's input.body.id, and the
sub-graph's output.body.sales_performance comes back as
result.sales_performance.

Asynchronous
------------
With async=true the node starts the target and continues to its next
node at once. Use it for work that runs longer than a caller waits: the
parent graph answers (an HTTP 202 advice, for example) while the target
runs to its end, and the target's last node notifies through a route
the use case chooses.

\`\`\`
create node start-review
with type Extension
with properties
skill=graph.extension
extension=credit-review
async=true
input[]=input.body.application -> application
\`\`\`

- Nothing comes back, so the node takes no output[]. The deployment gate
  refuses one, and refuses async on any other skill.
- The target inherits the business correlation ID, so its suspensions
  resume under that ID and its trace continues. It runs under its own
  TTL (a flow's ttl, or the TTL of the flow that runs graphs), not the
  parent's; the node's ttl, when declared, becomes the target's TTL.
- exception= covers only a failure to start: a target that does not
  exist (a graph id or a flow), or an input the target graph's root
  schema refuses. A failure inside the target routes to the target's
  own handlers, and the end of each run is logged with its status.
- With for_each, the node starts one run per element and continues at
  once; concurrency bounds how many runs are active, and the next starts
  as an earlier one ends. Each run has its own TTL and its own end, and
  a run that suspends keeps its own record, keyed by its position. Every
  element's input is checked before any run starts. Freeze a derived
  array into model before fanning out (inserting, removing or
  reordering breaks the positions); a suspending graph is never reached
  through a flow launched by for_each.
- One notification for the whole set: start ONE asynchronous subgraph,
  fan out inside it with a synchronous for_each, and notify at its end.
  A parent cannot join runs it does not wait for.

Notes
-----
- Failure routing: on failure, {node}.status and {node}.error are set and
  the output[] mappings are skipped. With exception={handler-node},
  traversal jumps to the handler instead of aborting; without it, the run
  aborts. The jump also stages the generic exception context
  (error.source/code/message and error.stack when available) so ONE
  island-anchored handler can serve every node - error.source is the
  extension node in THIS graph; failures inside the delegated subgraph or
  flow route to that graph's own handlers. The bounded-retry pattern and
  the full error-context contract are shown under 'help graph-api-fetcher'.
- for_each[]={array-source} -> model.{var} invokes the target once per
  element of a runtime list, with bounded parallel fan-out (concurrency
  1-30, default 3), the results in list order. One failing element fails
  the node: it carries the status and error of the first failing element
  in list order - a later success never replaces them - and no further
  batch starts; an element that does not answer within the deadline is a
  408. An element whose failure should not fail the whole list handles it
  in its own sub-graph and answers with its outcome. The shared iteration
  rules are under 'help graph-api-fetcher'.
- Use graph.extension for multi-step orchestration; use graph.task for a
  single composable-function call.
`,"../../../src/main/resources/help/help graph-island.md":`Skill: Graph Island
-------------------
Marks an isolated node. A node with this skill always returns ".sink", so
graph traversal never continues through it. That isolation is the point: the
island anchors the graph's knowledge layer. Dictionary, Provider, data-entity,
and reusable Module nodes hang off the island, turning the graph into its own
entity-relationship diagram - living documentation of the enterprise knowledge
behind the execution path.

Route name
----------
"graph.island"

Properties
----------
\`\`\`
skill=graph.island
\`\`\`

No other properties are required or accepted.

Example
-------
\`\`\`
create node dictionary
with type Island
with properties
skill=graph.island
\`\`\`

Wire the knowledge layer under it:

\`\`\`
connect root to dictionary with contains
connect dictionary to person-profile with data
connect dictionary to account-detail with data
connect person-profile to mdm-profile with provider
connect account-detail to account-api with provider
\`\`\`

Notes
-----
- Required convention: leave no node unconnected. Whenever the graph has
  off-path nodes - Dictionary/Provider configuration, data-entity, or
  reusable Module nodes - wire every one of them into the island structure:
  root -[contains]-> island -[data]-> dictionary -[provider]-> provider,
  and island -[module]-> module for reusable graph.math modules.
- Encouraged even for graphs with no off-path nodes: data-entity nodes that
  document the domain model (entities, fields, which fields are
  internal-only) make even a small graph discoverable enterprise knowledge.
- Relation labels are free-form and descriptive; "contains", "data",
  "provider" and "module" are the shipped conventions - choose names that
  capture the real-world relationship.
- Traversal is unaffected: the island sinks, so the run log shows a single
  "Executed ... with skill graph.island" line and the execution path never
  enters the knowledge layer.
- Reusable modules are documented under 'help graph-math'; the Dictionary and
  Provider configuration nodes under 'help data-dictionary'.
`,"../../../src/main/resources/help/help graph-join.md":`Skill: Graph Join
-----------------
A synchronization barrier for parallel branches. A node with this skill
returns "next" only when ALL upstream nodes connected to it have completed;
until then it returns ".sink" (the arriving path pauses). Use it to bring
forked branches back together before continuing.

Completion is success-only and current: a branch that failed into its
"exception=" route does not count while it retries, and a RESET node stops
counting until it re-executes successfully - so a retry loop feeding a join
holds the barrier instead of firing it prematurely. A chained upstream join
counts only once it actually FIRED (an evaluation that sank does not count),
so multi-stage joins compose safely.

Route name
----------
"graph.join"

Properties
----------
\`\`\`
skill=graph.join
\`\`\`

No other properties are required or accepted.

Example
-------
\`\`\`
create node join
with type Join
with properties
skill=graph.join
\`\`\`

Fork, then join:

\`\`\`
connect root to fetch-name with fetch
connect root to fetch-address with fetch
connect fetch-name to join with done
connect fetch-address to join with done
connect join to combine with proceed
\`\`\`

Notes
-----
- The fork side needs no special node: multiple outgoing connections from one
  node run their branches in parallel.
- A join is only meaningful with two or more upstream connections. Without a
  join, traversal simply proceeds as each branch completes.
- Data mapping is thread-safe (state-machine operations are serialized), but
  parallel branches must not write the SAME scalar key - the last writer
  wins, nondeterministically. Use disjoint keys (e.g. per-branch model.*
  variables), or append to a shared list with the race-free "[]" target form
  (element order then follows completion order). When the final order must
  be deterministic, assemble with numeric indices after the join, e.g.
  fetch-name.result.profile -> output.body.profile[0]. See
  'help graph-data-mapper'.
`,"../../../src/main/resources/help/help graph-js.md":`Skill: Graph JS (deprecated)
----------------------------
The graph.js skill evaluates inline JavaScript statements for computation and
decision-making. It is DEPRECATED: do not author new graph.js nodes. Use
graph.math for inline computation and IF/THEN/ELSE decisions - its expression
dialect covers the same ground without a script engine (see 'help graph-math') -
and graph.task to invoke a composable function for any logic an inline
expression cannot express (see 'help graph-task').

Status by engine
----------------
- Java engine: still registered so that existing graph models keep running;
  the module is scheduled for removal once field installations have migrated.
  Runtime JavaScript is an injection surface, and an equality comparison with a
  quoted string literal was measured silently evaluating to false - the reasons
  are recorded in the skills reference (graph.js section).
- Rust engine: never registered. A node with skill=graph.js fails at execution
  time with:

\`\`\`
Skill graph.js is retired for security reasons - use graph.math or graph.task instead
\`\`\`

Migrating a graph model
-----------------------
When importing an older graph model that contains graph.js nodes, replace
skill=graph.js with graph.math (compute/branch) or graph.task (custom logic)
before running it. The statement grammar has the same shape - COMPUTE, IF,
MAPPING, EXECUTE, RESET, NEXT, DELAY and for_each with BEGIN/END - so most
nodes migrate by changing the skill and rewriting each expression in the
graph.math dialect (a closed set of operators and functions, listed under
'help graph-math').

Reference for existing graph.js nodes (Java engine only)
--------------------------------------------------------
Route name: "graph.js"

Properties:

\`\`\`
skill=graph.js
statement[]=COMPUTE: variable -> JavaScript statement
statement[]=IF: if-then-else statement
statement[]=MAPPING: source -> target
statement[]=EXECUTE: another-node
statement[]=RESET: node-name
\`\`\`

Optional properties:

\`\`\`
for_each[]={map an array parameter for iterative statement execution}
statement[]=BEGIN
statement[]=END
statement[]=NEXT: {next-node-name}
statement[]=DELAY: {milliseconds}
\`\`\`

- Statements execute in order. A node with only MAPPING statements is rejected -
  use graph.data.mapper for mapping-only work.
- A COMPUTE result is stored in the node's "result" namespace; a later MAPPING
  statement can map it onward.
- An IF statement evaluates a boolean operation and may override the natural
  traversal order by jumping to a named node; when every statement resolves to
  "next", natural traversal is preserved.
- A node executes once per run (the run-once guard). RESET: clears a node's
  "seen" status and its result so conditional traversal can run it again;
  use it with care.
- for_each[] with BEGIN/END iterates a statement block over a runtime array,
  NEXT: jumps to a named node and DELAY: pauses before the next node - the same
  rules as graph.math. Every statement command resolves {dynamic variables}, so
  NEXT:/THEN:/ELSE: targets, RESET: entries and DELAY: values may each be a
  {namespace.key} reference (e.g. NEXT: {error.source} in a generic error
  handler).
- The skill is designed for a simple inline JavaScript statement using the
  standard JavaScript library; complex functions and variables are not
  supported.

COMPUTE statement:

\`\`\`
create node demo-js-runner
with properties
skill=graph.js
statement[]=COMPUTE: amount -> (1 - {input.body.discount}) * {book.price}
\`\`\`

The syntax {variable_name} resolves a value from the "input." or "model."
namespace or from a node's properties into the statement. A later statement
can use the result of a prior statement as its parameter.

IF statement - a multi-line command:

\`\`\`
statement[]='''
IF: (1 - {input.body.discount}) * {book.price} > 5000
THEN: high-price
ELSE: low-price
'''
\`\`\`

THEN: and ELSE: each name the node to jump to, or the keyword "next". When the
JavaScript statement does not return a boolean, the result is coerced: a
positive number is true and a negative number false; the text values "true",
"yes", "T" and "Y" are true and any other text is false; any other value is
converted to text first. (graph.math never coerces - a boolean is never a
number there.)

MAPPING statement - identical to the data mapper, so no curly braces:

\`\`\`
statement[]=MAPPING: input.body.hr_id -> employee.id
statement[]=MAPPING: input.body.join_date -> employee.join_date
\`\`\`

EXECUTE statement - runs another graph.js node's statements:

\`\`\`
statement[]=EXECUTE: js-3
\`\`\`

The "[]" suffix appends one statement per line to the node's statement list.
`,"../../../src/main/resources/help/help graph-math.md":`Skill: Graph Math
-----------------
Fast inline math and boolean evaluation for computation and decision-making.
A node with this skill runs an ordered list of statement[] lines. This is the
skill for inline compute and branching (graph.js is deprecated - see
'help graph-js'). For anything richer than the narrow expression dialect
described below, invoke a composable function instead (see 'help graph-task').

Route name
----------
"graph.math"

Properties
----------
\`\`\`
skill=graph.math
statement[]=COMPUTE: {var} -> {expression}
statement[]=DECIMAL: {var} -> {expression}   (exact decimal arithmetic - see below)
statement[]=CONDITION: {var} -> {boolean expression}
statement[]=IF: / THEN: / ELSE:              (multi-line - see below)
statement[]=MAPPING: {source} -> {target}
statement[]=EXECUTE: {node-name}
statement[]=RESET: {node-name}[, {node-name} ...]
\`\`\`

- statement[] (required) - at least one statement; statements run in order.

Optional:

\`\`\`
for_each[]={array-source} -> model.{var}     (iterate a statement block)
statement[]=BEGIN / statement[]=END          (delimit the for_each block)
precision=2                                  (decimal places of DECIMAL results - see below)
statement[]=NEXT: {node-name}
statement[]=DELAY: {milliseconds}
\`\`\`

Statements
----------
- COMPUTE: {var} -> {expression} - evaluate the expression; the result is
  stored in THIS node's result namespace, readable as
  {this-node}.result.{var} or moved onward with a MAPPING statement.
- DECIMAL: {var} -> {expression} - the high-precision COMPUTE: the expression
  is evaluated with exact decimal arithmetic and the result is stored in the
  node's result namespace as a canonical decimal string (plain notation, the
  computed scale kept up to the node's precision, a zero of any scale written
  "0"). COMPUTE still computes
  in binary floating point, and a graph that never says DECIMAL keeps its
  arithmetic; two rules reach it all the same: a string that is a canonical
  number compares as a number, and round() is half up, away from zero. See
  "DECIMAL statement" below.
- CONDITION: {var} -> {boolean expression} - the declared boolean statement:
  evaluated as a boolean whatever operators it carries (a bare {model.flag}
  included) and stored as a boolean in THIS node's result namespace; an IF
  may test it directly (IF: {this-node}.result.{var}). A COMPUTE stores a
  boolean only when its expression happens to carry a comparison or boolean
  operator and no ternary - CONDITION says so in the statement.
- IF - a boolean decision that can redirect traversal (see below).
- MAPPING: {source} -> {target} - data mapping, identical to the data mapper
  (see 'help graph-data-mapper'). Do NOT wrap source/target in curly braces.
  A node with ONLY MAPPING statements is rejected - use graph.data.mapper.
- EXECUTE: {node-name} - run another graph.math node's statements inline, IN
  THE CALLING NODE'S CONTEXT: any COMPUTE results land on the INVOKING node
  ({invoker}.result.{var}); the executed module's own namespace stays empty.
  This is the module-reuse mechanism - author a formula once in an off-path
  Module node reading neutral model.* operands, and any node borrows it.
- RESET: {node-name}[, ...] - forget one or MORE nodes completely (the
  run-once guard, the completion mark, and the node state; comma/space
  list). A reset node stops satisfying a graph.join barrier until it
  re-executes successfully. Resetting a never-executed node is a safe
  no-op. Advanced - see Notes.

Expressions
-----------
{namespace.key} substitutes a value from input.*, model.*, or a node's
properties/result into a COMPUTE or IF expression, e.g.
{input.body.discount}, {book.price}, {model.x}. Substitution is robust to
hyphenated names - {unit-price} is the value of "unit-price", never parsed
as a subtraction - so use communicative hyphenated names freely.

A value is always ONE value, never more expression. A number or a boolean is
itself. A text value is a quoted string in a boolean expression (IF,
CONDITION, or a COMPUTE carrying a comparison or boolean operator and no
ternary), so {model.state} == 'CA' compares text. In a number expression
(DECIMAL, a COMPUTE with a ternary, or a COMPUTE or IF without such an
operator) a text value is the one number it
spells ("100.25", "-5", "1e3"); any other text - a date such as 2025-07-15, a
code, an identifier - fails the statement naming the selector ("Not a number:
input.body.date in '...'") and is never computed as arithmetic. To read a
value as text there, write the selector inside quotes:
'{input.body.date}' >= '{model.cutoff}' compares two dates as text. Whether a
COMPUTE yields a number or a boolean is decided by the statement as written,
never by a value.

The dialect is a NARROW JavaScript-like subset evaluated by the engine's own
parser, not a JavaScript runtime - a closed set. It accepts exactly the
following; an operator, function or constant not listed here is rejected by
name ("Unknown function: hypot"), never silently. COMPUTE yields a double, so
an integer result serializes as e.g. 8.0 (numerically exact).

\`\`\`
Literals   : numbers (42, 3.14, .5, 1e-5), strings ('text' or "text"), booleans (true, false)
Variables  : {namespace.key} substitution only - e.g. {input.body.qty}, {model.total}, {book.price};
             an unresolved selector fails by name before evaluation
Operators  : **  exponent, right-associative; a unary operand needs parentheses: -(2 ** 2), never -2 ** 2
             unary + - !          * / % (remainder)          + - (+ concatenates when either side is a string)
             < <= > >= (two numbers, or two strings compared lexically)
             == != (same type on both sides)          && || (short-circuit)          test ? a : b          ( )
Functions  : sin, cos, tan, asin, acos, atan, sqrt, abs, floor, ceil, round, log, log10, exp   (one argument)
             pow(x, y)          min(a, b, ...)          max(a, b, ...)          random()
             every function is also available as Math.name, e.g. Math.pow(2, 3)
Constants  : PI, E (also Math.PI, Math.E)
Not in the dialect: bitwise and shift operators (& | ^ ~ <<), assignment (=), user-defined variables
             and functions, arrays, objects, string methods - use a graph.task function instead
\`\`\`

Precedence, tightest first: ** > unary > * / % > + - > relational > equality > && > || > ?:

Numbers and booleans - each rule is enforced by a named failure, never a
silent value:
- A ternary computes its branch's value, in a COMPUTE as in a DECIMAL:
  COMPUTE: fee -> {model.a} > {model.b} ? 100 : 50 stores 100.0 or 50.0. A
  statement with a ternary is a number statement, whatever comparison its
  test holds: a text value must spell one number or be written inside quotes,
  and a boolean result fails by name ("Boolean result where a number was
  expected") - store a boolean with CONDITION.
- A boolean is not a number. A boolean where arithmetic, a < or > comparison
  or a function argument needs a number fails naming the selector, e.g.
  "Boolean operand: model.flag (true) in '{model.flag} + 1' - a boolean is
  not a number; store a boolean with CONDITION or assert the type with
  f:validate". A JSON true in a numeric slot never computes as 1. Equality
  (==, !=) type-checks its two sides; a string that is a canonical number
  counts as a number, so '200' == 200, 200 == '200' and '200' == '200' are the
  same comparison and '9.5' < '10.25' compares 9.5 with 10.25.
- A misspelled or unsupported function fails by name ("Unknown function: mn").
- Arithmetic is IEEE double precision. An overflow to infinity, a division by
  zero and a NaN each fail naming the operator ("Arithmetic overflow in '*'
  (result Infinity)", "Division by zero or arithmetic overflow in '/'");
  integers beyond 2^53 lose precision; round() is half up, away from zero
  (round(-2.5) is -3), the same as f:round. Money that needs exact decimal
  arithmetic or a stated rounding mode belongs in a DECIMAL statement, the
  high-precision COMPUTE; COMPUTE stays floating point.

DECIMAL statement
-----------------
\`\`\`
statement[]=DECIMAL: fee -> {input.body.amount} * {input.body.rate}
statement[]=DECIMAL: rounded -> round({price.result.fee}, 2, HALF_UP)
\`\`\`

Numbers or strings - a conscious decision: a decimal may arrive as a string
("0.0375") or as a JSON number (0.0375), and both give the same answer. A JSON
number is a double, and DECIMAL converts it through the shortest decimal text
it prints as, at its minimal scale (5.0E-4 becomes 0.0005, 100.0 becomes 100).
That is exact over the text received, but a double that was already computed in
floating point is only as exact as that computation: COMPUTE: 1.005 * 100 is
100.49999999999999, and rounding that in a DECIMAL statement gives 100 where
the exact 100.5 gives 101; and a JSON number longer than a double holds was
rounded by the parser. So send money as strings and keep a COMPUTE result out
of a DECIMAL statement; to insist on strings, assert the type:
f:validate(input.body.rate, text(rate; String; required)). Whole numbers are
exact either way. The result is a string on purpose: graph.suspend saves the
state machine and graph.resume restores it, and a string is the same after as
before.

Arithmetic: + - * are exact; / never truncates (the exact quotient when it
terminates, otherwise 34 significant digits, half-even); % is the remainder;
** and pow(x, n) take a whole exponent from -999 to 999; abs, floor, ceil, min
and max are exact. Rounding is always explicit: round(x, scale, mode) with mode
HALF_UP, HALF_EVEN, HALF_DOWN, UP, DOWN, CEILING or FLOOR. What cannot be exact
is refused by name: sqrt, log, log10, exp, trigonometry, random(), PI and E -
keep that step in a COMPUTE or a graph.task function. A DECIMAL statement
computes a number; a comparison may appear only inside a ternary test, and a
ternary test over dates or codes writes them inside quotes:
'{input.body.date}' >= '{policy.start}' ? {input.body.amount} : 0. A COMPUTE
on a decimal string computes in binary floating point, so use DECIMAL for money.

A zero of any scale is stored as "0" (round(0.004, 2, HALF_UP), 1.50 - 1.50 and
0.00 all give "0"), and "0" + "1.50" is "1.50": the next scaled addend restores
the scale. The remainder (%) follows the sign of the dividend (-7 % 3 is "-1").
The decimal plugins (f:decimalAdd, f:decimalRound ...) work in a MAPPING
statement.

Decimal places - one rounding policy: a result carries at most the node's
precision (precision=2), else the application's big.decimal.precision (default
6). A result with more decimal places is rounded half up, away from zero, to
the limit (1 / 3 is "0.333333" by default and "0.33" with precision=2); a
result with fewer keeps its computed scale (1.5 * 2 stays "3.0" - the limit
never pads). The limit applies to each statement's result, not to the
arithmetic inside it (a quotient keeps its 34 digits until the statement
ends), and a round() to more places than the limit is rounded again to the
limit, so a node that needs more places raises its precision (0 to 1000;
CompileGraph rejects anything else). The policy exists because inputs from
several sources arrive with different numbers of decimal places: without it a
result's scale is whatever the widest input gave it. An EXECUTE'd module takes
the calling node's precision, as its results land on the caller.

IF / THEN / ELSE
----------------
IF is the decision construct. It is a multi-line statement - enter it as one
statement[] value wrapped in triple single quotes. THEN: and ELSE: are both
REQUIRED, or the engine aborts the run.

\`\`\`
statement[]='''
IF: {input.body.a} >= {input.body.b}
THEN: ge-path
ELSE: lt-path
'''
\`\`\`

- THEN: / ELSE: each name the node to jump to, or the keyword "next".
- A taken node-jump ENDS the statement list immediately - later statements
  do not run. A branch resolving to "next" FALLS THROUGH: processing
  continues with the following statements, and natural traversal is
  preserved if nothing else redirects it. Order the list accordingly (e.g.
  an early-exit check first, retry logic after).

Traversal control
-----------------
- NEXT: {node-name} - unconditionally jump to a node BY NAME (a node name,
  not a connection label). Unlike a taken IF jump, NEXT: does not stop
  processing: the remaining statements still run, and the jump applies after
  the whole list completes (the last NEXT: wins).
- DELAY: {milliseconds} - pause after this node completes, before the walk
  continues to the next node. Paces retries; simulates a slow service.
- RESET enables retry loops. A node may reset ITSELF - the run-once mark is
  set before execution, so a self-reset survives and the node can run again.
  Placement rule: put RESET FIRST among the action statements - it then runs
  on every path (a later taken IF jump would skip it) and everything the node
  stores afterwards (such as DELAY's pending pause) survives the self-wipe.
  The one exception: keep RESET after any statement that reads state it would
  wipe - an IF on a just-wiped variable (e.g. {fetcher.status} after
  RESET: fetcher) aborts the run, so a defensive status check goes before it.

Dynamic variables in statement commands
---------------------------------------
Every statement command resolves {dynamic variables}, not only expressions. A NEXT: or THEN:/ELSE:
jump target, a RESET: list entry and a DELAY: value may each be a {namespace.key} reference
resolved at execution time. This is what makes a GENERIC error handler possible - it retries
whichever node routed to it without naming any node:

\`\`\`
statement[]=RESET: {error.source}, error-handler
statement[]=NEXT: {error.source}
statement[]=DELAY: {model.backoff}
\`\`\`

An unresolved variable renders "null": a RESET: entry is then a safe no-op, a DELAY: is skipped,
and a jump target fails the run loudly ("Next node 'null' does not exist") - correct for a jump,
so seed the variable before relying on it. A COMPUTE: or IF: expression over an unresolved variable
fails before evaluation and names it ("Unknown identifier: model.backoff (unresolved variable in
'{model.backoff} * 2')") - every unresolved variable when there are several ("Unknown identifier:
model.threshold or model.factor") - so the node that failed to set it can be found. See tutorial 12
for the full generic retry handler.

Iterating lists (for_each)
--------------------------
for_each[] turns part of the statement list into a loop. Each entry has the
mapping form {source} -> model.{var}; the right-hand side MUST be a model.*
key.

- A LIST-valued source becomes an iteration array: model.{var} is rebound to
  element i on each pass. Multiple list entries advance in LOCKSTEP (parallel
  arrays) and must all have the same length. At least one entry must resolve
  to a list, or the node aborts.
- A SCALAR source binds its model.{var} once, before the loop - even when
  the lists are empty.
- An UNRESOLVABLE source REMOVES the model.{var} key.

BEGIN and END split the statements into three blocks:

\`\`\`
statement[]=...       <- pre-block: runs ONCE, before the loop
statement[]=BEGIN
statement[]=...       <- each-block: runs once PER ELEMENT
statement[]=END
statement[]=...       <- post-block: runs ONCE, after the loop
\`\`\`

- Without BEGIN, the WHOLE statement list is the loop body - seed
  accumulators in a pre-block, or the seeding re-runs on every iteration.
- Iteration is strictly SEQUENTIAL, in list order, inside one node execution
  (a long list does not trip the loop guard). Contrast: the API fetcher's
  for_each fans HTTP calls out concurrently - see 'help graph-api-fetcher'.
- A taken IF jump BREAKS the loop: it ends the current iteration, skips the
  remaining elements and the post-block, and redirects traversal. An
  "ELSE: next" falls through within the iteration.
- Empty lists are fine: the each-block runs zero times; pre/post still run.
- COMPUTE yields doubles; the f:add family uses numeric promotion - inputs
  that are all whole numbers keep exact long arithmetic (including integer
  division), while any decimal argument promotes the whole computation to a
  double. So f:add composes directly with COMPUTE results; accumulate with
  either f:add or a pure-COMPUTE read-back, as below. Tame floating-point
  precision artifacts with f:round(value, int(2)) - half-up rounding on the
  number's decimal representation (1.005 rounds to 1.01 at 2 places).

\`\`\`
create node totaler
with type Loop
with properties
skill=graph.math
for_each[]=input.body.prices -> model.price
for_each[]=input.body.quantities -> model.qty
statement[]=MAPPING: int(0) -> model.total
statement[]=BEGIN
statement[]=COMPUTE: total -> {model.total} + {model.price} * {model.qty}
statement[]=MAPPING: totaler.result.total -> model.total
statement[]=END
statement[]=MAPPING: model.total -> output.body.total
\`\`\`

With prices=[10,20,30] and quantities=[7,8,9] the run yields total: 500.0 -
the pre-block seeds the accumulator once, each pass computes
total + price*qty and writes it back, and the post-block maps the final
value out. The plugin form is equivalent:
COMPUTE: line -> {model.price} * {model.qty} followed by
MAPPING: f:add(model.total, totaler.result.line) -> model.total.

Example
-------
\`\`\`
create node price-check
with type Decision
with properties
skill=graph.math
statement[]=COMPUTE: amount -> (1 - {input.body.discount}) * {book.price}
statement[]='''
IF: (1 - {input.body.discount}) * {book.price} > 5000
THEN: high-price
ELSE: low-price
'''
\`\`\`

Reusable module - author the formula once, borrow it anywhere:

\`\`\`
create node addition
with type Module
with properties
skill=graph.math
statement[]=COMPUTE: sum -> {model.a} + {model.b}
\`\`\`

\`\`\`
create node calculate
with type Compute
with properties
skill=graph.math
statement[]=MAPPING: input.body.a -> model.a
statement[]=MAPPING: input.body.b -> model.b
statement[]=EXECUTE: addition
statement[]=MAPPING: calculate.result.sum -> output.body.sum
\`\`\`

Note "calculate.result.sum", not "addition.result.sum" - the caller borrows
the logic, so the result belongs to the caller. Keep the module off the
execution path and hang it under the island knowledge layer
(island -[module]-> addition) - see 'help graph-island'.

Notes
-----
- A node executes ONCE per run (the run-once guard); a RESET statement is
  the only escape, for advanced re-execution. Use it with care.
- Loop guard: a node executed too frequently (default: more than 10 times
  per second) aborts the traversal - bound every retry loop and pace it
  with DELAY:.
- for_each[]={array-source} -> model.{var} iterates a statement block over a
  runtime array; BEGIN / END delimit the block to iterate (they are for_each
  delimiters, not IF braces) - see "Iterating lists" above. Without
  for_each[], BEGIN/END lines are accepted and ignored.
- The bounded-retry pattern (RESET the failing node and itself first, count
  attempts with f:defaultValue + f:add, exit at the bound via a taken IF
  jump, NEXT: back, DELAY: to pace) is shown under 'help graph-api-fetcher'.
`,"../../../src/main/resources/help/help graph-resume.md":`Skill: Graph Resume
-------------------
When a graph run starts with the same business correlation ID as a previously suspended
transaction, the node with this skill restores the persisted workflow state and continues
traversal from the recorded suspension point - without re-executing it.

This skill is a superset of "graph.task": the "task" property names the pluggable store
function, but restoration is encapsulated by the skill, so the node needs no input or
output data mapping.

Place the resume node early in the traversal - conventionally named "resume" and connected
right after "root", or after nodes that perform setup and initialization. When the store
has a record for the business correlation ID (model.cid), the skill merges the persisted
model key-values into the state machine (the current run's reserved keys such as model.cid
and model.instance always win), restores the traversal bookkeeping so downstream join
barriers still see branches completed before suspension, and jumps past the suspension
point onto its normal forward path.

When there is no record - a fresh transaction, which is the normal first-run case, or an
expired record - traversal simply continues along the resume node's own forward path.

Either way, the skill records the outcome in "model.run" - "resume" when a record was
restored, "fresh" when there was none. The engine does not distinguish an absent record
from an expired one; with several checkpoints in one graph, no single fallback could be
right for all of them. Handling the fresh-or-expired condition is application logic:
gate the resume node's forward path with a graph.math IF-THEN-ELSE (on model.run or on
the request shape - see "help tutorial 14") to reject the request, advise the UI, or
jump to a recovery node.

The default store behavior consumes the record on retrieval, so a duplicate resume request
cannot execute the continuation twice.

Route name
----------
"graph.resume"

Setup
-----
To enable this skill, set "skill=graph.resume" as a property in a node.

The following parameter is required in the properties of the node:

1. task - the route name of the state-store function (e.g. "v1.redis.retrieve.model")

The store function receives headers "type=get" and a body of {"cid": "...", "graph": "..."}
(the running graph's ID scopes the lookup, so a resume only ever sees records written by its
own graph - parent and subgraphs are self-contained) and returns
the persisted record, or nothing (null or an empty map) when absent or expired.

Example
-------
create node resume
with type Resume
with properties
purpose=Restore workflow state from the external state store
skill=graph.resume
task=v1.redis.retrieve.model
`,"../../../src/main/resources/help/help graph-suspend.md":`Skill: Graph Suspend
--------------------
When a graph reaches the node with this skill, the workflow state of the graph instance is
persisted to an external state store and the graph run completes normally - the transaction
can resume later through the "graph.resume" skill using the same business correlation ID.

This skill is a superset of "graph.task": the "task" property names the pluggable store
function, but the persistence envelope is assembled by the skill itself, so the node needs
no input or output data mapping.

The node carrying this skill MUST be named "suspend" - a reserved alias like "root" and
"end". There is exactly one suspend node per graph, and two patterns reach it - named
after the node that pauses:

1. Checkpoint node - a working node with a DRAWN EDGE to the "suspend" node pauses when
   its skill completes normally: the walker redirects to "suspend" instead of following
   the node's continuation edge. The drawn edge is the declaration - no node property is
   needed. The node must also have at least one other edge (the continuation): a resumed
   run continues along it, and the node itself is never re-executed. A checkpoint never
   decides - reaching it IS the decision to pause. It is a complete working node: it
   executes its skill in full (input mapping, skill, output mapping) before pausing, so
   it may carry any non-routing skill (graph.data.mapper, graph.task, graph.api.fetcher,
   graph.extension), capture the actor's input into the model, and stage the caller's
   reply in output.* - only its exit changes.

2. Decision node - a decision (graph.math) pauses by returning "suspend" from its
   IF-THEN-ELSE. On resume the decision is RE-EXECUTED against the new request input,
   so it re-decides every time: an approval proceeds, a rejection terminates, and
   anything else returns "suspend" again - a wait loop with no extra nodes. A decision
   must NOT draw an edge to the suspend node (its drawn edges are outcome alternatives,
   and the gate rejects the shape); it may stage the caller's waiting reply in output.*
   before its IFs - the outcome paths overwrite it.

(The ADRs and compiler internals call these shapes "edge mode" and "jump mode".)

When the suspend node is reachable only by jumps, anchor it behind an island so the graph
has no orphan nodes: "root -> island -> suspend" - traversal stops at the island, so the
anchor edge is never walked. The suspend node cannot be an exception handler
(exception=suspend is rejected). The retired "suspend=true" property is accepted and
ignored for one deprecation window (the gate logs a WARN) - every valid earlier model
already draws its checkpoint edge, which now declares the same behavior.

A suspension point must be the sole active branch - do not suspend between a fan-out and
its join; suspend after the join instead. Anything a later step needs must be mapped into
the "model" namespace before the suspension point, because a node's transient "result"
properties do not survive suspension - the model is the workflow's durable memory.

Unless the graph staged its own output before suspension, the skill stages a default
response body so the caller of the suspended run receives a meaningful reply:

{
  "type": "suspended",
  "cid": "<business correlation ID>"
}

Route name
----------
"graph.suspend"

Setup
-----
To enable this skill, create a node named "suspend" with "skill=graph.suspend".

The following parameters are required in the properties of the node:

1. task - the route name of the state-store function (e.g. "v1.redis.persist.model")
2. ttl - the record's time-to-live using duration syntax, e.g. 20s, 5m, 2h, 2d

The store function receives headers "type=put" and a body of:

{
  "cid":   "<business correlation ID>",
  "graph": "<the graph that suspended - cid + graph form the retrieval key>",
  "node":  "<the suspension point - the node that routed here>",
  "ttl":   <seconds>,
  "model": { the model namespace minus the per-run reserved keys },
  "seen":  { traversal bookkeeping },
  "run":   { traversal bookkeeping }
}

The record is scoped by graph + cid (the Redis reference implementation keys it
"graph:{graph_id}:{cid}"), so the same business transaction may suspend independently in
each domain's graph and in each subgraph, and a resume only ever sees its own graph's
record. When the graph runs as one iteration of a parent's for_each fan-out, the iteration
index is appended as a third segment ("graph:{graph_id}:{cid}:{index}") so concurrent
iterations do not collide. The store must acknowledge with a 2xx reply before the graph completes - a failed
store call fails the node (the optional "exception" property routes it to a handler node).

Example
-------
create node suspend
with type Suspend
with properties
purpose=Persist workflow state to the external state store
skill=graph.suspend
task=v1.redis.persist.model
ttl=2d
`,"../../../src/main/resources/help/help graph-task.md":`Skill: Graph Task
-----------------
When a node is configured with this skill of "graph task", it will invoke a composable function
through its route name and collect the function's response into the "result" property of the node.
In case of exception, the "status" and "error" fields will be set to the node's properties and the
graph execution will stop unless an exception handler node is configured.

A composable function is a TypedLambdaFunction registered using the PreLoad annotation. This provides
a lightweight method to extend a knowledge graph's capability with a small piece of business logic,
without writing a new skill - more complex business logic should be delegated to a flow extension
or a subgraph using the "graph.extension" skill.

Execution will start when the GraphExecutor reaches the node containing this skill.

Route name
----------
"graph.task"

Setup
-----
To enable this skill for a node, set "skill=graph.task" as a property in a node.

The following parameters are required in the properties of the node:

1. task - the route name of the composable function to invoke
2. input - one or more data mapping entries as input to the composable function

The system uses the same syntax of Event Script for data mapping.

Properties
----------
\`\`\`
skill=graph.task
task=route.name.of.composable.function
input[]={mapping of key-values from input, model or another node to the function's request}
output[]={optional mapping of result set to one or more variables in the 'model.' or 'output.' namespace}
\`\`\`

Optional properties
-------------------
\`\`\`
for_each[]={map an array parameter for iterative function execution}
concurrency={controls parallel function calls for an "iterative task request". Default 3, max 30}
exception={error-handler-node-name}
progress={text for the node's progress event}
\`\`\`

Progress
--------
A caller that watches the run (a REST endpoint with stream: true, a WebSocket
session, or an event with a declared x-return-path) gets a node.start event
with the progress text when the run reaches the node. The function also gets
an x-return-path header naming the node's relay route, and may send its own
progress events there: llm.run does. A node without progress passes no header,
and a graph cannot map header.x-return-path itself. See the skills reference,
"Progress events".

Input data mapping
------------------
source.composite.key -> target

The source (LHS) can use a key-value from the \`input.\` namespace, the \`model.\` namespace, another
node or a constant such as text(hello). The target (RHS) addresses the function's request:

1. \`*\` - the LHS value becomes the whole request body (same as Event Script). Data mapping entries
   are processed in order, so later entries can merge additional key-values into a request body
   that was seeded with \`*\`.
2. \`header.{name}\` - sets a request header of the function call
3. \`model.{key}\` - stages a variable in the graph's state machine instead of the request body, so
   that later entries can reference it as a **dynamic variable** (same as Event Script). e.g. after
   \`input.body.token -> model.token\`, the entry \`text(Bearer {model.token}) -> auth\` resolves the
   \`{model.token}\` reference. Engine-managed model metadata (model.cid, model.ttl, etc.) is
   immutable - a mapping that targets it is rejected.
4. any other composite key - a key-value in the request body

Example:
\`\`\`
input[]=input.body -> *
input[]=input.header.hello -> header.hello
input[]=input.body.amount -> amount
input[]=input.body.person_id -> model.person_id
input[]=text(/api/mdm/profile/{model.person_id}) -> url
\`\`\`

Static decision table
---------------------
A lookup table that changes with legislation rather than with each request belongs on a node, not
in the function. It is more readable - the product owner certifies the rules on the graph, in the
business vocabulary - and it replaces a ladder of IF-THEN-ELSE (a chain of graph.math decision nodes,
or conditionals inside a composable function) with one table that grows a row per rule instead of a
branch per rule. Do not hard-code the table in graph.math statements or in a function. Every node's
properties are copied into the state machine when the graph is instantiated, so a skill-less node's
alias is a mapping source and ONE input entry hands the whole table to a generic function:

\`\`\`
create node state-rules
with type DecisionTable
with properties
keys=[ "community-property", "separate-property" ]
community-property=[ "CA", "TX" ]
separate-property=[ "NY" ]
\`\`\`

\`\`\`
input[]=state-rules -> table
input[]=input.body.state -> key
\`\`\`

"keys" names the rules in priority order and each rule lists the values that select it. Every value
is a JSON array written as text, so the node reads as a table in the Playground and the function
reconstructs the lists (SimpleMapper in Java, serde_json in Rust) and reads the rule names from
"table.keys". For the common case no function is needed at all: a graph.data.mapper decision node
resolves the rule in one entry with the "lookup" simple plugin, its optional third argument being the
default for a miss - see "describe skill graph.data.mapper". Variations: "key[]=member" lines build a real list property,
and a nested table may be ONE JSON text property (a multi-line '''...''' value) that f:json parses
at mapping time: input[]=f:json(state-rules.table) -> table. The product owner certifies the table on
the graph and a new table ships as a new graph version, never as a code change. Wire the table node
under the graph's island so that no node is left unconnected.

If the function is declared as a TypedLambdaFunction with a PoJo input class, the request body map
is automatically converted to the PoJo at the function boundary.

Result set
----------
Upon successful execution, the function's response body is stored in the "result" parameter, the
response status in "status" and the response headers in "header" in the properties of the node.
The optional output data mapping can copy them to the 'model.' or 'output.' namespace.
The source of an output entry is a constant, a simple-plugin call (f:...), 'result' or 'result.{key}',
'model.{key}' or this node's own namespace - 'input.*' is valid only on the input side. To echo a request value, stage it at a
graph.data.mapper node (input.body.id -> model.id) and map model.id out; any other source fails the
node with an error that names the entry.

Example:
\`\`\`
output[]=result -> model.soap_request_payload
\`\`\`

Timeout
-------
The function call uses the graph instance's time-to-live from "model.ttl" (default 30000 ms).

This deadline bounds the event call to the composable function - it cannot reach inside a
generic function. When the function has its own downstream timeout contract, express it in the
input data mapping. For example, the AsyncHttpClient (async.http.request) takes its HTTP timeout
from the "x-ttl" key-value under "headers" in milliseconds, e.g. \`text(5000) -> headers.x-ttl\`
(see tutorial 13).

Exception handling
------------------
If the function throws an exception (e.g. AppException with a status code) or the call times out,
the "error" and "status" parameters of the node are set (plus "stack" when the failure carries a
stack trace). When the node has an "exception" property, the graph jumps to that error handler
node. Otherwise, the error is returned as the graph output.

With for_each, one failing element fails the node: the calls run in list order, "concurrency" at a
time, the node takes the status and error of the first failing element in list order - a later
success never replaces them - and no further batch starts. The result holds only the elements
that succeeded, in list order, and the output mappings are skipped.

When traversal jumps to the handler, the engine also stages a generic exception context that
does not name the failing node:

- error.source  - the failing node's alias
- error.code    - the status code
- error.message - the error message
- error.stack   - the stack trace, when the failure carries one

so ONE handler node can serve the "exception" route of every node in the graph - a graph.task
node, an API fetcher and an extension can all share the same handler, and error.source tells
them apart. Anchor a shared handler from an island (root -> island -> handler) because it is
reached by jumping, and note that a node is visited at most once per run unless RESET. The
alias 'error' is reserved for this namespace - probe it in a dry-run session with
"inspect error". See "describe skill graph.api.fetcher" for the canonical bounded-retry handler.

Example
-------
\`\`\`
create node prepare-soap-request
with type Task
with properties
task=v1.prepare.soap.request
input[]=input.body -> *
input[]=input.header.hello -> header.hello
output[]=result -> model.soap_request_payload
skill=graph.task
\`\`\`
`,"../../../src/main/resources/help/help import.md":`Import a graph model or a node
------------------------------
Load an exported graph model into your session as a draft for review and
update, or copy a single node from another graph model.

Syntax
------
\`\`\`
import graph from {name}
import node {node-name} from {graph-name}
\`\`\`

Example
-------
\`\`\`
import graph from helloworld
import node fetcher from helloworld
\`\`\`

Notes
-----
- The name uses letters, digits and hyphen; do not add a ".json" extension.
- 'import graph' looks in the Playground temp folder first (where
  'export graph' writes). When the file is not there, it falls back to the
  graph models deployed with the application. The message "Graph model not
  found in /tmp/graph/... Found deployed graph model" is this normal
  fallback, not an error - the deployed model is imported as your draft.
- 'import node' copies one node (its type and properties, not its
  connections) from an exported graph model in the temp folder - export the
  source graph first. If a node with the same name already exists in your
  draft, it is overwritten.
- Best practice: publish a common graph model holding reusable nodes
  (modules and skills) so team members can import them into their own
  graph models.
- In the Playground UI, the Graph view's "Import Graph" button (also on the
  empty canvas) and a graph JSON file dropped on the canvas import a model
  from your computer as your draft (POST /api/graph/import/{session-id}).
  The file must be a JSON object with a "nodes" section; "connections" is
  optional (a work in progress may have none); any other top-level section
  is refused by name, and a node without alias or types is refused too.
  CompileGraph remains the quality gate when the model is deployed.
- An import replaces the draft of every member of a shared session, like a
  command, and clears a graph instance; a corrupt model reports "Graph model
  not imported" with the reason. The UI asks before replacing a loaded graph.
`,"../../../src/main/resources/help/help inspect.md":`Inspect the state machine
-------------------------
Read a value from the current graph instance's state machine: node
properties, and the input, output and model namespaces.

Syntax
------
\`\`\`
inspect {key}
\`\`\`

\`{key}\` is a placeholder - substitute your key and do not type the braces.
A whole namespace (input | output | model | error) is also valid, e.g.
'inspect output'.

After a failed node routes to its exception handler, 'inspect error' shows the staged
exception context - error.source (the failing node), error.code, error.message and
error.stack when available. When the failing node is later retried successfully, the
context resolves: code becomes 200, the source stays, and the failure details are removed
- so an empty context means nothing failed, {source, code: 200} means recovered, and a
full context means an outstanding failure. The 'error' namespace is a first-class
state-machine citizen like 'model', which is why 'error' is a reserved node alias.

Example
-------
\`\`\`
inspect output
inspect input.body.user_id
inspect model.some_variable
inspect output.body.some_key
inspect book.price
inspect error
inspect error.source
\`\`\`

Notes
-----
- Requires a graph instance (see 'help instantiate').
- Keys may be composite (dot-bracket), e.g. output.body.profile[0].name.
- A node's properties and results are addressed by node name, e.g.
  book.price or fetcher.result.name.
- A value too large for the console is redirected: the reply prints a
  GET /api/inspect/... URL to download it instead.
`,"../../../src/main/resources/help/help instantiate.md":`Instantiate a graph instance
----------------------------
Create a runnable instance of the current graph model, optionally seeded
with mock input for development and testing. Required before the 'run',
'execute' and 'inspect' commands. This is a multi-line command: enter all
lines as one block.

Syntax
------
\`\`\`
instantiate graph
{constant} -> input.body.{key}
{constant} -> input.header.{key}
{constant} -> model.{key}
\`\`\`

Example
-------
\`\`\`
instantiate graph
int(100) -> input.body.profile_id
text(application/json) -> input.header.content-type
text(world) -> model.hello
\`\`\`

Notes
-----
- The seed lines are optional. Each line assigns a constant (text(...),
  int(...), boolean(...), etc.) to the input.body, input.header or model
  namespace - no other targets are accepted. The model namespace is the
  state machine; seed it only to emulate model variables.
- Seed keys may be composite (dot-bracket), so nested mock payloads seed
  directly:

\`\`\`
instantiate graph
text(Peter) -> input.body.profile.name
text(100 World Blvd) -> input.body.profile.address1
\`\`\`

- The graph must have a root node and an end node.
- Instantiating replaces any previous instance of your session.
- The reply reports the number of mock entries loaded and the instance's
  model.ttl (default 30000 ms), the execution time budget - seed model.ttl
  to change it.
- 'start' is an alias of 'instantiate'.
- To mock a large input.body with a JSON payload, see 'help upload'.
`,"../../../src/main/resources/help/help list.md":`List nodes, connections, graphs or flows
----------------------------------------
Show all nodes or all connections of the current graph model - or discover
the deployable graph models and Event Script flows of this server.

Syntax
------
\`\`\`
list nodes
list connections
list graphs
list flows
\`\`\`

Notes
-----
- 'list graphs' (discovery, read-only) enumerates the deployable graph
  models - the valid extension={graph-id} delegation targets - each with
  its root node's "purpose" property, so the listing reads as living
  documentation of the enterprise knowledge on this server. Follow up
  with 'describe graph {graph-id}' for a model's input/output contract.
- 'list flows' (discovery, read-only) enumerates the Event Script flows -
  the valid extension=flow://{flow-id} delegation targets.
- 'list nodes' prints each node with its type: the root node first, the end
  node last, and the other nodes in alphabetical order. A missing root or
  end node is flagged with "(does not exist)".
- 'list connections' prints one line per connection with its relation
  label(s).
- Use 'describe node {name}' for the full detail of a single node (see
  'help describe').
`,"../../../src/main/resources/help/help package.md":`Graph set packaging
-------------------
Pack graph models into one graph set - a <set>.pack file checked by the
deployment gate as it is packed - inspect a set, and deploy it all or none.
This topic explains the Playground panel, the command line and the manifest;
there is no console command behind it.

What a graph set is
-------------------
- One file, <set>.pack, holds one or more graph models. The file name
  without the extension is the set name (letters, digits, '_' and '-').
- Each graph is an entry named <graph-id>.json, and the root node's "name"
  must equal the graph id - the rule of 'export graph as'.
- The manifest carries text fields: 'set' (the set name), 'version',
  'description', 'author', the optional 'graph_id' (the set's entry-point
  graph) and anything else you add; 'format' and 'format_version' are the
  packager's. Nothing comes from the clock: the same graphs and fields
  always give the same bytes, so one file can be signed (a detached
  <set>.pack.sig beside it) and promoted.
- A set of one graph is valid: packing a graph alone is how one graph is
  signed. Only an empty set is refused.

The panel
---------
Open it from the Tools menu: "Graph set packaging". It takes the console's
place; Esc or Cancel gives it back, and the list survives a close.

- Drop several <graph-id>.json files on the panel, or browse for them, and
  "Add current graph" adds the graph in the Graph view named after its id.
  Each entry shows its node and connection counts, and what the engine
  would refuse is flagged in place - an id that breaks the file-name rule,
  a root node named differently from its id, a duplicate id - so the list
  is fixed before anything is packed.
- Name the set (required) and fill the manifest fields you want; a blank
  value is left out, and 'graph_id' must name one of the entries.
- "Pack and download" has the engine pack the set (POST /api/graph-set/pack):
  every graph passes the deployment gate first, and a set that breaks a
  rule is refused with every reason. The file is saved through the
  browser's "save as" dialog, or into its download folder.
- Drop a .pack file on the panel to inspect it (POST /api/graph-set/unpack):
  the manifest and the graphs appear; "Import as draft" loads one graph as
  your session's draft (the UI asks before replacing a loaded graph), and
  "Edit as new set" loads the whole set into the editor to pack it again.

The command line
----------------
The graph packager does the same from a build pipeline - a Java jar
(helpers/graph-packager) or a Rust binary (tools/graph-packager):

\`\`\`
graph-packager pack    --set {name} [--manifest key=value]... [--out {dir}] {graph.json}... | {folder}
graph-packager pack    --set {name} --from-manifest graphs.yaml [--manifest key=value]... [--out {dir}]
graph-packager unpack  {file.pack} --out {dir}
graph-packager inspect {file.pack} [--json]
\`\`\`

'pack' prints the SHA-256 for a signer; exit code 1 is a refused input and
2 an I/O or format error. Both engines, and the panel, pack the same graphs
and fields to the same bytes.

Deploying a set
---------------
List the set in the deployment manifest beside the loose graphs, and name a
file:/ folder the application can write, where the set is unpacked before
the gate reads it. The folder must be outside the Playground's temp folder
(location.graph.temp, /tmp/graph by default):

\`\`\`yaml
location: 'classpath:/graph'      # where <set>.pack is read from
sets:
  - 'my-set'
unpack: 'file:/tmp/unpack'
\`\`\`

- A set registers all of its graphs or none; the ERROR in the startup log
  names every graph the gate refused.
- A duplicate id that involves a set is logged as an ERROR, and the later
  copy in compile order wins (a manifest's sets follow its loose graphs).
- 'list graphs' shows a set's graphs with their set and version, and
  'import graph from {id}' finds the unpacked copy.
- A deployment through the manifest is a restart: the sets are re-read at
  every start, and the loader's generated manifest in the unpack folder
  records what it deployed and which files it wrote. To deploy a set to a
  running engine without a restart, and undeploy it by name, see
  'help deploy' (hot deployment, RFC-0017).

See also 'help export', 'help import' and 'help tutorial 2', and the guides:
the canonical package format and the configuration reference.
`,"../../../src/main/resources/help/help run.md":`Run a graph instance
--------------------
Traverse the current graph instance from the root node to the end node,
executing every node that has a skill along the way.

Syntax
------
\`\`\`
run
\`\`\`

Notes
-----
- Requires a graph instance (see 'help instantiate').
- Before traversal begins, the graph is checked against the same whole-graph
  rules that the CompileGraph deployment gate enforces (the suspend/resume
  contract). Draft authoring allows partial models, but a runnable graph must
  honor these rules - a violation is reported as "Unable to run - <reason>"
  and the run is aborted.
- Traversal starts at the root node. Multiple outgoing connections fork into
  parallel branches (synchronize them with graph.join); each node executes
  at most once per run (loop guard).
- Every run ends with either "Graph traversal completed in N ms" or
  "Graph traversal aborted: <reason>" - every abort names its reason (a node's
  error, a pre-run gate rule, the deadline).
- 'run' may be repeated on the same instance: each run clears the visited
  set and the output namespace, but model values persist across runs -
  instantiate again for a completely fresh state.
- Use 'seen' to list the nodes visited by the last run, and 'inspect' to
  read the results (e.g. 'inspect output.body').
`,"../../../src/main/resources/help/help schema.md":`Graph schema
------------
Declare the graph's request and response as a 'schema' property on the root
and end nodes, in a closed subset of OpenAPI 3.0. The engine validates every
request at the root, answers an OpenAPI 3.0 document on demand, and the
Schema panel fills the declaration in from discovery and from the last run.
This topic explains the property, the panel and the endpoints; there is no
console command behind it.

The declaration
---------------
- The root node's 'schema' describes the request: 'schema.body' for
  input.body and 'schema.header' for input.header. The end node's 'schema'
  describes the response (output.body, output.header) and is documentary -
  it is never enforced.
- Both parts are ordinary nested properties, written with the composite keys
  of 'create node' and 'update node':

\`\`\`
update node root
with type Root
with properties
schema.body.type=object
schema.body.required[]=amount
schema.body.properties.amount.type=number
schema.body.properties.amount.minimum=0
schema.body.properties.currency.type=string
schema.body.properties.currency.enum[]=USD
schema.body.properties.currency.enum[]=EUR
schema.header.required[]=X-Tenant
schema.header.properties.X-Tenant.type=string
\`\`\`

- The vocabulary is closed: type (object, array, string, number, integer,
  boolean), properties, required, items, enum, minimum, maximum,
  exclusiveMinimum, exclusiveMaximum, minLength, maxLength, pattern,
  minItems, maxItems, nullable and additionalProperties; title, description,
  example and format are documentary. The deployment gate - and the
  pre-run check before 'run' - refuses any other keyword, a keyword that
  does not apply to the declared type, and a malformed value, naming the
  location: "node root - schema.body.properties.amount: unknown keyword
  'min' - ...".
- Types are strict JSON types: a numeric string is not a number; money is
  a string with a pattern. A header is text, so an integer header validates
  the parsed text, and header names match case-insensitively.

Validation at the root
----------------------
- When the root carries a 'schema', every run validates input.body and
  input.header against it first - before the root's own skill or anything
  else - through the built-in function graph.schema.validator. The step is
  assumed: nothing is written into the node for it.
- Success prints "Input validated by graph.schema.validator in N ms".
  Failure aborts the run with every violation in one message, at most ten:
  "Graph traversal aborted: Input validation failed - input.body.amount:
  expected number, got string; input.header.X-Tenant: required (node root)".
  A deployed graph answers HTTP 400 with the same message; a root
  'exception=' handler takes over with error.message, error.source and
  error.code.
- A dry run validates exactly as a deployed run does: 'instantiate graph',
  Upload the mock body and the Headers rows, then 'run'.

The panel
---------
Open it from the Tools menu, "Graph schema", or from the root or end node
editor. It takes the console's place; Esc or Cancel gives it back, and
unsaved rows survive a close.

- Two tabs: Input (node root) and Output (node end). Each has a Body
  section, one row per path (items[] for a list), and a Headers section,
  one row per header name: path or name, type, req, description, example,
  and a chip - declared, discovered (the tooltip names the referencing
  nodes), from last run, or new. A second chip summarizes the keywords the
  panel does not edit (enum, minimum, pattern, ...); they are kept as
  declared and edited in the node editor.
- The rows are pre-filled from the engine's view of the draft: what the
  model references, merged with what the nodes declare. The engine's
  declaration-versus-model issues are listed above the rows.
- "Fill from last run" types the rows from the instance's actual input and
  output after a dry run - the only way to type a task's or a fetcher's
  result. "Reload" discards unsaved rows.
- "Save root schema" / "Save end schema" writes the declaration through one
  'update node', so every member of the session sees it; what the gate
  would refuse is flagged in place first.
- "Download YAML" saves the draft's OpenAPI document.

The endpoints
-------------
Dev mode only:

\`\`\`
GET /api/openapi/{graph-id}                    # a deployed graph, YAML attachment
GET /api/openapi/{graph-id}?format=json        # the same as JSON
GET /api/openapi/{graph-id}?view=contract      # the derived contract with its evidence
GET /api/openapi/session/{sessionId}           # the same views for this session's draft
\`\`\`

The document holds POST /api/graph/{graph-id} with the request body, the
header parameters, the 200 response with its body and headers, every staged
output.status, and the error shape; it is derived from the model each time
and never stored. Paste the URL into Swagger UI's explore bar to try the
graph from there. 'describe graph {graph-id}' prints the same surface as
text, with [declared] on a path only the declaration knows.

See also 'help describe', 'help upload', 'help run' and the guide
"The graph contract".
`,"../../../src/main/resources/help/help seen.md":`Display nodes that have been 'seen'
-----------------------------------
List the nodes of the current graph instance that have been seen - visited
by graph traversal or executed directly.

Syntax
------
\`\`\`
seen
\`\`\`

Notes
-----
- Requires a graph instance (see 'help instantiate').
- Covers nodes visited by 'run' and nodes tested with 'execute'.
- The visited set is cleared at the start of each run.
`,"../../../src/main/resources/help/help session.md":`Session commands
----------------
Manage your Playground session and collaborate with other users by
subscribing to a primary session, so both users see and drive the same graph.

Syntax
------
\`\`\`
session                    show this session's id and subscriptions
session subscribe {id}     mirror a primary session into yours
session unsubscribe        detach from the session you subscribed to
session reset              restart your session
\`\`\`

Example
-------
\`\`\`
> session
Session ws-178443-2 started since 2026-06-02 10:20:32.054
subscribed by [ws-485844-4]
\`\`\`

Notes
-----
- 'session' shows the session id and start time, the session you subscribed
  to (if any), and the sessions subscribed to yours.
- Subscribing mirrors commands both ways: input commands from either user
  run in both sessions, keeping the graphs in sync. A mock-data upload
  (POST /api/mock/{id}, see 'help upload') travels the same way: it loads
  into every member's graph instance. On subscribe the graphs
  are aligned - if the primary session is empty, your draft is pushed to it;
  otherwise its graph replaces your draft.
- You can subscribe only to a primary session (one that has not itself
  subscribed to another), and never to yourself. If you are already
  subscribed, do 'session reset' before subscribing to another session.
- 'session unsubscribe' decouples your session from the one you subscribed
  to; your graph is retained so you can continue editing. A primary session
  gets "Nothing to unsubscribe".
- 'session reset' restarts your session with an empty draft graph. As a
  primary session it disconnects all subscribers (they keep their own
  graphs); as a subscriber it unsubscribes first. Export first if you want
  to keep your draft (see 'help export').
- The companion REST endpoints reject 'session subscribe', 'session
  unsubscribe' and 'session reset': a companion is an assistant to a
  session, not a session of its own. Only the read-only 'session' status
  query works there - session topology is managed from a
  WebSocket-connected session (the browser console) only.
`,"../../../src/main/resources/help/help tutorial 1.md":`Tutorial 1
----------
Welcome to the MiniGraph Playground, the self-service user interface for creating
applications with the Active Knowledge Graph.

In this tutorial, you will create the simplest possible application: a graph model
that returns a "hello world" message.

Exercise
--------
If you can see this page, you have successfully started the MiniGraph Playground in a
browser and connected to a designer workbench session.

If your session is disconnected, select the "Tools" dropdown in the top-right corner,
click MiniGraph's start toggle and select "MiniGraph".

Create the starting point of a graph
------------------------------------
**Create a root node** — the starting point of every graph model.
Select multiline and enter the following command in the bottom-right input box.

\`\`\`
create node root
with type Root
with properties
purpose=Tutorial one to return a 'hello world' message
\`\`\`

The console displays:

\`\`\`
> create node root...
Graph with 1 node described in /api/graph/model/ws-875677-2/165-1
\`\`\`

A drawing appears on the right-hand side under the "Graph" tab: a graph with a single
node called "root" has been created.

\`ws-875677-2\` is the session ID of the workbench.
\`165-1\` is a random number for the session that you can ignore.

Create an end node
------------------
An end node is the exit point of a graph model. Enter the following to create one.

\`\`\`
create node end
with type End
with properties
skill=graph.data.mapper
mapping[]=text(hello world) -> output.body
\`\`\`

The console displays:

\`\`\`
> create node end...
Graph with 2 nodes described in /api/graph/model/ws-875677-2/061-2
\`\`\`

The \`skill=graph.data.mapper\` line assigns the data mapper skill to the end node.
A data mapper node performs data mapping when it executes.

The mapping statement \`mapping[]=text(hello world) -> output.body\` maps the constant
"hello world" to \`output.body\` — the response payload when the graph is executed.
The \`[]\` suffix means \`mapping\` is a list: each \`mapping[]=\` line appends one statement.

MiniGraph uses the same data mapping syntax as Event Script. For a quick reference,
enter "help graph-data-mapper" in the console.

First attempt to run the graph
------------------------------
To run a graph model, first create an instance of it with the \`instantiate graph\` command.

The console displays:

\`\`\`
> instantiate graph
Graph instance created. Loaded 0 mock entries, model.ttl = 30000 ms
\`\`\`

Now try to run the graph by entering the \`run\` command.

The console displays:

\`\`\`
> run
Walk to root
\`\`\`

The system starts graph traversal from the starting point, i.e. the root node —
and then nothing happens.

What is missing?
----------------
An Active Knowledge Graph is a "property graph" that contains one or more "active"
nodes. An active node carries a "skill" that is backed by a composable function.

The system traverses the graph from the root node. Nothing happened because there is
no further node to reach after the root node: the two nodes are not yet connected,
so traversal stops before it can reach the end node.

Connecting nodes
----------------
Enter the following command to connect the root node to the end node.

\`\`\`
connect root to end with done
\`\`\`

The console displays:

\`\`\`
> connect root to end with done
node root connected to end
Graph with 2 nodes described in /api/graph/model/ws-875677-2/551-3
\`\`\`

The graph drawing on the right panel is updated.

Running the graph
-----------------
You now have a graph with a starting point and an ending point, where one node
carries a skill — the end node with its data mapping statement.

Instantiate the graph again and run it by entering the following commands.

\`\`\`
instantiate graph
run
\`\`\`

The console displays:

\`\`\`
> instantiate graph
Graph instance created. Loaded 0 mock entries, model.ttl = 30000 ms
> run
Walk to root
Walk to end
Executed end with skill graph.data.mapper in 1.736 ms
{
  "output": {
    "body": "hello world"
  }
}
Graph traversal completed in 9 ms
\`\`\`

Congratulations — you have created your first working MiniGraph.
It returns "hello world" when it runs.

Export the graph
----------------
You may now export the graph so that you can deploy it later.

Enter the export command below:

\`\`\`
export graph as tutorial-1
\`\`\`

This exports the graph model in JSON format with the name \`tutorial-1\`
as "/tmp/graph/tutorial-1.json".

The console displays:

\`\`\`
> export graph as tutorial-1
Added name=tutorial-1 to Root node
Graph exported to /tmp/graph/tutorial-1.json
Described in /api/graph/model/tutorial-1/436-4
\`\`\`

Note that the system adds the graph name (its unique "id") to the root node.
This prevents you from accidentally overwriting a different graph model.

Help pages
----------
To learn more about each command used in this tutorial, enter:

\`\`\`
help create
help connect
help instantiate
help run
help export
\`\`\`

Summary
-------
In this tutorial, you created the simplest graph model — it returns a "hello world"
message when its graph API endpoint is called — exported it, and tried some help pages.

Well done. Let's move on to "Tutorial 2".
`,"../../../src/main/resources/help/help tutorial 10.md":`Tutorial 10
-----------
In this tutorial, you will create a graph model that uses another graph model as an extension.

Exercise
--------
You will use an existing graph model as an extension, then create a new graph model that calls it.

To clear the previous graph session, click the Tools button in the top-right corner and click the
"Stop" and "Start" toggle button. A new graph session will start.

What is a graph extension?
--------------------------
A graph extension is a graph model built to serve some logic that another graph model can reuse.

The \`extension\` property of a graph.extension node names a **deployed** graph model — one compiled
at application startup from the \`resources/graph\` folder (the same ids callable at
POST /api/graph/{graph-id}). A session draft is not addressable as an extension: export and deploy
it first.

Import tutorial 3 as an extension
---------------------------------
Enter the following to import tutorial 3. Note that tutorial-3.json is preloaded into the
\`resources/graph\` folder.

\`\`\`
> import graph from tutorial-3
Graph model not found in /tmp/graph/tutorial-3.json
Found deployed graph model in classpath:/graph
Graph model imported as draft
\`\`\`

Once the graph model is imported, start the graph with mock data.

\`\`\`
start graph
int(100) -> input.body.person_id
\`\`\`

Then do a 'dry-run'.

\`\`\`
> run
Walk to root
Walk to fetcher
Executed fetcher with skill graph.api.fetcher in 0.982 ms
Walk to end
{
  "output": {
    "body": {
      "address": "100 World Blvd",
      "name": "Peter"
    }
  }
}
Graph traversal completed in 2 ms
\`\`\`

You can see that it fetches data using the input parameter (person_id=100) and returns the name
and address of the person. This is the behavior your new graph will reuse.

Restart playground session
--------------------------
You will clear the current graph session — click the Tools button in the top-right corner and
click the "Stop" and "Start" toggle button. A new graph session will start.

Create a root node and an end node
----------------------------------
You will create a new graph model with a root node and an end node.

\`\`\`
create node root
with type Root
with properties
name=tutorial-10
purpose=Demonstrate the use of graph extension
\`\`\`

\`\`\`
create node end
with type End
\`\`\`

Create a node to use an extension
---------------------------------
Enter the following to create an extension node. The skill is 'graph.extension' and the
'extension' property names the deployed graph model 'tutorial-3'.

The input mapping sets the input parameter(s) of the extension, which is itself a graph model.
The output mapping sets the result from the extension to the output payload.

\`\`\`
create node extension
with type Extension
with properties
skill=graph.extension
extension=tutorial-3
input[]=input.body.person_id -> person_id
output[]=result -> output.body
\`\`\`

Connect the nodes to complete the graph model
---------------------------------------------

\`\`\`
connect root to extension with run
connect extension to end with finish
\`\`\`

Test the graph model
--------------------
Enter the following to instantiate the graph model with mock input.

\`\`\`
instantiate graph
int(100) -> input.body.person_id
\`\`\`

Then do a 'dry-run'.

\`\`\`
> run
Walk to root
Walk to extension
Executed extension with skill graph.extension in 19.013 ms
Walk to end
{
  "output": {
    "body": {
      "address": "100 World Blvd",
      "name": "Peter"
    }
  }
}
Graph traversal completed in 20 ms
\`\`\`

The input of the current graph instance is mapped as an input parameter to the extension
'tutorial-3', and the result is mapped as the output of the graph.

If you inspect the extension node, you will see:

\`\`\`
> inspect extension
{
  "inspect": "extension",
  "outcome": {
    "result": {
      "address": "100 World Blvd",
      "name": "Peter"
    },
    "live": true,
    "target": "tutorial-3",
    "status": 200
  }
}
> inspect output
{
  "inspect": "output",
  "outcome": {
    "body": {
      "address": "100 World Blvd",
      "name": "Peter"
    }
  }
}
\`\`\`

Check the application log
-------------------------
Complete telemetry information is shown in the application log. You will see that 'tutorial-3' is
invoked as an extension and that it fetches data from the data provider with the input parameter
'person_id'.

\`\`\`
Call extension tutorial-3, ttl=30000
GET http://127.0.0.1:8085/api/mdm/profile/100, with [person_id], ttl=30000
\`\`\`

This is a small example, but it demonstrates the pattern: a typical main graph model uses one or
more extensions for API data fetching, then performs decision-making using the retrieved data.

Reusability
-----------
Graph extension promotes reusability. Common use cases can be built as graph models and made
available as "extensions" for other graph models to use.

Export the graph model
----------------------
Now you may save the graph model by exporting it.

\`\`\`
> export graph as tutorial-10
Graph exported to /tmp/graph/tutorial-10.json
Described in /api/graph/model/tutorial-10/286-8
\`\`\`

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-10.json" to your application's
\`resources/graph\` folder. You can then test the deployed model with a curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-10 \\
  -H "Content-Type: application/json" \\
  -d '{ 
    "person_id": 100
}'
\`\`\`

Summary
-------
In this tutorial, you have created a graph model that uses a graph extension: the 'extension'
property names a deployed graph model, input mappings feed its input.body, and the extension's
output.body comes back as the node's result.
`,"../../../src/main/resources/help/help tutorial 11.md":`Tutorial 11
-----------
In this tutorial, you will create a graph model that uses an "event flow" as an extension.

Pre-requisite
-------------
You would need some working knowledge of Event Script. For more details, see the
Event Script guide: https://accenture.github.io/mercury-composable/guides/event-script/

Assuming you already know how to create an event flow (configuration plus composable functions as
tasks), it is easy to use an event flow as an extension.

What is a flow extension?
-------------------------
A flow extension is an event flow built to serve some logic that a graph model can reuse. The same
graph.extension skill from tutorial 10 is used — only the target changes: the "flow://" protocol
prefix tells the system to execute an event flow instead of another graph model.

Import the graph model from tutorial 10
---------------------------------------
In tutorial 10, you created a main graph that calls another graph as an extension and exported it
as tutorial-10. Import it back as your starting point:

\`\`\`
import graph from tutorial-10
\`\`\`

The import loads the version you exported in tutorial 10 from the temporary graph folder — or
falls back to the preloaded copy in classpath:/graph if you have not exported one.

Edit the root node
------------------
Enter 'edit node root' and copy-n-paste the content into the input box. Change the name and
purpose for tutorial 11.

\`\`\`
update node root
with type Root
with properties
name=tutorial-11
purpose=Demonstrate the use of flow extension
\`\`\`

Edit the extension node
-----------------------
Enter 'edit node extension' and copy-n-paste the content into the input box. Update the extension
to "flow://flow-11" and change the input statements to pass "hello" and "message" as parameters.
The flow protocol prefix tells the system to execute the flow with the identifier "flow-11".

\`\`\`
update node extension
with type Extension
with properties
extension=flow://flow-11
input[]=input.body.hello -> hello
input[]=input.body.message -> message
output[]=result -> output.body
skill=graph.extension
\`\`\`

About flow 11
-------------
For your convenience, "flow-11" is preloaded. You can review the configuration files "flows.yaml"
and "flow-11.yml" in the resources folder. The event flow "flow-11" is an echo program: the task
"no.op" echoes everything from the input and passes it as output. Below is an extract of the event
flow's first task.

\`\`\`yaml
tasks:
  - input:
      # pass all input parameters as arguments
      - 'input.body -> *'
    process: 'no.op'
    output:
      - 'result -> output.body'
    description: 'echo everything in the input payload'
    execution: end
\`\`\`

Perform a dry-run
-----------------
To test the updated graph model, instantiate the graph with the two inputs "hello" and "message"
as follows:

\`\`\`
instantiate graph
text(world) -> input.body.hello
text(this is a good day) -> input.body.message
\`\`\`

Then enter 'run' to execute the graph.

\`\`\`
> start graph...
Graph instance created. Loaded 2 mock entries, model.ttl = 30000 ms
> run
Walk to root
Walk to extension
Executed extension with skill graph.extension in 5.46 ms
Walk to end
{
  "output": {
    "body": {
      "hello": "world",
      "message": "this is a good day"
    }
  }
}
Graph traversal completed in 7 ms
\`\`\`

You can also check the application log, where telemetry and tracing information are shown.

\`\`\`
Call extension flow://flow-11, ttl=30000
{trace={path=/graph/playground, service=graph.extension...
{trace={path=/graph/playground, service=no.op...
{trace={path=/graph/playground, service=task.executor...
{trace={path=/graph/playground, service=event.script.manager...
\`\`\`

This validates that the event flow instance for "flow-11" was executed by the graph instance for
tutorial-11.

Why extend a graph model with an event flow?
--------------------------------------------
While the graph extension discussed in tutorial 10 can compose sophisticated and powerful graph
models, extending a graph with an event flow lets you go beyond API fetching, data mapping,
computation and decision-making.

With an event flow, you can model very complex transaction processing in "pro-code". Combining
graph modeling with Event Script programming gives you the best of both worlds — no-code and
pro-code — to tackle the most demanding use cases.

Export the graph model
----------------------
Now you may save the graph model by exporting it.

\`\`\`
> export graph as tutorial-11
Graph exported to /tmp/graph/tutorial-11.json
Described in /api/graph/model/tutorial-11/794-6
\`\`\`

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-11.json" to your application's
\`resources/graph\` folder. You can then test the deployed model with a curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-11 \\
  -H "Content-Type: application/json" \\
  -d '{ 
    "hello": "world",
    "message": "this is a good day"
}'
\`\`\`

Summary
-------
In this tutorial, you have used an event flow as an extension to a graph model, selected with the
flow protocol prefix "flow://". The delegation contract is the same as for a sub-graph: the input
mappings feed the flow's input.body, and the flow's output.body comes back as the node's result.
`,"../../../src/main/resources/help/help tutorial 12.md":`Tutorial 12
-----------
In this tutorial, you will create a graph model with custom error handling.

Exercise
--------
You will import tutorial 3 and add an error-handler node that retries an API failure.

To clear the previous graph session, click the Tools button in the top-right corner and click the
"Stop" and "Start" toggle button. A new graph session will start.

Import tutorial 3 as a template
-------------------------------
Enter the following to import tutorial 3. Note that tutorial-3.json is preloaded into the
\`resources/graph\` folder.

\`\`\`
> import graph from tutorial-3
Graph model not found in /tmp/graph/tutorial-3.json
Found deployed graph model in classpath:/graph
Graph model imported as draft
\`\`\`

Update the root node
--------------------
Enter the following to update the root node. It assigns the skill "graph.data.mapper" to the node
and maps the input parameter "exception" to the model variable with the same name.

The \`f:defaultValue()\` plugin function sets the variable "model.exception" to false when the input
parameter is not given.

We will use the model.exception parameter to trigger a simulated exception in the mdm-profile
service.

\`\`\`
update node root
with type Root
with properties
mapping[]=f:defaultValue(input.body.exception, boolean(false)) -> model.exception
name=tutorial-12
purpose=Demonstrate custom error handling
skill=graph.data.mapper
\`\`\`

Update the dictionary
---------------------
For person-address, you will add the input parameter \`exception:false\`, where ":false" is the
default value of the parameter when it is not given.

\`\`\`
update node person-address
with type Dictionary
with properties
input[]=person_id
input[]=exception:false
output[]=response.profile.address -> result.address
provider=mdm-profile
purpose=address of a person
\`\`\`

and do the same for person-name

\`\`\`
update node person-name
with type Dictionary
with properties
input[]=person_id
input[]=exception:false
output[]=response.profile.name -> result.name
provider=mdm-profile
purpose=name of a person
\`\`\`

Update the data provider
------------------------
You will add the input data mapping \`exception -> header.x-exception\` to the mdm-profile node. The
input parameter "exception" is used to set the HTTP request header "X-Exception".

\`\`\`
update node mdm-profile
with type Provider
with properties
feature[]=log-request-headers
feature[]=log-response-headers
input[]=text(application/json) -> header.accept
input[]=exception -> header.x-exception
input[]=person_id -> path_parameter.id
method=GET
purpose=Master Data Management's profile management endpoint
url=http://127.0.0.1:\${rest.server.port:8080}/api/mdm/profile/{id}
\`\`\`

Update the fetcher node
-----------------------
You will add the input data mapping \`model.exception -> exception\` to set the parameter
"exception" when retrieving the two data dictionary items (person-name and person-address).

You also add the property \`exception=error-handler\`. This tells the system to route the flow to
the "error-handler" node when a call fails, instead of aborting the graph traversal.

\`\`\`
update node fetcher
with type Fetcher
with properties
dictionary[]=person-name
dictionary[]=person-address
exception=error-handler
input[]=input.body.person_id -> person_id
input[]=model.exception -> exception
output[]=result.name -> output.body.name
output[]=result.address -> output.body.address
skill=graph.api.fetcher
\`\`\`

The dev-mode mock endpoint (mock.mdm.profile) answers with a 401 "simulated
exception" when the request header x-exception is true. In the Java example it
reads like this (the Rust example's mock endpoint does the same):

\`\`\`java
@Override
public Object handleEvent(Map<String, String> headers, AsyncHttpRequest input, int instance) {
    if ("true".equals(input.getHeader("x-exception"))) {
        throw new AppException(401, "simulated exception");
    }
    // for simplicity, business logic not shown here
}
\`\`\`

Create the error-handler node
-----------------------------
You will now create the error-handler node referenced by the fetcher above.

When the "exception" property is configured on a fetcher, a failed call — an error status is
always a value of 400 or higher — does not abort the graph traversal: the engine sets the node's
"status" and "error" variables, skips its output mappings, and routes the flow to the named error
handler.

This handler is GENERIC: it never names the failing node. When a failed node routes to its
"exception" handler, the engine stages the exception context in the state machine —
error.source (the failing node's alias), error.code (the status code), error.message and
error.stack when available — and every statement command resolves {dynamic variables}, so the
handler reads and jumps back through the context ('inspect error' shows it in a dry-run
session; the node alias "error" is reserved for this namespace).

The handler's statements run in order:

1. The first IF tests "{error.code}". It is good practice to test for exactly 200 so an
   unintended configuration error cannot slip through. On HTTP-200 the THEN branch jumps to the
   end node — a taken node-jump ends the statement list immediately. Otherwise the ELSE branch
   resolves to "next" and falls through to the following statements.
2. RESET comes **first among the action statements**: it clears the run-once guard and state of a
   comma-separated list of nodes so they can be executed again — here "{error.source}" (whichever
   node routed here) and the error-handler itself (a node may reset itself because the run-once
   mark is set before its statements execute). Placing RESET early guarantees it runs on every
   path — a later taken IF jump would skip it — and everything the node stores afterwards (such
   as the pending DELAY) survives the self-wipe. Keep RESET **after** any check that reads state
   it would wipe: the status IF above must run first, because RESET clears the failing node's
   "status" and an IF on a wiped variable aborts the run (the staged "error.*" context itself is
   not node state, so it survives).
3. The two MAPPING statements increment the retry counter "model.attempts" (\`f:defaultValue()\`
   seeds it to 0 on the first pass). The "model" namespace is not touched by RESET.
4. The second IF bounds the retry loop: after 3 attempts it jumps to the "clear-exception" node.
5. "NEXT: {error.source}" tells the traversal system to jump back to the failing node — whichever
   node routed here. Unlike a taken IF jump, NEXT does not stop the statement list — the jump is
   applied after the whole list completes.
6. "DELAY: 50" pauses for 50 milliseconds after this node completes, before the next retry. Pacing
   retries is a best practice: it avoids very rapid retries that can cause a "recovery storm" — an
   unintended denial-of-service attack on the target service. (A DELAY value may also be a dynamic
   variable, e.g. "DELAY: {model.backoff}" for a computed backoff.)

After the successful retry, the virtual "error" node reports the RECOVERY instead of the stale
failure: "inspect error" shows code=200 with the source kept and the failure details removed.
An empty context means nothing failed; a full context means an outstanding failure.

\`\`\`
create node error-handler
with type Decision
with properties
skill=graph.math
statement[]='''
IF: {error.code} == 200
THEN: end
ELSE: next
'''
statement[]=RESET: {error.source}, error-handler
statement[]=MAPPING: f:defaultValue(model.attempts, int(0)) -> model.attempts
statement[]=MAPPING: f:add(model.attempts, int(1)) -> model.attempts
statement[]='''
IF: {model.attempts} >= 3
THEN: clear-exception
ELSE: next
'''
statement[]=NEXT: {error.source}
statement[]=DELAY: 50
\`\`\`

Create the clear-exception node
-------------------------------
In the clear-exception node, the RESET comes first (nothing before it reads node state), clearing
the failing node — again via the dynamic "{error.source}" reference, since the exception context
stays readable for the rest of the run — and the clear-exception node itself so that the system
can execute them again. You then set the variable "model.exception" to false so that the mock
service returns a normal response instead of an exception, and clear "model.attempts" to zero.

\`\`\`
create node clear-exception
with type Decision
with properties
skill=graph.math
statement[]=RESET: {error.source}, clear-exception
statement[]=MAPPING: boolean(false) -> model.exception
statement[]=MAPPING: int(0) -> model.attempts
\`\`\`

Connections for error-handler and clear-exception nodes
-------------------------------------------------------
Create the connections to complete the retry loop.

\`\`\`
connect error-handler to fetcher with retry
connect clear-exception to fetcher with reset
\`\`\`

Do a dry-run
------------
Enter the following to start the graph with mock input data. You are setting the integer 100 to
person_id and the boolean value "true" to exception in the input payload.

\`\`\`
start graph
int(100) -> input.body.person_id
boolean(true) -> input.body.exception
\`\`\`

Execute the run command.

\`\`\`
> run
Walk to root
Executed root with skill graph.data.mapper in 0.231 ms
Walk to fetcher
Walk to dictionary
Executed dictionary with skill graph.island in 0.014 ms
Executed fetcher with skill graph.api.fetcher in 21.83 ms
Walk to error-handler
Executed error-handler with skill graph.math in 52.242 ms
Walk to fetcher
Executed fetcher with skill graph.api.fetcher in 8.025 ms
Walk to error-handler
Executed error-handler with skill graph.math in 51.824 ms
Walk to fetcher
Executed fetcher with skill graph.api.fetcher in 8.264 ms
Walk to error-handler
Executed error-handler with skill graph.math in 51.837 ms
Walk to clear-exception
Executed clear-exception with skill graph.math in 0.132 ms
Walk to fetcher
Executed fetcher with skill graph.api.fetcher in 0.547 ms
Walk to end
{
  "output": {
    "body": {
      "address": "100 World Blvd",
      "name": "Peter"
    }
  }
}
Graph traversal completed in 201 ms
\`\`\`

The graph traversal log shows that the "error-handler" node executed 3 times before the
clear-exception node ran. After the exception is cleared, the mock service returns a correct
result set as "output".

Export the graph model
----------------------
Now you may save the graph model by exporting it.

\`\`\`
> export graph as tutorial-12
Graph exported to /tmp/graph/tutorial-12.json
Described in /api/graph/model/tutorial-12/591-5
\`\`\`

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-12.json" to your application's
\`resources/graph\` folder. You can then test the deployed model with a curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-12 \\
  -H "Content-Type: application/json" \\
  -d '{ 
    "person_id": 100,
    "exception": true
}'
\`\`\`

Summary
-------
In this tutorial, you have used tutorial-3 as a template and enhanced it with custom error
handling.

You have used the keywords "RESET", "NEXT" and "DELAY" to clear the state of visited nodes, to
tell the graph traversal system to route to a specific node, and to introduce an artificial delay
that avoids overwhelming the target service.

IMPORTANT: Graph traversal loops
--------------------------------
The graph traversal system is designed to allow a node to be executed only once per run.

When you use the keyword "RESET: node-name", the "seen" status and all state information are
cleared so that the node can be executed again. This creates the potential for an endless loop in
graph traversal.

Therefore, always include decision logic that bounds the looping or retries — like the
"model.attempts" counter in this tutorial.

As a protection mechanism, the system has built-in loop detection. When a node is executed too
frequently, the graph traversal is aborted.

The default parameters in \`application.properties\` allow 10 visits per second for the same node.

\`\`\`properties
graph.max.loop.interval=1000
graph.node.high.frequency=10
\`\`\`
`,"../../../src/main/resources/help/help tutorial 13.md":`Tutorial 13
-----------
In this session, you will create a graph model that invokes a composable function using the
"graph.task" skill. The composable function is the AsyncHttpClient (route "async.http.request")
provided by the platform-core module, turning the task node into an HTTP client by configuration.

Pre-requisite
-------------
You would need some working knowledge of composable functions. A composable function is a
TypedLambdaFunction registered with the PreLoad annotation. For more details, please refer to the
[Developer Guide](https://accenture.github.io/mercury-composable/).

What is a task?
---------------
A task is a node that invokes a composable function through its route name. MiniGraph is designed to be
zero-code with built-in skills for data mapping, decision-making and API fetching. More complex business
logic is delegated to a flow extension or a subgraph (tutorials 10 and 11). A task node sits in between -
it provides a lightweight method to extend a knowledge graph's capability with a small piece of business
logic, without writing a new skill.

In this tutorial, the "small piece of business logic" is not custom code at all - it is the framework's
own AsyncHttpClient. Any function registered in the platform is callable by route name, so the task node
can drive an HTTP call purely by configuration.

Create the graph model
----------------------
Create the root node:

\`\`\`
create node root
with type Root
with properties
name=tutorial-13
purpose=Demonstrate the graph.task skill - invoking a composable function through its route name
\`\`\`

Create the task node. The "task" property is the route name of the composable function:

\`\`\`
create node hello-task
with type Task
with properties
input[]=input.body.person_id -> model.person_id
input[]=text(http://127.0.0.1:\${rest.server.port:8080}) -> host
input[]=text(/api/mdm/profile/{model.person_id}) -> url
input[]=text(GET) -> method
input[]=text(application/json) -> headers.accept
input[]=text(5000) -> headers.x-ttl
output[]=result -> output.body
purpose=Invoke AsyncHttpClient with route 'async.http.request' to fetch a user profile
skill=graph.task
task=async.http.request
\`\`\`

Create the end node and connect the three nodes:

\`\`\`
create node end
with type End
\`\`\`

\`\`\`
connect root to hello-task with run
connect hello-task to end with finish
\`\`\`

For your convenience, this graph model is also preloaded. You can import it with
'import graph from tutorial-13' instead of creating the nodes manually.

About the input data mapping
----------------------------
The input data mapping follows the Event Script syntax and is applied in declaration order:

1. \`input.body.person_id -> model.person_id\` stages a variable in the graph's state machine
   (the \`model.\` namespace). It does not become part of the function's request - it is kept for
   later entries to reference.
2. \`text(/api/mdm/profile/{model.person_id}) -> url\` demonstrates a **dynamic variable**: the
   \`{model.person_id}\` reference inside the text constant is substituted with the model value
   staged by the earlier entry. This is the same idiom as Event Script's
   \`text(Bearer {model.token}) -> headers.Authorization\`.
3. \`text(http://127.0.0.1:\${rest.server.port:8080}) -> host\` demonstrates **environment variable
   substitution**. The \`\${name:default}\` reference is resolved by the configuration system when the
   model is loaded - at 'instantiate graph' for a dry-run and at deployment time for a deployed
   model - so both lanes behave the same. The authored model (and any export) keeps the \`\${...}\`
   placeholder, making the model portable across environments.
4. \`text(application/json) -> headers.accept\` declares the response type this client accepts.
   Always declare it instead of relying on an HTTP library's implicit default - with an explicit
   accept, the profile service replies with \`content-type: application/json\` and the
   AsyncHttpClient decodes the response body into a map.
5. \`text(5000) -> headers.x-ttl\` sets the **HTTP timeout** of the AsyncHttpClient. The graph's
   regular ttl propagation (a node's optional \`ttl\` property, else \`model.ttl\`) bounds only the
   event call to the composable function - it cannot reach inside a generic function, so the
   HTTP client would otherwise run on its own 30-second default. The X-TTL value is expressed
   in **milliseconds**. It also rides the wire as the \`X-TTL\` request header, so a downstream
   Mercury service adopts it as its processing deadline (end-to-end deadline propagation).
6. Any other RHS such as \`url\` and \`method\` is a composite key path in the function's request body.
   RHS \`*\` would map the LHS value as the whole request body, and \`header.{name}\` would set a
   request header of the function call.

About async.http.request
------------------------
The input data mapping above builds a map of key-values. The AsyncHttpRequest class in platform-core
renders that map into an HTTP request through its "fromMap" method at the function boundary. The
commonly used keys are:

\`\`\`
host              target host, e.g. http://127.0.0.1:8080
url               URI path, e.g. /api/mdm/profile/100
method            GET, POST, PUT, DELETE, etc.
headers.{name}    an HTTP request header
headers.x-ttl     HTTP timeout in milliseconds (default 30000); also propagates on the wire
body              the HTTP request body (for POST/PUT)
parameters.query.{name}   a query parameter
\`\`\`

The mock MDM profile service (GET /api/mdm/profile/{id}) is preloaded in dev mode, serving
person IDs 100 and 200.

Perform a dry-run
-----------------
To test the graph model, you can instantiate the graph with mock input as follows:

\`\`\`
instantiate graph
int(100) -> input.body.person_id
\`\`\`

Then enter 'run' to execute the graph.

\`\`\`
> start graph...
Graph instance created. Loaded 1 mock entry, model.ttl = 30000 ms
> run
Walk to root
Walk to hello-task
Executed hello-task with skill graph.task in 18.5 ms
Walk to end
{
  "output": {
    "body": {
      "profile": {
        "id": "100",
        "name": "Peter",
        "address": "100 World Blvd"
      },
      "accounts": ["a101", "b202", "c303", "d400", "e500"],
      "observed_ttl": "5000"
    }
  }
}
Graph traversal completed in 21 ms
\`\`\`

Note that 'instantiate graph' resolved \`\${rest.server.port:8080}\` to the application's actual port,
and the task node resolved \`{model.person_id}\` to 100 before calling the HTTP endpoint. The
"observed_ttl" field is the mock service echoing the \`X-TTL\` request header it received - proof
that the 5000 ms deadline arrived on the wire.

You can also check the application log. Telemetry and tracing information are shown, proving that the
composable function was executed by the graph instance with full trace propagation.

\`\`\`
GraphTask:144 - Call task async.http.request, ttl=30000
Telemetry:81 - {trace={path=/graph/playground, service=graph.task...
Telemetry:81 - {trace={path=/graph/playground, service=async.http.request...
Telemetry:81 - {trace={path=/graph/playground, service=mock.mdm.profile...
\`\`\`

Error handling
--------------
If the composable function throws an exception (e.g. AppException with a status code) or the call times
out, the "error" and "status" parameters of the node are set. You can add an "exception" property to the
task node to route the error to a handler node, e.g. \`exception=on-error\`.

You can see this without any extra configuration - instantiate with an unknown person ID such as
\`int(999) -> input.body.person_id\` and the HTTP error from the profile service becomes the graph
output.

Iterative execution
-------------------
Like the API fetcher and the flow extension, a task node supports iterative fork-join execution with the
"for_each" and "concurrency" properties. Please enter 'describe skill graph.task' for details.

Export the graph model
----------------------
Now you may save the graph model by exporting it.

\`\`\`
> export graph as tutorial-13
Graph exported to /tmp/graph/tutorial-13.json
Described in /api/graph/model/tutorial-13/431-3
\`\`\`

The exported file keeps the \`\${rest.server.port:8080}\` placeholder, so the same model resolves to
the correct port in each environment it is deployed to.

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-13.json" to your application's \`main/resources/graph\`
folder. You can then test the deployed model with a curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-13 \\
  -H "Content-Type: application/json" \\
  -d '{
    "person_id": 100
}'
\`\`\`

Summary
-------
In this session, we have discussed the use of the "graph.task" skill to invoke a composable function
through its route name, with Event Script style input and output data mapping. Along the way you used
a model variable as a dynamic variable in a later data mapping entry, and an environment variable
reference that resolves when the model is loaded.

Why invoke a composable function from a graph?
----------------------------------------------
The built-in skills cover data mapping, decision-making, computation and API fetching without writing
any code, and flow extensions or subgraphs handle complex orchestration. A task node completes the
picture - any custom business logic can now be packaged as a composable function and plugged into a
graph as if it were a custom skill. As this tutorial shows, that includes functions the framework
already provides: the AsyncHttpClient became an HTTP client by configuration, with no code at all.
`,"../../../src/main/resources/help/help tutorial 14.md":`Tutorial 14
-----------
In this session, you will build a purchase workflow with THREE human checkpoints - a customer
orders, the store manager approves (or rejects with a reason, which ends the workflow), the
delivery department releases the shipment, and the parcel ships to the customer. One graph
model, four short runs, one correlation ID.

When to use suspension
----------------------
Any multi-step process that must WAIT mid-way fits this pattern - waiting for a person (an
approval, missing information requested by email) or waiting for another system (a batch job
that takes hours and calls back when done). The workflow pauses instead of ending: its state
is kept in an external store under the business correlation ID - the ticket or order number -
and any application instance resumes it when the reply arrives.

Pre-requisite
-------------
Workflow suspension persists state to an external store through two composable functions. This
tutorial uses the Redis store from the "minigraph-state-redis" extension - the playground
application already includes it, so "v1.redis.persist.model" and "v1.redis.retrieve.model" are
registered automatically. Start a Redis before you run the graph (the "redis-standalone" helper
application works out of the box).

What is workflow suspension?
----------------------------
An approval may take minutes or days. Instead of parking a live graph instance, the graph
persists its workflow state - the "model" namespace - under the business correlation ID and the
run completes normally. A later request with the same correlation ID restores that state and
continues past the checkpoint without re-executing it. Three vocabulary pieces make this work:

1. the "suspend" node - a reserved node name (like root and end) with the "graph.suspend" skill.
   ONE suspend node serves every suspension point in the graph, reached two ways: a CHECKPOINT
   NODE - a working node with a DRAWN EDGE to it - pauses when its skill completes (the edge is
   the declaration, no property needed), and a DECISION NODE pauses by returning "suspend" from
   its IF-THEN-ELSE (the decision is RE-EXECUTED against the new input on every resume)
2. a checkpoint node - any working node (graph.data.mapper here; graph.task, graph.api.fetcher
   and graph.extension work the same way) that draws its checkpoint edge to "suspend" plus a
   continuation edge to the next step; a resumed run continues along the continuation and never
   re-executes the node. A checkpoint never decides - reaching it IS the decision to pause
3. the resume node - the "graph.resume" skill placed right after root; it restores a persisted
   record and continues at the LAST suspension point: past a checkpoint along its continuation,
   or by re-executing the decision that paused the workflow. A fresh transaction flows through -
   either way it sets "model.run" to "resume" or "fresh" so the graph's own logic can react

The graph navigation is:

\`\`\`
root -> resume -> order -> check-approval -> approval -> delivery -> ship -> end
              (checkpoint)     |      \\-> manager-reject -> end     (order, approval and
                               |                                     delivery draw edges
                               +--returns 'suspend' when no valid    to suspend)
                                  decision - and re-decides on
                                  every resume
\`\`\`

Each checkpoint node captures its actor's input into the model and suspends; each following
run resumes one checkpoint further. The model is the workflow's durable memory - anything a
later step needs must be mapped into "model.*" before the checkpoint. The manager's decision
lands at a graph.math decision node on the order checkpoint's continuation with THREE
outcomes: an approved decision routes to the next suspension point, an explicit rejection
routes to a terminal node that reports the manager's reason (the workflow ends), and anything
else - a missing or unrecognized decision - returns "suspend" to pause again, so an invalid
request can never end a long-running workflow by accident: the decision re-executes on the
next resume and re-evaluates whatever arrives.

Create the graph model
----------------------
Create the root node:

\`\`\`
create node root
with properties
purpose=Purchase workflow with three human checkpoints
name=tutorial-14
\`\`\`

Create the resume node. A resumed run jumps past its last checkpoint; a fresh transaction
(no record - never suspended, or expired) continues along the forward path into the
"check-fresh" validation gate with "model.run" set to "fresh":

\`\`\`
create node resume
with type Resume
with properties
purpose=Restore workflow state if this transaction was suspended earlier
skill=graph.resume
task=v1.redis.retrieve.model
\`\`\`

Create the input validation gate. The variable substitution inside the text() constant is
null-safe: when the request has no "item" field it is not an order submission, so a later-stage
request without a suspended record is rejected:

\`\`\`
create node check-fresh
with type Decision
with properties
purpose=A fresh transaction must be an order submission
skill=graph.math
statement[]=MAPPING: text(={input.body.item}) -> model.order_probe
statement[]='''
IF: {model.order_probe} == '=null'
THEN: reject
ELSE: order
'''
\`\`\`

Create the three checkpoint nodes. Each captures its actor's input into the model and stages a
stage-specific reply for the caller (overriding the default suspended response). No property is
needed: the drawn edge to the suspend node (you will connect it below) IS the suspension
declaration. A checkpoint node is a complete working node - it executes its skill in full and
may carry any non-routing skill (graph.data.mapper here; graph.task, graph.api.fetcher and
graph.extension work the same way) - only its exit changes. The "Suspensible" type is purely
visual - it picks the node color in the Playground:

\`\`\`
create node order
with type Suspensible
with properties
purpose=Capture the customer order, then suspend for the store manager
skill=graph.data.mapper
mapping[]=input.body -> model.order
mapping[]=text(order-submitted; waiting for store manager approval) -> output.body.stage
mapping[]=model.run -> output.body.run
mapping[]=model.cid -> output.body.cid
\`\`\`

\`\`\`
create node approval
with type Suspensible
with properties
purpose=Capture the store manager approval, then suspend for the delivery department
skill=graph.data.mapper
mapping[]=input.body -> model.approval
mapping[]=text(approved; waiting for the delivery department to release the shipment) -> output.body.stage
mapping[]=model.run -> output.body.run
mapping[]=model.cid -> output.body.cid
\`\`\`

\`\`\`
create node delivery
with type Suspensible
with properties
purpose=Capture the shipment release, then suspend for shipment confirmation
skill=graph.data.mapper
mapping[]=input.body -> model.delivery
mapping[]=text(released; waiting for shipment confirmation) -> output.body.stage
mapping[]=model.run -> output.body.run
mapping[]=model.cid -> output.body.cid
\`\`\`

Create the manager decision. It sits on the order checkpoint's continuation, so every resumed
run lands here with the manager's input. Three outcomes: "approved" continues to the approval
checkpoint, "rejected" ends the workflow with the manager's reason, and anything else RETURNS
"suspend" to pause - the decision pattern. A pausing decision draws NO edge to the suspend node
(its drawn edges are outcome alternatives, and the gate rejects a decision-to-suspend edge); it
is re-executed against the new request input on every resume, so the workflow simply keeps
waiting until an explicit "approved" or "rejected" arrives - a wait loop with no extra nodes.
The probe reuses the same null-safe idiom as "check-fresh". The awaiting reply is staged
unconditionally before the IFs; the approval and rejection paths overwrite it downstream:

\`\`\`
create node check-approval
with type Decision
with properties
purpose=Approved continues, rejected ends the workflow, anything else keeps waiting
skill=graph.math
statement[]=MAPPING: text(={input.body.decision}) -> model.approval_probe
statement[]=MAPPING: text(awaiting-decision; supply decision approved or rejected for the store manager) -> output.body.stage
statement[]=MAPPING: model.run -> output.body.run
statement[]=MAPPING: model.cid -> output.body.cid
statement[]='''
IF: {model.approval_probe} == '=approved'
THEN: approval
ELSE: next
'''
statement[]='''
IF: {model.approval_probe} == '=rejected'
THEN: manager-reject
ELSE: suspend
'''
\`\`\`

\`\`\`
create node manager-reject
with type mapper
with properties
purpose=The manager rejected the purchase: report the reason and end the workflow
skill=graph.data.mapper
mapping[]=text(rejected) -> output.body.stage
mapping[]=input.body.reason -> output.body.reason
mapping[]=model.order -> output.body.order
mapping[]=model.run -> output.body.run
mapping[]=model.cid -> output.body.cid
\`\`\`

Create the completion, rejection, suspend and end nodes:

\`\`\`
create node ship
with type mapper
with properties
purpose=Ship to the customer with the full order history
skill=graph.data.mapper
mapping[]=text(shipped) -> output.body.stage
mapping[]=model.run -> output.body.run
mapping[]=model.order -> output.body.order
mapping[]=model.approval -> output.body.approval
mapping[]=model.delivery -> output.body.delivery
mapping[]=input.body -> output.body.shipment
mapping[]=model.cid -> output.body.cid
\`\`\`

\`\`\`
create node reject
with type mapper
with properties
purpose=Reject a request that has no suspended transaction and is not an order
skill=graph.data.mapper
mapping[]=int(404) -> output.status
mapping[]=text(rejected) -> output.body.type
mapping[]=text(Transaction not found. Submit the order first) -> output.body.message
mapping[]=model.run -> output.body.run
\`\`\`

\`\`\`
create node suspend
with type Suspend
with properties
purpose=Persist workflow state to Redis and wait for the next actor
skill=graph.suspend
task=v1.redis.persist.model
ttl=1h
\`\`\`

\`\`\`
create node end
\`\`\`

Connect the nodes. Every checkpoint node draws BOTH edges - the checkpoint edge to "suspend"
(the suspension declaration) and the continuation edge to the next step (where a resumed run
continues). The check-approval decision draws only its outcome edges - its waiting path is
the jump inside the IF-THEN-ELSE:

\`\`\`
connect root to resume with then
connect resume to check-fresh with fresh
connect check-fresh to order with submission
connect check-fresh to reject with no-transaction
connect order to suspend with checkpoint
connect order to check-approval with next
connect check-approval to approval with approved
connect check-approval to manager-reject with rejected
connect manager-reject to end with then
connect approval to suspend with checkpoint
connect approval to delivery with next
connect delivery to suspend with checkpoint
connect delivery to ship with next
connect ship to end with then
connect reject to end with then
connect suspend to end with then
\`\`\`

For your convenience, this graph model is preloaded as "tutorial-14".

Dry-run the workflow interactively
----------------------------------
You can exercise all three checkpoints without leaving the playground. Two things to
remember: instantiate before every run so each round starts with a fresh state machine
('run' may repeat on one instance and model values persist across runs -
see 'help run' - which would pollute a short-run simulation); and the SAME model.cid
must be supplied each time - it is the resume key. Redis must be running.

Import the deployed model as a draft:

\`\`\`
import graph from tutorial-14
\`\`\`

Run 1 - the customer orders a laptop:

\`\`\`
instantiate graph
text(order-1001) -> model.cid
text(laptop) -> input.body.item
int(2000) -> input.body.amount
\`\`\`

\`\`\`
run
\`\`\`

The traversal walks root -> resume -> check-fresh -> order -> suspend -> end and the run
completes normally - the workflow state now lives in Redis, not in memory. Inspect the
staged reply:

\`\`\`
inspect output.body
\`\`\`

It shows stage=order-submitted..., run=fresh (a new transaction) and cid=order-1001.

Run 2 - the store manager approves. Instantiate again with the same correlation ID and
the manager's input:

\`\`\`
instantiate graph
text(order-1001) -> model.cid
text(approved) -> input.body.decision
text(store-88) -> input.body.manager
\`\`\`

\`\`\`
run
\`\`\`

Watch the console: the resume node restores the persisted state and the traversal
continues at the check-approval decision - the order checkpoint is NOT re-executed. The
approved decision routes to the approval checkpoint. Now "inspect output.body" shows
stage=approved... and run=resume, and the "seen" command lists the order node as visited
even though this run never executed it - that is the restored traversal bookkeeping.

(The manager could reject instead: the same run with
"text(rejected) -> input.body.decision" and "text(budget exceeded) -> input.body.reason"
routes to manager-reject - the reply carries stage=rejected with the reason and the
original order, and the workflow ends. And if the run carries no valid decision at all -
including a replay against a leftover suspended record from an earlier exercise - the
workflow does NOT end: it replies stage=awaiting-decision and re-suspends, waiting for a
proper "approved" or "rejected". You will try both over REST below. Tip: records are
consumed on resume and re-created on each suspension, so if you repeat these exercises,
use a fresh correlation ID for each clean start.)

Run 3 - the delivery department releases the shipment:

\`\`\`
instantiate graph
text(order-1001) -> model.cid
boolean(true) -> input.body.release
text(express) -> input.body.courier
\`\`\`

\`\`\`
run
\`\`\`

Run 4 - shipment confirmation completes the workflow:

\`\`\`
instantiate graph
text(order-1001) -> model.cid
text(TRK-12345) -> input.body.tracking
\`\`\`

\`\`\`
run
\`\`\`

Inspect the final reply - the model accumulated state across all four short runs:

\`\`\`
inspect output.body
\`\`\`

It shows stage=shipped, run=resume, and the full history: order (laptop/2000), approval
(approved/store-88), delivery (release/express) and shipment (TRK-12345).

To see the input validation, start over with a correlation ID that never ordered:

\`\`\`
instantiate graph
text(order-9999) -> model.cid
text(approved) -> input.body.decision
\`\`\`

\`\`\`
run
\`\`\`

"inspect output" shows status=404 with type=rejected and run=fresh - the order must come
first, and the run flag tells the caller why. Each record is consumed on resume, so
repeating any middle run behaves the same way: no record means a fresh transaction.

Test the workflow over REST
---------------------------
Run 1 - the customer orders a laptop:

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-14 \\
  -H "Content-Type: application/json" \\
  -H "X-Correlation-Id: order-1001" \\
  -d '{"item": "laptop", "amount": 2000}'
\`\`\`

The reply is {"stage": "order-submitted; waiting for store manager approval", "run": "fresh",
"cid": "order-1001"} and the run is over - nothing stays in memory. Every stage reply carries
the "run" flag ("fresh" on run 1, "resume" on runs 2 to 4) so the caller always knows whether
it is looking at a new transaction or a resumed continuation. Run 2 - the store manager approves:

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-14 \\
  -H "Content-Type: application/json" \\
  -H "X-Correlation-Id: order-1001" \\
  -d '{"decision": "approved", "manager": "store-88"}'
\`\`\`

Run 3 - the delivery department releases the shipment:

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-14 \\
  -H "Content-Type: application/json" \\
  -H "X-Correlation-Id: order-1001" \\
  -d '{"release": true, "courier": "express"}'
\`\`\`

Run 4 - shipment confirmation completes the workflow:

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-14 \\
  -H "Content-Type: application/json" \\
  -H "X-Correlation-Id: order-1001" \\
  -d '{"tracking": "TRK-12345"}'
\`\`\`

The final reply carries the whole history - the order from run 1, the approval from run 2, the
release from run 3 and the shipment from run 4 - proof that the workflow state crossed every
suspension. Now try a decision with a correlation ID that never ordered:

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-14 \\
  -H "Content-Type: application/json" \\
  -H "X-Correlation-Id: order-9999" \\
  -d '{"decision": "approved"}'
\`\`\`

The workflow rejects it with HTTP-404 - the order must come first - and the reply's
"run": "fresh" tells the UI why: the record expired or never existed. Each record is consumed on
resume, so a duplicated request at any stage behaves like a fresh transaction instead of
executing that stage twice.

Finally, try the manager's other option - reject with a reason. Submit a new order, then
reject it:

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-14 \\
  -H "Content-Type: application/json" \\
  -H "X-Correlation-Id: order-2002" \\
  -d '{"item": "monitor", "amount": 300}'
\`\`\`

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-14 \\
  -H "Content-Type: application/json" \\
  -H "X-Correlation-Id: order-2002" \\
  -d '{"decision": "rejected", "reason": "budget exceeded"}'
\`\`\`

The reply is {"stage": "rejected", "reason": "budget exceeded", "order": {...}, "run": "resume",
"cid": "order-2002"} and the workflow is over - the record was consumed on resume and nothing
re-suspended, so any further request under order-2002 is a fresh 404 rejection.

An invalid or missing decision behaves differently - the workflow stays alive. Submit another
order under order-3003, then send a request with no decision:

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-14 \\
  -H "Content-Type: application/json" \\
  -H "X-Correlation-Id: order-3003" \\
  -d '{"note": "no decision here"}'
\`\`\`

The reply is {"stage": "awaiting-decision; supply decision approved or rejected for the store
manager", "run": "resume", "cid": "order-3003"} and the workflow re-suspended - repeat with
{"decision": "approved"} and it continues to the delivery stage as usual. Only an explicit
"approved" or "rejected" moves the workflow forward.

Summary
-------
In this session, we expressed a purchase workflow with three human checkpoints as four short
graph runs keyed by one business correlation ID: one reserved "suspend" node served every
checkpoint, each checkpoint node declared its suspension with a drawn edge, captured its
actor's input into the model and staged its own stage response, a graph.math decision at the
manager's resumption point routed an approval to the next checkpoint, a rejection (with the
manager's reason) to the end, and anything else returned "suspend" to pause again (a pausing
decision re-executes and re-decides on every resume, so no extra wait nodes are needed),
input validation enforced the order-before-decision sequence, and the engine-managed
"model.run" flag told every reply whether the run was fresh or resumed.

Why suspend and resume?
-----------------------
Real business processes wait on people - repeatedly. Suspension turns each wait into a durable
record instead of a parked runtime: any application instance sharing the state store can resume
the workflow, restarts lose nothing, and each run stays short and observable. The state store is
pluggable - Redis is the packaged implementation, and any composable function honoring the
documented store contract can replace it.
`,"../../../src/main/resources/help/help tutorial 2.md":`Tutorial 2
----------
In this tutorial, you will deploy the 'hello world' graph model that you created in
tutorial 1, then enhance it into an echo application.

Exercise
--------
To deploy the graph model from tutorial 1, copy the 'tutorial-1.json' file that was
exported earlier into your application's resources/graph folder
(src/main/resources/graph in a Java project, resources/graph in a Rust project).

\`\`\`
cp /tmp/graph/tutorial-1.json ~/sandbox/{your_project}/src/main/resources/graph
\`\`\`

The temp graph folder and the graph manifest are set in the application configuration
file (application.properties or application.yml):

\`\`\`properties
#
# temp graph working location
# (temp graph location must use "file:/" prefix because of READ/WRITE requirements)
#
location.graph.temp=file:/tmp/graph
#
# the graph manifest - the quality gate and the only door to deployed execution
#
graph.model.automation=classpath:/graphs.yaml
\`\`\`

The deployed graph folder is declared in the graph manifest itself - like flows.yaml, the
manifest carries the location of its own models. Add your graph ID to the manifest so the
CompileGraph quality gate validates it at startup; only graphs that pass become executable:

\`\`\`yaml
graphs:
  - 'tutorial-1'

location: 'classpath:/graph'
\`\`\`

The 'location' entry is optional (default 'classpath:/graph'; a read-only folder, so
'file:/' or 'classpath:/' both work).

Invoke the graph API REST endpoint
----------------------------------
The generic graph API endpoint is \`POST /api/graph/{graph_id}\`, where 'graph_id' is
the name of the graph model.

To make a request to the 'tutorial-1' graph model, enter the following curl command.

\`\`\`
> curl -X POST http://127.0.0.1:8085/api/graph/tutorial-1
hello world
\`\`\`

It returns 'hello world'.

Since the "hello world" graph model does not require any input parameter, you can also
use HTTP GET to execute the graph.

\`\`\`
> curl http://127.0.0.1:8085/api/graph/tutorial-1
hello world
\`\`\`

In the application log, you will see the 'telemetry' of the event flow. The HTTP POST
request is received by the 'http.flow.adapter' that executes a flow called
'graph-executor'.

The Graph Executor creates an instance of the graph, traverses from the "root" node
and comes to the "end" node that contains the "graph.data.mapper" skill. The data
mapper sets the output to "hello world", which is routed to "async.http.response"
and returned to the curl command.

The telemetry entries look like this (abridged; the Rust engine logs the same trace
records in its own JSON log format):

\`\`\`
2026-03-31 15:19:08.052 INFO  Telemetry:81 - {trace={path=POST /api/graph/tutorial-1,
    service=http.flow.adapter, success=true, from=http.request, exec_time=0.12, status=200}}
2026-03-31 15:19:08.055 INFO  Telemetry:81 - {trace={path=POST /api/graph/tutorial-1,
    service=graph.data.mapper, success=true, from=graph.executor, exec_time=0.074, status=200},
    annotations={node=end}}
2026-03-31 15:19:08.056 INFO  GraphHousekeeper:44 - Graph instance 2c1a00d63f7d4ec2b657db4a75021068
    for model 'tutorial-1' cleared
2026-03-31 15:19:08.056 INFO  Telemetry:81 - {trace={path=POST /api/graph/tutorial-1,
    service=task.executor, success=true, from=event.script.manager, exec_time=4.0, status=200},
    annotations={execution=Run 1 task in 4 ms, flow=graph-executor}}
2026-03-31 15:19:08.056 INFO  Telemetry:81 - {trace={path=POST /api/graph/tutorial-1,
    service=async.http.response, success=true, from=task.executor, exec_time=0.224, status=200}}
\`\`\`

Let's enhance the graph model to echo input.

Import the graph model
----------------------
You can import the tutorial-1 graph model like this:

\`\`\`
> import graph from tutorial-1
Graph model imported as draft
\`\`\`

The graph diagram is shown in the right panel under the "Graph" tab.

Edit the nodes
--------------
Enter an "edit node" command to print out the root node content.

\`\`\`
> edit node root
update node root
with type Root
with properties
name=tutorial-1
purpose=Tutorial one to return a 'hello world' message
\`\`\`

Copy-and-paste the "update node" block into the input box and modify it as:

\`\`\`
update node root
with type Root
with properties
name=tutorial-2
purpose=Tutorial two to echo a user message
\`\`\`

Press enter and you will see:

\`\`\`
> update node root...
node root updated
\`\`\`

Then update the end node in the same fashion. Modify its content like this:

\`\`\`
update node end
with type End
with properties
mapping[]=input.body -> output.body
skill=graph.data.mapper
\`\`\`

Perform a dry-run
-----------------
To run the updated graph model, use the \`instantiate graph\` command with some
mock input content.

\`\`\`
> instantiate graph
  text(it works) -> input.body.message
Graph instance created. Loaded 1 mock entry, model.ttl = 30000 ms
\`\`\`

In the above command, you insert the constant value "it works" into the "message"
key of the "input.body" namespace.

Enter "run" to do a dry-run and you will see this:

\`\`\`
> run
Walk to root
Walk to end
Executed end with skill graph.data.mapper in 0.43 ms
{
  "output": {
    "body": {
      "message": "it works"
    }
  }
}
Graph traversal completed in 2 ms
\`\`\`

Export the updated graph model
------------------------------
You may export the updated graph model as "tutorial-2".

\`\`\`
> export graph as tutorial-2
Graph exported to /tmp/graph/tutorial-2.json
Described in /api/graph/model/tutorial-2/235-7
\`\`\`

Deploy the graph model
----------------------
Repeat the deployment step at the beginning of this tutorial: copy
"/tmp/graph/tutorial-2.json" into your application's resources/graph folder.

Test the deployed graph model
-----------------------------
Restart your application to load the deployed graphs into memory.

Send the following curl command:

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-2 \\
  -H "Content-Type: application/json" \\
  -d '{
    "greeting": "Hello",
    "message": "it is a wonderful day"
  }'
\`\`\`

It responds with:

\`\`\`json
{
  "greeting": "Hello",
  "message": "it is a wonderful day"
}
\`\`\`

Summary
-------
In this tutorial, you have completed the following exercise:

1. deployed the graph model 'tutorial-1' and invoked the API that executes the graph model as an instance
2. enhanced the graph model from a simple 'hello world' application to an echo program
3. performed a dry-run with mock input to test the response
4. exported the updated graph model as 'tutorial-2'
5. deployed the 'tutorial-2' graph model
6. tested the 'tutorial-2' graph model using an HTTP POST request with an input payload
`,"../../../src/main/resources/help/help tutorial 3.md":`Tutorial 3
----------
In this tutorial, you will learn the data dictionary method to source data from an
external service.

Exercise
--------
You will create a root node, an end node, two data dictionary nodes, a data provider
node and an API fetcher node.

To clear the previous graph session, click the Tools button in the top-right corner
and click the "Stop" and "Start" toggle button. A new graph session will start.

Create root and end nodes
-------------------------
Enter the "create node" command for the "root" and "end" nodes first.

\`\`\`
create node root
with type Root
with properties
name=tutorial-3
purpose=Demonstrate data sourcing using the Data Dictionary method - fetch one person profile (name and address) by person_id
\`\`\`

\`\`\`
create node end
with type End
\`\`\`

Create data dictionary items
----------------------------
A data dictionary describes a "data attribute" and its "data provider". Please enter
the following:

\`\`\`
create node person-name
with type Dictionary
with properties
purpose=name of a person
provider=mdm-profile
input[]=person_id
output[]=response.profile.name -> result.name

create node person-address
with type Dictionary
with properties
purpose=address of a person
provider=mdm-profile
input[]=person_id
output[]=response.profile.address -> result.address
\`\`\`

This creates two Dictionary nodes, "person-name" and "person-address", both served by
a data provider called "mdm-profile".

In a Dictionary node, \`input[]\` entries are **bare parameter names** — not
\`source -> target\` mappings. Here, the parameter required to retrieve these data
attributes is "person_id". If a parameter has a sensible default, supply it with an
optional \`:{default}\` suffix (e.g. \`input[]=detail:true\`) — a default value is the
only meaning of \`:\` in a Dictionary input entry.

The \`output[]\` section maps the provider's response into the dictionary's result set.
The \`response.\` and \`result.\` namespaces represent the response key-values from the
data provider and the result key-values produced by this data dictionary.

In the "person-name" data dictionary, the output mapping extracts the "profile.name"
attribute from the response's data structure and exposes it as the key "name".

Create a data provider
----------------------
The data dictionaries name a data provider "mdm-profile". Create a node for it:

\`\`\`
create node mdm-profile
with type Provider
with properties
purpose=Master Data Management's profile management endpoint
url=http://127.0.0.1:\${rest.server.port:8080}/api/mdm/profile/{id}
method=GET
feature[]=log-request-headers
feature[]=log-response-headers
input[]=text(application/json) -> header.accept
input[]=person_id -> path_parameter.id
\`\`\`

The "url" is the REST endpoint of the target service. \`\${rest.server.port:8080}\`
resolves a key-value from the application configuration or an environment variable;
the value after the optional \`:\` is a default.

In this example, the url has a path parameter "id" — filled by the \`input[]\` line
that targets \`path_parameter.id\`.

The "feature" section tells the system to apply pre-processing and/or post-processing
to the HTTP request/response. "log-request-headers" logs the request headers, if any,
and "log-response-headers" logs the HTTP response headers from the target service.
These two features are for demonstration; in a real-world use case, you might
implement an "oauth2-bearer" feature. Custom features are discussed in a subsequent
tutorial.

The input section maps values into the outgoing HTTP request — headers, path
parameters, query and/or body key-values. The target namespaces are:

\`\`\`
header.
query.
path_parameter.
body.
\`\`\`

The left-hand side of a provider input mapping is a constant (e.g.
\`text(application/json)\`) or an input parameter declared by the associated data
dictionary (e.g. \`person_id\`).

Create an API fetcher
---------------------
Create a fetcher node like this:

\`\`\`
create node fetcher
with type Fetcher
with properties
skill=graph.api.fetcher
dictionary[]=person-name
dictionary[]=person-address
input[]=input.body.person_id -> person_id
output[]=result.name -> output.body.name
output[]=result.address -> output.body.address
\`\`\`

After this step, you will see 6 nodes in the graph diagram on the right panel.

Connect the fetcher
-------------------
Connect the root node to the fetcher node, then the fetcher to the end node.

\`\`\`
> connect root to fetcher with fetch
node root connected to fetcher
> connect fetcher to end with complete
node fetcher connected to end
\`\`\`

Export the graph model
----------------------
The execution path is complete. Let's export it as 'tutorial-3'.

\`\`\`
> export graph as tutorial-3
Graph exported to /tmp/graph/tutorial-3.json
Described in /api/graph/model/tutorial-3/849-13
\`\`\`

Test the fetcher node
---------------------
Before you do a dry-run, you can test the fetcher alone because it is self-contained:
it maps the input parameter to 'person_id', makes an outgoing HTTP request using the
data dictionary and returns the result as "output.body".

First, instantiate the graph model and mock the input parameter like this:

\`\`\`
instantiate graph
int(100) -> input.body.person_id
\`\`\`

The system acknowledges your command as follows:

\`\`\`
> instantiate graph...
Graph instance created. Loaded 1 mock entry, model.ttl = 30000 ms
\`\`\`

Before you test the fetcher, check the input and output key-values with the
\`inspect\` command:

\`\`\`
> inspect input
{
  "inspect": "input",
  "outcome": {
    "body": {
      "person_id": 100
    }
  }
}
> inspect output
{
  "inspect": "output",
  "outcome": {}
}
\`\`\`

When a graph model is instantiated, the system creates a temporary "state machine"
for the graph instance. The inspect command lets you check the current key-values in
that state machine.

The above output shows that "person_id" with the integer value 100 is stored in
input.body, and there is nothing in the output yet.

You can now test the fetcher with the "execute" command:

\`\`\`
> execute fetcher
node fetcher run for 0.266 ms with exit path 'next'
\`\`\`

The fetcher has been executed and it is ready to continue to the next node.

Now inspect the "output" in the state machine again.

\`\`\`
> inspect output
{
  "inspect": "output",
  "outcome": {
    "body": {
      "address": "100 World Blvd",
      "name": "Peter"
    }
  }
}
\`\`\`

The result set contains the name and address obtained from the target service.

Dry-run
-------
The fetcher is configured correctly, so you can do a dry-run from beginning to end.

Clear the state machine by instantiating the graph model again:

\`\`\`
instantiate graph
int(100) -> input.body.person_id
\`\`\`

\`\`\`
> instantiate graph...
Graph instance created. Loaded 1 mock entry, model.ttl = 30000 ms
\`\`\`

Verify that the output key-values are cleared with \`inspect output\`. Then enter \`run\`.

\`\`\`
> run
Walk to root
Walk to fetcher
Executed fetcher with skill graph.api.fetcher in 14.456 ms
Walk to end
{
  "output": {
    "body": {
      "address": "100 World Blvd",
      "name": "Peter"
    }
  }
}
Graph traversal completed in 15 ms
\`\`\`

List nodes and connections
--------------------------
Let's check the nodes and connections of the graph model 'tutorial-3'.

Enter the \`list nodes\` and \`list connections\` commands:

\`\`\`
> list nodes
root [Root]
fetcher [Fetcher]
mdm-profile [Provider]
person-address [Dictionary]
person-name [Dictionary]
end [End]
> list connections
root -[fetch]-> fetcher
fetcher -[complete]-> end
\`\`\`

Note that the data dictionary and data provider nodes have no connections yet. They
are "configuration" nodes — not active nodes that execute on their own. The API
fetcher references them by name and uses their configuration to make an external
API call.

For more details of the data dictionary method, enter "help data-dictionary".

Configuration nodes must still not be left floating — the next step wires them into
the graph's knowledge layer.

Create an island to hold the data dictionary
--------------------------------------------
The required convention is: **leave no node unconnected**. Configuration nodes are
wired into the graph's knowledge layer with an "island" node.

\`\`\`
create node dictionary
with type Island
with properties
skill=graph.island
\`\`\`

Then connect the data dictionary nodes and the provider node to it.

\`\`\`
> connect root to dictionary with contains
node root connected to dictionary
> connect dictionary to person-name with data
node dictionary connected to person-name
> connect dictionary to person-address with data
node dictionary connected to person-address
> connect person-name to mdm-profile with provider
node person-name connected to mdm-profile
> connect person-address to mdm-profile with provider
node person-address connected to mdm-profile
> list connections
root -[contains]-> dictionary
root -[fetch]-> fetcher
dictionary -[data]-> person-address
dictionary -[data]-> person-name
person-address -[provider]-> mdm-profile
person-name -[provider]-> mdm-profile
fetcher -[complete]-> end
\`\`\`

A "graph.island" node is isolated from graph traversal: it never hands execution to
the next node, so the execution path is unaffected. Its purpose is knowledge
structure — the island subgraph is the graph's entity-relationship diagram.

Data entities such as person, account and order, and the directional relationships
between them, represent enterprise knowledge. With the dictionaries, providers and
entities wired under the island, the graph becomes living documentation: a new team
member (or an AI agent) can read the knowledge layer to discover the domain model,
not just the execution path.

To save the updated graph model, export it again.

\`\`\`
> export graph as tutorial-3
Graph exported to /tmp/graph/tutorial-3.json
Described in /api/graph/model/tutorial-3/287-4
\`\`\`

Deploy the graph model
----------------------
To deploy, copy "/tmp/graph/tutorial-3.json" into your application's resources/graph
folder and restart the application. You can then invoke the knowledge graph endpoint
with the following curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-3 \\
  -H "Content-Type: application/json" \\
  -d '{
    "person_id": 100
  }'
\`\`\`

Note that input parameters, if any, must be submitted as a POST request body with
content type "application/json".

You will receive the following response:

\`\`\`json
{
  "address": "100 World Blvd",
  "name": "Peter"
}
\`\`\`

If you change the person_id to 10, you will receive an error because the test profile
is set to 100.

\`\`\`json
{
  "message": "Profile 10 not found",
  "type": "error",
  "target": "person-name",
  "status": 400
}
\`\`\`

Well done! You have successfully created a graph model that fetches external data.

API call optimization
---------------------
If you check the application log, you will notice that each graph instance makes only
one HTTP call to \`http://127.0.0.1:8085/api/mdm/profile/10\`.

When multiple data dictionary items share the same target URL, method and input
parameter values, the system avoids making redundant API calls.

Therefore, it is important to configure the data dictionary and provider correctly so
that the system fetches data efficiently.

Summary
-------
In this tutorial, you configured a data dictionary and a data provider, and defined an
API fetcher node that uses them to fetch data. You deployed the graph model and made
an API request with a curl command.

You also organized the data dictionary and provider nodes under an "island" — the
required knowledge-layer convention that leaves no node unconnected.
`,"../../../src/main/resources/help/help tutorial 4.md":`Tutorial 4
----------
In this tutorial, you will set up simple mathematics and boolean operations in a
graph model to make a decision.

Exercise
--------
You will create a root node, an end node and a decision node.

To clear the previous graph session, click the Tools button in the top-right corner
and click the "Stop" and "Start" toggle button. A new graph session will start.

Create root and end nodes
-------------------------
Enter the "create node" command for the "root" and "end" nodes first.

\`\`\`
create node root
with type Root
with properties
name=tutorial-4
purpose=Demonstrate decision making using mathematics and boolean operations
\`\`\`

Assume there are two input parameters (a and b). The 'decision' node will add the two
numbers, and the end node will echo the input parameters and the sum.

\`\`\`
create node end
with type End
with properties
skill=graph.data.mapper
mapping[]=input.body.a -> output.body.a
mapping[]=input.body.b -> output.body.b
mapping[]=decision.result.c -> output.body.sum
\`\`\`

Create a decision node
----------------------
Create a node with the skill 'graph.math' to do decision-making.

\`\`\`
create node decision
with type Decision
with properties
skill=graph.math
statement[]=COMPUTE: c -> {input.body.a} + {input.body.b}
statement[]='''
IF: {input.body.a} >= {input.body.b}
THEN: next
ELSE: less-than
'''
statement[]=MAPPING: text(a >= b) -> output.body.message
statement[]=MAPPING: boolean(false) -> output.body.less_than
\`\`\`

The skill "graph.math" supports these statement types:

| Type         | Operation                                                       |
|--------------|-----------------------------------------------------------------|
| COMPUTE      | generate a value (LHS) from a mathematics expression (RHS)      |
| IF-THEN-ELSE | evaluate a boolean condition and select the next node           |
| MAPPING      | perform a data mapping operation                                |
| EXECUTE      | run another graph.math node's statements inline (module reuse)  |
| RESET        | reset the current state of one or more nodes                    |

The 'RESET' and 'EXECUTE' features are covered in more advanced tutorials.
Enter "help graph-math" for the full statement grammar.

Use the 'triple single quote' syntax to enter the IF-THEN-ELSE statement as one
multi-line value.

The IF line is a boolean expression. THEN names the next step when the expression is
true; ELSE names the next step when it is false. Each may be a node name or the
keyword 'next'.

Statements are evaluated in order. A branch that resolves to 'next' falls through to
the statements after the IF-THEN-ELSE — in this example, the two MAPPING statements
that set the positive-case output key-values. A branch that jumps to a named node
(here 'less-than') ends the statement list immediately, so those mappings do not run.

The curly brace syntax \`{key}\` substitutes the value of the bracketed key inside a
COMPUTE or IF expression. A MAPPING statement does not use curly braces — it is data
mapping only, where the left-hand side is a constant, an input parameter or a model
variable, and the right-hand side is a model or output variable.

Create a node to handle the negative case
-----------------------------------------
Create a node called "less-than" to handle the negative case from the decision node.

\`\`\`
create node less-than
with type Reject
with properties
mapping[]=text(a < b) -> output.body.message
mapping[]=boolean(true) -> output.body.less_than
skill=graph.data.mapper
\`\`\`

Connect the nodes
-----------------

\`\`\`
connect root to decision with evaluate
connect less-than to end with negative
connect decision to end with positive
\`\`\`

The "less-than" node is reached only when the decision node evaluates "a < b", so it
does not need a connection from the root. When it finishes, it hands off to the "end"
node. A "list connections" command shows:

\`\`\`
> list connections
root -[evaluate]-> decision
decision -[positive]-> end
less-than -[negative]-> end
\`\`\`

You can also use the "describe node" command to see a node's content and connections:

\`\`\`
> describe node decision
{
  "node": {
    "types": [
      "Decision"
    ],
    "alias": "decision",
    "id": "c9b30d7d8a6c4d49a88b5a9254fe44e2",
    "properties": {
      "skill": "graph.math",
      "statement": [
        "COMPUTE: c -> {input.body.a} + {input.body.b}",
        "IF: {input.body.a} >= {input.body.b}
         THEN: next
         ELSE: less-than",
        "MAPPING: text(a >= b) -> output.body.message",
        "MAPPING: boolean(false) -> output.body.less_than"
      ]
    }
  },
  "from": [
    "root"
  ],
  "to": [
    "end"
  ]
}
\`\`\`

Test the positive case
----------------------
To test the positive case, mock the input values and instantiate the graph model.
Note that "start" is an alias of "instantiate".

\`\`\`
start graph
int(100) -> input.body.a
int(50) -> input.body.b
\`\`\`

Then test the graph model with the "run" command:

\`\`\`
> run
Walk to root
Walk to decision
Executed decision with skill graph.math in 0.824 ms
Walk to end
Executed end with skill graph.data.mapper in 0.099 ms
{
  "output": {
    "body": {
      "a": 100,
      "b": 50,
      "less_than": false,
      "sum": 150.0,
      "message": "a >= b"
    }
  }
}
Graph traversal completed in 7 ms
\`\`\`

Note that "sum" is 150.0 — a COMPUTE statement evaluates to a floating-point number,
so an integer result serializes with a decimal point (it is numerically exact).

Test the negative case
----------------------

\`\`\`
start graph
int(180) -> input.body.a
int(250) -> input.body.b
\`\`\`

When you do a dry-run, it shows the following:

\`\`\`
> run
Walk to root
Walk to decision
Executed decision with skill graph.math in 0.394 ms
Walk to less-than
Executed less-than with skill graph.data.mapper in 0.054 ms
Walk to end
Executed end with skill graph.data.mapper in 0.051 ms
{
  "output": {
    "body": {
      "a": 180,
      "b": 250,
      "less_than": true,
      "sum": 430.0,
      "message": "a < b"
    }
  }
}
Graph traversal completed in 2 ms
\`\`\`

Export the graph model
----------------------
Save the graph model by exporting it.

\`\`\`
> export graph as tutorial-4
Graph exported to /tmp/graph/tutorial-4.json
Described in /api/graph/model/tutorial-4/804-24
\`\`\`

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-4.json" to your application's
resources/graph folder. You can then test the deployed model with a curl command.

Summary
-------
In this tutorial, you created a graph model that adds two numbers, compares them and
returns a decision.

While this is a trivial example, it demonstrates that you can build useful computation
and evaluation logic in an Active Knowledge Graph using just simple mathematics and
boolean operation statements.
`,"../../../src/main/resources/help/help tutorial 5.md":`Tutorial 5
----------
In this tutorial, you will explore parallel processing and graph navigation using a
node with the skill 'graph.join'.

Exercise
--------
You will import the graph model from tutorial-3 and update it to fetch two user
profiles at the same time.

Import a graph model
--------------------
Enter 'import graph from tutorial-3'.

\`\`\`
> import graph from tutorial-3
Graph model not found in /tmp/graph/tutorial-3.json
Found deployed graph model in classpath:/graph
\`\`\`

If you have not exported tutorial-3 earlier, the system imports it from a demo graph.

Examine the graph model
-----------------------
Examine the graph model with the 'list nodes' and 'list connections' commands.

\`\`\`
> list nodes
root [Root]
fetcher [Fetcher]
mdm-profile [Provider]
person-address [Dictionary]
person-name [Dictionary]
end [End]
> list connections
root -[fetch]-> fetcher
fetcher -[complete]-> end
\`\`\`

Review the fetcher node
-----------------------
Enter 'edit node fetcher' to review the configuration of the node. The system
displays the following:

\`\`\`
update node fetcher
with type Fetcher
with properties
dictionary[]=person-name
dictionary[]=person-address
input[]=input.body.person_id -> person_id
output[]=result.name -> output.body.name
output[]=result.address -> output.body.address
skill=graph.api.fetcher
\`\`\`

Create two new fetchers
-----------------------
Assume the use case is to fetch two user profiles at the same time. Create two
fetchers like this:

\`\`\`
create node fetcher-1
with type Fetcher
with properties
dictionary[]=person-name
dictionary[]=person-address
input[]=input.body.person1 -> person_id
output[]=result.name -> model.fetcher-1.name
output[]=result.address -> model.fetcher-1.address
output[]=model.fetcher-1 -> output.body.profile[]
skill=graph.api.fetcher
\`\`\`

\`\`\`
create node fetcher-2
with type Fetcher
with properties
dictionary[]=person-name
dictionary[]=person-address
input[]=input.body.person2 -> person_id
output[]=result.name -> model.fetcher-2.name
output[]=result.address -> model.fetcher-2.address
output[]=model.fetcher-2 -> output.body.profile[]
skill=graph.api.fetcher
\`\`\`

When two skilled nodes execute in parallel, pay attention to how they share the state
machine. Data mapping itself is thread-safe — state-machine operations are
serialized — but parallel branches must not write to the same scalar key: the last
writer wins, nondeterministically. Write to disjoint keys instead. Here, each fetcher
assembles its profile under its own temporary variable in the "model" namespace:
\`model.fetcher-1\` and \`model.fetcher-2\`.

The final output mapping uses the array append syntax \`[]\`, which appends the map
containing name and address to the 'profile' array. Appending with \`[]\` from parallel
branches is race-free, but the element order follows completion order — undetermined
across parallel branches. If you must guarantee that person1's result goes to array
element 0 and person2's to element 1, set the array element index directly:

\`\`\`
output[]=model.fetcher-1 -> output.body.profile[0]
\`\`\`

\`\`\`
output[]=model.fetcher-2 -> output.body.profile[1]
\`\`\`

Since profile order does not matter in this tutorial, we will use the append form \`[]\`.

Create a join node
------------------
Create a "join" node to synchronize the two parallel branches:

\`\`\`
create node join
with type Join
with properties
skill=graph.join
\`\`\`

Remove the original fetcher node
--------------------------------
Enter 'delete node fetcher' to remove the original fetcher node.

\`\`\`
> delete node fetcher
node fetcher deleted
\`\`\`

When the original fetcher is deleted, its connections to the root node and end node
are removed too.

Connect the new fetchers
------------------------
Enter the following to define the graph navigation.

\`\`\`
connect root to fetcher-1 with one
connect root to fetcher-2 with two
connect fetcher-1 to join with join
connect fetcher-2 to join with join
connect join to end with done
\`\`\`

Do a 'list connections' to confirm the setup.

\`\`\`
> list connections
root -[one]-> fetcher-1
root -[two]-> fetcher-2
fetcher-1 -[join]-> join
fetcher-2 -[join]-> join
join -[done]-> end
\`\`\`

Perform a dry-run
-----------------
Start the graph model with this mock input:

\`\`\`
start graph
int(100) -> input.body.person1
int(200) -> input.body.person2
\`\`\`

Then enter 'run' to execute the graph instance.

\`\`\`
> run
Walk to root
Walk to fetcher-2
Walk to fetcher-1
Executed fetcher-1 with skill graph.api.fetcher in 1.048 ms
Walk to join
Executed fetcher-2 with skill graph.api.fetcher in 0.931 ms
Walk to join
Executed join with skill graph.join in 0.04 ms
Walk to end
Executed join with skill graph.join in 0.017 ms
{
  "output": {
    "body": {
      "profile": [
        {
          "address": "100 World Blvd",
          "name": "Mary"
        },
        {
          "address": "100 World Blvd",
          "name": "Peter"
        }
      ]
    }
  }
}
Graph traversal completed in 6 ms
\`\`\`

If you check the application log, you will see the two fetchers executed in parallel.

\`\`\`
GET http://127.0.0.1:8085/api/mdm/profile/100, with [person_id], ttl=30000
GET http://127.0.0.1:8085/api/mdm/profile/200, with [person_id], ttl=30000
\`\`\`

Create an island to hold the data dictionary
--------------------------------------------
Just like tutorial 3, wire the data dictionary and provider nodes into the graph's
knowledge layer with an island node. This is the required convention — leave no node
unconnected: the island subgraph is the graph's entity-relationship diagram, turning
the graph into living documentation of enterprise knowledge.

\`\`\`
create node dictionary
with type Island
with properties
skill=graph.island
\`\`\`

Then connect the data dictionary nodes and the provider node to it.

\`\`\`
> connect root to dictionary with contains
node root connected to dictionary
> connect dictionary to person-name with data
node dictionary connected to person-name
> connect dictionary to person-address with data
node dictionary connected to person-address
> connect person-name to mdm-profile with provider
node person-name connected to mdm-profile
> connect person-address to mdm-profile with provider
node person-address connected to mdm-profile
> list connections
root -[contains]-> dictionary
root -[one]-> fetcher-1
root -[two]-> fetcher-2
dictionary -[data]-> person-address
dictionary -[data]-> person-name
fetcher-1 -[join]-> join
fetcher-2 -[join]-> join
person-address -[provider]-> mdm-profile
person-name -[provider]-> mdm-profile
join -[done]-> end
\`\`\`

Export the graph model
----------------------
Save the graph model by exporting it.

\`\`\`
> export graph as tutorial-5
Graph exported to /tmp/graph/tutorial-5.json
Described in /api/graph/model/tutorial-5/920-28
\`\`\`

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-5.json" to your application's
resources/graph folder. You can then test the deployed model with a curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-5 \\
  -H "Content-Type: application/json" \\
  -d '{
    "person1": 100,
    "person2": 200
  }'
\`\`\`

Summary
-------
In this tutorial, you created a graph model capable of parallel processing. It makes
two API requests at the same time; the two branches then converge into a "join" node
before reaching the "end" node.

The execution of a graph instance is guided by graph traversal: it follows the
connections you define between nodes. If a node has a skill, the graph executor runs
the composable function that provides the skill; if not, the graph executor continues
to the next downstream node.
`,"../../../src/main/resources/help/help tutorial 6.md":`Tutorial 6
----------
In this tutorial, you will create a graph model that fetches an array list from one
service and iterates over the elements of the array to fetch more details from
another service, using the "for_each" keyword.

Exercise
--------
You will import the graph model from tutorial-3 as a template and expand it to handle
a multi-step data fetch use case.

Import a graph model
--------------------
Enter 'import graph from tutorial-3'.

\`\`\`
> import graph from tutorial-3
Graph model not found in /tmp/graph/tutorial-3.json
Found deployed graph model in classpath:/graph
\`\`\`

If you have not exported tutorial-3 earlier, the system imports it from a demo graph.

Examine the graph model
-----------------------
Examine the graph model with the 'list nodes' and 'list connections' commands.

\`\`\`
> list nodes
root [Root]
fetcher [Fetcher]
mdm-profile [Provider]
person-address [Dictionary]
person-name [Dictionary]
end [End]
> list connections
root -[fetch]-> fetcher
fetcher -[complete]-> end
\`\`\`

Create a new data dictionary node
---------------------------------
Enter the following to create a new data dictionary node "person-accounts". It uses
the same data provider "mdm-profile" to retrieve the list of accounts for a person —
an array of account numbers.

\`\`\`
create node person-accounts
with type Dictionary
with properties
input[]=person_id
output[]=response.accounts -> result.account_numbers
provider=mdm-profile
purpose=accounts of a person
\`\`\`

Update the fetcher
------------------
Add the dictionary item "person-accounts" to the original fetcher.

\`\`\`
update node fetcher
with type Fetcher
with properties
dictionary[]=person-name
dictionary[]=person-address
dictionary[]=person-accounts
input[]=input.body.person_id -> person_id
output[]=result.name -> output.body.name
output[]=result.address -> output.body.address
skill=graph.api.fetcher
\`\`\`

Create one more data dictionary node
------------------------------------
Create a data dictionary node "account-details", associated with the data provider
"account-details-provider", to retrieve account details based on person_id and
account_id.

\`\`\`
create node account-details
with type Dictionary
with properties
input[]=person_id
input[]=account_id
output[]=response.account.details -> result.accounts
provider=account-details-provider
purpose=Account details
\`\`\`

Create a new data provider
--------------------------
Enter the following to create the data provider that retrieves account details.

Its feature section declares oauth2-bearer, log-request-headers and
log-response-headers. The "oauth2-bearer" entry is a placeholder — implement it
according to your organization's security guidelines. Functionally, it would acquire
an OAuth2 bearer token from a security authority using a client id and secret
configured in the deployed environment, cache and refresh the access token as
required, and insert the "authorization" header in a pre-processing step of the Graph
API Fetcher. The log-request-headers and log-response-headers features can serve as
templates for implementing your own pre-processing and post-processing features.

Once "oauth2-bearer" is implemented, the log-request-headers feature declared after it
shows that the header was inserted: the "header.request" section of the fetcher node
lists the header by name and holds \`***\` in place of its value. The log-response-headers
feature does the same for a cookie that the provider sets. That is a best effort for
the header names the two features know: how a credential is handled stays a design
decision of your application - see the notes of 'help graph-api-fetcher'.

\`\`\`
create node account-details-provider
with type Provider
with properties
feature[]=oauth2-bearer
feature[]=log-request-headers
feature[]=log-response-headers
input[]=text(application/json) -> header.accept
input[]=text(application/json) -> header.content-type
input[]=person_id -> body.person_id
input[]=account_id -> body.account_id
method=POST
purpose=Account Management Endpoint
url=http://127.0.0.1:\${rest.server.port}/api/account/details
\`\`\`

Note that this is a POST provider: the \`body.{key}\` input targets build the JSON
request body, and the parameters travel in the body rather than the URL.

Create a second fetcher
-----------------------
Create a second fetcher as follows. The \`for_each\` statement iterates over the array
in the first fetcher's result set (\`fetcher.result.account_numbers\`), mapping each
element into "model.account_number".

For each element, the input statement block runs to populate the input parameters:
"person_id" is passed unchanged to every call, while "account_id" takes the current
element.

\`\`\`
create node fetcher-2
with type Fetcher
with properties
dictionary[]=account-details
for_each[]=fetcher.result.account_numbers -> model.account_number
input[]=input.body.person_id -> person_id
input[]=model.account_number -> account_id
output[]=result.accounts -> output.body.accounts
skill=graph.api.fetcher
\`\`\`

Each iteration's \`result.accounts\` value is appended into a single array on this
node's result set — with five account numbers, "output.body.accounts" becomes an
array of five account detail records.

Rearrange the connections
-------------------------
Connect the first fetcher to the second fetcher, delete the original connection
between the fetcher and the end node, then connect the second fetcher to the end node.

Enter 'list connections' to show the updated connections.

\`\`\`
> connect fetcher to fetcher-2 with details
node fetcher connected to fetcher-2
> delete connection fetcher and end
fetcher -> end removed
> connect fetcher-2 to end with complete
node fetcher-2 connected to end
> list connections
root -[fetch]-> fetcher
fetcher -[details]-> fetcher-2
fetcher-2 -[complete]-> end
\`\`\`

Update the root node
--------------------
Since you are using the tutorial-3 graph model as a template, it is good practice to
update the root node to describe the new purpose of tutorial-6. Enter the following.

\`\`\`
update node root
with type Root
with properties
name=tutorial-6
purpose=Demonstrate multi-step API fetching and the "for_each" method
\`\`\`

Perform a dry-run
-----------------
Enter the following to mock the input parameter "person_id = 100".

\`\`\`
start graph
int(100) -> input.body.person_id
\`\`\`

Then enter \`run\` to do a dry-run. You will see the following:

\`\`\`
> start graph...
Graph instance created. Loaded 1 mock entry, model.ttl = 30000 ms
> run
Walk to root
Walk to fetcher
Executed fetcher with skill graph.api.fetcher in 12.085 ms
Walk to fetcher-2
Executed fetcher-2 with skill graph.api.fetcher in 14.326 ms
Walk to end
{
  "output": {
    "body": {
      "address": "100 World Blvd",
      "name": "Peter",
      "accounts": [
        {
          "balance": 25032.13,
          "id": "a101",
          "type": "Saving"
        },
        {
          "balance": 6020.68,
          "id": "b202",
          "type": "Current"
        },
        {
          "balance": 120000.0,
          "id": "c303",
          "type": "C/D"
        },
        {
          "balance": 6000.0,
          "id": "d400",
          "type": "apple"
        },
        {
          "balance": 8200.0,
          "id": "e500",
          "type": "google"
        }
      ]
    }
  }
}
Graph traversal completed in 28 ms
\`\`\`

Parallelism
-----------
With the "for_each" method, the system performs the API fetches in parallel. The
default concurrency is 3; set "concurrency" in "fetcher-2" (1-30) to try other
values.

With a concurrency of 3 and five accounts, the system makes a batch of 3 followed by
a batch of 2 API requests. When you change the concurrency setting, the batch size
adjusts accordingly.

Aggregation order is guaranteed: batches execute in source-list order and responses
join in request order, so the aggregated result array preserves the order of the
source account numbers — regardless of the concurrency setting. You can see this in
the dry-run above: the account details appear in the same order as the account
numbers (a101 to e500).

Create an island to hold the data dictionary
--------------------------------------------
Wire the data dictionary and provider nodes into the graph's knowledge layer with an
island node. This is the required convention — leave no node unconnected: the island
subgraph is the graph's entity-relationship diagram, turning the graph into living
documentation of enterprise knowledge.

\`\`\`
create node dictionary
with type Island
with properties
skill=graph.island
\`\`\`

Then connect the data dictionary nodes and provider nodes to it.

\`\`\`
> connect root to dictionary with contains
node root connected to dictionary
> connect dictionary to person-name with data
node dictionary connected to person-name
> connect dictionary to person-address with data
node dictionary connected to person-address
> connect dictionary to person-accounts with data
node dictionary connected to person-accounts
> connect person-name to mdm-profile with provider
node person-name connected to mdm-profile
> connect person-address to mdm-profile with provider
node person-address connected to mdm-profile
> connect person-accounts to mdm-profile with provider
node person-accounts connected to mdm-profile
> connect dictionary to account-details with data
node dictionary connected to account-details
> connect account-details to account-details-provider with provider
node account-details connected to account-details-provider
> list connections
root -[contains]-> dictionary
root -[fetch]-> fetcher
account-details -[provider]-> account-details-provider
dictionary -[data]-> account-details
dictionary -[data]-> person-accounts
dictionary -[data]-> person-address
dictionary -[data]-> person-name
fetcher -[details]-> fetcher-2
person-accounts -[provider]-> mdm-profile
person-address -[provider]-> mdm-profile
person-name -[provider]-> mdm-profile
fetcher-2 -[complete]-> end
\`\`\`

Export the graph model
----------------------
Save the graph model by exporting it.

\`\`\`
> export graph as tutorial-6
Graph exported to /tmp/graph/tutorial-6.json
Described in /api/graph/model/tutorial-6/775-18
\`\`\`

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-6.json" to your application's
resources/graph folder. You can then test the deployed model with a curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-6 \\
  -H "Content-Type: application/json" \\
  -d '{
    "person_id": 100
  }'
\`\`\`

Summary
-------
In this tutorial, you created a graph model that performs two steps of API fetching.
The first step gets the name, address and list of account numbers. The second step
uses the "for_each" method to fetch the account details for each account number, and
aggregates the results into a single array in source-list order.
`,"../../../src/main/resources/help/help tutorial 7.md":`Tutorial 7
----------
In this tutorial, you will explore data mapping in more detail.

Exercise
--------
You will create a new graph model to test various data mapping methods.

To clear the previous graph session, click the Tools button in the top-right corner
and click the "Stop" and "Start" toggle button. A new graph session will start.

Create a root node and an end node
----------------------------------
Enter the following to create a root node and an end node.

\`\`\`
create node root
with type Root
with properties
name=tutorial-7
purpose=Demonstrate various data mapping methods
\`\`\`

\`\`\`
create node end
with type End
with properties
\`\`\`

Create a data mapper node
-------------------------
Let's try some data mapping methods. Please enter the following:

\`\`\`
create node data-mapper
with type Mapper
with properties
mapping[]=text(world) -> output.body.hello
mapping[]=input.body.profile.name -> output.body.name
mapping[]=model.none -> model.address
mapping[]=input.body.profile.address1 -> model.address[]
mapping[]=input.body.profile.address2 -> model.address[]
mapping[]=model.address -> output.body.address
mapping[]=f:now(text(local)) -> output.body.time
\`\`\`

\`mapping[]\` builds the node's data mapping statement list in "append mode": the
statements are evaluated in the order provided.

Each data mapping statement has a left-hand side (the source) and a right-hand side
(the target), separated by the "map to" indicator (\`->\`). The value of the source is
mapped to the target key.

MiniGraph uses the same data mapping syntax as Event Script. For a quick reference,
enter "help graph-data-mapper"; the full syntax is in the Event Script syntax guide:
https://accenture.github.io/mercury-composable/guides/event-script/syntax/

*Constant* — \`text(world)\` means a constant of "world". \`output.body.\` is the
namespace for the output payload when a graph finishes execution. In this example,
output.body is populated with "hello=world".

*Input* — \`input.body\` is the namespace for the input payload provided to a graph
instance when it starts.

Assuming the input payload looks like this:

\`\`\`json
{
  "profile": {
    "name": "Peter",
    "address1": "100 World Blvd",
    "address2": "New York"
  }
}
\`\`\`

The value "Peter" is mapped to the "name" field, and address1 and address2 become the
first and second elements of an array in "model.address". The \`model.\` namespace is a
temporary state machine that lives for the duration of the graph instance — use it as
a scratch buffer for data transformation.

*Output* — the mapping statement \`model.address -> output.body.address\` maps the
two-element address array into the output payload of the graph instance.

Building an array — two techniques
----------------------------------
*Direct addressing (preferred)* — set the array element index explicitly:

\`\`\`
mapping[]=input.body.profile.address1 -> model.address[0]
mapping[]=input.body.profile.address2 -> model.address[1]
mapping[]=model.address -> output.body.address
\`\`\`

Numeric indices write each value into a known slot, so the result is deterministic
and the mapping is idempotent — executing the node again simply overwrites the same
slots. Use direct addressing whenever you know where each value belongs.

*Append + clear (for append-mode workflows)* — the array append syntax (\`[]\`) adds
one element to the end of the array on every execution. That is what you want when a
workflow accumulates an unknown number of elements — but it is not idempotent: during
testing, you may execute the same node several times, and each pass would append
duplicate entries. To make an append sequence repeatable, clear the array first by
mapping a non-existent key (conventionally \`model.none\`) to it:

\`\`\`
mapping[]=model.none -> model.address
mapping[]=input.body.profile.address1 -> model.address[]
mapping[]=input.body.profile.address2 -> model.address[]
\`\`\`

Mapping a source that does not exist removes the target key — the \`model.none\` clear
idiom. This exercise deliberately uses the append + clear form so you can observe the
idiom at work.

*Plugin functions* — the left-hand side of \`f:now(text(local)) -> output.body.time\`
uses the \`f:\` syntax to execute a "plugin" function called "now". It takes the
constant value "local" and returns a local timestamp. A number of built-in data
mapping plugins are available — see the simple-plugin catalog in the Event Script
syntax guide: https://accenture.github.io/mercury-composable/guides/event-script/syntax/

Test the data mapper
--------------------
You can test the data mapper before you complete the whole graph model.

Enter the following to instantiate the graph and open a dialog box for the mock
input data.

\`\`\`
> instantiate graph
Graph instance created. Loaded 0 mock entries, model.ttl = 30000 ms
> upload mock data
Mock data loaded into 'input.body' namespace
\`\`\`

When you enter the "upload mock data" command, an input dialog box opens. Paste the
sample input payload for the "profile" of "Peter" listed above.

To confirm that you have uploaded the mock input, enter "inspect input".

\`\`\`
> inspect input
{
  "inspect": "input",
  "outcome": {
    "body": {
      "profile": {
        "address2": "New York",
        "address1": "100 World Blvd",
        "name": "Peter"
      }
    }
  }
}
\`\`\`

You can now test the data mapper by "executing" it. Enter "execute data-mapper".

\`\`\`
> execute data-mapper
ERROR: node data-mapper does not have a skill property
\`\`\`

The system rejects the request with an error message: the data-mapper node is missing
a skill.

Enter 'edit node data-mapper', copy the printed "update node" block into the input
box, add "skill=graph.data.mapper" and submit.

\`\`\`
> edit node data-mapper
update node data-mapper
with type Mapper
with properties
mapping[]=text(world) -> output.body.hello
mapping[]=input.body.profile.name -> output.body.name
mapping[]=model.none -> model.address
mapping[]=input.body.profile.address1 -> model.address[]
mapping[]=input.body.profile.address2 -> model.address[]
mapping[]=model.address -> output.body.address
mapping[]=f:now(text(local)) -> output.body.time
skill=graph.data.mapper
\`\`\`

The system will display "node data-mapper updated".

To activate the updated node, restart the graph instance by entering
'instantiate graph' and 'upload mock data'. Submit the mock input payload again.

Then execute the data-mapper again.

\`\`\`
> execute data-mapper
node data-mapper run for 0.488 ms with exit path 'next'
\`\`\`

The data-mapper runs successfully.

Inspect the model and output
----------------------------
Inspect the model and the output key-values to see what values were mapped.

\`\`\`
> inspect model
{
  "inspect": "model",
  "outcome": {
    "address": [
      "100 World Blvd",
      "New York"
    ]
  }
}
> inspect output
{
  "inspect": "output",
  "outcome": {
    "body": {
      "address": [
        "100 World Blvd",
        "New York"
      ],
      "name": "Peter",
      "hello": "world",
      "time": "2026-04-11 19:52:22.527"
    }
  }
}
\`\`\`

Connect the nodes to complete the graph model
---------------------------------------------
Enter the two connect commands below.

\`\`\`
> connect root to data-mapper with mapping
node root connected to data-mapper
> connect data-mapper to end with complete
node data-mapper connected to end
\`\`\`

The graph model is shown in the right panel.

Export the graph model
----------------------
Save the graph model by exporting it.

\`\`\`
> export graph as tutorial-7
Graph exported to /tmp/graph/tutorial-7.json
Described in /api/graph/model/tutorial-7/152-13
\`\`\`

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-7.json" to your application's
resources/graph folder. You can then test the deployed model with a curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-7 \\
  -H "Content-Type: application/json" \\
  -d '{
  "profile": {
    "name": "Peter",
    "address1": "100 World Blvd",
    "address2": "New York"
  }
}'
\`\`\`

Summary
-------
In this tutorial, you created a graph model that performs data mapping. You compared
the two array-building techniques — direct addressing (preferred) and append + clear
with the \`model.none\` idiom — transformed address1 and address2 into an array, and
applied the "f:now()" plugin function to return the current time.
`,"../../../src/main/resources/help/help tutorial 8.md":`Tutorial 8
----------
In this tutorial, you will use the JSON-Path search feature to retrieve key-values from the input
payload, then reshape the result with the f:listOfMap() and f:removeKey() plugins. Reshaping a
third-party API response into your own internal data contract — "impedance matching" — is one of
the most common jobs for a data mapper, and these tools let you do it without writing code.

Exercise
--------
You will import tutorial-7 and replace some data mapping statements with JSON-Path search requests.

To clear the previous graph session, click the Tools button in the top-right corner and click the
"Stop" and "Start" toggle button. A new graph session will start.

Import tutorial-7
-----------------
Enter 'import graph from tutorial-7' first.

\`\`\`
> import graph from tutorial-7
Found deployed graph model in classpath:/graph
Graph model imported as draft
\`\`\`

Input payload
-------------
The account holder "Peter" has 2 accounts. We will assume the following input payload data
structure. You will copy-n-paste this JSON dataset when the "upload mock data" dialog box opens
later in this exercise.

\`\`\`json
{ 
  "profile": {
    "name": "Peter",
    "account": [
      {
        "id": "100",
        "amount": 18000.30,
        "description": "Time deposit",
        "type": "C/D"
      },
      {
        "id": "200",
        "amount": 62050.80,
        "description": "Saving account",
        "type": "Saving"
      }
    ]
  }
}
\`\`\`

Edit the data mapper node
-------------------------
Let's try some data mapping methods. Please enter the following:

\`\`\`
update node data-mapper
with type Mapper
with properties
mapping[]=input.body.profile.name -> output.body.name
mapping[]=$.input.body.profile.account[*].type -> model.type
mapping[]=$.input.body.profile.account[*].id -> model.id
mapping[]=$.input.body.profile.account[*].amount -> model.amount
skill=graph.data.mapper
\`\`\`

A mapping source that starts with "$." is a JSON-Path expression evaluated over the state machine.
The three JSON-Path statements above use the [*] wildcard to extract the type, id and amount from
every element of the account list in the input payload. For a simple key, prefer the plain
dot-bracket form (like the first statement) and save JSON-Path for queries that need it.

Test the data mapper
--------------------
Enter the following to instantiate the graph and open a dialog box to enter the mock input data.

\`\`\`
> instantiate graph
Graph instance created. Loaded 0 mock entries, model.ttl = 30000 ms
> upload mock data
Mock data loaded into 'input.body' namespace
\`\`\`

The first data mapping statement maps input.body.profile.name into the "name" field of the output
body. The JSON-Path statements extract the type, id and amount key-values from the account list
and map them into the model variables type, id and amount accordingly.

When you enter the "upload mock data" command, an input dialog box will open. Please paste the
sample input payload listed above.

To confirm that you have uploaded the mock input, enter "inspect input".

\`\`\`
> inspect input
{
  "inspect": "input",
  "outcome": {
    "body": {
      "profile": {
        "name": "Peter",
        "account": [
          {
            "amount": 18000.3,
            "description": "Time deposit",
            "id": "100",
            "type": "C/D"
          },
          {
            "amount": 62050.8,
            "description": "Saving account",
            "id": "200",
            "type": "Saving"
          }
        ]
      }
    }
  }
}
\`\`\`

You can now test the data mapper by executing it. Enter "execute data-mapper".

\`\`\`
> execute data-mapper
node data-mapper run for 0.589 ms with exit path 'next'
\`\`\`

The data-mapper runs successfully.

Inspect the model and output
----------------------------
You can inspect the model and the output key-values to see what values are mapped.

\`\`\`
> inspect model
{
  "inspect": "model",
  "outcome": {
    "amount": [
      18000.3,
      62050.8
    ],
    "id": [
      "100",
      "200"
    ],
    "type": [
      "C/D",
      "Saving"
    ]
  }
}
> inspect output
{
  "inspect": "output",
  "outcome": {
    "body": {
      "name": "Peter"
    }
  }
}
\`\`\`

This confirms that the JSON-Path statements have extracted the key-values from the account list
successfully. However, three parallel lists — a "map of lists" — is usually not a good schema
design: easy for an application to parse, but harder for a human to read. Let's turn it into a
proper list of maps.

Using the listOfMap plugin
--------------------------
For proper data structure representation, use the plugin f:listOfMap() to consolidate the maps of
lists into a list of maps. Update the data mapper like this:

\`\`\`
update node data-mapper
with type Mapper
with properties
mapping[]=input.body.profile.name -> output.body.name
mapping[]=$.input.body.profile.account[*].type -> model.account.type
mapping[]=$.input.body.profile.account[*].id -> model.account.id
mapping[]=$.input.body.profile.account[*].amount -> model.account.amount
mapping[]=f:listOfMap(model.account) -> output.body.account
skill=graph.data.mapper
\`\`\`

Note the extra level of key called "account" that holds the 3 lists for type, id and amount. The
f:listOfMap() plugin then consolidates the maps of lists into a list of maps.

Instantiate the graph, upload the same mock data and execute the data-mapper again. When you enter
'inspect model' and 'inspect output', you will see:

\`\`\`
> inspect model
{
  "inspect": "model",
  "outcome": {
    "account": {
      "amount": [
        18000.3,
        62050.8
      ],
      "id": [
        "100",
        "200"
      ],
      "type": [
        "C/D",
        "Saving"
      ]
    }
  }
}
> inspect output
{
  "inspect": "output",
  "outcome": {
    "body": {
      "name": "Peter",
      "account": [
        {
          "amount": 18000.3,
          "id": "100",
          "type": "C/D"
        },
        {
          "amount": 62050.8,
          "id": "200",
          "type": "Saving"
        }
      ]
    }
  }
}
\`\`\`

This illustrates that the listOfMap plugin can perform simple data transformation. It is handy
when your graph model uses API fetchers to retrieve data from multiple sources: without writing
code, you can group data from different data structures into the shape your consumers expect.

Using the removeKey plugin
--------------------------
When the data comes from a single source, it is even easier to use the f:removeKey() plugin to
drop the unwanted keys directly. Its form is:

\`\`\`
f:removeKey(source, text(key1), text(key2), ...)
\`\`\`

It removes the named keys from a map — or from every map in a list — and returns a copy of the
data structure. Here it strips the "description" field from every account:

\`\`\`
mapping[]=f:removeKey(input.body.profile.account, text(description)) -> output.body.account
\`\`\`

Let's prove this by editing the data-mapper again. We add a new data mapping statement at the end
to map the alternative solution to the "account2" field in the output payload.

\`\`\`
update node data-mapper
with type Mapper
with properties
mapping[]=input.body.profile.name -> output.body.name
mapping[]=$.input.body.profile.account[*].type -> model.account.type
mapping[]=$.input.body.profile.account[*].id -> model.account.id
mapping[]=$.input.body.profile.account[*].amount -> model.account.amount
mapping[]=f:listOfMap(model.account) -> output.body.account
mapping[]=f:removeKey(input.body.profile.account, text(description)) -> output.body.account2
skill=graph.data.mapper
\`\`\`

Do 'instantiate graph' and 'upload mock data' with the same input payload. Then
'execute data-mapper' and 'inspect output' to see the outcome.

\`\`\`
> execute data-mapper
node data-mapper run for 2.826 ms with exit path 'next'
> inspect output
{
  "inspect": "output",
  "outcome": {
    "body": {
      "name": "Peter",
      "account2": [
        {
          "amount": 18000.3,
          "id": "100",
          "type": "C/D"
        },
        {
          "amount": 62050.8,
          "id": "200",
          "type": "Saving"
        }
      ],
      "account": [
        {
          "amount": 18000.3,
          "id": "100",
          "type": "C/D"
        },
        {
          "amount": 62050.8,
          "id": "200",
          "type": "Saving"
        }
      ]
    }
  }
}
\`\`\`

Note that "account" and "account2" have the same key-values and data structure. This confirms that
the "description" key-value has been removed from each map in the list successfully.

Export the graph model
----------------------
As a good practice, you may save the graph model by exporting it.

\`\`\`
> export graph as tutorial-8
Graph exported to /tmp/graph/tutorial-8.json
Described in /api/graph/model/tutorial-8/315-6
\`\`\`

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-8.json" to your application's
\`resources/graph\` folder. You can then test the deployed model with a curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-8 \\
  -H "Content-Type: application/json" \\
  -d '{ 
  "profile": {
    "name": "Peter",
    "account": [
      {
        "id": "100",
        "amount": 18000.30,
        "description": "Time deposit",
        "type": "C/D"
      },
      {
        "id": "200",
        "amount": 62050.80,
        "description": "Saving account",
        "type": "Saving"
      }
    ]
  }
}'
\`\`\`

Summary
-------
In this tutorial, you have used JSON-Path retrieval to extract key-values from a list, applied the
f:listOfMap() plugin to consolidate maps of lists into a list of maps, and used the f:removeKey()
plugin to remove unwanted key-values from a list of maps — the building blocks for reshaping a
third-party API response into your internal data contract.

Note that JSON-Path also supports value comparison for selective key-value retrieval, as in
$.input.body.profile.account[?(@.amount > 100)].id. Both engines follow RFC 9535, the IETF JSONPath
standard; the Event Script syntax guide's JSON Path section lists its forms and the checks on a
value substituted into a path.
`,"../../../src/main/resources/help/help tutorial 9.md":`Tutorial 9
----------
In this tutorial, you will create a reusable module — a formula authored once, then borrowed by
any node that needs it.

Exercise
--------
You will create a reusable "addition" module, call it from a compute node with the EXECUTE
statement, and organize the module under an island node.

To clear the previous graph session, click the Tools button in the top-right corner and click the
"Stop" and "Start" toggle button. A new graph session will start.

What is a reusable module?
--------------------------
A module is a node with the graph.math skill that stays off the execution path. For a frequently
used math formula or boolean operation, you can save the "common logic" in one or more module
nodes and export them as a common graph model. When you design a new graph model, you can import
the modules you need from that common model.

This is a best practice for common computation and decision logic: developers do not re-invent the
same formula, and the shared modules encourage quality control and governance.

For this tutorial, we will skip exporting a common graph model and focus on creating a reusable
module and using it in a graph model.

Create a root node and an end node
----------------------------------
Enter the following to create a root node and an end node.

\`\`\`
create node root
with type Root
with properties
name=tutorial-9
purpose=Demonstrate use of modules
\`\`\`

\`\`\`
create node end
with type End
\`\`\`

Create a reusable module
-------------------------
You will create a simple "addition" module that adds two numbers and saves the result in a
variable called "sum".

\`\`\`
create node addition
with type Module
with properties
skill=graph.math
statement[]=COMPUTE: sum -> {model.a} + {model.b}
\`\`\`

Test the module
---------------
Enter the following to start the graph model and set two numbers in the variables "a" and "b" of
the state machine's "model" namespace.

\`\`\`
instantiate graph
int(10) -> model.a
int(20) -> model.b
\`\`\`

You can then test the module using 'execute addition'.

\`\`\`
> execute addition
node addition run for 0.312 ms with exit path 'next'
\`\`\`

Then you can inspect the node.

\`\`\`
> inspect addition
{
  "inspect": "addition",
  "outcome": {
    "result": {
      "sum": 30.0
    },
    "decision": "next"
  }
}
\`\`\`

The module adds the two numbers and saves the result "30.0" into the variable "sum" in the node's
result set. (When executed directly, the result lands on the module itself — the next step shows
what changes when another node executes it.)

Using the new module
--------------------
You will create a new node that uses the module.

\`\`\`
create node compute
with type Compute
with properties
skill=graph.math
statement[]=MAPPING: input.body.a -> model.a
statement[]=MAPPING: input.body.b -> model.b
statement[]=EXECUTE: addition
statement[]=MAPPING: compute.result.sum -> output.body.sum
\`\`\`

This node maps the input parameters "a" and "b" into the model variables "a" and "b", executes the
module "addition", then maps the computed value to the output payload "output.body.sum". Note the
last statement reads compute.result.sum — not addition.result.sum — for the reason shown next.

Test the compute node
---------------------
You will instantiate the graph model like this:

\`\`\`
instantiate graph
int(10) -> input.body.a
int(20) -> input.body.b
\`\`\`

Then enter 'execute compute'. It maps the input parameters to the model variables and executes the
module "addition" that adds the two model variables together.

Inspect the result
------------------
The result is saved to the variable "sum" under the "compute" node instead of the module
"addition". EXECUTE runs the module's statements in the caller's context: any COMPUTE result lands
on the invoking node (compute.result.sum here), and the module's own namespace stays empty — the
compute node just borrows the logic from the module.

\`\`\`
> inspect compute
{
  "inspect": "compute",
  "outcome": {
    "result": {
      "sum": 30.0
    },
    "decision": "next"
  }
}
> inspect model
{
  "inspect": "model",
  "outcome": {
    "a": 10,
    "b": 20
  }
}
> inspect addition
{
  "inspect": "addition",
  "outcome": {}
}
> inspect output
{
  "inspect": "output",
  "outcome": {
    "body": {
      "sum": 30.0
    }
  }
}
\`\`\`

The module works as expected.

Connect the nodes
-----------------
You will connect the nodes with the following commands:

\`\`\`
connect root to compute with calculate
connect compute to end with finish
\`\`\`

Test the completed model
------------------------
You will enter the following to test the whole model ('start' is an alias of 'instantiate').

\`\`\`
start graph
int(10) -> input.body.a
int(20) -> input.body.b
\`\`\`

Then enter 'run' to do a 'dry-run' from the root to the end node.

\`\`\`
> run
Walk to root
Walk to compute
Executed compute with skill graph.math in 0.387 ms
Walk to end
{
  "output": {
    "body": {
      "sum": 30.0
    }
  }
}
Graph traversal completed in 7 ms
\`\`\`

Check the nodes and connections
-------------------------------
Enter the following to show the nodes and connections.

\`\`\`
> list nodes
root [Root]
addition [Module]
compute [Compute]
end [End]
> list connections
root -[calculate]-> compute
compute -[finish]-> end
\`\`\`

Note that the module "addition" is not part of the traversal path — the compute node that executes
it is. However, the convention is to leave no node unconnected: 'export' fails if any node is an
orphan, and off-path nodes belong in the graph's knowledge structure so the model documents
itself. The next step wires the module in.

Create an island to hold modules
--------------------------------
You will create an island node to organize one or more module nodes. An island is isolated from
graph traversal, so the execution path is unaffected.

\`\`\`
create node modules
with type Island
with properties
skill=graph.island
\`\`\`

Then connect the root to the island, and the island to the module.

\`\`\`
> connect root to modules with contains
node root connected to modules
> connect modules to addition with contains
node modules connected to addition
> list connections
root -[calculate]-> compute
root -[contains]-> modules
modules -[contains]-> addition
compute -[finish]-> end
\`\`\`

Export the graph model
----------------------
As a good practice, you may save the graph model by exporting it.

\`\`\`
> export graph as tutorial-9
Graph exported to /tmp/graph/tutorial-9.json
Described in /api/graph/model/tutorial-9/359-15
\`\`\`

Deploy the graph model
----------------------
To deploy the graph model, copy "/tmp/graph/tutorial-9.json" to your application's
\`resources/graph\` folder. You can then test the deployed model with a curl command.

\`\`\`
curl -X POST http://127.0.0.1:8085/api/graph/tutorial-9 \\
  -H "Content-Type: application/json" \\
  -d '{ 
    "a": 10,
    "b": 20
}'
\`\`\`

Summary
-------
In this tutorial, you have created a graph model with a compute node that executes a reusable
module. You have seen that EXECUTE runs the module's statements in the caller's context — the
result lands on the invoking node — and you have organized the module under an island so that no
node is left unconnected.
`,"../../../src/main/resources/help/help update.md":`Update a node
-------------
Replace the definition of an existing node. This multi-line command has the
same shape as 'create node' (see 'help create'): enter all lines as one
block, and the node takes the type and properties you provide.

Syntax
------
\`\`\`
update node {name}
with type {type}
with properties
{key1}={value1}
{key2}={value2}
\`\`\`

Example
-------
\`\`\`
update node greeting
with type Task
with properties
skill=graph.task
task=no.op
input[]=input.body -> *
output[]=result -> output.body
\`\`\`

Notes
-----
- Node names are matched case-insensitively; use lowercase letters, digits
  and hyphen ('root' and 'end' are reserved for the root and end nodes).
- Types are descriptive labels, conventionally Capitalized; the type and
  properties are validated by the node's skill, if any.
- A node has zero or one skill, set with skill={route}.
- 'with properties' and the key lines are optional; a key[]=entry line
  appends one entry to the list "key"; wrap a multi-line value in triple
  single quotes ('''). Values may use the Event Script constant syntax.
- Tip: 'edit node {name}' prints an existing node as a ready-to-edit
  'update node' command (see 'help edit').
`,"../../../src/main/resources/help/help upload.md":`Upload mock data
----------------
Print the URLs for uploading mock input to the current graph instance - a
JSON payload as 'input.body', optional request headers as 'input.header' and
optional model variables - convenient when the mock input is too large to
seed line by line, or when the graph reads a header or a model variable that
a request's edge would set.

Syntax
------
\`\`\`
upload mock data
\`\`\`

Example
-------
\`\`\`
> upload mock data
You may upload JSON payload -> POST /api/mock/{name} (mock headers, a JSON object of text values -> POST /api/mock/{name}?namespace=header; model variables, a JSON object -> POST /api/mock/{name}?namespace=model)
\`\`\`

Notes
-----
- Requires a graph instance (see 'help instantiate').
- An HTTP POST of a JSON payload (a map or a list) to the first URL replaces
  the instance's 'input.body'; the console confirms with "Mock data loaded
  into 'input.body' namespace".
- An HTTP POST of a JSON object of text values to the same URL with
  '?namespace=header' replaces the instance's 'input.header'; the console
  confirms with "Mock data loaded into 'input.header' namespace". The headers
  are processed as a real request's are: every name is stored in lower case
  (two names that differ only by case are refused), CR and LF are removed
  from a value, the business correlation-ID header (the property
  'http.correlation.id.header', X-Correlation-Id by default) sets
  'model.cid' - without one, the header carries the instance's 'model.cid',
  as a request always does - and an 'x-iteration-index' header sets
  'model.iteration_index', as the deployed walker lifts it for a subgraph's
  for_each iteration. The console names each value it derives, for example
  "model.cid = order-1001 (from input.header.x-correlation-id)".
- An HTTP POST of a JSON object to the same URL with '?namespace=model' sets
  each key as a model variable ('tier' becomes 'model.tier'; a dotted or
  indexed key such as 'limits.daily' or 'items[0]' sets a nested value) and
  leaves the other model variables in place; the console confirms with "Mock
  data loaded into 'model' namespace". A request does not set model
  variables - the edge and the graph do - so a dry run mocks them here. A
  key with an empty path segment, or a null value, is refused.
- Any other namespace, or a payload of the wrong shape, is refused (HTTP
  400).
- The 'instantiate graph' command (see 'help instantiate') seeds the same
  namespaces line by line: its '{value} -> input.body.{key}',
  '{value} -> input.header.{name}' and '{value} -> model.{key}' lines write
  the state machine directly, without the request processing above.
- In a collaborative session (see 'help session') an uploaded payload loads
  into every member's graph instance - the primary and all its subscribers -
  and each member's console confirms it. In the Playground UI the toolbar's
  Upload button opens the upload form for your own session only, with the
  JSON body, optional input header rows and optional model variable rows
  (each with a type: text, number, boolean or JSON); the form posts the body,
  then the headers, then the model variables, so a model variable it names
  wins over one a header derives. Uploading is optional (a graph that reads
  no input runs without it).
`,"../../../src/main/resources/help/help.md":`MiniGraph
---------
A mini-graph is a property graph designed to run entirely in memory
(default capacity: 750 nodes).

A graph model describes a business use case using graph methodology.
Optionally, you may give a node a special skill so it reacts to incoming
events. A skill is a property with the label "skill" whose value is a
composable function route name.

An instance model is an instance of a graph model used to process one
specific business use case or transaction. In the Playground you create it
with the "instantiate" command, optionally seeding mock input; in a deployed
application it is created when an incoming event arrives. Input data
attributes map to properties of one or more nodes.

Execution of an instance model starts from the root node and walks the graph
until it reaches the end node. The result of the end node is returned to the
calling party.

For a model to be meaningful, at least one node should have a skill to
process the data attributes of other nodes (the "data entities").

For more information about each feature, try the following help topics.

Keyboard shortcuts
------------------
- \`Ctrl + M\` - Toggle the minimap while viewing the Graph tab
- \`Ctrl + backtick\` - Toggle the Help panel

For graph model
---------------
- help create (node)
- help update (node)
- help edit (node)
- help delete (node, connection or cache)
- help connect (node-A to node-B)
- help list (nodes, connections, graphs, flows)
- help export (graph model as JSON for deployment)
- help import (graph or node)
- help package (graph sets: pack, inspect and deploy)
- help schema (the graph contract: declare, validate, OpenAPI document, the Schema panel)
- help describe (graph, node, connection or skill)
- help data-dictionary
- help session (display, subscribe or reset session)

For instance model
------------------
- help instantiate (create an instance from the current graph model)
- help upload (mock data)
- help execute (the skill of one node in isolation, for functional testing)
- help inspect (state machine: node properties, input, output and model namespaces)
- help run (traverse a graph instance from the root node to the end node)
- help seen (display the nodes that have been seen or executed)

Built-in skills
---------------
1. graph.data.mapper - map data from one node or namespace to another
2. graph.math - compute and branch with a fast built-in math/boolean expression engine
3. graph.js - deprecated (not registered in the Rust engine); use graph.math or graph.task instead
4. graph.api.fetcher - make API calls to other systems via Dictionary and Provider nodes
5. graph.extension - delegate to another graph model or an Event Script flow
6. graph.island - marks the knowledge layer; the node leads to isolated nodes and traversal pauses there
7. graph.join - wait for completion of all nodes that connect to it (parallel-branch barrier)
8. graph.task - invoke a composable function through its route name
9. graph.suspend - persist workflow state at a suspension point (the reserved 'suspend' node)
10. graph.resume - restore workflow state and continue past the suspension point

For skill details, use the hyphenated help topics, e.g. 'help graph-math',
'help graph-api-fetcher', or 'describe skill {route}'.

Tutorials
---------
- help tutorial 1 (your first 'hello world' graph model)
- help tutorial 2 (deploying a graph model)
- help tutorial 3 (data dictionary, provider and API fetcher)
- help tutorial 4 (decision-making with math and boolean expressions)
- help tutorial 5 (parallel processing with a join barrier)
- help tutorial 6 (iterative API fetching with the 'for_each' keyword)
- help tutorial 7 (data mapping)
- help tutorial 8 (JSON-Path key-value retrieval and search)
- help tutorial 9 (reusable 'modules')
- help tutorial 10 (graph extension)
- help tutorial 11 (flow extension)
- help tutorial 12 (custom error handling)
- help tutorial 13 (invoking a composable function with the graph.task skill)
- help tutorial 14 (workflow suspension - a purchase workflow with three human checkpoints)
`})).map(([e,t])=>[function(e){let t=e.split(`/`);return(t[t.length-1]??e).replace(/\.md$/,``)}(e),t])),Ct={help:`# JSON-Path Playground Overview

Use the JSON-Path Playground to load a JSON or XML document and evaluate expressions against it.
This starter Overview is intentionally the only section for now and can grow into a fuller guide later.

## Quick start

1. Click **Start** to connect to the JSON-Path playground.
2. Paste a document into the Payload Editor, or choose a Quick load sample.
3. Enter \`load\` to send the document to the active session.
4. Enter a JSONPath expression beginning with \`$\`, such as \`$.response.user.name\`.

## Example expressions

| Expression | Purpose |
| --- | --- |
| \`$.response\` | Read the loaded response object |
| \`$.response.items[*]\` | Select every item in an array |
| \`$.response.items[0].name\` | Read a field from the first item |

## Help controls

- \`Ctrl + backtick\` - Toggle the Help panel
- Use the maximize button to expand Help and the close button to return to the editor`};function wt(e,t=`minigraph`){let n=e===``?`help`:`help ${e}`;return(t===`json-path`?Ct:St)[n]??null}var Tt=Object.keys(St).filter(e=>e!==`help`).map(e=>e.replace(/^help\s+/,``)).sort(),Et=[{id:`overview`,label:`Overview`},{id:`graph-model`,label:`Graph Model`},{id:`graph-skills`,label:`Graph Skills`},{id:`instance-model`,label:`Instance Model`},{id:`tutorials`,label:`Tutorials`,chipStripLabel:`Chapters`}],en=[{id:`overview`,label:`Overview`}];function tn(e=`minigraph`){return e===`json-path`?en:Et}var nn=new Set([`execute`,`inspect`,`instantiate`,`run`,`seen`,`upload`]);function rn(e,t=`minigraph`){return t===`json-path`||e===``?`overview`:e.startsWith(`tutorial `)?`tutorials`:e.startsWith(`graph-`)?`graph-skills`:nn.has(e)?`instance-model`:`graph-model`}function an(e,t=`minigraph`){if(e===`overview`)return[``];if(t===`json-path`)return[];let n=Tt.filter(n=>rn(n,t)===e);return e===`tutorials`?[...n].sort((e,t)=>parseInt(e.replace(/^tutorial\s+/,``),10)-parseInt(t.replace(/^tutorial\s+/,``),10)):n}function on(e=`minigraph`){return tn(e).flatMap(t=>an(t.id,e))}on();function sn(e,t,n=`minigraph`){if(!t)return null;let r=xt(e);return r===null||wt(r,n)===null?null:r}function cn({bus:e,setHelpTopic:t,onTabSwitch:n,enabled:r=!0,contentProfile:i=`minigraph`}){let a=P.useRef(n);P.useEffect(()=>{a.current=n}),P.useEffect(()=>{if(r)return e.on(`command.helpOrDescribe`,e=>{let n=sn(e.commandText,!0,i);n!==null&&(t(n),a.current())})},[e,t,r,i])}function ln({ctx:e,navigate:t,addToast:n,wsPath:r}){let i=ue.find(e=>e.tabs.includes(`payload`)&&e.supportsUpload),a=P.useRef(null),o=i?.wsPath;P.useEffect(()=>{if(o&&a.current&&e.getSlot(o).phase===`connected`){let{wsPath:r,json:o}=a.current;a.current=null,e.setPendingPayload(r,o),t(i.path),n(`JSON loaded into JSON-Path editor ✓`,`success`)}},[o,e,t,n,i]);let s=P.useCallback(r=>{if(!i)return;let o=e.getSlot(i.wsPath);o.phase===`connected`?(e.setPendingPayload(i.wsPath,r),t(i.path),n(`JSON loaded into JSON-Path editor ✓`,`success`)):o.phase===`connecting`?(a.current={wsPath:i.wsPath,json:r},n(`Updated pending JSON transfer — latest payload will open when connected`,`info`)):(a.current={wsPath:i.wsPath,json:r},e.connect(i.wsPath,n),n(`Connecting to JSON-Path Playground…`,`info`))},[e,t,n,i]);return{handleSendToJsonPath:i&&r!==i.wsPath?s:void 0}}function un({addToast:e}){let[t,n]=P.useState(null),r=P.useRef(null),i=P.useRef([]),a=P.useRef(null),[o,s]=P.useState(new Set),c=P.useCallback(e=>{let t=r.current;t===null?(a.current=document.activeElement,r.current=e,n(e)):t!==e&&!i.current.includes(e)&&i.current.push(e)},[]),l=P.useCallback(()=>{let e=i.current.shift()??null;r.current=e,n(e),e===null&&setTimeout(()=>a.current?.focus(),0)},[]);return{uploadPanelPath:t,successfulUploadPaths:o,handleOpenUploadPanel:c,handleCloseUploadPanel:P.useCallback(()=>{l()},[l]),handleCloseUploadPath:P.useCallback(e=>{if(r.current===e)return l(),!0;let t=i.current.indexOf(e);return t!==-1&&(i.current.splice(t,1),!0)},[l]),handleUploadSuccess:P.useCallback(t=>{let n=r.current;n&&s(e=>new Set([...e,n])),l(),e(`Mock data uploaded successfully ✓`,`success`)},[e,l]),handleUploadError:P.useCallback(t=>{e(`Upload failed: ${t}`,`error`)},[e]),resetSuccessfulPaths:P.useCallback(()=>{s(new Set)},[])}}function dn({bus:e,connected:t,appendMessage:n,addToast:r}){let i=P.useRef(null),a=P.useRef(!1),o=P.useRef(n);P.useEffect(()=>{o.current=n},[n]);let s=P.useRef(r);P.useEffect(()=>{s.current=r},[r]),P.useEffect(()=>{t||(i.current?.abort(),i.current=null,a.current=!1)},[t]),P.useEffect(()=>()=>{i.current?.abort()},[]),P.useEffect(()=>e.on(`payload.large`,e=>{if(a.current)return;let{apiPath:t,byteSize:n}=e;i.current?.abort();let r=new AbortController;i.current=r;let c=(n/1048576).toFixed(2);s.current(`Fetching large payload (${c} MB)…`,`info`),a.current=!0,fetch(t,{signal:r.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.text()}).then(e=>{if(!e.trim())throw Error(`empty response body`);let t=e;try{t=JSON.stringify(JSON.parse(e),null,2)}catch{}o.current(t),a.current=!1,i.current=null}).catch(e=>{e.name!==`AbortError`&&(a.current=!1,i.current=null,o.current(`ERROR: payload fetch failed — ${e.message}`),s.current(`Payload fetch failed: ${e.message}`,`error`))})}),[e])}function fn(e){let[t,n]=le(e,{}),r=P.useCallback(e=>{n(t=>({...t,[e]:{name:e,savedAt:new Date().toISOString()}}))},[n]),i=P.useCallback(e=>{n(t=>{let n={...t};return delete n[e],n})},[n]),a=P.useCallback(e=>Object.prototype.hasOwnProperty.call(t,e),[t]);return{savedGraphs:P.useMemo(()=>Object.values(t).sort((e,t)=>new Date(t.savedAt).getTime()-new Date(e.savedAt).getTime()),[t]),saveGraph:r,deleteGraph:i,hasGraph:a}}var pn={importedName:null,lastSavedName:null,isSaved:!1,untitledSlotConsumed:!1};function mn(e,t){switch(t.type){case`imported`:return{...e,importedName:t.name,lastSavedName:null,isSaved:!1};case`exported`:return{...e,lastSavedName:t.name,isSaved:!0,untitledSlotConsumed:e.untitledSlotConsumed||t.consumesUntitled};case`dirty`:return{...e,isSaved:!1};case`reset`:return{...pn}}}var hn=new Map;function V(e,t){let n=e.on(`command.importGraph`,e=>{t.onImported(e.graphName)}),r=e.on(`graph.exported`,e=>{t.onExported(e.graphName)}),i=e.on(`graph.mutation`,()=>{t.onDirty()}),a=e.on(`session.reset`,()=>{t.onReset()});return()=>{n(),r(),i(),a()}}function gn(e,t,n,r){let[i,a]=le(e,1),[o,s]=P.useState(()=>{let t=hn.get(e);return t&&function(e,t,n){return t&&n!==null&&e===n}(t.connectionEpoch,n,r)?t.state:{...pn}}),c=P.useRef(o),l=P.useCallback(t=>{let n=mn(c.current,t);c.current=n,t.type===`reset`?hn.delete(e):r!==null&&hn.set(e,{connectionEpoch:r,state:n}),s(n)},[r,e]),u=P.useCallback(e=>{l({type:`exported`,name:e,consumesUntitled:e===`untitled-${i}`})},[i,l]),d=P.useCallback(()=>{let t=hn.get(e)?.state;(c.current.untitledSlotConsumed||t?.untitledSlotConsumed)&&a(e=>e+1),l({type:`reset`})},[a,e,l]),f=P.useRef(r);return P.useEffect(()=>{let t=hn.get(e)?.connectionEpoch;(!n||f.current!==r||t!==void 0&&t!==r)&&d(),f.current=r},[n,r,d,e]),P.useEffect(()=>V(t,{onImported:e=>l({type:`imported`,name:e}),onExported:u,onDirty:()=>l({type:`dirty`}),onReset:d}),[t,d,u,l]),{defaultName:o.lastSavedName??o.importedName??`untitled-${i}`,savedName:o.isSaved?o.lastSavedName:null,resetName:d}}var _n=new Set([`description`,`question`,`purpose`]),vn=`input.body`,yn=`input.header`;function bn(e){return/[A-Za-z0-9_.]/.test(e)}function xn(e){return/[A-Za-z0-9_.*\[\]-]/.test(e)}function Sn(e,t,n){let r=0;for(;r<e.length;){let i=e.indexOf(t,r);if(i===-1)return;let a=i>0?e[i-1]:``,o=i>1?e[i-2]:``,s=e[i+t.length]??``;if(a&&bn(a)&&(a!==`.`||o!==`$`)||s&&/[A-Za-z0-9_]/.test(s)){r=i+t.length;continue}let c=i+t.length;for(;c<e.length&&xn(e[c]);)c+=1;let l=e.slice(i,c);for(;l.endsWith(`.`)||l.endsWith(`-`)||l.endsWith(`[`);)l=l.slice(0,-1);for(;l.endsWith(`]`)&&!l.includes(`[`);)l=l.slice(0,-1);n.add(l),r=Math.max(c,i+t.length)}}function Cn(e,t,n,r){if(!(r&&_n.has(r.toLowerCase()))){if(typeof e==`string`)Sn(e,t,n);else if(Array.isArray(e))for(let r of e)Cn(r,t,n);else if(typeof e==`object`&&e)for(let[r,i]of Object.entries(e))Cn(i,t,n,r)}}function wn(e,t){if(!e)return[];let n=new Set;for(let r of e.nodes)Cn(r.properties,t,n);return Array.from(n).sort()}var Tn={instantiate:`instantiate graph`,run:`run`},En=/^Graph instance created\. Loaded (\d+) mock (?:entry|entries), model\.ttl = (\d+) ms$/,er=/^Graph traversal completed in (\d+) ms$/,tr=/^ERROR:\s*(.+)$/,nr=1e4,rr={phase:`idle`,pendingSignal:null,ownAction:!1,invalidated:!1};function ir({enabled:e,bus:t,connected:n,connectionEpoch:r,graphData:i,graphIdentity:a,isPrimary:o,sendRawText:s,addToast:c}){let[l,u]=P.useState(rr),d=P.useRef(rr),f=P.useRef(s),p=P.useRef(c),m=P.useMemo(()=>function(e){return wn(e,vn)}(i),[i]),h=P.useMemo(()=>function(e){return wn(e,yn).map(e=>e===yn?`*`:e.slice(13))}(i),[i]),g=m.length>0||h.length>0,_=P.useRef(m),v=P.useRef(g);P.useEffect(()=>{f.current=s},[s]),P.useEffect(()=>{p.current=c},[c]),P.useEffect(()=>{_.current=m},[m]),P.useEffect(()=>{v.current=g},[g]);let y=P.useCallback(e=>{d.current=e,u(e)},[]),b=P.useCallback(()=>{y({...rr})},[y]),x=P.useCallback(()=>{let e=d.current;e.pendingSignal===null?b():y({...e,phase:`outcome-uncertain`,invalidated:!0})},[b,y]),S=P.useCallback((e,t,n)=>(y(t),f.current(e)?!0:(b(),p.current(n,`error`),!1)),[b,y]),C=e&&n&&i!==null,w=C&&(l.phase===`idle`||l.phase===`ready`),T=C&&l.phase===`ready`,E=C&&l.phase===`ready`,ee=e?i?n?``:`Connect first to run the graph`:`Load a graph first`:`Graph run controls are unavailable`,D=P.useCallback(()=>!E||d.current.phase!==`ready`?!1:S(Tn.run,{phase:`running`,pendingSignal:`run-terminal`,ownAction:!0,invalidated:!1},`Could not run graph because the WebSocket is not open.`),[E,S]),te=P.useCallback(()=>{if(!w)return!1;let e=d.current;return e.phase!==`idle`&&e.phase!==`ready`?!1:S(Tn.instantiate,{phase:`instantiating`,pendingSignal:`instance-created`,ownAction:!0,invalidated:!1},`Could not instantiate graph because the WebSocket is not open.`)},[w,S]);P.useEffect(()=>{let e=t.on(`graph.instance.created`,()=>{let e=d.current;e.pendingSignal===`instance-created`&&(e.invalidated?b():(y({phase:`ready`,pendingSignal:null,ownAction:!1,invalidated:!1}),e.ownAction&&p.current(v.current?`Graph instantiated. Upload mock input if the run needs it, then run.`:`Graph instantiated and ready to run.`,`success`)))}),n=t.on(`graph.instance.cleared`,b),r=t.on(`graph.mutation`,x),i=t.on(`session.reset`,b),a=t.on(`graph.exported`,x),o=t.on(`graph.run.terminal`,e=>{let t=d.current;if(t.pendingSignal!==`run-terminal`)return;let n=!t.invalidated&&e.status===`aborted`;b(),n&&p.current(`Graph run aborted. See the console for details.`,`error`)}),s=t.on(`command.error`,e=>{let t=d.current;if(t.pendingSignal!==`instance-created`)return;let n=!t.invalidated;b(),n&&p.current(`Could not instantiate graph: ${e.message}`,`error`)}),c=t.on(`command.echo`,e=>{let t=d.current;(t.phase===`idle`||t.phase===`ready`)&&(function(e){let t=e.trim().toLowerCase();return t===Tn.instantiate||t===`${Tn.instantiate}...`}(e.commandText)?y({phase:`instantiating`,pendingSignal:`instance-created`,ownAction:!1,invalidated:!1}):e.commandText.trim().toLowerCase()===Tn.run&&y({phase:`running`,pendingSignal:`run-terminal`,ownAction:!1,invalidated:!1}))});return()=>{e(),n(),r(),i(),a(),o(),s(),c()}},[t,x,b,y]),P.useEffect(()=>{if(l.phase!==`instantiating`)return;let e=setTimeout(()=>{let e=d.current;e.phase===`instantiating`&&(y({...e,phase:`outcome-uncertain`}),p.current(`Graph setup is taking longer than expected. Waiting for the backend outcome…`,`info`))},nr);return()=>clearTimeout(e)},[l.phase,y]);let ne=P.useRef(a);P.useEffect(()=>{ne.current!==a&&x(),ne.current=a},[a,x]);let re=P.useRef(r);P.useEffect(()=>{re.current!==r&&b(),re.current=r},[r,b]);let O=P.useRef(o);P.useEffect(()=>{O.current!==o&&b(),O.current=o},[o,b]),P.useEffect(()=>{!e||!n?b():i||x()},[e,n,i,b,x]);let k=l.phase!==`idle`&&l.phase!==`ready`;return{phase:l.phase,ready:l.phase===`ready`,busy:k,canInteract:C,canInstantiate:w,canUpload:T,canRun:E,disabledReason:ee,inputBodyPaths:m,inputHeaderNames:h,runGraph:D,instantiateGraph:te}}function ar({bus:e,connected:t,sendRawText:n,saveGraph:r,addToast:i}){let a=P.useRef(null),o=P.useCallback(e=>{if(!t){i(`Save failed: connection required to export graph`,`error`);return}let r=setTimeout(()=>{a.current!==null&&(a.current=null,i(`Save failed: export confirmation timed out`,`error`))},1e4);a.current={graphName:e,timeoutId:r},n(`export graph as ${e}`)},[t,n,i]);return P.useEffect(()=>{if(r!==null)return function(e,t){return e.on(`graph.exported`,e=>t(e.graphName))}(e,r)},[e,r]),P.useEffect(()=>e.on(`graph.exported`,e=>{if(a.current===null||e.graphName!==a.current.graphName)return;clearTimeout(a.current.timeoutId);let t=a.current.graphName;a.current=null,i(`Graph saved as "${t}"`,`success`)}),[e,i]),P.useEffect(()=>e.on(`graph.export.failed`,e=>{a.current!==null&&(clearTimeout(a.current.timeoutId),a.current=null,e.reason===`invalid-name`?i(`Save failed: invalid filename (a–z, A–Z, 0–9, hyphen only)`,`error`):i(`Save failed: root node name does not match existing graph`,`error`))}),[e,i]),P.useEffect(()=>{!t&&a.current!==null&&(clearTimeout(a.current.timeoutId),a.current=null,i(`Save failed: connection closed before export confirmation`,`error`))},[t,i]),P.useEffect(()=>()=>{a.current!==null&&clearTimeout(a.current.timeoutId)},[]),{handleSaveGraph:o,handleLoadGraph:P.useCallback(e=>{t&&(n(`import graph from ${e}`),i(`Importing graph "${e}"…`,`info`))},[t,n,i])}}var or=/^[A-Za-z0-9_-]+$/,sr=/^[A-Za-z0-9_-]+(?:\[(?:0|[1-9]\d*)?\])*$/,cr=new Set([`input`,`output`,`model`,`response`,`result`,`parameter`,`none`,`next`,`api`,`error`]);function lr(e,t){return`properties.${e}.${t}`}function ur(e){return e.split(`.`).every(e=>sr.test(e))}function dr(e){return ur(e)}function fr(e,t={}){let n={},r=t.mode??`create`,i=e.alias.trim(),a=t.originalAlias?.trim()??``,o=e.nodeType.trim();r===`edit`?a?or.test(a)||(n.alias=`Use only letters, numbers, underscore, and hyphen.`):n.alias=`Original alias is required.`:i?or.test(i)?cr.has(i.toLowerCase())?n.alias=`"${i}" is reserved.`:t.graphData?.nodes.some(e=>e.alias.toLowerCase()===i.toLowerCase())&&(n.alias=`Node "${i}" already exists in the current graph.`):n.alias=`Use only letters, numbers, underscore, and hyphen.`:n.alias=`Alias is required.`,o&&!or.test(o)&&(n.nodeType=`Use only letters, numbers, underscore, and hyphen.`);for(let t of e.properties){let e=t.key.trim(),r=t.value.trim();(e||r)&&(!e&&r?n[lr(t.id,`key`)]=`Property key is required when value is present.`:dr(e)||(n[lr(t.id,`key`)]=`Use a property name or dot/bracket path, for example mapping[] or config.value.`),r.includes(`'''`)&&(n[lr(t.id,`value`)]=`Property value cannot contain '''.`))}return{valid:Object.keys(n).length===0,errors:n}}function pr(e,t={}){let n={},r=e.trim();return r?or.test(r)?t.graphData&&!t.graphData.nodes.some(e=>e.alias.toLowerCase()===r.toLowerCase())&&(n.alias=`Node "${r}" is no longer available in the current graph.`):n.alias=`Use only letters, numbers, underscore, and hyphen.`:n.alias=`Alias is required.`,{valid:Object.keys(n).length===0,errors:n}}function mr(e,t){let n={},r=e.trim(),i=t.trim();return r&&or.test(r)||(n.sourceAlias=`Use only letters, numbers, underscore, and hyphen.`),i&&or.test(i)||(n.targetAlias=`Use only letters, numbers, underscore, and hyphen.`),!n.sourceAlias&&!n.targetAlias&&r===i&&(n.targetAlias=`Source and target must be different nodes.`),{valid:Object.keys(n).length===0,errors:n}}function hr(e,t){return!!e?.nodes.some(e=>e.alias.toLowerCase()===t.toLowerCase())}function gr(e,t={}){let n={},r=e.sourceAlias.trim(),i=e.targetAlias.trim(),a=e.relation.trim();return t.connected===!1&&(n.command=`Connection disconnected. Reconnect before creating a connection.`),r?or.test(r)?t.graphData&&!hr(t.graphData,r)&&(n.sourceAlias=`Node "${r}" is no longer available in the current graph.`):n.sourceAlias=`Use only letters, numbers, underscore, and hyphen.`:n.sourceAlias=`Source is required.`,i?or.test(i)?t.graphData&&!hr(t.graphData,i)&&(n.targetAlias=`Node "${i}" is no longer available in the current graph.`):n.targetAlias=`Use only letters, numbers, underscore, and hyphen.`:n.targetAlias=`Target is required.`,r&&i&&r.toLowerCase()===i.toLowerCase()&&(n.targetAlias=`Source and target nodes must be different.`),a?or.test(a)||(n.relation=`Use only letters, numbers, underscore, and hyphen.`):n.relation=`Relation is required.`,{valid:Object.keys(n).length===0,errors:n}}var _r=0;function vr(e=``,t=``){return _r+=1,{id:`property-row-${_r}`,key:e,value:t}}function yr(e){let t=e.indexOf(`[`);if(t===-1)return null;let n=e.indexOf(`]`,t+1);return n===-1||e.indexOf(`[`,n+1)!==-1?null:{open:t,close:n}}function br(e){let t=yr(e);if(!t)return e;let n=e.slice(t.open+1,t.close);return/^\d+$/.test(n)?e.slice(0,t.open+1)+n.padStart(3,`0`)+e.slice(t.close):e}function xr(e){let t=yr(e);if(!t)return e;let n=e.slice(t.open+1,t.close);return/^\d+$/.test(n)?e.slice(0,t.open+1)+e.slice(t.close):e}function Sr(e){return e.slice().sort((e,t)=>{let n=br(e.key.trim()),r=br(t.key.trim());return!n&&!r?0:n?!r||n<r?-1:+(n>r):1})}var Cr=`This node contains data that cannot be safely represented in the edit form. Use the console edit command for this node.`;function wr(e,t,n){if(!ur(e))return!1;if(Array.isArray(t))return t.length!==0&&t.every((t,r)=>wr(`${e}[${r}]`,t,n));if(typeof t==`object`&&t&&!Array.isArray(t)){let r=Object.entries(t);return r.length!==0&&r.every(([t,r])=>wr(`${e}.${t}`,r,n))}let r=t===null?`null`:String(t);return!r.includes(`'''`)&&(n.push(vr(e,r)),!0)}function Tr(e){if(!or.test(e.alias)||e.types.length>1)return{valid:!1,formState:null,message:Cr};let t=Object.entries(e.properties),n=[];for(let[e,r]of t)if(!wr(e,r,n))return{valid:!1,formState:null,message:Cr};let r=Sr(n).map(e=>({...e,key:xr(e.key)}));return{valid:!0,formState:{alias:e.alias,nodeType:e.types[0]??``,properties:r.length>0?r:[vr()],source:`edit-node`},message:null}}function Er(e,t=!1){return e.properties.map(e=>({key:e.key.trim(),value:t?e.value.replace(/\r\n/g,`
`).replace(/\r/g,`
`):e.value.trim()})).filter(e=>e.key||e.value.trim())}function ei(e){let t=e.length<=63488?{valid:!0,errors:{}}:{valid:!1,errors:{command:`The node command is too large. Shorten property values before submitting.`}};if(!t.valid)throw Error(t.errors.command)}function ti(e,t,n){n.includes(`
`)?(e.push(`${t}='''`),e.push(n),e.push(`'''`)):e.push(`${t}=${n}`)}function ni(e){let t=fr(e);if(!t.valid)throw Error(Object.values(t.errors)[0]??`Invalid node form state.`);let n=e.alias.trim(),r=e.nodeType.trim(),i=Er(e,!0),a=[`create node ${n}`];if(r&&a.push(`with type ${r}`),i.length>0){a.push(`with properties`);for(let e of i)ti(a,e.key,e.value)}let o=a.join(`
`);return ei(o),o}function ri(e,t){let n=t.trim(),r=fr(e,{mode:`edit`,originalAlias:n});if(!r.valid)throw Error(Object.values(r.errors)[0]??`Invalid node form state.`);let i=e.nodeType.trim(),a=Er(e,!0),o=[`update node ${n}`];if(i&&o.push(`with type ${i}`),a.length>0){o.push(`with properties`);for(let e of a)ti(o,e.key,e.value)}let s=o.join(`
`);return ei(s),s}function ii(e,t={}){let n=e.trim(),r=pr(n,t);if(!r.valid)throw Error(Object.values(r.errors)[0]??`Invalid node alias.`);let i=`delete node ${n}`;return ei(i),i}function ai(e,t){let n=e.trim(),r=t.trim(),i=mr(n,r);if(!i.valid)throw Error(Object.values(i.errors)[0]??`Invalid connection endpoints.`);let a=`delete connection ${n} and ${r}`;return ei(a),a}function oi(e){let t=gr(e);if(!t.valid)throw Error(Object.values(t.errors)[0]??`Invalid connection form state.`);let n=`connect ${e.sourceAlias.trim()} to ${e.targetAlias.trim()} with ${e.relation.trim()}`;return ei(n),n}function si(e,t){let n=Tr(t);if(!n.valid||n.formState===null)throw Error(`Node "${t.alias}" cannot be pasted: its data cannot be written as a ${e} node command (an empty list or map, a value containing ''', or more than one type).`);return e===`update`?ri(n.formState,t.alias):ni(n.formState)}function ci(e,t){let n=t?.nodes.some(t=>t.alias===e.node.alias)?`update`:`create`;return{verb:n,command:si(n,e.node)}}function li(e){var t;let{added:n,duplicates:r,failed:i}=e;if(n===0&&r===0&&i===0)return{message:`No selected nodes are available to clip.`,type:`info`};if(n===0&&r>0&&i===0)return{message:`All selected nodes already exist in workspace.`,type:`info`};if(n===0&&r===0&&i>0)return{message:`Failed to clip selected nodes to workspace.`,type:`error`};let a=(t=n,`${t} ${t===1?`node`:`nodes`} clipped to workspace`);return r>0&&(a+=`. ${r} already existed.`),i>0&&(a+=`. ${i} failed.`),{message:a,type:i>0?`error`:`success`}}function ui(e,t,n){let r=[];for(let i of e.connections??[])if(i.source===t&&i.target===n)for(let e of i.relations)r.push(e.type);return r}function di(e,t){try{let n=new Map,r=(t,r)=>{let i=`${t}	${r}`,a=n.get(i);return a||(a=ui(e,t,r),n.set(i,a)),a},i=[],a=[],o=new Set;for(let{source:e,target:n,relation:s}of t){let t=r(e,n);if(s===void 0){if(t.length===0)continue;for(let r of t)i.push({source:e,target:n,relation:r});t.length=0}else{let r=t.indexOf(s);if(r===-1)continue;t.splice(r,1),i.push({source:e,target:n,relation:s})}let c=[e,n].sort().join(`	`);o.has(c)||(o.add(c),a.push({a:e,b:n}))}if(i.length===0)return null;let s=[];for(let{a:e,b:t}of a){s.push(ai(e,t));for(let n of r(e,t))s.push(oi({sourceAlias:e,targetAlias:t,relation:n}));for(let n of r(t,e))s.push(oi({sourceAlias:t,targetAlias:e,relation:n}))}return{commands:s,removed:i}}catch{return null}}function fi(e){let t=e[0];return e.length===1?`relation '${t.relation}' (${t.source} → ${t.target})`:e.every(e=>e.source===t.source&&e.target===t.target)?`connection ${t.source} → ${t.target}`:`${e.length} relations`}function pi(e,t,n){let r=[];for(let i of e.connections??[]){let e=i.source===t&&i.target===n,a=i.source===n&&i.target===t;if(e||a)for(let e of i.relations)r.push(oi({sourceAlias:i.source,targetAlias:i.target,relation:e.type}))}return r}function mi(e){if(e.length===0)return null;try{return{label:`delete ${fi(e)}`,inverseCommands:e.map(({source:e,target:t,relation:n})=>oi({sourceAlias:e,targetAlias:t,relation:n}))}}catch{return null}}function hi(e){let t=Tr(e);if(!t.valid||t.formState===null)return null;try{return{label:`edit node ${e.alias}`,inverseCommands:[ri(t.formState,e.alias)]}}catch{return null}}function gi(e,t,n){try{let r=pi(e,t,n);return{label:`create connection ${t} → ${n}`,inverseCommands:[ai(t,n),...r]}}catch{return null}}function _i(e,t){let n=Tr(t);if(!n.valid||n.formState===null)return null;try{let r=[ni(n.formState)];for(let n of e.connections??[])if(n.source===t.alias||n.target===t.alias)for(let e of n.relations)r.push(oi({sourceAlias:n.source,targetAlias:n.target,relation:e.type}));return{label:`delete node ${t.alias}`,inverseCommands:r}}catch{return null}}var vi=2500;function yi({bus:e,connected:t,sendRawText:n,addToast:r}){let i=P.useRef([]),a=P.useRef(0),o=P.useCallback(()=>{i.current=[]},[]);P.useEffect(()=>{t||o()},[o,t]),P.useEffect(()=>e.on(`graph.mutation`,e=>{e.mutationType===`import-graph`&&o()}),[e,o]);let s=P.useCallback(e=>{if(e===null||e.inverseCommands.length===0)return null;let t=++a.current;return i.current=[...i.current.slice(-19),{...e,id:t}],t},[]),c=P.useRef(!1),l=P.useCallback(()=>new Promise(t=>{let n=!1,r=()=>{n||(n=!0,i(),clearTimeout(a),t())},i=e.on(`graph.mutation`,r),a=setTimeout(r,vi)}),[e]),u=P.useRef([]),d=P.useCallback(e=>{e.length!==0&&(u.current.push(e),c.current||(c.current=!0,(async()=>{try{for(;;){let e=u.current.shift();if(!e)break;for(let t of e){if(!n(t)){r(`Could not send the command because the WebSocket is not open.`,`error`),u.current=[];return}await l()}}}finally{c.current=!1}})()))},[r,n,l]),f=P.useCallback(e=>{if(c.current){r(`A graph edit is already in progress.`,`info`);return}let t=i.current,a=t[t.length-1];a?e!==void 0&&a.id!==e?r(`Newer changes exist — press Ctrl+Z to undo them in order.`,`info`):(i.current=t.slice(0,-1),c.current=!0,(async()=>{try{for(let e of a.inverseCommands){if(!n(e)){r(`Could not send the undo command because the WebSocket is not open.`,`error`),o();return}await l()}r(`Undo: ${a.label}`,`success`)}finally{c.current=!1}})()):r(`Nothing to undo.`,`info`)},[r,o,n,l]);return{push:s,undoLast:P.useCallback(()=>f(void 0),[f]),undoEntry:f,runCommands:d,hasEntries:P.useCallback(()=>i.current.length>0,[]),clear:o}}function bi(e){return e.trim().toLowerCase()}function xi(e,t){if(!t.alias||t.action!==null&&t.action!==`delete-node`)return null;let n=e.aliases.find(n=>bi(n)===bi(t.alias)&&e.results[n]===void 0);return n?{...e,results:{...e.results,[n]:t.status===`accepted`?`success`:`error`}}:null}var Si={toastContainer:`_toastContainer_1rn7u_1`,toast:`_toast_1rn7u_1`,slideIn:`_slideIn_1rn7u_83`,success:`_success_1rn7u_36`,error:`_error_1rn7u_40`,info:`_info_1rn7u_44`,toastIcon:`_toastIcon_1rn7u_48`,toastMessage:`_toastMessage_1rn7u_53`,toastAction:`_toastAction_1rn7u_59`},Ci=({toasts:e,onRemove:t})=>e.length===0?null:B.jsx(`div`,{className:Si.toastContainer,children:e.map(e=>B.jsxs(`div`,{className:`${Si.toast} ${Si[e.type]}`,onClick:()=>t(e.id),children:[B.jsxs(`span`,{className:Si.toastIcon,children:[e.type===`success`&&`✅`,e.type===`error`&&`❌`,e.type===`info`&&`ℹ️`]}),B.jsx(`span`,{className:Si.toastMessage,children:e.message}),e.action&&B.jsx(`button`,{type:`button`,className:Si.toastAction,onClick:n=>{n.stopPropagation(),e.action?.onClick(),t(e.id)},children:e.action.label})]},e.id))}),wi={container:`_container_9dbh2_3`,trigger:`_trigger_9dbh2_7`,chevron:`_chevron_9dbh2_37`,chevronOpen:`_chevronOpen_9dbh2_43`,dot:`_dot_9dbh2_49`,dotIdle:`_dotIdle_9dbh2_56`,dotConnecting:`_dotConnecting_9dbh2_57`,pulse:`_pulse_9dbh2_82`,dotConnected:`_dotConnected_9dbh2_58`,dotPartial:`_dotPartial_9dbh2_59`,dropdown:`_dropdown_9dbh2_65`,fadeIn:`_fadeIn_9dbh2_82`};function Ti({label:e,dotStatus:t,children:n}){let[r,i]=P.useState(!1),a=P.useRef(null),o=P.useCallback(()=>i(!1),[]);P.useEffect(()=>{if(!r)return;let e=e=>{a.current&&!a.current.contains(e.target)&&i(!1)};return document.addEventListener(`mousedown`,e),()=>document.removeEventListener(`mousedown`,e)},[r]);let s=e=>{e.key===`Escape`&&(i(!1),a.current?.querySelector(`button[aria-haspopup]`)?.focus())},c=t===`connected`?wi.dotConnected:t===`connecting`?wi.dotConnecting:t===`partial`?wi.dotPartial:t===`idle`?wi.dotIdle:void 0;return B.jsxs(`div`,{className:wi.container,ref:a,onKeyDown:s,children:[B.jsxs(`button`,{className:wi.trigger,onClick:()=>i(e=>!e),"aria-haspopup":`true`,"aria-expanded":r,children:[t!==void 0&&B.jsx(`span`,{className:`${wi.dot} ${c??``}`,"aria-hidden":`true`}),B.jsx(`span`,{children:e}),B.jsx(`span`,{className:`${wi.chevron} ${r?wi.chevronOpen:``}`,"aria-hidden":`true`,children:`▾`})]}),r&&B.jsx(`div`,{className:wi.dropdown,role:`menu`,children:typeof n==`function`?n(o):n})]})}var Ei={panel:`_panel_1ws0d_1`,section:`_section_1ws0d_7`,sectionHeader:`_sectionHeader_1ws0d_20`,sessionHeaderRow:`_sessionHeaderRow_1ws0d_29`,iconButton:`_iconButton_1ws0d_36`,copyButton:`_copyButton_1ws0d_63`,copyButtonCopied:`_copyButtonCopied_1ws0d_95`,relationshipRow:`_relationshipRow_1ws0d_102`,subscriberRow:`_subscriberRow_1ws0d_103`,sessionId:`_sessionId_1ws0d_114`,statusDot:`_statusDot_1ws0d_127`,metaText:`_metaText_1ws0d_136`,emptyMessage:`_emptyMessage_1ws0d_137`,subscriberList:`_subscriberList_1ws0d_148`,subscribeForm:`_subscribeForm_1ws0d_157`,subscribeInput:`_subscribeInput_1ws0d_164`,subscribeButton:`_subscribeButton_1ws0d_189`,resetButton:`_resetButton_1ws0d_190`,unsubscribeButton:`_unsubscribeButton_1ws0d_218`,actionsRow:`_actionsRow_1ws0d_241`,errorMessage:`_errorMessage_1ws0d_261`,infoMessage:`_infoMessage_1ws0d_262`};function ea({copied:e}){return e?B.jsx(`svg`,{viewBox:`0 0 16 16`,"aria-hidden":`true`,focusable:`false`,children:B.jsx(`path`,{d:`M6.2 11.4 2.9 8.1l1.1-1.1 2.2 2.2 5.8-5.8 1.1 1.1-6.9 6.9Z`})}):B.jsxs(`svg`,{viewBox:`0 0 16 16`,"aria-hidden":`true`,focusable:`false`,children:[B.jsx(`path`,{d:`M5 2.5A1.5 1.5 0 0 1 6.5 1h6A1.5 1.5 0 0 1 14 2.5v6A1.5 1.5 0 0 1 12.5 10H11V8.7h1.5a.2.2 0 0 0 .2-.2v-6a.2.2 0 0 0-.2-.2h-6a.2.2 0 0 0-.2.2V4H5V2.5Z`}),B.jsx(`path`,{d:`M2 6.5A1.5 1.5 0 0 1 3.5 5h6A1.5 1.5 0 0 1 11 6.5v7A1.5 1.5 0 0 1 9.5 15h-6A1.5 1.5 0 0 1 2 13.5v-7Zm1.5-.2a.2.2 0 0 0-.2.2v7a.2.2 0 0 0 .2.2h6a.2.2 0 0 0 .2-.2v-7a.2.2 0 0 0-.2-.2h-6Z`})]})}function ta({controller:e}){let{state:t}=e,[n,r]=P.useState(!1),[i,a]=P.useState(``),[o,s]=P.useState(null),[c,l]=P.useState(null),u=P.useRef(null),d=e.canReset;P.useEffect(()=>()=>{u.current!==null&&window.clearTimeout(u.current)},[]),P.useEffect(()=>{t.subscribedTo&&t.pendingCommand!==`subscribe`&&(r(!1),a(``))},[t.pendingCommand,t.subscribedTo]);let f=t=>{t.preventDefault(),e.subscribeToSession(i)},p=async e=>{try{await navigator.clipboard.writeText(e),s(null),l(e),u.current!==null&&window.clearTimeout(u.current),u.current=window.setTimeout(()=>{l(null),u.current=null},1400)}catch{l(null),s(`Could not copy the session ID. Please copy it manually.`)}};return e.connected?B.jsxs(`div`,{className:Ei.panel,children:[B.jsxs(`section`,{className:Ei.section,children:[B.jsx(`div`,{className:Ei.sectionHeader,children:`This session`}),B.jsxs(`div`,{className:Ei.sessionHeaderRow,children:[t.sessionId?B.jsx(`code`,{className:Ei.sessionId,title:t.sessionId,children:t.sessionId}):B.jsx(`p`,{className:Ei.emptyMessage,children:`Session details are not loaded yet.`}),t.sessionId&&B.jsx(`button`,{type:`button`,className:`${Ei.copyButton} ${c===t.sessionId?Ei.copyButtonCopied:``}`,onClick:()=>void p(t.sessionId),"aria-label":`Copy session ID`,title:c===t.sessionId?`Copied`:`Copy session ID`,children:B.jsx(ea,{copied:c===t.sessionId})}),e.canSubscribe&&B.jsx(`button`,{type:`button`,className:Ei.iconButton,onClick:()=>{e.clearMessage(),r(e=>!e)},"aria-expanded":n,"aria-label":n?`Close subscribe form`:`Subscribe to another session`,title:n?`Close subscribe form`:`Subscribe to another session`,children:n?`×`:`+`})]}),t.startedSince&&B.jsxs(`div`,{className:Ei.metaText,children:[`Started since `,t.startedSince]}),n&&B.jsxs(`form`,{className:Ei.subscribeForm,onSubmit:f,children:[B.jsx(`input`,{className:Ei.subscribeInput,value:i,onChange:t=>{a(t.target.value),e.clearMessage()},placeholder:`ws-123456-1`,autoComplete:`off`,disabled:!e.canSubscribe}),B.jsx(`button`,{type:`submit`,className:Ei.subscribeButton,disabled:!e.canSubscribe||i.trim().length===0,children:t.pendingCommand===`subscribe`?`...`:`Subscribe`})]})]}),t.subscribedTo&&B.jsxs(`section`,{className:Ei.section,children:[B.jsx(`div`,{className:Ei.sectionHeader,children:`Subscribed to`}),B.jsxs(`div`,{className:Ei.relationshipRow,children:[B.jsx(`span`,{className:Ei.statusDot,"aria-hidden":`true`}),B.jsx(`code`,{className:Ei.sessionId,title:t.subscribedTo,children:t.subscribedTo}),B.jsx(`button`,{type:`button`,className:Ei.unsubscribeButton,onClick:e.unsubscribe,disabled:!e.canUnsubscribe,children:t.pendingCommand===`unsubscribe`?`...`:`Unsubscribe`})]})]}),t.subscribers.length>0&&B.jsxs(`section`,{className:Ei.section,children:[B.jsx(`div`,{className:Ei.sectionHeader,children:`Subscribers`}),B.jsx(`ul`,{className:Ei.subscriberList,children:t.subscribers.map(e=>B.jsxs(`li`,{className:Ei.subscriberRow,children:[B.jsx(`span`,{className:Ei.statusDot,"aria-hidden":`true`}),B.jsx(`code`,{className:Ei.sessionId,title:e,children:e})]},e))})]}),d&&B.jsx(`div`,{className:Ei.actionsRow,children:B.jsx(`button`,{type:`button`,className:Ei.resetButton,onClick:e.resetSession,disabled:!e.canReset,children:t.pendingCommand===`reset`?`Resetting...`:`Reset Session`})}),t.error&&B.jsx(`div`,{className:Ei.errorMessage,role:`alert`,children:t.error}),o&&B.jsx(`div`,{className:Ei.errorMessage,role:`alert`,children:o})]}):B.jsx(`div`,{className:Ei.panel,children:B.jsx(`p`,{className:Ei.emptyMessage,children:`Connect Minigraph to view session details.`})})}function na({controller:e}){return B.jsx(Ti,{label:`Session`,dotStatus:e.connected?e.state.pendingCommand===`refresh`||e.state.loading?`connecting`:e.state.sessionId?`connected`:`partial`:`idle`,children:B.jsx(ta,{controller:e})})}var ra={nav:`_nav_7x22x_3`,menuList:`_menuList_7x22x_11`,menuItem:`_menuItem_7x22x_19`,menuButton:`_menuButton_7x22x_47`,menuSection:`_menuSection_7x22x_57`,toolRow:`_toolRow_7x22x_72`,toolLink:`_toolLink_7x22x_83`,toolLinkActive:`_toolLinkActive_7x22x_108`,toolDot:`_toolDot_7x22x_115`,toolDotIdle:`_toolDotIdle_7x22x_122`,toolDotConnecting:`_toolDotConnecting_7x22x_123`,pulse:`_pulse_7x22x_212`,toolDotConnected:`_toolDotConnected_7x22x_124`,connectAllRow:`_connectAllRow_7x22x_128`,connectAllBtn:`_connectAllBtn_7x22x_134`,connectAllBtnStop:`_connectAllBtnStop_7x22x_158`,toolConnectBtn:`_toolConnectBtn_7x22x_170`,toolConnectBtnStop:`_toolConnectBtnStop_7x22x_196`,externalIcon:`_externalIcon_7x22x_208`},ia=[{href:`/info`,label:`Info`},{href:`/info/lib`,label:`Libraries`},{href:`/info/routes`,label:`Services`},{href:`/health`,label:`Health`},{href:`/env`,label:`Environment`},{href:`http://localhost:8085/api/ws/json`,label:`Legacy JSON`},{href:`http://localhost:8085/api/ws/graph`,label:`Legacy Graph`}];function aa({addToast:e,sessionCollaboration:t,onPackageGraphs:n,onDeployGraphs:r,onEditSchema:i}){let a=_e(),o=ue.map(e=>a.getSlot(e.wsPath).phase),s=o.every(e=>e===`connected`)?`connected`:o.every(e=>e===`idle`)?`idle`:o.some(e=>e===`connecting`)?`connecting`:`partial`,c=o.every(e=>e===`connected`),l=o.some(e=>e===`connecting`);function u(){ue.forEach(t=>{a.getSlot(t.wsPath).phase===`idle`&&a.connect(t.wsPath,e)})}function d(){ue.forEach(e=>{let{phase:t}=a.getSlot(e.wsPath);(t===`connected`||t===`connecting`)&&a.disconnect(e.wsPath)})}return B.jsxs(`nav`,{className:ra.nav,"aria-label":`Main navigation`,children:[t&&B.jsx(na,{controller:t}),B.jsx(Ti,{label:`Tools`,dotStatus:s,children:t=>B.jsxs(B.Fragment,{children:[B.jsx(`div`,{className:ra.connectAllRow,children:B.jsx(`button`,{className:`${ra.connectAllBtn} ${c?ra.connectAllBtnStop:``}`,onClick:c?d:u,disabled:l,"aria-label":l?`Connecting…`:c?`Disconnect all WebSockets`:`Connect all WebSockets`,children:l?`Connecting…`:c?`Disconnect All`:`Connect All`})}),B.jsx(`ul`,{className:ra.menuList,role:`none`,children:ue.map(t=>{var n;let{phase:r}=a.getSlot(t.wsPath),i=(n=r)===`connected`?`connected`:n===`connecting`?`connecting`:`idle`,o=r===`connected`,s=r===`connecting`,c=i===`connected`?ra.toolDotConnected:i===`connecting`?ra.toolDotConnecting:ra.toolDotIdle;return B.jsxs(`li`,{role:`none`,className:ra.toolRow,children:[B.jsxs(w,{to:t.path,role:`menuitem`,className:({isActive:e})=>`${ra.toolLink} ${e?ra.toolLinkActive:``}`,children:[B.jsx(`span`,{className:`${ra.toolDot} ${c}`,"aria-hidden":`true`}),B.jsx(`span`,{className:ra.toolLabel,children:t.label})]}),B.jsx(`button`,{className:`${ra.toolConnectBtn} ${o?ra.toolConnectBtnStop:``}`,onClick:()=>o||s?a.disconnect(t.wsPath):a.connect(t.wsPath,e),disabled:s,"aria-label":s?`Connecting…`:o?`Disconnect ${t.label}`:`Connect ${t.label}`,title:s?`Connecting…`:fe(t.wsPath),children:s?`…`:o?`Stop`:`Start`})]},t.path)})}),(i||n||r)&&B.jsxs(`ul`,{className:`${ra.menuList} ${ra.menuSection}`,role:`none`,children:[i&&B.jsx(`li`,{role:`none`,children:B.jsx(`button`,{type:`button`,role:`menuitem`,className:`${ra.menuItem} ${ra.menuButton}`,onClick:()=>{t(),i()},title:`Declare the graph's request and response contract - the schema on the root and end nodes`,children:`📐 Graph schema`})}),n&&B.jsx(`li`,{role:`none`,children:B.jsx(`button`,{type:`button`,role:`menuitem`,className:`${ra.menuItem} ${ra.menuButton}`,onClick:()=>{t(),n()},title:`Pack graph models into a graph set (<set>.pack), or inspect one`,children:`📦 Graph set packaging`})}),r&&B.jsx(`li`,{role:`none`,children:B.jsx(`button`,{type:`button`,role:`menuitem`,className:`${ra.menuItem} ${ra.menuButton}`,onClick:()=>{t(),r()},title:`Deploy a certified graph set to this running engine, or undeploy one - hot deployment, no restart`,children:`🚀 Graph set deployment`})})]})]})}),B.jsx(Ti,{label:`Quick Links`,children:B.jsx(`ul`,{className:ra.menuList,role:`none`,children:ia.map(e=>B.jsx(`li`,{role:`none`,children:B.jsxs(`a`,{href:e.href,role:`menuitem`,className:ra.menuItem,target:`_blank`,rel:`noopener noreferrer`,children:[e.label,B.jsx(`span`,{className:ra.externalIcon,"aria-hidden":`true`,children:`↗`})]})},e.href))})})]})}var oa={saveBtn:`_saveBtn_ek34s_3`,saveBtnSaved:`_saveBtnSaved_ek34s_25`,saveBtnLabel:`_saveBtnLabel_ek34s_35`,saveForm:`_saveForm_ek34s_50`,saveInput:`_saveInput_ek34s_56`,saveInputWarn:`_saveInputWarn_ek34s_72`,saveWarnLabel:`_saveWarnLabel_ek34s_76`,saveActionBtn:`_saveActionBtn_ek34s_82`};function sa({disabled:e,defaultName:t,savedName:n=null,onSave:r,nameExists:i,connected:a=!1}){let[o,s]=P.useState(!1),[c,l]=P.useState(``),u=P.useRef(null),d=P.useRef(null),f=P.useRef(!1),p=P.useCallback(()=>{l(t),s(!0)},[t]),m=P.useCallback(()=>{f.current=!0,s(!1),l(``)},[]),h=P.useCallback(()=>{let e=c.trim();e&&(r(e),f.current=!0,s(!1),l(``))},[c,r]),g=P.useCallback(e=>{e.key===`Enter`&&(e.preventDefault(),h()),e.key===`Escape`&&(e.preventDefault(),m())},[h,m]);return P.useEffect(()=>{o?u.current?.focus():f.current&&(f.current=!1,d.current?.focus())},[o]),o?B.jsxs(`div`,{className:oa.saveForm,children:[B.jsx(`input`,{ref:u,className:`${oa.saveInput}${i?.(c.trim())?` ${oa.saveInputWarn}`:``}`,type:`text`,value:c,onChange:e=>l(e.target.value),onKeyDown:g,placeholder:`Enter a name…`,"aria-label":`Graph save name`,maxLength:80}),i?.(c.trim())&&B.jsx(`span`,{className:oa.saveWarnLabel,role:`status`,children:`Overwrite?`}),B.jsx(`button`,{className:oa.saveActionBtn,onClick:h,disabled:!c.trim(),"aria-label":`Confirm save`,children:`✅`}),B.jsx(`button`,{className:oa.saveActionBtn,onClick:m,"aria-label":`Cancel save`,children:`❌`})]}):B.jsxs(`button`,{ref:d,className:`${oa.saveBtn}${n?` ${oa.saveBtnSaved}`:``}`,onClick:p,disabled:e||!a,title:e?`No graph loaded`:a?n?`Graph saved as ${n}. Click to save again`:`Export graph snapshot to server and save bookmark`:`Connect first to save`,"aria-label":n?`Graph saved as ${n}. Save again`:`Save graph snapshot`,children:[B.jsx(`span`,{"aria-hidden":`true`,children:n?`✅`:`💾`}),B.jsx(`span`,{className:oa.saveBtnLabel,children:n?`Saved: ${n}`:`Save Graph`})]})}var ca={empty:`_empty_tpeii_3`,hint:`_hint_tpeii_12`,list:`_list_tpeii_21`,row:`_row_tpeii_31`,rowInfo:`_rowInfo_tpeii_50`,rowName:`_rowName_tpeii_58`,rowMeta:`_rowMeta_tpeii_67`,rowActions:`_rowActions_tpeii_78`,loadBtn:`_loadBtn_tpeii_84`,deleteBtn:`_deleteBtn_tpeii_85`};function la({savedGraphs:e,onLoad:t,onDelete:n,connected:r}){let i=e.length>0?`Load Graph (${e.length})`:`Load Graph`;return B.jsx(Ti,{label:i,children:e.length===0?B.jsx(`p`,{className:ca.empty,children:`No saved graphs yet.`}):B.jsxs(B.Fragment,{children:[!r&&B.jsx(`p`,{className:ca.hint,children:`Connect to load a graph`}),B.jsx(`ul`,{className:ca.list,role:`list`,children:e.map(e=>B.jsxs(`li`,{className:ca.row,children:[B.jsxs(`div`,{className:ca.rowInfo,children:[B.jsx(`span`,{className:ca.rowName,title:e.name,children:e.name}),B.jsx(`span`,{className:ca.rowMeta,children:new Date(e.savedAt).toLocaleString()})]}),B.jsxs(`div`,{className:ca.rowActions,children:[B.jsx(`button`,{className:ca.loadBtn,onClick:()=>t(e.name),disabled:!r,title:r?`Run: import graph from ${e.name}`:`Connect to the playground first`,"aria-label":`Load graph ${e.name}`,children:`Load`}),B.jsx(`button`,{className:ca.deleteBtn,onClick:()=>n(e.name),title:`Remove "${e.name}" from local storage`,"aria-label":`Delete saved graph ${e.name}`,children:`Delete`})]})]},e.name))})]})})}var ua={payloadRoot:`_payloadRoot_6u47x_2`,labelRow:`_labelRow_6u47x_10`,label:`_label_6u47x_10`,payloadControls:`_payloadControls_6u47x_26`,charCounter:`_charCounter_6u47x_32`,typeIndicator:`_typeIndicator_6u47x_38`,validationIcon:`_validationIcon_6u47x_49`,formatButton:`_formatButton_6u47x_53`,uploadButton:`_uploadButton_6u47x_67`,textarea:`_textarea_6u47x_82`,textareaError:`_textareaError_6u47x_107`,errorMessage:`_errorMessage_6u47x_109`,sampleButtonsRow:`_sampleButtonsRow_6u47x_117`,sampleButtons:`_sampleButtons_6u47x_117`,sampleLabel:`_sampleLabel_6u47x_130`,sampleGroup:`_sampleGroup_6u47x_136`,sampleGroupLabel:`_sampleGroupLabel_6u47x_143`,sampleButton:`_sampleButton_6u47x_117`};function da({onLoad:e}){let t=Object.keys(de).filter(e=>e.startsWith(`json_`)),n=Object.keys(de).filter(e=>e.startsWith(`xml_`)),r=e=>e.replace(/^(json|xml)_/,``).replace(/_/g,` `);return B.jsxs(`div`,{className:ua.sampleButtons,children:[B.jsx(`span`,{className:ua.sampleLabel,children:`Quick load:`}),B.jsxs(`div`,{className:ua.sampleGroup,children:[B.jsx(`span`,{className:ua.sampleGroupLabel,children:`JSON:`}),t.map(t=>B.jsx(`button`,{className:ua.sampleButton,onClick:()=>e(de[t]),children:r(t)},t))]}),B.jsxs(`div`,{className:ua.sampleGroup,children:[B.jsx(`span`,{className:ua.sampleGroupLabel,children:`XML:`}),n.map(t=>B.jsx(`button`,{className:ua.sampleButton,onClick:()=>e(de[t]),children:r(t)},t))]})]})}function fa({payload:e,onChange:t,validation:n,onFormat:r,onUpload:i}){return B.jsxs(`div`,{className:ua.payloadRoot,children:[B.jsxs(`div`,{className:ua.labelRow,children:[B.jsx(`label`,{htmlFor:`payload`,className:ua.label,children:`JSON/XML Payload`}),B.jsxs(`div`,{className:ua.payloadControls,children:[B.jsxs(`span`,{className:ua.charCounter,children:[`size: `,e.length]}),e&&n.type&&B.jsx(`span`,{className:ua.typeIndicator,children:n.type.toUpperCase()}),e&&B.jsx(`span`,{className:ua.validationIcon,children:n.valid?`✅`:`❌`}),B.jsx(`button`,{className:ua.formatButton,onClick:r,disabled:!e||n.type!==`json`,title:n.type===`xml`?`Format only available for JSON`:`Format JSON`,children:`Format`}),i!==void 0&&B.jsx(`button`,{className:ua.uploadButton,onClick:i,disabled:!e||!n.valid||n.type!==`json`,title:`Upload JSON payload to current session via REST`,children:`Upload`})]})]}),B.jsx(`textarea`,{id:`payload`,className:`${ua.textarea} ${n.valid?``:ua.textareaError}`,placeholder:`Paste your JSON/XML payload here`,value:e,onChange:e=>t(e.target.value)}),!n.valid&&B.jsx(`div`,{className:ua.errorMessage,children:n.error}),B.jsx(`div`,{className:ua.sampleButtonsRow,children:B.jsx(da,{onLoad:t})})]})}var pa=d(),ma={Root:{icon:`🚀`,label:`Root`},End:{icon:`🏁`,label:`End`},Fetcher:{icon:`🌐`,label:`Fetcher`},mapper:{icon:`🗺️`,label:`Mapper`},Math:{icon:`🔢`,label:`Math`},JavaScript:{icon:`📜`,label:`JavaScript`},Provider:{icon:`🔌`,label:`Provider`},Dictionary:{icon:`📖`,label:`Dictionary`},Join:{icon:`🔀`,label:`Join`},Extension:{icon:`🧩`,label:`Extension`},Island:{icon:`🏝️`,label:`Island`},Decision:{icon:`❓`,label:`Decision`},Suspend:{icon:`⏸️`,label:`Suspend`},Resume:{icon:`▶️`,label:`Resume`},Suspensible:{icon:`⏯️`,label:`Suspensible`}},ha={boxSizing:`border-box`,borderRadius:`8px`,borderWidth:`1.5px`,borderStyle:`solid`,background:`var(--bg-secondary, #1e1e2e)`,color:`var(--text-primary, #cdd6f4)`,fontSize:`0.75rem`,boxShadow:`0 2px 8px rgba(0,0,0,0.45)`,overflow:`visible`,padding:0},ga={Root:`#15803d`,End:`#dc2626`,Fetcher:`#2563eb`,mapper:`#ea580c`,Math:`#a16207`,JavaScript:`#7e22ce`,Provider:`#be185d`,Dictionary:`#0e7490`,Join:`#65a30d`,Extension:`#4338ca`,Island:`#475569`,Decision:`#b45309`,Suspend:`#0d9488`,Resume:`#0284c7`,Suspensible:`#c026d3`},_a=`#6c7086`;function va(e){return ma[e]??{icon:`📦`,label:e}}function ya(e){let t=ga[e]??_a;return{...ha,borderColor:t,"--node-accent":t}}var ba={content:`_content_1g9w1_8`,header:`_header_1g9w1_24`,icon:`_icon_1g9w1_44`,alias:`_alias_1g9w1_49`,badge:`_badge_1g9w1_55`,body:`_body_1g9w1_67`,bodyPeek:`_bodyPeek_1g9w1_77`,row:`_row_1g9w1_85`,label:`_label_1g9w1_98`,value:`_value_1g9w1_104`,edgeHandle:`_edgeHandle_1g9w1_118`,authoringRing:`_authoringRing_1g9w1_134`,authoringTargetOverlay:`_authoringTargetOverlay_1g9w1_197`,authoringTargetOverlayActive:`_authoringTargetOverlayActive_1g9w1_213`};function xa({label:e,value:t}){return B.jsxs(`div`,{className:ba.row,children:[B.jsx(`span`,{className:ba.label,children:e}),B.jsx(`span`,{className:ba.value,title:t,children:t})]})}function Sa({properties:e}){let t=Object.entries(e).filter(([,e])=>e!=null);return t.length===0?null:B.jsx(B.Fragment,{children:t.map(([e,t])=>{if(Array.isArray(t))return t.map((t,n)=>{let r=typeof t==`string`?t:JSON.stringify(t);return B.jsx(xa,{label:n===0?e:``,value:r},`${e}-${n}`)});let n=typeof t==`string`?t:JSON.stringify(t);return B.jsx(xa,{label:e,value:n},e)})})}function Ca({alias:e,nodeType:t,properties:n,compact:r=!1}){let i=va(t);return B.jsx(P.Fragment,{children:B.jsxs(`div`,{className:ba.content,children:[B.jsxs(`div`,{className:ba.header,children:[B.jsx(`span`,{className:ba.icon,children:i.icon}),B.jsx(`span`,{className:ba.alias,children:e}),B.jsx(`span`,{className:ba.badge,children:i.label})]}),B.jsx(`div`,{className:r?`${ba.body} ${ba.bodyPeek}`:ba.body,children:B.jsx(Sa,{properties:n})})]})})}function wa({id:e,data:t,isConnectable:n,selected:r}){let[i,a]=P.useState(!1),o=t.supportsConnectionAuthoring&&!i,c=p(),l=o&&c.inProgress&&c.fromNode?.id!==e;return B.jsxs(B.Fragment,{children:[B.jsx(y,{minWidth:180,minHeight:t.minHeight,isVisible:r,onResizeStart:()=>a(!0),onResizeEnd:()=>a(!1)}),t.targetHandles.map(({id:e,offset:t})=>B.jsx(s,{id:e,type:`target`,position:_.Left,isConnectable:n,className:ba.edgeHandle,style:{top:`calc(50% + ${t}px)`}},e)),t.backSourceHandles.map(({id:e,offset:t})=>B.jsx(s,{id:e,type:`source`,position:_.Left,isConnectable:n,className:ba.edgeHandle,style:{top:`calc(50% + ${t}px)`}},e)),B.jsx(Ca,{alias:t.alias,nodeType:t.nodeType,properties:t.properties,compact:t.compact}),o&&B.jsxs(B.Fragment,{children:[B.jsx(s,{id:`authoring-source`,type:`source`,position:_.Right,isConnectable:n,isConnectableEnd:!1,className:ba.authoringRing}),B.jsx(s,{id:`authoring-target`,type:`target`,position:_.Left,isConnectable:n,isConnectableStart:!1,className:l?`${ba.authoringTargetOverlay} ${ba.authoringTargetOverlayActive}`:ba.authoringTargetOverlay})]}),t.sourceHandles.map(({id:e,offset:t})=>B.jsx(s,{id:e,type:`source`,position:_.Right,isConnectable:n,className:ba.edgeHandle,style:{top:`calc(50% + ${t}px)`}},e)),t.backTargetHandles.map(({id:e,offset:t})=>B.jsx(s,{id:e,type:`target`,position:_.Right,isConnectable:n,className:ba.edgeHandle,style:{top:`calc(50% + ${t}px)`}},e))]})}var Ta={Root:wa,End:wa,Fetcher:wa,mapper:wa,Math:wa,JavaScript:wa,Provider:wa,Dictionary:wa,Join:wa,Extension:wa,Island:wa,Decision:wa,default:wa},Ea={graphWrapper:`_graphWrapper_ped3d_15`,graphSurface:`_graphSurface_ped3d_24`,empty:`_empty_ped3d_30`,emptyIcon:`_emptyIcon_ped3d_43`,emptyCreateButton:`_emptyCreateButton_ped3d_48`,emptyHint:`_emptyHint_ped3d_70`,emptyActions:`_emptyActions_ped3d_75`,emptySecondaryButton:`_emptySecondaryButton_ped3d_87`,refreshingOverlay:`_refreshingOverlay_ped3d_177`,clipboardDropOverlay:`_clipboardDropOverlay_ped3d_189`,fileDropOverlay:`_fileDropOverlay_ped3d_203`,fileDropMessage:`_fileDropMessage_ped3d_216`,clipboardDropMessage:`_clipboardDropMessage_ped3d_227`,refreshingSpinner:`_refreshingSpinner_ped3d_242`,graphRefreshSpin:`_graphRefreshSpin_ped3d_339`,connectBanner:`_connectBanner_ped3d_256`,connectBannerCancel:`_connectBannerCancel_ped3d_276`,detailToggleIcon:`_detailToggleIcon_ped3d_316`,detailToggleHeader:`_detailToggleHeader_ped3d_327`,detailToggleLine:`_detailToggleLine_ped3d_334`},eo=class extends P.Component{constructor(...e){super(...e),this.state={caughtError:null}}static getDerivedStateFromError(e){return{caughtError:e instanceof Error?e.message:String(e)}}componentDidCatch(e,t){let n=e instanceof Error?e.message:String(e);console.error(`[GraphView] Render error:`,n,t.componentStack),this.props.onRenderError?.(`Graph render failed: ${n}`)}render(){return this.state.caughtError?B.jsxs(`div`,{className:Ea.empty,children:[B.jsx(`span`,{className:Ea.emptyIcon,children:`⚠️`}),B.jsx(`span`,{children:`Graph could not be rendered.`}),B.jsx(`span`,{children:this.state.caughtError})]}):this.props.children}},to=[`fetch`,`details`,`ext-call`,`mapping`,`compute`,`calculate`,`evaluate`,`fork`,`join`,`one`,`two`,`three`,`more`,`done`,`complete`,`finish`,`positive`,`negative`],no={fetch:`#0369a1`,details:`#0369a1`,"ext-call":`#0369a1`,mapping:`#b45309`,compute:`#b45309`,calculate:`#b45309`,evaluate:`#b45309`,fork:`#7e22ce`,join:`#7e22ce`,one:`#7e22ce`,two:`#6d28d9`,three:`#5b21b6`,more:`#4c1d95`,done:`#15803d`,complete:`#15803d`,finish:`#15803d`,positive:`#15803d`,negative:`#b91c1c`},ro=[`#0369a1`,`#15803d`,`#b45309`,`#7e22ce`,`#b91c1c`,`#0f766e`,`#c2410c`,`#a16207`];function io(e){let t=0;for(let n=0;n<e.length;n++)t=(t<<5)-t+e.charCodeAt(n),t|=0;return Math.abs(t)}function ao(e,t){if(e.length===0)return t;let n=e[0].trim().toLowerCase();return no[n]||ro[io(n)%ro.length]}var oo=240,so=480,co=40,lo=1.5,uo=100,fo=100,po=60,mo=120,ho=360,go=120,_o=80,vo=4,yo=1e4,bo=2e3,xo=64,So=256,Co=256,wo=512,To=.001,Eo=8,es=16,ts=`rgba(148, 163, 184, 0.42)`,ns=`var(--bg-secondary)`,rs=24;function is(e){return ao(e,ts)}function as(e){return`source-${e}`}function os(e){return`target-${e}`}function ss(e){return`back-source-${e}`}function cs(e){return`back-target-${e}`}function ls(e,t){return t<=1?0:t===2?e===0?-24:rs:(e-(t-1)/2)*rs}function us(e,t=uo){return e<=1?t:Math.max(t,(e-1)*rs+64)}var ds=40,fs=9,ps=18,ms=86,hs=7;function gs(e){return Math.floor((e-ms)/hs)}function _s(e){let t=[];for(let n of Object.values(e.properties??{})){if(n==null)continue;let e=Array.isArray(n)?n:[n];for(let n of e)t.push(typeof n==`string`?n:JSON.stringify(n)??``)}return t}function vs(e,t){return Math.max(1,Math.ceil(e.length/t))}function ys(e,t){let n=gs(t),r=ds;for(let t of _s(e))r+=fs+vs(t,n)*ps;return Math.max(uo,r)}function bs(e){let t=_s(e),n=t.length*lo;for(let e=oo;e<so;e+=co){let r=gs(e);if(t.reduce((e,t)=>e+vs(t,r),0)<=n)return e}return so}var xs=new Set([`graph.math`,`graph.js`]),Ss=[`Dictionary`,`Provider`,`Module`,`Entity`],Cs={ROOT_TREE:0,DEFAULT_TREE:1,END_TREE:2};function ws(e){return e.alias.toLowerCase()===`root`||e.types.includes(`Root`)||e.types.includes(`entry_point`)}function Ts(e){return e.alias.toLowerCase()===`end`||e.types.includes(`End`)}function Es(e){return e.hasRoot?Cs.ROOT_TREE:e.hasEnd?Cs.END_TREE:Cs.DEFAULT_TREE}function ec(e,t){let n=Es(e)-Es(t);return n===0?e.sortKey.localeCompare(t.sortKey):n}function tc(e){return`real:${e}`}function nc(e){return new Map([...e].map(([e,t])=>[e,t.slice()]))}function rc(e){return new Map(e.map((e,t)=>[e.id,t]))}function ic(e,t,n){let r=(t.get(e)??[]).map(e=>n.get(e)).filter(e=>e!==void 0);if(r.length!==0)return r.reduce((e,t)=>e+t,0)/r.length}function ac(e,t,n){let r=rc(e);return e.slice().sort((e,i)=>{let a=ic(e.id,t,n),o=ic(i.id,t,n);if(a!==void 0&&o!==void 0){let e=a-o;if(Math.abs(e)>2**-52)return e}let s=r.get(e.id)-r.get(i.id);return s===0?e.stableKey.localeCompare(i.stableKey):s})}function oc(e,t){let n=Array(t+1).fill(0),r=e=>{let t=0;for(let r=e;r>0;r-=r&-r)t+=n[r];return t},i=e=>{for(let t=e;t<n.length;t+=t&-t)n[t]+=1},a=0;for(let t=e.length-1;t>=0;t--){let n=e[t]+1;a+=r(n-1),i(n)}return a}function sc(e,t){let n=new Map([...e].map(([e,t])=>[e,rc(t)])),r=new Map;for(let e of t)r.has(e.level)||r.set(e.level,[]),r.get(e.level).push(e);let i=0;for(let[e,t]of r){let r=n.get(e),a=n.get(e+1);if(!r||!a)continue;let o=t.map(e=>({sourceId:e.sourceId,targetId:e.targetId,sourcePosition:r.get(e.sourceId),targetPosition:a.get(e.targetId)})).sort((e,t)=>e.sourcePosition-t.sourcePosition||e.targetPosition-t.targetPosition||e.sourceId.localeCompare(t.sourceId)||e.targetId.localeCompare(t.targetId)).map(e=>e.targetPosition);i+=oc(o,a.size)}return i}function cc(e,t,n){e.has(t)||e.set(t,[]),e.get(t).push(n)}function lc(e){return[e.source,e.target,...e.relations.map(e=>e.type)].join(`	`)}function uc(e,t){return e.nodeIntrusions<t.nodeIntrusions||e.nodeIntrusions===t.nodeIntrusions&&e.edgeCrossings<t.edgeCrossings}function dc(e){let t=new Map,n=e.size>0?Math.max(...e.keys()):-1,r=0;for(let i=0;i<=n;i++){let n=(e.get(i)??[]).reduce((e,t)=>Math.max(e,t.width),0)||oo;t.set(i,{x:r,width:n}),r+=n+mo}return t}function fc(e){let t=new Map,n=dc(e);for(let[r,i]of e){let e=-(i.reduce((e,t)=>e+t.height,0)+Math.max(0,i.length-1)*po)/2;for(let a of i)a.alias&&t.set(a.alias,{alias:a.alias,level:r,x:n.get(r).x,y:e,width:a.width,height:a.height}),e+=a.height+po}return t}function pc(e,t,n,r,i){let a=1-i;return a*a*a*e+3*a*a*i*t+3*a*i*i*n+i*i*i*r}function mc(e,t,n,r){let i=0,a=1;for(let o=0;o<32;o++){let o=(i+a)/2;pc(e,t,t,n,o)<r?i=o:a=o}return(i+a)/2}function hc(e,t,n,r,i){let a=e.x+e.width,o=t.x,s=i.x+To,c=i.x+i.width-To;if(s>=o||c<=a)return null;let l=a+(o-a)/2,u=mc(a,l,o,s),d=mc(a,l,o,c),f=e.y+e.height/2+n,p=t.y+t.height/2+r,m=pc(f,f,p,p,u),h=pc(f,f,p,p,d);return{yLow:Math.min(m,h),yHigh:Math.max(m,h)}}function gc(e,t,n,r,i){let a=hc(e,t,n,r,i);if(!a)return!1;let o=i.y+To,s=i.y+i.height-To;return a.yHigh>o&&a.yLow<s}function _c(e,t){let n=new Map;for(let[e,r]of t)n.has(r)||n.set(r,[]),n.get(r).push(e);for(let e of n.values())e.sort();let r=[];for(let[i,a]of e.entries()){let e=t.get(a.source),o=t.get(a.target);if(!(e===void 0||o===void 0||o-e<=1)){for(let t=e+1;t<o;t++)for(let e of n.get(t)??[])if(r.push({connectionIndex:i,nodeAlias:e}),r.length>bo)return null}}return r}function vc(e,t,n){let r=new Map,i=new Map;for(let e of t.keys())r.set(e,[]),i.set(e,[]);for(let[n,a]of e.entries()){let e=t.get(a.source),o=t.get(a.target);if(e===void 0||o===void 0)continue;let s=e>=o,c=lc(a);s?(i.get(a.source).push({connectionIndex:n,peerAlias:a.target,isBack:s,stableKey:c}),r.get(a.target).push({connectionIndex:n,peerAlias:a.source,isBack:s,stableKey:c})):(r.get(a.source).push({connectionIndex:n,peerAlias:a.target,isBack:s,stableKey:c}),i.get(a.target).push({connectionIndex:n,peerAlias:a.source,isBack:s,stableKey:c}))}let a=(e,t)=>n(e.peerAlias)-n(t.peerAlias)||e.peerAlias.localeCompare(t.peerAlias)||e.stableKey.localeCompare(t.stableKey)||e.connectionIndex-t.connectionIndex;for(let e of r.values())e.sort(a);for(let e of i.values())e.sort(a);let o=new Map,s=new Map;for(let e of r.values())for(let[t,n]of e.entries()){let r=ls(t,e.length);n.isBack?s.set(n.connectionIndex,r):o.set(n.connectionIndex,r)}for(let e of i.values())for(let[t,n]of e.entries()){let r=ls(t,e.length);n.isBack?o.set(n.connectionIndex,r):s.set(n.connectionIndex,r)}return{sourceOffsets:o,targetOffsets:s}}function yc(e,t,n,r){let i=fc(e),{sourceOffsets:a,targetOffsets:o}=vc(n,t,e=>i.get(e)?.y??0),s=0;for(let{connectionIndex:e,nodeAlias:t}of r){let r=n[e],c=i.get(r.source),l=i.get(r.target),u=i.get(t);c&&l&&u&&gc(c,l,a.get(e)??0,o.get(e)??0,u)&&(s+=1)}return s}function bc(e,t,n,r){let i=e=>t.map(t=>e.get(t).map(e=>e.id).join(`	`)).join(`
`),a=nc(e),o=1,s=a,c=n(a),l=[{candidate:a,depth:0}],u=new Set([i(a)]),d=0;for(;d<l.length&&o<r;){let{candidate:e,depth:a}=l[d++];if(!(a>=2))for(let d of t){let t=e.get(d);for(let f=0;f<t.length;f++){for(let p=0;p<t.length;p++){if(f===p)continue;let t=nc(e),m=t.get(d),[h]=m.splice(f,1);m.splice(p,0,h);let g=i(t);if(u.has(g))continue;u.add(g);let _=n(t);if(o+=1,uc(_,c)&&(s=t,c=_),a+1<2&&l.push({candidate:t,depth:a+1}),o>=r)break}if(o>=r)break}if(o>=r)break}}for(let n of t)e.set(n,s.get(n).slice());return o}function xc(e,t,n,r,i){let a=new Map;for(let[t,n]of e)a.has(n)||a.set(n,[]),a.get(n).push({id:tc(t),alias:t,height:r.get(t)??uo,width:i.get(t)??oo,stableKey:`real:${t}`});for(let e of a.values())e.sort((e,t)=>e.stableKey.localeCompare(t.stableKey));let o=nc(a),s=nc(a),c=t.map((t,n)=>({connectionIndex:n,source:t.source,target:t.target,sourceLevel:e.get(t.source),targetLevel:e.get(t.target),stableKey:lc(t)})).filter(e=>e.sourceLevel!==void 0&&e.targetLevel!==void 0&&!n.has(`${e.source}	${e.target}`)&&e.sourceLevel<e.targetLevel).sort((e,t)=>e.source.localeCompare(t.source)||e.target.localeCompare(t.target)||e.stableKey.localeCompare(t.stableKey)||e.connectionIndex-t.connectionIndex),l=c.reduce((e,t)=>e+(t.targetLevel-t.sourceLevel),0)<=yo,u=new Map,d=new Map,f=[];for(let[e,t]of c.entries()){let n=t.sourceLevel,r=t.targetLevel;if(!l&&r-n>1)continue;let i=tc(t.source),a=n;for(let o=n+1;o<r;o++){let n=`dummy:${t.source}	${t.target}	${e}	${o}`;s.has(o)||s.set(o,[]),s.get(o).push({id:n,height:uo,width:0,stableKey:n}),f.push({sourceId:i,targetId:n,level:a}),cc(d,i,n),cc(u,n,i),i=n,a=o}let o=tc(t.target);f.push({sourceId:i,targetId:o,level:a}),cc(d,i,o),cc(u,o,i)}for(let e of s.values())e.sort((e,t)=>e.stableKey.localeCompare(t.stableKey));let p=[...s.keys()].sort((e,t)=>e-t);if(p.length<=1||f.length===0)return o;let m=nc(s),h=nc(s),g=_c(t,e),_=g?.length??2001,v=g!==null,y=n=>({nodeIntrusions:v?yc(n,e,t,g??[]):0,edgeCrossings:sc(n,f)}),b=y(h),x=()=>{let e=y(m);uc(e,b)&&(b=e,h=nc(m))},S=[...s.values()].reduce((e,t)=>e+t.length,0)<=xo&&f.length<=So&&_<=Co,C=0,w=()=>{let e=wo-C;!S||e<=1||(C+=bc(m,p,y,e),x())};for(let e=0;e<vo;e++){for(let e=1;e<p.length;e++){let t=p[e],n=p[e-1];m.set(t,ac(m.get(t),u,rc(m.get(n))))}x(),w();for(let e=p.length-2;e>=0;e--){let t=p[e],n=p[e+1];m.set(t,ac(m.get(t),d,rc(m.get(n))))}x(),w()}return v&&yc(o,e,t,g??[])<b.nodeIntrusions?o:h}function Sc(e,t,n,r,i){let a=n.slice().sort((e,n)=>lc(t[e.connectionIndex]).localeCompare(lc(t[n.connectionIndex]))||e.nodeAlias.localeCompare(n.nodeAlias)||e.connectionIndex-n.connectionIndex);for(let{connectionIndex:n,nodeAlias:o}of a){let a=t[n],s=e.get(a.source),c=e.get(a.target),l=e.get(o);if(!s||!c||!l)continue;let u=hc(s,c,r.get(n)??0,i.get(n)??0,l);if(!u)continue;let d=l.y+To,f=l.y+l.height-To;if(u.yHigh<=d||u.yLow>=f)continue;let p=u.yHigh+es-l.y,m=l.y+l.height-(u.yLow-es);return p<=m?{x:l.x,y:l.y,delta:p,direction:1}:{x:l.x,y:l.y,delta:m,direction:-1}}return null}function Cc(e,t,n,r,i){let a=_c(n,t);if(a!==null&&a.length!==0)for(let o=0;o<Eo;o++){let o=new Map;for(let[n,a]of e){let e=t.get(n);e!==void 0&&o.set(n,{alias:n,level:e,x:a.x,y:a.y,width:i.get(n)??oo,height:r.get(n)??uo})}let{sourceOffsets:s,targetOffsets:c}=vc(n,t,e=>o.get(e)?.y??0),l=Sc(o,n,a,s,c);if(!l)return;for(let[t,n]of e)n.x===l.x&&(l.direction===1?n.y>=l.y:n.y<=l.y)&&e.set(t,{x:n.x,y:n.y+l.delta*l.direction})}}function wc(e,t){if(t.has(e.alias))return`flow`;let n=e.types[0]??``,r=typeof e.properties.skill==`string`?e.properties.skill:void 0;return n===`Dictionary`?`Dictionary`:n===`Provider`?`Provider`:r&&xs.has(r)?`Module`:r?`__unknown__`:`Entity`}function Tc(e,t,n,r){let i=new Set;for(let e of t??[])i.add(e.source),i.add(e.target);let a=[],o=[],s=new Map;for(let t of e){let e=wc(t,i);s.set(t.alias,e),e===`flow`?a.push(t):o.push(t)}let c=new Set(a.map(e=>e.alias)),l=new Map(a.map(e=>[e.alias,e])),u=new Map,d=new Map,f=new Map;for(let e of a)u.set(e.alias,[]),d.set(e.alias,new Set),f.set(e.alias,0);for(let e of t??[])c.has(e.source)&&c.has(e.target)&&(u.get(e.source)?.push(e.target),d.get(e.source)?.add(e.target),d.get(e.target)?.add(e.source),f.set(e.target,(f.get(e.target)??0)+1));for(let e of u.values())e.sort();let p=a.filter(e=>f.get(e.alias)===0||e.types.includes(`entry_point`)||ws(e)).map(e=>e.alias).sort(),m=new Set;{let e=new Map;for(let t of a)e.set(t.alias,0);function t(t){if(e.get(t)!==0)return;e.set(t,1);let n=[{node:t,childIdx:0}];for(;n.length>0;){let t=n[n.length-1],r=u.get(t.node)??[];if(t.childIdx>=r.length){e.set(t.node,2),n.pop();continue}let i=r[t.childIdx++],a=e.get(i);a===1?m.add(`${t.node}	${i}`):a===0&&(e.set(i,1),n.push({node:i,childIdx:0}))}}for(let e of p)t(e);for(let e of[...c].sort())t(e)}let h=[],g=new Set;for(let e of Array.from(c).sort()){if(g.has(e))continue;let t=[],n=[e];for(g.add(e);n.length>0;){let e=n.pop();t.push(e);for(let t of d.get(e)??[])g.has(t)||(g.add(t),n.push(t))}t.sort();let r=t.map(e=>l.get(e)).filter(e=>!!e);h.push({aliases:t,nodes:r,hasRoot:r.some(ws),hasEnd:r.some(Ts),sortKey:t[0]??``})}h.sort(ec);let _=new Map;h.forEach((e,t)=>{e.aliases.forEach(e=>_.set(e,t))});let v=h.map(()=>[]);for(let e of t){let t=_.get(e.source),n=_.get(e.target);t!==void 0&&t===n&&v[t].push(e)}let y=new Map,b=new Map,x=new Map(r),S=0,C=0;for(let[e,t]of h.entries()){let i=new Set(t.aliases),a=t.nodes.filter(e=>f.get(e.alias)===0||e.types.includes(`entry_point`)||ws(e)).map(e=>e.alias).sort();a.length===0&&t.aliases.length>0&&a.push(t.aliases[0]);let o=new Map,s=[...a];a.forEach(e=>o.set(e,0));let c=0;for(;c<s.length;){let e=s[c++],t=o.get(e)??0;for(let n of u.get(e)??[])i.has(n)&&(m.has(`${e}	${n}`)||(!o.has(n)||o.get(n)<=t)&&(o.set(n,t+1),s.push(n)))}let l=o.size>0?Math.max(...o.values()):0;for(let e of t.aliases)o.has(e)||o.set(e,l+1);let d=new Map;for(let[e,t]of o)d.set(t,Math.max(d.get(t)??oo,r.get(e)??oo));for(let[e,t]of o)x.set(e,d.get(t));let p=xc(o,v[e],m,n,x),h=dc(p),g=C+oo;for(let[e,t]of[...p].sort(([e],[t])=>e-t)){let n=-(t.reduce((e,t)=>e+t.height,0)+Math.max(0,t.length-1)*po)/2,r=S+e,i=h.get(e),a=C+i.x;g=Math.max(g,a+i.width);for(let e of t)e.alias&&(y.set(e.alias,r),b.set(e.alias,{x:a,y:n})),n+=e.height+po}let _=o.size>0?Math.max(...o.values()):0;S+=_+1,C=g+ho}Cc(b,y,t,n,x);let w=0;for(let[e,t]of b)w=Math.max(w,t.y+(n.get(e)??uo));let T=w+(b.size>0?go:0),E=new Map;for(let e of Ss)E.set(e,[]);E.set(`__unknown__`,[]);for(let e of o){let t=s.get(e.alias);E.get(t).push(e.alias)}for(let e of[...Ss,`__unknown__`]){let t=(E.get(e)??[]).slice().sort();if(t.length===0)continue;let r=0,i=t.reduce((e,t)=>Math.max(e,n.get(t)??uo),0);for(let e of t)b.set(e,{x:r,y:T}),r+=(x.get(e)??oo)+mo;T+=i+_o}return{positions:b,levelOf:y,widths:x}}function Ec(e,t){return new Map(e.map(e=>[e.alias,t?oo:bs(e)]))}function el(e,t,n,r){let i=new Map,a=new Map;for(let e of t)i.set(e.source,(i.get(e.source)??0)+1),a.set(e.target,(a.get(e.target)??0)+1);return new Map(e.map(e=>{let t=us(Math.max(i.get(e.alias)??0,a.get(e.alias)??0),n?fo:uo);return[e.alias,n?t:Math.max(t,ys(e,r.get(e.alias)??oo))]}))}function tl(e,t,n={}){let r=e.connections??[],i=n.compactNodes===!0,a=Ec(e.nodes,i),o=el(e.nodes,r,i,a);for(let[e,n]of t)o.has(e)&&Number.isFinite(n)&&n>0&&o.set(e,n);return Tc(e.nodes,r,o,a).positions}function nl(e,t={}){let n=e.connections??[],r=t.supportsConnectionAuthoring===!0,i=t.compactNodes===!0,a=Ec(e.nodes,i),o=el(e.nodes,n,i,a),{positions:s,levelOf:c,widths:l}=Tc(e.nodes,n,o,a),d=new Set;for(let[e,t]of n.entries()){let n=c.get(t.source),r=c.get(t.target);n!==void 0&&r!==void 0&&n>=r&&d.add(e)}let f=new Map,p=new Map;for(let t of e.nodes)f.set(t.alias,[]),p.set(t.alias,[]);for(let[e,t]of n.entries()){let n=lc(t);d.has(e)?(p.get(t.source).push({connIndex:e,peerAlias:t.target,isBack:!0,stableKey:n}),f.get(t.target).push({connIndex:e,peerAlias:t.source,isBack:!0,stableKey:n})):(f.get(t.source).push({connIndex:e,peerAlias:t.target,isBack:!1,stableKey:n}),p.get(t.target).push({connIndex:e,peerAlias:t.source,isBack:!1,stableKey:n}))}let m=e=>s.get(e)?.y??0,h=(e,t)=>m(e.peerAlias)-m(t.peerAlias)||e.peerAlias.localeCompare(t.peerAlias)||e.stableKey.localeCompare(t.stableKey)||e.connIndex-t.connIndex;for(let e of f.values())e.sort(h);for(let e of p.values())e.sort(h);let g=new Map,_=new Map,v=e.nodes.map(e=>{let t=f.get(e.alias)??[],n=p.get(e.alias)??[],a=us(Math.max(t.length,n.length),i?fo:uo),c=Math.max(a,o.get(e.alias)??uo),u=[],d=[],m=0,h=0;for(let e=0;e<t.length;e++){let n=t[e],r=ls(e,t.length);if(n.isBack){let e=cs(h++);d.push({id:e,offset:r}),_.set(n.connIndex,e)}else{let e=as(m++);u.push({id:e,offset:r}),g.set(n.connIndex,e)}}let v=[],y=[],b=0,x=0;for(let e=0;e<n.length;e++){let t=n[e],r=ls(e,n.length);if(t.isBack){let e=ss(x++);y.push({id:e,offset:r}),g.set(t.connIndex,e)}else{let e=os(b++);v.push({id:e,offset:r}),_.set(t.connIndex,e)}}return{id:e.alias,type:e.types[0]??`default`,className:`nokey`,position:s.get(e.alias)??{x:0,y:0},width:l.get(e.alias)??oo,...i?{height:c}:{initialHeight:c},style:{...ya(e.types[0]??`unknown`),minHeight:a},data:{alias:e.alias,nodeType:e.types[0]??`unknown`,properties:e.properties,sourceHandles:u,targetHandles:v,backSourceHandles:y,backTargetHandles:d,supportsConnectionAuthoring:r,compact:i,minHeight:a}}}),y=[];for(let[e,t]of n.entries()){let n=t.relations.map(e=>e.type),r=`${t.source}__${t.target}__${e}`,i=is(n);y.push({id:r,source:t.source,target:t.target,sourceHandle:g.get(e),targetHandle:_.get(e),label:n.join(`, `),type:`bezier`,markerEnd:{type:u.ArrowClosed,width:16,height:16,color:ts},style:{stroke:ts,strokeWidth:2},labelStyle:{fill:i,fontSize:10,fontWeight:700},labelBgStyle:{fill:ns,fillOpacity:.94,stroke:`rgba(15, 23, 42, 0.16)`,strokeWidth:1},labelBgPadding:[5,2],labelBgBorderRadius:6,data:{relationTypes:n}})}return{nodes:v,edges:y}}var H=/^[A-Za-z0-9_-]+$/,rl=`letters, digits, hyphen or underscore`;function il(e){return H.test(e)}function al(e){return(e??``).trim().replace(/[^A-Za-z0-9_-]+/g,`-`).replace(/^-+|-+$/g,``)||`untitled`}function ol(e){return`${e}.json`}var sl=new Set([`nodes`,`connections`]);function cl(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function ll(e){if(!cl(e))return{ok:!1,error:`The file is not a JSON object with a 'nodes' section.`};let t=Object.keys(e).filter(e=>!sl.has(e)).sort();if(t.length>0)return{ok:!1,error:`Unexpected top-level section${t.length>1?`s`:``}: ${t.join(`, `)}. A graph model has only 'nodes' and 'connections'.`};let n=e.nodes;if(!Array.isArray(n))return{ok:!1,error:`The 'nodes' section is mandatory and must be a list.`};if(n.length===0)return{ok:!1,error:`The 'nodes' section is empty - there is nothing to import.`};let r=null;for(let[e,t]of n.entries()){let n=`Node entry ${e+1}`;if(!cl(t))return{ok:!1,error:`${n} is not an object.`};if(typeof t.alias!=`string`||t.alias.trim()===``)return{ok:!1,error:`${n} has no alias.`};let i=t.types;if(!Array.isArray(i)||i.length===0||!i.every(e=>typeof e==`string`))return{ok:!1,error:`${n} ('${t.alias}') has no types.`};if(t.properties!==void 0&&!cl(t.properties))return{ok:!1,error:`${n} ('${t.alias}') has properties that are not an object.`};i.includes(`Root`)&&cl(t.properties)&&typeof t.properties.name==`string`&&(r=t.properties.name)}if(e.connections!==void 0&&!Array.isArray(e.connections))return{ok:!1,error:`The 'connections' section must be a list.`};let i=Array.isArray(e.connections)?e.connections:[];for(let[e,t]of i.entries())if(!cl(t)||typeof t.source!=`string`||typeof t.target!=`string`)return{ok:!1,error:`Connection entry ${e+1} needs a 'source' and a 'target'.`};return{ok:!0,model:e,name:r,nodeCount:n.length,connectionCount:i.length}}function ul(e,t){let n=JSON.parse(JSON.stringify(e)),r=n.nodes.find(e=>Array.isArray(e.types)&&e.types.includes(`Root`));return r&&(r.properties={...r.properties??{},name:t}),`${JSON.stringify(n,null,2)}
`}function dl(){return typeof window<`u`&&typeof window.showSaveFilePicker==`function`}var fl={description:`MiniGraph model (JSON)`,mimeType:`application/json`,extension:`.json`},pl={description:`MiniGraph graph set`,mimeType:`application/octet-stream`,extension:`.pack`},ml={description:`OpenAPI document (YAML)`,mimeType:`application/yaml`,extension:`.yaml`},hl={description:`PNG image`,mimeType:`image/png`,extension:`.png`};function gl(e,t){return bl(e,t,fl)}function _l(e,t){return bl(e,t,ml)}function vl(e,t){return bl(e,t,pl)}async function yl(e){if(typeof e.getFile==`function`&&typeof e.remove==`function`)try{(await e.getFile()).size===0&&await e.remove()}catch{}}async function bl(e,t,n){let r=typeof e==`function`?e:()=>Promise.resolve(e),i=window.showSaveFilePicker;if(typeof i==`function`){let e;try{e=await i.call(window,{suggestedName:t,excludeAcceptAllOption:!0,types:[{description:n.description,accept:{[n.mimeType]:[n.extension]}}]})}catch(e){if(e.name===`AbortError`)return{saved:!1,cancelled:!0};throw e}try{let t=await r(),n=await e.createWritable();try{await n.write(t),await n.close()}catch(e){throw await n.abort().catch(()=>void 0),e}}catch(t){throw await yl(e),t}return{saved:!0,fileName:e.name}}let a=new Blob([await r()],{type:n.mimeType}),o=URL.createObjectURL(a),s=document.createElement(`a`);return s.href=o,s.download=t,s.rel=`noopener`,document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(o),0),{saved:!0,fileName:t}}function xl(e,t){if(e.match(/^[a-z]+:\/\//i))return e;if(e.match(/^\/\//))return window.location.protocol+e;if(e.match(/^[a-z]+:/i))return e;let n=document.implementation.createHTMLDocument(),r=n.createElement(`base`),i=n.createElement(`a`);return n.head.appendChild(r),n.body.appendChild(i),t&&(r.href=t),i.href=e,i.href}var Sl=(()=>{let e=0,t=()=>`0000${(Math.random()*36**4|0).toString(36)}`.slice(-4);return()=>(e+=1,`u${t()}${e}`)})();function Cl(e){let t=[];for(let n=0,r=e.length;n<r;n++)t.push(e[n]);return t}function wl(e,t){let n=(e.ownerDocument.defaultView||window).getComputedStyle(e).getPropertyValue(t);return n?parseFloat(n.replace(`px`,``)):0}function Tl(e,t={}){return{width:t.width||function(e){let t=wl(e,`border-left-width`),n=wl(e,`border-right-width`);return e.clientWidth+t+n}(e),height:t.height||function(e){let t=wl(e,`border-top-width`),n=wl(e,`border-bottom-width`);return e.clientHeight+t+n}(e)}}function El(){let e,t;try{t=process}catch{}let n=t&&t.env?t.env.devicePixelRatio:null;return n&&(e=parseInt(n,10),Number.isNaN(e)&&(e=1)),e||window.devicePixelRatio||1}var eu=16384;function tu(e){(e.width>eu||e.height>eu)&&(e.width>eu&&e.height>eu?e.width>e.height?(e.height*=eu/e.width,e.width=eu):(e.width*=eu/e.height,e.height=eu):e.width>eu?(e.height*=eu/e.width,e.width=eu):(e.width*=eu/e.height,e.height=eu))}function nu(e,t={}){return e.toBlob?new Promise(n=>{e.toBlob(n,t.type?t.type:`image/png`,t.quality?t.quality:1)}):new Promise(n=>{let r=window.atob(e.toDataURL(t.type?t.type:void 0,t.quality?t.quality:void 0).split(`,`)[1]),i=r.length,a=new Uint8Array(i);for(let e=0;e<i;e+=1)a[e]=r.charCodeAt(e);n(new Blob([a],{type:t.type?t.type:`image/png`}))})}function ru(e){return new Promise((t,n)=>{let r=new Image;r.decode=()=>t(r),r.onload=()=>t(r),r.onerror=n,r.crossOrigin=`anonymous`,r.decoding=`async`,r.src=e})}async function iu(e){return Promise.resolve().then(()=>new XMLSerializer().serializeToString(e)).then(encodeURIComponent).then(e=>`data:image/svg+xml;charset=utf-8,${e}`)}async function au(e,t,n){let r=`http://www.w3.org/2000/svg`,i=document.createElementNS(r,`svg`),a=document.createElementNS(r,`foreignObject`);return i.setAttribute(`width`,`${t}`),i.setAttribute(`height`,`${n}`),i.setAttribute(`viewBox`,`0 0 ${t} ${n}`),a.setAttribute(`width`,`100%`),a.setAttribute(`height`,`100%`),a.setAttribute(`x`,`0`),a.setAttribute(`y`,`0`),a.setAttribute(`externalResourcesRequired`,`true`),i.appendChild(a),a.appendChild(e),iu(i)}var ou=(e,t)=>{if(e instanceof t)return!0;let n=Object.getPrototypeOf(e);return n===null?!1:n.constructor.name===t.name||ou(n,t)};function su(e,t,n){let r=`.${e}:${t}`,i=n.cssText?function(e){let t=e.getPropertyValue(`content`);return`${e.cssText} content: '${t.replace(/'|"/g,``)}';`}(n):function(e){return Cl(e).map(t=>`${t}: ${e.getPropertyValue(t)}${e.getPropertyPriority(t)?` !important`:``};`).join(` `)}(n);return document.createTextNode(`${r}{${i}}`)}function cu(e,t,n){let r=window.getComputedStyle(e,n),i=r.getPropertyValue(`content`);if(i===``||i===`none`)return;let a=Sl();try{t.className=`${t.className} ${a}`}catch{return}let o=document.createElement(`style`);o.appendChild(su(a,n,r)),t.appendChild(o)}var lu=`application/font-woff`,uu=`image/jpeg`,du={woff:lu,woff2:lu,ttf:`application/font-truetype`,eot:`application/vnd.ms-fontobject`,png:`image/png`,jpg:uu,jpeg:uu,gif:`image/gif`,tiff:`image/tiff`,svg:`image/svg+xml`,webp:`image/webp`};function fu(e){return du[function(e){let t=/\.([^./]*?)$/g.exec(e);return t?t[1]:``}(e).toLowerCase()]||``}function pu(e){return e.split(/,/)[1]}function mu(e){return e.search(/^(data:)/)!==-1}function hu(e,t){return`data:${t};base64,${e}`}async function gu(e,t,n){let r=await fetch(e,t);if(r.status===404)throw Error(`Resource "${r.url}" not found`);let i=await r.blob();return new Promise((e,t)=>{let a=new FileReader;a.onerror=t,a.onloadend=()=>{try{e(n({res:r,result:a.result}))}catch(e){t(e)}},a.readAsDataURL(i)})}var _u={};async function vu(e,t,n){let r=function(e,t,n){let r=e.replace(/\?.*/,``);return n&&(r=e),/ttf|otf|eot|woff2?/i.test(r)&&(r=r.replace(/.*\//,``)),t?`[${t}]${r}`:r}(e,t,n.includeQueryParams),i;if(_u[r]!=null)return _u[r];n.cacheBust&&(e+=(/\?/.test(e)?`&`:`?`)+new Date().getTime());try{i=hu(await gu(e,n.fetchRequestInit,({res:e,result:n})=>(t||=e.headers.get(`Content-Type`)||``,pu(n))),t)}catch(t){i=n.imagePlaceholder||``;let r=`Failed to fetch resource: ${e}`;t&&(r=typeof t==`string`?t:t.message),r&&console.warn(r)}return _u[r]=i,i}async function yu(e){let t=e.toDataURL();return t===`data:,`?e.cloneNode(!1):ru(t)}async function bu(e,t){if(e.currentSrc){let t=document.createElement(`canvas`),n=t.getContext(`2d`);return t.width=e.clientWidth,t.height=e.clientHeight,n?.drawImage(e,0,0,t.width,t.height),ru(t.toDataURL())}let n=e.poster;return ru(await vu(n,fu(n),t))}async function xu(e){try{if(e?.contentDocument?.body)return await td(e.contentDocument.body,{},!0)}catch{}return e.cloneNode(!1)}async function Su(e,t){return ou(e,HTMLCanvasElement)?yu(e):ou(e,HTMLVideoElement)?bu(e,t):ou(e,HTMLIFrameElement)?xu(e):e.cloneNode(!1)}var Cu=e=>e.tagName!=null&&e.tagName.toUpperCase()===`SLOT`;async function wu(e,t,n){let r=[];return(r=Cu(e)&&e.assignedNodes?Cl(e.assignedNodes()):ou(e,HTMLIFrameElement)&&e.contentDocument?.body?Cl(e.contentDocument.body.childNodes):Cl((e.shadowRoot??e).childNodes)).length===0||ou(e,HTMLVideoElement)||await r.reduce((e,r)=>e.then(()=>td(r,n)).then(e=>{e&&t.appendChild(e)}),Promise.resolve()),t}function Tu(e,t){let n=t.style;if(!n)return;let r=window.getComputedStyle(e);r.cssText?(n.cssText=r.cssText,n.transformOrigin=r.transformOrigin):Cl(r).forEach(i=>{let a=r.getPropertyValue(i);i===`font-size`&&a.endsWith(`px`)&&(a=`${Math.floor(parseFloat(a.substring(0,a.length-2)))-.1}px`),ou(e,HTMLIFrameElement)&&i===`display`&&a===`inline`&&(a=`block`),i===`d`&&t.getAttribute(`d`)&&(a=`path(${t.getAttribute(`d`)})`),n.setProperty(i,a,r.getPropertyPriority(i))})}function Eu(e,t){if(ou(e,HTMLSelectElement)){let n=Array.from(t.children).find(t=>e.value===t.getAttribute(`value`));n&&n.setAttribute(`selected`,``)}}async function ed(e,t){let n=e.querySelectorAll?e.querySelectorAll(`use`):[];if(n.length===0)return e;let r={};for(let i=0;i<n.length;i++){let a=n[i].getAttribute(`xlink:href`);if(a){let n=e.querySelector(a),i=document.querySelector(a);!n&&i&&!r[a]&&(r[a]=await td(i,t,!0))}}let i=Object.values(r);if(i.length){let t=`http://www.w3.org/1999/xhtml`,n=document.createElementNS(t,`svg`);n.setAttribute(`xmlns`,t),n.style.position=`absolute`,n.style.width=`0`,n.style.height=`0`,n.style.overflow=`hidden`,n.style.display=`none`;let r=document.createElementNS(t,`defs`);n.appendChild(r);for(let e=0;e<i.length;e++)r.appendChild(i[e]);e.appendChild(n)}return e}async function td(e,t,n){return!n&&t.filter&&!t.filter(e)?null:Promise.resolve(e).then(e=>Su(e,t)).then(n=>wu(e,n,t)).then(t=>function(e,t){return ou(t,Element)&&(Tu(e,t),function(e,t){cu(e,t,`:before`),cu(e,t,`:after`)}(e,t),function(e,t){ou(e,HTMLTextAreaElement)&&(t.innerHTML=e.value),ou(e,HTMLInputElement)&&t.setAttribute(`value`,e.value)}(e,t),Eu(e,t)),t}(e,t)).then(e=>ed(e,t))}var nd=/url\((['"]?)([^'"]+?)\1\)/g,rd=/url\([^)]+\)\s*format\((["']?)([^"']+)\1\)/g,id=/src:\s*(?:url\([^)]+\)\s*format\([^)]+\)[,;]\s*)+/g;function ad(e){let t=e.replace(/([.*+?^${}()|\[\]\/\\])/g,`\\$1`);return RegExp(`(url\\(['"]?)(${t})(['"]?\\))`,`g`)}async function od(e,t,n,r,i){try{let a=n?xl(t,n):t,o=fu(t),s;return s=i?hu(await i(a),o):await vu(a,o,r),e.replace(ad(t),`$1${s}$3`)}catch{}return e}function sd(e,{preferredFontFormat:t}){return t?e.replace(id,e=>{for(;;){let[n,,r]=rd.exec(e)||[];if(!r)return``;if(r===t)return`src: ${n};`}}):e}function cd(e){return e.search(nd)!==-1}async function ld(e,t,n){if(!cd(e))return e;let r=sd(e,n);return function(e){let t=[];return e.replace(nd,(e,n,r)=>(t.push(r),e)),t.filter(e=>!mu(e))}(r).reduce((e,r)=>e.then(e=>od(e,r,t,n)),Promise.resolve(r))}async function ud(e,t,n){let r=t.style?.getPropertyValue(e);if(r){let i=await ld(r,null,n);return t.style.setProperty(e,i,t.style.getPropertyPriority(e)),!0}return!1}async function dd(e,t){await ud(`background`,e,t)||await ud(`background-image`,e,t),await ud(`mask`,e,t)||await ud(`mask-image`,e,t)}async function fd(e,t){let n=ou(e,HTMLImageElement);if((!n||mu(e.src))&&(!ou(e,SVGImageElement)||mu(e.href.baseVal)))return;let r=n?e.src:e.href.baseVal,i=await vu(r,fu(r),t);await new Promise((t,r)=>{e.onload=t,e.onerror=r;let a=e;a.decode&&=t,a.loading===`lazy`&&(a.loading=`eager`),n?(e.srcset=``,e.src=i):e.href.baseVal=i})}async function pd(e,t){let n=Cl(e.childNodes).map(e=>md(e,t));await Promise.all(n).then(()=>e)}async function md(e,t){ou(e,Element)&&(await dd(e,t),await fd(e,t),await pd(e,t))}function hd(e,t){let{style:n}=e;t.backgroundColor&&(n.backgroundColor=t.backgroundColor),t.width&&(n.width=`${t.width}px`),t.height&&(n.height=`${t.height}px`);let r=t.style;return r!=null&&Object.keys(r).forEach(e=>{n[e]=r[e]}),e}var gd={};async function _d(e){let t=gd[e];return t??(t={url:e,cssText:await(await fetch(e)).text()},gd[e]=t),t}async function vd(e,t){let n=e.cssText,r=/url\(["']?([^"')]+)["']?\)/g,i=(n.match(/url\([^)]+\)/g)||[]).map(async i=>{let a=i.replace(r,`$1`);return a.startsWith(`https://`)||(a=new URL(a,e.url).href),gu(a,t.fetchRequestInit,({result:e})=>(n=n.replace(i,`url(${e})`),[i,e]))});return Promise.all(i).then(()=>n)}function yd(e){if(e==null)return[];let t=[],n=e.replace(/(\/\*[\s\S]*?\*\/)/gi,``),r=RegExp(`((@.*?keyframes [\\s\\S]*?){([\\s\\S]*?}\\s*?)})`,`gi`);for(;;){let e=r.exec(n);if(e===null)break;t.push(e[0])}n=n.replace(r,``);let i=/@import[\s\S]*?url\([^)]*\)[\s\S]*?;/gi,a=RegExp(`((\\s*?(?:\\/\\*[\\s\\S]*?\\*\\/)?\\s*?@media[\\s\\S]*?){([\\s\\S]*?)}\\s*?})|(([\\s\\S]*?){([\\s\\S]*?)})`,`gi`);for(;;){let e=i.exec(n);if(e===null){if((e=a.exec(n))===null)break;i.lastIndex=a.lastIndex}else a.lastIndex=i.lastIndex;t.push(e[0])}return t}async function bd(e,t){let n=[],r=[];return e.forEach(n=>{if(`cssRules`in n)try{Cl(n.cssRules||[]).forEach((e,i)=>{if(e.type===CSSRule.IMPORT_RULE){let a=i+1,o=_d(e.href).then(e=>vd(e,t)).then(e=>yd(e).forEach(e=>{try{n.insertRule(e,e.startsWith(`@import`)?a+=1:n.cssRules.length)}catch(t){console.error(`Error inserting rule from remote css`,{rule:e,error:t})}})).catch(e=>{console.error(`Error loading remote css`,e.toString())});r.push(o)}})}catch(i){let a=e.find(e=>e.href==null)||document.styleSheets[0];n.href!=null&&r.push(_d(n.href).then(e=>vd(e,t)).then(e=>yd(e).forEach(e=>{a.insertRule(e,n.cssRules.length)})).catch(e=>{console.error(`Error loading remote stylesheet`,e)})),console.error(`Error inlining remote css file`,i)}}),Promise.all(r).then(()=>(e.forEach(e=>{if(`cssRules`in e)try{Cl(e.cssRules||[]).forEach(e=>{n.push(e)})}catch(t){console.error(`Error while reading CSS rules from ${e.href}`,t)}}),n))}async function xd(e,t){if(e.ownerDocument==null)throw Error(`Provided element is not within a Document`);return(await bd(Cl(e.ownerDocument.styleSheets),t)).filter(e=>e.type===CSSRule.FONT_FACE_RULE).filter(e=>cd(e.style.getPropertyValue(`src`)))}async function Sd(e,t){let n=await xd(e,t);return(await Promise.all(n.map(e=>{let n=e.parentStyleSheet?e.parentStyleSheet.href:null;return ld(e.cssText,n,t)}))).join(`
`)}async function Cd(e,t){let n=t.fontEmbedCSS==null?t.skipFonts?null:await Sd(e,t):t.fontEmbedCSS;if(n){let t=document.createElement(`style`),r=document.createTextNode(n);t.appendChild(r),e.firstChild?e.insertBefore(t,e.firstChild):e.appendChild(t)}}async function wd(e,t={}){let{width:n,height:r}=Tl(e,t),i=await td(e,t,!0);return await Cd(i,t),await md(i,t),hd(i,t),await au(i,n,r)}async function Td(e,t={}){let{width:n,height:r}=Tl(e,t),i=await ru(await wd(e,t)),a=document.createElement(`canvas`),o=a.getContext(`2d`),s=t.pixelRatio||El(),c=t.canvasWidth||n,l=t.canvasHeight||r;return a.width=c*s,a.height=l*s,t.skipAutoScale||tu(a),a.style.width=`${c}`,a.style.height=`${l}`,t.backgroundColor&&(o.fillStyle=t.backgroundColor,o.fillRect(0,0,a.width,a.height)),o.drawImage(i,0,0,a.width,a.height),a}async function Ed(e,t={}){return await nu(await Td(e,t))}var ef=`#ffffff`,tf=[`react-flow__handle`,`react-flow__resize-control`,`react-flow__nodesselection`];function nf(e){if(e.length===0)return null;let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let a of e)t=Math.min(t,a.x),n=Math.min(n,a.y),r=Math.max(r,a.x+a.width),i=Math.max(i,a.y+a.height);return{x:t,y:n,width:r-t,height:i-n}}function rf(e,t=40){return{width:Math.ceil(e.width+2*t),height:Math.ceil(e.height+2*t),transform:`translate(${t-e.x}px, ${t-e.y}px) scale(1)`}}function af(e){let t=e.classList;return!t||!tf.some(e=>t.contains(e))}function of(e){let t=[];for(let n of Array.from(e.querySelectorAll(`.react-flow__edge`))){let e=n;if(typeof e.getBBox!=`function`)continue;let r=e.getBBox();(r.width>0||r.height>0)&&t.push({x:r.x,y:r.y,width:r.width,height:r.height})}return t}function sf(e){return e===``||e===`transparent`||/^rgba\(.*,\s*0\)$/.test(e)}function cf(e){for(let t=e;t;t=t.parentElement){let e=getComputedStyle(t).backgroundColor;if(!sf(e))return e}return ef}async function U(e,t,n){let r=rf(t),i=await Ed(e,{backgroundColor:n,width:r.width,height:r.height,pixelRatio:2,style:{width:`${r.width}px`,height:`${r.height}px`,transform:r.transform},filter:af});if(!i)throw Error(`The browser could not draw the image.`);return i}var lf=`application/x-minigraph-clipboard-item`;function uf(e){return e.includes(lf)}function df(e,t){return(e.connections??[]).filter(e=>e.source!==e.target&&(e.source===t||e.target===t))}var ff={viewBox:`0 0 16 16`,width:16,height:16,fill:`none`,stroke:`currentColor`,strokeWidth:1.5,strokeLinecap:`round`,strokeLinejoin:`round`,focusable:`false`};function pf(e){return B.jsxs(`svg`,{...ff,...e,children:[B.jsx(`path`,{d:`M8 1.75 13.25 4.75v6.5L8 14.25l-5.25-3v-6.5L8 1.75Z`}),B.jsx(`path`,{d:`m2.95 4.9 5.05 2.9 5.05-2.9M8 7.8v6.15`})]})}function mf(e){return B.jsx(`svg`,{...ff,...e,children:B.jsx(`path`,{d:`m5.25 3 6.5 5-6.5 5V3Z`})})}function hf(e){return B.jsxs(`svg`,{...ff,...e,children:[B.jsx(`rect`,{x:`5`,y:`2`,width:`8.5`,height:`9`,rx:`1.25`}),B.jsx(`path`,{d:`M10.75 14h-7A1.25 1.25 0 0 1 2.5 12.75V6A1.25 1.25 0 0 1 3.75 4.75H5`})]})}function gf(e){return B.jsxs(`svg`,{...ff,...e,children:[B.jsx(`path`,{d:`M8 10.5V2.75M4.75 6 8 2.75 11.25 6`}),B.jsx(`path`,{d:`M2.75 10.75v1.5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-1.5`})]})}function _f(e){return B.jsxs(`svg`,{...ff,...e,children:[B.jsx(`path`,{d:`M8 2.75v7.75M4.75 7.25 8 10.5l3.25-3.25`}),B.jsx(`path`,{d:`M2.75 10.75v1.5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-1.5`})]})}function vf(e){return B.jsxs(`svg`,{...ff,...e,children:[B.jsx(`path`,{d:`M2.75 8h7M7 5.25 9.75 8 7 10.75`}),B.jsx(`path`,{d:`M8.75 2.75h3.5a1 1 0 0 1 1 1v8.5a1 1 0 0 1-1 1h-3.5`})]})}function yf(e){return B.jsxs(`svg`,{...ff,...e,children:[B.jsx(`rect`,{x:`2.25`,y:`2.75`,width:`11.5`,height:`10.5`,rx:`1.25`}),B.jsx(`circle`,{cx:`5.75`,cy:`6.25`,r:`1.25`}),B.jsx(`path`,{d:`m2.75 12 3.75-3.75 2.5 2.5 1.75-1.75 2.5 2.5`})]})}var bf={toolbar:`_toolbar_stok4_2`,nameGroup:`_nameGroup_stok4_17`,graphName:`_graphName_stok4_24`,stats:`_stats_stok4_33`,toolbarActions:`_toolbarActions_stok4_53`,runControls:`_runControls_stok4_59`,tooltipAnchor:`_tooltipAnchor_stok4_65`,actionTooltip:`_actionTooltip_stok4_76`,toolbarButton:`_toolbarButton_stok4_116`,toolbarIconButton:`_toolbarIconButton_stok4_134`,toolbarIcon:`_toolbarIcon_stok4_134`};function xf({graphData:e,graphName:t,onCopySuccess:n,onCopyError:r,extraActions:i,onImport:a,importDisabledReason:o=null,onDownload:s,onExportImage:c,exportingImage:l=!1}){let u=P.useCallback(()=>{e&&navigator.clipboard.writeText(JSON.stringify(e,null,2)).then(()=>n?.()).catch(()=>r?.())},[e,n,r]),d=al(t),f=e?.nodes.length??0,p=(e?.connections??[]).length;return B.jsxs(`div`,{className:bf.toolbar,children:[B.jsxs(`div`,{className:bf.nameGroup,children:[B.jsx(`span`,{className:bf.graphName,children:t??`Untitled`}),B.jsxs(`span`,{className:bf.stats,children:[f,` node`,f===1?``:`s`,` · `,p,` connection`,p===1?``:`s`]})]}),B.jsxs(`div`,{className:bf.toolbarActions,children:[i,a&&B.jsx(`button`,{type:`button`,className:`${bf.toolbarButton} ${bf.toolbarIconButton}`,onClick:a,disabled:o!==null,title:o??`Import a graph model from a JSON file (replaces the current draft)`,"aria-label":`Import graph model from a JSON file`,children:B.jsx(vf,{className:bf.toolbarIcon,"aria-hidden":`true`,focusable:`false`})}),s&&B.jsx(`button`,{type:`button`,className:`${bf.toolbarButton} ${bf.toolbarIconButton}`,onClick:s,disabled:!e,title:e?`Download the graph as ${ol(d)}`:`No graph to download`,"aria-label":`Download graph as a JSON file`,children:B.jsx(_f,{className:bf.toolbarIcon,"aria-hidden":`true`,focusable:`false`})}),c&&B.jsx(`button`,{type:`button`,className:`${bf.toolbarButton} ${bf.toolbarIconButton}`,onClick:c,disabled:!e||l,title:l?`Exporting the graph image…`:e?`Export the whole graph as ${d}.png`:`No graph to export`,"aria-label":`Export graph as a PNG image`,children:B.jsx(yf,{className:bf.toolbarIcon,"aria-hidden":`true`,focusable:`false`})}),B.jsx(`button`,{type:`button`,className:`${bf.toolbarButton} ${bf.toolbarIconButton}`,onClick:u,title:`Copy raw graph JSON to clipboard`,"aria-label":`Copy raw graph JSON to clipboard`,children:B.jsx(hf,{className:bf.toolbarIcon,"aria-hidden":`true`,focusable:`false`})})]})]})}var Sf=new Set([`instantiating`,`outcome-uncertain`]);function Cf(e){switch(e){case`instantiating`:return`Instantiating…`;case`outcome-uncertain`:return`Waiting…`;default:return`Instantiate`}}function wf(e){switch(e){case`instantiating`:return`Graph is being instantiated`;case`outcome-uncertain`:return`Waiting for the backend graph outcome`;default:return`Instantiate graph`}}function Tf(e){switch(e){case`instantiating`:return`Graph is being instantiated`;case`running`:return`Graph is running`;case`outcome-uncertain`:return`Waiting for the backend graph outcome`;default:return``}}function Ef(e,t){return t?`${e} ${/[.!?]$/.test(t)?t:`${t}.`}`:e}function ep(e,t){let n=[];return e.length>0&&n.push(`${e.length} input.body ${e.length===1?`path`:`paths`}`),t.length>0&&n.push(`${t.length} input ${t.length===1?`header`:`headers`}`),n.length===0?`This graph reads neither input.body nor input.header, so uploading is optional`:`This graph reads ${n.join(` and `)}`}function tp({id:e,text:t,keyboardFallback:n,children:r}){let[i,a]=P.useState(!1),[o,s]=P.useState(!1);return B.jsxs(`span`,{className:bf.tooltipAnchor,onMouseEnter:()=>a(!0),onMouseLeave:()=>a(!1),onFocusCapture:()=>s(!0),onBlurCapture:e=>{e.currentTarget.contains(e.relatedTarget)||s(!1)},tabIndex:n?0:void 0,"aria-describedby":n?e:void 0,children:[r,B.jsx(`span`,{id:e,className:bf.actionTooltip,role:`tooltip`,"data-state":i||o?`open`:`closed`,children:t})]})}function np({phase:e,canInstantiate:t,canUpload:n,canRun:r,disabledReason:i,inputBodyPaths:a=[],inputHeaderNames:o=[],onInstantiate:s,onUpload:c,onRun:l}){let u=P.useId(),d=`${u}-instantiate`,f=`${u}-upload`,p=`${u}-run`,m=Sf.has(e),h=Tf(e),g=i||h||(e===`ready`?`Instantiating again starts from a fresh instance`:``),_=i||h||(n?ep(a,o):`Instantiate the graph first`),v=i||h||(r?``:`Instantiate the graph first`),y=Ef(`Create a runnable instance of the current graph.`,g),b=Ef(`Upload a JSON payload as the mock input.body of the instance, optional mock headers as its input.header and optional mock model variables. Only you see the form.`,_),x=Ef(`Run the instantiated graph, with the uploaded mock input if any.`,v);return B.jsxs(`div`,{className:bf.runControls,role:`group`,"aria-label":`Graph run controls`,children:[B.jsx(tp,{id:d,text:y,keyboardFallback:!t,children:B.jsxs(`button`,{type:`button`,className:bf.toolbarButton,onClick:s,disabled:!t,"aria-label":wf(e),"aria-describedby":d,"aria-busy":m,children:[B.jsx(pf,{className:bf.toolbarIcon,"aria-hidden":`true`,focusable:`false`}),B.jsx(`span`,{children:Cf(e)})]})}),B.jsx(tp,{id:f,text:b,keyboardFallback:!n,children:B.jsxs(`button`,{type:`button`,className:bf.toolbarButton,onClick:c,disabled:!n,"aria-label":`Upload mock input`,"aria-describedby":f,children:[B.jsx(gf,{className:bf.toolbarIcon,"aria-hidden":`true`,focusable:`false`}),B.jsx(`span`,{children:`Upload`})]})}),B.jsx(tp,{id:p,text:x,keyboardFallback:!r,children:B.jsxs(`button`,{type:`button`,className:bf.toolbarButton,onClick:l,disabled:!r,"aria-label":e===`ready`?`Run instantiated graph`:e===`running`?`Graph is running`:`Run graph`,"aria-describedby":p,"aria-busy":e===`running`,children:[B.jsx(mf,{className:bf.toolbarIcon,"aria-hidden":`true`,focusable:`false`}),B.jsx(`span`,{children:e===`running`?`Running…`:`Run`})]})})]})}var rp={menu:`_menu_13qxg_1`,menuItem:`_menuItem_13qxg_12`};function ip({open:e,x:t,y:n,canCreateNode:r,onCreateNode:i,onClose:a}){let o=P.useRef(null),s=P.useRef(null);return P.useEffect(()=>{if(!e)return;s.current?.focus();let t=e=>{o.current&&!o.current.contains(e.target)&&a()},n=e=>{e.key===`Escape`&&(e.preventDefault(),a())};return document.addEventListener(`pointerdown`,t),document.addEventListener(`keydown`,n),()=>{document.removeEventListener(`pointerdown`,t),document.removeEventListener(`keydown`,n)}},[e,a]),e?B.jsx(`div`,{ref:o,className:rp.menu,style:{left:t,top:n},role:`menu`,"aria-label":`Graph actions`,children:B.jsx(`button`,{ref:s,role:`menuitem`,type:`button`,className:rp.menuItem,disabled:!r,onClick:()=>{r&&(i(),a())},children:`Create Node`})}):null}var ap={menu:`_menu_1trgd_1`,menuItem:`_menuItem_1trgd_12`,dangerItem:`_dangerItem_1trgd_38`,confirmation:`_confirmation_1trgd_51`,confirmationText:`_confirmationText_1trgd_57`,confirmationActions:`_confirmationActions_1trgd_65`},op=8;function sp(e){let{open:t,x:n,y:r,onClose:i}=e,[a,o]=P.useState(!1),[s,c]=P.useState({left:n,top:r}),l=P.useRef(null),u=P.useRef(null),d=P.useRef(null),f=e.mode===`multi-node`?e.selectedCount:null,p=f!==null&&f>1,m=e.mode===`multi-node`?p&&e.canClipSelectedNodes:e.canClipNode,h=e.mode===`single-node`&&e.canConnectNode,g=e.mode===`single-node`&&e.canEditNode,_=e.mode===`multi-node`?p&&e.canDeleteSelectedNodes:e.canDeleteNode,v=m||h||g||_,y=p?`${f} selected nodes`:e.mode===`single-node`?e.nodeAlias:``;return P.useLayoutEffect(()=>{t&&o(!1)},[t,y,n,r]),P.useLayoutEffect(()=>{if(!t)return;let e=l.current;if(!e){c({left:n,top:r});return}let i=e.getBoundingClientRect(),a=Math.max(op,window.innerWidth-i.width-op),o=Math.max(op,window.innerHeight-i.height-op);c({left:Math.min(Math.max(n,op),a),top:Math.min(Math.max(r,op),o)})},[m,_,g,a,t,y,n,r]),P.useEffect(()=>{t?a?d.current?.focus():u.current?.focus():o(!1)},[a,t]),P.useEffect(()=>{if(!t)return;let e=e=>{l.current&&!l.current.contains(e.target)&&i()},n=e=>{e.key===`Escape`&&(e.preventDefault(),i())},r=()=>i();return document.addEventListener(`pointerdown`,e),document.addEventListener(`keydown`,n),window.addEventListener(`scroll`,r,!0),window.addEventListener(`resize`,r),()=>{document.removeEventListener(`pointerdown`,e),document.removeEventListener(`keydown`,n),window.removeEventListener(`scroll`,r,!0),window.removeEventListener(`resize`,r)}},[i,t]),!t||!v?null:B.jsx(`div`,{ref:l,className:ap.menu,style:{left:s.left,top:s.top},role:`menu`,"aria-label":p?`Actions for ${f} selected nodes`:`Node actions for ${y}`,children:a?B.jsxs(`div`,{className:ap.confirmation,role:`group`,"aria-label":`Confirm delete ${y}`,children:[B.jsx(`div`,{className:ap.confirmationText,children:p?`Delete ${f} selected nodes?`:`Delete "${y}"?`}),B.jsxs(`div`,{className:ap.confirmationActions,children:[B.jsx(`button`,{ref:d,type:`button`,className:`${ap.menuItem} ${ap.dangerItem}`,onClick:()=>{e.mode===`multi-node`?e.onDeleteSelectedNodes():e.onDeleteNode(),i()},children:`Delete`}),B.jsx(`button`,{type:`button`,className:ap.menuItem,onClick:()=>o(!1),children:`Cancel`})]})]}):B.jsxs(B.Fragment,{children:[m&&B.jsx(`button`,{ref:u,role:`menuitem`,type:`button`,className:ap.menuItem,onClick:()=>{e.mode===`multi-node`?e.onClipSelectedNodes():e.onClipNode(),i()},children:p?`Clip ${f} selected nodes to Workspace`:`Clip to Workspace`}),h&&e.mode===`single-node`&&B.jsx(`button`,{ref:m?void 0:u,role:`menuitem`,type:`button`,className:ap.menuItem,onClick:()=>{e.onConnectNode(),i()},children:`Connect to…`}),g&&e.mode===`single-node`&&B.jsx(`button`,{ref:m||h?void 0:u,role:`menuitem`,type:`button`,className:ap.menuItem,onClick:()=>{e.onEditNode(),i()},children:`Edit Node`}),_&&B.jsx(`button`,{ref:!m&&!h&&!g?u:void 0,role:`menuitem`,type:`button`,className:`${ap.menuItem} ${ap.dangerItem}`,onClick:()=>o(!0),children:p?`Delete ${f} selected nodes`:`Delete Node`})]})})}var cp=8;function lp({open:e,x:t,y:n,sourceAlias:r,targetAlias:i,relations:a,onDeleteRelation:o,onClose:s}){let[c,l]=P.useState({left:t,top:n}),u=P.useRef(null),d=P.useRef(null);return P.useLayoutEffect(()=>{if(!e)return;let r=u.current;if(!r){l({left:t,top:n});return}let i=r.getBoundingClientRect(),a=Math.max(cp,window.innerWidth-i.width-cp),o=Math.max(cp,window.innerHeight-i.height-cp);l({left:Math.min(Math.max(t,cp),a),top:Math.min(Math.max(n,cp),o)})},[e,a,t,n]),P.useEffect(()=>{e&&d.current?.focus()},[e]),P.useEffect(()=>{if(!e)return;let t=e=>{u.current&&!u.current.contains(e.target)&&s()},n=e=>{e.key===`Escape`&&(e.preventDefault(),s())},r=()=>s();return document.addEventListener(`pointerdown`,t),document.addEventListener(`keydown`,n),window.addEventListener(`scroll`,r,!0),window.addEventListener(`resize`,r),()=>{document.removeEventListener(`pointerdown`,t),document.removeEventListener(`keydown`,n),window.removeEventListener(`scroll`,r,!0),window.removeEventListener(`resize`,r)}},[s,e]),!e||a.length===0?null:B.jsxs(`div`,{ref:u,className:ap.menu,style:{left:c.left,top:c.top},role:`menu`,"aria-label":`Connection actions for ${r} → ${i}`,children:[a.map((e,t)=>B.jsxs(`button`,{ref:t===0?d:void 0,role:`menuitem`,type:`button`,className:`${ap.menuItem} ${ap.dangerItem}`,onClick:()=>{o(e),s()},children:[`Delete '`,e,`'`]},`${e}-${t}`)),a.length>1&&B.jsxs(`button`,{role:`menuitem`,type:`button`,className:`${ap.menuItem} ${ap.dangerItem}`,onClick:()=>{o(void 0),s()},children:[`Delete all (`,a.length,`)`]})]})}var up={island:`_island_had6p_6`,islandDragging:`_islandDragging_had6p_18`,islandGrip:`_islandGrip_had6p_22`,islandGripDots:`_islandGripDots_had6p_46`,islandGripLabel:`_islandGripLabel_had6p_51`,minimap:`_minimap_had6p_55`,controls:`_controls_had6p_59`,toggleButton:`_toggleButton_had6p_63`,toggleIcon:`_toggleIcon_had6p_68`},dp={Root:`#15803d`,End:`#dc2626`,Fetcher:`#2563eb`,mapper:`#ea580c`,Math:`#a16207`,JavaScript:`#7e22ce`,Provider:`#be185d`,Dictionary:`#0e7490`,Join:`#65a30d`,Extension:`#4338ca`,Island:`#475569`,Decision:`#b45309`},fp={left:50,bottom:15},pp=8,mp=`graph-minimap-position`;function hp(e){return dp[e.type??``]??`#6c7086`}function gp(e,t,n){if(t.clientWidth<=0||t.clientHeight<=0||n.offsetWidth<=0||n.offsetHeight<=0)return e;let r=Math.max(t.clientWidth-n.offsetWidth-pp,pp),i=Math.max(t.clientHeight-n.offsetHeight-pp,pp);return{left:Math.min(Math.max(e.left,pp),r),bottom:Math.min(Math.max(e.bottom,pp),i)}}function _p({open:e,onOpenChange:t,hotkeyEnabled:n,children:r}){let i=e?`Hide minimap`:`Show minimap`,a=P.useCallback(()=>{t(!e)},[t,e]);P.useEffect(()=>{if(!n)return;let e=e=>{var t;e.defaultPrevented||e.repeat||!e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.code!==`KeyM`||(t=e.target)instanceof Element&&t.closest(`input, textarea, select, [contenteditable]:not([contenteditable="false"])`)!==null||(e.preventDefault(),a())};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[n,a]);let[o,s]=le(mp,fp),c=P.useRef(null),[l,u]=P.useState(null),d=P.useCallback(e=>{(e.pointerType!==`mouse`||e.button===0)&&(e.preventDefault(),u({pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,origin:o}))},[o]);return P.useEffect(()=>{if(l===null)return;let e=e=>{if(e.pointerId!==l.pointerId)return;let t=c.current,n=t?.offsetParent instanceof HTMLElement?t.offsetParent:null,r={left:l.origin.left+(e.clientX-l.startX),bottom:l.origin.bottom-(e.clientY-l.startY)};s(t&&n?gp(r,n,t):r)},t=e=>{e.pointerId===l.pointerId&&u(null)};return window.addEventListener(`pointermove`,e),window.addEventListener(`pointerup`,t),window.addEventListener(`pointercancel`,t),()=>{window.removeEventListener(`pointermove`,e),window.removeEventListener(`pointerup`,t),window.removeEventListener(`pointercancel`,t)}},[l,s]),P.useEffect(()=>{if(!e)return;let t=c.current,n=t?.offsetParent instanceof HTMLElement?t.offsetParent:null;if(!t||!n)return;let r=()=>{s(e=>{let r=gp(e,n,t);return r.left===e.left&&r.bottom===e.bottom?e:r})};if(r(),typeof ResizeObserver>`u`)return;let i=new ResizeObserver(r);return i.observe(n),()=>i.disconnect()},[e,s]),B.jsxs(B.Fragment,{children:[e&&B.jsxs(`div`,{ref:c,className:l===null?up.island:`${up.island} ${up.islandDragging}`,style:{left:o.left,bottom:o.bottom},role:`group`,"aria-label":`Graph minimap`,children:[B.jsxs(`div`,{className:up.islandGrip,role:`button`,"aria-label":`Move minimap`,title:`Drag to move the minimap`,onPointerDown:d,children:[B.jsx(`span`,{className:up.islandGripDots,"aria-hidden":`true`,children:`⠿`}),B.jsx(`span`,{className:up.islandGripLabel,children:`Minimap`})]}),B.jsx(g,{className:up.minimap,nodeColor:hp,maskColor:`rgba(0,0,0,0.3)`,pannable:!0,style:{position:`relative`,margin:0,background:`#fff`}})]}),B.jsxs(f,{position:`bottom-left`,showInteractive:!1,className:up.controls,children:[r,B.jsx(v,{className:`${up.toggleButton} nodrag nopan`,"aria-label":i,"aria-keyshortcuts":`Control+M`,"aria-pressed":e,title:`${i} (Ctrl + M)`,onClick:a,children:B.jsxs(`svg`,{className:up.toggleIcon,viewBox:`1.5 2 17 16`,fill:`none`,"aria-hidden":`true`,focusable:`false`,children:[B.jsx(`rect`,{x:`2.5`,y:`3`,width:`15`,height:`14`,rx:`1.5`}),B.jsx(`path`,{d:`M6 12.5 9 8l2.5 2 2.5-3`}),B.jsx(`circle`,{cx:`6`,cy:`12.5`,r:`1`}),B.jsx(`circle`,{cx:`9`,cy:`8`,r:`1`}),B.jsx(`circle`,{cx:`11.5`,cy:`10`,r:`1`}),B.jsx(`circle`,{cx:`14`,cy:`7`,r:`1`})]})})]})]})}function vp(e){return e.trim().toLowerCase()}function yp(e){let t=new Set;return e.filter(e=>{let n=vp(e);return!t.has(n)&&(t.add(n),!0)})}var bp=[],xp=[],Sp=[`Shift`,`Control`,`Meta`];function Cp({graphData:e,graphName:t,onCopySuccess:n,onCopyError:r,graphRunControls:i,onRenderError:a,isRefreshing:o=!1,onClipNode:s,onClipNodes:u,onClipboardDrop:d,onImportFiles:f,onImportGraph:p,onDownload:g,onExportImageSaved:_,onExportImageError:y,isActive:S,isConnected:C,supportsAuthoring:w=!1,onCreateNode:T,onCreateConnection:E,onEditNode:ee,onDeleteNode:D,onDeleteNodes:te,onDeleteConnections:ne,panelLayoutKey:re}){let[O,k]=P.useState(null),[A,j]=P.useState(null),[M,N]=P.useState(null),[ie,F]=P.useState([]),[I,L]=P.useState(!1),[ae,oe]=P.useState(!1),[R,se]=P.useState(!1),ce=P.useRef(0),z=P.useRef(0),ue=!!(w&&T&&C),de=!!(w&&E&&C),fe=!!s,pe=!!u,me=!!(w&&ee&&C),he=!!(w&&D&&C),ge=!!(w&&te&&C),_e=fe||me||he||de,ve=pe||ge,ye=_e||ve,be=!!(d&&C),xe=!!f,Se=P.useCallback(()=>{ce.current=0,L(!1),z.current=0,oe(!1)},[]);P.useEffect(()=>{if(!A)return;let e=e=>{e.key===`Escape`&&j(null)},t=()=>j(null);return document.addEventListener(`keydown`,e),window.addEventListener(`scroll`,t,!0),window.addEventListener(`resize`,t),()=>{document.removeEventListener(`keydown`,e),window.removeEventListener(`scroll`,t,!0),window.removeEventListener(`resize`,t)}},[A]),P.useEffect(()=>{let e=()=>Se();return window.addEventListener(`dragend`,e),window.addEventListener(`drop`,e),()=>{window.removeEventListener(`dragend`,e),window.removeEventListener(`drop`,e),Se()}},[Se]);let Ce=P.useRef(a);P.useEffect(()=>{Ce.current=a},[a]);let[we,Te]=le(`graph-nodes-compact`,!1),{nodes:Ee,edges:et,transformError:tt}=P.useMemo(()=>{if(!e)return{nodes:bp,edges:xp,transformError:null};try{return{...nl(e,{supportsConnectionAuthoring:de,compactNodes:we}),transformError:null}}catch(e){return{nodes:bp,edges:xp,transformError:e instanceof Error?e.message:String(e)}}},[de,we,e]);P.useEffect(()=>{tt&&Ce.current?.(`Graph render failed: ${tt}`)},[tt]);let nt=P.useMemo(()=>e?JSON.stringify(e.nodes.map(e=>e.alias)):`empty`,[e]),[rt,it,at]=l(Ee),[ot,st,ct]=x(et),lt=P.useRef(null),ut=!!(e&&e.nodes.length>0),dt=P.useCallback(({nodes:e})=>{let t=e.map(e=>e.data.alias);F(e=>function(e,t){return e.length===t.length&&e.every((e,n)=>e===t[n])}(e,t)?e:t)},[]);P.useEffect(()=>{it(Ee),st(et),F([]),k(null),N(null)},[Ee,et,it,st]);let ft=P.useRef(null),pt=P.useRef(null);P.useEffect(()=>{if(!e||e.nodes.length===0)return;let t=pt.current;if(t&&t.graph===e&&t.compact===we)return;let n=new Map(e.nodes.map(e=>[e.alias,e.properties]));if(!(rt.length===n.size&&rt.every(e=>n.get(e.id)===e.data.properties&&e.data.compact===we)))return;let r=new Map;for(let e of rt){let t=e.measured?.height;if(typeof t!=`number`)return;r.set(e.id,t)}pt.current={graph:e,compact:we};let i=tl(e,r,{compactNodes:we});rt.some(e=>{let t=i.get(e.id);return t!==void 0&&(t.x!==e.position.x||t.y!==e.position.y)})&&it(e=>e.map(e=>{let t=i.get(e.id);return t?{...e,position:t}:e})),requestAnimationFrame(()=>{ft.current?.fitView({padding:.1})})},[we,e,rt,it]);let mt=e=>{be&&uf(Array.from(e.dataTransfer.types))&&(e.preventDefault(),ce.current+=1,L(!0))},ht=e=>{be&&uf(Array.from(e.dataTransfer.types))&&(e.preventDefault(),e.dataTransfer.dropEffect=`copy`,L(!0))},gt=e=>{uf(Array.from(e.dataTransfer.types))&&(ce.current=Math.max(0,ce.current-1),ce.current===0&&L(!1))},_t=e=>{if(!be||!uf(Array.from(e.dataTransfer.types)))return;e.preventDefault();let t=function(e){let t=e?.getData(`application/x-minigraph-clipboard-item`)??``;return t.trim()?t:null}(e.dataTransfer);Se(),t&&d?.(t)},vt=e=>Array.from(e.types).includes(`Files`),yt=e=>{vt(e.dataTransfer)?xe&&(e.preventDefault(),z.current+=1,oe(!0)):mt(e)},bt=e=>{vt(e.dataTransfer)?xe&&(e.preventDefault(),e.dataTransfer.dropEffect=`copy`,oe(!0)):ht(e)},xt=e=>{vt(e.dataTransfer)?(z.current=Math.max(0,z.current-1),z.current===0&&oe(!1)):gt(e)},St=e=>{if(!vt(e.dataTransfer)){_t(e);return}if(!xe)return;e.preventDefault();let t=e.dataTransfer.files;Se(),t.length>0&&f?.(t)},Ct=P.useMemo(()=>new Set(e?.nodes.map(e=>e.alias)??[]),[e]),wt=O?.target.kind===`single-node`&&e?function(e,t){return e.nodes.find(e=>e.alias===t)}(e,O.target.alias):null,Tt=O?.target.kind===`multi-node`?O.target.aliases:[],Et=e?function(e,t){let n=new Map(t.nodes.map(e=>[vp(e.alias),e]));return yp(e).map(e=>n.get(vp(e))).filter(e=>e!==void 0)}(Tt,e):[],en=P.useCallback(e=>!de||!e.source||!e.target||e.source===e.target||!Ct.has(e.source)||!Ct.has(e.target)?!1:e.sourceHandle===`authoring-source`&&e.targetHandle===`authoring-target`,[de,Ct]),tn=P.useRef(null);P.useEffect(()=>{let e=e=>{tn.current={x:e.clientX,y:e.clientY}};return document.addEventListener(`pointerup`,e,!0),()=>document.removeEventListener(`pointerup`,e,!0)},[]);let nn=P.useCallback(e=>{en(e)&&e.source&&e.target&&E?.(e.source,e.target,tn.current??void 0)},[en,E]),[rn,an]=P.useState(null);P.useEffect(()=>{an(null)},[e,de]),P.useEffect(()=>{if(rn===null)return;let e=e=>{e.key===`Escape`&&(e.preventDefault(),an(null))};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[rn]);let on=P.useCallback((e,t)=>{t.handleId===`authoring-source`&&t.handleType===`source`&&(lt.current=t.nodeId,k(null),j(null),N(null))},[]),sn=P.useCallback(()=>{lt.current=null},[]),cn=P.useRef(re);P.useEffect(()=>{if(cn.current===re||(cn.current=re,!ut))return;let e=null,t=requestAnimationFrame(()=>{e=requestAnimationFrame(()=>{ft.current?.fitView({padding:.1})})});return()=>{cancelAnimationFrame(t),e!==null&&cancelAnimationFrame(e)}},[ut,re]);let ln=!!(w&&ne&&C),un=P.useCallback(async({edges:e})=>{if(ln&&e.length>0){let t=new Set,n=[];for(let r of e){let e=`${r.source}	${r.target}`;t.has(e)||(t.add(e),n.push({source:r.source,target:r.target}))}ne?.(n)}return!1},[ln,ne]),dn=P.useRef(null),[fn,pn]=P.useState(!1),mn=P.useCallback(()=>{let e=ft.current,n=dn.current?.querySelector(`.react-flow__viewport`);!e||!n?y?.(`The graph is not on screen yet.`):function(e,t){return bl(e,t,hl)}(async()=>{pa.flushSync(()=>pn(!0));try{let t=nf([e.getNodesBounds(e.getNodes()),...of(n)]);if(!t)throw Error(`The graph has nothing to draw.`);return await U(n,t,cf(n))}finally{pn(!1)}},function(e){return`${al(e)}.png`}(t)).then(e=>{e.saved&&_?.(e.fileName)}).catch(e=>{y?.(e instanceof Error?e.message:String(e))})},[t,y,_]);return tt?B.jsxs(`div`,{className:Ea.empty,children:[B.jsx(`span`,{className:Ea.emptyIcon,children:`⚠️`}),B.jsx(`span`,{children:`Graph could not be rendered.`}),B.jsx(`span`,{children:tt})]}):B.jsx(eo,{onRenderError:a,children:B.jsxs(`div`,{className:Ea.graphWrapper,"aria-busy":o,children:[ut&&e&&B.jsx(xf,{graphData:e,graphName:t,onCopySuccess:n,onCopyError:r,extraActions:i?B.jsx(np,{...i}):void 0,onImport:p,importDisabledReason:C?null:`Connect first to import a graph`,onDownload:g,onExportImage:mn,exportingImage:fn}),B.jsxs(`div`,{ref:dn,className:Ea.graphSurface,"data-connect-picking":rn!==null||void 0,"data-exporting":fn||void 0,onDragEnter:yt,onDragOver:bt,onDragLeave:xt,onDrop:St,children:[ut?B.jsxs(c,{nodes:rt,edges:ot,onInit:e=>{ft.current=e},onNodesChange:at,onEdgesChange:ct,nodesConnectable:de,edgesReconnectable:!1,connectOnClick:!1,isValidConnection:en,onConnect:nn,onConnectStart:on,onConnectEnd:sn,deleteKeyCode:[`Delete`,`Backspace`],onBeforeDelete:un,nodeTypes:Ta,fitView:!0,fitViewOptions:{padding:.1},minZoom:.2,maxZoom:4,zoomOnScroll:!0,zoomOnPinch:!0,zoomOnDoubleClick:!0,panOnScroll:!1,selectionKeyCode:`Shift`,multiSelectionKeyCode:Sp,selectionOnDrag:!1,selectionMode:m.Partial,proOptions:{hideAttribution:!1},onSelectionChange:dt,onNodeContextMenu:(e,t)=>{if(e.preventDefault(),e.stopPropagation(),j(null),N(null),!ye)return;let n=function(e,t){let n=yp(t),r=vp(e);return n.length>1&&n.some(e=>vp(e)===r)?{kind:`multi-node`,aliases:n}:{kind:`single-node`,alias:e}}(t.data.alias,ie);n.kind===`single-node`&&ie.length>1&&(it(e=>e.map(e=>({...e,selected:e.data.alias===t.data.alias}))),F([t.data.alias])),k({x:e.clientX,y:e.clientY,target:n})},onEdgeContextMenu:(e,t)=>{e.preventDefault(),e.stopPropagation(),k(null),j(null),ln&&N({x:e.clientX,y:e.clientY,source:t.source,target:t.target,relations:t.data?.relationTypes??[]})},onPaneContextMenu:e=>{e.preventDefault(),k(null),N(null),ue&&j({x:e.clientX,y:e.clientY})},onPaneClick:()=>{k(null),j(null),N(null),an(null)},onNodeClick:(e,t)=>{if(rn===null)return;e.preventDefault(),e.stopPropagation();let n=t.data.alias;n!==rn&&E?.(rn,n,{x:e.clientX,y:e.clientY}),an(null)},children:[B.jsx(b,{variant:h.Dots,gap:18,size:1,color:`rgba(255,255,255,0.07)`}),B.jsx(_p,{open:R,onOpenChange:se,hotkeyEnabled:S,children:B.jsx(v,{onClick:()=>Te(e=>!e),title:we?`Show node details`:`Show thumbnail nodes`,"aria-label":we?`Show node details`:`Show thumbnail nodes`,"aria-pressed":we,children:B.jsxs(`span`,{className:Ea.detailToggleIcon,"aria-hidden":`true`,children:[B.jsx(`span`,{className:Ea.detailToggleHeader}),we&&B.jsxs(B.Fragment,{children:[B.jsx(`span`,{className:Ea.detailToggleLine}),B.jsx(`span`,{className:Ea.detailToggleLine}),B.jsx(`span`,{className:Ea.detailToggleLine})]})]})})})]}):B.jsxs(`div`,{className:Ea.empty,children:[B.jsx(`span`,{className:Ea.emptyIcon,children:`🕸️`}),B.jsx(`span`,{children:`No graph data yet.`}),B.jsxs(`span`,{children:[`Run `,B.jsx(`strong`,{children:`create node`}),` or `,B.jsx(`strong`,{children:`import graph from`}),` in the playground`,f?`, or drop a graph JSON file here`:``,` — the view follows the live session graph.`]}),(w&&T||p)&&B.jsxs(B.Fragment,{children:[B.jsxs(`div`,{className:Ea.emptyActions,children:[w&&T&&B.jsx(`button`,{type:`button`,className:Ea.emptyCreateButton,disabled:!C,onClick:()=>T(`empty-graph`),children:`Create Node`}),p&&B.jsx(`button`,{type:`button`,className:Ea.emptySecondaryButton,disabled:!C,onClick:p,children:`Import Graph`})]}),!C&&B.jsx(`span`,{className:Ea.emptyHint,children:`Connect WebSocket to create or import a graph.`})]})]}),rn!==null&&B.jsxs(`div`,{className:Ea.connectBanner,role:`status`,children:[B.jsxs(`span`,{children:[`Connecting from `,B.jsx(`strong`,{children:rn}),` — click a target node`]}),B.jsx(`button`,{type:`button`,className:Ea.connectBannerCancel,onClick:()=>an(null),children:`Cancel (Esc)`})]}),o&&B.jsx(`div`,{className:Ea.refreshingOverlay,children:B.jsx(`div`,{className:Ea.refreshingSpinner,role:`status`,"aria-label":`Graph refreshing`})}),I&&B.jsx(`div`,{className:Ea.clipboardDropOverlay,children:B.jsx(`div`,{className:Ea.clipboardDropMessage,children:`Drop to paste workspace node`})}),ae&&B.jsx(`div`,{className:Ea.fileDropOverlay,children:B.jsx(`div`,{className:Ea.fileDropMessage,children:C?`Drop to import the graph file as the draft`:`Connect first to import a graph file`})}),B.jsx(ip,{open:A!==null,x:A?.x??0,y:A?.y??0,canCreateNode:ue,onCreateNode:()=>T?.(`pane-context-menu`),onClose:()=>j(null)}),O?.target.kind===`multi-node`?B.jsx(sp,{mode:`multi-node`,open:Et.length>1&&ve,x:O.x,y:O.y,selectedCount:Tt.length,canClipSelectedNodes:pe,canDeleteSelectedNodes:ge,onClipSelectedNodes:()=>{if(!e){u?.([]);return}let t=Et.map(t=>({node:t,connections:df(e,t.alias)}));u?.(t)},onDeleteSelectedNodes:()=>{let e=Et.length===Tt.length;te?.(e?Et:[])},onClose:()=>k(null)}):B.jsx(sp,{mode:`single-node`,open:O!==null&&wt!==null&&_e,x:O?.x??0,y:O?.y??0,nodeAlias:O?.target.kind===`single-node`?O.target.alias:``,canClipNode:fe&&wt!==null,canConnectNode:de&&wt!==null,canEditNode:me&&wt!==null,canDeleteNode:he&&wt!==null,onConnectNode:()=>{wt&&an(wt.alias)},onClipNode:()=>{if(!wt||!e)return;let t=df(e,wt.alias);s?.(wt,t)},onEditNode:()=>{wt&&ee?.(wt)},onDeleteNode:()=>{wt&&D?.(wt)},onClose:()=>k(null)}),B.jsx(lp,{open:M!==null&&ln,x:M?.x??0,y:M?.y??0,sourceAlias:M?.source??``,targetAlias:M?.target??``,relations:M?.relations??[],onDeleteRelation:e=>{M&&ne?.([{source:M.source,target:M.target,relation:e}])},onClose:()=>N(null)})]})]})},nt)}var wp={root:`_root_1yhjs_2`,empty:`_empty_1yhjs_10`,emptyIcon:`_emptyIcon_1yhjs_23`,toolbarButton:`_toolbarButton_1yhjs_29 _toolbarButton_stok4_116`,scrollBody:`_scrollBody_1yhjs_34`,jsonContainer:`_jsonContainer_1yhjs_45`,jsonLabel:`_jsonLabel_1yhjs_46`,jsonString:`_jsonString_1yhjs_47`,jsonNumber:`_jsonNumber_1yhjs_48`,jsonBoolean:`_jsonBoolean_1yhjs_49`,jsonNull:`_jsonNull_1yhjs_50`},Tp={default:e=>e<3,all:i,none:a};function Ep({graphData:e,graphName:t,onCopySuccess:n,onCopyError:i,onDownload:a}){let[s,c]=P.useState(`all`);return e?B.jsxs(`div`,{className:wp.root,children:[B.jsx(xf,{graphData:e,graphName:t,onCopySuccess:n,onCopyError:i,onDownload:a,extraActions:B.jsxs(B.Fragment,{children:[B.jsx(`button`,{className:wp.toolbarButton,onClick:()=>c(`all`),title:`Expand all nodes`,"aria-label":`Expand all JSON nodes`,"aria-pressed":s===`all`,children:`➖`}),B.jsx(`button`,{className:wp.toolbarButton,onClick:()=>c(`none`),title:`Collapse all nodes`,"aria-label":`Collapse all JSON nodes`,"aria-pressed":s===`none`,children:`➕`})]})}),B.jsx(`div`,{className:wp.scrollBody,children:B.jsx(o,{data:e,shouldExpandNode:Tp[s],style:{...r,container:`${r.container} ${wp.jsonContainer}`,label:wp.jsonLabel,stringValue:wp.jsonString,numberValue:wp.jsonNumber,booleanValue:wp.jsonBoolean,nullValue:wp.jsonNull}})})]}):B.jsx(`div`,{className:wp.root,children:B.jsxs(`div`,{className:wp.empty,children:[B.jsx(`span`,{className:wp.emptyIcon,children:`🕸️`}),B.jsx(`span`,{children:`No graph data yet.`}),B.jsx(`span`,{children:`The raw JSON follows the live session graph.`})]})})}var em={rightPanel:`_rightPanel_xa3j1_2`,tabStrip:`_tabStrip_xa3j1_10`,tab:`_tab_xa3j1_10`,tabActive:`_tabActive_xa3j1_41`,tabBadge:`_tabBadge_xa3j1_45`,tabBody:`_tabBody_xa3j1_51`,tabBodyHidden:`_tabBodyHidden_xa3j1_64`,graphContent:`_graphContent_xa3j1_68`,rightPanelGroup:`_rightPanelGroup_xa3j1_75`,verticalResizeHandle:`_verticalResizeHandle_xa3j1_83`},tm=`help-split-percent`,nm=`help-split-maximized`,rm=45,im=98;function am({tabs:e,payload:t,onChange:n,validation:r,onFormat:i,onUpload:a,graphData:o,graphName:s,activeTab:c,onTabChange:l,onGraphRenderError:u,onGraphDataCopySuccess:d,onGraphDataCopyError:f,graphRunControls:p,isGraphRefreshing:m,onClipNode:h,onClipNodes:g,onClipboardDrop:_,onImportFiles:v,onImportGraph:y,onDownloadGraph:b,onGraphImageSaved:x,onGraphImageError:S,isConnected:C,supportsAuthoring:w,onCreateNode:T,onCreateConnection:E,onEditNode:ee,onDeleteNode:re,onDeleteNodes:O,onDeleteConnections:k,panelLayoutKey:A,helpPanel:j}){let M=P.useId(),N=`${M}-tab-payload`,ie=`${M}-tab-graph`,F=`${M}-tab-graph-data`,I=!!j,L=P.useRef(Number(sessionStorage.getItem(tm))||rm),ae=P.useRef(null),oe=P.useRef(null),[R,se]=P.useState(()=>sessionStorage.getItem(nm)===`1`),ce=P.useRef(R),le=B.jsxs(`div`,{className:em.rightPanel,children:[e.length>1&&B.jsxs(`div`,{className:em.tabStrip,role:`tablist`,"aria-label":`Right panel tabs`,children:[e.includes(`payload`)&&B.jsx(`button`,{role:`tab`,"aria-selected":c===`payload`,"aria-controls":N,className:`${em.tab}${c===`payload`?` ${em.tabActive}`:``}`,onClick:()=>l(`payload`),children:`Payload Editor`}),e.includes(`graph`)&&B.jsxs(`button`,{role:`tab`,"aria-selected":c===`graph`,"aria-controls":ie,className:`${em.tab}${c===`graph`?` ${em.tabActive}`:``}`,onClick:()=>l(`graph`),children:[`Graph`,o!==null&&B.jsx(`span`,{className:em.tabBadge,"aria-label":`Graph data available`,children:`🕸️`})]}),e.includes(`graph-data`)&&B.jsx(`button`,{role:`tab`,"aria-selected":c===`graph-data`,"aria-controls":F,className:`${em.tab}${c===`graph-data`?` ${em.tabActive}`:``}`,onClick:()=>l(`graph-data`),children:`Raw`})]}),e.includes(`payload`)&&B.jsx(`div`,{role:`tabpanel`,id:N,tabIndex:c===`payload`?0:-1,className:`${em.tabBody}${c===`payload`?``:` ${em.tabBodyHidden}`}`,children:B.jsx(fa,{payload:t,onChange:n,validation:r,onFormat:i,onUpload:a})}),e.includes(`graph`)&&B.jsx(`div`,{role:`tabpanel`,id:ie,tabIndex:c===`graph`?0:-1,className:`${em.tabBody}${c===`graph`?``:` ${em.tabBodyHidden}`}`,children:B.jsx(`div`,{className:em.graphContent,children:B.jsx(Cp,{graphData:o,graphName:s,onRenderError:u,isRefreshing:m,onCopySuccess:d,onCopyError:f,graphRunControls:p,onClipNode:h,onClipNodes:g,onClipboardDrop:_,onImportFiles:v,onImportGraph:y,onDownload:b,onExportImageSaved:x,onExportImageError:S,isActive:c===`graph`,isConnected:C,supportsAuthoring:w,onCreateNode:T,onCreateConnection:E,onEditNode:ee,onDeleteNode:re,onDeleteNodes:O,onDeleteConnections:k,panelLayoutKey:A})})}),e.includes(`graph-data`)&&B.jsx(`div`,{role:`tabpanel`,id:F,tabIndex:c===`graph-data`?0:-1,className:`${em.tabBody}${c===`graph-data`?``:` ${em.tabBodyHidden}`}`,children:B.jsx(Ep,{graphData:o,graphName:s,onCopySuccess:d,onCopyError:f,onDownload:b})})]}),z=P.useCallback(e=>{let t=e[`help-split-help`];if(t===void 0)return;let n=t>=im;n!==ce.current&&(ce.current=n,se(n),sessionStorage.setItem(nm,n?`1`:`0`)),n||(L.current=t,sessionStorage.setItem(tm,String(t)))},[]),ue=P.useCallback(()=>{let e=!ce.current;if(ce.current=e,se(e),sessionStorage.setItem(nm,e?`1`:`0`),e)oe.current?.resize(`0%`),ae.current?.resize(`100%`);else{let e=L.current;ae.current?.resize(`${e}%`),oe.current?.resize(`${100-e}%`)}},[]);if(P.useEffect(()=>{I&&ce.current&&requestAnimationFrame(()=>{oe.current?.resize(`0%`),ae.current?.resize(`100%`)})},[I]),!j)return le;let de=typeof j==`function`?j(ue,R):j,fe=ce.current?100:L.current,pe=100-fe;return B.jsxs(ne,{orientation:`vertical`,className:em.rightPanelGroup,onLayoutChanged:z,children:[B.jsx(D,{panelRef:oe,defaultSize:`${pe}%`,minSize:`0%`,children:le}),B.jsx(te,{className:em.verticalResizeHandle,"aria-label":`Resize help panel`}),B.jsx(D,{id:`help-split-help`,panelRef:ae,defaultSize:`${fe}%`,minSize:`15%`,children:de})]})}var om=class extends P.Component{constructor(...e){super(...e),this.state={hasError:!1}}static getDerivedStateFromError(){return{hasError:!0}}componentDidCatch(e,t){console.error(`[ConsoleErrorBoundary] Failed to render message:`,e,t.componentStack)}render(){return this.state.hasError?B.jsx(`span`,{children:this.props.fallback}):this.props.children}},sm=2e3,cm=(e={})=>{let{onSuccess:t,onError:n}=e,[r,i]=P.useState(!1),a=P.useRef(null);return P.useEffect(()=>()=>{a.current!==null&&clearTimeout(a.current)},[]),{copy:P.useCallback(async e=>{if(!navigator.clipboard)return console.warn(`useCopyToClipboard: Clipboard API not available in this browser.`),n?.(),!1;try{return await navigator.clipboard.writeText(e),i(!0),a.current!==null&&clearTimeout(a.current),a.current=setTimeout(()=>{a.current=null,i(!1)},sm),t?.(),!0}catch(e){return console.error(`useCopyToClipboard: Failed to write to clipboard.`,e),n?.(),!1}},[t,n]),copied:r}},lm={consoleRoot:`_consoleRoot_1lgp1_2`,consoleHeader:`_consoleHeader_1lgp1_10`,consoleTitle:`_consoleTitle_1lgp1_20`,consoleControls:`_consoleControls_1lgp1_25`,controlButton:`_controlButton_1lgp1_30`,console:`_console_1lgp1_2`,emptyConsole:`_emptyConsole_1lgp1_67`,consoleMessage:`_consoleMessage_1lgp1_80`,consoleMessageActivatable:`_consoleMessageActivatable_1lgp1_94`,consoleMessageGraphLink:`_consoleMessageGraphLink_1lgp1_104`,consoleMessageLargePayload:`_consoleMessageLargePayload_1lgp1_115`,consoleMessageMockUpload:`_consoleMessageMockUpload_1lgp1_122`,uploadMockButton:`_uploadMockButton_1lgp1_131`,copyButton:`_copyButton_1lgp1_172`,copyButtonCopied:`_copyButtonCopied_1lgp1_225`,sendToJsonPathButton:`_sendToJsonPathButton_1lgp1_234`,messageIcon:`_messageIcon_1lgp1_268`,messageContent:`_messageContent_1lgp1_272`,messageText:`_messageText_1lgp1_278`,messageTime:`_messageTime_1lgp1_283`,"messageType-error":`_messageType-error_1lgp1_290`,"messageType-info":`_messageType-info_1lgp1_291`,"messageType-welcome":`_messageType-welcome_1lgp1_292`,jsonViewWrapper:`_jsonViewWrapper_1lgp1_295`,jsonContainer:`_jsonContainer_1lgp1_301`,jsonLabel:`_jsonLabel_1lgp1_302`,jsonString:`_jsonString_1lgp1_303`,jsonNumber:`_jsonNumber_1lgp1_304`,jsonBoolean:`_jsonBoolean_1lgp1_305`,jsonNull:`_jsonNull_1lgp1_306`};function um({message:e,msgId:t,classificationMap:n,onGraphLink:i,onCopyMessage:a,onSendToJsonPath:s,onUploadMockData:c,successfulUploadPaths:l}){let u=ve(e),d=ye(u.type),f=be(u.message),p=(t===void 0?void 0:n?.get(t))??[],m=p.some(e=>e.kind===`graph.link`),h=p.some(e=>e.kind===`payload.large`),g=p.some(e=>e.kind===`upload.invitation`),_=p.find(e=>e.kind===`upload.invitation`)?.uploadPath??null,v=!!c&&g&&_!==null,y=v&&!!l?.has(_),b=!!i&&m&&!g&&!h,x=!!s&&f.isJSON,{copy:S,copied:C}=cm({onSuccess:a}),w=t=>{t.stopPropagation(),S(e)},T=t=>{(t.key===`Enter`||t.key===` `)&&(t.preventDefault(),t.stopPropagation(),S(e))},E=e=>{e.stopPropagation(),s&&f.isJSON&&s(JSON.stringify(f.data,null,2))},ee=e=>{e.stopPropagation(),c&&_&&c(_)};return B.jsxs(`div`,{className:[lm.consoleMessage,lm[`messageType-${u.type}`],b?lm.consoleMessageActivatable:``,m?lm.consoleMessageGraphLink:``,h?lm.consoleMessageLargePayload:``,g?lm.consoleMessageMockUpload:``].filter(Boolean).join(` `),onClick:b?()=>i():void 0,title:b?`Click to load graph in Graph View`:void 0,role:b?`button`:void 0,tabIndex:b?0:void 0,onKeyDown:b?e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),i())}:void 0,"aria-label":b?`Load graph in Graph View`:void 0,children:[B.jsx(`span`,{className:lm.messageIcon,children:g?`⬆️`:h?`⬇️`:m?`🕸️`:d}),B.jsx(`div`,{className:lm.messageContent,children:f.isJSON?B.jsx(`div`,{className:lm.jsonViewWrapper,children:B.jsx(o,{data:f.data,shouldExpandNode:e=>e<1,style:{...r,container:`${r.container} ${lm.jsonContainer}`,label:lm.jsonLabel,stringValue:lm.jsonString,numberValue:lm.jsonNumber,booleanValue:lm.jsonBoolean,nullValue:lm.jsonNull}})}):B.jsxs(`span`,{className:lm.messageText,children:[u.message,y&&B.jsx(`span`,{title:`Upload succeeded`,children:` ✅`})]})}),B.jsx(`button`,{className:`${lm.copyButton} ${C?lm.copyButtonCopied:``}`,onClick:w,onKeyDown:T,title:C?`Copied!`:`Copy message`,"aria-label":C?`Copied to clipboard`:`Copy message to clipboard`,tabIndex:0,children:C?`✅`:`📄`}),x&&B.jsx(`button`,{className:lm.sendToJsonPathButton,onClick:E,onKeyDown:e=>{(e.key===`Enter`||e.key===` `)&&E(e)},title:`Open in JSON-Path Playground`,"aria-label":`Open this JSON in the JSON-Path Playground`,tabIndex:0,children:`➡️`}),v&&B.jsx(`button`,{className:lm.uploadMockButton,onClick:ee,onKeyDown:e=>{(e.key===`Enter`||e.key===` `)&&ee(e)},title:`Re-open upload dialog`,"aria-label":`Re-open mock data upload dialog`,tabIndex:0,children:`⬆️ Upload JSON…`}),u.time&&B.jsx(`span`,{className:lm.messageTime,children:u.time})]})}function dm({messages:e,classificationMap:t,onCopy:n,onClear:r,consoleRef:i,onGraphLinkMessage:a,onCopyMessage:o,onSendToJsonPath:s,onUploadMockData:c,successfulUploadPaths:l}){return B.jsxs(`div`,{className:lm.consoleRoot,children:[B.jsxs(`div`,{className:lm.consoleHeader,children:[B.jsx(`span`,{className:lm.consoleTitle,children:`Console Output`}),B.jsxs(`div`,{className:lm.consoleControls,children:[B.jsx(`button`,{className:lm.controlButton,onClick:n,title:`Copy console output`,"aria-label":`Copy console output to clipboard`,children:`📑`}),B.jsx(`button`,{className:lm.controlButton,onClick:r,title:`Clear console`,"aria-label":`Clear console`,children:`🗑️`})]})]}),B.jsxs(`div`,{className:lm.console,ref:i,role:`log`,"aria-live":`polite`,children:[e.map(e=>B.jsx(om,{fallback:e.raw,children:B.jsx(um,{message:e.raw,msgId:e.id,classificationMap:t,onGraphLink:a?()=>a(e):void 0,onCopyMessage:o,onSendToJsonPath:s,onUploadMockData:c,successfulUploadPaths:l})},e.id)),e.length===0&&B.jsxs(`div`,{className:lm.emptyConsole,children:[`No messages yet. Use the `,B.jsx(`strong`,{children:`Start`}),` button in the header to connect.`]})]})]})}var fm={commandInput:`_commandInput_188pe_2`,labelRow:`_labelRow_188pe_8`,labelGroup:`_labelGroup_188pe_16`,label:`_label_188pe_8`,infoWrapper:`_infoWrapper_188pe_28`,paletteToggle:`_paletteToggle_188pe_34`,paletteToggleActive:`_paletteToggleActive_188pe_66`,popover:`_popover_188pe_73`,popoverOpen:`_popoverOpen_188pe_95`,popoverTitle:`_popoverTitle_188pe_121`,popoverRow:`_popoverRow_188pe_135`,popoverKeyword:`_popoverKeyword_188pe_156`,popoverDesc:`_popoverDesc_188pe_168`,popoverAlias:`_popoverAlias_188pe_174`,inputRow:`_inputRow_188pe_181`,inputWrapper:`_inputWrapper_188pe_187`,textarea:`_textarea_188pe_197`,sendButton:`_sendButton_188pe_236`,hint:`_hint_188pe_253`,dropup:`_dropup_188pe_261`,dropupHeader:`_dropupHeader_188pe_276`,dropupItem:`_dropupItem_188pe_292`,dropupItemText:`_dropupItemText_188pe_315`,matchHighlight:`_matchHighlight_188pe_323`,multilineIndicator:`_multilineIndicator_188pe_329`},pm=[`graph.data.mapper`,`graph.math`,`graph.js`,`graph.api.fetcher`,`graph.extension`,`graph.island`,`graph.join`],mm=[{keyword:`help`,description:`List all help topics, or get help for a specific command`,template:`help`},{keyword:`create`,description:`Create a new graph node`,template:`create node {name}
with type {type}
with properties
{key}={value}`,multiline:!0},{keyword:`update`,description:`Update an existing node`,template:`update node {name}
with type {type}
with properties
{key}={value}`,multiline:!0},{keyword:`edit`,description:`Print raw node data ready for editing and re-submitting`,template:`edit node {name}`},{keyword:`delete node`,description:`Delete a node by name`,alias:`clear node`,template:`delete node {name}`},{keyword:`delete connection`,description:`Delete connection(s) between two nodes`,alias:`clear connection`,template:`delete connection {nodeA} and {nodeB}`},{keyword:`delete cache`,description:`Clear cached API fetcher results`,alias:`clear cache`,template:`delete cache`},{keyword:`connect`,description:`Connect two nodes with a named relation`,template:`connect {node-A} to {node-B} with {relation}`},{keyword:`list nodes`,description:`List all nodes in the current graph`,template:`list nodes`},{keyword:`list connections`,description:`List all connections in the current graph`,template:`list connections`},{keyword:`describe graph`,description:`Describe the current graph model`,template:`describe graph`},{keyword:`describe node`,description:`Describe a specific node and its connections`,template:`describe node {name}`},{keyword:`describe connection`,description:`Describe connection(s) between two nodes`,template:`describe connection {nodeA} and {nodeB}`},{keyword:`describe skill`,description:`Show documentation for a skill by route name`,template:`describe skill {skill.route}`},{keyword:`export`,description:`Export the graph model to a JSON file`,template:`export graph as {name}`},{keyword:`import graph`,description:`Import a graph model from a saved file`,template:`import graph from {name}`},{keyword:`import node`,description:`Import a single node from another saved graph`,template:`import node {node-name} from {graph-name}`},{keyword:`instantiate`,description:`Create a runnable graph instance with mock input`,alias:`start`,template:`instantiate graph
{constant} -> input.body.{key}`,multiline:!0},{keyword:`upload mock data`,description:`Print the URL to POST a JSON payload as mock input.body`,template:`upload mock data`},{keyword:`execute`,description:`Execute a single node skill in isolation`,template:`execute node {name}`},{keyword:`inspect`,description:`Inspect a state-machine variable`,template:`inspect {variable_name}`},{keyword:`run`,description:`Run the graph instance from root to end`,template:`run`}];[...pm.map(e=>({tokens:[`describe`,`skill`,e],template:`describe skill ${e}`,hint:`Describe built-in skill: ${e}`}))];function hm(e,t){let[n,r]=P.useState(!1),[i,a]=P.useState(-1),o=P.useMemo(()=>{let n=t.trimStart();if(n.length===0)return[];let r=n.toLowerCase(),i=e.filter(e=>e.toLowerCase().startsWith(r)),a=new Set;return i.filter(e=>!a.has(e)&&(a.add(e),!0)).slice(0,8)},[e,t]),s=()=>{r(!0),a(-1)},c=e=>{let t=o.length;t!==0&&a(n=>e===1?n<0?0:(n+1)%t:n<=0?t-1:n-1)},l=(e,t)=>{e>=0&&e<o.length&&t(o[e]),r(!1),a(-1)};return{suggestions:o,isOpen:n,activeIndex:i,onCommandChange:s,navigate:c,accept:l,onTab:e=>{n&&o.length!==0&&l(i>=0?i:0,e)},dismiss:()=>{r(!1),a(-1)}}}var gm=e=>B.jsxs(`svg`,{xmlns:`http://www.w3.org/2000/svg`,viewBox:`0 0 16 16`,fill:`none`,width:14,height:14,stroke:`currentColor`,strokeWidth:1.5,strokeLinecap:`round`,strokeLinejoin:`round`,...e,children:[B.jsx(`polyline`,{points:`2,4 6,8 2,12`}),B.jsx(`line`,{x1:7,y1:12,x2:14,y2:12})]});function _m({command:e,onChange:t,onKeyDown:n,onSend:r,sendDisabled:i,disabled:a,history:o}){let s=P.useRef(null),c=P.useRef(null),l=P.useRef(null),[u,d]=P.useState(!1);P.useEffect(()=>{if(!u)return;let e=e=>{c.current&&!c.current.contains(e.target)&&d(!1)};return document.addEventListener(`mousedown`,e),()=>document.removeEventListener(`mousedown`,e)},[u]);let f=hm(o,e),p=P.useCallback(()=>{let e=s.current;e&&(e.style.height=`auto`,e.style.height=`${e.scrollHeight}px`)},[]);P.useEffect(()=>{p()},[e,p]),P.useEffect(()=>{let e=s.current?.parentElement;if(!e||typeof ResizeObserver>`u`)return;let t=null,n=new ResizeObserver(()=>{t===null&&(t=requestAnimationFrame(()=>{t=null,p()}))});return n.observe(e),()=>{n.disconnect(),t!==null&&cancelAnimationFrame(t)}},[p]);let m=a?`Not connected`:`Enter command`,h=a?`Enter your test message once it is connected`:`⏎ to send · ⇧⏎ for new line · ↑↓ for history`;return B.jsxs(`div`,{className:fm.commandInput,children:[B.jsx(`div`,{className:fm.labelRow,children:B.jsxs(`div`,{className:fm.labelGroup,children:[B.jsx(`label`,{htmlFor:`command`,className:fm.label,children:`Command`}),B.jsxs(`span`,{ref:c,className:fm.infoWrapper,children:[B.jsx(`button`,{type:`button`,className:`${fm.paletteToggle}${u?` ${fm.paletteToggleActive}`:``}`,"aria-label":`Toggle command palette`,"aria-expanded":u,"aria-controls":`command-palette`,onClick:()=>d(e=>!e),onKeyDown:e=>{e.key===`ArrowDown`&&u&&(e.preventDefault(),(l.current?.querySelector(`[role="option"]`))?.focus())},title:`Command palette`,children:B.jsx(gm,{"aria-hidden":`true`,focusable:`false`})}),B.jsxs(`div`,{id:`command-palette`,ref:l,className:`${fm.popover}${u?` ${fm.popoverOpen}`:``}`,role:`listbox`,"aria-label":`Command palette`,onKeyDown:e=>{if(e.key===`ArrowDown`||e.key===`ArrowUp`){e.preventDefault();let t=l.current?.querySelectorAll(`[role="option"]`);if(!t||t.length===0)return;let n=Array.from(t).indexOf(document.activeElement);e.key===`ArrowDown`?t[n<0?0:(n+1)%t.length].focus():t[n<=0?t.length-1:n-1].focus()}else e.key===`Escape`&&(e.preventDefault(),d(!1),s.current?.focus())},children:[B.jsx(`p`,{className:fm.popoverTitle,children:`Command palette — click to insert`}),mm.map(({keyword:e,alias:n,description:r,template:i})=>B.jsxs(`div`,{className:fm.popoverRow,role:`option`,"aria-selected":!1,tabIndex:u?0:-1,onMouseDown:e=>e.preventDefault(),onClick:()=>{t(i),d(!1),s.current?.focus()},onKeyDown:e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),t(i),d(!1),s.current?.focus())},children:[B.jsx(`span`,{className:fm.popoverKeyword,children:e}),B.jsxs(`span`,{className:fm.popoverDesc,children:[r,n&&B.jsxs(`span`,{className:fm.popoverAlias,children:[` · alias: `,n]})]})]},e))]})]})]})}),B.jsxs(`div`,{className:fm.inputRow,children:[B.jsxs(`div`,{className:fm.inputWrapper,children:[B.jsxs(`div`,{id:`history-dropup`,role:`listbox`,"aria-label":`Command history suggestions`,className:fm.dropup,hidden:!(f.isOpen&&f.suggestions.length>0),children:[B.jsx(`div`,{className:fm.dropupHeader,"aria-hidden":`true`,children:`Recent Commands`}),f.isOpen&&f.suggestions.length>0&&f.suggestions.map((n,r)=>{let i=n.split(`
`)[0],a=n.includes(`
`),o=e.trimStart().split(`
`)[0],c=Math.min(o.length,i.length),l=i.slice(0,c),u=i.slice(c);return B.jsxs(`div`,{id:`history-option-${r}`,role:`option`,"aria-selected":r===f.activeIndex,className:fm.dropupItem,onMouseDown:e=>e.preventDefault(),onClick:()=>{f.accept(r,e=>t(e)),requestAnimationFrame(()=>{let e=s.current;e&&(e.selectionStart=e.selectionEnd=e.value.length)})},children:[B.jsxs(`span`,{className:fm.dropupItemText,children:[c>0&&B.jsx(`strong`,{className:fm.matchHighlight,children:l}),u,a?`…`:``]}),a&&B.jsx(`span`,{className:fm.multilineIndicator,"aria-label":`multi-line command`,children:`↵`})]},n)})]}),B.jsx(`textarea`,{ref:s,id:`command`,role:`combobox`,"aria-expanded":f.isOpen&&f.suggestions.length>0,"aria-haspopup":`listbox`,"aria-controls":`history-dropup`,"aria-activedescendant":f.isOpen&&f.suggestions.length>0&&f.activeIndex>=0?`history-option-${f.activeIndex}`:void 0,"aria-autocomplete":`list`,className:fm.textarea,rows:1,placeholder:m,value:e,disabled:a,onChange:e=>{t(e.target.value),f.onCommandChange()},onKeyDown:e=>{if(e.key===`Tab`)e.preventDefault(),f.isOpen&&f.suggestions.length>0&&(f.onTab(e=>t(e)),requestAnimationFrame(()=>{let e=s.current;e&&(e.selectionStart=e.selectionEnd=e.value.length)}));else if(e.key===`Enter`){if(e.shiftKey)return;if(e.preventDefault(),f.isOpen&&f.activeIndex>=0){f.accept(f.activeIndex,e=>t(e)),requestAnimationFrame(()=>{let e=s.current;e&&(e.selectionStart=e.selectionEnd=e.value.length)}),s.current?.focus();return}r(),s.current?.focus()}else if(e.key===`Escape`)f.isOpen&&(f.dismiss(),e.preventDefault());else if(e.key===`ArrowUp`||e.key===`ArrowDown`){if(f.isOpen&&f.suggestions.length>0){e.preventDefault(),f.navigate(e.key===`ArrowDown`?1:-1);return}let t=s.current;if(t){let{selectionStart:n,value:r}=t,i=!r.slice(0,n).includes(`
`),a=!r.slice(n).includes(`
`);if(!(e.key===`ArrowUp`&&i||e.key===`ArrowDown`&&a))return}n(e),requestAnimationFrame(()=>{let e=s.current;e&&(e.selectionStart=e.selectionEnd=e.value.length)})}else n(e)},onBlur:()=>f.dismiss(),autoComplete:`off`,autoCorrect:`off`,spellCheck:!1})]}),B.jsx(`button`,{className:fm.sendButton,onClick:()=>{r(),s.current?.focus()},disabled:i,"aria-label":`Send command`,children:`Send`})]}),h&&B.jsx(`p`,{className:fm.hint,children:h})]})}var vm={root:`_root_1ac49_1`};function ym({messages:e,classificationMap:t,onCopy:n,onClear:r,consoleRef:i,onGraphLinkMessage:a,onCopyMessage:o,onSendToJsonPath:s,onUploadMockData:c,successfulUploadPaths:l,command:u,onCommandChange:d,onCommandKeyDown:f,onSend:p,sendDisabled:m,inputDisabled:h,commandHistory:g}){return B.jsxs(`div`,{className:vm.root,children:[B.jsx(dm,{messages:e,classificationMap:t,onCopy:n,onClear:r,consoleRef:i,onGraphLinkMessage:a,onCopyMessage:o,onSendToJsonPath:s,onUploadMockData:c,successfulUploadPaths:l}),B.jsx(_m,{command:u,onChange:d,onKeyDown:f,onSend:p,disabled:h,sendDisabled:m,history:g})]})}var bm=e=>B.jsxs(`svg`,{xmlns:`http://www.w3.org/2000/svg`,viewBox:`0 0 16 16`,fill:`none`,width:16,height:16,stroke:`currentColor`,strokeWidth:1.8,strokeLinecap:`round`,strokeLinejoin:`round`,...e,children:[B.jsx(`line`,{x1:4.75,y1:4.75,x2:11.25,y2:11.25}),B.jsx(`line`,{x1:11.25,y1:4.75,x2:4.75,y2:11.25})]}),W={root:`_root_1f65i_9`,card:`_card_1f65i_19`,ribbon:`_ribbon_1f65i_32`,ribbonIcon:`_ribbonIcon_1f65i_45`,ribbonAlias:`_ribbonAlias_1f65i_50`,ribbonAliasInput:`_ribbonAliasInput_1f65i_57`,ribbonBadge:`_ribbonBadge_1f65i_82`,ribbonClose:`_ribbonClose_1f65i_93`,ribbonCloseIcon:`_ribbonCloseIcon_1f65i_114`,body:`_body_1f65i_121`,row:`_row_1f65i_128`,rowDropTarget:`_rowDropTarget_1f65i_138`,dragGrip:`_dragGrip_1f65i_142`,rowLabel:`_rowLabel_1f65i_166`,rowKey:`_rowKey_1f65i_167`,rowValue:`_rowValue_1f65i_178`,rowSpacer:`_rowSpacer_1f65i_185`,keyInput:`_keyInput_1f65i_189`,valueInput:`_valueInput_1f65i_190`,removeButton:`_removeButton_1f65i_228`,removeIcon:`_removeIcon_1f65i_251`,addRow:`_addRow_1f65i_257`,addButton:`_addButton_1f65i_263`,message:`_message_1f65i_282`,errorMessage:`_errorMessage_1f65i_283`,warningMessage:`_warningMessage_1f65i_284`,errorText:`_errorText_1f65i_306`,footer:`_footer_1f65i_312`,secondaryButton:`_secondaryButton_1f65i_321`,primaryButton:`_primaryButton_1f65i_322`,schemaLink:`_schemaLink_1f65i_359`},xm=1,Sm=10,Cm=36;function wm({mode:e,formState:t,phase:n,lockReason:r,serverMessage:i,validationErrors:a,onFormStateChange:o,onSubmit:s,onClose:c,onOpenSchemaPanel:l}){let u=P.useRef(null),d=P.useRef(null),f=P.useRef(new Map),p=P.useRef(null),m=e===`create`,h=n===`sending`,g=r===`disconnected`,_=h||g,v=m?`Create Node`:`Save Changes`,y=m?`Creating...`:`Saving...`,b=m?`Connection disconnected. Refresh the page and create the node again after the app reconnects.`:`Connection disconnected. Refresh the page and edit the node again after the app reconnects.`,x=va(t.nodeType),S=function(e){return ga[e]??_a}(t.nodeType);P.useEffect(()=>{m?u.current?.focus():d.current?.focus();let e=e=>{e.key===`Escape`&&(e.preventDefault(),h||c())};return document.addEventListener(`keydown`,e),()=>{document.removeEventListener(`keydown`,e)}},[m,c,h]),P.useEffect(()=>{let e=p.current;if(!e)return;let t=f.current.get(e);t&&(t.focus(),p.current=null)},[t.properties]);let C=P.useCallback(e=>{e.preventDefault(),_||s()},[_,s]),w=P.useCallback(e=>{o({...t,...e})},[t,o]),T=P.useCallback((e,n)=>{o({...t,properties:t.properties.map(t=>t.id===e?{...t,...n}:t)})},[t,o]),E=P.useCallback(()=>{let e=vr();p.current=e.id,o({...t,properties:[...t.properties,e]})},[t,o]),ee=P.useCallback(e=>{let n=t.properties.filter(t=>t.id!==e);o({...t,properties:n.length>0?n:[vr()]})},[t,o]),D=P.useRef(null),[te,ne]=P.useState(null),re=P.useCallback(()=>{D.current=null,ne(null)},[]),O=P.useCallback(e=>t=>{if(D.current=e,t.dataTransfer){t.dataTransfer.effectAllowed=`move`,t.dataTransfer.setData(`text/plain`,e);let n=t.currentTarget.closest(`[data-row-id]`);n instanceof HTMLElement&&typeof t.dataTransfer.setDragImage==`function`&&t.dataTransfer.setDragImage(n,16,16)}},[]),k=P.useCallback(e=>t=>{D.current!==null&&(t.preventDefault(),t.dataTransfer&&(t.dataTransfer.dropEffect=`move`),ne(t=>t===e?t:e))},[]),A=P.useCallback(e=>{let n=D.current;if(re(),n===null||n===e)return;let r=t.properties.find(e=>e.id===n);if(!r)return;let i=t.properties.filter(e=>e.id!==n),a=i.length;if(e!==null){let t=i.findIndex(t=>t.id===e);t!==-1&&(a=t)}let s=[...i.slice(0,a),r,...i.slice(a)];o({...t,properties:Sr(s)})},[re,t,o]),j=P.useCallback(e=>t=>{D.current!==null&&(t.preventDefault(),A(e))},[A]);return B.jsx(`div`,{className:W.root,children:B.jsxs(`form`,{className:W.card,style:{borderColor:S,"--node-accent":S},"aria-label":m?`Create node`:`Edit node ${t.alias}`,onSubmit:C,children:[B.jsxs(`header`,{className:W.ribbon,children:[B.jsx(`span`,{className:W.ribbonIcon,"aria-hidden":`true`,children:x.icon}),m?B.jsx(`input`,{ref:u,className:W.ribbonAliasInput,value:t.alias,placeholder:`node-alias`,"aria-label":`Node alias`,disabled:_,"aria-invalid":!!a.alias,onChange:e=>w({alias:e.target.value})}):B.jsx(`span`,{className:W.ribbonAlias,children:t.alias}),B.jsx(`span`,{className:W.ribbonBadge,children:x.label}),B.jsx(`button`,{type:`button`,className:W.ribbonClose,"aria-label":`Close node editor`,title:`Close (Esc)`,onClick:c,disabled:h,children:B.jsx(bm,{className:W.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),B.jsxs(`div`,{className:W.body,children:[i&&!g&&B.jsx(`div`,{className:W.message,role:`status`,children:i}),a.command&&B.jsx(`div`,{className:W.errorMessage,role:`alert`,children:a.command}),a.alias&&B.jsx(`div`,{className:W.errorMessage,role:`alert`,children:a.alias}),g&&B.jsx(`div`,{className:W.warningMessage,role:`status`,children:i??b}),l&&B.jsxs(`div`,{className:W.message,role:`note`,children:[`This node carries the graph's `,t.alias.trim()===`root`?`request`:`response`,` contract (`,B.jsx(`code`,{children:`schema`}),`).`,` `,B.jsx(`button`,{type:`button`,className:W.schemaLink,onClick:l,disabled:h,title:`Edit the contract as rows in the Schema panel; this editor closes`,children:`Open the Schema panel…`})]}),B.jsxs(`div`,{className:W.row,children:[B.jsx(`span`,{"aria-hidden":`true`}),B.jsx(`label`,{className:W.rowLabel,htmlFor:`node-edit-type`,children:`type`}),B.jsxs(`div`,{className:W.rowValue,children:[B.jsx(`input`,{id:`node-edit-type`,ref:d,className:W.valueInput,value:t.nodeType,disabled:_,"aria-invalid":!!a.nodeType,onChange:e=>w({nodeType:e.target.value})}),a.nodeType&&B.jsx(`span`,{className:W.errorText,children:a.nodeType})]}),B.jsx(`span`,{className:W.rowSpacer,"aria-hidden":`true`})]}),t.properties.map(e=>{let t=a[lr(e.id,`key`)],n=a[lr(e.id,`value`)];return B.jsxs(`div`,{"data-row-id":e.id,className:te===e.id?`${W.row} ${W.rowDropTarget}`:W.row,onDragOver:k(e.id),onDrop:j(e.id),children:[B.jsx(`span`,{className:W.dragGrip,role:`button`,"aria-label":`Reorder property ${e.key.trim()||`(empty)`}`,title:`Drag to reorder — same keys append as [0], [1], … in row order`,draggable:!_,onDragStart:O(e.id),onDragEnd:re,children:`⠿`}),B.jsxs(`div`,{className:W.rowKey,children:[B.jsx(`input`,{ref:t=>{t?f.current.set(e.id,t):f.current.delete(e.id)},className:W.keyInput,value:e.key,placeholder:`key`,"aria-label":`Property key`,disabled:_,"aria-invalid":!!t,onChange:t=>T(e.id,{key:t.target.value})}),t&&B.jsx(`span`,{className:W.errorText,children:t})]}),B.jsxs(`div`,{className:W.rowValue,children:[B.jsx(`textarea`,{className:W.valueInput,value:e.value,placeholder:`value`,"aria-label":`Property value`,disabled:_,rows:function(e){let t=e.split(`
`).reduce((e,t)=>e+Math.max(1,Math.ceil(t.length/Cm)),0);return Math.min(Math.max(t,xm),Sm)}(e.value),"aria-invalid":!!n,onChange:t=>T(e.id,{value:t.target.value})}),n&&B.jsx(`span`,{className:W.errorText,children:n})]}),B.jsx(`button`,{type:`button`,className:W.removeButton,"aria-label":`Remove property`,disabled:_,onClick:()=>ee(e.id),children:B.jsx(bm,{className:W.removeIcon,"aria-hidden":`true`,focusable:`false`})})]},e.id)}),B.jsx(`div`,{className:te===`end`?`${W.addRow} ${W.rowDropTarget}`:W.addRow,onDragOver:k(`end`),onDrop:j(null),children:B.jsxs(`button`,{type:`button`,className:W.addButton,disabled:_,onClick:E,children:[B.jsx(`span`,{"aria-hidden":`true`,children:`+`}),B.jsx(`span`,{children:`Add Property`})]})})]}),B.jsxs(`footer`,{className:W.footer,children:[B.jsx(`button`,{type:`button`,className:W.secondaryButton,onClick:c,disabled:h,children:`Cancel`}),B.jsx(`button`,{type:`submit`,className:W.primaryButton,disabled:_,children:h?y:v})]})]})})}var G={root:`_root_15u4d_7`,card:`_card_15u4d_17`,ribbon:`_ribbon_15u4d_30`,titleGroup:`_titleGroup_15u4d_41`,title:`_title_15u4d_41`,path:`_path_15u4d_54`,ribbonClose:`_ribbonClose_15u4d_61`,ribbonCloseIcon:`_ribbonCloseIcon_15u4d_90`,body:`_body_15u4d_96`,description:`_description_15u4d_105`,inputHints:`_inputHints_15u4d_112`,inputHintsLabel:`_inputHintsLabel_15u4d_122`,inputHintList:`_inputHintList_15u4d_128`,moreHints:`_moreHints_15u4d_135`,inputHintsNote:`_inputHintsNote_15u4d_147`,dropZone:`_dropZone_15u4d_153`,dropZoneActive:`_dropZoneActive_15u4d_175`,dropZoneIcon:`_dropZoneIcon_15u4d_181`,dropZoneText:`_dropZoneText_15u4d_187`,dropZoneOr:`_dropZoneOr_15u4d_200`,browseButton:`_browseButton_15u4d_207`,fileInputHidden:`_fileInputHidden_15u4d_236`,fileError:`_fileError_15u4d_241`,textareaLabel:`_textareaLabel_15u4d_246`,textarea:`_textarea_15u4d_246`,validationError:`_validationError_15u4d_274`,keyboardHint:`_keyboardHint_15u4d_279`,errorBanner:`_errorBanner_15u4d_284`,footer:`_footer_15u4d_295`,footerActions:`_footerActions_15u4d_305`,formatButton:`_formatButton_15u4d_311`,cancelButton:`_cancelButton_15u4d_312`,uploadButton:`_uploadButton_15u4d_313`,spinner:`_spinner_15u4d_380`,spin:`_spin_15u4d_380`,rows:`_rows_15u4d_396`,rowBlock:`_rowBlock_15u4d_402`,row:`_row_15u4d_396`,rowName:`_rowName_15u4d_414`,rowValue:`_rowValue_15u4d_418`,input:`_input_15u4d_112`,inputInvalid:`_inputInvalid_15u4d_435`,rowType:`_rowType_15u4d_440`,entryRemove:`_entryRemove_15u4d_445`,entryIssue:`_entryIssue_15u4d_450`,linkButton:`_linkButton_15u4d_455`,headers:`_headers_15u4d_480`};function Tm({uploadPath:e,json:t,headers:n,model:r,onSuccess:i,onError:a}){let[o,s]=P.useState(!1),c=P.useRef(null),l=P.useCallback(()=>{c.current?.abort(),c.current=null,s(!1)},[]);return{isUploading:o,upload:P.useCallback(async()=>{c.current?.abort();let o=new AbortController;c.current=o,s(!0);let l=Object.entries(n??{}),u=Object.entries(r??{}),d=t.trim()!==``;try{let n=``;if(d){let r=await fetch(e,{method:`POST`,headers:{"Content-Type":`application/json`},body:t,signal:o.signal});if(n=await r.text(),!r.ok){s(!1),a(`HTTP ${r.status} — ${n}`);return}}let r=[[`header`,l,`mock headers`],[`model`,u,`mock model variables`]];for(let[t,i,c]of r){if(i.length===0)continue;let r=await fetch(`${e}?namespace=${t}`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(Object.fromEntries(i)),signal:o.signal});if(n=await r.text(),!r.ok){s(!1),a(`HTTP ${r.status} — ${n} (${c})`);return}}s(!1),i(n)}catch(e){if(e.name===`AbortError`){s(!1);return}s(!1),a(e.message??`Network error`)}},[e,t,n,r,i,a]),cancel:l}}function Em(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(r.result),r.onerror=()=>n(Error(`Could not read file "${e.name}"`)),r.readAsText(e,`utf-8`)})}function eh(e){let t=e.name.toLowerCase().endsWith(`.json`),n=e.type===`application/json`||e.type===`text/plain`;return!t&&!n?`"${e.name}" does not appear to be a JSON file. Only .json files are accepted.`:null}var th=0;function nh(e){let t=new Map,n=new Set;for(let r of e){let e=r.name.trim();if(e===``){r.value.trim()!==``&&t.set(r.key,`A header value needs a name`);continue}let i=e.toLowerCase();n.has(i)?t.set(r.key,`Duplicate header name '${e}'`):n.add(i)}return t}var rh=0,ih=/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/;function ah(e){switch(e.type){case`number`:return ih.test(e.value.trim())?{value:Number(e.value.trim())}:{issue:`The value is not a number`};case`boolean`:return{value:e.value===`true`};case`json`:try{let t=JSON.parse(e.value);return t===null?{issue:`A JSON value cannot be null`}:{value:t}}catch{return{issue:`The value is not valid JSON`}}default:return{value:e.value}}}function oh(e){let t=new Map,n=new Set;for(let r of e){let e=r.name.trim();if(e===``)r.type!==`boolean`&&r.value.trim()!==``&&t.set(r.key,`A model variable needs a name`);else if(e.startsWith(`.`)||e.endsWith(`.`)||e.includes(`..`))t.set(r.key,`Empty path segment in '${e}'`);else if(n.has(e))t.set(r.key,`Duplicate model variable '${e}'`);else{n.add(e);let i=ah(r).issue;i&&t.set(r.key,i)}}return t}var sh=(navigator.userAgentData?.platform??navigator.platform).toLowerCase().includes(`mac`);function ch({uploadPath:e,onSuccess:t,onClose:n,onError:r,title:i=`⬆️ Upload Mock Data`,description:a,inputPathHints:o=[],inputHeaderHints:s=[],submitLabel:c=`Upload`}){let[l,u]=P.useState(``),[d,f]=P.useState([]),[p,m]=P.useState([]),[h,g]=P.useState(null),[_,v]=P.useState(null),[y,b]=P.useState(!1),x=P.useRef(null),S=P.useRef(null),C=be(l).isJSON,w=l.trim()!==``,T=P.useMemo(()=>nh(d),[d]),E=P.useMemo(()=>{let e={};for(let t of d){let n=t.name.trim();n!==``&&!T.has(t.key)&&(e[n]=t.value)}return e},[d,T]),ee=Object.keys(E).length,D=P.useMemo(()=>oh(p),[p]),te=P.useMemo(()=>{let e={};for(let t of p){let n=t.name.trim();n!==``&&!D.has(t.key)&&(e[n]=ah(t).value)}return e},[p,D]),ne=Object.keys(te).length,re=(w?C:ee+ne>0)&&T.size===0&&D.size===0,{isUploading:O,upload:k,cancel:A}=Tm({uploadPath:e,json:l,headers:E,model:te,onSuccess:n=>t(n,e),onError:e=>{g(e),r(e)}}),j=P.useCallback(()=>{A(),n(e)},[A,n,e]),M=P.useRef(O);P.useEffect(()=>{M.current=O},[O]),P.useEffect(()=>{x.current?.focus();let e=e=>{e.key===`Escape`&&(e.preventDefault(),M.current||j())};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[j]);let N=P.useCallback(()=>{g(null),k()},[k]),ie=P.useCallback(e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),re&&!O&&N())},[re,O,N]),F=P.useCallback(()=>f(e=>[...e,(th+=1,{key:`h${th}`,name:``,value:``})]),[]),I=P.useCallback((e,t)=>{f(n=>n.map(n=>n.key===e?{...n,...t}:n))},[]),L=P.useCallback(e=>{f(t=>t.filter(t=>t.key!==e))},[]),ae=P.useCallback(()=>m(e=>[...e,(rh+=1,{key:`m${rh}`,name:``,type:`text`,value:``})]),[]),R=P.useCallback((e,t)=>{m(n=>n.map(n=>{if(n.key!==e)return n;let r={...n,...t};return r.type===`boolean`&&r.value!==`true`&&r.value!==`false`&&(r.value=`true`),r}))},[]),se=P.useCallback(e=>{m(t=>t.filter(t=>t.key!==e))},[]),ce=P.useCallback(()=>{C&&u(oe(l))},[C,l]),le=P.useCallback(async e=>{v(null),g(null);let t=eh(e);if(t)v(t);else try{let t=await Em(e);if(!be(t).isJSON){v(`"${e.name}" contains invalid JSON.`);return}u(oe(t)),x.current?.focus()}catch(e){v(e.message)}},[]),z=P.useCallback(e=>{e.preventDefault(),e.stopPropagation(),y||b(!0)},[y]),ue=P.useCallback(e=>{e.preventDefault(),e.stopPropagation(),e.currentTarget!==e.target&&e.currentTarget.contains(e.relatedTarget)||b(!1)},[]),de=P.useCallback(e=>{e.preventDefault(),e.stopPropagation(),b(!1);let t=e.dataTransfer.files[0];t&&le(t)},[le]),fe=P.useCallback(e=>{let t=e.target.files?.[0];t&&(le(t),e.target.value=``)},[le]),pe=!C&&w;return B.jsx(`div`,{className:G.root,children:B.jsxs(`section`,{className:G.card,"aria-label":i,children:[B.jsxs(`header`,{className:G.ribbon,children:[B.jsxs(`div`,{className:G.titleGroup,children:[B.jsx(`span`,{className:G.title,children:i}),B.jsx(`span`,{className:G.path,children:e})]}),B.jsx(`button`,{className:G.ribbonClose,onClick:j,"aria-label":`Close upload panel`,title:`Close (Esc)`,disabled:O,children:B.jsx(bm,{className:G.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),B.jsxs(`div`,{className:G.body,children:[a&&B.jsx(`p`,{className:G.description,children:a}),o.length>0&&B.jsxs(`div`,{className:G.inputHints,"aria-label":`Referenced graph input paths`,children:[B.jsx(`span`,{className:G.inputHintsLabel,children:`Referenced input paths`}),B.jsxs(`div`,{className:G.inputHintList,children:[o.slice(0,6).map(e=>B.jsx(`code`,{children:e},e)),o.length>6&&B.jsxs(`span`,{className:G.moreHints,children:[`+`,o.length-6,` more`]})]}),B.jsx(`span`,{className:G.inputHintsNote,children:`Hints are derived from graph references.`})]}),s.length>0&&B.jsxs(`div`,{className:G.inputHints,"aria-label":`Referenced input headers`,children:[B.jsx(`span`,{className:G.inputHintsLabel,children:`Referenced input headers`}),B.jsxs(`div`,{className:G.inputHintList,children:[s.slice(0,6).map(e=>B.jsx(`code`,{children:e===`*`?`input.header (all)`:e},e)),s.length>6&&B.jsxs(`span`,{className:G.moreHints,children:[`+`,s.length-6,` more`]})]}),B.jsx(`span`,{className:G.inputHintsNote,children:`Header names are case-insensitive to the graph.`})]}),B.jsxs(`div`,{className:`${G.dropZone} ${y?G.dropZoneActive:``}`,onDragOver:z,onDragLeave:ue,onDrop:de,"aria-label":`Drop a JSON file here`,children:[B.jsx(`span`,{className:G.dropZoneIcon,children:`📂`}),B.jsxs(`span`,{className:G.dropZoneText,children:[`Drop a `,B.jsx(`code`,{children:`.json`}),` file here`]}),B.jsx(`span`,{className:G.dropZoneOr,children:`— or —`}),B.jsx(`input`,{ref:S,type:`file`,accept:`.json,application/json`,className:G.fileInputHidden,"aria-hidden":`true`,tabIndex:-1,onChange:fe}),B.jsx(`button`,{type:`button`,className:G.browseButton,onClick:()=>S.current?.click(),disabled:O,"aria-label":`Browse for a JSON file`,children:`Browse file…`})]}),_&&B.jsxs(`span`,{className:G.fileError,role:`alert`,children:[`⚠️ `,_]}),B.jsx(`label`,{htmlFor:`mock-upload-textarea`,className:G.textareaLabel,children:`JSON payload (input body)`}),B.jsx(`textarea`,{id:`mock-upload-textarea`,ref:x,className:G.textarea,value:l,onChange:e=>{u(e.target.value),v(null)},onKeyDown:ie,placeholder:`Paste JSON here, or drop / browse a .json file above`,rows:10,spellCheck:!1,"aria-describedby":pe?`mock-upload-validation`:void 0}),pe&&B.jsx(`span`,{id:`mock-upload-validation`,className:G.validationError,role:`status`,children:`⚠️ Invalid JSON — check syntax`}),B.jsx(`span`,{className:G.keyboardHint,children:sh?`⌘+Enter to ${c.toLowerCase()}`:`Ctrl+Enter to ${c.toLowerCase()}`}),B.jsxs(`div`,{className:G.headers,children:[B.jsx(`span`,{className:G.textareaLabel,children:`Input header (optional)`}),B.jsxs(`div`,{className:G.rows,role:`group`,"aria-label":`Mock headers`,children:[d.map(e=>{let t=T.get(e.key);return B.jsxs(`div`,{className:G.rowBlock,children:[B.jsxs(`div`,{className:G.row,children:[B.jsx(`input`,{className:`${G.input} ${G.rowName}${t?` ${G.inputInvalid}`:``}`,type:`text`,value:e.name,onChange:t=>I(e.key,{name:t.target.value}),placeholder:`name`,"aria-label":`Header name`,autoComplete:`off`,spellCheck:!1,disabled:O}),B.jsx(`input`,{className:`${G.input} ${G.rowValue}`,type:`text`,value:e.value,onChange:t=>I(e.key,{value:t.target.value}),placeholder:`value`,"aria-label":`Value of header ${e.name||`(unnamed)`}`,autoComplete:`off`,disabled:O}),B.jsx(`button`,{type:`button`,className:G.entryRemove,onClick:()=>L(e.key),disabled:O,"aria-label":`Remove header ${e.name||`(unnamed)`}`,title:`Remove header`,children:`×`})]}),t&&B.jsxs(`span`,{className:G.entryIssue,role:`alert`,children:[`⚠️ `,t]})]},e.key)}),B.jsx(`button`,{type:`button`,className:G.linkButton,onClick:F,disabled:O,children:`+ Add header`})]}),B.jsx(`span`,{className:G.inputHintsNote,children:`The headers become the instance's input.header as a request delivers them: the names in lower case, and the correlation-ID header (X-Correlation-Id by default) sets model.cid - without one, the header carries the instance's model.cid.`})]}),B.jsxs(`div`,{className:G.headers,children:[B.jsx(`span`,{className:G.textareaLabel,children:`Model variables (optional)`}),B.jsxs(`div`,{className:G.rows,role:`group`,"aria-label":`Mock model variables`,children:[p.map(e=>{let t=D.get(e.key),n=e.name||`(unnamed)`;return B.jsxs(`div`,{className:G.rowBlock,children:[B.jsxs(`div`,{className:G.row,children:[B.jsx(`input`,{className:`${G.input} ${G.rowName}${t?` ${G.inputInvalid}`:``}`,type:`text`,value:e.name,onChange:t=>R(e.key,{name:t.target.value}),placeholder:`name`,"aria-label":`Model variable name`,autoComplete:`off`,spellCheck:!1,disabled:O}),B.jsxs(`select`,{className:`${G.input} ${G.rowType}`,value:e.type,onChange:t=>R(e.key,{type:t.target.value}),"aria-label":`Type of model variable ${n}`,disabled:O,children:[B.jsx(`option`,{value:`text`,children:`text`}),B.jsx(`option`,{value:`number`,children:`number`}),B.jsx(`option`,{value:`boolean`,children:`boolean`}),B.jsx(`option`,{value:`json`,children:`JSON`})]}),e.type===`boolean`?B.jsxs(`select`,{className:`${G.input} ${G.rowValue}`,value:e.value,onChange:t=>R(e.key,{value:t.target.value}),"aria-label":`Value of model variable ${n}`,disabled:O,children:[B.jsx(`option`,{value:`true`,children:`true`}),B.jsx(`option`,{value:`false`,children:`false`})]}):B.jsx(`input`,{className:`${G.input} ${G.rowValue}`,type:`text`,value:e.value,onChange:t=>R(e.key,{value:t.target.value}),placeholder:e.type===`json`?`{"a": 1} or [1, 2]`:`value`,"aria-label":`Value of model variable ${n}`,autoComplete:`off`,spellCheck:!1,disabled:O}),B.jsx(`button`,{type:`button`,className:G.entryRemove,onClick:()=>se(e.key),disabled:O,"aria-label":`Remove model variable ${n}`,title:`Remove model variable`,children:`×`})]}),t&&B.jsxs(`span`,{className:G.entryIssue,role:`alert`,children:[`⚠️ `,t]})]},e.key)}),B.jsx(`button`,{type:`button`,className:G.linkButton,onClick:ae,disabled:O,children:`+ Add model variable`})]}),B.jsxs(`span`,{className:G.inputHintsNote,children:[`Each variable is set as model.`,`{name}`,` after the input header, and the other model variables stay - the state a request's edge would set, which a dry run mocks here. A dotted or indexed name (limits.daily, items[0]) sets a nested value.`]})]}),h&&B.jsxs(`div`,{className:G.errorBanner,role:`alert`,children:[`❌ Upload failed: `,h]})]}),B.jsxs(`footer`,{className:G.footer,children:[B.jsx(`button`,{className:G.formatButton,onClick:ce,disabled:!C||O,title:`Format JSON`,"aria-label":`Format JSON`,children:`Format`}),B.jsxs(`div`,{className:G.footerActions,children:[B.jsx(`button`,{className:G.cancelButton,onClick:j,disabled:O,children:`Cancel`}),B.jsx(`button`,{className:G.uploadButton,onClick:N,disabled:!re||O,"aria-busy":O,children:O?B.jsxs(B.Fragment,{children:[B.jsx(`span`,{className:G.spinner,"aria-hidden":`true`}),` Uploading…`]}):c===`Upload`?`Upload ▶`:c})]})]})]})})}var K={root:`_root_15w3j_7`,card:`_card_15w3j_17`,ribbon:`_ribbon_15w3j_30`,titleGroup:`_titleGroup_15w3j_41`,title:`_title_15w3j_41`,subtitle:`_subtitle_15w3j_54`,ribbonClose:`_ribbonClose_15w3j_61`,ribbonCloseIcon:`_ribbonCloseIcon_15w3j_90`,body:`_body_15w3j_96`,description:`_description_15w3j_105`,empty:`_empty_15w3j_106`,hint:`_hint_15w3j_115`,sectionTitle:`_sectionTitle_15w3j_123`,dropZone:`_dropZone_15w3j_133`,dropZoneActive:`_dropZoneActive_15w3j_153`,dropZoneIcon:`_dropZoneIcon_15w3j_159`,dropZoneText:`_dropZoneText_15w3j_165`,dropZoneOr:`_dropZoneOr_15w3j_178`,browseButton:`_browseButton_15w3j_184`,fileInputHidden:`_fileInputHidden_15w3j_212`,addRow:`_addRow_15w3j_216`,fileErrors:`_fileErrors_15w3j_223`,entryList:`_entryList_15w3j_235`,entry:`_entry_15w3j_235`,entryFlagged:`_entryFlagged_15w3j_255`,entryMain:`_entryMain_15w3j_260`,entryId:`_entryId_15w3j_267`,entryCounts:`_entryCounts_15w3j_274`,entryIssue:`_entryIssue_15w3j_280`,entryRemove:`_entryRemove_15w3j_285`,entryAction:`_entryAction_15w3j_286`,manifestList:`_manifestList_15w3j_323`,manifestRow:`_manifestRow_15w3j_330`,manifestKey:`_manifestKey_15w3j_337`,manifestValue:`_manifestValue_15w3j_343`,fieldLabel:`_fieldLabel_15w3j_349`,inputRow:`_inputRow_15w3j_355`,input:`_input_15w3j_355`,inputInvalid:`_inputInvalid_15w3j_383`,extension:`_extension_15w3j_387`,hintError:`_hintError_15w3j_400`,rows:`_rows_15w3j_404`,rowBlock:`_rowBlock_15w3j_410`,row:`_row_15w3j_404`,rowName:`_rowName_15w3j_422`,rowValue:`_rowValue_15w3j_426`,linkButton:`_linkButton_15w3j_430`,errorBanner:`_errorBanner_15w3j_455`,footer:`_footer_15w3j_466`,footerNote:`_footerNote_15w3j_478`,footerActions:`_footerActions_15w3j_485`,secondaryButton:`_secondaryButton_15w3j_492`,primaryButton:`_primaryButton_15w3j_493`,spinner:`_spinner_15w3j_543`,spin:`_spin_15w3j_543`,warning:`_warning_15w3j_559`,resultCard:`_resultCard_15w3j_568`,kv:`_kv_15w3j_575`,kvKey:`_kvKey_15w3j_583`,mono:`_mono_15w3j_587`,sectionHeader:`_sectionHeader_15w3j_593`,table:`_table_15w3j_600`,statusDeployed:`_statusDeployed_15w3j_614`,statusRefused:`_statusRefused_15w3j_618`,confirmRow:`_confirmRow_15w3j_622`},lh=`/api/graph-set/pack`,uh=`/api/graph-set/unpack`,dh=`/api/graph-set/deploy`,fh=`/api/graph-set/deployed`;function ph(e){return`/api/graph-set/undeploy/${encodeURIComponent(e)}`}var mh=`X-Graph-Set-SHA256`,hh=[`graph.hot.deploy`,`graph.hot.undeploy`],gh=`.pack`,_h=`.json`,vh=`graph_id`,yh=new Set([`format`,`format_version`]),bh=[`version`,`description`];function xh(e){let t=e.trim();return t.toLowerCase().endsWith(_h)?t.slice(0,t.length-5):``}function Sh(e){return e.name.toLowerCase().endsWith(gh)}function Ch(e){return`${e}${gh}`}function wh(e){let t=new Map,n=new Map;for(let t of e)n.set(t.id,(n.get(t.id)??0)+1);for(let r of e)il(r.id)?r.name!==null&&r.name!==r.id?t.set(r.key,`The root node's name "${r.name}" differs from the graph id.`):(n.get(r.id)??0)>1&&t.set(r.key,`Duplicate graph id "${r.id}" - remove one.`):t.set(r.key,`The graph id uses ${rl}; name the file <graph-id>.json.`);return t}function Th(e,t){let n=new Map,r=new Map;for(let t of e){let e=t.name.trim();e!==``&&r.set(e,(r.get(e)??0)+1)}for(let i of e){let e=i.name.trim(),a=i.value.trim();(e!==``||a!==``)&&(e===``?n.set(i.key,`A value needs a field name.`):e===`set`?n.set(i.key,`"set" is written from the set name.`):yh.has(e)?n.set(i.key,`"${e}" is written by the packager.`):(r.get(e)??0)>1?n.set(i.key,`Duplicate field "${e}".`):e===`graph_id`&&a!==``&&!t.has(a)&&n.set(i.key,`"${a}" is not a graph of the set.`))}return n}function Eh(e,t,n){let r={set:e.trim()};for(let e of t){let t=e.name.trim(),n=e.value.trim();t!==``&&n!==``&&(r[t]=n)}let i={};for(let e of n)i[e.id]=e.model;return{manifest:r,graphs:i}}function eg(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function tg(e){if(!eg(e)||!eg(e.manifest)||!eg(e.graphs))throw Error(`The answer is not a graph set: expected 'manifest' and 'graphs'.`);let t={};for(let[n,r]of Object.entries(e.manifest)){if(typeof r!=`string`)throw Error(`Manifest field '${n}' is not text.`);t[n]=r}let n=[];for(let[t,r]of Object.entries(e.graphs)){let e=ll(r);if(!e.ok)throw Error(`Graph '${t}': ${e.error}`);n.push({id:t,model:e.model,name:e.name,nodeCount:e.nodeCount,connectionCount:e.connectionCount})}return{manifest:t,graphs:n}}function ng(e){return typeof e==`string`?e:e==null?``:String(e)}function rg(e){return Array.isArray(e)?e.map(ng):[]}function ig(e,t){return Array.isArray(e)?e.filter(eg).map(e=>{let n={};for(let r of t)e[r]!=null&&(n[r]=ng(e[r]));return n}):[]}function ag(e){if(!eg(e)||typeof e.set!=`string`||typeof e.sha256!=`string`)throw Error(`The answer is not a deployment: expected 'set' and 'sha256'.`);let t=eg(e.advisory)?e.advisory:{},n=eg(e.replaced)?{version:ng(e.replaced.version),sha256:ng(e.replaced.sha256)}:null;return{set:e.set,version:ng(e.version),sha256:e.sha256,graphs:rg(e.graphs),deployedAt:ng(e.deployed_at),changed:e.changed!==!1,replaced:n,routes:ig(t.routes,[`graph`,`route`,`status`,`server`]),extensions:ig(t.extensions,[`graph`,`target`,`status`])}}function og(e){if(!eg(e)||!Array.isArray(e.sets))throw Error(`The answer is not a list of deployed sets: expected 'sets'.`);let t=e.sets.filter(eg).map(e=>({set:ng(e.set),version:ng(e.version),sha256:ng(e.sha256),deployedAt:ng(e.deployed_at),graphs:rg(e.graphs),status:ng(e.status)}));return{location:ng(e.location),sets:t}}function sg(e){return e===503||e===404}async function cg(e){let t=await crypto.subtle.digest(`SHA-256`,e);return Array.from(new Uint8Array(t),e=>e.toString(16).padStart(2,`0`)).join(``)}function lg(e){return e.length>12?`${e.slice(0,12)}…`:e}var ug=`📦 Graph set packaging`,dg=`🚀 Deploy to this engine`;function fg(e,t){return`${e} ${t}${e===1?``:`s`}`}function pg({controller:e,supportsFolderPicker:t}){let{mode:n,busy:r,close:i,leaveInspect:a,entries:o,entryIssues:s,addFiles:c,fileErrors:l,canAddCurrentGraph:u,addCurrentGraph:d,removeEntry:f,clearEntries:p,setName:m,setSetName:h,setNameError:g,rows:_,rowIssues:v,updateRow:y,addRow:b,removeRow:x,canPack:S,pack:C,isPacking:w,packError:T,inspected:E,isReading:ee,importInspectedGraph:D,editInspectedSet:te,openDeploy:ne,leaveDeploy:re,deployed:O,isListing:k,listError:A,hotDeployOff:j,refreshDeployed:M,expectedDigest:N,setExpectedDigest:ie,deployInspected:F,packAndDeploy:I,canPackAndDeploy:L,isDeploying:ae,deployError:oe,lastDeployment:R,lastDigest:se,pendingUndeploy:ce,requestUndeploy:le,cancelUndeploy:z,confirmUndeploy:ue,isUndeploying:de}=e,[fe,pe]=P.useState(!1),[me,he]=P.useState(!1),ge=P.useRef(null),_e=P.useRef(null),ve=P.useId(),ye=P.useId(),be=P.useId(),xe=P.useRef(()=>void 0);xe.current=()=>{r||(n===`inspect`?a():n===`deploy`?re():i())},P.useEffect(()=>{let e=e=>{e.key===`Escape`&&(e.preventDefault(),xe.current())};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[]),P.useEffect(()=>{n===`assemble`&&ge.current?.focus()},[n]);let Se=P.useCallback(e=>{e.preventDefault(),e.stopPropagation(),fe||pe(!0)},[fe]),Ce=P.useCallback(e=>{e.preventDefault(),e.stopPropagation(),e.currentTarget!==e.target&&e.currentTarget.contains(e.relatedTarget)||pe(!1)},[]),we=P.useCallback(e=>{e.preventDefault(),e.stopPropagation(),pe(!1),r||c(e.dataTransfer.files)},[r,c]),Te=P.useCallback(e=>{let t=e.target.files;t&&t.length>0&&c(t),e.target.value=``},[c]),Ee=m.trim(),et=me&&g!==null,tt=Ch(Ee||`set-name`),nt=B.jsxs(`div`,{className:`${K.dropZone} ${fe?K.dropZoneActive:``}`,onDragOver:Se,onDragLeave:Ce,onDrop:we,"aria-label":`Drop graph files or a graph set here`,children:[B.jsx(`span`,{className:K.dropZoneIcon,children:`📂`}),B.jsx(`span`,{className:K.dropZoneText,children:n===`deploy`?B.jsxs(B.Fragment,{children:[`Drop a `,B.jsx(`code`,{children:gh}),` here to deploy it to this engine`]}):B.jsxs(B.Fragment,{children:[`Drop `,B.jsx(`code`,{children:`.json`}),` graph files here, or a `,B.jsx(`code`,{children:gh}),` to inspect`]})}),B.jsx(`span`,{className:K.dropZoneOr,children:`— or —`}),B.jsx(`input`,{ref:_e,type:`file`,multiple:!0,accept:`.json,${gh},application/json,application/octet-stream`,className:K.fileInputHidden,"aria-hidden":`true`,tabIndex:-1,onChange:Te}),B.jsx(`button`,{type:`button`,className:K.browseButton,onClick:()=>_e.current?.click(),disabled:r,"aria-label":`Browse for graph files`,children:`Browse files…`})]});if(n===`inspect`&&E){let{fileName:e,set:t}=E,n=Object.entries(t.manifest);return B.jsx(`div`,{className:K.root,children:B.jsxs(`section`,{className:K.card,"aria-label":`📦 Graph set`,children:[B.jsxs(`header`,{className:K.ribbon,children:[B.jsxs(`div`,{className:K.titleGroup,children:[B.jsx(`span`,{className:K.title,children:`📦 Graph set`}),B.jsx(`span`,{className:K.subtitle,children:e})]}),B.jsx(`button`,{type:`button`,className:K.ribbonClose,onClick:i,"aria-label":`Close graph-set panel`,title:`Close`,disabled:r,children:B.jsx(bm,{className:K.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),B.jsxs(`div`,{className:K.body,children:[B.jsx(`p`,{className:K.description,children:`What the engine read from the file: its manifest and its graphs. Import a graph as the session's draft to review it, or edit the whole set and pack it again.`}),B.jsx(`h3`,{className:K.sectionTitle,children:`Manifest`}),B.jsx(`dl`,{className:K.manifestList,"aria-label":`Manifest`,children:n.map(([e,t])=>B.jsxs(`div`,{className:K.manifestRow,children:[B.jsx(`dt`,{className:K.manifestKey,children:e}),B.jsx(`dd`,{className:K.manifestValue,children:t})]},e))}),B.jsxs(`h3`,{className:K.sectionTitle,children:[`Graphs (`,t.graphs.length,`)`]}),B.jsx(`ul`,{className:K.entryList,"aria-label":`Graphs in the set`,children:t.graphs.map(e=>B.jsxs(`li`,{className:K.entry,children:[B.jsxs(`div`,{className:K.entryMain,children:[B.jsx(`code`,{className:K.entryId,children:e.id}),B.jsxs(`span`,{className:K.entryCounts,children:[fg(e.nodeCount,`node`),` · `,fg(e.connectionCount,`connection`)]})]}),B.jsx(`button`,{type:`button`,className:K.entryAction,onClick:()=>{D(e.id)},title:`Replace the session's draft with this graph (the UI asks first when a graph is loaded)`,children:`Import as draft`})]},e.id))}),nt,l.length>0&&B.jsx(`ul`,{className:K.fileErrors,role:`alert`,children:l.map(e=>B.jsxs(`li`,{children:[`⚠️ `,e]},e))})]}),B.jsxs(`footer`,{className:K.footer,children:[B.jsx(`button`,{type:`button`,className:K.secondaryButton,onClick:a,disabled:r,children:`Back`}),B.jsxs(`div`,{className:K.footerActions,children:[B.jsx(`button`,{type:`button`,className:K.secondaryButton,onClick:()=>{F()},disabled:r,title:`Deploys this package to this engine (hot deployment, when the engine has it on)`,children:`Deploy to this engine`}),B.jsx(`button`,{type:`button`,className:K.primaryButton,onClick:te,disabled:r,title:`Loads this set's graphs and manifest into the editor, replacing its list`,children:`Edit as new set`})]})]})]})})}if(n===`deploy`){let e=O?.sets??[];return B.jsx(`div`,{className:K.root,children:B.jsxs(`section`,{className:K.card,"aria-label":dg,children:[B.jsxs(`header`,{className:K.ribbon,children:[B.jsxs(`div`,{className:K.titleGroup,children:[B.jsx(`span`,{className:K.title,children:dg}),B.jsx(`span`,{className:K.subtitle,children:O?.location??`hot deployment`})]}),B.jsx(`button`,{type:`button`,className:K.ribbonClose,onClick:i,"aria-label":`Close graph-set panel`,title:`Close`,disabled:r,children:B.jsx(bm,{className:K.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),B.jsxs(`div`,{className:K.body,children:[B.jsx(`p`,{className:K.description,children:`A certified graph set goes live on this engine without a restart: the set is named after its main graph, every graph passes the deployment gate, and the set registers all or none. Its subgraphs stay private.`}),j?B.jsxs(`div`,{className:K.warning,role:`status`,children:[`Hot deployment is off on this engine. Turn on `,B.jsx(`code`,{children:hh[0]}),` to deploy and`,` `,B.jsx(`code`,{children:hh[1]}),` to undeploy, then open this view again.`]}):B.jsxs(B.Fragment,{children:[nt,B.jsx(`div`,{className:K.addRow,children:B.jsx(`button`,{type:`button`,className:K.secondaryButton,onClick:()=>{I()},disabled:!L,"aria-busy":w||ae,title:L?`Packs the assembled set on the engine and deploys ${tt} in one step`:`Assemble and name a set in the editor first`,children:w?`Packing…`:ae?`Deploying…`:`Pack and deploy ${tt}`})}),B.jsx(`label`,{className:K.fieldLabel,htmlFor:be,children:`Expected SHA-256 (optional)`}),B.jsx(`input`,{id:be,className:`${K.input} ${K.mono}`,type:`text`,value:N,onChange:e=>ie(e.target.value),placeholder:`the digest the ledger holds for this package`,autoComplete:`off`,spellCheck:!1,disabled:r}),B.jsxs(`p`,{className:K.hint,children:[`Pasted from the field's ledger, it is sent as `,B.jsx(`code`,{children:`X-Graph-Set-SHA256`}),` and the engine refuses other bytes. The digest of the package sent is shown below either way, to record it.`]})]}),l.length>0&&B.jsx(`ul`,{className:K.fileErrors,role:`alert`,children:l.map(e=>B.jsxs(`li`,{children:[`⚠️ `,e]},e))}),oe&&B.jsxs(`div`,{className:K.errorBanner,role:`alert`,children:[`❌ `,oe,se&&B.jsxs(`div`,{className:K.mono,children:[`SHA-256 of the package sent: `,se]})]}),R&&B.jsxs(`div`,{className:K.resultCard,role:`status`,"aria-label":`Last deployment`,children:[B.jsxs(`div`,{className:K.kv,children:[B.jsx(`span`,{className:K.kvKey,children:`set`}),B.jsx(`code`,{children:R.set}),B.jsx(`span`,{className:K.kvKey,children:`version`}),B.jsx(`span`,{children:R.version||`—`}),B.jsx(`span`,{className:K.kvKey,children:`SHA-256`}),B.jsx(`span`,{className:K.mono,children:R.sha256}),B.jsx(`span`,{className:K.kvKey,children:`graphs`}),B.jsx(`span`,{children:R.graphs.join(`, `)}),B.jsx(`span`,{className:K.kvKey,children:`outcome`}),B.jsx(`span`,{children:R.changed?R.replaced?`replaced version ${R.replaced.version||`(none)`} (${lg(R.replaced.sha256)})`:`deployed`:`already deployed with these bytes - nothing changed`})]}),(R.routes.length>0||R.extensions.length>0)&&B.jsxs(B.Fragment,{children:[B.jsx(`h3`,{className:K.sectionTitle,children:`Advisory`}),B.jsxs(`ul`,{className:K.entryList,"aria-label":`Advisory`,children:[R.routes.map(e=>B.jsx(`li`,{className:K.entry,children:B.jsxs(`div`,{className:K.entryMain,children:[B.jsx(`code`,{className:K.entryId,children:e.route}),B.jsxs(`span`,{className:K.entryCounts,children:[`task route in `,e.graph,` · `,e.status,e.server?` via ${e.server}`:``]})]})},`route:${e.graph}:${e.route}`)),R.extensions.map(e=>B.jsx(`li`,{className:K.entry,children:B.jsxs(`div`,{className:K.entryMain,children:[B.jsx(`code`,{className:K.entryId,children:e.target}),B.jsxs(`span`,{className:K.entryCounts,children:[`extension target outside the set, from `,e.graph,` · `,e.status]})]})},`ext:${e.graph}:${e.target}`))]})]})]}),!j&&B.jsxs(B.Fragment,{children:[B.jsxs(`div`,{className:K.sectionHeader,children:[B.jsxs(`h3`,{className:K.sectionTitle,children:[`Deployed sets (`,e.length,`)`]}),B.jsx(`button`,{type:`button`,className:K.linkButton,onClick:()=>{M()},disabled:k||r,children:k?`Reading…`:`Refresh`})]}),A&&B.jsxs(`div`,{className:K.errorBanner,role:`alert`,children:[`❌ `,A]}),e.length===0?B.jsx(`p`,{className:K.empty,children:`No set is deployed in the hot folder of this engine.`}):B.jsxs(`table`,{className:K.table,"aria-label":`Deployed sets`,children:[B.jsx(`thead`,{children:B.jsxs(`tr`,{children:[B.jsx(`th`,{children:`Set`}),B.jsx(`th`,{children:`Version`}),B.jsx(`th`,{children:`SHA-256`}),B.jsx(`th`,{children:`Graphs`}),B.jsx(`th`,{children:`Status`}),B.jsx(`th`,{})]})}),B.jsx(`tbody`,{children:e.map(e=>B.jsxs(`tr`,{children:[B.jsx(`td`,{children:B.jsx(`code`,{children:e.set})}),B.jsx(`td`,{children:e.version||`—`}),B.jsx(`td`,{className:K.mono,title:e.sha256,children:lg(e.sha256)}),B.jsx(`td`,{title:e.graphs.join(`, `),children:e.graphs.length}),B.jsx(`td`,{className:e.status===`deployed`?K.statusDeployed:K.statusRefused,title:e.deployedAt,children:e.status}),B.jsx(`td`,{children:ce===e.set?B.jsxs(`span`,{className:K.confirmRow,role:`group`,"aria-label":`Undeploy ${e.set}?`,children:[B.jsxs(`span`,{children:[`Undeploy `,fg(e.graphs.length,`graph`),`?`]}),B.jsx(`button`,{type:`button`,className:K.entryAction,onClick:()=>{ue()},disabled:de,children:de?`Undeploying…`:`Yes, undeploy`}),B.jsx(`button`,{type:`button`,className:K.linkButton,onClick:z,disabled:de,children:`Keep`})]}):B.jsx(`button`,{type:`button`,className:K.entryAction,onClick:()=>le(e.set),disabled:r,title:`Removes ${e.set} and its ${fg(e.graphs.length,`graph`)} from this engine's hot folder`,children:`Undeploy`})})]},e.set))})]})]})]}),B.jsxs(`footer`,{className:K.footer,children:[B.jsx(`button`,{type:`button`,className:K.secondaryButton,onClick:re,disabled:r,children:`Back`}),B.jsx(`div`,{className:K.footerActions,children:B.jsx(`button`,{type:`button`,className:K.secondaryButton,onClick:i,disabled:r,children:`Close`})})]})]})})}return B.jsx(`div`,{className:K.root,children:B.jsxs(`section`,{className:K.card,"aria-label":ug,children:[B.jsxs(`header`,{className:K.ribbon,children:[B.jsxs(`div`,{className:K.titleGroup,children:[B.jsx(`span`,{className:K.title,children:ug}),B.jsx(`span`,{className:K.subtitle,children:tt})]}),B.jsx(`button`,{type:`button`,className:K.ribbonClose,onClick:i,"aria-label":`Close graph-set panel`,title:`Close (Esc)`,disabled:r,children:B.jsx(bm,{className:K.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),B.jsxs(`div`,{className:K.body,children:[B.jsxs(`p`,{className:K.description,children:[`Graph models packed together as one set, `,B.jsx(`code`,{children:tt}),`, checked by the deployment gate as they are packed. A set deploys all or none through `,B.jsx(`code`,{children:`graphs.yaml`}),`; a set of one graph is how one graph is signed.`]}),nt,B.jsxs(`div`,{className:K.addRow,children:[B.jsx(`button`,{type:`button`,className:K.secondaryButton,onClick:d,disabled:!u||r,title:u?`Adds the graph in the Graph view, named after its graph id`:`Load a graph first`,children:`Add current graph`}),o.length>0&&B.jsx(`button`,{type:`button`,className:K.linkButton,onClick:p,disabled:r,children:`Clear list`})]}),l.length>0&&B.jsx(`ul`,{className:K.fileErrors,role:`alert`,children:l.map(e=>B.jsxs(`li`,{children:[`⚠️ `,e]},e))}),B.jsxs(`h3`,{className:K.sectionTitle,children:[`Graphs (`,o.length,`)`]}),o.length===0?B.jsxs(`p`,{className:K.empty,children:[`No graphs yet. Drop `,B.jsx(`code`,{children:`<graph-id>.json`}),` files or add the current graph.`]}):B.jsx(`ul`,{className:K.entryList,"aria-label":`Graphs in the set`,children:o.map(e=>{let t=s.get(e.key);return B.jsxs(`li`,{className:`${K.entry}${t?` ${K.entryFlagged}`:``}`,children:[B.jsxs(`div`,{className:K.entryMain,children:[B.jsx(`code`,{className:K.entryId,children:e.id||`(no graph id)`}),B.jsxs(`span`,{className:K.entryCounts,children:[fg(e.nodeCount,`node`),` · `,fg(e.connectionCount,`connection`),e.label!==`${e.id}.json`&&B.jsxs(B.Fragment,{children:[` · `,e.label]})]}),t&&B.jsxs(`span`,{className:K.entryIssue,role:`alert`,children:[`⚠️ `,t]})]}),B.jsx(`button`,{type:`button`,className:K.entryRemove,onClick:()=>f(e.key),disabled:r,"aria-label":`Remove ${e.id||e.label} from the set`,title:`Remove from the set`,children:`×`})]},e.key)})}),B.jsx(`h3`,{className:K.sectionTitle,children:`Manifest`}),B.jsx(`label`,{className:K.fieldLabel,htmlFor:ve,children:`Set name`}),B.jsxs(`div`,{className:K.inputRow,children:[B.jsx(`input`,{id:ve,ref:ge,className:`${K.input}${et?` ${K.inputInvalid}`:``}`,type:`text`,value:m,onChange:e=>{h(e.target.value),he(!0)},onBlur:()=>he(!0),"aria-describedby":ye,"aria-invalid":et,autoComplete:`off`,spellCheck:!1,maxLength:80,disabled:r}),B.jsx(`span`,{className:K.extension,"aria-hidden":`true`,children:gh})]}),B.jsx(`p`,{id:ye,className:`${K.hint}${et?` ${K.hintError}`:``}`,role:et?`alert`:void 0,children:et?g:`Required. It names the set and its file, ${tt}.`}),B.jsx(`div`,{className:K.fieldLabel,children:`Fields`}),B.jsxs(`div`,{className:K.rows,role:`group`,"aria-label":`Manifest fields`,children:[_.map(e=>{let t=v.get(e.key);return B.jsxs(`div`,{className:K.rowBlock,children:[B.jsxs(`div`,{className:K.row,children:[B.jsx(`input`,{className:`${K.input} ${K.rowName}${t?` ${K.inputInvalid}`:``}`,type:`text`,value:e.name,onChange:t=>y(e.key,{name:t.target.value}),placeholder:`field`,"aria-label":`Manifest field name`,autoComplete:`off`,spellCheck:!1,disabled:r}),B.jsx(`input`,{className:`${K.input} ${K.rowValue}`,type:`text`,value:e.value,onChange:t=>y(e.key,{value:t.target.value}),placeholder:`value`,"aria-label":`Value of manifest field ${e.name||`(unnamed)`}`,autoComplete:`off`,disabled:r}),B.jsx(`button`,{type:`button`,className:K.entryRemove,onClick:()=>x(e.key),disabled:r,"aria-label":`Remove manifest field ${e.name||`(unnamed)`}`,title:`Remove field`,children:`×`})]}),t&&B.jsxs(`span`,{className:K.entryIssue,role:`alert`,children:[`⚠️ `,t]})]},e.key)}),B.jsx(`button`,{type:`button`,className:K.linkButton,onClick:b,disabled:r,children:`+ Add field`})]}),B.jsxs(`p`,{className:K.hint,children:[`Optional text fields that travel in the manifest, such as `,B.jsx(`code`,{children:`version`}),` and `,B.jsx(`code`,{children:`description`}),`; a blank value is left out. `,B.jsx(`code`,{children:vh}),` names the set's entry-point graph.`]}),T&&B.jsxs(`div`,{className:K.errorBanner,role:`alert`,children:[`❌ `,T]})]}),B.jsxs(`footer`,{className:K.footer,children:[B.jsx(`span`,{className:K.footerNote,children:t?`The next dialog picks the folder.`:`The browser saves it to its download folder.`}),B.jsxs(`div`,{className:K.footerActions,children:[B.jsx(`button`,{type:`button`,className:K.secondaryButton,onClick:i,disabled:r,children:`Cancel`}),B.jsx(`button`,{type:`button`,className:K.secondaryButton,onClick:ne,disabled:r,title:`Deploy a set to this engine without a restart, or see what is deployed`,children:`Deploy…`}),B.jsx(`button`,{type:`button`,className:K.primaryButton,onClick:()=>{he(!0),C()},disabled:!S,"aria-busy":w,title:S?`Packs the set on the engine and saves ${tt}`:`Add a graph and name the set first`,children:w?B.jsxs(B.Fragment,{children:[B.jsx(`span`,{className:K.spinner,"aria-hidden":`true`}),` Packing…`]}):ee?B.jsxs(B.Fragment,{children:[B.jsx(`span`,{className:K.spinner,"aria-hidden":`true`}),` Reading…`]}):`Pack and download`})]})]})]})})}var q={root:`_root_7s9c5_8`,card:`_card_7s9c5_18`,ribbon:`_ribbon_7s9c5_31`,titleGroup:`_titleGroup_7s9c5_42`,title:`_title_7s9c5_42`,subtitle:`_subtitle_7s9c5_55`,ribbonClose:`_ribbonClose_7s9c5_62`,ribbonCloseIcon:`_ribbonCloseIcon_7s9c5_91`,tabs:`_tabs_7s9c5_97`,tab:`_tab_7s9c5_97`,tabActive:`_tabActive_7s9c5_131`,tabNode:`_tabNode_7s9c5_138`,dirtyDot:`_dirtyDot_7s9c5_144`,body:`_body_7s9c5_153`,description:`_description_7s9c5_162`,empty:`_empty_7s9c5_163`,hint:`_hint_7s9c5_172`,sectionTitle:`_sectionTitle_7s9c5_173`,issueList:`_issueList_7s9c5_174`,sectionHeader:`_sectionHeader_7s9c5_182`,loading:`_loading_7s9c5_225`,rows:`_rows_7s9c5_235`,rowCard:`_rowCard_7s9c5_241`,rowFlagged:`_rowFlagged_7s9c5_251`,rowLine:`_rowLine_7s9c5_256`,input:`_input_7s9c5_263`,select:`_select_7s9c5_264`,inputInvalid:`_inputInvalid_7s9c5_287`,pathInput:`_pathInput_7s9c5_291`,typeSelect:`_typeSelect_7s9c5_296`,itemSelect:`_itemSelect_7s9c5_301`,descriptionInput:`_descriptionInput_7s9c5_306`,exampleInput:`_exampleInput_7s9c5_311`,requiredLabel:`_requiredLabel_7s9c5_315`,chips:`_chips_7s9c5_331`,chip:`_chip_7s9c5_331`,chipDeclared:`_chipDeclared_7s9c5_353`,chipDiscovered:`_chipDiscovered_7s9c5_358`,chipRun:`_chipRun_7s9c5_362`,chipNew:`_chipNew_7s9c5_367`,chipConstraints:`_chipConstraints_7s9c5_371`,rowIssue:`_rowIssue_7s9c5_378`,removeButton:`_removeButton_7s9c5_383`,linkButton:`_linkButton_7s9c5_412`,errorBanner:`_errorBanner_7s9c5_437`,warningBanner:`_warningBanner_7s9c5_452`,footer:`_footer_7s9c5_462`,footerTools:`_footerTools_7s9c5_473`,footerActions:`_footerActions_7s9c5_480`,secondaryButton:`_secondaryButton_7s9c5_487`,primaryButton:`_primaryButton_7s9c5_488`,spinner:`_spinner_7s9c5_538`,spin:`_spin_7s9c5_538`,spinnerDark:`_spinnerDark_7s9c5_549`};async function mg(e){let t=await e.text();try{let e=JSON.parse(t);if(typeof e.message==`string`)return e.message}catch{}return t||`HTTP ${e.status}`}var hg=[``,`string`,`number`,`integer`,`boolean`,`object`,`array`],gg=[``,`string`,`number`,`integer`,`boolean`],_g=[``,`string`,`number`,`integer`,`boolean`],vg=new Set([`type`,`properties`,`required`,`items`,`description`,`example`]),yg={input:`root`,output:`end`},bg=`schema`;function xg(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function Sg(e,t){if(!xg(e)||!Array.isArray(e.paths))throw Error(`The contract view has no '${t}' part.`);let n=[];for(let t of e.paths){if(!xg(t)||typeof t.path!=`string`)continue;let e=t.origin===`declared`||t.origin===`both`?t.origin:`discovered`;n.push({path:t.path,type:typeof t.type==`string`?t.type:void 0,origin:e,required:t.required===!0,usedBy:Array.isArray(t.usedBy)?t.usedBy.filter(e=>typeof e==`string`):[]})}return{declared:e.declared===!0,schema:xg(e.schema)?e.schema:void 0,paths:n}}function Cg(e){if(!xg(e)||typeof e.graph!=`string`||!xg(e.input)||!xg(e.output))throw Error(`The answer is not a graph contract: expected 'graph', 'input' and 'output'.`);let t=Array.isArray(e.output.status)?e.output.status.filter(e=>typeof e==`number`):[];return{graph:e.graph,purpose:typeof e.purpose==`string`?e.purpose:void 0,input:{body:Sg(e.input.body,`input.body`),header:Sg(e.input.header,`input.header`)},output:{body:Sg(e.output.body,`output.body`),header:Sg(e.output.header,`output.header`),status:t},issues:Array.isArray(e.issues)?e.issues.filter(e=>typeof e==`string`):[]}}var wg=/^([A-Za-z0-9_-]+)(\[\])?$/,Tg=/^[A-Za-z0-9_-]+$/,Eg=`dot-separated names of letters, digits, hyphen or underscore, with [] after an array`,e_=`letters, digits, hyphen or underscore`;function t_(e){let t=e.trim();if(t===``)return null;let n=[];for(let e of t.split(`.`)){let t=e.match(wg);if(!t)return null;n.push({name:t[1],array:t[2]!==void 0})}return n}function n_(e){return Tg.test(e.trim())}function r_(e,t){let n=`${t}.`;return(e.startsWith(n)?e.slice(n.length):e).replace(/\[(\*|\d+)\]/g,`[]`)}function i_(e,t){let n=t_(t);if(!e||!n)return;let r=e;for(let e of n){let t=r?.properties,n=xg(t)?t[e.name]:void 0;if(!xg(n))return;r=n,e.array&&(r=xg(r.items)?r.items:{})}return r}function a_(e,t){let n=function(e){let t=e.lastIndexOf(`.`);return t<0?null:e.slice(0,t)}(t),r=n===null?e:i_(e,n),i=t_(t);if(!r||!i)return!1;let a=i[i.length-1].name;return Array.isArray(r.required)&&r.required.includes(a)}function o_(e,t){return typeof e==`string`&&t.includes(e)?e:``}function s_(e){let t=e?.items,n=xg(t)?t.type:void 0;return typeof n==`string`&&_g.includes(n)?n:``}function c_(e){return e==null?``:typeof e==`string`?e:typeof e==`number`||typeof e==`boolean`?String(e):JSON.stringify(e)}function l_(e){let t={};if(!e)return t;for(let[n,r]of Object.entries(e))vg.has(n)||(t[n]=r);return t}function u_(e,t,n,r,i){let a=n===`header`?gg:hg,o=[],s=new Set;for(let n of e.paths){let c=r_(n.path,r);if(s.has(c))continue;s.add(c);let l=c.endsWith(`[]`)?c.slice(0,-2):c,u=i_(t,l),d=i_(e.schema,l),f=o_(n.type??d?.type,a);o.push({key:i(),path:c,type:c.endsWith(`[]`)?`array`:f,itemType:c.endsWith(`[]`)?s_(u)||s_(d):``,required:n.required===!0||a_(t,c),description:c_(u?.description),example:c_(u?.example),source:n.origin,usedBy:n.usedBy??[],constraints:l_(u)})}return o}var d_=80;function f_(e){return typeof e==`string`?`string`:typeof e==`boolean`?`boolean`:typeof e==`number`?Number.isInteger(e)?`integer`:`number`:``}function p_(e){if(e==null||typeof e==`object`)return``;let t=String(e);return t.length>d_?`${t.slice(0,79)}…`:t}function m_(e,t,n,r,i){if(xg(t))for(let[a,o]of Object.entries(t)){if(!Tg.test(a))continue;let t=e?`${e}.${a}`:a;if(i===`header`)n.push(h_(r(),t,`string`,``,p_(o)));else if(Array.isArray(o)){let e=o.find(e=>e!=null),a=xg(e)?``:f_(e);if(n.push(h_(r(),`${t}[]`,`array`,a,``)),xg(e)){let e={};for(let t of o)if(xg(t))for(let[n,r]of Object.entries(t))n in e||(e[n]=r);m_(`${t}[]`,e,n,r,i)}}else xg(o)?(n.push(h_(r(),t,`object`,``,``)),m_(t,o,n,r,i)):n.push(h_(r(),t,f_(o),``,p_(o)))}}function h_(e,t,n,r,i){return{key:e,path:t,type:n,itemType:r,required:!1,description:``,example:i,source:`run`,usedBy:[],constraints:{}}}function g_(e,t,n){let r=[];return m_(``,e,r,n,t),r}function __(e,t){let n=0,r=new Map(e.map(e=>[e.path,e])),i=e.map(e=>({...e}));for(let e of t){let t=r.get(e.path);if(!t){i.push(e),n++;continue}let a=i.find(e=>e.key===t.key),o=!1,s=!1;a.type===``&&e.type!==``&&(a.type=e.type,o=!0),a.type===`array`&&a.itemType===``&&e.itemType!==``&&(a.itemType=e.itemType,o=!0),a.example===``&&e.example!==``&&(a.example=e.example,s=!0),(o||s)&&n++,o&&a.source===`discovered`&&(a.source=`run`)}return{rows:i,changed:n}}function v_(e,t){let n=new Map,r=new Map;for(let t of e){let e=t.path.trim();e!==``&&r.set(e,(r.get(e)??0)+1)}for(let i of e){let a=i.path.trim();a===``?n.set(i.key,t===`header`?`A header name is required.`:`A path is required.`):t===`header`?n_(a)?gg.includes(i.type)?(r.get(a)??0)>1&&n.set(i.key,`Duplicate header "${a}".`):n.set(i.key,`A header is text: string, number, integer or boolean.`):n.set(i.key,`A header name uses ${e_}.`):t_(a)?(r.get(a)??0)>1?n.set(i.key,`Duplicate path "${a}".`):a.endsWith(`[]`)&&i.type!==`array`?n.set(i.key,`A path ending in [] is an array.`):!a.endsWith(`[]`)&&i.type===`array`?n.set(i.key,`An array path ends in [] - items[] for a list of items.`):i.type!==``&&i.type!==`object`&&i.type!==`array`&&e.some(e=>e!==i&&e.path.trim().startsWith(`${a}.`))?n.set(i.key,`"${a}" has nested paths, so its type is object (or leave it blank).`):i.type===`array`&&i.itemType!==``&&e.some(e=>e!==i&&e.path.trim().startsWith(`${a}.`))&&n.set(i.key,`"${a}" has nested paths, so its items are objects - clear the item type.`):n.set(i.key,`A path uses ${Eg}.`)}return n}function y_(e){return{row:null,array:e,children:new Map}}function b_(e,t){let n=e.row,r={},i={},a=[];for(let[n,r]of e.children)i[n]=b_(r,t),r.row?.required&&a.push(n);let o=e.children.size>0;if(e.array){if(r.type=`array`,o){let e={type:`object`,properties:i};a.length>0&&(e.required=a),r.items=e}else n&&n.itemType!==``?r.items={type:n.itemType}:n&&xg(n.constraints.items)&&(r.items=n.constraints.items)}else{let e=n?.type??``;o||e===`object`?(r.type=`object`,o&&(r.properties=i),a.length>0&&(r.required=a)):e!==``&&(r.type=e)}if(n){n.description.trim()!==``&&(r.description=n.description.trim()),n.example.trim()!==``&&(r.example=n.example.trim());for(let[e,t]of Object.entries(n.constraints))e===`items`&&`items`in r||e in r||(r[e]=t)}return r}function x_(e,t){let n=e.filter(e=>e.path.trim()!==``);if(n.length===0)return null;let r=y_(!1);for(let e of n){let n=t===`header`?[{name:e.path.trim(),array:!1}]:t_(e.path.trim());if(!n)continue;let i=r;for(let e of n){let t=i.children.get(e.name);t?e.array&&(t.array=!0):(t=y_(e.array),i.children.set(e.name,t)),i=t}i.row=e}return b_(r,t)}function S_(e,t){let n={};return e&&(n.body=e),t&&(n.header=t),Object.keys(n).length>0?n:null}var C_=`'''`;function w_(e,t,n){if(t!=null){if(Array.isArray(t))for(let r of t){if(r==null||typeof r==`object`)throw Error(`'${e}' holds a list of objects, which the node grammar cannot carry.`);n.push(vr(`${e}[]`,T_(e,r)))}else if(xg(t))for(let[r,i]of Object.entries(t)){if(!Tg.test(r))throw Error(`'${e}.${r}' - a property name uses ${e_}.`);w_(`${e}.${r}`,i,n)}else n.push(vr(e,T_(e,t)))}}function T_(e,t){let n=typeof t==`string`?t:String(t);if(n.includes(C_))throw Error(`'${e}' contains ''' which the node grammar cannot carry.`);return n}function E_(e,t=bg){let n=[];return w_(t,e,n),n}function e1(e){let t=e?.properties[bg];return xg(t)?t:void 0}function t1(e){return Object.entries(e).map(([e,t])=>{if(Array.isArray(t))return`${e} (${t.length})`;if(xg(t))return e;let n=String(t);return n.length>16?e:`${e} ${n}`}).join(` · `)}function n1(e,t){let n=Tr(e);if(!n.valid||!n.formState)throw Error(n.message??`The node cannot be edited from the Schema panel.`);let r=n.formState.properties.filter(e=>e.key.trim()!==``&&!function(e){let t=e.trim();return t===`schema`||t.startsWith(`schema.`)||t.startsWith(`schema[`)}(e.key)),i=t?E_(t):[];return ri({...n.formState,properties:[...r,...i]},e.alias)}function r1(e){return`/api/openapi/session/${e}?view=contract`}function i1(e){return`/api/openapi/session/${e}`}function a1(e,t){return`/api/inspect/${e}/${t}`}var o1=1e4,s1=[`input.body`,`input.header`,`output.body`,`output.header`];function c1(e,t){return`${e}.${t}`}var l1={"input.body":[],"input.header":[],"output.body":[],"output.header":[]},u1={input:!1,output:!1};function d1(e,t){let n=(e.headers.get(`Content-Disposition`)??``).match(/filename="?([^";]+)"?/);return n?`${al(n[1].replace(/\.ya?ml$/i,``))}.yaml`:t}function f1({addToast:e,sessionId:t,connected:n,graphData:r,graphName:i,bus:a,sendRawText:o}){let s=P.useRef(1),c=P.useCallback(()=>s.current++,[]),[l,u]=P.useState(!1),[d,f]=P.useState(`input`),[p,m]=P.useState(null),[h,g]=P.useState(!1),[_,v]=P.useState(null),[y,b]=P.useState(l1),[x,S]=P.useState(u1),[C,w]=P.useState(!1),[T,E]=P.useState(!1),[ee,D]=P.useState(null),[te,ne]=P.useState(!1),re=P.useRef(r);re.current=r;let O=P.useRef(y);O.current=y;let k=P.useRef(x);k.current=x;let A=P.useRef(l);A.current=l;let j=P.useRef(null),M=P.useRef(null),N=P.useCallback(e=>r?.nodes.find(t=>t.alias===yg[e])??null,[r]),ie=P.useCallback(()=>{j.current&&=(clearTimeout(j.current.timer),null),E(!1)},[]),F=P.useCallback(async(e=!1)=>{if(t===null){v(`The session id is not known yet.`);return}M.current?.abort();let n=new AbortController;M.current=n,g(!0),v(null);try{let r=await fetch(r1(t),{headers:{Accept:`application/json`},signal:n.signal});if(!r.ok){v(await mg(r));return}let i=Cg(await r.json());if(!e&&(k.current.input||k.current.output))return;let a=re.current,o=e1(a?.nodes.find(e=>e.alias===yg.input)),s=e1(a?.nodes.find(e=>e.alias===yg.output)),l=(e,t)=>e&&typeof e[t]==`object`&&e[t]!==null?e[t]:void 0;m(i),b({"input.body":u_(i.input.body,l(o,`body`),`body`,`input.body`,c),"input.header":u_(i.input.header,l(o,`header`),`header`,`input.header`,c),"output.body":u_(i.output.body,l(s,`body`),`body`,`output.body`,c),"output.header":u_(i.output.header,l(s,`header`),`header`,`output.header`,c)}),S(u1),D(null)}catch(e){if(e.name===`AbortError`)return;v(`The contract could not be read: ${e.message}`)}finally{M.current===n&&(M.current=null),g(!1)}},[t,c]),I=P.useRef(F);I.current=F,P.useEffect(()=>()=>{M.current?.abort()},[]),P.useEffect(()=>{m(null),b(l1),S(u1),v(null),ie()},[t,ie]);let L=P.useCallback((e=`input`)=>{f(e),u(!0);let t=k.current;!t.input&&!t.output&&I.current()},[]),ae=P.useCallback(()=>{M.current?.abort(),M.current=null,g(!1),u(!1)},[]),oe=P.useCallback(()=>{I.current(!0)},[]);P.useEffect(()=>a.on(`graph.mutation`,()=>{if(!A.current)return;let e=k.current;e.input||e.output||j.current||I.current()}),[a]);let R=P.useCallback(e=>{let t=e.startsWith(`input`)?`input`:`output`;S(e=>e[t]?e:{...e,[t]:!0}),D(null)},[]),se=P.useCallback((e,t,n)=>{b(r=>({...r,[e]:r[e].map(e=>e.key===t?{...e,...n}:e)})),R(e)},[R]),ce=P.useCallback(e=>{let t=e.endsWith(`header`)?`string`:``;b(n=>({...n,[e]:[...n[e],{key:c(),path:``,type:t,itemType:``,required:!1,description:``,example:``,source:`new`,usedBy:[],constraints:{}}]})),R(e)},[c,R]),le=P.useCallback((e,t)=>{b(n=>({...n,[e]:n[e].filter(e=>e.key!==t)})),R(e)},[R]),z=P.useMemo(()=>({"input.body":v_(y[`input.body`],`body`),"input.header":v_(y[`input.header`],`header`),"output.body":v_(y[`output.body`],`body`),"output.header":v_(y[`output.header`],`header`)}),[y]),ue=P.useCallback(e=>(p?.issues??[]).filter(t=>t.startsWith(`${e}.`)),[p]),de=P.useCallback(async()=>{if(t===null)e(`The session id is not known yet.`,`error`);else{w(!0);try{let n=await Promise.all(s1.map(async e=>{let n=await fetch(a1(t,e),{headers:{Accept:`application/json`}});if(n.status===404)return null;if(!n.ok)throw Error(await mg(n));return(await n.json()).outcome??null}));if(n.every(e=>e===null)){e(`No instance data yet - Instantiate, Upload and Run first.`,`info`);return}let r=0,i={input:!1,output:!1},a={...O.current};s1.forEach((e,t)=>{let o=n[t];if(o===null)return;let s=e.endsWith(`header`)?`header`:`body`,l=__(a[e],g_(o,s,c));l.changed>0&&(a[e]=l.rows,r+=l.changed,i[e.startsWith(`input`)?`input`:`output`]=!0)}),r===0?e(`The last run adds nothing: every row already has its type and example.`,`info`):(b(a),S(e=>({input:e.input||i.input,output:e.output||i.output})),D(null),e(`${r} row${r===1?``:`s`} filled from the last run - review and Save.`,`success`))}catch(t){e(`Fill from last run failed: ${t.message}`,`error`)}finally{w(!1)}}},[t,e,c]),fe=z[c1(d,`body`)].size+z[c1(d,`header`)].size,B=n&&x[d]&&fe===0&&!T&&!h&&N(d)!==null,pe=P.useCallback(()=>{if(!B)return;let e=N(d),t;if(e){try{t=n1(e,S_(x_(y[c1(d,`body`)],`body`),x_(y[c1(d,`header`)],`header`)))}catch(e){D(e.message);return}D(null),o(t)?(E(!0),j.current={side:d,alias:e.alias,timer:setTimeout(()=>{j.current=null,E(!1),D(`The engine did not answer within ${o1/1e3} s - check the console.`)},o1)}):D(`The command was not sent because the WebSocket is not open. Your rows are kept.`)}},[B,N,d,y,o]);P.useEffect(()=>a.on(`minigraph.nodeAction.textResult`,t=>{let n=j.current;if(!n)return;let r=t.action===`edit-node`&&t.alias===n.alias,i=t.status===`error`&&t.action===null;(r||i)&&(ie(),t.status===`accepted`?(S(e=>({...e,[n.side]:!1})),e(`Schema of node ${n.alias} saved`,`success`),I.current()):D(t.message))}),[a,e,ie]),P.useEffect(()=>()=>{j.current&&clearTimeout(j.current.timer)},[]);let me=P.useCallback(async()=>{if(t===null)e(`The session id is not known yet.`,`error`);else{ne(!0);try{let n=await fetch(i1(t),{headers:{Accept:`application/yaml`}});if(!n.ok){e(`The document could not be read - ${await mg(n)}`,`error`);return}let r=await _l(await n.text(),d1(n,`${al(i)}.yaml`));r.saved&&e(`OpenAPI document saved as ${r.fileName}`,`success`)}catch(t){e(`Download failed: ${t.message}`,`error`)}finally{ne(!1)}}},[t,i,e]);return{isOpen:l,open:L,close:ae,side:d,setSide:f,busy:T||C||te,contract:p,isLoading:h,loadError:_,reload:oe,rows:y,issues:z,dirty:x,updateRow:se,addRow:ce,removeRow:le,nodeOf:N,issuesOf:ue,fillFromRun:de,isFilling:C,save:pe,canSave:B,isSaving:T,saveError:ee,download:me,isDownloading:te}}var p1=`📐 Graph schema`,m1={input:`Input`,output:`Output`},h1={input:`request`,output:`response`},g1={declared:`declared`,discovered:`discovered`,both:`declared`,run:`from last run`,new:`new`},_1={declared:q.chipDeclared,discovered:q.chipDiscovered,both:q.chipDeclared,run:q.chipRun,new:q.chipNew};function v1(e){let t=e.usedBy.length>0?`Referenced by ${e.usedBy.join(`, `)}`:`Not referenced by the model`;switch(e.source){case`declared`:return`Declared on the node. ${t}.`;case`both`:return`Declared on the node and discovered in the model. ${t}.`;case`discovered`:return`Discovered in the model, not declared yet. ${t}.`;case`run`:return`Typed from the instance's last run.`;default:return`Added here; saved with the declaration.`}}function y1({controller:e,graphName:t,supportsFolderPicker:n}){let{side:r,setSide:i,busy:a,close:o,contract:s,isLoading:c,loadError:l,reload:u,rows:d,issues:f,dirty:p,updateRow:m,addRow:h,removeRow:g,nodeOf:_,issuesOf:v,fillFromRun:y,isFilling:b,save:x,canSave:S,isSaving:C,saveError:w,download:T,isDownloading:E}=e,ee=P.useRef(()=>void 0);ee.current=()=>{a||o()},P.useEffect(()=>{let e=e=>{e.key===`Escape`&&(e.preventDefault(),ee.current())};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[]);let D=_(r),te=yg[r],ne=v(r),re=t?.trim()||s?.graph||`draft`,O=e=>{let t=c1(r,e),n=d[t],i=f[t],o=e===`header`?gg:hg,s=`${r}.${e}`,c=e===`header`?`header`:`path`;return B.jsxs(B.Fragment,{children:[B.jsxs(`div`,{className:q.sectionHeader,children:[B.jsxs(`h3`,{className:q.sectionTitle,children:[e===`header`?`Headers`:`Body`,` `,B.jsx(`code`,{children:s})]}),B.jsxs(`span`,{className:q.hint,children:[n.length,` `,c,n.length===1?``:`s`]})]}),n.length===0?B.jsx(`p`,{className:q.empty,children:e===`header`?B.jsxs(B.Fragment,{children:[`No header. Add one when the `,h1[r],` carries a header the graph `,r===`input`?`reads`:`sets`,`.`]}):B.jsx(B.Fragment,{children:`No path. Add one, or Fill from last run after a dry run.`})}):B.jsx(`div`,{className:q.rows,role:`group`,"aria-label":`${s} rows`,children:n.map(n=>{let s=i.get(n.key),l=n.path.trim()||`(new ${c})`,u=t1(n.constraints);return B.jsxs(`div`,{className:`${q.rowCard}${s?` ${q.rowFlagged}`:``}`,children:[B.jsxs(`div`,{className:q.rowLine,children:[B.jsx(`input`,{className:`${q.input} ${q.pathInput}${s?` ${q.inputInvalid}`:``}`,type:`text`,value:n.path,onChange:e=>m(t,n.key,{path:e.target.value}),placeholder:e===`header`?`X-Header-Name`:`path, items[] for a list`,"aria-label":e===`header`?`Header name`:`Path`,"aria-invalid":!!s,autoComplete:`off`,spellCheck:!1,disabled:a}),B.jsx(`select`,{className:`${q.select} ${q.typeSelect}`,value:n.type,onChange:e=>m(t,n.key,{type:e.target.value}),"aria-label":`Type of ${l}`,disabled:a,children:o.map(e=>B.jsx(`option`,{value:e,children:e===``?`(any)`:e},e))}),n.type===`array`&&B.jsx(`select`,{className:`${q.select} ${q.itemSelect}`,value:n.itemType,onChange:e=>m(t,n.key,{itemType:e.target.value}),"aria-label":`Item type of ${l}`,title:`The element type of the list; leave it blank for objects described by nested paths`,disabled:a,children:_g.map(e=>B.jsx(`option`,{value:e,children:e===``?`of …`:`of ${e}`},e))}),B.jsxs(`label`,{className:q.requiredLabel,title:r===`input`?`A missing value fails validation`:`Always present in the response`,children:[B.jsx(`input`,{type:`checkbox`,checked:n.required,onChange:e=>m(t,n.key,{required:e.target.checked}),"aria-label":`Required ${l}`,disabled:a}),`req`]}),B.jsx(`button`,{type:`button`,className:q.removeButton,onClick:()=>g(t,n.key),disabled:a,"aria-label":`Remove ${l}`,title:`Remove from the declaration`,children:`×`})]}),B.jsxs(`div`,{className:q.rowLine,children:[B.jsx(`input`,{className:`${q.input} ${q.descriptionInput}`,type:`text`,value:n.description,onChange:e=>m(t,n.key,{description:e.target.value}),placeholder:`description`,"aria-label":`Description of ${l}`,autoComplete:`off`,disabled:a}),B.jsx(`input`,{className:`${q.input} ${q.exampleInput}`,type:`text`,value:n.example,onChange:e=>m(t,n.key,{example:e.target.value}),placeholder:`example`,"aria-label":`Example of ${l}`,autoComplete:`off`,spellCheck:!1,disabled:a})]}),B.jsxs(`div`,{className:q.chips,children:[B.jsx(`span`,{className:`${q.chip} ${_1[n.source]}`,title:v1(n),children:g1[n.source]}),n.usedBy.length>0&&B.jsxs(`span`,{className:q.chip,title:`Referenced by ${n.usedBy.join(`, `)}`,children:[`used by `,n.usedBy.length===1?n.usedBy[0]:`${n.usedBy.length} nodes`]}),u!==``&&B.jsx(`span`,{className:`${q.chip} ${q.chipConstraints}`,title:`Carried unchanged - edit in the node editor:
${JSON.stringify(n.constraints,null,1)}`,children:u}),s&&B.jsxs(`span`,{className:q.rowIssue,role:`alert`,children:[`⚠️ `,s]})]})]},n.key)})}),B.jsxs(`button`,{type:`button`,className:q.linkButton,onClick:()=>h(t),disabled:a,children:[`+ Add `,c]})]})};return B.jsx(`div`,{className:q.root,children:B.jsxs(`section`,{className:q.card,"aria-label":p1,children:[B.jsxs(`header`,{className:q.ribbon,children:[B.jsxs(`div`,{className:q.titleGroup,children:[B.jsx(`span`,{className:q.title,children:p1}),B.jsxs(`span`,{className:q.subtitle,children:[re,` · node `,te]})]}),B.jsx(`button`,{type:`button`,className:q.ribbonClose,onClick:o,"aria-label":`Close schema panel`,title:`Close (Esc)`,disabled:a,children:B.jsx(bm,{className:q.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),B.jsx(`div`,{className:q.tabs,role:`tablist`,"aria-label":`Contract side`,children:[`input`,`output`].map(e=>B.jsxs(`button`,{type:`button`,role:`tab`,className:`${q.tab}${r===e?` ${q.tabActive}`:``}`,"aria-selected":r===e,onClick:()=>i(e),title:`The ${h1[e]}: schema on node ${yg[e]}`,children:[m1[e],` `,B.jsx(`span`,{className:q.tabNode,children:yg[e]}),p[e]&&B.jsx(`span`,{className:q.dirtyDot,"aria-label":`unsaved`,title:`Unsaved changes`})]},e))}),B.jsxs(`div`,{className:q.body,role:`tabpanel`,"aria-label":`${m1[r]} contract`,children:[B.jsx(`p`,{className:q.description,children:r===`input`?B.jsxs(B.Fragment,{children:[`The request contract, `,B.jsx(`code`,{children:`schema`}),` on the root node: `,B.jsx(`code`,{children:`input.body`}),` is validated against it on every run, before anything else - a bad request never reaches the graph. Headers are matched by name, case-insensitively.`]}):B.jsxs(B.Fragment,{children:[`The response contract, `,B.jsx(`code`,{children:`schema`}),` on the end node: documentary - it describes `,B.jsx(`code`,{children:`output.body`}),` and `,B.jsx(`code`,{children:`output.header`}),` in the OpenAPI document and is never enforced.`]})}),l&&B.jsxs(`div`,{className:q.errorBanner,role:`alert`,children:[B.jsxs(`span`,{children:[`❌ `,l]}),B.jsx(`button`,{type:`button`,className:q.linkButton,onClick:u,disabled:c,children:`Retry`})]}),c&&B.jsxs(`p`,{className:q.loading,children:[B.jsx(`span`,{className:`${q.spinner} ${q.spinnerDark}`,"aria-hidden":`true`}),` Reading the contract…`]}),!D&&!c&&B.jsxs(`div`,{className:q.warningBanner,role:`status`,children:[`This graph has no `,B.jsx(`code`,{children:te}),` node; the `,h1[r],` contract is declared on it. Create the node, then Save.`]}),ne.length>0&&B.jsx(`ul`,{className:q.issueList,"aria-label":`Declaration versus model`,children:ne.map(e=>B.jsxs(`li`,{children:[`⚠️ `,e]},e))}),O(`body`),O(`header`),B.jsxs(`p`,{className:q.hint,children:[`Types are strict JSON types: a numeric string is not a number; money is a `,B.jsx(`code`,{children:`string`}),` with a `,B.jsx(`code`,{children:`pattern`}),`. A row's other keywords (`,B.jsx(`code`,{children:`enum`}),`, `,B.jsx(`code`,{children:`minimum`}),`, `,B.jsx(`code`,{children:`pattern`}),`, …) are kept as declared and edited in the node editor.`]}),w&&B.jsx(`div`,{className:q.errorBanner,role:`alert`,children:B.jsxs(`span`,{children:[`❌ `,w]})})]}),B.jsxs(`footer`,{className:q.footer,children:[B.jsxs(`div`,{className:q.footerTools,children:[B.jsx(`button`,{type:`button`,className:q.secondaryButton,onClick:()=>{y()},disabled:a||c,"aria-busy":b,title:`Types and examples from the instance's actual input and output, after a dry run`,children:b?B.jsxs(B.Fragment,{children:[B.jsx(`span`,{className:`${q.spinner} ${q.spinnerDark}`,"aria-hidden":`true`}),` Reading…`]}):`Fill from last run`}),B.jsx(`button`,{type:`button`,className:q.secondaryButton,onClick:u,disabled:a||c,title:`Read the graph again, discarding unsaved rows`,children:`Reload`}),B.jsx(`button`,{type:`button`,className:q.secondaryButton,onClick:()=>{T()},disabled:a||c,"aria-busy":E,title:`The draft's OpenAPI 3.0 document as YAML - ${n?`the next dialog picks the folder`:`saved to the download folder`}`,children:E?B.jsxs(B.Fragment,{children:[B.jsx(`span`,{className:`${q.spinner} ${q.spinnerDark}`,"aria-hidden":`true`}),` Fetching…`]}):`Download YAML`})]}),B.jsxs(`div`,{className:q.footerActions,children:[B.jsx(`button`,{type:`button`,className:q.secondaryButton,onClick:o,disabled:a,children:`Cancel`}),B.jsx(`button`,{type:`button`,className:q.primaryButton,onClick:x,disabled:!S,"aria-busy":C,title:S?`Writes the declaration to node ${te} through update node - every member sees it`:p[r]?`Fix the flagged rows first`:`Nothing changed`,children:C?B.jsxs(B.Fragment,{children:[B.jsx(`span`,{className:q.spinner,"aria-hidden":`true`}),` Saving…`]}):`Save ${te} schema`})]})]})]})})}var b1={popover:`_popover_qw337_7`,header:`_header_qw337_19`,endpoint:`_endpoint_qw337_30`,arrow:`_arrow_qw337_41`,chips:`_chips_qw337_46`,chip:`_chip_qw337_46`,customRow:`_customRow_qw337_73`,input:`_input_qw337_78`,submitButton:`_submitButton_qw337_100`,errorText:`_errorText_qw337_122`,statusText:`_statusText_qw337_128`,warningText:`_warningText_qw337_129`},x1=12;function S1({formState:e,phase:t,lockReason:n,serverMessage:r,validationErrors:i,anchor:a,onFormStateChange:o,onSubmit:s,onClose:c}){let l=P.useRef(null),u=P.useRef(null),[d,f]=P.useState(null),p=t===`sending`,m=n===`disconnected`,h=p||m,g=P.useRef(null);P.useEffect(()=>{g.current!==null&&e.relation===g.current&&(g.current=null,h||s())},[h,e.relation,s]),P.useEffect(()=>{u.current?.focus()},[]),P.useLayoutEffect(()=>{let e={x:window.innerWidth/2,y:96},t=a??e,n=l.current?.getBoundingClientRect(),r=n?.width??280,i=n?.height??180;f({left:Math.min(Math.max(t.x-r/2,x1),Math.max(x1,window.innerWidth-r-x1)),top:Math.min(Math.max(t.y+14,x1),Math.max(x1,window.innerHeight-i-x1))})},[a]),P.useEffect(()=>{let e=e=>{e.key===`Escape`&&(e.preventDefault(),p||c())},t=e=>{p||l.current&&!l.current.contains(e.target)&&c()};return document.addEventListener(`keydown`,e),document.addEventListener(`pointerdown`,t),()=>{document.removeEventListener(`keydown`,e),document.removeEventListener(`pointerdown`,t)}},[c,p]);let _=P.useCallback(t=>{o({...e,relation:t})},[e,o]),v=P.useCallback(t=>{h||(g.current=t,o({...e,relation:t}))},[h,e,o]),y=P.useCallback(e=>{e.preventDefault(),h||s()},[h,s]),b=i.relation??i.command??i.sourceAlias??i.targetAlias;return B.jsxs(`div`,{ref:l,className:b1.popover,style:d?{left:d.left,top:d.top}:{visibility:`hidden`},role:`dialog`,"aria-label":`Create connection from ${e.sourceAlias} to ${e.targetAlias}`,children:[B.jsxs(`div`,{className:b1.header,children:[B.jsx(`span`,{className:b1.endpoint,children:e.sourceAlias}),B.jsx(`span`,{className:b1.arrow,"aria-hidden":`true`,children:`→`}),B.jsx(`span`,{className:b1.endpoint,children:e.targetAlias})]}),B.jsx(`div`,{className:b1.chips,children:to.map(e=>B.jsx(`button`,{type:`button`,className:b1.chip,style:{"--chip-color":no[e]},disabled:h,onClick:()=>v(e),children:e},e))}),B.jsxs(`form`,{className:b1.customRow,onSubmit:y,children:[B.jsx(`input`,{ref:u,className:b1.input,value:e.relation,placeholder:`custom relation…`,autoComplete:`off`,autoCorrect:`off`,spellCheck:!1,disabled:h,"aria-label":`Relation name`,"aria-invalid":!!i.relation,onChange:e=>_(e.target.value)}),B.jsx(`button`,{type:`submit`,className:b1.submitButton,disabled:h||!e.relation.trim(),children:p?`Creating…`:`Connect`})]}),b&&!p&&B.jsx(`div`,{className:b1.errorText,role:`alert`,children:b}),r&&B.jsx(`div`,{className:m?b1.warningText:b1.statusText,role:`status`,children:r})]})}var C1=1e4,w1=`A graph authoring action is already pending. Wait for it to finish before starting another.`,T1=`Could not send the create-node command because the WebSocket is not open. The form values remain in this dialog.`,E1=`Could not send the edit-node command because the WebSocket is not open. Your changes remain in this dialog.`,e0=`Could not send the delete-node command because the WebSocket is not open.`,t0=`Could not send the create-connection command because the WebSocket is not open. The form values remain in this dialog.`,n0=`Could not send delete-node commands because the WebSocket is not open.`,r0=`No selected nodes are available to delete.`,i0=`Select 100 or fewer nodes to delete at once.`,a0=`Some delete-node commands were sent, but not all backend results were observed yet. Refresh the graph before trying again.`,o0=`This node is no longer available in the current graph.`,s0=`Connection disconnected. Refresh the page and create the node again after the app reconnects.`,J=`Connection disconnected. Refresh the page and edit the node again after the app reconnects.`,c0=`Connection disconnected. Refresh the page and create the connection again after the app reconnects.`,Y=`Connection disconnected while the graph authoring action was pending. The outcome is unknown. Refresh the page and check the graph before trying again.`,X={status:`closed`,pendingSubmit:null,serverMessage:null};function Z(e){return e.pendingSubmit}function l0(e){return e.action===`delete-nodes`}function u0(e){return e===`create-connection`?t0:e===`edit-node`?E1:e===`delete-node`?e0:T1}function d0(e,t){return!e||!t?!1:e.trim().toLowerCase()===t.trim().toLowerCase()}function f0(e,t){return e.status===`error`?!0:t.action===`create-connection`?e.action===`create-connection`?e.alias===null?!0:d0(e.alias,t.alias)?e.status===`accepted`?d0(e.targetAlias,t.targetAlias):e.targetAlias===null||d0(e.targetAlias,t.targetAlias):!1:e.action===null?d0(e.alias,t.alias)||d0(e.alias,t.targetAlias):!1:d0(e.alias,t.alias)?e.action===null||e.action===t.action:!1}function p0(e,t){let n=Z(e);return!n||l0(n)||!f0(t,n)?null:t.status===`accepted`?{state:X,acceptedResult:{status:t.status,action:t.action,alias:t.alias,targetAlias:t.targetAlias,message:t.message}}:e.status===`open`?{state:{...e,phase:`editing`,pendingSubmit:null,serverMessage:t.status===`error`?`Backend returned an error while this submit was pending: ${t.message}`:t.message}}:{state:X,notification:{message:t.message,type:`error`}}}function m0(e){let t=Z(e);if(!t)return null;let n=l0(t)?a0:`The ${t.action} command was sent, but no backend result was observed yet. The outcome is unknown.`;return e.status===`open`?{state:{...e,phase:`editing`,pendingSubmit:null,serverMessage:n}}:{state:X,notification:{message:n,type:`error`}}}function h0(e){let t=Z(e);if(e.status===`open`){let n=t?Y:function(e){return e===`create-connection`?c0:e===`edit-node`?J:s0}(e.action);return{state:{...e,phase:`editing`,pendingSubmit:null,serverMessage:n,connectionLost:!0}}}return t?{state:X,notification:{message:Y,type:`error`}}:null}function g0(e){return`sourceAlias`in e}function _0({bus:e,connected:t,graphData:n,executor:r,timeoutMs:i=C1,onAccepted:a,onUserMessage:o}){let[s,c]=P.useState(X),[l,u]=P.useState({}),d=P.useRef(s),f=P.useRef(null),p=P.useRef(t),m=P.useRef(n),h=P.useRef(a),g=P.useRef(o);P.useEffect(()=>{d.current=s},[s]),P.useEffect(()=>{m.current=n},[n]),P.useEffect(()=>{h.current=a},[a]),P.useEffect(()=>{g.current=o},[o]);let _=P.useCallback((e,t=`error`)=>{g.current?.(e,t)},[]),v=P.useCallback(e=>{d.current=e,c(e)},[]),y=P.useCallback(()=>{f.current!==null&&(clearTimeout(f.current),f.current=null)},[]),b=P.useCallback(()=>{y(),f.current=setTimeout(()=>{let e=m0(d.current);e&&(v(e.state),e.notification&&_(e.notification.message,e.notification.type)),f.current=null},i)},[y,_,v,i]),x=P.useCallback(e=>{if(!t)return;if(Z(d.current)){_(w1,`error`);return}let n={alias:e===`empty-graph`?`root`:``,nodeType:e===`empty-graph`?`Root`:``,properties:[vr()],source:e};u({}),v({status:`open`,action:`create-node`,phase:`editing`,formState:n,originalAlias:null,pendingSubmit:null,serverMessage:null,connectionLost:!1})},[t,_,v]),S=P.useCallback((e,n)=>{if(!t)return;if(Z(d.current)){_(w1,`error`);return}let r={sourceAlias:e,targetAlias:n,relation:``},{relation:i,...a}=gr(r,{graphData:m.current,connected:t}).errors;Object.keys(a).length>0||(u({}),v({status:`open`,action:`create-connection`,phase:`editing`,formState:r,pendingSubmit:null,serverMessage:null,connectionLost:!1}))},[t,_,v]),C=P.useCallback(e=>{if(!t){_(J,`error`);return}if(Z(d.current)){_(w1,`error`);return}let n=function(e,t){return e?.nodes.find(e=>e.alias.toLowerCase()===t.toLowerCase())??null}(m.current,e.alias);if(!n){_(o0,`error`);return}let r=Tr(n);!r.valid||!r.formState?_(r.message??`This node cannot be edited in the UI.`,`error`):(u({}),v({status:`open`,action:`edit-node`,phase:`editing`,formState:r.formState,originalAlias:n.alias,pendingSubmit:null,serverMessage:null,connectionLost:!1}))},[t,_,v]),w=P.useCallback(e=>{if(!t){_(e0,`error`);return}if(Z(d.current)){_(w1,`error`);return}let n=pr(e.alias,{graphData:m.current}),i;if(!n.valid){_(Object.values(n.errors)[0]??`Invalid node alias.`,`error`);return}try{i=ii(e.alias,{graphData:m.current})}catch(e){_(e instanceof Error?e.message:String(e),`error`);return}if(!r.execute(i)){_(e0,`error`);return}let a={action:`delete-node`,alias:e.alias.trim(),command:i,sentAt:new Date().toISOString()};u({}),v({status:`closed`,pendingSubmit:a,serverMessage:null}),b()},[t,r,_,v,b]),T=P.useCallback(e=>{if(!t){_(n0,`error`);return}if(Z(d.current)){_(w1,`error`);return}if(e.length===0){_(r0,`info`);return}if(e.length>100){_(i0,`error`);return}let n=new Set,i=e.filter(e=>{let t=e.alias.trim().toLowerCase();return!n.has(t)&&(n.add(t),!0)}),a=[],o=[];for(let e of i){let t=pr(e.alias,{graphData:m.current});if(!t.valid){_(Object.values(t.errors)[0]??r0,`error`);return}try{o.push(e.alias.trim()),a.push(ii(e.alias,{graphData:m.current}))}catch(e){_(e instanceof Error?e.message:String(e),`error`);return}}for(let[e,t]of a.entries())if(!r.execute(t)){_(e===0?n0:Y,`error`);return}let s={action:`delete-nodes`,aliases:o,commands:a,sentAt:new Date().toISOString(),results:{}};u({}),v({status:`closed`,pendingSubmit:s,serverMessage:null}),_(`${o.length} delete-node commands sent. Waiting for backend response.`,`info`),b()},[t,r,_,v,b]),E=P.useCallback(e=>{let t=d.current;if(t.status===`open`&&!(t.phase===`sending`||t.connectionLost)){if(u({}),t.action===`create-connection`){if(!g0(e))return;v({...t,formState:e,pendingSubmit:null,serverMessage:null,connectionLost:!1})}else g0(e)||v({...t,formState:e,pendingSubmit:null,serverMessage:null,connectionLost:!1})}},[v]),ee=P.useCallback(()=>{let e=d.current;if(e.status!==`open`||e.phase===`sending`||e.connectionLost)return;let n=e.action;if(!t){v({...e,serverMessage:u0(n)});return}let i=e.action===`create-connection`?gr(e.formState,{graphData:m.current,connected:t}):fr(e.formState,e.action===`edit-node`?{mode:`edit`,originalAlias:e.originalAlias}:{graphData:m.current});if(!i.valid){u(i.errors);return}let a,o,s=null;try{if(e.action===`edit-node`)o=e.originalAlias?.trim()??``,a=ri(e.formState,o);else if(e.action===`create-node`)o=e.formState.alias.trim(),a=ni(e.formState);else if(g0(e.formState))o=e.formState.sourceAlias.trim(),s=e.formState.targetAlias.trim(),a=oi(e.formState);else{u({command:`Invalid connection form state.`});return}}catch(e){u({command:e instanceof Error?e.message:String(e)});return}if(!r.execute(a)){v(function(e){return{...e,phase:`editing`,pendingSubmit:null,serverMessage:u0(e.action)}}(e));return}let c={action:n,alias:o,targetAlias:s,command:a,sentAt:new Date().toISOString()};u({}),v({...e,phase:`sending`,pendingSubmit:c,serverMessage:null,connectionLost:!1}),b()},[t,r,v,b]),D=P.useCallback(()=>{let e=d.current;e.status===`open`&&e.phase!==`sending`&&(y(),u({}),v(X))},[y,v]);return P.useEffect(()=>e.on(`minigraph.nodeAction.textResult`,e=>{let t=d.current,n=Z(t);if(!n)return;if(l0(n)){let r=xi(n,e);if(!r)return;if(e.status===`accepted`&&h.current?.({status:e.status,action:e.action,alias:e.alias,targetAlias:e.targetAlias,message:e.message}),!function(e){return e.aliases.every(t=>e.results[t]!==void 0)}(r)){v({...t,pendingSubmit:r});return}y(),v(X);let i=function(e){let t=Object.values(e.results).filter(e=>e===`success`).length,n=Object.values(e.results).filter(e=>e===`error`).length,r=`${t} selected ${t===1?`node`:`nodes`} deleted.`;return t===0&&n>0?{message:`Failed to delete selected nodes.`,type:`error`}:n>0?{message:`${r} ${n} failed.`,type:`error`}:{message:r,type:`success`}}(r);_(i.message,i.type);return}let r=p0(t,e);r&&(y(),r.acceptedResult&&u({}),v(r.state),r.acceptedResult&&h.current?.(r.acceptedResult),r.notification&&_(r.notification.message,r.notification.type))}),[e,y,_,v]),P.useEffect(()=>{if(p.current&&!t){let e=h0(d.current);e&&(y(),v(e.state),e.notification&&_(e.notification.message,e.notification.type))}p.current=t},[y,t,_,v]),P.useEffect(()=>()=>{y()},[y]),{state:s,validationErrors:l,openCreateNode:x,openCreateConnection:S,openEditNode:C,deleteNode:w,deleteNodes:T,updateFormState:E,submit:ee,close:D}}var v0=/^ws-\d+-\d+$/;function y0(e){return v0.test(e.trim())}var b0={sessionId:null,startedSince:null,subscribedTo:null,subscribers:[],loading:!1,pendingCommand:null,error:null,lastInfo:null};function x0(e){return Array.from(new Set(e)).sort()}function S0({enabled:e,connected:t,bus:n,classificationMap:r,sendRawText:i,addToast:a}){let[o,s]=P.useState(b0),c=P.useRef(new Set),l=P.useRef(0),u=P.useRef(i),d=P.useRef(a);P.useEffect(()=>{u.current=i},[i]),P.useEffect(()=>{d.current=a},[a]);let f=P.useCallback(()=>{if(!e||!t)return!1;s(e=>({...e,loading:!0,pendingCommand:`refresh`,error:null,lastInfo:null}));let n=u.current(`session`);if(!n){let e=`Could not load session details because the WebSocket is not open.`;s(t=>({...t,loading:!1,pendingCommand:null,error:e})),d.current(e,`error`)}return n},[t,e]),p=P.useCallback(e=>{let t=`${e.kind}:${e.msgId}`;if(!c.current.has(t)){if(c.current.add(t),e.kind===`minigraph.session.started`)s({...b0,sessionId:e.sessionId});else if(e.kind===`minigraph.session.status`)s(t=>({...t,sessionId:e.sessionId,startedSince:e.startedSince,subscribedTo:e.subscribedTo,subscribers:x0(e.subscribers),loading:!1,pendingCommand:null,error:null,lastInfo:null}));else if(e.kind===`minigraph.session.commandResult`){if(e.status===`accepted`){s(t=>({...t,subscribedTo:e.command===`subscribe`?e.sessionId:e.command===`unsubscribe`?null:t.subscribedTo,pendingCommand:null,error:null,lastInfo:null}));return}s(t=>({...t,pendingCommand:null,error:e.message,lastInfo:null}))}else e.kind===`minigraph.session.notification`?e.type===`host-closed`?s(t=>({...t,subscribedTo:t.subscribedTo===e.sessionId?null:t.subscribedTo,subscribers:t.subscribers.filter(t=>t!==e.sessionId),error:null,lastInfo:null})):e.type===`subscriber-joined`?s(t=>({...t,subscribers:x0([...t.subscribers,e.sessionId]),error:null,lastInfo:null})):s(t=>({...t,subscribers:t.subscribers.filter(t=>t!==e.sessionId),error:null,lastInfo:null})):e.kind===`session.reset`&&(s(e=>({...e,startedSince:null,subscribedTo:null,subscribers:[],loading:!1,pendingCommand:null,error:null,lastInfo:null})),f())}},[f]),m=P.useCallback(()=>{s(e=>({...e,error:null,lastInfo:null}))},[]),h=P.useCallback(n=>{let r=n.trim();if(!e||!t||o.pendingCommand!==null||o.subscribedTo!==null)return!1;if(!y0(r))return s(e=>({...e,error:`Enter a valid session ID like ws-123456-1.`,lastInfo:null})),!1;s(e=>({...e,pendingCommand:`subscribe`,error:null,lastInfo:null}));let c=i(`session subscribe ${r}`);if(!c){let e=`Could not subscribe because the WebSocket is not open.`;s(t=>({...t,pendingCommand:null,error:e})),a(e,`error`)}return c},[a,t,e,i,o.pendingCommand,o.subscribedTo]),g=P.useCallback(()=>{if(!e||!t||o.pendingCommand!==null||o.subscribedTo===null)return!1;s(e=>({...e,pendingCommand:`unsubscribe`,error:null,lastInfo:null}));let n=i(`session unsubscribe`);if(!n){let e=`Could not unsubscribe because the WebSocket is not open.`;s(t=>({...t,pendingCommand:null,error:e})),a(e,`error`)}return n},[a,t,e,i,o.pendingCommand,o.subscribedTo]),_=P.useCallback(()=>{if(!e||!t||o.pendingCommand!==null||o.subscribedTo!==null||o.subscribers.length===0)return!1;s(e=>({...e,pendingCommand:`reset`,error:null,lastInfo:null}));let n=i(`session reset`);if(!n){let e=`Could not reset because the WebSocket is not open.`;s(t=>({...t,pendingCommand:null,error:e})),a(e,`error`)}return n},[a,t,e,i,o.pendingCommand,o.subscribedTo,o.subscribers.length]);P.useEffect(()=>{e&&t||(c.current.clear(),l.current=0,s(b0))},[t,e]),P.useEffect(()=>{if(!e)return;let t=n.on(`minigraph.session.started`,e=>{p(e)}),r=n.on(`minigraph.session.status`,e=>{p(e)}),i=n.on(`minigraph.session.commandResult`,e=>{p(e)}),a=n.on(`minigraph.session.notification`,e=>{p(e)}),o=n.on(`session.reset`,e=>{p(e)});return()=>{t(),r(),i(),a(),o()}},[n,e,p]),P.useEffect(()=>{e&&t&&f()},[t,e,f]),P.useEffect(()=>{if(!e||!r)return;let t=l.current;for(let[e,n]of r)if(!(e<=l.current)){for(let e of n)(e.kind===`minigraph.session.started`||e.kind===`minigraph.session.status`||e.kind===`minigraph.session.commandResult`||e.kind===`minigraph.session.notification`||e.kind===`session.reset`)&&p(e);t=Math.max(t,e)}l.current=t,c.current.clear()},[r,e,p]);let v=o.subscribedTo===null,y=o.subscribers.length>0;return P.useMemo(()=>({state:o,connected:t,isPrimary:v,hasSubscribers:y,canSubscribe:e&&t&&o.pendingCommand===null&&o.subscribedTo===null,canUnsubscribe:e&&t&&o.subscribedTo!==null&&o.pendingCommand===null,canReset:e&&t&&o.pendingCommand===null&&o.subscribedTo===null&&o.subscribers.length>0,subscribeToSession:h,unsubscribe:g,resetSession:_,clearMessage:m}),[m,t,e,y,v,_,o,h,g])}var C0=(e,t)=>t.some(t=>e instanceof t),w0,T0,E0=new WeakMap,ev=new WeakMap,tv=new WeakMap;function nv(e){let t=new Promise((t,n)=>{let r=()=>{e.removeEventListener(`success`,i),e.removeEventListener(`error`,a)},i=()=>{t(ov(e.result)),r()},a=()=>{n(e.error),r()};e.addEventListener(`success`,i),e.addEventListener(`error`,a)});return tv.set(t,e),t}function rv(e){if(E0.has(e))return;let t=new Promise((t,n)=>{let r=()=>{e.removeEventListener(`complete`,i),e.removeEventListener(`error`,a),e.removeEventListener(`abort`,a)},i=()=>{t(),r()},a=()=>{n(e.error||new DOMException(`AbortError`,`AbortError`)),r()};e.addEventListener(`complete`,i),e.addEventListener(`error`,a),e.addEventListener(`abort`,a)});E0.set(e,t)}var iv={get(e,t,n){if(e instanceof IDBTransaction){if(t===`done`)return E0.get(e);if(t===`store`)return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return ov(e[t])},set(e,t,n){return e[t]=n,!0},has(e,t){return e instanceof IDBTransaction&&(t===`done`||t===`store`)||t in e}};function av(e){iv=e(iv)}function ov(e){if(e instanceof IDBRequest)return nv(e);if(ev.has(e))return ev.get(e);let t=typeof e==`function`?function(e){return(T0||=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey]).includes(e)?function(...t){return e.apply(sv(this),t),ov(this.request)}:function(...t){return ov(e.apply(sv(this),t))}}(e):(e instanceof IDBTransaction&&rv(e),C0(e,w0||=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])?new Proxy(e,iv):e);return t!==e&&(ev.set(e,t),tv.set(t,e)),t}var sv=e=>tv.get(e);function cv(e,t,{blocked:n,upgrade:r,blocking:i,terminated:a}={}){let o=indexedDB.open(e,t),s=ov(o);return r&&o.addEventListener(`upgradeneeded`,e=>{r(ov(o.result),e.oldVersion,e.newVersion,ov(o.transaction),e)}),n&&o.addEventListener(`blocked`,e=>n(e.oldVersion,e.newVersion,e)),s.then(e=>{a&&e.addEventListener(`close`,()=>a()),i&&e.addEventListener(`versionchange`,e=>i(e.oldVersion,e.newVersion,e))}).catch(()=>{}),s}function lv(e,{blocked:t}={}){let n=indexedDB.deleteDatabase(e);return t&&n.addEventListener(`blocked`,e=>t(e.oldVersion,e)),ov(n).then(()=>void 0)}var uv=[`get`,`getKey`,`getAll`,`getAllKeys`,`count`],dv=[`put`,`add`,`delete`,`clear`],fv=new Map;function pv(e,t){if(!(e instanceof IDBDatabase&&!(t in e)&&typeof t==`string`))return;if(fv.get(t))return fv.get(t);let n=t.replace(/FromIndex$/,``),r=t!==n,i=dv.includes(n);if(!(n in(r?IDBIndex:IDBObjectStore).prototype)||!(i||uv.includes(n)))return;let a=async function(e,...t){let a=this.transaction(e,i?`readwrite`:`readonly`),o=a.store;return r&&(o=o.index(t.shift())),(await Promise.all([o[n](...t),i&&a.done]))[0]};return fv.set(t,a),a}av(e=>({...e,get:(t,n,r)=>pv(t,n)||e.get(t,n,r),has:(t,n)=>!!pv(t,n)||e.has(t,n)}));var mv=[`continue`,`continuePrimaryKey`,`advance`],hv={},gv=new WeakMap,_v=new WeakMap,vv={get(e,t){if(!mv.includes(t))return e[t];let n=hv[t];return n||=hv[t]=function(...e){gv.set(this,_v.get(this)[t](...e))}}};async function*yv(...e){let t=this;if(t instanceof IDBCursor||(t=await t.openCursor(...e)),!t)return;t=t;let n=new Proxy(t,vv);for(_v.set(n,t),tv.set(n,sv(t));t;)yield n,t=await(gv.get(n)||t.continue()),gv.delete(n)}function bv(e,t){return t===Symbol.asyncIterator&&C0(e,[IDBIndex,IDBObjectStore,IDBCursor])||t===`iterate`&&C0(e,[IDBIndex,IDBObjectStore])}av(e=>({...e,get(t,n,r){return bv(t,n)?yv:e.get(t,n,r)},has(t,n){return bv(t,n)||e.has(t,n)}}));var xv=`minigraph-clipboard`,Sv=1,Cv=`items`,wv=null;function Tv(){return cv(xv,Sv,{upgrade(e){e.objectStoreNames.contains(Cv)&&e.deleteObjectStore(Cv);let t=e.createObjectStore(Cv,{keyPath:`id`});t.createIndex(`by-alias`,`node.alias`,{unique:!0}),t.createIndex(`by-clippedAt`,`clippedAt`)}})}function Ev(){return wv||=Tv().catch(async e=>(console.warn(`[clipboard/db] openDB failed, deleting and recreating:`,e),wv=null,await lv(xv),Tv()))}async function ey(){return(await(await Ev()).getAllFromIndex(Cv,`by-clippedAt`)).reverse()}async function ty(e){return(await Ev()).getFromIndex(Cv,`by-alias`,e)}async function ny(e){await(await Ev()).add(Cv,e)}async function ry(e,t){let n=(await Ev()).transaction(Cv,`readwrite`);await n.store.delete(e),await n.store.add(t),await n.done}async function iy(e){await(await Ev()).delete(Cv,e)}async function ay(){await(await Ev()).clear(Cv)}var oy=`minigraph-clipboard-sync`;function sy(){return new BroadcastChannel(oy)}function cy(e,t){switch(t.type){case`HYDRATE`:return{items:t.items,isLoading:!1};case`ITEM_ADDED`:return{...e,items:[t.item,...e.items]};case`ITEM_REPLACED`:{let n=e.items.filter(e=>e.id!==t.previousId);return{...e,items:[t.item,...n]}}case`ITEM_REMOVED`:return{...e,items:e.items.filter(e=>e.id!==t.id)};case`ITEMS_CLEARED`:return{...e,items:[]};default:return e}}var ly=P.createContext(null);function uy({children:e}){let[t,n]=P.useReducer(cy,{items:[],isLoading:!0}),r=P.useRef(null);P.useEffect(()=>{ey().then(e=>n({type:`HYDRATE`,items:e}))},[]),P.useEffect(()=>{let e;try{e=sy()}catch{return}return r.current=e,e.onmessage=e=>{let t=e.data;switch(t.type){case`item-added`:n({type:`ITEM_ADDED`,item:t.item});break;case`item-replaced`:n({type:`ITEM_REPLACED`,item:t.item,previousId:t.previousId});break;case`item-removed`:n({type:`ITEM_REMOVED`,id:t.id});break;case`items-cleared`:n({type:`ITEMS_CLEARED`})}},()=>{e.close(),r.current=null}},[]);let i=P.useCallback(e=>{r.current?.postMessage(e)},[]),a=P.useCallback(async(e,t,r)=>{try{let a={id:crypto.randomUUID(),clippedAt:new Date().toISOString(),sourceWsPath:r.sourceWsPath,sourceLabel:r.sourceLabel,node:e,connections:t},o=await ty(e.alias);if(o)return{status:`duplicate`,existingItem:o,pendingItem:a};try{await ny(a)}catch(t){if(t instanceof DOMException&&t.name===`ConstraintError`){let t=await ty(e.alias);if(t)return{status:`duplicate`,existingItem:t,pendingItem:a}}throw t}return n({type:`ITEM_ADDED`,item:a}),i({type:`item-added`,item:a}),{status:`added`}}catch(e){return{status:`error`,message:e instanceof Error?e.message:String(e)}}},[i]),o=P.useCallback(async(e,t)=>{await ry(t,e),n({type:`ITEM_REPLACED`,item:e,previousId:t}),i({type:`item-replaced`,item:e,previousId:t})},[i]),s=P.useCallback(async e=>{await iy(e),n({type:`ITEM_REMOVED`,id:e}),i({type:`item-removed`,id:e})},[i]),c=P.useCallback(async()=>{await ay(),n({type:`ITEMS_CLEARED`}),i({type:`items-cleared`})},[i]);return B.jsx(ly.Provider,{value:{items:t.items,isLoading:t.isLoading,clipNode:a,confirmReplace:o,removeItem:s,clearAll:c},children:e})}function dy(){let e=P.useContext(ly);if(!e)throw Error(`useClipboardContext must be used inside <ClipboardProvider>`);return e}var fy=new Intl.Collator(void 0,{sensitivity:`base`,numeric:!0});function py(e){return e.node.types[0]?.trim()||`unknown`}function my(e,t){return fy.compare(e,t)}function hy(e){return e===`recent`||e===`connections`?`descending`:`ascending`}function gy(e,t){return t===`descending`?-e:e}function _y(e,t){let n=t.trim();if(!n)return{missing:!0,value:``};let r=e.node.properties[n];return r==null?{missing:!0,value:``}:typeof r==`string`?{missing:!1,value:r}:typeof r==`number`||typeof r==`boolean`?{missing:!1,value:String(r)}:{missing:!1,value:JSON.stringify(r)}}function vy(e,t,n,r){let i=_y(e,n),a=_y(t,n);return i.missing&&!a.missing?1:!i.missing&&a.missing?-1:gy(my(i.value,a.value),r)}function yy(e,t){let n=t.direction??hy(t.field);return e.map((e,t)=>({item:e,originalIndex:t})).sort((e,r)=>{let i=0;switch(t.field){case`type`:i=my(py(e.item),py(r.item));break;case`alias`:i=my(e.item.node.alias,r.item.node.alias);break;case`source`:i=my(e.item.sourceLabel,r.item.sourceLabel);break;case`connections`:i=e.item.connections.length-r.item.connections.length;break;case`property`:i=vy(e.item,r.item,t.propertyKey??``,n);break;default:i=Date.parse(e.item.clippedAt)-Date.parse(r.item.clippedAt)}return t.field!==`property`&&(i=gy(i,n)),i===0?function(e,t){return e-t}(e.originalIndex,r.originalIndex):i}).map(({item:e})=>e)}function by(e){let t=Date.now()-new Date(e).getTime();if(t<0)return`just now`;let n=Math.floor(t/1e3);if(n<60)return`just now`;let r=Math.floor(n/60);if(r<60)return`${r} min ago`;let i=Math.floor(r/60);if(i<24)return`${i} hour${i>1?`s`:``} ago`;let a=Math.floor(i/24);return a===1?`yesterday`:a<30?`${a} days ago`:new Date(e).toLocaleDateString()}var xy={item:`_item_1ne62_1`,previewFrame:`_previewFrame_1ne62_13`,preview:`_preview_1ne62_13`,previewShell:`_previewShell_1ne62_25`,metaBlock:`_metaBlock_1ne62_29`,timestamp:`_timestamp_1ne62_35`,removeChrome:`_removeChrome_1ne62_40`,removeIcon:`_removeIcon_1ne62_71`};function Sy({item:e,onRemove:t,onOpenMenu:n,onCloseMenu:r}){let{node:i,clippedAt:a,sourceLabel:o}=e;return B.jsxs(`div`,{className:xy.item,children:[B.jsxs(`div`,{className:xy.previewFrame,children:[B.jsx(`button`,{type:`button`,className:xy.removeChrome,draggable:!1,"aria-label":`Remove node ${i.alias} from clipboard`,onClick:n=>{n.stopPropagation(),r(),t(e.id)},children:B.jsx(bm,{className:xy.removeIcon,"aria-hidden":`true`,focusable:`false`})}),B.jsx(`div`,{className:xy.preview,role:`group`,draggable:!0,onDragStart:t=>{r(),function(e,t){e.effectAllowed=`copy`,e.setData(lf,t)}(t.dataTransfer,e.id)},onContextMenu:t=>{t.preventDefault(),n(e.id,t.clientX,t.clientY)},onKeyDown:t=>{if(t.key===`ContextMenu`||t.key===`F10`&&t.shiftKey){t.preventDefault();let r=t.currentTarget.getBoundingClientRect();n(e.id,Math.round(r.left+8),Math.round(r.top+8))}},tabIndex:0,"aria-label":`Drag node ${i.alias} into the graph to paste`,children:B.jsx(`div`,{className:xy.previewShell,style:ya(i.types[0]??`unknown`),children:B.jsx(Ca,{alias:i.alias,nodeType:i.types[0]??`unknown`,properties:i.properties})})})]}),B.jsx(`div`,{className:xy.metaBlock,children:B.jsxs(`div`,{className:xy.timestamp,children:[`Clipped `,by(a),` from `,o]})})]})}var Cy={menu:`_menu_164vh_1`,menuItem:`_menuItem_164vh_12`},wy=16;function Ty(e,t,n){let r=wy,i=Math.max(wy,n-t-wy);return Math.min(Math.max(e,r),i)}function Ey({open:e,x:t,y:n,canPasteToInput:r,onPasteToInput:i,onInspect:a,onClose:o}){let s=P.useRef(null),c=P.useRef(null),l=P.useRef(null),[u,d]=P.useState({left:t,top:n});return P.useLayoutEffect(()=>{if(!e||!s.current)return;let r=s.current.getBoundingClientRect();d({left:Ty(t,r.width,window.innerWidth),top:Ty(n,r.height,window.innerHeight)})},[e,t,n]),P.useEffect(()=>{if(!e)return;r?c.current?.focus():l.current?.focus();let t=e=>{s.current&&!s.current.contains(e.target)&&o()},n=e=>{e.key===`Escape`&&(e.preventDefault(),o())},i=()=>o();return document.addEventListener(`pointerdown`,t),document.addEventListener(`keydown`,n),window.addEventListener(`scroll`,i,!0),window.addEventListener(`resize`,i),()=>{document.removeEventListener(`pointerdown`,t),document.removeEventListener(`keydown`,n),window.removeEventListener(`scroll`,i,!0),window.removeEventListener(`resize`,i)}},[e,r,o]),e?B.jsxs(`div`,{ref:s,className:Cy.menu,style:{left:u.left,top:u.top},role:`menu`,"aria-label":`Clipboard item actions`,children:[B.jsx(`button`,{ref:c,role:`menuitem`,type:`button`,className:Cy.menuItem,disabled:!r,onClick:()=>{r&&i()},children:`Paste to Input`}),B.jsx(`button`,{ref:l,role:`menuitem`,type:`button`,className:Cy.menuItem,onClick:a,children:`Inspect`})]}):null}var Q={sidebar:`_sidebar_1jo34_2`,header:`_header_1jo34_12`,headerTitle:`_headerTitle_1jo34_25`,clearBtn:`_clearBtn_1jo34_32`,sortBar:`_sortBar_1jo34_48`,sortMenuWrapper:`_sortMenuWrapper_1jo34_63`,sortMenuButton:`_sortMenuButton_1jo34_68`,sortButtonLabel:`_sortButtonLabel_1jo34_93`,sortButtonValue:`_sortButtonValue_1jo34_98`,sortButtonDirection:`_sortButtonDirection_1jo34_106`,sortButtonCaret:`_sortButtonCaret_1jo34_114`,sortButtonCaretOpen:`_sortButtonCaretOpen_1jo34_121`,sortPopover:`_sortPopover_1jo34_125`,sortGroup:`_sortGroup_1jo34_139`,propertySortRow:`_propertySortRow_1jo34_150`,sortGroupTitle:`_sortGroupTitle_1jo34_154`,sortOption:`_sortOption_1jo34_164`,propertyLabel:`_propertyLabel_1jo34_197`,propertyInput:`_propertyInput_1jo34_205`,itemList:`_itemList_1jo34_223`,loading:`_loading_1jo34_233`,emptyState:`_emptyState_1jo34_243`,emptyIcon:`_emptyIcon_1jo34_256`,emptyTitle:`_emptyTitle_1jo34_261`,emptyHint:`_emptyHint_1jo34_265`,inspectPanel:`_inspectPanel_1jo34_271`,inspectHeader:`_inspectHeader_1jo34_279`,inspectClose:`_inspectClose_1jo34_293`,inspectBody:`_inspectBody_1jo34_307`,dialog:`_dialog_1jo34_313`,dialogTitle:`_dialogTitle_1jo34_328`,dialogBody:`_dialogBody_1jo34_335`,dialogActions:`_dialogActions_1jo34_342`,cancelBtn:`_cancelBtn_1jo34_349`,replaceBtn:`_replaceBtn_1jo34_363`};function e2(){return B.jsxs(`div`,{className:Q.emptyState,children:[B.jsx(`span`,{className:Q.emptyIcon,children:`📋`}),B.jsx(`span`,{className:Q.emptyTitle,children:`No items clipped yet.`}),B.jsx(`span`,{className:Q.emptyHint,children:`Right-click a node in the Graph view to get started.`})]})}var t2=[{value:`recent`,label:`Recent`},{value:`type`,label:`Type`},{value:`alias`,label:`Alias`},{value:`source`,label:`Source`},{value:`connections`,label:`Connections`},{value:`property`,label:`Property`}],n2=[{value:`ascending`,label:`Ascending`},{value:`descending`,label:`Descending`}],r2=t2.reduce((e,t)=>({...e,[t.value]:t.label}),{});function i2({connected:e,onPasteToInput:t}){let n=P.useId(),i=P.useId(),a=P.useRef(null),s=dy(),[c,l]=P.useState(null),[u,d]=P.useState(null),[f,p]=P.useState(`recent`),[m,h]=P.useState(hy(`recent`)),[g,_]=P.useState(``),[v,y]=P.useState(!1),b=(e,t,n)=>{d({itemId:e,x:t,y:n})},x=()=>{d(null)},S=e=>{x(),t(e)},C=e=>{x(),l(t=>t?.id===e.id?null:e)},w=e=>{x(),l(t=>t?.id===e?null:t),s.removeItem(e)},T=()=>{x(),l(null),s.clearAll()},E=e=>{p(e),h(hy(e))};P.useEffect(()=>{let e=new Set(s.items.map(e=>e.id));u&&!e.has(u.itemId)&&d(null),c&&!e.has(c.id)&&l(null)},[s.items,u,c]),P.useEffect(()=>{if(!v)return;let e=e=>{a.current?.contains(e.target)||y(!1)},t=e=>{e.key===`Escape`&&y(!1)};return document.addEventListener(`pointerdown`,e),document.addEventListener(`keydown`,t),()=>{document.removeEventListener(`pointerdown`,e),document.removeEventListener(`keydown`,t)}},[v]);let ee=P.useMemo(()=>u?s.items.find(e=>e.id===u.itemId)??null:null,[u,s.items]),D=P.useMemo(()=>yy(s.items,{field:f,direction:m,propertyKey:g}),[s.items,m,f,g]);return B.jsxs(`div`,{className:Q.sidebar,children:[B.jsxs(`div`,{className:Q.header,children:[B.jsx(`span`,{className:Q.headerTitle,children:`Workspace`}),s.items.length>0&&B.jsx(`button`,{className:Q.clearBtn,onClick:T,"aria-label":`Clear all workspace items`,children:`Clear`})]}),s.items.length>0&&B.jsx(`div`,{className:Q.sortBar,children:B.jsxs(`div`,{className:Q.sortMenuWrapper,ref:a,children:[B.jsxs(`button`,{type:`button`,className:Q.sortMenuButton,onClick:()=>y(e=>!e),"aria-expanded":v,"aria-controls":n,children:[B.jsx(`span`,{className:Q.sortButtonLabel,children:`Sort`}),B.jsx(`span`,{className:Q.sortButtonValue,children:r2[f]}),B.jsx(`span`,{className:Q.sortButtonDirection,children:m===`ascending`?`Asc`:`Desc`}),B.jsx(`span`,{className:`${Q.sortButtonCaret}${v?` ${Q.sortButtonCaretOpen}`:``}`,"aria-hidden":`true`,children:`▾`})]}),v&&B.jsxs(`div`,{id:n,className:Q.sortPopover,children:[B.jsxs(`div`,{className:Q.sortGroup,role:`group`,"aria-labelledby":`${n}-field-title`,children:[B.jsx(`div`,{id:`${n}-field-title`,className:Q.sortGroupTitle,children:`Sort By`}),t2.map(e=>B.jsxs(`label`,{className:Q.sortOption,children:[B.jsx(`input`,{type:`radio`,name:`${n}-field`,value:e.value,checked:f===e.value,onChange:()=>E(e.value)}),B.jsx(`span`,{children:e.label})]},e.value))]}),f===`property`&&B.jsxs(`div`,{className:Q.propertySortRow,children:[B.jsx(`label`,{className:Q.propertyLabel,htmlFor:i,children:`Property Key`}),B.jsx(`input`,{id:i,className:Q.propertyInput,value:g,onChange:e=>_(e.target.value),placeholder:`skill`,"aria-label":`Property key to sort by`})]}),B.jsxs(`div`,{className:Q.sortGroup,role:`group`,"aria-labelledby":`${n}-direction-title`,children:[B.jsx(`div`,{id:`${n}-direction-title`,className:Q.sortGroupTitle,children:`Sort Direction`}),n2.map(e=>B.jsxs(`label`,{className:Q.sortOption,children:[B.jsx(`input`,{type:`radio`,name:`${n}-direction`,value:e.value,checked:m===e.value,onChange:()=>h(e.value)}),B.jsx(`span`,{children:e.label})]},e.value))]})]})]})}),B.jsx(`div`,{className:Q.itemList,children:s.isLoading?B.jsx(`div`,{className:Q.loading,children:`Loading…`}):s.items.length===0?B.jsx(e2,{}):D.map(e=>B.jsx(Sy,{item:e,onRemove:w,onOpenMenu:b,onCloseMenu:x},e.id))}),c&&B.jsxs(`div`,{className:Q.inspectPanel,children:[B.jsxs(`div`,{className:Q.inspectHeader,children:[B.jsxs(`span`,{children:[`Inspect node `,c.node.alias]}),B.jsx(`button`,{className:Q.inspectClose,onClick:()=>l(null),"aria-label":`Close inspect panel`,children:`✕`})]}),B.jsx(`div`,{className:Q.inspectBody,children:B.jsx(o,{data:{node:c.node,connections:c.connections},style:r})})]}),u&&ee&&B.jsx(Ey,{open:!0,x:u.x,y:u.y,canPasteToInput:e,onPasteToInput:()=>S(ee),onInspect:()=>C(ee),onClose:x})]})}function a2(e){let{wheelTargetRef:t,scrollRef:n,contentWrapperRef:r,currentIndex:i,totalPages:a,onNavigatePrev:o,onNavigateNext:s}=e,c=P.useRef(0),l=P.useRef(null),u=P.useRef(!1),d=P.useRef(null),f=P.useRef(o),p=P.useRef(s),m=P.useRef(i),h=P.useRef(a);P.useEffect(()=>{f.current=o}),P.useEffect(()=>{p.current=s}),P.useEffect(()=>{m.current=i}),P.useEffect(()=>{h.current=a}),P.useEffect(()=>{d.current!==null&&(clearTimeout(d.current),d.current=null),r.current&&(r.current.style.transition=`none`,r.current.style.transform=`translateY(0)`),c.current=0,l.current=null},[i]),P.useEffect(()=>{let e=t.current;if(!e)return;function i(){c.current=0,l.current=null,r.current&&(r.current.style.transition=`transform 0.28s cubic-bezier(0.25, 0.46, 0.45, 0.94)`,r.current.style.transform=`translateY(0)`)}function a(e){if(e.deltaY===0)return;let t=n.current;if(!t)return;let a=t.scrollTop<=0,o=t.scrollTop+t.clientHeight>=t.scrollHeight-1,s=e.deltaY<0,g=e.deltaY>0,_=a&&s,v=o&&g;if(!_&&!v){i();return}if(u.current)return;let y=m.current,b=h.current;if(_&&y===0||v&&y===b-1)return;let x=_?`prev`:`next`;if(l.current!==null&&l.current!==x&&i(),l.current=x,c.current+=Math.abs(e.deltaY),r.current){let e=x===`prev`?-1:1,t=c.current*.15,n=Math.min(t,18)*e;r.current.style.transition=`none`,r.current.style.transform=`translateY(${n}px)`}if(d.current!==null&&clearTimeout(d.current),d.current=setTimeout(i,180),c.current>=120){d.current!==null&&clearTimeout(d.current);let e=l.current;i(),u.current=!0,e===`prev`?f.current():p.current(),setTimeout(()=>{u.current=!1},650)}}return e.addEventListener(`wheel`,a,{passive:!0}),()=>{d.current!==null&&clearTimeout(d.current),e.removeEventListener(`wheel`,a)}},[])}var o2={helpRoot:`_helpRoot_18tja_2`,categoryNav:`_categoryNav_18tja_11`,categoryTabScroller:`_categoryTabScroller_18tja_21`,categoryTab:`_categoryTab_18tja_21`,categoryTabActive:`_categoryTabActive_18tja_71`,maximizeButton:`_maximizeButton_18tja_78`,closeButton:`_closeButton_18tja_100`,helpBody:`_helpBody_18tja_122`,emptyFallback:`_emptyFallback_18tja_130`,helpContent:`_helpContent_18tja_147`,topicLink:`_topicLink_18tja_226`,helpBodyContent:`_helpBodyContent_18tja_271`,chipStrip:`_chipStrip_18tja_276`,chipStripLabel:`_chipStripLabel_18tja_294`,topicChip:`_topicChip_18tja_310`,topicChipActive:`_topicChipActive_18tja_338`};function s2(e){return typeof e==`string`?e:typeof e==`number`?String(e):Array.isArray(e)?e.map(s2).join(``):P.isValidElement(e)?s2(e.props.children):``}function c2(e){if(!e.trim().toLowerCase().startsWith(`help `))return null;let t=e.trim().slice(5).replace(/\s*\(.*\)\s*$/,``).trim().toLowerCase();return t.length>0?t:null}function l2({activeTopic:e,onNavigate:t,onClose:n,onToggleMaximize:r,isMaximized:i,contentProfile:a=`minigraph`}){let o=P.useRef(null),s=P.useRef(null),c=P.useRef(null),l=P.useRef(null);P.useEffect(()=>{o.current&&(o.current.scrollTop=0)},[e]),P.useEffect(()=>{let e=l.current;if(!e)return;let t=e.querySelector(`[aria-current="step"]`);t&&t.scrollIntoView({block:`nearest`,inline:`nearest`,behavior:`smooth`})},[e]);let u=P.useMemo(()=>tn(a),[a]),d=P.useMemo(()=>on(a),[a]),f=rn(e,a),p=P.useMemo(()=>an(f,a),[f,a]),m=p.length,h=P.useMemo(()=>u.find(e=>e.id===f)?.chipStripLabel??null,[f,u]),g=d.indexOf(e),_=g<0?0:g;a2({wheelTargetRef:s,scrollRef:o,contentWrapperRef:c,currentIndex:_,totalPages:d.length,onNavigatePrev:()=>t(d[_-1]??``),onNavigateNext:()=>t(d[_+1]??d[d.length-1])});let v=wt(e,a);return B.jsxs(`div`,{className:o2.helpRoot,role:`region`,"aria-label":`Help browser`,ref:s,children:[B.jsxs(`nav`,{className:o2.categoryNav,"aria-label":`Help categories`,children:[B.jsx(`div`,{className:o2.categoryTabScroller,children:u.map(e=>B.jsx(`button`,{className:[o2.categoryTab,e.id===f?o2.categoryTabActive:``].join(` `).trim(),"aria-current":e.id===f?`true`:void 0,onClick:()=>{t(an(e.id,a)[0]??``)},children:e.label},e.id))}),r&&B.jsx(`button`,{className:o2.maximizeButton,onClick:r,"aria-label":i?`Restore help panel`:`Maximize help panel`,children:i?`⊞`:`⛶`}),n&&B.jsx(`button`,{className:o2.closeButton,onClick:n,"aria-label":`Close help panel`,children:`×`})]}),m>1&&B.jsxs(`div`,{className:o2.chipStrip,ref:l,children:[h!==null&&B.jsx(`span`,{className:o2.chipStripLabel,children:h}),p.map(n=>{let r=n===e,i=function(e,t){return e===``?`Overview`:t===`tutorials`?e.replace(/^tutorial\s+/,``):e}(n,f);return B.jsx(`button`,{className:[o2.topicChip,r?o2.topicChipActive:``].join(` `).trim(),"aria-current":r?`step`:void 0,onClick:()=>t(n),children:i},n)})]}),B.jsx(`div`,{className:o2.helpBody,ref:o,children:B.jsx(`div`,{className:o2.helpBodyContent,ref:c,children:v===null?B.jsxs(`div`,{className:o2.emptyFallback,children:[B.jsxs(`code`,{children:[`help `,e||``]}),`\xA0 not found in the local bundle.`]}):B.jsx(`div`,{className:o2.helpContent,children:B.jsx(re,{remarkPlugins:[k],components:e===``?{li:({children:e,...n})=>{let r=c2(s2(e).trim());return r!==null&&wt(r,a)!==null?B.jsx(`li`,{...n,children:B.jsx(`button`,{className:o2.topicLink,"aria-label":`Open help topic: ${r}`,onClick:()=>t(r),children:e})}):B.jsx(`li`,{...n,children:e})}}:void 0,children:v})})})})]})}function u2({existingItem:e,pendingItem:t,onReplace:n,onCancel:r}){let i=P.useRef(null);return P.useEffect(()=>{let e=i.current;e&&!e.open&&e.showModal()},[]),B.jsxs(`dialog`,{ref:i,className:Q.dialog,onClose:r,"aria-labelledby":`duplicate-dialog-title`,children:[B.jsx(`h2`,{id:`duplicate-dialog-title`,className:Q.dialogTitle,children:`Duplicate Node`}),B.jsxs(`p`,{className:Q.dialogBody,children:[`A clipboard item with alias `,B.jsxs(`strong`,{children:[`"`,t.node.alias,`"`]}),` already exists (clipped `,by(e.clippedAt),`).`]}),B.jsx(`p`,{className:Q.dialogBody,children:`Replace it with the new snapshot?`}),B.jsxs(`div`,{className:Q.dialogActions,children:[B.jsx(`button`,{className:Q.cancelBtn,onClick:r,children:`Cancel`}),B.jsx(`button`,{className:Q.replaceBtn,onClick:n,children:`Replace`})]})]})}var d2={dialog:`_dialog_18jha_2`,title:`_title_18jha_20`,body:`_body_18jha_27`,label:`_label_18jha_34`,inputRow:`_inputRow_18jha_42`,input:`_input_18jha_42`,inputInvalid:`_inputInvalid_18jha_65`,extension:`_extension_18jha_69`,hint:`_hint_18jha_75`,hintError:`_hintError_18jha_82`,actions:`_actions_18jha_86`,cancelBtn:`_cancelBtn_18jha_93`,primaryBtn:`_primaryBtn_18jha_103`};function f2({defaultGraphId:e,supportsFolderPicker:t,onConfirm:n,onCancel:r}){let i=P.useRef(null),a=P.useRef(null),[o,s]=P.useState(e),[c,l]=P.useState(!1),u=P.useId(),d=P.useId(),f=P.useId(),p=o.trim(),m=il(p),h=c&&!m;return P.useEffect(()=>{let e=i.current;e&&!e.open&&e.showModal(),a.current?.select()},[]),B.jsx(`dialog`,{ref:i,className:d2.dialog,onClose:r,"aria-labelledby":u,children:B.jsxs(`form`,{onSubmit:e=>{e.preventDefault(),l(!0),m&&n(p)},noValidate:!0,children:[B.jsx(`h2`,{id:u,className:d2.title,children:`Download graph`}),B.jsx(`label`,{className:d2.label,htmlFor:d,children:`Graph ID`}),B.jsxs(`div`,{className:d2.inputRow,children:[B.jsx(`input`,{id:d,ref:a,className:`${d2.input}${h?` ${d2.inputInvalid}`:``}`,type:`text`,value:o,onChange:e=>{s(e.target.value),l(!0)},"aria-describedby":f,"aria-invalid":h,autoComplete:`off`,spellCheck:!1,maxLength:80}),B.jsx(`span`,{className:d2.extension,"aria-hidden":`true`,children:`.json`})]}),B.jsx(`p`,{id:f,className:`${d2.hint}${h?` ${d2.hintError}`:``}`,role:h?`alert`:void 0,children:h?`A graph id uses ${rl}.`:`Saved as ${ol(p||`graph-id`)}. The root node's name in the file becomes the graph id, as "export graph as" does. `+(t?`The next dialog picks the folder.`:`The browser saves it to its download folder.`)}),B.jsxs(`div`,{className:d2.actions,children:[B.jsx(`button`,{type:`button`,className:d2.cancelBtn,onClick:r,children:`Cancel`}),B.jsx(`button`,{type:`submit`,className:d2.primaryBtn,disabled:!m,children:`Download`})]})]})})}function p2({pending:e,onReplace:t,onCancel:n}){let r=P.useRef(null),i=P.useId();P.useEffect(()=>{let e=r.current;e&&!e.open&&e.showModal()},[]);let a=(e,t)=>`${e} ${t}${e===1?``:`s`}`,o=`${a(e.nodeCount,`node`)}, ${a(e.connectionCount,`connection`)}`+(e.name?`, named "${e.name}"`:``);return B.jsxs(`dialog`,{ref:r,className:d2.dialog,onClose:n,"aria-labelledby":i,children:[B.jsx(`h2`,{id:i,className:d2.title,children:`Replace the current graph?`}),B.jsxs(`p`,{className:d2.body,children:[`Importing `,B.jsxs(`strong`,{children:[`"`,e.fileName,`"`]}),` (`,o,`) replaces the draft in this session and in every member of a shared session; a graph instance is cleared.`]}),B.jsx(`p`,{className:d2.body,children:`This cannot be undone. Download or save the current graph first if you want to keep it.`}),B.jsxs(`div`,{className:d2.actions,children:[B.jsx(`button`,{type:`button`,className:d2.cancelBtn,onClick:n,children:`Cancel`}),B.jsx(`button`,{type:`button`,className:d2.primaryBtn,onClick:t,children:`Replace`})]})]})}function m2(e){return`/api/graph/import/${e}`}function $({sessionId:e,connected:t,hasGraph:n,addToast:r}){let[i,a]=P.useState(null),[o,s]=P.useState(!1),c=t&&e!==null,l=P.useCallback(async t=>{if(e===null)r(`Could not import because the session id is not known yet.`,`error`);else{s(!0);try{let n=await fetch(m2(e),{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t.model)});n.ok||r(`Import of "${t.fileName}" refused - ${await mg(n)}`,`error`)}catch(e){r(`Import of "${t.fileName}" failed: ${e.message}`,`error`)}finally{s(!1)}}},[e,r]),u=P.useCallback(async i=>{let o=Array.from(i);if(o.length===0)return;if(!t||e===null){r(`Connect first to import a graph.`,`error`);return}if(o.length>1){r(`Drop one graph file at a time.`,`error`);return}let s=o[0],c=eh(s),u;if(c){r(c,`error`);return}try{u=JSON.parse(await Em(s))}catch(e){r(`"${s.name}" is not valid JSON: ${e.message}`,`error`);return}let d=ll(u);if(!d.ok){r(`"${s.name}" is not a graph model: ${d.error}`,`error`);return}let f={...d,fileName:s.name};n?a(f):await l(f)},[t,e,n,r,l]),d=P.useCallback(()=>{if(!i)return;let e=i;a(null),l(e)},[i,l]),f=P.useCallback(()=>a(null),[]);return{canImport:c,importFiles:u,openFilePicker:P.useCallback(()=>{if(!t||e===null){r(`Connect first to import a graph.`,`error`);return}let n=document.createElement(`input`);n.type=`file`,n.accept=`.json,application/json`,n.style.display=`none`;let i=()=>n.remove();n.addEventListener(`change`,()=>{let e=n.files;i(),e&&u(e)},{once:!0}),n.addEventListener(`cancel`,i,{once:!0}),document.body.appendChild(n),n.click()},[t,e,r,u]),pending:i,confirmPending:d,cancelPending:f,isImporting:o}}function h2(e){return bh.map(t=>({key:e(),name:t,value:``}))}function g2({addToast:e,importFiles:t,graphData:n,graphName:r}){let i=P.useRef(1),a=P.useCallback(()=>i.current++,[]),[o,s]=P.useState(!1),[c,l]=P.useState(`assemble`),[u,d]=P.useState([]),[f,p]=P.useState([]),[m,h]=P.useState(``),[g,_]=P.useState(()=>h2(a)),[v,y]=P.useState(!1),[b,x]=P.useState(null),[S,C]=P.useState(null),[w,T]=P.useState(!1),[E,ee]=P.useState(null),[D,te]=P.useState(!1),[ne,re]=P.useState(null),[O,k]=P.useState(!1),[A,j]=P.useState(``),[M,N]=P.useState(!1),[ie,F]=P.useState(null),[I,L]=P.useState(null),[ae,oe]=P.useState(null),[R,se]=P.useState(null),[ce,le]=P.useState(!1),z=P.useRef(null),ue=P.useCallback(()=>{z.current?.abort(),z.current=null},[]);P.useEffect(()=>ue,[ue]);let de=P.useMemo(()=>wh(u),[u]),fe=P.useMemo(()=>new Set(u.map(e=>e.id)),[u]),B=P.useMemo(()=>Th(g,fe),[g,fe]),pe=P.useMemo(()=>function(e){let t=e.trim();return t===``?`A set name is required - it names the set and its file.`:il(t)?null:`A set name uses ${rl}.`}(m),[m]),me=u.length>0&&de.size===0&&B.size===0&&pe===null&&!v&&!w,he=P.useCallback(()=>s(!0),[]),ge=P.useCallback(()=>{ue(),y(!1),T(!1),N(!1),le(!1),se(null),l(`assemble`),C(null),s(!1)},[ue]),_e=P.useCallback(async()=>{te(!0),re(null);try{let e=await fetch(fh,{headers:{Accept:`application/json`}});if(!e.ok){sg(e.status)?(k(!0),ee(null)):re(`The deployed sets were not read - ${await mg(e)}`);return}ee(og(await e.json())),k(!1)}catch(e){re(`The deployed sets were not read: ${e.message}`)}finally{te(!1)}},[]),ve=P.useCallback(()=>{l(`deploy`),F(null),L(null),oe(null),se(null),p([]),_e()},[_e]),ye=P.useCallback(()=>{se(null),l(`assemble`)},[]),be=P.useCallback(()=>{s(!0),ve()},[ve]),xe=P.useCallback(async(t,n)=>{ue();let r=new AbortController;z.current=r,F(null),N(!0);try{let i=await cg(t);oe(i);let a={"Content-Type":`application/octet-stream`,Accept:`application/json`},o=A.trim();o!==``&&(a[mh]=o);let s=await fetch(dh,{method:`POST`,headers:a,body:t,signal:r.signal});if(!s.ok){sg(s.status)?(k(!0),F(`Hot deployment is off on this engine.`)):F(`"${n}" was not deployed - ${await mg(s)}`);return}let c=ag(await s.json());L(c),c.changed?e(`Deployed ${c.set}${c.version?` ${c.version}`:``}`,`success`):e(`${c.set} was already deployed with these bytes`,`info`),_e()}catch(e){if(e.name===`AbortError`)return;F(`"${n}" was not deployed: ${e.message}`)}finally{z.current===r&&(z.current=null),N(!1)}},[ue,A,e,_e]),Se=P.useCallback(async e=>{await xe(new Uint8Array(await e.arrayBuffer()),e.name)},[xe]),Ce=P.useCallback(e=>{F(null),se(e)},[]),we=P.useCallback(()=>se(null),[]),Te=P.useCallback(async()=>{let t=R;if(t){le(!0),F(null);try{let n=await fetch(ph(t),{method:`POST`,headers:{Accept:`application/json`}});if(!n.ok){sg(n.status)?(k(!0),F(`Hot undeploy is off on this engine.`)):F(`${t} was not undeployed - ${await mg(n)}`);return}e(`Undeployed ${t}`,`success`),L(e=>e?.set===t?null:e),_e()}catch(e){F(`${t} was not undeployed: ${e.message}`)}finally{se(null),le(!1)}}},[R,e,_e]),Ee=P.useCallback(async e=>{ue();let t=new AbortController;z.current=t,T(!0);try{let n=await fetch(uh,{method:`POST`,headers:{"Content-Type":`application/octet-stream`,Accept:`application/json`},body:e,signal:t.signal});if(!n.ok){p([`"${e.name}" was not read - ${await mg(n)}`]);return}let r=tg(await n.json());C({fileName:e.name,set:r,file:e}),l(`inspect`)}catch(t){if(t.name===`AbortError`)return;p([`"${e.name}" was not read: ${t.message}`])}finally{z.current===t&&(z.current=null),T(!1)}},[ue]),et=P.useCallback(async e=>{let t=Array.from(e);if(t.length===0)return;x(null);let n=t.filter(Sh);if(n.length>0){if(t.length>1){p([`Drop one .pack file on its own to inspect it, or .json graph files to pack.`]);return}p([]),c===`deploy`?await Se(n[0]):await Ee(n[0]);return}if(c===`deploy`){p([`Drop a .pack to deploy it; graph files are packed in the editor first.`]);return}let r=[],i=[];for(let e of t){let t=eh(e),n;if(t){r.push(t);continue}try{n=JSON.parse(await Em(e))}catch(t){r.push(`"${e.name}" is not valid JSON: ${t.message}`);continue}let o=ll(n);o.ok?i.push({key:a(),id:xh(e.name),label:e.name,model:o.model,name:o.name,nodeCount:o.nodeCount,connectionCount:o.connectionCount,source:`file`}):r.push(`"${e.name}" is not a graph model: ${o.error}`)}p(r),i.length>0&&d(e=>[...e,...i])},[Ee,Se,c,a]),tt=n!==null,nt=P.useCallback(()=>{if(!n)return;let t=al(r),i=ll(JSON.parse(ul(n,t)));if(!i.ok){e(`The current graph cannot be packed: ${i.error}`,`error`);return}let o={key:a(),id:t,label:`current graph`,model:i.model,name:i.name,nodeCount:i.nodeCount,connectionCount:i.connectionCount,source:`draft`};x(null),d(e=>{let n=e.findIndex(e=>e.source===`draft`&&e.id===t);if(n<0)return[...e,o];let r=[...e];return r[n]=o,r})},[n,r,a,e]),rt=P.useCallback(e=>{x(null),d(t=>t.filter(t=>t.key!==e))},[]),it=P.useCallback(()=>{x(null),p([]),d([])},[]),at=P.useCallback((e,t)=>{x(null),_(n=>n.map(n=>n.key===e?{...n,...t}:n))},[]),ot=P.useCallback(()=>{_(e=>[...e,{key:a(),name:``,value:``}])},[a]),st=P.useCallback(e=>{x(null),_(t=>t.filter(t=>t.key!==e))},[]),ct=P.useCallback(async()=>{if(!me)return;ue();let t=new AbortController;z.current=t,x(null),y(!0);let n=m.trim();try{let r=await fetch(lh,{method:`POST`,headers:{"Content-Type":`application/json`,Accept:`application/octet-stream`},body:JSON.stringify(Eh(n,g,u)),signal:t.signal});if(!r.ok){x(await mg(r));return}let i=await vl(new Uint8Array(await r.arrayBuffer()),Ch(n));i.saved&&e(`Graph set saved as ${i.fileName}`,`success`)}catch(e){if(e.name===`AbortError`)return;x(`Packing failed: ${e.message}`)}finally{z.current===t&&(z.current=null),y(!1)}},[me,ue,m,g,u,e]),lt=me&&!M&&!ce&&!O,ut=P.useCallback(async()=>{if(!lt)return;ue();let e=new AbortController;z.current=e,F(null),y(!0);let t=m.trim(),n=null;try{let r=await fetch(lh,{method:`POST`,headers:{"Content-Type":`application/json`,Accept:`application/octet-stream`},body:JSON.stringify(Eh(t,g,u)),signal:e.signal});if(!r.ok){F(`${Ch(t)} was not packed - ${await mg(r)}`);return}n=new Uint8Array(await r.arrayBuffer())}catch(e){if(e.name===`AbortError`)return;F(`Packing failed: ${e.message}`);return}finally{z.current===e&&(z.current=null),y(!1)}await xe(n,Ch(t))},[lt,ue,m,g,u,xe]),dt=P.useCallback(async()=>{if(!S)return;let{file:e}=S;ve(),await Se(e)},[S,ve,Se]),ft=P.useCallback(async e=>{let n=S?.set.graphs.find(t=>t.id===e);n&&await t([new File([JSON.stringify(n.model)],`${e}.json`,{type:`application/json`})])},[S,t]),pt=P.useCallback(()=>{if(!S)return;let{fileName:t,set:n}=S;d(n.graphs.map(e=>({key:a(),id:e.id,label:`${e.id}.json from ${t}`,model:e.model,name:e.name,nodeCount:e.nodeCount,connectionCount:e.connectionCount,source:`set`})));let r=function(e,t){return Object.entries(e).filter(([e])=>e!==`set`&&!yh.has(e)).map(([e,n])=>({key:t(),name:e,value:n}))}(n.manifest,a);_(r.length>0?r:h2(a)),h(n.manifest.set??``),p([]),x(null),C(null),l(`assemble`);let i=n.graphs.length;e(`Editing ${t}: ${i} graph${i===1?``:`s`} and ${r.length} manifest field${r.length===1?``:`s`} loaded`,`info`)},[S,a,e]),mt=P.useCallback(()=>{C(null),l(`assemble`)},[]);return{isOpen:o,open:he,close:ge,mode:c,busy:v||w||M||ce,entries:u,entryIssues:de,addFiles:et,fileErrors:f,canAddCurrentGraph:tt,addCurrentGraph:nt,removeEntry:rt,clearEntries:it,setName:m,setSetName:h,setNameError:pe,rows:g,rowIssues:B,updateRow:at,addRow:ot,removeRow:st,canPack:me,pack:ct,isPacking:v,packError:b,inspected:S,isReading:w,importInspectedGraph:ft,editInspectedSet:pt,leaveInspect:mt,openDeploy:ve,openInDeploy:be,leaveDeploy:ye,deployed:E,isListing:D,listError:ne,hotDeployOff:O,refreshDeployed:_e,expectedDigest:A,setExpectedDigest:j,deployFile:Se,deployInspected:dt,packAndDeploy:ut,canPackAndDeploy:lt,isDeploying:M,deployError:ie,lastDeployment:I,lastDigest:ae,pendingUndeploy:R,requestUndeploy:Ce,cancelUndeploy:we,confirmUndeploy:Te,isUndeploying:ce}}var _2=class{constructor(){this.listeners=new Map}on(e,t){let n=e;return this.listeners.has(n)||this.listeners.set(n,new Set),this.listeners.get(n).add(t),()=>{this.listeners.get(n)?.delete(t)}}emit(e){let t=this.listeners.get(e.kind);t&&t.forEach(t=>{try{t(e)}catch(t){console.error(`[ProtocolBus] listener for '${e.kind}' threw:`,t)}})}clear(){this.listeners.clear()}},v2=`(ws-\\d+-\\d+)`,y2=RegExp(`^session ${v2} started(?:\\nCompanion endpoint: (\\/api\\/companion\\/${v2}))?$`,`i`),b2=RegExp(`^Session ${v2} started since (.+)$`),x2=RegExp(`^subscribed to ${v2}$`),S2=/^subscribed by \[(.*)]$/,C2=RegExp(`^Subscribed to ${v2}$`),w2=RegExp(`^Session unsubscribed from ${v2}$`),T2=RegExp(`^Session ${v2} not found$`),E2=RegExp(`^${v2} is not a primary session$`),e4=RegExp(`^You have already subscribed to ${v2}(?:\\nPlease do 'session reset' before subscribing to another session)?$`),t4=RegExp(`^${v2} subscribed to your session$`),n4=RegExp(`^${v2} unsubscribed from your session$`),r4=RegExp(`^Session ${v2} has closed$`);function i4(e){let t=e.trim();return t.length===0||t.startsWith(`> `)?null:t}function a4(e){return e.split(`,`).map(e=>e.trim()).filter(e=>e.length>0&&y0(e))}function o4(e){let t=i4(e);if(!t)return null;let n=t.match(y2);return n?{sessionId:n[1],companionEndpoint:n[2]??null}:null}function s4(e){let t=i4(e);if(!t)return null;let n=t.split(`
`).map(e=>e.trim()).filter(Boolean),r=n[0];if(!r)return null;let i=r.match(b2);if(!i)return null;let a=null,o=[];for(let e of n.slice(1)){let t=e.match(x2);if(t){a=t[1];continue}let n=e.match(S2);n&&(o=a4(n[1]))}return{sessionId:i[1],startedSince:i[2],subscribedTo:a,subscribers:o}}function c4(e){let t=i4(e);if(!t)return null;let n=t.match(C2);if(n)return{command:`subscribe`,status:`accepted`,sessionId:n[1],message:t};let r=t.match(w2);if(r)return{command:`unsubscribe`,status:`accepted`,sessionId:r[1],message:t};let i=t.match(T2);if(i)return{command:`subscribe`,status:`rejected`,sessionId:i[1],message:t};let a=t.match(E2);if(a)return{command:`subscribe`,status:`rejected`,sessionId:a[1],message:t};let o=t.match(e4);return o?{command:`subscribe`,status:`rejected`,sessionId:o[1],message:t}:t===`You cannot subscribe to yourself`?{command:`subscribe`,status:`rejected`,sessionId:null,message:t}:t===`Nothing to unsubscribe`?{command:`unsubscribe`,status:`rejected`,sessionId:null,message:t}:t===`Invalid session command`?{command:`unknown`,status:`rejected`,sessionId:null,message:t}:null}function l4(e){let t=i4(e);if(!t)return null;let n=t.match(t4);if(n)return{type:`subscriber-joined`,sessionId:n[1],message:t};let r=t.match(n4);if(r)return{type:`subscriber-left`,sessionId:r[1],message:t};let i=t.match(r4);return i?{type:`host-closed`,sessionId:i[1],message:t}:null}var u4=new Set([`info`,`error`,`ping`,`welcome`]);function d4(e,t){let n=[],r={msgId:e,raw:t},i=!1,a=!1,o=!1,s=!1,c=!1,l=!1,u=be(t);if(u.isJSON){let e=u.data;if(typeof e.type==`string`){let i=e.type;return n.push({...r,kind:`lifecycle`,type:i,knownType:u4.has(i),message:typeof e.message==`string`?e.message:t,time:e.time??null}),n.length>0?n:[{...r,kind:`unclassified`}]}return n.push({...r,kind:`json.response`,data:u.data}),n.length>0?n:[{...r,kind:`unclassified`}]}let d=Ee(t);d&&(c=!0,n.push({...r,kind:`payload.large`,apiPath:d.apiPath,byteSize:d.byteSize,filename:d.filename}));let f=function(e){let t=e.match(/You may upload .*?->\s*POST\s+(\/api\/mock\/[\w-]+)/i);return t?t[1]:null}(t);f&&(o=!0,n.push({...r,kind:`upload.invitation`,uploadPath:f}));let p=Te(t);if(p&&(s=!0,n.push({...r,kind:`upload.contentPath`,uploadPath:p})),we(t)){a=!0;let e=Ce(t);e&&n.push({...r,kind:`graph.link`,apiPath:e})}if(a){let e=xe(t);e&&n.push({...r,kind:`graph.exported`,graphName:e.graphName,apiPath:e.apiPath})}let m=ft(t);m&&n.push({...r,kind:`graph.mutation`,mutationType:m});let h=function(e){let t=e.match(En);return t?{mockEntries:Number.parseInt(t[1],10),ttlMs:Number.parseInt(t[2],10)}:null}(t);h&&n.push({...r,kind:`graph.instance.created`,mockEntries:h.mockEntries,ttlMs:h.ttlMs}),t===`Graph instance cleared`&&n.push({...r,kind:`graph.instance.cleared`});let g=function(e){let t=e.match(er);return t?{status:`completed`,elapsedMs:Number.parseInt(t[1],10)}:e.startsWith(`Graph traversal aborted`)?{status:`aborted`,elapsedMs:null}:null}(t);g&&n.push({...r,kind:`graph.run.terminal`,status:g.status,elapsedMs:g.elapsedMs});let _=function(e){return e.match(tr)?.[1]?.trim()||null}(t);_&&n.push({...r,kind:`command.error`,message:_});let v=dt(t);v&&n.push({...r,kind:`minigraph.nodeAction.textResult`,status:v.status,action:v.action,alias:v.alias,targetAlias:v.targetAlias,message:v.message}),v&&(v.action===`create-node`||v.status===`error`)&&n.push({...r,kind:`minigraph.createNode.textResult`,status:v.status,alias:v.alias,message:v.message}),t===`Session restarted`&&(l=!0,n.push({...r,kind:`session.reset`}));let y=o4(t);y&&(l=!0,n.push({...r,kind:`minigraph.session.started`,sessionId:y.sessionId,companionEndpoint:y.companionEndpoint}));let b=s4(t);b&&(l=!0,n.push({...r,kind:`minigraph.session.status`,sessionId:b.sessionId,startedSince:b.startedSince,subscribedTo:b.subscribedTo,subscribers:b.subscribers}));let x=c4(t);x&&(l=!0,n.push({...r,kind:`minigraph.session.commandResult`,command:x.command,status:x.status,sessionId:x.sessionId,message:x.message}));let S=l4(t);S&&(l=!0,n.push({...r,kind:`minigraph.session.notification`,type:S.type,sessionId:S.sessionId,message:S.message})),t.startsWith(`> `)&&(i=!0,n.push({...r,kind:`command.echo`,commandText:t.slice(2)})),et(t)&&n.push({...r,kind:`command.helpOrDescribe`,commandText:t.slice(2)});let C=tt(t);C&&n.push({...r,kind:`command.importGraph`,graphName:C});let w=t.includes(`Invalid filename`)?{reason:`invalid-name`}:t.includes(`Expect root node name`)?{reason:`root-name-conflict`}:null;return w&&n.push({...r,kind:`graph.export.failed`,reason:w.reason}),i||a||o||s||c||l||!Se(t)||n.push({...r,kind:`docs.response`,isMarkdown:!0}),n.length===0&&n.push({...r,kind:`unclassified`}),n}function f4({messages:e,bus:t}){let n=P.useRef(-1);P.useEffect(()=>{e.length>0&&(n.current=e[e.length-1].id)},[]);let r=P.useMemo(()=>{let t=new Map;for(let n of e)t.set(n.id,d4(n.id,n.raw));return t},[e]);return P.useEffect(()=>{if(e.length===0)return;let i=e.filter(e=>e.id>n.current);if(i.length!==0){n.current=e[e.length-1].id;for(let e of i){let n=r.get(e.id);if(n)for(let e of n)t.emit(e)}}},[e,t,r]),{classificationMap:r}}var p4={console:100/3,"node-edit":30,upload:30,package:30,schema:38},m4=20;function h4(e){return`${e}%`}function g4({config:e}){let{title:t,titleFromServer:n,wsPath:r,storageKeyPayload:i,storageKeyHistory:a,storageKeyTab:o,storageKeySavedGraphs:s,supportsUpload:c,supportsClipboard:l,supportsHelp:u,helpContentProfile:d=`minigraph`,supportsAuthoring:f,supportsGraphRun:p,supportsSessionCollaboration:m,tabs:h}=e,g=P.useMemo(()=>n?se(t):t,[n,t]),_=T(),[v,y]=le(i,``),b=_e(),[x,S]=P.useState(()=>b.peekPendingPayload(r)),{takePendingPayload:C}=b;P.useEffect(()=>{let e=C(r);e!==null&&S(e)},[C,r]);let w=x??v,E=P.useCallback(e=>{S(null),y(e)},[y]),ee=P.useMemo(()=>w?ae(w):{valid:!0,error:null,type:null},[w]),{toasts:re,addToast:O,removeToast:k}=ce(),A=P.useRef(new _2).current,j=ht({wsPath:r,storageKeyHistory:a,payload:w,addToast:O,bus:A,handleLocalCommand:P.useCallback(e=>sn(e,u===!0,d)!==null,[u,d])}),{classificationMap:M}=f4({messages:j.messages,bus:A}),N=S0({enabled:m===!0,bus:A,classificationMap:M,connected:j.connected,sendRawText:j.sendRawText,addToast:O}),ie=N.state.sessionId===null?null:`/api/graph/session/${N.state.sessionId}`,{graphData:I,setGraphData:L,rightTab:R,setRightTab:z,isRefreshing:ue,refetchGraph:de}=yt(ie,O,h[0],h,o),{uploadPanelPath:fe,successfulUploadPaths:pe,handleOpenUploadPanel:me,handleCloseUploadPanel:he,handleUploadSuccess:ge,handleUploadError:ve,resetSuccessfulPaths:ye}=un({addToast:O}),be=$({sessionId:N.state.sessionId,connected:j.connected,hasGraph:I!==null,addToast:O}),[xe,Se]=P.useState(!1),Ce=P.useCallback(()=>{I?Se(!0):O(`No graph to download yet.`,`info`)},[I,O]),we=P.useCallback(async e=>{if(Se(!1),I)try{let t=await gl(ul(I,e),ol(e));t.saved&&O(`Graph saved as ${t.fileName}`,`success`)}catch(e){O(`Download failed: ${e instanceof Error?e.message:String(e)}`,`error`)}},[I,O]),Te=P.useCallback(()=>L(null),[L]);bt({bus:A,hasGraph:I!==null,connected:j.connected,refetchGraph:de,clearGraph:Te,addToast:O});let Ee=yi({bus:A,connected:j.connected,sendRawText:j.sendRawText,addToast:O}),et=P.useRef(null),tt=P.useRef(null),nt=P.useRef(new Map),rt=P.useCallback((e,t)=>{t===null?O(e,`success`):O(e,`success`,{durationMs:6e3,action:{label:`Undo`,onClick:()=>Ee.undoEntry(t)}})},[O,Ee.undoEntry]),it=P.useCallback(e=>{if(e.action===`edit-node`){let t=et.current;et.current=null,t&&t.alias===e.alias&&rt(`Updated node ${t.alias}`,Ee.push(hi(t)))}else if(e.action===`create-node`&&e.alias)rt(`Created node ${e.alias}`,Ee.push(function(e){try{return{label:`create node ${e}`,inverseCommands:[ii(e)]}}catch{return null}}(e.alias)));else if(e.action===`create-connection`){let t=tt.current;tt.current=null,rt(`Connected ${e.alias??``} → ${e.targetAlias??``}`,Ee.push(t))}else if(e.action===`delete-node`&&e.alias){let t=nt.current.get(e.alias)??null;nt.current.delete(e.alias),rt(`Deleted node ${e.alias}`,Ee.push(t))}},[Ee.push,rt]),at=P.useRef(!1);P.useEffect(()=>{at.current&&!j.connected&&L(null),at.current=j.connected},[j.connected,L]);let[ot,st]=le(e.storageKeyHelpTopic??`help-topic-fallback`,``),[ct,lt]=le(`help-panel-open`,!1),[ut,dt]=P.useState(()=>!!u&&!ct),[ft,pt]=P.useState(!1),mt=P.useRef(null),_t=P.useCallback(()=>{ut&&(pt(!0),mt.current=setTimeout(()=>dt(!1),400))},[ut]);P.useEffect(()=>{if(!ut||ft)return;let e=setTimeout(_t,3e3);return()=>clearTimeout(e)},[ut,ft,_t]),P.useEffect(()=>{ct&&ut&&_t()},[ct,ut,_t]),P.useEffect(()=>()=>{mt.current&&clearTimeout(mt.current)},[]),P.useEffect(()=>{if(!u)return;let e=e=>{e.ctrlKey&&e.key==="`"&&(e.preventDefault(),lt(e=>!e))};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[u,lt]),cn({bus:A,setHelpTopic:st,onTabSwitch:u?()=>lt(!0):()=>{},enabled:u===!0,contentProfile:d}),dn({bus:A,connected:j.connected,appendMessage:j.appendMessage,addToast:O});let[vt,xt]=le(`console-panel-open`,!0),St=dy(),[Ct,wt]=le(`clipboard-sidebar-open`,!1),[Tt,Et]=P.useState(null),en=P.useCallback(e=>{let t;try{t=ci(e,I)}catch(e){O(`Paste failed: ${e instanceof Error?e.message:String(e)}`,`error`);return}j.setCommand(t.command),O(`${t.verb===`create`?`Create`:`Update`} command for "${e.node.alias}" pasted to input`,`info`)},[I,j.setCommand,O]),tn=P.useCallback(e=>{let t=St.items.find(t=>t.id===e),n;if(!t)O(`Clipboard item is no longer available. It may have been removed in another tab.`,`error`);else{try{n=ci(t,I)}catch(e){O(`Paste failed: ${e instanceof Error?e.message:String(e)}`,`error`);return}j.sendRawText(n.command)?O(`Clipboard node "${t.node.alias}" sent as ${n.verb}. Waiting for backend response.`,`info`):O(`Could not send clipboard paste command because the WebSocket is not open.`,`error`)}},[St.items,I,j.sendRawText,O]),nn=P.useCallback(async(t,n)=>{try{let i=await St.clipNode(t,n,{sourceWsPath:r,sourceLabel:e.label});switch(i.status){case`added`:O(`Node "${t.alias}" clipped to workspace`,`success`);break;case`duplicate`:Et({pendingItem:i.pendingItem,existingItem:i.existingItem});break;case`error`:O(`Clip failed: ${i.message}`,`error`)}}catch(e){O(`Clip failed: ${e instanceof Error?e.message:String(e)}`,`error`)}},[St,r,e.label,O]),rn=P.useCallback(async t=>{if(t.length===0){O(`No selected nodes are available to clip.`,`info`);return}if(t.length>100){O(`Select 100 or fewer nodes to clip at once.`,`error`);return}let n={added:0,duplicates:0,failed:0};for(let i of t)if(!i.node?.alias?.trim())n.failed+=1;else try{let t=await St.clipNode(i.node,i.connections,{sourceWsPath:r,sourceLabel:e.label});t.status===`added`&&(n.added+=1),t.status===`duplicate`&&(n.duplicates+=1),t.status===`error`&&(n.failed+=1)}catch{n.failed+=1}let i=li(n);O(i.message,i.type)},[O,St,e.label,r]),an=fn(s??``),{defaultName:on,savedName:pn,resetName:mn}=gn(s?`${s}-untitled-counter`:`untitled-counter`,A,j.connected,j.connectionEpoch),hn=P.useMemo(()=>{let e=I?.nodes.find(e=>e.types.includes(`Root`)),t=typeof e?.properties?.name==`string`?e.properties.name:void 0;return t?.trim()?t:null},[I])??on,V=g2({addToast:O,importFiles:be.importFiles,graphData:I,graphName:hn}),_n=f1({addToast:O,sessionId:N.state.sessionId,connected:j.connected,graphData:I,graphName:hn,bus:A,sendRawText:j.sendRawText}),vn=P.useMemo(()=>function(e){return{execute(t){return e(t)}}}(j.sendRawText),[j.sendRawText]),yn=_0({bus:A,connected:j.connected,graphData:I,executor:vn,onAccepted:it,onUserMessage:O}),bn=yn.state,xn=f&&bn.status===`open`&&(bn.action===`edit-node`||bn.action===`create-node`)?bn:null,Sn=f&&bn.status===`open`&&bn.action===`create-connection`?bn:null,[Cn,wn]=P.useState(null),Tn=xn!==null||Sn!==null;P.useEffect(()=>{let e=e=>{if(e.key!==`z`&&e.key!==`Z`||!(e.metaKey||e.ctrlKey)||e.shiftKey||e.altKey)return;let t=e.target;t instanceof Element&&t.closest(`input, textarea, select, [contenteditable="true"]`)||Tn||Ee.hasEntries()&&(e.preventDefault(),Ee.undoLast())};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[Tn,Ee.hasEntries,Ee.undoLast]);let En=P.useCallback((e,t,n)=>{wn(n??null),tt.current=I?gi(I,e,t):null,yn.openCreateConnection(e,t)},[yn.openCreateConnection,I]),er=P.useCallback(e=>{if(!I)return;let t=di(I,e);t&&(Ee.runCommands(t.commands),rt(`Deleted ${fi(t.removed)}`,Ee.push(mi(t.removed))))},[I,Ee.push,Ee.runCommands,rt]),tr=P.useCallback(e=>{et.current=e,yn.openEditNode(e)},[yn.openEditNode]),nr=P.useCallback(e=>{nt.current.set(e.alias,I?_i(I,e):null),yn.deleteNode(e)},[yn.deleteNode,I]),rr=j.consoleRef,or=vt&&xn===null&&fe===null&&!V.isOpen&&!_n.isOpen;P.useEffect(()=>{or&&rr.current&&(rr.current.scrollTop=rr.current.scrollHeight)},[or,rr]);let sr=ir({enabled:p===!0,bus:A,connected:j.connected,connectionEpoch:j.connectionEpoch,graphData:I,graphIdentity:ie,isPrimary:N.isPrimary,sendRawText:j.sendRawText,addToast:O}),{handleSaveGraph:cr,handleLoadGraph:lr}=ar({bus:A,connected:j.connected,sendRawText:j.sendRawText,saveGraph:s?an.saveGraph:null,addToast:O}),ur=P.useCallback(e=>{M.get(e.id)?.find(e=>e.kind===`graph.link`)&&(de(),z(`graph`))},[M,de,z]),{handleSendToJsonPath:dr}=ln({ctx:b,navigate:_,addToast:O,wsPath:r}),fr=gt(`(max-width: 768px)`),pr=xn===null?fe===null?V.isOpen?`package`:_n.isOpen?`schema`:vt?`console`:null:`upload`:`node-edit`,mr=P.useRef(null),hr=P.useRef(pr);P.useEffect(()=>{let e=hr.current;if(hr.current=pr,pr===null||pr===e)return;let t=requestAnimationFrame(()=>{mr.current?.resize(h4(p4[pr]))});return()=>cancelAnimationFrame(t)},[pr]);let gr=!!l&&Ct,_r=h4(100-(pr===null?0:p4[pr])-(gr?m4:0)),vr=P.useCallback(()=>E(oe(w)),[w]),yr=P.useCallback(()=>{j.clearMessages(),L(null),ye(),mn()},[j.clearMessages,L,ye,mn]),br=P.useCallback(()=>{let e=N.state.sessionId;e===null?O(`Could not open the upload form because the session id is not known yet.`,`error`):me(`/api/mock/${e}`)},[N.state.sessionId,me,O]),xr=P.useCallback(()=>{xn===null?(fe!==null&&he(),_n.isOpen&&_n.close(),V.open()):O(`Close the node editor first.`,`info`)},[xn,fe,he,V.open,_n,O]),Sr=P.useCallback(()=>{xn===null?(fe!==null&&he(),_n.isOpen&&_n.close(),V.openInDeploy()):O(`Close the node editor first.`,`info`)},[xn,fe,he,V.openInDeploy,_n,O]),Cr=P.useCallback((e=`input`,t=!1)=>{if(xn!==null){if(!t){O(`Close the node editor first.`,`info`);return}if(xn.phase===`sending`)return;yn.close()}if(fe!==null&&he(),V.isOpen){if(V.busy){O(`Wait for the graph set to finish packing.`,`info`);return}V.close()}_n.open(e)},[xn,yn,fe,he,V,_n,O]),wr=P.useCallback(()=>Cr(`input`),[Cr]),Tr=xn!==null&&xn.action===`edit-node`?Object.keys(yg).find(e=>yg[e]===xn.formState.alias.trim())??null:null;return B.jsxs(`div`,{className:F.wrapper,children:[B.jsx(Ci,{toasts:re,onRemove:k}),xe&&I&&B.jsx(f2,{defaultGraphId:al(hn),supportsFolderPicker:dl(),onConfirm:we,onCancel:()=>Se(!1)}),be.pending&&B.jsx(p2,{pending:be.pending,onReplace:be.confirmPending,onCancel:be.cancelPending}),Sn!==null&&B.jsx(S1,{formState:Sn.formState,phase:Sn.phase,lockReason:Sn.phase===`sending`?`sending`:Sn.connectionLost?`disconnected`:null,serverMessage:Sn.serverMessage,validationErrors:yn.validationErrors,anchor:Cn,onFormStateChange:yn.updateFormState,onSubmit:yn.submit,onClose:yn.close}),B.jsxs(`header`,{className:F.header,children:[B.jsx(`h1`,{className:F.title,children:g}),B.jsxs(`div`,{className:F.headerActions,children:[s&&B.jsx(sa,{disabled:!I,defaultName:on,savedName:pn,onSave:cr,nameExists:an.hasGraph,connected:j.connected}),s&&an.savedGraphs.length>0&&B.jsx(la,{savedGraphs:an.savedGraphs,onLoad:lr,onDelete:an.deleteGraph,connected:j.connected}),B.jsx(`button`,{className:F.panelToggle,onClick:()=>{xn===null?fe===null?V.isOpen?V.busy||(V.close(),xt(!0)):_n.isOpen?_n.busy||(_n.close(),xt(!0)):xt(e=>!e):(he(),xt(!0)):xn.phase!==`sending`&&(yn.close(),xt(!0))},"aria-label":xn===null?fe===null?V.isOpen?`Show console panel and close the graph-set panel`:_n.isOpen?`Show console panel and close the schema panel`:vt?`Hide console panel`:`Show console panel`:`Show console panel and close the upload form`:`Show console panel and close the node editor`,"aria-pressed":or,title:xn===null?fe===null?V.isOpen?`Closes the graph-set panel`:_n.isOpen?`Closes the schema panel`:void 0:`Closes the upload form`:`Closes the node editor`,children:`Console`}),l&&B.jsxs(`button`,{className:F.panelToggle,onClick:()=>wt(e=>!e),"aria-label":Ct?`Close workspace sidebar`:`Open workspace sidebar`,"aria-pressed":Ct,children:[`Workspace`,St.items.length>0?` (${St.items.length})`:``]}),B.jsx(aa,{addToast:O,sessionCollaboration:m?N:null,onPackageGraphs:f?xr:void 0,onDeployGraphs:f?Sr:void 0,onEditSchema:f?wr:void 0}),u&&B.jsxs(`div`,{className:F.helpButtonWrapper,children:[B.jsx(`button`,{className:`${F.helpToggle}${ut&&!ft?` ${F.helpTogglePulsing}`:``}`,onClick:()=>lt(e=>!e),"aria-label":ct?`Close help panel`:`Open help panel`,"aria-pressed":ct,children:`?`}),ut&&B.jsxs(`div`,{className:`${F.helpHint}${ft?` ${F.helpHintFading}`:``}`,onClick:_t,role:`status`,children:[B.jsx(`kbd`,{className:F.helpHintKbd,children:"Ctrl + `"}),` to toggle help`]})]})]})]}),Tt&&B.jsx(u2,{existingItem:Tt.existingItem,pendingItem:Tt.pendingItem,onReplace:async()=>{try{await St.confirmReplace(Tt.pendingItem,Tt.existingItem.id),Et(null),O(`Clipboard item "${Tt.pendingItem.node.alias}" replaced`,`success`)}catch(e){O(`Replace failed: ${e instanceof Error?e.message:String(e)}`,`error`)}},onCancel:()=>{Et(null),O(`Clip cancelled`,`info`)}}),B.jsxs(ne,{className:F.panelGroup,orientation:fr?`vertical`:`horizontal`,children:[pr!==null&&B.jsxs(B.Fragment,{children:[B.jsx(D,{panelRef:mr,defaultSize:h4(p4[pr]),minSize:`25%`,children:xn===null?fe===null?V.isOpen?B.jsx(pg,{controller:V,supportsFolderPicker:dl()}):_n.isOpen?B.jsx(y1,{controller:_n,graphName:hn,supportsFolderPicker:dl()}):B.jsx(ym,{messages:j.messages,classificationMap:M,onCopy:j.copyMessages,onClear:yr,consoleRef:j.consoleRef,command:j.command,onCommandChange:j.setCommand,onCommandKeyDown:j.handleKeyDown,onSend:j.sendCommand,sendDisabled:!j.connected||!j.command.trim(),inputDisabled:!j.connected,commandHistory:j.history,onGraphLinkMessage:ur,onCopyMessage:()=>O(`Copied to clipboard`,`success`),onSendToJsonPath:dr,onUploadMockData:me,successfulUploadPaths:pe}):B.jsx(ch,{uploadPath:fe,onSuccess:ge,onClose:he,onError:ve,description:`The JSON becomes the instance's input.body, the optional headers its input.header and the optional model variables its model.{name}. In a shared session every member's instance receives them.`,inputPathHints:sr.inputBodyPaths,inputHeaderHints:sr.inputHeaderNames},fe):B.jsx(wm,{mode:xn.action===`edit-node`?`edit`:`create`,formState:xn.formState,phase:xn.phase,lockReason:xn.phase===`sending`?`sending`:xn.connectionLost?`disconnected`:null,serverMessage:xn.serverMessage,validationErrors:yn.validationErrors,onFormStateChange:yn.updateFormState,onSubmit:yn.submit,onClose:yn.close,onOpenSchemaPanel:Tr===null?void 0:()=>Cr(Tr,!0)})}),B.jsx(te,{className:F.resizeHandle,"aria-label":`Resize panels`})]}),B.jsx(D,{defaultSize:_r,minSize:`20%`,children:B.jsx(am,{tabs:h,payload:w,onChange:E,validation:ee,onFormat:vr,onUpload:c?j.uploadPayload:void 0,graphData:I,graphName:hn,activeTab:R,onTabChange:z,onGraphRenderError:e=>O(e,`error`),onGraphDataCopySuccess:()=>O(`Graph JSON copied to clipboard!`,`success`),onGraphDataCopyError:()=>O(`Copy failed`,`error`),graphRunControls:p?{phase:sr.phase,canInstantiate:sr.canInstantiate,canUpload:sr.canUpload,canRun:sr.canRun,disabledReason:sr.disabledReason,inputBodyPaths:sr.inputBodyPaths,inputHeaderNames:sr.inputHeaderNames,onInstantiate:sr.instantiateGraph,onUpload:br,onRun:sr.runGraph}:void 0,isGraphRefreshing:ue,onClipNode:l?nn:void 0,onClipNodes:l?rn:void 0,onClipboardDrop:l?tn:void 0,onImportFiles:f?be.importFiles:void 0,onImportGraph:f?be.openFilePicker:void 0,onDownloadGraph:h.includes(`graph`)?Ce:void 0,onGraphImageSaved:e=>O(`Image saved as ${e}`,`success`),onGraphImageError:e=>O(`Image export failed: ${e}`,`error`),isConnected:j.connected,supportsAuthoring:f,onCreateNode:f?yn.openCreateNode:void 0,onCreateConnection:f?En:void 0,onEditNode:f?tr:void 0,onDeleteNode:f?nr:void 0,onDeleteNodes:f?yn.deleteNodes:void 0,onDeleteConnections:f?er:void 0,panelLayoutKey:`${pr??`closed`}|${Ct}|${ct}`,helpPanel:u&&ct?((e,t)=>B.jsx(l2,{activeTopic:ot,contentProfile:d,onNavigate:st,onClose:()=>lt(!1),onToggleMaximize:e,isMaximized:t})):void 0})}),l&&Ct&&B.jsxs(B.Fragment,{children:[B.jsx(te,{className:F.resizeHandle,"aria-label":`Resize clipboard`}),B.jsx(D,{defaultSize:h4(m4),minSize:`10%`,maxSize:`40%`,children:B.jsx(i2,{connected:j.connected,onPasteToInput:en})})]})]})]})}ie.createRoot(document.getElementById(`root`)).render(B.jsx(P.StrictMode,{children:B.jsx(function(){let e=ue[0].path;return B.jsx(ge,{children:B.jsx(uy,{children:B.jsx(ee,{children:B.jsxs(S,{children:[ue.map(e=>B.jsx(C,{path:e.path,element:B.jsx(g4,{config:e},e.path)},e.path)),B.jsx(C,{path:`*`,element:B.jsx(E,{to:e,replace:!0})})]})})})})},{})}));
//# sourceMappingURL=index-DXQ5RduE.js.map