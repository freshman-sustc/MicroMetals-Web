"use strict";
const $ = (selector, root=document) => root.querySelector(selector);
const many = (selector,root=document) => Array.from(root.querySelectorAll(selector));
const safe = s => String(s??"").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp = (v,lo,hi) => Math.min(hi, Math.max(lo, v));
const dec = n => String(n).padStart(2,"0");
const clock = t => dec(Math.floor(t/60))+":"+dec(Math.floor(t%60));
const {films,groups,routes} = window.MICROMETALS;
const indexById = xs=>new Map(xs.map(x=>[x.id,x]));
const filmMap=indexById(films),groupMap=indexById(groups),routeMap=indexById(routes);
const film = id=>filmMap.get(id);
const groupOf = e=>groupMap.get(e.group);
const label = e=>e.id.startsWith("T")?"拓展 "+e.id:"第 "+e.id+" 期";
const tile = e=>"assets/tiles/"+e.id+".webp";
const shortTopic = e=>e.topic.replace(/（[A-Za-z0-9· \-]+）$/u,"");
const allIds=films.map(f=>f.id);
const collections=[
  ["s1","第一季","金属微观组织",["methods","metals"]],
  ["s2","第二季","电子显微镜家族与高级成像",["family","imaging"]],
  ["frontier","前沿篇","电子显微镜前沿",["frontier"]],
  ["addenda","拾遗篇","电子显微镜拾遗",["addenda"]],
  ["reading","读图篇","如何读懂一张电镜照片",["reading"]],
  ["special","拓展专题","更多显微镜",["special"]]
].map(([id,name,sub,slugs])=>({id,name,sub,slugs,ids:slugs.flatMap(g=>groupMap.get(g).ids)}));
const shelves=indexById(collections);
const app=$("#content"), finder=$("#search-box"), sheet=$("#sheet");
let currentPage="home", currentSub="", player=null, heroIndex=0, toastTimer, scrollBackup={}, latestNavigation="";
const bookKey="micrometals.web.v1";
const state={saved:[],recent:{},pins:[],speed:1,volume:.85,muted:false,auto:true};
let persistent=true;
try {
  const old=JSON.parse(localStorage.getItem(bookKey)||"{}");
  if(Array.isArray(old.saved))state.saved=[...new Set(old.saved.filter(k=>film(k)))];
  if(old.recent&&typeof old.recent==="object")for(const [key,v] of Object.entries(old.recent)){
    if(film(key)&&v&&Number.isFinite(v.time)&&Number.isFinite(v.date))state.recent[key]={time:clamp(v.time,0,120),date:v.date,done:!!v.done};
  }
  if(Array.isArray(old.pins))state.pins=old.pins.filter(p=>p&&film(p.id)&&Number.isFinite(p.time)&&p.time>=0&&p.time<120);
  if([.5,.75,1,1.25,1.5,2].includes(old.speed))state.speed=old.speed;
  if(Number.isFinite(old.volume))state.volume=clamp(old.volume,0,1);
  if(typeof old.auto==="boolean")state.auto=old.auto;
  if(typeof old.muted==="boolean")state.muted=old.muted;
} catch { persistent=false; }
function remember(){
  try{localStorage.setItem(bookKey,JSON.stringify(state))}catch{persistent=false}
}
const historyIds=()=>Object.keys(state.recent).sort((a,b)=>state.recent[b].date-state.recent[a].date);
const resume=e=>{const r=state.recent[e.id];return r&&!r.done&&r.time>=3&&r.time<118?r.time:0};
const selected=(flag,cls="active")=>flag?" "+cls:"";
const iconButton=(action,labelText,icon,css="",more="",n=19)=>
  `<button type="button" class="tool ${css}" data-act="${action}" title="${safe(labelText)}" aria-label="${safe(labelText)}" ${more}>${I(icon,n)}</button>`;
