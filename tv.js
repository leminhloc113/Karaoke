(function(){
  var $=function(i){return document.getElementById(i);};
  /* phong co dinh cua nha; chi doi khi bam Phong moi hoac mo tv.html?p=MA */
  var MACDINH='BK8HE8',qp=(/[?&]p=([A-Za-z0-9]{6})/.exec(location.search)||[])[1],ma=(qp||nho('k_ma2')||MACDINH).toUpperCase(),batDau=false,dang=null,hang=[],player=null,lay,ten='',truoc='',doiLuc=0,an,khoa='';
  if(!/^[A-Z0-9]{6}$/.test(ma))ma=MACDINH;
  if(qp)nho('k_ma2',ma);
  Phong.dat(ma);$('ma').textContent=ma;
  $('qr').innerHTML=QR(new URL('index.html?p='+ma,location.href).href);
  var api=document.createElement('script');api.src='https://www.youtube.com/iframe_api';document.head.appendChild(api);
  /* Giu MOT trinh phat suot buoi: trinh duyet TV hay chan tu phat khi tao trinh phat moi cho tung bai */
  var can=null,san=false,hen;
  $('man').innerHTML='<div id="khung" style="width:100%;height:100%" hidden><div id="yt"></div></div><div id="che" style="display:contents"></div>';
  function man(html){$('khung').hidden=true;$('che').style.display='contents';$('che').innerHTML=html;}
  function hienVideo(){$('che').style.display='none';$('che').innerHTML='';$('khung').hidden=false;}
  function cho(){can=null;clearTimeout(hen);if(san)player.stopVideo();
    man('<div class="mic">🎤</div><h1>Karaoke Nhà Lộc</h1><p>Quét mã QR để chọn bài</p>'+(batDau?'':'<button class="to" id="di">▶ Bắt đầu</button>'));
    var b=$('di');if(b){b.onclick=function(){batDau=true;$('mochon').hidden=!('ontouchstart' in window);toanManHinh();taoPlayer();cho();ve(hang);};b.focus();}}
  /* dung dien thoai lam TV: toan man hinh, xoay ngang, giu man hinh sang (TV khong co cam ung nen bo qua) */
  function giuSang(){if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(function(){});}
  function toanManHinh(){if(!('ontouchstart' in window))return;var h=document.documentElement;giuSang();
    if(!h.requestFullscreen)return;var p=h.requestFullscreen();
    if(p&&p.then)p.then(function(){if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(function(){});},function(){});}
  /* chuyen app roi quay lai thi trinh duyet thoat toan man hinh: hien nut de cham mot cai la vao lai */
  function nutTo(){$('lai').hidden=!(batDau&&('ontouchstart' in window)&&document.documentElement.requestFullscreen&&!document.fullscreenElement&&!matchMedia('(display-mode: fullscreen)').matches);}
  $('lai').onclick=function(){toanManHinh();if(san&&dang)player.playVideo();};
  document.addEventListener('fullscreenchange',nutTo);
  /* thoat ra thi dung tieng, quay lai nhay toi dung giay nhu bai van chay; bai dang tam dung san thi de nguyen */
  var daDung=null;
  document.addEventListener('visibilitychange',function(){if(!('ontouchstart' in window)||!san||!can)return;
    if(document.hidden){var s=player.getPlayerState();if(s===1||s===3){ghi();daDung={k:can.k,t:player.getCurrentTime(),luc:Date.now()};player.pauseVideo();}}
    else if(daDung){if(daDung.k===can.k){player.seekTo(bu(daDung.t,daDung.luc,player.getDuration?player.getDuration():0),true);player.playVideo();}daDung=null;}});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&batDau&&('ontouchstart' in window)){giuSang();nutTo();}});
  /* mot may vua lam man hinh vua chon bai: bang chon nam ben phai, video van hien ben trai */
  var bang=null,tuDong=null;
  /* chon bai xong 2 giay khong cham gi nua thi bang tu dong lai, video bung full */
  function henDong(){clearTimeout(tuDong);tuDong=setTimeout(function(){tuDong=null;moBang(false);},2000);}
  function nghe(){var d=bang.contentDocument;if(!d)return;
    d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.tron,#them'))henDong();},true);
    ['touchstart','touchmove','input','scroll'].forEach(function(n){d.addEventListener(n,function(){if(tuDong)henDong();},true);});}
  function moBang(mo){
    if(!mo){clearTimeout(tuDong);tuDong=null;}
    if(mo&&!bang){bang=document.createElement('iframe');bang.className='bang';bang.allow='microphone';bang.onload=nghe;bang.src='index.html?p='+ma;document.body.appendChild(bang);}
    if(bang)bang.hidden=!mo;document.body.classList.toggle('chon',mo);$('mochon').textContent=mo?'✕ Đóng':'➕ Chọn bài';}
  $('mochon').onclick=function(){moBang(!document.body.classList.contains('chon'));};
  /* coi nhu bai van chay khi vang mat: giay luc thoat + thoi gian da di. Di qua 2 phut hoac qua cuoi bai thi phat tiep tu cho thoat */
  function bu(t,luc,dai){var di=(Date.now()-luc)/1000,moi=t+di;return di<120&&!(dai&&moi>dai-5)?moi:t;}
  function doanDo(k){var a=String(nho('k_vt')||'').split('|');if(a[0]!==k)return 0;var t=bu(+a[1],+a[2]||0,+a[3]||0);return t>5?Math.floor(t):0;}
  function ghi(){if(!san||!can||can.k!==dang||!player.getCurrentTime||!dung())return;var t=player.getCurrentTime();if(t>3)nho('k_vt',[can.k,t,Date.now(),player.getDuration?player.getDuration():0].join('|'));}
  setInterval(function(){if(!document.hidden)ghi();},1000);
  /* dien thoai may chinh lam man hinh: tu nghe va cham moi bai, khoi bam */
  var nutCham=document.createElement('button'),chuCham=$('chamtt'),baiCham=null,tat;
  Diem.nut(nutCham,chuCham);
  new MutationObserver(function(){chuCham.hidden=!chuCham.textContent;clearTimeout(tat);tat=setTimeout(function(){chuCham.hidden=true;},6000);}).observe(chuCham,{childList:true});
  function tuCham(x){
    if(!batDau||!('ontouchstart' in window)||nho('k_chinh')!=='1'||nho('k_tucham')!=='1')return;
    Diem.bai(x);
    if(!x){baiCham=null;return;}
    if(x.k!==baiCham){baiCham=x.k;nutCham.onclick();}}
  /* mac dinh tat: mo micro co the lam dien thoai bo loa Bluetooth, chuyen sang kieu goi dien. Da co khach cham sao */
  function veTc(){$('tc').hidden=!('ontouchstart' in window)||nho('k_chinh')!=='1';$('tc').textContent='🎙 Tự chấm bằng micro: '+(nho('k_tucham')==='1'?'Bật':'Tắt');}
  $('tc').onclick=function(){var bat=nho('k_tucham')!=='1';nho('k_tucham',bat?'1':'');if(!bat&&baiCham){baiCham=null;Diem.bai(null);}veTc();if(bat)tuCham(hang[0]);};veTc();
  function xong(k){Phong.bo(k).then(function(){lay();},function(){});}
  function taoPlayer(){
    if(player||!(window.YT&&YT.Player))return;
    var o={width:'100%',height:'100%',playerVars:{autoplay:1,fs:0,rel:0,playsinline:1},events:{
      onReady:function(){san=true;if(can)chay();},
      onStateChange:function(e){if(!can||can.k!==dang)return;if(e.data===0&&dung())xong(can.k);},
      onError:function(){var k=dang;if(!can||!dung())return;man('<h1>Video này không cho phát ở đây, qua bài khác…</h1>');hen=setTimeout(function(){if(dang===k)xong(k);},4000);}}};
    if(can){o.videoId=can.id;if(can.tu)o.playerVars.start=can.tu;}
    player=new YT.Player('yt',o);
  }
  /* bo qua su kien tre cua video cu */
  function dung(){var d=player.getVideoData&&player.getVideoData();return !d||!d.video_id||d.video_id===can.id;}
  function chay(){player.loadVideoById({videoId:can.id,startSeconds:can.tu||0});}
  window.onYouTubeIframeAPIReady=function(){if(batDau){taoPlayer();}};
  function phat(x){
    var id=/^[\w-]{11}$/.test(x.id||'')?x.id:'';
    if(!id){xong(x.k);return;}
    clearTimeout(hen);can={k:x.k,id:id,tu:doanDo(x.k)};hienVideo();
    if(san)chay();else taoPlayer();
  }
  /* dang hat thi video phu kin man hinh; co diem thi thu lai 20 giay de thay bang diem */
  /* hang cho hien 15 giay khi sang bai moi hoac danh sach thay doi, roi tu mat */
  var khoaKe='',hienKe=false,hk;
  function khungTo(){var to=!!(batDau&&dang)&&$('diem').hidden;$('man').className=to?'man lon':'man';$('nhan').hidden=!to;if(to)$('nhan').textContent='🎤 '+ten;
    var u=$('ke');u.innerHTML='';hang.slice(1,6).forEach(function(y,i){var d=document.createElement('div'),b=document.createElement('b');b.textContent=(i+1)+'. '+(y.ai||'Khách');d.appendChild(b);d.appendChild(document.createTextNode(' · '+String(y.t).replace(/^\s*karaoke\s*[|\-:]?\s*/i,'')));u.appendChild(d);});
    var kk=hang.map(function(y){return y.k;}).join();
    if(to&&kk!==khoaKe){khoaKe=kk;hienKe=true;clearTimeout(hk);hk=setTimeout(function(){hienKe=false;khungTo();},15000);}
    u.hidden=!to||!hienKe||hang.length<2;}
  /* hat xong mot bai (tren 20 giay): moi ca nha cham sao, hien 30 giay tren man hinh. Man hinh cam ung thi bam duoc luon */
  var vua=null,vuaLuc=0,saoK='',saoDa=0,saoHen;
  function veHang(){veSao($('saoHang'),saoDa,function(n){saoDa=n;veHang();Phong.cham(n).then(function(){lay();},function(){});});}
  function moiSao(x){if(!x||Date.now()-vuaLuc<20000)return;saoK=x.k;saoDa=0;
    Phong.moSao(x).then(function(){lay();},function(){});
    $('saoTen').textContent='🎉 Mời cả nhà chấm sao cho '+(x.ai||'Khách');$('saoKq').textContent='Chấm trên điện thoại của mình';
    $('saoHang').hidden=!('ontouchstart' in window);veHang();$('sao').hidden=false;clearTimeout(saoHen);saoHen=setTimeout(function(){$('sao').hidden=true;},30000);}
  function kqSao(s){if(s&&s.k===saoK&&tinhSao(s).n){$('saoTen').textContent='🎉 '+s.ai+' được';$('saoKq').textContent=chuSao(s);$('saoKq').style.cssText='font-size:1.6em;opacity:1';}else $('saoKq').style.cssText='';}
  function ve(l){
    hang=l;$('bao').textContent='';
    var x=l[0];kqSao(l.sao);
    if(batDau&&(x?x.k:'')!==(vua?vua.k:'')){moiSao(vua);vua=x||null;vuaLuc=Date.now();}
    if(batDau){if(x&&x.k!==dang){dang=x.k;phat(x);}else if(!x&&dang){dang=null;cho();}tuCham(x);}
    if(!batDau&&$('di'))$('di').textContent=x&&doanDo(x.k)?'▶ Hát tiếp':'▶ Bắt đầu';
    var k=x?x.k:'';if(k!==khoa){truoc=ten;doiLuc=Date.now();khoa=k;}ten=x?x.ai||'Khách':'';
    $('hat').hidden=!(batDau&&x);
    if(batDau&&x){$('ten').textContent=x.ai||'Khách';$('bai').textContent=x.t;}
    var u=$('ds');u.innerHTML='';(batDau?l.slice(1):l).forEach(function(y,i){u.appendChild(dong(y,i+1));});
    khungTo();
  }
  $('qua').onclick=function(){if(hang[0])xong(hang[0].k);};
  $('moi').onclick=function(){var v=prompt('Đặt mã phòng: đúng 6 chữ hoặc số, không dấu.\nMọi người phải quét mã lại.',ma);if(v===null)return;v=v.trim().toUpperCase();
    if(!/^[A-Z0-9]{6}$/.test(v)){alert('Mã phải đúng 6 chữ hoặc số, không dấu, không khoảng trắng.');return;}
    if(v===ma)return;nho('k_ma2',v);location.href=location.pathname;};
  /* diem den ngay sau khi doi bai thi la cua nguoi vua hat xong */
  Phong.theoDiem(function(d){moBang(false);var n=Date.now()-doiLuc<15000&&truoc?truoc:ten||truoc;$('dten').textContent='🏆 '+(n||'Khách')+' được';$('dso').textContent=d+' điểm';$('diem').hidden=false;if(document.fullscreenElement&&document.fullscreenElement!==document.documentElement&&document.exitFullscreen)document.exitFullscreen();khungTo();clearTimeout(an);an=setTimeout(function(){$('diem').hidden=true;khungTo();},20000);});
  cho();
  lay=Phong.theo(ve,function(){$('bao').textContent='Mất kết nối, đang thử lại…';});
})();
