/* =====================================================
   UTIL
===================================================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
/* 기술 — 현령의 기술 표에서 읽어 와, 본문에 기술 이름이 나오면 누를 수 있게 한다 */
let SKILLS=null;
function skills(){
  if(SKILLS)return SKILLS;SKILLS={};
  const e=(typeof BY!=='undefined')&&BY['c-hyeonryeong'];
  (e&&e.body||[]).forEach(b=>{if(b.t==='tb'&&b.head[0]==='기술')b.rows.forEach(([n,inp,d])=>{const [k,h]=n.split(' ');SKILLS[k]={k,h:h||'',inp,d,who:'현령'}})});
  return SKILLS;
}
const SK_RE=/(파문|수막|수혼|흡령|파랑|정수)/g;
function linkSkills(html){
  const S=skills();let inA=0;
  return html.split(/(<[^>]+>)/).map(seg=>{
    if(seg.startsWith('<')){if(/^<a\b/.test(seg)||/^<button\b/.test(seg))inA++;else if(/^<\/(a|button)>/.test(seg))inA=Math.max(0,inA-1);return seg}
    return inA?seg:seg.replace(SK_RE,m=>S[m]?`<button type="button" class="skl" data-sk="${m}">${m}${S[m].h?`<small class="skh">${S[m].h}</small>`:''}</button>`:m);
  }).join('');
}
function rich(t,noSk){
  // allow limited html in meta (span.wait); data is authored here
  const out=rich0(t);return noSk?out:linkSkills(out);
}
function rich0(t){
  return t.replace(/\[\[([^\]|]+)\|([\w-]+)\]\]/g,(m,txt,id)=>{
    const target=(id==='p-story')?'story':id;
    return `<a class="ref" href="#${target}">${txt}</a>`;
  }).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
}
const IMGV='?v=20261205i';
const img=(n)=>(/\.(gif|png|jpe?g|webp)$/i.test(n)?`img/${n}`:`img/${n}.jpg`)+IMGV;
/* 한자 표기 옆에 한글 읽기를 함께 붙인다 */
const HJ_KR={'三界':'삼계','旅程':'여정','浸蝕':'침식','三族':'삼족','分類':'분류','極樂':'극락','此世':'이승','地獄':'지옥','三家 當主':'삼가 당주',
 '世界觀':'세계관','地域':'지역','種族':'종족','靈魂':'영혼','敍事':'서사','結末':'결말','音樂':'음악','資料':'자료','機密':'기밀'};
const hk=(h,title)=>{const r=HJ_KR[h]||'';return (!r||(title&&title.replace(/\s/g,'').includes(r)))?h:`${h}<span class="kr">${r}</span>`};
const CODE_K={W:'세계',R:'종족',C:'인물',S:'영혼',B:'보스',L:'지역',E:'결말'};
function codeKo(c){const m=/^HR-(\w)-(\d+)$/.exec(c||'');return m?`${CODE_K[m[1]]||m[1]} 제${+m[2]}호`:(c||'')}
/* 게임 화면(도트) 그림 — 나무 창살 액자로 구분 */
const SCR=new Set(['sindang','nakseongwon','heuksu','heoul','cheolsan','sagung','gupum1','gupum2','ascension','mugan','w_layers','w_tree','w_barrier','w_repair','w_cause','story_pro','story_ch2','story_ch3','story_ch4']);
const isScr=e=>!!e&&SCR.has(e.img);
/* 종족은 한자가 가문 이름(매구·산군·유라)의 것이므로 가문 이름을 앞에 쓴다 */
const nm=e=>(e.alias&&e.cat.includes('races'))?{n:e.alias,s:e.name}:{n:e.name,s:e.alias||''};
const isBoss=e=>e&&e.id.startsWith('b-');
function layerChip(k){const l=LAY[k];return l?`<span class="chip"><i style="background:${l.c}"></i>${l.n}</span>`:''}
function sealed(ch,label){
  return `<div class="sealed"><svg class="enso" viewBox="0 0 200 150" aria-hidden="true"><path d="M100 18 C52 16 22 50 28 88 C34 124 76 138 112 130 C150 122 176 92 170 56 C166 36 148 22 126 20" fill="none" stroke="#8d8672" stroke-width="7" stroke-linecap="round" opacity=".55"/><path d="M100 18 C52 16 22 50 28 88 C34 124 76 138 112 130" fill="none" stroke="#b9b19b" stroke-width="2" stroke-linecap="round" opacity=".5"/></svg><div class="stamp"><b>${ch}</b><span>${esc(label||'이미지 대기')}</span></div></div>`;
}
function thumb(e){
  if(isBoss(e))return '';
  if(CL[e.id])return `<div class="im clim">${cluster(e.id,'L')}</div>`;
  if(e.img){return `<div class="im${e.ptr?' ptr':''}"><img src="${img(e.img)}" alt="${esc(e.name)}" style="${e.imgPos?`object-position:${e.imgPos}`:''}"></div>`}
  return `<div class="im sl"><b>${e.seal||'封'}</b></div>`;
}

/* =====================================================
   VIEWS
===================================================== */
function nav(active){
  $('#nav').innerHTML=[['home','홈','']].concat(CATS.filter(c=>c.id!=='endings').map(c=>[c.id,c.n,c.h])).map(([id,n,h])=>`<a href="#${id}" class="${active===id?'on':''}">${n}${h?`<small>${h}</small>`:''}</a>`).join('');
}

/* 족자 — 표구 천 + 상·하축. 펼쳐지는 애니메이션은 .big 에서만 */
function scrollArt(e,v=''){
  const k=e.scroll.replace('scroll_','');
  return `<div class="zk ${k} ${v}"><svg class="zk-cord" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M3 40 L50 4 L97 40" fill="none" stroke="#7a1f1a" stroke-width="2.2" vector-effect="non-scaling-stroke"/><circle cx="50" cy="4" r="3" fill="none" stroke="#7a1f1a" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg><div class="zk-bar"></div><div class="zk-body"><div><div class="zk-cloth"><div class="zk-paper"><img src="${img(e.scroll)}" alt="${esc(e.name)}"></div><b class="zk-lab">${e.zk}</b></div></div></div><div class="zk-roll"></div>${v==='big'?'<div class="zk-hint">그림을 누르면 크게 볼 수 있습니다</div>':''}</div>`;
}
function rcard(e){
  return `<a class="rcard" href="#${e.id}">${scrollArt(e)}<div class="tx"><div class="c">${codeKo(e.code)}</div><h3>${e.alias||e.name}${e.hanja?`<small>${e.hanja}</small>`:''}${e.alias?`<small>${e.name}</small>`:''}</h3><p>${e.sub}</p></div></a>`;
}
function home(){
  const regs=E.filter(e=>e.cat.includes('regions'));
  const byLayer=k=>regs.filter(r=>r.layer===k);
  const chips=k=>byLayer(k).map(r=>`<a href="#${r.id}">${r.name}${r.hanja?` ${r.hanja}`:''}</a>`).join('');
  const route=regs.filter(r=>r.order).sort((a,b)=>a.order-b.order);
  const mugan=BY['l-mugan'];
  const ero=[BY['l-nakseongwon'],BY['l-sagung'],BY['l-gupum']];
  const eroTxt=['꽃비와 저승의 기운이 아직 따로 보인다.','극락의 꽃과 썩은 줄기가 같은 자리에 핀다.','연꽃밭 전체를 썩은 줄기가 뒤덮는다. 가장 아름다운 곳이 가장 위험한 곳이 된다.'];
  const eroLbl=['초반 · 균열','중반 · 잠식','후반 · 붕괴 임박'];
  const feats=['r-fox','r-tiger','r-spider'].map(id=>BY[id]);
  return `
  <section class="hero">
    <svg class="cloud" style="right:-40px;bottom:-26px;width:560px" viewBox="0 0 170 58" aria-hidden="true">${CLOUD_IN}</svg>
    <div class="hero-in">
      <div class="vt fu" aria-hidden="true"><i class="fu-top">勅令</i><span>玄</span><span>輪</span><svg class="fu-scr" viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M50 2 V14 M50 14 C 30 14, 22 26, 38 30 C 52 34, 64 22, 50 18 M50 30 V40 M28 44 H72 M34 44 C 30 52, 40 56, 44 50 M66 44 C 70 52, 60 56, 56 50 M50 40 C 46 48, 54 52, 50 58"/></svg><b class="fu-seal">急急如律令</b></div>
      <div class="txt">
        <div class="k">設定 記錄所 · 현륜 설정 기록소</div>
        <h1>극락과 지옥 사이,<br>결계를 깁는 서사</h1>
        <p>이승의 위아래를 감싼 하나의 결계에 금이 갔다. 위에서는 극락의 영혼이 꽃비로 떨어지고, 아래에서는 지옥의 영혼이 썩은 줄기로 솟아오른다. 매구 · 산군 · 유라 세 가문이 사는 이승에서, 현령은 영혼을 거두어 결계를 복구한다.</p>
        <div class="btns"><a class="btn" href="#world">기록 열람</a><a class="btn ghost" href="#regions">지역 지도</a></div>
      </div>
      <div class="arch"><img src="${img('sindang')}" alt="신당"><div class="gate">神堂 · 結界의 心臟</div></div>
    </div>
  </section>

  <div class="wrap">
  <section class="sec">
    <div class="sec-h"><span class="no">壹</span><h2>세 개의 세상</h2><span class="en"></span></div>
    <div class="layers">
      <div class="band gokrak"><div class="bg" style="background-image:url(${img('gupum2')})"></div><div class="ov"></div>
        <div class="lab"><span class="big">극락</span><span class="hj">極樂</span></div>
        <div class="body"><div class="bmeta"><span class="soul"><i style="background:#bcd6dd"></i>영혼 · 청백색</span><span class="seal">저승</span></div>
          <p>미련을 놓은 영혼이 오르는 곳. 연꽃, 향, 햇빛.</p><div class="rchips">${chips('gokrak')}</div></div></div>
      <div class="barrier"><a href="#w-barrier">結 界</a></div>
      <div class="band iseung"><div class="bg" style="background-image:url(${img('sindang')})"></div><div class="ov"></div>
        <div class="lab"><span class="big">이승</span><span class="hj">此世</span></div>
        <div class="body"><div class="bmeta"><span class="soul"><i style="background:#c88a2e"></i>영혼 · 호박색</span></div>
          <p>세 종족이 사는 땅. 죽은 영혼이 위나 아래로 흘러가는 길목.</p><div class="rchips">${chips('iseung')}</div></div></div>
      <div class="barrier"><a href="#w-barrier">結 界</a></div>
      <div class="band jiok"><div class="bg" style="background-image:url(${img('cheolsan')})"></div><div class="ov"></div>
        <div class="lab"><span class="big">지옥</span><span class="hj">地獄</span></div>
        <div class="body"><div class="bmeta"><span class="soul"><i style="background:#2f5a47"></i>영혼 · 흑록색</span><span class="seal">저승</span></div>
          <p>미련과 원한에 붙잡힌 영혼이 가는 곳. 쓰레기장 같은 곳.</p><div class="rchips">${chips('jiok')}</div></div></div>
    </div>
    <p class="layers-note">극락과 지옥은 반대편이 아니라 같은 저승의 두 면이다. 미련을 놓은 영혼만이 위로 오른다 — 이 세계에서 가장 오래된 이치, 「놓아야 오른다」. <a class="ref" href="#w-layers">자세히 보기</a></p>
  </section>

  <section class="sec">
    <div class="sec-h"><span class="no">貳</span><h2>여정</h2><span class="en">${hk('旅程','여정')}</span></div>
    <div class="route">
      ${route.map(r=>`<a class="node ${r.layer}" href="#${r.id}"><span class="npv" aria-hidden="true"><img src="${img(r.img)}" alt="" loading="lazy"></span><div class="dot"><span>${NUM[r.order-1]}</span></div><b>${r.name}</b><small>${r.hanja||''}</small></a>`).join('')}
      <a class="node hidden jiok" href="#${mugan.id}"><span class="npv" aria-hidden="true"><img src="${img(mugan.img)}" alt="" loading="lazy"></span><div class="dot"><span>隱</span></div><b>${mugan.name}</b><small>${mugan.hanja} · 히든</small></a>
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><span class="no">參</span><h2>결계의 침식</h2><span class="en">結界 浸蝕</span></div>
    <div class="erosion">
      ${ero.map((r,i)=>`<a class="ero-card e${i+1}" href="#${r.id}"><span class="crack" aria-hidden="true"></span><div class="im"><img src="${img(i?r.img+'_cr':r.img)}" alt="${r.name}"></div><div class="tx"><div class="st">${eroLbl[i]}</div><h3>${r.name} <small style="font-size:13px;color:var(--ink3)">${r.hanja}</small></h3><p>${eroTxt[i]}</p><div class="gauge ${i===2?'g3':''}">${[0,1,2].map(j=>`<span class="${j<=i?'on':''}"></span>`).join('')}</div></div></a>`).join('')}
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><span class="no">肆</span><h2>종족</h2><span class="en">種族</span></div>
    <div class="feat rfeat">
      ${feats.map(rcard).join('')}
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><span class="no">伍</span><h2>기록 분류</h2><span class="en">記錄 分類</span></div>
    <p class="sec-lead">아래 여덟 갈래의 기록은 장(章) 순서대로 이어져 있습니다. 어느 곳에서 시작해도 끝에서 다음 장으로 넘어갈 수 있습니다.</p>
    <div class="cat-grid">
      ${CATS.map(c=>`<a class="cat book" href="#${c.id}"><span class="bind" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="slip${c.n.length>4?' long':''}"><b>${c.n}</b>${c.e?`<small>${c.e}</small>`:''}<em aria-hidden="true">${[...c.h][0]}</em></span><div class="cv"><div class="n">第${NUM[CATS.indexOf(c)]}章</div><p>${c.d}</p><span class="cnt">${count(c.id)}</span></div></a>`).join('')}
    </div>
  </section>
  </div>`;
}
function count(id){
  if(id==='story')return `${STORY.length} 장`;
  if(id==='archive')return '3 부';
  if(id==='ost')return `${OST.length} 곡`;
  return `${E.filter(e=>e.cat.includes(id)).length} 건`;
}

