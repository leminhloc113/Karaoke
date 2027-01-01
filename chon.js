(function(){
  var $=function(i){return document.getElementById(i);};
  var tong='';
  var m=(/[?&]p=([A-Za-z0-9]{6})/.exec(location.search)||[])[1]||nho('k_phong'),hang=[],cu='',lay=null;
  function bao(t){$('bao').textContent=t||'';}
  function vao(ma){
    ma=(ma||'').toUpperCase();if(!/^[A-Z0-9]{6}$/.test(ma)){$('vao').hidden=false;$('trong').style.display='none';$('phong').textContent='';return;}
    nho('k_phong',ma);Phong.dat(ma);$('phong').textContent='Phòng '+ma;$('vao').hidden=true;$('trong').style.display='';
    lay=Phong.theo(ve,function(){bao('Mất kết nối, đang thử lại…');});
  }
  function ve(l){
    hang=l;var s=JSON.stringify(l);if(s===cu)return;cu=s;
    Diem.bai(l[0]);
    $('dang').innerHTML='';$('ds').innerHTML='';
    if(l[0])$('dang').appendChild(dong(l[0],null));
    l.slice(1).forEach(function(x,i){var b=document.createElement('button');b.textContent='✕';b.className='xoa';b.setAttribute('aria-label','Bỏ bài');b.onclick=function(){Phong.bo(x.k).then(lay);};var li=dong(x,i+1,b);
      if(i>0){var u=document.createElement('button');u.textContent='⬆ Ưu tiên';u.className='len';u.onclick=function(){u.disabled=true;Phong.len(hang[0],x).then(lay,function(){u.disabled=false;bao('Chưa đổi được, kiểm tra mạng.');});};li.insertBefore(u,b);}
      $('ds').appendChild(li);});
  }
  function them(t,id,nut){
    if(nut)nut.disabled=true;
    Phong.them({t:String(t).slice(0,200),id:id,ai:($('ten').value.trim()||'Khách').slice(0,40)}).then(function(){if(nut)nut.textContent='✓';bao('Đã thêm vào hàng chờ.');lay();},function(){if(nut)nut.disabled=false;bao('Chưa thêm được, kiểm tra mạng.');});
  }
  function chu(h){var d=new DOMParser().parseFromString(h,'text/html');return d.body.textContent;}
  $('f').onsubmit=function(e){
    e.preventDefault();var q=$('tim').value.trim();if(!q)return;
    if(!/^AIza/.test(KHOA_YOUTUBE)){bao('Chưa dán khóa YouTube vào config.js. Tạm thời dán link bài hát.');return;}
    bao('Đang tìm…');$('kq').innerHTML='';$('tim').blur();
    var u='https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=12&q='+encodeURIComponent((/karaoke/i.test(q)?q:q+' karaoke')+(tong?' '+tong:''))+'&key='+encodeURIComponent(KHOA_YOUTUBE);
    fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(j){
      bao(j.items.length?'':'Không thấy bài nào.');
      j.items.forEach(function(v){
        var t=chu(v.snippet.title),b=document.createElement('button');b.textContent='+';b.className='tron';b.setAttribute('aria-label','Chọn bài');b.onclick=function(){them(t,v.id.videoId,b);};
        var li=dong({t:t,ai:chu(v.snippet.channelTitle)},null,b),img=document.createElement('img');img.alt='';img.src=v.snippet.thumbnails.default.url;li.replaceChild(img,li.firstChild);$('kq').appendChild(li);
      });
    }).catch(function(e){bao(String(e.message)==='403'?'Hết lượt tìm hôm nay, hoặc khóa chưa đúng. Dán link vẫn dùng được.':'Không tìm được, kiểm tra mạng.');});
  };
  [].forEach.call($('tong').children,function(b){b.onclick=function(){tong=tong===b.dataset.t?'':b.dataset.t;[].forEach.call($('tong').children,function(c){c.className=c.dataset.t===tong?'on':'';});if($('tim').value.trim())$('f').requestSubmit();};});
  Diem.nut($('cham'),$('kqd'));
  $('them').onclick=function(){var x=/(?:youtu\.be\/|[?&]v=|shorts\/|live\/)([\w-]{11})/.exec($('link').value);if(!x){bao('Link YouTube chưa đúng.');return;}them('Bài từ link YouTube',x[1]);$('link').value='';};
  $('qua').onclick=function(){if(hang[0])Phong.bo(hang[0].k).then(lay);};
  $('ok').onclick=function(){vao($('ma').value.trim());};
  $('ten').value=nho('k_ten');$('ten').onchange=function(){nho('k_ten',this.value.trim());};
  vao(m);
})();