function link(href,txt,icon="",css="quiet",attrs=""){
  return `<a href="${safe(href)}" class="button ${css}" ${attrs}>${icon?I(icon,18):""}${safe(txt)}</a>`;
}
const button=(action,txt,icon="",css="quiet",more="")=>`<button type="button" class="button ${css}" data-act="${action}" ${more}>${icon?I(icon,18):""}${safe(txt)}</button>`;
const fav=(e,css="")=>{
  let on=state.saved.includes(e.id);
  return iconButton("save",on?"取消收藏":"收藏本片",on?"saved":"save","favorite "+css+selected(on),`data-id="${e.id}" aria-pressed="${on}"`,20);
};
const share=(e,extra="")=>iconButton("share","分享本片","share","outline",`data-id="${e.id}" ${extra}`);
function toast(message,ms=2300){
  const box=$("#toast");
  box.textContent=message;box.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove("show"),ms);
}
function getList(key,active){
  if(key==="saved"&&state.saved.includes(active))return {id:key,name:"我的收藏",ids:state.saved};
  if(key==="all"||!key)return {id:"all",name:"全部作品",ids:allIds};
  if(key.startsWith("r-")){
    const r=routeMap.get(key.slice(2));
    if(r&&r.ids.includes(active))return {id:key,name:"路线 "+r.id,ids:r.ids,route:r};
  }
  const g=shelves.get(key)||groupMap.get(key);
  if(g&&g.ids.includes(active))return {id:key,name:g.name,ids:g.ids};
  return {id:"all",name:"全部作品",ids:allIds};
}
function watchLink(id,list="",mark=null,freeze=false){
  const q=new URLSearchParams();
  if(list&&list!=="all")q.set("list",list);
  if(mark!==null)q.set("t",Number(mark.toFixed(6)));
  if(freeze)q.set("still","1");
  return "#/watch/"+id+(q.size?"?"+q:"");
}
function play(e,list="",override=""){
  const at=resume(e);
  return link(watchLink(e.id,list),override||(at?"继续观看":"播放本期"),"play","primary");
}
const progress=e=>{
  const r=state.recent[e.id];
  return r?`<span class="progress"><i style="width:${r.done?100:r.time/1.2}%"></i></span>`:"";
};
function duration(e){
  return state.recent[e.id]?.done?I("check",12)+" 看完":resume(e)?clock(resume(e))+" 续看":"02:00";
}
function card(e,list="",spot=""){
  return `<article class="card" data-ep="${e.id}">
    <a class="poster" href="${safe(watchLink(e.id,list))}" aria-label="播放${label(e)}，${safe(e.name)}">
      <img src="${tile(e)}" alt="" loading="lazy" decoding="async" width="448" height="252">
      <span class="ep">${e.id}</span><span class="dur">${duration(e)}</span>
      <span class="hoverplay">${I("play",20)}</span>${progress(e)}
    </a>
    ${fav(e,"corner")}
    <a class="caption" href="#/film/${e.id}"><h3>${safe(e.name)}</h3>
    <p>${safe(spot||e.short+" · "+shortTopic(e))}</p></a>
  </article>`;
}
const grid=(ids,list="")=>`<div class="grid">${ids.map(k=>card(film(k),list)).join("")}</div>`;
function railHead(title,sub,href,more){
  return `<div class="section-head"><div class="section-title"><h2>${safe(title)}</h2>${sub?`<span>${safe(sub)}</span>`:""}</div>
    <div class="head-tools"><a class="text-link" href="${href}">${safe(more)} ${I("right",14)}</a>
    <div class="rail-arrows">${iconButton("rail-prev","向左浏览","left","soft","disabled",16)}${iconButton("rail-next","向右浏览","right","soft","",16)}</div>
    </div></div>`;
}
function shelf(s,keys=s.ids,txt=null,more=null,url=null){
  return `<section class="shelf" aria-label="${safe(s.name)}" data-shelf="${s.id}">
    ${railHead(s.name,txt??s.sub,url||"#/library/"+s.id,more||"全部 "+s.ids.length+" 部")}
    <div class="rail">${keys.map(id=>card(film(id),s.id)).join("")}</div>
  </section>`;
}
const features=[
 ["01","wire","金属丝断开前，最细能有多细？先看钢的断口，再看两块金子慢慢拉开时，怎样牵出一串金原子。"],
 ["37","copper","一座氧化亚铜小岛越长越高，底下的界面却几乎没动。沿着铜表面的台阶，去找消失的原子。"],
 ["55","shell","铂壳把钯核包严了吗？把 33 张投影还原成 22,344 个原子的位置，再去颗粒背面看看。"],
 ["45","gold","让激光先到，让电子晚到。把延迟调短到万亿分之一秒，看一片三角形金纳米片怎样振动。"]
];
function feature(n){
  const [id,art,copy]=features[n],e=film(id),g=groupOf(e);
  return `<div class="hero-art ${art}"><img src="assets/art/${art}.webp" fetchpriority="high" alt=""></div>
    <div class="wrap hero-inner"><div class="hero-copy" aria-live="polite" aria-atomic="true">
    <div class="kicker"><i></i>精选放映<em></em>${g.season}<b>/</b>${label(e)}</div>
    <h1>${safe(e.name)}</h1><p>${copy}</p>
    <div class="actions">${play(e)}${link("#/film/"+e.id,"作品介绍","info")}${fav(e,"outline")}</div>
    </div>
    <div class="slides">
    <div class="indicators">${features.map(([k],i)=>`<button data-act="slide" data-slide="${i}" class="dot${selected(n===i)}" aria-label="${safe(film(k).name)}" aria-pressed="${n===i}"></button>`).join("")}</div>
    ${iconButton("hero-prev","上一部精选","left","round") }${iconButton("hero-next","下一部精选","right","round")}
    </div></div>`;
}
function routeCard(r,heading="h3"){
  const ids=r.ids.map(film);
  return `<a class="route-card" href="#/route/${r.id}">
   <div class="strip">${ids.map(e=>`<img src="${tile(e)}" loading="lazy" width="160" height="90" alt="">`).join("")}</div>
   <div class="route-copy"><div class="route-meta">路线 ${r.id}<i></i>3 部 · 6 分钟</div>
   <${heading}>${safe(r.title)}</${heading}><p>${safe(r.lead)}</p><span class="route-go">${I("arrow",18)}</span></div></a>`;
}
function home(){
  const continuing=historyIds().filter(k=>resume(film(k))>0);
  return `<section class="feature" aria-label="精选作品" aria-roledescription="轮播">${feature(heroIndex)}</section>
  <div class="wrap feed">
  ${continuing.length?shelf({name:"继续观看",id:"all",ids:continuing},continuing,"上次看到这里","观看记录","#/mine/recent"):""}
  ${shelf(shelves.get("s1"))}
  ${shelf(shelves.get("s2"))}
  <section class="shelf pathways" data-shelf="routes">
  ${railHead("从一个问题出发","每条路线 3 部，6 分钟","#/routes","全部 23 条")}
  <div class="rail route-rail">${["01","02","19","08","22","23"].map(k=>routeCard(routeMap.get(k))).join("")}</div>
  </section>
  ${shelf(shelves.get("reading"))}
  ${shelf(shelves.get("frontier"))}
  ${shelf(shelves.get("addenda"))}
  ${shelf(shelves.get("special"))}
  <section class="end-feature"><div><div class="kicker"><i></i>微观金属　/　网页版播放器</div>
  <h2>把一张图，停在关键的一秒。</h2><p>每部两分钟，配有两处定格提示。沿时间轴做标记，下一次可以直接回到这幅画面。</p>
  ${link("#/player","了解播放器","wide","quiet")}</div></section>
  </div>`;
}
function pageHeading(eyebrow,title,copy,action=""){
  return `<div class="page-head"><div><div class="kicker"><i></i>${safe(eyebrow)}</div><h1>${safe(title)}</h1>
    ${copy?`<p>${safe(copy)}</p>`:""}</div>${action?`<div class="actions">${action}</div>`:""}</div>`;
}
const divider=(title,right="")=>`<div class="section-head"><h2>${safe(title)}</h2>${right}</div>`;
const tabLink=(href,key,on,title,total)=>`<a class="pill${selected(key===on)}" href="${href}${key}" ${key===on?'aria-current="page"':''}>${safe(title)}${total==null?"":`<small>${total}</small>`}</a>`;
function library(key){
  const subset=groupMap.get(key), series=shelves.get(key);
  const active=series||collections.find(s=>s.slugs.includes(key));
  const filter=series||subset;
  const line=active?active.sub:"98 期正片和 12 部拓展专题，每部 2 分钟。按期号浏览，或搜索你关心的组织和表征技术。";
  const slug=active?.id||"";
  const ids=filter?.ids||allIds;
  return `<div class="wrap inner library">
    ${pageHeading("微观金属　/　110 部 · 220 分钟",active?.name||"全部作品",line,button("search","搜索作品","search")+link(watchLink(ids[0],filter?.id||"",0),"顺序连播","list","primary"))}
    <nav class="pills" aria-label="选择系列">${tabLink("#/library/","",slug,"全部",films.length)}${collections.map(s=>tabLink("#/library/",s.id,slug,s.name,s.ids.length)).join("")}</nav>
    ${active?.slugs.length>1?`<nav aria-label="子专题" class="subnav">${tabLink("#/library/",slug,key,"整季")}${active.slugs.map(id=>tabLink("#/library/",id,key,groupMap.get(id).name)).join("")}</nav>`:""}
    ${filter?`<section>${divider(subset?.name||"本辑作品","<small>"+ids.length+" 部 · "+ids.length*2+" 分钟</small>")}${grid(ids,filter.id)}</section>`:
    collections.map(s=>`<section>${divider(s.name+' · '+s.sub,`<a class="text-link" href="#/library/${s.id}">${s.ids.length} 部 ${I('right',14)}</a>`)}${grid(s.ids,"all")}</section>`).join("")}
   </div>`;
}
function routeList(){
  return `<div class="wrap inner">${pageHeading("微观金属　/　23 条路线","从一个问题出发","从实验里遇到的一个疑问开始。每条路线只挑三部短片，用六分钟对照不同的观察方法。")}
  <div class="path-grid">${routes.map(r=>routeCard(r,"h2")).join("")}</div></div>`;
}
function backLink(href,title){
  return `<a class="text-link back" href="${safe(href)}">${I("back",16)} ${safe(title)}</a>`;
}
function seriesDetail(r){
  const list="r-"+r.id, n=Number(r.id), first=film(r.ids[0]);
  return `<div class="wrap inner narrow">${backLink("#/routes","全部路线")}
    ${pageHeading("路线 "+r.id+"　/　3 部 · 6 分钟",r.title,r.lead,link(watchLink(first.id,list,0),"从头连播","list","primary")+iconButton("share-route","分享路线","share","outline",`data-id="${r.id}"`))}
    <div class="route-list">${r.ids.map((id,i)=>{
      const e=film(id);
      return `<article><b class="step">${dec(i+1)}</b><a href="${watchLink(id,list)}" class="poster"><img src="${tile(e)}" alt="播放${safe(e.name)}"><span class="hoverplay">${I("play")}</span>${progress(e)}</a>
       <div><div class="kicker">${label(e)}　/　${safe(e.short)}</div><h2><a href="#/film/${id}">${safe(e.name)}</a></h2>
       <p>${safe(e.lead)}</p></div>${iconButton("play-in-route","播放第 "+(i+1)+" 部","play","round",`data-href="${safe(watchLink(id,list))}"`)}</article>`;
    }).join("")}</div>
    <nav class="route-next">${n>1?link("#/route/"+dec(n-1),"上一条","left","plain"):"<span></span>"}${n<routes.length?link("#/route/"+dec(n+1),"下一条路线","right","plain"):link("#/routes","全部路线","path","plain")}</nav>
  </div>`;
}

