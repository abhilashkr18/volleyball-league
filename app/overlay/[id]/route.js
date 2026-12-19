// Live-stream scorebug. A standalone HTML page (no site header/footer) with a transparent background,
// meant for OBS / Streamlabs "Browser Source". Updates itself every 2.5 seconds.
// Options in the URL: ?pos=bottom|top  ?scale=1.2  ?theme=fire|neon|gold|blue  ?sponsor=Naam  ?preview=1 (dark background for testing)
export const dynamic = 'force-dynamic';

const THEMES = {
  fire: ['#ff3d00', '#ffb300'], neon: ['#a855f7', '#22d3ee'], gold: ['#f59e0b', '#fde047'], blue: ['#2563eb', '#38bdf8'],
};

export async function GET(req, { params }) {
  const id = String(params.id || '');
  if (!/^[0-9a-zA-Z-]{1,40}$/.test(id)) return new Response('bad id', { status: 400 });
  const u = new URL(req.url);
  const pos = u.searchParams.get('pos') === 'top' ? 'top' : 'bottom';
  const scale = Math.min(2, Math.max(0.5, Number(u.searchParams.get('scale')) || 1));
  const th = THEMES[u.searchParams.get('theme')] || THEMES.fire;
  const sponsor = (u.searchParams.get('sponsor') || '').slice(0, 40);
  const preview = u.searchParams.get('preview') === '1';
  const cfg = JSON.stringify({ id, pos, sponsor });
  const html = `<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GZ Scorebug</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800;900&display=swap" rel="stylesheet">
<style>
:root{--a:${th[0]};--b:${th[1]};--s:${scale}}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:100%;height:100%;overflow:hidden;background:${preview ? 'repeating-conic-gradient(#1b1b25 0 25%,#232330 0 50%) 0 0/40px 40px' : 'transparent'};font-family:'Barlow Condensed','Arial Narrow',Impact,sans-serif;color:#fff}
#wrap{position:absolute;left:2.2vw;${pos}:3.2vh;transform:scale(var(--s));transform-origin:${pos} left;display:flex;flex-direction:column;gap:6px;opacity:0;transition:opacity .5s}
#wrap.on{opacity:1}
.bar{display:flex;align-items:stretch;height:74px;filter:drop-shadow(0 6px 14px #000a)}
.live{display:flex;align-items:center;gap:8px;padding:0 18px 0 14px;background:linear-gradient(135deg,var(--a),var(--b));color:#000;font-weight:900;font-size:26px;letter-spacing:.12em;clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%)}
.dot{width:12px;height:12px;border-radius:50%;background:#e00;box-shadow:0 0 10px #f00;animation:bl 1s infinite}
@keyframes bl{50%{opacity:.25}}
.team{display:flex;align-items:center;padding:0 22px 0 26px;margin-left:-10px;background:linear-gradient(180deg,#14141f,#0a0a12);border-top:3px solid var(--b);font-weight:900;font-size:40px;letter-spacing:.04em;text-transform:uppercase;min-width:130px}
.score{display:flex;align-items:center;gap:10px;padding:0 24px;background:linear-gradient(180deg,#fff,#dfe3ee);color:#0a0a12;font-weight:900;font-size:56px;line-height:1;clip-path:polygon(12px 0,100% 0,100% 100%,0 100%)}
.score small{font-size:26px;font-weight:800;color:#444}
.ov{display:flex;flex-direction:column;justify-content:center;padding:0 20px;background:linear-gradient(180deg,#14141f,#0a0a12);border-top:3px solid var(--a);font-weight:800;font-size:25px;line-height:1.05;color:#e8e8f4}
.ov b{font-size:30px;color:var(--b)}
.tgt{display:flex;align-items:center;padding:0 22px;background:linear-gradient(135deg,var(--a),var(--b));color:#000;font-weight:900;font-size:27px;line-height:1.05;clip-path:polygon(14px 0,100% 0,100% 100%,0 100%);margin-left:-8px}
.sub{display:flex;gap:0;height:46px;filter:drop-shadow(0 5px 10px #000a)}
.sub>div{display:flex;align-items:center;gap:8px;padding:0 18px;background:linear-gradient(180deg,#171724f2,#0b0b14f2);font-weight:800;font-size:26px;white-space:nowrap}
.sub>div+div{border-left:2px solid #ffffff22}
.sub .k{color:var(--b)}
.sub .st{color:#fff}.sub .st:before{content:"▶ ";color:var(--b);font-size:18px}
.sub .dim{opacity:.85;font-weight:700}
.balls{display:flex;gap:5px;align-items:center}
.bl{min-width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:900;background:#2b2b3c;color:#fff;padding:0 4px}
.bl.f{background:#16a34a}.bl.s{background:#9333ea}.bl.w{background:#dc2626}.bl.x{background:#d97706;color:#000}
.spon{margin-left:auto;background:linear-gradient(135deg,#fff,#dfe3ee)!important;color:#111!important;font-size:22px!important;font-weight:900!important}
.chase{display:inline-flex;align-self:flex-start;padding:5px 22px 5px 18px;background:linear-gradient(90deg,#000c,#000a);border-left:6px solid var(--b);font-weight:800;font-size:27px;filter:drop-shadow(0 4px 8px #000a)}
.chase b{color:var(--b)}
#flash{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%) scale(.2);opacity:0;pointer-events:none;text-align:center;font-weight:900;text-transform:uppercase;text-shadow:0 0 30px currentColor,0 8px 0 #0008}
#flash .big{font-size:170px;line-height:.9;letter-spacing:.04em}
#flash .who{font-size:44px;letter-spacing:.2em;color:#fff}
#flash.show{animation:pop 3.4s ease-out forwards}
@keyframes pop{0%{opacity:0;transform:translate(-50%,-50%) scale(.2)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}22%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%) scale(1)}}
#res{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;padding:26px 60px;background:linear-gradient(135deg,#000d,#150a00e6);border:6px solid var(--b);box-shadow:0 0 60px var(--a);display:none}
#res .t{font-size:34px;letter-spacing:.3em;color:var(--b);font-weight:800}#res .w{font-size:78px;font-weight:900;text-transform:uppercase;line-height:1}
</style></head><body>
<div id="wrap"></div><div id="flash"><div class="big"></div><div class="who"></div></div><div id="res"><div class="t">MATCH KHATAM</div><div class="w"></div></div>
<script>
const CFG=${cfg};
const $=(s)=>document.querySelector(s);
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let lastKey=null,first=true;
function lbl(t){if(t==='4')return'f';if(t==='6')return's';if(/W/.test(t)&&!/^Wd/.test(t)||t==='W')return'w';if(/^(Wd|NB)/.test(t))return'x';return''}
function render(d){
  const w=$('#wrap');w.textContent='';
  if(!d||!d.ok){return}
  const bar=E('div','bar');
  const lv=E('div','live');lv.append(E('span','dot'),E('span','',d.status==='completed'?'FINAL':'LIVE'));bar.append(lv);
  if(d.idle){
    bar.append(E('div','team',d.a.name+'  vs  '+d.b.name));
    bar.append(E('div','tgt',d.ov?d.ov+' OVER · MATCH SHURU HONE WALA HAI':'MATCH SHURU HONE WALA HAI'));
    w.append(bar);w.className='on';return;
  }
  bar.append(E('div','team',d.bat.code));
  const sc=E('div','score');sc.append(document.createTextNode(d.score.runs+'/'+d.score.wk));bar.append(sc);
  const ov=E('div','ov');ov.append(E('b','',d.score.overs),E('span','','OVERS / '+d.ov));bar.append(ov);
  const ov2=E('div','ov');ov2.append(E('b','',d.score.rr.toFixed?d.score.rr.toFixed(2):d.score.rr),E('span','','RUN RATE'));bar.append(ov2);
  if(d.inn===2&&d.target){bar.append(E('div','tgt','TARGET '+d.target))}
  w.append(bar);
  if(d.brk){w.append(E('div','chase','INNINGS BREAK · '+d.bowl.name+' ko jeetne ke liye '+d.target+' run chahiye'))}
  else if(d.inn===2&&d.need!=null&&!d.result){
    const c=E('div','chase');c.append(E('b','',d.bat.name+'\u00a0'),document.createTextNode(' ko '+d.need+' run chahiye · '+d.ballsLeft+' gend me'+(d.rrr?' · RRR '+d.rrr:'')));w.append(c);
  }
  const sub=E('div','sub');
  if(d.striker){const x=E('div','st');x.append(E('span','',d.striker.n+'*'),E('span','k',d.striker.r),E('span','dim','('+d.striker.b+')'));sub.append(x)}
  if(d.non){const x=E('div');x.append(E('span','',d.non.n),E('span','k',d.non.r),E('span','dim','('+d.non.b+')'));sub.append(x)}
  if(d.bowler){const x=E('div');x.append(E('span','dim','🏏'),E('span','',d.bowler.n),E('span','k',d.bowler.w+'-'+d.bowler.r),E('span','dim','('+d.bowler.o+')'));sub.append(x)}
  if(d.over&&d.over.length){const x=E('div');const b=E('div','balls');d.over.forEach(t=>b.append(E('span','bl '+lbl(t),t)));x.append(b);sub.append(x)}
  if(CFG.sponsor){sub.append(E('div','spon',CFG.sponsor))}
  w.append(sub);w.className='on';
  // flashes
  const k=d.last&&d.last.k;
  if(k&&k!==lastKey){
    if(!first&&d.last.kind){
      const f=$('#flash');const T={six:['SIX!','#c084fc'],four:['FOUR!','#4ade80'],wicket:['WICKET!','#f87171'],wide:['WIDE','#fbbf24'],noball:['NO BALL','#fbbf24']}[d.last.kind];
      if(T&&(d.last.kind!=='wide'&&d.last.kind!=='noball')){f.style.color=T[1];f.querySelector('.big').textContent=T[0];f.querySelector('.who').textContent=d.last.who||'';f.classList.remove('show');void f.offsetWidth;f.classList.add('show')}
    }
    lastKey=k;
  }
  first=false;
  const r=$('#res');
  if(d.result){r.style.display='block';r.querySelector('.w').textContent=d.result}else r.style.display='none';
}
async function tick(){try{const r=await fetch('/api/overlay/'+encodeURIComponent(CFG.id),{cache:'no-store'});render(await r.json())}catch(e){}}
tick();setInterval(tick,2500);
</script></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}
