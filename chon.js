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
  var ghiChu='';
  $('f').onsubmit=function(e){
    e.preventDefault();var q=$('tim').value.trim();if(!q)return;
    if(!/^AIza/.test(KHOA_YOUTUBE)){bao('Chưa dán khóa YouTube vào config.js. Tạm thời dán link bài hát.');return;}
    bao('Đang tìm…');$('kq').innerHTML='';$('tim').blur();
    var u='https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=12&q='+encodeURIComponent((/karaoke/i.test(q)?q:q+' karaoke')+(tong?' '+tong:''))+'&key='+encodeURIComponent(KHOA_YOUTUBE);
    fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(j){
      bao((j.items.length?'':'Không thấy bài nào. ')+ghiChu);ghiChu='';
      j.items.forEach(function(v){
        var t=giaiMa(v.snippet.title),b=document.createElement('button');b.textContent='+';b.className='tron';b.setAttribute('aria-label','Chọn bài');b.onclick=function(){them(t,v.id.videoId,b);};
        var li=dong({t:t,ai:giaiMa(v.snippet.channelTitle)},null,b),img=document.createElement('img');img.alt='';img.src=v.snippet.thumbnails.default.url;li.replaceChild(img,li.firstChild);$('kq').appendChild(li);
      });
    }).catch(function(e){bao(String(e.message)==='403'?'Hết lượt tìm hôm nay, hoặc khóa chưa đúng. Dán link vẫn dùng được.':'Không tìm được, kiểm tra mạng.');});
  };
  /* tim bang giong noi: tu thu am vai giay roi nho Gemini chep ra chu. Khoa Gemini chi luu trong may nay, khong dua len GitHub */
  var thu=null,dai=0,MAU=['gemini-3.5-flash-lite','gemini-3.1-flash-lite'];
  function nhaMic(b){Diem.tam(b);try{if(window.parent!==window&&window.parent.Diem)window.parent.Diem.tam(b);}catch(e){}}
  function doNut(b){$('noi').style.background=b?'#e53935':'';$('noi').style.color=b?'#fff':'';}
  function hoiKhoa(){var k=prompt('Dán khóa Gemini (lấy ở aistudio.google.com/apikey). Chỉ lưu trong máy này.');k=(k||'').trim();if(k)nho('k_gm',k);return k;}
  function chep(data,kieu,khoa,i){
    var ngat=window.AbortController?new AbortController():null,hen=setTimeout(function(){if(ngat)ngat.abort();},6000);
    bao('Đang chép ra chữ…');
    return fetch('https://generativelanguage.googleapis.com/v1beta/models/'+MAU[i]+':generateContent',{method:'POST',signal:ngat?ngat.signal:undefined,headers:{'Content-Type':'application/json','x-goog-api-key':khoa},
      body:JSON.stringify({contents:[{parts:[{inline_data:{mime_type:kieu,data:data}},{text:'Chép lại đúng từng tiếng người Việt nói trong đoạn ghi âm. Không đoán, không đổi thành tên bài hát khác, không thêm gì. Nếu không nghe rõ tiếng người nói thì chỉ trả về ---'}]}],generationConfig:{temperature:0}})}).then(function(r){
        if((r.status===404||r.status===429||r.status===503)&&i+1<MAU.length)return clearTimeout(hen), chep(data,kieu,khoa,i+1);
        if(!r.ok)throw new Error(r.status);
        return r.json().then(function(j){clearTimeout(hen);ghiChu='Bản 19 · '+MAU[i]+' · thu '+Math.round(dai/1000)+' giây. Đọc: ';var c=j.candidates&&j.candidates[0],p=c&&c.content&&c.content.parts;return (p||[]).map(function(x){return x.text||'';}).join('').trim();});}).catch(function(e){clearTimeout(hen);if(e.name!=='AbortError')throw e;throw new Error('quá lâu');});}
  function gui(blob){
    var f=new FileReader();f.onload=function(){
      chep(String(f.result).split(',')[1],(blob.type||'audio/webm').split(';')[0],nho('k_gm'),0).then(function(t){
        t=t.replace(/[.?!"]+$/,'').replace(/^"/,'');
        if(!t||/^-+$/.test(t)){bao('Chưa nghe ra chữ nào, bấm micro đọc lại.');return;}
        ghiChu+=t;$('tim').value=t;$('f').requestSubmit();
      }).catch(function(e){var m=String(e.message);
        if(m==='400'||m==='401'||m==='403'){nho('k_gm','');bao('Khóa Gemini chưa đúng (lỗi '+m+'). Bấm micro để dán lại.');}
        else if(m==='quá lâu')bao('Mạng chậm quá. Bấm ô tìm rồi dùng micro bàn phím cho nhanh.');
        else bao(m==='429'?'Gemini hết lượt, thử lại sau.':'Không chép được ra chữ ('+m+').');});};
    f.readAsDataURL(blob);}
  var md=navigator.mediaDevices;
  if(md&&window.MediaRecorder){$('noi').hidden=false;$('noi').onclick=function(){
    if(thu){if(thu.dung)thu.dung();return;}
    if(!nho('k_gm')&&!hoiKhoa())return;
    thu={};doNut(true);nhaMic(true);bao('Đang mở mic…');
    function xong(){thu=null;doNut(false);nhaMic(false);}
    md.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}}).then(function(mic){
      var r=new MediaRecorder(mic),manh=[],hen;
      r.ondataavailable=function(e){if(e.data.size)manh.push(e.data);};
      r.onstop=function(){dai=Date.now()-thu.luc;clearTimeout(hen);mic.getTracks().forEach(function(t){t.stop();});xong();gui(new Blob(manh,{type:r.mimeType}));};
      thu.dung=function(){if(r.state!=='inactive')r.stop();};
      var luc=Date.now();thu.luc=luc;r.start();hen=setTimeout(thu.dung,6000);bao('Đọc tên bài hát, xong bấm micro lần nữa.');
    }).catch(function(){xong();bao('Chưa dùng được mic. Kiểm tra quyền micro.');});};}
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
