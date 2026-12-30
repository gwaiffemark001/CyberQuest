"use strict";
(() => {
  const DATA_URL = "./data/curriculum.json";
  const STORAGE_KEY = "cyberquest.progress.v1";
  const root = document.getElementById("view-root");
  const careerNav = document.getElementById("career-nav");
  const moduleNav = document.getElementById("module-nav");
  const state = { data:null, pathId:"pentest", moduleId:null, progress:{done:[],answers:{},evidence:{}} };
  const $ = (selector, scope=document) => scope.querySelector(selector);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const moduleById = id => state.data.modules.find(m => m.id === id);
  const activePath = () => state.data.paths.find(p => p.id === state.pathId);
  function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600);}
  function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state.progress));}catch(error){toast("Progress could not be saved in this browser.");}}
  function loadProgress(){try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}");state.progress={done:Array.isArray(saved.done)?saved.done:[],answers:saved.answers&&typeof saved.answers==="object"?saved.answers:{},evidence:saved.evidence&&typeof saved.evidence==="object"?saved.evidence:{}};}catch{state.progress={done:[],answers:{},evidence:{}};}}
  function pathModules(path=activePath()){return path.modules.map(moduleById).filter(Boolean);}
  function doneCount(path=activePath()){return pathModules(path).filter(m=>state.progress.done.includes(m.id)).length;}
  function percent(path=activePath()){const modules=pathModules(path);return modules.length?Math.round(doneCount(path)/modules.length*100):0;}
  function renderCareerNav(){
    careerNav.innerHTML=state.data.paths.map(p=>'<button class="career-button '+(p.id===state.pathId?"active":"")+'" data-career="'+esc(p.id)+'"><span class="career-icon">'+(p.id==="pentest"?"PT":"SOC")+'</span><span class="career-copy"><strong>'+esc(p.title)+'</strong><small>'+esc(p.label)+' · '+esc(p.level)+'</small></span></button>').join("");
  }
  function renderModuleNav(){
    const path=activePath();let html="",lastStage="";
    pathModules(path).forEach((m,index)=>{
      if(m.stage!==lastStage){lastStage=m.stage;html+='<div class="module-group">'+(lastStage==="foundation"?"SHARED FOUNDATIONS":"SPECIALIST CURRICULUM")+'</div>';}
      const isDone=state.progress.done.includes(m.id),isActive=m.id===state.moduleId;
      html+='<button class="module-button '+(isDone?"done ":"")+(isActive?"active":"")+'" data-module="'+esc(m.id)+'"><span class="module-number">'+(isDone?"✓":String(index+1).padStart(2,"0"))+'</span><span class="module-name">'+esc(m.title)+'</span></button>';
    });
    moduleNav.innerHTML=html;
    $("#path-progress-label").textContent=percent(path)+"%";
    $("#path-progress-bar").style.width=percent(path)+"%";
  }
  function inlineMarkdown(text){
    let out=esc(text);
    out=out.replace(/\x60([^\x60]+)\x60/g,"<code>$1</code>");
    out=out.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>");
    out=out.replace(/\*([^*]+)\*/g,"<em>$1</em>");
    out=out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return out;
  }
  function renderMarkdown(markdown){
    const lines=String(markdown||"").replace(/\r/g,"").split("\n");
    let html="",paragraph=[],listType=null,code=null,codeLines=[];
    function flushParagraph(){if(paragraph.length){html+="<p>"+inlineMarkdown(paragraph.join(" "))+"</p>";paragraph=[];}}
    function flushList(){if(listType){html+="</"+listType+">";listType=null;}}
    function flushCode(){if(code!==null){const body=esc(codeLines.join("\n"));html+='<pre><button class="copy-code" type="button">Copy</button><code class="language-'+esc(code||"text")+'">'+body+'</code></pre>';code=null;codeLines=[];}}
    for(const line of lines){
      const fence=line.match(/^\x60\x60\x60\s*([\w+-]*)\s*$/);
      if(fence){flushParagraph();flushList();if(code===null){code=fence[1]||"text";codeLines=[];}else flushCode();continue;}
      if(code!==null){codeLines.push(line);continue;}
      if(!line.trim()){flushParagraph();flushList();continue;}
      const heading=line.match(/^(#{1,4})\s+(.+)$/);
      if(heading){flushParagraph();flushList();const level=heading[1].length;const text=heading[2];const id=text.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");html+='<h'+level+' id="'+id+'">'+inlineMarkdown(text)+'</h'+level+'>';continue;}
      if(/^>\s?/.test(line)){flushParagraph();flushList();html+='<blockquote>'+inlineMarkdown(line.replace(/^>\s?/,""))+'</blockquote>';continue;}
      const unordered=line.match(/^\s*[-*]\s+(.+)$/),ordered=line.match(/^\s*\d+\.\s+(.+)$/);
      if(unordered||ordered){flushParagraph();const type=unordered?"ul":"ol";if(listType!==type){flushList();listType=type;html+="<"+type+">";}html+="<li>"+inlineMarkdown((unordered||ordered)[1])+"</li>";continue;}
      if(/^---+$/.test(line)){flushParagraph();flushList();html+='<hr>';continue;}
      paragraph.push(line.trim());
    }
    flushParagraph();flushList();flushCode();
    return html;
  }
  async function loadLessonDoc(module){
    const response=await fetch("./"+module.doc,{cache:"no-cache"});
    if(!response.ok)throw new Error("Could not load "+module.doc+" ("+response.status+")");
    return response.text();
  }
  function landing(){
    const p=activePath(),mods=pathModules(p),done=doneCount(p),next=mods.find(m=>!state.progress.done.includes(m.id));
    root.innerHTML='<div class="page-heading"><div><div class="eyebrow">YOUR CAREER PATH</div><h1>'+esc(p.title)+'</h1><p>'+esc(p.summary)+'</p></div><span class="tag">'+esc(p.level)+'</span></div>'+
      '<section class="hero"><div><div class="eyebrow">'+esc(p.label)+'</div><h2>Learn the system. Use the real tools. Prove what happened.</h2><p>Work through the shared foundations, then the specialist curriculum. Commands are written for your real Kali terminal or the named disposable target/SOC machine. This app will never run them for you.</p></div><div class="hero-mark">CQ / '+(p.id==="pentest"?"01":"02")+'</div></section>'+
      '<div class="stats"><div class="stat"><strong>'+done+'/'+mods.length+'</strong><span>Modules completed in this path</span></div><div class="stat"><strong>'+mods.reduce((n,m)=>n+m.sections.length,0)+'</strong><span>Guided lesson sections</span></div><div class="stat"><strong>'+p.study_hours+' h</strong><span>Indicative study time, not a deadline</span></div></div>'+
      '<div class="section-heading"><div><h2>Continue your training</h2><p>'+(next?"The next module in sequence is below.":"All modules in this path are marked complete. You can review any module.")+'</p></div>'+(next?'<button class="button" data-open-module="'+esc(next.id)+'">Open next module →</button>':'')+'</div>'+
      '<div class="module-grid">'+mods.map((m,i)=>'<article class="module-card"><div class="eyebrow">'+(m.stage==="foundation"?"SHARED FOUNDATION":"SPECIALIST MODULE")+' · '+String(i+1).padStart(2,"0")+'</div><h3>'+esc(m.title)+'</h3><p>'+esc(m.summary)+'</p><div class="module-meta"><span class="chip">'+esc(m.level)+'</span><span class="chip">'+m.hours+' h</span><span class="chip">'+m.sections.length+' lessons</span><span class="chip">'+(state.progress.done.includes(m.id)?"COMPLETED":"NOT COMPLETED")+'</span></div></article>').join("")+'</div>';
  }
  function renderCheckpoint(m){
    const q=m.checkpoint,selected=state.progress.answers[m.id],correct=selected===q.answer,evidence=state.progress.evidence[m.id]||"";
    return '<section class="checkpoint" id="checkpoint"><div class="eyebrow">MODULE CHECKPOINT</div><h2>'+esc(q.question)+'</h2><div class="quiz-options">'+q.choices.map((c,i)=>'<label class="quiz-option"><input type="radio" name="checkpoint" value="'+i+'" data-answer="'+esc(m.id)+'" '+(selected===i?"checked":"")+'> <span>'+esc(c)+'</span></label>').join("")+'</div>'+
      (selected!==undefined?'<div class="quiz-feedback '+(correct?"good":"bad")+'">'+(correct?"Correct. ":"Review the reasoning. ")+esc(q.explanation)+'</div>':'')+
      '<div class="evidence-box"><label for="evidence-note">Practical evidence note</label><p class="muted">Record what you actually ran, the environment, what you observed and what the result does not prove. Do not claim a command ran if you only read it.</p><textarea id="evidence-note" data-evidence="'+esc(m.id)+'" placeholder="Environment · command/tool · observation · interpretation · cleanup">'+esc(evidence)+'</textarea></div>'+
      '<div class="completion-row"><span class="muted">'+(state.progress.done.includes(m.id)?"This module is marked complete.":"Complete practical work, answer correctly and save your evidence note to unlock the next module.")+'</span><button class="button" data-complete-module="'+esc(m.id)+'" '+(!correct||evidence.trim().length<30?"disabled":"")+'>'+(state.progress.done.includes(m.id)?"Completed ✓":"Mark module complete →")+'</button></div></section>';
  }
  async function moduleView(id){
    const m=moduleById(id);if(!m){landing();return;}
    const doc=await loadLessonDoc(m);
    const path=activePath(),modules=pathModules(path),index=modules.findIndex(x=>x.id===id),previous=index>0?modules[index-1]:null,next=index<modules.length-1?modules[index+1]:null;
    const prerequisiteMet=!previous||state.progress.done.includes(previous.id)||state.progress.done.includes(m.id);
    if(!prerequisiteMet){root.innerHTML='<div class="empty"><h2>Complete the previous module first</h2><p>'+esc(previous.title)+' is the next required step before this module opens.</p><button class="button" data-open-module="'+esc(previous.id)+'">Open previous module</button></div>';return;}
    root.innerHTML='<div class="module-top"><div><div class="eyebrow">'+(m.stage==="foundation"?"SHARED FOUNDATION":"SPECIALIST CURRICULUM")+' · MODULE '+String(index+1).padStart(2,"0")+'</div><h1>'+esc(m.title)+'</h1><p>'+esc(m.summary)+'</p><div class="module-meta" style="margin-top:12px">'+m.tools.map(t=>'<span class="chip">'+esc(t)+'</span>').join("")+'</div></div><span class="tag">'+esc(m.level)+' · '+m.hours+' h</span></div>'+
      '<article class="lesson-content">'+renderMarkdown(doc)+'</article>'+
      renderCheckpoint(m)+
      '<div class="completion-row"><button class="button secondary" data-career-home>Back to path overview</button><div>'+(next?'<button class="button" data-open-module="'+esc(next.id)+'" '+(!state.progress.done.includes(m.id)?"disabled":"")+' >Next module →</button>':'<span class="muted">End of this career path.</span>')+'</div></div>';
  }
  function openModule(id){state.moduleId=id;renderModuleNav();moduleView(id).catch(error=>{root.innerHTML='<div class="danger">Lesson could not be loaded: '+esc(error.message)+'</div>';});}
  function render(){
    renderCareerNav();renderModuleNav();
    if(state.moduleId)moduleView(state.moduleId).catch(error=>{root.innerHTML='<div class="danger">'+esc(error.message)+'</div>';});
    else landing();
  }
  function bind(){
    careerNav.addEventListener("click",event=>{const btn=event.target.closest("[data-career]");if(!btn)return;state.pathId=btn.dataset.career;state.moduleId=null;document.body.classList.remove("menu-open");render();});
    moduleNav.addEventListener("click",event=>{const btn=event.target.closest("[data-module]");if(!btn)return;openModule(btn.dataset.module);document.body.classList.remove("menu-open");});
    root.addEventListener("click",event=>{
      const open=event.target.closest("[data-open-module]");if(open){openModule(open.dataset.openModule);return;}
      if(event.target.closest("[data-career-home]")){state.moduleId=null;render();return;}
      const copy=event.target.closest(".copy-code");if(copy){const code=copy.parentElement.querySelector("code");navigator.clipboard?.writeText(code.textContent).then(()=>toast("Command/example copied. Run it only in the named environment."),()=>toast("Clipboard unavailable; select and copy manually."));return;}
      const complete=event.target.closest("[data-complete-module]");if(complete){const m=moduleById(complete.dataset.completeModule),answer=state.progress.answers[m.id],note=state.progress.evidence[m.id]||"";if(answer!==m.checkpoint.answer||note.trim().length<30){toast("Pass the checkpoint and save an evidence note of at least 30 characters.");return;}if(!state.progress.done.includes(m.id))state.progress.done.push(m.id);save();renderModuleNav();moduleView(m.id).then(()=>toast("Module completed. The next module is unlocked."));}
    });
    root.addEventListener("change",event=>{const input=event.target.closest("[data-answer]");if(!input)return;state.progress.answers[input.dataset.answer]=Number(input.value);save();moduleView(input.dataset.answer).catch(error=>toast(error.message));});
    root.addEventListener("input",event=>{const area=event.target.closest("[data-evidence]");if(!area)return;state.progress.evidence[area.dataset.evidence]=area.value;save();const btn=$("[data-complete-module]");if(btn)btn.disabled=state.progress.answers[area.dataset.evidence]!==moduleById(area.dataset.evidence).checkpoint.answer||area.value.trim().length<30;});
    $("#mobile-menu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  }
  async function start(){
    loadProgress();bind();
    const response=await fetch(DATA_URL);if(!response.ok)throw new Error("Curriculum file is unavailable");
    state.data=await response.json();
    state.data.modules.forEach(m=>m.sections=m.sections||[]);
    render();
    if("serviceWorker" in navigator && location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(error=>console.warn("Offline cache registration failed",error));
  }
  start().catch(error=>{root.innerHTML='<div class="danger">CyberQuest could not start: '+esc(error.message)+'</div>';});
})();
