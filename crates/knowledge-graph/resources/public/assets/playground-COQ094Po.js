import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,r as n,t as r}from"./vendor-react-UGlzBQ7A.js";import{a as i,c as a,o,r as s}from"./vendor-router-B2c582TN.js";import{n as c,r as l,t as u}from"./vendor-panels-DJZGzZK8.js";import{t as d}from"./index-BVH1qHHR.js";import{a as f,c as p,d as m,f as h,i as g,l as _,m as v,n as y,o as b,p as x,r as S,s as C,t as w,u as T}from"./vendor-xyflow-BdGP5Fh_.js";import{i as E,n as ee,r as D,t as O}from"./vendor-json-view-DmNvLCZM.js";import{n as te,t as ne}from"./vendor-markdown-CyrKZlsb.js";var k=e(t(),1);t();var A={wrapper:`_wrapper_1xh50_2`,header:`_header_1xh50_10`,headerActions:`_headerActions_1xh50_21`,title:`_title_1xh50_27`,panelGroup:`_panelGroup_1xh50_36`,panelToggle:`_panelToggle_1xh50_43`,helpToggle:`_helpToggle_1xh50_66`,helpButtonWrapper:`_helpButtonWrapper_1xh50_93`,helpTogglePulsing:`_helpTogglePulsing_1xh50_97`,helpPulse:`_helpPulse_1xh50_168`,helpHint:`_helpHint_1xh50_112`,helpHintFading:`_helpHintFading_1xh50_139`,helpHintKbd:`_helpHintKbd_1xh50_144`,resizeHandle:`_resizeHandle_1xh50_153`},j=e=>{try{return!new DOMParser().parseFromString(e.trim(),`text/xml`).querySelector(`parsererror`)}catch{return!1}},M=e=>{try{return JSON.parse(e),!0}catch{return!1}},N=e=>e.trim()?M(e)?{valid:!0,error:null,type:`json`}:j(e)?{valid:!0,error:null,type:`xml`}:{valid:!1,error:`Invalid JSON/XML format`,type:null}:{valid:!0,error:null,type:null},P=e=>{try{let t=JSON.parse(e);return JSON.stringify(t,null,2)}catch{return e}},re=()=>{let[e,t]=k.useState([]),n=k.useRef(0),r=k.useRef(new Set);return k.useEffect(()=>()=>{r.current.forEach(clearTimeout)},[]),{toasts:e,addToast:k.useCallback((e,i=`info`,a)=>{let o=++n.current;t(t=>[...t,{id:o,message:e,type:i,action:a?.action}]);let s=setTimeout(()=>{r.current.delete(s),t(e=>e.filter(e=>e.id!==o))},a?.durationMs??3e3);r.current.add(s)},[]),removeToast:k.useCallback(e=>{t(t=>t.filter(t=>t.id!==e))},[])}},ie=(e,t)=>{let n=k.useCallback(()=>{try{let n=window.localStorage.getItem(e);return n?JSON.parse(n):t}catch{return t}},[e]),[r,i]=k.useState(n);return k.useEffect(()=>{i(n())},[e]),k.useEffect(()=>{try{window.localStorage.setItem(e,JSON.stringify(r))}catch(t){console.error(`Error setting localStorage key "${e}":`,t)}},[e,r]),k.useEffect(()=>{let t=t=>{(t.key===e||t.key===null)&&i(n())};return window.addEventListener(`storage`,t),()=>window.removeEventListener(`storage`,t)},[e,n]),k.useEffect(()=>{let e=()=>i(n());return window.addEventListener(`focus`,e),document.addEventListener(`visibilitychange`,e),()=>{window.removeEventListener(`focus`,e),document.removeEventListener(`visibilitychange`,e)}},[n]),[r,i]},ae=2e4,F=[{path:`/json-path`,label:`JSON-Path`,title:`JSON-Path Playground`,wsPath:`/ws/json/path`,storageKeyPayload:`jsonpath-last-payload`,storageKeyHistory:`jsonpath-command-history`,storageKeyTab:`jsonpath-right-tab`,storageKeyHelpTopic:`jsonpath-help-topic`,supportsUpload:!0,supportsHelp:!0,helpContentProfile:`json-path`,tabs:[`payload`]},{path:`/`,label:`Minigraph`,title:`Minigraph Playground`,titleFromServer:!0,wsPath:`/ws/graph/playground`,storageKeyPayload:`minigraph-last-payload`,storageKeyHistory:`minigraph-command-history`,storageKeyTab:`minigraph-right-tab`,storageKeySavedGraphs:`minigraph-saved-graphs`,storageKeyHelpTopic:`minigraph-help-topic`,supportsClipboard:!0,supportsHelp:!0,helpContentProfile:`minigraph`,supportsAuthoring:!0,supportsGraphRun:!0,supportsSessionCollaboration:!0,tabs:[`graph`,`graph-data`]}],I={json_simple:JSON.stringify({name:`John Doe`,age:30,city:`New York`},null,2),json_nested:JSON.stringify({user:{name:`Jane Smith`,profile:{email:`jane@example.com`,address:{city:`San Francisco`,country:`USA`}}}},null,2),json_array:JSON.stringify([{id:1,name:`Item 1`,status:`active`},{id:2,name:`Item 2`,status:`pending`},{id:3,name:`Item 3`,status:`inactive`}],null,2),xml_simple:`<?xml version="1.0" encoding="UTF-8"?>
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
</items>`};function oe(e){return`ws://${window.location.host}${e}`}var L=r();function R(e,t,n,r){let i=e[t]??{phase:`idle`,connectionEpoch:null,messages:[]},a=[...i.messages,{id:n,raw:r}];return a.length>200&&a.shift(),{...e,[t]:{...i,messages:a}}}function se(e,t){let n=e[t.path]??{phase:`idle`,connectionEpoch:null,messages:[]};switch(t.type){case`CONNECTING`:return{...e,[t.path]:{...n,phase:`connecting`}};case`CONNECTED`:return R({...e,[t.path]:{...n,phase:`connected`,connectionEpoch:t.id}},t.path,t.id,t.msg);case`MESSAGE_RECEIVED`:return R(e,t.path,t.id,t.msg);case`DISCONNECTED`:return R({...e,[t.path]:{...n,phase:`idle`}},t.path,t.id,t.msg);case`CONNECT_ERROR`:return{...e,[t.path]:{...n,phase:`idle`}};case`CLEAR_MESSAGES`:return{...e,[t.path]:{...n,messages:[]}};default:return e}}var z=k.createContext(null);function B({children:e}){let[t,n]=k.useReducer(se,{}),r=k.useRef({}),i=k.useRef({}),a=k.useRef({});k.useEffect(()=>()=>{Object.entries(r.current).forEach(([e,t])=>{t?.close();let n=i.current[e];n&&clearInterval(n)})},[]);let o=e=>oe(e),s=e=>(a.current[e]=(a.current[e]??0)+1,a.current[e]),c=()=>{let e=new Date,t=e=>String(e).padStart(2,`0`);return`${t(e.getHours())}:${t(e.getMinutes())}:${t(e.getSeconds())}`},l=(e,t)=>JSON.stringify({type:e,message:t,time:c()}),u=e=>{try{let t=JSON.parse(e);if(typeof t==`object`&&t){let e=t.type;return e===`ping`||e===`pong`}}catch{}return!1},d=k.useCallback((e,t)=>{if(!window.WebSocket){t?.(`WebSocket not supported by your browser`,`error`);return}let a=r.current[e];if(a&&(a.readyState===WebSocket.OPEN||a.readyState===WebSocket.CONNECTING)){t?.(`Already connected`,`error`);return}n({type:`CONNECTING`,path:e});let c=new WebSocket(o(e));r.current[e]=c,c.onopen=()=>{n({type:`CONNECTED`,path:e,id:s(e),msg:l(`info`,`connected`)}),t?.(`Connected to WebSocket`,`success`),c.send(JSON.stringify({type:`welcome`})),i.current[e]=setInterval(()=>{c.readyState===WebSocket.OPEN&&c.send(l(`ping`,`keep alive`))},ae)},c.onmessage=t=>{u(t.data)||n({type:`MESSAGE_RECEIVED`,path:e,id:s(e),msg:t.data})},c.onerror=()=>{n({type:`CONNECT_ERROR`,path:e})},c.onclose=a=>{let o=i.current[e];o&&(clearInterval(o),i.current[e]=null),n({type:`DISCONNECTED`,path:e,id:s(e),msg:l(`info`,`disconnected - (${a.code}) ${a.reason}`)}),t?.(`Disconnected from WebSocket`,`info`),r.current[e]===c&&(r.current[e]=null)}},[]),f=k.useCallback(e=>{let t=r.current[e];t?t.close():n({type:`MESSAGE_RECEIVED`,path:e,id:s(e),msg:l(`error`,`already disconnected`)})},[]);k.useEffect(()=>(F.forEach(e=>{d(e.wsPath)}),()=>{F.forEach(e=>{let t=r.current[e.wsPath];t&&t.close()})}),[]);let p=k.useCallback((e,t)=>{let n=r.current[e];return n&&n.readyState===WebSocket.OPEN?(n.send(t),!0):!1},[]),m=k.useCallback((e,t)=>{n({type:`MESSAGE_RECEIVED`,path:e,id:s(e),msg:t})},[]),h=k.useCallback(e=>{n({type:`CLEAR_MESSAGES`,path:e})},[]),[g,_]=k.useState({}),v=k.useCallback((e,t)=>{_(n=>{if(t===null){let t={...n};return delete t[e],t}return{...n,[e]:t}})},[]),y=k.useCallback(e=>g[e]??null,[g]),b=k.useCallback(e=>{let t=g[e]??null;return t!==null&&_(t=>{let n={...t};return delete n[e],n}),t},[g]),x=k.useCallback(e=>t[e]??{phase:`idle`,connectionEpoch:null,messages:[]},[t]),S=k.useMemo(()=>({getSlot:x,connect:d,disconnect:f,send:p,appendMessage:m,clearMessages:h,setPendingPayload:v,peekPendingPayload:y,takePendingPayload:b}),[x,d,f,p,m,h,v,y,b]);return L.jsx(z.Provider,{value:S,children:e})}function ce(){let e=k.useContext(z);if(!e)throw Error(`useWebSocketContext must be used inside <WebSocketProvider>`);return e}var le=e=>{try{let t=JSON.parse(e);return{type:t.type||`info`,message:t.message||e,time:t.time,raw:e}}catch{return{type:`raw`,message:e,time:null,raw:e}}},ue=e=>({info:`ℹ️`,error:`❌`,ping:`🔄`,welcome:`👋`,raw:``})[e]??`•`,de=e=>{try{let t=JSON.parse(e);if(typeof t==`object`&&t)return{isJSON:!0,data:t}}catch{}return{isJSON:!1,data:null}};function fe(e){if(!e.includes(`Graph exported to `))return null;let t=pe(e);if(!t)return null;let n=t.split(`/`)[4];return n?{graphName:n,apiPath:t}:null}function V(e){let t=de(e);return!t.isJSON||(t.data.type,!1)}function pe(e){let t=e.match(/\/api\/graph\/model\/([^\s'"]+)/);return t?t[0]:null}function me(e){return V(e)?pe(e)!==null:!1}function H(e){let t=e.match(/\/api\/json\/content\/([\w-]+)/);return t?t[0]:null}function he(e){let t=e.match(/Large payload \((\d+)\)\s*->\s*GET\s+(\/api\/inspect\/[^\s]+)/i);if(!t)return null;let n=parseInt(t[1],10),r=t[2];return{apiPath:r,byteSize:n,filename:`${r.split(`/`).filter(Boolean).pop()??`payload`}.json`}}function ge(e){if(!e.startsWith(`> `))return!1;let t=e.slice(2).trim().toLowerCase();return t===`help`||t.startsWith(`help `)?!0:t.startsWith(`describe `)?!t.slice(9).trim().startsWith(`graph`):!1}function _e(e){if(!e.startsWith(`> `)||!e.slice(2).trimStart().toLowerCase().startsWith(`import graph from `))return null;let t=e.slice(2).trimStart().slice(18).trim();return t.length>0?t:null}var et=/^node ([A-Za-z0-9_-]+) created$/i,tt=/^node ([A-Za-z0-9_-]+) already exists$/i,nt=/^node ([A-Za-z0-9_-]+) updated$/i,rt=/^node ([A-Za-z0-9_-]+) deleted$/i,it=/^node ([A-Za-z0-9_-]+) connected to ([A-Za-z0-9_-]+)$/i,at=/^node ([A-Za-z0-9_-]+) not found$/i,U=/^Source and target nodes must be different$/i,ot=/^Syntax: connect \{node-A\} to \{node-B\} with \{relation\}$/i,st=/^ERROR: (.+)$/;function ct(e){let t=e.trim();if(t.startsWith(`> `))return null;let n=t.match(et);if(n)return{status:`accepted`,action:`create-node`,alias:n[1],targetAlias:null,message:t};let r=t.match(tt);if(r)return{status:`rejected`,action:`create-node`,alias:r[1],targetAlias:null,message:t};let i=t.match(nt);if(i)return{status:`accepted`,action:`edit-node`,alias:i[1],targetAlias:null,message:t};let a=t.match(rt);if(a)return{status:`accepted`,action:`delete-node`,alias:a[1],targetAlias:null,message:t};let o=t.match(it);if(o)return{status:`accepted`,action:`create-connection`,alias:o[1],targetAlias:o[2],message:t};let s=t.match(at);return s?{status:`rejected`,action:null,alias:s[1],targetAlias:null,message:t}:U.test(t)||ot.test(t)?{status:`rejected`,action:`create-connection`,alias:null,targetAlias:null,message:t}:t.match(st)?{status:`error`,action:null,alias:null,targetAlias:null,message:t}:null}function lt(e){if(!V(e)||e.startsWith(`> `)||me(e))return null;let t=e.toLowerCase();return t.includes(`graph model imported as draft`)?`import-graph`:t.includes(` -> `)&&t.includes(`removed`)||t.startsWith(`node `)&&(t.includes(` created`)||t.includes(` updated`)||t.includes(` deleted`)||t.includes(` connected to `)||t.includes(` imported from `)||t.includes(` overwritten by node from `))?`node-mutation`:null}var ut={command:``,historyIndex:-1,draftCommand:``};function dt(e,t){switch(t.type){case`SET_COMMAND`:return{...e,command:t.value,historyIndex:-1,draftCommand:``};case`CLEAR_COMMAND`:return{...e,command:``,historyIndex:-1,draftCommand:``};case`SET_HISTORY_INDEX`:return{...e,historyIndex:t.index,command:t.command};case`ENTER_HISTORY`:return{...e,historyIndex:0,command:t.command,draftCommand:e.command};case`EXIT_HISTORY`:return{...e,historyIndex:-1,command:e.draftCommand,draftCommand:``};default:return e}}function ft({wsPath:e,storageKeyHistory:t,payload:n,addToast:r,bus:i,handleLocalCommand:a}){let o=ce(),{phase:s,connectionEpoch:c,messages:l}=o.getSlot(e),u=s===`connected`,d=s===`connecting`,[f,p]=k.useReducer(dt,ut),{command:m,historyIndex:h}=f,[g,_]=ie(t,[]),v=k.useRef(null),y=k.useRef(!1);k.useEffect(()=>{v.current&&(v.current.scrollTop=v.current.scrollHeight)},[l]);let b=k.useCallback(()=>{o.connect(e,r)},[o,e,r]),x=k.useCallback(()=>{o.disconnect(e)},[o,e]),S=k.useCallback(()=>{if(s!==`connected`)return;let t=m.trim();t.length!==0&&(a?.(t)===!0?(g[0]!==t&&_(e=>[t,...e].slice(0,50)),o.appendMessage(e,`> `+t),p({type:`CLEAR_COMMAND`})):(o.send(e,t),g[0]!==t&&_(e=>[t,...e].slice(0,50)),t===`load`&&(n.length===0?o.appendMessage(e,`ERROR: please paste JSON/XML payload in input text area`):o.send(e,n)),p({type:`CLEAR_COMMAND`})))},[o,e,s,m,n,g,_,a]),C=k.useCallback(e=>{if(e.key===`ArrowUp`){if(e.preventDefault(),g.length===0)return;if(h===-1)p({type:`ENTER_HISTORY`,command:g[0]});else if(h<g.length-1){let e=h+1;p({type:`SET_HISTORY_INDEX`,index:e,command:g[e]})}}else if(e.key===`ArrowDown`){if(e.preventDefault(),h<=0)h===0&&p({type:`EXIT_HISTORY`});else{let e=h-1;p({type:`SET_HISTORY_INDEX`,index:e,command:g[e]})}}},[g,h]);k.useEffect(()=>{if(i)return i.on(`upload.contentPath`,t=>{if(!y.current)return;if(y.current=!1,n.length===0){o.appendMessage(e,`ERROR: please paste JSON/XML payload in the input text area`);return}let i;try{i=JSON.stringify(JSON.parse(n))}catch{o.appendMessage(e,`ERROR: payload is not valid JSON — cannot upload`);return}fetch(t.uploadPath,{method:`POST`,headers:{"Content-Type":`application/json`},body:i}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);r(`Payload uploaded successfully`,`success`)}).catch(t=>{o.appendMessage(e,`ERROR: upload failed — ${t.message}`),r(`Upload failed: ${t.message}`,`error`)})})},[i,n,e,o,r]),k.useEffect(()=>{if(i||!y.current||l.length===0)return;let t=H(l[l.length-1].raw),a;if(t){if(y.current=!1,n.length===0)o.appendMessage(e,`ERROR: please paste JSON/XML payload in the input text area`);else{try{a=JSON.stringify(JSON.parse(n))}catch{o.appendMessage(e,`ERROR: payload is not valid JSON — cannot upload`);return}fetch(t,{method:`POST`,headers:{"Content-Type":`application/json`},body:a}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);r(`Payload uploaded successfully`,`success`)}).catch(t=>{o.appendMessage(e,`ERROR: upload failed — ${t.message}`),r(`Upload failed: ${t.message}`,`error`)})}}},[i,l,n,e,o,r]);let w=k.useCallback(()=>{s===`connected`&&(n.length===0?r(`Nothing to upload — paste a JSON payload first`,`error`):(y.current=!0,o.send(e,`upload`)))},[o,e,s,n,r]),T=k.useCallback(t=>s===`connected`&&o.send(e,t),[o,e,s]),E=k.useCallback(()=>{navigator.clipboard.writeText(l.map(e=>e.raw).join(`
`)),r(`Console copied to clipboard!`,`success`)},[l,r]),ee=k.useCallback(()=>{o.clearMessages(e),r(`Console cleared`,`info`)},[o,e,r]),D=k.useCallback(t=>{o.appendMessage(e,t)},[o,e]);return{connected:u,connecting:d,connectionEpoch:c,messages:l,command:m,setCommand:k.useCallback(e=>p({type:`SET_COMMAND`,value:e}),[]),connect:b,disconnect:x,sendCommand:S,handleKeyDown:C,consoleRef:v,copyMessages:E,clearMessages:ee,uploadPayload:w,sendRawText:T,appendMessage:D,history:g}}function pt(e){let[t,n]=k.useState(()=>window.matchMedia(e).matches);return k.useEffect(()=>{let t=window.matchMedia(e),r=e=>n(e.matches);return t.addEventListener(`change`,r),()=>t.removeEventListener(`change`,r)},[e]),t}function mt(e,t,n){let r=t.includes(n)?n:t[0]??`graph`;return typeof e==`string`&&t.includes(e)?e:r}function ht(e){return typeof e==`object`&&e&&Array.isArray(e.nodes)&&e.nodes.length>0?e:null}function gt(e,t,n,r,i){let[a,o]=k.useState(null),[s,c]=ie(i,n),l=mt(s,r,n),[u,d]=k.useState(!1),f=k.useCallback(e=>{c(t=>{let i=mt(t,r,n);return mt(typeof e==`function`?e(i):e,r,n)})},[c,r,n]);k.useEffect(()=>{s!==l&&c(l)},[s,l,c]);let p=k.useRef(e);k.useEffect(()=>{p.current=e},[e]);let m=k.useRef(!1);k.useEffect(()=>{m.current=a!==null},[a]);let h=k.useRef(null);k.useEffect(()=>{if(!e){o(null);return}let t=new AbortController;return o(null),fetch(e,{signal:t.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{let t=ht(e);t&&(o(t),f(`graph`))}).catch(()=>{}),()=>{t.abort()}},[e]);let g=k.useCallback(()=>{let e=p.current;if(!e)return;h.current?.abort();let n=new AbortController;h.current=n,d(!0),fetch(e,{signal:n.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{let t=ht(e),n=t!==null&&!m.current;o(t),n&&f(`graph`),d(!1)}).catch(e=>{e.name!==`AbortError`&&(t(`Graph refresh failed: ${e.message}`,`error`),d(!1))})},[]);return k.useEffect(()=>()=>{h.current?.abort()},[]),{graphData:a,setGraphData:o,rightTab:l,setRightTab:f,isRefreshing:u,refetchGraph:g}}function _t({bus:e,hasGraph:t,connected:n,refetchGraph:r,clearGraph:i,addToast:a}){let o=k.useRef(null),s=k.useRef(t),c=k.useRef(n),l=k.useRef(r);k.useEffect(()=>{s.current=t},[t]),k.useEffect(()=>{c.current=n},[n]),k.useEffect(()=>{l.current=r},[r]),k.useEffect(()=>{!n&&o.current!==null&&(clearTimeout(o.current),o.current=null)},[n]),k.useEffect(()=>e.on(`graph.mutation`,e=>{c.current&&(e.mutationType===`import-graph`?(o.current!==null&&(clearTimeout(o.current),o.current=null),l.current(),a(`Graph imported — refreshing view…`,`info`)):(o.current!==null&&clearTimeout(o.current),o.current=setTimeout(()=>{o.current=null,c.current&&(l.current(),a(s.current?`Graph updated — refreshing…`:`Graph updated — opening Graph tab…`,`info`))},300)))}),[e,a]),k.useEffect(()=>e.on(`session.reset`,()=>{o.current!==null&&(clearTimeout(o.current),o.current=null),i()}),[e,i]),k.useEffect(()=>()=>{o.current!==null&&clearTimeout(o.current)},[])}function en(e){let t=e.trim(),n=t.toLowerCase();if(n===`help`||n.startsWith(`help `))return t.replace(/^help\s*/i,``).trim().toLowerCase();let[r,i,a,...o]=n.split(/\s+/);return r===`describe`&&i===`skill`&&a!==void 0&&o.length===0?a.replace(/\./g,`-`):null}var tn=Object.fromEntries(Object.entries(Object.assign({"../../../../../src/main/resources/help/help connect.md":`Connect two nodes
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
`,"../../../../../src/main/resources/help/help create.md":`Create a node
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
`,"../../../../../src/main/resources/help/help data-dictionary.md":`Data Dictionary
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
`,"../../../../../src/main/resources/help/help delete.md":`Delete a node, a connection or the fetch cache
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
`,"../../../../../src/main/resources/help/help deploy.md":`Hot deployment of graph sets
============================
Deploy a certified graph set to this running engine without a restart, and
undeploy it by name (RFC-0017). The Playground's "Graph set packaging" panel
has a Deploy view for it in dev mode; two Node scripts in the starter
template do the same for an engine that has no Playground; and the engine's
REST entries serve both. The deployed sets are held in a folder, or in a
deployment store that every instance reads (RFC-0021).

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
- With a deployment store the view names the store, the list is the
  store's records - the same on every instance - and "Sync…" appears beside
  "Refresh". A sync makes every instance equal to the store: each loads the
  sets it lacks, and removes every hot-deployed set the store holds no
  record of. It asks first, over a list read again, because the list is
  what a sync enforces: it shows the sets the store holds, the sets this
  instance removes, and says so when the store holds none - then a sync
  removes every hot-deployed set from every instance. A set with the
  status "deployed on this instance only" has no record to undeploy; a
  sync removes it.
- When the engine's switch is off, its entries are not served (404) and
  the view says so, naming graph.hot.deploy. A 503 that says "hot
  deployment is off on this engine" means the switch is on but the engine
  turned hot deployment off for this run - its folder is refused, or the
  store it names is not installed; the view shows the reason the answer
  gives, which the engine's log gives too. Any other 503 is a deployment
  store that cannot be reached: nothing changed, the view stays as it is
  with the reason in place, and the call can be repeated.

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
node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine --folder ./certified
node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine --sync
\`\`\`

The answer prints as the engine gives it; the exit code is 0 on success, 1
on a refusal with the reasons on stderr, 2 on a usage error.

'--folder' deploys every .pack of a folder in name order, prints one answer
per set, and exits 1 when any was refused, after trying all. It seeds a
deployment store from the certified packages: one upload through the
gateway writes the store and reaches every instance. '--sync' posts the
sync and prints what the instance that took the call did; read '--list'
first.

The engine side
---------------
- One switch, off by default: graph.hot.deploy registers the deploy, the
  undeploy and the list entry. graph.hot.undeploy, a second switch through
  4.12.33, is retired: it decides nothing, and the engine says so at
  startup when it is set. location.graph.deploy (default file:/tmp/deploy)
  is a file:/ folder the application can write, outside the Playground's
  temp folder and every manifest's 'unpack' folder - mount it as a
  persistent volume to survive a restart. graph.hot.throttle (ms, default
  0) is the least time between two reads of a set's record. graph.hot.store
  names the durable copy of the deployed sets: 'folder', the default, or
  'redis', a deployment store that the minigraph-deploy-redis extension
  installs. A key is never set under the switch: in a configuration file
  it would replace the switch's value.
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
- With graph.hot.store=redis the store is the durable copy and the folder
  is each instance's working copy, so no shared volume is mounted. An
  upload is gated, written to the store and announced, and every instance
  loads it; an undeploy removes the store's record and package, and every
  instance drops the set. Nothing is read from the store while a graph
  runs. An instance that starts reads the store before it serves; when the
  store cannot be reached it serves the graphs of its manifests, an unknown
  graph id answers 503 until the store is read, and a deploy, an undeploy,
  the list and a sync answer 503 with the reason. An instance subscribes
  again by itself and loads what it missed; it removes nothing by itself,
  so a set whose undeploy it missed stays until POST /api/graph-set/sync.
  One set owns a graph id on every instance: the store refuses a second
  owner (409). graph.deployment.health, named among the application's
  health dependencies, reports an instance that is not subscribed, or
  differs from the store.
- A node that consumes a task route (graph.task, graph.suspend,
  graph.resume) may name its function's provider: server.url, the
  provider's Event-over-HTTP endpoint (/api/event supplied when the URL has
  no path), and server.header[] for a gateway's token - so a hot-deployed
  graph reaches a function the static Event-over-HTTP map has never heard
  of. See 'help graph-task'.

See also 'help package', 'help export' and the guides: the configuration
reference and the AI agent guide's deployment section.
`,"../../../../../src/main/resources/help/help describe.md":`Describe graph, node, connection or skill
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
`,"../../../../../src/main/resources/help/help edit.md":`Edit a node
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
`,"../../../../../src/main/resources/help/help execute.md":`Execute a single node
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
`,"../../../../../src/main/resources/help/help export.md":`Export a graph model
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
`,"../../../../../src/main/resources/help/help graph-api-fetcher.md":`Skill: Graph API Fetcher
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
`,"../../../../../src/main/resources/help/help graph-data-mapper.md":`Skill: Graph Data Mapper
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
`,"../../../../../src/main/resources/help/help graph-extension.md":`Skill: Graph Extension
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
`,"../../../../../src/main/resources/help/help graph-island.md":`Skill: Graph Island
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
`,"../../../../../src/main/resources/help/help graph-join.md":`Skill: Graph Join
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
`,"../../../../../src/main/resources/help/help graph-js.md":`Skill: Graph JS (deprecated)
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
`,"../../../../../src/main/resources/help/help graph-math.md":`Skill: Graph Math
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
`,"../../../../../src/main/resources/help/help graph-resume.md":`Skill: Graph Resume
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
`,"../../../../../src/main/resources/help/help graph-suspend.md":`Skill: Graph Suspend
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
`,"../../../../../src/main/resources/help/help graph-task.md":`Skill: Graph Task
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
`,"../../../../../src/main/resources/help/help import.md":`Import a graph model or a node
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
`,"../../../../../src/main/resources/help/help inspect.md":`Inspect the state machine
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
`,"../../../../../src/main/resources/help/help instantiate.md":`Instantiate a graph instance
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
`,"../../../../../src/main/resources/help/help list.md":`List nodes, connections, graphs or flows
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
`,"../../../../../src/main/resources/help/help package.md":`Graph set packaging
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
`,"../../../../../src/main/resources/help/help run.md":`Run a graph instance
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
`,"../../../../../src/main/resources/help/help schema.md":`Graph schema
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
`,"../../../../../src/main/resources/help/help seen.md":`Display nodes that have been 'seen'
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
`,"../../../../../src/main/resources/help/help session.md":`Session commands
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
`,"../../../../../src/main/resources/help/help tutorial 1.md":`Tutorial 1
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
`,"../../../../../src/main/resources/help/help tutorial 10.md":`Tutorial 10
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
`,"../../../../../src/main/resources/help/help tutorial 11.md":`Tutorial 11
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
`,"../../../../../src/main/resources/help/help tutorial 12.md":`Tutorial 12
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
`,"../../../../../src/main/resources/help/help tutorial 13.md":`Tutorial 13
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
`,"../../../../../src/main/resources/help/help tutorial 14.md":`Tutorial 14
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
`,"../../../../../src/main/resources/help/help tutorial 2.md":`Tutorial 2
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
`,"../../../../../src/main/resources/help/help tutorial 3.md":`Tutorial 3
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
`,"../../../../../src/main/resources/help/help tutorial 4.md":`Tutorial 4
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
`,"../../../../../src/main/resources/help/help tutorial 5.md":`Tutorial 5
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
`,"../../../../../src/main/resources/help/help tutorial 6.md":`Tutorial 6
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
`,"../../../../../src/main/resources/help/help tutorial 7.md":`Tutorial 7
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
`,"../../../../../src/main/resources/help/help tutorial 8.md":`Tutorial 8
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
`,"../../../../../src/main/resources/help/help tutorial 9.md":`Tutorial 9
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
`,"../../../../../src/main/resources/help/help update.md":`Update a node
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
`,"../../../../../src/main/resources/help/help upload.md":`Upload mock data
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
`,"../../../../../src/main/resources/help/help.md":`MiniGraph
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
`})).map(([e,t])=>[function(e){let t=e.split(`/`);return(t[t.length-1]??e).replace(/\.md$/,``)}(e),t])),nn={help:`# JSON-Path Playground Overview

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
- Use the maximize button to expand Help and the close button to return to the editor`};function rn(e,t=`minigraph`){let n=e===``?`help`:`help ${e}`;return(t===`json-path`?nn:tn)[n]??null}var an=Object.keys(tn).filter(e=>e!==`help`).map(e=>e.replace(/^help\s+/,``)).sort(),on=[{id:`overview`,label:`Overview`},{id:`graph-model`,label:`Graph Model`},{id:`graph-skills`,label:`Graph Skills`},{id:`instance-model`,label:`Instance Model`},{id:`tutorials`,label:`Tutorials`,chipStripLabel:`Chapters`}],sn=[{id:`overview`,label:`Overview`}];function cn(e=`minigraph`){return e===`json-path`?sn:on}var ln=new Set([`execute`,`inspect`,`instantiate`,`run`,`seen`,`upload`]);function un(e,t=`minigraph`){return t===`json-path`||e===``?`overview`:e.startsWith(`tutorial `)?`tutorials`:e.startsWith(`graph-`)?`graph-skills`:ln.has(e)?`instance-model`:`graph-model`}function dn(e,t=`minigraph`){if(e===`overview`)return[``];if(t===`json-path`)return[];let n=an.filter(n=>un(n,t)===e);return e===`tutorials`?[...n].sort((e,t)=>parseInt(e.replace(/^tutorial\s+/,``),10)-parseInt(t.replace(/^tutorial\s+/,``),10)):n}function fn(e=`minigraph`){return cn(e).flatMap(t=>dn(t.id,e))}fn();function pn(e,t,n=`minigraph`){if(!t)return null;let r=en(e);return r===null||rn(r,n)===null?null:r}function mn({bus:e,setHelpTopic:t,onTabSwitch:n,enabled:r=!0,contentProfile:i=`minigraph`}){let a=k.useRef(n);k.useEffect(()=>{a.current=n}),k.useEffect(()=>{if(r)return e.on(`command.helpOrDescribe`,e=>{let n=pn(e.commandText,!0,i);n!==null&&(t(n),a.current())})},[e,t,r,i])}function hn({ctx:e,navigate:t,addToast:n,wsPath:r}){let i=F.find(e=>e.tabs.includes(`payload`)&&e.supportsUpload),a=k.useRef(null),o=i?.wsPath;k.useEffect(()=>{if(o&&a.current&&e.getSlot(o).phase===`connected`){let{wsPath:r,json:o}=a.current;a.current=null,e.setPendingPayload(r,o),t(i.path),n(`JSON loaded into JSON-Path editor ✓`,`success`)}},[o,e,t,n,i]);let s=k.useCallback(r=>{if(!i)return;let o=e.getSlot(i.wsPath);o.phase===`connected`?(e.setPendingPayload(i.wsPath,r),t(i.path),n(`JSON loaded into JSON-Path editor ✓`,`success`)):o.phase===`connecting`?(a.current={wsPath:i.wsPath,json:r},n(`Updated pending JSON transfer — latest payload will open when connected`,`info`)):(a.current={wsPath:i.wsPath,json:r},e.connect(i.wsPath,n),n(`Connecting to JSON-Path Playground…`,`info`))},[e,t,n,i]);return{handleSendToJsonPath:i&&r!==i.wsPath?s:void 0}}function gn({addToast:e}){let[t,n]=k.useState(null),r=k.useRef(null),i=k.useRef([]),a=k.useRef(null),[o,s]=k.useState(new Set),c=k.useCallback(e=>{let t=r.current;t===null?(a.current=document.activeElement,r.current=e,n(e)):t!==e&&!i.current.includes(e)&&i.current.push(e)},[]),l=k.useCallback(()=>{let e=i.current.shift()??null;r.current=e,n(e),e===null&&setTimeout(()=>a.current?.focus(),0)},[]);return{uploadPanelPath:t,successfulUploadPaths:o,handleOpenUploadPanel:c,handleCloseUploadPanel:k.useCallback(()=>{l()},[l]),handleCloseUploadPath:k.useCallback(e=>{if(r.current===e)return l(),!0;let t=i.current.indexOf(e);return t!==-1&&(i.current.splice(t,1),!0)},[l]),handleUploadSuccess:k.useCallback(t=>{let n=r.current;n&&s(e=>new Set([...e,n])),l(),e(`Mock data uploaded successfully ✓`,`success`)},[e,l]),handleUploadError:k.useCallback(t=>{e(`Upload failed: ${t}`,`error`)},[e]),resetSuccessfulPaths:k.useCallback(()=>{s(new Set)},[])}}function _n({bus:e,connected:t,appendMessage:n,addToast:r}){let i=k.useRef(null),a=k.useRef(!1),o=k.useRef(n);k.useEffect(()=>{o.current=n},[n]);let s=k.useRef(r);k.useEffect(()=>{s.current=r},[r]),k.useEffect(()=>{t||(i.current?.abort(),i.current=null,a.current=!1)},[t]),k.useEffect(()=>()=>{i.current?.abort()},[]),k.useEffect(()=>e.on(`payload.large`,e=>{if(a.current)return;let{apiPath:t,byteSize:n}=e;i.current?.abort();let r=new AbortController;i.current=r;let c=(n/1048576).toFixed(2);s.current(`Fetching large payload (${c} MB)…`,`info`),a.current=!0,fetch(t,{signal:r.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.text()}).then(e=>{if(!e.trim())throw Error(`empty response body`);let t=e;try{t=JSON.stringify(JSON.parse(e),null,2)}catch{}o.current(t),a.current=!1,i.current=null}).catch(e=>{e.name!==`AbortError`&&(a.current=!1,i.current=null,o.current(`ERROR: payload fetch failed — ${e.message}`),s.current(`Payload fetch failed: ${e.message}`,`error`))})}),[e])}function er(e){let[t,n]=ie(e,{}),r=k.useCallback(e=>{n(t=>({...t,[e]:{name:e,savedAt:new Date().toISOString()}}))},[n]),i=k.useCallback(e=>{n(t=>{let n={...t};return delete n[e],n})},[n]),a=k.useCallback(e=>Object.prototype.hasOwnProperty.call(t,e),[t]);return{savedGraphs:k.useMemo(()=>Object.values(t).sort((e,t)=>new Date(t.savedAt).getTime()-new Date(e.savedAt).getTime()),[t]),saveGraph:r,deleteGraph:i,hasGraph:a}}var tr={importedName:null,lastSavedName:null,isSaved:!1,untitledSlotConsumed:!1};function nr(e,t){switch(t.type){case`imported`:return{...e,importedName:t.name,lastSavedName:null,isSaved:!1};case`exported`:return{...e,lastSavedName:t.name,isSaved:!0,untitledSlotConsumed:e.untitledSlotConsumed||t.consumesUntitled};case`dirty`:return{...e,isSaved:!1};case`reset`:return{...tr}}}var rr=new Map;function ir(e,t){let n=e.on(`command.importGraph`,e=>{t.onImported(e.graphName)}),r=e.on(`graph.exported`,e=>{t.onExported(e.graphName)}),i=e.on(`graph.mutation`,()=>{t.onDirty()}),a=e.on(`session.reset`,()=>{t.onReset()});return()=>{n(),r(),i(),a()}}function ar(e,t,n,r){let[i,a]=ie(e,1),[o,s]=k.useState(()=>{let t=rr.get(e);return t&&function(e,t,n){return t&&n!==null&&e===n}(t.connectionEpoch,n,r)?t.state:{...tr}}),c=k.useRef(o),l=k.useCallback(t=>{let n=nr(c.current,t);c.current=n,t.type===`reset`?rr.delete(e):r!==null&&rr.set(e,{connectionEpoch:r,state:n}),s(n)},[r,e]),u=k.useCallback(e=>{l({type:`exported`,name:e,consumesUntitled:e===`untitled-${i}`})},[i,l]),d=k.useCallback(()=>{let t=rr.get(e)?.state;(c.current.untitledSlotConsumed||t?.untitledSlotConsumed)&&a(e=>e+1),l({type:`reset`})},[a,e,l]),f=k.useRef(r);return k.useEffect(()=>{let t=rr.get(e)?.connectionEpoch;(!n||f.current!==r||t!==void 0&&t!==r)&&d(),f.current=r},[n,r,d,e]),k.useEffect(()=>ir(t,{onImported:e=>l({type:`imported`,name:e}),onExported:u,onDirty:()=>l({type:`dirty`}),onReset:d}),[t,d,u,l]),{defaultName:o.lastSavedName??o.importedName??`untitled-${i}`,savedName:o.isSaved?o.lastSavedName:null,resetName:d}}var or=new Set([`description`,`question`,`purpose`]),sr=`input.body`,cr=`input.header`;function lr(e){return/[A-Za-z0-9_.]/.test(e)}function ur(e){return/[A-Za-z0-9_.*\[\]-]/.test(e)}function dr(e,t,n){let r=0;for(;r<e.length;){let i=e.indexOf(t,r);if(i===-1)return;let a=i>0?e[i-1]:``,o=i>1?e[i-2]:``,s=e[i+t.length]??``;if(a&&lr(a)&&(a!==`.`||o!==`$`)||s&&/[A-Za-z0-9_]/.test(s)){r=i+t.length;continue}let c=i+t.length;for(;c<e.length&&ur(e[c]);)c+=1;let l=e.slice(i,c);for(;l.endsWith(`.`)||l.endsWith(`-`)||l.endsWith(`[`);)l=l.slice(0,-1);for(;l.endsWith(`]`)&&!l.includes(`[`);)l=l.slice(0,-1);n.add(l),r=Math.max(c,i+t.length)}}function fr(e,t,n,r){if(!(r&&or.has(r.toLowerCase()))){if(typeof e==`string`)dr(e,t,n);else if(Array.isArray(e))for(let r of e)fr(r,t,n);else if(typeof e==`object`&&e)for(let[r,i]of Object.entries(e))fr(i,t,n,r)}}function pr(e,t){if(!e)return[];let n=new Set;for(let r of e.nodes)fr(r.properties,t,n);return Array.from(n).sort()}var mr={instantiate:`instantiate graph`,run:`run`},hr=/^Graph instance created\. Loaded (\d+) mock (?:entry|entries), model\.ttl = (\d+) ms$/,gr=/^Graph traversal completed in (\d+) ms$/,_r=/^ERROR:\s*(.+)$/,ei=1e4,W={phase:`idle`,pendingSignal:null,ownAction:!1,invalidated:!1};function ti({enabled:e,bus:t,connected:n,connectionEpoch:r,graphData:i,graphIdentity:a,isPrimary:o,sendRawText:s,addToast:c}){let[l,u]=k.useState(W),d=k.useRef(W),f=k.useRef(s),p=k.useRef(c),m=k.useMemo(()=>function(e){return pr(e,sr)}(i),[i]),h=k.useMemo(()=>function(e){return pr(e,cr).map(e=>e===cr?`*`:e.slice(13))}(i),[i]),g=m.length>0||h.length>0,_=k.useRef(m),v=k.useRef(g);k.useEffect(()=>{f.current=s},[s]),k.useEffect(()=>{p.current=c},[c]),k.useEffect(()=>{_.current=m},[m]),k.useEffect(()=>{v.current=g},[g]);let y=k.useCallback(e=>{d.current=e,u(e)},[]),b=k.useCallback(()=>{y({...W})},[y]),x=k.useCallback(()=>{let e=d.current;e.pendingSignal===null?b():y({...e,phase:`outcome-uncertain`,invalidated:!0})},[b,y]),S=k.useCallback((e,t,n)=>(y(t),f.current(e)?!0:(b(),p.current(n,`error`),!1)),[b,y]),C=e&&n&&i!==null,w=C&&(l.phase===`idle`||l.phase===`ready`),T=C&&l.phase===`ready`,E=C&&l.phase===`ready`,ee=e?i?n?``:`Connect first to run the graph`:`Load a graph first`:`Graph run controls are unavailable`,D=k.useCallback(()=>!E||d.current.phase!==`ready`?!1:S(mr.run,{phase:`running`,pendingSignal:`run-terminal`,ownAction:!0,invalidated:!1},`Could not run graph because the WebSocket is not open.`),[E,S]),O=k.useCallback(()=>{if(!w)return!1;let e=d.current;return e.phase!==`idle`&&e.phase!==`ready`?!1:S(mr.instantiate,{phase:`instantiating`,pendingSignal:`instance-created`,ownAction:!0,invalidated:!1},`Could not instantiate graph because the WebSocket is not open.`)},[w,S]);k.useEffect(()=>{let e=t.on(`graph.instance.created`,()=>{let e=d.current;e.pendingSignal===`instance-created`&&(e.invalidated?b():(y({phase:`ready`,pendingSignal:null,ownAction:!1,invalidated:!1}),e.ownAction&&p.current(v.current?`Graph instantiated. Upload mock input if the run needs it, then run.`:`Graph instantiated and ready to run.`,`success`)))}),n=t.on(`graph.instance.cleared`,b),r=t.on(`graph.mutation`,x),i=t.on(`session.reset`,b),a=t.on(`graph.exported`,x),o=t.on(`graph.run.terminal`,e=>{let t=d.current;if(t.pendingSignal!==`run-terminal`)return;let n=!t.invalidated&&e.status===`aborted`;b(),n&&p.current(`Graph run aborted. See the console for details.`,`error`)}),s=t.on(`command.error`,e=>{let t=d.current;if(t.pendingSignal!==`instance-created`)return;let n=!t.invalidated;b(),n&&p.current(`Could not instantiate graph: ${e.message}`,`error`)}),c=t.on(`command.echo`,e=>{let t=d.current;(t.phase===`idle`||t.phase===`ready`)&&(function(e){let t=e.trim().toLowerCase();return t===mr.instantiate||t===`${mr.instantiate}...`}(e.commandText)?y({phase:`instantiating`,pendingSignal:`instance-created`,ownAction:!1,invalidated:!1}):e.commandText.trim().toLowerCase()===mr.run&&y({phase:`running`,pendingSignal:`run-terminal`,ownAction:!1,invalidated:!1}))});return()=>{e(),n(),r(),i(),a(),o(),s(),c()}},[t,x,b,y]),k.useEffect(()=>{if(l.phase!==`instantiating`)return;let e=setTimeout(()=>{let e=d.current;e.phase===`instantiating`&&(y({...e,phase:`outcome-uncertain`}),p.current(`Graph setup is taking longer than expected. Waiting for the backend outcome…`,`info`))},ei);return()=>clearTimeout(e)},[l.phase,y]);let te=k.useRef(a);k.useEffect(()=>{te.current!==a&&x(),te.current=a},[a,x]);let ne=k.useRef(r);k.useEffect(()=>{ne.current!==r&&b(),ne.current=r},[r,b]);let A=k.useRef(o);k.useEffect(()=>{A.current!==o&&b(),A.current=o},[o,b]),k.useEffect(()=>{!e||!n?b():i||x()},[e,n,i,b,x]);let j=l.phase!==`idle`&&l.phase!==`ready`;return{phase:l.phase,ready:l.phase===`ready`,busy:j,canInteract:C,canInstantiate:w,canUpload:T,canRun:E,disabledReason:ee,inputBodyPaths:m,inputHeaderNames:h,runGraph:D,instantiateGraph:O}}function ni({bus:e,connected:t,sendRawText:n,saveGraph:r,addToast:i}){let a=k.useRef(null),o=k.useCallback(e=>{if(!t){i(`Save failed: connection required to export graph`,`error`);return}let r=setTimeout(()=>{a.current!==null&&(a.current=null,i(`Save failed: export confirmation timed out`,`error`))},1e4);a.current={graphName:e,timeoutId:r},n(`export graph as ${e}`)},[t,n,i]);return k.useEffect(()=>{if(r!==null)return function(e,t){return e.on(`graph.exported`,e=>t(e.graphName))}(e,r)},[e,r]),k.useEffect(()=>e.on(`graph.exported`,e=>{if(a.current===null||e.graphName!==a.current.graphName)return;clearTimeout(a.current.timeoutId);let t=a.current.graphName;a.current=null,i(`Graph saved as "${t}"`,`success`)}),[e,i]),k.useEffect(()=>e.on(`graph.export.failed`,e=>{a.current!==null&&(clearTimeout(a.current.timeoutId),a.current=null,e.reason===`invalid-name`?i(`Save failed: invalid filename (a–z, A–Z, 0–9, hyphen only)`,`error`):i(`Save failed: root node name does not match existing graph`,`error`))}),[e,i]),k.useEffect(()=>{!t&&a.current!==null&&(clearTimeout(a.current.timeoutId),a.current=null,i(`Save failed: connection closed before export confirmation`,`error`))},[t,i]),k.useEffect(()=>()=>{a.current!==null&&clearTimeout(a.current.timeoutId)},[]),{handleSaveGraph:o,handleLoadGraph:k.useCallback(e=>{t&&(n(`import graph from ${e}`),i(`Importing graph "${e}"…`,`info`))},[t,n,i])}}var ri=/^[A-Za-z0-9_-]+$/,ii=/^[A-Za-z0-9_-]+(?:\[(?:0|[1-9]\d*)?\])*$/,ai=new Set([`input`,`output`,`model`,`response`,`result`,`parameter`,`none`,`next`,`api`,`error`]);function oi(e,t){return`properties.${e}.${t}`}function si(e){return e.split(`.`).every(e=>ii.test(e))}function ci(e){return si(e)}function li(e,t={}){let n={},r=t.mode??`create`,i=e.alias.trim(),a=t.originalAlias?.trim()??``,o=e.nodeType.trim();r===`edit`?a?ri.test(a)||(n.alias=`Use only letters, numbers, underscore, and hyphen.`):n.alias=`Original alias is required.`:i?ri.test(i)?ai.has(i.toLowerCase())?n.alias=`"${i}" is reserved.`:t.graphData?.nodes.some(e=>e.alias.toLowerCase()===i.toLowerCase())&&(n.alias=`Node "${i}" already exists in the current graph.`):n.alias=`Use only letters, numbers, underscore, and hyphen.`:n.alias=`Alias is required.`,o&&!ri.test(o)&&(n.nodeType=`Use only letters, numbers, underscore, and hyphen.`);for(let t of e.properties){let e=t.key.trim(),r=t.value.trim();(e||r)&&(!e&&r?n[oi(t.id,`key`)]=`Property key is required when value is present.`:ci(e)||(n[oi(t.id,`key`)]=`Use a property name or dot/bracket path, for example mapping[] or config.value.`),r.includes(`'''`)&&(n[oi(t.id,`value`)]=`Property value cannot contain '''.`))}return{valid:Object.keys(n).length===0,errors:n}}function ui(e,t={}){let n={},r=e.trim();return r?ri.test(r)?t.graphData&&!t.graphData.nodes.some(e=>e.alias.toLowerCase()===r.toLowerCase())&&(n.alias=`Node "${r}" is no longer available in the current graph.`):n.alias=`Use only letters, numbers, underscore, and hyphen.`:n.alias=`Alias is required.`,{valid:Object.keys(n).length===0,errors:n}}function di(e,t){let n={},r=e.trim(),i=t.trim();return r&&ri.test(r)||(n.sourceAlias=`Use only letters, numbers, underscore, and hyphen.`),i&&ri.test(i)||(n.targetAlias=`Use only letters, numbers, underscore, and hyphen.`),!n.sourceAlias&&!n.targetAlias&&r===i&&(n.targetAlias=`Source and target must be different nodes.`),{valid:Object.keys(n).length===0,errors:n}}function fi(e,t){return!!e?.nodes.some(e=>e.alias.toLowerCase()===t.toLowerCase())}function pi(e,t={}){let n={},r=e.sourceAlias.trim(),i=e.targetAlias.trim(),a=e.relation.trim();return t.connected===!1&&(n.command=`Connection disconnected. Reconnect before creating a connection.`),r?ri.test(r)?t.graphData&&!fi(t.graphData,r)&&(n.sourceAlias=`Node "${r}" is no longer available in the current graph.`):n.sourceAlias=`Use only letters, numbers, underscore, and hyphen.`:n.sourceAlias=`Source is required.`,i?ri.test(i)?t.graphData&&!fi(t.graphData,i)&&(n.targetAlias=`Node "${i}" is no longer available in the current graph.`):n.targetAlias=`Use only letters, numbers, underscore, and hyphen.`:n.targetAlias=`Target is required.`,r&&i&&r.toLowerCase()===i.toLowerCase()&&(n.targetAlias=`Source and target nodes must be different.`),a?ri.test(a)||(n.relation=`Use only letters, numbers, underscore, and hyphen.`):n.relation=`Relation is required.`,{valid:Object.keys(n).length===0,errors:n}}var mi=0;function hi(e=``,t=``){return mi+=1,{id:`property-row-${mi}`,key:e,value:t}}function gi(e){let t=e.indexOf(`[`);if(t===-1)return null;let n=e.indexOf(`]`,t+1);return n===-1||e.indexOf(`[`,n+1)!==-1?null:{open:t,close:n}}function _i(e){let t=gi(e);if(!t)return e;let n=e.slice(t.open+1,t.close);return/^\d+$/.test(n)?e.slice(0,t.open+1)+n.padStart(3,`0`)+e.slice(t.close):e}function ea(e){let t=gi(e);if(!t)return e;let n=e.slice(t.open+1,t.close);return/^\d+$/.test(n)?e.slice(0,t.open+1)+e.slice(t.close):e}function ta(e){return e.slice().sort((e,t)=>{let n=_i(e.key.trim()),r=_i(t.key.trim());return!n&&!r?0:n?!r||n<r?-1:+(n>r):1})}var na=`This node contains data that cannot be safely represented in the edit form. Use the console edit command for this node.`;function ra(e,t,n){if(!si(e))return!1;if(Array.isArray(t))return t.length!==0&&t.every((t,r)=>ra(`${e}[${r}]`,t,n));if(typeof t==`object`&&t&&!Array.isArray(t)){let r=Object.entries(t);return r.length!==0&&r.every(([t,r])=>ra(`${e}.${t}`,r,n))}let r=t===null?`null`:String(t);return!r.includes(`'''`)&&(n.push(hi(e,r)),!0)}function ia(e){if(!ri.test(e.alias)||e.types.length>1)return{valid:!1,formState:null,message:na};let t=Object.entries(e.properties),n=[];for(let[e,r]of t)if(!ra(e,r,n))return{valid:!1,formState:null,message:na};let r=ta(n).map(e=>({...e,key:ea(e.key)}));return{valid:!0,formState:{alias:e.alias,nodeType:e.types[0]??``,properties:r.length>0?r:[hi()],source:`edit-node`},message:null}}function aa(e,t=!1){return e.properties.map(e=>({key:e.key.trim(),value:t?e.value.replace(/\r\n/g,`
`).replace(/\r/g,`
`):e.value.trim()})).filter(e=>e.key||e.value.trim())}function oa(e){let t=e.length<=63488?{valid:!0,errors:{}}:{valid:!1,errors:{command:`The node command is too large. Shorten property values before submitting.`}};if(!t.valid)throw Error(t.errors.command)}function sa(e,t,n){n.includes(`
`)?(e.push(`${t}='''`),e.push(n),e.push(`'''`)):e.push(`${t}=${n}`)}function ca(e){let t=li(e);if(!t.valid)throw Error(Object.values(t.errors)[0]??`Invalid node form state.`);let n=e.alias.trim(),r=e.nodeType.trim(),i=aa(e,!0),a=[`create node ${n}`];if(r&&a.push(`with type ${r}`),i.length>0){a.push(`with properties`);for(let e of i)sa(a,e.key,e.value)}let o=a.join(`
`);return oa(o),o}function la(e,t){let n=t.trim(),r=li(e,{mode:`edit`,originalAlias:n});if(!r.valid)throw Error(Object.values(r.errors)[0]??`Invalid node form state.`);let i=e.nodeType.trim(),a=aa(e,!0),o=[`update node ${n}`];if(i&&o.push(`with type ${i}`),a.length>0){o.push(`with properties`);for(let e of a)sa(o,e.key,e.value)}let s=o.join(`
`);return oa(s),s}function ua(e,t={}){let n=e.trim(),r=ui(n,t);if(!r.valid)throw Error(Object.values(r.errors)[0]??`Invalid node alias.`);let i=`delete node ${n}`;return oa(i),i}function da(e,t){let n=e.trim(),r=t.trim(),i=di(n,r);if(!i.valid)throw Error(Object.values(i.errors)[0]??`Invalid connection endpoints.`);let a=`delete connection ${n} and ${r}`;return oa(a),a}function fa(e){let t=pi(e);if(!t.valid)throw Error(Object.values(t.errors)[0]??`Invalid connection form state.`);let n=`connect ${e.sourceAlias.trim()} to ${e.targetAlias.trim()} with ${e.relation.trim()}`;return oa(n),n}function pa(e,t){let n=ia(t);if(!n.valid||n.formState===null)throw Error(`Node "${t.alias}" cannot be pasted: its data cannot be written as a ${e} node command (an empty list or map, a value containing ''', or more than one type).`);return e===`update`?la(n.formState,t.alias):ca(n.formState)}function ma(e,t){let n=t?.nodes.some(t=>t.alias===e.node.alias)?`update`:`create`;return{verb:n,command:pa(n,e.node)}}function ha(e){var t;let{added:n,duplicates:r,failed:i}=e;if(n===0&&r===0&&i===0)return{message:`No selected nodes are available to clip.`,type:`info`};if(n===0&&r>0&&i===0)return{message:`All selected nodes already exist in workspace.`,type:`info`};if(n===0&&r===0&&i>0)return{message:`Failed to clip selected nodes to workspace.`,type:`error`};let a=(t=n,`${t} ${t===1?`node`:`nodes`} clipped to workspace`);return r>0&&(a+=`. ${r} already existed.`),i>0&&(a+=`. ${i} failed.`),{message:a,type:i>0?`error`:`success`}}function ga(e,t,n){let r=[];for(let i of e.connections??[])if(i.source===t&&i.target===n)for(let e of i.relations)r.push(e.type);return r}function _a(e,t){try{let n=new Map,r=(t,r)=>{let i=`${t}	${r}`,a=n.get(i);return a||(a=ga(e,t,r),n.set(i,a)),a},i=[],a=[],o=new Set;for(let{source:e,target:n,relation:s}of t){let t=r(e,n);if(s===void 0){if(t.length===0)continue;for(let r of t)i.push({source:e,target:n,relation:r});t.length=0}else{let r=t.indexOf(s);if(r===-1)continue;t.splice(r,1),i.push({source:e,target:n,relation:s})}let c=[e,n].sort().join(`	`);o.has(c)||(o.add(c),a.push({a:e,b:n}))}if(i.length===0)return null;let s=[];for(let{a:e,b:t}of a){s.push(da(e,t));for(let n of r(e,t))s.push(fa({sourceAlias:e,targetAlias:t,relation:n}));for(let n of r(t,e))s.push(fa({sourceAlias:t,targetAlias:e,relation:n}))}return{commands:s,removed:i}}catch{return null}}function eo(e){let t=e[0];return e.length===1?`relation '${t.relation}' (${t.source} → ${t.target})`:e.every(e=>e.source===t.source&&e.target===t.target)?`connection ${t.source} → ${t.target}`:`${e.length} relations`}function to(e,t,n){let r=[];for(let i of e.connections??[]){let e=i.source===t&&i.target===n,a=i.source===n&&i.target===t;if(e||a)for(let e of i.relations)r.push(fa({sourceAlias:i.source,targetAlias:i.target,relation:e.type}))}return r}function no(e){if(e.length===0)return null;try{return{label:`delete ${eo(e)}`,inverseCommands:e.map(({source:e,target:t,relation:n})=>fa({sourceAlias:e,targetAlias:t,relation:n}))}}catch{return null}}function ro(e){let t=ia(e);if(!t.valid||t.formState===null)return null;try{return{label:`edit node ${e.alias}`,inverseCommands:[la(t.formState,e.alias)]}}catch{return null}}function io(e,t,n){try{let r=to(e,t,n);return{label:`create connection ${t} → ${n}`,inverseCommands:[da(t,n),...r]}}catch{return null}}function ao(e,t){let n=ia(t);if(!n.valid||n.formState===null)return null;try{let r=[ca(n.formState)];for(let n of e.connections??[])if(n.source===t.alias||n.target===t.alias)for(let e of n.relations)r.push(fa({sourceAlias:n.source,targetAlias:n.target,relation:e.type}));return{label:`delete node ${t.alias}`,inverseCommands:r}}catch{return null}}var oo=2500;function so({bus:e,connected:t,sendRawText:n,addToast:r}){let i=k.useRef([]),a=k.useRef(0),o=k.useCallback(()=>{i.current=[]},[]);k.useEffect(()=>{t||o()},[o,t]),k.useEffect(()=>e.on(`graph.mutation`,e=>{e.mutationType===`import-graph`&&o()}),[e,o]);let s=k.useCallback(e=>{if(e===null||e.inverseCommands.length===0)return null;let t=++a.current;return i.current=[...i.current.slice(-19),{...e,id:t}],t},[]),c=k.useRef(!1),l=k.useCallback(()=>new Promise(t=>{let n=!1,r=()=>{n||(n=!0,i(),clearTimeout(a),t())},i=e.on(`graph.mutation`,r),a=setTimeout(r,oo)}),[e]),u=k.useRef([]),d=k.useCallback(e=>{e.length!==0&&(u.current.push(e),c.current||(c.current=!0,(async()=>{try{for(;;){let e=u.current.shift();if(!e)break;for(let t of e){if(!n(t)){r(`Could not send the command because the WebSocket is not open.`,`error`),u.current=[];return}await l()}}}finally{c.current=!1}})()))},[r,n,l]),f=k.useCallback(e=>{if(c.current){r(`A graph edit is already in progress.`,`info`);return}let t=i.current,a=t[t.length-1];a?e!==void 0&&a.id!==e?r(`Newer changes exist — press Ctrl+Z to undo them in order.`,`info`):(i.current=t.slice(0,-1),c.current=!0,(async()=>{try{for(let e of a.inverseCommands){if(!n(e)){r(`Could not send the undo command because the WebSocket is not open.`,`error`),o();return}await l()}r(`Undo: ${a.label}`,`success`)}finally{c.current=!1}})()):r(`Nothing to undo.`,`info`)},[r,o,n,l]);return{push:s,undoLast:k.useCallback(()=>f(void 0),[f]),undoEntry:f,runCommands:d,hasEntries:k.useCallback(()=>i.current.length>0,[]),clear:o}}function co(e){return e.trim().toLowerCase()}function lo(e,t){if(!t.alias||t.action!==null&&t.action!==`delete-node`)return null;let n=e.aliases.find(n=>co(n)===co(t.alias)&&e.results[n]===void 0);return n?{...e,results:{...e.results,[n]:t.status===`accepted`?`success`:`error`}}:null}var uo={toastContainer:`_toastContainer_1rn7u_1`,toast:`_toast_1rn7u_1`,slideIn:`_slideIn_1rn7u_83`,success:`_success_1rn7u_36`,error:`_error_1rn7u_40`,info:`_info_1rn7u_44`,toastIcon:`_toastIcon_1rn7u_48`,toastMessage:`_toastMessage_1rn7u_53`,toastAction:`_toastAction_1rn7u_59`},fo=({toasts:e,onRemove:t})=>e.length===0?null:L.jsx(`div`,{className:uo.toastContainer,children:e.map(e=>L.jsxs(`div`,{className:`${uo.toast} ${uo[e.type]}`,onClick:()=>t(e.id),children:[L.jsxs(`span`,{className:uo.toastIcon,children:[e.type===`success`&&`✅`,e.type===`error`&&`❌`,e.type===`info`&&`ℹ️`]}),L.jsx(`span`,{className:uo.toastMessage,children:e.message}),e.action&&L.jsx(`button`,{type:`button`,className:uo.toastAction,onClick:n=>{n.stopPropagation(),e.action?.onClick(),t(e.id)},children:e.action.label})]},e.id))}),po={container:`_container_9dbh2_3`,trigger:`_trigger_9dbh2_7`,chevron:`_chevron_9dbh2_37`,chevronOpen:`_chevronOpen_9dbh2_43`,dot:`_dot_9dbh2_49`,dotIdle:`_dotIdle_9dbh2_56`,dotConnecting:`_dotConnecting_9dbh2_57`,pulse:`_pulse_9dbh2_82`,dotConnected:`_dotConnected_9dbh2_58`,dotPartial:`_dotPartial_9dbh2_59`,dropdown:`_dropdown_9dbh2_65`,fadeIn:`_fadeIn_9dbh2_82`};function mo({label:e,dotStatus:t,children:n}){let[r,i]=k.useState(!1),a=k.useRef(null),o=k.useCallback(()=>i(!1),[]);k.useEffect(()=>{if(!r)return;let e=e=>{a.current&&!a.current.contains(e.target)&&i(!1)};return document.addEventListener(`mousedown`,e),()=>document.removeEventListener(`mousedown`,e)},[r]);let s=e=>{e.key===`Escape`&&(i(!1),a.current?.querySelector(`button[aria-haspopup]`)?.focus())},c=t===`connected`?po.dotConnected:t===`connecting`?po.dotConnecting:t===`partial`?po.dotPartial:t===`idle`?po.dotIdle:void 0;return L.jsxs(`div`,{className:po.container,ref:a,onKeyDown:s,children:[L.jsxs(`button`,{className:po.trigger,onClick:()=>i(e=>!e),"aria-haspopup":`true`,"aria-expanded":r,children:[t!==void 0&&L.jsx(`span`,{className:`${po.dot} ${c??``}`,"aria-hidden":`true`}),L.jsx(`span`,{children:e}),L.jsx(`span`,{className:`${po.chevron} ${r?po.chevronOpen:``}`,"aria-hidden":`true`,children:`▾`})]}),r&&L.jsx(`div`,{className:po.dropdown,role:`menu`,children:typeof n==`function`?n(o):n})]})}var G={panel:`_panel_1ws0d_1`,section:`_section_1ws0d_7`,sectionHeader:`_sectionHeader_1ws0d_20`,sessionHeaderRow:`_sessionHeaderRow_1ws0d_29`,iconButton:`_iconButton_1ws0d_36`,copyButton:`_copyButton_1ws0d_63`,copyButtonCopied:`_copyButtonCopied_1ws0d_95`,relationshipRow:`_relationshipRow_1ws0d_102`,subscriberRow:`_subscriberRow_1ws0d_103`,sessionId:`_sessionId_1ws0d_114`,statusDot:`_statusDot_1ws0d_127`,metaText:`_metaText_1ws0d_136`,emptyMessage:`_emptyMessage_1ws0d_137`,subscriberList:`_subscriberList_1ws0d_148`,subscribeForm:`_subscribeForm_1ws0d_157`,subscribeInput:`_subscribeInput_1ws0d_164`,subscribeButton:`_subscribeButton_1ws0d_189`,resetButton:`_resetButton_1ws0d_190`,unsubscribeButton:`_unsubscribeButton_1ws0d_218`,actionsRow:`_actionsRow_1ws0d_241`,errorMessage:`_errorMessage_1ws0d_261`,infoMessage:`_infoMessage_1ws0d_262`};function ho({copied:e}){return e?L.jsx(`svg`,{viewBox:`0 0 16 16`,"aria-hidden":`true`,focusable:`false`,children:L.jsx(`path`,{d:`M6.2 11.4 2.9 8.1l1.1-1.1 2.2 2.2 5.8-5.8 1.1 1.1-6.9 6.9Z`})}):L.jsxs(`svg`,{viewBox:`0 0 16 16`,"aria-hidden":`true`,focusable:`false`,children:[L.jsx(`path`,{d:`M5 2.5A1.5 1.5 0 0 1 6.5 1h6A1.5 1.5 0 0 1 14 2.5v6A1.5 1.5 0 0 1 12.5 10H11V8.7h1.5a.2.2 0 0 0 .2-.2v-6a.2.2 0 0 0-.2-.2h-6a.2.2 0 0 0-.2.2V4H5V2.5Z`}),L.jsx(`path`,{d:`M2 6.5A1.5 1.5 0 0 1 3.5 5h6A1.5 1.5 0 0 1 11 6.5v7A1.5 1.5 0 0 1 9.5 15h-6A1.5 1.5 0 0 1 2 13.5v-7Zm1.5-.2a.2.2 0 0 0-.2.2v7a.2.2 0 0 0 .2.2h6a.2.2 0 0 0 .2-.2v-7a.2.2 0 0 0-.2-.2h-6Z`})]})}function go({controller:e}){let{state:t}=e,[n,r]=k.useState(!1),[i,a]=k.useState(``),[o,s]=k.useState(null),[c,l]=k.useState(null),u=k.useRef(null),d=e.canReset;k.useEffect(()=>()=>{u.current!==null&&window.clearTimeout(u.current)},[]),k.useEffect(()=>{t.subscribedTo&&t.pendingCommand!==`subscribe`&&(r(!1),a(``))},[t.pendingCommand,t.subscribedTo]);let f=t=>{t.preventDefault(),e.subscribeToSession(i)},p=async e=>{try{await navigator.clipboard.writeText(e),s(null),l(e),u.current!==null&&window.clearTimeout(u.current),u.current=window.setTimeout(()=>{l(null),u.current=null},1400)}catch{l(null),s(`Could not copy the session ID. Please copy it manually.`)}};return e.connected?L.jsxs(`div`,{className:G.panel,children:[L.jsxs(`section`,{className:G.section,children:[L.jsx(`div`,{className:G.sectionHeader,children:`This session`}),L.jsxs(`div`,{className:G.sessionHeaderRow,children:[t.sessionId?L.jsx(`code`,{className:G.sessionId,title:t.sessionId,children:t.sessionId}):L.jsx(`p`,{className:G.emptyMessage,children:`Session details are not loaded yet.`}),t.sessionId&&L.jsx(`button`,{type:`button`,className:`${G.copyButton} ${c===t.sessionId?G.copyButtonCopied:``}`,onClick:()=>void p(t.sessionId),"aria-label":`Copy session ID`,title:c===t.sessionId?`Copied`:`Copy session ID`,children:L.jsx(ho,{copied:c===t.sessionId})}),e.canSubscribe&&L.jsx(`button`,{type:`button`,className:G.iconButton,onClick:()=>{e.clearMessage(),r(e=>!e)},"aria-expanded":n,"aria-label":n?`Close subscribe form`:`Subscribe to another session`,title:n?`Close subscribe form`:`Subscribe to another session`,children:n?`×`:`+`})]}),t.startedSince&&L.jsxs(`div`,{className:G.metaText,children:[`Started since `,t.startedSince]}),n&&L.jsxs(`form`,{className:G.subscribeForm,onSubmit:f,children:[L.jsx(`input`,{className:G.subscribeInput,value:i,onChange:t=>{a(t.target.value),e.clearMessage()},placeholder:`ws-123456-1`,autoComplete:`off`,disabled:!e.canSubscribe}),L.jsx(`button`,{type:`submit`,className:G.subscribeButton,disabled:!e.canSubscribe||i.trim().length===0,children:t.pendingCommand===`subscribe`?`...`:`Subscribe`})]})]}),t.subscribedTo&&L.jsxs(`section`,{className:G.section,children:[L.jsx(`div`,{className:G.sectionHeader,children:`Subscribed to`}),L.jsxs(`div`,{className:G.relationshipRow,children:[L.jsx(`span`,{className:G.statusDot,"aria-hidden":`true`}),L.jsx(`code`,{className:G.sessionId,title:t.subscribedTo,children:t.subscribedTo}),L.jsx(`button`,{type:`button`,className:G.unsubscribeButton,onClick:e.unsubscribe,disabled:!e.canUnsubscribe,children:t.pendingCommand===`unsubscribe`?`...`:`Unsubscribe`})]})]}),t.subscribers.length>0&&L.jsxs(`section`,{className:G.section,children:[L.jsx(`div`,{className:G.sectionHeader,children:`Subscribers`}),L.jsx(`ul`,{className:G.subscriberList,children:t.subscribers.map(e=>L.jsxs(`li`,{className:G.subscriberRow,children:[L.jsx(`span`,{className:G.statusDot,"aria-hidden":`true`}),L.jsx(`code`,{className:G.sessionId,title:e,children:e})]},e))})]}),d&&L.jsx(`div`,{className:G.actionsRow,children:L.jsx(`button`,{type:`button`,className:G.resetButton,onClick:e.resetSession,disabled:!e.canReset,children:t.pendingCommand===`reset`?`Resetting...`:`Reset Session`})}),t.error&&L.jsx(`div`,{className:G.errorMessage,role:`alert`,children:t.error}),o&&L.jsx(`div`,{className:G.errorMessage,role:`alert`,children:o})]}):L.jsx(`div`,{className:G.panel,children:L.jsx(`p`,{className:G.emptyMessage,children:`Connect Minigraph to view session details.`})})}function _o({controller:e}){return L.jsx(mo,{label:`Session`,dotStatus:e.connected?e.state.pendingCommand===`refresh`||e.state.loading?`connecting`:e.state.sessionId?`connected`:`partial`:`idle`,children:L.jsx(go,{controller:e})})}var K={nav:`_nav_7x22x_3`,menuList:`_menuList_7x22x_11`,menuItem:`_menuItem_7x22x_19`,menuButton:`_menuButton_7x22x_47`,menuSection:`_menuSection_7x22x_57`,toolRow:`_toolRow_7x22x_72`,toolLink:`_toolLink_7x22x_83`,toolLinkActive:`_toolLinkActive_7x22x_108`,toolDot:`_toolDot_7x22x_115`,toolDotIdle:`_toolDotIdle_7x22x_122`,toolDotConnecting:`_toolDotConnecting_7x22x_123`,pulse:`_pulse_7x22x_212`,toolDotConnected:`_toolDotConnected_7x22x_124`,connectAllRow:`_connectAllRow_7x22x_128`,connectAllBtn:`_connectAllBtn_7x22x_134`,connectAllBtnStop:`_connectAllBtnStop_7x22x_158`,toolConnectBtn:`_toolConnectBtn_7x22x_170`,toolConnectBtnStop:`_toolConnectBtnStop_7x22x_196`,externalIcon:`_externalIcon_7x22x_208`};function es({addToast:e,sessionCollaboration:t,onPackageGraphs:n,onDeployGraphs:r,onEditSchema:i}){let a=ce(),o=F.map(e=>a.getSlot(e.wsPath).phase),c=o.every(e=>e===`connected`)?`connected`:o.every(e=>e===`idle`)?`idle`:o.some(e=>e===`connecting`)?`connecting`:`partial`,l=o.every(e=>e===`connected`),u=o.some(e=>e===`connecting`);function f(){F.forEach(t=>{a.getSlot(t.wsPath).phase===`idle`&&a.connect(t.wsPath,e)})}function p(){F.forEach(e=>{let{phase:t}=a.getSlot(e.wsPath);(t===`connected`||t===`connecting`)&&a.disconnect(e.wsPath)})}return L.jsxs(`nav`,{className:K.nav,"aria-label":`Main navigation`,children:[t&&L.jsx(_o,{controller:t}),L.jsx(mo,{label:`Tools`,dotStatus:c,children:t=>L.jsxs(L.Fragment,{children:[L.jsx(`div`,{className:K.connectAllRow,children:L.jsx(`button`,{className:`${K.connectAllBtn} ${l?K.connectAllBtnStop:``}`,onClick:l?p:f,disabled:u,"aria-label":u?`Connecting…`:l?`Disconnect all WebSockets`:`Connect all WebSockets`,children:u?`Connecting…`:l?`Disconnect All`:`Connect All`})}),L.jsx(`ul`,{className:K.menuList,role:`none`,children:F.map(t=>{var n;let{phase:r}=a.getSlot(t.wsPath),i=(n=r)===`connected`?`connected`:n===`connecting`?`connecting`:`idle`,o=r===`connected`,c=r===`connecting`,l=i===`connected`?K.toolDotConnected:i===`connecting`?K.toolDotConnecting:K.toolDotIdle;return L.jsxs(`li`,{role:`none`,className:K.toolRow,children:[L.jsxs(s,{to:t.path,role:`menuitem`,className:({isActive:e})=>`${K.toolLink} ${e?K.toolLinkActive:``}`,children:[L.jsx(`span`,{className:`${K.toolDot} ${l}`,"aria-hidden":`true`}),L.jsx(`span`,{className:K.toolLabel,children:t.label})]}),L.jsx(`button`,{className:`${K.toolConnectBtn} ${o?K.toolConnectBtnStop:``}`,onClick:()=>o||c?a.disconnect(t.wsPath):a.connect(t.wsPath,e),disabled:c,"aria-label":c?`Connecting…`:o?`Disconnect ${t.label}`:`Connect ${t.label}`,title:c?`Connecting…`:oe(t.wsPath),children:c?`…`:o?`Stop`:`Start`})]},t.path)})}),(i||n||r)&&L.jsxs(`ul`,{className:`${K.menuList} ${K.menuSection}`,role:`none`,children:[i&&L.jsx(`li`,{role:`none`,children:L.jsx(`button`,{type:`button`,role:`menuitem`,className:`${K.menuItem} ${K.menuButton}`,onClick:()=>{t(),i()},title:`Declare the graph's request and response contract - the schema on the root and end nodes`,children:`📐 Graph schema`})}),n&&L.jsx(`li`,{role:`none`,children:L.jsx(`button`,{type:`button`,role:`menuitem`,className:`${K.menuItem} ${K.menuButton}`,onClick:()=>{t(),n()},title:`Pack graph models into a graph set (<set>.pack), or inspect one`,children:`📦 Graph set packaging`})}),r&&L.jsx(`li`,{role:`none`,children:L.jsx(`button`,{type:`button`,role:`menuitem`,className:`${K.menuItem} ${K.menuButton}`,onClick:()=>{t(),r()},title:`Deploy a certified graph set to this running engine, or undeploy one - hot deployment, no restart`,children:`🚀 Graph set deployment`})})]})]})}),L.jsx(mo,{label:`Quick Links`,children:L.jsx(`ul`,{className:K.menuList,role:`none`,children:d.map(e=>L.jsx(`li`,{role:`none`,children:L.jsxs(`a`,{href:e.href,role:`menuitem`,className:K.menuItem,target:`_blank`,rel:`noopener noreferrer`,children:[e.label,L.jsx(`span`,{className:K.externalIcon,"aria-hidden":`true`,children:`↗`})]})},e.href))})})]})}var ts={saveBtn:`_saveBtn_ek34s_3`,saveBtnSaved:`_saveBtnSaved_ek34s_25`,saveBtnLabel:`_saveBtnLabel_ek34s_35`,saveForm:`_saveForm_ek34s_50`,saveInput:`_saveInput_ek34s_56`,saveInputWarn:`_saveInputWarn_ek34s_72`,saveWarnLabel:`_saveWarnLabel_ek34s_76`,saveActionBtn:`_saveActionBtn_ek34s_82`};function ns({disabled:e,defaultName:t,savedName:n=null,onSave:r,nameExists:i,connected:a=!1}){let[o,s]=k.useState(!1),[c,l]=k.useState(``),u=k.useRef(null),d=k.useRef(null),f=k.useRef(!1),p=k.useCallback(()=>{l(t),s(!0)},[t]),m=k.useCallback(()=>{f.current=!0,s(!1),l(``)},[]),h=k.useCallback(()=>{let e=c.trim();e&&(r(e),f.current=!0,s(!1),l(``))},[c,r]),g=k.useCallback(e=>{e.key===`Enter`&&(e.preventDefault(),h()),e.key===`Escape`&&(e.preventDefault(),m())},[h,m]);return k.useEffect(()=>{o?u.current?.focus():f.current&&(f.current=!1,d.current?.focus())},[o]),o?L.jsxs(`div`,{className:ts.saveForm,children:[L.jsx(`input`,{ref:u,className:`${ts.saveInput}${i?.(c.trim())?` ${ts.saveInputWarn}`:``}`,type:`text`,value:c,onChange:e=>l(e.target.value),onKeyDown:g,placeholder:`Enter a name…`,"aria-label":`Graph save name`,maxLength:80}),i?.(c.trim())&&L.jsx(`span`,{className:ts.saveWarnLabel,role:`status`,children:`Overwrite?`}),L.jsx(`button`,{className:ts.saveActionBtn,onClick:h,disabled:!c.trim(),"aria-label":`Confirm save`,children:`✅`}),L.jsx(`button`,{className:ts.saveActionBtn,onClick:m,"aria-label":`Cancel save`,children:`❌`})]}):L.jsxs(`button`,{ref:d,className:`${ts.saveBtn}${n?` ${ts.saveBtnSaved}`:``}`,onClick:p,disabled:e||!a,title:e?`No graph loaded`:a?n?`Graph saved as ${n}. Click to save again`:`Export graph snapshot to server and save bookmark`:`Connect first to save`,"aria-label":n?`Graph saved as ${n}. Save again`:`Save graph snapshot`,children:[L.jsx(`span`,{"aria-hidden":`true`,children:n?`✅`:`💾`}),L.jsx(`span`,{className:ts.saveBtnLabel,children:n?`Saved: ${n}`:`Save Graph`})]})}var rs={empty:`_empty_tpeii_3`,hint:`_hint_tpeii_12`,list:`_list_tpeii_21`,row:`_row_tpeii_31`,rowInfo:`_rowInfo_tpeii_50`,rowName:`_rowName_tpeii_58`,rowMeta:`_rowMeta_tpeii_67`,rowActions:`_rowActions_tpeii_78`,loadBtn:`_loadBtn_tpeii_84`,deleteBtn:`_deleteBtn_tpeii_85`};function is({savedGraphs:e,onLoad:t,onDelete:n,connected:r}){let i=e.length>0?`Load Graph (${e.length})`:`Load Graph`;return L.jsx(mo,{label:i,children:e.length===0?L.jsx(`p`,{className:rs.empty,children:`No saved graphs yet.`}):L.jsxs(L.Fragment,{children:[!r&&L.jsx(`p`,{className:rs.hint,children:`Connect to load a graph`}),L.jsx(`ul`,{className:rs.list,role:`list`,children:e.map(e=>L.jsxs(`li`,{className:rs.row,children:[L.jsxs(`div`,{className:rs.rowInfo,children:[L.jsx(`span`,{className:rs.rowName,title:e.name,children:e.name}),L.jsx(`span`,{className:rs.rowMeta,children:new Date(e.savedAt).toLocaleString()})]}),L.jsxs(`div`,{className:rs.rowActions,children:[L.jsx(`button`,{className:rs.loadBtn,onClick:()=>t(e.name),disabled:!r,title:r?`Run: import graph from ${e.name}`:`Connect to the playground first`,"aria-label":`Load graph ${e.name}`,children:`Load`}),L.jsx(`button`,{className:rs.deleteBtn,onClick:()=>n(e.name),title:`Remove "${e.name}" from local storage`,"aria-label":`Delete saved graph ${e.name}`,children:`Delete`})]})]},e.name))})]})})}var as={payloadRoot:`_payloadRoot_6u47x_2`,labelRow:`_labelRow_6u47x_10`,label:`_label_6u47x_10`,payloadControls:`_payloadControls_6u47x_26`,charCounter:`_charCounter_6u47x_32`,typeIndicator:`_typeIndicator_6u47x_38`,validationIcon:`_validationIcon_6u47x_49`,formatButton:`_formatButton_6u47x_53`,uploadButton:`_uploadButton_6u47x_67`,textarea:`_textarea_6u47x_82`,textareaError:`_textareaError_6u47x_107`,errorMessage:`_errorMessage_6u47x_109`,sampleButtonsRow:`_sampleButtonsRow_6u47x_117`,sampleButtons:`_sampleButtons_6u47x_117`,sampleLabel:`_sampleLabel_6u47x_130`,sampleGroup:`_sampleGroup_6u47x_136`,sampleGroupLabel:`_sampleGroupLabel_6u47x_143`,sampleButton:`_sampleButton_6u47x_117`};function os({onLoad:e}){let t=Object.keys(I).filter(e=>e.startsWith(`json_`)),n=Object.keys(I).filter(e=>e.startsWith(`xml_`)),r=e=>e.replace(/^(json|xml)_/,``).replace(/_/g,` `);return L.jsxs(`div`,{className:as.sampleButtons,children:[L.jsx(`span`,{className:as.sampleLabel,children:`Quick load:`}),L.jsxs(`div`,{className:as.sampleGroup,children:[L.jsx(`span`,{className:as.sampleGroupLabel,children:`JSON:`}),t.map(t=>L.jsx(`button`,{className:as.sampleButton,onClick:()=>e(I[t]),children:r(t)},t))]}),L.jsxs(`div`,{className:as.sampleGroup,children:[L.jsx(`span`,{className:as.sampleGroupLabel,children:`XML:`}),n.map(t=>L.jsx(`button`,{className:as.sampleButton,onClick:()=>e(I[t]),children:r(t)},t))]})]})}function ss({payload:e,onChange:t,validation:n,onFormat:r,onUpload:i}){return L.jsxs(`div`,{className:as.payloadRoot,children:[L.jsxs(`div`,{className:as.labelRow,children:[L.jsx(`label`,{htmlFor:`payload`,className:as.label,children:`JSON/XML Payload`}),L.jsxs(`div`,{className:as.payloadControls,children:[L.jsxs(`span`,{className:as.charCounter,children:[`size: `,e.length]}),e&&n.type&&L.jsx(`span`,{className:as.typeIndicator,children:n.type.toUpperCase()}),e&&L.jsx(`span`,{className:as.validationIcon,children:n.valid?`✅`:`❌`}),L.jsx(`button`,{className:as.formatButton,onClick:r,disabled:!e||n.type!==`json`,title:n.type===`xml`?`Format only available for JSON`:`Format JSON`,children:`Format`}),i!==void 0&&L.jsx(`button`,{className:as.uploadButton,onClick:i,disabled:!e||!n.valid||n.type!==`json`,title:`Upload JSON payload to current session via REST`,children:`Upload`})]})]}),L.jsx(`textarea`,{id:`payload`,className:`${as.textarea} ${n.valid?``:as.textareaError}`,placeholder:`Paste your JSON/XML payload here`,value:e,onChange:e=>t(e.target.value)}),!n.valid&&L.jsx(`div`,{className:as.errorMessage,children:n.error}),L.jsx(`div`,{className:as.sampleButtonsRow,children:L.jsx(os,{onLoad:t})})]})}var cs=n(),ls={Root:{icon:`🚀`,label:`Root`},End:{icon:`🏁`,label:`End`},Fetcher:{icon:`🌐`,label:`Fetcher`},mapper:{icon:`🗺️`,label:`Mapper`},Math:{icon:`🔢`,label:`Math`},JavaScript:{icon:`📜`,label:`JavaScript`},Provider:{icon:`🔌`,label:`Provider`},Dictionary:{icon:`📖`,label:`Dictionary`},Join:{icon:`🔀`,label:`Join`},Extension:{icon:`🧩`,label:`Extension`},Island:{icon:`🏝️`,label:`Island`},Decision:{icon:`❓`,label:`Decision`},Suspend:{icon:`⏸️`,label:`Suspend`},Resume:{icon:`▶️`,label:`Resume`},Suspensible:{icon:`⏯️`,label:`Suspensible`}},us={boxSizing:`border-box`,borderRadius:`8px`,borderWidth:`1.5px`,borderStyle:`solid`,background:`var(--bg-secondary, #1e1e2e)`,color:`var(--text-primary, #cdd6f4)`,fontSize:`0.75rem`,boxShadow:`0 2px 8px rgba(0,0,0,0.45)`,overflow:`visible`,padding:0},ds={Root:`#15803d`,End:`#dc2626`,Fetcher:`#2563eb`,mapper:`#ea580c`,Math:`#a16207`,JavaScript:`#7e22ce`,Provider:`#be185d`,Dictionary:`#0e7490`,Join:`#65a30d`,Extension:`#4338ca`,Island:`#475569`,Decision:`#b45309`,Suspend:`#0d9488`,Resume:`#0284c7`,Suspensible:`#c026d3`},fs=`#6c7086`;function ps(e){return ls[e]??{icon:`📦`,label:e}}function ms(e){let t=ds[e]??fs;return{...us,borderColor:t,"--node-accent":t}}var hs={content:`_content_1g9w1_8`,header:`_header_1g9w1_24`,icon:`_icon_1g9w1_44`,alias:`_alias_1g9w1_49`,badge:`_badge_1g9w1_55`,body:`_body_1g9w1_67`,bodyPeek:`_bodyPeek_1g9w1_77`,row:`_row_1g9w1_85`,label:`_label_1g9w1_98`,value:`_value_1g9w1_104`,edgeHandle:`_edgeHandle_1g9w1_118`,authoringRing:`_authoringRing_1g9w1_134`,authoringTargetOverlay:`_authoringTargetOverlay_1g9w1_197`,authoringTargetOverlayActive:`_authoringTargetOverlayActive_1g9w1_213`};function gs({label:e,value:t}){return L.jsxs(`div`,{className:hs.row,children:[L.jsx(`span`,{className:hs.label,children:e}),L.jsx(`span`,{className:hs.value,title:t,children:t})]})}function _s({properties:e}){let t=Object.entries(e).filter(([,e])=>e!=null);return t.length===0?null:L.jsx(L.Fragment,{children:t.map(([e,t])=>{if(Array.isArray(t))return t.map((t,n)=>{let r=typeof t==`string`?t:JSON.stringify(t);return L.jsx(gs,{label:n===0?e:``,value:r},`${e}-${n}`)});let n=typeof t==`string`?t:JSON.stringify(t);return L.jsx(gs,{label:e,value:n},e)})})}function ec({alias:e,nodeType:t,properties:n,compact:r=!1}){let i=ps(t);return L.jsx(k.Fragment,{children:L.jsxs(`div`,{className:hs.content,children:[L.jsxs(`div`,{className:hs.header,children:[L.jsx(`span`,{className:hs.icon,children:i.icon}),L.jsx(`span`,{className:hs.alias,children:e}),L.jsx(`span`,{className:hs.badge,children:i.label})]}),L.jsx(`div`,{className:r?`${hs.body} ${hs.bodyPeek}`:hs.body,children:L.jsx(_s,{properties:n})})]})})}function tc({id:e,data:t,isConnectable:n,selected:r}){let[i,a]=k.useState(!1),o=t.supportsConnectionAuthoring&&!i,s=_(),c=o&&s.inProgress&&s.fromNode?.id!==e;return L.jsxs(L.Fragment,{children:[L.jsx(C,{minWidth:180,minHeight:t.minHeight,isVisible:r,onResizeStart:()=>a(!0),onResizeEnd:()=>a(!1)}),t.targetHandles.map(({id:e,offset:t})=>L.jsx(f,{id:e,type:`target`,position:x.Left,isConnectable:n,className:hs.edgeHandle,style:{top:`calc(50% + ${t}px)`}},e)),t.backSourceHandles.map(({id:e,offset:t})=>L.jsx(f,{id:e,type:`source`,position:x.Left,isConnectable:n,className:hs.edgeHandle,style:{top:`calc(50% + ${t}px)`}},e)),L.jsx(ec,{alias:t.alias,nodeType:t.nodeType,properties:t.properties,compact:t.compact}),o&&L.jsxs(L.Fragment,{children:[L.jsx(f,{id:`authoring-source`,type:`source`,position:x.Right,isConnectable:n,isConnectableEnd:!1,className:hs.authoringRing}),L.jsx(f,{id:`authoring-target`,type:`target`,position:x.Left,isConnectable:n,isConnectableStart:!1,className:c?`${hs.authoringTargetOverlay} ${hs.authoringTargetOverlayActive}`:hs.authoringTargetOverlay})]}),t.sourceHandles.map(({id:e,offset:t})=>L.jsx(f,{id:e,type:`source`,position:x.Right,isConnectable:n,className:hs.edgeHandle,style:{top:`calc(50% + ${t}px)`}},e)),t.backTargetHandles.map(({id:e,offset:t})=>L.jsx(f,{id:e,type:`target`,position:x.Right,isConnectable:n,className:hs.edgeHandle,style:{top:`calc(50% + ${t}px)`}},e))]})}var nc={Root:tc,End:tc,Fetcher:tc,mapper:tc,Math:tc,JavaScript:tc,Provider:tc,Dictionary:tc,Join:tc,Extension:tc,Island:tc,Decision:tc,default:tc},rc={graphWrapper:`_graphWrapper_ped3d_15`,graphSurface:`_graphSurface_ped3d_24`,empty:`_empty_ped3d_30`,emptyIcon:`_emptyIcon_ped3d_43`,emptyCreateButton:`_emptyCreateButton_ped3d_48`,emptyHint:`_emptyHint_ped3d_70`,emptyActions:`_emptyActions_ped3d_75`,emptySecondaryButton:`_emptySecondaryButton_ped3d_87`,refreshingOverlay:`_refreshingOverlay_ped3d_177`,clipboardDropOverlay:`_clipboardDropOverlay_ped3d_189`,fileDropOverlay:`_fileDropOverlay_ped3d_203`,fileDropMessage:`_fileDropMessage_ped3d_216`,clipboardDropMessage:`_clipboardDropMessage_ped3d_227`,refreshingSpinner:`_refreshingSpinner_ped3d_242`,graphRefreshSpin:`_graphRefreshSpin_ped3d_339`,connectBanner:`_connectBanner_ped3d_256`,connectBannerCancel:`_connectBannerCancel_ped3d_276`,detailToggleIcon:`_detailToggleIcon_ped3d_316`,detailToggleHeader:`_detailToggleHeader_ped3d_327`,detailToggleLine:`_detailToggleLine_ped3d_334`},ic=class extends k.Component{constructor(...e){super(...e),this.state={caughtError:null}}static getDerivedStateFromError(e){return{caughtError:e instanceof Error?e.message:String(e)}}componentDidCatch(e,t){let n=e instanceof Error?e.message:String(e);console.error(`[GraphView] Render error:`,n,t.componentStack),this.props.onRenderError?.(`Graph render failed: ${n}`)}render(){return this.state.caughtError?L.jsxs(`div`,{className:rc.empty,children:[L.jsx(`span`,{className:rc.emptyIcon,children:`⚠️`}),L.jsx(`span`,{children:`Graph could not be rendered.`}),L.jsx(`span`,{children:this.state.caughtError})]}):this.props.children}},ac=[`fetch`,`details`,`ext-call`,`mapping`,`compute`,`calculate`,`evaluate`,`fork`,`join`,`one`,`two`,`three`,`more`,`done`,`complete`,`finish`,`positive`,`negative`],oc={fetch:`#0369a1`,details:`#0369a1`,"ext-call":`#0369a1`,mapping:`#b45309`,compute:`#b45309`,calculate:`#b45309`,evaluate:`#b45309`,fork:`#7e22ce`,join:`#7e22ce`,one:`#7e22ce`,two:`#6d28d9`,three:`#5b21b6`,more:`#4c1d95`,done:`#15803d`,complete:`#15803d`,finish:`#15803d`,positive:`#15803d`,negative:`#b91c1c`},sc=[`#0369a1`,`#15803d`,`#b45309`,`#7e22ce`,`#b91c1c`,`#0f766e`,`#c2410c`,`#a16207`];function cc(e){let t=0;for(let n=0;n<e.length;n++)t=(t<<5)-t+e.charCodeAt(n),t|=0;return Math.abs(t)}function lc(e,t){if(e.length===0)return t;let n=e[0].trim().toLowerCase();return oc[n]||sc[cc(n)%sc.length]}var uc=240,dc=480,fc=40,pc=1.5,mc=100,hc=100,gc=60,_c=120,el=360,tl=120,nl=80,rl=4,il=1e4,al=2e3,ol=64,sl=256,cl=256,ll=512,ul=.001,dl=8,fl=16,pl=`rgba(148, 163, 184, 0.42)`,ml=`var(--bg-secondary)`,hl=24;function gl(e){return lc(e,pl)}function _l(e){return`source-${e}`}function eu(e){return`target-${e}`}function tu(e){return`back-source-${e}`}function nu(e){return`back-target-${e}`}function ru(e,t){return t<=1?0:t===2?e===0?-24:hl:(e-(t-1)/2)*hl}function iu(e,t=mc){return e<=1?t:Math.max(t,(e-1)*hl+64)}var au=40,ou=9,su=18,cu=86,lu=7;function uu(e){return Math.floor((e-cu)/lu)}function du(e){let t=[];for(let n of Object.values(e.properties??{})){if(n==null)continue;let e=Array.isArray(n)?n:[n];for(let n of e)t.push(typeof n==`string`?n:JSON.stringify(n)??``)}return t}function fu(e,t){return Math.max(1,Math.ceil(e.length/t))}function pu(e,t){let n=uu(t),r=au;for(let t of du(e))r+=ou+fu(t,n)*su;return Math.max(mc,r)}function mu(e){let t=du(e),n=t.length*pc;for(let e=uc;e<dc;e+=fc){let r=uu(e);if(t.reduce((e,t)=>e+fu(t,r),0)<=n)return e}return dc}var hu=new Set([`graph.math`,`graph.js`]),gu=[`Dictionary`,`Provider`,`Module`,`Entity`],_u={ROOT_TREE:0,DEFAULT_TREE:1,END_TREE:2};function ed(e){return e.alias.toLowerCase()===`root`||e.types.includes(`Root`)||e.types.includes(`entry_point`)}function td(e){return e.alias.toLowerCase()===`end`||e.types.includes(`End`)}function nd(e){return e.hasRoot?_u.ROOT_TREE:e.hasEnd?_u.END_TREE:_u.DEFAULT_TREE}function rd(e,t){let n=nd(e)-nd(t);return n===0?e.sortKey.localeCompare(t.sortKey):n}function id(e){return`real:${e}`}function ad(e){return new Map([...e].map(([e,t])=>[e,t.slice()]))}function od(e){return new Map(e.map((e,t)=>[e.id,t]))}function sd(e,t,n){let r=(t.get(e)??[]).map(e=>n.get(e)).filter(e=>e!==void 0);if(r.length!==0)return r.reduce((e,t)=>e+t,0)/r.length}function cd(e,t,n){let r=od(e);return e.slice().sort((e,i)=>{let a=sd(e.id,t,n),o=sd(i.id,t,n);if(a!==void 0&&o!==void 0){let e=a-o;if(Math.abs(e)>2**-52)return e}let s=r.get(e.id)-r.get(i.id);return s===0?e.stableKey.localeCompare(i.stableKey):s})}function ld(e,t){let n=Array(t+1).fill(0),r=e=>{let t=0;for(let r=e;r>0;r-=r&-r)t+=n[r];return t},i=e=>{for(let t=e;t<n.length;t+=t&-t)n[t]+=1},a=0;for(let t=e.length-1;t>=0;t--){let n=e[t]+1;a+=r(n-1),i(n)}return a}function ud(e,t){let n=new Map([...e].map(([e,t])=>[e,od(t)])),r=new Map;for(let e of t)r.has(e.level)||r.set(e.level,[]),r.get(e.level).push(e);let i=0;for(let[e,t]of r){let r=n.get(e),a=n.get(e+1);if(!r||!a)continue;let o=t.map(e=>({sourceId:e.sourceId,targetId:e.targetId,sourcePosition:r.get(e.sourceId),targetPosition:a.get(e.targetId)})).sort((e,t)=>e.sourcePosition-t.sourcePosition||e.targetPosition-t.targetPosition||e.sourceId.localeCompare(t.sourceId)||e.targetId.localeCompare(t.targetId)).map(e=>e.targetPosition);i+=ld(o,a.size)}return i}function dd(e,t,n){e.has(t)||e.set(t,[]),e.get(t).push(n)}function fd(e){return[e.source,e.target,...e.relations.map(e=>e.type)].join(`	`)}function pd(e,t){return e.nodeIntrusions<t.nodeIntrusions||e.nodeIntrusions===t.nodeIntrusions&&e.edgeCrossings<t.edgeCrossings}function md(e){let t=new Map,n=e.size>0?Math.max(...e.keys()):-1,r=0;for(let i=0;i<=n;i++){let n=(e.get(i)??[]).reduce((e,t)=>Math.max(e,t.width),0)||uc;t.set(i,{x:r,width:n}),r+=n+_c}return t}function hd(e){let t=new Map,n=md(e);for(let[r,i]of e){let e=-(i.reduce((e,t)=>e+t.height,0)+Math.max(0,i.length-1)*gc)/2;for(let a of i)a.alias&&t.set(a.alias,{alias:a.alias,level:r,x:n.get(r).x,y:e,width:a.width,height:a.height}),e+=a.height+gc}return t}function gd(e,t,n,r,i){let a=1-i;return a*a*a*e+3*a*a*i*t+3*a*i*i*n+i*i*i*r}function _d(e,t,n,r){let i=0,a=1;for(let o=0;o<32;o++){let o=(i+a)/2;gd(e,t,t,n,o)<r?i=o:a=o}return(i+a)/2}function ef(e,t,n,r,i){let a=e.x+e.width,o=t.x,s=i.x+ul,c=i.x+i.width-ul;if(s>=o||c<=a)return null;let l=a+(o-a)/2,u=_d(a,l,o,s),d=_d(a,l,o,c),f=e.y+e.height/2+n,p=t.y+t.height/2+r,m=gd(f,f,p,p,u),h=gd(f,f,p,p,d);return{yLow:Math.min(m,h),yHigh:Math.max(m,h)}}function tf(e,t,n,r,i){let a=ef(e,t,n,r,i);if(!a)return!1;let o=i.y+ul,s=i.y+i.height-ul;return a.yHigh>o&&a.yLow<s}function nf(e,t){let n=new Map;for(let[e,r]of t)n.has(r)||n.set(r,[]),n.get(r).push(e);for(let e of n.values())e.sort();let r=[];for(let[i,a]of e.entries()){let e=t.get(a.source),o=t.get(a.target);if(!(e===void 0||o===void 0||o-e<=1)){for(let t=e+1;t<o;t++)for(let e of n.get(t)??[])if(r.push({connectionIndex:i,nodeAlias:e}),r.length>al)return null}}return r}function rf(e,t,n){let r=new Map,i=new Map;for(let e of t.keys())r.set(e,[]),i.set(e,[]);for(let[n,a]of e.entries()){let e=t.get(a.source),o=t.get(a.target);if(e===void 0||o===void 0)continue;let s=e>=o,c=fd(a);s?(i.get(a.source).push({connectionIndex:n,peerAlias:a.target,isBack:s,stableKey:c}),r.get(a.target).push({connectionIndex:n,peerAlias:a.source,isBack:s,stableKey:c})):(r.get(a.source).push({connectionIndex:n,peerAlias:a.target,isBack:s,stableKey:c}),i.get(a.target).push({connectionIndex:n,peerAlias:a.source,isBack:s,stableKey:c}))}let a=(e,t)=>n(e.peerAlias)-n(t.peerAlias)||e.peerAlias.localeCompare(t.peerAlias)||e.stableKey.localeCompare(t.stableKey)||e.connectionIndex-t.connectionIndex;for(let e of r.values())e.sort(a);for(let e of i.values())e.sort(a);let o=new Map,s=new Map;for(let e of r.values())for(let[t,n]of e.entries()){let r=ru(t,e.length);n.isBack?s.set(n.connectionIndex,r):o.set(n.connectionIndex,r)}for(let e of i.values())for(let[t,n]of e.entries()){let r=ru(t,e.length);n.isBack?o.set(n.connectionIndex,r):s.set(n.connectionIndex,r)}return{sourceOffsets:o,targetOffsets:s}}function af(e,t,n,r){let i=hd(e),{sourceOffsets:a,targetOffsets:o}=rf(n,t,e=>i.get(e)?.y??0),s=0;for(let{connectionIndex:e,nodeAlias:t}of r){let r=n[e],c=i.get(r.source),l=i.get(r.target),u=i.get(t);c&&l&&u&&tf(c,l,a.get(e)??0,o.get(e)??0,u)&&(s+=1)}return s}function of(e,t,n,r){let i=e=>t.map(t=>e.get(t).map(e=>e.id).join(`	`)).join(`
`),a=ad(e),o=1,s=a,c=n(a),l=[{candidate:a,depth:0}],u=new Set([i(a)]),d=0;for(;d<l.length&&o<r;){let{candidate:e,depth:a}=l[d++];if(!(a>=2))for(let d of t){let t=e.get(d);for(let f=0;f<t.length;f++){for(let p=0;p<t.length;p++){if(f===p)continue;let t=ad(e),m=t.get(d),[h]=m.splice(f,1);m.splice(p,0,h);let g=i(t);if(u.has(g))continue;u.add(g);let _=n(t);if(o+=1,pd(_,c)&&(s=t,c=_),a+1<2&&l.push({candidate:t,depth:a+1}),o>=r)break}if(o>=r)break}if(o>=r)break}}for(let n of t)e.set(n,s.get(n).slice());return o}function sf(e,t,n,r,i){let a=new Map;for(let[t,n]of e)a.has(n)||a.set(n,[]),a.get(n).push({id:id(t),alias:t,height:r.get(t)??mc,width:i.get(t)??uc,stableKey:`real:${t}`});for(let e of a.values())e.sort((e,t)=>e.stableKey.localeCompare(t.stableKey));let o=ad(a),s=ad(a),c=t.map((t,n)=>({connectionIndex:n,source:t.source,target:t.target,sourceLevel:e.get(t.source),targetLevel:e.get(t.target),stableKey:fd(t)})).filter(e=>e.sourceLevel!==void 0&&e.targetLevel!==void 0&&!n.has(`${e.source}	${e.target}`)&&e.sourceLevel<e.targetLevel).sort((e,t)=>e.source.localeCompare(t.source)||e.target.localeCompare(t.target)||e.stableKey.localeCompare(t.stableKey)||e.connectionIndex-t.connectionIndex),l=c.reduce((e,t)=>e+(t.targetLevel-t.sourceLevel),0)<=il,u=new Map,d=new Map,f=[];for(let[e,t]of c.entries()){let n=t.sourceLevel,r=t.targetLevel;if(!l&&r-n>1)continue;let i=id(t.source),a=n;for(let o=n+1;o<r;o++){let n=`dummy:${t.source}	${t.target}	${e}	${o}`;s.has(o)||s.set(o,[]),s.get(o).push({id:n,height:mc,width:0,stableKey:n}),f.push({sourceId:i,targetId:n,level:a}),dd(d,i,n),dd(u,n,i),i=n,a=o}let o=id(t.target);f.push({sourceId:i,targetId:o,level:a}),dd(d,i,o),dd(u,o,i)}for(let e of s.values())e.sort((e,t)=>e.stableKey.localeCompare(t.stableKey));let p=[...s.keys()].sort((e,t)=>e-t);if(p.length<=1||f.length===0)return o;let m=ad(s),h=ad(s),g=nf(t,e),_=g?.length??2001,v=g!==null,y=n=>({nodeIntrusions:v?af(n,e,t,g??[]):0,edgeCrossings:ud(n,f)}),b=y(h),x=()=>{let e=y(m);pd(e,b)&&(b=e,h=ad(m))},S=[...s.values()].reduce((e,t)=>e+t.length,0)<=ol&&f.length<=sl&&_<=cl,C=0,w=()=>{let e=ll-C;!S||e<=1||(C+=of(m,p,y,e),x())};for(let e=0;e<rl;e++){for(let e=1;e<p.length;e++){let t=p[e],n=p[e-1];m.set(t,cd(m.get(t),u,od(m.get(n))))}x(),w();for(let e=p.length-2;e>=0;e--){let t=p[e],n=p[e+1];m.set(t,cd(m.get(t),d,od(m.get(n))))}x(),w()}return v&&af(o,e,t,g??[])<b.nodeIntrusions?o:h}function cf(e,t,n,r,i){let a=n.slice().sort((e,n)=>fd(t[e.connectionIndex]).localeCompare(fd(t[n.connectionIndex]))||e.nodeAlias.localeCompare(n.nodeAlias)||e.connectionIndex-n.connectionIndex);for(let{connectionIndex:n,nodeAlias:o}of a){let a=t[n],s=e.get(a.source),c=e.get(a.target),l=e.get(o);if(!s||!c||!l)continue;let u=ef(s,c,r.get(n)??0,i.get(n)??0,l);if(!u)continue;let d=l.y+ul,f=l.y+l.height-ul;if(u.yHigh<=d||u.yLow>=f)continue;let p=u.yHigh+fl-l.y,m=l.y+l.height-(u.yLow-fl);return p<=m?{x:l.x,y:l.y,delta:p,direction:1}:{x:l.x,y:l.y,delta:m,direction:-1}}return null}function lf(e,t,n,r,i){let a=nf(n,t);if(a!==null&&a.length!==0)for(let o=0;o<dl;o++){let o=new Map;for(let[n,a]of e){let e=t.get(n);e!==void 0&&o.set(n,{alias:n,level:e,x:a.x,y:a.y,width:i.get(n)??uc,height:r.get(n)??mc})}let{sourceOffsets:s,targetOffsets:c}=rf(n,t,e=>o.get(e)?.y??0),l=cf(o,n,a,s,c);if(!l)return;for(let[t,n]of e)n.x===l.x&&(l.direction===1?n.y>=l.y:n.y<=l.y)&&e.set(t,{x:n.x,y:n.y+l.delta*l.direction})}}function uf(e,t){if(t.has(e.alias))return`flow`;let n=e.types[0]??``,r=typeof e.properties.skill==`string`?e.properties.skill:void 0;return n===`Dictionary`?`Dictionary`:n===`Provider`?`Provider`:r&&hu.has(r)?`Module`:r?`__unknown__`:`Entity`}function df(e,t,n,r){let i=new Set;for(let e of t??[])i.add(e.source),i.add(e.target);let a=[],o=[],s=new Map;for(let t of e){let e=uf(t,i);s.set(t.alias,e),e===`flow`?a.push(t):o.push(t)}let c=new Set(a.map(e=>e.alias)),l=new Map(a.map(e=>[e.alias,e])),u=new Map,d=new Map,f=new Map;for(let e of a)u.set(e.alias,[]),d.set(e.alias,new Set),f.set(e.alias,0);for(let e of t??[])c.has(e.source)&&c.has(e.target)&&(u.get(e.source)?.push(e.target),d.get(e.source)?.add(e.target),d.get(e.target)?.add(e.source),f.set(e.target,(f.get(e.target)??0)+1));for(let e of u.values())e.sort();let p=a.filter(e=>f.get(e.alias)===0||e.types.includes(`entry_point`)||ed(e)).map(e=>e.alias).sort(),m=new Set;{let e=new Map;for(let t of a)e.set(t.alias,0);function t(t){if(e.get(t)!==0)return;e.set(t,1);let n=[{node:t,childIdx:0}];for(;n.length>0;){let t=n[n.length-1],r=u.get(t.node)??[];if(t.childIdx>=r.length){e.set(t.node,2),n.pop();continue}let i=r[t.childIdx++],a=e.get(i);a===1?m.add(`${t.node}	${i}`):a===0&&(e.set(i,1),n.push({node:i,childIdx:0}))}}for(let e of p)t(e);for(let e of[...c].sort())t(e)}let h=[],g=new Set;for(let e of Array.from(c).sort()){if(g.has(e))continue;let t=[],n=[e];for(g.add(e);n.length>0;){let e=n.pop();t.push(e);for(let t of d.get(e)??[])g.has(t)||(g.add(t),n.push(t))}t.sort();let r=t.map(e=>l.get(e)).filter(e=>!!e);h.push({aliases:t,nodes:r,hasRoot:r.some(ed),hasEnd:r.some(td),sortKey:t[0]??``})}h.sort(rd);let _=new Map;h.forEach((e,t)=>{e.aliases.forEach(e=>_.set(e,t))});let v=h.map(()=>[]);for(let e of t){let t=_.get(e.source),n=_.get(e.target);t!==void 0&&t===n&&v[t].push(e)}let y=new Map,b=new Map,x=new Map(r),S=0,C=0;for(let[e,t]of h.entries()){let i=new Set(t.aliases),a=t.nodes.filter(e=>f.get(e.alias)===0||e.types.includes(`entry_point`)||ed(e)).map(e=>e.alias).sort();a.length===0&&t.aliases.length>0&&a.push(t.aliases[0]);let o=new Map,s=[...a];a.forEach(e=>o.set(e,0));let c=0;for(;c<s.length;){let e=s[c++],t=o.get(e)??0;for(let n of u.get(e)??[])i.has(n)&&(m.has(`${e}	${n}`)||(!o.has(n)||o.get(n)<=t)&&(o.set(n,t+1),s.push(n)))}let l=o.size>0?Math.max(...o.values()):0;for(let e of t.aliases)o.has(e)||o.set(e,l+1);let d=new Map;for(let[e,t]of o)d.set(t,Math.max(d.get(t)??uc,r.get(e)??uc));for(let[e,t]of o)x.set(e,d.get(t));let p=sf(o,v[e],m,n,x),h=md(p),g=C+uc;for(let[e,t]of[...p].sort(([e],[t])=>e-t)){let n=-(t.reduce((e,t)=>e+t.height,0)+Math.max(0,t.length-1)*gc)/2,r=S+e,i=h.get(e),a=C+i.x;g=Math.max(g,a+i.width);for(let e of t)e.alias&&(y.set(e.alias,r),b.set(e.alias,{x:a,y:n})),n+=e.height+gc}let _=o.size>0?Math.max(...o.values()):0;S+=_+1,C=g+el}lf(b,y,t,n,x);let w=0;for(let[e,t]of b)w=Math.max(w,t.y+(n.get(e)??mc));let T=w+(b.size>0?tl:0),E=new Map;for(let e of gu)E.set(e,[]);E.set(`__unknown__`,[]);for(let e of o){let t=s.get(e.alias);E.get(t).push(e.alias)}for(let e of[...gu,`__unknown__`]){let t=(E.get(e)??[]).slice().sort();if(t.length===0)continue;let r=0,i=t.reduce((e,t)=>Math.max(e,n.get(t)??mc),0);for(let e of t)b.set(e,{x:r,y:T}),r+=(x.get(e)??uc)+_c;T+=i+nl}return{positions:b,levelOf:y,widths:x}}function ff(e,t){return new Map(e.map(e=>[e.alias,t?uc:mu(e)]))}function pf(e,t,n,r){let i=new Map,a=new Map;for(let e of t)i.set(e.source,(i.get(e.source)??0)+1),a.set(e.target,(a.get(e.target)??0)+1);return new Map(e.map(e=>{let t=iu(Math.max(i.get(e.alias)??0,a.get(e.alias)??0),n?hc:mc);return[e.alias,n?t:Math.max(t,pu(e,r.get(e.alias)??uc))]}))}function mf(e,t,n={}){let r=e.connections??[],i=n.compactNodes===!0,a=ff(e.nodes,i),o=pf(e.nodes,r,i,a);for(let[e,n]of t)o.has(e)&&Number.isFinite(n)&&n>0&&o.set(e,n);return df(e.nodes,r,o,a).positions}function hf(e,t={}){let n=e.connections??[],r=t.supportsConnectionAuthoring===!0,i=t.compactNodes===!0,a=ff(e.nodes,i),o=pf(e.nodes,n,i,a),{positions:s,levelOf:c,widths:l}=df(e.nodes,n,o,a),u=new Set;for(let[e,t]of n.entries()){let n=c.get(t.source),r=c.get(t.target);n!==void 0&&r!==void 0&&n>=r&&u.add(e)}let d=new Map,f=new Map;for(let t of e.nodes)d.set(t.alias,[]),f.set(t.alias,[]);for(let[e,t]of n.entries()){let n=fd(t);u.has(e)?(f.get(t.source).push({connIndex:e,peerAlias:t.target,isBack:!0,stableKey:n}),d.get(t.target).push({connIndex:e,peerAlias:t.source,isBack:!0,stableKey:n})):(d.get(t.source).push({connIndex:e,peerAlias:t.target,isBack:!1,stableKey:n}),f.get(t.target).push({connIndex:e,peerAlias:t.source,isBack:!1,stableKey:n}))}let p=e=>s.get(e)?.y??0,m=(e,t)=>p(e.peerAlias)-p(t.peerAlias)||e.peerAlias.localeCompare(t.peerAlias)||e.stableKey.localeCompare(t.stableKey)||e.connIndex-t.connIndex;for(let e of d.values())e.sort(m);for(let e of f.values())e.sort(m);let g=new Map,_=new Map,v=e.nodes.map(e=>{let t=d.get(e.alias)??[],n=f.get(e.alias)??[],a=iu(Math.max(t.length,n.length),i?hc:mc),c=Math.max(a,o.get(e.alias)??mc),u=[],p=[],m=0,h=0;for(let e=0;e<t.length;e++){let n=t[e],r=ru(e,t.length);if(n.isBack){let e=nu(h++);p.push({id:e,offset:r}),_.set(n.connIndex,e)}else{let e=_l(m++);u.push({id:e,offset:r}),g.set(n.connIndex,e)}}let v=[],y=[],b=0,x=0;for(let e=0;e<n.length;e++){let t=n[e],r=ru(e,n.length);if(t.isBack){let e=tu(x++);y.push({id:e,offset:r}),g.set(t.connIndex,e)}else{let e=eu(b++);v.push({id:e,offset:r}),_.set(t.connIndex,e)}}return{id:e.alias,type:e.types[0]??`default`,className:`nokey`,position:s.get(e.alias)??{x:0,y:0},width:l.get(e.alias)??uc,...i?{height:c}:{initialHeight:c},style:{...ms(e.types[0]??`unknown`),minHeight:a},data:{alias:e.alias,nodeType:e.types[0]??`unknown`,properties:e.properties,sourceHandles:u,targetHandles:v,backSourceHandles:y,backTargetHandles:p,supportsConnectionAuthoring:r,compact:i,minHeight:a}}}),y=[];for(let[e,t]of n.entries()){let n=t.relations.map(e=>e.type),r=`${t.source}__${t.target}__${e}`,i=gl(n);y.push({id:r,source:t.source,target:t.target,sourceHandle:g.get(e),targetHandle:_.get(e),label:n.join(`, `),type:`bezier`,markerEnd:{type:h.ArrowClosed,width:16,height:16,color:pl},style:{stroke:pl,strokeWidth:2},labelStyle:{fill:i,fontSize:10,fontWeight:700},labelBgStyle:{fill:ml,fillOpacity:.94,stroke:`rgba(15, 23, 42, 0.16)`,strokeWidth:1},labelBgPadding:[5,2],labelBgBorderRadius:6,data:{relationTypes:n}})}return{nodes:v,edges:y}}var gf=/^[A-Za-z0-9_-]+$/,_f=`letters, digits, hyphen or underscore`;function ep(e){return gf.test(e)}function tp(e){return(e??``).trim().replace(/[^A-Za-z0-9_-]+/g,`-`).replace(/^-+|-+$/g,``)||`untitled`}function np(e){return`${e}.json`}var rp=new Set([`nodes`,`connections`]);function ip(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function ap(e){if(!ip(e))return{ok:!1,error:`The file is not a JSON object with a 'nodes' section.`};let t=Object.keys(e).filter(e=>!rp.has(e)).sort();if(t.length>0)return{ok:!1,error:`Unexpected top-level section${t.length>1?`s`:``}: ${t.join(`, `)}. A graph model has only 'nodes' and 'connections'.`};let n=e.nodes;if(!Array.isArray(n))return{ok:!1,error:`The 'nodes' section is mandatory and must be a list.`};if(n.length===0)return{ok:!1,error:`The 'nodes' section is empty - there is nothing to import.`};let r=null;for(let[e,t]of n.entries()){let n=`Node entry ${e+1}`;if(!ip(t))return{ok:!1,error:`${n} is not an object.`};if(typeof t.alias!=`string`||t.alias.trim()===``)return{ok:!1,error:`${n} has no alias.`};let i=t.types;if(!Array.isArray(i)||i.length===0||!i.every(e=>typeof e==`string`))return{ok:!1,error:`${n} ('${t.alias}') has no types.`};if(t.properties!==void 0&&!ip(t.properties))return{ok:!1,error:`${n} ('${t.alias}') has properties that are not an object.`};i.includes(`Root`)&&ip(t.properties)&&typeof t.properties.name==`string`&&(r=t.properties.name)}if(e.connections!==void 0&&!Array.isArray(e.connections))return{ok:!1,error:`The 'connections' section must be a list.`};let i=Array.isArray(e.connections)?e.connections:[];for(let[e,t]of i.entries())if(!ip(t)||typeof t.source!=`string`||typeof t.target!=`string`)return{ok:!1,error:`Connection entry ${e+1} needs a 'source' and a 'target'.`};return{ok:!0,model:e,name:r,nodeCount:n.length,connectionCount:i.length}}function op(e,t){let n=JSON.parse(JSON.stringify(e)),r=n.nodes.find(e=>Array.isArray(e.types)&&e.types.includes(`Root`));return r&&(r.properties={...r.properties??{},name:t}),`${JSON.stringify(n,null,2)}
`}function sp(){return typeof window<`u`&&typeof window.showSaveFilePicker==`function`}var cp={description:`MiniGraph model (JSON)`,mimeType:`application/json`,extension:`.json`},lp={description:`MiniGraph graph set`,mimeType:`application/octet-stream`,extension:`.pack`},up={description:`OpenAPI document (YAML)`,mimeType:`application/yaml`,extension:`.yaml`},dp={description:`PNG image`,mimeType:`image/png`,extension:`.png`};function fp(e,t){return gp(e,t,cp)}function pp(e,t){return gp(e,t,up)}function mp(e,t){return gp(e,t,lp)}async function hp(e){if(typeof e.getFile==`function`&&typeof e.remove==`function`)try{(await e.getFile()).size===0&&await e.remove()}catch{}}async function gp(e,t,n){let r=typeof e==`function`?e:()=>Promise.resolve(e),i=window.showSaveFilePicker;if(typeof i==`function`){let e;try{e=await i.call(window,{suggestedName:t,excludeAcceptAllOption:!0,types:[{description:n.description,accept:{[n.mimeType]:[n.extension]}}]})}catch(e){if(e.name===`AbortError`)return{saved:!1,cancelled:!0};throw e}try{let t=await r(),n=await e.createWritable();try{await n.write(t),await n.close()}catch(e){throw await n.abort().catch(()=>void 0),e}}catch(t){throw await hp(e),t}return{saved:!0,fileName:e.name}}let a=new Blob([await r()],{type:n.mimeType}),o=URL.createObjectURL(a),s=document.createElement(`a`);return s.href=o,s.download=t,s.rel=`noopener`,document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(o),0),{saved:!0,fileName:t}}function _p(e,t){if(e.match(/^[a-z]+:\/\//i))return e;if(e.match(/^\/\//))return window.location.protocol+e;if(e.match(/^[a-z]+:/i))return e;let n=document.implementation.createHTMLDocument(),r=n.createElement(`base`),i=n.createElement(`a`);return n.head.appendChild(r),n.body.appendChild(i),t&&(r.href=t),i.href=e,i.href}var em=(()=>{let e=0,t=()=>`0000${(Math.random()*36**4|0).toString(36)}`.slice(-4);return()=>(e+=1,`u${t()}${e}`)})();function tm(e){let t=[];for(let n=0,r=e.length;n<r;n++)t.push(e[n]);return t}function nm(e,t){let n=(e.ownerDocument.defaultView||window).getComputedStyle(e).getPropertyValue(t);return n?parseFloat(n.replace(`px`,``)):0}function rm(e,t={}){return{width:t.width||function(e){let t=nm(e,`border-left-width`),n=nm(e,`border-right-width`);return e.clientWidth+t+n}(e),height:t.height||function(e){let t=nm(e,`border-top-width`),n=nm(e,`border-bottom-width`);return e.clientHeight+t+n}(e)}}function im(){let e,t;try{t=process}catch{}let n=t&&t.env?t.env.devicePixelRatio:null;return n&&(e=parseInt(n,10),Number.isNaN(e)&&(e=1)),e||window.devicePixelRatio||1}var am=16384;function om(e){(e.width>am||e.height>am)&&(e.width>am&&e.height>am?e.width>e.height?(e.height*=am/e.width,e.width=am):(e.width*=am/e.height,e.height=am):e.width>am?(e.height*=am/e.width,e.width=am):(e.width*=am/e.height,e.height=am))}function sm(e,t={}){return e.toBlob?new Promise(n=>{e.toBlob(n,t.type?t.type:`image/png`,t.quality?t.quality:1)}):new Promise(n=>{let r=window.atob(e.toDataURL(t.type?t.type:void 0,t.quality?t.quality:void 0).split(`,`)[1]),i=r.length,a=new Uint8Array(i);for(let e=0;e<i;e+=1)a[e]=r.charCodeAt(e);n(new Blob([a],{type:t.type?t.type:`image/png`}))})}function cm(e){return new Promise((t,n)=>{let r=new Image;r.decode=()=>t(r),r.onload=()=>t(r),r.onerror=n,r.crossOrigin=`anonymous`,r.decoding=`async`,r.src=e})}async function lm(e){return Promise.resolve().then(()=>new XMLSerializer().serializeToString(e)).then(encodeURIComponent).then(e=>`data:image/svg+xml;charset=utf-8,${e}`)}async function um(e,t,n){let r=`http://www.w3.org/2000/svg`,i=document.createElementNS(r,`svg`),a=document.createElementNS(r,`foreignObject`);return i.setAttribute(`width`,`${t}`),i.setAttribute(`height`,`${n}`),i.setAttribute(`viewBox`,`0 0 ${t} ${n}`),a.setAttribute(`width`,`100%`),a.setAttribute(`height`,`100%`),a.setAttribute(`x`,`0`),a.setAttribute(`y`,`0`),a.setAttribute(`externalResourcesRequired`,`true`),i.appendChild(a),a.appendChild(e),lm(i)}var dm=(e,t)=>{if(e instanceof t)return!0;let n=Object.getPrototypeOf(e);return n===null?!1:n.constructor.name===t.name||dm(n,t)};function fm(e,t,n){let r=`.${e}:${t}`,i=n.cssText?function(e){let t=e.getPropertyValue(`content`);return`${e.cssText} content: '${t.replace(/'|"/g,``)}';`}(n):function(e){return tm(e).map(t=>`${t}: ${e.getPropertyValue(t)}${e.getPropertyPriority(t)?` !important`:``};`).join(` `)}(n);return document.createTextNode(`${r}{${i}}`)}function pm(e,t,n){let r=window.getComputedStyle(e,n),i=r.getPropertyValue(`content`);if(i===``||i===`none`)return;let a=em();try{t.className=`${t.className} ${a}`}catch{return}let o=document.createElement(`style`);o.appendChild(fm(a,n,r)),t.appendChild(o)}var mm=`application/font-woff`,hm=`image/jpeg`,gm={woff:mm,woff2:mm,ttf:`application/font-truetype`,eot:`application/vnd.ms-fontobject`,png:`image/png`,jpg:hm,jpeg:hm,gif:`image/gif`,tiff:`image/tiff`,svg:`image/svg+xml`,webp:`image/webp`};function _m(e){return gm[function(e){let t=/\.([^./]*?)$/g.exec(e);return t?t[1]:``}(e).toLowerCase()]||``}function eh(e){return e.split(/,/)[1]}function th(e){return e.search(/^(data:)/)!==-1}function nh(e,t){return`data:${t};base64,${e}`}async function rh(e,t,n){let r=await fetch(e,t);if(r.status===404)throw Error(`Resource "${r.url}" not found`);let i=await r.blob();return new Promise((e,t)=>{let a=new FileReader;a.onerror=t,a.onloadend=()=>{try{e(n({res:r,result:a.result}))}catch(e){t(e)}},a.readAsDataURL(i)})}var ih={};async function ah(e,t,n){let r=function(e,t,n){let r=e.replace(/\?.*/,``);return n&&(r=e),/ttf|otf|eot|woff2?/i.test(r)&&(r=r.replace(/.*\//,``)),t?`[${t}]${r}`:r}(e,t,n.includeQueryParams),i;if(ih[r]!=null)return ih[r];n.cacheBust&&(e+=(/\?/.test(e)?`&`:`?`)+new Date().getTime());try{i=nh(await rh(e,n.fetchRequestInit,({res:e,result:n})=>(t||=e.headers.get(`Content-Type`)||``,eh(n))),t)}catch(t){i=n.imagePlaceholder||``;let r=`Failed to fetch resource: ${e}`;t&&(r=typeof t==`string`?t:t.message),r&&console.warn(r)}return ih[r]=i,i}async function oh(e){let t=e.toDataURL();return t===`data:,`?e.cloneNode(!1):cm(t)}async function sh(e,t){if(e.currentSrc){let t=document.createElement(`canvas`),n=t.getContext(`2d`);return t.width=e.clientWidth,t.height=e.clientHeight,n?.drawImage(e,0,0,t.width,t.height),cm(t.toDataURL())}let n=e.poster;return cm(await ah(n,_m(n),t))}async function ch(e){try{if(e?.contentDocument?.body)return await hh(e.contentDocument.body,{},!0)}catch{}return e.cloneNode(!1)}async function lh(e,t){return dm(e,HTMLCanvasElement)?oh(e):dm(e,HTMLVideoElement)?sh(e,t):dm(e,HTMLIFrameElement)?ch(e):e.cloneNode(!1)}var uh=e=>e.tagName!=null&&e.tagName.toUpperCase()===`SLOT`;async function dh(e,t,n){let r=[];return(r=uh(e)&&e.assignedNodes?tm(e.assignedNodes()):dm(e,HTMLIFrameElement)&&e.contentDocument?.body?tm(e.contentDocument.body.childNodes):tm((e.shadowRoot??e).childNodes)).length===0||dm(e,HTMLVideoElement)||await r.reduce((e,r)=>e.then(()=>hh(r,n)).then(e=>{e&&t.appendChild(e)}),Promise.resolve()),t}function fh(e,t){let n=t.style;if(!n)return;let r=window.getComputedStyle(e);r.cssText?(n.cssText=r.cssText,n.transformOrigin=r.transformOrigin):tm(r).forEach(i=>{let a=r.getPropertyValue(i);i===`font-size`&&a.endsWith(`px`)&&(a=`${Math.floor(parseFloat(a.substring(0,a.length-2)))-.1}px`),dm(e,HTMLIFrameElement)&&i===`display`&&a===`inline`&&(a=`block`),i===`d`&&t.getAttribute(`d`)&&(a=`path(${t.getAttribute(`d`)})`),n.setProperty(i,a,r.getPropertyPriority(i))})}function ph(e,t){if(dm(e,HTMLSelectElement)){let n=Array.from(t.children).find(t=>e.value===t.getAttribute(`value`));n&&n.setAttribute(`selected`,``)}}async function mh(e,t){let n=e.querySelectorAll?e.querySelectorAll(`use`):[];if(n.length===0)return e;let r={};for(let i=0;i<n.length;i++){let a=n[i].getAttribute(`xlink:href`);if(a){let n=e.querySelector(a),i=document.querySelector(a);!n&&i&&!r[a]&&(r[a]=await hh(i,t,!0))}}let i=Object.values(r);if(i.length){let t=`http://www.w3.org/1999/xhtml`,n=document.createElementNS(t,`svg`);n.setAttribute(`xmlns`,t),n.style.position=`absolute`,n.style.width=`0`,n.style.height=`0`,n.style.overflow=`hidden`,n.style.display=`none`;let r=document.createElementNS(t,`defs`);n.appendChild(r);for(let e=0;e<i.length;e++)r.appendChild(i[e]);e.appendChild(n)}return e}async function hh(e,t,n){return!n&&t.filter&&!t.filter(e)?null:Promise.resolve(e).then(e=>lh(e,t)).then(n=>dh(e,n,t)).then(t=>function(e,t){return dm(t,Element)&&(fh(e,t),function(e,t){pm(e,t,`:before`),pm(e,t,`:after`)}(e,t),function(e,t){dm(e,HTMLTextAreaElement)&&(t.innerHTML=e.value),dm(e,HTMLInputElement)&&t.setAttribute(`value`,e.value)}(e,t),ph(e,t)),t}(e,t)).then(e=>mh(e,t))}var gh=/url\((['"]?)([^'"]+?)\1\)/g,_h=/url\([^)]+\)\s*format\((["']?)([^"']+)\1\)/g,eg=/src:\s*(?:url\([^)]+\)\s*format\([^)]+\)[,;]\s*)+/g;function tg(e){let t=e.replace(/([.*+?^${}()|\[\]\/\\])/g,`\\$1`);return RegExp(`(url\\(['"]?)(${t})(['"]?\\))`,`g`)}async function ng(e,t,n,r,i){try{let a=n?_p(t,n):t,o=_m(t),s;return s=i?nh(await i(a),o):await ah(a,o,r),e.replace(tg(t),`$1${s}$3`)}catch{}return e}function rg(e,{preferredFontFormat:t}){return t?e.replace(eg,e=>{for(;;){let[n,,r]=_h.exec(e)||[];if(!r)return``;if(r===t)return`src: ${n};`}}):e}function ig(e){return e.search(gh)!==-1}async function ag(e,t,n){if(!ig(e))return e;let r=rg(e,n);return function(e){let t=[];return e.replace(gh,(e,n,r)=>(t.push(r),e)),t.filter(e=>!th(e))}(r).reduce((e,r)=>e.then(e=>ng(e,r,t,n)),Promise.resolve(r))}async function og(e,t,n){let r=t.style?.getPropertyValue(e);if(r){let i=await ag(r,null,n);return t.style.setProperty(e,i,t.style.getPropertyPriority(e)),!0}return!1}async function sg(e,t){await og(`background`,e,t)||await og(`background-image`,e,t),await og(`mask`,e,t)||await og(`mask-image`,e,t)}async function cg(e,t){let n=dm(e,HTMLImageElement);if((!n||th(e.src))&&(!dm(e,SVGImageElement)||th(e.href.baseVal)))return;let r=n?e.src:e.href.baseVal,i=await ah(r,_m(r),t);await new Promise((t,r)=>{e.onload=t,e.onerror=r;let a=e;a.decode&&=t,a.loading===`lazy`&&(a.loading=`eager`),n?(e.srcset=``,e.src=i):e.href.baseVal=i})}async function lg(e,t){let n=tm(e.childNodes).map(e=>ug(e,t));await Promise.all(n).then(()=>e)}async function ug(e,t){dm(e,Element)&&(await sg(e,t),await cg(e,t),await lg(e,t))}function dg(e,t){let{style:n}=e;t.backgroundColor&&(n.backgroundColor=t.backgroundColor),t.width&&(n.width=`${t.width}px`),t.height&&(n.height=`${t.height}px`);let r=t.style;return r!=null&&Object.keys(r).forEach(e=>{n[e]=r[e]}),e}var fg={};async function pg(e){let t=fg[e];return t??(t={url:e,cssText:await(await fetch(e)).text()},fg[e]=t),t}async function mg(e,t){let n=e.cssText,r=/url\(["']?([^"')]+)["']?\)/g,i=(n.match(/url\([^)]+\)/g)||[]).map(async i=>{let a=i.replace(r,`$1`);return a.startsWith(`https://`)||(a=new URL(a,e.url).href),rh(a,t.fetchRequestInit,({result:e})=>(n=n.replace(i,`url(${e})`),[i,e]))});return Promise.all(i).then(()=>n)}function hg(e){if(e==null)return[];let t=[],n=e.replace(/(\/\*[\s\S]*?\*\/)/gi,``),r=RegExp(`((@.*?keyframes [\\s\\S]*?){([\\s\\S]*?}\\s*?)})`,`gi`);for(;;){let e=r.exec(n);if(e===null)break;t.push(e[0])}n=n.replace(r,``);let i=/@import[\s\S]*?url\([^)]*\)[\s\S]*?;/gi,a=RegExp(`((\\s*?(?:\\/\\*[\\s\\S]*?\\*\\/)?\\s*?@media[\\s\\S]*?){([\\s\\S]*?)}\\s*?})|(([\\s\\S]*?){([\\s\\S]*?)})`,`gi`);for(;;){let e=i.exec(n);if(e===null){if((e=a.exec(n))===null)break;i.lastIndex=a.lastIndex}else a.lastIndex=i.lastIndex;t.push(e[0])}return t}async function gg(e,t){let n=[],r=[];return e.forEach(n=>{if(`cssRules`in n)try{tm(n.cssRules||[]).forEach((e,i)=>{if(e.type===CSSRule.IMPORT_RULE){let a=i+1,o=pg(e.href).then(e=>mg(e,t)).then(e=>hg(e).forEach(e=>{try{n.insertRule(e,e.startsWith(`@import`)?a+=1:n.cssRules.length)}catch(t){console.error(`Error inserting rule from remote css`,{rule:e,error:t})}})).catch(e=>{console.error(`Error loading remote css`,e.toString())});r.push(o)}})}catch(i){let a=e.find(e=>e.href==null)||document.styleSheets[0];n.href!=null&&r.push(pg(n.href).then(e=>mg(e,t)).then(e=>hg(e).forEach(e=>{a.insertRule(e,n.cssRules.length)})).catch(e=>{console.error(`Error loading remote stylesheet`,e)})),console.error(`Error inlining remote css file`,i)}}),Promise.all(r).then(()=>(e.forEach(e=>{if(`cssRules`in e)try{tm(e.cssRules||[]).forEach(e=>{n.push(e)})}catch(t){console.error(`Error while reading CSS rules from ${e.href}`,t)}}),n))}async function _g(e,t){if(e.ownerDocument==null)throw Error(`Provided element is not within a Document`);return(await gg(tm(e.ownerDocument.styleSheets),t)).filter(e=>e.type===CSSRule.FONT_FACE_RULE).filter(e=>ig(e.style.getPropertyValue(`src`)))}async function e_(e,t){let n=await _g(e,t);return(await Promise.all(n.map(e=>{let n=e.parentStyleSheet?e.parentStyleSheet.href:null;return ag(e.cssText,n,t)}))).join(`
`)}async function t_(e,t){let n=t.fontEmbedCSS==null?t.skipFonts?null:await e_(e,t):t.fontEmbedCSS;if(n){let t=document.createElement(`style`),r=document.createTextNode(n);t.appendChild(r),e.firstChild?e.insertBefore(t,e.firstChild):e.appendChild(t)}}async function n_(e,t={}){let{width:n,height:r}=rm(e,t),i=await hh(e,t,!0);return await t_(i,t),await ug(i,t),dg(i,t),await um(i,n,r)}async function r_(e,t={}){let{width:n,height:r}=rm(e,t),i=await cm(await n_(e,t)),a=document.createElement(`canvas`),o=a.getContext(`2d`),s=t.pixelRatio||im(),c=t.canvasWidth||n,l=t.canvasHeight||r;return a.width=c*s,a.height=l*s,t.skipAutoScale||om(a),a.style.width=`${c}`,a.style.height=`${l}`,t.backgroundColor&&(o.fillStyle=t.backgroundColor,o.fillRect(0,0,a.width,a.height)),o.drawImage(i,0,0,a.width,a.height),a}async function i_(e,t={}){return await sm(await r_(e,t))}var a_=`#ffffff`,o_=[`react-flow__handle`,`react-flow__resize-control`,`react-flow__nodesselection`];function s_(e){if(e.length===0)return null;let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let a of e)t=Math.min(t,a.x),n=Math.min(n,a.y),r=Math.max(r,a.x+a.width),i=Math.max(i,a.y+a.height);return{x:t,y:n,width:r-t,height:i-n}}function c_(e,t=40){return{width:Math.ceil(e.width+2*t),height:Math.ceil(e.height+2*t),transform:`translate(${t-e.x}px, ${t-e.y}px) scale(1)`}}function l_(e){let t=e.classList;return!t||!o_.some(e=>t.contains(e))}function u_(e){let t=[];for(let n of Array.from(e.querySelectorAll(`.react-flow__edge`))){let e=n;if(typeof e.getBBox!=`function`)continue;let r=e.getBBox();(r.width>0||r.height>0)&&t.push({x:r.x,y:r.y,width:r.width,height:r.height})}return t}function d_(e){return e===``||e===`transparent`||/^rgba\(.*,\s*0\)$/.test(e)}function f_(e){for(let t=e;t;t=t.parentElement){let e=getComputedStyle(t).backgroundColor;if(!d_(e))return e}return a_}async function p_(e,t,n){let r=c_(t),i=await i_(e,{backgroundColor:n,width:r.width,height:r.height,pixelRatio:2,style:{width:`${r.width}px`,height:`${r.height}px`,transform:r.transform},filter:l_});if(!i)throw Error(`The browser could not draw the image.`);return i}var m_=`application/x-minigraph-clipboard-item`;function h_(e){return e.includes(m_)}function g_(e,t){return(e.connections??[]).filter(e=>e.source!==e.target&&(e.source===t||e.target===t))}var __={viewBox:`0 0 16 16`,width:16,height:16,fill:`none`,stroke:`currentColor`,strokeWidth:1.5,strokeLinecap:`round`,strokeLinejoin:`round`,focusable:`false`};function e1(e){return L.jsxs(`svg`,{...__,...e,children:[L.jsx(`path`,{d:`M8 1.75 13.25 4.75v6.5L8 14.25l-5.25-3v-6.5L8 1.75Z`}),L.jsx(`path`,{d:`m2.95 4.9 5.05 2.9 5.05-2.9M8 7.8v6.15`})]})}function t1(e){return L.jsx(`svg`,{...__,...e,children:L.jsx(`path`,{d:`m5.25 3 6.5 5-6.5 5V3Z`})})}function n1(e){return L.jsxs(`svg`,{...__,...e,children:[L.jsx(`rect`,{x:`5`,y:`2`,width:`8.5`,height:`9`,rx:`1.25`}),L.jsx(`path`,{d:`M10.75 14h-7A1.25 1.25 0 0 1 2.5 12.75V6A1.25 1.25 0 0 1 3.75 4.75H5`})]})}function r1(e){return L.jsxs(`svg`,{...__,...e,children:[L.jsx(`path`,{d:`M8 10.5V2.75M4.75 6 8 2.75 11.25 6`}),L.jsx(`path`,{d:`M2.75 10.75v1.5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-1.5`})]})}function i1(e){return L.jsxs(`svg`,{...__,...e,children:[L.jsx(`path`,{d:`M8 2.75v7.75M4.75 7.25 8 10.5l3.25-3.25`}),L.jsx(`path`,{d:`M2.75 10.75v1.5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-1.5`})]})}function a1(e){return L.jsxs(`svg`,{...__,...e,children:[L.jsx(`path`,{d:`M2.75 8h7M7 5.25 9.75 8 7 10.75`}),L.jsx(`path`,{d:`M8.75 2.75h3.5a1 1 0 0 1 1 1v8.5a1 1 0 0 1-1 1h-3.5`})]})}function o1(e){return L.jsxs(`svg`,{...__,...e,children:[L.jsx(`rect`,{x:`2.25`,y:`2.75`,width:`11.5`,height:`10.5`,rx:`1.25`}),L.jsx(`circle`,{cx:`5.75`,cy:`6.25`,r:`1.25`}),L.jsx(`path`,{d:`m2.75 12 3.75-3.75 2.5 2.5 1.75-1.75 2.5 2.5`})]})}var q={toolbar:`_toolbar_stok4_2`,nameGroup:`_nameGroup_stok4_17`,graphName:`_graphName_stok4_24`,stats:`_stats_stok4_33`,toolbarActions:`_toolbarActions_stok4_53`,runControls:`_runControls_stok4_59`,tooltipAnchor:`_tooltipAnchor_stok4_65`,actionTooltip:`_actionTooltip_stok4_76`,toolbarButton:`_toolbarButton_stok4_116`,toolbarIconButton:`_toolbarIconButton_stok4_134`,toolbarIcon:`_toolbarIcon_stok4_134`};function s1({graphData:e,graphName:t,onCopySuccess:n,onCopyError:r,extraActions:i,onImport:a,importDisabledReason:o=null,onDownload:s,onExportImage:c,exportingImage:l=!1}){let u=k.useCallback(()=>{e&&navigator.clipboard.writeText(JSON.stringify(e,null,2)).then(()=>n?.()).catch(()=>r?.())},[e,n,r]),d=tp(t),f=e?.nodes.length??0,p=(e?.connections??[]).length;return L.jsxs(`div`,{className:q.toolbar,children:[L.jsxs(`div`,{className:q.nameGroup,children:[L.jsx(`span`,{className:q.graphName,children:t??`Untitled`}),L.jsxs(`span`,{className:q.stats,children:[f,` node`,f===1?``:`s`,` · `,p,` connection`,p===1?``:`s`]})]}),L.jsxs(`div`,{className:q.toolbarActions,children:[i,a&&L.jsx(`button`,{type:`button`,className:`${q.toolbarButton} ${q.toolbarIconButton}`,onClick:a,disabled:o!==null,title:o??`Import a graph model from a JSON file (replaces the current draft)`,"aria-label":`Import graph model from a JSON file`,children:L.jsx(a1,{className:q.toolbarIcon,"aria-hidden":`true`,focusable:`false`})}),s&&L.jsx(`button`,{type:`button`,className:`${q.toolbarButton} ${q.toolbarIconButton}`,onClick:s,disabled:!e,title:e?`Download the graph as ${np(d)}`:`No graph to download`,"aria-label":`Download graph as a JSON file`,children:L.jsx(i1,{className:q.toolbarIcon,"aria-hidden":`true`,focusable:`false`})}),c&&L.jsx(`button`,{type:`button`,className:`${q.toolbarButton} ${q.toolbarIconButton}`,onClick:c,disabled:!e||l,title:l?`Exporting the graph image…`:e?`Export the whole graph as ${d}.png`:`No graph to export`,"aria-label":`Export graph as a PNG image`,children:L.jsx(o1,{className:q.toolbarIcon,"aria-hidden":`true`,focusable:`false`})}),L.jsx(`button`,{type:`button`,className:`${q.toolbarButton} ${q.toolbarIconButton}`,onClick:u,title:`Copy raw graph JSON to clipboard`,"aria-label":`Copy raw graph JSON to clipboard`,children:L.jsx(n1,{className:q.toolbarIcon,"aria-hidden":`true`,focusable:`false`})})]})]})}var c1=new Set([`instantiating`,`outcome-uncertain`]);function l1(e){switch(e){case`instantiating`:return`Instantiating…`;case`outcome-uncertain`:return`Waiting…`;default:return`Instantiate`}}function u1(e){switch(e){case`instantiating`:return`Graph is being instantiated`;case`outcome-uncertain`:return`Waiting for the backend graph outcome`;default:return`Instantiate graph`}}function d1(e){switch(e){case`instantiating`:return`Graph is being instantiated`;case`running`:return`Graph is running`;case`outcome-uncertain`:return`Waiting for the backend graph outcome`;default:return``}}function f1(e,t){return t?`${e} ${/[.!?]$/.test(t)?t:`${t}.`}`:e}function p1(e,t){let n=[];return e.length>0&&n.push(`${e.length} input.body ${e.length===1?`path`:`paths`}`),t.length>0&&n.push(`${t.length} input ${t.length===1?`header`:`headers`}`),n.length===0?`This graph reads neither input.body nor input.header, so uploading is optional`:`This graph reads ${n.join(` and `)}`}function m1({id:e,text:t,keyboardFallback:n,children:r}){let[i,a]=k.useState(!1),[o,s]=k.useState(!1);return L.jsxs(`span`,{className:q.tooltipAnchor,onMouseEnter:()=>a(!0),onMouseLeave:()=>a(!1),onFocusCapture:()=>s(!0),onBlurCapture:e=>{e.currentTarget.contains(e.relatedTarget)||s(!1)},tabIndex:n?0:void 0,"aria-describedby":n?e:void 0,children:[r,L.jsx(`span`,{id:e,className:q.actionTooltip,role:`tooltip`,"data-state":i||o?`open`:`closed`,children:t})]})}function h1({phase:e,canInstantiate:t,canUpload:n,canRun:r,disabledReason:i,inputBodyPaths:a=[],inputHeaderNames:o=[],onInstantiate:s,onUpload:c,onRun:l}){let u=k.useId(),d=`${u}-instantiate`,f=`${u}-upload`,p=`${u}-run`,m=c1.has(e),h=d1(e),g=i||h||(e===`ready`?`Instantiating again starts from a fresh instance`:``),_=i||h||(n?p1(a,o):`Instantiate the graph first`),v=i||h||(r?``:`Instantiate the graph first`),y=f1(`Create a runnable instance of the current graph.`,g),b=f1(`Upload a JSON payload as the mock input.body of the instance, optional mock headers as its input.header and optional mock model variables. Only you see the form.`,_),x=f1(`Run the instantiated graph, with the uploaded mock input if any.`,v);return L.jsxs(`div`,{className:q.runControls,role:`group`,"aria-label":`Graph run controls`,children:[L.jsx(m1,{id:d,text:y,keyboardFallback:!t,children:L.jsxs(`button`,{type:`button`,className:q.toolbarButton,onClick:s,disabled:!t,"aria-label":u1(e),"aria-describedby":d,"aria-busy":m,children:[L.jsx(e1,{className:q.toolbarIcon,"aria-hidden":`true`,focusable:`false`}),L.jsx(`span`,{children:l1(e)})]})}),L.jsx(m1,{id:f,text:b,keyboardFallback:!n,children:L.jsxs(`button`,{type:`button`,className:q.toolbarButton,onClick:c,disabled:!n,"aria-label":`Upload mock input`,"aria-describedby":f,children:[L.jsx(r1,{className:q.toolbarIcon,"aria-hidden":`true`,focusable:`false`}),L.jsx(`span`,{children:`Upload`})]})}),L.jsx(m1,{id:p,text:x,keyboardFallback:!r,children:L.jsxs(`button`,{type:`button`,className:q.toolbarButton,onClick:l,disabled:!r,"aria-label":e===`ready`?`Run instantiated graph`:e===`running`?`Graph is running`:`Run graph`,"aria-describedby":p,"aria-busy":e===`running`,children:[L.jsx(t1,{className:q.toolbarIcon,"aria-hidden":`true`,focusable:`false`}),L.jsx(`span`,{children:e===`running`?`Running…`:`Run`})]})})]})}var g1={menu:`_menu_13qxg_1`,menuItem:`_menuItem_13qxg_12`};function _1({open:e,x:t,y:n,canCreateNode:r,onCreateNode:i,onClose:a}){let o=k.useRef(null),s=k.useRef(null);return k.useEffect(()=>{if(!e)return;s.current?.focus();let t=e=>{o.current&&!o.current.contains(e.target)&&a()},n=e=>{e.key===`Escape`&&(e.preventDefault(),a())};return document.addEventListener(`pointerdown`,t),document.addEventListener(`keydown`,n),()=>{document.removeEventListener(`pointerdown`,t),document.removeEventListener(`keydown`,n)}},[e,a]),e?L.jsx(`div`,{ref:o,className:g1.menu,style:{left:t,top:n},role:`menu`,"aria-label":`Graph actions`,children:L.jsx(`button`,{ref:s,role:`menuitem`,type:`button`,className:g1.menuItem,disabled:!r,onClick:()=>{r&&(i(),a())},children:`Create Node`})}):null}var e0={menu:`_menu_1trgd_1`,menuItem:`_menuItem_1trgd_12`,dangerItem:`_dangerItem_1trgd_38`,confirmation:`_confirmation_1trgd_51`,confirmationText:`_confirmationText_1trgd_57`,confirmationActions:`_confirmationActions_1trgd_65`},t0=8;function n0(e){let{open:t,x:n,y:r,onClose:i}=e,[a,o]=k.useState(!1),[s,c]=k.useState({left:n,top:r}),l=k.useRef(null),u=k.useRef(null),d=k.useRef(null),f=e.mode===`multi-node`?e.selectedCount:null,p=f!==null&&f>1,m=e.mode===`multi-node`?p&&e.canClipSelectedNodes:e.canClipNode,h=e.mode===`single-node`&&e.canConnectNode,g=e.mode===`single-node`&&e.canEditNode,_=e.mode===`multi-node`?p&&e.canDeleteSelectedNodes:e.canDeleteNode,v=m||h||g||_,y=p?`${f} selected nodes`:e.mode===`single-node`?e.nodeAlias:``;return k.useLayoutEffect(()=>{t&&o(!1)},[t,y,n,r]),k.useLayoutEffect(()=>{if(!t)return;let e=l.current;if(!e){c({left:n,top:r});return}let i=e.getBoundingClientRect(),a=Math.max(t0,window.innerWidth-i.width-t0),o=Math.max(t0,window.innerHeight-i.height-t0);c({left:Math.min(Math.max(n,t0),a),top:Math.min(Math.max(r,t0),o)})},[m,_,g,a,t,y,n,r]),k.useEffect(()=>{t?a?d.current?.focus():u.current?.focus():o(!1)},[a,t]),k.useEffect(()=>{if(!t)return;let e=e=>{l.current&&!l.current.contains(e.target)&&i()},n=e=>{e.key===`Escape`&&(e.preventDefault(),i())},r=()=>i();return document.addEventListener(`pointerdown`,e),document.addEventListener(`keydown`,n),window.addEventListener(`scroll`,r,!0),window.addEventListener(`resize`,r),()=>{document.removeEventListener(`pointerdown`,e),document.removeEventListener(`keydown`,n),window.removeEventListener(`scroll`,r,!0),window.removeEventListener(`resize`,r)}},[i,t]),!t||!v?null:L.jsx(`div`,{ref:l,className:e0.menu,style:{left:s.left,top:s.top},role:`menu`,"aria-label":p?`Actions for ${f} selected nodes`:`Node actions for ${y}`,children:a?L.jsxs(`div`,{className:e0.confirmation,role:`group`,"aria-label":`Confirm delete ${y}`,children:[L.jsx(`div`,{className:e0.confirmationText,children:p?`Delete ${f} selected nodes?`:`Delete "${y}"?`}),L.jsxs(`div`,{className:e0.confirmationActions,children:[L.jsx(`button`,{ref:d,type:`button`,className:`${e0.menuItem} ${e0.dangerItem}`,onClick:()=>{e.mode===`multi-node`?e.onDeleteSelectedNodes():e.onDeleteNode(),i()},children:`Delete`}),L.jsx(`button`,{type:`button`,className:e0.menuItem,onClick:()=>o(!1),children:`Cancel`})]})]}):L.jsxs(L.Fragment,{children:[m&&L.jsx(`button`,{ref:u,role:`menuitem`,type:`button`,className:e0.menuItem,onClick:()=>{e.mode===`multi-node`?e.onClipSelectedNodes():e.onClipNode(),i()},children:p?`Clip ${f} selected nodes to Workspace`:`Clip to Workspace`}),h&&e.mode===`single-node`&&L.jsx(`button`,{ref:m?void 0:u,role:`menuitem`,type:`button`,className:e0.menuItem,onClick:()=>{e.onConnectNode(),i()},children:`Connect to…`}),g&&e.mode===`single-node`&&L.jsx(`button`,{ref:m||h?void 0:u,role:`menuitem`,type:`button`,className:e0.menuItem,onClick:()=>{e.onEditNode(),i()},children:`Edit Node`}),_&&L.jsx(`button`,{ref:!m&&!h&&!g?u:void 0,role:`menuitem`,type:`button`,className:`${e0.menuItem} ${e0.dangerItem}`,onClick:()=>o(!0),children:p?`Delete ${f} selected nodes`:`Delete Node`})]})})}var r0=8;function i0({open:e,x:t,y:n,sourceAlias:r,targetAlias:i,relations:a,onDeleteRelation:o,onClose:s}){let[c,l]=k.useState({left:t,top:n}),u=k.useRef(null),d=k.useRef(null);return k.useLayoutEffect(()=>{if(!e)return;let r=u.current;if(!r){l({left:t,top:n});return}let i=r.getBoundingClientRect(),a=Math.max(r0,window.innerWidth-i.width-r0),o=Math.max(r0,window.innerHeight-i.height-r0);l({left:Math.min(Math.max(t,r0),a),top:Math.min(Math.max(n,r0),o)})},[e,a,t,n]),k.useEffect(()=>{e&&d.current?.focus()},[e]),k.useEffect(()=>{if(!e)return;let t=e=>{u.current&&!u.current.contains(e.target)&&s()},n=e=>{e.key===`Escape`&&(e.preventDefault(),s())},r=()=>s();return document.addEventListener(`pointerdown`,t),document.addEventListener(`keydown`,n),window.addEventListener(`scroll`,r,!0),window.addEventListener(`resize`,r),()=>{document.removeEventListener(`pointerdown`,t),document.removeEventListener(`keydown`,n),window.removeEventListener(`scroll`,r,!0),window.removeEventListener(`resize`,r)}},[s,e]),!e||a.length===0?null:L.jsxs(`div`,{ref:u,className:e0.menu,style:{left:c.left,top:c.top},role:`menu`,"aria-label":`Connection actions for ${r} → ${i}`,children:[a.map((e,t)=>L.jsxs(`button`,{ref:t===0?d:void 0,role:`menuitem`,type:`button`,className:`${e0.menuItem} ${e0.dangerItem}`,onClick:()=>{o(e),s()},children:[`Delete '`,e,`'`]},`${e}-${t}`)),a.length>1&&L.jsxs(`button`,{role:`menuitem`,type:`button`,className:`${e0.menuItem} ${e0.dangerItem}`,onClick:()=>{o(void 0),s()},children:[`Delete all (`,a.length,`)`]})]})}var a0={island:`_island_had6p_6`,islandDragging:`_islandDragging_had6p_18`,islandGrip:`_islandGrip_had6p_22`,islandGripDots:`_islandGripDots_had6p_46`,islandGripLabel:`_islandGripLabel_had6p_51`,minimap:`_minimap_had6p_55`,controls:`_controls_had6p_59`,toggleButton:`_toggleButton_had6p_63`,toggleIcon:`_toggleIcon_had6p_68`},o0={Root:`#15803d`,End:`#dc2626`,Fetcher:`#2563eb`,mapper:`#ea580c`,Math:`#a16207`,JavaScript:`#7e22ce`,Provider:`#be185d`,Dictionary:`#0e7490`,Join:`#65a30d`,Extension:`#4338ca`,Island:`#475569`,Decision:`#b45309`},s0={left:50,bottom:15},c0=8,l0=`graph-minimap-position`;function u0(e){return o0[e.type??``]??`#6c7086`}function d0(e,t,n){if(t.clientWidth<=0||t.clientHeight<=0||n.offsetWidth<=0||n.offsetHeight<=0)return e;let r=Math.max(t.clientWidth-n.offsetWidth-c0,c0),i=Math.max(t.clientHeight-n.offsetHeight-c0,c0);return{left:Math.min(Math.max(e.left,c0),r),bottom:Math.min(Math.max(e.bottom,c0),i)}}function f0({open:e,onOpenChange:t,hotkeyEnabled:n,children:r}){let i=e?`Hide minimap`:`Show minimap`,a=k.useCallback(()=>{t(!e)},[t,e]);k.useEffect(()=>{if(!n)return;let e=e=>{var t;e.defaultPrevented||e.repeat||!e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.code!==`KeyM`||(t=e.target)instanceof Element&&t.closest(`input, textarea, select, [contenteditable]:not([contenteditable="false"])`)!==null||(e.preventDefault(),a())};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[n,a]);let[o,s]=ie(l0,s0),c=k.useRef(null),[l,u]=k.useState(null),d=k.useCallback(e=>{(e.pointerType!==`mouse`||e.button===0)&&(e.preventDefault(),u({pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,origin:o}))},[o]);return k.useEffect(()=>{if(l===null)return;let e=e=>{if(e.pointerId!==l.pointerId)return;let t=c.current,n=t?.offsetParent instanceof HTMLElement?t.offsetParent:null,r={left:l.origin.left+(e.clientX-l.startX),bottom:l.origin.bottom-(e.clientY-l.startY)};s(t&&n?d0(r,n,t):r)},t=e=>{e.pointerId===l.pointerId&&u(null)};return window.addEventListener(`pointermove`,e),window.addEventListener(`pointerup`,t),window.addEventListener(`pointercancel`,t),()=>{window.removeEventListener(`pointermove`,e),window.removeEventListener(`pointerup`,t),window.removeEventListener(`pointercancel`,t)}},[l,s]),k.useEffect(()=>{if(!e)return;let t=c.current,n=t?.offsetParent instanceof HTMLElement?t.offsetParent:null;if(!t||!n)return;let r=()=>{s(e=>{let r=d0(e,n,t);return r.left===e.left&&r.bottom===e.bottom?e:r})};if(r(),typeof ResizeObserver>`u`)return;let i=new ResizeObserver(r);return i.observe(n),()=>i.disconnect()},[e,s]),L.jsxs(L.Fragment,{children:[e&&L.jsxs(`div`,{ref:c,className:l===null?a0.island:`${a0.island} ${a0.islandDragging}`,style:{left:o.left,bottom:o.bottom},role:`group`,"aria-label":`Graph minimap`,children:[L.jsxs(`div`,{className:a0.islandGrip,role:`button`,"aria-label":`Move minimap`,title:`Drag to move the minimap`,onPointerDown:d,children:[L.jsx(`span`,{className:a0.islandGripDots,"aria-hidden":`true`,children:`⠿`}),L.jsx(`span`,{className:a0.islandGripLabel,children:`Minimap`})]}),L.jsx(b,{className:a0.minimap,nodeColor:u0,maskColor:`rgba(0,0,0,0.3)`,pannable:!0,style:{position:`relative`,margin:0,background:`#fff`}})]}),L.jsxs(g,{position:`bottom-left`,showInteractive:!1,className:a0.controls,children:[r,L.jsx(S,{className:`${a0.toggleButton} nodrag nopan`,"aria-label":i,"aria-keyshortcuts":`Control+M`,"aria-pressed":e,title:`${i} (Ctrl + M)`,onClick:a,children:L.jsxs(`svg`,{className:a0.toggleIcon,viewBox:`1.5 2 17 16`,fill:`none`,"aria-hidden":`true`,focusable:`false`,children:[L.jsx(`rect`,{x:`2.5`,y:`3`,width:`15`,height:`14`,rx:`1.5`}),L.jsx(`path`,{d:`M6 12.5 9 8l2.5 2 2.5-3`}),L.jsx(`circle`,{cx:`6`,cy:`12.5`,r:`1`}),L.jsx(`circle`,{cx:`9`,cy:`8`,r:`1`}),L.jsx(`circle`,{cx:`11.5`,cy:`10`,r:`1`}),L.jsx(`circle`,{cx:`14`,cy:`7`,r:`1`})]})})]})]})}function p0(e){return e.trim().toLowerCase()}function m0(e){let t=new Set;return e.filter(e=>{let n=p0(e);return!t.has(n)&&(t.add(n),!0)})}var h0=[],g0=[],_0=[`Shift`,`Control`,`Meta`];function ev({graphData:e,graphName:t,onCopySuccess:n,onCopyError:r,graphRunControls:i,onRenderError:a,isRefreshing:o=!1,onClipNode:s,onClipNodes:c,onClipboardDrop:l,onImportFiles:u,onImportGraph:d,onDownload:f,onExportImageSaved:h,onExportImageError:g,isActive:_,isConnected:b,supportsAuthoring:x=!1,onCreateNode:C,onCreateConnection:E,onEditNode:ee,onDeleteNode:D,onDeleteNodes:O,onDeleteConnections:te,panelLayoutKey:ne}){let[A,j]=k.useState(null),[M,N]=k.useState(null),[P,re]=k.useState(null),[ae,F]=k.useState([]),[I,oe]=k.useState(!1),[R,se]=k.useState(!1),[z,B]=k.useState(!1),ce=k.useRef(0),le=k.useRef(0),ue=!!(x&&C&&b),de=!!(x&&E&&b),fe=!!s,V=!!c,pe=!!(x&&ee&&b),me=!!(x&&D&&b),H=!!(x&&O&&b),he=fe||pe||me||de,ge=V||H,_e=he||ge,et=!!(l&&b),tt=!!u,nt=k.useCallback(()=>{ce.current=0,oe(!1),le.current=0,se(!1)},[]);k.useEffect(()=>{if(!M)return;let e=e=>{e.key===`Escape`&&N(null)},t=()=>N(null);return document.addEventListener(`keydown`,e),window.addEventListener(`scroll`,t,!0),window.addEventListener(`resize`,t),()=>{document.removeEventListener(`keydown`,e),window.removeEventListener(`scroll`,t,!0),window.removeEventListener(`resize`,t)}},[M]),k.useEffect(()=>{let e=()=>nt();return window.addEventListener(`dragend`,e),window.addEventListener(`drop`,e),()=>{window.removeEventListener(`dragend`,e),window.removeEventListener(`drop`,e),nt()}},[nt]);let rt=k.useRef(a);k.useEffect(()=>{rt.current=a},[a]);let[it,at]=ie(`graph-nodes-compact`,!1),{nodes:U,edges:ot,transformError:st}=k.useMemo(()=>{if(!e)return{nodes:h0,edges:g0,transformError:null};try{return{...hf(e,{supportsConnectionAuthoring:de,compactNodes:it}),transformError:null}}catch(e){return{nodes:h0,edges:g0,transformError:e instanceof Error?e.message:String(e)}}},[de,it,e]);k.useEffect(()=>{st&&rt.current?.(`Graph render failed: ${st}`)},[st]);let ct=k.useMemo(()=>e?JSON.stringify(e.nodes.map(e=>e.alias)):`empty`,[e]),[lt,ut,dt]=m(U),[ft,pt,mt]=T(ot),ht=k.useRef(null),gt=!!(e&&e.nodes.length>0),_t=k.useCallback(({nodes:e})=>{let t=e.map(e=>e.data.alias);F(e=>function(e,t){return e.length===t.length&&e.every((e,n)=>e===t[n])}(e,t)?e:t)},[]);k.useEffect(()=>{ut(U),pt(ot),F([]),j(null),re(null)},[U,ot,ut,pt]);let en=k.useRef(null),tn=k.useRef(null);k.useEffect(()=>{if(!e||e.nodes.length===0)return;let t=tn.current;if(t&&t.graph===e&&t.compact===it)return;let n=new Map(e.nodes.map(e=>[e.alias,e.properties]));if(!(lt.length===n.size&&lt.every(e=>n.get(e.id)===e.data.properties&&e.data.compact===it)))return;let r=new Map;for(let e of lt){let t=e.measured?.height;if(typeof t!=`number`)return;r.set(e.id,t)}tn.current={graph:e,compact:it};let i=mf(e,r,{compactNodes:it});lt.some(e=>{let t=i.get(e.id);return t!==void 0&&(t.x!==e.position.x||t.y!==e.position.y)})&&ut(e=>e.map(e=>{let t=i.get(e.id);return t?{...e,position:t}:e})),requestAnimationFrame(()=>{en.current?.fitView({padding:.1})})},[it,e,lt,ut]);let nn=e=>{et&&h_(Array.from(e.dataTransfer.types))&&(e.preventDefault(),ce.current+=1,oe(!0))},rn=e=>{et&&h_(Array.from(e.dataTransfer.types))&&(e.preventDefault(),e.dataTransfer.dropEffect=`copy`,oe(!0))},an=e=>{h_(Array.from(e.dataTransfer.types))&&(ce.current=Math.max(0,ce.current-1),ce.current===0&&oe(!1))},on=e=>{if(!et||!h_(Array.from(e.dataTransfer.types)))return;e.preventDefault();let t=function(e){let t=e?.getData(`application/x-minigraph-clipboard-item`)??``;return t.trim()?t:null}(e.dataTransfer);nt(),t&&l?.(t)},sn=e=>Array.from(e.types).includes(`Files`),cn=e=>{sn(e.dataTransfer)?tt&&(e.preventDefault(),le.current+=1,se(!0)):nn(e)},ln=e=>{sn(e.dataTransfer)?tt&&(e.preventDefault(),e.dataTransfer.dropEffect=`copy`,se(!0)):rn(e)},un=e=>{sn(e.dataTransfer)?(le.current=Math.max(0,le.current-1),le.current===0&&se(!1)):an(e)},dn=e=>{if(!sn(e.dataTransfer)){on(e);return}if(!tt)return;e.preventDefault();let t=e.dataTransfer.files;nt(),t.length>0&&u?.(t)},fn=k.useMemo(()=>new Set(e?.nodes.map(e=>e.alias)??[]),[e]),pn=A?.target.kind===`single-node`&&e?function(e,t){return e.nodes.find(e=>e.alias===t)}(e,A.target.alias):null,mn=A?.target.kind===`multi-node`?A.target.aliases:[],hn=e?function(e,t){let n=new Map(t.nodes.map(e=>[p0(e.alias),e]));return m0(e).map(e=>n.get(p0(e))).filter(e=>e!==void 0)}(mn,e):[],gn=k.useCallback(e=>!de||!e.source||!e.target||e.source===e.target||!fn.has(e.source)||!fn.has(e.target)?!1:e.sourceHandle===`authoring-source`&&e.targetHandle===`authoring-target`,[de,fn]),_n=k.useRef(null);k.useEffect(()=>{let e=e=>{_n.current={x:e.clientX,y:e.clientY}};return document.addEventListener(`pointerup`,e,!0),()=>document.removeEventListener(`pointerup`,e,!0)},[]);let er=k.useCallback(e=>{gn(e)&&e.source&&e.target&&E?.(e.source,e.target,_n.current??void 0)},[gn,E]),[tr,nr]=k.useState(null);k.useEffect(()=>{nr(null)},[e,de]),k.useEffect(()=>{if(tr===null)return;let e=e=>{e.key===`Escape`&&(e.preventDefault(),nr(null))};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[tr]);let rr=k.useCallback((e,t)=>{t.handleId===`authoring-source`&&t.handleType===`source`&&(ht.current=t.nodeId,j(null),N(null),re(null))},[]),ir=k.useCallback(()=>{ht.current=null},[]),ar=k.useRef(ne);k.useEffect(()=>{if(ar.current===ne||(ar.current=ne,!gt))return;let e=null,t=requestAnimationFrame(()=>{e=requestAnimationFrame(()=>{en.current?.fitView({padding:.1})})});return()=>{cancelAnimationFrame(t),e!==null&&cancelAnimationFrame(e)}},[gt,ne]);let or=!!(x&&te&&b),sr=k.useCallback(async({edges:e})=>{if(or&&e.length>0){let t=new Set,n=[];for(let r of e){let e=`${r.source}	${r.target}`;t.has(e)||(t.add(e),n.push({source:r.source,target:r.target}))}te?.(n)}return!1},[or,te]),cr=k.useRef(null),[lr,ur]=k.useState(!1),dr=k.useCallback(()=>{let e=en.current,n=cr.current?.querySelector(`.react-flow__viewport`);!e||!n?g?.(`The graph is not on screen yet.`):function(e,t){return gp(e,t,dp)}(async()=>{cs.flushSync(()=>ur(!0));try{let t=s_([e.getNodesBounds(e.getNodes()),...u_(n)]);if(!t)throw Error(`The graph has nothing to draw.`);return await p_(n,t,f_(n))}finally{ur(!1)}},function(e){return`${tp(e)}.png`}(t)).then(e=>{e.saved&&h?.(e.fileName)}).catch(e=>{g?.(e instanceof Error?e.message:String(e))})},[t,g,h]);return st?L.jsxs(`div`,{className:rc.empty,children:[L.jsx(`span`,{className:rc.emptyIcon,children:`⚠️`}),L.jsx(`span`,{children:`Graph could not be rendered.`}),L.jsx(`span`,{children:st})]}):L.jsx(ic,{onRenderError:a,children:L.jsxs(`div`,{className:rc.graphWrapper,"aria-busy":o,children:[gt&&e&&L.jsx(s1,{graphData:e,graphName:t,onCopySuccess:n,onCopyError:r,extraActions:i?L.jsx(h1,{...i}):void 0,onImport:d,importDisabledReason:b?null:`Connect first to import a graph`,onDownload:f,onExportImage:dr,exportingImage:lr}),L.jsxs(`div`,{ref:cr,className:rc.graphSurface,"data-connect-picking":tr!==null||void 0,"data-exporting":lr||void 0,onDragEnter:cn,onDragOver:ln,onDragLeave:un,onDrop:dn,children:[gt?L.jsxs(p,{nodes:lt,edges:ft,onInit:e=>{en.current=e},onNodesChange:dt,onEdgesChange:mt,nodesConnectable:de,edgesReconnectable:!1,connectOnClick:!1,isValidConnection:gn,onConnect:er,onConnectStart:rr,onConnectEnd:ir,deleteKeyCode:[`Delete`,`Backspace`],onBeforeDelete:sr,nodeTypes:nc,fitView:!0,fitViewOptions:{padding:.1},minZoom:.2,maxZoom:4,zoomOnScroll:!0,zoomOnPinch:!0,zoomOnDoubleClick:!0,panOnScroll:!1,selectionKeyCode:`Shift`,multiSelectionKeyCode:_0,selectionOnDrag:!1,selectionMode:v.Partial,proOptions:{hideAttribution:!1},onSelectionChange:_t,onNodeContextMenu:(e,t)=>{if(e.preventDefault(),e.stopPropagation(),N(null),re(null),!_e)return;let n=function(e,t){let n=m0(t),r=p0(e);return n.length>1&&n.some(e=>p0(e)===r)?{kind:`multi-node`,aliases:n}:{kind:`single-node`,alias:e}}(t.data.alias,ae);n.kind===`single-node`&&ae.length>1&&(ut(e=>e.map(e=>({...e,selected:e.data.alias===t.data.alias}))),F([t.data.alias])),j({x:e.clientX,y:e.clientY,target:n})},onEdgeContextMenu:(e,t)=>{e.preventDefault(),e.stopPropagation(),j(null),N(null),or&&re({x:e.clientX,y:e.clientY,source:t.source,target:t.target,relations:t.data?.relationTypes??[]})},onPaneContextMenu:e=>{e.preventDefault(),j(null),re(null),ue&&N({x:e.clientX,y:e.clientY})},onPaneClick:()=>{j(null),N(null),re(null),nr(null)},onNodeClick:(e,t)=>{if(tr===null)return;e.preventDefault(),e.stopPropagation();let n=t.data.alias;n!==tr&&E?.(tr,n,{x:e.clientX,y:e.clientY}),nr(null)},children:[L.jsx(w,{variant:y.Dots,gap:18,size:1,color:`rgba(255,255,255,0.07)`}),L.jsx(f0,{open:z,onOpenChange:B,hotkeyEnabled:_,children:L.jsx(S,{onClick:()=>at(e=>!e),title:it?`Show node details`:`Show thumbnail nodes`,"aria-label":it?`Show node details`:`Show thumbnail nodes`,"aria-pressed":it,children:L.jsxs(`span`,{className:rc.detailToggleIcon,"aria-hidden":`true`,children:[L.jsx(`span`,{className:rc.detailToggleHeader}),it&&L.jsxs(L.Fragment,{children:[L.jsx(`span`,{className:rc.detailToggleLine}),L.jsx(`span`,{className:rc.detailToggleLine}),L.jsx(`span`,{className:rc.detailToggleLine})]})]})})})]}):L.jsxs(`div`,{className:rc.empty,children:[L.jsx(`span`,{className:rc.emptyIcon,children:`🕸️`}),L.jsx(`span`,{children:`No graph data yet.`}),L.jsxs(`span`,{children:[`Run `,L.jsx(`strong`,{children:`create node`}),` or `,L.jsx(`strong`,{children:`import graph from`}),` in the playground`,u?`, or drop a graph JSON file here`:``,` — the view follows the live session graph.`]}),(x&&C||d)&&L.jsxs(L.Fragment,{children:[L.jsxs(`div`,{className:rc.emptyActions,children:[x&&C&&L.jsx(`button`,{type:`button`,className:rc.emptyCreateButton,disabled:!b,onClick:()=>C(`empty-graph`),children:`Create Node`}),d&&L.jsx(`button`,{type:`button`,className:rc.emptySecondaryButton,disabled:!b,onClick:d,children:`Import Graph`})]}),!b&&L.jsx(`span`,{className:rc.emptyHint,children:`Connect WebSocket to create or import a graph.`})]})]}),tr!==null&&L.jsxs(`div`,{className:rc.connectBanner,role:`status`,children:[L.jsxs(`span`,{children:[`Connecting from `,L.jsx(`strong`,{children:tr}),` — click a target node`]}),L.jsx(`button`,{type:`button`,className:rc.connectBannerCancel,onClick:()=>nr(null),children:`Cancel (Esc)`})]}),o&&L.jsx(`div`,{className:rc.refreshingOverlay,children:L.jsx(`div`,{className:rc.refreshingSpinner,role:`status`,"aria-label":`Graph refreshing`})}),I&&L.jsx(`div`,{className:rc.clipboardDropOverlay,children:L.jsx(`div`,{className:rc.clipboardDropMessage,children:`Drop to paste workspace node`})}),R&&L.jsx(`div`,{className:rc.fileDropOverlay,children:L.jsx(`div`,{className:rc.fileDropMessage,children:b?`Drop to import the graph file as the draft`:`Connect first to import a graph file`})}),L.jsx(_1,{open:M!==null,x:M?.x??0,y:M?.y??0,canCreateNode:ue,onCreateNode:()=>C?.(`pane-context-menu`),onClose:()=>N(null)}),A?.target.kind===`multi-node`?L.jsx(n0,{mode:`multi-node`,open:hn.length>1&&ge,x:A.x,y:A.y,selectedCount:mn.length,canClipSelectedNodes:V,canDeleteSelectedNodes:H,onClipSelectedNodes:()=>{if(!e){c?.([]);return}let t=hn.map(t=>({node:t,connections:g_(e,t.alias)}));c?.(t)},onDeleteSelectedNodes:()=>{let e=hn.length===mn.length;O?.(e?hn:[])},onClose:()=>j(null)}):L.jsx(n0,{mode:`single-node`,open:A!==null&&pn!==null&&he,x:A?.x??0,y:A?.y??0,nodeAlias:A?.target.kind===`single-node`?A.target.alias:``,canClipNode:fe&&pn!==null,canConnectNode:de&&pn!==null,canEditNode:pe&&pn!==null,canDeleteNode:me&&pn!==null,onConnectNode:()=>{pn&&nr(pn.alias)},onClipNode:()=>{if(!pn||!e)return;let t=g_(e,pn.alias);s?.(pn,t)},onEditNode:()=>{pn&&ee?.(pn)},onDeleteNode:()=>{pn&&D?.(pn)},onClose:()=>j(null)}),L.jsx(i0,{open:P!==null&&or,x:P?.x??0,y:P?.y??0,sourceAlias:P?.source??``,targetAlias:P?.target??``,relations:P?.relations??[],onDeleteRelation:e=>{P&&te?.([{source:P.source,target:P.target,relation:e}])},onClose:()=>re(null)})]})]})},ct)}var tv={root:`_root_1yhjs_2`,empty:`_empty_1yhjs_10`,emptyIcon:`_emptyIcon_1yhjs_23`,toolbarButton:`_toolbarButton_1yhjs_29 _toolbarButton_stok4_116`,scrollBody:`_scrollBody_1yhjs_34`,jsonContainer:`_jsonContainer_1yhjs_45`,jsonLabel:`_jsonLabel_1yhjs_46`,jsonString:`_jsonString_1yhjs_47`,jsonNumber:`_jsonNumber_1yhjs_48`,jsonBoolean:`_jsonBoolean_1yhjs_49`,jsonNull:`_jsonNull_1yhjs_50`},nv={default:e=>e<3,all:ee,none:D};function rv({graphData:e,graphName:t,onCopySuccess:n,onCopyError:r,onDownload:i}){let[a,o]=k.useState(`all`);return e?L.jsxs(`div`,{className:tv.root,children:[L.jsx(s1,{graphData:e,graphName:t,onCopySuccess:n,onCopyError:r,onDownload:i,extraActions:L.jsxs(L.Fragment,{children:[L.jsx(`button`,{className:tv.toolbarButton,onClick:()=>o(`all`),title:`Expand all nodes`,"aria-label":`Expand all JSON nodes`,"aria-pressed":a===`all`,children:`➖`}),L.jsx(`button`,{className:tv.toolbarButton,onClick:()=>o(`none`),title:`Collapse all nodes`,"aria-label":`Collapse all JSON nodes`,"aria-pressed":a===`none`,children:`➕`})]})}),L.jsx(`div`,{className:tv.scrollBody,children:L.jsx(O,{data:e,shouldExpandNode:nv[a],style:{...E,container:`${E.container} ${tv.jsonContainer}`,label:tv.jsonLabel,stringValue:tv.jsonString,numberValue:tv.jsonNumber,booleanValue:tv.jsonBoolean,nullValue:tv.jsonNull}})})]}):L.jsx(`div`,{className:tv.root,children:L.jsxs(`div`,{className:tv.empty,children:[L.jsx(`span`,{className:tv.emptyIcon,children:`🕸️`}),L.jsx(`span`,{children:`No graph data yet.`}),L.jsx(`span`,{children:`The raw JSON follows the live session graph.`})]})})}var iv={rightPanel:`_rightPanel_xa3j1_2`,tabStrip:`_tabStrip_xa3j1_10`,tab:`_tab_xa3j1_10`,tabActive:`_tabActive_xa3j1_41`,tabBadge:`_tabBadge_xa3j1_45`,tabBody:`_tabBody_xa3j1_51`,tabBodyHidden:`_tabBodyHidden_xa3j1_64`,graphContent:`_graphContent_xa3j1_68`,rightPanelGroup:`_rightPanelGroup_xa3j1_75`,verticalResizeHandle:`_verticalResizeHandle_xa3j1_83`},av=`help-split-percent`,ov=`help-split-maximized`,sv=45,cv=98;function lv({tabs:e,payload:t,onChange:n,validation:r,onFormat:i,onUpload:a,graphData:o,graphName:s,activeTab:d,onTabChange:f,onGraphRenderError:p,onGraphDataCopySuccess:m,onGraphDataCopyError:h,graphRunControls:g,isGraphRefreshing:_,onClipNode:v,onClipNodes:y,onClipboardDrop:b,onImportFiles:x,onImportGraph:S,onDownloadGraph:C,onGraphImageSaved:w,onGraphImageError:T,isConnected:E,supportsAuthoring:ee,onCreateNode:D,onCreateConnection:O,onEditNode:te,onDeleteNode:ne,onDeleteNodes:A,onDeleteConnections:j,panelLayoutKey:M,helpPanel:N}){let P=k.useId(),re=`${P}-tab-payload`,ie=`${P}-tab-graph`,ae=`${P}-tab-graph-data`,F=!!N,I=k.useRef(Number(sessionStorage.getItem(av))||sv),oe=k.useRef(null),R=k.useRef(null),[se,z]=k.useState(()=>sessionStorage.getItem(ov)===`1`),B=k.useRef(se),ce=L.jsxs(`div`,{className:iv.rightPanel,children:[e.length>1&&L.jsxs(`div`,{className:iv.tabStrip,role:`tablist`,"aria-label":`Right panel tabs`,children:[e.includes(`payload`)&&L.jsx(`button`,{role:`tab`,"aria-selected":d===`payload`,"aria-controls":re,className:`${iv.tab}${d===`payload`?` ${iv.tabActive}`:``}`,onClick:()=>f(`payload`),children:`Payload Editor`}),e.includes(`graph`)&&L.jsxs(`button`,{role:`tab`,"aria-selected":d===`graph`,"aria-controls":ie,className:`${iv.tab}${d===`graph`?` ${iv.tabActive}`:``}`,onClick:()=>f(`graph`),children:[`Graph`,o!==null&&L.jsx(`span`,{className:iv.tabBadge,"aria-label":`Graph data available`,children:`🕸️`})]}),e.includes(`graph-data`)&&L.jsx(`button`,{role:`tab`,"aria-selected":d===`graph-data`,"aria-controls":ae,className:`${iv.tab}${d===`graph-data`?` ${iv.tabActive}`:``}`,onClick:()=>f(`graph-data`),children:`Raw`})]}),e.includes(`payload`)&&L.jsx(`div`,{role:`tabpanel`,id:re,tabIndex:d===`payload`?0:-1,className:`${iv.tabBody}${d===`payload`?``:` ${iv.tabBodyHidden}`}`,children:L.jsx(ss,{payload:t,onChange:n,validation:r,onFormat:i,onUpload:a})}),e.includes(`graph`)&&L.jsx(`div`,{role:`tabpanel`,id:ie,tabIndex:d===`graph`?0:-1,className:`${iv.tabBody}${d===`graph`?``:` ${iv.tabBodyHidden}`}`,children:L.jsx(`div`,{className:iv.graphContent,children:L.jsx(ev,{graphData:o,graphName:s,onRenderError:p,isRefreshing:_,onCopySuccess:m,onCopyError:h,graphRunControls:g,onClipNode:v,onClipNodes:y,onClipboardDrop:b,onImportFiles:x,onImportGraph:S,onDownload:C,onExportImageSaved:w,onExportImageError:T,isActive:d===`graph`,isConnected:E,supportsAuthoring:ee,onCreateNode:D,onCreateConnection:O,onEditNode:te,onDeleteNode:ne,onDeleteNodes:A,onDeleteConnections:j,panelLayoutKey:M})})}),e.includes(`graph-data`)&&L.jsx(`div`,{role:`tabpanel`,id:ae,tabIndex:d===`graph-data`?0:-1,className:`${iv.tabBody}${d===`graph-data`?``:` ${iv.tabBodyHidden}`}`,children:L.jsx(rv,{graphData:o,graphName:s,onCopySuccess:m,onCopyError:h,onDownload:C})})]}),le=k.useCallback(e=>{let t=e[`help-split-help`];if(t===void 0)return;let n=t>=cv;n!==B.current&&(B.current=n,z(n),sessionStorage.setItem(ov,n?`1`:`0`)),n||(I.current=t,sessionStorage.setItem(av,String(t)))},[]),ue=k.useCallback(()=>{let e=!B.current;if(B.current=e,z(e),sessionStorage.setItem(ov,e?`1`:`0`),e)R.current?.resize(`0%`),oe.current?.resize(`100%`);else{let e=I.current;oe.current?.resize(`${e}%`),R.current?.resize(`${100-e}%`)}},[]);if(k.useEffect(()=>{F&&B.current&&requestAnimationFrame(()=>{R.current?.resize(`0%`),oe.current?.resize(`100%`)})},[F]),!N)return ce;let de=typeof N==`function`?N(ue,se):N,fe=B.current?100:I.current,V=100-fe;return L.jsxs(u,{orientation:`vertical`,className:iv.rightPanelGroup,onLayoutChanged:le,children:[L.jsx(c,{panelRef:R,defaultSize:`${V}%`,minSize:`0%`,children:ce}),L.jsx(l,{className:iv.verticalResizeHandle,"aria-label":`Resize help panel`}),L.jsx(c,{id:`help-split-help`,panelRef:oe,defaultSize:`${fe}%`,minSize:`15%`,children:de})]})}var uv=class extends k.Component{constructor(...e){super(...e),this.state={hasError:!1}}static getDerivedStateFromError(){return{hasError:!0}}componentDidCatch(e,t){console.error(`[ConsoleErrorBoundary] Failed to render message:`,e,t.componentStack)}render(){return this.state.hasError?L.jsx(`span`,{children:this.props.fallback}):this.props.children}},dv=2e3,fv=(e={})=>{let{onSuccess:t,onError:n}=e,[r,i]=k.useState(!1),a=k.useRef(null);return k.useEffect(()=>()=>{a.current!==null&&clearTimeout(a.current)},[]),{copy:k.useCallback(async e=>{if(!navigator.clipboard)return console.warn(`useCopyToClipboard: Clipboard API not available in this browser.`),n?.(),!1;try{return await navigator.clipboard.writeText(e),i(!0),a.current!==null&&clearTimeout(a.current),a.current=setTimeout(()=>{a.current=null,i(!1)},dv),t?.(),!0}catch(e){return console.error(`useCopyToClipboard: Failed to write to clipboard.`,e),n?.(),!1}},[t,n]),copied:r}},J={consoleRoot:`_consoleRoot_1lgp1_2`,consoleHeader:`_consoleHeader_1lgp1_10`,consoleTitle:`_consoleTitle_1lgp1_20`,consoleControls:`_consoleControls_1lgp1_25`,controlButton:`_controlButton_1lgp1_30`,console:`_console_1lgp1_2`,emptyConsole:`_emptyConsole_1lgp1_67`,consoleMessage:`_consoleMessage_1lgp1_80`,consoleMessageActivatable:`_consoleMessageActivatable_1lgp1_94`,consoleMessageGraphLink:`_consoleMessageGraphLink_1lgp1_104`,consoleMessageLargePayload:`_consoleMessageLargePayload_1lgp1_115`,consoleMessageMockUpload:`_consoleMessageMockUpload_1lgp1_122`,uploadMockButton:`_uploadMockButton_1lgp1_131`,copyButton:`_copyButton_1lgp1_172`,copyButtonCopied:`_copyButtonCopied_1lgp1_225`,sendToJsonPathButton:`_sendToJsonPathButton_1lgp1_234`,messageIcon:`_messageIcon_1lgp1_268`,messageContent:`_messageContent_1lgp1_272`,messageText:`_messageText_1lgp1_278`,messageTime:`_messageTime_1lgp1_283`,"messageType-error":`_messageType-error_1lgp1_290`,"messageType-info":`_messageType-info_1lgp1_291`,"messageType-welcome":`_messageType-welcome_1lgp1_292`,jsonViewWrapper:`_jsonViewWrapper_1lgp1_295`,jsonContainer:`_jsonContainer_1lgp1_301`,jsonLabel:`_jsonLabel_1lgp1_302`,jsonString:`_jsonString_1lgp1_303`,jsonNumber:`_jsonNumber_1lgp1_304`,jsonBoolean:`_jsonBoolean_1lgp1_305`,jsonNull:`_jsonNull_1lgp1_306`};function pv({message:e,msgId:t,classificationMap:n,onGraphLink:r,onCopyMessage:i,onSendToJsonPath:a,onUploadMockData:o,successfulUploadPaths:s}){let c=le(e),l=ue(c.type),u=de(c.message),d=(t===void 0?void 0:n?.get(t))??[],f=d.some(e=>e.kind===`graph.link`),p=d.some(e=>e.kind===`payload.large`),m=d.some(e=>e.kind===`upload.invitation`),h=d.find(e=>e.kind===`upload.invitation`)?.uploadPath??null,g=!!o&&m&&h!==null,_=g&&!!s?.has(h),v=!!r&&f&&!m&&!p,y=!!a&&u.isJSON,{copy:b,copied:x}=fv({onSuccess:i}),S=t=>{t.stopPropagation(),b(e)},C=t=>{(t.key===`Enter`||t.key===` `)&&(t.preventDefault(),t.stopPropagation(),b(e))},w=e=>{e.stopPropagation(),a&&u.isJSON&&a(JSON.stringify(u.data,null,2))},T=e=>{e.stopPropagation(),o&&h&&o(h)};return L.jsxs(`div`,{className:[J.consoleMessage,J[`messageType-${c.type}`],v?J.consoleMessageActivatable:``,f?J.consoleMessageGraphLink:``,p?J.consoleMessageLargePayload:``,m?J.consoleMessageMockUpload:``].filter(Boolean).join(` `),onClick:v?()=>r():void 0,title:v?`Click to load graph in Graph View`:void 0,role:v?`button`:void 0,tabIndex:v?0:void 0,onKeyDown:v?e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),r())}:void 0,"aria-label":v?`Load graph in Graph View`:void 0,children:[L.jsx(`span`,{className:J.messageIcon,children:m?`⬆️`:p?`⬇️`:f?`🕸️`:l}),L.jsx(`div`,{className:J.messageContent,children:u.isJSON?L.jsx(`div`,{className:J.jsonViewWrapper,children:L.jsx(O,{data:u.data,shouldExpandNode:e=>e<1,style:{...E,container:`${E.container} ${J.jsonContainer}`,label:J.jsonLabel,stringValue:J.jsonString,numberValue:J.jsonNumber,booleanValue:J.jsonBoolean,nullValue:J.jsonNull}})}):L.jsxs(`span`,{className:J.messageText,children:[c.message,_&&L.jsx(`span`,{title:`Upload succeeded`,children:` ✅`})]})}),L.jsx(`button`,{className:`${J.copyButton} ${x?J.copyButtonCopied:``}`,onClick:S,onKeyDown:C,title:x?`Copied!`:`Copy message`,"aria-label":x?`Copied to clipboard`:`Copy message to clipboard`,tabIndex:0,children:x?`✅`:`📄`}),y&&L.jsx(`button`,{className:J.sendToJsonPathButton,onClick:w,onKeyDown:e=>{(e.key===`Enter`||e.key===` `)&&w(e)},title:`Open in JSON-Path Playground`,"aria-label":`Open this JSON in the JSON-Path Playground`,tabIndex:0,children:`➡️`}),g&&L.jsx(`button`,{className:J.uploadMockButton,onClick:T,onKeyDown:e=>{(e.key===`Enter`||e.key===` `)&&T(e)},title:`Re-open upload dialog`,"aria-label":`Re-open mock data upload dialog`,tabIndex:0,children:`⬆️ Upload JSON…`}),c.time&&L.jsx(`span`,{className:J.messageTime,children:c.time})]})}function mv({messages:e,classificationMap:t,onCopy:n,onClear:r,consoleRef:i,onGraphLinkMessage:a,onCopyMessage:o,onSendToJsonPath:s,onUploadMockData:c,successfulUploadPaths:l}){return L.jsxs(`div`,{className:J.consoleRoot,children:[L.jsxs(`div`,{className:J.consoleHeader,children:[L.jsx(`span`,{className:J.consoleTitle,children:`Console Output`}),L.jsxs(`div`,{className:J.consoleControls,children:[L.jsx(`button`,{className:J.controlButton,onClick:n,title:`Copy console output`,"aria-label":`Copy console output to clipboard`,children:`📑`}),L.jsx(`button`,{className:J.controlButton,onClick:r,title:`Clear console`,"aria-label":`Clear console`,children:`🗑️`})]})]}),L.jsxs(`div`,{className:J.console,ref:i,role:`log`,"aria-live":`polite`,children:[e.map(e=>L.jsx(uv,{fallback:e.raw,children:L.jsx(pv,{message:e.raw,msgId:e.id,classificationMap:t,onGraphLink:a?()=>a(e):void 0,onCopyMessage:o,onSendToJsonPath:s,onUploadMockData:c,successfulUploadPaths:l})},e.id)),e.length===0&&L.jsxs(`div`,{className:J.emptyConsole,children:[`No messages yet. Use the `,L.jsx(`strong`,{children:`Start`}),` button in the header to connect.`]})]})]})}var hv={commandInput:`_commandInput_188pe_2`,labelRow:`_labelRow_188pe_8`,labelGroup:`_labelGroup_188pe_16`,label:`_label_188pe_8`,infoWrapper:`_infoWrapper_188pe_28`,paletteToggle:`_paletteToggle_188pe_34`,paletteToggleActive:`_paletteToggleActive_188pe_66`,popover:`_popover_188pe_73`,popoverOpen:`_popoverOpen_188pe_95`,popoverTitle:`_popoverTitle_188pe_121`,popoverRow:`_popoverRow_188pe_135`,popoverKeyword:`_popoverKeyword_188pe_156`,popoverDesc:`_popoverDesc_188pe_168`,popoverAlias:`_popoverAlias_188pe_174`,inputRow:`_inputRow_188pe_181`,inputWrapper:`_inputWrapper_188pe_187`,textarea:`_textarea_188pe_197`,sendButton:`_sendButton_188pe_236`,hint:`_hint_188pe_253`,dropup:`_dropup_188pe_261`,dropupHeader:`_dropupHeader_188pe_276`,dropupItem:`_dropupItem_188pe_292`,dropupItemText:`_dropupItemText_188pe_315`,matchHighlight:`_matchHighlight_188pe_323`,multilineIndicator:`_multilineIndicator_188pe_329`},gv=[`graph.data.mapper`,`graph.math`,`graph.js`,`graph.api.fetcher`,`graph.extension`,`graph.island`,`graph.join`],_v=[{keyword:`help`,description:`List all help topics, or get help for a specific command`,template:`help`},{keyword:`create`,description:`Create a new graph node`,template:`create node {name}
with type {type}
with properties
{key}={value}`,multiline:!0},{keyword:`update`,description:`Update an existing node`,template:`update node {name}
with type {type}
with properties
{key}={value}`,multiline:!0},{keyword:`edit`,description:`Print raw node data ready for editing and re-submitting`,template:`edit node {name}`},{keyword:`delete node`,description:`Delete a node by name`,alias:`clear node`,template:`delete node {name}`},{keyword:`delete connection`,description:`Delete connection(s) between two nodes`,alias:`clear connection`,template:`delete connection {nodeA} and {nodeB}`},{keyword:`delete cache`,description:`Clear cached API fetcher results`,alias:`clear cache`,template:`delete cache`},{keyword:`connect`,description:`Connect two nodes with a named relation`,template:`connect {node-A} to {node-B} with {relation}`},{keyword:`list nodes`,description:`List all nodes in the current graph`,template:`list nodes`},{keyword:`list connections`,description:`List all connections in the current graph`,template:`list connections`},{keyword:`describe graph`,description:`Describe the current graph model`,template:`describe graph`},{keyword:`describe node`,description:`Describe a specific node and its connections`,template:`describe node {name}`},{keyword:`describe connection`,description:`Describe connection(s) between two nodes`,template:`describe connection {nodeA} and {nodeB}`},{keyword:`describe skill`,description:`Show documentation for a skill by route name`,template:`describe skill {skill.route}`},{keyword:`export`,description:`Export the graph model to a JSON file`,template:`export graph as {name}`},{keyword:`import graph`,description:`Import a graph model from a saved file`,template:`import graph from {name}`},{keyword:`import node`,description:`Import a single node from another saved graph`,template:`import node {node-name} from {graph-name}`},{keyword:`instantiate`,description:`Create a runnable graph instance with mock input`,alias:`start`,template:`instantiate graph
{constant} -> input.body.{key}`,multiline:!0},{keyword:`upload mock data`,description:`Print the URL to POST a JSON payload as mock input.body`,template:`upload mock data`},{keyword:`execute`,description:`Execute a single node skill in isolation`,template:`execute node {name}`},{keyword:`inspect`,description:`Inspect a state-machine variable`,template:`inspect {variable_name}`},{keyword:`run`,description:`Run the graph instance from root to end`,template:`run`}];[...gv.map(e=>({tokens:[`describe`,`skill`,e],template:`describe skill ${e}`,hint:`Describe built-in skill: ${e}`}))];function ey(e,t){let[n,r]=k.useState(!1),[i,a]=k.useState(-1),o=k.useMemo(()=>{let n=t.trimStart();if(n.length===0)return[];let r=n.toLowerCase(),i=e.filter(e=>e.toLowerCase().startsWith(r)),a=new Set;return i.filter(e=>!a.has(e)&&(a.add(e),!0)).slice(0,8)},[e,t]),s=()=>{r(!0),a(-1)},c=e=>{let t=o.length;t!==0&&a(n=>e===1?n<0?0:(n+1)%t:n<=0?t-1:n-1)},l=(e,t)=>{e>=0&&e<o.length&&t(o[e]),r(!1),a(-1)};return{suggestions:o,isOpen:n,activeIndex:i,onCommandChange:s,navigate:c,accept:l,onTab:e=>{n&&o.length!==0&&l(i>=0?i:0,e)},dismiss:()=>{r(!1),a(-1)}}}var ty=e=>L.jsxs(`svg`,{xmlns:`http://www.w3.org/2000/svg`,viewBox:`0 0 16 16`,fill:`none`,width:14,height:14,stroke:`currentColor`,strokeWidth:1.5,strokeLinecap:`round`,strokeLinejoin:`round`,...e,children:[L.jsx(`polyline`,{points:`2,4 6,8 2,12`}),L.jsx(`line`,{x1:7,y1:12,x2:14,y2:12})]});function ny({command:e,onChange:t,onKeyDown:n,onSend:r,sendDisabled:i,disabled:a,history:o}){let s=k.useRef(null),c=k.useRef(null),l=k.useRef(null),[u,d]=k.useState(!1);k.useEffect(()=>{if(!u)return;let e=e=>{c.current&&!c.current.contains(e.target)&&d(!1)};return document.addEventListener(`mousedown`,e),()=>document.removeEventListener(`mousedown`,e)},[u]);let f=ey(o,e),p=k.useCallback(()=>{let e=s.current;e&&(e.style.height=`auto`,e.style.height=`${e.scrollHeight}px`)},[]);k.useEffect(()=>{p()},[e,p]),k.useEffect(()=>{let e=s.current?.parentElement;if(!e||typeof ResizeObserver>`u`)return;let t=null,n=new ResizeObserver(()=>{t===null&&(t=requestAnimationFrame(()=>{t=null,p()}))});return n.observe(e),()=>{n.disconnect(),t!==null&&cancelAnimationFrame(t)}},[p]);let m=a?`Not connected`:`Enter command`,h=a?`Enter your test message once it is connected`:`⏎ to send · ⇧⏎ for new line · ↑↓ for history`;return L.jsxs(`div`,{className:hv.commandInput,children:[L.jsx(`div`,{className:hv.labelRow,children:L.jsxs(`div`,{className:hv.labelGroup,children:[L.jsx(`label`,{htmlFor:`command`,className:hv.label,children:`Command`}),L.jsxs(`span`,{ref:c,className:hv.infoWrapper,children:[L.jsx(`button`,{type:`button`,className:`${hv.paletteToggle}${u?` ${hv.paletteToggleActive}`:``}`,"aria-label":`Toggle command palette`,"aria-expanded":u,"aria-controls":`command-palette`,onClick:()=>d(e=>!e),onKeyDown:e=>{e.key===`ArrowDown`&&u&&(e.preventDefault(),(l.current?.querySelector(`[role="option"]`))?.focus())},title:`Command palette`,children:L.jsx(ty,{"aria-hidden":`true`,focusable:`false`})}),L.jsxs(`div`,{id:`command-palette`,ref:l,className:`${hv.popover}${u?` ${hv.popoverOpen}`:``}`,role:`listbox`,"aria-label":`Command palette`,onKeyDown:e=>{if(e.key===`ArrowDown`||e.key===`ArrowUp`){e.preventDefault();let t=l.current?.querySelectorAll(`[role="option"]`);if(!t||t.length===0)return;let n=Array.from(t).indexOf(document.activeElement);e.key===`ArrowDown`?t[n<0?0:(n+1)%t.length].focus():t[n<=0?t.length-1:n-1].focus()}else e.key===`Escape`&&(e.preventDefault(),d(!1),s.current?.focus())},children:[L.jsx(`p`,{className:hv.popoverTitle,children:`Command palette — click to insert`}),_v.map(({keyword:e,alias:n,description:r,template:i})=>L.jsxs(`div`,{className:hv.popoverRow,role:`option`,"aria-selected":!1,tabIndex:u?0:-1,onMouseDown:e=>e.preventDefault(),onClick:()=>{t(i),d(!1),s.current?.focus()},onKeyDown:e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),t(i),d(!1),s.current?.focus())},children:[L.jsx(`span`,{className:hv.popoverKeyword,children:e}),L.jsxs(`span`,{className:hv.popoverDesc,children:[r,n&&L.jsxs(`span`,{className:hv.popoverAlias,children:[` · alias: `,n]})]})]},e))]})]})]})}),L.jsxs(`div`,{className:hv.inputRow,children:[L.jsxs(`div`,{className:hv.inputWrapper,children:[L.jsxs(`div`,{id:`history-dropup`,role:`listbox`,"aria-label":`Command history suggestions`,className:hv.dropup,hidden:!(f.isOpen&&f.suggestions.length>0),children:[L.jsx(`div`,{className:hv.dropupHeader,"aria-hidden":`true`,children:`Recent Commands`}),f.isOpen&&f.suggestions.length>0&&f.suggestions.map((n,r)=>{let i=n.split(`
`)[0],a=n.includes(`
`),o=e.trimStart().split(`
`)[0],c=Math.min(o.length,i.length),l=i.slice(0,c),u=i.slice(c);return L.jsxs(`div`,{id:`history-option-${r}`,role:`option`,"aria-selected":r===f.activeIndex,className:hv.dropupItem,onMouseDown:e=>e.preventDefault(),onClick:()=>{f.accept(r,e=>t(e)),requestAnimationFrame(()=>{let e=s.current;e&&(e.selectionStart=e.selectionEnd=e.value.length)})},children:[L.jsxs(`span`,{className:hv.dropupItemText,children:[c>0&&L.jsx(`strong`,{className:hv.matchHighlight,children:l}),u,a?`…`:``]}),a&&L.jsx(`span`,{className:hv.multilineIndicator,"aria-label":`multi-line command`,children:`↵`})]},n)})]}),L.jsx(`textarea`,{ref:s,id:`command`,role:`combobox`,"aria-expanded":f.isOpen&&f.suggestions.length>0,"aria-haspopup":`listbox`,"aria-controls":`history-dropup`,"aria-activedescendant":f.isOpen&&f.suggestions.length>0&&f.activeIndex>=0?`history-option-${f.activeIndex}`:void 0,"aria-autocomplete":`list`,className:hv.textarea,rows:1,placeholder:m,value:e,disabled:a,onChange:e=>{t(e.target.value),f.onCommandChange()},onKeyDown:e=>{if(e.key===`Tab`)e.preventDefault(),f.isOpen&&f.suggestions.length>0&&(f.onTab(e=>t(e)),requestAnimationFrame(()=>{let e=s.current;e&&(e.selectionStart=e.selectionEnd=e.value.length)}));else if(e.key===`Enter`){if(e.shiftKey)return;if(e.preventDefault(),f.isOpen&&f.activeIndex>=0){f.accept(f.activeIndex,e=>t(e)),requestAnimationFrame(()=>{let e=s.current;e&&(e.selectionStart=e.selectionEnd=e.value.length)}),s.current?.focus();return}r(),s.current?.focus()}else if(e.key===`Escape`)f.isOpen&&(f.dismiss(),e.preventDefault());else if(e.key===`ArrowUp`||e.key===`ArrowDown`){if(f.isOpen&&f.suggestions.length>0){e.preventDefault(),f.navigate(e.key===`ArrowDown`?1:-1);return}let t=s.current;if(t){let{selectionStart:n,value:r}=t,i=!r.slice(0,n).includes(`
`),a=!r.slice(n).includes(`
`);if(!(e.key===`ArrowUp`&&i||e.key===`ArrowDown`&&a))return}n(e),requestAnimationFrame(()=>{let e=s.current;e&&(e.selectionStart=e.selectionEnd=e.value.length)})}else n(e)},onBlur:()=>f.dismiss(),autoComplete:`off`,autoCorrect:`off`,spellCheck:!1})]}),L.jsx(`button`,{className:hv.sendButton,onClick:()=>{r(),s.current?.focus()},disabled:i,"aria-label":`Send command`,children:`Send`})]}),h&&L.jsx(`p`,{className:hv.hint,children:h})]})}var ry={root:`_root_1ac49_1`};function iy({messages:e,classificationMap:t,onCopy:n,onClear:r,consoleRef:i,onGraphLinkMessage:a,onCopyMessage:o,onSendToJsonPath:s,onUploadMockData:c,successfulUploadPaths:l,command:u,onCommandChange:d,onCommandKeyDown:f,onSend:p,sendDisabled:m,inputDisabled:h,commandHistory:g}){return L.jsxs(`div`,{className:ry.root,children:[L.jsx(mv,{messages:e,classificationMap:t,onCopy:n,onClear:r,consoleRef:i,onGraphLinkMessage:a,onCopyMessage:o,onSendToJsonPath:s,onUploadMockData:c,successfulUploadPaths:l}),L.jsx(ny,{command:u,onChange:d,onKeyDown:f,onSend:p,disabled:h,sendDisabled:m,history:g})]})}var ay=e=>L.jsxs(`svg`,{xmlns:`http://www.w3.org/2000/svg`,viewBox:`0 0 16 16`,fill:`none`,width:16,height:16,stroke:`currentColor`,strokeWidth:1.8,strokeLinecap:`round`,strokeLinejoin:`round`,...e,children:[L.jsx(`line`,{x1:4.75,y1:4.75,x2:11.25,y2:11.25}),L.jsx(`line`,{x1:11.25,y1:4.75,x2:4.75,y2:11.25})]}),Y={root:`_root_1f65i_9`,card:`_card_1f65i_19`,ribbon:`_ribbon_1f65i_32`,ribbonIcon:`_ribbonIcon_1f65i_45`,ribbonAlias:`_ribbonAlias_1f65i_50`,ribbonAliasInput:`_ribbonAliasInput_1f65i_57`,ribbonBadge:`_ribbonBadge_1f65i_82`,ribbonClose:`_ribbonClose_1f65i_93`,ribbonCloseIcon:`_ribbonCloseIcon_1f65i_114`,body:`_body_1f65i_121`,row:`_row_1f65i_128`,rowDropTarget:`_rowDropTarget_1f65i_138`,dragGrip:`_dragGrip_1f65i_142`,rowLabel:`_rowLabel_1f65i_166`,rowKey:`_rowKey_1f65i_167`,rowValue:`_rowValue_1f65i_178`,rowSpacer:`_rowSpacer_1f65i_185`,keyInput:`_keyInput_1f65i_189`,valueInput:`_valueInput_1f65i_190`,removeButton:`_removeButton_1f65i_228`,removeIcon:`_removeIcon_1f65i_251`,addRow:`_addRow_1f65i_257`,addButton:`_addButton_1f65i_263`,message:`_message_1f65i_282`,errorMessage:`_errorMessage_1f65i_283`,warningMessage:`_warningMessage_1f65i_284`,errorText:`_errorText_1f65i_306`,footer:`_footer_1f65i_312`,secondaryButton:`_secondaryButton_1f65i_321`,primaryButton:`_primaryButton_1f65i_322`,schemaLink:`_schemaLink_1f65i_359`},oy=1,sy=10,cy=36;function ly({mode:e,formState:t,phase:n,lockReason:r,serverMessage:i,validationErrors:a,onFormStateChange:o,onSubmit:s,onClose:c,onOpenSchemaPanel:l}){let u=k.useRef(null),d=k.useRef(null),f=k.useRef(new Map),p=k.useRef(null),m=e===`create`,h=n===`sending`,g=r===`disconnected`,_=h||g,v=m?`Create Node`:`Save Changes`,y=m?`Creating...`:`Saving...`,b=m?`Connection disconnected. Refresh the page and create the node again after the app reconnects.`:`Connection disconnected. Refresh the page and edit the node again after the app reconnects.`,x=ps(t.nodeType),S=function(e){return ds[e]??fs}(t.nodeType);k.useEffect(()=>{m?u.current?.focus():d.current?.focus();let e=e=>{e.key===`Escape`&&(e.preventDefault(),h||c())};return document.addEventListener(`keydown`,e),()=>{document.removeEventListener(`keydown`,e)}},[m,c,h]),k.useEffect(()=>{let e=p.current;if(!e)return;let t=f.current.get(e);t&&(t.focus(),p.current=null)},[t.properties]);let C=k.useCallback(e=>{e.preventDefault(),_||s()},[_,s]),w=k.useCallback(e=>{o({...t,...e})},[t,o]),T=k.useCallback((e,n)=>{o({...t,properties:t.properties.map(t=>t.id===e?{...t,...n}:t)})},[t,o]),E=k.useCallback(()=>{let e=hi();p.current=e.id,o({...t,properties:[...t.properties,e]})},[t,o]),ee=k.useCallback(e=>{let n=t.properties.filter(t=>t.id!==e);o({...t,properties:n.length>0?n:[hi()]})},[t,o]),D=k.useRef(null),[O,te]=k.useState(null),ne=k.useCallback(()=>{D.current=null,te(null)},[]),A=k.useCallback(e=>t=>{if(D.current=e,t.dataTransfer){t.dataTransfer.effectAllowed=`move`,t.dataTransfer.setData(`text/plain`,e);let n=t.currentTarget.closest(`[data-row-id]`);n instanceof HTMLElement&&typeof t.dataTransfer.setDragImage==`function`&&t.dataTransfer.setDragImage(n,16,16)}},[]),j=k.useCallback(e=>t=>{D.current!==null&&(t.preventDefault(),t.dataTransfer&&(t.dataTransfer.dropEffect=`move`),te(t=>t===e?t:e))},[]),M=k.useCallback(e=>{let n=D.current;if(ne(),n===null||n===e)return;let r=t.properties.find(e=>e.id===n);if(!r)return;let i=t.properties.filter(e=>e.id!==n),a=i.length;if(e!==null){let t=i.findIndex(t=>t.id===e);t!==-1&&(a=t)}let s=[...i.slice(0,a),r,...i.slice(a)];o({...t,properties:ta(s)})},[ne,t,o]),N=k.useCallback(e=>t=>{D.current!==null&&(t.preventDefault(),M(e))},[M]);return L.jsx(`div`,{className:Y.root,children:L.jsxs(`form`,{className:Y.card,style:{borderColor:S,"--node-accent":S},"aria-label":m?`Create node`:`Edit node ${t.alias}`,onSubmit:C,children:[L.jsxs(`header`,{className:Y.ribbon,children:[L.jsx(`span`,{className:Y.ribbonIcon,"aria-hidden":`true`,children:x.icon}),m?L.jsx(`input`,{ref:u,className:Y.ribbonAliasInput,value:t.alias,placeholder:`node-alias`,"aria-label":`Node alias`,disabled:_,"aria-invalid":!!a.alias,onChange:e=>w({alias:e.target.value})}):L.jsx(`span`,{className:Y.ribbonAlias,children:t.alias}),L.jsx(`span`,{className:Y.ribbonBadge,children:x.label}),L.jsx(`button`,{type:`button`,className:Y.ribbonClose,"aria-label":`Close node editor`,title:`Close (Esc)`,onClick:c,disabled:h,children:L.jsx(ay,{className:Y.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),L.jsxs(`div`,{className:Y.body,children:[i&&!g&&L.jsx(`div`,{className:Y.message,role:`status`,children:i}),a.command&&L.jsx(`div`,{className:Y.errorMessage,role:`alert`,children:a.command}),a.alias&&L.jsx(`div`,{className:Y.errorMessage,role:`alert`,children:a.alias}),g&&L.jsx(`div`,{className:Y.warningMessage,role:`status`,children:i??b}),l&&L.jsxs(`div`,{className:Y.message,role:`note`,children:[`This node carries the graph's `,t.alias.trim()===`root`?`request`:`response`,` contract (`,L.jsx(`code`,{children:`schema`}),`).`,` `,L.jsx(`button`,{type:`button`,className:Y.schemaLink,onClick:l,disabled:h,title:`Edit the contract as rows in the Schema panel; this editor closes`,children:`Open the Schema panel…`})]}),L.jsxs(`div`,{className:Y.row,children:[L.jsx(`span`,{"aria-hidden":`true`}),L.jsx(`label`,{className:Y.rowLabel,htmlFor:`node-edit-type`,children:`type`}),L.jsxs(`div`,{className:Y.rowValue,children:[L.jsx(`input`,{id:`node-edit-type`,ref:d,className:Y.valueInput,value:t.nodeType,disabled:_,"aria-invalid":!!a.nodeType,onChange:e=>w({nodeType:e.target.value})}),a.nodeType&&L.jsx(`span`,{className:Y.errorText,children:a.nodeType})]}),L.jsx(`span`,{className:Y.rowSpacer,"aria-hidden":`true`})]}),t.properties.map(e=>{let t=a[oi(e.id,`key`)],n=a[oi(e.id,`value`)];return L.jsxs(`div`,{"data-row-id":e.id,className:O===e.id?`${Y.row} ${Y.rowDropTarget}`:Y.row,onDragOver:j(e.id),onDrop:N(e.id),children:[L.jsx(`span`,{className:Y.dragGrip,role:`button`,"aria-label":`Reorder property ${e.key.trim()||`(empty)`}`,title:`Drag to reorder — same keys append as [0], [1], … in row order`,draggable:!_,onDragStart:A(e.id),onDragEnd:ne,children:`⠿`}),L.jsxs(`div`,{className:Y.rowKey,children:[L.jsx(`input`,{ref:t=>{t?f.current.set(e.id,t):f.current.delete(e.id)},className:Y.keyInput,value:e.key,placeholder:`key`,"aria-label":`Property key`,disabled:_,"aria-invalid":!!t,onChange:t=>T(e.id,{key:t.target.value})}),t&&L.jsx(`span`,{className:Y.errorText,children:t})]}),L.jsxs(`div`,{className:Y.rowValue,children:[L.jsx(`textarea`,{className:Y.valueInput,value:e.value,placeholder:`value`,"aria-label":`Property value`,disabled:_,rows:function(e){let t=e.split(`
`).reduce((e,t)=>e+Math.max(1,Math.ceil(t.length/cy)),0);return Math.min(Math.max(t,oy),sy)}(e.value),"aria-invalid":!!n,onChange:t=>T(e.id,{value:t.target.value})}),n&&L.jsx(`span`,{className:Y.errorText,children:n})]}),L.jsx(`button`,{type:`button`,className:Y.removeButton,"aria-label":`Remove property`,disabled:_,onClick:()=>ee(e.id),children:L.jsx(ay,{className:Y.removeIcon,"aria-hidden":`true`,focusable:`false`})})]},e.id)}),L.jsx(`div`,{className:O===`end`?`${Y.addRow} ${Y.rowDropTarget}`:Y.addRow,onDragOver:j(`end`),onDrop:N(null),children:L.jsxs(`button`,{type:`button`,className:Y.addButton,disabled:_,onClick:E,children:[L.jsx(`span`,{"aria-hidden":`true`,children:`+`}),L.jsx(`span`,{children:`Add Property`})]})})]}),L.jsxs(`footer`,{className:Y.footer,children:[L.jsx(`button`,{type:`button`,className:Y.secondaryButton,onClick:c,disabled:h,children:`Cancel`}),L.jsx(`button`,{type:`submit`,className:Y.primaryButton,disabled:_,children:h?y:v})]})]})})}var X={root:`_root_15u4d_7`,card:`_card_15u4d_17`,ribbon:`_ribbon_15u4d_30`,titleGroup:`_titleGroup_15u4d_41`,title:`_title_15u4d_41`,path:`_path_15u4d_54`,ribbonClose:`_ribbonClose_15u4d_61`,ribbonCloseIcon:`_ribbonCloseIcon_15u4d_90`,body:`_body_15u4d_96`,description:`_description_15u4d_105`,inputHints:`_inputHints_15u4d_112`,inputHintsLabel:`_inputHintsLabel_15u4d_122`,inputHintList:`_inputHintList_15u4d_128`,moreHints:`_moreHints_15u4d_135`,inputHintsNote:`_inputHintsNote_15u4d_147`,dropZone:`_dropZone_15u4d_153`,dropZoneActive:`_dropZoneActive_15u4d_175`,dropZoneIcon:`_dropZoneIcon_15u4d_181`,dropZoneText:`_dropZoneText_15u4d_187`,dropZoneOr:`_dropZoneOr_15u4d_200`,browseButton:`_browseButton_15u4d_207`,fileInputHidden:`_fileInputHidden_15u4d_236`,fileError:`_fileError_15u4d_241`,textareaLabel:`_textareaLabel_15u4d_246`,textarea:`_textarea_15u4d_246`,validationError:`_validationError_15u4d_274`,keyboardHint:`_keyboardHint_15u4d_279`,errorBanner:`_errorBanner_15u4d_284`,footer:`_footer_15u4d_295`,footerActions:`_footerActions_15u4d_305`,formatButton:`_formatButton_15u4d_311`,cancelButton:`_cancelButton_15u4d_312`,uploadButton:`_uploadButton_15u4d_313`,spinner:`_spinner_15u4d_380`,spin:`_spin_15u4d_380`,rows:`_rows_15u4d_396`,rowBlock:`_rowBlock_15u4d_402`,row:`_row_15u4d_396`,rowName:`_rowName_15u4d_414`,rowValue:`_rowValue_15u4d_418`,input:`_input_15u4d_112`,inputInvalid:`_inputInvalid_15u4d_435`,rowType:`_rowType_15u4d_440`,entryRemove:`_entryRemove_15u4d_445`,entryIssue:`_entryIssue_15u4d_450`,linkButton:`_linkButton_15u4d_455`,headers:`_headers_15u4d_480`};function uy({uploadPath:e,json:t,headers:n,model:r,onSuccess:i,onError:a}){let[o,s]=k.useState(!1),c=k.useRef(null),l=k.useCallback(()=>{c.current?.abort(),c.current=null,s(!1)},[]);return{isUploading:o,upload:k.useCallback(async()=>{c.current?.abort();let o=new AbortController;c.current=o,s(!0);let l=Object.entries(n??{}),u=Object.entries(r??{}),d=t.trim()!==``;try{let n=``;if(d){let r=await fetch(e,{method:`POST`,headers:{"Content-Type":`application/json`},body:t,signal:o.signal});if(n=await r.text(),!r.ok){s(!1),a(`HTTP ${r.status} — ${n}`);return}}let r=[[`header`,l,`mock headers`],[`model`,u,`mock model variables`]];for(let[t,i,c]of r){if(i.length===0)continue;let r=await fetch(`${e}?namespace=${t}`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(Object.fromEntries(i)),signal:o.signal});if(n=await r.text(),!r.ok){s(!1),a(`HTTP ${r.status} — ${n} (${c})`);return}}s(!1),i(n)}catch(e){if(e.name===`AbortError`){s(!1);return}s(!1),a(e.message??`Network error`)}},[e,t,n,r,i,a]),cancel:l}}function dy(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(r.result),r.onerror=()=>n(Error(`Could not read file "${e.name}"`)),r.readAsText(e,`utf-8`)})}function fy(e){let t=e.name.toLowerCase().endsWith(`.json`),n=e.type===`application/json`||e.type===`text/plain`;return!t&&!n?`"${e.name}" does not appear to be a JSON file. Only .json files are accepted.`:null}var py=0;function my(e){let t=new Map,n=new Set;for(let r of e){let e=r.name.trim();if(e===``){r.value.trim()!==``&&t.set(r.key,`A header value needs a name`);continue}let i=e.toLowerCase();n.has(i)?t.set(r.key,`Duplicate header name '${e}'`):n.add(i)}return t}var hy=0,gy=/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/;function _y(e){switch(e.type){case`number`:return gy.test(e.value.trim())?{value:Number(e.value.trim())}:{issue:`The value is not a number`};case`boolean`:return{value:e.value===`true`};case`json`:try{let t=JSON.parse(e.value);return t===null?{issue:`A JSON value cannot be null`}:{value:t}}catch{return{issue:`The value is not valid JSON`}}default:return{value:e.value}}}function e2(e){let t=new Map,n=new Set;for(let r of e){let e=r.name.trim();if(e===``)r.type!==`boolean`&&r.value.trim()!==``&&t.set(r.key,`A model variable needs a name`);else if(e.startsWith(`.`)||e.endsWith(`.`)||e.includes(`..`))t.set(r.key,`Empty path segment in '${e}'`);else if(n.has(e))t.set(r.key,`Duplicate model variable '${e}'`);else{n.add(e);let i=_y(r).issue;i&&t.set(r.key,i)}}return t}var t2=(navigator.userAgentData?.platform??navigator.platform).toLowerCase().includes(`mac`);function n2({uploadPath:e,onSuccess:t,onClose:n,onError:r,title:i=`⬆️ Upload Mock Data`,description:a,inputPathHints:o=[],inputHeaderHints:s=[],submitLabel:c=`Upload`}){let[l,u]=k.useState(``),[d,f]=k.useState([]),[p,m]=k.useState([]),[h,g]=k.useState(null),[_,v]=k.useState(null),[y,b]=k.useState(!1),x=k.useRef(null),S=k.useRef(null),C=de(l).isJSON,w=l.trim()!==``,T=k.useMemo(()=>my(d),[d]),E=k.useMemo(()=>{let e={};for(let t of d){let n=t.name.trim();n!==``&&!T.has(t.key)&&(e[n]=t.value)}return e},[d,T]),ee=Object.keys(E).length,D=k.useMemo(()=>e2(p),[p]),O=k.useMemo(()=>{let e={};for(let t of p){let n=t.name.trim();n!==``&&!D.has(t.key)&&(e[n]=_y(t).value)}return e},[p,D]),te=Object.keys(O).length,ne=(w?C:ee+te>0)&&T.size===0&&D.size===0,{isUploading:A,upload:j,cancel:M}=uy({uploadPath:e,json:l,headers:E,model:O,onSuccess:n=>t(n,e),onError:e=>{g(e),r(e)}}),N=k.useCallback(()=>{M(),n(e)},[M,n,e]),re=k.useRef(A);k.useEffect(()=>{re.current=A},[A]),k.useEffect(()=>{x.current?.focus();let e=e=>{e.key===`Escape`&&(e.preventDefault(),re.current||N())};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[N]);let ie=k.useCallback(()=>{g(null),j()},[j]),ae=k.useCallback(e=>{e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),ne&&!A&&ie())},[ne,A,ie]),F=k.useCallback(()=>f(e=>[...e,(py+=1,{key:`h${py}`,name:``,value:``})]),[]),I=k.useCallback((e,t)=>{f(n=>n.map(n=>n.key===e?{...n,...t}:n))},[]),oe=k.useCallback(e=>{f(t=>t.filter(t=>t.key!==e))},[]),R=k.useCallback(()=>m(e=>[...e,(hy+=1,{key:`m${hy}`,name:``,type:`text`,value:``})]),[]),se=k.useCallback((e,t)=>{m(n=>n.map(n=>{if(n.key!==e)return n;let r={...n,...t};return r.type===`boolean`&&r.value!==`true`&&r.value!==`false`&&(r.value=`true`),r}))},[]),z=k.useCallback(e=>{m(t=>t.filter(t=>t.key!==e))},[]),B=k.useCallback(()=>{C&&u(P(l))},[C,l]),ce=k.useCallback(async e=>{v(null),g(null);let t=fy(e);if(t)v(t);else try{let t=await dy(e);if(!de(t).isJSON){v(`"${e.name}" contains invalid JSON.`);return}u(P(t)),x.current?.focus()}catch(e){v(e.message)}},[]),le=k.useCallback(e=>{e.preventDefault(),e.stopPropagation(),y||b(!0)},[y]),ue=k.useCallback(e=>{e.preventDefault(),e.stopPropagation(),e.currentTarget!==e.target&&e.currentTarget.contains(e.relatedTarget)||b(!1)},[]),fe=k.useCallback(e=>{e.preventDefault(),e.stopPropagation(),b(!1);let t=e.dataTransfer.files[0];t&&ce(t)},[ce]),V=k.useCallback(e=>{let t=e.target.files?.[0];t&&(ce(t),e.target.value=``)},[ce]),pe=!C&&w;return L.jsx(`div`,{className:X.root,children:L.jsxs(`section`,{className:X.card,"aria-label":i,children:[L.jsxs(`header`,{className:X.ribbon,children:[L.jsxs(`div`,{className:X.titleGroup,children:[L.jsx(`span`,{className:X.title,children:i}),L.jsx(`span`,{className:X.path,children:e})]}),L.jsx(`button`,{className:X.ribbonClose,onClick:N,"aria-label":`Close upload panel`,title:`Close (Esc)`,disabled:A,children:L.jsx(ay,{className:X.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),L.jsxs(`div`,{className:X.body,children:[a&&L.jsx(`p`,{className:X.description,children:a}),o.length>0&&L.jsxs(`div`,{className:X.inputHints,"aria-label":`Referenced graph input paths`,children:[L.jsx(`span`,{className:X.inputHintsLabel,children:`Referenced input paths`}),L.jsxs(`div`,{className:X.inputHintList,children:[o.slice(0,6).map(e=>L.jsx(`code`,{children:e},e)),o.length>6&&L.jsxs(`span`,{className:X.moreHints,children:[`+`,o.length-6,` more`]})]}),L.jsx(`span`,{className:X.inputHintsNote,children:`Hints are derived from graph references.`})]}),s.length>0&&L.jsxs(`div`,{className:X.inputHints,"aria-label":`Referenced input headers`,children:[L.jsx(`span`,{className:X.inputHintsLabel,children:`Referenced input headers`}),L.jsxs(`div`,{className:X.inputHintList,children:[s.slice(0,6).map(e=>L.jsx(`code`,{children:e===`*`?`input.header (all)`:e},e)),s.length>6&&L.jsxs(`span`,{className:X.moreHints,children:[`+`,s.length-6,` more`]})]}),L.jsx(`span`,{className:X.inputHintsNote,children:`Header names are case-insensitive to the graph.`})]}),L.jsxs(`div`,{className:`${X.dropZone} ${y?X.dropZoneActive:``}`,onDragOver:le,onDragLeave:ue,onDrop:fe,"aria-label":`Drop a JSON file here`,children:[L.jsx(`span`,{className:X.dropZoneIcon,children:`📂`}),L.jsxs(`span`,{className:X.dropZoneText,children:[`Drop a `,L.jsx(`code`,{children:`.json`}),` file here`]}),L.jsx(`span`,{className:X.dropZoneOr,children:`— or —`}),L.jsx(`input`,{ref:S,type:`file`,accept:`.json,application/json`,className:X.fileInputHidden,"aria-hidden":`true`,tabIndex:-1,onChange:V}),L.jsx(`button`,{type:`button`,className:X.browseButton,onClick:()=>S.current?.click(),disabled:A,"aria-label":`Browse for a JSON file`,children:`Browse file…`})]}),_&&L.jsxs(`span`,{className:X.fileError,role:`alert`,children:[`⚠️ `,_]}),L.jsx(`label`,{htmlFor:`mock-upload-textarea`,className:X.textareaLabel,children:`JSON payload (input body)`}),L.jsx(`textarea`,{id:`mock-upload-textarea`,ref:x,className:X.textarea,value:l,onChange:e=>{u(e.target.value),v(null)},onKeyDown:ae,placeholder:`Paste JSON here, or drop / browse a .json file above`,rows:10,spellCheck:!1,"aria-describedby":pe?`mock-upload-validation`:void 0}),pe&&L.jsx(`span`,{id:`mock-upload-validation`,className:X.validationError,role:`status`,children:`⚠️ Invalid JSON — check syntax`}),L.jsx(`span`,{className:X.keyboardHint,children:t2?`⌘+Enter to ${c.toLowerCase()}`:`Ctrl+Enter to ${c.toLowerCase()}`}),L.jsxs(`div`,{className:X.headers,children:[L.jsx(`span`,{className:X.textareaLabel,children:`Input header (optional)`}),L.jsxs(`div`,{className:X.rows,role:`group`,"aria-label":`Mock headers`,children:[d.map(e=>{let t=T.get(e.key);return L.jsxs(`div`,{className:X.rowBlock,children:[L.jsxs(`div`,{className:X.row,children:[L.jsx(`input`,{className:`${X.input} ${X.rowName}${t?` ${X.inputInvalid}`:``}`,type:`text`,value:e.name,onChange:t=>I(e.key,{name:t.target.value}),placeholder:`name`,"aria-label":`Header name`,autoComplete:`off`,spellCheck:!1,disabled:A}),L.jsx(`input`,{className:`${X.input} ${X.rowValue}`,type:`text`,value:e.value,onChange:t=>I(e.key,{value:t.target.value}),placeholder:`value`,"aria-label":`Value of header ${e.name||`(unnamed)`}`,autoComplete:`off`,disabled:A}),L.jsx(`button`,{type:`button`,className:X.entryRemove,onClick:()=>oe(e.key),disabled:A,"aria-label":`Remove header ${e.name||`(unnamed)`}`,title:`Remove header`,children:`×`})]}),t&&L.jsxs(`span`,{className:X.entryIssue,role:`alert`,children:[`⚠️ `,t]})]},e.key)}),L.jsx(`button`,{type:`button`,className:X.linkButton,onClick:F,disabled:A,children:`+ Add header`})]}),L.jsx(`span`,{className:X.inputHintsNote,children:`The headers become the instance's input.header as a request delivers them: the names in lower case, and the correlation-ID header (X-Correlation-Id by default) sets model.cid - without one, the header carries the instance's model.cid.`})]}),L.jsxs(`div`,{className:X.headers,children:[L.jsx(`span`,{className:X.textareaLabel,children:`Model variables (optional)`}),L.jsxs(`div`,{className:X.rows,role:`group`,"aria-label":`Mock model variables`,children:[p.map(e=>{let t=D.get(e.key),n=e.name||`(unnamed)`;return L.jsxs(`div`,{className:X.rowBlock,children:[L.jsxs(`div`,{className:X.row,children:[L.jsx(`input`,{className:`${X.input} ${X.rowName}${t?` ${X.inputInvalid}`:``}`,type:`text`,value:e.name,onChange:t=>se(e.key,{name:t.target.value}),placeholder:`name`,"aria-label":`Model variable name`,autoComplete:`off`,spellCheck:!1,disabled:A}),L.jsxs(`select`,{className:`${X.input} ${X.rowType}`,value:e.type,onChange:t=>se(e.key,{type:t.target.value}),"aria-label":`Type of model variable ${n}`,disabled:A,children:[L.jsx(`option`,{value:`text`,children:`text`}),L.jsx(`option`,{value:`number`,children:`number`}),L.jsx(`option`,{value:`boolean`,children:`boolean`}),L.jsx(`option`,{value:`json`,children:`JSON`})]}),e.type===`boolean`?L.jsxs(`select`,{className:`${X.input} ${X.rowValue}`,value:e.value,onChange:t=>se(e.key,{value:t.target.value}),"aria-label":`Value of model variable ${n}`,disabled:A,children:[L.jsx(`option`,{value:`true`,children:`true`}),L.jsx(`option`,{value:`false`,children:`false`})]}):L.jsx(`input`,{className:`${X.input} ${X.rowValue}`,type:`text`,value:e.value,onChange:t=>se(e.key,{value:t.target.value}),placeholder:e.type===`json`?`{"a": 1} or [1, 2]`:`value`,"aria-label":`Value of model variable ${n}`,autoComplete:`off`,spellCheck:!1,disabled:A}),L.jsx(`button`,{type:`button`,className:X.entryRemove,onClick:()=>z(e.key),disabled:A,"aria-label":`Remove model variable ${n}`,title:`Remove model variable`,children:`×`})]}),t&&L.jsxs(`span`,{className:X.entryIssue,role:`alert`,children:[`⚠️ `,t]})]},e.key)}),L.jsx(`button`,{type:`button`,className:X.linkButton,onClick:R,disabled:A,children:`+ Add model variable`})]}),L.jsxs(`span`,{className:X.inputHintsNote,children:[`Each variable is set as model.`,`{name}`,` after the input header, and the other model variables stay - the state a request's edge would set, which a dry run mocks here. A dotted or indexed name (limits.daily, items[0]) sets a nested value.`]})]}),h&&L.jsxs(`div`,{className:X.errorBanner,role:`alert`,children:[`❌ Upload failed: `,h]})]}),L.jsxs(`footer`,{className:X.footer,children:[L.jsx(`button`,{className:X.formatButton,onClick:B,disabled:!C||A,title:`Format JSON`,"aria-label":`Format JSON`,children:`Format`}),L.jsxs(`div`,{className:X.footerActions,children:[L.jsx(`button`,{className:X.cancelButton,onClick:N,disabled:A,children:`Cancel`}),L.jsx(`button`,{className:X.uploadButton,onClick:ie,disabled:!ne||A,"aria-busy":A,children:A?L.jsxs(L.Fragment,{children:[L.jsx(`span`,{className:X.spinner,"aria-hidden":`true`}),` Uploading…`]}):c===`Upload`?`Upload ▶`:c})]})]})]})})}var Z={root:`_root_1bwu3_7`,card:`_card_1bwu3_17`,ribbon:`_ribbon_1bwu3_30`,titleGroup:`_titleGroup_1bwu3_41`,title:`_title_1bwu3_41`,subtitle:`_subtitle_1bwu3_54`,ribbonClose:`_ribbonClose_1bwu3_61`,ribbonCloseIcon:`_ribbonCloseIcon_1bwu3_90`,body:`_body_1bwu3_96`,description:`_description_1bwu3_105`,empty:`_empty_1bwu3_106`,hint:`_hint_1bwu3_115`,sectionTitle:`_sectionTitle_1bwu3_123`,dropZone:`_dropZone_1bwu3_133`,dropZoneActive:`_dropZoneActive_1bwu3_153`,dropZoneIcon:`_dropZoneIcon_1bwu3_159`,dropZoneText:`_dropZoneText_1bwu3_165`,dropZoneOr:`_dropZoneOr_1bwu3_178`,browseButton:`_browseButton_1bwu3_184`,fileInputHidden:`_fileInputHidden_1bwu3_212`,addRow:`_addRow_1bwu3_216`,fileErrors:`_fileErrors_1bwu3_223`,entryList:`_entryList_1bwu3_235`,entry:`_entry_1bwu3_235`,entryFlagged:`_entryFlagged_1bwu3_255`,entryMain:`_entryMain_1bwu3_260`,entryId:`_entryId_1bwu3_267`,entryCounts:`_entryCounts_1bwu3_274`,entryIssue:`_entryIssue_1bwu3_280`,entryRemove:`_entryRemove_1bwu3_285`,entryAction:`_entryAction_1bwu3_286`,manifestList:`_manifestList_1bwu3_323`,manifestRow:`_manifestRow_1bwu3_330`,manifestKey:`_manifestKey_1bwu3_337`,manifestValue:`_manifestValue_1bwu3_343`,fieldLabel:`_fieldLabel_1bwu3_349`,inputRow:`_inputRow_1bwu3_355`,input:`_input_1bwu3_355`,inputInvalid:`_inputInvalid_1bwu3_383`,extension:`_extension_1bwu3_387`,hintError:`_hintError_1bwu3_400`,rows:`_rows_1bwu3_404`,rowBlock:`_rowBlock_1bwu3_410`,row:`_row_1bwu3_404`,rowName:`_rowName_1bwu3_422`,rowValue:`_rowValue_1bwu3_426`,linkButton:`_linkButton_1bwu3_430`,errorBanner:`_errorBanner_1bwu3_455`,footer:`_footer_1bwu3_466`,footerNote:`_footerNote_1bwu3_478`,footerActions:`_footerActions_1bwu3_485`,secondaryButton:`_secondaryButton_1bwu3_492`,primaryButton:`_primaryButton_1bwu3_493`,spinner:`_spinner_1bwu3_543`,spin:`_spin_1bwu3_543`,warning:`_warning_1bwu3_559`,resultCard:`_resultCard_1bwu3_568`,kv:`_kv_1bwu3_575`,kvKey:`_kvKey_1bwu3_583`,mono:`_mono_1bwu3_587`,sectionHeader:`_sectionHeader_1bwu3_593`,table:`_table_1bwu3_600`,statusDeployed:`_statusDeployed_1bwu3_614`,statusRefused:`_statusRefused_1bwu3_618`,confirmRow:`_confirmRow_1bwu3_622`,confirmText:`_confirmText_1bwu3_630`,confirmList:`_confirmList_1bwu3_634`},r2=`/api/graph-set/pack`,i2=`/api/graph-set/unpack`,a2=`/api/graph-set/deploy`,o2=`/api/graph-set/deployed`,s2=`/api/graph-set/sync`;function c2(e){return`/api/graph-set/undeploy/${encodeURIComponent(e)}`}var l2=`X-Graph-Set-SHA256`,u2=`graph.hot.deploy`,d2=`.pack`,f2=`.json`,p2=`graph_id`,m2=new Set([`format`,`format_version`]),h2=[`version`,`description`];function g2(e){let t=e.trim();return t.toLowerCase().endsWith(f2)?t.slice(0,t.length-5):``}function _2(e){return e.name.toLowerCase().endsWith(d2)}function e4(e){return`${e}${d2}`}function t4(e){let t=new Map,n=new Map;for(let t of e)n.set(t.id,(n.get(t.id)??0)+1);for(let r of e)ep(r.id)?r.name!==null&&r.name!==r.id?t.set(r.key,`The root node's name "${r.name}" differs from the graph id.`):(n.get(r.id)??0)>1&&t.set(r.key,`Duplicate graph id "${r.id}" - remove one.`):t.set(r.key,`The graph id uses ${_f}; name the file <graph-id>.json.`);return t}function n4(e,t){let n=new Map,r=new Map;for(let t of e){let e=t.name.trim();e!==``&&r.set(e,(r.get(e)??0)+1)}for(let i of e){let e=i.name.trim(),a=i.value.trim();(e!==``||a!==``)&&(e===``?n.set(i.key,`A value needs a field name.`):e===`set`?n.set(i.key,`"set" is written from the set name.`):m2.has(e)?n.set(i.key,`"${e}" is written by the packager.`):(r.get(e)??0)>1?n.set(i.key,`Duplicate field "${e}".`):e===`graph_id`&&a!==``&&!t.has(a)&&n.set(i.key,`"${a}" is not a graph of the set.`))}return n}function r4(e,t,n){let r={set:e.trim()};for(let e of t){let t=e.name.trim(),n=e.value.trim();t!==``&&n!==``&&(r[t]=n)}let i={};for(let e of n)i[e.id]=e.model;return{manifest:r,graphs:i}}function i4(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function a4(e){if(!i4(e)||!i4(e.manifest)||!i4(e.graphs))throw Error(`The answer is not a graph set: expected 'manifest' and 'graphs'.`);let t={};for(let[n,r]of Object.entries(e.manifest)){if(typeof r!=`string`)throw Error(`Manifest field '${n}' is not text.`);t[n]=r}let n=[];for(let[t,r]of Object.entries(e.graphs)){let e=ap(r);if(!e.ok)throw Error(`Graph '${t}': ${e.error}`);n.push({id:t,model:e.model,name:e.name,nodeCount:e.nodeCount,connectionCount:e.connectionCount})}return{manifest:t,graphs:n}}function o4(e){return typeof e==`string`?e:e==null?``:String(e)}function s4(e){return Array.isArray(e)?e.map(o4):[]}function c4(e,t){return Array.isArray(e)?e.filter(i4).map(e=>{let n={};for(let r of t)e[r]!=null&&(n[r]=o4(e[r]));return n}):[]}function l4(e){if(!i4(e)||typeof e.set!=`string`||typeof e.sha256!=`string`)throw Error(`The answer is not a deployment: expected 'set' and 'sha256'.`);let t=i4(e.advisory)?e.advisory:{},n=i4(e.replaced)?{version:o4(e.replaced.version),sha256:o4(e.replaced.sha256)}:null;return{set:e.set,version:o4(e.version),sha256:e.sha256,graphs:s4(e.graphs),deployedAt:o4(e.deployed_at),changed:e.changed!==!1,replaced:n,routes:c4(t.routes,[`graph`,`route`,`status`,`server`]),extensions:c4(t.extensions,[`graph`,`target`,`status`])}}function u4(e){if(!i4(e)||!Array.isArray(e.sets))throw Error(`The answer is not a list of deployed sets: expected 'sets'.`);let t=e.sets.filter(i4).map(e=>({set:o4(e.set),version:o4(e.version),sha256:o4(e.sha256),deployedAt:o4(e.deployed_at),graphs:s4(e.graphs),status:o4(e.status)})),n=typeof e.store==`string`&&e.store!==``?e.store:null;return{location:o4(e.location),store:n,sets:t}}function d4(e){if(!i4(e)||!Array.isArray(e.loaded)||!Array.isArray(e.removed))throw Error(`The answer is not a sync result: expected 'loaded' and 'removed'.`);let t=i4(e.refused)?Object.entries(e.refused).map(([e,t])=>({set:e,reason:o4(t)})):[];return{store:o4(e.store),loaded:s4(e.loaded),replaced:s4(e.replaced),removed:s4(e.removed),refused:t}}function f4(e){return e.status.startsWith(`deployed on this instance only`)}var p4=`hot deployment is off on this engine`;function m4(e,t){return e===404&&!/\bis not deployed\b/.test(t)?`not-served`:e===503&&t.includes(p4)?`off`:`refused`}function h4(e){let t=e.indexOf(p4);if(t<0)return null;let n=e.indexOf(` - `,t+36),r=n<0?``:e.slice(n+3).trim();return r===``?null:r}async function g4(e){let t=await crypto.subtle.digest(`SHA-256`,e);return Array.from(new Uint8Array(t),e=>e.toString(16).padStart(2,`0`)).join(``)}function _4(e){return e.length>12?`${e.slice(0,12)}…`:e}var e3=`📦 Graph set packaging`,t3=`🚀 Deploy to this engine`;function n3(e,t){return`${e} ${t}${e===1?``:`s`}`}function r3(e){return e.length===0?`—`:e.join(`, `)}function i3({controller:e,supportsFolderPicker:t}){let{mode:n,busy:r,close:i,leaveInspect:a,entries:o,entryIssues:s,addFiles:c,fileErrors:l,canAddCurrentGraph:u,addCurrentGraph:d,removeEntry:f,clearEntries:p,setName:m,setSetName:h,setNameError:g,rows:_,rowIssues:v,updateRow:y,addRow:b,removeRow:x,canPack:S,pack:C,isPacking:w,packError:T,inspected:E,isReading:ee,importInspectedGraph:D,editInspectedSet:O,openDeploy:te,leaveDeploy:ne,deployed:A,isListing:j,listError:M,hotDeployOff:N,offReason:P,refreshDeployed:re,expectedDigest:ie,setExpectedDigest:ae,deployInspected:F,packAndDeploy:I,canPackAndDeploy:oe,isDeploying:R,deployError:se,lastDeployment:z,lastDigest:B,pendingUndeploy:ce,requestUndeploy:le,cancelUndeploy:ue,confirmUndeploy:de,isUndeploying:fe,pendingSync:V,requestSync:pe,cancelSync:me,confirmSync:H,isSyncing:he,lastSync:ge}=e,[_e,et]=k.useState(!1),[tt,nt]=k.useState(!1),rt=k.useRef(null),it=k.useRef(null),at=k.useId(),U=k.useId(),ot=k.useId(),st=k.useRef(()=>void 0);st.current=()=>{r||(n===`inspect`?a():n===`deploy`?ne():i())},k.useEffect(()=>{let e=e=>{e.key===`Escape`&&(e.preventDefault(),st.current())};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[]),k.useEffect(()=>{n===`assemble`&&rt.current?.focus()},[n]);let ct=k.useCallback(e=>{e.preventDefault(),e.stopPropagation(),_e||et(!0)},[_e]),lt=k.useCallback(e=>{e.preventDefault(),e.stopPropagation(),e.currentTarget!==e.target&&e.currentTarget.contains(e.relatedTarget)||et(!1)},[]),ut=k.useCallback(e=>{e.preventDefault(),e.stopPropagation(),et(!1),r||c(e.dataTransfer.files)},[r,c]),dt=k.useCallback(e=>{let t=e.target.files;t&&t.length>0&&c(t),e.target.value=``},[c]),ft=m.trim(),pt=tt&&g!==null,mt=e4(ft||`set-name`),ht=L.jsxs(`div`,{className:`${Z.dropZone} ${_e?Z.dropZoneActive:``}`,onDragOver:ct,onDragLeave:lt,onDrop:ut,"aria-label":`Drop graph files or a graph set here`,children:[L.jsx(`span`,{className:Z.dropZoneIcon,children:`📂`}),L.jsx(`span`,{className:Z.dropZoneText,children:n===`deploy`?L.jsxs(L.Fragment,{children:[`Drop a `,L.jsx(`code`,{children:d2}),` here to deploy it to this engine`]}):L.jsxs(L.Fragment,{children:[`Drop `,L.jsx(`code`,{children:`.json`}),` graph files here, or a `,L.jsx(`code`,{children:d2}),` to inspect`]})}),L.jsx(`span`,{className:Z.dropZoneOr,children:`— or —`}),L.jsx(`input`,{ref:it,type:`file`,multiple:!0,accept:`.json,${d2},application/json,application/octet-stream`,className:Z.fileInputHidden,"aria-hidden":`true`,tabIndex:-1,onChange:dt}),L.jsx(`button`,{type:`button`,className:Z.browseButton,onClick:()=>it.current?.click(),disabled:r,"aria-label":`Browse for graph files`,children:`Browse files…`})]});if(n===`inspect`&&E){let{fileName:e,set:t}=E,n=Object.entries(t.manifest);return L.jsx(`div`,{className:Z.root,children:L.jsxs(`section`,{className:Z.card,"aria-label":`📦 Graph set`,children:[L.jsxs(`header`,{className:Z.ribbon,children:[L.jsxs(`div`,{className:Z.titleGroup,children:[L.jsx(`span`,{className:Z.title,children:`📦 Graph set`}),L.jsx(`span`,{className:Z.subtitle,children:e})]}),L.jsx(`button`,{type:`button`,className:Z.ribbonClose,onClick:i,"aria-label":`Close graph-set panel`,title:`Close`,disabled:r,children:L.jsx(ay,{className:Z.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),L.jsxs(`div`,{className:Z.body,children:[L.jsx(`p`,{className:Z.description,children:`What the engine read from the file: its manifest and its graphs. Import a graph as the session's draft to review it, or edit the whole set and pack it again.`}),L.jsx(`h3`,{className:Z.sectionTitle,children:`Manifest`}),L.jsx(`dl`,{className:Z.manifestList,"aria-label":`Manifest`,children:n.map(([e,t])=>L.jsxs(`div`,{className:Z.manifestRow,children:[L.jsx(`dt`,{className:Z.manifestKey,children:e}),L.jsx(`dd`,{className:Z.manifestValue,children:t})]},e))}),L.jsxs(`h3`,{className:Z.sectionTitle,children:[`Graphs (`,t.graphs.length,`)`]}),L.jsx(`ul`,{className:Z.entryList,"aria-label":`Graphs in the set`,children:t.graphs.map(e=>L.jsxs(`li`,{className:Z.entry,children:[L.jsxs(`div`,{className:Z.entryMain,children:[L.jsx(`code`,{className:Z.entryId,children:e.id}),L.jsxs(`span`,{className:Z.entryCounts,children:[n3(e.nodeCount,`node`),` · `,n3(e.connectionCount,`connection`)]})]}),L.jsx(`button`,{type:`button`,className:Z.entryAction,onClick:()=>{D(e.id)},title:`Replace the session's draft with this graph (the UI asks first when a graph is loaded)`,children:`Import as draft`})]},e.id))}),ht,l.length>0&&L.jsx(`ul`,{className:Z.fileErrors,role:`alert`,children:l.map(e=>L.jsxs(`li`,{children:[`⚠️ `,e]},e))})]}),L.jsxs(`footer`,{className:Z.footer,children:[L.jsx(`button`,{type:`button`,className:Z.secondaryButton,onClick:a,disabled:r,children:`Back`}),L.jsxs(`div`,{className:Z.footerActions,children:[L.jsx(`button`,{type:`button`,className:Z.secondaryButton,onClick:()=>{F()},disabled:r,title:`Deploys this package to this engine (hot deployment, when the engine has it on)`,children:`Deploy to this engine`}),L.jsx(`button`,{type:`button`,className:Z.primaryButton,onClick:O,disabled:r,title:`Loads this set's graphs and manifest into the editor, replacing its list`,children:`Edit as new set`})]})]})]})})}if(n===`deploy`){let e=A?.sets??[],t=A?.store??null,n=e.filter(e=>!f4(e)),a=e.filter(f4);return L.jsx(`div`,{className:Z.root,children:L.jsxs(`section`,{className:Z.card,"aria-label":t3,children:[L.jsxs(`header`,{className:Z.ribbon,children:[L.jsxs(`div`,{className:Z.titleGroup,children:[L.jsx(`span`,{className:Z.title,children:t3}),L.jsx(`span`,{className:Z.subtitle,children:t??A?.location??`hot deployment`})]}),L.jsx(`button`,{type:`button`,className:Z.ribbonClose,onClick:i,"aria-label":`Close graph-set panel`,title:`Close`,disabled:r,children:L.jsx(ay,{className:Z.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),L.jsxs(`div`,{className:Z.body,children:[L.jsx(`p`,{className:Z.description,children:`A certified graph set goes live on this engine without a restart: the set is named after its main graph, every graph passes the deployment gate, and the set registers all or none. Its subgraphs stay private.`}),N?L.jsx(`div`,{className:Z.warning,role:`status`,children:P?L.jsxs(L.Fragment,{children:[`Hot deployment is off on this engine for this run. `,L.jsx(`code`,{children:u2}),` is on, and the engine turned hot deployment off at startup: `,P,`. Its log says the same.`]}):L.jsxs(L.Fragment,{children:[`Hot deployment is off on this engine. Turn on `,L.jsx(`code`,{children:u2}),`, the one switch for deploy and undeploy, then open this view again.`]})}):L.jsxs(L.Fragment,{children:[ht,L.jsx(`div`,{className:Z.addRow,children:L.jsx(`button`,{type:`button`,className:Z.secondaryButton,onClick:()=>{I()},disabled:!oe,"aria-busy":w||R,title:oe?`Packs the assembled set on the engine and deploys ${mt} in one step`:`Assemble and name a set in the editor first`,children:w?`Packing…`:R?`Deploying…`:`Pack and deploy ${mt}`})}),L.jsx(`label`,{className:Z.fieldLabel,htmlFor:ot,children:`Expected SHA-256 (optional)`}),L.jsx(`input`,{id:ot,className:`${Z.input} ${Z.mono}`,type:`text`,value:ie,onChange:e=>ae(e.target.value),placeholder:`the digest the ledger holds for this package`,autoComplete:`off`,spellCheck:!1,disabled:r}),L.jsxs(`p`,{className:Z.hint,children:[`Pasted from the field's ledger, it is sent as `,L.jsx(`code`,{children:`X-Graph-Set-SHA256`}),` and the engine refuses other bytes. The digest of the package sent is shown below either way, to record it.`]})]}),l.length>0&&L.jsx(`ul`,{className:Z.fileErrors,role:`alert`,children:l.map(e=>L.jsxs(`li`,{children:[`⚠️ `,e]},e))}),se&&L.jsxs(`div`,{className:Z.errorBanner,role:`alert`,children:[`❌ `,se,B&&L.jsxs(`div`,{className:Z.mono,children:[`SHA-256 of the package sent: `,B]})]}),z&&L.jsxs(`div`,{className:Z.resultCard,role:`status`,"aria-label":`Last deployment`,children:[L.jsxs(`div`,{className:Z.kv,children:[L.jsx(`span`,{className:Z.kvKey,children:`set`}),L.jsx(`code`,{children:z.set}),L.jsx(`span`,{className:Z.kvKey,children:`version`}),L.jsx(`span`,{children:z.version||`—`}),L.jsx(`span`,{className:Z.kvKey,children:`SHA-256`}),L.jsx(`span`,{className:Z.mono,children:z.sha256}),L.jsx(`span`,{className:Z.kvKey,children:`graphs`}),L.jsx(`span`,{children:z.graphs.join(`, `)}),L.jsx(`span`,{className:Z.kvKey,children:`outcome`}),L.jsx(`span`,{children:z.changed?z.replaced?`replaced version ${z.replaced.version||`(none)`} (${_4(z.replaced.sha256)})`:`deployed`:`already deployed with these bytes - nothing changed`})]}),(z.routes.length>0||z.extensions.length>0)&&L.jsxs(L.Fragment,{children:[L.jsx(`h3`,{className:Z.sectionTitle,children:`Advisory`}),L.jsxs(`ul`,{className:Z.entryList,"aria-label":`Advisory`,children:[z.routes.map(e=>L.jsx(`li`,{className:Z.entry,children:L.jsxs(`div`,{className:Z.entryMain,children:[L.jsx(`code`,{className:Z.entryId,children:e.route}),L.jsxs(`span`,{className:Z.entryCounts,children:[`task route in `,e.graph,` · `,e.status,e.server?` via ${e.server}`:``]})]})},`route:${e.graph}:${e.route}`)),z.extensions.map(e=>L.jsx(`li`,{className:Z.entry,children:L.jsxs(`div`,{className:Z.entryMain,children:[L.jsx(`code`,{className:Z.entryId,children:e.target}),L.jsxs(`span`,{className:Z.entryCounts,children:[`extension target outside the set, from `,e.graph,` · `,e.status]})]})},`ext:${e.graph}:${e.target}`))]})]})]}),ge&&L.jsxs(`div`,{className:Z.resultCard,role:`status`,"aria-label":`Last sync`,children:[L.jsxs(`div`,{className:Z.kv,children:[L.jsx(`span`,{className:Z.kvKey,children:`synced with`}),L.jsx(`code`,{children:ge.store}),L.jsx(`span`,{className:Z.kvKey,children:`loaded`}),L.jsx(`span`,{children:r3(ge.loaded)}),L.jsx(`span`,{className:Z.kvKey,children:`replaced`}),L.jsx(`span`,{children:r3(ge.replaced)}),L.jsx(`span`,{className:Z.kvKey,children:`removed`}),L.jsx(`span`,{children:r3(ge.removed)}),L.jsx(`span`,{className:Z.kvKey,children:`refused`}),L.jsx(`span`,{children:ge.refused.length===0?`—`:ge.refused.map(e=>`${e.set} - ${e.reason}`).join(`; `)})]}),L.jsx(`p`,{className:Z.hint,children:`What this instance did. The sync is announced to every other instance of the application, and each does the same.`})]}),!N&&L.jsxs(L.Fragment,{children:[L.jsxs(`div`,{className:Z.sectionHeader,children:[L.jsxs(`h3`,{className:Z.sectionTitle,children:[`Deployed sets (`,e.length,`)`]}),L.jsxs(`span`,{className:Z.confirmRow,children:[t&&L.jsx(`button`,{type:`button`,className:Z.linkButton,onClick:pe,disabled:j||r||V,title:`Makes every instance equal to ${t}: each loads what it lacks and removes what the store holds no record of`,children:`Sync…`}),L.jsx(`button`,{type:`button`,className:Z.linkButton,onClick:()=>{re()},disabled:j||r,children:j?`Reading…`:`Refresh`})]})]}),M&&L.jsxs(`div`,{className:Z.errorBanner,role:`alert`,children:[`❌ `,M]}),V&&t&&L.jsxs(`div`,{className:Z.warning,role:`group`,"aria-label":`Sync every instance with the store?`,children:[L.jsxs(`p`,{className:Z.confirmText,children:[`A sync makes every instance of this application equal to `,L.jsx(`code`,{children:t}),`: each instance loads the sets it lacks, and removes every hot-deployed set the store holds no record of.`]}),j?L.jsx(`p`,{className:Z.confirmText,children:`Reading the list…`}):M?L.jsx(`p`,{className:Z.confirmText,children:`The list was not read, so there is nothing to confirm.`}):L.jsxs(L.Fragment,{children:[L.jsx(`p`,{className:Z.confirmText,children:n.length===0?`The store holds no set: a sync removes every hot-deployed set from every instance.`:`The store holds ${n3(n.length,`set`)}, which every instance keeps or loads:`}),n.length>0&&L.jsx(`ul`,{className:Z.confirmList,"aria-label":`Sets the store holds`,children:n.map(e=>L.jsxs(`li`,{children:[L.jsx(`code`,{children:e.set}),` `,e.version||`—`,` · `,_4(e.sha256)]},e.set))}),a.length>0&&L.jsxs(L.Fragment,{children:[L.jsxs(`p`,{className:Z.confirmText,children:[`This instance removes `,n3(a.length,`set`),` the store holds no record of:`]}),L.jsx(`ul`,{className:Z.confirmList,"aria-label":`Sets this instance removes`,children:a.map(e=>L.jsxs(`li`,{children:[L.jsx(`code`,{children:e.set}),` `,e.version||`—`,` · `,n3(e.graphs.length,`graph`)]},e.set))})]})]}),L.jsxs(`span`,{className:Z.confirmRow,children:[L.jsx(`button`,{type:`button`,className:Z.entryAction,onClick:()=>{H()},disabled:he||j||M!==null,children:he?`Syncing…`:`Yes, sync`}),L.jsx(`button`,{type:`button`,className:Z.linkButton,onClick:me,disabled:he,children:`Keep as it is`})]})]}),e.length===0?L.jsx(`p`,{className:Z.empty,children:t?`The store holds no set, and this instance runs none.`:`No set is deployed in the hot folder of this engine.`}):L.jsxs(`table`,{className:Z.table,"aria-label":`Deployed sets`,children:[L.jsx(`thead`,{children:L.jsxs(`tr`,{children:[L.jsx(`th`,{children:`Set`}),L.jsx(`th`,{children:`Version`}),L.jsx(`th`,{children:`SHA-256`}),L.jsx(`th`,{children:`Graphs`}),L.jsx(`th`,{children:`Status`}),L.jsx(`th`,{})]})}),L.jsx(`tbody`,{children:e.map(e=>L.jsxs(`tr`,{children:[L.jsx(`td`,{children:L.jsx(`code`,{children:e.set})}),L.jsx(`td`,{children:e.version||`—`}),L.jsx(`td`,{className:Z.mono,title:e.sha256,children:_4(e.sha256)}),L.jsx(`td`,{title:e.graphs.join(`, `),children:e.graphs.length}),L.jsx(`td`,{className:e.status===`deployed`?Z.statusDeployed:Z.statusRefused,title:e.deployedAt,children:e.status}),L.jsx(`td`,{children:ce===e.set?L.jsxs(`span`,{className:Z.confirmRow,role:`group`,"aria-label":`Undeploy ${e.set}?`,children:[L.jsxs(`span`,{children:[`Undeploy `,n3(e.graphs.length,`graph`),`?`]}),L.jsx(`button`,{type:`button`,className:Z.entryAction,onClick:()=>{de()},disabled:fe,children:fe?`Undeploying…`:`Yes, undeploy`}),L.jsx(`button`,{type:`button`,className:Z.linkButton,onClick:ue,disabled:fe,children:`Keep`})]}):f4(e)?L.jsx(`span`,{className:Z.entryCounts,children:`a sync removes it`}):L.jsx(`button`,{type:`button`,className:Z.entryAction,onClick:()=>le(e.set),disabled:r,title:t?`Removes ${e.set} and its ${n3(e.graphs.length,`graph`)} from ${t}, and from every instance`:`Removes ${e.set} and its ${n3(e.graphs.length,`graph`)} from this engine's hot folder`,children:`Undeploy`})})]},e.set))})]})]})]}),L.jsxs(`footer`,{className:Z.footer,children:[L.jsx(`button`,{type:`button`,className:Z.secondaryButton,onClick:ne,disabled:r,children:`Back`}),L.jsx(`div`,{className:Z.footerActions,children:L.jsx(`button`,{type:`button`,className:Z.secondaryButton,onClick:i,disabled:r,children:`Close`})})]})]})})}return L.jsx(`div`,{className:Z.root,children:L.jsxs(`section`,{className:Z.card,"aria-label":e3,children:[L.jsxs(`header`,{className:Z.ribbon,children:[L.jsxs(`div`,{className:Z.titleGroup,children:[L.jsx(`span`,{className:Z.title,children:e3}),L.jsx(`span`,{className:Z.subtitle,children:mt})]}),L.jsx(`button`,{type:`button`,className:Z.ribbonClose,onClick:i,"aria-label":`Close graph-set panel`,title:`Close (Esc)`,disabled:r,children:L.jsx(ay,{className:Z.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),L.jsxs(`div`,{className:Z.body,children:[L.jsxs(`p`,{className:Z.description,children:[`Graph models packed together as one set, `,L.jsx(`code`,{children:mt}),`, checked by the deployment gate as they are packed. A set deploys all or none through `,L.jsx(`code`,{children:`graphs.yaml`}),`; a set of one graph is how one graph is signed.`]}),ht,L.jsxs(`div`,{className:Z.addRow,children:[L.jsx(`button`,{type:`button`,className:Z.secondaryButton,onClick:d,disabled:!u||r,title:u?`Adds the graph in the Graph view, named after its graph id`:`Load a graph first`,children:`Add current graph`}),o.length>0&&L.jsx(`button`,{type:`button`,className:Z.linkButton,onClick:p,disabled:r,children:`Clear list`})]}),l.length>0&&L.jsx(`ul`,{className:Z.fileErrors,role:`alert`,children:l.map(e=>L.jsxs(`li`,{children:[`⚠️ `,e]},e))}),L.jsxs(`h3`,{className:Z.sectionTitle,children:[`Graphs (`,o.length,`)`]}),o.length===0?L.jsxs(`p`,{className:Z.empty,children:[`No graphs yet. Drop `,L.jsx(`code`,{children:`<graph-id>.json`}),` files or add the current graph.`]}):L.jsx(`ul`,{className:Z.entryList,"aria-label":`Graphs in the set`,children:o.map(e=>{let t=s.get(e.key);return L.jsxs(`li`,{className:`${Z.entry}${t?` ${Z.entryFlagged}`:``}`,children:[L.jsxs(`div`,{className:Z.entryMain,children:[L.jsx(`code`,{className:Z.entryId,children:e.id||`(no graph id)`}),L.jsxs(`span`,{className:Z.entryCounts,children:[n3(e.nodeCount,`node`),` · `,n3(e.connectionCount,`connection`),e.label!==`${e.id}.json`&&L.jsxs(L.Fragment,{children:[` · `,e.label]})]}),t&&L.jsxs(`span`,{className:Z.entryIssue,role:`alert`,children:[`⚠️ `,t]})]}),L.jsx(`button`,{type:`button`,className:Z.entryRemove,onClick:()=>f(e.key),disabled:r,"aria-label":`Remove ${e.id||e.label} from the set`,title:`Remove from the set`,children:`×`})]},e.key)})}),L.jsx(`h3`,{className:Z.sectionTitle,children:`Manifest`}),L.jsx(`label`,{className:Z.fieldLabel,htmlFor:at,children:`Set name`}),L.jsxs(`div`,{className:Z.inputRow,children:[L.jsx(`input`,{id:at,ref:rt,className:`${Z.input}${pt?` ${Z.inputInvalid}`:``}`,type:`text`,value:m,onChange:e=>{h(e.target.value),nt(!0)},onBlur:()=>nt(!0),"aria-describedby":U,"aria-invalid":pt,autoComplete:`off`,spellCheck:!1,maxLength:80,disabled:r}),L.jsx(`span`,{className:Z.extension,"aria-hidden":`true`,children:d2})]}),L.jsx(`p`,{id:U,className:`${Z.hint}${pt?` ${Z.hintError}`:``}`,role:pt?`alert`:void 0,children:pt?g:`Required. It names the set and its file, ${mt}.`}),L.jsx(`div`,{className:Z.fieldLabel,children:`Fields`}),L.jsxs(`div`,{className:Z.rows,role:`group`,"aria-label":`Manifest fields`,children:[_.map(e=>{let t=v.get(e.key);return L.jsxs(`div`,{className:Z.rowBlock,children:[L.jsxs(`div`,{className:Z.row,children:[L.jsx(`input`,{className:`${Z.input} ${Z.rowName}${t?` ${Z.inputInvalid}`:``}`,type:`text`,value:e.name,onChange:t=>y(e.key,{name:t.target.value}),placeholder:`field`,"aria-label":`Manifest field name`,autoComplete:`off`,spellCheck:!1,disabled:r}),L.jsx(`input`,{className:`${Z.input} ${Z.rowValue}`,type:`text`,value:e.value,onChange:t=>y(e.key,{value:t.target.value}),placeholder:`value`,"aria-label":`Value of manifest field ${e.name||`(unnamed)`}`,autoComplete:`off`,disabled:r}),L.jsx(`button`,{type:`button`,className:Z.entryRemove,onClick:()=>x(e.key),disabled:r,"aria-label":`Remove manifest field ${e.name||`(unnamed)`}`,title:`Remove field`,children:`×`})]}),t&&L.jsxs(`span`,{className:Z.entryIssue,role:`alert`,children:[`⚠️ `,t]})]},e.key)}),L.jsx(`button`,{type:`button`,className:Z.linkButton,onClick:b,disabled:r,children:`+ Add field`})]}),L.jsxs(`p`,{className:Z.hint,children:[`Optional text fields that travel in the manifest, such as `,L.jsx(`code`,{children:`version`}),` and `,L.jsx(`code`,{children:`description`}),`; a blank value is left out. `,L.jsx(`code`,{children:p2}),` names the set's entry-point graph.`]}),T&&L.jsxs(`div`,{className:Z.errorBanner,role:`alert`,children:[`❌ `,T]})]}),L.jsxs(`footer`,{className:Z.footer,children:[L.jsx(`span`,{className:Z.footerNote,children:t?`The next dialog picks the folder.`:`The browser saves it to its download folder.`}),L.jsxs(`div`,{className:Z.footerActions,children:[L.jsx(`button`,{type:`button`,className:Z.secondaryButton,onClick:i,disabled:r,children:`Cancel`}),L.jsx(`button`,{type:`button`,className:Z.secondaryButton,onClick:te,disabled:r,title:`Deploy a set to this engine without a restart, or see what is deployed`,children:`Deploy…`}),L.jsx(`button`,{type:`button`,className:Z.primaryButton,onClick:()=>{nt(!0),C()},disabled:!S,"aria-busy":w,title:S?`Packs the set on the engine and saves ${mt}`:`Add a graph and name the set first`,children:w?L.jsxs(L.Fragment,{children:[L.jsx(`span`,{className:Z.spinner,"aria-hidden":`true`}),` Packing…`]}):ee?L.jsxs(L.Fragment,{children:[L.jsx(`span`,{className:Z.spinner,"aria-hidden":`true`}),` Reading…`]}):`Pack and download`})]})]})]})})}var Q={root:`_root_7s9c5_8`,card:`_card_7s9c5_18`,ribbon:`_ribbon_7s9c5_31`,titleGroup:`_titleGroup_7s9c5_42`,title:`_title_7s9c5_42`,subtitle:`_subtitle_7s9c5_55`,ribbonClose:`_ribbonClose_7s9c5_62`,ribbonCloseIcon:`_ribbonCloseIcon_7s9c5_91`,tabs:`_tabs_7s9c5_97`,tab:`_tab_7s9c5_97`,tabActive:`_tabActive_7s9c5_131`,tabNode:`_tabNode_7s9c5_138`,dirtyDot:`_dirtyDot_7s9c5_144`,body:`_body_7s9c5_153`,description:`_description_7s9c5_162`,empty:`_empty_7s9c5_163`,hint:`_hint_7s9c5_172`,sectionTitle:`_sectionTitle_7s9c5_173`,issueList:`_issueList_7s9c5_174`,sectionHeader:`_sectionHeader_7s9c5_182`,loading:`_loading_7s9c5_225`,rows:`_rows_7s9c5_235`,rowCard:`_rowCard_7s9c5_241`,rowFlagged:`_rowFlagged_7s9c5_251`,rowLine:`_rowLine_7s9c5_256`,input:`_input_7s9c5_263`,select:`_select_7s9c5_264`,inputInvalid:`_inputInvalid_7s9c5_287`,pathInput:`_pathInput_7s9c5_291`,typeSelect:`_typeSelect_7s9c5_296`,itemSelect:`_itemSelect_7s9c5_301`,descriptionInput:`_descriptionInput_7s9c5_306`,exampleInput:`_exampleInput_7s9c5_311`,requiredLabel:`_requiredLabel_7s9c5_315`,chips:`_chips_7s9c5_331`,chip:`_chip_7s9c5_331`,chipDeclared:`_chipDeclared_7s9c5_353`,chipDiscovered:`_chipDiscovered_7s9c5_358`,chipRun:`_chipRun_7s9c5_362`,chipNew:`_chipNew_7s9c5_367`,chipConstraints:`_chipConstraints_7s9c5_371`,rowIssue:`_rowIssue_7s9c5_378`,removeButton:`_removeButton_7s9c5_383`,linkButton:`_linkButton_7s9c5_412`,errorBanner:`_errorBanner_7s9c5_437`,warningBanner:`_warningBanner_7s9c5_452`,footer:`_footer_7s9c5_462`,footerTools:`_footerTools_7s9c5_473`,footerActions:`_footerActions_7s9c5_480`,secondaryButton:`_secondaryButton_7s9c5_487`,primaryButton:`_primaryButton_7s9c5_488`,spinner:`_spinner_7s9c5_538`,spin:`_spin_7s9c5_538`,spinnerDark:`_spinnerDark_7s9c5_549`};async function a3(e){let t=await e.text();try{let e=JSON.parse(t);if(typeof e.message==`string`)return e.message}catch{}return t||`HTTP ${e.status}`}var o3=[``,`string`,`number`,`integer`,`boolean`,`object`,`array`],s3=[``,`string`,`number`,`integer`,`boolean`],c3=[``,`string`,`number`,`integer`,`boolean`],l3=new Set([`type`,`properties`,`required`,`items`,`description`,`example`]),u3={input:`root`,output:`end`},d3=`schema`;function f3(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function p3(e,t){if(!f3(e)||!Array.isArray(e.paths))throw Error(`The contract view has no '${t}' part.`);let n=[];for(let t of e.paths){if(!f3(t)||typeof t.path!=`string`)continue;let e=t.origin===`declared`||t.origin===`both`?t.origin:`discovered`;n.push({path:t.path,type:typeof t.type==`string`?t.type:void 0,origin:e,required:t.required===!0,usedBy:Array.isArray(t.usedBy)?t.usedBy.filter(e=>typeof e==`string`):[]})}return{declared:e.declared===!0,schema:f3(e.schema)?e.schema:void 0,paths:n}}function m3(e){if(!f3(e)||typeof e.graph!=`string`||!f3(e.input)||!f3(e.output))throw Error(`The answer is not a graph contract: expected 'graph', 'input' and 'output'.`);let t=Array.isArray(e.output.status)?e.output.status.filter(e=>typeof e==`number`):[];return{graph:e.graph,purpose:typeof e.purpose==`string`?e.purpose:void 0,input:{body:p3(e.input.body,`input.body`),header:p3(e.input.header,`input.header`)},output:{body:p3(e.output.body,`output.body`),header:p3(e.output.header,`output.header`),status:t},issues:Array.isArray(e.issues)?e.issues.filter(e=>typeof e==`string`):[]}}var h3=/^([A-Za-z0-9_-]+)(\[\])?$/,g3=/^[A-Za-z0-9_-]+$/,_3=`dot-separated names of letters, digits, hyphen or underscore, with [] after an array`,e6=`letters, digits, hyphen or underscore`;function t6(e){let t=e.trim();if(t===``)return null;let n=[];for(let e of t.split(`.`)){let t=e.match(h3);if(!t)return null;n.push({name:t[1],array:t[2]!==void 0})}return n}function n6(e){return g3.test(e.trim())}function r6(e,t){let n=`${t}.`;return(e.startsWith(n)?e.slice(n.length):e).replace(/\[(\*|\d+)\]/g,`[]`)}function i6(e,t){let n=t6(t);if(!e||!n)return;let r=e;for(let e of n){let t=r?.properties,n=f3(t)?t[e.name]:void 0;if(!f3(n))return;r=n,e.array&&(r=f3(r.items)?r.items:{})}return r}function a6(e,t){let n=function(e){let t=e.lastIndexOf(`.`);return t<0?null:e.slice(0,t)}(t),r=n===null?e:i6(e,n),i=t6(t);if(!r||!i)return!1;let a=i[i.length-1].name;return Array.isArray(r.required)&&r.required.includes(a)}function o6(e,t){return typeof e==`string`&&t.includes(e)?e:``}function s6(e){let t=e?.items,n=f3(t)?t.type:void 0;return typeof n==`string`&&c3.includes(n)?n:``}function c6(e){return e==null?``:typeof e==`string`?e:typeof e==`number`||typeof e==`boolean`?String(e):JSON.stringify(e)}function l6(e){let t={};if(!e)return t;for(let[n,r]of Object.entries(e))l3.has(n)||(t[n]=r);return t}function u6(e,t,n,r,i){let a=n===`header`?s3:o3,o=[],s=new Set;for(let n of e.paths){let c=r6(n.path,r);if(s.has(c))continue;s.add(c);let l=c.endsWith(`[]`)?c.slice(0,-2):c,u=i6(t,l),d=i6(e.schema,l),f=o6(n.type??d?.type,a);o.push({key:i(),path:c,type:c.endsWith(`[]`)?`array`:f,itemType:c.endsWith(`[]`)?s6(u)||s6(d):``,required:n.required===!0||a6(t,c),description:c6(u?.description),example:c6(u?.example),source:n.origin,usedBy:n.usedBy??[],constraints:l6(u)})}return o}var d6=80;function f6(e){return typeof e==`string`?`string`:typeof e==`boolean`?`boolean`:typeof e==`number`?Number.isInteger(e)?`integer`:`number`:``}function p6(e){if(e==null||typeof e==`object`)return``;let t=String(e);return t.length>d6?`${t.slice(0,79)}…`:t}function m6(e,t,n,r,i){if(f3(t))for(let[a,o]of Object.entries(t)){if(!g3.test(a))continue;let t=e?`${e}.${a}`:a;if(i===`header`)n.push(h6(r(),t,`string`,``,p6(o)));else if(Array.isArray(o)){let e=o.find(e=>e!=null),a=f3(e)?``:f6(e);if(n.push(h6(r(),`${t}[]`,`array`,a,``)),f3(e)){let e={};for(let t of o)if(f3(t))for(let[n,r]of Object.entries(t))n in e||(e[n]=r);m6(`${t}[]`,e,n,r,i)}}else f3(o)?(n.push(h6(r(),t,`object`,``,``)),m6(t,o,n,r,i)):n.push(h6(r(),t,f6(o),``,p6(o)))}}function h6(e,t,n,r,i){return{key:e,path:t,type:n,itemType:r,required:!1,description:``,example:i,source:`run`,usedBy:[],constraints:{}}}function g6(e,t,n){let r=[];return m6(``,e,r,n,t),r}function _6(e,t){let n=0,r=new Map(e.map(e=>[e.path,e])),i=e.map(e=>({...e}));for(let e of t){let t=r.get(e.path);if(!t){i.push(e),n++;continue}let a=i.find(e=>e.key===t.key),o=!1,s=!1;a.type===``&&e.type!==``&&(a.type=e.type,o=!0),a.type===`array`&&a.itemType===``&&e.itemType!==``&&(a.itemType=e.itemType,o=!0),a.example===``&&e.example!==``&&(a.example=e.example,s=!0),(o||s)&&n++,o&&a.source===`discovered`&&(a.source=`run`)}return{rows:i,changed:n}}function eb(e,t){let n=new Map,r=new Map;for(let t of e){let e=t.path.trim();e!==``&&r.set(e,(r.get(e)??0)+1)}for(let i of e){let a=i.path.trim();a===``?n.set(i.key,t===`header`?`A header name is required.`:`A path is required.`):t===`header`?n6(a)?s3.includes(i.type)?(r.get(a)??0)>1&&n.set(i.key,`Duplicate header "${a}".`):n.set(i.key,`A header is text: string, number, integer or boolean.`):n.set(i.key,`A header name uses ${e6}.`):t6(a)?(r.get(a)??0)>1?n.set(i.key,`Duplicate path "${a}".`):a.endsWith(`[]`)&&i.type!==`array`?n.set(i.key,`A path ending in [] is an array.`):!a.endsWith(`[]`)&&i.type===`array`?n.set(i.key,`An array path ends in [] - items[] for a list of items.`):i.type!==``&&i.type!==`object`&&i.type!==`array`&&e.some(e=>e!==i&&e.path.trim().startsWith(`${a}.`))?n.set(i.key,`"${a}" has nested paths, so its type is object (or leave it blank).`):i.type===`array`&&i.itemType!==``&&e.some(e=>e!==i&&e.path.trim().startsWith(`${a}.`))&&n.set(i.key,`"${a}" has nested paths, so its items are objects - clear the item type.`):n.set(i.key,`A path uses ${_3}.`)}return n}function tb(e){return{row:null,array:e,children:new Map}}function nb(e,t){let n=e.row,r={},i={},a=[];for(let[n,r]of e.children)i[n]=nb(r,t),r.row?.required&&a.push(n);let o=e.children.size>0;if(e.array){if(r.type=`array`,o){let e={type:`object`,properties:i};a.length>0&&(e.required=a),r.items=e}else n&&n.itemType!==``?r.items={type:n.itemType}:n&&f3(n.constraints.items)&&(r.items=n.constraints.items)}else{let e=n?.type??``;o||e===`object`?(r.type=`object`,o&&(r.properties=i),a.length>0&&(r.required=a)):e!==``&&(r.type=e)}if(n){n.description.trim()!==``&&(r.description=n.description.trim()),n.example.trim()!==``&&(r.example=n.example.trim());for(let[e,t]of Object.entries(n.constraints))e===`items`&&`items`in r||e in r||(r[e]=t)}return r}function rb(e,t){let n=e.filter(e=>e.path.trim()!==``);if(n.length===0)return null;let r=tb(!1);for(let e of n){let n=t===`header`?[{name:e.path.trim(),array:!1}]:t6(e.path.trim());if(!n)continue;let i=r;for(let e of n){let t=i.children.get(e.name);t?e.array&&(t.array=!0):(t=tb(e.array),i.children.set(e.name,t)),i=t}i.row=e}return nb(r,t)}function ib(e,t){let n={};return e&&(n.body=e),t&&(n.header=t),Object.keys(n).length>0?n:null}var ab=`'''`;function ob(e,t,n){if(t!=null){if(Array.isArray(t))for(let r of t){if(r==null||typeof r==`object`)throw Error(`'${e}' holds a list of objects, which the node grammar cannot carry.`);n.push(hi(`${e}[]`,sb(e,r)))}else if(f3(t))for(let[r,i]of Object.entries(t)){if(!g3.test(r))throw Error(`'${e}.${r}' - a property name uses ${e6}.`);ob(`${e}.${r}`,i,n)}else n.push(hi(e,sb(e,t)))}}function sb(e,t){let n=typeof t==`string`?t:String(t);if(n.includes(ab))throw Error(`'${e}' contains ''' which the node grammar cannot carry.`);return n}function cb(e,t=d3){let n=[];return ob(t,e,n),n}function lb(e){let t=e?.properties[d3];return f3(t)?t:void 0}function ub(e){return Object.entries(e).map(([e,t])=>{if(Array.isArray(t))return`${e} (${t.length})`;if(f3(t))return e;let n=String(t);return n.length>16?e:`${e} ${n}`}).join(` · `)}function db(e,t){let n=ia(e);if(!n.valid||!n.formState)throw Error(n.message??`The node cannot be edited from the Schema panel.`);let r=n.formState.properties.filter(e=>e.key.trim()!==``&&!function(e){let t=e.trim();return t===`schema`||t.startsWith(`schema.`)||t.startsWith(`schema[`)}(e.key)),i=t?cb(t):[];return la({...n.formState,properties:[...r,...i]},e.alias)}function fb(e){return`/api/openapi/session/${e}?view=contract`}function pb(e){return`/api/openapi/session/${e}`}function mb(e,t){return`/api/inspect/${e}/${t}`}var hb=1e4,gb=[`input.body`,`input.header`,`output.body`,`output.header`];function _b(e,t){return`${e}.${t}`}var e8={"input.body":[],"input.header":[],"output.body":[],"output.header":[]},t8={input:!1,output:!1};function n8(e,t){let n=(e.headers.get(`Content-Disposition`)??``).match(/filename="?([^";]+)"?/);return n?`${tp(n[1].replace(/\.ya?ml$/i,``))}.yaml`:t}function r8({addToast:e,sessionId:t,connected:n,graphData:r,graphName:i,bus:a,sendRawText:o}){let s=k.useRef(1),c=k.useCallback(()=>s.current++,[]),[l,u]=k.useState(!1),[d,f]=k.useState(`input`),[p,m]=k.useState(null),[h,g]=k.useState(!1),[_,v]=k.useState(null),[y,b]=k.useState(e8),[x,S]=k.useState(t8),[C,w]=k.useState(!1),[T,E]=k.useState(!1),[ee,D]=k.useState(null),[O,te]=k.useState(!1),ne=k.useRef(r);ne.current=r;let A=k.useRef(y);A.current=y;let j=k.useRef(x);j.current=x;let M=k.useRef(l);M.current=l;let N=k.useRef(null),P=k.useRef(null),re=k.useCallback(e=>r?.nodes.find(t=>t.alias===u3[e])??null,[r]),ie=k.useCallback(()=>{N.current&&=(clearTimeout(N.current.timer),null),E(!1)},[]),ae=k.useCallback(async(e=!1)=>{if(t===null){v(`The session id is not known yet.`);return}P.current?.abort();let n=new AbortController;P.current=n,g(!0),v(null);try{let r=await fetch(fb(t),{headers:{Accept:`application/json`},signal:n.signal});if(!r.ok){v(await a3(r));return}let i=m3(await r.json());if(!e&&(j.current.input||j.current.output))return;let a=ne.current,o=lb(a?.nodes.find(e=>e.alias===u3.input)),s=lb(a?.nodes.find(e=>e.alias===u3.output)),l=(e,t)=>e&&typeof e[t]==`object`&&e[t]!==null?e[t]:void 0;m(i),b({"input.body":u6(i.input.body,l(o,`body`),`body`,`input.body`,c),"input.header":u6(i.input.header,l(o,`header`),`header`,`input.header`,c),"output.body":u6(i.output.body,l(s,`body`),`body`,`output.body`,c),"output.header":u6(i.output.header,l(s,`header`),`header`,`output.header`,c)}),S(t8),D(null)}catch(e){if(e.name===`AbortError`)return;v(`The contract could not be read: ${e.message}`)}finally{P.current===n&&(P.current=null),g(!1)}},[t,c]),F=k.useRef(ae);F.current=ae,k.useEffect(()=>()=>{P.current?.abort()},[]),k.useEffect(()=>{m(null),b(e8),S(t8),v(null),ie()},[t,ie]);let I=k.useCallback((e=`input`)=>{f(e),u(!0);let t=j.current;!t.input&&!t.output&&F.current()},[]),oe=k.useCallback(()=>{P.current?.abort(),P.current=null,g(!1),u(!1)},[]),L=k.useCallback(()=>{F.current(!0)},[]);k.useEffect(()=>a.on(`graph.mutation`,()=>{if(!M.current)return;let e=j.current;e.input||e.output||N.current||F.current()}),[a]);let R=k.useCallback(e=>{let t=e.startsWith(`input`)?`input`:`output`;S(e=>e[t]?e:{...e,[t]:!0}),D(null)},[]),se=k.useCallback((e,t,n)=>{b(r=>({...r,[e]:r[e].map(e=>e.key===t?{...e,...n}:e)})),R(e)},[R]),z=k.useCallback(e=>{let t=e.endsWith(`header`)?`string`:``;b(n=>({...n,[e]:[...n[e],{key:c(),path:``,type:t,itemType:``,required:!1,description:``,example:``,source:`new`,usedBy:[],constraints:{}}]})),R(e)},[c,R]),B=k.useCallback((e,t)=>{b(n=>({...n,[e]:n[e].filter(e=>e.key!==t)})),R(e)},[R]),ce=k.useMemo(()=>({"input.body":eb(y[`input.body`],`body`),"input.header":eb(y[`input.header`],`header`),"output.body":eb(y[`output.body`],`body`),"output.header":eb(y[`output.header`],`header`)}),[y]),le=k.useCallback(e=>(p?.issues??[]).filter(t=>t.startsWith(`${e}.`)),[p]),ue=k.useCallback(async()=>{if(t===null)e(`The session id is not known yet.`,`error`);else{w(!0);try{let n=await Promise.all(gb.map(async e=>{let n=await fetch(mb(t,e),{headers:{Accept:`application/json`}});if(n.status===404)return null;if(!n.ok)throw Error(await a3(n));return(await n.json()).outcome??null}));if(n.every(e=>e===null)){e(`No instance data yet - Instantiate, Upload and Run first.`,`info`);return}let r=0,i={input:!1,output:!1},a={...A.current};gb.forEach((e,t)=>{let o=n[t];if(o===null)return;let s=e.endsWith(`header`)?`header`:`body`,l=_6(a[e],g6(o,s,c));l.changed>0&&(a[e]=l.rows,r+=l.changed,i[e.startsWith(`input`)?`input`:`output`]=!0)}),r===0?e(`The last run adds nothing: every row already has its type and example.`,`info`):(b(a),S(e=>({input:e.input||i.input,output:e.output||i.output})),D(null),e(`${r} row${r===1?``:`s`} filled from the last run - review and Save.`,`success`))}catch(t){e(`Fill from last run failed: ${t.message}`,`error`)}finally{w(!1)}}},[t,e,c]),de=ce[_b(d,`body`)].size+ce[_b(d,`header`)].size,fe=n&&x[d]&&de===0&&!T&&!h&&re(d)!==null,V=k.useCallback(()=>{if(!fe)return;let e=re(d),t;if(e){try{t=db(e,ib(rb(y[_b(d,`body`)],`body`),rb(y[_b(d,`header`)],`header`)))}catch(e){D(e.message);return}D(null),o(t)?(E(!0),N.current={side:d,alias:e.alias,timer:setTimeout(()=>{N.current=null,E(!1),D(`The engine did not answer within ${hb/1e3} s - check the console.`)},hb)}):D(`The command was not sent because the WebSocket is not open. Your rows are kept.`)}},[fe,re,d,y,o]);k.useEffect(()=>a.on(`minigraph.nodeAction.textResult`,t=>{let n=N.current;if(!n)return;let r=t.action===`edit-node`&&t.alias===n.alias,i=t.status===`error`&&t.action===null;(r||i)&&(ie(),t.status===`accepted`?(S(e=>({...e,[n.side]:!1})),e(`Schema of node ${n.alias} saved`,`success`),F.current()):D(t.message))}),[a,e,ie]),k.useEffect(()=>()=>{N.current&&clearTimeout(N.current.timer)},[]);let pe=k.useCallback(async()=>{if(t===null)e(`The session id is not known yet.`,`error`);else{te(!0);try{let n=await fetch(pb(t),{headers:{Accept:`application/yaml`}});if(!n.ok){e(`The document could not be read - ${await a3(n)}`,`error`);return}let r=await pp(await n.text(),n8(n,`${tp(i)}.yaml`));r.saved&&e(`OpenAPI document saved as ${r.fileName}`,`success`)}catch(t){e(`Download failed: ${t.message}`,`error`)}finally{te(!1)}}},[t,i,e]);return{isOpen:l,open:I,close:oe,side:d,setSide:f,busy:T||C||O,contract:p,isLoading:h,loadError:_,reload:L,rows:y,issues:ce,dirty:x,updateRow:se,addRow:z,removeRow:B,nodeOf:re,issuesOf:le,fillFromRun:ue,isFilling:C,save:V,canSave:fe,isSaving:T,saveError:ee,download:pe,isDownloading:O}}var i8=`📐 Graph schema`,a8={input:`Input`,output:`Output`},o8={input:`request`,output:`response`},s8={declared:`declared`,discovered:`discovered`,both:`declared`,run:`from last run`,new:`new`},c8={declared:Q.chipDeclared,discovered:Q.chipDiscovered,both:Q.chipDeclared,run:Q.chipRun,new:Q.chipNew};function l8(e){let t=e.usedBy.length>0?`Referenced by ${e.usedBy.join(`, `)}`:`Not referenced by the model`;switch(e.source){case`declared`:return`Declared on the node. ${t}.`;case`both`:return`Declared on the node and discovered in the model. ${t}.`;case`discovered`:return`Discovered in the model, not declared yet. ${t}.`;case`run`:return`Typed from the instance's last run.`;default:return`Added here; saved with the declaration.`}}function u8({controller:e,graphName:t,supportsFolderPicker:n}){let{side:r,setSide:i,busy:a,close:o,contract:s,isLoading:c,loadError:l,reload:u,rows:d,issues:f,dirty:p,updateRow:m,addRow:h,removeRow:g,nodeOf:_,issuesOf:v,fillFromRun:y,isFilling:b,save:x,canSave:S,isSaving:C,saveError:w,download:T,isDownloading:E}=e,ee=k.useRef(()=>void 0);ee.current=()=>{a||o()},k.useEffect(()=>{let e=e=>{e.key===`Escape`&&(e.preventDefault(),ee.current())};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[]);let D=_(r),O=u3[r],te=v(r),ne=t?.trim()||s?.graph||`draft`,A=e=>{let t=_b(r,e),n=d[t],i=f[t],o=e===`header`?s3:o3,s=`${r}.${e}`,c=e===`header`?`header`:`path`;return L.jsxs(L.Fragment,{children:[L.jsxs(`div`,{className:Q.sectionHeader,children:[L.jsxs(`h3`,{className:Q.sectionTitle,children:[e===`header`?`Headers`:`Body`,` `,L.jsx(`code`,{children:s})]}),L.jsxs(`span`,{className:Q.hint,children:[n.length,` `,c,n.length===1?``:`s`]})]}),n.length===0?L.jsx(`p`,{className:Q.empty,children:e===`header`?L.jsxs(L.Fragment,{children:[`No header. Add one when the `,o8[r],` carries a header the graph `,r===`input`?`reads`:`sets`,`.`]}):L.jsx(L.Fragment,{children:`No path. Add one, or Fill from last run after a dry run.`})}):L.jsx(`div`,{className:Q.rows,role:`group`,"aria-label":`${s} rows`,children:n.map(n=>{let s=i.get(n.key),l=n.path.trim()||`(new ${c})`,u=ub(n.constraints);return L.jsxs(`div`,{className:`${Q.rowCard}${s?` ${Q.rowFlagged}`:``}`,children:[L.jsxs(`div`,{className:Q.rowLine,children:[L.jsx(`input`,{className:`${Q.input} ${Q.pathInput}${s?` ${Q.inputInvalid}`:``}`,type:`text`,value:n.path,onChange:e=>m(t,n.key,{path:e.target.value}),placeholder:e===`header`?`X-Header-Name`:`path, items[] for a list`,"aria-label":e===`header`?`Header name`:`Path`,"aria-invalid":!!s,autoComplete:`off`,spellCheck:!1,disabled:a}),L.jsx(`select`,{className:`${Q.select} ${Q.typeSelect}`,value:n.type,onChange:e=>m(t,n.key,{type:e.target.value}),"aria-label":`Type of ${l}`,disabled:a,children:o.map(e=>L.jsx(`option`,{value:e,children:e===``?`(any)`:e},e))}),n.type===`array`&&L.jsx(`select`,{className:`${Q.select} ${Q.itemSelect}`,value:n.itemType,onChange:e=>m(t,n.key,{itemType:e.target.value}),"aria-label":`Item type of ${l}`,title:`The element type of the list; leave it blank for objects described by nested paths`,disabled:a,children:c3.map(e=>L.jsx(`option`,{value:e,children:e===``?`of …`:`of ${e}`},e))}),L.jsxs(`label`,{className:Q.requiredLabel,title:r===`input`?`A missing value fails validation`:`Always present in the response`,children:[L.jsx(`input`,{type:`checkbox`,checked:n.required,onChange:e=>m(t,n.key,{required:e.target.checked}),"aria-label":`Required ${l}`,disabled:a}),`req`]}),L.jsx(`button`,{type:`button`,className:Q.removeButton,onClick:()=>g(t,n.key),disabled:a,"aria-label":`Remove ${l}`,title:`Remove from the declaration`,children:`×`})]}),L.jsxs(`div`,{className:Q.rowLine,children:[L.jsx(`input`,{className:`${Q.input} ${Q.descriptionInput}`,type:`text`,value:n.description,onChange:e=>m(t,n.key,{description:e.target.value}),placeholder:`description`,"aria-label":`Description of ${l}`,autoComplete:`off`,disabled:a}),L.jsx(`input`,{className:`${Q.input} ${Q.exampleInput}`,type:`text`,value:n.example,onChange:e=>m(t,n.key,{example:e.target.value}),placeholder:`example`,"aria-label":`Example of ${l}`,autoComplete:`off`,spellCheck:!1,disabled:a})]}),L.jsxs(`div`,{className:Q.chips,children:[L.jsx(`span`,{className:`${Q.chip} ${c8[n.source]}`,title:l8(n),children:s8[n.source]}),n.usedBy.length>0&&L.jsxs(`span`,{className:Q.chip,title:`Referenced by ${n.usedBy.join(`, `)}`,children:[`used by `,n.usedBy.length===1?n.usedBy[0]:`${n.usedBy.length} nodes`]}),u!==``&&L.jsx(`span`,{className:`${Q.chip} ${Q.chipConstraints}`,title:`Carried unchanged - edit in the node editor:
${JSON.stringify(n.constraints,null,1)}`,children:u}),s&&L.jsxs(`span`,{className:Q.rowIssue,role:`alert`,children:[`⚠️ `,s]})]})]},n.key)})}),L.jsxs(`button`,{type:`button`,className:Q.linkButton,onClick:()=>h(t),disabled:a,children:[`+ Add `,c]})]})};return L.jsx(`div`,{className:Q.root,children:L.jsxs(`section`,{className:Q.card,"aria-label":i8,children:[L.jsxs(`header`,{className:Q.ribbon,children:[L.jsxs(`div`,{className:Q.titleGroup,children:[L.jsx(`span`,{className:Q.title,children:i8}),L.jsxs(`span`,{className:Q.subtitle,children:[ne,` · node `,O]})]}),L.jsx(`button`,{type:`button`,className:Q.ribbonClose,onClick:o,"aria-label":`Close schema panel`,title:`Close (Esc)`,disabled:a,children:L.jsx(ay,{className:Q.ribbonCloseIcon,"aria-hidden":`true`,focusable:`false`})})]}),L.jsx(`div`,{className:Q.tabs,role:`tablist`,"aria-label":`Contract side`,children:[`input`,`output`].map(e=>L.jsxs(`button`,{type:`button`,role:`tab`,className:`${Q.tab}${r===e?` ${Q.tabActive}`:``}`,"aria-selected":r===e,onClick:()=>i(e),title:`The ${o8[e]}: schema on node ${u3[e]}`,children:[a8[e],` `,L.jsx(`span`,{className:Q.tabNode,children:u3[e]}),p[e]&&L.jsx(`span`,{className:Q.dirtyDot,"aria-label":`unsaved`,title:`Unsaved changes`})]},e))}),L.jsxs(`div`,{className:Q.body,role:`tabpanel`,"aria-label":`${a8[r]} contract`,children:[L.jsx(`p`,{className:Q.description,children:r===`input`?L.jsxs(L.Fragment,{children:[`The request contract, `,L.jsx(`code`,{children:`schema`}),` on the root node: `,L.jsx(`code`,{children:`input.body`}),` is validated against it on every run, before anything else - a bad request never reaches the graph. Headers are matched by name, case-insensitively.`]}):L.jsxs(L.Fragment,{children:[`The response contract, `,L.jsx(`code`,{children:`schema`}),` on the end node: documentary - it describes `,L.jsx(`code`,{children:`output.body`}),` and `,L.jsx(`code`,{children:`output.header`}),` in the OpenAPI document and is never enforced.`]})}),l&&L.jsxs(`div`,{className:Q.errorBanner,role:`alert`,children:[L.jsxs(`span`,{children:[`❌ `,l]}),L.jsx(`button`,{type:`button`,className:Q.linkButton,onClick:u,disabled:c,children:`Retry`})]}),c&&L.jsxs(`p`,{className:Q.loading,children:[L.jsx(`span`,{className:`${Q.spinner} ${Q.spinnerDark}`,"aria-hidden":`true`}),` Reading the contract…`]}),!D&&!c&&L.jsxs(`div`,{className:Q.warningBanner,role:`status`,children:[`This graph has no `,L.jsx(`code`,{children:O}),` node; the `,o8[r],` contract is declared on it. Create the node, then Save.`]}),te.length>0&&L.jsx(`ul`,{className:Q.issueList,"aria-label":`Declaration versus model`,children:te.map(e=>L.jsxs(`li`,{children:[`⚠️ `,e]},e))}),A(`body`),A(`header`),L.jsxs(`p`,{className:Q.hint,children:[`Types are strict JSON types: a numeric string is not a number; money is a `,L.jsx(`code`,{children:`string`}),` with a `,L.jsx(`code`,{children:`pattern`}),`. A row's other keywords (`,L.jsx(`code`,{children:`enum`}),`, `,L.jsx(`code`,{children:`minimum`}),`, `,L.jsx(`code`,{children:`pattern`}),`, …) are kept as declared and edited in the node editor.`]}),w&&L.jsx(`div`,{className:Q.errorBanner,role:`alert`,children:L.jsxs(`span`,{children:[`❌ `,w]})})]}),L.jsxs(`footer`,{className:Q.footer,children:[L.jsxs(`div`,{className:Q.footerTools,children:[L.jsx(`button`,{type:`button`,className:Q.secondaryButton,onClick:()=>{y()},disabled:a||c,"aria-busy":b,title:`Types and examples from the instance's actual input and output, after a dry run`,children:b?L.jsxs(L.Fragment,{children:[L.jsx(`span`,{className:`${Q.spinner} ${Q.spinnerDark}`,"aria-hidden":`true`}),` Reading…`]}):`Fill from last run`}),L.jsx(`button`,{type:`button`,className:Q.secondaryButton,onClick:u,disabled:a||c,title:`Read the graph again, discarding unsaved rows`,children:`Reload`}),L.jsx(`button`,{type:`button`,className:Q.secondaryButton,onClick:()=>{T()},disabled:a||c,"aria-busy":E,title:`The draft's OpenAPI 3.0 document as YAML - ${n?`the next dialog picks the folder`:`saved to the download folder`}`,children:E?L.jsxs(L.Fragment,{children:[L.jsx(`span`,{className:`${Q.spinner} ${Q.spinnerDark}`,"aria-hidden":`true`}),` Fetching…`]}):`Download YAML`})]}),L.jsxs(`div`,{className:Q.footerActions,children:[L.jsx(`button`,{type:`button`,className:Q.secondaryButton,onClick:o,disabled:a,children:`Cancel`}),L.jsx(`button`,{type:`button`,className:Q.primaryButton,onClick:x,disabled:!S,"aria-busy":C,title:S?`Writes the declaration to node ${O} through update node - every member sees it`:p[r]?`Fix the flagged rows first`:`Nothing changed`,children:C?L.jsxs(L.Fragment,{children:[L.jsx(`span`,{className:Q.spinner,"aria-hidden":`true`}),` Saving…`]}):`Save ${O} schema`})]})]})]})})}var d8={popover:`_popover_qw337_7`,header:`_header_qw337_19`,endpoint:`_endpoint_qw337_30`,arrow:`_arrow_qw337_41`,chips:`_chips_qw337_46`,chip:`_chip_qw337_46`,customRow:`_customRow_qw337_73`,input:`_input_qw337_78`,submitButton:`_submitButton_qw337_100`,errorText:`_errorText_qw337_122`,statusText:`_statusText_qw337_128`,warningText:`_warningText_qw337_129`},f8=12;function p8({formState:e,phase:t,lockReason:n,serverMessage:r,validationErrors:i,anchor:a,onFormStateChange:o,onSubmit:s,onClose:c}){let l=k.useRef(null),u=k.useRef(null),[d,f]=k.useState(null),p=t===`sending`,m=n===`disconnected`,h=p||m,g=k.useRef(null);k.useEffect(()=>{g.current!==null&&e.relation===g.current&&(g.current=null,h||s())},[h,e.relation,s]),k.useEffect(()=>{u.current?.focus()},[]),k.useLayoutEffect(()=>{let e={x:window.innerWidth/2,y:96},t=a??e,n=l.current?.getBoundingClientRect(),r=n?.width??280,i=n?.height??180;f({left:Math.min(Math.max(t.x-r/2,f8),Math.max(f8,window.innerWidth-r-f8)),top:Math.min(Math.max(t.y+14,f8),Math.max(f8,window.innerHeight-i-f8))})},[a]),k.useEffect(()=>{let e=e=>{e.key===`Escape`&&(e.preventDefault(),p||c())},t=e=>{p||l.current&&!l.current.contains(e.target)&&c()};return document.addEventListener(`keydown`,e),document.addEventListener(`pointerdown`,t),()=>{document.removeEventListener(`keydown`,e),document.removeEventListener(`pointerdown`,t)}},[c,p]);let _=k.useCallback(t=>{o({...e,relation:t})},[e,o]),v=k.useCallback(t=>{h||(g.current=t,o({...e,relation:t}))},[h,e,o]),y=k.useCallback(e=>{e.preventDefault(),h||s()},[h,s]),b=i.relation??i.command??i.sourceAlias??i.targetAlias;return L.jsxs(`div`,{ref:l,className:d8.popover,style:d?{left:d.left,top:d.top}:{visibility:`hidden`},role:`dialog`,"aria-label":`Create connection from ${e.sourceAlias} to ${e.targetAlias}`,children:[L.jsxs(`div`,{className:d8.header,children:[L.jsx(`span`,{className:d8.endpoint,children:e.sourceAlias}),L.jsx(`span`,{className:d8.arrow,"aria-hidden":`true`,children:`→`}),L.jsx(`span`,{className:d8.endpoint,children:e.targetAlias})]}),L.jsx(`div`,{className:d8.chips,children:ac.map(e=>L.jsx(`button`,{type:`button`,className:d8.chip,style:{"--chip-color":oc[e]},disabled:h,onClick:()=>v(e),children:e},e))}),L.jsxs(`form`,{className:d8.customRow,onSubmit:y,children:[L.jsx(`input`,{ref:u,className:d8.input,value:e.relation,placeholder:`custom relation…`,autoComplete:`off`,autoCorrect:`off`,spellCheck:!1,disabled:h,"aria-label":`Relation name`,"aria-invalid":!!i.relation,onChange:e=>_(e.target.value)}),L.jsx(`button`,{type:`submit`,className:d8.submitButton,disabled:h||!e.relation.trim(),children:p?`Creating…`:`Connect`})]}),b&&!p&&L.jsx(`div`,{className:d8.errorText,role:`alert`,children:b}),r&&L.jsx(`div`,{className:m?d8.warningText:d8.statusText,role:`status`,children:r})]})}var m8=1e4,h8=`A graph authoring action is already pending. Wait for it to finish before starting another.`,g8=`Could not send the create-node command because the WebSocket is not open. The form values remain in this dialog.`,_8=`Could not send the edit-node command because the WebSocket is not open. Your changes remain in this dialog.`,ex=`Could not send the delete-node command because the WebSocket is not open.`,tx=`Could not send the create-connection command because the WebSocket is not open. The form values remain in this dialog.`,nx=`Could not send delete-node commands because the WebSocket is not open.`,rx=`No selected nodes are available to delete.`,ix=`Select 100 or fewer nodes to delete at once.`,ax=`Some delete-node commands were sent, but not all backend results were observed yet. Refresh the graph before trying again.`,ox=`This node is no longer available in the current graph.`,sx=`Connection disconnected. Refresh the page and create the node again after the app reconnects.`,cx=`Connection disconnected. Refresh the page and edit the node again after the app reconnects.`,lx=`Connection disconnected. Refresh the page and create the connection again after the app reconnects.`,ux=`Connection disconnected while the graph authoring action was pending. The outcome is unknown. Refresh the page and check the graph before trying again.`,dx={status:`closed`,pendingSubmit:null,serverMessage:null};function fx(e){return e.pendingSubmit}function px(e){return e.action===`delete-nodes`}function mx(e){return e===`create-connection`?tx:e===`edit-node`?_8:e===`delete-node`?ex:g8}function hx(e,t){return!e||!t?!1:e.trim().toLowerCase()===t.trim().toLowerCase()}function gx(e,t){return e.status===`error`?!0:t.action===`create-connection`?e.action===`create-connection`?e.alias===null?!0:hx(e.alias,t.alias)?e.status===`accepted`?hx(e.targetAlias,t.targetAlias):e.targetAlias===null||hx(e.targetAlias,t.targetAlias):!1:e.action===null?hx(e.alias,t.alias)||hx(e.alias,t.targetAlias):!1:hx(e.alias,t.alias)?e.action===null||e.action===t.action:!1}function _x(e,t){let n=fx(e);return!n||px(n)||!gx(t,n)?null:t.status===`accepted`?{state:dx,acceptedResult:{status:t.status,action:t.action,alias:t.alias,targetAlias:t.targetAlias,message:t.message}}:e.status===`open`?{state:{...e,phase:`editing`,pendingSubmit:null,serverMessage:t.status===`error`?`Backend returned an error while this submit was pending: ${t.message}`:t.message}}:{state:dx,notification:{message:t.message,type:`error`}}}function e5(e){let t=fx(e);if(!t)return null;let n=px(t)?ax:`The ${t.action} command was sent, but no backend result was observed yet. The outcome is unknown.`;return e.status===`open`?{state:{...e,phase:`editing`,pendingSubmit:null,serverMessage:n}}:{state:dx,notification:{message:n,type:`error`}}}function t5(e){let t=fx(e);if(e.status===`open`){let n=t?ux:function(e){return e===`create-connection`?lx:e===`edit-node`?cx:sx}(e.action);return{state:{...e,phase:`editing`,pendingSubmit:null,serverMessage:n,connectionLost:!0}}}return t?{state:dx,notification:{message:ux,type:`error`}}:null}function n5(e){return`sourceAlias`in e}function r5({bus:e,connected:t,graphData:n,executor:r,timeoutMs:i=m8,onAccepted:a,onUserMessage:o}){let[s,c]=k.useState(dx),[l,u]=k.useState({}),d=k.useRef(s),f=k.useRef(null),p=k.useRef(t),m=k.useRef(n),h=k.useRef(a),g=k.useRef(o);k.useEffect(()=>{d.current=s},[s]),k.useEffect(()=>{m.current=n},[n]),k.useEffect(()=>{h.current=a},[a]),k.useEffect(()=>{g.current=o},[o]);let _=k.useCallback((e,t=`error`)=>{g.current?.(e,t)},[]),v=k.useCallback(e=>{d.current=e,c(e)},[]),y=k.useCallback(()=>{f.current!==null&&(clearTimeout(f.current),f.current=null)},[]),b=k.useCallback(()=>{y(),f.current=setTimeout(()=>{let e=e5(d.current);e&&(v(e.state),e.notification&&_(e.notification.message,e.notification.type)),f.current=null},i)},[y,_,v,i]),x=k.useCallback(e=>{if(!t)return;if(fx(d.current)){_(h8,`error`);return}let n={alias:e===`empty-graph`?`root`:``,nodeType:e===`empty-graph`?`Root`:``,properties:[hi()],source:e};u({}),v({status:`open`,action:`create-node`,phase:`editing`,formState:n,originalAlias:null,pendingSubmit:null,serverMessage:null,connectionLost:!1})},[t,_,v]),S=k.useCallback((e,n)=>{if(!t)return;if(fx(d.current)){_(h8,`error`);return}let r={sourceAlias:e,targetAlias:n,relation:``},{relation:i,...a}=pi(r,{graphData:m.current,connected:t}).errors;Object.keys(a).length>0||(u({}),v({status:`open`,action:`create-connection`,phase:`editing`,formState:r,pendingSubmit:null,serverMessage:null,connectionLost:!1}))},[t,_,v]),C=k.useCallback(e=>{if(!t){_(cx,`error`);return}if(fx(d.current)){_(h8,`error`);return}let n=function(e,t){return e?.nodes.find(e=>e.alias.toLowerCase()===t.toLowerCase())??null}(m.current,e.alias);if(!n){_(ox,`error`);return}let r=ia(n);!r.valid||!r.formState?_(r.message??`This node cannot be edited in the UI.`,`error`):(u({}),v({status:`open`,action:`edit-node`,phase:`editing`,formState:r.formState,originalAlias:n.alias,pendingSubmit:null,serverMessage:null,connectionLost:!1}))},[t,_,v]),w=k.useCallback(e=>{if(!t){_(ex,`error`);return}if(fx(d.current)){_(h8,`error`);return}let n=ui(e.alias,{graphData:m.current}),i;if(!n.valid){_(Object.values(n.errors)[0]??`Invalid node alias.`,`error`);return}try{i=ua(e.alias,{graphData:m.current})}catch(e){_(e instanceof Error?e.message:String(e),`error`);return}if(!r.execute(i)){_(ex,`error`);return}let a={action:`delete-node`,alias:e.alias.trim(),command:i,sentAt:new Date().toISOString()};u({}),v({status:`closed`,pendingSubmit:a,serverMessage:null}),b()},[t,r,_,v,b]),T=k.useCallback(e=>{if(!t){_(nx,`error`);return}if(fx(d.current)){_(h8,`error`);return}if(e.length===0){_(rx,`info`);return}if(e.length>100){_(ix,`error`);return}let n=new Set,i=e.filter(e=>{let t=e.alias.trim().toLowerCase();return!n.has(t)&&(n.add(t),!0)}),a=[],o=[];for(let e of i){let t=ui(e.alias,{graphData:m.current});if(!t.valid){_(Object.values(t.errors)[0]??rx,`error`);return}try{o.push(e.alias.trim()),a.push(ua(e.alias,{graphData:m.current}))}catch(e){_(e instanceof Error?e.message:String(e),`error`);return}}for(let[e,t]of a.entries())if(!r.execute(t)){_(e===0?nx:ux,`error`);return}let s={action:`delete-nodes`,aliases:o,commands:a,sentAt:new Date().toISOString(),results:{}};u({}),v({status:`closed`,pendingSubmit:s,serverMessage:null}),_(`${o.length} delete-node commands sent. Waiting for backend response.`,`info`),b()},[t,r,_,v,b]),E=k.useCallback(e=>{let t=d.current;if(t.status===`open`&&!(t.phase===`sending`||t.connectionLost)){if(u({}),t.action===`create-connection`){if(!n5(e))return;v({...t,formState:e,pendingSubmit:null,serverMessage:null,connectionLost:!1})}else n5(e)||v({...t,formState:e,pendingSubmit:null,serverMessage:null,connectionLost:!1})}},[v]),ee=k.useCallback(()=>{let e=d.current;if(e.status!==`open`||e.phase===`sending`||e.connectionLost)return;let n=e.action;if(!t){v({...e,serverMessage:mx(n)});return}let i=e.action===`create-connection`?pi(e.formState,{graphData:m.current,connected:t}):li(e.formState,e.action===`edit-node`?{mode:`edit`,originalAlias:e.originalAlias}:{graphData:m.current});if(!i.valid){u(i.errors);return}let a,o,s=null;try{if(e.action===`edit-node`)o=e.originalAlias?.trim()??``,a=la(e.formState,o);else if(e.action===`create-node`)o=e.formState.alias.trim(),a=ca(e.formState);else if(n5(e.formState))o=e.formState.sourceAlias.trim(),s=e.formState.targetAlias.trim(),a=fa(e.formState);else{u({command:`Invalid connection form state.`});return}}catch(e){u({command:e instanceof Error?e.message:String(e)});return}if(!r.execute(a)){v(function(e){return{...e,phase:`editing`,pendingSubmit:null,serverMessage:mx(e.action)}}(e));return}let c={action:n,alias:o,targetAlias:s,command:a,sentAt:new Date().toISOString()};u({}),v({...e,phase:`sending`,pendingSubmit:c,serverMessage:null,connectionLost:!1}),b()},[t,r,v,b]),D=k.useCallback(()=>{let e=d.current;e.status===`open`&&e.phase!==`sending`&&(y(),u({}),v(dx))},[y,v]);return k.useEffect(()=>e.on(`minigraph.nodeAction.textResult`,e=>{let t=d.current,n=fx(t);if(!n)return;if(px(n)){let r=lo(n,e);if(!r)return;if(e.status===`accepted`&&h.current?.({status:e.status,action:e.action,alias:e.alias,targetAlias:e.targetAlias,message:e.message}),!function(e){return e.aliases.every(t=>e.results[t]!==void 0)}(r)){v({...t,pendingSubmit:r});return}y(),v(dx);let i=function(e){let t=Object.values(e.results).filter(e=>e===`success`).length,n=Object.values(e.results).filter(e=>e===`error`).length,r=`${t} selected ${t===1?`node`:`nodes`} deleted.`;return t===0&&n>0?{message:`Failed to delete selected nodes.`,type:`error`}:n>0?{message:`${r} ${n} failed.`,type:`error`}:{message:r,type:`success`}}(r);_(i.message,i.type);return}let r=_x(t,e);r&&(y(),r.acceptedResult&&u({}),v(r.state),r.acceptedResult&&h.current?.(r.acceptedResult),r.notification&&_(r.notification.message,r.notification.type))}),[e,y,_,v]),k.useEffect(()=>{if(p.current&&!t){let e=t5(d.current);e&&(y(),v(e.state),e.notification&&_(e.notification.message,e.notification.type))}p.current=t},[y,t,_,v]),k.useEffect(()=>()=>{y()},[y]),{state:s,validationErrors:l,openCreateNode:x,openCreateConnection:S,openEditNode:C,deleteNode:w,deleteNodes:T,updateFormState:E,submit:ee,close:D}}var i5=/^ws-\d+-\d+$/;function a5(e){return i5.test(e.trim())}var o5={sessionId:null,startedSince:null,subscribedTo:null,subscribers:[],loading:!1,pendingCommand:null,error:null,lastInfo:null};function s5(e){return Array.from(new Set(e)).sort()}function c5({enabled:e,connected:t,bus:n,classificationMap:r,sendRawText:i,addToast:a}){let[o,s]=k.useState(o5),c=k.useRef(new Set),l=k.useRef(0),u=k.useRef(i),d=k.useRef(a);k.useEffect(()=>{u.current=i},[i]),k.useEffect(()=>{d.current=a},[a]);let f=k.useCallback(()=>{if(!e||!t)return!1;s(e=>({...e,loading:!0,pendingCommand:`refresh`,error:null,lastInfo:null}));let n=u.current(`session`);if(!n){let e=`Could not load session details because the WebSocket is not open.`;s(t=>({...t,loading:!1,pendingCommand:null,error:e})),d.current(e,`error`)}return n},[t,e]),p=k.useCallback(e=>{let t=`${e.kind}:${e.msgId}`;if(!c.current.has(t)){if(c.current.add(t),e.kind===`minigraph.session.started`)s({...o5,sessionId:e.sessionId});else if(e.kind===`minigraph.session.status`)s(t=>({...t,sessionId:e.sessionId,startedSince:e.startedSince,subscribedTo:e.subscribedTo,subscribers:s5(e.subscribers),loading:!1,pendingCommand:null,error:null,lastInfo:null}));else if(e.kind===`minigraph.session.commandResult`){if(e.status===`accepted`){s(t=>({...t,subscribedTo:e.command===`subscribe`?e.sessionId:e.command===`unsubscribe`?null:t.subscribedTo,pendingCommand:null,error:null,lastInfo:null}));return}s(t=>({...t,pendingCommand:null,error:e.message,lastInfo:null}))}else e.kind===`minigraph.session.notification`?e.type===`host-closed`?s(t=>({...t,subscribedTo:t.subscribedTo===e.sessionId?null:t.subscribedTo,subscribers:t.subscribers.filter(t=>t!==e.sessionId),error:null,lastInfo:null})):e.type===`subscriber-joined`?s(t=>({...t,subscribers:s5([...t.subscribers,e.sessionId]),error:null,lastInfo:null})):s(t=>({...t,subscribers:t.subscribers.filter(t=>t!==e.sessionId),error:null,lastInfo:null})):e.kind===`session.reset`&&(s(e=>({...e,startedSince:null,subscribedTo:null,subscribers:[],loading:!1,pendingCommand:null,error:null,lastInfo:null})),f())}},[f]),m=k.useCallback(()=>{s(e=>({...e,error:null,lastInfo:null}))},[]),h=k.useCallback(n=>{let r=n.trim();if(!e||!t||o.pendingCommand!==null||o.subscribedTo!==null)return!1;if(!a5(r))return s(e=>({...e,error:`Enter a valid session ID like ws-123456-1.`,lastInfo:null})),!1;s(e=>({...e,pendingCommand:`subscribe`,error:null,lastInfo:null}));let c=i(`session subscribe ${r}`);if(!c){let e=`Could not subscribe because the WebSocket is not open.`;s(t=>({...t,pendingCommand:null,error:e})),a(e,`error`)}return c},[a,t,e,i,o.pendingCommand,o.subscribedTo]),g=k.useCallback(()=>{if(!e||!t||o.pendingCommand!==null||o.subscribedTo===null)return!1;s(e=>({...e,pendingCommand:`unsubscribe`,error:null,lastInfo:null}));let n=i(`session unsubscribe`);if(!n){let e=`Could not unsubscribe because the WebSocket is not open.`;s(t=>({...t,pendingCommand:null,error:e})),a(e,`error`)}return n},[a,t,e,i,o.pendingCommand,o.subscribedTo]),_=k.useCallback(()=>{if(!e||!t||o.pendingCommand!==null||o.subscribedTo!==null||o.subscribers.length===0)return!1;s(e=>({...e,pendingCommand:`reset`,error:null,lastInfo:null}));let n=i(`session reset`);if(!n){let e=`Could not reset because the WebSocket is not open.`;s(t=>({...t,pendingCommand:null,error:e})),a(e,`error`)}return n},[a,t,e,i,o.pendingCommand,o.subscribedTo,o.subscribers.length]);k.useEffect(()=>{e&&t||(c.current.clear(),l.current=0,s(o5))},[t,e]),k.useEffect(()=>{if(!e)return;let t=n.on(`minigraph.session.started`,e=>{p(e)}),r=n.on(`minigraph.session.status`,e=>{p(e)}),i=n.on(`minigraph.session.commandResult`,e=>{p(e)}),a=n.on(`minigraph.session.notification`,e=>{p(e)}),o=n.on(`session.reset`,e=>{p(e)});return()=>{t(),r(),i(),a(),o()}},[n,e,p]),k.useEffect(()=>{e&&t&&f()},[t,e,f]),k.useEffect(()=>{if(!e||!r)return;let t=l.current;for(let[e,n]of r)if(!(e<=l.current)){for(let e of n)(e.kind===`minigraph.session.started`||e.kind===`minigraph.session.status`||e.kind===`minigraph.session.commandResult`||e.kind===`minigraph.session.notification`||e.kind===`session.reset`)&&p(e);t=Math.max(t,e)}l.current=t,c.current.clear()},[r,e,p]);let v=o.subscribedTo===null,y=o.subscribers.length>0;return k.useMemo(()=>({state:o,connected:t,isPrimary:v,hasSubscribers:y,canSubscribe:e&&t&&o.pendingCommand===null&&o.subscribedTo===null,canUnsubscribe:e&&t&&o.subscribedTo!==null&&o.pendingCommand===null,canReset:e&&t&&o.pendingCommand===null&&o.subscribedTo===null&&o.subscribers.length>0,subscribeToSession:h,unsubscribe:g,resetSession:_,clearMessage:m}),[m,t,e,y,v,_,o,h,g])}var l5=(e,t)=>t.some(t=>e instanceof t),u5,d5,f5=new WeakMap,p5=new WeakMap,m5=new WeakMap;function h5(e){let t=new Promise((t,n)=>{let r=()=>{e.removeEventListener(`success`,i),e.removeEventListener(`error`,a)},i=()=>{t(t7(e.result)),r()},a=()=>{n(e.error),r()};e.addEventListener(`success`,i),e.addEventListener(`error`,a)});return m5.set(t,e),t}function g5(e){if(f5.has(e))return;let t=new Promise((t,n)=>{let r=()=>{e.removeEventListener(`complete`,i),e.removeEventListener(`error`,a),e.removeEventListener(`abort`,a)},i=()=>{t(),r()},a=()=>{n(e.error||new DOMException(`AbortError`,`AbortError`)),r()};e.addEventListener(`complete`,i),e.addEventListener(`error`,a),e.addEventListener(`abort`,a)});f5.set(e,t)}var _5={get(e,t,n){if(e instanceof IDBTransaction){if(t===`done`)return f5.get(e);if(t===`store`)return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return t7(e[t])},set(e,t,n){return e[t]=n,!0},has(e,t){return e instanceof IDBTransaction&&(t===`done`||t===`store`)||t in e}};function e7(e){_5=e(_5)}function t7(e){if(e instanceof IDBRequest)return h5(e);if(p5.has(e))return p5.get(e);let t=typeof e==`function`?function(e){return(d5||=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey]).includes(e)?function(...t){return e.apply(n7(this),t),t7(this.request)}:function(...t){return t7(e.apply(n7(this),t))}}(e):(e instanceof IDBTransaction&&g5(e),l5(e,u5||=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])?new Proxy(e,_5):e);return t!==e&&(p5.set(e,t),m5.set(t,e)),t}var n7=e=>m5.get(e);function r7(e,t,{blocked:n,upgrade:r,blocking:i,terminated:a}={}){let o=indexedDB.open(e,t),s=t7(o);return r&&o.addEventListener(`upgradeneeded`,e=>{r(t7(o.result),e.oldVersion,e.newVersion,t7(o.transaction),e)}),n&&o.addEventListener(`blocked`,e=>n(e.oldVersion,e.newVersion,e)),s.then(e=>{a&&e.addEventListener(`close`,()=>a()),i&&e.addEventListener(`versionchange`,e=>i(e.oldVersion,e.newVersion,e))}).catch(()=>{}),s}function i7(e,{blocked:t}={}){let n=indexedDB.deleteDatabase(e);return t&&n.addEventListener(`blocked`,e=>t(e.oldVersion,e)),t7(n).then(()=>void 0)}var a7=[`get`,`getKey`,`getAll`,`getAllKeys`,`count`],o7=[`put`,`add`,`delete`,`clear`],s7=new Map;function c7(e,t){if(!(e instanceof IDBDatabase&&!(t in e)&&typeof t==`string`))return;if(s7.get(t))return s7.get(t);let n=t.replace(/FromIndex$/,``),r=t!==n,i=o7.includes(n);if(!(n in(r?IDBIndex:IDBObjectStore).prototype)||!(i||a7.includes(n)))return;let a=async function(e,...t){let a=this.transaction(e,i?`readwrite`:`readonly`),o=a.store;return r&&(o=o.index(t.shift())),(await Promise.all([o[n](...t),i&&a.done]))[0]};return s7.set(t,a),a}e7(e=>({...e,get:(t,n,r)=>c7(t,n)||e.get(t,n,r),has:(t,n)=>!!c7(t,n)||e.has(t,n)}));var l7=[`continue`,`continuePrimaryKey`,`advance`],u7={},d7=new WeakMap,f7=new WeakMap,p7={get(e,t){if(!l7.includes(t))return e[t];let n=u7[t];return n||=u7[t]=function(...e){d7.set(this,f7.get(this)[t](...e))}}};async function*m7(...e){let t=this;if(t instanceof IDBCursor||(t=await t.openCursor(...e)),!t)return;t=t;let n=new Proxy(t,p7);for(f7.set(n,t),m5.set(n,n7(t));t;)yield n,t=await(d7.get(n)||t.continue()),d7.delete(n)}function h7(e,t){return t===Symbol.asyncIterator&&l5(e,[IDBIndex,IDBObjectStore,IDBCursor])||t===`iterate`&&l5(e,[IDBIndex,IDBObjectStore])}e7(e=>({...e,get(t,n,r){return h7(t,n)?m7:e.get(t,n,r)},has(t,n){return h7(t,n)||e.has(t,n)}}));var g7=`minigraph-clipboard`,_7=1,e9=`items`,t9=null;function n9(){return r7(g7,_7,{upgrade(e){e.objectStoreNames.contains(e9)&&e.deleteObjectStore(e9);let t=e.createObjectStore(e9,{keyPath:`id`});t.createIndex(`by-alias`,`node.alias`,{unique:!0}),t.createIndex(`by-clippedAt`,`clippedAt`)}})}function r9(){return t9||=n9().catch(async e=>(console.warn(`[clipboard/db] openDB failed, deleting and recreating:`,e),t9=null,await i7(g7),n9()))}async function i9(){return(await(await r9()).getAllFromIndex(e9,`by-clippedAt`)).reverse()}async function a9(e){return(await r9()).getFromIndex(e9,`by-alias`,e)}async function o9(e){await(await r9()).add(e9,e)}async function s9(e,t){let n=(await r9()).transaction(e9,`readwrite`);await n.store.delete(e),await n.store.add(t),await n.done}async function c9(e){await(await r9()).delete(e9,e)}async function l9(){await(await r9()).clear(e9)}var u9=`minigraph-clipboard-sync`;function d9(){return new BroadcastChannel(u9)}function f9(e,t){switch(t.type){case`HYDRATE`:return{items:t.items,isLoading:!1};case`ITEM_ADDED`:return{...e,items:[t.item,...e.items]};case`ITEM_REPLACED`:{let n=e.items.filter(e=>e.id!==t.previousId);return{...e,items:[t.item,...n]}}case`ITEM_REMOVED`:return{...e,items:e.items.filter(e=>e.id!==t.id)};case`ITEMS_CLEARED`:return{...e,items:[]};default:return e}}var p9=k.createContext(null);function m9({children:e}){let[t,n]=k.useReducer(f9,{items:[],isLoading:!0}),r=k.useRef(null);k.useEffect(()=>{i9().then(e=>n({type:`HYDRATE`,items:e}))},[]),k.useEffect(()=>{let e;try{e=d9()}catch{return}return r.current=e,e.onmessage=e=>{let t=e.data;switch(t.type){case`item-added`:n({type:`ITEM_ADDED`,item:t.item});break;case`item-replaced`:n({type:`ITEM_REPLACED`,item:t.item,previousId:t.previousId});break;case`item-removed`:n({type:`ITEM_REMOVED`,id:t.id});break;case`items-cleared`:n({type:`ITEMS_CLEARED`})}},()=>{e.close(),r.current=null}},[]);let i=k.useCallback(e=>{r.current?.postMessage(e)},[]),a=k.useCallback(async(e,t,r)=>{try{let a={id:crypto.randomUUID(),clippedAt:new Date().toISOString(),sourceWsPath:r.sourceWsPath,sourceLabel:r.sourceLabel,node:e,connections:t},o=await a9(e.alias);if(o)return{status:`duplicate`,existingItem:o,pendingItem:a};try{await o9(a)}catch(t){if(t instanceof DOMException&&t.name===`ConstraintError`){let t=await a9(e.alias);if(t)return{status:`duplicate`,existingItem:t,pendingItem:a}}throw t}return n({type:`ITEM_ADDED`,item:a}),i({type:`item-added`,item:a}),{status:`added`}}catch(e){return{status:`error`,message:e instanceof Error?e.message:String(e)}}},[i]),o=k.useCallback(async(e,t)=>{await s9(t,e),n({type:`ITEM_REPLACED`,item:e,previousId:t}),i({type:`item-replaced`,item:e,previousId:t})},[i]),s=k.useCallback(async e=>{await c9(e),n({type:`ITEM_REMOVED`,id:e}),i({type:`item-removed`,id:e})},[i]),c=k.useCallback(async()=>{await l9(),n({type:`ITEMS_CLEARED`}),i({type:`items-cleared`})},[i]);return L.jsx(p9.Provider,{value:{items:t.items,isLoading:t.isLoading,clipNode:a,confirmReplace:o,removeItem:s,clearAll:c},children:e})}function h9(){let e=k.useContext(p9);if(!e)throw Error(`useClipboardContext must be used inside <ClipboardProvider>`);return e}var g9=new Intl.Collator(void 0,{sensitivity:`base`,numeric:!0});function _9(e){return e.node.types[0]?.trim()||`unknown`}function eS(e,t){return g9.compare(e,t)}function tS(e){return e===`recent`||e===`connections`?`descending`:`ascending`}function nS(e,t){return t===`descending`?-e:e}function rS(e,t){let n=t.trim();if(!n)return{missing:!0,value:``};let r=e.node.properties[n];return r==null?{missing:!0,value:``}:typeof r==`string`?{missing:!1,value:r}:typeof r==`number`||typeof r==`boolean`?{missing:!1,value:String(r)}:{missing:!1,value:JSON.stringify(r)}}function iS(e,t,n,r){let i=rS(e,n),a=rS(t,n);return i.missing&&!a.missing?1:!i.missing&&a.missing?-1:nS(eS(i.value,a.value),r)}function aS(e,t){let n=t.direction??tS(t.field);return e.map((e,t)=>({item:e,originalIndex:t})).sort((e,r)=>{let i=0;switch(t.field){case`type`:i=eS(_9(e.item),_9(r.item));break;case`alias`:i=eS(e.item.node.alias,r.item.node.alias);break;case`source`:i=eS(e.item.sourceLabel,r.item.sourceLabel);break;case`connections`:i=e.item.connections.length-r.item.connections.length;break;case`property`:i=iS(e.item,r.item,t.propertyKey??``,n);break;default:i=Date.parse(e.item.clippedAt)-Date.parse(r.item.clippedAt)}return t.field!==`property`&&(i=nS(i,n)),i===0?function(e,t){return e-t}(e.originalIndex,r.originalIndex):i}).map(({item:e})=>e)}function oS(e){let t=Date.now()-new Date(e).getTime();if(t<0)return`just now`;let n=Math.floor(t/1e3);if(n<60)return`just now`;let r=Math.floor(n/60);if(r<60)return`${r} min ago`;let i=Math.floor(r/60);if(i<24)return`${i} hour${i>1?`s`:``} ago`;let a=Math.floor(i/24);return a===1?`yesterday`:a<30?`${a} days ago`:new Date(e).toLocaleDateString()}var sS={item:`_item_1ne62_1`,previewFrame:`_previewFrame_1ne62_13`,preview:`_preview_1ne62_13`,previewShell:`_previewShell_1ne62_25`,metaBlock:`_metaBlock_1ne62_29`,timestamp:`_timestamp_1ne62_35`,removeChrome:`_removeChrome_1ne62_40`,removeIcon:`_removeIcon_1ne62_71`};function cS({item:e,onRemove:t,onOpenMenu:n,onCloseMenu:r}){let{node:i,clippedAt:a,sourceLabel:o}=e;return L.jsxs(`div`,{className:sS.item,children:[L.jsxs(`div`,{className:sS.previewFrame,children:[L.jsx(`button`,{type:`button`,className:sS.removeChrome,draggable:!1,"aria-label":`Remove node ${i.alias} from clipboard`,onClick:n=>{n.stopPropagation(),r(),t(e.id)},children:L.jsx(ay,{className:sS.removeIcon,"aria-hidden":`true`,focusable:`false`})}),L.jsx(`div`,{className:sS.preview,role:`group`,draggable:!0,onDragStart:t=>{r(),function(e,t){e.effectAllowed=`copy`,e.setData(m_,t)}(t.dataTransfer,e.id)},onContextMenu:t=>{t.preventDefault(),n(e.id,t.clientX,t.clientY)},onKeyDown:t=>{if(t.key===`ContextMenu`||t.key===`F10`&&t.shiftKey){t.preventDefault();let r=t.currentTarget.getBoundingClientRect();n(e.id,Math.round(r.left+8),Math.round(r.top+8))}},tabIndex:0,"aria-label":`Drag node ${i.alias} into the graph to paste`,children:L.jsx(`div`,{className:sS.previewShell,style:ms(i.types[0]??`unknown`),children:L.jsx(ec,{alias:i.alias,nodeType:i.types[0]??`unknown`,properties:i.properties})})})]}),L.jsx(`div`,{className:sS.metaBlock,children:L.jsxs(`div`,{className:sS.timestamp,children:[`Clipped `,oS(a),` from `,o]})})]})}var lS={menu:`_menu_164vh_1`,menuItem:`_menuItem_164vh_12`},uS=16;function dS(e,t,n){let r=uS,i=Math.max(uS,n-t-uS);return Math.min(Math.max(e,r),i)}function fS({open:e,x:t,y:n,canPasteToInput:r,onPasteToInput:i,onInspect:a,onClose:o}){let s=k.useRef(null),c=k.useRef(null),l=k.useRef(null),[u,d]=k.useState({left:t,top:n});return k.useLayoutEffect(()=>{if(!e||!s.current)return;let r=s.current.getBoundingClientRect();d({left:dS(t,r.width,window.innerWidth),top:dS(n,r.height,window.innerHeight)})},[e,t,n]),k.useEffect(()=>{if(!e)return;r?c.current?.focus():l.current?.focus();let t=e=>{s.current&&!s.current.contains(e.target)&&o()},n=e=>{e.key===`Escape`&&(e.preventDefault(),o())},i=()=>o();return document.addEventListener(`pointerdown`,t),document.addEventListener(`keydown`,n),window.addEventListener(`scroll`,i,!0),window.addEventListener(`resize`,i),()=>{document.removeEventListener(`pointerdown`,t),document.removeEventListener(`keydown`,n),window.removeEventListener(`scroll`,i,!0),window.removeEventListener(`resize`,i)}},[e,r,o]),e?L.jsxs(`div`,{ref:s,className:lS.menu,style:{left:u.left,top:u.top},role:`menu`,"aria-label":`Clipboard item actions`,children:[L.jsx(`button`,{ref:c,role:`menuitem`,type:`button`,className:lS.menuItem,disabled:!r,onClick:()=>{r&&i()},children:`Paste to Input`}),L.jsx(`button`,{ref:l,role:`menuitem`,type:`button`,className:lS.menuItem,onClick:a,children:`Inspect`})]}):null}var $={sidebar:`_sidebar_1jo34_2`,header:`_header_1jo34_12`,headerTitle:`_headerTitle_1jo34_25`,clearBtn:`_clearBtn_1jo34_32`,sortBar:`_sortBar_1jo34_48`,sortMenuWrapper:`_sortMenuWrapper_1jo34_63`,sortMenuButton:`_sortMenuButton_1jo34_68`,sortButtonLabel:`_sortButtonLabel_1jo34_93`,sortButtonValue:`_sortButtonValue_1jo34_98`,sortButtonDirection:`_sortButtonDirection_1jo34_106`,sortButtonCaret:`_sortButtonCaret_1jo34_114`,sortButtonCaretOpen:`_sortButtonCaretOpen_1jo34_121`,sortPopover:`_sortPopover_1jo34_125`,sortGroup:`_sortGroup_1jo34_139`,propertySortRow:`_propertySortRow_1jo34_150`,sortGroupTitle:`_sortGroupTitle_1jo34_154`,sortOption:`_sortOption_1jo34_164`,propertyLabel:`_propertyLabel_1jo34_197`,propertyInput:`_propertyInput_1jo34_205`,itemList:`_itemList_1jo34_223`,loading:`_loading_1jo34_233`,emptyState:`_emptyState_1jo34_243`,emptyIcon:`_emptyIcon_1jo34_256`,emptyTitle:`_emptyTitle_1jo34_261`,emptyHint:`_emptyHint_1jo34_265`,inspectPanel:`_inspectPanel_1jo34_271`,inspectHeader:`_inspectHeader_1jo34_279`,inspectClose:`_inspectClose_1jo34_293`,inspectBody:`_inspectBody_1jo34_307`,dialog:`_dialog_1jo34_313`,dialogTitle:`_dialogTitle_1jo34_328`,dialogBody:`_dialogBody_1jo34_335`,dialogActions:`_dialogActions_1jo34_342`,cancelBtn:`_cancelBtn_1jo34_349`,replaceBtn:`_replaceBtn_1jo34_363`};function pS(){return L.jsxs(`div`,{className:$.emptyState,children:[L.jsx(`span`,{className:$.emptyIcon,children:`📋`}),L.jsx(`span`,{className:$.emptyTitle,children:`No items clipped yet.`}),L.jsx(`span`,{className:$.emptyHint,children:`Right-click a node in the Graph view to get started.`})]})}var mS=[{value:`recent`,label:`Recent`},{value:`type`,label:`Type`},{value:`alias`,label:`Alias`},{value:`source`,label:`Source`},{value:`connections`,label:`Connections`},{value:`property`,label:`Property`}],hS=[{value:`ascending`,label:`Ascending`},{value:`descending`,label:`Descending`}],gS=mS.reduce((e,t)=>({...e,[t.value]:t.label}),{});function _S({connected:e,onPasteToInput:t}){let n=k.useId(),r=k.useId(),i=k.useRef(null),a=h9(),[o,s]=k.useState(null),[c,l]=k.useState(null),[u,d]=k.useState(`recent`),[f,p]=k.useState(tS(`recent`)),[m,h]=k.useState(``),[g,_]=k.useState(!1),v=(e,t,n)=>{l({itemId:e,x:t,y:n})},y=()=>{l(null)},b=e=>{y(),t(e)},x=e=>{y(),s(t=>t?.id===e.id?null:e)},S=e=>{y(),s(t=>t?.id===e?null:t),a.removeItem(e)},C=()=>{y(),s(null),a.clearAll()},w=e=>{d(e),p(tS(e))};k.useEffect(()=>{let e=new Set(a.items.map(e=>e.id));c&&!e.has(c.itemId)&&l(null),o&&!e.has(o.id)&&s(null)},[a.items,c,o]),k.useEffect(()=>{if(!g)return;let e=e=>{i.current?.contains(e.target)||_(!1)},t=e=>{e.key===`Escape`&&_(!1)};return document.addEventListener(`pointerdown`,e),document.addEventListener(`keydown`,t),()=>{document.removeEventListener(`pointerdown`,e),document.removeEventListener(`keydown`,t)}},[g]);let T=k.useMemo(()=>c?a.items.find(e=>e.id===c.itemId)??null:null,[c,a.items]),ee=k.useMemo(()=>aS(a.items,{field:u,direction:f,propertyKey:m}),[a.items,f,u,m]);return L.jsxs(`div`,{className:$.sidebar,children:[L.jsxs(`div`,{className:$.header,children:[L.jsx(`span`,{className:$.headerTitle,children:`Workspace`}),a.items.length>0&&L.jsx(`button`,{className:$.clearBtn,onClick:C,"aria-label":`Clear all workspace items`,children:`Clear`})]}),a.items.length>0&&L.jsx(`div`,{className:$.sortBar,children:L.jsxs(`div`,{className:$.sortMenuWrapper,ref:i,children:[L.jsxs(`button`,{type:`button`,className:$.sortMenuButton,onClick:()=>_(e=>!e),"aria-expanded":g,"aria-controls":n,children:[L.jsx(`span`,{className:$.sortButtonLabel,children:`Sort`}),L.jsx(`span`,{className:$.sortButtonValue,children:gS[u]}),L.jsx(`span`,{className:$.sortButtonDirection,children:f===`ascending`?`Asc`:`Desc`}),L.jsx(`span`,{className:`${$.sortButtonCaret}${g?` ${$.sortButtonCaretOpen}`:``}`,"aria-hidden":`true`,children:`▾`})]}),g&&L.jsxs(`div`,{id:n,className:$.sortPopover,children:[L.jsxs(`div`,{className:$.sortGroup,role:`group`,"aria-labelledby":`${n}-field-title`,children:[L.jsx(`div`,{id:`${n}-field-title`,className:$.sortGroupTitle,children:`Sort By`}),mS.map(e=>L.jsxs(`label`,{className:$.sortOption,children:[L.jsx(`input`,{type:`radio`,name:`${n}-field`,value:e.value,checked:u===e.value,onChange:()=>w(e.value)}),L.jsx(`span`,{children:e.label})]},e.value))]}),u===`property`&&L.jsxs(`div`,{className:$.propertySortRow,children:[L.jsx(`label`,{className:$.propertyLabel,htmlFor:r,children:`Property Key`}),L.jsx(`input`,{id:r,className:$.propertyInput,value:m,onChange:e=>h(e.target.value),placeholder:`skill`,"aria-label":`Property key to sort by`})]}),L.jsxs(`div`,{className:$.sortGroup,role:`group`,"aria-labelledby":`${n}-direction-title`,children:[L.jsx(`div`,{id:`${n}-direction-title`,className:$.sortGroupTitle,children:`Sort Direction`}),hS.map(e=>L.jsxs(`label`,{className:$.sortOption,children:[L.jsx(`input`,{type:`radio`,name:`${n}-direction`,value:e.value,checked:f===e.value,onChange:()=>p(e.value)}),L.jsx(`span`,{children:e.label})]},e.value))]})]})]})}),L.jsx(`div`,{className:$.itemList,children:a.isLoading?L.jsx(`div`,{className:$.loading,children:`Loading…`}):a.items.length===0?L.jsx(pS,{}):ee.map(e=>L.jsx(cS,{item:e,onRemove:S,onOpenMenu:v,onCloseMenu:y},e.id))}),o&&L.jsxs(`div`,{className:$.inspectPanel,children:[L.jsxs(`div`,{className:$.inspectHeader,children:[L.jsxs(`span`,{children:[`Inspect node `,o.node.alias]}),L.jsx(`button`,{className:$.inspectClose,onClick:()=>s(null),"aria-label":`Close inspect panel`,children:`✕`})]}),L.jsx(`div`,{className:$.inspectBody,children:L.jsx(O,{data:{node:o.node,connections:o.connections},style:E})})]}),c&&T&&L.jsx(fS,{open:!0,x:c.x,y:c.y,canPasteToInput:e,onPasteToInput:()=>b(T),onInspect:()=>x(T),onClose:y})]})}function eC(e){let{wheelTargetRef:t,scrollRef:n,contentWrapperRef:r,currentIndex:i,totalPages:a,onNavigatePrev:o,onNavigateNext:s}=e,c=k.useRef(0),l=k.useRef(null),u=k.useRef(!1),d=k.useRef(null),f=k.useRef(o),p=k.useRef(s),m=k.useRef(i),h=k.useRef(a);k.useEffect(()=>{f.current=o}),k.useEffect(()=>{p.current=s}),k.useEffect(()=>{m.current=i}),k.useEffect(()=>{h.current=a}),k.useEffect(()=>{d.current!==null&&(clearTimeout(d.current),d.current=null),r.current&&(r.current.style.transition=`none`,r.current.style.transform=`translateY(0)`),c.current=0,l.current=null},[i]),k.useEffect(()=>{let e=t.current;if(!e)return;function i(){c.current=0,l.current=null,r.current&&(r.current.style.transition=`transform 0.28s cubic-bezier(0.25, 0.46, 0.45, 0.94)`,r.current.style.transform=`translateY(0)`)}function a(e){if(e.deltaY===0)return;let t=n.current;if(!t)return;let a=t.scrollTop<=0,o=t.scrollTop+t.clientHeight>=t.scrollHeight-1,s=e.deltaY<0,g=e.deltaY>0,_=a&&s,v=o&&g;if(!_&&!v){i();return}if(u.current)return;let y=m.current,b=h.current;if(_&&y===0||v&&y===b-1)return;let x=_?`prev`:`next`;if(l.current!==null&&l.current!==x&&i(),l.current=x,c.current+=Math.abs(e.deltaY),r.current){let e=x===`prev`?-1:1,t=c.current*.15,n=Math.min(t,18)*e;r.current.style.transition=`none`,r.current.style.transform=`translateY(${n}px)`}if(d.current!==null&&clearTimeout(d.current),d.current=setTimeout(i,180),c.current>=120){d.current!==null&&clearTimeout(d.current);let e=l.current;i(),u.current=!0,e===`prev`?f.current():p.current(),setTimeout(()=>{u.current=!1},650)}}return e.addEventListener(`wheel`,a,{passive:!0}),()=>{d.current!==null&&clearTimeout(d.current),e.removeEventListener(`wheel`,a)}},[])}var tC={helpRoot:`_helpRoot_18tja_2`,categoryNav:`_categoryNav_18tja_11`,categoryTabScroller:`_categoryTabScroller_18tja_21`,categoryTab:`_categoryTab_18tja_21`,categoryTabActive:`_categoryTabActive_18tja_71`,maximizeButton:`_maximizeButton_18tja_78`,closeButton:`_closeButton_18tja_100`,helpBody:`_helpBody_18tja_122`,emptyFallback:`_emptyFallback_18tja_130`,helpContent:`_helpContent_18tja_147`,topicLink:`_topicLink_18tja_226`,helpBodyContent:`_helpBodyContent_18tja_271`,chipStrip:`_chipStrip_18tja_276`,chipStripLabel:`_chipStripLabel_18tja_294`,topicChip:`_topicChip_18tja_310`,topicChipActive:`_topicChipActive_18tja_338`};function nC(e){return typeof e==`string`?e:typeof e==`number`?String(e):Array.isArray(e)?e.map(nC).join(``):k.isValidElement(e)?nC(e.props.children):``}function rC(e){if(!e.trim().toLowerCase().startsWith(`help `))return null;let t=e.trim().slice(5).replace(/\s*\(.*\)\s*$/,``).trim().toLowerCase();return t.length>0?t:null}function iC({activeTopic:e,onNavigate:t,onClose:n,onToggleMaximize:r,isMaximized:i,contentProfile:a=`minigraph`}){let o=k.useRef(null),s=k.useRef(null),c=k.useRef(null),l=k.useRef(null);k.useEffect(()=>{o.current&&(o.current.scrollTop=0)},[e]),k.useEffect(()=>{let e=l.current;if(!e)return;let t=e.querySelector(`[aria-current="step"]`);t&&t.scrollIntoView({block:`nearest`,inline:`nearest`,behavior:`smooth`})},[e]);let u=k.useMemo(()=>cn(a),[a]),d=k.useMemo(()=>fn(a),[a]),f=un(e,a),p=k.useMemo(()=>dn(f,a),[f,a]),m=p.length,h=k.useMemo(()=>u.find(e=>e.id===f)?.chipStripLabel??null,[f,u]),g=d.indexOf(e),_=g<0?0:g;eC({wheelTargetRef:s,scrollRef:o,contentWrapperRef:c,currentIndex:_,totalPages:d.length,onNavigatePrev:()=>t(d[_-1]??``),onNavigateNext:()=>t(d[_+1]??d[d.length-1])});let v=rn(e,a);return L.jsxs(`div`,{className:tC.helpRoot,role:`region`,"aria-label":`Help browser`,ref:s,children:[L.jsxs(`nav`,{className:tC.categoryNav,"aria-label":`Help categories`,children:[L.jsx(`div`,{className:tC.categoryTabScroller,children:u.map(e=>L.jsx(`button`,{className:[tC.categoryTab,e.id===f?tC.categoryTabActive:``].join(` `).trim(),"aria-current":e.id===f?`true`:void 0,onClick:()=>{t(dn(e.id,a)[0]??``)},children:e.label},e.id))}),r&&L.jsx(`button`,{className:tC.maximizeButton,onClick:r,"aria-label":i?`Restore help panel`:`Maximize help panel`,children:i?`⊞`:`⛶`}),n&&L.jsx(`button`,{className:tC.closeButton,onClick:n,"aria-label":`Close help panel`,children:`×`})]}),m>1&&L.jsxs(`div`,{className:tC.chipStrip,ref:l,children:[h!==null&&L.jsx(`span`,{className:tC.chipStripLabel,children:h}),p.map(n=>{let r=n===e,i=function(e,t){return e===``?`Overview`:t===`tutorials`?e.replace(/^tutorial\s+/,``):e}(n,f);return L.jsx(`button`,{className:[tC.topicChip,r?tC.topicChipActive:``].join(` `).trim(),"aria-current":r?`step`:void 0,onClick:()=>t(n),children:i},n)})]}),L.jsx(`div`,{className:tC.helpBody,ref:o,children:L.jsx(`div`,{className:tC.helpBodyContent,ref:c,children:v===null?L.jsxs(`div`,{className:tC.emptyFallback,children:[L.jsxs(`code`,{children:[`help `,e||``]}),`\xA0 not found in the local bundle.`]}):L.jsx(`div`,{className:tC.helpContent,children:L.jsx(te,{remarkPlugins:[ne],components:e===``?{li:({children:e,...n})=>{let r=rC(nC(e).trim());return r!==null&&rn(r,a)!==null?L.jsx(`li`,{...n,children:L.jsx(`button`,{className:tC.topicLink,"aria-label":`Open help topic: ${r}`,onClick:()=>t(r),children:e})}):L.jsx(`li`,{...n,children:e})}}:void 0,children:v})})})})]})}function aC({existingItem:e,pendingItem:t,onReplace:n,onCancel:r}){let i=k.useRef(null);return k.useEffect(()=>{let e=i.current;e&&!e.open&&e.showModal()},[]),L.jsxs(`dialog`,{ref:i,className:$.dialog,onClose:r,"aria-labelledby":`duplicate-dialog-title`,children:[L.jsx(`h2`,{id:`duplicate-dialog-title`,className:$.dialogTitle,children:`Duplicate Node`}),L.jsxs(`p`,{className:$.dialogBody,children:[`A clipboard item with alias `,L.jsxs(`strong`,{children:[`"`,t.node.alias,`"`]}),` already exists (clipped `,oS(e.clippedAt),`).`]}),L.jsx(`p`,{className:$.dialogBody,children:`Replace it with the new snapshot?`}),L.jsxs(`div`,{className:$.dialogActions,children:[L.jsx(`button`,{className:$.cancelBtn,onClick:r,children:`Cancel`}),L.jsx(`button`,{className:$.replaceBtn,onClick:n,children:`Replace`})]})]})}var oC={dialog:`_dialog_18jha_2`,title:`_title_18jha_20`,body:`_body_18jha_27`,label:`_label_18jha_34`,inputRow:`_inputRow_18jha_42`,input:`_input_18jha_42`,inputInvalid:`_inputInvalid_18jha_65`,extension:`_extension_18jha_69`,hint:`_hint_18jha_75`,hintError:`_hintError_18jha_82`,actions:`_actions_18jha_86`,cancelBtn:`_cancelBtn_18jha_93`,primaryBtn:`_primaryBtn_18jha_103`};function sC({defaultGraphId:e,supportsFolderPicker:t,onConfirm:n,onCancel:r}){let i=k.useRef(null),a=k.useRef(null),[o,s]=k.useState(e),[c,l]=k.useState(!1),u=k.useId(),d=k.useId(),f=k.useId(),p=o.trim(),m=ep(p),h=c&&!m;return k.useEffect(()=>{let e=i.current;e&&!e.open&&e.showModal(),a.current?.select()},[]),L.jsx(`dialog`,{ref:i,className:oC.dialog,onClose:r,"aria-labelledby":u,children:L.jsxs(`form`,{onSubmit:e=>{e.preventDefault(),l(!0),m&&n(p)},noValidate:!0,children:[L.jsx(`h2`,{id:u,className:oC.title,children:`Download graph`}),L.jsx(`label`,{className:oC.label,htmlFor:d,children:`Graph ID`}),L.jsxs(`div`,{className:oC.inputRow,children:[L.jsx(`input`,{id:d,ref:a,className:`${oC.input}${h?` ${oC.inputInvalid}`:``}`,type:`text`,value:o,onChange:e=>{s(e.target.value),l(!0)},"aria-describedby":f,"aria-invalid":h,autoComplete:`off`,spellCheck:!1,maxLength:80}),L.jsx(`span`,{className:oC.extension,"aria-hidden":`true`,children:`.json`})]}),L.jsx(`p`,{id:f,className:`${oC.hint}${h?` ${oC.hintError}`:``}`,role:h?`alert`:void 0,children:h?`A graph id uses ${_f}.`:`Saved as ${np(p||`graph-id`)}. The root node's name in the file becomes the graph id, as "export graph as" does. `+(t?`The next dialog picks the folder.`:`The browser saves it to its download folder.`)}),L.jsxs(`div`,{className:oC.actions,children:[L.jsx(`button`,{type:`button`,className:oC.cancelBtn,onClick:r,children:`Cancel`}),L.jsx(`button`,{type:`submit`,className:oC.primaryBtn,disabled:!m,children:`Download`})]})]})})}function cC({pending:e,onReplace:t,onCancel:n}){let r=k.useRef(null),i=k.useId();k.useEffect(()=>{let e=r.current;e&&!e.open&&e.showModal()},[]);let a=(e,t)=>`${e} ${t}${e===1?``:`s`}`,o=`${a(e.nodeCount,`node`)}, ${a(e.connectionCount,`connection`)}`+(e.name?`, named "${e.name}"`:``);return L.jsxs(`dialog`,{ref:r,className:oC.dialog,onClose:n,"aria-labelledby":i,children:[L.jsx(`h2`,{id:i,className:oC.title,children:`Replace the current graph?`}),L.jsxs(`p`,{className:oC.body,children:[`Importing `,L.jsxs(`strong`,{children:[`"`,e.fileName,`"`]}),` (`,o,`) replaces the draft in this session and in every member of a shared session; a graph instance is cleared.`]}),L.jsx(`p`,{className:oC.body,children:`This cannot be undone. Download or save the current graph first if you want to keep it.`}),L.jsxs(`div`,{className:oC.actions,children:[L.jsx(`button`,{type:`button`,className:oC.cancelBtn,onClick:n,children:`Cancel`}),L.jsx(`button`,{type:`button`,className:oC.primaryBtn,onClick:t,children:`Replace`})]})]})}function lC(e){return`/api/graph/import/${e}`}function uC({sessionId:e,connected:t,hasGraph:n,addToast:r}){let[i,a]=k.useState(null),[o,s]=k.useState(!1),c=t&&e!==null,l=k.useCallback(async t=>{if(e===null)r(`Could not import because the session id is not known yet.`,`error`);else{s(!0);try{let n=await fetch(lC(e),{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t.model)});n.ok||r(`Import of "${t.fileName}" refused - ${await a3(n)}`,`error`)}catch(e){r(`Import of "${t.fileName}" failed: ${e.message}`,`error`)}finally{s(!1)}}},[e,r]),u=k.useCallback(async i=>{let o=Array.from(i);if(o.length===0)return;if(!t||e===null){r(`Connect first to import a graph.`,`error`);return}if(o.length>1){r(`Drop one graph file at a time.`,`error`);return}let s=o[0],c=fy(s),u;if(c){r(c,`error`);return}try{u=JSON.parse(await dy(s))}catch(e){r(`"${s.name}" is not valid JSON: ${e.message}`,`error`);return}let d=ap(u);if(!d.ok){r(`"${s.name}" is not a graph model: ${d.error}`,`error`);return}let f={...d,fileName:s.name};n?a(f):await l(f)},[t,e,n,r,l]),d=k.useCallback(()=>{if(!i)return;let e=i;a(null),l(e)},[i,l]),f=k.useCallback(()=>a(null),[]);return{canImport:c,importFiles:u,openFilePicker:k.useCallback(()=>{if(!t||e===null){r(`Connect first to import a graph.`,`error`);return}let n=document.createElement(`input`);n.type=`file`,n.accept=`.json,application/json`,n.style.display=`none`;let i=()=>n.remove();n.addEventListener(`change`,()=>{let e=n.files;i(),e&&u(e)},{once:!0}),n.addEventListener(`cancel`,i,{once:!0}),document.body.appendChild(n),n.click()},[t,e,r,u]),pending:i,confirmPending:d,cancelPending:f,isImporting:o}}function dC(e){return h2.map(t=>({key:e(),name:t,value:``}))}function fC({addToast:e,importFiles:t,graphData:n,graphName:r}){let i=k.useRef(1),a=k.useCallback(()=>i.current++,[]),[o,s]=k.useState(!1),[c,l]=k.useState(`assemble`),[u,d]=k.useState([]),[f,p]=k.useState([]),[m,h]=k.useState(``),[g,_]=k.useState(()=>dC(a)),[v,y]=k.useState(!1),[b,x]=k.useState(null),[S,C]=k.useState(null),[w,T]=k.useState(!1),[E,ee]=k.useState(null),[D,O]=k.useState(!1),[te,ne]=k.useState(null),[A,j]=k.useState(!1),[M,N]=k.useState(null),[P,re]=k.useState(``),[ie,ae]=k.useState(!1),[F,I]=k.useState(null),[oe,L]=k.useState(null),[R,se]=k.useState(null),[z,B]=k.useState(null),[ce,le]=k.useState(!1),[ue,de]=k.useState(!1),[fe,V]=k.useState(!1),[pe,me]=k.useState(null),H=k.useRef(null),he=k.useCallback(()=>{H.current?.abort(),H.current=null},[]);k.useEffect(()=>he,[he]);let ge=k.useMemo(()=>t4(u),[u]),_e=k.useMemo(()=>new Set(u.map(e=>e.id)),[u]),et=k.useMemo(()=>n4(g,_e),[g,_e]),tt=k.useMemo(()=>function(e){let t=e.trim();return t===``?`A set name is required - it names the set and its file.`:ep(t)?null:`A set name uses ${_f}.`}(m),[m]),nt=u.length>0&&ge.size===0&&et.size===0&&tt===null&&!v&&!w,rt=k.useCallback(()=>s(!0),[]),it=k.useCallback(()=>{he(),y(!1),T(!1),ae(!1),le(!1),B(null),V(!1),de(!1),l(`assemble`),C(null),s(!1)},[he]),at=k.useCallback(e=>{j(!0),N(h4(e))},[]),U=k.useCallback(async()=>{O(!0),ne(null);try{let e=await fetch(o2,{headers:{Accept:`application/json`}});if(!e.ok){let t=await a3(e);m4(e.status,t)===`refused`?(j(!1),N(null),ne(`The deployed sets were not read - ${t}`)):(at(t),ee(null));return}ee(u4(await e.json())),j(!1),N(null)}catch(e){ne(`The deployed sets were not read: ${e.message}`)}finally{O(!1)}},[at]),ot=k.useCallback(()=>{l(`deploy`),I(null),L(null),se(null),B(null),de(!1),me(null),p([]),U()},[U]),st=k.useCallback(()=>{B(null),de(!1),l(`assemble`)},[]),ct=k.useCallback(()=>{s(!0),ot()},[ot]),lt=k.useCallback(async(t,n)=>{he();let r=new AbortController;H.current=r,I(null),ae(!0);try{let i=await g4(t);se(i);let a={"Content-Type":`application/octet-stream`,Accept:`application/json`},o=P.trim();o!==``&&(a[l2]=o);let s=await fetch(a2,{method:`POST`,headers:a,body:t,signal:r.signal});if(!s.ok){let e=await a3(s);m4(s.status,e)===`refused`?I(`"${n}" was not deployed - ${e}`):(at(e),I(`Hot deployment is off on this engine.`));return}let c=l4(await s.json());L(c),c.changed?e(`Deployed ${c.set}${c.version?` ${c.version}`:``}`,`success`):e(`${c.set} was already deployed with these bytes`,`info`),U()}catch(e){if(e.name===`AbortError`)return;I(`"${n}" was not deployed: ${e.message}`)}finally{H.current===r&&(H.current=null),ae(!1)}},[he,P,e,U,at]),ut=k.useCallback(async e=>{await lt(new Uint8Array(await e.arrayBuffer()),e.name)},[lt]),dt=k.useCallback(e=>{I(null),de(!1),B(e)},[]),ft=k.useCallback(()=>B(null),[]),pt=k.useCallback(async()=>{let t=z;if(t){le(!0),I(null);try{let n=await fetch(c2(t),{method:`POST`,headers:{Accept:`application/json`}});if(!n.ok){let e=await a3(n);m4(n.status,e)===`refused`?(I(`${t} was not undeployed - ${e}`),n.status===404&&U()):(at(e),I(`Hot deployment is off on this engine.`));return}e(`Undeployed ${t}`,`success`),L(e=>e?.set===t?null:e),U()}catch(e){I(`${t} was not undeployed: ${e.message}`)}finally{B(null),le(!1)}}},[z,e,U,at]),mt=k.useCallback(()=>{I(null),B(null),de(!0),U()},[U]),ht=k.useCallback(()=>de(!1),[]),gt=k.useCallback(async()=>{if(ue){V(!0),I(null);try{let t=await fetch(s2,{method:`POST`,headers:{Accept:`application/json`}});if(!t.ok){let e=await a3(t),n=m4(t.status,e);n===`off`?(at(e),I(`Hot deployment is off on this engine.`)):I(n===`not-served`?`The sync was not run - this engine does not serve the sync entry: its sets are held in a folder, or it is older than the entry.`:`The sync was not run - ${e}`);return}let n=d4(await t.json());me(n),L(e=>e&&n.removed.includes(e.set)?null:e),e(`Synced with ${n.store||`the deployment store`}`,`success`),U()}catch(e){I(`The sync was not run: ${e.message}`)}finally{de(!1),V(!1)}}},[ue,e,U,at]),_t=k.useCallback(async e=>{he();let t=new AbortController;H.current=t,T(!0);try{let n=await fetch(i2,{method:`POST`,headers:{"Content-Type":`application/octet-stream`,Accept:`application/json`},body:e,signal:t.signal});if(!n.ok){p([`"${e.name}" was not read - ${await a3(n)}`]);return}let r=a4(await n.json());C({fileName:e.name,set:r,file:e}),l(`inspect`)}catch(t){if(t.name===`AbortError`)return;p([`"${e.name}" was not read: ${t.message}`])}finally{H.current===t&&(H.current=null),T(!1)}},[he]),en=k.useCallback(async e=>{let t=Array.from(e);if(t.length===0)return;x(null);let n=t.filter(_2);if(n.length>0){if(t.length>1){p([`Drop one .pack file on its own to inspect it, or .json graph files to pack.`]);return}p([]),c===`deploy`?await ut(n[0]):await _t(n[0]);return}if(c===`deploy`){p([`Drop a .pack to deploy it; graph files are packed in the editor first.`]);return}let r=[],i=[];for(let e of t){let t=fy(e),n;if(t){r.push(t);continue}try{n=JSON.parse(await dy(e))}catch(t){r.push(`"${e.name}" is not valid JSON: ${t.message}`);continue}let o=ap(n);o.ok?i.push({key:a(),id:g2(e.name),label:e.name,model:o.model,name:o.name,nodeCount:o.nodeCount,connectionCount:o.connectionCount,source:`file`}):r.push(`"${e.name}" is not a graph model: ${o.error}`)}p(r),i.length>0&&d(e=>[...e,...i])},[_t,ut,c,a]),tn=n!==null,nn=k.useCallback(()=>{if(!n)return;let t=tp(r),i=ap(JSON.parse(op(n,t)));if(!i.ok){e(`The current graph cannot be packed: ${i.error}`,`error`);return}let o={key:a(),id:t,label:`current graph`,model:i.model,name:i.name,nodeCount:i.nodeCount,connectionCount:i.connectionCount,source:`draft`};x(null),d(e=>{let n=e.findIndex(e=>e.source===`draft`&&e.id===t);if(n<0)return[...e,o];let r=[...e];return r[n]=o,r})},[n,r,a,e]),rn=k.useCallback(e=>{x(null),d(t=>t.filter(t=>t.key!==e))},[]),an=k.useCallback(()=>{x(null),p([]),d([])},[]),on=k.useCallback((e,t)=>{x(null),_(n=>n.map(n=>n.key===e?{...n,...t}:n))},[]),sn=k.useCallback(()=>{_(e=>[...e,{key:a(),name:``,value:``}])},[a]),cn=k.useCallback(e=>{x(null),_(t=>t.filter(t=>t.key!==e))},[]),ln=k.useCallback(async()=>{if(!nt)return;he();let t=new AbortController;H.current=t,x(null),y(!0);let n=m.trim();try{let r=await fetch(r2,{method:`POST`,headers:{"Content-Type":`application/json`,Accept:`application/octet-stream`},body:JSON.stringify(r4(n,g,u)),signal:t.signal});if(!r.ok){x(await a3(r));return}let i=await mp(new Uint8Array(await r.arrayBuffer()),e4(n));i.saved&&e(`Graph set saved as ${i.fileName}`,`success`)}catch(e){if(e.name===`AbortError`)return;x(`Packing failed: ${e.message}`)}finally{H.current===t&&(H.current=null),y(!1)}},[nt,he,m,g,u,e]),un=nt&&!ie&&!ce&&!fe&&!A,dn=k.useCallback(async()=>{if(!un)return;he();let e=new AbortController;H.current=e,I(null),y(!0);let t=m.trim(),n=null;try{let r=await fetch(r2,{method:`POST`,headers:{"Content-Type":`application/json`,Accept:`application/octet-stream`},body:JSON.stringify(r4(t,g,u)),signal:e.signal});if(!r.ok){I(`${e4(t)} was not packed - ${await a3(r)}`);return}n=new Uint8Array(await r.arrayBuffer())}catch(e){if(e.name===`AbortError`)return;I(`Packing failed: ${e.message}`);return}finally{H.current===e&&(H.current=null),y(!1)}await lt(n,e4(t))},[un,he,m,g,u,lt]),fn=k.useCallback(async()=>{if(!S)return;let{file:e}=S;ot(),await ut(e)},[S,ot,ut]),pn=k.useCallback(async e=>{let n=S?.set.graphs.find(t=>t.id===e);n&&await t([new File([JSON.stringify(n.model)],`${e}.json`,{type:`application/json`})])},[S,t]),mn=k.useCallback(()=>{if(!S)return;let{fileName:t,set:n}=S;d(n.graphs.map(e=>({key:a(),id:e.id,label:`${e.id}.json from ${t}`,model:e.model,name:e.name,nodeCount:e.nodeCount,connectionCount:e.connectionCount,source:`set`})));let r=function(e,t){return Object.entries(e).filter(([e])=>e!==`set`&&!m2.has(e)).map(([e,n])=>({key:t(),name:e,value:n}))}(n.manifest,a);_(r.length>0?r:dC(a)),h(n.manifest.set??``),p([]),x(null),C(null),l(`assemble`);let i=n.graphs.length;e(`Editing ${t}: ${i} graph${i===1?``:`s`} and ${r.length} manifest field${r.length===1?``:`s`} loaded`,`info`)},[S,a,e]),hn=k.useCallback(()=>{C(null),l(`assemble`)},[]);return{isOpen:o,open:rt,close:it,mode:c,busy:v||w||ie||ce||fe,entries:u,entryIssues:ge,addFiles:en,fileErrors:f,canAddCurrentGraph:tn,addCurrentGraph:nn,removeEntry:rn,clearEntries:an,setName:m,setSetName:h,setNameError:tt,rows:g,rowIssues:et,updateRow:on,addRow:sn,removeRow:cn,canPack:nt,pack:ln,isPacking:v,packError:b,inspected:S,isReading:w,importInspectedGraph:pn,editInspectedSet:mn,leaveInspect:hn,openDeploy:ot,openInDeploy:ct,leaveDeploy:st,deployed:E,isListing:D,listError:te,hotDeployOff:A,offReason:M,refreshDeployed:U,expectedDigest:P,setExpectedDigest:re,deployFile:ut,deployInspected:fn,packAndDeploy:dn,canPackAndDeploy:un,isDeploying:ie,deployError:F,lastDeployment:oe,lastDigest:R,pendingUndeploy:z,requestUndeploy:dt,cancelUndeploy:ft,confirmUndeploy:pt,isUndeploying:ce,pendingSync:ue,requestSync:mt,cancelSync:ht,confirmSync:gt,isSyncing:fe,lastSync:pe}}var pC=class{constructor(){this.listeners=new Map}on(e,t){let n=e;return this.listeners.has(n)||this.listeners.set(n,new Set),this.listeners.get(n).add(t),()=>{this.listeners.get(n)?.delete(t)}}emit(e){let t=this.listeners.get(e.kind);t&&t.forEach(t=>{try{t(e)}catch(t){console.error(`[ProtocolBus] listener for '${e.kind}' threw:`,t)}})}clear(){this.listeners.clear()}},mC=`(ws-\\d+-\\d+)`,hC=RegExp(`^session ${mC} started(?:\\nCompanion endpoint: (\\/api\\/companion\\/${mC}))?$`,`i`),gC=RegExp(`^Session ${mC} started since (.+)$`),_C=RegExp(`^subscribed to ${mC}$`),ew=/^subscribed by \[(.*)]$/,tw=RegExp(`^Subscribed to ${mC}$`),nw=RegExp(`^Session unsubscribed from ${mC}$`),rw=RegExp(`^Session ${mC} not found$`),iw=RegExp(`^${mC} is not a primary session$`),aw=RegExp(`^You have already subscribed to ${mC}(?:\\nPlease do 'session reset' before subscribing to another session)?$`),ow=RegExp(`^${mC} subscribed to your session$`),sw=RegExp(`^${mC} unsubscribed from your session$`),cw=RegExp(`^Session ${mC} has closed$`);function lw(e){let t=e.trim();return t.length===0||t.startsWith(`> `)?null:t}function uw(e){return e.split(`,`).map(e=>e.trim()).filter(e=>e.length>0&&a5(e))}function dw(e){let t=lw(e);if(!t)return null;let n=t.match(hC);return n?{sessionId:n[1],companionEndpoint:n[2]??null}:null}function fw(e){let t=lw(e);if(!t)return null;let n=t.split(`
`).map(e=>e.trim()).filter(Boolean),r=n[0];if(!r)return null;let i=r.match(gC);if(!i)return null;let a=null,o=[];for(let e of n.slice(1)){let t=e.match(_C);if(t){a=t[1];continue}let n=e.match(ew);n&&(o=uw(n[1]))}return{sessionId:i[1],startedSince:i[2],subscribedTo:a,subscribers:o}}function pw(e){let t=lw(e);if(!t)return null;let n=t.match(tw);if(n)return{command:`subscribe`,status:`accepted`,sessionId:n[1],message:t};let r=t.match(nw);if(r)return{command:`unsubscribe`,status:`accepted`,sessionId:r[1],message:t};let i=t.match(rw);if(i)return{command:`subscribe`,status:`rejected`,sessionId:i[1],message:t};let a=t.match(iw);if(a)return{command:`subscribe`,status:`rejected`,sessionId:a[1],message:t};let o=t.match(aw);return o?{command:`subscribe`,status:`rejected`,sessionId:o[1],message:t}:t===`You cannot subscribe to yourself`?{command:`subscribe`,status:`rejected`,sessionId:null,message:t}:t===`Nothing to unsubscribe`?{command:`unsubscribe`,status:`rejected`,sessionId:null,message:t}:t===`Invalid session command`?{command:`unknown`,status:`rejected`,sessionId:null,message:t}:null}function mw(e){let t=lw(e);if(!t)return null;let n=t.match(ow);if(n)return{type:`subscriber-joined`,sessionId:n[1],message:t};let r=t.match(sw);if(r)return{type:`subscriber-left`,sessionId:r[1],message:t};let i=t.match(cw);return i?{type:`host-closed`,sessionId:i[1],message:t}:null}var hw=new Set([`info`,`error`,`ping`,`welcome`]);function gw(e,t){let n=[],r={msgId:e,raw:t},i=!1,a=!1,o=!1,s=!1,c=!1,l=!1,u=de(t);if(u.isJSON){let e=u.data;if(typeof e.type==`string`){let i=e.type;return n.push({...r,kind:`lifecycle`,type:i,knownType:hw.has(i),message:typeof e.message==`string`?e.message:t,time:e.time??null}),n.length>0?n:[{...r,kind:`unclassified`}]}return n.push({...r,kind:`json.response`,data:u.data}),n.length>0?n:[{...r,kind:`unclassified`}]}let d=he(t);d&&(c=!0,n.push({...r,kind:`payload.large`,apiPath:d.apiPath,byteSize:d.byteSize,filename:d.filename}));let f=function(e){let t=e.match(/You may upload .*?->\s*POST\s+(\/api\/mock\/[\w-]+)/i);return t?t[1]:null}(t);f&&(o=!0,n.push({...r,kind:`upload.invitation`,uploadPath:f}));let p=H(t);if(p&&(s=!0,n.push({...r,kind:`upload.contentPath`,uploadPath:p})),me(t)){a=!0;let e=pe(t);e&&n.push({...r,kind:`graph.link`,apiPath:e})}if(a){let e=fe(t);e&&n.push({...r,kind:`graph.exported`,graphName:e.graphName,apiPath:e.apiPath})}let m=lt(t);m&&n.push({...r,kind:`graph.mutation`,mutationType:m});let h=function(e){let t=e.match(hr);return t?{mockEntries:Number.parseInt(t[1],10),ttlMs:Number.parseInt(t[2],10)}:null}(t);h&&n.push({...r,kind:`graph.instance.created`,mockEntries:h.mockEntries,ttlMs:h.ttlMs}),t===`Graph instance cleared`&&n.push({...r,kind:`graph.instance.cleared`});let g=function(e){let t=e.match(gr);return t?{status:`completed`,elapsedMs:Number.parseInt(t[1],10)}:e.startsWith(`Graph traversal aborted`)?{status:`aborted`,elapsedMs:null}:null}(t);g&&n.push({...r,kind:`graph.run.terminal`,status:g.status,elapsedMs:g.elapsedMs});let _=function(e){return e.match(_r)?.[1]?.trim()||null}(t);_&&n.push({...r,kind:`command.error`,message:_});let v=ct(t);v&&n.push({...r,kind:`minigraph.nodeAction.textResult`,status:v.status,action:v.action,alias:v.alias,targetAlias:v.targetAlias,message:v.message}),v&&(v.action===`create-node`||v.status===`error`)&&n.push({...r,kind:`minigraph.createNode.textResult`,status:v.status,alias:v.alias,message:v.message}),t===`Session restarted`&&(l=!0,n.push({...r,kind:`session.reset`}));let y=dw(t);y&&(l=!0,n.push({...r,kind:`minigraph.session.started`,sessionId:y.sessionId,companionEndpoint:y.companionEndpoint}));let b=fw(t);b&&(l=!0,n.push({...r,kind:`minigraph.session.status`,sessionId:b.sessionId,startedSince:b.startedSince,subscribedTo:b.subscribedTo,subscribers:b.subscribers}));let x=pw(t);x&&(l=!0,n.push({...r,kind:`minigraph.session.commandResult`,command:x.command,status:x.status,sessionId:x.sessionId,message:x.message}));let S=mw(t);S&&(l=!0,n.push({...r,kind:`minigraph.session.notification`,type:S.type,sessionId:S.sessionId,message:S.message})),t.startsWith(`> `)&&(i=!0,n.push({...r,kind:`command.echo`,commandText:t.slice(2)})),ge(t)&&n.push({...r,kind:`command.helpOrDescribe`,commandText:t.slice(2)});let C=_e(t);C&&n.push({...r,kind:`command.importGraph`,graphName:C});let w=t.includes(`Invalid filename`)?{reason:`invalid-name`}:t.includes(`Expect root node name`)?{reason:`root-name-conflict`}:null;return w&&n.push({...r,kind:`graph.export.failed`,reason:w.reason}),i||a||o||s||c||l||!V(t)||n.push({...r,kind:`docs.response`,isMarkdown:!0}),n.length===0&&n.push({...r,kind:`unclassified`}),n}function _w({messages:e,bus:t}){let n=k.useRef(-1);k.useEffect(()=>{e.length>0&&(n.current=e[e.length-1].id)},[]);let r=k.useMemo(()=>{let t=new Map;for(let n of e)t.set(n.id,gw(n.id,n.raw));return t},[e]);return k.useEffect(()=>{if(e.length===0)return;let i=e.filter(e=>e.id>n.current);if(i.length!==0){n.current=e[e.length-1].id;for(let e of i){let n=r.get(e.id);if(n)for(let e of n)t.emit(e)}}},[e,t,r]),{classificationMap:r}}var eT={console:100/3,"node-edit":30,upload:30,package:30,schema:38},tT=20;function nT(e){return`${e}%`}function rT({config:e,panelName:t}){let{title:n,titleFromServer:r,wsPath:i,storageKeyPayload:o,storageKeyHistory:s,storageKeyTab:d,storageKeySavedGraphs:f,supportsUpload:p,supportsClipboard:m,supportsHelp:h,helpContentProfile:g=`minigraph`,supportsAuthoring:_,supportsGraphRun:v,supportsSessionCollaboration:y,tabs:b}=e,x=k.useMemo(()=>r?function(e,t){return t?.trim()||e}(n,t):n,[r,n,t]),S=a(),[C,w]=ie(o,``),T=ce(),[E,ee]=k.useState(()=>T.peekPendingPayload(i)),{takePendingPayload:D}=T;k.useEffect(()=>{let e=D(i);e!==null&&ee(e)},[D,i]);let O=E??C,te=k.useCallback(e=>{ee(null),w(e)},[w]),ne=k.useMemo(()=>O?N(O):{valid:!0,error:null,type:null},[O]),{toasts:j,addToast:M,removeToast:ae}=re(),F=k.useRef(new pC).current,I=ft({wsPath:i,storageKeyHistory:s,payload:O,addToast:M,bus:F,handleLocalCommand:k.useCallback(e=>pn(e,h===!0,g)!==null,[h,g])}),{classificationMap:oe}=_w({messages:I.messages,bus:F}),R=c5({enabled:y===!0,bus:F,classificationMap:oe,connected:I.connected,sendRawText:I.sendRawText,addToast:M}),se=R.state.sessionId===null?null:`/api/graph/session/${R.state.sessionId}`,{graphData:z,setGraphData:B,rightTab:le,setRightTab:ue,isRefreshing:de,refetchGraph:fe}=gt(se,M,b[0],b,d),{uploadPanelPath:V,successfulUploadPaths:pe,handleOpenUploadPanel:me,handleCloseUploadPanel:H,handleUploadSuccess:he,handleUploadError:ge,resetSuccessfulPaths:_e}=gn({addToast:M}),et=uC({sessionId:R.state.sessionId,connected:I.connected,hasGraph:z!==null,addToast:M}),[tt,nt]=k.useState(!1),rt=k.useCallback(()=>{z?nt(!0):M(`No graph to download yet.`,`info`)},[z,M]),it=k.useCallback(async e=>{if(nt(!1),z)try{let t=await fp(op(z,e),np(e));t.saved&&M(`Graph saved as ${t.fileName}`,`success`)}catch(e){M(`Download failed: ${e instanceof Error?e.message:String(e)}`,`error`)}},[z,M]),at=k.useCallback(()=>B(null),[B]);_t({bus:F,hasGraph:z!==null,connected:I.connected,refetchGraph:fe,clearGraph:at,addToast:M});let U=so({bus:F,connected:I.connected,sendRawText:I.sendRawText,addToast:M}),ot=k.useRef(null),st=k.useRef(null),ct=k.useRef(new Map),lt=k.useCallback((e,t)=>{t===null?M(e,`success`):M(e,`success`,{durationMs:6e3,action:{label:`Undo`,onClick:()=>U.undoEntry(t)}})},[M,U.undoEntry]),ut=k.useCallback(e=>{if(e.action===`edit-node`){let t=ot.current;ot.current=null,t&&t.alias===e.alias&&lt(`Updated node ${t.alias}`,U.push(ro(t)))}else if(e.action===`create-node`&&e.alias)lt(`Created node ${e.alias}`,U.push(function(e){try{return{label:`create node ${e}`,inverseCommands:[ua(e)]}}catch{return null}}(e.alias)));else if(e.action===`create-connection`){let t=st.current;st.current=null,lt(`Connected ${e.alias??``} → ${e.targetAlias??``}`,U.push(t))}else if(e.action===`delete-node`&&e.alias){let t=ct.current.get(e.alias)??null;ct.current.delete(e.alias),lt(`Deleted node ${e.alias}`,U.push(t))}},[U.push,lt]),dt=k.useRef(!1);k.useEffect(()=>{dt.current&&!I.connected&&B(null),dt.current=I.connected},[I.connected,B]);let[mt,ht]=ie(e.storageKeyHelpTopic??`help-topic-fallback`,``),[en,tn]=ie(`help-panel-open`,!1),[nn,rn]=k.useState(()=>!!h&&!en),[an,on]=k.useState(!1),sn=k.useRef(null),cn=k.useCallback(()=>{nn&&(on(!0),sn.current=setTimeout(()=>rn(!1),400))},[nn]);k.useEffect(()=>{if(!nn||an)return;let e=setTimeout(cn,3e3);return()=>clearTimeout(e)},[nn,an,cn]),k.useEffect(()=>{en&&nn&&cn()},[en,nn,cn]),k.useEffect(()=>()=>{sn.current&&clearTimeout(sn.current)},[]),k.useEffect(()=>{if(!h)return;let e=e=>{e.ctrlKey&&e.key==="`"&&(e.preventDefault(),tn(e=>!e))};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[h,tn]),mn({bus:F,setHelpTopic:ht,onTabSwitch:h?()=>tn(!0):()=>{},enabled:h===!0,contentProfile:g}),_n({bus:F,connected:I.connected,appendMessage:I.appendMessage,addToast:M});let[ln,un]=ie(`console-panel-open`,!0),dn=h9(),[fn,tr]=ie(`clipboard-sidebar-open`,!1),[nr,rr]=k.useState(null),ir=k.useCallback(e=>{let t;try{t=ma(e,z)}catch(e){M(`Paste failed: ${e instanceof Error?e.message:String(e)}`,`error`);return}I.setCommand(t.command),M(`${t.verb===`create`?`Create`:`Update`} command for "${e.node.alias}" pasted to input`,`info`)},[z,I.setCommand,M]),or=k.useCallback(e=>{let t=dn.items.find(t=>t.id===e),n;if(!t)M(`Clipboard item is no longer available. It may have been removed in another tab.`,`error`);else{try{n=ma(t,z)}catch(e){M(`Paste failed: ${e instanceof Error?e.message:String(e)}`,`error`);return}I.sendRawText(n.command)?M(`Clipboard node "${t.node.alias}" sent as ${n.verb}. Waiting for backend response.`,`info`):M(`Could not send clipboard paste command because the WebSocket is not open.`,`error`)}},[dn.items,z,I.sendRawText,M]),sr=k.useCallback(async(t,n)=>{try{let r=await dn.clipNode(t,n,{sourceWsPath:i,sourceLabel:e.label});switch(r.status){case`added`:M(`Node "${t.alias}" clipped to workspace`,`success`);break;case`duplicate`:rr({pendingItem:r.pendingItem,existingItem:r.existingItem});break;case`error`:M(`Clip failed: ${r.message}`,`error`)}}catch(e){M(`Clip failed: ${e instanceof Error?e.message:String(e)}`,`error`)}},[dn,i,e.label,M]),cr=k.useCallback(async t=>{if(t.length===0){M(`No selected nodes are available to clip.`,`info`);return}if(t.length>100){M(`Select 100 or fewer nodes to clip at once.`,`error`);return}let n={added:0,duplicates:0,failed:0};for(let r of t)if(!r.node?.alias?.trim())n.failed+=1;else try{let t=await dn.clipNode(r.node,r.connections,{sourceWsPath:i,sourceLabel:e.label});t.status===`added`&&(n.added+=1),t.status===`duplicate`&&(n.duplicates+=1),t.status===`error`&&(n.failed+=1)}catch{n.failed+=1}let r=ha(n);M(r.message,r.type)},[M,dn,e.label,i]),lr=er(f??``),{defaultName:ur,savedName:dr,resetName:fr}=ar(f?`${f}-untitled-counter`:`untitled-counter`,F,I.connected,I.connectionEpoch),pr=k.useMemo(()=>{let e=z?.nodes.find(e=>e.types.includes(`Root`)),t=typeof e?.properties?.name==`string`?e.properties.name:void 0;return t?.trim()?t:null},[z])??ur,mr=fC({addToast:M,importFiles:et.importFiles,graphData:z,graphName:pr}),hr=r8({addToast:M,sessionId:R.state.sessionId,connected:I.connected,graphData:z,graphName:pr,bus:F,sendRawText:I.sendRawText}),gr=k.useMemo(()=>function(e){return{execute(t){return e(t)}}}(I.sendRawText),[I.sendRawText]),_r=r5({bus:F,connected:I.connected,graphData:z,executor:gr,onAccepted:ut,onUserMessage:M}),ei=_r.state,W=_&&ei.status===`open`&&(ei.action===`edit-node`||ei.action===`create-node`)?ei:null,ri=_&&ei.status===`open`&&ei.action===`create-connection`?ei:null,[ii,ai]=k.useState(null),oi=W!==null||ri!==null;k.useEffect(()=>{let e=e=>{if(e.key!==`z`&&e.key!==`Z`||!(e.metaKey||e.ctrlKey)||e.shiftKey||e.altKey)return;let t=e.target;t instanceof Element&&t.closest(`input, textarea, select, [contenteditable="true"]`)||oi||U.hasEntries()&&(e.preventDefault(),U.undoLast())};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[oi,U.hasEntries,U.undoLast]);let si=k.useCallback((e,t,n)=>{ai(n??null),st.current=z?io(z,e,t):null,_r.openCreateConnection(e,t)},[_r.openCreateConnection,z]),ci=k.useCallback(e=>{if(!z)return;let t=_a(z,e);t&&(U.runCommands(t.commands),lt(`Deleted ${eo(t.removed)}`,U.push(no(t.removed))))},[z,U.push,U.runCommands,lt]),li=k.useCallback(e=>{ot.current=e,_r.openEditNode(e)},[_r.openEditNode]),ui=k.useCallback(e=>{ct.current.set(e.alias,z?ao(z,e):null),_r.deleteNode(e)},[_r.deleteNode,z]),di=I.consoleRef,fi=ln&&W===null&&V===null&&!mr.isOpen&&!hr.isOpen;k.useEffect(()=>{fi&&di.current&&(di.current.scrollTop=di.current.scrollHeight)},[fi,di]);let pi=ti({enabled:v===!0,bus:F,connected:I.connected,connectionEpoch:I.connectionEpoch,graphData:z,graphIdentity:se,isPrimary:R.isPrimary,sendRawText:I.sendRawText,addToast:M}),{handleSaveGraph:mi,handleLoadGraph:hi}=ni({bus:F,connected:I.connected,sendRawText:I.sendRawText,saveGraph:f?lr.saveGraph:null,addToast:M}),gi=k.useCallback(e=>{oe.get(e.id)?.find(e=>e.kind===`graph.link`)&&(fe(),ue(`graph`))},[oe,fe,ue]),{handleSendToJsonPath:_i}=hn({ctx:T,navigate:S,addToast:M,wsPath:i}),ea=pt(`(max-width: 768px)`),ta=W===null?V===null?mr.isOpen?`package`:hr.isOpen?`schema`:ln?`console`:null:`upload`:`node-edit`,na=k.useRef(null),ra=k.useRef(ta);k.useEffect(()=>{let e=ra.current;if(ra.current=ta,ta===null||ta===e)return;let t=requestAnimationFrame(()=>{na.current?.resize(nT(eT[ta]))});return()=>cancelAnimationFrame(t)},[ta]);let ia=!!m&&fn,aa=nT(100-(ta===null?0:eT[ta])-(ia?tT:0)),oa=k.useCallback(()=>te(P(O)),[O]),sa=k.useCallback(()=>{I.clearMessages(),B(null),_e(),fr()},[I.clearMessages,B,_e,fr]),ca=k.useCallback(()=>{let e=R.state.sessionId;e===null?M(`Could not open the upload form because the session id is not known yet.`,`error`):me(`/api/mock/${e}`)},[R.state.sessionId,me,M]),la=k.useCallback(()=>{W===null?(V!==null&&H(),hr.isOpen&&hr.close(),mr.open()):M(`Close the node editor first.`,`info`)},[W,V,H,mr.open,hr,M]),da=k.useCallback(()=>{W===null?(V!==null&&H(),hr.isOpen&&hr.close(),mr.openInDeploy()):M(`Close the node editor first.`,`info`)},[W,V,H,mr.openInDeploy,hr,M]),fa=k.useCallback((e=`input`,t=!1)=>{if(W!==null){if(!t){M(`Close the node editor first.`,`info`);return}if(W.phase===`sending`)return;_r.close()}if(V!==null&&H(),mr.isOpen){if(mr.busy){M(`Wait for the graph set to finish packing.`,`info`);return}mr.close()}hr.open(e)},[W,_r,V,H,mr,hr,M]),pa=k.useCallback(()=>fa(`input`),[fa]),ga=W!==null&&W.action===`edit-node`?Object.keys(u3).find(e=>u3[e]===W.formState.alias.trim())??null:null;return L.jsxs(`div`,{className:A.wrapper,children:[L.jsx(fo,{toasts:j,onRemove:ae}),tt&&z&&L.jsx(sC,{defaultGraphId:tp(pr),supportsFolderPicker:sp(),onConfirm:it,onCancel:()=>nt(!1)}),et.pending&&L.jsx(cC,{pending:et.pending,onReplace:et.confirmPending,onCancel:et.cancelPending}),ri!==null&&L.jsx(p8,{formState:ri.formState,phase:ri.phase,lockReason:ri.phase===`sending`?`sending`:ri.connectionLost?`disconnected`:null,serverMessage:ri.serverMessage,validationErrors:_r.validationErrors,anchor:ii,onFormStateChange:_r.updateFormState,onSubmit:_r.submit,onClose:_r.close}),L.jsxs(`header`,{className:A.header,children:[L.jsx(`h1`,{className:A.title,children:x}),L.jsxs(`div`,{className:A.headerActions,children:[f&&L.jsx(ns,{disabled:!z,defaultName:ur,savedName:dr,onSave:mi,nameExists:lr.hasGraph,connected:I.connected}),f&&lr.savedGraphs.length>0&&L.jsx(is,{savedGraphs:lr.savedGraphs,onLoad:hi,onDelete:lr.deleteGraph,connected:I.connected}),L.jsx(`button`,{className:A.panelToggle,onClick:()=>{W===null?V===null?mr.isOpen?mr.busy||(mr.close(),un(!0)):hr.isOpen?hr.busy||(hr.close(),un(!0)):un(e=>!e):(H(),un(!0)):W.phase!==`sending`&&(_r.close(),un(!0))},"aria-label":W===null?V===null?mr.isOpen?`Show console panel and close the graph-set panel`:hr.isOpen?`Show console panel and close the schema panel`:ln?`Hide console panel`:`Show console panel`:`Show console panel and close the upload form`:`Show console panel and close the node editor`,"aria-pressed":fi,title:W===null?V===null?mr.isOpen?`Closes the graph-set panel`:hr.isOpen?`Closes the schema panel`:void 0:`Closes the upload form`:`Closes the node editor`,children:`Console`}),m&&L.jsxs(`button`,{className:A.panelToggle,onClick:()=>tr(e=>!e),"aria-label":fn?`Close workspace sidebar`:`Open workspace sidebar`,"aria-pressed":fn,children:[`Workspace`,dn.items.length>0?` (${dn.items.length})`:``]}),L.jsx(es,{addToast:M,sessionCollaboration:y?R:null,onPackageGraphs:_?la:void 0,onDeployGraphs:_?da:void 0,onEditSchema:_?pa:void 0}),h&&L.jsxs(`div`,{className:A.helpButtonWrapper,children:[L.jsx(`button`,{className:`${A.helpToggle}${nn&&!an?` ${A.helpTogglePulsing}`:``}`,onClick:()=>tn(e=>!e),"aria-label":en?`Close help panel`:`Open help panel`,"aria-pressed":en,children:`?`}),nn&&L.jsxs(`div`,{className:`${A.helpHint}${an?` ${A.helpHintFading}`:``}`,onClick:cn,role:`status`,children:[L.jsx(`kbd`,{className:A.helpHintKbd,children:"Ctrl + `"}),` to toggle help`]})]})]})]}),nr&&L.jsx(aC,{existingItem:nr.existingItem,pendingItem:nr.pendingItem,onReplace:async()=>{try{await dn.confirmReplace(nr.pendingItem,nr.existingItem.id),rr(null),M(`Clipboard item "${nr.pendingItem.node.alias}" replaced`,`success`)}catch(e){M(`Replace failed: ${e instanceof Error?e.message:String(e)}`,`error`)}},onCancel:()=>{rr(null),M(`Clip cancelled`,`info`)}}),L.jsxs(u,{className:A.panelGroup,orientation:ea?`vertical`:`horizontal`,children:[ta!==null&&L.jsxs(L.Fragment,{children:[L.jsx(c,{panelRef:na,defaultSize:nT(eT[ta]),minSize:`25%`,children:W===null?V===null?mr.isOpen?L.jsx(i3,{controller:mr,supportsFolderPicker:sp()}):hr.isOpen?L.jsx(u8,{controller:hr,graphName:pr,supportsFolderPicker:sp()}):L.jsx(iy,{messages:I.messages,classificationMap:oe,onCopy:I.copyMessages,onClear:sa,consoleRef:I.consoleRef,command:I.command,onCommandChange:I.setCommand,onCommandKeyDown:I.handleKeyDown,onSend:I.sendCommand,sendDisabled:!I.connected||!I.command.trim(),inputDisabled:!I.connected,commandHistory:I.history,onGraphLinkMessage:gi,onCopyMessage:()=>M(`Copied to clipboard`,`success`),onSendToJsonPath:_i,onUploadMockData:me,successfulUploadPaths:pe}):L.jsx(n2,{uploadPath:V,onSuccess:he,onClose:H,onError:ge,description:`The JSON becomes the instance's input.body, the optional headers its input.header and the optional model variables its model.{name}. In a shared session every member's instance receives them.`,inputPathHints:pi.inputBodyPaths,inputHeaderHints:pi.inputHeaderNames},V):L.jsx(ly,{mode:W.action===`edit-node`?`edit`:`create`,formState:W.formState,phase:W.phase,lockReason:W.phase===`sending`?`sending`:W.connectionLost?`disconnected`:null,serverMessage:W.serverMessage,validationErrors:_r.validationErrors,onFormStateChange:_r.updateFormState,onSubmit:_r.submit,onClose:_r.close,onOpenSchemaPanel:ga===null?void 0:()=>fa(ga,!0)})}),L.jsx(l,{className:A.resizeHandle,"aria-label":`Resize panels`})]}),L.jsx(c,{defaultSize:aa,minSize:`20%`,children:L.jsx(lv,{tabs:b,payload:O,onChange:te,validation:ne,onFormat:oa,onUpload:p?I.uploadPayload:void 0,graphData:z,graphName:pr,activeTab:le,onTabChange:ue,onGraphRenderError:e=>M(e,`error`),onGraphDataCopySuccess:()=>M(`Graph JSON copied to clipboard!`,`success`),onGraphDataCopyError:()=>M(`Copy failed`,`error`),graphRunControls:v?{phase:pi.phase,canInstantiate:pi.canInstantiate,canUpload:pi.canUpload,canRun:pi.canRun,disabledReason:pi.disabledReason,inputBodyPaths:pi.inputBodyPaths,inputHeaderNames:pi.inputHeaderNames,onInstantiate:pi.instantiateGraph,onUpload:ca,onRun:pi.runGraph}:void 0,isGraphRefreshing:de,onClipNode:m?sr:void 0,onClipNodes:m?cr:void 0,onClipboardDrop:m?or:void 0,onImportFiles:_?et.importFiles:void 0,onImportGraph:_?et.openFilePicker:void 0,onDownloadGraph:b.includes(`graph`)?rt:void 0,onGraphImageSaved:e=>M(`Image saved as ${e}`,`success`),onGraphImageError:e=>M(`Image export failed: ${e}`,`error`),isConnected:I.connected,supportsAuthoring:_,onCreateNode:_?_r.openCreateNode:void 0,onCreateConnection:_?si:void 0,onEditNode:_?li:void 0,onDeleteNode:_?ui:void 0,onDeleteNodes:_?_r.deleteNodes:void 0,onDeleteConnections:_?ci:void 0,panelLayoutKey:`${ta??`closed`}|${fn}|${en}`,helpPanel:h&&en?((e,t)=>L.jsx(iC,{activeTopic:mt,contentProfile:g,onNavigate:ht,onClose:()=>tn(!1),onToggleMaximize:e,isMaximized:t})):void 0})}),m&&fn&&L.jsxs(L.Fragment,{children:[L.jsx(l,{className:A.resizeHandle,"aria-label":`Resize clipboard`}),L.jsx(c,{defaultSize:nT(tT),minSize:`10%`,maxSize:`40%`,children:L.jsx(_S,{connected:I.connected,onPasteToInput:ir})})]})]})]})}var iT=`Minigraph Playground`;function aT({shell:e}){return k.useEffect(()=>{document.title=iT},[]),L.jsx(B,{children:L.jsx(m9,{children:L.jsx(o,{children:F.map(t=>L.jsx(i,{path:t.path,element:L.jsx(rT,{config:t,panelName:e.config.panelName},t.path)},t.path))})})})}export{iT as PLAYGROUND_TAB_TITLE,aT as default};
//# sourceMappingURL=playground-COQ094Po.js.map