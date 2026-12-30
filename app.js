"use strict";
const topTools=$("#header-tools");
topTools.innerHTML=`<button class="search-button" data-act="search" aria-label="搜索作品" title="搜索作品 Ctrl K">${I("search",19)}<span>搜索片名、技术或期号</span><kbd>Ctrl K</kbd></button>
<em></em><a class="my-link" href="#/mine" data-nav="mine" aria-label="我的片单">${I("user",23)}<span>我的</span></a>`;
const landingTitle=document.title;
const positionCache=new Map();
let handledHash="",railCleanup=null;
if("scrollRestoration" in history)history.scrollRestoration="manual";
function openSheet(title,body){
  $("#sheet-body").innerHTML=`<div class="sheet-top"><h2 id="sheet-heading">${safe(title)}</h2>${iconButton("dismiss","关闭弹窗","close","soft")}</div>${body}`;
  if(!sheet.open)sheet.showModal();
}
async function copyLink(hash,message="链接已复制"){
  const url=location.origin+location.pathname.replace(/index\.html$/,"")+hash;
  try{
    await navigator.clipboard.writeText(url);toast(message);
  }catch{
    openSheet("复制链接",`<p>把下方链接分享给朋友。</p><input aria-label="分享链接" readonly class="share-url" value="${safe(url)}">`);
    $(".share-url").select();
  }
}
function setNavigation(page){
  const key=({watch:"library",route:"routes",film:"library"})[page]||page;
  for(const a of many("[data-nav]")){
    const on=a.dataset.nav===key;
    a.classList.toggle("active",on);
    if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
  }
}
function display(key,sub,query){
  const e=film(sub);
  currentPage=key;currentSub=sub;
  let title="";let html=null;
  switch(key){
    case "library":title=shelves.get(sub)?.name||groupMap.get(sub)?.name||"全部作品";html=library(sub);break;
    case "routes":title="选片路线";html=routeList();break;
    case "route":{
      const r=routeMap.get(sub);
      if(r){title=r.title;html=seriesDetail(r)}
      break;
    }
    case "player":title="网页版播放器";html=playerIntro();break;
    case "mine":title="我的片单";html=mine(sub);break;
    case "film":if(e){title=e.id+" · "+e.name;html=filmDetail(e)}break;
    case "watch":if(e){title=e.id+" · "+e.name;player=createPlayer(e,query)}break;
    case "home":html=home();break;
  }
  if(html!==null)app.innerHTML=html;
  else if(!player){
    title="找不到作品";app.innerHTML=`<div class="inner wrap">${empty("没有找到这个页面","请检查分享的地址，或者从全部作品中重新选择。","search")}</div>`;
  }
  setNavigation(key);document.body.classList.toggle("watching",key==="watch");
  document.title=title?title+" | 微观金属":landingTitle;
}
function saveScroll(){
  if(!handledHash)return;
  const rows={};
  for(const sec of many(".shelf[data-shelf]"))rows[sec.dataset.shelf]=$(".rail",sec).scrollLeft;
  positionCache.set(handledHash,{top:scrollY,rows});
}
function setupRails(rows){
  const controller=new AbortController();
  const fns=[];
  many(".rail").forEach(rail=>{
    const sec=rail.closest(".shelf"),left=$("[data-act='rail-prev']",sec),right=$("[data-act='rail-next']",sec);
    function set(){
      const full=rail.scrollWidth<=rail.clientWidth+3;
      $(".rail-arrows",sec).classList.toggle("invisible",full);
      left.disabled=rail.scrollLeft<=3;
      right.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-3;
    }
    if(rows[sec.dataset.shelf])rail.scrollLeft=rows[sec.dataset.shelf];
    rail.addEventListener("scroll",set,{passive:true,signal:controller.signal});
    set();fns.push(set);
  });
  window.addEventListener("resize",()=>fns.forEach(fn=>fn()),{signal:controller.signal});
  const banner=$(".feature");
  if(banner){
    let x=0,y=0;
    banner.addEventListener("touchstart",ev=>{x=ev.touches[0].clientX;y=ev.touches[0].clientY},{passive:true,signal:controller.signal});
    banner.addEventListener("touchend",ev=>{
      const dx=ev.changedTouches[0].clientX-x,dy=ev.changedTouches[0].clientY-y;
      if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*2)showSlide(heroIndex+(dx<0?1:-1));
    },{passive:true,signal:controller.signal});
  }
  return ()=>controller.abort();
}
function mount(restore=false){
  if(finder.open)finder.close();if(sheet.open)sheet.close();
  const hash=location.hash||"#/";
  const [parts,params]=hash.slice(1).split("?",2);
  const path=parts.split("/").filter(Boolean);
  const key=path[0]||"home",sub=path[1]||"";
  if(player){player.dispose();player=null}
  if(railCleanup){railCleanup();railCleanup=null}
  clearTimeout(toastTimer);$("#toast").classList.remove("show");
  const prev=restore?positionCache.get(hash):null;
  handledHash=hash;
  display(key,sub,new URLSearchParams(params));
  if(key==="home")railCleanup=setupRails(prev?.rows||{});
  if(document.activeElement!==document.body)app.focus({preventScroll:true});
  window.scrollTo(0,prev?.top||0);
}
function go(hash){
  if(!/^#\/[a-zA-Z0-9/?=&._%-]*$/.test(hash))return;
  saveScroll();
  if(location.hash!==hash)history.pushState({}, "", hash);
  mount();
}
function hashNavigation(){
  if(handledHash===(location.hash||"#/"))return;
  saveScroll();mount(true);
}
window.addEventListener("popstate",hashNavigation);
window.addEventListener("hashchange",hashNavigation);
function showSlide(i){
  const prev=document.activeElement?.dataset.act;
  heroIndex=(i+features.length)%features.length;
  $(".feature").innerHTML=feature(heroIndex);
  if(["slide","hero-next","hero-prev"].includes(prev))$(prev==="slide"?".dot.active":`[data-act="${prev}"]`,$(".feature"))?.focus({preventScroll:true});
}
function changeSaved(id){
  const e=film(id);if(!e)return;
  const at=state.saved.indexOf(id);
  if(at<0)state.saved.unshift(id);else state.saved.splice(at,1);
  remember();
  if(currentPage==="mine"){saveScroll();mount(true)}
  else for(const b of many(`[data-act="save"][data-id="${id}"]`)){
    const on=at<0;
    b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));
    setIcon(b,on?"saved":"save",on?"取消收藏":"收藏本片");
  }
  toast(at<0?"已加入我的收藏":"已取消收藏");
}
function askClear(group){
  const name=({saved:"收藏",recent:"观看记录",pins:"画面标记"})[group];
  if(!name)return;
  openSheet("清空"+name+"？",`<p>将删除此浏览器内的全部${name}，其他记录会保留。</p>
  <div class="actions">${button("dismiss","取消")}${button("confirm-clear","确认清空","bin","danger",`data-set="${group}"`)}</div>`);
}
function onAction(name,b){
  const d=b.dataset;
  if(player&&Object.hasOwn(player.handlers,name)){player.handlers[name](b);return}
  switch(name){
    case "search":openSearch();break;
    case "share-site":
      openSheet("分享微观金属",'<div class="share-card"><img src="assets/qr.png" width="218" height="218" alt="扫描二维码打开放映厅"><h3>微观金属 · MicroMetals</h3><p>110 部科学短片，在浏览器里直接看。</p><div>'+button("copy-site","复制网址","copy","primary")+link("assets/qr.png","查看二维码","ext","quiet",'target="_blank" rel="noopener"')+'</div></div>');
      break;
    case "copy-site":sheet.close();copyLink("","放映厅网址已复制");break;
    case "save":changeSaved(d.id);break;
    case "suggest":$("#query").value=b.textContent;updateResults(b.textContent);$("#query").focus();break;
    case "dismiss":b.closest("dialog")?.close();break;
    case "share":copyLink(player?watchLink(d.id,player.list.id,0):"#/film/"+d.id,"作品链接已复制");break;
    case "share-route":copyLink("#/route/"+d.id,"路线链接已复制");break;
    case "slide":showSlide(Number(d.slide));break;
    case "hero-prev":showSlide(heroIndex-1);break;
    case "hero-next":showSlide(heroIndex+1);break;
    case "rail-prev":case "rail-next":{
      const rail=$(".rail",b.closest(".shelf"));
      const distance=rail.clientWidth+parseFloat(getComputedStyle(rail).columnGap||0);
      rail.scrollBy({left:(name==="rail-next"?1:-1)*distance,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});break;
    }
    case "play-in-route":go(d.href);break;
    case "remove-pin":state.pins.splice(Number(d.index),1);remember();saveScroll();mount(true);toast("已删除标记");break;
    case "clear-mine":askClear(d.set);break;
    case "confirm-clear":
      if(d.set==="recent")state.recent={};
      else if(d.set==="saved"||d.set==="pins")state[d.set]=[];
      else return;
      remember();mount();break;
  }
}
document.addEventListener("click",ev=>{
  if(ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
  if(ev.target===sheet||ev.target===finder){
    const r=ev.target.getBoundingClientRect();
    if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)ev.target.close();
    return;
  }
  const a=ev.target.closest("a[href]");
  if(a&&!a.target){
    const href=a.getAttribute("href");
    if(href.startsWith("#/")){ev.preventDefault();go(href);return}
    if(href==="#content"){ev.preventDefault();app.focus();return}
  }
  const b=ev.target.closest("[data-act]");
  if(b&&!b.disabled)onAction(b.dataset.act,b);
});
document.addEventListener("input",ev=>{if(ev.target.id==="query")updateResults(ev.target.value)});
document.addEventListener("keydown",ev=>{
  if(ev.isComposing||ev.defaultPrevented)return;
  if(sheet.open)return;
  if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==="k"){ev.preventDefault();openSearch();return}
  if(finder.open){
    if(ev.key==="Escape"){ev.preventDefault();finder.close();return}
    if(ev.target.id==="query"&&ev.key==="Enter"){$(".hit a")?.click();ev.preventDefault()}
    if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){
      const links=[$("#query"),...many(".hit a:first-child")],dir=ev.key==="ArrowDown"?1:-1;
      const n=(links.indexOf(ev.target)+dir+links.length)%links.length;
      links[n]?.focus();ev.preventDefault();
    }
    return;
  }
  if(ev.metaKey||ev.altKey||ev.ctrlKey||ev.target.closest('input,select,textarea,[contenteditable]'))return;
  if(ev.key==="/"){openSearch();ev.preventDefault();return}
  if(player&&player.handleKey(ev))ev.preventDefault();
  if(currentPage==="home"&&ev.target.closest(".feature")&&(ev.key==="ArrowRight"||ev.key==="ArrowLeft")){
    ev.preventDefault();showSlide(heroIndex+(ev.key==="ArrowRight"?1:-1));
  }
});
mount();