function marks(e,live=false){
  return `<div class="marks">${e.marks.map(([t,txt],i)=>{
    let attr=live?`data-act="seek-still" data-t="${t}"`:`href="${safe(watchLink(e.id,"",t,true))}"`;
    const tag=live?"button":"a";
    return `<${tag} class="mark" ${attr}><span class="focus-frame">${I("target",21)}</span><span><small>定格 ${i+1} <b>${clock(t)}</b></small><strong>${safe(txt)}</strong></span>${I("right",16)}</${tag}>`;
  }).join("")}</div>`;
}
function chapters(e,live=false){
  return `<div class="chapters">${e.chapters.map(([time,title],n)=>{
    let attr=live?`data-act="seek" data-t="${time}" data-chapter="${n}"`:`href="${safe(watchLink(e.id,"",time))}"`;
    const tag=live?"button":"a";
    return `<${tag} ${attr}><time>${clock(time)}</time><span>${safe(title)}</span></${tag}>`;
  }).join("")}</div>`;
}
const sourceLink=e=>`<a href="${safe(e.source)}" class="text-link" target="_blank" rel="noreferrer">图像与研究出处 ${I("ext",14)}</a>`;
function filmDetail(e){
  const g=groupOf(e),s=collections.find(s=>s.slugs.includes(e.group));
  const rel=routes.filter(r=>r.ids.includes(e.id));
  const list=rel.flatMap(r=>r.ids).concat(g.ids.filter(k=>film(k).short===e.short),s.ids.slice(s.ids.indexOf(e.id)+1),s.ids);
  const near=[...new Set(list.filter(k=>k!==e.id))].slice(0,5);
  return `<div class="wrap inner detail">
    ${backLink("#/library/"+s.id,s.name+" · "+s.sub)}
    <article class="intro"><a class="poster" href="${watchLink(e.id)}" aria-label="播放${safe(e.name)}"><img src="${tile(e)}" alt=""><span class="hoverplay">${I("play",25)}</span>${progress(e)}</a>
      <div><div class="kicker"><i></i>${g.season}<b>/</b>${label(e)}<em></em>02:00</div><h1>${safe(e.name)}</h1>
       <h2>${safe(e.short+" · "+shortTopic(e))}</h2>
       <p>${safe(e.lead)}</p><div class="actions">${play(e)}${fav(e,"outline")}${share(e)}</div>
      </div></article>
    <section>${divider("定格读图",sourceLink(e))}${marks(e)}</section>
    <section>${divider("章节",'<small>选择一节开始播放</small>')}${chapters(e)}</section>
    ${rel.length?`<section>${divider("相关路线")}<div class="related">${rel.map(r=>`<a href="#/route/${r.id}">${I("path")}<span>路线 ${r.id}</span><b>${safe(r.title)}</b>${I("right",15)}</a>`).join("")}</div></section>`:""}
    <section>${divider("接着看")}${grid(near)}</section></div>`;
}
function playerIntro(){
  const e=film("84");
  return `<div class="wrap inner about">
    <article class="about-intro">
    <div><div class="kicker"><i></i>微观金属　/　网页版播放器</div><h1>两分钟看一部，<br>停一秒看清楚。</h1>
    <p>金属丝能被拉到只剩一列原子吗？一张取向图里的颜色代表什么？《微观金属》用显微图、实验记录和模型动画，讲清金属里的原子、缺陷和组织怎样影响材料的性能。</p>
    <div class="actions">${link("#/watch/01?t=0","从第 01 期开始","play","primary")}${link("#/library","全部作品","collection")}</div>
    </div>
    <a class="preview-window" href="${safe(watchLink("84","reading",e.marks[0][0],true))}" aria-label="在第 84 期体验定格">
      <img src="assets/web-read.jpg" width="1440" height="962" alt="第 84 期播放器定格在单晶显微图，图像来自 Szczotok 与 Reichel，CC BY 4.0">
      <span>${I("target",18)} 体验定格读图</span>
    </a></article>
    <div class="facts">${[["110","部作品","98 期正片 · 12 部拓展"],["23","条路线","每条三部 · 六分钟"],["220","处定格","每部两次 · 对照观察"]].map(a=>`<div><strong>${a[0]}</strong> ${a[1]}<p>${a[2]}</p></div>`).join("")}</div>
    <section class="walk">
     <div><div class="kicker"><i></i>试一试　/　第 84 期</div><h2>一格，真的就是一颗晶粒吗？</h2>
      <p>这张图来自一块单晶。先拿标尺估一估方格的宽度，再看原图和红色分割图。哪些边缘来自样品本身，哪些是后加的标注？</p>
      ${marks(e)}<div class="actions">${link("#/watch/84?list=reading&t=0","看完整讲解","play","plain")}${sourceLink(e)}</div></div>
     <a href="#/watch/84?list=reading&amp;t=0" class="poster"><img src="${tile(e)}" alt="单晶里的方格，第 84 期"><span class="hoverplay">${I("play",22)}</span></a>
    </section>
    <section>${divider("怎么用这台播放器")}
    <div class="how-grid">
      ${[["search","按问题找片","搜“位错”、EBSD 或期号，点作品名看内容和来源，点封面直接播放。","检索全部作品","#/library"],
         ["path","三部一起看","从实验室里的一个疑问出发，按路线顺序播放三部影片。最后一部播完就停下。","选择一条路线","#/routes"],
         ["target","放大看，再对照","点定格提示暂停，拖动放大镜看清细节。“两帧对照”能把两处画面并排放在一起。","试试 00:17",watchLink("01","",film("01").marks[0][0],true)],
         ["save","下次接着看","把感兴趣的作品加入收藏。在“我的”中回看进度，或直接跳回你标记过的画面。","查看我的片单","#/mine"]].map(([ic,title,desc,cta,url])=>`<a href="${safe(url)}"><span>${I(ic,23)}</span><h3>${title}</h3><p>${desc}</p><b>${cta} ${I("arrow",16)}</b></a>`).join("")}
    </div></section>
    <section class="questions">${divider("播放与资料")}
      <details open><summary>在哪里看？需要安装吗？</summary><p>用手机或电脑浏览器打开本站即可。110 部作品均提供 720p 网页播放版，普通话讲述，中文字幕。点击作品才会加载对应影片。转发浏览器地址即可分享，播放器内还可以分享当前时间点。</p></details>
      <details><summary>哪些画面是实验拍到的？</summary><p>系列结合电镜实拍、文献图表和原理示意。实拍照片里的标尺对应拍摄条件，动画里的距离和颜色只作说明。通过作品页或播放页的“图像与研究出处”查看论文、图号及许可。做定量分析请回到原始数据。</p></details>
      <details><summary>讲述与声音是怎样制作的？</summary><p>系列使用中文 AI 合成语音，部分采用双人对谈。研究出处、图像处理和声音说明随各期资料列出。</p></details>
      <details><summary>有哪些快捷键？</summary>${shortcuts()}</details>
      <details><summary>收藏、进度和标记保存在哪里？</summary><p>这些记录保存在当前设备的浏览器里。本站不要求账号，没有跨设备同步。清除站点数据或使用隐私窗口可能让记录丢失。关闭连播、调整音量和倍速的选择也会保存在本机。</p></details>
    </section>
  </div>`;
}
function shortcuts(){
  return `<div class="keymap">${[["Ctrl K","搜索作品"],["空格 / K","播放或暂停"],["← / →","退后或前进 5 秒"],["， / 。","暂停后逐帧查看"],["1 / 2","跳到两处定格"],["B","标记当前画面"],["M","静音或恢复声音"],["F","切换全屏"],["Esc","关闭弹窗或放大镜"]].map(([key,txt])=>`<div><kbd>${key}</kbd><span>${txt}</span></div>`).join("")}</div>`;
}
function empty(title,desc,icon="collection"){
  return `<div class="empty">${I(icon,34)}<h2>${safe(title)}</h2><p>${safe(desc)}</p>${link("#/library","浏览全部作品","cards")}</div>`;
}
function mine(key){
  const on=["pins","recent"].includes(key)?key:"saved";
  const records=historyIds(),saved=state.saved;
  let body,onCount;
  if(on==="saved"){
    body=saved.length?grid(saved,"saved"):empty("收藏喜欢的作品","按一下作品旁的书签，就可以在这里找到它。","save");
    onCount=saved.length;
  }
  if(on==="recent"){
    body=records.length?grid(records):empty("还没有观看记录","播放过的作品会出现在这里。","history");
    onCount=records.length;
  }
  if(on==="pins"){
    onCount=state.pins.length;
    body=onCount?`<div class="pin-grid">${state.pins.map((p,i)=>{
     const e=film(p.id), chapter=e.chapters.filter(([t])=>t<=p.time).at(-1);
     return `<article><a href="${safe(watchLink(e.id,"",p.time,true))}"><img src="${tile(e)}" alt=""><div><small>${e.id} 　/　${clock(p.time)}</small>
     <h3>${safe(e.name)}</h3><p>${safe(chapter?.[1])}</p></div></a>${iconButton("remove-pin","删除标记","close","soft",`data-index="${i}"`,16)}</article>`;
    }).join("")}</div>`:empty("还没有画面标记","播放时点“标记”，保存你想再看的那一秒。","pin");
  }
  return `<div class="wrap inner my">
    ${pageHeading("微观金属　/　个人片单","我的",persistent?"收藏和观看记录仅保存在当前浏览器。":"当前浏览器限制了本地存储，记录仅在本次浏览中保留。",on==="saved"&&saved.length?link(watchLink(saved[0],"saved",0),"连播收藏","list","primary"):"")}
    <div class="mine-top"><nav class="pills">${tabLink("#/mine/","saved",on,"收藏",saved.length)}${tabLink("#/mine/","recent",on,"观看记录",records.length)}${tabLink("#/mine/","pins",on,"画面标记",state.pins.length)}</nav>
    ${onCount?button("clear-mine","清空"+({saved:"收藏",recent:"记录",pins:"标记"}[on]),"bin","plain",`data-set="${on}"`):""}</div>
    ${body}
  </div>`;
}
const fold=s=>String(s).normalize("NFKC").toLowerCase().replace(/[\s·‐‑‒–—_．.,:()（）｜/-]/g,"");
const keywords=films.map(e=>[e,[e.id,e.name,e.short,e.topic,e.words,e.lead,e.chapters.map(x=>x[1]).join(" "),e.marks.map(x=>x[1]).join(" "),groupOf(e).name].map(fold)]);
function matches(q){
  const word=fold(q);
  if(!word)return [];
  const qid=word.match(/^(?:第|ep|拓展)?(t?)(\d{1,2})(?:期|集)?$/);
  if(qid){
    const k=(qid[1]||word.startsWith("拓展")?"T":"")+dec(Number(qid[2]));
    return film(k)?[film(k)]:[];
  }
  const tokens=q.trim().split(/\s+/u).map(fold).filter(Boolean);
  return keywords.map(([e,cols])=>{
    let score=0;
    for(const token of tokens){
      const i=cols.findIndex(v=>v.includes(token));
      if(i<0)return null;
      score+=20-i+(cols[2]===token?20:0)+(cols[1]===token?25:0);
    }
    return [e,score];
  }).filter(Boolean).sort((a,b)=>b[1]-a[1]).map(r=>r[0]);
}
function updateResults(q){
  const word=q.trim(),found=matches(word);
  const filtered=word?found:["01","04","84","91"].map(film);
  const text=word?found.length+" 部相关作品":"可以从这里开始";
  $("#result-count").textContent=text;
  $("#hot").hidden=!!word;
  $("#result-list").innerHTML=filtered.length?filtered.map(e=>`<div class="hit"><a href="#/film/${e.id}"><img src="${tile(e)}" width="94" height="53" loading="lazy" alt="">
    <div><b><small>${e.id}</small> ${safe(e.name)}</b><p>${safe(e.short+" · "+shortTopic(e))}</p></div></a>
    <a class="tool round" href="${watchLink(e.id)}" aria-label="播放${safe(e.name)}" title="播放">${I("play",15)}</a></div>`).join(""):`<div class="no-results">没有匹配的作品。试试“晶界”、SEM 或 84。</div>`;
  $("#result-list").scrollTop=0;
}
function openSearch(){
  if(finder.open)return;
  $("#search-inside").innerHTML=`<div class="find-bar">${I("search",24)}<input type="search" id="query" aria-label="搜索片名、期号或技术" placeholder="搜索片名、期号或技术" maxlength="80" autocomplete="off" enterkeyhint="search">${iconButton("dismiss","关闭搜索","close","soft")}</div>
  <div id="hot">${["位错","断口","晶界","EBSD","STEM","偏析"].map(w=>`<button data-act="suggest">${w}</button>`).join("")}</div>
  <div id="result-count" role="status"></div><div id="result-list"></div>`;
  updateResults("");finder.showModal();$("#query").focus();
}
