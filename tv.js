(function(){
  var $=function(i){return document.getElementById(i);};
  var ma=nho('k_ma'),batDau=false,dang=null,hang=[],player=null,lay,ten='',truoc='',doiLuc=0,an,khoa='';
  if(!/^[A-Z2-9]{6}$/.test(ma)){ma=maMoi();nho('k_ma',ma);}
  Phong.dat(ma);$('ma').textContent=ma;
  $('qr').innerHTML=QR(new URL('index.html?p='+ma,location.href).href);
  var api=document.createElement('script');api.src='https://www.youtube.com/iframe_api';document.head.appendChild(api);
  function man(html){if(player&&player.destroy){try{player.destroy();}catch(e){}}player=null;$('man').innerHTML=html;}
  function cho(){man('<div class="mic">🎤</div><h1>Karaoke Nhà Lộc</h1><p>Quét mã QR để chọn bài</p>'+(batDau?'':'<button class="to" id="di">▶ Bắt đầu</button>'));
    var b=$('di');if(b){b.onclick=function(){batDau=true;cho();ve(hang);};b.focus();}}
  function xong(k){Phong.bo(k).then(function(){lay();},function(){});}
  function phat(x){
    var id=/^[\w-]{11}$/.test(x.id||'')?x.id:'';
    if(!id){xong(x.k);return;}
    man('<div id="yt"></div>');
    if(window.YT&&YT.Player){
      player=new YT.Player('yt',{videoId:id,width:'100%',height:'100%',playerVars:{autoplay:1,rel:0,playsinline:1},events:{
        onReady:function(e){e.target.playVideo();},
        onStateChange:function(e){if(e.data===0&&dang===x.k)xong(x.k);},
        onError:function(){if(dang!==x.k)return;man('<h1>Video này không cho phát ở đây, qua bài khác…</h1>');setTimeout(function(){if(dang===x.k)xong(x.k);},4000);}}});
    }else{var f=document.createElement('iframe');f.allow='autoplay; fullscreen';f.src='https://www.youtube.com/embed/'+id+'?autoplay=1';$('man').innerHTML='';$('man').appendChild(f);}
  }
  function ve(l){
    hang=l;$('bao').textContent='';
    var x=l[0];
    if(batDau){if(x&&x.k!==dang){dang=x.k;phat(x);}else if(!x&&dang){dang=null;cho();}}
    var k=x?x.k:'';if(k!==khoa){truoc=ten;doiLuc=Date.now();khoa=k;}ten=x?x.ai||'Khách':'';
    $('hat').hidden=!(batDau&&x);
    if(batDau&&x){$('ten').textContent=x.ai||'Khách';$('bai').textContent=x.t;}
    var u=$('ds');u.innerHTML='';(batDau?l.slice(1):l).forEach(function(y,i){u.appendChild(dong(y,i+1));});
  }
  $('qua').onclick=function(){if(hang[0])xong(hang[0].k);};
  $('moi').onclick=function(){if(confirm('Tạo phòng mới? Mọi người phải quét mã lại.')){nho('k_ma',maMoi());location.reload();}};
  /* diem den ngay sau khi doi bai thi la cua nguoi vua hat xong */
  Phong.theoDiem(function(d){var n=Date.now()-doiLuc<15000&&truoc?truoc:ten||truoc;$('dten').textContent='🏆 '+(n||'Khách')+' được';$('dso').textContent=d+' điểm';$('diem').hidden=false;clearTimeout(an);an=setTimeout(function(){$('diem').hidden=true;},20000);});
  cho();
  lay=Phong.theo(ve,function(){$('bao').textContent='Mất kết nối, đang thử lại…';});
})();
