export const $=s=>document.getElementById(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const symbols={
 aa:'M12 3v6M3 12h6m6 0h6m-9 3v6M5 8a8 8 0 0 1 3-3m8 0a8 8 0 0 1 3 3M5 16a8 8 0 0 0 3 3m8 0a8 8 0 0 0 3-3M10 12l2-2 2 2-2 2Z',
 guard:'M12 2l4 7-4-2-4 2ZM5 10l4 7-4-2-4 2ZM19 10l4 7-4-2-4 2Z',
 line:'M4 7l3 7-3-2-3 2ZM12 7l3 7-3-2-3 2ZM20 7l3 7-3-2-3 2Z',
 wedge:'M12 1l4 8-4-2-4 2ZM6 10l4 8-4-2-4 2ZM18 10l4 8-4-2-4 2Z',
 photo:'M3 7h4l2-3h6l2 3h4v13H3ZM12 9a4 4 0 1 0 .01 8 4 4 0 0 0 0-8',quality:'M3 7l9-4 9 4-9 4ZM3 12l9 4 9-4M3 17l9 4 9-4',
 load:'M4 12h16m-8-8v16',start:'M3 12h17m-7-7 7 7-7 7',close:'M5 5l14 14M19 5 5 19',pause:'M8 5v14M16 5v14',back:'M20 12H4m7-7-7 7 7 7',next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',guide:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9 9a3 3 0 1 1 4 3l-1 1v1m0 3v.15',off:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',on:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 5q6 7 0 14',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',view:'M3 9V5h5m8 0h5v4m0 6v4h-5m-8 0H3v-4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',gun:'M3 12h6m6 0h6M12 3v6m0 6v6M12 5a7 7 0 1 0 .01 0',rocket:'M6 13Q9 4 21 3q-1 11-10 15ZM7 11l-5 1 3-4 5-1m3 10-1 5 4-3 1-5M7 17l-4 4m10-10 2-2',plane:'M3 13l7-4V4q2-5 4 0v5l7 4v2l-7-1v4l2 2v1l-4-.6-4 .6v-1l2-2v-4l-7 1Z',shield:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6',anchor:'M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5v14M7 10h10M2 15q10 12 20 0m-20 3v-4h4m12 0h4v4',search:'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 6 6',check:'M4 12l5 5L20 6',turn:'M3 12a9 9 0 1 0 2-6L3 9m0-6v6h6',edit:'M4 16 16 4l4 4L8 20H4Zm10-10 4 4'};
export const ico=n=>'<svg viewBox="0 0 24 24"><path d="'+symbols[n]+'"/></svg>';
export const pad=n=>String(n).padStart(2,'0');
export const ui=`
<header id="top"><div class="brand"><svg class="mark" viewBox="0 0 48 48"><path d="M4 6h40L24 21ZM3 13l16 12v7L3 21ZM45 13 29 25v7l16-11ZM8 29l16 10 16-10-16 17Z" fill="currentColor"/></svg><div><strong>深蓝战线</strong><small>BLUEWATER</small></div></div>
<div id="nav"><span class="lit"></span>ECHO <i></i> <b id="state">舰队整备</b></div>
<button id="meteo" title="设置昼夜和天气">05:50 · 晴海</button><div class="tools"><button id="light" aria-label="昼夜和天气设置" title="L · 切换暮金、晴昼、月夜"><svg viewBox="0 0 24 24"><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z"/></svg></button><button id="quality" title="切换电影画质 / 60 FPS 流畅模式">${ico('quality')}</button><button id="photo" title="P · 观景模式">${ico('photo')}</button><button id="guide" title="操作指南">${ico('guide')}</button><button id="sound" title="音效已开启">${ico('on')}</button><button id="full" title="全屏">${ico('full')}</button><button id="pause" hidden title="暂停">${ico('pause')}</button></div></header>
<span id="fps" hidden>FPS …</span><div id="awarded" hidden></div>
<div id="atelier" hidden><div id="hulls"><button>旗舰</button><button>护航舰</button></div><div id="paintHelp"></div><div id="paints"></div><button id="donePaint" class="gold">完成涂装　✓</button></div>
<div id="home"><div id="baseNav"><button id="daily"></button><button id="market"></button><button id="leader"></button><button id="paint">舰船涂装</button><button id="honors"></button></div>
<div id="mission"><div class="eyebrow"><i></i><span id="chapter"></span></div><h1 id="title"></h1><div id="desc"></div><button id="briefing" title="查看任务和勋章条件"></button><div id="missionnav"><button id="prev">${ico('prev')}</button><div id="dots"></div><button id="next">${ico('next')}</button><button id="fronts"><svg viewBox="0 0 24 24"><path d="M3 6L9 3l6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/></svg>战区航图</button></div></div>
<div id="viewbox"><button id="lens" title="V · 切换镜头">切换镜头</button><button id="resetcam">${ico('view')} <span>重置视角</span></button><small>拖动旋转 · 滚轮缩放</small></div>
<section id="deck"><div id="fleetline"><h2>出击编队</h2><span id="count"></span><div class="spacer"></div><button id="joint">航潜编队</button><button id="preset">${ico('turn')} 切换预设</button></div>
<div id="slots"></div></section></div>
<div id="battle" hidden><div id="wound"></div><div id="markers"></div>
<div id="task"><button id="missionInfo" title="查看任务简报"><span id="objective"></span><small id="stars"></small></button><div id="goal"></div><div id="goalTrack"><i id="goalBar"></i></div><div id="progress"></div><div id="enemyPlan" hidden></div></div>
<div id="radarBox"><canvas id="radar" aria-label="战术雷达，点选红色敌人锁定"></canvas><div id="contacts"></div></div>
<button id="ability"><kbd>R</kbd><b></b><span></span><i></i></button><div id="formation"><div id="formationTop"><small>编队指令　Q</small><span id="formationHint"></span></div><div id="orders"></div></div>
<div id="pennant" hidden><b>◆ LYRA</b><span></span></div>
<div id="signal"></div><div id="alert"></div>
<button id="battleLens" title="V · 切换编队、旗舰、护航舰、目标和破浪视角">编队</button><button id="chase" title="C · 跟随飞机和导弹">${ico("view")} 跟拍</button><div id="operations"><button id="aiOrder"><kbd>J</kbd>僚机<b></b></button><button id="launchDeck"><kbd>H</kbd>航母<b></b></button><button id="dive"><kbd>B</kbd>潜艇<b></b></button><button id="torp"><kbd>T</kbd>鱼雷<b></b></button><button id="under"><kbd>U</kbd>镜头<b></b></button></div><div id="helm"><button id="left" title="左移 A">${ico('prev')}</button><span id="maneuver">机动</span><button id="right" title="右移 D">${ico('next')}</button></div><div id="bar"><div id="status"><small>舰队耐久 <em id="burning" hidden></em></small><b id="hp"></b><div class="meter"><i id="hpfill"></i></div><span id="buff"></span></div>
<div id="skills"></div><button id="target">${ico('gun')} 切换目标</button></div></div>
<div id="toast"></div>
<div id="comms" hidden role="status"><div><svg viewBox="0 0 30 18"><path d="M2 7v4m4-8v12m4-9v6m4-11v16m4-13v10m4-8v6m4-4v2" stroke="currentColor" stroke-width="2"/></svg><b></b><small>CH 07</small></div><span></span><i></i></div>
<div id="drawer" hidden><div class="shead"><div><small id="slotlabel"></small><h2 id="libname"></h2></div><button id="close">${ico('close')}</button></div>
<div id="filter"><label>${ico('search')}<input id="query" placeholder="搜索代号、编号或舰队" autocomplete="off"></label><select id="nation"></select></div><div id="categories"></div>
<div id="matches"></div><div id="list"></div><div id="details"></div>
<div class="actions"><button id="custom">+ 自定型号</button><button id="confirm" class="gold">编入舰队 ${ico('check')}</button></div>
</div><div id="shade" hidden><div id="panel"><div class="eyebrow" id="paneltag"></div><h2 id="paneltitle"></h2><div id="body"></div><div id="options"></div></div></div>`;
