(function(){
  var $=function(i){return document.getElementById(i);};
  var tong='';
  /* chu phong moi duoc qua bai, uu tien, xoa bai nguoi khac. Chan bam nham, khong phai khoa bao mat. */
  var chinh=nho('k_chinh')==='1',chu=chinh||!!nho('k_chumk'),cuaToi=[];try{cuaToi=JSON.parse(nho('k_cua')||'[]');}catch(e){}
  function cua(x){return cuaToi.indexOf(x.id+'|'+x.ai)>=0;}
  function bam(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%1000003;return h;}
  var MACDINH='5279';
  function veChu(){$('doi').hidden=!chinh;veKho();$('chu').textContent=chinh?'👑 Máy chính':chu?'👑 Đang là chủ phòng':'👤 KHÁCH';$('chu').style.background=chu?'var(--vang)':'';$('chu').style.color=chu?'#123a46':'';}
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
  /* phieu cham sao: hien 40 giay khi co nguoi vua hat xong */
  var saoCu,saoDa=0,saoHen,xoay=true;
  function phieu(s){
    var k=s?s.k:'',moi=k!==saoCu;
    if(moi){var dau=saoCu===undefined;saoCu=k;saoDa=0;clearTimeout(saoHen);$('sao').hidden=true;
      /* vua mo trang: chi hien neu bai moi xong */
      if(!s||dau&&Math.abs(Date.now()-s.luc)>60000)return;
      $('sao').hidden=false;saoHen=setTimeout(function(){$('sao').hidden=true;},40000);}
    if(!s||$('sao').hidden)return;
    var toi=cua(s);$('saoTen').textContent=toi?'🎤 Mọi người đang chấm cho '+s.ai:'Chấm cho '+s.ai+' mấy sao?';$('saoHang').hidden=toi;$('saoKq').textContent=chuSao(s);
    if(!toi&&(moi||!$('saoHang').firstChild))veHang();}
  function veHang(){veSao($('saoHang'),saoDa,function(n){saoDa=n;veHang();Phong.cham(n).then(function(){lay();clearTimeout(saoHen);saoHen=setTimeout(function(){$('sao').hidden=true;},6000);},function(){$('saoKq').textContent='Chưa gửi được, chấm lại nhé.';});});}
  function veXoay(){$('xoay').hidden=!chu;$('xoay').textContent='🔄 Xoay vòng người hát: '+(xoay?'Bật':'Tắt');}
  $('xoay').onclick=function(){Phong.xoay(!xoay).then(function(){lay();},function(){bao('Chưa đổi được, kiểm tra mạng.');});};
  function ve(l){
    hang=l;phieu(l.sao);xoay=l.xoay;veXoay();var s=JSON.stringify(l);if(s===cu)return;cu=s;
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
    Phong.them({t:String(t).slice(0,200),id:id,ai:ai}).then(function(vt){cuaToi.push(id+'|'+ai);cuaToi=cuaToi.slice(-100);nho('k_cua',JSON.stringify(cuaToi));cu='';if(nut)nut.textContent='✓';bao(vt>1?'Đã thêm, còn '+vt+' bài nữa tới lượt.':vt?'Đã thêm, hát ngay sau bài này.':'Đã thêm, mời lên hát.');lay();},function(){if(nut)nut.disabled=false;bao('Chưa thêm được, kiểm tra mạng.');});
  }
  function giaiMa(h){var d=new DOMParser().parseFromString(h,'text/html');return d.body.textContent;}
  /* hien danh sach bai tim duoc */
  function veKq(l){$('kq').innerHTML='';l.forEach(function(v){
    var b=document.createElement('button');b.textContent='+';b.className='tron';b.setAttribute('aria-label','Chọn bài');b.onclick=function(){them(v.t,v.id,b);};
    var li=dong({t:v.t,ai:v.ai},null,b),img=document.createElement('img');img.alt='';img.loading='lazy';img.src='https://i.ytimg.com/vi/'+v.id+'/default.jpg';li.replaceChild(img,li.firstChild);$('kq').appendChild(li);});}
  function nutThem(chu,fn){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=chu;b.style.width='100%';b.onclick=fn;li.appendChild(b);$('kq').appendChild(li);}
  /* het luot tim: mo YouTube tim bang tay, chep link ve dan */
  function moYT(q){nutThem('▶ Mở YouTube tìm bài này',function(){window.open('https://www.youtube.com/results?search_query='+encodeURIComponent(q),'_blank');bao('Chọn bài trên YouTube, bấm Chia sẻ, Sao chép đường liên kết, rồi quay lại dán vào ô bên dưới.');});}
  $('f').onsubmit=function(e){
    e.preventDefault();var q=$('tim').value.trim();if(!q)return;$('tim').blur();
    bao('Đang tìm…');$('kq').innerHTML='';
    /* kho co san truoc, khong ton luot; khong co moi hoi YouTube */
    Kho.goi().then(function(){if($('tim').value.trim()!==q)return;var l=Kho.tim(q,tong);if(!l.length){online(q);return;}bao('');veKq(l);nutThem('🔍 Tìm thêm trên YouTube',function(){online(q);});});
  };
  function online(q){
    var cau=(/karaoke/i.test(q)?q:q+' karaoke')+(tong?' '+tong:''),khoaCu=cau.toLowerCase(),c=Kho.cu(khoaCu);
    if(c){bao(c.length?'':'Không thấy bài nào.');veKq(c);return;}
    if(!/^AIza/.test(KHOA_YOUTUBE)){bao('Chưa dán khóa YouTube vào config.js. Tạm thời dán link bài hát.');return;}
    bao('Đang tìm trên YouTube…');
    fetch('https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=20&q='+encodeURIComponent(cau)+'&key='+encodeURIComponent(KHOA_YOUTUBE)).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(j){
      var l=j.items.map(function(v){return {t:giaiMa(v.snippet.title),id:v.id.videoId,ai:giaiMa(v.snippet.channelTitle)};});
      if(l.length)Kho.cu(khoaCu,l);bao(l.length?'':'Không thấy bài nào.');veKq(l);
    }).catch(function(e){var het=/403|429/.test(e.message),l=Kho.tim(q,tong,true);if(!l.length&&tong)l=Kho.tim(q,'',true);
      veKq(l);bao(het?(l.length?'YouTube hết lượt tìm hôm nay. Đây là bài gần giống trong kho:':'YouTube hết lượt tìm hôm nay, kho cũng chưa có bài này.'):'Không tìm được, kiểm tra mạng.');if(het)moYT(cau);});
  }
  /* may chinh: lay kho bai */
  function veKho(t){$('kho').hidden=!chinh;if(!chinh)$('khung').hidden=true;$('kho').textContent='📚 Kho bài: '+Kho.so().toLocaleString('vi-VN');var n=Kho.luc()?Math.floor((Date.now()-Kho.luc())/864e5):-1;
    $('khoBao').textContent=t||(n<0?'Kho đang trống. Bấm Lấy bài (khoảng vài phút).':'Lấy '+(n?n+' ngày trước':'hôm nay')+(n>=30?', nên lấy lại.':'.'));$('khoFile').hidden=!Kho.so();
    $('khoDs').innerHTML='';Kho.bang().forEach(function(x,i){$('khoDs').appendChild(dong({t:x[0],ai:x[1]},i+1));});}
  $('kho').onclick=function(){$('khung').hidden=!$('khung').hidden;veKho();};
  $('khoLay').onclick=function(){var b=this;b.disabled=true;Kho.lay(veKho).then(function(r){b.disabled=false;veKho('Xong: '+r.so+' bài từ '+r.kenh+' kênh.'+(r.hong.length?' Không đọc được: '+r.hong.join(', ')+'.':'')+' Bấm Tải kho.json rồi up lên GitHub.');},
    function(e){b.disabled=false;veKho(e.message==='403'?'Khóa YouTube hết lượt hoặc chưa đúng.':e.message==='400'?'Chưa dán khóa YouTube vào config.js.':'Chưa lấy được, kiểm tra mạng rồi bấm lại.');});};
  $('khoFile').onclick=Kho.file;
  $('khoThem').onclick=function(){var u=$('khoLink').value.trim();if(!u)return;Kho.themKenh(u).then(function(t){$('khoLink').value='';veKho('Đã thêm kênh '+t+'. Bấm Lấy bài để lấy thêm.');},function(e){veKho(e.message==='co'?'Kênh này có rồi.':'Link chưa đúng hoặc không đọc được kênh.');});};
  Kho.goi().then(function(){veKho();});
  /* tim bang giong noi: noi toi dau chu hien toi do. Lan dau khong ra chu thi tu thu lai mot lan qua cua so kia */
  var nghe=null;
  function nhaMic(b){Diem.tam(b);try{if(window.parent!==window&&window.parent.Diem)window.parent.Diem.tam(b);}catch(e){}}
  /* dang go o tim: nha mic cham diem de micro ban phim nghe duoc */
  $('tim').addEventListener('focus',function(){nhaMic(true);});$('tim').addEventListener('blur',function(){if(!nghe)nhaMic(false);});
  function doNut(b){$('noi').style.background=b?'#e53935':'';$('noi').style.color=b?'#fff':'';}
  function bo(w){try{return w.SpeechRecognition||w.webkitSpeechRecognition;}catch(e){return null;}}
  var CUA=[bo(window)];if(window.parent!==window&&bo(window.parent))CUA.push(bo(window.parent));else CUA.push(CUA[0]);
  var LOI={'not-allowed':'Chưa được phép dùng micro.','service-not-allowed':'Máy không cho Chrome nhận giọng.','audio-capture':'Không lấy được micro, có thể app khác đang giữ.','network':'Nhận giọng cần mạng, mạng đang lỗi.','language-not-supported':'Máy chưa hỗ trợ tiếng Việt.'};
  function nghethu(lan,vet){
    var r=new CUA[lan](),chu2='',het=false,hen,yen,tuDung=false,loi='';
    function ghi(x){if(vet.indexOf(x)<0||x==='|')vet.push(x);}
    function henYen(ms){clearTimeout(yen);yen=setTimeout(dung,ms);}
    function dung(){try{r.stop();}catch(e){}clearTimeout(hen);hen=setTimeout(xong,chu2?300:2500);}
    function xong(){if(het)return;het=true;clearTimeout(hen);clearTimeout(yen);try{r.abort();}catch(e){}
      if(!chu2&&!tuDung&&lan===0&&loi!=='not-allowed'){ghi('|');bao('Chưa ra chữ, đọc lại lần nữa…');setTimeout(function(){if(nghe)nghethu(1,vet);},250);return;}
      nghe=null;doNut(false);nhaMic(false);
      if(chu2){$('tim').value=chu2.replace(/[.?!]+$/,'');bao('');$('f').requestSubmit();return;}
      if(tuDung&&vet.indexOf('tiếng')<0){bao('Đã dừng nghe.');return;}
      if(tuDung){bao('Chưa ra chữ.');return;}
      /* may nay nghe duoc tieng ma khong ra chu: nho lai, lan sau bam la mo ban phim luon */
      if(!LOI[loi]){nho('k_noihong',String(Date.now()));bao('Máy này không tự chép giọng được. Bấm micro lần nữa để mở bàn phím, rồi bấm micro trên bàn phím.');return;}
      bao(LOI[loi]);}
    nghe={dung:function(){tuDung=true;dung();}};
    r.lang='vi-VN';r.interimResults=true;r.maxAlternatives=1;
    r.onaudiostart=function(){ghi('mic');bao('Đọc tên bài hát…');};
    r.onspeechstart=function(){ghi('tiếng');};
    r.onresult=function(e){var t='',cuoi=false;for(var i=0;i<e.results.length;i++){t+=e.results[i][0].transcript;if(e.results[i].isFinal)cuoi=true;}
      t=t.trim();if(!t)return;ghi('chữ');chu2=t;$('tim').value=t;if(cuoi)xong();else henYen(1500);};
    r.onnomatch=function(){ghi('không-khớp');};
    r.onerror=function(e){if(e.error==='aborted'&&het)return;loi=e.error;ghi('lỗi-'+e.error);};
    r.onend=function(){ghi('hết');xong();};
    hen=setTimeout(dung,8000);
    try{r.start();}catch(e){loi=e.name;ghi('lỗi-'+e.name);xong();}}
  /* Gemini nghe truc tiep: vua noi vua gui, chu hien theo loi noi. Khoa chi luu trong may nay */
  var TUVUNG='Kẻ say tình,Duyên phận,Không môn đăng hộ đối,Sầu tím thiệp hồng,Con đường xưa em đi,Đắp mộ cuộc tình,Nỗi buồn hoa phượng,Đoạn cuối tình yêu,Vùng lá me bay,Xin gọi nhau là cố nhân,Lâu đài tình ái,Hoa nở về đêm,Nhẫn cỏ cho em,Chuyến tàu hoàng hôn,Thành phố buồn,Giọt lệ đài trang,Tình nhỏ mau quên,Mưa nửa đêm,Áo mới Cà Mau,Hồ Quang Hiếu,Hồ Việt Trung,Đan Trường,Quang Lê,Lệ Quyên,Như Quỳnh,Mạnh Quỳnh,Phi Nhung,Út Nhị,Tone nam,Tone nữ,Song ca'.split(',');
  var TAI=['gemini-transcribe-live-1','gemini-3.5-transcribe-live'];
  function ngheGemini(khoa){
    var AC=window.AudioContext||window.webkitAudioContext,ac,mic,ws,thuMay=0,xongRoi=false,san=false,cho=[],chot='',tam='',hen,yen,ketThuc=false,im=0;
    function chu3(){return (chot+' '+tam).replace(/\s+/g,' ').trim();}
    function dong(){if(xongRoi)return false;xongRoi=true;clearTimeout(hen);clearTimeout(yen);if(mic)mic.getTracks().forEach(function(t){t.stop();});if(ac)ac.close();try{if(ws)ws.close();}catch(e){}nghe=null;doNut(false);nhaMic(false);return true;}
    function xong(loi){var t=chu3().replace(/[.,?!…]+$/,'');if(!dong())return;
      if(t){$('tim').value=t;bao('');$('f').requestSubmit();}else bao(loi||'Chưa nghe ra chữ nào, bấm micro đọc lại.');}
    function thoi(x){xong(x+' Bấm micro trên bàn phím, đọc tên bài rồi bấm Tìm.');$('tim').focus();}
    /* ngung noi: bao het tieng, cho ban chep cuoi cung mot chut */
    function dung(){if(ketThuc||xongRoi)return;ketThuc=true;if(mic)mic.getTracks().forEach(function(t){t.stop();});
      if(!san){xong('Đã dừng nghe.');return;}
      try{ws.send('{"realtimeInput":{"audioStreamEnd":true}}');}catch(e){}clearTimeout(hen);hen=setTimeout(xong,1200);}
    nghe={dung:dung};
    /* qua 2 giay chua noi duoc thi thoi, mo ban phim */
    hen=setTimeout(function(){thoi('Mạng chậm.');},2000);
    function noi(){ws=new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key='+encodeURIComponent(khoa));
    ws.binaryType='arraybuffer';
    ws.onopen=function(){ws.send(JSON.stringify({setup:{model:'models/'+TAI[thuMay],generationConfig:{responseModalities:['TEXT']},inputAudioTranscription:{languageCodes:['vi-VN'],customVocabulary:TUVUNG}}}));};
    ws.onmessage=function(e){if(xongRoi)return;var j;try{j=JSON.parse(typeof e.data==='string'?e.data:new TextDecoder().decode(e.data));}catch(x){return;}
      if(j.setupComplete){san=true;cho.forEach(function(x){ws.send(x);});cho=[];clearTimeout(hen);hen=setTimeout(dung,7000);return;}
      var s=j.serverContent;if(!s)return;
      if(s.interimInputTranscription&&s.interimInputTranscription.text)tam=s.interimInputTranscription.text;
      if(s.inputTranscription&&s.inputTranscription.text){chot+=' '+s.inputTranscription.text;tam='';if(ketThuc){xong();return;}}
      var t=chu3();if(t&&t!==$('tim').value){$('tim').value=t;bao('Đang nghe…');clearTimeout(yen);yen=setTimeout(dung,tam?1300:700);}};
    ws.onclose=function(e){if(xongRoi)return;var r=e.reason||'';
      if(/api.?key|credential|unauth/i.test(r)){nho('k_gm','');hoiRoi=false;nho('k_noihong',String(Date.now()));xong('Khóa Gemini chưa đúng. Bấm micro để dán lại.');}
      else if(/quota|exhaust|billing|limit/i.test(r))xong('Gemini hết lượt. Dùng micro bàn phím.');
      /* ban moi khong nhan thi thu ban cu, tieng da thu van giu trong hang cho */
      else if(!san&&thuMay+1<TAI.length){thuMay++;noi();}
      else xong('Gemini ngắt kết nối (Bản 23: '+e.code+' '+r.slice(0,90)+')');};}
    noi();
    /* dang phat nhac thi khu tieng nhac, khong thi de tieng nguyen cho ro */
    navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!!hang.length,noiseSuppression:true,autoGainControl:true}}).then(function(m){
      if(xongRoi){m.getTracks().forEach(function(t){t.stop();});return;}
      mic=m;try{ac=new AC({sampleRate:16000});}catch(e){ac=new AC();}if(ac.resume)ac.resume();
      var src=ac.createMediaStreamSource(m),xl=ac.createScriptProcessor(2048,1,1);
      xl.onaudioprocess=function(e){if(xongRoi||ketThuc)return;var f=e.inputBuffer.getChannelData(0),b=new Uint8Array(f.length*2),v=new DataView(b.buffer),c='',to=0;
        for(var i=0;i<f.length;i++)to+=f[i]*f[i];
        /* doc xong roi ma 2 giay khong ra chu thi thoi */
        if(Math.sqrt(to/f.length)>0.02)im=Date.now();else if(san&&im&&!chu3()&&Date.now()-im>2000){thoi('Chưa nghe ra chữ.');return;}
        for(i=0;i<f.length;i++)v.setInt16(i*2,Math.max(-1,Math.min(1,f[i]))*32767,true);
        for(i=0;i<b.length;i++)c+=String.fromCharCode(b[i]);
        var g=JSON.stringify({realtimeInput:{audio:{data:btoa(c),mimeType:'audio/pcm;rate='+ac.sampleRate}}});
        if(san)ws.send(g);else cho.push(g);};
      src.connect(xl);xl.connect(ac.destination);bao('Đọc tên bài hát…');
    },function(){xong('Chưa dùng được micro. Kiểm tra quyền micro.');});}
  var hoiRoi=false;
  if(CUA[0]||chinh||nho('k_gm')){$('noi').hidden=false;$('noi').onclick=function(){
    if(nghe){nghe.dung();return;}
    var hong=!CUA[0]||Date.now()-(+nho('k_noihong')||0)<30*864e5,khoa=nho('k_gm');
    if(hong&&!khoa&&chinh&&!hoiRoi){hoiRoi=true;khoa=(prompt('Dán khóa Gemini để bấm là nói (lấy ở aistudio.google.com/apikey). Chỉ lưu trong máy này. Bỏ qua thì dùng micro bàn phím.')||'').trim();if(khoa)nho('k_gm',khoa);}
    if(hong&&!khoa){$('tim').value='';$('tim').focus();bao('Bấm micro trên bàn phím, đọc tên bài rồi bấm Tìm.');return;}
    nghe={dung:function(){nghe=null;doNut(false);nhaMic(false);bao('Đã dừng nghe.');}};
    $('tim').value='';$('tim').blur();doNut(true);nhaMic(true);bao('Đang mở micro…');
    /* cho mic cham diem nha ra */
    setTimeout(function(){if(!nghe)return;if(khoa)ngheGemini(khoa);else nghethu(0,[]);},khoa?120:250);};}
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
