// Original miniature design sheets. Each token describes one catalog entry in order.
// Ships: architecture, beam, bow fullness, bridge position, height, outfit.
// Aircraft: planform & drivetrain, span, sweep, body, fin height, equipment.
const blueprints=new Map();
function sheet(prefix,first,last,src){
 const rows=src.trim().split(/\s+/);
 if(rows.length!==last-first+1)throw Error(prefix+first+' expected '+(last-first+1)+' got '+rows.length);
 rows.forEach((s,k)=>{
  const [,kind,digits]=s.match(/^([a-zA-Z]+)(\d{5})$/);
  const id=prefix+String(first+k+1).padStart(3,'0');
  const [a,b,c,d,e]=Array.from(digits,Number);
  blueprints.set(id,{id,kind,a,b,c,d,e,code:s});
 })
}
const ship=(...a)=>sheet('S',...a),plane=(...a)=>sheet('A',...a);
ship(0,21,`
cat67564 ski56475 ski45387 ford77653
nuc76486 nuc76575 nuc76374 nuc76473 nuc77568 nuc75475 nuc76477 nuc75586 nuc75487 nuc76576
twin89864 twin88875 cat43287 ski56365 ski45478 ski35553 ski24242 ski67498`);
ship(22,41,`
panel76573 panel55464 panel54355 grid43475 grid52385 grid44264 pole33373 slava54597
panel76475 panel75574 panel77564 panel76567 panel77466 panel76476 panel75578
aegis67566 axe84225 aegis66576 aegis65387 axe85336`);
ship(42,69,`
aegis78687 aegis77578 aegis66587 panel56553 panel55465 grid45474 grid54465 pole34384 pole33273
globe66584 globe65595 globe67586 aegis78578 aegis78668 grid54365 pole43474
panel67565 panel66576 grid54586 slava33486 grid46497 grid47586 slava53488
globe55586 pole34385 aegis56476 globe56576 globe56487`);
ship(70,78,'tower55498 tower55487 tower56489 tower54496 battle87699 slava53497 battle87598 battle88688 slava54596');
ship(79,104,`
panel67567 grid54475 grid54464 pole33473 pole32362 panel67574 pole23395 grid45486 panel77574 panel76474
panel66554 wedge55332 pole34452 wedge66454 panel66465 panel67553 pole44475 panel66545 panel65476 grid53487 grid54574 grid33386
panel87675 panel76586 grid54476 pole44487`);
ship(105,131,`
aegis66575 pole24374 panel67675 wedge66443 pole34266 grid54455 grid54566 panel65465 pole33264 grid45587 panel78665 grid55488
panel66585 grid55576 grid54486 pole43485 pole34484 panel65586 grid54585 aegis56485 panel77585 panel88675 grid55475 pole24386 grid45475 pole44365 grid55477`);
ship(132,155,`
pole34474 wedge56454 grid45477 pole33486 wedge67555 grid55565 pole34373 wedge56563 panel65555 wedge57564 pole43465 panel56574
panel66665 pole34275 panel55454 panel56565 grid44473 pole34375 grid53585 grid45496 grid44484 grid54584 grid45576 grid44585`);
ship(156,177,`
grid55443 catamaran87322 pole34364 trimaran98732 wedge77443 pole54485 panel67575 panel67576 grid66554 wedge55434 grid54575 slava44476 grid57564
panel67564 wedge57321 pole35453 pole34353 panel77676 grid55465 pole33375 grid66575 pole43464`);
ship(178,197,`pole34463 wedge65432 pole44354 catamaran98332 panel65565 slava34376 grid55456 panel66564 panel76575 grid65554 panel66555 pole33374 pole34465 pole34456 grid55464 slava44465 pole34476 grid45453 pole43455 pole43456`);
ship(198,229,`
flat78676 dock67564 twin89775 land56564 flat88777 flat88686 dock78676 dock77465 dock76464 flat77665 flat76563 flat77664 flat66565 flat67556
twin77676 flat56454 ski77575 dock66465 ski78565 dock67565 flat78665 dock67555 dock66554 dock78644 ski77565 flat67564 dock66565 dock67575 dock56553 land66476 land56475 land55476`);
ship(230,255,`
sub56565 silo67476 sub75455 sub64466 sub55474 sub44375 sub87563 pump66465 sub77554 sub45364 silo67585 silo67576 pump77575 sub76576 silo88687 sub76587 cruise98696 sub75476 sub77553 sub88564 silo87595 pump87575 silo76585 sub54465 xfin65565 silo77576`);
ship(256,285,`
sub54364 sub66553 silo77585 sub67554 sub87574 sub55465 xfin88675 xfin87576 sub76565 xfin87565 xfin77564 sub65554 sub54353 sub87566 sub67564 sub66555 xfin76555 xfin76565 sub76585 xfin76576 xfin87574 xfin75475 sub76564 sub76575 sub77586 sub66564 sub65553 sub55463 sub44354 sub55464`);
plane(0,16,`stealth65565 naval65476 dragon38555 flank56582 delta48365 naval65464 stealth54554 dragon48667 flank56474 flank56575 delta47474 delta57363 dart19373 dart28352 light45473 dart39564 trainer66566`);
plane(17,37,`lightning75566 hornet65555 raptor66667 lift45756 lightning45655 hornet65656 hornet54564 hornet54665 eagle66676 eagle65574 eagle65675 falcon45584 falcon45685 falcon46586 cat87566 tiger24354 phantom47576 falcon46575 falcon46577 tiger24455 trainer66554`);
plane(38,56,`felon66643 naval66476 fulcrum55575 flank57585 canFlank56676 canFlank56577 flank56675 canFlank56678 flank55483 flank55586 flank55587 fulcrum55566 fox38785 fulcrum54575 fulcrum54576 fulcrum54665 swing48574 dart29354 trainer67566`);
plane(57,79,`rafale57565 rafale56464 rafale57576 mirage58474 mirage58363 light45474 mirage49364 typhoon58476 typhoon58575 typhoon58475 typhoon58465 delta57475 delta56465 delta56576 delta57577 falcon56575 falcon56676 eagle65575 eagle65676 mirage59465 mirage59566 canFlank56677 mirage58575`);
plane(80,104,`stealth55565 falcon45474 trainer56556 eagle66677 trainer55565 light46585 light46676 dart28464 delta48476 trainer66565 trainer65453 trainer67567 trainer66576 stealth66575 trainer55566 twinTiger34364 tiger34465 cat76577 lightning45767 falcon46787 eagle66778 hornet54565 hornet65666 eagle66678 eagle66787`);
plane(105,135,`
attack47585 flank56688 naval66688 attack35454 eagle66687 hog92647 harrier64554 fourProp75685 prop81565 prop71455 hornet65688 flank56874 frog72576 swing58585 fox38778 swing48476 frog72677 swing68675 swing67686 attack46575 mirage58576 light46465 light56554 prop81576 prop81465 trainer65465 trainer65565 trainer66575 mirage48374 attack46577 trainer66564`);
plane(136,147,'badger66575 badger65576 badger67588 badger65564 saw98566 lancer68575 eight96587 spirit87455 lancer79686 bear87587 swing77576 lancer78575');
plane(148,174,`
hawkeye83564 discProp94686 discJet85696 beamProp83575 fourProp83577 fourProp84586 fourProp84588 fourProp83566 fourProp83475 hawkeye84576 twinJet75565 discJet85585 hawkeye83565 beamJet76585 fourProp84575 fourProp84687 quad85586 high97486 quad86585 rearJet55475 quad85577 discJet86687 bear87678 fourProp84587 twinJet76566 fourProp84578 boatProp85475`);
plane(175,197,`
quad86565 discTwin86686 fourProp83576 fourProp83687 twoProp83565 triJet55466 rearJet55465 barJet66575 beamTwin73565 beamTwin83575 rearJet66586 rearJet65575 barJet65576 rearJet65577 twoProp73465 twinJet75576 discJet86676 barJet66576 twoProp83576 twoProp73565 twoProp74566 twoProp82465 fourProp84678`);
plane(198,224,`
sea56565 heavy77686 heavy77787 fenestron45454 gun35465 gun34454 heavy78676 sea55464 fenestron45465 scout34344 sea56566 sea55565 longbow44576 gun34465 utility55454 sea55554 sea55576 heavy88787 tandem78776 tandem78887 scout44354 scout44465 tilt75575 tilt76676 sea56576 fenestron45564 longbow44587`);
plane(225,249,`
coaxGun46576 coax66665 coax66576 coax66676 coax66787 gun45575 hind56676 hind56687 heavy67675 heavy67786 giant99888 coaxGun45565 coax45554 sea66676 utility66665 gun35476 heavy67676 fenestron56565 fenestron45565 fenestron45466 heavy66565 heavy66576 fenestron56564 utility65565 scout34453`);
plane(250,273,`
heavy77786 sea45565 sea45464 heavy76676 heavy77776 heavy77675 sea46576 utility56565 utility55554 gun34464 gun45576 sea56577 sea56687 gun35455 utility55564 utility56566 gun35466 gun45566 utility56676 sea56677 gun45465 gun35475 utility56575 gun44465`);
plane(274,298,`
pusher75565 saw65554 joined97676 needle29364 pusher84555 pusher94566 pusher74454 boom78566 uav67565 boom87587 pusher95576 pusher85565 global97675 global97676 uav67566 pusher84565 spirit76554 scout55554 boom67554 uav58576 boom74555 boom85554 boom86565 twinUav96686 pusher85575`);
plane(299,315,`
spirit77565 uav58565 twinUav87576 boom97566 pusher95565 pusher84454 boom75564 boom86575 pusher85566 tractor74453 tractor74564 boom75565 saw86565 pusher85576 pusher95587 boom86576 uav58564`);
plane(316,337,`
cargo86787 tanker86788 fourProp84676 fourProp83575 twoProp73554 badger66587 twoProp72454 greyhound83575 twinJet76686 cargo87798 cargo85697 fourProp84686 quad85575 fourProp84688 fourProp83585 twinJet75564 rearJet65565 twoProp73454 fourProp83587 fourProp84677 fourProp84689 cargo86687`);
plane(338,360,`
tanker86688 cargo86798 twoProp73575 fourProp83586 overhead75686 twoProp83586 twinJet75575 fourProp94797 twinJet87686 twoProp83676 twoProp83575 twoProp73576 twinJet76687 twoProp84576 twinJet76675 twoProp73566 twinJet76787 boatFour94696 twoProp73555 twoProp83587 twoProp74576 fourProp94798 twinJet76688`);
export function design(v){
 const p=blueprints.get(v.id);
 if(p)return p;
 let kind=({cv:'cat',lp:'flat',ss:'sub',jet:'stealth',strike:'attack',support:'cargo',patrol:'discJet',heli:'sea',drone:'uav',bomber:'lancer'})[v.role]||(v.isShip?'grid':'stealth');
 return {kind,a:v.seed%9,b:5,c:5,d:5,e:v.seed%8,code:kind,id:v.name};
}
