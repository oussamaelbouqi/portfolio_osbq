/* Elbouqi Tech Hub: code search, live variables, instant copy, share/print */
(function(){
"use strict";
var norm=function(s){return (s||"").toString().toLowerCase().replace(/[ً-ٰٟ]/g,"").replace(/[إأآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[^a-z0-9\u0600-\u06ff]+/g," ").trim();};
var codeOf=function(s){var m=norm(s).replace(/\s+/g,"").match(/^e?0*([0-9]{1,3})$/);return m?"e"+("0"+m[1]).slice(-2):null;};

/* Index: search + filters + ?code=E06 deep link */
var cards=[].slice.call(document.querySelectorAll(".post-card[data-code]"));
if(cards.length){
  var input=document.querySelector("#hub-q"),count=document.querySelector("#hub-count"),
      empty=document.querySelector("#hub-empty"),chips=[].slice.call(document.querySelectorAll(".hub-chip")),
      active="all";
  var apply=function(){
    var q=norm(input?input.value:""),code=codeOf(q),shown=0;
    cards.forEach(function(c){
      var hay=norm(c.getAttribute("data-code")+" "+(c.getAttribute("data-keywords")||"")+" "+c.textContent);
      var ok=(active==="all"||c.getAttribute("data-cat")===active)&&(!q||(code?norm(c.getAttribute("data-code"))===code:q.split(" ").every(function(w){return hay.indexOf(w)>-1;})));
      c.style.display=ok?"":"none";if(ok)shown++;
    });
    if(count)count.textContent="كنعرضو "+shown+" من "+cards.length+" أدلة";
    if(empty)empty.style.display=shown?"none":"block";
  };
  var go=function(){
    var code=codeOf(input?input.value:"");
    if(code){var t=cards.filter(function(c){return norm(c.getAttribute("data-code"))===code;})[0];
      if(t){location.href=t.getAttribute("href");return;}}
    apply();
    var first=cards.filter(function(c){return c.style.display!=="none";})[0];
    if(first)first.scrollIntoView({behavior:"smooth",block:"center"});
  };
  if(input){input.addEventListener("input",apply);
    input.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();go();}});}
  var goBtn=document.querySelector("#hub-go");if(goBtn)goBtn.addEventListener("click",go);
  chips.forEach(function(ch){ch.addEventListener("click",function(){
    active=ch.getAttribute("data-filter");
    chips.forEach(function(x){x.setAttribute("aria-pressed",x===ch?"true":"false");});apply();});});
  var wanted=codeOf(new URLSearchParams(location.search).get("code")||"");
  if(wanted){var hit=cards.filter(function(c){return norm(c.getAttribute("data-code"))===wanted;})[0];
    if(hit){location.replace(hit.getAttribute("href"));return;}}
  apply();
}

/* Article: customizable payload + copy/share/print */
document.querySelectorAll(".hub-box").forEach(function(box){
  var payload=box.querySelector(".hub-payload");if(!payload)return;
  var tpl=payload.getAttribute("data-template")||payload.textContent;
  var render=function(){
    var out=tpl;
    box.querySelectorAll("[data-var]").forEach(function(inp){
      var v=inp.value.trim()||inp.getAttribute("placeholder")||"";
      out=out.split("{{"+inp.getAttribute("data-var")+"}}").join(v);
    });
    payload.textContent=out;
  };
  box.querySelectorAll("[data-var]").forEach(function(inp){inp.addEventListener("input",render);});
  render();
  var copyBtn=box.querySelector("[data-hub-copy]");
  if(copyBtn)copyBtn.addEventListener("click",function(){
    var done=function(){var old=copyBtn.textContent;copyBtn.textContent="تنسخ ✓ دابا لصقو فين بغيتي";
      copyBtn.classList.add("copied");setTimeout(function(){copyBtn.textContent=old;copyBtn.classList.remove("copied");},2200);};
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(payload.textContent.trim()).then(done).catch(function(){fallback();});
    }else fallback();
    function fallback(){var r=document.createRange();r.selectNodeContents(payload);
      var s=getSelection();s.removeAllRanges();s.addRange(r);
      try{document.execCommand("copy");done();}catch(e){}s.removeAllRanges();}
  });
  var shareBtn=box.querySelector("[data-hub-share]");
  if(shareBtn)shareBtn.addEventListener("click",function(){
    var data={title:document.title,text:document.title,url:location.href};
    if(navigator.share){navigator.share(data).catch(function(){});}
    else if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(function(){
      shareBtn.textContent="تنسخ الرابط ✓";setTimeout(function(){shareBtn.textContent="شارك الدليل";},2000);});}
  });
  var printBtn=box.querySelector("[data-hub-print]");
  if(printBtn)printBtn.addEventListener("click",function(){
    var old=printBtn.textContent;printBtn.disabled=true;printBtn.textContent="كيتصايب PDF…";
    var load=function(src){return new Promise(function(res,rej){var sc=document.createElement("script");sc.src=src;sc.onload=res;sc.onerror=rej;document.head.appendChild(sc);});};
    var libs=window.html2canvas&&window.jspdf?Promise.resolve():
      load("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js")
      .then(function(){return load("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");});
    libs.then(function(){
      var target=document.querySelector("main.wrap")||document.body;
      return window.html2canvas(target,{scale:1.6,useCORS:true,backgroundColor:"#f7f1e3",
        onclone:function(doc){doc.querySelectorAll(".hub-actions,.topbar,.hub-search,.hub-filters").forEach(function(el){el.style.display="none";});}});
    }).then(function(canvas){
      var pdf=new window.jspdf.jsPDF("p","mm","a4");
      var pw=210,ph=297,imgH=canvas.height*pw/canvas.width;
      var img=canvas.toDataURL("image/jpeg",0.85);
      var y=0,left=imgH;
      pdf.addImage(img,"JPEG",0,y,pw,imgH);left-=ph;
      while(left>0){y-=ph;pdf.addPage();pdf.addImage(img,"JPEG",0,y,pw,imgH);left-=ph;}
      var code=(box.querySelector(".hub-code")||{}).textContent||"guide";
      pdf.save("elbouqi-tech-"+code.trim().toLowerCase()+".pdf");
      printBtn.textContent="تحمّل ✓";setTimeout(function(){printBtn.textContent=old;printBtn.disabled=false;},2200);
    }).catch(function(){printBtn.textContent=old;printBtn.disabled=false;window.print();});
  });
});
})();
