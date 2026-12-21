import Link from 'next/link';

// Home page section: KPL Season 1 photos with a moving neon border.
const CSS = `
@property --k1g{syntax:'<angle>';inherits:false;initial-value:0deg}
.k1{margin:2.4rem 0 1.6rem}
.k1-head{text-align:center;margin-bottom:1.2rem}
.k1-head .k{display:inline-block;padding:.3rem 1rem;border-radius:999px;font-weight:900;font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;color:#04121C;background:linear-gradient(90deg,#F472B6,#C084FC,#22D3EE);box-shadow:0 0 18px rgba(192,132,252,.7)}
.k1-head h2{margin:.5rem 0 .2rem;font-size:clamp(2rem,8vw,3.4rem);font-style:italic;text-transform:uppercase;line-height:1.02;color:#E0F2FE;text-shadow:2px 2px 0 #4C1D95,4px 4px 0 #BE185D}
.k1-head h2 em{font-style:italic;background:linear-gradient(90deg,#22D3EE,#C084FC,#F472B6,#FB923C,#22D3EE);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;animation:k1Flow 6s linear infinite}
.k1-head p{margin:.2rem 0 0;color:#9fb3c8;letter-spacing:.1em;text-transform:uppercase;font-weight:700;font-size:.85rem}
.k1-chips{display:flex;flex-wrap:wrap;gap:.6rem;justify-content:center;margin:0 0 1.3rem}
.k1-chips span{--c:#F472B6;padding:.45rem 1rem;border-radius:12px;font-weight:800;font-size:.9rem;color:var(--c);border:2px solid var(--c);background:#0B1020;text-shadow:0 0 10px var(--c);animation:k1Pulse 2.6s ease-in-out infinite}
.k1-chips span:nth-child(2){--c:#22D3EE;animation-delay:-.7s}.k1-chips span:nth-child(3){--c:#4ADE80;animation-delay:-1.3s}.k1-chips span:nth-child(4){--c:#FB923C;animation-delay:-1.9s}
.k1-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.3rem;padding:.4rem}
.k1-card{--c1:#F472B6;--c2:#C084FC;--c3:#22D3EE;position:relative;isolation:isolate;display:block;overflow:visible;border-radius:22px;color:inherit;text-decoration:none;background:#0B1020;box-shadow:0 0 22px color-mix(in srgb,var(--c1) 40%,transparent),0 14px 30px rgba(0,0,0,.55);animation:k1Pulse 3s ease-in-out infinite;transition:transform .2s}
.k1-card::before{content:"";position:absolute;inset:-3.5px;border-radius:25px;padding:3.5px;z-index:-1;background:conic-gradient(from var(--k1g),var(--c1),var(--c2),var(--c3),var(--c1));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:k1Spin 4s linear infinite}
.k1-card:hover{transform:translateY(-6px) scale(1.01)}.k1-card:hover::before{animation-duration:1.4s}
.k1-card.win{--c1:#F472B6;--c2:#22D3EE;--c3:#C084FC;grid-column:1/-1}
.k1-card.cheque{--c1:#4ADE80;--c2:#22D3EE;--c3:#F472B6;grid-column:1/-1}
.k1-card.semi{--c1:#FB923C;--c2:#F472B6;--c3:#C084FC}
.k1-card.medal{--c1:#22D3EE;--c2:#C084FC;--c3:#F472B6}
.k1-ph{position:relative;overflow:hidden;border-radius:20px;aspect-ratio:4/3;background:#06101E}
.k1-card.semi .k1-ph,.k1-card.medal .k1-ph{aspect-ratio:4/5}
.k1-card.cheque .k1-ph{aspect-ratio:auto;overflow:hidden}
.k1-card.cheque .k1-ph img{height:auto;aspect-ratio:1400/631;object-position:center}
.k1-card.cheque .k1-ph::after{display:none}
.k1-card.cheque .k1-cap{position:relative;padding-top:.8rem;background:linear-gradient(180deg,#06101E,#0B1020)}
.k1-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 30%;transform:scale(1.02);transition:transform .6s}
.k1-card:hover .k1-ph img{transform:scale(1.08)}
.k1-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(3,8,20,.92)),linear-gradient(105deg,transparent 40%,rgba(224,242,254,.18) 50%,transparent 60%) no-repeat -150% 0/60% 100%;animation:k1Shine 5s ease-in-out infinite}
.k1-cap{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:1rem 1.1rem 1.05rem}
.k1-badge{display:inline-block;padding:.28rem .85rem;border-radius:999px;font-weight:900;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:#04121C;background:var(--c1);box-shadow:0 0 16px var(--c1)}
.k1-cap b{display:block;margin-top:.4rem;font:400 clamp(1.4rem,5.5vw,2.2rem)/1.05 var(--font-head,Impact),Impact,sans-serif;font-style:italic;text-transform:uppercase;color:#fff;text-shadow:0 0 18px var(--c1),2px 2px 0 rgba(0,0,0,.6)}
.k1-card.win .k1-cap b{font-size:clamp(1.8rem,7.5vw,3.2rem)}
.k1-cap small{display:block;margin-top:.15rem;color:#cfe3f3;font-weight:600;font-size:.88rem}
.k1-cta{display:flex;justify-content:center;margin-top:1.5rem}
.k1-cta a{padding:.85rem 1.6rem;border-radius:14px;text-decoration:none;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:#FDF2F8;background:linear-gradient(90deg,#EC4899,#A855F7 55%,#06B6D4);box-shadow:0 0 24px rgba(168,85,247,.55),0 5px 0 #4C1D95}
@keyframes k1Spin{to{--k1g:360deg}}
@keyframes k1Flow{to{background-position:300% 0}}
@keyframes k1Shine{0%{background-position:0 0,-150% 0}60%,100%{background-position:0 0,260% 0}}
@keyframes k1Pulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.12)}}
@media (max-width:640px){.k1-grid{grid-template-columns:minmax(0,1fr)}.k1-card.semi .k1-ph,.k1-card.medal .k1-ph{aspect-ratio:4/5}}
@media (prefers-reduced-motion:reduce){.k1 *,.k1 *::before,.k1 *::after{animation:none!important}}
`;

