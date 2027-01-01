/* Cham diem bang mic dien thoai: nghe do to, thoi gian hat va do deu giong. Khong ghi am, khong gui tieng di dau. */
var Diem=(function(){
  var nut,o,dang=null,phien=null,TOITHIEU=20;
  /* cao do (nua cung) cua mot doan tieng, null neu khong ro */
  function cao(b,sr){var lo=Math.floor(sr/800),hi=Math.floor(sr/80),n=b.length-hi,tot=0,tre=0;
    for(var t=lo;t<=hi;t++){var s=0,a=0,c=0;for(var i=0;i<n;i+=2){s+=b[i]*b[i+t];a+=b[i]*b[i];c+=b[i+t]*b[i+t];}var r=s/Math.sqrt(a*c||1);if(r>tot+0.02){tot=r;tre=t;}}
    return tot>0.6?12*Math.log(sr/tre)/Math.LN2:null;}
  function tinh(p){
    if(p.tong<TOITHIEU*8)return {loi:'Hát ngắn quá, chưa chấm được.'};
    var ty=p.co/p.tong;if(ty<0.05)return {loi:'Chưa nghe rõ giọng, đưa điện thoại gần miệng hơn.'};
    var d=60+18*Math.min(1,ty/0.5)+10*Math.min(1,p.to/p.co/0.12)+12*(p.cap?p.deu/p.cap:0)+Math.random()*4-2;
    return {diem:Math.max(60,Math.min(100,Math.round(d)))};}
  function dung(cham){
    var p=phien;if(!p)return;phien=null;clearInterval(p.h);p.mic.getTracks().forEach(function(t){t.stop();});p.ac.close();if(p.sang)p.sang.release().catch(function(){});
    nut.textContent='🎙 Chấm điểm';if(!cham)return;
    var k=tinh(p);if(k.loi){o.textContent=k.loi;return;}
    o.textContent='🏆 '+p.bai.ai+': '+k.diem+' điểm';
    Phong.gui(k.diem).catch(function(){o.textContent+=' (chưa gửi được lên TV)';});}
  function batDau(){
    if(!dang){o.textContent='Chưa có bài đang hát.';return;}
    var md=navigator.mediaDevices,AC=window.AudioContext||window.webkitAudioContext;
    if(!md||!AC){o.textContent='Máy này không dùng mic được, mở bằng Chrome.';return;}
    var ac=new AC(),bai={k:dang.k,ai:dang.ai||'Khách'};nut.disabled=true;
    md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}}).then(function(mic){
      nut.disabled=false;ac.resume();
      var an=ac.createAnalyser();an.fftSize=2048;ac.createMediaStreamSource(mic).connect(an);
      var b=new Float32Array(an.fftSize),p={mic:mic,ac:ac,bai:bai,tong:0,co:0,to:0,cap:0,deu:0,truoc:null,nen:1};
      p.h=setInterval(function(){an.getFloatTimeDomainData(b);var s=0;for(var i=0;i<b.length;i++)s+=b[i]*b[i];var r=Math.sqrt(s/b.length),c=null;
        p.tong++;p.nen=Math.min(p.nen*1.005+0.00001,r);
        if(r>Math.max(0.02,Math.min(p.nen*2.5,0.08))){p.co++;p.to+=r;c=cao(b,ac.sampleRate);if(c!==null&&p.truoc!==null){p.cap++;if(Math.abs(c-p.truoc)<1)p.deu++;}}
        p.truoc=c;},125);
      if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(w){p.sang=w;},function(){});
      phien=p;nut.textContent='⏹ Hát xong, xem điểm';o.textContent='Đang nghe '+bai.ai+' hát… giữ trang này mở.';
    },function(){nut.disabled=false;ac.close();o.textContent='Chưa được phép dùng mic. Bấm lại và chọn Cho phép.';});}
  return {nut:function(n,x){nut=n;o=x;n.onclick=function(){if(phien)dung(true);else batDau();};},
    /* bai dang hat doi thi tu cham bai vua xong */
    bai:function(x){dang=x||null;if(phien&&(!x||x.k!==phien.bai.k))dung(true);},_toiThieu:function(s){TOITHIEU=s;}};
})();
