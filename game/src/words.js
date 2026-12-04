// words.js — the word data of RUNG BY RUNG.
//
// Two exports:
//   WORD_LIST  — every word the game accepts as a rung. A hand-picked list of
//                common four-letter English words: if a word is not here, the
//                game says so, which keeps every climb fair and checkable.
//   LADDER_SET — the climbs a run draws from. Each pair was verified by a
//                breadth-first search over WORD_LIST, so a shortest climb of
//                exactly `par` steps always exists; `trail` is one such climb,
//                and the game's hint button walks it.

// The dictionary, grouped loosely by sound so it stays easy to eyeball.
export const WORD_LIST = (
  'able acid aged also area army atom aunt auto away ' +
  'baby back bake bail bait bald ball band bank bare bark barn base bath bats bear beat bell belt bend bent best bets bike bill bird bite blew blow blue boat body boil bold bolt bomb bond bone book boot bore born boss both bowl bulk bull bump burn bush busy buys ' +
  'cafe cage cake calf call calm came camp cane cape card care carp cars cart case cash cast cats cave cell cent chap chat chef chin chip city clad clam claw clay club clue coal coat code coil coin cold colt comb come cone cook cool cope copy cord core corn cost cozy crab crew crib crop crow cube cups curb cure curl cute cuts ' +
  'dale damp dare dark darn dart dash data date dawn days dead deal dean dear debt deck deed deem deep deer desk dial dice died diet digs dime dine ding dirt dish disk dive dock does dogs doll dome done door dose dots dove down doze drag draw drew drip drop drum duck dude dues dull duly dump dune dung dusk dust duty ' +
  'each earl earn ears ease east easy eats echo edge edit eggs else emit ends epic eras errs even ever evil exam exit eyes ' +
  'face fact fade fail fair fake fall fame fans fare farm fast fate fear feat feed feel feet fell felt fern file fill film find fine fire firm fish fist fits five flag flat flaw flea fled flee flew flex flip flow foam foil fold folk fond food fool foot ford fore fork form fort foul four free frog from fuel full fund funk furs fuse fuss ' +
  'gain gala game gaps gash gate gave gaze gear gems gift girl give glad glam glow glue goal goat goes gold golf gone good gore gown grab gram gray grid grin grip grit grow grub gulf gums guns gust guts guys gyms ' +
  'hail hair half hall halo halt hand hang hard hare harm harp hash hate hats have hawk haze head heal heap hear heat heel held hell helm help herb herd here hero hers hide high hike hill hint hips hire hiss hits hive hold hole holy home hone hood hook hoop hope horn hose host hour howl huge hull hunt hurt hush huts hymn ' +
  'iced icon idea idle idly inch into iron isle item itch ' +
  'jade jail jars jazz jeep jerk jest jets jobs join joke jolt jump junk jury just jute ' +
  'keen keep kept keys kick kids kiln kind king kiss kite knee knew knit knot know ' +
  'lace lack lady laid lake lamb lame lamp land lane laps lard lark lash last late lava lawn laws lazy lead leaf leak lean leap left lend lens lent less lets liar lick lids lied lies life lift like limb lime line link lion lips list live load loaf loan lock loft logs lone long look loom loop loot lord lore lose loss lost lots loud love lows luck lull lump lung lure lush lust lute ' +
  'made maid mail main make male mall malt mane many maps mare mark mars mash mask mass mast mate math maze meal mean meat meek meet melt memo mend menu mere mesh mess mice mild mile milk mill mind mine mint mist mite mitt moan mock mode mold mole monk mood moon moor mope more moss most moth move much mule muse mush must mute myth ' +
  'nail name nape naps navy near neat neck need nest nets news next nice nick nine node none noon norm nose note noun nude numb nuts ' +
  'oaks oath oats obey odds offs oils oily okay olds omen omit once ones only onto open oral oven over owed owes owls owns ' +
  'pace pack pact page paid pail pain pair pale palm pane pang park part pass past path pats pave pawn pays peak pear peas peck peel peer pegs pelt pens pest pets pick pies pigs pile pill pine ping pink pins pipe pits pity plan play plea plot plow plug plum plus poem poet poke pole poll pond pool poor pope pore pork port pose post pots pour pout pray prey prom prop pros prow puck puff pull pulp pump punk puns pure purr push puts putt ' +
  'quit quiz ' +
  'race rack rage raid rail rain rake ramp rams rang rank rant rape rare rash rasp rate rats rave rays read real reap rear reed reef reel refs rein rend rent rest ribs rice rich ride rigs rime rind ring riot ripe rise risk road roam roar robe rock rode role roll roof rook room root rope rose ross rosy rots rout rows rubs rude rugs ruin rule rump runs runt rush rust ruts ryes ' +
  'sack safe saga sage said sail sake sale salt same sand sane sang sank sans saps sash save sawn says scan scar seal seam seat sect seed seek seem seen seep seer self sell send sent sets sewn shad sham shed shin ship shoe shop shot show shut sick side sigh sign silk sill silo silt sing sink sips sire site sits size skew skid skin skip slab slam slap sled slid slim slip slot slow slug smug snag snap snip snow snug soak soap soar sock soda sofa soft soil sold sole some song sons soon sore sort soul soup sour span spar spat spin spot spun spur stab stag star stay stem step stew stir stop stow stub stud stun stye such suck sued suit sulk sums sung sunk sure surf swab swam swap sway swim swum sync ' +
  'tabs tack tact tags tail take tale talk tall tame tank tape taps tare tarn tarp tart task taxi teal team tear teas teem teen tell tend tens tent term tern test text than that thaw them then they thin this thud thus tick tide tied tier ties tile till tilt time tine ting tint tiny tire toad toed toes tofu told toll tomb tome tone tong took tool toot tops tore torn toss tots tour town toys ' +
  'tram trap tray tree trek trim trio trip trod trot true tsar tuba tube tuck tuft tugs tule tuna tune turf turn tusk tutu twig twin type ' +
  'ugly undo unit upon urge used user uses ' +
  'vain vale vamp vans vary vase vast veal veil vein vent verb very vest veto vial vibe vice view vine vint visa void vole vote vows ' +
  'wade wage wail wait wake walk wall wand want ward ware warm warn warp wars wary wash wasp wast wave wavy ways weak weal wean wear webs weds weed week weep weld well went were west wets what when whey whim whip whir whit whoa whom wide wife wild will wilt wily wind wine wing wink wins wipe wire wiry wise wish wisp with wits woke wolf womb wood wool word wore work worm worn wrap wren ' +
  'yard yarn yawn year yell yelp yoga yoke yolk yore york your yowl yuck yule yums ' +
  'zeal zero zest zinc zing zips zone zoom zoos'
).split(' ');

