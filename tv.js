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
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&batDau&&('ontouchstart' in window)){giuSang();nutTo();}});
  /* mot may vua lam man hinh vua chon bai: bang chon nam ben phai, video van hien ben trai */
  var bang=null;
  function moBang(mo){
    if(mo&&!bang){bang=document.createElement('iframe');bang.className='bang';bang.allow='microphone';bang.src='index.html?p='+ma;document.body.appendChild(bang);}
    if(bang)bang.hidden=!mo;document.body.classList.toggle('chon',mo);$('mochon').textContent=mo?'✕ Đóng':'➕ Chọn bài';}
  $('mochon').onclick=function(){moBang(!document.body.classList.contains('chon'));};
  function xong(k){Phong.bo(k).then(function(){lay();},function(){});}
  function taoPlayer(){
    if(player||!(window.YT&&YT.Player))return;
    var o={width:'100%',height:'100%',playerVars:{autoplay:1,fs:0,rel:0,playsinline:1},events:{
      onReady:function(){san=true;if(can)chay();},
      onStateChange:function(e){if(!can||can.k!==dang)return;if(e.data===0&&dung())xong(can.k);},
      onError:function(){var k=dang;if(!can||!dung())return;man('<h1>Video này không cho phát ở đây, qua bài khác…</h1>');hen=setTimeout(function(){if(dang===k)xong(k);},4000);}}};
    if(can)o.videoId=can.id;
    player=new YT.Player('yt',o);
  }
  /* bo qua su kien tre cua video cu */
  function dung(){var d=player.getVideoData&&player.getVideoData();return !d||!d.video_id||d.video_id===can.id;}
  function chay(){player.loadVideoById(can.id);}
  window.onYouTubeIframeAPIReady=function(){if(batDau){taoPlayer();}};
  function phat(x){
    var id=/^[\w-]{11}$/.test(x.id||'')?x.id:'';
    if(!id){xong(x.k);return;}
    clearTimeout(hen);can={k:x.k,id:id};hienVideo();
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
  function ve(l){
    hang=l;$('bao').textContent='';
    var x=l[0];
    if(batDau){if(x&&x.k!==dang){dang=x.k;phat(x);}else if(!x&&dang){dang=null;cho();}}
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
