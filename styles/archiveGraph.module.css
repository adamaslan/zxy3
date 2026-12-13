.section { min-width: 0; font-family: "Times New Roman", Times, serif; }
.section h2 { margin: 0 0 .1rem; }
.help { margin: .15rem 0 .75rem; color: #585254; }
.controls, .pagination, .legend { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem 1rem; }
.controls { margin-bottom: .7rem; justify-content: space-between; }
.controls label { display: flex; align-items: center; flex-wrap: wrap; gap: .35rem; max-width: 100%; }
.controls select, .section button { min-height: 44px; max-width: 100%; background: #fff; color: #251f21; border: 1px solid #8b8181; border-radius: 5px; padding: .25rem .55rem; font: inherit; }
.controls select { width: min(20rem, 100%); text-overflow: ellipsis; }
.section button { cursor: pointer; }
.section button:disabled { opacity: .45; cursor: default; }
.diagram { display: block; width: 100%; height: 460px; background: #fcfbfa; border: 1px solid #eae6e4; border-radius: 10px; }
.diagram[data-view="overview"] { height: 560px; }
.diagram[data-view="overview"] .label { font-size: 12.5px; }
.edge { stroke: #c7bfb9; stroke-width: 1.5; transition: stroke .25s ease, stroke-width .25s ease; }
.edge[data-highlight="true"] { stroke: #b62428; stroke-width: 2.5; }
.node { outline: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; --node-color: #585254; }
.node[data-kind="exhibition"] { --node-color: #c9151c; }
.dot { fill: var(--node-color); stroke: #fcfbfa; stroke-width: 1; transition: transform .25s ease; }
.halo { fill: none; opacity: 0; stroke: var(--node-color); stroke-width: 1.5; transition: opacity .25s ease; }
.node[data-active="true"] .halo, .node:focus-visible .halo { opacity: 1; }
.node[data-active="true"] .dot { transform: scale(1.25); }
.labelScale { transition: transform .25s cubic-bezier(.2,.65,.3,1); }
.above { transform-origin: 0 0; }
.below { transform-origin: 0 0; }
.node[data-active="true"] .labelScale { transform: scale(1.28); }
.label { fill: #251f21; font-size: 16px; paint-order: stroke; stroke: #fcfbfa; stroke-width: 3px; stroke-linejoin: round; }
.node[data-kind="exhibition"] .label { font-weight: 700; }
.legend { margin-top: .45rem; color: #585254; font-size: .9rem; }
.legend span::before { display: inline-block; content: ""; width: .55em; height: .55em; border-radius: 50%; margin-right: .35em; background: #585254; vertical-align: .1em; }
.legend .exhibition::before { background: #c9151c; }
.pagination { margin-top: .8rem; }
.graphArea { position: relative; }
.details { position: absolute; z-index: 2; bottom: .6rem; right: .6rem; width: min(26rem, calc(100% - 1.2rem)); max-height: 58%; overflow: auto; padding: .8rem 3.2rem .8rem .9rem; background: #fff; border: 1px solid #d4c8c2; border-radius: 8px; box-shadow: 0 6px 24px #251f2129; }
.details p { margin: .25rem 0 .5rem; }
.details ul { margin: .2rem 0 .5rem; padding-left: 1.1rem; }
.details .close { position: absolute; right: .3rem; top: .25rem; width: 44px; border: 0; font-size: 1.25rem; }
@media (max-width: 720px) { .diagram { height: 560px; } .diagram[data-view="overview"] { height: 680px; } .label { font-size: 13px; } .diagram[data-view="overview"] .label { font-size: 10.5px; } }
@media (prefers-reduced-motion: reduce) { .motion { display: none; } .edge, .dot, .halo, .labelScale { transition: none; } }
