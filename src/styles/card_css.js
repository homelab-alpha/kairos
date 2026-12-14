// CSS of the card (KAIROS_CSS) and the control styles it shares with the editor (KAIROS_CSS_CTL).

/** Shared control styles (segmented control, switch, stepper); used by the card and its editor. */
const KAIROS_CSS_CTL = `
.seg{position:relative;display:inline-grid;grid-auto-flow:column;grid-auto-columns:1fr;padding:2px;border-radius:10px;
  background:var(--fill)}
.seg .th{position:absolute;inset-block:2px;inset-inline-start:2px;width:calc((100% - 4px) / var(--n,1));
  border-radius:8px;background:var(--thumb);box-shadow:0 1px 3px rgba(0,0,0,.22),0 0 0 .5px rgba(0,0,0,.06);
  transform:translateX(calc(var(--i,0) * 100%));transition:transform .3s var(--ease,cubic-bezier(.22,1,.36,1))}
.seg.none .th{opacity:0}
.seg:dir(rtl) .th{transform:translateX(calc(var(--i,0) * -100%))}
.seg button{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;
  min-width:44px;min-height:32px;padding:0 12px;border:0;border-radius:8px;background:transparent;
  color:var(--label2);font:inherit;font-size:var(--t-foot,13px);font-weight:500;white-space:nowrap;cursor:pointer;
  transition:color .2s,opacity .1s;-webkit-tap-highlight-color:transparent}
.seg button[aria-checked="true"]{color:var(--label);font-weight:600}
.seg button[aria-disabled="true"]{opacity:.4;cursor:default}
.seg button:active:not([aria-disabled="true"]){opacity:.6}
.seg .ic{width:18px;height:18px}
.sw{position:relative;display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0;border:0;
  background:transparent;color:var(--label);font:inherit;font-size:var(--t-sub,15px);cursor:pointer;
  -webkit-tap-highlight-color:transparent}
.sw .swl{color:var(--label2)}
.sw .track{position:relative;flex:none;width:51px;height:31px;border-radius:16px;background:var(--fill2);
  transition:background-color .25s}
.sw .k{position:absolute;top:2px;inset-inline-start:2px;width:27px;height:27px;border-radius:50%;background:#fff;
  box-shadow:0 3px 8px rgba(0,0,0,.15),0 1px 1px rgba(0,0,0,.16),0 3px 1px rgba(0,0,0,.1);
  transition:transform .25s var(--ease,cubic-bezier(.22,1,.36,1)),width .2s}
.sw[aria-checked="true"] .track{background:#34c759}
.sw[aria-checked="true"] .k{transform:translateX(20px)}
.sw:dir(rtl)[aria-checked="true"] .k{transform:translateX(-20px)}
.sw:active .k{width:33px}
.sw .mark{position:absolute;top:50%;width:2px;height:10px;margin-top:-5px;border-radius:1px;background:#fff;
  inset-inline-start:13px;opacity:0;transition:opacity .25s}
.sw[aria-checked="true"] .mark{opacity:1}
.step{display:inline-flex;align-items:center;padding:2px;border-radius:999px;background:var(--fill)}
.step .stv{min-width:32px;text-align:center;color:var(--label);font-size:var(--t-sub,15px);font-weight:600;
  font-variant-numeric:tabular-nums}
.step button{position:relative;display:inline-flex;align-items:center;justify-content:center;width:40px;
  min-height:32px;padding:0;border:0;border-radius:999px;background:transparent;color:var(--label);cursor:pointer;
  transition:background-color .15s,opacity .15s}
.step button:active:not(:disabled){background:var(--fill2)}
.step button:disabled{opacity:.3;cursor:default}
.step .ic{width:18px;height:18px}
.ic{width:1.25em;height:1.25em;flex:none;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;
  stroke-linejoin:round}
button:focus-visible,[tabindex]:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--accent);
  outline-offset:2px}
@media (pointer:coarse){.seg button,.step button{min-height:44px}}
@media (hover:hover) and (pointer:fine){.seg button:hover:not([aria-checked="true"]):not([aria-disabled="true"])
  {color:var(--label)}.step button:hover:not(:disabled){background:var(--fill2)}}
@media (forced-colors:active){.seg .th{background:Canvas;border:2px solid Highlight;box-shadow:none}
  .seg button[aria-checked="true"]{color:ButtonText}.sw .track{border:1px solid ButtonText}
  .sw[aria-checked="true"] .track{background:Highlight}.sw .k{background:ButtonText}
  button:focus-visible,[tabindex]:focus-visible{outline-color:Highlight}}
@media (prefers-contrast:more){.seg,.step{box-shadow:inset 0 0 0 1px var(--label2)}
  .seg .th{box-shadow:0 0 0 1.5px var(--label)}}
`;

