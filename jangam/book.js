const $=i=>document.getElementById(i),num=(v,d=0)=>v.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d}),f=v=>num(v,2),won=v=>num(v/10000),html=(i,v)=>$(i).innerHTML=v
const table=(heads,rows,wide=false)=>'<div class="scroll '+(wide?'long':'')+'"><table><tr>'+heads.split('|').map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table></div>'
let key='Skadi',choice='B',i=0,mode='iso',scale=1
const angles={map:[-.53,.8],bridge:[-.25,.22]}
function draw(id){
 const detail=id==='bridge',c=$(id),ctx=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight,k=Math.min(devicePixelRatio,2)
 c.width=w*k;c.height=h*k;ctx.scale(k,k)
 const z=model[key][detail?'B':choice],s=detail&&z.spans[i],[u,v]=angles[id],ca=Math.cos(u),sa=Math.sin(u),ce=Math.cos(v),se=Math.sin(v)
 const project=([x,y,a])=>[x*ca-y*sa,-(x*sa+y*ca)*se-(a-110)*ce]
 const bounds=z.rings[0].map(project),xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1]),mid=a=>(Math.max(...a)+Math.min(...a))/2
 const [cx,cy]=s?project([s.x+s.w/2,s.y,s.top-1]):[mid(xs),mid(ys)],r=s?Math.min(w/(s.w+3),h/5.8):scale*Math.min((w-40)/(Math.max(...xs)-Math.min(...xs)),(h-58)/(Math.max(...ys)-Math.min(...ys)))
 function path(ps,fill,line,b=1){
 ctx.beginPath();for(const p of ps){const [x,y]=project(p);ctx.lineTo(w/2+r*(x-cx),h/2+r*(y-cy))}
 if(ps.length>2)ctx.closePath()
 if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=b;ctx.stroke()}
 }
 for(const t of model[key].tri)path(t,'hsl(166 29% '+(32+(t[0][2]-110)*1.5)+'%)','#2b5555',.45)
 path(z.rings[0],'#12383677','#8aebcc',1.5)
 path(z.rings[1],'#b66a36','#ffd691',1.6)
 if(s){
 for(const p of z.posts)if(Math.abs(p[0][1]-s.y)<.001&&[s.x,s.x+s.w].some(x=>Math.abs(x-p[0][0])<.001))path(p,null,'white',r*.1)
 }else{
 if(mode!=='plan')for(const p of z.posts)path(p,null,'#c0dbdc',.8)
 if(mode==='frameBtn')for(const p of z.members)path(p,null,'#efddba',.85)
 else for(const p of z.panels)path(p,'#125299','#95d6fa',.48)
 }
 if(z.steel)for(const t of s?z.steel.slice(s.start,s.end):z.steel)path([t.a,t.b],null,t.kind==='web'?'#ffe58d':'#ffad32',s?Math.max(2,r*(t.kind==='web'?.04:.1)):2)
 ctx.fillStyle='white';ctx.font='bold 13px system-ui';ctx.fillText(s?(i+1)+'호 · '+f(s.w)+' m':key+'  /  '+choice+'안',12,22)
 if(!s){ctx.save();ctx.translate(w-30,34);ctx.rotate(u);ctx.fillText('N',-5,-15);ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(-5,9);ctx.lineTo(0,5);ctx.lineTo(5,9);ctx.fill();ctx.restore()}
}
for(const id of ['map','bridge']){
 let start,c=$(id)
 c.onpointerdown=e=>{start=[e.clientX,e.clientY,...angles[id]];c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{if(start){angles[id]=[start[2]+(e.clientX-start[0])*.009,Math.max(.05,Math.min(Math.PI/2,start[3]+(e.clientY-start[1])*.009))];draw(id)}}
 c.onlostpointercapture=()=>start=null
}
function view(m){
 mode=m;scale=1;angles.map=m==='plan'?[0,Math.PI/2]:[-.53,.8];for(const x of ['plan','iso','frameBtn'])$(x).classList.toggle('on',x===m);draw('map')
}
for(const x of ['plan','iso','frameBtn'])$(x).onclick=()=>view(x)
$('plus').onclick=()=>{scale=Math.min(4,scale*1.35);draw('map')}
$('minus').onclick=()=>{scale=Math.max(.65,scale/1.35);draw('map')}
function span(n){
 i=n;const b=model[key].B,s=b.spans[i]
 html('spanTitle',key+' B안　'+(i+1)+'호 · '+s.id+'단')
 html('spanText','경간 <b>'+f(s.w)+'m</b>　지면 여유 <b>'+f(s.clear)+'m</b><br>서쪽 이격 '+f(s.left)+'m · 동쪽 이격 '+f(s.right)+'m<br>이 횡단부에서 기존 지지점 '+s.removed+'곳을 제외했습니다.')
 for(const [j,x] of [...$('span').children].entries())x.classList.toggle('on',i===j)
 draw('bridge')
}
function render(){
 const {A:a,B:b}=model[key],z=model[key][choice],m=z.money,delta=b.money.sales-a.money.sales,cost=b.money.capex-a.money.capex
 for(const t of ['A','B'])$(t).classList.toggle('on',choice===t)
 html('stats',[['설치용량',f(z.kw)+' kWp'],['모듈 수량',num(z.panels.length)+'장'],['예상 연 매출',won(m.sales)+'만원'],['단순 투자 회수',f(m.years)+'년']].map(([l,x])=>'<div><small>'+l+'</small><b>'+x+'</b></div>').join(''))
 html('caption',key+' '+choice+'안　·　'+z.rows.length+'단　·　기둥 '+num(z.posts.length)+'개　·　구거 내부 기둥 0개　/　표고 추정치 기준')
 html('fig',choice==='A'?'주황색은 구거':'금색은 횡단 트러스 투시 위치')
 const compare=(name,g,fmt=num)=>[name,fmt(g(a)),fmt(g(b)),fmt(g(b)-g(a))]
 html('finance',table('항목 · '+key+'|A 제외|B 연결|B − A',[compare('모듈 (장)',x=>x.panels.length),compare('용량 (kWp)',x=>x.kw,f),compare('기둥 (개)',x=>x.posts.length),compare('강재비 (만원)',x=>x.money.total,won),compare('투자비 (만원)',x=>x.money.capex,won),compare('연 발전 (kWh)',x=>x.money.kwh),compare('연 매출 (만원)',x=>x.money.sales,won),compare('회수 (년)',x=>x.money.years,v=>num(v,3))]))
 html('gain','<b>'+key+' 기준, 추가 투자금 '+won(cost)+'만원의 단순 회수기간은 '+f(cost/delta)+'년입니다.</b><br>5년 안에 추가 투자금을 회수하려면 아직 반영하지 않은 추가 공사비가 약 '+won(delta*5-cost)+'만원 이내여야 합니다. 전체 사업의 회수기간은 B안이 조금 더 깁니다.')
 html('sens',table('표고자료|추가 용량|연 매출 증가|추가금 회수',Object.entries(model).map(([k,{A,B}])=>[k,f(B.kw-A.kw)+' kWp',won(B.money.sales-A.money.sales)+'만원',f((B.money.capex-A.money.capex)/(B.money.sales-A.money.sales))+'년'])))
 $('span').replaceChildren(...b.spans.map((s,j)=>{const x=document.createElement('button');x.innerText=j+1+'호';x.onclick=()=>span(j);return x}))
 html('spanTable',table('B안|단|경간 m|지면 여유 m|제외 기둥',b.spans.map((s,j)=>[j+1+'호',s.id,num(s.w,3),num(s.clear,3),s.removed]))+'구거 주변에서 '+b.removed+'개를 제외했습니다. 전체 기둥의 최소 중심 이격은 '+num(b.closest,3)+'m입니다.')
 html('material',table('강재 · '+key+'|A 만원|B 만원|B 중량 kg',b.money.items.map((r,j)=>[r.name,won(a.money.items[j]?.won||0),won(r.won),f(r.mass)]))+'<details><summary>B안 단면과 부재 길이</summary>'+table('부재|단면|개수|길이 m',b.money.items.map(r=>[r.name,r.section,r.count,f(r.m)]),true)+'</details>')
 html('rows',[a,b].map((t,j)=>'<details><summary>'+key+' '+(j?'B':'A')+'안 · '+t.rows.length+'단 배치표</summary>'+table('단|구역|방위각 °|모듈|기둥|경사 °|앞단 간격 m|최고 m',t.rows.map(r=>[r.id,r.zone,f(r.azimuth),r.count,r.legs,f(r.deg),r.gap?num(r.gap,3):'—',f(r.peak)]),true)+'</details>').join(''))
 html('electric',table('110kW 모델|A안|B안|직렬 × 병렬',['델타','다쓰테크'].map((x,j)=>[x,a.inv[j][0]+'대',b.inv[j][0]+'대',j?'13~14 × 1~2':'15~16 × 1'])))
 html('tracks',[a,b].flatMap((t,j)=>t.inv.map(([units,list],k)=>'<details><summary>'+(j?'B':'A')+'안 · '+(k?'다쓰테크':'델타')+' '+units+'대 / AC '+num(units*110)+' kW</summary>패널 번호는 방향별로 시작합니다.'+table('기기|MPPT|방향|직렬|병렬|시작|끝',list.map(([a,b,c,...r])=>[a,b,c===1?'본체':'동측',...r]),true)+'</details>')).join(''))
 view(mode);span(0)
}
for(const x of ['A','B'])$(x).onclick=()=>{choice=x;render()}
$('dem').onchange=e=>{key=e.target.value;render()}
$('share').onclick=async()=>{try{if(navigator.share)return await navigator.share({title:document.title,url:location.href.split('#')[0]});await navigator.clipboard.writeText(location.href.split('#')[0]);html('status','복사 완료')}catch(e){if(e.name!=='AbortError')prompt('링크 복사',location.href.split('#')[0])}}
onresize=()=>{draw('map');draw('bridge')}
render()
