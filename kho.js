/* Kho bai: danh sach bai lay san tu cac kenh karaoke, tim ngay trong may, khong ton luot tim cua YouTube.
   May chinh bam "Kho bai" de lay, roi up file kho.json len GitHub cho may khach dung chung. */
var Kho=(function(){
  var API='https://www.googleapis.com/youtube/v3/',bai=[],kenh=[],luc=0,sanSang=null,dang=false;
  /* kenh ghi bang ma UC..., danh sach phat PL..., @ten, hoac +PL... (ca kenh cua nguoi lap danh sach do). Kenh dung truoc duoc uu tien khi trung bai */
  var GOC=['UCWEYgC77_ZlbDxStQyzOwfA' /* Hieu Organ */,'@karaokehuynhle','@KaraVibe-VN','@karaoke9669' /* Long An */,'UC6Nt57rGOXa6ItyrsdngVrw' /* Nam Viet */,
    '@thanhnhanktv','UCtcDLOAHTkdB-SSUDun_ouA' /* Nhan KTV */,'UCJqT2D4WZ2Cf93RqX6mWnxA' /* Lam Nguyen HD */,'+PLc95psoLbCG4' /* DVN Music */,
    'PLpABP-L7fYGgcnwhwuOfPuyAEOU3eXFY1' /* Phi Long */,'UC3tiqPIhg1jdRFhLGiBaBbA' /* Nhac Viet */,'@karaoke123a','@karaokebeatchuanvn','@karaoke-tonechuan','UCFwbkC1JF2ypJ2HWAcosibA' /* Ty Karaoke */];
  function bo(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
  function am(t){return t.replace(/x/g,'s').replace(/tr/g,'ch').replace(/gi|r|v/g,'d').replace(/ph/g,'f').replace(/qu/g,'q').replace(/ngh?/g,'n').replace(/c$/,'t').replace(/y/g,'i');}
  function nap(o){if(!o||!o.bai||!(o.luc>luc))return;luc=o.luc;kenh=o.kenh||[];bai=o.bai.map(function(x){return {id:x[0],t:x[1],k:x[2],b:' '+bo(x[1])+' ',c:' '+String(x[1]).normalize('NFC').toLowerCase()+' '};});}
  function goi(){if(sanSang)return sanSang;try{nap(JSON.parse(localStorage.getItem('k_kho')));}catch(e){}
    return sanSang=fetch('kho.json').then(function(r){return r.ok?r.json():null;}).then(nap,function(){sanSang=null;}).then(function(){return bai.length;});}
  function giong(w,t){var q=w.map(am).join(' '),c=t.trim().split(' ').map(am),cao=0;
    for(var s=0;s+w.length<=c.length;s++){var b=c.slice(s,s+w.length).join(' '),d=[],x,y;for(x=0;x<=b.length;x++)d[x]=x;
      for(y=1;y<=q.length;y++){var tr=d[0];d[0]=y;for(x=1;x<=b.length;x++){var g=d[x];d[x]=Math.min(d[x]+1,d[x-1]+1,tr+(q[y-1]===b[x-1]?0:1));tr=g;}}
      cao=Math.max(cao,1-d[b.length]/Math.max(q.length,b.length));}return cao;}
  /* gan=true: lay ca bai chi nghe giong giong */
  function tim(q,tong,gan){
    var co=' '+q.normalize('NFC').toLowerCase().replace(/karaoke/g,'').replace(/\s+/g,' ').trim(),n=bo(q).replace(/\bkaraoke\b/g,'').trim(),w=n.split(' ').filter(Boolean),t=tong?' '+bo(tong)+' ':'',r=[];
    if(!w.length)return r;
    bai.forEach(function(x){if(t&&x.b.indexOf(t)<0)return;var d=0;
      if(x.b.indexOf(' '+n+' ')>=0)d=x.c.indexOf(co)>=0?4:3;
      else if(w.every(function(a){return x.b.indexOf(' '+a+' ')>=0;}))d=2;
      else if(w.length>1){var g=giong(w,x.b);if(g>(gan?.62:.8))d=g;}
      /* ten cang it chu thua thi cang dung bai */
      if(d)r.push([d*1000-x.b.length-x.k*3,x]);});
    return r.sort(function(a,b){return b[0]-a[0];}).slice(0,30).map(function(a){return {t:a[1].t,id:a[1].id,ai:kenh[a[1].k]||''};});}
  function hoi(p){return fetch(API+p+'&key='+encodeURIComponent(KHOA_YOUTUBE)).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
  function dsKenh(){try{var l=JSON.parse(localStorage.getItem('k_kenh'));if(l&&l.length)return GOC.concat(l.filter(function(k){return GOC.indexOf(k)<0;}));}catch(e){}return GOC.slice();}
  function luuKenh(l){nho('k_kenh',JSON.stringify(l));}
  /* ra {ten, pl}: danh sach phat chua moi video cua kenh */
  function goc(k){
    if(k[0]==='+')return hoi('playlists?part=snippet&id='+k.slice(1)).then(function(j){var x=j.items&&j.items[0];return x&&goc(x.snippet.channelId);});
    if(k.indexOf('PL')===0)return hoi('playlists?part=snippet&id='+k).then(function(j){var x=j.items&&j.items[0];return x&&{ten:x.snippet.channelTitle,pl:k};});
    return hoi('channels?part=snippet,contentDetails&'+(k[0]==='@'?'forHandle=':'id=')+encodeURIComponent(k)).then(function(j){var x=j.items&&j.items[0];return x&&{ten:x.snippet.title,pl:x.contentDetails.relatedPlaylists.uploads};});}
  function giay(s){var m=/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s||'')||[];return (+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0);}
  /* bo video bi an, cam phat nhung, chan o Viet Nam, clip ngan va lien khuc dai */
  function loc(l){return hoi('videos?part=status,contentDetails&maxResults=50&id='+l.map(function(x){return x[0];}).join(',')).then(function(j){var ok={};
      (j.items||[]).forEach(function(v){var g=giay(v.contentDetails.duration),c=v.contentDetails.regionRestriction||{};
        ok[v.id]=v.status.embeddable&&v.status.privacyStatus==='public'&&g>=100&&g<=900&&!(c.blocked&&c.blocked.indexOf('VN')>=0)&&!(c.allowed&&c.allowed.indexOf('VN')<0);});
      return l.filter(function(x){return ok[x[0]];});});}
  function lay(bao){
    if(dang)return Promise.reject(new Error('dang'));dang=true;var ds=[],ten=[],co={},hong=[];
    function trang(g,so,tk,n){return hoi('playlistItems?part=snippet&maxResults=50&playlistId='+g.pl+(tk?'&pageToken='+tk:'')).then(function(j){
      var l=(j.items||[]).map(function(x){return [x.snippet.resourceId.videoId,x.snippet.title.slice(0,150),so];}).filter(function(x){if(co[x[0]]||!/karaoke|beat|tone/i.test(x[1]))return false;co[x[0]]=1;return true;});
      return (l.length?loc(l):Promise.resolve([])).then(function(m){ds=ds.concat(m);bao('Đang lấy '+g.ten+'… '+ds.length+' bài');if(j.nextPageToken&&n<100)return trang(g,so,j.nextPageToken,n+1);});});}
    return dsKenh().reduce(function(p,k){return p.then(function(){return goc(k).then(function(g){if(!g){hong.push(k);return;}ten.push(g.ten);return trang(g,ten.length-1,'',1);}).catch(function(e){if(e.message==='403'||e.message==='400')throw e;hong.push(k);});});},Promise.resolve()).then(function(){
      dang=false;if(!ds.length)throw new Error('trong');
      var o={luc:Date.now(),kenh:ten,bai:ds};nap(o);try{localStorage.setItem('k_kho',JSON.stringify(o));}catch(e){}return {so:ds.length,kenh:ten.length,hong:hong};},function(e){dang=false;throw e;});}
  function file(){var o=JSON.stringify({luc:luc,kenh:kenh,bai:bai.map(function(x){return [x.id,x.t,x.k];})}),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([o],{type:'application/json'}));a.download='kho.json';document.body.appendChild(a);a.click();a.remove();}
  /* dan link kenh, danh sach phat, hoac mot video bat ky cua kenh do */
  function themKenh(u){var l=dsKenh(),m;
    function xong(k){if(l.indexOf(k)>=0)throw new Error('co');return goc(k).then(function(g){if(!g)throw new Error('sai');l.push(k);luuKenh(l);return g.ten;});}
    if(m=/channel\/(UC[\w-]{22})/.exec(u)||/[?&]list=(PL[\w-]{10,})/.exec(u)||/(@[\w.-]{3,40})/.exec(u))return Promise.resolve(m[1]).then(xong);
    if(m=/(?:youtu\.be\/|[?&]v=|shorts\/|live\/)([\w-]{11})/.exec(u))return hoi('videos?part=snippet&id='+m[1]).then(function(j){if(!j.items[0])throw new Error('sai');return xong(j.items[0].snippet.channelId);});
    return Promise.reject(new Error('sai'));}
  /* nho ket qua tim online 1 ngay, tim lai cau cu khong ton luot */
  function cu(q,v){var o={};try{o=JSON.parse(nho('k_tim')||'{}');}catch(e){}var h=Date.now();
    if(!v)return o[q]&&h-o[q].l<864e5?o[q].v:null;
    o[q]={l:h,v:v};var k=Object.keys(o).sort(function(a,b){return o[b].l-o[a].l;});k.slice(60).forEach(function(x){delete o[x];});nho('k_tim',JSON.stringify(o));}
  return {goi:goi,tim:tim,lay:lay,file:file,themKenh:themKenh,cu:cu,so:function(){return bai.length;},luc:function(){return luc;},soKenh:function(){return dsKenh().length;}};
})();