const NUM=['壹','貳','參','肆','伍','陸','柒','捌','玖'];
const CLOUD_IN='<g filter="url(#inkrough)"><path class="w1" d="M10 44 C0 34 12 22 26 27 C28 12 50 8 58 20 C68 10 90 14 88 30 C104 26 114 40 98 46 Z"/><path class="w2" d="M26 44 C20 38 28 31 36 34 C38 26 52 24 57 32 C66 28 76 34 70 42 Z"/><path class="w1" d="M96 48 C90 42 98 36 106 39 C108 31 122 30 126 37 C134 34 144 40 138 47 Z"/><path class="w2" d="M108 47 C106 43 112 41 116 43 C118 39 126 40 127 45 Z"/><path class="st" d="M30 40 C34 33 44 33 46 39 C47 44 40 46 38 42"/><path class="st" d="M62 36 C66 30 74 31 75 37"/><path class="st" d="M108 44 C111 39 118 40 119 44"/><path class="ms" d="M4 52 C40 49 70 54 110 51 C130 50 150 53 166 51"/><path class="ms" d="M30 55 C60 53 90 56 130 54"/></g>';
const CLOUD='<svg class="cloudline" viewBox="0 0 170 58" aria-hidden="true">'+CLOUD_IN+'</svg>';
function pageHead(c,extra=''){
  return `<div class="page-h"><div class="in"><div class="chno" aria-hidden="true"><span>第</span><b>${NUM[CATS.indexOf(c)]}</b><span>章</span></div>${CLOUD}<div class="bighj" aria-hidden="true">${c.h}</div><div class="crumb"><a href="#home">홈</a> › ${c.n}</div><h1>${c.n}<small>${hk(c.e,c.n)}</small></h1><p>${c.d}</p>${extra}</div></div>`;
}
function card(e){
  if(isBoss(e))return `<a class="lcard secret env" href="#${e.id}" aria-label="${esc(e.name)} — 기밀 문서"><span class="fl" aria-hidden="true"></span><span class="bt b1" aria-hidden="true"></span><span class="bt b2" aria-hidden="true"></span><svg class="str" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 C 10 55, 55 95, 100 100 M0 0 C 45 5, 90 45, 100 100 M100 100 C 112 112, 96 128, 108 150" fill="none" stroke="#d9cdb2" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg><span class="stampk" aria-hidden="true">機密</span><div class="tx"><div class="code">${codeKo(e.code)} · 열람 제한</div><h3>${e.name}</h3><p class="hid" aria-hidden="true">${e.sub.replace(/[^\s—·,.]/g,'■')}</p><div class="open">끈을 풀고 열람 ▸</div></div></a>`;
  return `<a class="lcard${isScr(e)?' scr':''}" href="#${e.id}">
    ${e.order?`<span class="ord">${e.order}</span>`:''}
    ${thumb(e)}<div class="tx"><div class="code">${codeKo(e.code)}${e.layer&&e.cat.includes('regions')?` ${layerChip(e.layer)}`:''}</div><h3>${nm(e).n}${e.hanja?`<small>${e.hanja}</small>`:''}${nm(e).s?`<small>${nm(e).s}</small>`:''}</h3><p>${e.sub}</p></div></a>`;
}
function catPage(id){
  const c=CATS.find(x=>x.id===id);
  const list=E.filter(e=>e.cat.includes(id));
  let extra='';
  if(id==='regions'){
    list.sort((a,b)=>(a.order??99)-(b.order??99));
  }
  let body;
  if(id==='races'){
    const sc=list.filter(e=>e.scroll),ot=list.filter(e=>!e.scroll);
    const ppl=E.filter(e=>e.cat.includes('characters')&&e.id.startsWith('c-'));
    const heads=ppl.filter(e=>['c-hyeonryeong','c-sanun','c-spider-head'].includes(e.id));
    body=`<div class="group-t">세 종족 <span class="kr">種族</span></div><div class="feat rfeat">${sc.map(rcard).join('')}</div>
          <div class="group-t">세 가문의 당주 <span class="kr">當主</span></div><div class="list">${heads.map(card).join('')}</div>
          <p class="sec-lead">신당의 네 매구(청령 · 적령 · 황령 · 백령)는 <a class="ref" href="#r-fox">매구</a> 기록 안에 함께 실려 있습니다.</p>${ot.length?`<div class="group-t">그 외</div><div class="list">${ot.map(card).join('')}</div>`:''}`;
  } else if(id==='spirits'){
    const gr=[['저승의 영혼',list.filter(e=>e.id.startsWith('s-'))],['길을 막는 자들 · 기밀 機密',list.filter(e=>e.id.startsWith('b-'))]];
    body=gr.map(([t,l],i)=>`<div class="group-t">${t}</div>${i?'<p class="sec-lead">보스 기록은 기밀 문서로 분류되어 그림 없이 문서로만 열람할 수 있습니다.</p>':''}<div class="list">${l.map(card).join('')}</div>`).join('');
  } else if(id==='regions'){
    body=`<div class="group-t">극락 <span class="kr">極樂</span></div><div class="list">${list.filter(e=>e.layer==='gokrak').map(card).join('')}</div>
          <div class="group-t">이승</div><div class="list">${list.filter(e=>e.layer==='iseung').map(card).join('')}</div>
          <div class="group-t">지옥 <span class="kr">地獄</span></div><div class="list">${list.filter(e=>e.layer==='jiok').map(card).join('')}</div>`;
    extra=`<p style="margin-top:12px;font-size:13px;color:var(--ink3);letter-spacing:.06em">여정 · 신당 → 낙성원 → 흑수 나루 → 허울 공방 → 철산 → 사궁 → 구품연지 → 승천문</p>`;
  } else {
    body=`<div class="list">${list.map(card).join('')}</div>`;
  }
  if(id==='endings'){
    extra=`<div class="intro-box" style="margin-top:22px"><b>갈림길.</b> 승천문에서 이무기 영혼체를 어떻게 하느냐에 따라 결말이 세 갈래로 갈린다. 이무기 안에는 현령 친우의 영혼이 깃들어 있으므로, 어느 선택이든 친우를 향한 현령의 선택과 이어진다.</div>`;
  }
  return pageHead(c,'')+`<div class="wrap">${(id==='regions'||id==='endings')?extra:''}${id==='world'?worldTop():''}${body}${chapterNext(c)}</div>`;
}
function chapterNext(c){
  const i=CATS.indexOf(c),pv=CATS[i-1],nx=CATS[i+1];
  const a=(x,k,cls)=>x?`<a class="${cls}" href="#${x.id}"><small>${k} · 第${NUM[CATS.indexOf(x)]}章</small><b>${x.n}</b><em>${x.d}</em></a>`:'<span></span>';
  return `<nav class="chnav" aria-label="장 이동">${a(pv,'앞 장','pv')}${a(nx,'다음 장','nx')}</nav>`;
}
function npcCard(e){
  return `<a class="npc" href="#${e.id}"><div class="im"><img src="${img(e.img)}" alt="${e.name}" loading="lazy"></div><div class="tx"><h3>${e.name}<small>${e.hanja}</small></h3><p>${e.sub}</p></div></a>`;
}
function worldTop(){
  return `<div class="intro-box"><b>한 줄 요약.</b> 극락과 지옥은 같은 저승의 두 면이며, 이승은 그 사이의 길목이다. 이승의 위아래를 감싼 결계가 금이 가면서 두 세계가 이승 위에서 섞이기 시작했다.</div>`;
}

