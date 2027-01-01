/* Hang cho nam tren Firebase, doc ghi bang REST (TV doi cu cung chay duoc) */
var Phong=(function(){
  var ma='';
  function url(p){return DIA_CHI_DATABASE+'/phong/'+ma+'/hang'+(p?'/'+p:'')+'.json';}
  function goi(p,cach,than){return fetch(url(p),{method:cach||'GET',body:than?JSON.stringify(than):undefined,cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
  function doc(){return goi().then(function(o){o=o||{};return Object.keys(o).sort().map(function(k){var x=o[k]||{};x.k=k;return x;});});}
  function urlD(){return DIA_CHI_DATABASE+'/phong/'+ma+'/qua.json';}
  /* diem: mot con so = giay*1000 + diem */
  function gui(d){return fetch(urlD(),{method:'PUT',body:String(Math.floor(Date.now()/1000)*1000+d)}).then(function(r){if(!r.ok)throw new Error(r.status);});}
  function theoDiem(co){var cu;setInterval(function(){fetch(urlD(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(v){if(cu!==undefined&&v&&v!==cu)co(v%1000);cu=v||0;},function(){});},2000);}
  /* dua bai len ngay sau bai dang hat: doi khoa de no xep giua bai 1 va bai 2 */
  function len(dau,x){var k=dau.k+'!'+(1e13-Date.now()),o={};o[k]={t:x.t,id:x.id,ai:x.ai||''};o[x.k]=null;return goi('','PATCH',o);}
  /* mat ma chu phong cua phong nay */
  function urlM(){return DIA_CHI_DATABASE+'/phong/'+ma+'/mat.json';}
  function mat(){return fetch(urlM(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
  function datMat(v){return fetch(urlM(),{method:'PUT',body:JSON.stringify(v)}).then(function(r){if(!r.ok)throw new Error(r.status);});}
  return {mat:mat,datMat:datMat,gui:gui,theoDiem:theoDiem,len:len,dat:function(m){ma=m;},doc:doc,them:function(x){return goi('', 'POST', x);},bo:function(k){return goi(k,'DELETE');},
    /* hoi lai moi 2 giay */
    theo:function(co,loi){var h=null;function lay(){clearTimeout(h);doc().then(function(l){co(l);},function(){if(loi)loi();}).then(function(){clearTimeout(h);h=setTimeout(lay,2000);});}lay();return lay;}};
})();
function maMoi(){var c='ABCDEFGHJKMNPQRSTUVWXYZ23456789',m='';for(var i=0;i<6;i++)m+=c.charAt(Math.floor(Math.random()*c.length));return m;}
function nho(k,v){try{if(v===undefined)return localStorage.getItem(k)||'';localStorage.setItem(k,v);}catch(e){}return '';}
function dong(x,i,nut){var li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('b'),n=document.createElement('small');
  var e=document.createElement('em');e.textContent=i!=null?i:'♪';li.appendChild(e);b.textContent=x.t;n.textContent=(x.ai||'')+(x.k&&x.k.indexOf('!')>0?' · ⭐ ưu tiên':'');s.appendChild(b);s.appendChild(n);li.appendChild(s);if(nut)li.appendChild(nut);return li;}
/* chon nen: giong muc Nen cua Doc bao, moi may tu nho lua chon cua minh */
(function(){
  var BG=[['Đen','#000000'],['Tối','#0b1224'],['Xám','#2d3748'],['Kem','#efe4cc'],['Trắng','#f7f9fc']],bg=4,o=document.getElementById('nen');
  try{var g=localStorage.getItem('k_bg');if(g!==null&&BG[+g])bg=+g;}catch(e){}
  function ve(){document.body.setAttribute('data-bg',bg);if(bg<3)document.body.setAttribute('data-toi','');else document.body.removeAttribute('data-toi');
    if(!o)return;o.innerHTML='';BG.forEach(function(x,i){var b=document.createElement('button');b.textContent=x[0];b.style.setProperty('--m',x[1]);b.style.setProperty('--c',i<3?'#fff':'#123a46');if(i===bg)b.className='on';
      b.onclick=function(){bg=i;try{localStorage.setItem('k_bg',i);}catch(e){}ve();};o.appendChild(b);});}
  ve();
})();