export default function KplOne({ t, hi, matches, pot }) {
  const potName = (pot && pot.full_name) || 'Raj (Chutu)';
  const Medal = pot ? Link : 'div';
  const medalProps = pot ? { href: `/players/${pot.player_code}` } : {};
  return (
    <section className="k1">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="k1-head">
        <span className="k">{t('★ KPL Season 1 · Where it began', '★ KPL सीज़न 1 · जहाँ से शुरू हुआ')}</span>
        <h2>{hi ? <>पहला <em>सीज़न</em></> : <>The First <em>Season</em></>}</h2>
        <p>{t('Kasigoda Premier League · Season 1', 'कसीगोडा प्रीमियर लीग · सीज़न 1')}</p>
      </div>
      <div className="k1-chips">
        <span>🏆 {t('Champions: Zeeshan Zehrila', 'चैंपियन: ज़ीशान ज़हरीला')}</span>
        <span>🏅 {t('Player of the Tournament', 'प्लेयर ऑफ़ द टूर्नामेंट')}: {potName}</span>
        <span>🔥 {t('Semi-finalists: Rizwan 11', 'सेमी-फ़ाइनल: रिज़वान 11')}</span>
        {matches > 0 && <span>📊 {matches} {t('matches', 'मैच')}</span>}
      </div>
      <div className="k1-grid">
        <div className="k1-card win">
          <div className="k1-ph">
            <img src="/kpl1/kpl1-team-fog.jpg" alt={t('KPL Season 1 champions Zeeshan Zehrila on a foggy morning', 'KPL सीज़न 1 के चैंपियन ज़ीशान ज़हरीला')} width="1400" height="1051" loading="lazy" />
            <div className="k1-cap"><span className="k1-badge">🏆 {t('Champions', 'चैंपियन')}</span><b>Zeeshan Zehrila</b><small>{t('KPL Season 1 winners · a misty morning to remember', 'KPL सीज़न 1 के विजेता · कोहरे की यादगार सुबह')}</small></div>
          </div>
        </div>
        <div className="k1-card cheque">
          <div className="k1-ph">
            <img src="/kpl1/kpl1-cheque.jpg" alt={t('Zeeshan Zehrila celebrate with the big cheque', 'बड़े चेक के साथ ज़ीशान ज़हरीला का जश्न')} width="1400" height="631" loading="lazy" />
            <div className="k1-cap"><span className="k1-badge">🎉 {t('Celebration', 'जश्न')}</span><b>{t('The big cheque moment', 'बड़े चेक का पल')}</b><small>Zeeshan Zehrila</small></div>
          </div>
        </div>
        <div className="k1-card semi">
          <div className="k1-ph">
            <img src="/kpl1/kpl1-team-bats.jpg" alt={t('Rizwan 11 team with their bats', 'अपने बल्लों के साथ रिज़वान 11 की टीम')} width="1400" height="1051" loading="lazy" />
            <div className="k1-cap"><span className="k1-badge">🔥 {t('Semi-finalists', 'सेमी-फ़ाइनलिस्ट')}</span><b>Rizwan 11</b><small>{t('Fought all the way to the semi-final', 'सेमी-फ़ाइनल तक शानदार सफ़र')}</small></div>
          </div>
        </div>
        <Medal className="k1-card medal" {...medalProps}>
          <div className="k1-ph">
            <img src="/kpl1/kpl1-medal.jpg" alt={t('Player of the Tournament with his medal', 'मेडल के साथ प्लेयर ऑफ़ द टूर्नामेंट')} width="631" height="1400" loading="lazy" />
            <div className="k1-cap"><span className="k1-badge">🏅 {t('Player of the Tournament', 'प्लेयर ऑफ़ द टूर्नामेंट')}</span><b>{potName}</b><small>{pot ? t('Tap to see the profile →', 'प्रोफ़ाइल देखें →') : 'KPL Season 1'}</small></div>
          </div>
        </Medal>
      </div>
      <div className="k1-cta"><Link href="/kpl?s=1">{t('See the full KPL 1 record →', 'KPL 1 का पूरा रिकॉर्ड देखें →')}</Link></div>
    </section>
  );
}
