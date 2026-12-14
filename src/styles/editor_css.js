// CSS of the visual editor (KAIROS_EDITOR_CSS).

const KAIROS_EDITOR_CSS = `
:host{display:block}
*,*::before,*::after{box-sizing:border-box}
.ed{--ease:cubic-bezier(.22,1,.36,1);--t-foot:13px;--t-sub:15px;font-family:-apple-system,BlinkMacSystemFont,
  "SF Pro Text",
  system-ui,"Segoe UI",Roboto,sans-serif;color:var(--label);display:flex;flex-direction:column;gap:12px;
    padding:4px 0 8px;
  -webkit-text-size-adjust:100%}
.sec .sh{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;width:100%;
  min-height:44px;
  padding:0 16px;cursor:pointer;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--label2);
  -webkit-tap-highlight-color:transparent}
.sec .sh:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;border-radius:10px}
.sec .sh .chev{width:18px;height:18px;transition:transform .25s var(--ease)}
.sec[data-open="true"] .sh .chev{transform:rotate(90deg)}
.body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s var(--ease)}
.sec[data-open="true"] .body{grid-template-rows:1fr}
.body>.list{min-height:0;overflow:hidden;visibility:hidden;transition:visibility 0s .3s}
.sec[data-open="true"] .body>.list{visibility:visible;transition-delay:0s}
.list{background:var(--group);border-radius:12px}
.er{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:8px 16px;
  font-size:var(--t-sub);transition:opacity .2s}
.er+.er{border-top:.5px solid var(--sep)}
.er.stack{flex-direction:column;align-items:stretch;gap:8px;padding-block:10px}
.er.off{opacity:.4}
.lb{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.lb .t{line-height:1.25}
.lb .d{font-size:var(--t-foot);line-height:1.3;color:var(--label2)}
.er.bad .lb .d{color:var(--red)}
.er input,.er select{min-height:36px;padding:4px 12px;border:0;border-radius:10px;background:var(--fill);
  color:var(--label);
  font:inherit;font-size:var(--t-sub);outline:none;transition:box-shadow .15s}
.er .abtn{flex:none;min-height:36px;padding:0 16px;border:0;border-radius:18px;background:var(--accent);color:var(--onaccent);
  font:inherit;font-size:var(--t-foot);font-weight:600;cursor:pointer}
.er .abtn:disabled{opacity:.5;cursor:default}
.er .abtn[hidden]{display:none}
.er .abtn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.er input::placeholder{color:var(--label2);opacity:.8}
.er input:focus-visible,.er select:focus-visible{box-shadow:inset 0 0 0 2px var(--accent)}
.er input[aria-invalid="true"]{box-shadow:inset 0 0 0 2px var(--red)}
.er input.wide{width:100%;text-align:start}
.nf{display:flex;align-items:center;gap:8px;flex:none}
.nf input{width:96px;text-align:end;font-variant-numeric:tabular-nums}
.nf .u{flex:none;width:58px;font-size:var(--t-foot);color:var(--label2);white-space:nowrap}
.sl{position:relative;flex:none;max-width:60%}
.sl select{appearance:none;-webkit-appearance:none;width:100%;padding-inline-end:30px;text-align:start;cursor:pointer}
.sl svg{position:absolute;inset-inline-end:10px;top:50%;width:14px;height:14px;margin-top:-7px;color:var(--label2);
  pointer-events:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.er.stack .seg{width:100%}
.er:not(.stack) .seg{flex:none;min-width:150px}
.er .sw{min-height:44px;flex:none}.er .sw .swl{display:none}
.er:has(.sw) .lb{cursor:default}
.foot{padding:4px 16px 0;text-align:center;font-size:12px;color:var(--label2)}
@media (pointer:coarse){.er input,.er select{font-size:16px;min-height:44px}}
@media (prefers-reduced-motion:reduce){.body,.sec .sh .chev,.er{transition:none}}
@media (prefers-contrast:more){.er+.er{border-top-color:var(--label2)}.list{box-shadow:inset 0 0 0 1px var(--label2)}}
${KAIROS_CSS_CTL}
`;
