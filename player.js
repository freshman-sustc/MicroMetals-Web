"use strict";
// Generated from the approved playback manifest. Only explicit IDs resolve to a movie.
const movieRoot="https://github.com/freshman-sustc/MicroMetals-Web/releases/download/";
const movieFiles=Object.freeze({"01":"Season-01/01.mp4","02":"Season-01/02.mp4","03":"Season-01/03.mp4","04":"Season-01/04.mp4","05":"Season-01/05.mp4","06":"Season-01/06.mp4","07":"Season-01/07.mp4","08":"Season-01/08.mp4","09":"Season-01/09.mp4","10":"Season-01/10.mp4","11":"Season-01/11.mp4","12":"Season-01/12.mp4","13":"Season-01/13.mp4","14":"Season-01/14.mp4","15":"Season-01/15.mp4","16":"Season-01/16.mp4","17":"Season-01/17.mp4","18":"Season-01/18.mp4","19":"Season-01/19.mp4","20":"Season-01/20.mp4","21":"Season-01/21.mp4","22":"Season-01/22.mp4","23":"Season-01/23.mp4","24":"Season-01/24.mp4","25":"Season-01/25.mp4","26":"Season-01/26.mp4","27":"Season-01/27.mp4","28":"Season-01/28.mp4","29":"Season-01/29.mp4","30":"Season-01/30.mp4","31":"Season-02/31.mp4","32":"Season-02/32.mp4","33":"Season-02/33.mp4","34":"Season-02/34.mp4","35":"Season-02/35.mp4","36":"Season-02/36.mp4","37":"Season-02/37.mp4","38":"Season-02/38.mp4","39":"Season-02/39.mp4","40":"Season-02/40.mp4","41":"Season-02/41.mp4","42":"Season-02/42.mp4","43":"Season-02/43.mp4","44":"Season-02/44.mp4","45":"Season-02/45.mp4","46":"Season-02/46.mp4","47":"Season-02/47.mp4","48":"Season-02/48.mp4","49":"Season-02/49.mp4","50":"Season-02/50.mp4","51":"Season-02/51.mp4","52":"Season-02/52.mp4","53":"Season-02/53.mp4","54":"Season-02/54.mp4","55":"Season-02/55.mp4","56":"Season-02/56.mp4","57":"Season-02/57.mp4","58":"Frontier/58.mp4","59":"Frontier/59.mp4","60":"Frontier/60.mp4","61":"Frontier/61.mp4","62":"Frontier/62.mp4","63":"Frontier/63.mp4","64":"Frontier/64.mp4","65":"Frontier/65.mp4","66":"Frontier/66.mp4","67":"Frontier/67.mp4","68":"Frontier/68.mp4","69":"Frontier/69.mp4","70":"Frontier/70.mp4","71":"Frontier/71.mp4","72":"Frontier/72.mp4","73":"Frontier/73.mp4","74":"Addenda/74.mp4","75":"Addenda/75.mp4","76":"Addenda/76.mp4","77":"Addenda/77.mp4","78":"Addenda/78.mp4","79":"Addenda/79.mp4","80":"Addenda/80.mp4","81":"Addenda/81.mp4","82":"Addenda/82.mp4","83":"Addenda/83.mp4","84":"Reading/84.mp4","85":"Reading/85.mp4","86":"Reading/86.mp4","87":"Reading/87.mp4","88":"Reading/88.mp4","89":"Reading/89.mp4","90":"Reading/90.mp4","91":"Reading/91.mp4","92":"Reading/92.mp4","93":"Reading/93.mp4","94":"Reading/94.mp4","95":"Reading/95.mp4","96":"Reading/96.mp4","97":"Reading/97.mp4","98":"Reading/98.mp4","T01":"Specials/T01.mp4","T02":"Specials/T02.mp4","T03":"Specials/T03.mp4","T04":"Specials/T04.mp4","T05":"Specials/T05.mp4","T06":"Specials/T06.mp4","T07":"Specials/T07.mp4","T08":"Specials/T08.mp4","T09":"Specials/T09.mp4","T10":"Specials/T10.mp4","T11":"Specials/T11.mp4","T12":"Specials/T12.mp4"});
function movieSource(e){
  if(!Object.hasOwn(movieFiles,e.id))throw new RangeError("Unknown movie");
  return movieRoot+movieFiles[e.id]+(movieRoot==="media/"&&e.version?"?v="+e.version:"");
}
function watchPage(e,list){
  const pos=list.ids.indexOf(e.id),g=groupOf(e);
  const groupLink=list.route?"#/route/"+list.route.id:list.id==="saved"?"#/mine":"#/library/"+(list.id==="all"?"":list.id);
  return `<div class="watch wrap">
    <div class="watch-heading">
      <div>${backLink(groupLink,list.route?"路线 "+list.route.id:list.name)}
       <h1><small>${label(e)}</small>${safe(e.name)}</h1></div>
      <div class="actions">${fav(e,"outline")}${share(e,'data-current="1"')}${iconButton("keys","键盘快捷键","keys","outline desktop-only")}</div>
    </div>
    <div class="theater">
      <div class="screen-column">
        <div class="deck" id="deck">
          <div class="frame" id="surface">
            <video id="movie" playsinline webkit-playsinline preload="auto" poster="${tile(e)}" aria-label="${safe(e.name)}，中文配音与画内字幕">此浏览器暂时无法播放该影片。</video>
            <canvas id="lens" width="560" height="560" hidden aria-hidden="true"></canvas>
            <button class="start tool" data-act="toggle" aria-label="播放本片" hidden>${I("play",32)}</button>
            <div class="loading" role="status" hidden><i></i>正在加载</div>
            <div id="play-error" hidden><p>影片暂时无法载入，请检查网络后重试。</p>${button("retry","重新加载","history")}</div>
            <div class="zoom-tip" hidden>拖动查看细节　${button("zoom","退出放大","close","plain")}</div>
          </div>
          <div class="transport">
            <div class="timeline">
              <div class="track"><span id="buffer"></span><span id="played"></span>
                ${e.marks.map(([t])=>`<b style="left:${t/1.2}%"></b>`).join("")}
              </div><input type="range" id="scrub" min="0" max="120" step="0.0333333333" value="0" aria-label="播放进度">
              <output id="tip" hidden></output>
            </div>
            <div class="control-row">
             ${iconButton("toggle","播放","play","control","id=toggle",20)}
             ${iconButton("replay","回看 5 秒","rewind","control hide-small","",20)}
             ${iconButton("next","下一部","next","control",pos===list.ids.length-1?"disabled":"",18)}
             <span class="watch-time"><span id="now">00:00</span><b>/</b>02:00</span><span class="spring"></span>
             <div class="sound">${iconButton("mute","静音","volume","control","id=volume-btn",20)}<input id="volume" type="range" min="0" max="1" step="0.01" aria-label="音量"></div>
             <label class="speed"><span id="speed-now">1×</span><select aria-label="播放速度" id="speed">${[.5,.75,1,1.25,1.5,2].map(v=>`<option value="${v}">${v}×</option>`).join("")}</select></label>
             ${iconButton("zoom","暂停并放大","zoom","control","aria-pressed=false id=zoom-btn",19)}
             ${iconButton("wide","宽屏放映","wide","control desktop-only","aria-pressed=false",19)}
             ${iconButton("full","进入全屏","full","control","id=full-btn",20)}
            </div>
          </div>
        </div>
        <div class="readbar"><h2>定格读图</h2>${button("compare","两帧对照","layers","plain pair-open")}<span class="spring"></span>
         ${button("replay","回看 5 秒","rewind","plain mobile-rewind")}
         ${button("pin","标记画面","pin","plain")}${button("copy-time","分享此刻","share","plain")}
        </div>
        ${marks(e,true)}
        <div id="saved-points"></div>
        <div class="synopsis">
         <div class="section-head"><h2>${safe(e.short+" · "+shortTopic(e))}</h2>${sourceLink(e)}</div>
         <p>${safe(e.lead)}</p><div class="inline-links"><a href="#/film/${e.id}">作品介绍 ${I("right",14)}</a><a href="#/library/${g.id}">${g.name} ${I("right",14)}</a></div>
        </div>
      </div>
      <aside class="watchlist" aria-label="播放列表与章节">
        <div class="tabbar" role="group" aria-label="切换列表">
         <button data-act="tab" data-tab="queue" class="active" aria-pressed="true">选集 <small>${pos+1} / ${list.ids.length}</small></button><button data-act="tab" data-tab="chapters" aria-pressed="false">章节 <small>${e.chapters.length}</small></button>
        </div>
        <div class="queue-view">
          <div class="queue-title"><a href="${groupLink}">${safe(list.name)} ${I("right",14)}</a>
          <button id="autoplay" data-act="auto" role="switch" aria-checked="${state.auto}">连播<i></i></button></div>
          <div class="queue">${list.ids.map((k,i)=>{
            const v=film(k),on=k===e.id;
            return `<a class="queue-row${selected(on)}" ${on?'aria-current="true"':""} href="${safe(watchLink(k,list.id,0))}">
              <div><img width="106" height="60" src="${tile(v)}" alt="" loading="lazy">${on?`<span>${I("play",16)}</span>`:""}${progress(v)}</div>
              <div><b><small>${k}</small> ${safe(v.name)}</b><p>${safe(v.short)}　·　02:00</p></div></a>`;
          }).join("")}</div>
          ${list.route?`<div class="route-note"><small>本条路线</small><h3>${safe(list.route.title)}</h3><p>${safe(list.route.lead)}</p></div>`:""}
        </div>
        <div class="chapter-view" hidden><div class="queue-title">选择一节开始播放</div>${chapters(e,true)}</div>
      </aside>
    </div>
  </div>`;
}
function setIcon(btn,k,txt,n=20){
  if(btn.title===txt&&btn.dataset.glyph===k)return;
  btn.dataset.glyph=k;btn.title=txt;btn.setAttribute("aria-label",txt);btn.innerHTML=I(k,n);
}
function createPlayer(e,query){
  const list=getList(query.get("list")||"all",e.id);
  app.innerHTML=watchPage(e,list);
  const video=$("#movie"),deck=$("#deck"),surface=$("#surface"),scrub=$("#scrub"),tip=$("#tip"),lens=$("#lens");
  const bar=$(".timeline"),toggle=$("#toggle"),start=$(".start"),buffer=$("#buffer"),progressBar=$("#played");
  const spin=$(".loading"),error=$("#play-error"),vol=$("#volume"),pick=$("#speed");
  const cues=many("[data-chapter]"),stills=many(".marks .mark");
  const pos=list.ids.indexOf(e.id);
  const controller=new AbortController(),signal=controller.signal;
  const on=(obj,name,fn,options={})=>obj.addEventListener(name,fn,{...options,signal});
  const next=()=>{if(pos+1<list.ids.length)go(watchLink(list.ids[pos+1],list.id,0))};
  const param=Number(query.get("t"));
  const from=query.has("t")&&Number.isFinite(param)?clamp(param,0,119.965):resume(e);
  let zoomed=false,dx=.5,dy=.5,lastSaved=-1,drag=false,startAfter=false,lastChapter=-1,sourceTime=from;
  let expectPlayback=query.get("still")!=="1",busyTimer,autoTimer,hasFrame=false,willStart=false,hadError=false;
  let latestTick=0;
  function setTime(t){if(Math.abs(video.currentTime-t)>0.001)video.currentTime=clamp(t,0,119.998)}
  function chapterAt(t){let i=0;while(i+1<e.chapters.length&&e.chapters[i+1][0]<=t+.005)i++;return i}
  function savePos(force=false){
    if(comparison||!hasFrame||drag||hadError||video.readyState===0||(!force&&video.currentTime<1))return;
    const t=video.currentTime;
    if(t<.2&&!video.ended&&!latestTick)return;
    if(!force&&Math.abs(t-lastSaved)<2)return;
    state.recent[e.id]={time:t,date:Date.now(),done:video.ended||t>=119.7};
    lastSaved=t;remember();
  }
  function busy(flag){
    clearTimeout(busyTimer);
    if(!flag){spin.hidden=true;return}
    busyTimer=setTimeout(()=>{if(!hadError&&!signal.aborted)spin.hidden=false},350);
  }
  function update(t=video.currentTime){
    if(!drag)scrub.value=t;
    progressBar.style.width=(t/1.2)+"%";$("#now").textContent=clock(t);
    scrub.setAttribute("aria-valuetext",clock(t)+" / 02:00");
    const i=chapterAt(t);
    if(i!==lastChapter){
      for(const cue of cues)cue.classList.toggle("active",Number(cue.dataset.chapter)===i);
      lastChapter=i;
    }
    stills.forEach((p,j)=>p.classList.toggle("active",Math.abs(e.marks[j][0]-t)<.12&&video.paused));
  }
  function updateBuffer(){
    try{
      const ranges=video.buffered;
      let end=0;
      for(let i=0;i<ranges.length;i++)if(ranges.start(i)<=video.currentTime+.1)end=ranges.end(i);
      buffer.style.width=clamp(end/1.2,0,100)+"%";
    }catch{}
  }
  function reflect(){
    const paused=video.paused;
    setIcon(toggle,paused?"play":"pause",paused?"播放":"暂停");
    start.hidden=hadError||zoomed||(!video.ended&&(hasFrame||!paused||willStart));
    if(video.ended)setIcon(start,"history","重新播放",30);
    deck.classList.toggle("paused",paused);
    if(paused&&hasFrame)update();
  }
  function updateSound(){
    const off=video.muted||video.volume===0;
    vol.value=off?0:video.volume;
    setIcon($("#volume-btn"),off?"mute":"volume",off?"恢复声音":"静音");
    vol.style.setProperty("--vol",vol.value*100+"%");
  }
  function updateSpeed(){
    video.playbackRate=state.speed;pick.value=state.speed;$("#speed-now").textContent=state.speed+"×";
  }
  function confirmFrame(){
    if(!hasFrame&&!video.seeking&&video.readyState>=2){hasFrame=true;update();reflect()}
    if(!video.seeking){busy(false);drawLens()}
  }
  function getFocused(){
    const rect=surface.getBoundingClientRect(),dim=Math.min(rect.width,rect.height);
    const size=Math.min(276,dim*.69);
    return [rect,size];
  }
  function drawLens(){
    if(!zoomed||video.readyState<2)return;
    let [rect,size]=getFocused();
    if(!size)return;
    let w=video.videoWidth,h=video.videoHeight;
    const f=Math.min(w,size*w/rect.width/2.35);
    const x=clamp(dx*w-f/2,0,w-f),y=clamp(dy*h-f/2,0,h-f);
    const ctx=lens.getContext("2d");
    lens.hidden=false;ctx.imageSmoothingQuality="high";
    ctx.drawImage(video,x,y,f,f,0,0,lens.width,lens.height);
    lens.style.width=lens.style.height=size+"px";
    lens.style.left=clamp(dx*rect.width-size/2,0,rect.width-size)+"px";
    lens.style.top=clamp(dy*rect.height-size/2,0,rect.height-size)+"px";
  }
  function zoom(on){
    if(on&&video.readyState<1){toast("画面加载后可以放大");return}
    if(on)video.pause();
    zoomed=on;lens.hidden=!on||video.readyState<2;
    $(".zoom-tip").hidden=!on;
    surface.classList.toggle("magnified",on);
    $("#zoom-btn").setAttribute("aria-pressed",String(on));
    setIcon($("#zoom-btn"),on?"minus":"zoom",on?"退出放大":"暂停并放大",19);
    if(on)drawLens();
    reflect();
  }
  function showError(){
    if(signal.aborted)return;
    hadError=true;busy(false);error.hidden=false;start.hidden=true;
  }
  function tryPlay(){
    if(signal.aborted||hadError)return;
    if(zoomed)zoom(false);
    willStart=true;start.hidden=true;
    if(video.ended)setTime(0);
    const playPromise=video.play();
    if(playPromise)playPromise.catch(err=>{
      if(signal.aborted||err.name==="AbortError")return;
      willStart=false;busy(false);
      if(err.name==="NotAllowedError"){start.hidden=false;hasFrame=false;setIcon(start,"play","点击播放",32)}
      else showError();
    });
  }
  function activate(){
    if(hadError)return;
    if(video.paused||video.ended)tryPlay();else video.pause();
  }
  function seek(t,mode="keep"){
    if(!Number.isFinite(t))return;
    if(mode==="pause"){expectPlayback=false;willStart=false;video.pause()}
    if(video.readyState<1)sourceTime=clamp(t,0,119.965);
    setTime(t);update(clamp(t,0,120));
    if(mode==="play")tryPlay();
    if(mode==="pause"&&hasFrame)savePos(true);
    if(zoomed&&!video.seeking)drawLens();
  }
  function toggleMute(){
    if(video.volume===0)video.volume=state.volume||.8;
    video.muted=!video.muted&&Number(vol.value)>0;
    updateSound();
  }
// Pull both frames from the active video. Keep the playhead and saved progress intact.
  let comparison=null;
  const stillFrames=[];
  async function compare(){
    if(comparison||video.readyState<1||hadError){toast("影片就绪后可以对照两帧");return}
    if(zoomed)zoom(false);
    video.pause();
    clearTimeout(autoTimer);
    const ref={time:clamp(video.currentTime,0,119.966),controller:new AbortController()};
    comparison=ref;
    const abort=ref.controller.signal;
    openSheet("两帧对照", '<p class="pair-name">'+safe(label(e)+" · "+e.name)+'</p><div class="pair-grid">'+e.marks.map(([t,txt],i)=>
      '<button data-act="pair-pick" data-index="'+i+'" disabled><span class="pair-image"><span class="waiting">正在读取画面</span></span><span class="pair-label"><b>'+clock(t)+'</b><strong>'+safe(txt)+'</strong>'+I("target",17)+'</span></button>'
    ).join("")+'</div><p class="pair-advice">点任一画面即可回到对应时刻。两帧的视野、倍率或成像方式可能不同，比较尺寸前请分别核对标尺。</p>');
    sheet.addEventListener("close",()=>finishCompare(),{once:true,signal:abort});
    const panes=many(".pair-image",sheet);
    function awaitFrame(t){
      return new Promise((resolve,reject)=>{
        let timer;
        function release(ok){
          clearTimeout(timer);
          video.removeEventListener("seeked",ready);
          video.removeEventListener("loadeddata",ready);
          video.removeEventListener("error",fail);
          abort.removeEventListener("abort",fail);
          if(ok)resolve();else reject(new Error("frame"));
        }
        const fail=()=>release(false);
        const ready=()=>{if(!video.seeking&&video.readyState>=2&&Math.abs(video.currentTime-t)<.05)release(true)};
        timer=setTimeout(fail,22000);
        video.addEventListener("seeked",ready);
        video.addEventListener("loadeddata",ready);
        video.addEventListener("error",fail);
        abort.addEventListener("abort",fail,{once:true});
        setTime(t);ready();
      });
    }
    try{
      for(let i=0;i<2;i++){
        if(abort.aborted)return;
        if(!stillFrames[i]){
          await awaitFrame(e.marks[i][0]);
          if(abort.aborted)return;
          const c=document.createElement("canvas");
          c.width=video.videoWidth;c.height=video.videoHeight;
          c.getContext("2d",{alpha:false}).drawImage(video,0,0);
          c.setAttribute("role","img");c.setAttribute("aria-label",e.marks[i][1]);
          stillFrames[i]=c;
        }
        panes[i].replaceChildren(stillFrames[i]);
        panes[i].parentElement.disabled=false;
      }
    }catch{
      if(abort.aborted)return;
      for(const p of panes)if($(".waiting",p))$(".waiting",p).textContent="暂时无法读取，点击跳到这一帧";
      for(const b of many(".pair-grid button",sheet))b.disabled=false;
    }finally{
      if(!abort.aborted)setTime(ref.time);
    }
  }
  function finishCompare(pick){
    if(!comparison)return;
    const ref=comparison;comparison=null;ref.controller.abort();
    if(sheet.open)sheet.close();
    if(signal.aborted)return;
    const t=Number.isInteger(pick)?e.marks[pick][0]:ref.time;
    seek(t,"pause");
  }
  function pin(){
    if(video.readyState<1){toast("加载完成后可以添加标记");return}
    const time=clamp(Math.floor(video.currentTime*30+.001)/30+.001,0,119.9677);
    if(state.pins.some(p=>p.id===e.id&&Math.abs(p.time-time)<.03)){toast("这里已有标记");return}
    state.pins.unshift({id:e.id,time});remember();drawPins();
    toast("已标记 "+clock(time)+"，可在“我的”中查看");
  }
  function drawPins(){
    const mine=state.pins.filter(p=>p.id===e.id).sort((a,b)=>a.time-b.time);
    $("#saved-points").innerHTML=mine.length?`<div class="my-points"><a href="#/mine/pins">${I("pin",16)} 我的标记</a>${mine.map(p=>`<button data-act="seek-still" data-t="${p.time}">${clock(p.time)}</button>`).join("")}</div>`:"";
  }
  function isFull(){return document.fullscreenElement===deck||document.webkitFullscreenElement===deck}
  async function full(){
    try{
      if(isFull()){if(document.exitFullscreen)await document.exitFullscreen();else document.webkitExitFullscreen()}
      else if(deck.requestFullscreen)await deck.requestFullscreen();
      else if(deck.webkitRequestFullscreen)deck.webkitRequestFullscreen();
      else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
      else $(".watch").classList.toggle("expanded");
    }catch{if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();else toast("当前设备可横屏观看")}
  }
  function screenChange(){
    setIcon($("#full-btn"),isFull()?"small":"full",isFull()?"退出全屏":"进入全屏");
    requestAnimationFrame(drawLens);
  }
  function retry(){
    hadError=false;error.hidden=true;busy(true);
    sourceTime=video.currentTime||sourceTime;
    video.load();expectPlayback=true;tryPlay();
  }
  function queuePosition(){
    const q=$(".queue"),current=$(".queue-row.active");
    if(!q||!current)return;
    q.scrollTop+=current.getBoundingClientRect().top-q.getBoundingClientRect().top-6;
  }
  function panel(tab){
    for(const btn of many("[data-tab]")){
      const on=btn.dataset.tab===tab;
      btn.classList.toggle("active",on);
      btn.setAttribute("aria-pressed",String(on));
    }
    $(".queue-view").hidden=tab!=="queue";$(".chapter-view").hidden=tab!=="chapters";
    if(tab==="queue")queuePosition();
    else {
      const view=$(".chapter-view .chapters"),el=$(".chapter-view .active");
      if(el)view.scrollTop+=el.getBoundingClientRect().top-view.getBoundingClientRect().top-40;
    }
  }
  const handlers={
    compare,"pair-pick":el=>finishCompare(Number(el.dataset.index)),
    toggle:activate,next,full,zoom:()=>zoom(!zoomed),retry,pin,
    replay:()=>seek(video.currentTime-5,"play"),
    seek:el=>seek(Number(el.dataset.t),"play"),
    "seek-still":el=>seek(Number(el.dataset.t),"pause"),
    "copy-time":()=>copyLink(watchLink(e.id,list.id,clamp(video.currentTime,0,119.966),true),"当前画面链接已复制"),
    keys:()=>openSheet("键盘快捷键",shortcuts()),
    mute:toggleMute,
    tab:el=>panel(el.dataset.tab),
    wide:el=>{const v=$(".watch").classList.toggle("expanded");el.setAttribute("aria-pressed",String(v));el.title=v?"还原放映":"宽屏放映";el.setAttribute("aria-label",el.title);requestAnimationFrame(drawLens)},
    auto:el=>{state.auto=!state.auto;el.setAttribute("aria-checked",String(state.auto));remember();toast(state.auto?"已开启连续播放":"本片播完后停止")}
  };

  function handleKey(ev){
    const actions={
      " ":activate,k:activate,m:toggleMute,b:pin,f:full,
      ArrowLeft:()=>seek(video.currentTime-5),
      ArrowRight:()=>seek(video.currentTime+5),
      "1":()=>seek(e.marks[0][0],"pause"),
      "2":()=>seek(e.marks[1][0],"pause"),
      ",":()=>seek((Math.floor(video.currentTime*30+.001)-1)/30+.0005,"pause"),
      ".":()=>seek((Math.floor(video.currentTime*30+.001)+1)/30+.0005,"pause")
    };
    const k=ev.key.length===1?ev.key.toLowerCase():ev.key;
    if(k==="Escape"&&zoomed){zoom(false);return true}
    if(k===" "&&ev.target.closest("button,a"))return false;
    if(Object.hasOwn(actions,k)){actions[k]();return true}
    return false;
  }
  on(video,"loadedmetadata",()=>{
    if(sourceTime>0&&Math.abs(video.currentTime-sourceTime)>.033)setTime(sourceTime);
    updateSpeed();update(sourceTime);
  });
  on(video,"loadeddata",()=>{confirmFrame();if(expectPlayback&&!willStart&&video.paused)start.hidden=false});
  on(video,"canplay",confirmFrame);
  on(video,"waiting",()=>busy(true));
  on(video,"stalled",()=>{if(video.readyState<3)busy(true)});
  on(video,"error",showError);
  on(video,"play",()=>{willStart=true;clearTimeout(autoTimer);reflect()});
  on(video,"playing",()=>{hasFrame=true;willStart=false;busy(false);reflect()});
  on(video,"pause",()=>{willStart=false;busy(false);reflect();savePos(true)});
  on(video,"timeupdate",()=>{
    if(!drag&&!comparison){update();savePos();latestTick=video.currentTime}
  });
  on(video,"progress",updateBuffer);
  on(video,"seeking",()=>{if(zoomed)lens.hidden=true;if(!comparison)busy(true)});
  on(video,"seeked",()=>{if(comparison)return;confirmFrame();if(!drag){drawLens();update();savePos(true)}updateBuffer()});
  on(video,"volumechange",()=>{state.volume=video.volume;state.muted=video.muted;remember();updateSound()});
  on(video,"ended",()=>{
    savePos(true);reflect();
    if(!state.auto||pos>=list.ids.length-1)return;
    autoTimer=setTimeout(()=>{if(!signal.aborted&&video.ended&&state.auto&&!finder.open&&!sheet.open)next()},500);
  });
  on(video,"click",()=>{if(!zoomed)activate()});
  on(video,"dblclick",ev=>{if(!zoomed&&ev.pointerType!=="touch")full()});
  on(vol,"input",()=>{video.volume=Number(vol.value);video.muted=Number(vol.value)===0;updateSound()});
  on(pick,"change",()=>{state.speed=Number(pick.value);updateSpeed();remember();pick.blur()});
  on(scrub,"pointerdown",()=>{
    startAfter=!video.paused;drag=true;
    if(startAfter)video.pause();
  });
  on(scrub,"input",()=>{
    const t=Number(scrub.value);setTime(t);update(t);
    if(!drag)savePos(true);
  });
  function finishScrub(){
    if(!drag)return;
    drag=false;tip.hidden=true;
    const t=Number(scrub.value);
    seek(t,startAfter?"play":"pause");startAfter=false;
    scrub.blur();
  }
  on(scrub,"change",finishScrub);
  on(window,"pointerup",finishScrub);
  on(window,"pointercancel",finishScrub);
  on(scrub,"pointermove",ev=>{
    const r=bar.getBoundingClientRect(),frac=clamp((ev.clientX-r.left)/r.width,0,1);
    const t=frac*120;tip.hidden=false;tip.textContent=clock(t)+"　"+e.chapters[chapterAt(t)][1];
    const half=tip.offsetWidth/2;
    tip.style.left=clamp(frac*r.width,half,r.width-half)+"px";
  });
  on(scrub,"pointerleave",()=>tip.hidden=true);
  function moveLens(ev){
    if(!zoomed||ev.target.closest(".zoom-tip"))return;
    const rect=surface.getBoundingClientRect();
    dx=clamp((ev.clientX-rect.left)/rect.width,0,1);dy=clamp((ev.clientY-rect.top)/rect.height,0,1);
    drawLens();
  }
  on(surface,"pointerdown",moveLens);
  on(surface,"pointermove",moveLens);
  on(document,"fullscreenchange",screenChange);on(document,"webkitfullscreenchange",screenChange);
  on(window,"resize",drawLens);
  on(window,"pagehide",()=>savePos(true));
  on(document,"visibilitychange",()=>{if(document.hidden)savePos(true)});
  const resizer=typeof ResizeObserver!=="undefined"?new ResizeObserver(drawLens):null;
  resizer?.observe(surface);
  drawPins();update(from);updateSpeed();
  try{video.volume=state.volume;video.muted=state.muted}catch{}
  updateSound();busy(true);requestAnimationFrame(queuePosition);
  video.src=movieSource(e);
  if(expectPlayback)tryPlay();else{start.hidden=true;video.load()}
  return {
    e,list,video,handleKey,handlers,
    dispose(){
      if(signal.aborted)return;
      savePos(true);controller.abort();comparison?.controller.abort();stillFrames.length=0;resizer?.disconnect();
      clearTimeout(busyTimer);clearTimeout(autoTimer);
      video.pause();video.removeAttribute("src");video.load();
    }
  };
}