const KAIROS_CSS = `
:host{display:block;container-type:inline-size}
*,*::before,*::after{box-sizing:border-box}
ha-card{display:block;background:var(--surface);color:var(--label);border:0;border-radius:22px;
  --ha-card-border-radius:22px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 6px 20px rgba(0,0,0,.07);overflow:hidden}
.kairos{--font:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","SF Pro Rounded",system-ui,"Segoe UI",
  Roboto,sans-serif;--s:1;--pad:16px;--gap:16px;--ease:cubic-bezier(.22,1,.36,1);--hair:1px;--r-card:14px;
  --t-large:calc(2.125rem * var(--s));--t-t1:calc(1.75rem * var(--s));--t-t2:calc(1.375rem * var(--s));
  --t-t3:calc(1.25rem * var(--s));--t-head:calc(1.0625rem * var(--s));--t-body:calc(1.0625rem * var(--s));
  --t-call:calc(1rem * var(--s));--t-sub:calc(.9375rem * var(--s));--t-foot:calc(.8125rem * var(--s));
  --t-c1:calc(.75rem * var(--s));--t-c2:max(11px,calc(.6875rem * var(--s)));
  position:relative;display:grid;grid-template-columns:minmax(0,1fr);
  grid-template-areas:"head" "sum" "ctl" "chart" "stats" "extra" "data" "foot";
  padding-block:max(var(--pad),env(safe-area-inset-top)) max(var(--pad),env(safe-area-inset-bottom));
  padding-inline:max(var(--pad),env(safe-area-inset-left)) max(var(--pad),env(safe-area-inset-right));
  font-family:var(--font);font-size:var(--t-body);line-height:1.3;background:var(--surface);color:var(--label);
  transform:translate(var(--sx,0px),var(--sy,0px));transition:transform 1.2s ease}
@media (min-resolution:2dppx){.kairos{--hair:.5px}}
.kairos[data-mode="regular"]{--pad:20px}
.kairos[data-mode="large"],.kairos[data-mode="kiosk"]{column-gap:32px;
  grid-template-columns:minmax(0,5fr) minmax(0,13fr);
  grid-template-areas:"head head" "sum ctl" "stats chart" "extra ." "data data" "foot foot"}
.kairos[data-mode="large"]{--s:1.25;--pad:28px;--gap:24px}
.kairos[data-mode="kiosk"]{--s:1.5;--pad:32px;--gap:28px}
.kairos>.r:not(:empty),.kairos>.chart{padding-block-end:var(--gap)}
.kairos>.r.foot:not(:empty){padding-block-end:0}
.head{grid-area:head}.sum{grid-area:sum;align-self:start}.ctl{grid-area:ctl}.chart{grid-area:chart;min-width:0}
.stats{grid-area:stats;align-self:start}
.kairos[data-mode="large"]>.stats,.kairos[data-mode="kiosk"]>.stats{display:flex;flex-direction:column;
  align-items:stretch;
  justify-self:stretch;align-self:stretch;
  padding-top:calc(30px * var(--s) - 5px)}
.kairos[data-mode="large"] .sgrid,.kairos[data-mode="kiosk"] .sgrid{flex:1 1 auto;width:100%;align-self:stretch;
  grid-auto-rows:1fr;
  margin-bottom:calc(8px * var(--s))}.extra{grid-area:extra}.data{grid-area:data}.foot{grid-area:foot}
.hrow{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.ttl{display:flex;align-items:center;gap:12px;min-width:0}
.logo{flex:none;display:inline-flex;align-items:center;justify-content:center;width:calc(48px * var(--s));
  height:calc(48px * var(--s));padding:calc(8px * var(--s));border-radius:calc(11px * var(--s));
  background:var(--fill);color:#fff}
.logo .mark{width:auto;height:100%;display:block}
.logo.brand{padding:calc(6px * var(--s))}
.logo.brand .bl{stroke:var(--label)}
.logo.brand .bd{fill:#30b0c7}
[data-scheme=dark] .logo.brand .bd{fill:#40cbe0}
.logo.custom{background:linear-gradient(145deg,#0a84ff,#5e5ce6);box-shadow:0 1px 3px rgba(0,0,0,.25)}
.ic.fill{fill:currentColor;stroke-width:1.2}
.logo ha-icon{--mdc-icon-size:calc(24px * var(--s));color:#fff}
.logo .ic{width:calc(24px * var(--s));height:calc(24px * var(--s));color:#fff}
.tt{min-width:0}
.tt-t{font-size:var(--t-t3);font-weight:600;letter-spacing:-.01em;line-height:1.2;overflow-wrap:anywhere}
.tt-s{margin-top:2px;font-size:var(--t-sub);line-height:1.3;color:var(--label2)}
.cap{font-size:var(--t-sub);color:var(--label2)}
.price{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;margin-top:2px}
.big{font-size:var(--t-large);font-weight:600;line-height:1.05;letter-spacing:-.02em;font-variant-numeric:tabular-nums;
  animation:fade .3s var(--ease) both}
.kairos[data-mode="large"] .big{font-size:clamp(3.5rem,7cqi,6rem)}
.kairos[data-mode="kiosk"] .big{font-size:clamp(4.5rem,9cqi,8rem)}
.unit{font-size:var(--t-foot);color:var(--label2);font-variant-numeric:tabular-nums}
.chips{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:10px}
.badge{display:inline-flex;align-items:center;gap:4px;min-height:28px;padding:0 10px;border-radius:14px;
  font-size:var(--t-foot);font-weight:600;color:var(--c);background:var(--fill);
  background:color-mix(in srgb,var(--c) 12%,transparent)}
.badge .ic{width:16px;height:16px}
.band-low{--c:var(--green)}.band-mid{--c:var(--orange)}.band-high{--c:var(--red)}
.trend{display:inline-flex;align-items:center;gap:4px;font-size:var(--t-foot);color:var(--label2);
  font-variant-numeric:tabular-nums}
.trend .ic{width:16px;height:16px}
.ctl{display:flex;flex-direction:column;gap:12px}
.bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 16px}
.tools{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin-inline-start:auto}
.kairos[data-mode="compact"] .bar>.seg{width:100%}
.kairos[data-mode="compact"] .tools{width:100%;margin-inline-start:0;gap:12px 8px}
.kairos[data-mode="compact"] .tools>.seg,.kairos[data-mode="compact"] .tools>.step{flex:1 1 auto}
.kairos[data-mode="compact"] .tools .seg button{padding:0 8px}
.note{font-size:var(--t-c1);color:var(--label2)}
.dwrap{position:relative;display:inline-flex}
.dstep{display:inline-flex;align-items:center;padding:2px;border-radius:10px;background:var(--fill)}
.dstep button{border:0;background:none;color:var(--label);font:inherit;cursor:pointer;
  -webkit-tap-highlight-color:transparent}
.dstep .nav{display:inline-flex;align-items:center;justify-content:center;width:44px;height:32px;border-radius:8px}
.dstep .dlabel{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:96px;height:32px;
  padding:0 8px;border-radius:8px;line-height:1.15}
.dl1{font-size:var(--t-sub);font-weight:600}
.dl2{font-size:var(--t-c1);font-weight:400;color:var(--label2)}
.dstep button:disabled{opacity:.3;cursor:default}
.dstep button:active:not(:disabled){background:var(--fill2)}
/* Day stepper and the Today button; all controls share one height (36 pt, 48 pt on touch like the segmented
   controls). */
.dgrp{display:inline-flex;align-items:center}
.dwrap{gap:8px;align-items:center}
#calwrap{position:absolute;inset:0;pointer-events:none}
#calwrap>*{pointer-events:auto}
.cbtn{flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border:0;
  border-radius:10px;
  background:var(--fill);color:var(--label);cursor:pointer;-webkit-tap-highlight-color:transparent}
.cbtn .ic{width:18px;height:18px}
.cbtn:active{background:var(--fill2)}
@media (pointer:coarse){.dstep .nav,.dstep .dlabel{height:44px}.cbtn{width:48px;height:48px}}
.kairos[data-mode="compact"] .dgrp,.kairos[data-mode="compact"] .dstep{width:100%}
.kairos[data-mode="compact"] .dgrp .dwrap{flex:1;min-width:0}
.kairos[data-mode="compact"] .dstep{flex:1;width:auto}
.kairos[data-mode="compact"] .dstep .dlabel{flex:1}
.pop{position:absolute;z-index:5;top:calc(100% + 8px);inset-inline-start:0;width:min(344px,calc(100vw - 32px));
  padding:12px;
  border-radius:16px;background:var(--surface);box-shadow:0 0 0 var(--hair) var(--sep),0 12px 32px rgba(0,0,0,.35);
  animation:fade .15s var(--ease) both}
.kairos[data-mode="compact"] .pop{width:100%}
.ph{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.ph .pt{display:inline-flex;align-items:center;gap:4px;width:auto;height:44px;padding:0 10px;border:0;
  border-radius:10px;
  background:none;color:var(--label);font:inherit;font-size:var(--t-sub);font-weight:600}
.ph button.pt{cursor:pointer}.ph button.pt .ic{width:16px;height:16px}
.ph button{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border:0;border-radius:10px;
  background:none;color:var(--label);cursor:pointer}
.pg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.kairos.busy .sum,.kairos.busy .chart,.kairos.busy .stats,.kairos.busy .extra{opacity:.45;transition:opacity .2s}
.kairos.busy .chart{pointer-events:none}
.kairos.swap .sum,.kairos.swap .chart,.kairos.swap .stats,.kairos.swap .extra{animation:soft .28s var(--ease) both}
@keyframes soft{from{opacity:.4}to{opacity:1}}
.pop{max-height:min(72vh,560px);overflow:auto}
.pop{width:min(560px,calc(100vw - 32px))}
.pbody{display:grid;grid-template-columns:176px minmax(0,1fr);gap:12px;align-items:start}
.prng{max-height:372px;overflow:auto;padding:3px 8px 3px 3px;border-inline-end:var(--hair) solid var(--sep)}
.rg+.rg{margin-top:8px;padding-top:8px;border-top:var(--hair) solid var(--sep)}
.rb{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:36px;padding:0 10px;
  border:0;border-radius:8px;background:none;color:var(--label);font:inherit;font-size:var(--t-sub);text-align:start;
    cursor:pointer}
@media (pointer:coarse){.rb{min-height:44px}}
@media (hover:hover) and (pointer:fine){.rb:hover{background:var(--fill)}}
@container (max-width:620px){
  .pop{width:min(344px,calc(100vw - 32px))}
  .pbody{grid-template-columns:minmax(0,1fr)}
  .prng{display:flex;gap:6px;max-height:none;padding:3px 3px 10px;border-inline-end:0;
    border-bottom:var(--hair) solid var(--sep);
    overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
  .rg{display:contents}.rg+.rg{margin:0;padding:0;border:0}
  .rb{flex:none;width:auto;min-height:36px;padding:0 14px;border-radius:999px;background:var(--fill);
    font-size:var(--t-foot);white-space:nowrap}
  .rb .ic{display:none}
  .rb[aria-pressed="true"]{background:color-mix(in srgb,var(--accent) 12%,transparent)}
}
.rb[aria-pressed="true"]{color:var(--accent);font-weight:600}
.rq .sh{padding:2px 10px 6px}
.qs{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));padding:2px;margin:0 2px;border-radius:9px;
  background:var(--fill)}
.qb{min-height:32px;border:0;border-radius:7px;background:none;color:var(--label2);font:inherit;font-size:var(--t-foot);
  font-weight:500;cursor:pointer}
.qb[aria-pressed="true"]{background:var(--thumb);color:var(--label);font-weight:600;
  box-shadow:0 1px 3px rgba(0,0,0,.22)}
@container (max-width:620px){
  .rq .sh{display:none}.qs{display:contents}
  .qb{flex:none;min-height:36px;padding:0 14px;border-radius:999px;background:var(--fill);color:var(--label);
    box-shadow:none;
    white-space:nowrap}
  .qb[aria-pressed="true"]{background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent);
    box-shadow:none}
}
/* Touch targets are at least 44 pt, also for the chips of the narrow layout. */
@media (pointer:coarse){.rb,.qb{min-height:44px;min-width:44px}}
.pg3{grid-template-columns:repeat(3,minmax(0,1fr))}
.pg3 button{min-height:56px;font-size:var(--t-sub)}
.pg .pad{min-height:1px}
.pg .wd{padding:4px 0;text-align:center;font-size:var(--t-c1);color:var(--label2)}
.pg button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
  min-height:44px;padding:0;border:0;border-radius:10px;overflow:hidden;background:var(--group);color:var(--label);
  font:inherit;font-size:var(--t-foot);cursor:pointer}
.pg button:disabled{opacity:.35;cursor:default}
.pg button[aria-pressed="true"]{box-shadow:inset 0 0 0 2px var(--accent)}
.pg button.inr{box-shadow:inset 0 0 0 1px var(--accent);background:color-mix(in srgb,var(--accent) 22%,var(--group))}
.pg .dv{font-size:var(--t-c2);color:var(--label2);font-variant-numeric:tabular-nums}
.pg .hb{position:absolute;inset-inline:0;bottom:0;height:4px;background:var(--c)}
.pf{margin-top:10px;font-size:var(--t-c1)}
.plot{position:relative;touch-action:pan-y;border-radius:12px;-webkit-user-select:none;user-select:none;
  -webkit-tap-highlight-color:transparent}
.zm{position:absolute;top:var(--zy,36px);z-index:2;display:flex;gap:2px;padding:2px;
  border-radius:12px;background:color-mix(in srgb,var(--surface) 92%,transparent);box-shadow:0 0 0 .5px var(--sep)}
.zm button{display:flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border:0;
  border-radius:8px;
  background:transparent;color:var(--label);cursor:pointer;-webkit-tap-highlight-color:transparent}
.zm button:disabled{opacity:.3;cursor:default}
.zm button[hidden]{display:none}
.zm button[data-z="reset"]{color:var(--accent)}
.zm button:active:not(:disabled){background:var(--fill2)}
.zm .ic{width:16px;height:16px}
@media (pointer:coarse){.zm{padding:0}.zm button{width:44px;height:44px}
  .zm button[data-z="in"],.zm button[data-z="out"]{display:none}.zm:not(.on){display:none}}
.plot svg{display:block;width:100%;height:auto;direction:ltr;overflow:visible}
.ax{fill:var(--label2);font-size:var(--t-c1);font-family:var(--font);font-variant-numeric:tabular-nums}
.axb{font-weight:600;fill:var(--accent)}
.lbl{fill:var(--label);font-size:var(--t-c1);font-weight:600;font-family:var(--font);font-variant-numeric:tabular-nums}
.lblbg{fill:var(--surface);fill-opacity:.85}
.grid{stroke:var(--sep);stroke-width:var(--hair);fill:none}
.axis{stroke:var(--label3);stroke-width:1;fill:none}
.zero{stroke:var(--label2);stroke-width:1;fill:none}
.ref{stroke:var(--label);stroke-width:1.25;stroke-dasharray:5 4;opacity:.75;fill:none}
.nowline{stroke:var(--accent);stroke-width:1.5;fill:none}
.nowpill{fill:var(--accent)}
.nowtxt{fill:var(--onaccent);font-size:var(--t-c1);font-weight:600;font-family:var(--font)}
.win{fill:var(--accent);fill-opacity:.12}
.veil{fill:var(--surface);fill-opacity:.5;pointer-events:none}
.cur{opacity:0;transition:opacity .15s;pointer-events:none}
.cur.on{opacity:1}
.cur .mv{transition:transform .08s linear}
.cur .rule{fill:var(--label2);fill-opacity:.85}
.cur .dot{fill:var(--surface);stroke:var(--accent);stroke-width:2}
.enter{animation:rise .35s var(--ease) both}
.callout{position:absolute;top:0;left:0;z-index:2;min-width:112px;max-width:240px;padding:8px 12px;border-radius:12px;
  background:var(--surface);color:var(--label);box-shadow:0 0 0 var(--hair) var(--sep),0 8px 24px rgba(0,0,0,.18);
  pointer-events:none;opacity:0;transition:opacity .15s;font-variant-numeric:tabular-nums}
.callout.on{opacity:1}
@supports (backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)){
  .callout{background:color-mix(in srgb,var(--surface) 72%,transparent);
    -webkit-backdrop-filter:blur(20px) saturate(180%);
  backdrop-filter:blur(20px) saturate(180%)}}
@media (prefers-reduced-transparency:reduce){.callout{background:var(--surface);-webkit-backdrop-filter:none;
  backdrop-filter:none}}
.cl-t{font-size:var(--t-c1);color:var(--label2)}
.cl-p{font-size:var(--t-head);font-weight:600}.cl-p span{font-size:var(--t-c1);font-weight:400;color:var(--label2)}
.cl-b{display:inline-flex;align-items:center;gap:4px;margin-top:4px;font-size:var(--t-c1);font-weight:600;
  color:var(--c)}
.cl-b .ic{width:14px;height:14px}
.lgd{display:flex;flex-wrap:wrap;gap:4px 16px;margin:8px 0 0;padding:0;list-style:none;font-size:var(--t-c1);
  color:var(--label2)}
.lgd li{display:inline-flex;align-items:center;gap:6px}
.lgd i{width:10px;height:10px;border-radius:2px;flex:none}
@media (forced-colors:active){.lgd i{border:1px solid CanvasText}}
.cl-l{display:flex;align-items:center;gap:6px;margin-top:2px;font-size:var(--t-c1);color:var(--label2)}
.cl-l i{width:8px;height:8px;border-radius:2px;flex:none}.cl-l b{margin-inline-start:auto;color:var(--label)}
.grp{background:var(--group);border-radius:var(--r-card);overflow:hidden}
.sh{padding:0 14px 6px;font-size:var(--t-c1);letter-spacing:.04em;text-transform:uppercase;color:var(--label2)}
.row{display:flex;align-items:center;gap:12px;min-height:44px;padding:6px 14px}
.row+.row{border-top:var(--hair) solid var(--sep)}
.row .v{margin-inline-start:auto;font-weight:600;font-variant-numeric:tabular-nums;text-align:end}
.row .n{font-size:var(--t-c1);color:var(--label2);font-weight:400}
.row .n .ic{width:14px;height:14px}
.sq{width:12px;height:12px;border-radius:4px;flex:none}
.csum{display:flex;flex-direction:column;gap:12px}
.cs-next+div{margin-top:4px}
.cs-k .pill{max-width:100%;line-height:1.25}
.cs-top{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.cs-k{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:4px;min-width:0;
  padding:12px 14px;border-radius:var(--r-card);background:var(--group)}
.cs-c{font-size:var(--t-c1);font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--label2)}
.cs-dur,.cs-v{font-size:var(--t-head);font-weight:600;line-height:1.2;letter-spacing:-.01em;
  font-variant-numeric:tabular-nums}
.cs-next{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;
  border-radius:var(--r-card);background:var(--group);box-shadow:inset 0 0 0 1.5px var(--c)}
@supports (background:color-mix(in srgb,red 10%,blue)){.cs-next{
  background:color-mix(in srgb,var(--c) 14%,var(--group))}}
.cs-nc{margin-top:2px;font-size:var(--t-c1);color:var(--label2);font-variant-numeric:tabular-nums;white-space:nowrap}
.cs-nl{font-size:var(--t-c1);font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:var(--label2)}
.cs-nr{margin-top:2px;font-size:var(--t-t2);font-weight:600;line-height:1.2;font-variant-numeric:tabular-nums}
.cs-na{flex:none;text-align:end}
.cs-nv{font-size:var(--t-head);font-weight:600;font-variant-numeric:tabular-nums}
.cs-nd{font-size:var(--t-c1);color:var(--label2)}
.cs-gl{padding:0 4px 6px;font-size:var(--t-c1);color:var(--label2)}
.cs-chips{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.cs-chip{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 8px;min-width:0;
  padding:8px 12px;border-radius:var(--r-card);background:var(--group);font-size:var(--t-c1);color:var(--label2);
  font-variant-numeric:tabular-nums}
.cs-chip b{font-weight:600;color:var(--label)}
.cs-u{margin-inline-start:4px;font-size:.8em;font-weight:400;letter-spacing:0;color:var(--label2)}
.sgrid{display:grid;grid-template-columns:repeat(var(--cols,2),minmax(0,1fr));gap:12px;align-self:start}
.sgrid[data-c="2"] .stat:last-child:nth-child(odd){grid-column:1 / -1}
.stat{display:flex;flex-direction:column;justify-content:space-between;gap:16px;min-width:0;min-height:44px;
  padding:14px 16px;border-radius:var(--r-card);background:var(--group)}
.sl{display:flex;align-items:center;gap:6px;font-size:var(--t-foot);font-weight:600;color:var(--label2)}
.sic{display:inline-flex;flex:none;color:var(--c)}
.sic .ic{width:calc(18px * var(--s));height:calc(18px * var(--s));stroke-width:2}
.sv{font-size:var(--t-t1);font-weight:600;line-height:1.1;letter-spacing:-.01em;font-variant-numeric:tabular-nums;
  overflow-wrap:anywhere}
.su{margin-inline-start:4px;font-size:var(--t-foot);font-weight:400;letter-spacing:0;color:var(--label2)}
.sx{margin-top:2px;font-size:var(--t-c1);color:var(--label2);font-variant-numeric:tabular-nums}
.sn{padding-top:10px}

.pill{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:10px;font-size:var(--t-c1);
  font-weight:600;color:var(--pc);color:color-mix(in srgb,var(--pc) 80%,var(--label));background:var(--fill);
  background:color-mix(in srgb,var(--pc) 14%,transparent)}
.pill .ic{width:14px;height:14px}
.extra{display:flex;flex-direction:column;gap:20px;align-self:start}
.extra:not(:empty){padding-top:calc(12px * var(--s))}
.tables{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px 16px;align-items:start}
.tbl header{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:0 4px 8px}
.tbl .tt{font-size:var(--t-sub);font-weight:600}
.tbl .ts,.tbl .ta{font-size:var(--t-c1);color:var(--label2)}
.tbl .ta b{color:var(--label);font-weight:600;font-variant-numeric:tabular-nums}
.tbl table,.dt table{width:100%;border-collapse:separate;border-spacing:0;border-radius:var(--r-card);overflow:hidden;
  background:var(--group);font-variant-numeric:tabular-nums}
.tbl th,.tbl td,.dt th,.dt td{padding:10px 4px;text-align:center;font-size:var(--t-sub);font-weight:400;
  border-top:var(--hair) solid var(--sep)}
.tbl thead th,.dt thead th{padding:8px 4px;border-top:0;color:var(--label2);font-size:var(--t-c2);font-weight:500}
.tbl tbody th,.dt tbody th{color:var(--label2);font-weight:500;font-size:var(--t-foot)}
.tbl tr.nowrow th{color:var(--accent);font-weight:700}
.tbl td[data-s]{cursor:pointer;min-height:44px}
.tbl td.min{color:var(--green);font-weight:700}.tbl td.max{color:var(--red);font-weight:700}
.tbl td.now b{display:inline-block;padding:1px 8px;border-radius:10px;background:var(--accent);color:var(--onaccent)}
.dt{margin-top:16px;max-height:340px;overflow:auto;border-radius:var(--r-card)}
.dt caption{caption-side:top;padding:0 4px 8px;text-align:start;font-size:var(--t-sub);font-weight:600}
.dt th[scope="row"]{text-align:start;padding-inline-start:14px}
.sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;
  border:0}
.foot{display:flex;flex-wrap:wrap;align-items:center;gap:0 16px;font-size:var(--t-c1);color:var(--label2)}
.foot .lnk{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0;border:0;background:none;
  color:var(--accent);font:inherit;font-size:var(--t-foot);cursor:pointer}
.foot .lnk:first-of-type{margin-inline-start:auto}
.stale{display:inline-flex;align-items:center;gap:4px;font-weight:600;color:var(--orange)}
.stale .ic{width:16px;height:16px}
.status{display:flex;flex-direction:column;align-items:center;gap:6px;padding:32px 16px;text-align:center}
.status .ic{width:34px;height:34px;margin-bottom:6px;color:var(--label2)}
.status .st{font-size:var(--t-head);font-weight:600}
.status .sd{font-size:var(--t-foot);color:var(--label2)}
.btn{min-height:44px;margin-top:10px;padding:0 20px;border:0;border-radius:22px;background:var(--accent);
  color:var(--onaccent);font:inherit;font-size:var(--t-sub);font-weight:600;cursor:pointer}
.skel{border-radius:10px;background:linear-gradient(90deg,var(--fill) 25%,var(--fill2) 50%,var(--fill) 75%);
  background-size:200% 100%;animation:shimmer 1.4s linear infinite}
@keyframes rise{from{opacity:0;transform:scaleY(.6)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
@media (hover:hover) and (pointer:fine){.tbl td[data-s]:hover{background:var(--fill)}
  .foot .lnk:hover{text-decoration:underline}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important}
  .kairos.swap .sum,.kairos.swap .chart,.kairos.swap .stats,.kairos.swap .extra{animation:none}
  .enter{animation:fade .15s both!important}.skel{animation:none}.big{animation:none}}
@media (prefers-contrast:more){.kairos{--sep:var(--label2);--label2:var(--label)}.stat,.grp,.tbl table,.dt table
  {box-shadow:inset 0 0 0 1px var(--label2)}.grid{stroke-opacity:1}}
@media (forced-colors:active){.logo.custom{forced-color-adjust:none;border:1px solid CanvasText}.ax,.lbl{
  fill:CanvasText}.grid,.axis,.zero{stroke:GrayText}
  .nowline{stroke:Highlight}.nowpill{fill:Highlight}.nowtxt{fill:HighlightText}
  .bar-el{stroke:CanvasText;stroke-width:1}.mk{forced-color-adjust:none}
  .callout{border:1px solid CanvasText;background:Canvas}}
${KAIROS_CSS_CTL}
`;
