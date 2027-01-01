/* Cham diem bang mic dien thoai: nghe cao do, do chac cua giong. Khong ghi am, khong gui tieng di dau. */
var Diem=(function(){
  var nut,o,het,dang=null,phien=null,TOITHIEU=20;
  /* cao do (nua cung) cua mot doan tieng, null neu khong ro */
  function cao(b,sr){var lo=Math.floor(sr/800),hi=Math.floor(sr/80),n=b.length-hi,r=[],max=0;
    for(var t=lo-1;t<=hi+1;t++){var s=0,a=0,c=0;for(var i=0;i+t<b.length&&i<n;i+=2){s+=b[i]*b[i+t];a+=b[i]*b[i];c+=b[i+t]*b[i+t];}r[t]=s/Math.sqrt(a*c||1);if(t>=lo&&t<=hi&&r[t]>max)max=r[t];}
    if(max<0.6)return null;
    for(var t=lo;t<=hi;t++)if(r[t]>=0.9*max&&r[t]>=r[t-1]&&r[t]>=r[t+1]){var m=r[t-1]-2*r[t]+r[t+1],d=m?(r[t-1]-r[t+1])/(2*m):0;return 12*Math.log(sr/(t+d)/440)/Math.LN2+69;}
    return null;}
  function kep(x){return Math.max(0,Math.min(1,x));}
  /* cham khat khe: dung cao do, giu not chac, cac not cung mot giong; hat nhieu va to chi tinh it */
  function xet(p){
    var not=[],lech=0,cap=0,i;
    for(i=1;i<p.ds.length;i++){var a=p.ds[i-1],c=p.ds[i];if(a===null||c===null)continue;cap++;if(Math.abs(c-a)<0.7){not.push(c);lech+=Math.abs(c-a);}}
    if(not.length<16)return {dung:0,chac:0,giu:0,giong:0};
    /* nguoi hat co the lech deu ca bai so voi not chuan: tru phan do truoc */
    var sx=0,sy=0;not.forEach(function(x){sx+=Math.cos(2*Math.PI*x);sy+=Math.sin(2*Math.PI*x);});var goc=Math.atan2(sy,sx)/(2*Math.PI);
    var sai=0,dem=[0,0,0,0,0,0,0,0,0,0,0,0];not.forEach(function(x){var y=x-goc,n=Math.round(y);sai+=Math.abs(y-n);dem[((n%12)+12)%12]++;});
    var khop=0;for(var k=0;k<12;k++){var t=0;[0,2,4,5,7,9,11].forEach(function(q){t+=dem[(k+q)%12];});khop=Math.max(khop,t/not.length);}
    return {dung:kep((0.2-sai/not.length)/0.15),chac:kep((0.35-lech/not.length)/0.28),giu:kep((not.length/cap-0.3)/0.5),giong:kep((khop-0.72)/0.26)};}
  function tinh(p){
    if(p.tong<TOITHIEU*8)return {loi:'Hát ngắn quá, chưa chấm được.'};
    var ty=p.co/p.tong,so=' (mức '+Math.round((p.dinh||0)*1000)+', nghe '+Math.round(ty*100)+'%)';
    if(ty<0.1)return {loi:'Không nghe thấy ai hát, không chấm.'+so};
    /* hat cang it thi diem cang thap: nhac nen con sot lai khong duoc diem cao */
    var m=xet(p),d=30+(24*m.dung+14*m.chac+10*m.giu+16*m.giong+4*Math.min(1,ty/0.5)+2*Math.min(1,p.to/p.co/0.12))*Math.min(1,ty/0.35);
    return {so:so,diem:Math.max(30,Math.min(100,Math.round(d)))};}
  function dung(cham,tuBam){
    var p=phien;if(!p)return;phien=null;clearInterval(p.h);p.mic.getTracks().forEach(function(t){t.stop();});p.ac.close();if(p.sang)p.sang.release().catch(function(){});
    nut.textContent='🎙 Chấm điểm';if(!cham)return;
    var k=tinh(p);if(k.loi){o.textContent=k.loi;return;}
    o.textContent='🏆 '+p.bai.ai+': '+k.diem+' điểm'+k.so;
    /* tu bam Hat xong: gui diem xong thi ngung bai, qua bai ke */
    Phong.gui(k.diem).then(function(){if(tuBam&&het&&dang&&dang.k===p.bai.k)het(dang);},function(){o.textContent+=' (chưa gửi được lên TV)';});}
  function batDau(){
    if(!dang){o.textContent='Chưa có bài đang hát.';return;}
    var md=navigator.mediaDevices,AC=window.AudioContext||window.webkitAudioContext;
    if(!md||!AC){o.textContent='Máy này không dùng mic được, mở bằng Chrome.';return;}
    var ac=new AC(),bai={k:dang.k,ai:dang.ai||'Khách'};nut.disabled=true;
    md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}}).then(function(mic){
      nut.disabled=false;ac.resume();
      var an=ac.createAnalyser();an.fftSize=2048;var src=ac.createMediaStreamSource(mic);src.connect(an);
      var b=new Float32Array(an.fftSize),p={src:src,mic:mic,ac:ac,bai:bai,tong:0,co:0,to:0,ds:[],nen:1};
      p.an=an;p.h=setInterval(function(){if(p.nghi)return;an.getFloatTimeDomainData(b);var s=0;for(var i=0;i<b.length;i++)s+=b[i]*b[i];var r=Math.sqrt(s/b.length),c=null;
        p.tong++;p.dinh=Math.max(p.dinh||0,r);
        p.nen=Math.min(p.nen*1.005+0.00001,r);
        if(r>Math.max(0.008,Math.min(p.nen*1.3,0.03))){p.co++;p.to+=r;c=cao(b,ac.sampleRate);}
        p.ds.push(c);},125);
      if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(w){p.sang=w;},function(){});
      phien=p;nut.textContent='⏹ Hát xong, xem điểm';o.textContent='Đang nghe '+bai.ai+' hát… giữ trang này mở.';
    },function(){nut.disabled=false;ac.close();o.textContent='Chưa được phép dùng mic. Bấm lại và chọn Cho phép.';});}
  /* tam nha mic (de tim bai bang giong noi) roi lay lai, diem van giu */
  function tam(bat){var p=phien;if(!p)return;var so=p.lan=(p.lan||0)+1;
    if(bat){p.nghi=true;p.mic.getTracks().forEach(function(t){t.stop();});return;}
    if(!p.nghi||document.hidden)return;
    navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}}).then(function(mic){
      if(phien!==p||p.lan!==so){mic.getTracks().forEach(function(t){t.stop();});return;}
      p.src.disconnect();p.mic=mic;p.src=p.ac.createMediaStreamSource(mic);p.src.connect(p.an);if(p.ac.state!=='running')p.ac.resume();p.nghi=false;},function(){});}
  /* qua app khac thi tra mic cho app do, quay lai moi nghe tiep */
  document.addEventListener('visibilitychange',function(){tam(document.hidden);});
  return {tam:tam,nut:function(n,x,h){nut=n;o=x;het=h;n.onclick=function(){if(phien)dung(true,true);else batDau();};},
    /* bai dang hat doi thi tu cham bai vua xong */
    bai:function(x){dang=x||null;if(phien&&(!x||x.k!==phien.bai.k))dung(true);},_toiThieu:function(s){TOITHIEU=s;}};
})();
