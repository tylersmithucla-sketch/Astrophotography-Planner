// The Learn tab's eleventh journey: Galaxies. Same helpers and rules as course.js.
// Rotation curves: SPARC (Lelli, McGaugh & Schombert 2016). Globular clusters: Baumgardt & Vasiliev 2021, by way of galpy.
// Star orbits at the centre: Gillessen et al. 2017. The Milky Way's halo: McMillan 2017.
(() => {
const { p, h, eq, def, steps, ex, why, tryit, deep, play, ph } = Course.h;
const GAL = [
{ id: 'home', t: 'Where we live', s: 'The Milky Way, seen from inside',
  lead: 'Every star you can see without a telescope belongs to one flat wheel of stars. We sit inside it, about halfway out.',
  body: play('home')
  + p('The wheel is about 100,000 light-years wide and only 1,000 to 2,000 thick. The Sun is 26,700 light-years from the middle. Some 200 billion stars share it, give or take a factor of two.')
  + p('Zoom in, and look where your targets are. Nearly every nebula and open cluster you can photograph is in our own corner.')
  + why('Why does it look like a band?', 'Look along the wheel, and you look through tens of thousands of light-years of stars. They run together into a glow. Look up out of it, and you are through after 500 light-years, with only a few stars on the way.')
  + eq('L = \\frac{h}{\\sin b}') + def(['L', 'how far your view goes before it leaves the wheel'], ['h', 'from us to the top of it, about 500 light-years'], ['b', 'the angle between where you look and the Milky Way'])
  + why('Where does that come from?', 'Your line of sight is the long side of a triangle. Its height is $h$, and $\\sin b$ is height over long side. A flatter line has to go further to climb the same height.')
  + ex('Straight up, and nearly along it', 'At 90° from the Milky Way:', '=L = \\frac{500}{1} = 500 \\text{ light-years}', 'At 5° from it:', '=L = \\frac{500}{0.087} = 5,700 \\text{ light-years}', 'Eleven times as many stars. That is also why galaxies are best photographed far from the Milky Way, in spring: there is less in front of them.')
  + h('Why can’t we see the middle?') + p('It is in Sagittarius, and it should be the brightest thing in the night sky. But there are 26,700 light-years of dust in between, and it dims the light by 30 magnitudes.')
  + ex('Thirty magnitudes', '=10^{0.4 × 30} = 10^{12}', 'One photon in a million million gets through. Infrared does far better, about one in ten, because its waves are longer than the dust grains are wide.')
  + why('How do you map something from inside?', 'Radio waves go through dust. Cold hydrogen gives off a line at 21 centimetres, and its Doppler shift tells which part of the wheel it comes from. Since 2013 the Gaia satellite has measured the distances of over a billion stars directly.')
  + ph(['M22', 'M22, a ball of stars towards the middle of the Milky Way. Balls like this showed for the first time where the centre is.'], ['M24', 'M24, a gap in the dust. Through it you look 10,000 light-years down the wheel.'])
  + tryit(['How long ago did the light of the middle leave?', '26,700 years ago, in the last ice age.'],
    ['Shrink the solar system, out to Neptune, to a coin of 2.4 cm. That is 60 Earth–Sun distances. How wide is the Milky Way? One light-year is 63,240 Earth–Sun distances.', '=\\frac{100,000 × 63,240}{60} × 2.4 \\text{ cm} = 2,500 \\text{ km}'],
    ['Look 30° out of the Milky Way. How far is it to the edge of the wheel?', '=L = \\frac{500}{0.5} = 1,000 \\text{ light-years}'],
    ['M13 is 24,000 light-years away and 41° from the Milky Way. Is it inside the wheel?', '=24,000 × \\sin 41° = 16,000 \\text{ light-years}', 'No. It hangs far above it. The old balls of stars fill a round space, not a flat one.'])
  + deep('*A bar in the middle.* The centre is not round but a bar about 25,000 light-years long, which we see nearly end on.', '*Our own arm.* We are in a side branch, the Orion arm. The Orion Nebula, the Rosette and the North America Nebula are in it with us. The Heart and Soul are in the next one out, the Perseus arm.', '*Herschel’s mistake.* In 1785 William Herschel counted stars in 683 directions and put us in the middle. He didn’t know about dust. In fog, everyone seems to stand in the centre.') },

{ id: 'turn', t: 'The great wheel turns', s: 'One round in 220 million years',
  lead: 'The Sun races around the centre at 230 kilometres a second, and takes the planets with it. From that one speed you can weigh the Galaxy.',
  body: play('turn')
  + eq('T = \\frac{2 π r}{v}') + def(['T', 'the time for one round'], ['r', 'the distance from the centre'], ['v', 'the speed'])
  + ex('Our own round', '26,700 light-years are $2.53 × 10^{17}$ km:', '=T = \\frac{2 π × 2.53 × 10^{17}}{230} = 6.9 × 10^{15} \\text{ s}', 'That is 220 million years. The Sun is 4,570 million years old, so it has been round about 21 times.')
  + h('Weighing the Galaxy') + eq('M = \\frac{v^2 r}{G}') + def(['M', 'all the mass closer to the centre than you are'], ['G', 'the strength of gravity, $6.67 × 10^{-11}$'])
  + why('Why does this work?', 'To go round in a circle takes a pull of $v^2 / r$. Gravity gives $G M / r^2$. The Sun neither falls in nor flies off, so the two are equal. Solve for $M$.')
  + why('Why only the mass inside?', 'What is further out pulls on you from all sides, and those pulls nearly cancel. For a round shell they cancel exactly. A flat wheel is a little different, but the answer changes by only 10 to 20%.')
  + ex('Everything inside the Sun’s orbit', '=M = \\frac{230,000^2 × 2.53 × 10^{20}}{6.67 × 10^{-11}} = 2.0 × 10^{41} \\text{ kg}', 'That is 100 billion Suns.')
  + h('How do you clock a galaxy?') + p('When a galaxy is tilted, one side comes towards us and the other goes away. The light of the first is a little bluer, and of the second a little redder. Half the difference is the speed, once you have allowed for the tilt.')
  + why('Why do you need the tilt?', 'The Doppler shift only shows movement along your line of sight. A galaxy seen from straight above turns without anything coming closer, so there is no shift at all.')
  + h('The first surprise') + p('Switch to *Like planets* above. There the outer stars crawl. That is what you would expect if the weight sits in the middle, as with the Sun. Real galaxies don’t do that. Everything goes about equally fast, however far out.')
  + ph(['M31', 'Andromeda. One end of it comes towards us 450 km/s faster than the other. Vera Rubin measured this in 1970, and got the same speed all the way to the edge.'])
  + tryit(['The dinosaurs died out 66 million years ago. How far round has the Sun gone since then?', '=\\frac{66}{220} = 0.3', 'Not even a third of a round.'],
    ['A star is at half our distance and just as fast. How long does one round take?', '110 million years. The path is half as long.'],
    ['Andromeda turns at 230 km/s, 80,000 light-years from its middle. How much mass is inside?', '=100 × \\frac{80,000}{26,700} = 300 \\text{ billion Suns}', 'The speed is the same as ours, so the mass goes with the distance.'],
    ['Why don’t you notice that you move at 230 km/s?', 'Because everything near you moves along. In a human life the path bends by a ten-thousandth of a degree. The whole time, it feels as if you were standing still.'])
  + deep('*Which way?* We are going towards Cygnus. Face Deneb, and you look ahead along our path.', '*Up and down.* The Sun also bobs through the wheel, like a horse on a merry-go-round, about every 40 million years each way.', '*Not quite a circle.* It moves about 13 km/s faster than its neighbourhood on average, and is on its way slightly inwards at the moment.') },

{ id: 'halo', t: 'Most of it is missing', s: 'The case for dark matter',
  lead: 'Add up all the stars and gas of a galaxy, and there is far too little to hold it together. Something else is there, and nobody knows what it is.',
  body: play('halo')
  + p('Beyond the last stars there is hardly any light, so there should be hardly any mass left to add. Then the speed must fall:')
  + eq('v = \\sqrt{\\frac{G M}{r}}') + def(['M', 'the mass inside. If it stops growing, $v$ falls as $1 / \\sqrt{r}$'])
  + ex('What should happen', 'Four times as far out, with nothing added:', '=v = \\frac{230}{\\sqrt{4}} = 115 \\text{ km/s}', 'What you measure is still more than 200.')
  + why('What does a constant speed tell you?', 'Put a fixed $v$ in the rule for the mass, and $M = v^2 r / G$ grows in step with $r$. Twice as far out there is twice the mass, although there is no more light. So there is something that has weight and doesn’t shine.')
  + h('How much?') + p('For the whole Milky Way, about 60 billion Suns in stars and gas, and about 1,000 billion in all. Around fifteen parts dark for one part bright.')
  + why('Why does nobody notice it here?', 'Stars are crowded in the wheel, and dark matter is spread through a ball ten times as wide. Around the Sun it is thin.')
  + ex('Dark matter inside the Earth', 'Near us there are about $7 × 10^{-22}$ kg in each cubic metre. The Earth has $1.1 × 10^{21}$ cubic metres:', '=7 × 10^{-22} × 1.1 × 10^{21} = 0.8 \\text{ kg}', 'Less than a bag of flour, passing through the whole planet at any moment.')
  + h('Is it really there?') + p('Five things that have nothing to do with each other ask for about the same amount.')
  + steps('*1. Turning galaxies.* What you just saw.', '*2. Groups of galaxies.* They move too fast to stay together. Fritz Zwicky saw this in the Coma cluster in 1933.', '*3. Bent light.* Gravity bends light. Clusters bend it five to six times more than their stars and gas could.', '*4. The Bullet Cluster.* Two clusters went through each other. The gas crashed and stayed in the middle, but the gravity went straight on. So the weight isn’t where the gas is.', '*5. The first light.* Patterns in the glow of the Big Bang only fit with five times more dark matter than ordinary matter.')
  + why('Could gravity itself be wrong instead?', 'That is a fair question, and some astronomers work on it. If gravity faded more slowly at very weak pulls, most galaxies would turn just as they do. But it doesn’t explain clusters and the first light without adding something dark after all.')
  + why('What could it be?', 'Not dim stars, planets or black holes from stars: too few have been found. Most likely it is a kind of particle that feels gravity and almost nothing else. Detectors deep under mountains have looked for 40 years, and have found none.')
  + ph(['M63', 'M63. In the project below you weigh it yourself. At the edge of its gas, three quarters of the weight are dark.'])
  + tryit(['A galaxy turns at 150 km/s at 40,000 light-years, and also at 120,000. How much more mass is inside the larger circle?', 'Three times as much.'],
    ['At Neptune’s distance the Sun’s pull gives 5.4 km/s, and at the Earth’s 29.8. Is there any sign of dark matter in the solar system?', '=\\frac{29.8}{\\sqrt{30}} = 5.4', 'No. It falls exactly as it should with all the weight in the middle.'],
    ['A galaxy has 20 billion Suns in stars and gas. At its edge the speed asks for 100. What share is dark?', '=\\frac{100 - 20}{100} = 80%'],
    ['Why can’t dark matter make a wheel or a star?', 'Gas gets flat and dense because it glows and so loses energy. Dark matter doesn’t shine, so it can’t cool, and stays a big round cloud.'])
  + deep('*Dwarfs are the darkest.* In some tiny neighbours of the Milky Way there are hundreds of times more dark matter than stars.', '*Vera Rubin and Kent Ford* measured dozens of galaxies in the 1970s. Before them many thought that the speeds would fall just beyond where one had looked. Radio telescopes then followed the gas twice as far out, and it was still flat.', '*A shape problem.* Computer models say that the dark matter should be packed tightly at the centre. Many small galaxies seem to have a soft centre instead. Whether exploding stars stirred it, or the particle is a different one, is still open.') },

{ id: 'arms', t: 'Why the arms don’t wind up', s: 'A traffic jam made of stars',
  lead: 'The inside of a galaxy goes round more often than the outside. If the arms were made of the same stars forever, they would be wound up tight long ago.',
  body: play('arms')
  + p('Start with *Fixed arms* and move the time forward. After one billion years, nothing is left that looks like a spiral. Yet two in three large galaxies have arms, and they are ten times older.')
  + eq('n = \\frac{v t}{2 π} (\\frac{1}{r_1} - \\frac{1}{r_2})') + def(['n', 'extra turns of the inside, compared with the outside'], ['r', 'the inner and the outer distance'])
  + why('Where does that come from?', 'In a time $t$ a star goes $v t$. One round is $2 π r$. Divide, and you have the number of rounds. Subtract the outer star’s from the inner one’s.')
  + ex('A billion years', 'At 230 km/s a star goes 767 light-years in a million years, so 767,000 in a billion. Between 10,000 and 30,000 light-years from the centre:', '=n = \\frac{767,000}{6.28} (\\frac{1}{10,000} - \\frac{1}{30,000}) = 8', 'Eight extra turns in a tenth of a galaxy’s life.')
  + h('A jam, not a thing') + p('Now switch to *Wave*. An arm is a place where stars and gas are closer together for a while. They go in on one side and come out on the other, and the jam stays.')
  + eq('ρ × u = \\text{constant}') + def(['ρ', 'how closely packed they are'], ['u', 'how fast they pass through'])
  + why('Why does slower mean more crowded?', 'As with cars at roadworks: as many leave as arrive. If they go half as fast, they are twice as close. The jam can stand still for hours, with different cars in it every minute.')
  + why('What keeps the jam going?', 'Its own gravity. Where stars are a bit closer they pull harder, so the ones that arrive hurry in and are held back on their way out. A bar in the middle or a passing neighbour starts it.')
  + h('Why are the arms blue and pink?') + p('Stars are only 10 to 20% more crowded there. But gas is squeezed by several times, and that starts new stars. The heaviest are blue, very bright, and die before they get far.')
  + ex('How far does a blue star get?', 'It has 30 Suns, lives 6 million years, and drifts out of the arm at about 20 km/s:', '=20 × 6 × 10^6 × 3.16 × 10^7 = 3.8 × 10^{15} \\text{ km}', 'That is 400 light-years, and an arm is 2,000 or more wide. So it dies where it was born. The Sun has been through the arms many times.')
  + ph(['M101', 'M101. The pink and bluish knots along the arms are huge clouds where stars are being born.'], ['M51', 'M51. Its neighbour pulls on it, and that gives it the two cleanest arms in the sky.'])
  + tryit(['How often does a star at 10,000 light-years go round in a billion years?', '=\\frac{767,000}{62,800} = 12 \\text{ times}'],
    ['Gas passes at 30 km/s and slows to 10 in the arm. How much denser does it get?', 'Three times.'],
    ['Where would you look for dark dust lanes: on the inside edge of an arm, or the outside?', 'On the inside edge, where the gas runs into the jam. The young stars come just after it. You can see that in photos of M51.'],
    ['If all star birth stopped, what would happen to the arms?', 'In 50 million years the blue and pink would be gone. A faint, smooth, yellowish spiral would be left. Some old galaxies look just like that.'])
  + deep('*Two kinds of spiral.* M51 has two grand arms, and they are waves. Others, such as M63, have dozens of short tufts. Those are only patches of new stars pulled long by the turning. They come and go all the time.', '*Do the waves last?* Computer models show arms that fade and form again every few hundred million years. How long one pattern lives is still argued about.') },

{ id: 'forks', t: 'Wheels, balls and wrecks', s: 'Shapes, and what they tell',
  lead: 'Edwin Hubble sorted galaxies by how they look. It turned out that the shape goes with the age of the stars, and with how much gas is left to make new ones.',
  body: play('forks')
  + p('*E* galaxies are balls or eggs, with no gas and no young stars. *S* galaxies are flat wheels, from *Sa* with a big bright middle to *Sc* with a small one and loose arms. *SB* have a bar. *Irr* have no order at all.')
  + why('Why are some flat and others round?', 'Gas clouds bump into each other, glow, and lose their up-and-down movement, but not their spin. So gas settles into a wheel, and stars born there stay in it. Stars themselves almost never bump. When two wheels crash, their stars are thrown on paths in every direction, and that is a ball.')
  + why('Why does the colour tell the age?', 'Blue stars live for only millions of years. If a galaxy is blue, it is making stars now. When it stops, first the blue ones go, then the white. After some billions of years only yellow, orange and red ones are left.')
  + h('How long does the gas last?') + eq('t = \\frac{\\text{gas}}{\\text{new stars each year}}')
  + ex('The Milky Way', 'It has about 10 billion Suns of gas, and makes 2 Suns of new stars a year:', '=t = \\frac{10,000 \\text{ million}}{2} = 5,000 \\text{ million years}', 'But it is already 13,000 million years old. So fresh gas must keep falling in from outside.')
  + h('Which way is it tilted?') + p('A round wheel seen at an angle looks like an oval. Use the slider above, and you see how much.')
  + eq('\\cos i = \\frac{b}{a}') + def(['i', 'the tilt: 0° is from straight above, 90° from the edge'], ['a, b', 'the long and the short side of the oval'])
  + why('Why the cosine?', 'Tilting doesn’t change the width across the axis you turn it around, so $a$ stays. The other width leans away from you, and what you see of it is its shadow on the sky, $a \\cos i$. It is the same as for the Moon’s phases.')
  + ex('Andromeda', 'It is 190′ long and 60′ wide:', '=\\cos i = \\frac{60}{190} = 0.32', 'So $i = 72°$. A wheel is not paper-thin, and counting its thickness makes it 76°. You will do this with your own photo in the project below.')
  + ph(['M31', 'Andromeda, an Sb, with two small E galaxies beside it: M32 and M110.'], ['M82', 'M82, a wheel seen from the edge. Its neighbour M81 stirred it up, and now it makes stars ten times faster than we do.'])
  + tryit(['A wheel looks twice as long as it is wide. What is its tilt?', '=\\cos i = 0.5', '=i = 60°'],
    ['A galaxy has 3 billion Suns of gas and makes 10 Suns of stars a year. How long can it go on?', '300 million years. That is what a starburst galaxy like M82 does: a short firework.'],
    ['An E galaxy looks perfectly round. Is it a ball?', 'You can’t tell. An egg looks round from its end. With many galaxies you can work out how often each shape must exist.'],
    ['Why are there almost no blue E galaxies?', 'They have no cold gas left, so they haven’t made stars for billions of years, and every blue star has died.'])
  + deep('*Not a family tree.* Hubble called the left end “early” and the right end “late”. Galaxies don’t move along the fork like that. If anything, wheels turn into balls when they crash.', '*Most galaxies are dwarfs.* The Milky Way has over 60 known small ones around it. The Large Magellanic Cloud is the biggest.', '*What stops them?* Big galaxies stop making stars although there is plenty of gas around. A likely cause is the black hole in the middle. It heats the gas so that it can’t fall in.') },

{ id: 'monster', t: 'The dark heart', s: 'A black hole of four million Suns',
  lead: 'In the very middle of the Milky Way, stars race around a point where there is nothing to see. For 30 years people have followed them.',
  body: play('monster')
  + p('These are real orbits, measured with the largest telescopes in infrared. Choose different stars. They have different sizes and times, but each one gives the same weight for what is in the middle.')
  + eq('M = \\frac{a^3}{P^2}') + def(['M', 'the mass in the middle, in Suns'], ['a', 'half the long side of the orbit, in Earth–Sun distances'], ['P', 'one round, in years'])
  + why('Where does that come from?', 'It is Kepler’s rule from Weighing worlds, with Newton’s mass in it. For the Earth $a$, $P$ and $M$ are all 1. So in these units there is nothing else in the rule.')
  + ex('The star S2', 'One round takes 16.0 years, and $a$ is 1,030 Earth–Sun distances:', '=M = \\frac{1,030^3}{16.0^2} = 4.3 \\text{ million Suns}')
  + why('Why must it be a black hole?', 'S2 comes within 120 Earth–Sun distances of the centre and isn’t disturbed. So four million Suns fit in there. As a crowd of dark stars they would collide or be thrown out within a few million years. And there is almost no light.')
  + h('How big is it?') + eq('R = 3 \\text{ km} × M') + p('That is the distance from which not even light gets out, as in Black holes.')
  + ex('Ours', '=R = 3 \\text{ km} × 4,300,000 = 13 \\text{ million km}', 'Eighteen times the Sun’s radius, and a quarter of Mercury’s distance. In 2022 a network of radio telescopes across the Earth made a picture of its shadow.')
  + h('Will it swallow us?') + p('No. It has only one part in 20,000 of the mass inside our orbit. The Sun goes round everything that is there, not around the black hole.')
  + h('Every big galaxy has one') + p('Most are quiet, like ours. When gas falls in, it rubs, gets hot and glows. Then the middle can outshine all the stars of the galaxy together. That is a quasar.')
  + eq('L = 0.1 × m c^2') + def(['L', 'the light given off each second'], ['m', 'the gas that falls in each second'])
  + why('Why a tenth?', 'Falling towards something so small, gas reaches a good part of the speed of light. In the crowded swirl around the hole that energy turns into heat and light. About a tenth of $m c^2$ gets away before the gas is gone. Fusion of hydrogen gives only 0.7%.')
  + ex('One Sun a year', 'That is $6.3 × 10^{22}$ kg a second:', '=0.1 × 6.3 × 10^{22} × (3 × 10^8)^2', '=L = 5.7 × 10^{38} \\text{ W}', 'As bright as 1,500 billion Suns, and many times the whole Milky Way.')
  + ph(['M87', 'M87. The black hole in it has 6,500 million Suns. It was the first to have its picture taken, in 2019.'], ['M77', 'M77. The bright middle is gas falling into a black hole.'])
  + tryit(['Star S55 takes 12.8 years, and $a$ is 890. What does it give?', '=\\frac{890^3}{12.8^2} = 4.3 \\text{ million Suns}'],
    ['How big is M87’s black hole, compared with Neptune’s orbit of 4,500 million km?', '=R = 3 × 6.5 × 10^9 = 19,500 \\text{ million km}', 'Four times larger. The whole solar system would fit inside.'],
    ['At its closest, S2 goes 7,700 km/s. What part of the speed of light is that?', '=\\frac{7,700}{300,000} = 2.6%', 'Enough that its light is measurably reddened by gravity, as Einstein predicted. That was seen in 2018.'],
    ['The hole eats one Earth, $6 × 10^{24}$ kg, in a day. How bright is that?', '=0.1 × \\frac{6 × 10^{24}}{86,400} × 9 × 10^{16} = 6 × 10^{35} \\text{ W}', 'About 1.6 billion Suns. It would be a spectacular day.'])
  + deep('*A strange match.* The mass of the hole goes with that of the round middle of its galaxy, often a few parts in a thousand. They must have grown together.', '*Too big, too early.* Quasars with a billion Suns shone when the universe was only 700 million years old. How they grew so fast is one of the big open questions.', '*Nobel Prize 2020.* Reinhard Genzel and Andrea Ghez led the two teams that followed these stars, and Roger Penrose showed that black holes must exist.') },

{ id: 'crash', t: 'When galaxies meet', s: 'Slow, gentle and enormous',
  lead: 'Galaxies are close together for their size, so they meet often. Hardly a star touches another. But both galaxies are changed for good.',
  body: play('crash')
  + p('Each dot is a star that feels the pull of both centres. Watch the bridge and the long tail. Try the visitor going *With* the turning of the wheel and then *Against* it.')
  + h('Tides pull them apart') + eq('\\text{tide} = \\frac{2 G M r}{d^3}') + def(['M', 'the visitor’s mass'], ['r', 'how far the star is from the centre of its own galaxy'], ['d', 'how far away the visitor is'])
  + why('Why the cube?', 'What counts is not the pull but the difference in pull between the near side and the middle. The pull falls as $d^2$. How quickly it changes over a distance $r$ goes as $r / d^3$. It is the same rule as for the tides of the sea.')
  + why('Why is there a tail on the far side too?', 'The visitor pulls the near stars more than the centre, and the centre more than the far ones. So the far ones are left behind. The turning of the wheel then draws both out into long arms.')
  + why('Why does the direction matter?', 'If the visitor goes along with the turning, the same stars stay next to it for a long time and are pulled the same way all the while. If it goes against it, they rush past each other, and the pulls even out.')
  + ex('When does a star come loose?', 'When the tide is stronger than its own galaxy’s pull, $G M_1 / r^2$:', '=d < r × (\\frac{2 M}{M_1})^{1/3}', 'For two equal galaxies $d$ is 1.26 $r$. They have to nearly touch. That is why only close passes make tails.')
  + h('Why don’t the stars collide?') + ex('How empty it is', 'The Sun is 1.4 million km wide, and the next star is $4 × 10^{13}$ km away:', '=\\frac{4 × 10^{13}}{1.4 × 10^6} = 29 \\text{ million}', 'Think of grains of sand, one millimetre wide, 29 km apart. Two such swarms go right through each other.')
  + p('Gas is different. Its clouds are hundreds of light-years wide, and they do hit. They are squeezed, and thousands of new star clusters light up at once.')
  + h('Us and Andromeda') + p('Andromeda is coming at 110 kilometres a second.')
  + ex('When does it get here?', '2.5 million light-years are $2.4 × 10^{19}$ km:', '=t = \\frac{2.4 × 10^{19}}{110} = 2.2 × 10^{17} \\text{ s}', 'That is 7 billion years.', 'The pull makes it faster on the way, so 4 to 5 billion is closer. But a small sideways movement could make it miss. The latest sums give about an even chance of a crash in the next 10 billion years.')
  + ph(['M51', 'M51 and NGC 5195. The small one has passed by, probably twice, in the last 500 million years.'], ['M81', 'M81, stirred by M82 and NGC 3077. In radio light they are all joined by bridges of gas.'])
  + tryit(['A visitor passes at half the distance. How much stronger is the tide?', '=2^3 = 8 \\text{ times}'],
    ['A visitor has a tenth of the mass. How close must it come before stars at the edge get loose?', '=d = r × 0.2^{1/3} = 0.58 r', 'It has to go right through the wheel.'],
    ['What will the night sky look like while Andromeda is merging with us?', 'First a second Milky Way grows across the sky. Then new clusters and pink nebulae everywhere. In the end one smooth, yellowish glow: a big E galaxy.'],
    ['Why were there more crashes in the past?', 'The universe was smaller, so galaxies were closer together. When it was half as wide, there were eight times as many in the same space.'])
  + deep('*Eating now.* The Milky Way is pulling apart a small galaxy in Sagittarius. Its stars make a ring around the whole sky. The ball M54 is probably its heart.', '*Your picture is one frame.* A crash takes a billion years. So astronomers collect many pairs at different stages and put them in order, like stills from many copies of the same film.', '*Toomre’s sums.* In 1972 Alar and Jüri Toomre showed with a few hundred dots on a computer that tails come from tides. What you played with is the same sum.') }
];
const projects = [
{ id: 'shapley', ch: 'home', t: 'Find the centre of the Galaxy', s: 'As Harlow Shapley did in 1918',
  lead: 'You can’t see the middle of the Milky Way. But 161 old balls of stars swarm around it, and those you can.',
  how: p('You look down on the Milky Way from above. The Sun is at the cross. Each dot is a globular cluster at its measured distance. *Gold* ones are in your own photos.')
   + steps('*1.* Move the ring with the two sliders until there are as many clusters on its left as on its right, and as many nearer as further.', '*2.* Then the swarm balances around the ring. That is the centre.')
   + why('Why should they balance?', 'They go round the centre in all directions, and have done so for 12 billion years. If one side had more, it would have evened out long ago.')
   + why('Why is the answer a bit too close?', 'You get about 23,600 light-years. The best value is 26,700. Behind the middle there is dust, and clusters there are hard to find. So a few are missing on the far side, and the balance tips towards us. What you can’t see always changes what you find.')
   + h('What it meant') + p('Before 1918 most astronomers thought that the Sun was near the middle of everything. Shapley saw that nearly all these clusters are in one half of the sky. With one drawing he moved us out to the suburbs.')
   + deep('*He was off by a lot.* Shapley got 50,000 light-years. He used pulsing stars, as in Pulsing stars, but had them too bright. And he didn’t know about dust, which makes things look further away.', '*See for yourself.* On a summer evening count the globular clusters on a star map: a third of them are in Sagittarius and Ophiuchus, around the hidden centre.', '*The data.* Distances by Holger Baumgardt and Eugene Vasiliev, 2021, with the Gaia satellite.') },
{ id: 'unseen', ch: 'halo', t: 'Weigh the invisible', s: 'With real galaxies',
  lead: 'The dots show how fast gas goes round in real galaxies, measured with radio telescopes. Try to explain them with what you can see.',
  how: steps('*1.* Leave the dark matter at zero, and give the stars all the weight you like. The line always falls where the dots don’t.', '*2.* Now set the stars to about 0.5. That is what stars of this colour weigh for their light.', '*3.* Add dark matter until the line goes through the dots.')
   + p('Speeds don’t add up, but their squares do, because $v^2$ goes with the mass:') + eq('v^2 = v_{s}^2 + v_{g}^2 + v_{d}^2') + def(['s, g, d', 'the speeds that stars, gas and dark matter would give alone'])
   + why('How do you know how much the stars weigh?', 'You see how bright they are in infrared. How heavy that is depends on the kind of stars, and that you know from their colour: about half a Sun of mass for a Sun of infrared light. It could be 0.4 or 0.6, but not 2.')
   + why('Why use gas and not stars for the speed?', 'Cold hydrogen reaches two to three times further out than the stars. Out there is almost no light, and that is where the dark matter shows.')
   + h('What to look for') + p('In big galaxies the stars rule in the middle, and dark matter only takes over outside. In the dwarf DDO 154 it is the boss almost everywhere.')
   + deep('*Not the only answer.* With a bit more in the stars and less in the halo, or the other way round, the line fits almost as well. So the total is well known, but the split near the middle isn’t.', '*The shape used here.* A round halo that is even near the centre and thins out as $1 / r^2$ outside. How wide the even part is, Thule chooses for each galaxy.', '*The data.* The SPARC collection, by Federico Lelli, Stacy McGaugh and James Schombert, 2016.') },
{ id: 'tilt', ch: 'forks', t: 'Look at it from above', s: 'Straighten a galaxy in your own photo',
  lead: 'You only ever see a galaxy from one side. But if you know how it is tilted, you can turn it back and look down on it.',
  how: steps('*1.* Turn the oval until it lies along the galaxy.', '*2.* Make it flatter or rounder until it follows the faint outer edge. Don’t look at the bright middle: that is a ball and looks round from everywhere.', '*3.* Choose *From above*.')
   + p('The tilt follows from the sides of the oval. A wheel has some thickness, about a fifth of its width, so the rule gets one more term:') + eq('(\\cos i)^2 = \\frac{(b / a)^2 - 0.04}{0.96}')
   + why('Where do 0.04 and 0.96 come from?', 'Seen exactly from the edge, the galaxy still looks a fifth as thick as it is long. Then $b / a$ is 0.2, its square is 0.04, and the cosine must be 0. From above $b / a$ is 1, and dividing by 0.96 makes the cosine exactly 1.')
   + why('How can a photo be turned back?', 'The tilt has pressed the wheel together in one direction only. So it is enough to stretch it in that direction by $1 / \\cos i$. It is what you do in your head when you see a round plate on a table.')
   + why('Why does it look smeared?', 'Stretching doesn’t add detail. Where 76° pressed four pixels into one, there is only one to stretch. And whatever sticks out of the wheel, like the bright middle and the stars in front, is stretched as well, although it shouldn’t be.')
   + deep('*Which side is nearer?* The oval can’t tell. The dust can: its lanes are darker on the near side, because there they are in front of the bright middle.', '*The best targets.* M33 and M81 work best. M31 is wider than your picture, so fit the oval to the part that you see. M51 and M101 already show us their face.') }
];
Course.list.push({ id: 'galaxies', t: 'Galaxies', s: 'Great wheels of stars, and what holds them', pic: ['M51', 'M31', 'M101'], ch: GAL });
Course.projects.push(...projects);
for (const g of Course.map) { const L = g[1], i = L.findIndex(q => Array.isArray(q) && q[0] === 'Galaxies'); if (i >= 0) L[i] = 'galaxies'; }
})();
