(function(){
  var $=function(i){return document.getElementById(i);};
  var tong='';
  /* chu phong moi duoc qua bai, uu tien, xoa bai nguoi khac. Chan bam nham, khong phai khoa bao mat. */
  var chinh=nho('k_chinh')==='1',chu=chinh||!!nho('k_chumk'),cuaToi=[];try{cuaToi=JSON.parse(nho('k_cua')||'[]');}catch(e){}
  function cua(x){return cuaToi.indexOf(x.id+'|'+x.ai)>=0;}
  function bam(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%1000003;return h;}
  var MACDINH='5279';
  function veChu(){$('doi').hidden=!chinh;$('chu').textContent=chinh?'👑 Máy chính':chu?'👑 Đang là chủ phòng':'👤 KHÁCH';$('chu').style.background=chu?'var(--vang)':'';$('chu').style.color=chu?'#123a46':'';}
  var m=(/[?&]p=([A-Za-z0-9]{6})/.exec(location.search)||[])[1]||nho('k_phong'),hang=[],cu='',lay=null;
  function bao(t){$('bao').textContent=t||'';}
  function doiQuyen(){veChu();cu='';ve(hang);}
  /* may chinh doi mat ma thi cac may dung ma cu mat quyen */
  function soat(){Phong.mat().then(function(v){
    if(chinh){var luu=nho('k_mat');if(!v&&luu)Phong.datMat(luu).catch(function(){});return;}
    if(chu&&nho('k_chumk')!==(v||MACDINH)){chu=false;nho('k_chumk','');doiQuyen();bao('Mật mã chủ phòng đã đổi.');}},function(){});}
  function vao(ma){
    ma=(ma||'').toUpperCase();if(!/^[A-Z0-9]{6}$/.test(ma)){$('vao').hidden=false;$('trong').style.display='none';$('phong').textContent='';return;}
    nho('k_phong',ma);Phong.dat(ma);$('phong').textContent='Phòng '+ma+' ✎';$('vao').hidden=true;$('trong').style.display='';
    soat();setInterval(soat,3000);
    lay=Phong.theo(ve,function(){bao('Mất kết nối, đang thử lại…');});
  }
  function ve(l){
    hang=l;var s=JSON.stringify(l);if(s===cu)return;cu=s;
    Diem.bai(l[0]);
    $('qua').hidden=!(l[0]&&(chu||cua(l[0])));
    $('dang').innerHTML='';$('ds').innerHTML='';
    if(l[0])$('dang').appendChild(dong(l[0],null));
    l.slice(1).forEach(function(x,i){var b=document.createElement('button');b.textContent='✕';b.className='xoa';b.setAttribute('aria-label','Bỏ bài');b.onclick=function(){Phong.bo(x.k).then(lay);};var li=dong(x,i+1,chu||cua(x)?b:null);
      if(i>0&&chu){var u=document.createElement('button');u.textContent='⬆ Ưu tiên';u.className='len';u.onclick=function(){u.disabled=true;Phong.len(hang[0],x).then(lay,function(){u.disabled=false;bao('Chưa đổi được, kiểm tra mạng.');});};li.insertBefore(u,b);}

      $('ds').appendChild(li);});
  }
  function them(t,id,nut){
    if(nut)nut.disabled=true;
    var ai=($('ten').value.trim()||'Khách').slice(0,40);
    Phong.them({t:String(t).slice(0,200),id:id,ai:ai}).then(function(){cuaToi.push(id+'|'+ai);cuaToi=cuaToi.slice(-100);nho('k_cua',JSON.stringify(cuaToi));cu='';if(nut)nut.textContent='✓';bao('Đã thêm vào hàng chờ.');lay();},function(){if(nut)nut.disabled=false;bao('Chưa thêm được, kiểm tra mạng.');});
  }
  function giaiMa(h){var d=new DOMParser().parseFromString(h,'text/html');return d.body.textContent;}
  $('f').onsubmit=function(e){
    e.preventDefault();var q=$('tim').value.trim();if(!q)return;
    if(!/^AIza/.test(KHOA_YOUTUBE)){bao('Chưa dán khóa YouTube vào config.js. Tạm thời dán link bài hát.');return;}
    bao('Đang tìm…');$('kq').innerHTML='';$('tim').blur();
    var u='https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=12&q='+encodeURIComponent((/karaoke/i.test(q)?q:q+' karaoke')+(tong?' '+tong:''))+'&key='+encodeURIComponent(KHOA_YOUTUBE);
    fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(j){
      bao(j.items.length?'':'Không thấy bài nào.');
      j.items.forEach(function(v){
        var t=giaiMa(v.snippet.title),b=document.createElement('button');b.textContent='+';b.className='tron';b.setAttribute('aria-label','Chọn bài');b.onclick=function(){them(t,v.id.videoId,b);};
        var li=dong({t:t,ai:giaiMa(v.snippet.channelTitle)},null,b),img=document.createElement('img');img.alt='';img.src=v.snippet.thumbnails.default.url;li.replaceChild(img,li.firstChild);$('kq').appendChild(li);
      });
    }).catch(function(e){bao(String(e.message)==='403'?'Hết lượt tìm hôm nay, hoặc khóa chưa đúng. Dán link vẫn dùng được.':'Không tìm được, kiểm tra mạng.');});
  };
  /* tim bang giong noi: tam nha mic cham diem (ca cua man hinh Karaoke TV) de nhan giong */
  var Nghe=window.SpeechRecognition||window.webkitSpeechRecognition,nghe=null;
  /* nam trong man hinh Karaoke TV thi cho trang ngoai nghe: nhan giong trong khung con co may khong tra chu */
  try{if(window.parent!==window)Nghe=window.parent.SpeechRecognition||window.parent.webkitSpeechRecognition||Nghe;}catch(e){}
  function nhaMic(b){Diem.tam(b);try{if(window.parent!==window&&window.parent.Diem)window.parent.Diem.tam(b);}catch(e){}}
  var LOI={'not-allowed':'Chưa được phép dùng mic.','service-not-allowed':'Máy không cho dùng nhận giọng.','no-speech':'Không nghe thấy tiếng nói.','audio-capture':'Không lấy được mic, có thể app khác đang giữ.','network':'Nhận giọng cần mạng, đang lỗi mạng.','language-not-supported':'Máy chưa hỗ trợ tiếng Việt.'};
  if(Nghe){$('noi').hidden=false;$('noi').onclick=function(){
    if(nghe){nghe.tuDung=true;nghe.xong();return;}
    var r=new Nghe(),chuNghe='',het=false,hen;nghe=r;r.lang='vi-VN';r.interimResults=true;
    r.xong=function(){try{r.stop();}catch(e){}setTimeout(ketThuc,1500);};
    function ketThuc(loi){if(het)return;het=true;clearTimeout(hen);nghe=null;try{r.abort&&r.abort();}catch(e){}
      $('noi').style.background='';$('noi').style.color='';nhaMic(false);
      if(chuNghe){$('tim').value=chuNghe.replace(/[.?!]+$/,'');bao('');$('f').requestSubmit();}
      else bao(r.loi?(LOI[r.loi]||'Lỗi nhận giọng: '+r.loi):r.tuDung?'Đã dừng nghe.':'Chưa nghe được chữ nào, bấm micro nói lại.');}
    nhaMic(true);$('noi').style.background='#e53935';$('noi').style.color='#fff';bao('Đang mở mic…');
    r.onaudiostart=function(){bao('Mic đã mở, đọc tên bài hát…');};
    r.onspeechstart=function(){bao('Đang nghe thấy tiếng…');};
    r.onresult=function(e){var t='',cuoi=false;for(var i=0;i<e.results.length;i++){t+=e.results[i][0].transcript;if(e.results[i].isFinal)cuoi=true;}chuNghe=t.trim();$('tim').value=chuNghe;if(cuoi)ketThuc();};
    r.onerror=function(e){if(e.error!=='aborted')r.loi=e.error;};
    r.onend=function(){ketThuc();};
    hen=setTimeout(function(){r.xong();},10000);
    /* cho mic cham diem nha han roi moi nghe */
    setTimeout(function(){if(het)return;try{r.start();}catch(e){r.loi=e.name;ketThuc();}},300);};}
  [].forEach.call($('tong').children,function(b){b.onclick=function(){tong=tong===b.dataset.t?'':b.dataset.t;[].forEach.call($('tong').children,function(c){c.className=c.dataset.t===tong?'on':'';});if($('tim').value.trim())$('f').requestSubmit();};});
  Diem.nut($('cham'),$('kqd'),function(x){
    /* chi chu phong hoac nguoi chon bai moi lam ngung bai, tranh bam cham diem de cat bai nguoi khac */
    if(chu||cua(x))Phong.bo(x.k).then(lay,function(){bao('Chưa qua bài được, kiểm tra mạng.');});else bao('Bài vẫn phát: chỉ người chọn bài hoặc chủ phòng mới qua được.');});
  /* mo nhu app thi khong co thanh dia chi: bam vao ma phong de doi */
  $('phong').onclick=function(){var p=prompt('Nhập mã phòng đang hiện trên TV');if(p===null)return;p=p.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(p)){alert('Mã phòng gồm 6 chữ hoặc số.');return;}location.href='index.html?p='+p;};
  $('chu').onclick=function(){
    if(chu){if(!confirm('Thoát quyền chủ phòng trên máy này?'))return;chu=chinh=false;nho('k_chinh','0');nho('k_chumk','');doiQuyen();return;}
    var p=prompt('Mật mã chủ phòng');if(p===null)return;p=p.trim();
    if(bam(p)===214252){chu=chinh=true;nho('k_chinh','1');doiQuyen();soat();return;}
    Phong.mat().then(function(v){if(p!==(v||MACDINH)){alert('Mật mã chưa đúng.');return;}chu=true;nho('k_chumk',p);doiQuyen();},function(){alert('Chưa kiểm tra được, xem lại mạng.');});};
  $('doi').onclick=function(){
    var p=prompt('Mật mã mới (4 đến 8 số). Bấm OK để lấy số ngẫu nhiên này, hoặc gõ số khác:',String(1000+Math.floor(Math.random()*9000)));
    if(p===null)return;p=p.trim();if(!/^\d{4,8}$/.test(p)){alert('Mật mã phải là 4 đến 8 chữ số.');return;}
    Phong.datMat(p).then(function(){nho('k_mat',p);alert('Đã đổi. Mật mã mới: '+p);},function(){alert('Chưa đổi được. Kiểm tra mạng, hoặc chưa sửa Rules trên Firebase.');});};
  veChu();
  $('them').onclick=function(){var x=/(?:youtu\.be\/|[?&]v=|shorts\/|live\/)([\w-]{11})/.exec($('link').value);if(!x){bao('Link YouTube chưa đúng.');return;}them('Bài từ link YouTube',x[1]);$('link').value='';};
  $('qua').onclick=function(){if(hang[0])Phong.bo(hang[0].k).then(lay);};
  $('ok').onclick=function(){vao($('ma').value.trim());};
  $('ten').value=nho('k_ten');$('ten').onchange=function(){nho('k_ten',this.value.trim());};
  vao(m);
})();
