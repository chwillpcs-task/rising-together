'use strict';
/*
  Rising Together — story catalogue.
  Every story is a test story: fictional, present tense, one neighbour per
  place, full plain sentences. Nothing here is a commitment, a partnership,
  or an offer. The five core stories are the five places on the test map;
  the extra stories are the wider library from the same streets.
  Art direction for every story: Japanese anime + modern gaming, Shenmue
  warmth only — weathered cedar, muted sage, slate-blue twilight, warm
  tungsten lantern light, golden-hour light.
  Hero art: all five core stories now have art (2026-12-04).
  Fence trade — img/poc9-test-fence.webp; Miki's lost ball —
  img/poc9-test-field.webp; Rin's jacket —
  img/poc9-test-main-on-street.webp; Mrs. Umi's wall —
  img/poc9-test-cafe-wall.webp; the ridge —
  img/poc9-test-ridge.webp. Extra stories stay hero null — no art
  was made for them, and no filename is invented for art that was
  never made. A null hero means "no art yet", never a missing file.
  First story, 2026-12-04: Chofu, not Rin — a visual
  transformation from Kanto Mura, in four screens, in
  js/first.js: the fence image (Kanto Mura, 1971, wide, then
  close on the fence) and the field image (Chofu today, wide,
  then close on the chalk lines and the ball). The catalogue
  itself is unchanged: five core stories, sixteen extra, one
  neighbour per place.
  Honest check on the four new heroes, read one by one: anime /
  modern-gaming, Shenmue warmth only, no disc, no rays, no beams,
  no radial fan. Fence trade: main signs 肉まん and パン屋 correct;
  small background signs hold some garbled characters — not claimed
  correct. Café wall: main signs 喫茶, 営業中, ドブ板, 本日の定食
  ¥900 correct; small handwritten meal slips are small and
  illegible — not claimed correct. Field and ridge: no text in the
  image, so no garbled text is possible there. The moment view
  shows the story's hero at the top of its moment, with an alt
  naming the story place; a null hero shows nothing.
*/
(function (root, factory) {
  var RTstories = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = RTstories;
  root.RTstories = RTstories;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  var MOODS = ['warm-nostalgic', 'arcade-excitement', 'exploratory-diorama', 'playful-chat', 'steady-handoff', 'quiet-focus'];
  var FORMATS = ['pure-chat-story', 'arcade-burst', 'ambient-walk', 'spatial-atlas', 'two-player-bridge', 'ledger-proof'];

  var CORE = [
    {
      id: 'fence-trade',
      shape: 'shape-a',
      place: 'Kanto Mura, Chofu — 1971',
      placeJa: '関東村',
      neighbour: 'The baker',
      title: 'The fence trade',
      mood: 'warm-nostalgic',
      format: 'ambient-walk',
      hero: 'img/poc9-test-fence.webp',
      story: 'Snow is falling on the fence between the base houses and the shopping street in Chofu. A baker on the Japanese side holds out a box of warm nikuman, steamed buns, and a parent from the base houses holds out a crate of winter oranges. They trade across the fence before the last train leaves, and the same cold road is lit on both sides.',
      purpose: 'Two families share food on the same cold street, before anyone called it an alliance.'
    },
    {
      id: 'miki-lost-ball',
      shape: 'shape-b',
      place: 'Chofu today',
      placeJa: '調布',
      neighbour: 'Miki',
      title: "Miki's lost ball",
      mood: 'exploratory-diorama',
      format: 'spatial-atlas',
      hero: 'img/poc9-test-field.webp',
      story: "Miki stands on the open field where the old gridiron used to be, and her ball has rolled away across the grass. She asks for a hand to find it, and together you trace the faint chalk line of the old field under the new stadium. The fences and the base houses are gone, and the park is open to everyone.",
      purpose: 'Some things stay after a place changes — a ball, a chalk line, and neighbours who remember.'
    },
    {
      id: 'rin-jacket',
      shape: 'shape-c',
      place: 'Dobuita Street, Yokosuka',
      placeJa: 'ドブ板通り',
      neighbour: "Rin, tailor's apprentice",
      title: 'The jacket that fits nobody',
      mood: 'playful-chat',
      format: 'pure-chat-story',
      hero: 'img/poc9-test-main-on-street.webp',
      story: "Rin is a tailor's apprentice on Dobuita Street in Yokosuka, and a custom jacket has sat unclaimed for years because the sizing notes mix American inches and Japanese centimeters. She asks for a hand to measure it and fit it, and when the jacket hangs lit in her front window, the whole street glows a little brighter.",
      purpose: 'Two ways of measuring the same cloth, and a street that welcomes people in both.'
    },
    {
      id: 'umi-wall',
      shape: 'shape-d',
      place: 'Dobuita Street café, Yokosuka',
      placeJa: 'ドブ板通り',
      neighbour: "Mrs. Umi, café owner",
      title: "Mrs. Umi's wall of promises",
      mood: 'steady-handoff',
      format: 'ledger-proof',
      hero: 'img/poc9-test-cafe-wall.webp',
      story: "Mrs. Umi keeps a wall of handwritten meal slips in her café on Dobuita Street, lunch tabs from American sailors and local dockworkers that neither side can read alone. She asks for a hand to match three slips and carry them back to her counter, and as the wall shrinks, the café grows livelier and a bilingual daily board appears outside.",
      purpose: 'A debt that is really a promise — a meal shared, and a wall that gets smaller every time neighbours read it together.'
    },
    {
      id: 'ishinomaki-ridge',
      shape: 'shape-e',
      place: 'Ishinomaki',
      placeJa: '石巻',
      neighbour: 'The ridge steward',
      title: 'The ridge that gave its soil',
      mood: 'quiet-focus',
      format: 'spatial-atlas',
      hero: 'img/poc9-test-ridge.webp',
      story: 'The steward walks the high ground above the coast in Ishinomaki, where earth was cut from the ridge to raise the shoreline after the earthquake and the wave in 2011. She asks for a hand to place three wayfinding markers along the ridge — the path to safety, the water and power point, and the shared pavilion — and as each marker locks in, the bare gravel lights up with shade, paths, and places to meet.',
      purpose: 'Land that already gave its soil to rebuild the coast, and neighbours who turn the high ground into a place to meet before any alarm sounds.'
    }
  ];

  var EXTRA = [
    {
      id: 'haru-cats',
      place: 'Dobuita Street, Yokosuka',
      placeJa: 'ドブ板通り',
      neighbour: 'Haru, street chronicler',
      title: "Haru's three painted cats",
      mood: 'playful-chat',
      format: 'ambient-walk',
      hero: null,
      story: 'Haru paints cats on the walls along the slope steps of Dobuita Street, one near the jazz corner, one near the denim shop, and one near the burger stand. The paint has faded, and she asks for a hand to find all three cats and bring their colour back, so the cats can sit out in the open and guide new visitors up the street.',
      purpose: 'Small marks that help strangers find their way.'
    },
    {
      id: 'christmas-spirits',
      place: 'Tokyo',
      placeJa: '東京',
      neighbour: 'Three spirits',
      title: 'Three spirits on a winter night',
      mood: 'warm-nostalgic',
      format: 'pure-chat-story',
      hero: null,
      story: 'On a cold winter night in Tokyo, three spirits walk a visitor past the lights of 1971, past the neighbours who are invisible tonight, and past an imagined winter in 2030 when the street has gone quiet. Each spirit leaves one short task and one plain message, and the walk ends where it started — with a choice about who to meet tomorrow.',
      purpose: 'Looking back, looking around, and looking ahead, all on one walk.'
    },
    {
      id: 'christmas-morning',
      place: 'Tokyo',
      placeJa: '東京',
      neighbour: 'The neighbours of one street',
      title: 'Christmas morning, together',
      mood: 'warm-nostalgic',
      format: 'pure-chat-story',
      hero: null,
      story: 'The visitor wakes on Christmas morning to a bright street where American families and Japanese neighbours gather under warm lanterns, sharing food and music. The shutters are open, the signs glow in two languages, and every greeting adds one more mark to the shared ledger.',
      purpose: 'Choosing connection over waiting, while there is still time.'
    },
    {
      id: 'winter-2030',
      place: 'An imagined winter, 2030',
      placeJa: '',
      neighbour: 'The shopkeepers who stayed',
      title: 'Winter 2030 — light three lanterns',
      mood: 'quiet-focus',
      format: 'pure-chat-story',
      hero: null,
      story: 'This is an imagined what-if, not a prediction: in the winter of 2030, the American families have gone, half the shutters are down, and a storm warning flashes with no joint relief team on the radio. The visitor walks the dark block with the shopkeepers who stayed, and lights three community lanterns, one at a time, so the street is not left in the dark.',
      purpose: 'What a street feels like when neighbours are taken for granted — and what it takes to keep the lights on.'
    },
    {
      id: 'arena-legend',
      place: 'An arena in the United States',
      placeJa: '',
      neighbour: 'The players, unnamed',
      title: 'They played like never before',
      mood: 'arcade-excitement',
      format: 'arcade-burst',
      hero: null,
      story: 'Did you hear about those players after the great wave? They gave a gift for every point they scored that weekend, and then they played like never before — half-court heaves, back-to-back dunks, zero misses. Nobody remembers the exact tally, only that the rims are still smoking and the gifts crossed the ocean to the coast.',
      purpose: 'A legend passed from friend to friend, and the number is left to your imagination.'
    },
    {
      id: 'silicon-bridge',
      place: 'Dallas to Kumamoto',
      placeJa: '',
      neighbour: 'Two engineers, one wafer',
      title: 'The silicon bridge',
      mood: 'steady-handoff',
      format: 'two-player-bridge',
      hero: null,
      story: 'Every server and robot needs two things: Japanese precision materials and Texas-designed power chips, built by engineers trading notes across the Pacific. A visiting Texas engineer and a Japanese process specialist stand together in a lab at dusk, calibrating one wafer, and when the numbers match, the line between Dallas and Kumamoto lights up on the map.',
      purpose: 'Two shores building one thing, each bringing what the other does not have.'
    },
    {
      id: 'logistics-corridor',
      place: 'A staging hub, before the storm',
      placeJa: '',
      neighbour: 'The local coordinator',
      title: 'The unseen lifeline',
      mood: 'steady-handoff',
      format: 'two-player-bridge',
      hero: null,
      story: 'When roads crack and ports close, what keeps a town alive is already sitting five minutes away, staged by neighbours before the storm. A local coordinator and an American supply specialist check three pallets together — clean water, battery packs, and cold medicine — and as each bay locks in, the map lights up from the hub to every evacuation point.',
      purpose: 'Quiet preparation, and how neighbours save hours before the first alarm.'
    },
    {
      id: 'hawaii-host',
      place: 'Oahu, Hawaii',
      placeJa: '',
      neighbour: 'The host on the shore',
      title: 'Welcome to Oahu',
      mood: 'warm-nostalgic',
      format: 'two-player-bridge',
      hero: null,
      story: 'A visiting Japanese neighbour walks from the shoreline to a community pavilion in Oahu, matching bilingual trail signs with an American host and sharing a plate lunch. The island welcomes its guest the way it welcomes everyone — with food, water, and a place to sit.',
      purpose: 'Hosting, not visiting — the welcome runs both ways across the Pacific.'
    },
    {
      id: 'dc-blossom',
      place: 'Washington, D.C.',
      placeJa: '',
      neighbour: 'The host at the Tidal Basin',
      title: 'The cherry blossom walk',
      mood: 'warm-nostalgic',
      format: 'ambient-walk',
      hero: null,
      story: 'A Japanese guest walks the Tidal Basin in Washington with an American host, from the old stone lantern given in 1912 to a small neighbourhood diner. They plant one blossom marker along the way, and the walk ends at a table, not a monument.',
      purpose: 'A gift of trees that outlasted every storm, and a conversation that outlasts a tour.'
    },
    {
      id: 'plano-family',
      place: 'Plano, Texas',
      placeJa: '',
      neighbour: 'A family from Aichi',
      title: 'A first week in Plano',
      mood: 'steady-handoff',
      format: 'two-player-bridge',
      hero: null,
      story: 'A family newly arrived from Aichi Prefecture stands in a golden courtyard in Plano, Texas, with a local colleague, matching three things for their first week — the school bus stop, the grocery, and the youth league. When the third one clicks into place, Texas starts to feel like home.',
      purpose: 'The first week in a new town, and the neighbours who make it shorter.'
    },
    {
      id: 'yawata-uma',
      place: 'Hachinohe',
      placeJa: '八戸',
      neighbour: 'The woodcraft artisan',
      title: 'Paint the wooden horse',
      mood: 'exploratory-diorama',
      format: 'ambient-walk',
      hero: null,
      story: 'At dusk on a festival street in Hachinohe, a local woodcraft artisan sits beside a family from Misawa and paints chrysanthemum and pine patterns onto a small wooden horse. The horse has meant good harvest, safe travel, and family celebration for centuries, and tonight it carries two hands at once.',
      purpose: 'An old craft that only stays alive when new hands pick it up.'
    },
    {
      id: 'matsuri-mascot',
      place: 'A festival lane in Japan',
      placeJa: '',
      neighbour: 'The town mascot',
      title: 'The festival lane',
      mood: 'arcade-excitement',
      format: 'arcade-burst',
      hero: null,
      story: 'A visitor steps into a fitted kimono, walks a lantern-lit festival lane with Japanese neighbours, and trades a high-five with the town mascot on the festival stage. The drums, the stalls, and the laughter do the talking, and the evening ends with a sticker in the chat.',
      purpose: 'Breaking the ice the easy way — dress up, walk together, and laugh.'
    },
    {
      id: 'maihama-leadup',
      place: 'Maihama',
      placeJa: '舞浜',
      neighbour: 'The host neighbour',
      title: 'The bayfront walk to June 19',
      mood: 'warm-nostalgic',
      format: 'ambient-walk',
      hero: null,
      story: 'At golden hour on the bayfront promenade outside Maihama Station, an American family and a Japanese host neighbour walk the monorail loop and plan three simple steps for an informal guest meetup on June 19 — meet at the south exit clock, ride the loop, share a table. It is a guest-led social meetup, never hosted or sponsored by the park, and joining is a show of hands, not a promise.',
      purpose: 'Freedom, family, and neighbours meeting on open ground, with no one in charge but the guests themselves.'
    },
    {
      id: 'fussa-route16',
      place: 'Fussa, Route 16',
      placeJa: '福生',
      neighbour: 'The shopkeeper in the doorway',
      title: 'Route 16, Fussa',
      mood: 'exploratory-diorama',
      format: 'ambient-walk',
      hero: null,
      story: 'A visitor steps off the base housing in Fussa and onto Route 16, where American diners and Japanese vintage shops share one long street. A shopkeeper waves from a doorway, and the walk becomes a slow look at every sign in two languages.',
      purpose: 'The street where two everyday lives already overlap.'
    },
    {
      id: 'obihiro-softserve',
      place: 'Obihiro',
      placeJa: '帯広',
      neighbour: 'The fifth shopkeeper',
      title: 'Five shops before closing',
      mood: 'arcade-excitement',
      format: 'arcade-burst',
      hero: null,
      story: 'A visitor races the clock across the dairy farms of Tokachi, from one soft-serve shop to the next, collecting five stamps before closing time. The last shop is the sweetest, and the card is full.',
      purpose: 'A small sweet race, and the farms that make it possible.'
    },
    {
      id: 'tachikawa-watch',
      place: 'Tachikawa',
      placeJa: '立川',
      neighbour: 'The elder in the garden',
      title: 'The flightline watch',
      mood: 'quiet-focus',
      format: 'ambient-walk',
      hero: null,
      story: 'Neighbours tend their gardens just beyond the old perimeter in Tachikawa while transport aircraft lift off over western Tokyo. An elder points to where the runway used to end, and the garden, not the fence, is what stayed.',
      purpose: 'What remains when a base closes — gardens, neighbours, and a shared sky.'
    }
  ];

  function byId(id) {
    var all = CORE.concat(EXTRA);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function byShape(shape) {
    for (var i = 0; i < CORE.length; i++) if (CORE[i].shape === shape) return CORE[i];
    return null;
  }
  function shapeTitle(shape) {
    var s = byShape(shape);
    return s ? s.title : null;
  }
  function heroFor(shape) {
    var s = byShape(shape);
    return s ? s.hero : null;
  }
  // Alt text for a moment hero: the story title and its place, so
  // the image names the place it shows. Null when the shape has no
  // story or no hero — the moment view then shows nothing.
  function heroAltFor(shape) {
    var s = byShape(shape);
    if (!s || !s.hero) { return null; }
    return s.title + ' — ' + s.place;
  }
  function validate() {
    var problems = [];
    var all = CORE.concat(EXTRA);
    var seen = {};
    all.forEach(function (s) {
      if (!s.id || !s.title || !s.story || !s.purpose || !s.place || !s.neighbour) problems.push('missing field: ' + (s.id || '?'));
      if (s.story && s.story.length < 80) problems.push('story too short: ' + s.id);
      if (s.purpose && s.purpose.length < 20) problems.push('purpose too short: ' + s.id);
      if (MOODS.indexOf(s.mood) < 0) problems.push('unknown mood: ' + s.id);
      if (FORMATS.indexOf(s.format) < 0) problems.push('unknown format: ' + s.id);
      if (seen[s.id]) problems.push('duplicate id: ' + s.id);
      seen[s.id] = true;
    });
    CORE.forEach(function (s) {
      if (!s.shape) problems.push('core story without a place: ' + s.id);
      if (s.hero && (typeof s.hero !== 'string' || s.hero.indexOf('img/') !== 0)) problems.push('core story hero is not an img/ file: ' + s.id);
    });
    return problems;
  }
  return {
    core: function () { return CORE.slice(); },
    extra: function () { return EXTRA.slice(); },
    all: function () { return CORE.concat(EXTRA); },
    byId: byId,
    byShape: byShape,
    shapeTitle: shapeTitle,
    heroFor: heroFor,
    heroAltFor: heroAltFor,
    moods: function () { return MOODS.slice(); },
    formats: function () { return FORMATS.slice(); },
    count: function () { return { core: CORE.length, extra: EXTRA.length, total: CORE.length + EXTRA.length }; },
    validate: validate
  };
});
