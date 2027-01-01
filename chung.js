/* Hang cho nam tren Firebase, doc ghi bang REST (TV doi cu cung chay duoc) */
var Phong=(function(){
  var ma='';
  function url(p){return DIA_CHI_DATABASE+'/phong/'+ma+'/hang'+(p?'/'+p:'')+'.json';}
  function goi(p,cach,than){return fetch(url(p),{method:cach||'GET',body:than?JSON.stringify(than):undefined,cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
  function doc(){return goi().then(function(o){o=o||{};return Object.keys(o).sort().map(function(k){var x=o[k]||{};x.k=k;return x;});});}
  return {dat:function(m){ma=m;},doc:doc,them:function(x){return goi('', 'POST', x);},bo:function(k){return goi(k,'DELETE');},
    /* hoi lai moi 2 giay */
    theo:function(co,loi){var h=null;function lay(){clearTimeout(h);doc().then(function(l){co(l);},function(){if(loi)loi();}).then(function(){clearTimeout(h);h=setTimeout(lay,2000);});}lay();return lay;}};
})();
function maMoi(){var c='ABCDEFGHJKMNPQRSTUVWXYZ23456789',m='';for(var i=0;i<6;i++)m+=c.charAt(Math.floor(Math.random()*c.length));return m;}
function nho(k,v){try{if(v===undefined)return localStorage.getItem(k)||'';localStorage.setItem(k,v);}catch(e){}return '';}
function dong(x,i,nut){var li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('b'),n=document.createElement('small');
  var e=document.createElement('em');e.textContent=i!=null?i:'♪';li.appendChild(e);b.textContent=x.t;n.textContent=x.ai||'';s.appendChild(b);s.appendChild(n);li.appendChild(s);if(nut)li.appendChild(nut);return li;}
/* chon nen: giong muc Nen cua Doc bao, moi may tu nho lua chon cua minh */
(function(){
  var BG=[['Đen','#000000'],['Tối','#0b1224'],['Xám','#2d3748'],['Kem','#efe4cc'],['Trắng','#f7f9fc']],bg=4,o=document.getElementById('nen');
  try{var g=localStorage.getItem('k_bg');if(g!==null&&BG[+g])bg=+g;}catch(e){}
  function ve(){document.body.setAttribute('data-bg',bg);if(bg<3)document.body.setAttribute('data-toi','');else document.body.removeAttribute('data-toi');
    if(!o)return;o.innerHTML='';BG.forEach(function(x,i){var b=document.createElement('button');b.textContent=x[0];b.style.setProperty('--m',x[1]);b.style.setProperty('--c',i<3?'#fff':'#123a46');if(i===bg)b.className='on';
      b.onclick=function(){bg=i;try{localStorage.setItem('k_bg',i);}catch(e){}ve();};o.appendChild(b);});}
  ve();
})();
