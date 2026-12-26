// "Cosmic Galaxy" look for the home page: a starry night with slow nebula clouds, plus a launch-countdown feel for events.
// Pure CSS (no images), so it costs no photo data. Animations stop for people who prefer reduced motion.
const CSS = `
@keyframes cxtwk{0%{opacity:.55}100%{opacity:1}}
@keyframes cxdrift{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(3%,-2%,0) scale(1.08)}}
.hm{position:relative;background:#050816}
.hm::before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;
 background:
  radial-gradient(1.4px 1.4px at 12% 18%,#fff,transparent 60%),radial-gradient(1px 1px at 27% 62%,#cfe9ff,transparent 60%),
  radial-gradient(1.6px 1.6px at 44% 12%,#fff,transparent 60%),radial-gradient(1px 1px at 58% 78%,#ffd6f5,transparent 60%),
  radial-gradient(1.3px 1.3px at 71% 33%,#fff,transparent 60%),radial-gradient(1px 1px at 86% 70%,#cfe9ff,transparent 60%),
  radial-gradient(1.5px 1.5px at 93% 14%,#fff,transparent 60%),radial-gradient(1px 1px at 6% 86%,#fff,transparent 60%),
  radial-gradient(1.2px 1.2px at 36% 91%,#ffd6f5,transparent 60%),radial-gradient(1px 1px at 79% 9%,#fff,transparent 60%);
 background-size:340px 340px;animation:cxtwk 4.5s ease-in-out infinite alternate}
.hm::after{content:"";position:fixed;inset:-10%;z-index:0;pointer-events:none;
 background:radial-gradient(40% 32% at 14% 12%,rgba(139,92,246,.30),transparent 70%),radial-gradient(36% 30% at 92% 34%,rgba(236,72,153,.22),transparent 70%),radial-gradient(44% 34% at 30% 96%,rgba(34,211,238,.20),transparent 70%);
 animation:cxdrift 26s ease-in-out infinite}
.hm>*{position:relative;z-index:1}
.hm-hero,.hm-wrap,.hm-mq{position:relative;z-index:1}

/* ----- events: launch countdown ----- */
.hm-evs-h b::before{content:"\\1F680  ";font-size:.8em}
.hm-evc{background:linear-gradient(135deg,rgba(76,46,170,.5),rgba(6,10,36,.94) 68%),repeating-linear-gradient(45deg,rgba(190,170,255,.06) 0 1px,transparent 1px 11px)!important}
.hm-evc::before{border-color:rgba(103,232,249,.4)!important}
.hm-evc .cd::before{content:"T-MINUS";align-self:center;margin-right:.5rem;font-size:.62rem;font-weight:900;letter-spacing:.2em;color:#04121C;background:linear-gradient(90deg,#67E8F9,#C084FC);padding:.22rem .55rem;border-radius:6px;transform:skewX(-10deg)}
.hm-evc .dt{background:radial-gradient(circle at 50% 0,rgba(168,85,247,.45),rgba(2,6,24,.85) 70%)!important;border-color:rgba(192,132,252,.6)!important}
@media(prefers-reduced-motion:reduce){.hm::before,.hm::after{animation:none}}
`;

export default function CosmicStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
