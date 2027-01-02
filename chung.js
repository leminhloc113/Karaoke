/* Hang cho nam tren Firebase, doc ghi bang REST (TV doi cu cung chay duoc) */
var Phong=(function(){
  var ma='';
  function url(p){return DIA_CHI_DATABASE+'/phong/'+ma+'/hang'+(p?'/'+p:'')+'.json';}
  function goi(p,cach,than){return fetch(url(p),{method:cach||'GET',body:than!==undefined?JSON.stringify(than):undefined,cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
  function doc(){return goi().then(function(o){o=o||{};var l=Object.keys(o).sort().filter(function(k){return k[0]!=='~';}).map(function(k){var x=o[k]||{};x.k=k;return x;});
    /* muc bat dau bang ~ khong phai bai hat: ~sao = phieu cham sao, ~xoay = bat/tat xoay vong */
    l.sao=o['~sao']||null;l.xoay=o['~xoay']!==false;return l;});}
  /* ma rieng cua tung may, de moi may cham mot phieu va xoay vong dung nguoi */
  function may(){var m=nho('k_may');if(!m){m=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);nho('k_may',m);}return m;}
  function ai(x){return (x.may||'')+'|'+String(x.ai||'').trim().toLowerCase();}
  /* xoay vong: bai thu 2 cua mot nguoi dung sau bai thu 1 cua nguoi khac. Khong dung toi bai dang hat va bai uu tien */
  function them(x){x.may=may();return doc().then(function(l){
    var r=0,dem={},p,w,rd;l.forEach(function(y){if(ai(y)===ai(x))r++;});
    if(l.xoay)for(p=0;p<l.length;p++){w=ai(l[p]);rd=dem[w]||0;dem[w]=rd+1;
      if(p&&rd>r&&!uuTien(l[p])){var k=l[p-1].k+'('+(1e13-Date.now())+(10+Math.floor(Math.random()*90));if(k.length>600)break;return goi(k,'PUT',x).then(function(){return p;});}}
    return goi('','POST',x).then(function(){return l.length;});});}
  /* mo phieu cham sao cho bai vua hat xong; chi man hinh TV goi */
  function moSao(x){return goi('~sao','PUT',{k:x.k,id:x.id||'',t:x.t||'',ai:x.ai||'Khách',luc:Date.now()});}
  function cham(n){return goi('~sao/p/'+may(),'PUT',n);}
  function xoay(b){return goi('~xoay','PUT',b);}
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
  return {mat:mat,datMat:datMat,gui:gui,theoDiem:theoDiem,len:len,dat:function(m){ma=m;},doc:doc,them:them,moSao:moSao,cham:cham,xoay:xoay,may:may,bo:function(k){return goi(k,'DELETE');},
    /* hoi lai moi 2 giay */
    theo:function(co,loi){var h=null;function lay(){clearTimeout(h);doc().then(function(l){co(l);},function(){if(loi)loi();}).then(function(){clearTimeout(h);h=setTimeout(lay,2000);});}lay();return lay;}};
})();
function uuTien(x){return /!\d+$/.test(x.k||'');}
/* tong ket phieu sao: {n: so phieu, tb: trung binh} */
function tinhSao(s){var p=s&&s.p||{},a=Object.keys(p).map(function(k){return Math.max(1,Math.min(5,+p[k]||1));}),t=0;a.forEach(function(x){t+=x;});return {n:a.length,tb:a.length?t/a.length:0};}
function chuSao(s){var x=tinhSao(s);return x.n?x.tb.toFixed(1).replace('.',',')+' sao · '+x.n+' người chấm':'Chưa ai chấm';}
/* ve 5 ngoi sao bam duoc */
function veSao(o,da,fn){o.innerHTML='';for(var i=1;i<=5;i++)(function(n){var b=document.createElement('button');b.type='button';b.className='sao1'+(n<=da?' sang':'');b.textContent='★';b.setAttribute('aria-label',n+' sao');b.onclick=function(){fn(n);};o.appendChild(b);})(i);}
function maMoi(){var c='ABCDEFGHJKMNPQRSTUVWXYZ23456789',m='';for(var i=0;i<6;i++)m+=c.charAt(Math.floor(Math.random()*c.length));return m;}
function nho(k,v){try{if(v===undefined)return localStorage.getItem(k)||'';localStorage.setItem(k,v);}catch(e){}return '';}
function dong(x,i,nut){var li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('b'),n=document.createElement('small');
  var e=document.createElement('em');e.textContent=i!=null?i:'♪';li.appendChild(e);b.textContent=x.t;n.textContent=(x.ai||'')+(uuTien(x)?' · ⬆ ưu tiên':'');s.appendChild(b);s.appendChild(n);li.appendChild(s);if(nut)li.appendChild(nut);return li;}
/* chon nen: giong muc Nen cua Doc bao, moi may tu nho lua chon cua minh */
(function(){
  var BG=[['Đen','#000000'],['Tối','#0b1224'],['Xám','#2d3748'],['Kem','#efe4cc'],['Trắng','#f7f9fc']],bg=4,o=document.getElementById('nen');
  try{var g=localStorage.getItem('k_bg');if(g!==null&&BG[+g])bg=+g;}catch(e){}
  function ve(){document.body.setAttribute('data-bg',bg);if(bg<3)document.body.setAttribute('data-toi','');else document.body.removeAttribute('data-toi');
    if(!o)return;o.innerHTML='';BG.forEach(function(x,i){var b=document.createElement('button');b.textContent=x[0];b.style.setProperty('--m',x[1]);b.style.setProperty('--c',i<3?'#fff':'#123a46');if(i===bg)b.className='on';
      b.onclick=function(){bg=i;try{localStorage.setItem('k_bg',i);}catch(e){}ve();};o.appendChild(b);});}
  ve();
})();