// The climbs. `par` is the length of the shortest possible climb (BFS-verified
// over WORD_LIST); `trail` is one shortest climb, used by the hint button.
export const LADDER_SET = [
  { from: 'FARM', to: 'BARN', par: 3, trail: ['FARM', 'FARE', 'BARE', 'BARN'] },
  { from: 'COLD', to: 'WARM', par: 4, trail: ['COLD', 'CORD', 'CARD', 'WARD', 'WARM'] },
  { from: 'FIRE', to: 'WOOD', par: 4, trail: ['FIRE', 'FORE', 'FORD', 'WORD', 'WOOD'] },
  { from: 'SAND', to: 'DUNE', par: 4, trail: ['SAND', 'SANG', 'SUNG', 'DUNG', 'DUNE'] },
  { from: 'CAKE', to: 'MILK', par: 4, trail: ['CAKE', 'MAKE', 'MALE', 'MILE', 'MILK'] },
  { from: 'HEAD', to: 'TAIL', par: 5, trail: ['HEAD', 'HEAL', 'TEAL', 'TELL', 'TALL', 'TAIL'] },
  { from: 'SAIL', to: 'BOAT', par: 5, trail: ['SAIL', 'SOIL', 'COIL', 'COAL', 'COAT', 'BOAT'] },
  { from: 'READ', to: 'BOOK', par: 5, trail: ['READ', 'ROAD', 'ROAM', 'ROOM', 'ROOK', 'BOOK'] },
  { from: 'BOAT', to: 'SHIP', par: 5, trail: ['BOAT', 'COAT', 'CHAT', 'CHAP', 'CHIP', 'SHIP'] },
  { from: 'LOVE', to: 'HATE', par: 4, trail: ['LOVE', 'LIVE', 'HIVE', 'HAVE', 'HATE'] },
  { from: 'MOON', to: 'STAR', par: 6, trail: ['MOON', 'MOOR', 'POOR', 'POUR', 'SOUR', 'SOAR', 'STAR'] },
  { from: 'KING', to: 'PAWN', par: 7, trail: ['KING', 'SING', 'SANG', 'SAND', 'SAID', 'PAID', 'PAIN', 'PAWN'] },
];
