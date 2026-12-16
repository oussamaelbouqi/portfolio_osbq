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
    (window.jspdf?Promise.resolve():load("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"))
    .then(function(){
      var W=1240,H=1754,M=90,CW=W-2*M;
      var blocks=[];
      var title=(document.querySelector("h1")||{}).textContent||document.title;
      blocks.push({t:title.trim(),h:1});
      var code=((box.querySelector(".hub-code")||{}).textContent||"").trim();
      blocks.push({t:"ELBOUQI TECH • "+code+" • تقنية بالدارجة",h:3});
      var payload=box.querySelector(".hub-payload");
      if(payload)blocks.push({t:payload.textContent.trim(),box:true});
      document.querySelectorAll("main.wrap h2,main.wrap h3,main.wrap p,main.wrap li").forEach(function(el){
        if(el.closest(".hub-box"))return;
        var t=el.textContent.replace(/\s+/g," ").trim();
        if(t)blocks.push({t:t,h:el.tagName==="H2"?2:(el.tagName==="H3"?3:0),li:el.tagName==="LI"});
      });
      blocks.push({t:location.href,h:3});
      var pages=[],cv=document.createElement("canvas");cv.width=W;cv.height=H;
      var ctx=cv.getContext("2d"),y=M;
      var newPage=function(){pages.push(cv.toDataURL("image/jpeg",0.88));
        cv=document.createElement("canvas");cv.width=W;cv.height=H;ctx=cv.getContext("2d");y=M;bg();};
      var bg=function(){ctx.fillStyle="#fdf8ec";ctx.fillRect(0,0,W,H);
        ctx.fillStyle="#0b1e3a";ctx.fillRect(0,0,W,26);ctx.fillStyle="#e8b13c";ctx.fillRect(0,26,W,8);};
      bg();
      var wrap=function(text,font,maxW){ctx.font=font;var lines=[];
        text.split("\n").forEach(function(para){var words=para.split(" "),line="";
          words.forEach(function(w){var test=line?line+" "+w:w;
            if(ctx.measureText(test).width>maxW&&line){lines.push(line);line=w;}else line=test;});
          lines.push(line);});
        return lines;};
      blocks.forEach(function(b){
        var size=b.h===1?52:(b.h===2?40:(b.h===3?30:32));
        var font=(b.h?"700 ":"400 ")+size+"px Tajawal,Arial,sans-serif";
        var lh=size*1.55,pad=b.box?34:0;
        var lines=wrap((b.li?"• ":"")+b.t,font,CW-2*pad);
        var bh=lines.length*lh+2*pad+(b.h?26:14);
        if(y+bh>H-M&&y>M)newPage();
        if(b.box){ctx.fillStyle="#0b1e3a";ctx.beginPath();
          if(ctx.roundRect)ctx.roundRect(M,y,CW,bh,26);else ctx.rect(M,y,CW,bh);ctx.fill();}
        ctx.font=font;ctx.textBaseline="top";
        ctx.fillStyle=b.box?"#ffffff":(b.h===1?"#0b1e3a":(b.h?"#b07d10":"#26324a"));
        var rtl=/[\u0600-\u06FF]/.test(b.t);
        ctx.textAlign=rtl?"right":"left";ctx.direction=rtl?"rtl":"ltr";
        lines.forEach(function(line,i){
          ctx.fillText(line,rtl?W-M-pad:M+pad,y+pad+i*lh);});
        y+=bh;
      });
      pages.push(cv.toDataURL("image/jpeg",0.88));
      var pdf=new window.jspdf.jsPDF("p","mm","a4");
      pages.forEach(function(img,i){if(i)pdf.addPage();pdf.addImage(img,"JPEG",0,0,210,297);});
      pdf.save("elbouqi-tech-"+(code||"guide").toLowerCase()+".pdf");
      printBtn.textContent="تحمّل ✓";setTimeout(function(){printBtn.textContent=old;printBtn.disabled=false;},2200);
    }).catch(function(){printBtn.textContent=old;printBtn.disabled=false;window.print();});
  });
});
})();