function block(b){
  switch(b.t){
    case 'p':return `<p>${rich(b.v)}</p>`;
    case 'h':return `<h2>${rich(b.v)}</h2>`;
    case 'ul':return `<ul>${b.v.map(x=>`<li>${rich(x)}</li>`).join('')}</ul>`;
    case 'q':return `<div class="quote">${rich(b.v)}</div>`;
    case 'steps':return `<div class="steps">${b.v.map(x=>`<div>${rich(x)}</div>`).join('')}</div>`;
    case 'fold':return `<details class="fold"><summary><span class="ft">${b.title}</span>${b.sum?`<em>${b.sum}</em>`:''}<span class="tg" aria-hidden="true"></span></summary><div class="fold-in">${b.v.map(block).join('')}</div></details>`;
    case 'gear':return `<div class="gear"><div class="gear-im"><img src="${img(b.src)}" alt="법구" loading="lazy"></div><dl>${b.items.map(([n,h,d])=>`<div><dt>${n}${h?`<small>${h}</small>`:''}</dt><dd>${rich(d)}</dd></div>`).join('')}</dl></div>`;
    case 'npc':return `<div class="npc-row">${b.ids.map(id=>BY[id]).filter(Boolean).map(npcCard).join('')}</div>`;
    case 'tb':return `<div class="tbl-w"><table class="tbl"><thead><tr>${b.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r=>`<tr>${r.map((c,ci)=>`<td>${rich(c,ci===0&&b.head[0]==='기술')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'mo':return `<figure class="mo-wrap"><div class="mo">${b.items.map(x=>`<figure class="mo-f"><div class="frame"><img class="mo-i" src="${img(x.src)}" alt="${esc(x.tag+' — '+x.cap)}" loading="lazy"></div><small><b>${x.tag}</b>${x.cap}</small></figure>`).join('')}</div>${b.cap?`<small class="mo-cap">${b.cap}</small>`:''}</figure>`;
    case 'im':return `<figure class="fig-wide"><div class="frame"><img src="${img(b.src)}" alt="${esc(b.cap)}"></div><small>${b.cap}</small></figure>`;
  }
  return '';
}
/* 기밀 문서 — 본문의 이름과 수치를 먹줄로 가린다. 마우스를 올리거나 누르면 드러남 */
function redact(html){
  const RD=x=>`<span class="rd" tabindex="0" role="button" aria-label="가려진 낱말, 눌러서 보기">${x}</span>`;
  return html.split(/(<a class="ref"[^>]*>[\s\S]*?<\/a>|<[^>]+>)/).map(seg=>{
    if(seg.startsWith('<a class="ref"'))return RD(seg);
    if(seg.startsWith('<'))return seg;
    return seg.replace(/[+-]?\d+(?:\.\d+)?(?:%|초|스택|미터|회|개)?/g,m=>RD(m));
  }).join('');
}
/* 결말 봉인 — 결말 기록 위에 부적을 붙여 두고, 눌러서 떼면 드러난다 (한 번 뗀 결말은 이 브라우저에서 계속 열림) */
const UNSEAL_KEY='hr_unsealed';
const unsealed=()=>{try{return new Set(JSON.parse(localStorage.getItem(UNSEAL_KEY)||'[]'))}catch(e){return new Set()}};
function markUnsealed(id){try{const s=unsealed();s.add(id);localStorage.setItem(UNSEAL_KEY,JSON.stringify([...s]))}catch(e){}}
const isEnding=e=>e&&e.cat.includes('endings');
function charm(){return `<button type="button" class="charm" aria-label="결말 봉인 부적 — 눌러서 떼기"><span class="ch-l"><b>封</b><i>結末</i></span><span class="ch-r"><b>印</b><i>記錄</i></span><em>눌러서 봉인 떼기</em></button>`}
function docBar(e,cat,waiting){
  if(isBoss(e))return `<div class="doc-bar secret"><div class="in"><span>문서 <b>${codeKo(e.code)}</b></span><span>분류 <b>${cat.n}</b></span><span>열람 등급 <b>기밀</b></span><span class="wait">● 그림 자료 비공개</span></div></div>`;
  return `<div class="doc-bar"><div class="in"><span>문서 <b>${codeKo(e.code)}</b></span><span>분류 <b>${cat.n}</b></span><span>열람 등급 <b>공개</b></span><span class="${waiting?'wait':'ok'}">${waiting?'● 일부 기록 대기':'● 봉인 해제'}</span></div></div>`;
}
function relBlock(list){
  if(!list.length)return '';
  const th=r=>{if(isBoss(r))return `<span class="rt sk">密</span>`;const src=r.scroll?img(r.scroll):(CL[r.id]?`img/cut/${CL[r.id].k}_main.jpg${IMGV}" class="cut`:(r.img?img(r.img):''));return src?`<span class="rt"><img src="${src}" alt="" loading="lazy"></span>`:`<span class="rt sk">${r.seal||'封'}</span>`};
  return `<div class="rel"><h4>이어지는 기록</h4><div class="rel-g">${list.map(r=>`<a href="#${r.id}">${th(r)}<span class="rx"><b>${nm(r).n}</b><small>${r.sub}</small></span></a>`).join('')}</div></div>`;
}
function pnBlock(prev,next){
  return `<div class="pn">${prev?`<a href="#${prev.id}"><small>◀ 이전 기록</small>${prev.name}</a>`:'<span class="ph"></span>'}${next?`<a class="nx" href="#${next.id}"><small>다음 기록 ▶</small>${next.name}</a>`:'<span class="ph"></span>'}</div>`;
}
function entryPage(e){
  const own=e.cat[0];
  const cat=CATS.find(c=>c.id===(own==='characters'?'races':own));
  const siblings=E.filter(x=>x.cat.includes(own));
  if(cat.id==='regions') siblings.sort((a,b)=>(a.order??99)-(b.order??99));
  const i=siblings.indexOf(e);
  const prev=siblings[i-1],next=siblings[i+1];
  const waiting=e.sealed||(!e.img&&e.seal);
  const hasFig=true;
  const swapBtn=(own==='endings'&&siblings.length>1)?(()=>{const nx=siblings[(i+1)%siblings.length];return `<button type="button" class="end-swap" data-to="${nx.id}" aria-label="다음 결말 보기: ${esc(nx.name)}" title="${esc(nx.name)}"><i class="ar" aria-hidden="true">▶</i><span class="tx">다음 결말</span><em>${i+1}/${siblings.length}</em></button>`})():'';
  const fig = e.scroll ? scrollArt(e,'big') : CL[e.id]
    ? `<figure class="frame" style="background-color:var(--paper3)"><div class="clbox">${cluster(e.id,'L')}</div><figcaption>${e.name}${e.hanja?` ${e.hanja}`:''}</figcaption></figure>`
    : e.img
    ? (e.small
       ? `<figure class="frame" style="max-width:300px;background-color:#f4eedf"><img src="${img(e.img)}" alt="${esc(e.name)}" style="object-fit:contain;height:auto"><figcaption>${e.name}</figcaption></figure>`
       : `<figure class="frame${isScr(e)?' scr':''}"><img src="${img(e.img)}" alt="${esc(e.name)}" style="height:auto;max-height:600px;object-fit:contain;background:var(--heuk)"><figcaption>${e.name}${e.hanja?` ${e.hanja}`:''}</figcaption></figure>`)
    : `<figure class="frame">${sealed(e.seal||'封',e.sealLabel)}<figcaption>${e.name} — 記錄 待機</figcaption></figure>`;
  const second = (e.scroll&&e.img)?`<figure class="frame" style="margin-top:46px"><img src="${img(e.img)}" alt="${esc(e.name)} 설정" style="height:auto;max-height:560px;object-fit:contain;background:var(--heuk)"><figcaption>${e.name} — 설정 컷</figcaption></figure>`:e.img2?`<figure class="frame" style="margin-top:22px"><img src="${img(e.img2)}" alt="${esc(e.name)} 2" style="height:auto"><figcaption>${e.name} — 설정화</figcaption></figure>`:'';
  if(e.scroll){
    const k=e.scroll.replace('scroll_','');
    const mr=(e.meta||[]).map(([a,b])=>`<tr><th>${a}</th><td>${rich(b)}</td></tr>`).join('');
    let ero='';
    const rl=(e.rel||[]).map(id=>BY[id]).filter(Boolean);
    return `
  ${docBar(e,cat,waiting)}
  <article class="entry race ly-${e.layer}">
    <div class="race-top rp-${k}">
      <div class="race-bg" aria-hidden="true"></div>
      <div class="crumb"><a href="#home">홈</a> › <a href="#${cat.id}">${cat.n}</a> › ${e.name}</div>
      <header class="e-title">${CLOUD}
        ${e.hanja?`<div class="hj">${e.hanja}</div>`:''}
        <h1>${nm(e).n}${nm(e).s?` <span style="font-size:.45em;color:var(--ink3);letter-spacing:.2em">${nm(e).s}</span>`:''}</h1>
        <p class="sub">${e.sub}</p>
      </header>
      <div class="e-grid">
        <div class="race-zk race-zk-l">${scrollArt(e,'big')}</div>
        <aside class="e-side">
          <div>${layerChip(e.layer)}</div>
          <table class="meta">${mr}</table>
        </aside>
      </div>
    </div>
    <div class="e-body">${(e.body||[]).map(block).join('')}</div>
    ${relBlock(rl)}
    ${pnBlock(prev,next)}
  </article>`;
  }
  const metaRows=(e.meta||[]).map(([k,v])=>`<tr><th>${k}</th><td>${rich(v)}</td></tr>`).join('');
  let eroHtml='';
  if(e.ero){
    const lb=['','초반','중반','후반'][e.ero];
    eroHtml=`<div class="ero-bar"><span class="lbl">침식 · ${lb}</span><div class="gauge ${e.ero===3?'g3':''}">${[1,2,3].map(j=>`<span class="${j<=e.ero?'on':''}"></span>`).join('')}</div></div>`;
  }
  const rel=(e.rel||[]).map(id=>BY[id]).filter(Boolean);
  if(isBoss(e))return `
  ${docBar(e,cat,waiting)}
  <article class="entry secret-doc ly-${e.layer}">
    <div class="crumb"><a href="#home">홈</a> › <a href="#${cat.id}">${cat.n}</a> › ${e.name}</div>
    <div class="sd-paper">
      <span class="sd-stamp" aria-hidden="true">機密</span>
      <header class="e-title">
        <div class="hj">${codeKo(e.code)} · 열람 제한 문서</div>
        <h1>${e.name}</h1>
        <p class="sub">${e.sub}</p>
      </header>
      <p class="sd-note">이 존재의 모습은 기록소의 결정에 따라 그림으로 남기지 않는다. 아래의 글로만 전한다.</p>
      <table class="meta">${metaRows}</table>
      <div class="e-body">${(e.body||[]).map(block).join('')}</div>
    </div>
    ${relBlock(rel)}
    ${pnBlock(prev,next)}
  </article>`;
  return `
  ${docBar(e,cat,waiting)}
  <article class="entry ly-${e.layer}${isEnding(e)&&!unsealed().has(e.id)?' seal-on':''}">
    <div class="crumb"><a href="#home">홈</a> › <a href="#${cat.id}">${cat.n}</a> › ${e.name}</div>
    <header class="e-title">${CLOUD}
      ${e.hanja?`<div class="hj">${e.hanja}</div>`:''}
      <h1>${e.name}${e.alias?` <span style="font-size:.45em;color:var(--ink3);letter-spacing:.2em">${e.alias}</span>`:''}</h1>
      <p class="sub">${e.sub}</p>
    </header>
    <div class="e-grid${e.small?' small':''}">
      <div${e.scroll?' class="nz"':''}>${fig}${second}${swapBtn}</div>
      <aside class="e-side">
        ${isEnding(e)&&!unsealed().has(e.id)?charm():''}
        <div>${layerChip(e.layer)} ${e.cat.includes('regions')?'':''}</div>
        <table class="meta">${metaRows}</table>
        ${eroHtml}
      </aside>
    </div>
    <div class="e-body">${(e.body||[]).map(block).join('')}</div>
    ${relBlock(rel)}
    ${pnBlock(prev,next)}
  </article>`;
}

function storyPage(){
  const c=CATS.find(x=>x.id==='story');
  return pageHead(c)+`<div class="wrap"><div class="tl">`+STORY.map((s,i)=>{
    const im=s.im?(s.multi?`<div class="im multi">${s.im.map(n=>`<img src="${img(n)}" alt="">`).join('')}</div>`:`<div class="im"><img src="${img(s.im[0])}" alt="" ${s.imPos?`style="object-position:${s.imPos}"`:''}></div>`):'';
    return `<div class="ch ${s.pro?'pro':''}"><div class="no">${s.pro?'序':i}</div><div class="card ${im?'':'noimg'}"><div class="t"><div class="k">${s.k}</div><h3>${s.t}</h3><p>${rich(s.p)}</p></div>${im}</div></div>`;
  }).join('')+`</div>
  ${branchTree()}${chapterNext(c)}</div>`;
}
/* 결말 분기 — 승천문에서 세 갈래로 갈라지는 대진표. 갈래를 누르면 아래에 그 결말 문서가 펼쳐지고, 다시 누르면 접힌다 */
function branchTree(){
  const ends=['e-slay','e-deify','e-ascend'].map(id=>BY[id]);
  return `<section class="branch"><div class="br-h"><span>結末 分岐</span><h3>결말 분기</h3><p>승천문의 <a class="ref" href="#b-imugi">이무기 영혼체</a>를 어떻게 하느냐에 따라 세 갈래로 갈린다. 갈래를 눌러 문서를 펼쳐 보자.</p></div>
  <div class="br-tree"><div class="br-root"><b>승천문</b><small>이무기 영혼체 앞에서</small></div>
    <div class="br-lines" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="br-leaves">${ends.map(e=>`<button type="button" class="br-leaf ly-${e.layer}" data-end="${e.id}" aria-expanded="false"><b>${e.name.replace('이무기 ','')}</b><span class="sgh">${{'e-slay':'處斷','e-deify':'神','e-ascend':'昇天'}[e.id]}</span><small>${e.sub}</small></button>`).join('')}</div></div>
  <div class="br-doc" id="brDoc" hidden></div></section>`;
}
function branchDoc(id){
  const e=BY[id];
  return `<div class="br-paper"><div class="br-ph"><span class="sg">${e.seal}</span><div><small>${codeKo(e.code)}</small><h4>${e.name}</h4><p>${e.sub}</p></div></div>
    <table class="meta">${(e.meta||[]).map(([k,v])=>`<tr><th>${k}</th><td>${rich(v)}</td></tr>`).join('')}</table>
    <div class="e-body">${(e.body||[]).map(block).join('')}</div>
</div>`;
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest&&ev.target.closest('.br-leaf');if(!b)return;
  const doc=document.getElementById('brDoc');if(!doc)return;
  const open=b.getAttribute('aria-expanded')==='true';
  document.querySelectorAll('.br-leaf').forEach(x=>x.setAttribute('aria-expanded','false'));
  if(open){doc.classList.remove('on');setTimeout(()=>{if(!doc.classList.contains('on')){doc.hidden=true;doc.innerHTML=''}},350);return}
  b.setAttribute('aria-expanded','true');
  doc.innerHTML=branchDoc(b.dataset.end);doc.hidden=false;
  requestAnimationFrame(()=>{doc.classList.add('on');doc.scrollIntoView({behavior:'smooth',block:'nearest'})});
});


/* ---------- 자료실 ---------- */
function archivePage(h){
  const c=CATS.find(x=>x.id==='archive');
  const sub=h==='archive-art'?'art':h==='archive-ref'?'ref':'gloss';
  const tabs=`<div class="tabs"><a href="#archive" class="${sub==='gloss'?'on':''}">낱말 풀이</a><a href="#archive-art" class="${sub==='art'?'on':''}">그림 자료</a><a href="#archive-ref" class="${sub==='ref'?'on':''}">참고 자료</a></div>`;
  let body='';
  if(sub==='gloss'){
    const G=buildGloss();
    const ORDER=['세계','전투','종족 · 직분','법구','지명','인물','존재','결말'];
    const HJ={'세계':'世界','전투':'戰鬪','종족 · 직분':'種族 · 職分','법구':'法具','지명':'地名','인물':'人物','존재':'存在','결말':''};
    const tags=ORDER.filter(t=>G.some(x=>x.tag===t));
    body=`<div class="gl-tools"><input id="glq" type="search" placeholder="낱말 찾기" autocomplete="off" aria-label="낱말 찾기"><span class="n" id="gln">${G.length} 낱말</span></div>
    <div class="gl-chips"><button type="button" class="on" data-t="">모두</button>${tags.map(t=>`<button type="button" data-t="${t}">${t}${HJ[t]?` ${HJ[t]}`:''}</button>`).join('')}</div>
    <div id="glist">${tags.map(t=>`<section class="gl-g" data-t="${t}"><h3>${t}${HJ[t]?`<small>${HJ[t]}</small>`:''}</h3><div class="gl-cards">${G.filter(x=>x.tag===t).map(x=>`<a class="gl-i" href="#${x.id}" data-s="${esc((x.t+' '+x.h+' '+x.d).toLowerCase())}"><b>${x.t}</b>${x.h?`<small>${x.h}</small>`:''}<p>${x.d}</p></a>`).join('')}</div></section>`).join('')}</div>`;
  } else if(sub==='art'){
    const gs=['전체'].concat([...new Set(ART.map(a=>a.g))]);
    body=`<div class="gal-f">${gs.map((g,i)=>`<button data-g="${g}" class="${i?'':'on'}">${g}</button>`).join('')}</div>
    <div class="gal">${ART.map((a,i)=>`<button class="gi" data-i="${i}" data-g="${a.g}" aria-label="${esc(a.c)} 확대"><img src="${img(a.s)}" alt="${esc(a.c)}" loading="lazy"><div class="cap"><span>${a.c}</span><i>${a.g}</i></div></button>`).join('')}</div>
    <p class="sec-lead">그림을 누르면 크게 볼 수 있습니다. 좌우 방향키로 넘기고 Esc 키로 닫습니다.</p>`;
  } else {
    body=`<p class="sec-lead" style="margin-top:22px">게임을 만들며 참고한 자료입니다. 그림을 누르면 크게 볼 수 있습니다.</p>`+
      REF_CATS.map(([hj,n,d])=>{
        const items=REFS.filter(r=>r.cat===n);if(!items.length)return '';
        return `<section class="ref-c"><h3>${n}<span class="rhj">${hj}</span><small>${d}</small></h3><div class="ref-g">${items.map(r=>`<button type="button" class="refc" data-src="${r.src}${IMGV}" data-cap="${esc(r.title)}"><span class="ri"><img src="${r.src}${IMGV}" alt="${esc(r.title)}" loading="lazy"></span></button>`).join('')}</div></section>`;
      }).join('');
  }
  return pageHead(c,'')+`<div class="wrap">${tabs}${body}${chapterNext(c)}</div>`;
}
function afterRender(h){
  if(h==='ost')ostInit();
  document.querySelectorAll('.mo-i').forEach(i=>i.addEventListener('click',()=>openOne(i.getAttribute('src').replace(/^img\//,'').replace(/\?v=.*$/,''),i.alt)));
  document.querySelectorAll('.zk.big .zk-paper img').forEach(i=>i.addEventListener('click',()=>openOne(i.getAttribute('src').replace(/^img\//,'').replace(/\?v=.*$/,'').replace(/\.jpg$/,''),i.alt)));
  if(h==='archive'){
    const q=$('#glq');if(!q)return;
    let tag='';
    const apply=()=>{
      const v=q.value.trim().toLowerCase();let n=0;
      document.querySelectorAll('#glist .gl-g').forEach(g=>{
        let any=false;
        g.querySelectorAll('.gl-i').forEach(el=>{const ok=(!tag||g.dataset.t===tag)&&(!v||el.dataset.s.includes(v));el.style.display=ok?'':'none';if(ok){n++;any=true}});
        g.style.display=any?'':'none';
      });
      $('#gln').textContent=n+' 낱말';
    };
    q.addEventListener('input',apply);
    document.querySelectorAll('.gl-chips button').forEach(bt=>bt.addEventListener('click',()=>{tag=bt.dataset.t;document.querySelectorAll('.gl-chips button').forEach(x=>x.classList.toggle('on',x===bt));apply()}));
  }
  if(h==='archive-ref')document.querySelectorAll('.refc').forEach(b=>b.addEventListener('click',()=>openSrc(b.dataset.src,b.dataset.cap)));
  if(h==='archive-art'){
    document.querySelectorAll('.gal-f button').forEach(b=>b.addEventListener('click',()=>{
      document.querySelectorAll('.gal-f button').forEach(x=>x.classList.toggle('on',x===b));
      const g=b.dataset.g;document.querySelectorAll('.gal .gi').forEach(el=>{el.hidden=!(g==='전체'||el.dataset.g===g)});
    }));
    document.querySelectorAll('.gal .gi').forEach(el=>el.addEventListener('click',()=>openLB(+el.dataset.i)));
  }
}
/* lightbox */
let lbI=0,lbList=[],lbOne=null;
function openSrc(src,cap){lbOne=1;$('#lbP').style.display=$('#lbN').style.display='none';$('#lbImg').src=src;$('#lbImg').alt=cap||'';$('#lbCap').innerHTML=cap||'';$('#lb').classList.add('on');document.body.style.overflow='hidden'}
/* 4) 본문의 그림은 눌러서 크게 본다 (카드 링크 안의 그림은 제외) */
document.addEventListener('click',ev=>{
  const im=ev.target.closest&&ev.target.closest('#app img');if(!im)return;
  if(im.closest('a,button,.gal,.mo,.zk.big,.npv,.rt'))return;
  if(!im.closest('.frame,.gear-im,.fig-wide,.clbox,.zk-paper,.e-body figure'))return;
  const fig=im.closest('figure');const cap=(fig&&fig.querySelector('figcaption')&&fig.querySelector('figcaption').textContent)||im.alt||'';
  openSrc(im.currentSrc||im.src,cap);
});
/* 6) 기술 창 */
document.addEventListener('click',ev=>{
  const b=ev.target.closest&&ev.target.closest('.skl');
  const box=document.getElementById('skp');
  if(!b){if(box&&box.classList.contains('on')&&(ev.target===box||ev.target.closest('.skp-x')))box.classList.remove('on');return}
  ev.preventDefault();const k=skills()[b.dataset.sk];if(!k)return;
  box.querySelector('.skp-in').innerHTML=`<button type="button" class="skp-x" aria-label="닫기">✕</button><small>${k.who}의 기술</small><h4>${k.k}${k.h?`<span>${k.h}</span>`:''}</h4><div class="skp-inp">입력 · ${k.inp}</div><p>${rich(k.d,true)}</p><a class="ref" href="#c-hyeonryeong">현령 기록에서 기술 모두 보기 ▸</a>`;
  box.classList.add('on');box.querySelector('.skp-x').focus({preventScroll:true});
});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){const b=document.getElementById('skp');if(b)b.classList.remove('on')}});
window.addEventListener('hashchange',()=>{const b=document.getElementById('skp');if(b)b.classList.remove('on')});
function openOne(src,cap){lbOne=1;$('#lbP').style.display=$('#lbN').style.display='none';$('#lbImg').src=img(src);$('#lbImg').alt=cap;$('#lbCap').innerHTML=cap;$('#lb').classList.add('on');document.body.style.overflow='hidden'}
function lbVisible(){return ART.map((a,i)=>i).filter(i=>{const el=document.querySelector(`.gal .gi[data-i="${i}"]`);return !el||!el.hidden})}
function openLB(i){lbList=lbVisible();lbI=lbList.indexOf(i);if(lbI<0){lbList=ART.map((a,k)=>k);lbI=i}showLB();$('#lb').classList.add('on');document.body.style.overflow='hidden'}
function showLB(){
  const a=ART[lbList[lbI]];
  $('#lbImg').src=img(a.s);$('#lbImg').alt=a.c;
  $('#lbCap').innerHTML=`${a.c}<a class="ref" href="#${a.id}" id="lbGo">기록 ▸</a><small>${a.g} · ${lbI+1} / ${lbList.length}</small>`;
  $('#lbGo').addEventListener('click',closeLB);
}
function closeLB(){lbOne=null;$('#lbP').style.display=$('#lbN').style.display='';$('#lb').classList.remove('on');document.body.style.overflow=''}
function stepLB(d){if(lbOne)return;lbI=(lbI+d+lbList.length)%lbList.length;showLB()}
$('#lbX').addEventListener('click',closeLB);$('#lbP').addEventListener('click',()=>stepLB(-1));$('#lbN').addEventListener('click',()=>stepLB(1));
$('#lb').addEventListener('click',ev=>{if(ev.target.id==='lb')closeLB()});
document.addEventListener('keydown',ev=>{if(!$('#lb').classList.contains('on'))return;if(ev.key==='Escape')closeLB();else if(ev.key==='ArrowLeft')stepLB(-1);else if(ev.key==='ArrowRight')stepLB(1)});


/* =====================================================
   OST 음악집 — 재생 중에는 사이트 BGM을 잠시 멈춘다
===================================================== */
let ostA=null;
function ostStop(){
  if(!ostA)return;
  ostA.pause();ostA.removeAttribute('src');ostA.load();ostA=null;
  BGM.hold(false);
}
function ostPage(){
  const c=CATS.find(x=>x.id==='ost');
  const row=(o,i)=>{const rf=o.ref&&BY[o.ref];return `<div class="ot-row"><button class="ot" data-i="${i}" type="button"><span class="no" aria-hidden="true">${o.no}</span><span class="tt"><b>${o.t?`${o.t}${o.h?`<small>${o.h}</small>`:''}`:'<span class="wait">제목 미정</span>'}</b><em>${o.d?esc(o.d):'<span class="wait">기록 대기</span>'}</em></span><span class="du" id="odu${i}">--:--</span></button>${rf?`<a class="ot-go" href="#${rf.id}"><small>${rf.cat.includes('regions')?'이 곡이 흐르는 곳':'이어지는 기록'}</small>${rf.name}${rf.hanja?` ${rf.hanja}`:''} ▸</a>`:''}</div>`};
  return pageHead(c)+`<div class="wrap">
  <div class="ostp" id="ostp">
    <div class="disc" id="ostDisc" aria-hidden="true"><img class="cov" id="ostCov" alt=""><span class="no" id="ostNo">壹</span></div>
    <div class="np">
      <div class="k">지금 고른 곡<span class="lk" id="ostLk"></span></div>
      <h2 id="ostT"></h2>
      <p id="ostD"></p>
      <div class="bar"><span id="ostCur">0:00</span><input type="range" id="ostSeek" min="0" max="1000" value="0" aria-label="재생 위치"><span id="ostDur">--:--</span></div>
      <div class="ctl">
        <button type="button" id="ostPrev" aria-label="이전 곡">◀◀</button>
        <button type="button" id="ostPlay" class="main" aria-label="재생">▶ 재생</button>
        <button type="button" id="ostNext" aria-label="다음 곡">▶▶</button>
        <label class="vol">音量<input type="range" id="ostVol" min="0" max="100" value="70" aria-label="음량"></label>
      </div>
    </div>
  </div>
  <div class="ostl" id="ostl">${OST.map(row).join('')}</div>
  </div>`;
}
function ostInit(){
  const a=ostA=new Audio();a.preload='metadata';
  const bad=new Set(),dur={};
  let cur=0;
  const $i=id=>document.getElementById(id);
  const fmt=s=>isFinite(s)&&s>=0?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'--:--';
  const rows=[...document.querySelectorAll('#ostl .ot')];
  function paintRow(i){
    const r=rows[i];if(!r||!$i('odu'+i))return;
    r.classList.toggle('off',bad.has(i));
    $i('odu'+i).textContent=bad.has(i)?'음원 대기':fmt(dur[i]);
  }
  function show(){
    if(!$i('ostNo'))return;   // 다른 페이지로 이동한 뒤 늦게 도착한 이벤트 무시
    const o=OST[cur];
    $i('ostNo').textContent=o.no;{const r=o.ref&&E.find(x=>x.id===o.ref),cv=$i('ostCov');if(cv){const bg=cv.closest('.ostp');cv.hidden=true;const dc=$i('ostDisc');dc&&dc.style.setProperty('--disc',o.col||'#7a2a24');if(r&&r.img){bg&&bg.style.setProperty('--ostbg',`url("${new URL(img(r.img),location.href).href}")`)}else{bg&&bg.style.removeProperty('--ostbg')}}}
    $i('ostT').innerHTML=o.t?`${o.t}${o.h?`<small>${o.h}</small>`:''}`:'<span class="wait">제목 미정</span>';
    const rf=o.ref&&BY[o.ref];$i('ostLk').innerHTML=rf?`<a class="ref" href="#${rf.id}">${rf.name} 기록으로 가기 ▸</a>`:'';
    $i('ostD').innerHTML=o.d?esc(o.d):'<span class="wait">기록 대기</span>';
    rows.forEach((r,i)=>{r.classList.toggle('on',i===cur);if(i===cur)r.setAttribute('aria-current','true');else r.removeAttribute('aria-current')});
    $i('ostPlay').disabled=bad.has(cur);
    $i('ostDur').textContent=bad.has(cur)?'음원 대기':fmt(dur[cur]);
    $i('ostCur').textContent='0:00';$i('ostSeek').value=0;
  }
  function load(i,play){
    cur=i;a.src=OST[i].file;show();
    if(play&&!bad.has(i)){const p=a.play();p&&p.catch&&p.catch(()=>{})}
  }
  function step(d,play){
    for(let n=1;n<=OST.length;n++){
      const j=(cur+d*n+OST.length*n)%OST.length;
      if(!bad.has(j)){load(j,play);return}
    }
  }
  OST.forEach((o,i)=>{
    const p=new Audio();p.preload='metadata';
    p.addEventListener('loadedmetadata',()=>{dur[i]=p.duration;paintRow(i);if(i===cur)show()});
    p.addEventListener('error',()=>{bad.add(i);paintRow(i);if(i===cur)show()});
    p.src=o.file;
  });
  a.addEventListener('timeupdate',()=>{
    if(!$i('ostCur'))return;
    if(a.duration)$i('ostSeek').value=Math.round(a.currentTime/a.duration*1000);
    $i('ostCur').textContent=fmt(a.currentTime);
  });
  a.addEventListener('play',()=>{BGM.hold(true);$i('ostDisc').classList.add('playing');$i('ostPlay').textContent='❚❚ 일시정지';$i('ostPlay').setAttribute('aria-label','일시정지')});
  a.addEventListener('pause',()=>{
    $i('ostDisc')&&$i('ostDisc').classList.remove('playing');
    const b=$i('ostPlay');if(b){b.textContent='▶ 재생';b.setAttribute('aria-label','재생')}
    setTimeout(()=>{if(ostA===a&&a.paused)BGM.hold(false)},250);   // 곡 전환 중의 순간 정지는 무시
  });
  a.addEventListener('ended',()=>{if(cur<OST.length-1)step(1,true);else load(0,false)});
  a.addEventListener('error',()=>{if(a.getAttribute('src')){bad.add(cur);paintRow(cur);show()}});
  $i('ostPlay').addEventListener('click',()=>{if(bad.has(cur))return;a.paused?a.play().catch(()=>{}):a.pause()});
  $i('ostPrev').addEventListener('click',()=>{if(a.currentTime>3)a.currentTime=0;else step(-1,!a.paused)});
  $i('ostNext').addEventListener('click',()=>step(1,!a.paused));
  $i('ostSeek').addEventListener('input',e=>{if(a.duration)a.currentTime=a.duration*e.target.value/1000});
  $i('ostVol').addEventListener('input',e=>{a.volume=e.target.value/100});
  a.volume=.7;
  rows.forEach(r=>r.addEventListener('click',()=>{const i=+r.dataset.i;if(bad.has(i))return;load(i,true)}));
  load(0,false);
}

/* =====================================================
   ROUTER
===================================================== */
/* ---------- 먹 번짐 전환 (canvas) ---------- */
let inkTok=0;
const INK='26,24,20';
function inkBlob(g,x,y,r,a){if(!(r>0))return;const k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,`rgba(${INK},${a})`);k.addColorStop(.6,`rgba(${INK},${a*.75})`);k.addColorStop(1,`rgba(${INK},0)`);g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill()}
function inkIn(x,y,done){                       // 눌린 자리에서 먹이 번져 화면을 덮는다
  const tok=++inkTok,c=$('#wash'),g=c.getContext('2d');
  c.width=Math.ceil(innerWidth/2);c.height=Math.ceil(innerHeight/2);c.style.display='block';c.style.opacity='1';
  const W=c.width,H=c.height,ox=x/2,oy=y/2,rnd=Math.random;
  const maxR=Math.hypot(Math.max(ox,W-ox),Math.max(oy,H-oy))*1.05;
  const bl=Array.from({length:64},()=>({a:rnd()*6.2832,f:.35+rnd()*.65,s:.14+rnd()*.24}));      // 울퉁불퉁한 번짐
  const dr=Array.from({length:30},()=>({a:rnd()*6.2832,f:.95+rnd()*.4,s:.004+rnd()*.014}));     // 튀는 먹방울
  const sp=Array.from({length:170},()=>({a:rnd()*6.2832,f:.95+rnd()*.35,s:1+rnd()*3.5}));       // 갈필 결
  const T=560,t0=performance.now();
  (function step(now){
    if(tok!==inkTok)return;
    const p=Math.min(1,(now-t0)/T),R=maxR*(1-Math.pow(1-p,2.4));
    g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
    inkBlob(g,ox,oy,R*.92,1);
    bl.forEach(b=>inkBlob(g,ox+Math.cos(b.a)*R*b.f*.82,oy+Math.sin(b.a)*R*b.f*.82,R*b.s+6,.9));
    if(p<.85)dr.forEach(d=>inkBlob(g,ox+Math.cos(d.a)*R*d.f,oy+Math.sin(d.a)*R*d.f,maxR*d.s*(1-p)+2,.85));
    if(p<1){g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.55)';
      sp.forEach(s=>{g.beginPath();g.arc(ox+Math.cos(s.a)*R*s.f,oy+Math.sin(s.a)*R*s.f,s.s,0,6.2832);g.fill()});
      g.globalCompositeOperation='source-over'}
    if(p<1)requestAnimationFrame(step);else{g.fillStyle=`rgb(${INK})`;g.fillRect(0,0,W,H);done()}
  })(t0);
}
function inkOut(){                              // 먹이 여기저기서 마르듯 걷히며 새 화면이 드러난다
  const tok=++inkTok,c=$('#wash'),g=c.getContext('2d'),W=c.width,H=c.height,rnd=Math.random;
  const maxR=Math.hypot(W,H)*.42;
  const hs=Array.from({length:11},()=>({x:rnd()*W,y:rnd()*H,d:rnd()*.35,lump:Array.from({length:5},()=>({a:rnd()*6.2832,f:.2+rnd()*.5,s:.5+rnd()*.5}))}));
  const T=900,t0=performance.now();
  (function step(now){
    if(tok!==inkTok)return;
    const p=Math.min(1,(now-t0)/T);
    g.globalCompositeOperation='destination-out';
    hs.forEach(h=>{const q=Math.max(0,(p-h.d)/(1-h.d));if(q<=0)return;const r=maxR*q*q*.9+1;
      [{a:0,f:0,s:1}].concat(h.lump).forEach(l=>{const x=h.x+Math.cos(l.a)*r*l.f,y=h.y+Math.sin(l.a)*r*l.f,rr=Math.max(.5,r*l.s*.9+2),k=g.createRadialGradient(x,y,0,x,y,rr);
        k.addColorStop(0,'rgba(0,0,0,.28)');k.addColorStop(.7,'rgba(0,0,0,.2)');k.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=k;g.beginPath();g.arc(x,y,rr,0,6.2832);g.fill()})});
    g.globalCompositeOperation='source-over';
    c.style.opacity=p>.72?String(Math.max(0,1-(p-.72)/.28)):'1';
    if(p<1)requestAnimationFrame(step);else{c.style.display='none';c.style.opacity='1';g.clearRect(0,0,W,H)}
  })(t0);
}
const REDUCE=false;   // 이 사이트는 연출이 핵심이라 기기의 '애니메이션 줄이기' 설정과 관계없이 움직임을 보여 준다
/* 불탐 전환 — 침식·지옥 기록으로 갈 때: 종이가 그을며 타들어 가고, 타 뚫린 구멍으로 새 장이 드러난다 */
function burnShape(n){const r=Math.random;return Array.from({length:n},()=>({f:1+r()*5|0,a:r()*.16,p:r()*6.28}))}
function burnR(sh,R,a,t){let k=1;sh.forEach(h=>k+=h.a*Math.sin(h.f*a+h.p+t*.004));return R*k}
function burnPath(g,x,y,sh,R,t){g.beginPath();for(let i=0;i<=96;i++){const a=i/96*6.2832,r=burnR(sh,R,a,t)*(1+(Math.random()-.5)*.025);i?g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath()}
function burnIn(x,y,done){
  const tok=++inkTok,c=$('#wash'),g=c.getContext('2d');
  c.width=Math.ceil(innerWidth/2);c.height=Math.ceil(innerHeight/2);c.style.display='block';c.style.opacity='1';
  const W=c.width,H=c.height,ox=x/2,oy=y/2,sh=burnShape(9);
  const maxR=Math.hypot(Math.max(ox,W-ox),Math.max(oy,H-oy))*1.5,T=720,t0=performance.now();
  (function step(now){
    if(tok!==inkTok)return;
    const p=Math.min(1,(now-t0)/T),R=maxR*(p*p*(3-2*p))+4;
    g.clearRect(0,0,W,H);
    burnPath(g,ox,oy,sh,R*1.12+10,now);g.fillStyle='rgba(92,52,22,.42)';g.fill();          // 그을음
    burnPath(g,ox,oy,sh,R*1.04+5,now);g.fillStyle='rgba(60,28,12,.55)';g.fill();
    burnPath(g,ox,oy,sh,R,now);g.fillStyle='#120a07';g.fill();                             // 탄 자리
    g.save();g.shadowColor='rgba(255,120,30,.9)';g.shadowBlur=10;g.lineWidth=2.4;g.strokeStyle='rgba(255,150,60,.95)';g.stroke();
    g.lineWidth=1;g.strokeStyle='rgba(255,230,160,.9)';g.stroke();g.restore();             // 불씨 테두리
    if(p<1)requestAnimationFrame(step);else{g.fillStyle='#120a07';g.fillRect(0,0,W,H);done()}
  })(t0);
}
function burnOut(){
  const tok=++inkTok,c=$('#wash'),g=c.getContext('2d'),W=c.width,H=c.height,rnd=Math.random;
  const maxR=Math.hypot(W,H)*.5;
  const hs=Array.from({length:7},(_,i)=>({x:(i+.5)/7*W+(rnd()-.5)*W*.12,y:H*(.2+rnd()*.6),d:rnd()*.3,sh:burnShape(7)}));
  const T=900,t0=performance.now();
  (function step(now){
    if(tok!==inkTok)return;
    const p=Math.min(1,(now-t0)/T);
    g.globalCompositeOperation='source-over';g.fillStyle='#120a07';g.fillRect(0,0,W,H);
    g.globalCompositeOperation='destination-out';
    const rs=hs.map(h=>{const q=Math.max(0,(p-h.d)/(1-h.d));return maxR*q*q+(q>0?2:0)});
    hs.forEach((h,i)=>{if(rs[i]>0){burnPath(g,h.x,h.y,h.sh,rs[i],now);g.fill()}});
    g.globalCompositeOperation='source-atop';
    g.shadowColor='rgba(255,120,30,.9)';g.shadowBlur=8;
    hs.forEach((h,i)=>{if(rs[i]>0){burnPath(g,h.x,h.y,h.sh,rs[i]+1.5,now);g.lineWidth=3;g.strokeStyle='rgba(255,140,50,.95)';g.stroke()}});
    g.shadowBlur=0;g.globalCompositeOperation='source-over';
    c.style.opacity=p>.8?String(Math.max(0,1-(p-.8)/.2)):'1';
    if(p<1)requestAnimationFrame(step);else{c.style.display='none';c.style.opacity='1';g.clearRect(0,0,W,H)}
  })(t0);
}
const isBurn=h=>{const e=BY[h];return !!(e&&(e.ero>1||(e.layer==='jiok'&&(e.cat||[]).includes('regions'))))};
let navCur=0,navFirst=true,navBusy=0,navXY=null;
document.addEventListener('pointerdown',ev=>{navXY=[ev.clientX,ev.clientY]},true);
const curHash=()=>(location.hash||'#home').slice(1)||'home';
function parentOf(h){if(BY[h])return BY[h].cat[0];if(h.startsWith('archive')&&h!=='archive')return 'archive';return 'home'}
function updateBack(){$('#back').hidden=!(navCur>0||curHash()!=='home')}
$('#back').addEventListener('click',()=>{if(navCur>0)history.back();else location.hash='#'+parentOf(curHash())});
const RISE='#app .page-h,#app .hero,#app .sec,#app .doc-bar,#app .entry>*,#app .list>*,#app .ch,#app .group-t,#app .tabs,#app .gal>*,#app .gl-g,#app .intro-box,#app .rfeat>*';
/* 족자 — 모든 족자는 스크롤을 내리는 만큼 조금씩 펼쳐진다 */
let zkList=[],zkTick=false;
function zkMeasure(){
  zkList.forEach(z=>{
    const b=z.querySelector('.zk-body');
    z.style.paddingBottom='';b.style.height='';b.style.gridTemplateRows='1fr';   // 다 펼친 높이를 재 둔다
    z._full=z.offsetHeight;z._bf=b.offsetHeight;
  });
  zkUpdate();
}
function zkUpdate(){
  zkTick=false;
  const vh=innerHeight;
  zkList.forEach(z=>{
    const top=z.getBoundingClientRect().top;
    const S=Math.min(vh*0.9,top+scrollY);                         // 처음부터 화면에 보이는 족자는 스크롤을 시작할 때부터 펼쳐진다
    let p=(S-top)/(vh*0.72);p=Math.max(0,Math.min(1,p));
    p=p*p*(3-2*p);                                                 // 시작과 끝이 부드럽게
    if(p>=.999)z._done=true;                                       // 끝까지 펼쳐지면 그대로 고정 (다른 화면에 다녀오면 새로 시작)
    if(z._done)p=1;
    z.querySelector('.zk-body').style.height=((z._bf||0)*p)+'px';
    z.style.paddingBottom='';
    z.style.paddingBottom=Math.max(0,(z._full||0)-z.offsetHeight)+'px';   // 아래 축은 천에 붙어 내려오고, 빈 만큼은 아래 빈 공간으로 자리만 지킨다
  });
}
/* 종족 상세의 족자는 들어가면 스스로 천천히 펼쳐진다 */
/* 족자: 화면에 들어오면 스스로 천천히 펼쳐진다 (자리를 미리 잡아 글·배경이 밀리지 않음) */
function zkPrep(z){
  const b=z.querySelector('.zk-body');
  b.style.height='';z.style.paddingBottom='';z.style.minHeight='';
  const full=b.offsetHeight,zh=z.offsetHeight;if(!full)return false;
  z._full=full;z.style.minHeight=zh+'px';b.style.height='0px';return true;
}
function zkPlay(z,delay){
  const b=z.querySelector('.zk-body'),full=z._full;if(!full)return;
  const T=1900,t0=performance.now()+delay;
  (function step(now){
    if(!z.isConnected)return;
    let p=Math.max(0,Math.min(1,(now-t0)/T));p=p*p*(3-2*p);
    b.style.height=(full*p)+'px';
    if(p<1)requestAnimationFrame(step);else b.style.height='';
  })(performance.now());
}
let zkIO=null;
function initZk(){
  zkList=[];
  if(zkIO){zkIO.disconnect();zkIO=null}
  if(REDUCE)return;
  // 나란히 놓인 족자들(여우·호랑이·거미)은 한 묶음으로 보고, 묶음이 화면에 들어오면 왼쪽(여우)부터 차례로 연다
  const groups=new Map();
  document.querySelectorAll('#app .zk').forEach(z=>{
    const box=z.closest('.rfeat')||z.parentElement;
    if(!groups.has(box))groups.set(box,[]);groups.get(box).push(z);
    z.querySelector('.zk-body').style.height='0px';                  // 그림이 오기 전에도 말린 상태로
  });
  const io=zkIO=new IntersectionObserver(ents=>{
    ents.forEach(en=>{if(!en.isIntersecting)return;io.unobserve(en.target);
      (groups.get(en.target)||[]).forEach((z,i)=>z._ready.then(()=>zkPlay(z,300+i*700)));});
  },{threshold:.12});
  groups.forEach((zs,box)=>{
    zs.forEach(z=>{z._ready=new Promise(res=>{
      const go=()=>{if(z.isConnected)zkPrep(z);res()};
      const im=z.querySelector('img');
      if(im&&!im.complete){im.addEventListener('load',go,{once:true});im.addEventListener('error',go,{once:true})}else go();
    })});
    io.observe(box);
  });
}
addEventListener('scroll',()=>{if(zkList.length&&!zkTick){zkTick=true;requestAnimationFrame(zkUpdate)}},{passive:true});
addEventListener('resize',()=>{if(zkList.length)zkMeasure()});
/* 지역별 배경음 — 음악집(OST)의 ref 로 지역과 곡을 잇는다 */
const AREA={'w-tree':'l-sindang','w-repair':'l-sindang','c-cheong':'l-sindang','c-jeok':'l-sindang','c-hwang':'l-sindang','c-baek':'l-sindang','b-collector':'l-nakseongwon','s-jiok':'l-heuksu'};
function trackFor(h){
  const area=AREA[h]||h;
  return OST.find(o=>o.ref===area&&o.ref!=='w-layers')||OST[0];
}
function render(h){
  BGM.track(trackFor(h));
  ostStop();
  if(h==='characters')h='races';
  const app=$('#app');
  let html,active=h;
  if(h==='home'){html=home()}
  else if(h==='story'){html=storyPage()}
  else if(h==='ost'){html=ostPage()}
  else if(h.startsWith('archive')){html=archivePage(h);active='archive'}
  else if(CATS.some(c=>c.id===h)){html=catPage(h)}
  else if(BY[h]){html=entryPage(BY[h]);active=BY[h].cat[0]}
  else{html=home();active='home'}
  if(active==='characters')active='races';
  document.body.classList.toggle('is-race',!!(BY[h]&&BY[h].scroll));
  app.innerHTML=html;
  nav(active);
  window.scrollTo({top:0,behavior:'instant'});
  document.title=(BY[h]?BY[h].name+' · ':'')+'玄輪 · 현륜 설정 기록소';
  afterRender(h);
  initZk();
  if(!REDUCE)document.querySelectorAll(RISE).forEach((el,i)=>{el.classList.add('rise');el.style.setProperty('--k',Math.min(i,16))});
}
function route(){
  const h=curHash(),st=history.state;
  if(st&&typeof st.i==='number')navCur=st.i;                       // 앞/뒤로 이동
  else if(navFirst){navCur=0;history.replaceState({i:0},'')}        // 첫 진입
  else{navCur++;history.replaceState({i:navCur},'')}                // 새 링크 이동
  const run=()=>{render(h);updateBack()};
  if(navFirst||REDUCE){navFirst=false;run();return}
  const my=++navBusy,xy=navXY||[innerWidth/2,innerHeight*.4];navXY=null;
  if(isBurn(h))burnIn(xy[0],xy[1],()=>{if(my!==navBusy)return;run();burnOut()});
  else inkIn(xy[0],xy[1],()=>{if(my!==navBusy)return;run();inkOut()});
}
/* 결말 전환 — 사진이 맞바뀌듯 넘어간다 (해시 이동·먹 전환 없이 제자리 교체) */
let swapBusy=false;
const preload=src=>new Promise(r=>{if(!src)return r();const im=new Image();let done=false;const f=()=>{if(!done){done=true;r()}};im.onload=im.onerror=f;im.src=src;setTimeout(f,700)});
function swapEnding(id){
  const e=BY[id];if(!e||swapBusy)return;
  const app=$('#app');
  const apply=()=>{
    const y=scrollY;
    app.innerHTML=entryPage(e);
    history.replaceState(history.state,'','#'+id);
    document.title=e.name+' · 玄輪 · 현륜 설정 기록소';
    afterRender(id);updateBack();
    app.querySelectorAll('.rise').forEach(el=>el.classList.remove('rise'));   // 등장 효과가 겹치지 않게
    window.scrollTo({top:y,behavior:'instant'});
  };
  if(REDUCE){apply();return}
  swapBusy=true;
  // 다음 그림을 먼저 받아 두고, 지금 장면을 한 장 그대로 떠서 위에 얹은 뒤 책장처럼 넘긴다
  preload(e.img?img(e.img):null).then(()=>{
    const r=app.getBoundingClientRect();
    const ghost=app.cloneNode(true);
    ghost.removeAttribute('id');ghost.className='swap-ghost';ghost.setAttribute('aria-hidden','true');
    ghost.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
    ghost.style.cssText=`position:absolute;left:${r.left+scrollX}px;top:${r.top+scrollY}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:40;pointer-events:none`;
    document.body.appendChild(ghost);
    app.style.minHeight=r.height+'px';
    apply();
    app.classList.add('swap-under');
    requestAnimationFrame(()=>ghost.classList.add('go'));
    const nb=app.querySelector('.end-swap');if(nb)nb.focus({preventScroll:true});
    setTimeout(()=>{ghost.remove();app.classList.remove('swap-under');app.style.minHeight='';swapBusy=false},1050);
  });
}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('.end-swap');if(b)swapEnding(b.dataset.to)});
/* 봉인 부적 떼기 */
document.addEventListener('click',ev=>{
  const c=ev.target.closest&&ev.target.closest('.charm');if(!c||c.classList.contains('tear'))return;
  const art=c.closest('.entry');const id=curHash();
  c.classList.add('tear');SFX&&SFX.fanClose&&SFX.fanClose();
  setTimeout(()=>art&&art.classList.remove('seal-on'),380);
  setTimeout(()=>c.remove(),1100);
  markUnsealed(id);
});
/* 가린 낱말: 누르면 드러나고, 드러난 뒤에야 링크로 이동 */
document.addEventListener('click',ev=>{
  const r=ev.target.closest&&ev.target.closest('.rd');if(!r)return;
  if(!r.classList.contains('on')){ev.preventDefault();ev.stopPropagation();r.classList.add('on')}
},true);
document.addEventListener('keydown',ev=>{const r=ev.target.closest&&ev.target.closest('.rd');if(r&&(ev.key==='Enter'||ev.key===' ')&&!r.classList.contains('on')){ev.preventDefault();r.classList.add('on')}});
window.addEventListener('hashchange',route);

/* search */
const idx=E.map(e=>({e,t:[e.name,e.hanja,e.alias,e.sub,e.code,(e.body||[]).map(b=>typeof b.v==='string'?b.v:'').join(' ')].join(' ').replace(/\[\[([^\]|]+)\|[\w-]+\]\]/g,'$1').toLowerCase()}));
buildGloss().forEach(g=>idx.push({e:{id:'archive',code:'용어집',name:g.t,hanja:g.h},t:(g.t+' '+g.h+' '+g.d).toLowerCase()}));
OST.forEach(o=>{if(o.t)idx.push({e:{id:'ost',code:'악장',name:o.t,hanja:o.h},t:(o.t+' '+o.h+' '+o.d).toLowerCase()})});
const q=$('#q'),res=$('#res');
q.addEventListener('input',()=>{
  const v=q.value.trim().toLowerCase();
  if(!v){res.style.display='none';return}
  const hits=idx.filter(x=>x.t.includes(v)).slice(0,10);
  res.innerHTML=hits.length?hits.map(({e})=>`<a href="#${e.id}"><i>${codeKo(e.code)}</i><span>${nm(e).n}${e.hanja?` · ${e.hanja}`:''}</span></a>`).join(''):`<div class="none">일치하는 기록이 없습니다.</div>`;
  res.style.display='block';
});
res.addEventListener('click',()=>{res.style.display='none';q.value=''});
document.addEventListener('click',ev=>{if(!ev.target.closest('.search'))res.style.display='none'});

/* =====================================================
   BGM — 인트로 입장 클릭으로 시작, 페이지 이동에도 계속 재생
===================================================== */
const BGM=(function(){
  const a=document.getElementById('bgm'),btn=document.getElementById('musicBtn');
  let muted=false,want=false,held=false,vol=.55,fadeT=null;
  try{muted=localStorage.getItem('hr_mute')==='1'}catch(e){}
  a.volume=0;
  let cur=null;
  function ui(){const on=!a.paused&&!muted;btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on);btn.querySelector('.tx').textContent=on?(cur&&cur.t?`${cur.t}${cur.h?' '+cur.h:''}`:'켬'):'끔'}
  function fade(to,ms,done){clearInterval(fadeT);const from=a.volume,t0=performance.now();
    fadeT=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);a.volume=from+(to-from)*k;if(k>=1){clearInterval(fadeT);done&&done()}},40)}
  function start(){want=true;if(muted||held)return ui();
    const pr=a.play();(pr&&pr.then?pr:Promise.resolve()).then(()=>{fade(vol,2200);ui()}).catch(()=>{ui();armGesture()})}
  function stop(){fade(0,500,()=>{a.pause();ui()})}
  function setMuted(m){muted=m;try{localStorage.setItem('hr_mute',m?'1':'0')}catch(e){};m?stop():start()}
  let armed=false;
  function armGesture(){if(armed)return;armed=true;const go=()=>{armed=false;['pointerdown','keydown'].forEach(ev=>removeEventListener(ev,go,true));if(want&&!muted)start()};['pointerdown','keydown'].forEach(ev=>addEventListener(ev,go,true))}
  btn.addEventListener('click',()=>setMuted(!a.paused&&!muted));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){a.pause()}else if(want&&!muted&&!held){a.play().catch(()=>{})}});
  a.addEventListener('error',()=>{btn.style.display='none'});
  ui();
  function hold(v){held=v;if(v){fade(0,400,()=>{a.pause();ui()})}else if(want&&!muted){start()}}
  function track(o){
    if(!o||!o.file)return;
    if(cur&&cur.file===o.file)return;
    const first=!cur;cur=o;
    const swap=()=>{a.src=o.file;a.load();if(want&&!muted&&!held){a.volume=0;const pr=a.play();pr&&pr.then&&pr.then(()=>fade(vol,1600)).catch(()=>{})}ui()};
    if(first||a.paused){a.src=o.file;ui();return}
    fade(0,700,swap);
  }
  return{start,hold,setMuted,track,isMuted:()=>muted,arm:()=>{want=true;armGesture()}};
})();

/* =====================================================
   SFX — 파일 없이 Web Audio로 합성 (부채 펼침/접힘, 클릭)
   음소거(音 OFF / 소리 없이 입장)와 함께 꺼진다
===================================================== */
const SFX=(function(){
  let ctx=null,out=null,nbuf=null;
  function ensure(){
    if(BGM.isMuted())return null;
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
      ctx=new AC();out=ctx.createGain();out.gain.value=.85;out.connect(ctx.destination);
      nbuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }
    if(ctx.state==='suspended')ctx.resume();
    return ctx;
  }
  const noise=t=>{const n=ctx.createBufferSource();n.buffer=nbuf;n.loop=true;n.start(t,Math.random()*.5);return n};
  /* 종이 부딪히는 짧은 '탁' */
  function tick(t,f,g,dur=.03,type='bandpass',q=2.5){
    const n=noise(t),flt=ctx.createBiquadFilter(),gn=ctx.createGain();
    flt.type=type;flt.frequency.value=f;flt.Q.value=q;
    gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g,t+.003);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
    n.connect(flt).connect(gn).connect(out);n.stop(t+dur+.02);
  }
  /* 부채 바람 가르는 '쏴아' */
  function swoosh(t,dur,f0,f1,g){
    const n=noise(t),flt=ctx.createBiquadFilter(),gn=ctx.createGain();
    flt.type='bandpass';flt.Q.value=.9;
    flt.frequency.setValueAtTime(f0,t);flt.frequency.exponentialRampToValueAtTime(f1,t+dur);
    gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(g,t+dur*.35);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
    n.connect(flt).connect(gn).connect(out);n.stop(t+dur+.05);
  }
  /* 작은 방울 '찰랑' — 종 계열 부분음 + 구슬 구르는 잡음 */
  function bell(t,f,g,len=.45){
    [[1,1,1],[2.76,.45,.7],[5.4,.22,.45],[8.93,.1,.3]].forEach(([m,a,d])=>{
      const o=ctx.createOscillator(),gn=ctx.createGain();
      o.type='sine';o.frequency.value=f*m;
      gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g*a,t+.003);gn.gain.exponentialRampToValueAtTime(.0001,t+len*d);
      o.connect(gn).connect(out);o.start(t);o.stop(t+len*d+.03);
    });
  }
  const N=11,STEP=.04;
  return{
    click(){const c=ensure();if(!c)return;const t=c.currentTime,f=[2093,2349,2637,3136][Math.floor(Math.random()*4)];
      bell(t,f,.09);bell(t+.07,f*1.12,.05,.35);tick(t,7000,.035,.05,'bandpass',1.2);tick(t+.06,7600,.025,.04,'bandpass',1.2)},
    fanOpen(){const c=ensure();if(!c)return;const t=c.currentTime+.02;
      swoosh(t,1.35,500,2600,.2);
      for(let i=0;i<N;i++){const tt=t+.12+i*STEP*1.5+Math.random()*.006;tick(tt,2400+i*260,.13+i*.004,.035)}
      tick(t+.12+N*STEP*1.5+.1,1500,.1,.06)},
    fanClose(){const c=ensure();if(!c)return;const t=c.currentTime+.02;
      swoosh(t,1.3,2400,420,.17);
      for(let i=0;i<N;i++){const tt=t+.3+i*STEP*1.4+Math.random()*.006;tick(tt,4200-i*260,.11,.03)}},
    resume(){ensure()}
  };
})();
document.addEventListener('click',ev=>{
  const t=ev.target.closest&&ev.target.closest('a,button,.zk-paper img,.gl-idx a');
  if(!t||t.id==='gateOff')return;
  SFX.click();
});

/* =====================================================
   INTRO
===================================================== */
(function(){
  const intro=$('#intro'),lines=$('#introLines'),title=$('#introTitle'),fan=$('#introFan');
  const stars=intro.querySelector('.stars');
  for(let i=0;i<7;i++){const s=document.createElement('i');s.style.left=(10+i*13)+'%';s.style.animationDelay=(i*0.9)+'s';s.style.animationDuration=(4+i%3)+'s';stars.appendChild(s)}
  /* 부채 SVG — 한지색 면 · 먹선 · 오방색 테두리 */
  (function(){
    const N=11,step=180/(N-1+1.12),h=step*.56,H=h*Math.PI/180,f=v=>v.toFixed(2);
    const pt=(r,a)=>[100-r*Math.cos(a),100-r*Math.sin(a)];
    const xy=p=>f(p[0])+' '+f(p[1]);
    const col=['#2e5b86','#a8322a','#c49a2a','#f6f1e4','#161614'];
    let g='';
    for(let i=0;i<N;i++){
      const o=(90-h)-i*step,c=(90-h)-i*1.2;
      const wedge=`M100 100 L${xy(pt(100,H))} A100 100 0 0 0 ${xy(pt(100,-H))} Z`;
      const band=`M${xy(pt(91,H))} L${xy(pt(100,H))} A100 100 0 0 0 ${xy(pt(100,-H))} L${xy(pt(91,-H))} A91 91 0 0 1 ${xy(pt(91,H))} Z`;
      const arc=r=>`M${xy(pt(r,H))} A${r} ${r} 0 0 0 ${xy(pt(r,-H))}`;
      g+=`<g class="pn" style="--i:${i};--n:${N-1};--o:${f(o)}deg;--c:${f(c)}deg">
        <path d="${wedge}" fill="${i%2?'#e6dbc0':'#f1ead8'}"/>
        <path d="${arc(70)}" fill="none" stroke="rgba(28,27,24,.22)" stroke-width=".5" />
        <path d="${arc(52)}" fill="none" stroke="rgba(28,27,24,.18)" stroke-width=".5" />
        <path d="${arc(34)}" fill="none" stroke="rgba(28,27,24,.14)" stroke-width=".5" />
        <path d="${band}" fill="${col[i%5]}"/>
        <path d="${arc(91)}" fill="none" stroke="#161614" stroke-width=".5"/>
        <path d="${wedge}" fill="none" stroke="#161614" stroke-width=".7" stroke-linejoin="round"/>
      </g>`;
    }
    fan.innerHTML=`<svg viewBox="0 0 200 200" aria-hidden="true">${g}<circle cx="100" cy="100" r="3.4" fill="#161614"/><circle cx="100" cy="100" r="1.4" fill="#c49a2a"/></svg>`;
  })();
  const script=[
    '이승과 저승을 가르던 문 앞에, 한 사람이 섰다.',
    '매구도 산군도 아닌 자.',
    '어느 쪽에서도 받아들여지지 못한 자.',
    '이무기가 소원을 들어준다는 소문 하나에, 그는 금단의 주문을 외웠다.',
    '그리고 —　금이 갔다.'
  ];
  const timers=[];let done=false,ps=[],gi=-1,phase='';
  const groups=[[0],[1,2],[3,4]];
  function showGroup(n,fast){
    gi=n;const g=groups[n];
    ps.forEach(p=>p.classList.remove('show'));ps.forEach((p,i)=>{p.style.display=g.includes(i)?'block':'none'});
    g.forEach((i,k)=>{const f=()=>ps[i].classList.add('show');fast?requestAnimationFrame(()=>requestAnimationFrame(f)):timers.push(setTimeout(f,k*700))});
  }
  /* n번째 묶음을 delay 뒤에 보이고, 이어지는 묶음·제목을 차례로 예약 */
  function schedule(n,delay,fast){
    let t=delay;
    for(let k=n;k<groups.length;k++){
      const kk=k,f=fast&&k===n;
      later(()=>showGroup(kk,f),t);
      t+=(f?300:groups[k].length*700)+1900;
    }
    later(()=>{phase='title';showTitle()},t+200);
  }
  let openedAt=0;
  function advance(){                       // 화면을 누르면 다음 문장으로
    if(done||performance.now()-openedAt<800)return;
    if(phase==='lines'){
      timers.forEach(clearTimeout);timers.length=0;
      if(gi<groups.length-1)schedule(gi+1,0,true);
      else{phase='title';showTitle()}
    }
  }
  intro.addEventListener('click',ev=>{if(ev.target.closest('button'))return;advance()});
  const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
  function end(){
    if(done)return;done=true;timers.forEach(clearTimeout);
    try{sessionStorage.setItem('hr_intro','1')}catch(e){}
    intro.classList.add('gone');document.body.style.overflow='';
    setTimeout(()=>{intro.style.display='none'},1100);
  }
  function showTitle(){
    fan.classList.add('run');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{fan.classList.add('open');SFX.fanOpen()}));   // 오른쪽에서 왼쪽으로 펼침
    later(()=>{lines.classList.add('out');title.classList.add('on');fan.classList.remove('open');SFX.fanClose()},1900); // 화면이 가려진 순간 전환 → 오른쪽으로 접힘
    later(()=>title.classList.add('reveal'),3200);
    later(()=>fan.classList.remove('run'),3800);
    later(()=>title.classList.add('ready'),4300);
  }
  function play(){
    done=false;intro.style.display='flex';intro.classList.remove('gone','skipping');title.className='title';lines.className='lines';fan.className='fan';lines.innerHTML='';
    document.body.style.overflow='hidden';
    ps=script.map(t=>{const p=document.createElement('p');p.textContent=t;lines.appendChild(p);return p});
    gi=-1;phase='lines';
    schedule(0,600);
  }
  function skip(){
    if(done)return;done=true;timers.forEach(clearTimeout);
    fan.className='fan';void fan.offsetWidth;fan.classList.add('run');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{fan.classList.add('open');SFX.fanOpen()}));   // 부채 펼침
    later(()=>{intro.classList.add('skipping');fan.classList.remove('open');SFX.fanClose()},1750);     // 화면이 가려진 순간 → 접으며 사이트 노출
    later(()=>{try{sessionStorage.setItem('hr_intro','1')}catch(e){}intro.style.display='none';intro.classList.remove('skipping');fan.className='fan';document.body.style.overflow=''},3500);
  }
  $('#introSkip').addEventListener('click',()=>REDUCE?end():skip());
  $('#introEnter').addEventListener('click',end);
  document.addEventListener('keydown',ev=>{if(!done&&intro.style.display!=='none'&&(ev.key==='Escape'||ev.key==='Enter'))(REDUCE?end():skip())});
  $('#replay').addEventListener('click',()=>{window.scrollTo(0,0);play();if(!BGM.isMuted())BGM.start()});
  const h0=location.hash.replace('#','');
  const seen=!!h0&&h0!=='home';                 // 기록 주소로 바로 들어오면 인트로 생략
  const gate=$('#introGate');
  function openGate(withSound){
    BGM.setMuted(!withSound);intro.classList.remove('gating');gate.style.display='none';openedAt=performance.now();play();
  }
  $('#gateOn').addEventListener('click',()=>openGate(true));
  $('#gateOff').addEventListener('click',()=>openGate(false));
  if(seen){intro.style.display='none';intro.classList.remove('gating');gate.style.display='none';if(!BGM.isMuted())BGM.arm();BGM.start()}
  else{document.body.style.overflow='hidden'}
})();

route();
