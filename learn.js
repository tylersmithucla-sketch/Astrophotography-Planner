// What a target is, what its colours mean and what to look for. Shown on the About tab of a target's page.
// Exposes window.Learn = { get, ids, world }. Figures are round. Star types, temperatures, ages and wind speeds were checked against
// published sources in December 2026; where sources disagree the text gives the range or leaves the figure out.
(() => {
const RED = '#e0483e', TEAL = '#3fbfae', BLUE = '#84abff', GOLD = '#f2d08a', ORANGE = '#f2a45f', PINK = '#f0829a', DARK = '#39405a';
const HA = [RED, 'Red', 'hydrogen at about 10,000 K, 656 nm'], OX = [TEAL, 'Teal', 'oxygen stripped of two electrons, 501 nm. It marks the hottest gas'], DUST = [DARK, 'Dark', 'dust in front, blocking the light behind it'];
const T = {
  G: { how: 'The glow is the light of billions of stars added together. Spiral arms are waves of crowding: gas is squeezed as it drifts through one, and new stars form there. The outer stars orbit too fast for the matter we can see, which is the main evidence for dark matter.',
    go: 'The glow is billions of stars added together. Spiral arms are waves of crowding that squeeze gas into new stars. The outer stars orbit too fast for the matter we can see, the main evidence for dark matter.',
    col: [[GOLD, 'Yellow', 'older, cooler stars, about 4,000–5,000 K'], [BLUE, 'Blue', 'young, hot stars, over 10,000 K. They burn out within a few hundred million years'], [PINK, 'Pink knots', 'hydrogen clouds forming stars, 656 nm'], DUST] },
  EN: { how: 'Hot young stars, often over 30,000 K, pour out ultraviolet light that knocks electrons off hydrogen atoms. As electrons rejoin and step down from the third energy level to the second, each gives off red light at 656 nm. The gas is near 10,000 K, yet thinner than almost any vacuum made on Earth.',
    go: 'Ultraviolet light knocks electrons off hydrogen atoms. As they rejoin and step down from the third energy level to the second, each gives off red light at 656 nm. The gas is near 10,000 K, yet thinner than almost any vacuum made on Earth.',
    col: [HA, OX, DUST] },
  SNR: { how: 'A star exploded here. Its blast wave still races outward, heating the thin gas it hits to millions of degrees. As that gas cools it glows in threads, and it seeds space with heavy elements such as oxygen and iron.',
    go: 'The blast heats the thin gas it hits to millions of degrees. As that gas cools it glows in threads, and it seeds space with heavy elements such as oxygen and iron.',
    col: [HA, OX] },
  PN: { how: 'A star like the Sun ran out of fuel and shed its outer layers. The bare core left behind, often around 100,000 K, lights the gas with ultraviolet. It lasts only about 20,000 years. The Sun should end in a similar way in about 7 billion years.',
    go: 'A star like the Sun ran out of fuel and shed its outer layers, and ultraviolet from the core now lights them. It lasts only about 20,000 years. The Sun should end in a similar way in about 7 billion years.',
    col: [[TEAL, 'Teal', 'oxygen stripped of two electrons, 501 nm, close to the hot core'], [RED, 'Red', 'hydrogen and nitrogen, 656–658 nm, in the cooler outer gas']] },
  RN: { how: 'This cloud makes no light of its own. Its dust grains scatter light from nearby stars, and grains this small scatter blue better than red. That is the same reason cigarette smoke looks blue. The stars are not hot enough to make the gas itself glow strongly.',
    col: [[BLUE, 'Blue', 'starlight scattered by fine dust'], [ORANGE, 'Yellow-orange', 'dust lit by a cooler star'], DUST] },
  OC: { how: 'These stars formed together from one cloud, so they share an age and a distance. Heavy stars burn hot and die first. The brightest blue star still shining therefore tells astronomers how old the cluster is. Over a few hundred million years most clusters drift apart.',
    go: 'Its stars formed together from one cloud. Heavy stars burn hot and die first, so the brightest blue star still shining gives the age. Over a few hundred million years most clusters drift apart.',
    col: [[BLUE, 'Blue-white', 'hot stars, over 10,000 K'], [ORANGE, 'Orange', 'giants near 4,000 K, heavier stars that have already aged']] },
  GC: { how: 'Hundreds of thousands of stars are held in a ball by their own gravity. Most are 11 to 13 billion years old, nearly as old as the universe. They contain few heavy elements, because not many stars had yet lived and died to make them.',
    col: [[ORANGE, 'Yellow-orange', 'red giants, about 4,500 K'], [BLUE, 'Blue', 'older stars now burning helium, about 10,000 K']] },
  DS: { how: 'A star’s colour is its temperature. Hotter surfaces shine bluer and cooler ones redder. When two stars orbit each other, the size and speed of the orbit give their mass, which is how astronomers weigh stars.',
    col: [[BLUE, 'Blue-white', 'a surface over 10,000 K'], [GOLD, 'Yellow', 'about 5,500 K, like the Sun'], [ORANGE, 'Orange', 'about 4,000 K']] },
  AST: { how: 'This is a chance pattern. The stars lie at very different distances and only look close together from here.', col: [] },
  MW: { how: 'This is the view through the crowded disc of our own galaxy, toward its centre about 26,000 light-years away. The dark gaps hold more stars, hidden by dust.',
    col: [[GOLD, 'Yellow', 'the light of countless older stars, reddened by dust'], [PINK, 'Pink', 'hydrogen clouds forming stars, 656 nm'], DUST] },
  CO: { how: 'A comet is a few kilometres of ice and dust. Near the Sun the ice turns straight to gas and carries dust with it. Sunlight pushes the dust into a curved tail, while the solar wind drives charged gas into a straight one.',
    col: [['#6fcf86', 'Green', 'carbon molecules around the head, near 515 nm'], [BLUE, 'Blue', 'charged carbon monoxide in the gas tail'], [GOLD, 'Pale yellow', 'sunlight reflected by dust']] }
};
T.GG = T.G;
// galaxies without spiral arms, and M24, which is a window into the Milky Way rather than a cluster
const KIND = {}, OLD = [[GOLD, 'Yellow', 'old, cool stars. There are almost no young blue ones']];
const add = (ids, v) => ids.split(',').forEach(i => KIND[i] = v);
add('M32,M49,M59,M60,M84,M86,M89,M105,M110', { how: 'This is an elliptical galaxy. It has no arms and almost no cold gas, so few new stars form. Most of its stars are old, and they orbit in every direction, like bees in a swarm.', col: OLD, look: ['A smooth glow, brightest in the middle, with no arms.'] });
add('M85,M102,NGC 3115', { how: 'This is a lenticular galaxy: it has a flat disc but no spiral arms. It has used up or lost most of its gas, so few new stars form and its stars are mostly old.', col: OLD, look: ['A smooth disc with a bright middle and no arms.'] });
add('LMC,SMC,NGC 4449,NGC 6822', { how: 'This small galaxy has no neat spiral. It still has plenty of gas, so stars form in scattered bursts rather than along arms.', look: ['Bright, uneven patches where stars are forming.'] });
KIND.M24 = { ...T.MW, how: 'This is not a cluster. It is a gap in the dust that lets us see deep into a spiral arm of our own galaxy, across thousands of light-years of stars.', look: ['Two small dark clouds on its edge, Barnard 92 and Barnard 93.'] };
// targets whose physics differs from their type
const HOW = {
  M1: 'Astronomers in China saw this star explode in 1054. Its crushed core is now a pulsar about 20 km wide, spinning 30 times a second. Electrons whirling through its magnetic field make the pale inner glow, called synchrotron light.',
  M87: 'This giant grew by swallowing other galaxies and has almost no cold gas left to make new stars. Its black hole, 6.5 billion times the Sun’s mass, was the first ever imaged, in 2019.',
  M82: 'A close pass by M81 set off a burst of star birth in the middle. So many heavy stars exploded there that their winds are blowing gas out of the galaxy.',
  M77: 'Gas falling into a black hole at the centre heats up and outshines the stars around it. That makes this an active galaxy, one of the nearest.',
  'NGC 6888': 'The star WR 136 puffed off its outer layers as it swelled near the end of its life. What is left is near 70,000 K and blows a wind of about 1,700 km a second. That wind is ramming the older gas into this shell.',
  'NGC 2359': 'WR 7, a dying star near 110,000 K, blows a wind of about 1,500 km a second. The wind has swept the gas around it into a bubble, and the star’s ultraviolet makes it glow.',
  'NGC 7635': 'One star with about 45 times the Sun’s mass blows a wind of around 2,000 km a second. The wind has pushed up a shell of gas 6 to 10 light-years wide, and the star’s ultraviolet makes it glow.',
  M45: 'These stars are about 100 million years old. The dust is not left over from their birth: the cluster is drifting through a passing cloud. Its grains scatter blue light best, so the haze looks blue.'
};
// what powers this one, said before the physics of its type
const LEAD = {
  M42: 'Most of this light starts with Theta¹ Orionis C, the brightest star of the Trapezium. Its surface is near 39,000 K, against 5,800 K for the Sun.',
  M8: 'The main power source is 9 Sagittarii, an O-type star, the hottest and rarest kind.',
  M16: 'A cluster only 1 to 3 million years old lights this cloud. Its heaviest star has about 75 times the Sun’s mass.',
  'NGC 7000': 'One very hot star is thought to light both this cloud and the Pelican beside it. It is called the Bajamar Star, and thick dust hides it from view.',
  'IC 5070': 'One very hot star is thought to light both this cloud and the North America Nebula beside it. It is called the Bajamar Star, and thick dust hides it from view.',
  'NGC 281': 'The main power source is HD 5005, a tight group of very hot stars. The cluster around it is about 3.5 million years old.',
  'IC 1805': 'The cluster at its heart, Melotte 15, is only 1 to 4 million years old. One of its stars has about 80 times the Sun’s mass.',
  'IC 1848': 'A cluster about 1 million years old lights this cloud, led by a group of very hot stars called HD 17505.',
  'NGC 1499': 'The star lighting it is probably Xi Persei, near 35,000 K.',
  'IC 434': 'Sigma Orionis, a group of hot stars nearby, lights the red curtain behind the Horsehead.',
  'NGC 2174': 'The main power source is HD 42088, a young, very hot star near the middle.',
  'NGC 2237': 'The cluster in the middle is 2 to 6 million years old. Its hottest stars are above 40,000 K, and their winds have cleared the hole around them.',
  'NGC 2264': 'The brightest star here, S Monocerotis, is also the main power source.',
  'NGC 7380': 'The main power source is DH Cephei, two very hot stars in a tight orbit. The cluster around them is 4 to 12 million years old.',
  'NGC 1491': 'One very hot star, BD+50 886, lights this cloud. Its wind is carving the hollow beside it.',
  'IC 1396': 'HD 206267, a group of hot stars in the middle, lights the whole region. Its wind blows at about 3,200 km a second.',
  'IC 405': 'AE Aurigae lights this cloud but was not born in it. It was thrown out of Orion over 2 million years ago and is only passing through.',
  Veil: 'A star exploded here 10,000 to 20,000 years ago. The blast wave still moves at over 200 km a second.',
  'IC 443': 'A star exploded here 3,000 to 30,000 years ago. The blast is now running into a dense cloud.',
  M27: 'The bare core at the centre is near 85,000 K, and the gas has been spreading for about 10,000 years.',
  M57: 'The bare core at the centre is over 100,000 K, and the gas has been spreading for a few thousand years.',
  M97: 'The bare core at the centre is around 100,000 K.', 'NGC 7293': 'The bare core at the centre is near 105,000 K, and the gas has been spreading for about 11,000 years.',
  'NGC 869': 'Both clusters are about 14 million years old. That is young, yet their heaviest stars are already dying: those are the orange supergiants.',
  M44: 'This cluster is roughly 600 to 800 million years old.', M35: 'This cluster is 100 to 150 million years old.', M37: 'This cluster is 350 to 550 million years old, old enough for some of its stars to have swollen into orange giants.', M11: 'This cluster is about 300 million years old.',
  'NGC 7789': 'This cluster is about 1.5 billion years old, a great age for an open cluster.', 'NGC 457': 'This cluster is about 20 million years old.',
  M31: 'Andromeda and our own galaxy are falling toward each other at about 110 km a second. Whether they will ever merge is uncertain: recent work puts the odds near even over the next 10 billion years.',
  M33: 'Unlike most large galaxies, it has no giant black hole at its centre. Anything there must be lighter than about 1,500 Suns.',
  M51: 'Its neighbour NGC 5195 has passed through its disc, by different estimates 100 to 600 million years ago. The pull helped shape the two clear arms and set off new stars.',
  M81: 'The black hole at its centre has about 50 million times the Sun’s mass.', M104: 'The black hole at its centre has about a billion times the Sun’s mass.',
  M101: 'A smaller galaxy probably passed close by a few hundred million years ago and pulled its arms out of shape.',
  Albireo: 'The gold star is about 4,400 K and the blue one about 13,000 K.', Almach: 'The gold star is about 4,300 K and the blue one about 10,000 K.'
};
LEAD['NGC 6960'] = LEAD['NGC 6992'] = LEAD.Veil;
// surface temperatures of double stars, [name, kelvin]
const PAIR = { Albireo: [['Gold star', 4400], ['Blue star', 13000]], Almach: [['Gold star', 4300], ['Blue star', 10000]] };
const OLDG = new Set(Object.keys(KIND).filter(k => KIND[k].col === OLD).concat('M87'));
// why each world has the colour it has
const WORLD = {
  Moon: 'The dark seas are sheets of iron-rich lava that set 3 to 3.8 billion years ago. The bright highlands are older, paler rock, up to 4.4 billion years old. They cover over 80% of the surface.',
  Mercury: 'Mercury is dark grey, probably from a little carbon and iron in its soil. With almost no air to spread the heat, the day side reaches about 430 °C and the night side falls to −180 °C.',
  Venus: 'Clouds of sulfuric acid send back about 70% of the sunlight, so Venus outshines every star. Under them, thick carbon dioxide traps heat. The surface is about 464 °C, hotter than Mercury.',
  Mars: 'The iron in its dust has rusted. Rust soaks up blue and green light and sends back orange and red.',
  Jupiter: 'The bright zones are high, thick clouds of ammonia ice. In the belts there is less high cloud, so we see darker, redder material. What colours it is still unknown. A day lasts under 10 hours, and that fast spin stretches the clouds into bands.',
  Saturn: 'Haze and clouds of ammonia ice give the soft yellow. The rings are pieces of water ice, from grains to large chunks. They are wider than 20 Earths, yet mostly only about 10 metres thick.',
  Uranus: 'Methane gas soaks up red light, so what comes back is blue-green. A thicker layer of haze makes Uranus a little paler than Neptune.',
  Neptune: 'Methane gas soaks up red light, so what comes back is blue-green. The deep blue in older pictures came from processing. Its true colour is close to that of Uranus, only slightly bluer.'
};
const COL = {
  M1: [[RED, 'Red', 'hydrogen in the torn outer layers of the star, 656 nm'], [BLUE, 'Pale blue-white', 'fast electrons circling in a magnetic field']],
  M87: [[GOLD, 'Yellow', 'old, cool stars. There are almost no young blue ones']],
  M45: [[BLUE, 'Blue stars', 'hot surfaces, over 10,000 K'], [BLUE, 'Blue haze', 'their light scattered by fine dust']],
  M20: [HA, [BLUE, 'Blue', 'starlight scattered by dust, not glowing gas'], DUST],
  'IC 405': [HA, [BLUE, 'Blue', 'starlight scattered by dust'], DUST]
};
const LOOK = {
  M31: ['Dark dust lanes, clearest on the northwest side, the edge nearer to us.', 'M32, the small bright ball beside the disc, and M110, the larger, fainter oval.', 'NGC 206, a cloud of young blue stars in the southwest arm.'],
  M32: ['A tight, bright ball with no arms. M31 may have stripped its outer stars.'], M110: ['A soft oval, with M31’s outer disc in the same frame.'],
  M33: ['NGC 604, a glowing knot northeast of the core. It is a star factory about 1,500 light-years wide.', 'Loose, patchy arms and almost no central bulge.'],
  M42: ['The Trapezium, four young stars at the heart that light most of the cloud.', 'The Fish’s Mouth, a dark notch of dust in front of the glow.', 'M43, the comma shape just north, lit by its own star.'],
  M43: ['The dark lane that separates it from M42.', 'The single star that lights it.'],
  M45: ['Blue haze, strongest around the star Merope.', 'Fine, nearly parallel streaks in the dust.'],
  M51: ['The bridge reaching toward NGC 5195, the smaller galaxy passing by.', 'Dust lanes along the inner edges of the arms, where gas is squeezed.'],
  M81: ['A smooth yellow core with wide, faint blue arms.', 'M82, just over half a degree north. Both fit in one Dwarf frame.'],
  M82: ['Red plumes above and below the disc: hydrogen being blown out.', 'Dark dust cutting across the middle.'],
  M101: ['Lopsided arms, probably pulled by smaller neighbours.', 'Bright knots along the arms. Each is a huge cloud forming stars.'],
  M63: ['Short, patchy arms instead of two clean ones.'], M64: ['The dark band of dust close to the core.'], M65: ['M66 and NGC 3628 nearby. All three fit in one Dwarf frame.'],
  M66: ['Uneven arms, bent by its neighbours.', 'M65 and NGC 3628 nearby. All three fit in one Dwarf frame.'],
  'Leo Triplet': ['The dust lane across NGC 3628, which we see edge-on.', 'M66’s bent arms beside the smoother M65.'],
  Markarian: ['The curved line of galaxies, starting at bright M84 and M86.', 'The Eyes, NGC 4435 and NGC 4438, a pair distorted by a close encounter.'],
  M74: ['Two clean, matching arms. They are faint, so save this for a dark night.'], M77: ['A core so bright it looks almost like a star.'],
  M83: ['A short bar across the middle, with an arm curling from each end.', 'Pink knots along the arms.'], M87: ['A smooth, round glow with no arms and no dust.', 'Other Virgo galaxies scattered across the same frame.'],
  M94: ['A small, bright inner ring where stars are forming.'], M104: ['The dark dust lane in front of a large, glowing bulge.'], M106: ['A bright inner spiral inside a much wider, fainter one.'],
  M108: ['The Owl Nebula, M97, under a degree away. It is thousands of times nearer.'],
  'NGC 891': ['The thin dust lane that splits the edge-on disc.'], 'NGC 4565': ['A needle-thin disc with a small bulge and a dust lane along it.'], 'NGC 253': ['A grainy, dusty disc, tilted almost edge-on.'],
  'NGC 4631': ['A thick, lopsided wedge, with little NGC 4627 beside it.'], 'NGC 4038': ['Two galaxies colliding. The bright knots are bursts of new stars.'], 'NGC 5128': ['The dark band across the middle, left by a galaxy it swallowed.'],
  'NGC 7331': ['Tiny galaxies beside it. They are far behind it, not companions.'], 'NGC 2403': ['Loose arms with bright knots, much like M33.'],
  M8: ['The dark lane that gives the Lagoon its name.', 'NGC 6530, the young cluster in front of the glow.'], M16: ['The Pillars of Creation, small dark fingers near the centre.', 'NGC 6611, the young cluster lighting the cloud.'],
  M17: ['The bright bar and hook that look like a swan.'], M20: ['Dark lanes splitting the red part into three.', 'Blue haze on the north side. It is dust reflecting starlight.'],
  'NGC 7000': ['The Cygnus Wall, the bright ridge shaped like Mexico.', 'The dark “Gulf of Mexico”, a dust cloud in front of the glow.'], 'IC 5070': ['The bright ridge along the pelican’s neck, with small dark pillars.'],
  'NGC 6888': ['The bright oval shell, thicker on one side.', 'The star near the centre that is making it.'], 'IC 5146': ['Barnard 168, the dark river of dust leading up to it.'],
  Sadr: ['Sadr, the bright star. It sits in front and does not light the nebula.', 'Dark lanes between the brighter patches.'], 'IC 1396': ['The Elephant’s Trunk, a dark, winding pillar with a bright rim.', 'Herschel’s Garnet Star, deep orange, on the edge.'],
  'Sh2-129': ['The faint red arc. The Squid inside it takes many hours of oxygen light.'], 'NGC 7635': ['The small round bubble, with its star off to one side.', 'M52, a star cluster about half a degree away.'],
  'NGC 281': ['Small dark blobs against the glow, called Bok globules. Stars may be forming inside.', 'The dark wedge that makes Pac-Man’s mouth.', 'IC 1590, the young cluster near the centre.'],
  'IC 1805': ['Melotte 15, the cluster at the centre, with pillars of gas around it.', 'NGC 896, the bright knot off one corner of the heart.'], 'IC 1795': ['NGC 896, its brightest knot, and the dark lanes around it.', 'The Heart Nebula beginning beside it.'],
  'IC 1848': ['Pillars along the inner edge. They point at the hot stars wearing them away.'], 'NGC 1499': ['Bright ripples along the edges.', 'Xi Persei, the blue star beside the cloud that lights it.'],
  'IC 405': ['AE Aurigae, the star lighting it.', 'Blue dust beside the red gas.'], 'IC 410': ['The two tadpoles, clumps of gas with tails pointing away from the central cluster.'],
  'IC 434': ['The Horsehead, dark dust in front of a red curtain of gas.', 'The Flame Nebula beside Alnitak, split by dark lanes.'], 'NGC 2174': ['Bright rims where starlight is wearing the cloud away.', 'Small dark pillars near the edge.'],
  'NGC 2237': ['The hollow centre, cleared by the young cluster inside.', 'Dark threads and small globules against the glow.'], 'NGC 2264': ['The Cone, a dark pillar at the south end.', 'Blue haze around S Monocerotis, the brightest star.'],
  'NGC 2359': ['The round bubble, with two “wings” on the helmet.', 'Strong teal: this one is rich in oxygen light.'], 'NGC 3372': ['Eta Carinae, the orange star, which could explode at almost any time in the next million years.', 'The Keyhole, a dark shape beside it.'],
  'NGC 1491': ['The bright fan beside a hollow blown by a hot star.'], 'NGC 7380': ['Dark ridges with bright rims that make the wizard’s shape.'],
  M1: ['Red threads wrapped around a smoother, paler glow.'], 'NGC 6960': ['Red and teal strands side by side. Oxygen lights up nearer the shock and hydrogen farther behind it.', '52 Cygni, the bright star. It is in front, not part of the Veil.'],
  'NGC 6992': ['Twisted strands. They are thin sheets of gas seen edge-on.', 'Red and teal side by side, showing how the gas cools.'], Veil: ['The two bright arcs, east and west, of one round shell.', 'Red and teal strands side by side.'], 'IC 443': ['The bright, curved edge, where the blast is hitting a dense cloud.'],
  M27: ['The apple-core shape, teal inside with red edges.'], M57: ['A tiny ring, teal in the middle and red outside. It is small in a wide view, so crop in.'], M97: ['Two dark patches, the owl’s eyes.', 'M108, a galaxy in the same frame, thousands of times farther away.'], 'NGC 7293': ['The teal centre fading into a red ring. It is one of the nearest planetary nebulae.'],
  M78: ['Two stars shining through the dust they light.', 'Dark lanes that hide the stars behind.'], 'NGC 7023': ['Blue petals around one bright star, with dark dust all around.'], 'NGC 1977': ['A dark running figure between the blue patches.'], 'IC 2118': ['The faint blue streak. Rigel, outside the frame, lights it.'],
  M44: ['A few orange giants among the blue-white stars.'], 'NGC 869': ['Two clusters side by side, only a few hundred light-years apart.', 'Orange supergiants scattered among the blue stars.'], M35: ['NGC 2158, a small, dim smudge beside it. It is a cluster several times farther away.'],
  M46: ['NGC 2438, a tiny ring nebula in front of the cluster.'], M37: ['One orange star near the middle.'], M11: ['A dense wedge of stars, one of the richest open clusters.'], M67: ['Yellowish stars. It is about 4 billion years old, very old for an open cluster.'], 'NGC 457': ['Two bright stars that make the owl’s eyes.'],
  M13: ['Single stars around the edge, blending into a bright core.', 'NGC 6207, a tiny galaxy about half a degree away.'], M4: ['A line of stars running across the middle.', 'Antares, the orange star, just over a degree away.'], M15: ['A very tight, bright core.'], 'NGC 5139': ['The largest cluster of our galaxy, perhaps the core of a smaller galaxy ours swallowed.']
};
const look = o => LOOK[o.id] || (KIND[o.id] || {}).look || (o.type === 'G' ? [o.b && o.b / o.a < .35 ? 'A nearly edge-on disc. A dark line along it would be dust.' : 'How the core compares with the outer parts in colour and brightness.']
  : ({ EN: ['Sharp, bright edges. They usually face the star that lights the cloud.', 'Dark shapes against the glow: dust in front of the gas.'], SNR: ['Fine strands, brightest where the blast meets denser gas.'], PN: ['Teal toward the middle, red toward the edge.'], RN: ['Blue that is brightest close to a star.'],
    OC: ['An orange star among blue ones. It is often a heavier star that aged first.'], GC: ['How far in you can pick out single stars before they blend together.'], DS: ['The difference in colour between the two stars.'], GG: ['Stretched or bent shapes, signs that galaxies are pulling on each other.'], MW: ['Dark lanes of dust crossing the bright star clouds.'], CO: ['A green head and, on a good night, two separate tails.'] })[o.type] || []);
window.Learn = { get: o => { const t = { ...T[o.type], ...KIND[o.id] }; const lead = LEAD[o.id]; return t.how ? { how: HOW[o.id] || (lead ? lead + ' ' + (t.go || t.how) : t.how), col: COL[o.id] || t.col, look: look(o), pair: PAIR[o.id], old: OLDG.has(o.id) } : null; }, world: b => WORLD[b], ids: Object.keys(LOOK).concat(Object.keys(HOW), Object.keys(COL), Object.keys(LEAD)) };
})();
