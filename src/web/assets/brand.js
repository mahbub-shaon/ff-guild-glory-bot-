/* CYBER GLORY — brand + 3D layer. Brand comes from server (window.__BRAND). */
(function(){
  var B = window.__BRAND || {name:"CYBER GLORY"};
  var NAME = B.name || "CYBER GLORY";
  var RX = /(?<![@\w])CYBER(?:\s+BR\s+RANK\s+GLORY|\s+GLORY)?(?![-_\w])/g;
  function fixText(root){
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode&&n.parentNode.nodeName; if(p==="SCRIPT"||p==="STYLE"||p==="TEXTAREA") return NodeFilter.FILTER_REJECT;
      return n.nodeValue.indexOf("CYBER")>-1?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
    var n,l=[]; while((n=w.nextNode())) l.push(n);
    l.forEach(function(t){ t.nodeValue=t.nodeValue.replace(RX,NAME); });
  }
  function fixLogo(root){
    if(!B.logo) return;
    (root.querySelectorAll?root:document).querySelectorAll('img[src*="cyber-logo"],img[src*="cyber-mark"],img[src*="guild-emblem"]').forEach(function(i){ if(i.getAttribute("src")!==B.logo) i.setAttribute("src",B.logo); });
  }
  function head(){
    document.title=document.title.replace(RX,NAME);
    if(B.logo){ var ic=document.querySelector('link[rel~=icon]'); if(!ic){ic=document.createElement("link");ic.rel="icon";document.head.appendChild(ic);} ic.href=B.logo; }
    if(B.accent) document.documentElement.style.setProperty("--accent",B.accent);
  }
  head();
  ["gesturestart","gesturechange","gestureend"].forEach(function(ev){ document.addEventListener(ev,function(e){ e.preventDefault(); },{passive:false}); });
  var queued=false;
  function extras(){
    var f=document.querySelector(".foot"); if(f&&B.footer) f.textContent=B.footer;
    var sl=document.getElementById("sup-link"); if(sl&&B.support_url){ sl.href=B.support_url; sl.target="_blank"; sl.rel="noopener"; sl.style.display="flex"; }
  }
  function run(){ queued=false; fixText(document.body); fixLogo(document); extras(); }
  document.addEventListener("DOMContentLoaded",function(){
    run();
    new MutationObserver(function(){ if(!queued){queued=true;requestAnimationFrame(run);} })
      .observe(document.body,{childList:true,subtree:true,characterData:true});
    tilt();
  });
  // bfcache / pull-down back: never leave the page blank
  window.addEventListener("pageshow",function(e){ document.body.style.opacity=""; if(e.persisted) run(); });

  function tilt(){
    // desktop mouse only — never touches touch/scroll gestures
    if(!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    if(matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    var SEL=".card,.md-card,.box";
    document.addEventListener("pointermove",function(e){
      if(e.pointerType==="touch") return;
      var el=e.target.closest&&e.target.closest(SEL); if(!el) return;
      var r=el.getBoundingClientRect(); if(!r.width) return;
      var px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
      el.style.transform="perspective(1000px) rotateX("+(-py*4).toFixed(2)+"deg) rotateY("+(px*4).toFixed(2)+"deg)";
    },{passive:true});
    document.addEventListener("pointerout",function(e){
      var el=e.target.closest&&e.target.closest(SEL); if(el&&!el.contains(e.relatedTarget)) el.style.transform="";
    },{passive:true});
  }
})();
