// The Learn tab's fourth journey: Gravity and orbits. Same helpers and rules as course.js.
// Constants: G 6.674e-11, Earth 5.972e24 kg and 6,371 km, IAU 2015 Sun.
(() => {
const { p, h, eq, def, steps, ex, why, tryit, deep, play, ph } = Course.h;
const GRAV = [
{ id: 'fall', t: 'Falling', s: 'What gravity does to anything you drop',
  lead: 'Everything in the sky is falling. To see how that can be, start with something you can drop.',
  body: play('fall')
  + p('Let go of a ball and it speeds up steadily. Each second near Earth’s surface it gains 9.8 metres per second. That gain is the *acceleration* of gravity, $g$.')
  + eq('v = g t') + eq('d = \\frac{1}{2} g t^2') + def(['v', 'the speed after a time $t$'], ['d', 'how far it has fallen'], ['g', '9.8 m/s² on Earth'])
  + why('Why time squared, and why the half?', 'Distance is speed times time. The speed starts at zero and grows evenly to $g t$, so on average it was half of that. Multiply by the time:', '=d = \\frac{g t}{2} × t = \\frac{1}{2} g t^2', 'One $t$ comes from falling for longer. The other comes from going faster by then.')
  + ex('A drop from your hand', 'From 1.5 m:', '=t = \\sqrt{\\frac{2 × 1.5}{9.8}} = 0.55 \\text{ s}', 'On the Moon $g$ is 1.62 m/s², and the same drop takes 1.36 seconds. That is why astronauts seemed to move in slow motion.')
  + h('Heavy and light fall together') + why('Why doesn’t a heavy thing fall faster?', 'Gravity does pull harder on it. But a heavy thing is also harder to get moving, by exactly the same factor. Ten times the pull on ten times the mass gives the same acceleration. The mass cancels.', 'A feather drifts down only because of air. On the Moon in 1971 David Scott dropped a hammer and a feather, and they landed together.')
  + tryit(['How fast is the ball going after falling 1.5 m?', '=v = 9.8 × 0.55 = 5.4 \\text{ m/s}', 'About 12 miles an hour.'],
    ['How far does something fall in the first second?', '=d = \\frac{1}{2} × 9.8 × 1^2 = 4.9 \\text{ m}', 'Remember that number. It comes back in chapter 3.'],
    ['How far in the second second alone?', 'After two seconds it has fallen $4.9 × 4 = 19.6$ m. Take away the first 4.9:', '=19.6 - 4.9 = 14.7 \\text{ m}', 'Three times as far. Galileo noticed this pattern of 1, 3, 5, 7.'],
    ['You throw a ball straight ahead and drop another from the same height. Which lands first?', 'They land together, if the ground is flat. Moving sideways does nothing to falling.'])
  + deep('*Gravity or acceleration?* In a closed box you can’t tell whether you stand on Earth or are being pushed through space at 9.8 m/s². Einstein called this his happiest thought. Followed to its end it says that gravity is not a pull at all but a bending of space and time. For nearly everything in this journey, Newton’s way gives the same numbers.', '*How exactly do they fall together?* A French satellite, MICROSCOPE, let two different metals fall around Earth for months. They matched to about one part in a thousand trillion.', '*Galileo’s trick.* Falling was too quick for his clocks, so he rolled balls down a gentle slope. That slows the same motion down without changing its pattern.') },

{ id: 'newton', t: 'Newton’s law', s: 'One rule for apples and moons',
  lead: 'Newton’s great guess was that the pull on an apple and the pull on the Moon are the same thing.',
  body: play('pull')
  + eq('F = \\frac{G M m}{r^2}') + def(['F', 'the force between two things'], ['M', 'one mass, and $m$ the other'], ['r', 'the distance between their centres'], ['G', 'a fixed number of nature, 6.674 × 10⁻¹¹'])
  + why('Why one over distance squared?', 'Picture the pull as lines spreading out evenly from a planet. At twice the distance the same lines are spread over a ball with four times the surface. So each patch gets a quarter of them. It is the same reason starlight thins with distance squared.')
  + why('Why multiply the masses?', 'Two apples side by side are pulled by Earth twice as hard as one. By the same reasoning, two Earths would pull one apple twice as hard. Doubling either one doubles the force, and that is what multiplying means.')
  + why('Why measure from the centre?', 'Some of Earth is right under your feet and some is on the far side. Newton proved that for a ball the near and far parts balance out, so that it pulls as if all its mass sat at the centre. It took him years to prove it.')
  + h('Gravity at the surface') + p('Put the two chapters together. The force is $m g$, so the small mass cancels:') + eq('g = \\frac{G M}{r^2}')
  + ex('Testing it on the Moon', 'The Moon is 60.3 Earth radii away. So Earth’s pull there should be weaker by', '=60.3^2 = 3,640 \\text{ times}', '=\\frac{9.8}{3,640} = 0.0027 \\text{ m/s}^2', 'The Moon really does curve toward us by that much. You can work it out from its distance and the length of the month. Newton did this sum and found the two “answer pretty nearly”. For the first time, one law covered the ground and the sky.')
  + ph(['M31', 'Gravity reaches across 2.5 million light-years. This galaxy and ours are falling toward each other.'])
  + tryit(['The Space Station is 420 km up. How strong is gravity there?', '=(\\frac{6,371}{6,791})^2 = 0.88', '88% of what you feel. So the astronauts are not floating because gravity is gone. They are falling, as the next chapter explains.'],
    ['Mars has 0.107 of Earth’s mass and 0.532 of its radius. How strong is its gravity?', '=\\frac{0.107}{0.532^2} = 0.38', '38% of ours.'],
    ['Saturn has 95 times Earth’s mass. Why would you weigh about the same at its cloud tops?', 'It is 9.4 times wider, so you are 9.4 times farther from the centre:', '=\\frac{95}{9.4^2} = 1.07'],
    ['How hard do you pull on Earth?', 'Exactly as hard as it pulls on you. It just has so much more mass that you don’t see it move.'])
  + deep('*How strong is $G$?* Very weak. Two people of 70 kg, one metre apart, pull on each other with about 0.3 millionths of a newton, the weight of a small grain of sand. Gravity wins in space only because it never cancels. Electric forces are far stronger, but plus and minus balance out.', '*Inside Earth.* Halfway down only the ball of rock below you pulls. The shell above you pulls equally in all directions and adds nothing. At the centre you would weigh nothing at all.', '*Where Newton falls short.* Mercury’s orbit slowly turns, and 43″ a century of that is more than Newton can explain. Einstein’s theory gives exactly that amount.') },

{ id: 'orbit', t: 'Falling around', s: 'What an orbit really is',
  lead: 'An orbit is a fall that keeps missing the ground.',
  body: play('cannon')
  + p('Newton imagined a cannon on a mountain so high that there is no air. Fire it gently and the ball curves down and lands. Fire it harder and it lands farther away. Fire it hard enough and the ground curves away as fast as the ball falls.')
  + ex('How hard is hard enough?', 'In one second anything falls 4.9 m. Earth’s surface drops away by 4.9 m over a distance $x$ where, by Pythagoras, nearly', '=x = \\sqrt{2 R d}', '=x = \\sqrt{2 × 6,371,000 × 4.9} = 7,900 \\text{ m}', 'So a ball doing 7.9 km each second falls 4.9 m and finds the ground 4.9 m lower. It is as high as before. It goes on like that for ever.')
  + h('The speed of a circle') + eq('v = \\sqrt{\\frac{G M}{r}}')
  + why('Where does that come from?', 'Going round a circle means always turning, and turning is an acceleration toward the middle. It is $v^2 / r$: a faster runner has more speed to turn, and also turns more often, which gives $v$ twice. In an orbit gravity does the turning:', '=\\frac{v^2}{r} = \\frac{G M}{r^2}', 'Multiply by $r$ and take the root.')
  + why('Why is higher slower?', 'Farther out gravity is weaker, so there is less pull to turn you. If you moved as fast as a lower satellite you would fly outward. The Moon, 60 times farther than the Space Station, goes 1 km a second instead of 7.7.')
  + h('How long one lap takes') + eq('T = \\frac{2 π r}{v}')
  + ex('The Space Station', 'Its circle has a radius of 6,791 km and its speed is 7.66 km/s:', '=T = \\frac{2 π × 6,791}{7.66} = 5,570 \\text{ s} = 93 \\text{ minutes}', 'The crew see 15 or 16 sunrises a day.')
  + h('Why astronauts float') + p('They and their ship are falling together at the same rate, so nothing presses on anything. You feel the same for an instant at the top of a roller coaster.')
  + tryit(['A satellite 550 km up: how fast does it go? Compare with the ground-level 7.91 km/s.', 'Speed goes as one over the root of distance:', '=7.91 × \\sqrt{\\frac{6,371}{6,921}} = 7.59 \\text{ km/s}'],
    ['Why do satellites never hang over your town?', 'Any circle around Earth’s centre must cross the equator. Only over the equator, 35,800 km up, does one lap take exactly one turn of Earth.'],
    ['Do heavier satellites orbit faster?', 'No. The satellite’s own mass isn’t in the equation. It cancelled, as in chapter 1.'],
    ['Why launch rockets toward the east, and near the equator?', 'The ground is already moving east, by up to 0.46 km/s. The rocket gets that for free.'])
  + deep('*The turning rule, more carefully.* In a short time $t$ something on a circle turns through an angle $v t / r$. Its speed stays the same but points a little differently, and the change is that angle times $v$. Divide by $t$:', '=a = \\frac{v^2}{r}', '*Slowing down makes you faster.* When thin air drags on a low satellite it loses energy and sinks. In the lower orbit it moves faster. The energy came from falling.', '*Chasing another ship.* If you are behind it and fire forward, you rise, slow down and drop farther back. To catch up you must first brake. Buzz Aldrin wrote his doctoral thesis on this.') },

{ id: 'kepler', t: 'Kepler’s laws', s: 'Ovals, areas and the planets’ years',
  lead: 'Kepler found these three laws in the early 1600s, by eight years of arithmetic on the position of Mars. Newton then showed that gravity explains them all.',
  body: play('ellipse')
  + h('1. Orbits are ovals') + p('The path is an *ellipse*, a stretched circle, with the Sun off to one side at a point called the *focus*. How stretched it is, is the *eccentricity*, $e$. Zero is a circle.')
  + eq('r_{near} = a (1 - e)') + eq('r_{far} = a (1 + e)') + def(['a', 'half the length of the oval, which is also the average of the nearest and farthest distances'])
  + why('Why an oval and not a circle?', 'A circle needs exactly the right speed in exactly the right direction. Go a little too fast and you climb, slowing as you rise, until gravity turns you round and you fall back. With a pull that fades as distance squared, one climb and one fall take exactly one lap. So the path closes on itself, and that closed path is an ellipse.')
  + h('2. Equal areas in equal times') + p('A line from the Sun to the planet sweeps the same area every day. So a planet moves fastest when it is nearest.')
  + why('Why the area?', 'The Sun pulls straight toward itself. That can’t change the planet’s motion *around* the Sun, only in and out. What stays fixed is distance times sideways speed. And in one day the line sweeps a thin triangle whose area is half of just that. Skaters use the same rule when they pull in their arms.')
  + h('3. Far planets have long years') + eq('P^2 = a^3') + def(['P', 'the year of a planet, in Earth years'], ['a', 'its average distance, in Earth distances'])
  + why('Why square and cube?', 'Use the speed from chapter 3. A lap takes $2 π r / v$, and $v$ goes as $1 / \\sqrt{r}$. So a far planet has a longer way to go, by $r$, and also moves slower, by $\\sqrt{r}$:', '=P ∝ r × \\sqrt{r}', 'Square both sides and you have Kepler’s rule.')
  + ex('A year on Mars', 'Its average distance is 1.524 Earth distances:', '=P = \\sqrt{1.524^3} = 1.88 \\text{ years}')
  + ex('Halley’s Comet', 'It returns about every 75 years, so', '=a = 75^{2/3} = 17.8', 'Its eccentricity is 0.967, so it goes from 0.59 to 35 Earth distances. By the second law it is 60 times faster at the near end. It rushes past the Sun in months and spends decades beyond Neptune.')
  + tryit(['Jupiter is 5.2 times farther from the Sun than we are. How long is its year?', '=P = \\sqrt{5.2^3} = 11.9 \\text{ years}'],
    ['A comet has a year of 1,000 years. How big is its orbit?', '=a = 1000^{2/3} = 100', '100 Earth distances on average.'],
    ['Earth’s eccentricity is 0.0167. How much closer are we at our nearest than at our farthest?', '=\\frac{1.0167}{0.9833} = 1.034', '3.4%. That is the 147.1 against 152.1 million km from The seasons.'],
    ['Why is the northern winter a few days shorter than the summer?', 'Earth is nearest the Sun in January, so by the second law it covers that part of its orbit faster.'])
  + deep('*Why the outer numbers are so simple.* In years and Earth distances every constant is hidden, because Earth itself gives $1^2 = 1^3$. In metres and seconds the law reads', '=P^2 = \\frac{4 π^2}{G M} a^3', 'Chapter 7 uses this to weigh things.', '*Kepler’s luck.* Mars has the most stretched orbit of the planets he could study well. Its oval is only half a percent narrower than a circle, but its Sun is clearly off centre. Tycho Brahe’s measurements, made without a telescope, were good to 2′. A circle missed by 8′, and Kepler refused to ignore it.', '*Perfect ovals don’t exist.* The planets also pull on each other. In 1846 Uranus was found to be straying, and from that alone Neptune’s place was worked out before anyone had recognized it.') },

{ id: 'escape', t: 'Energy and escape', s: 'How to leave, and what can’t',
  lead: 'What goes up must come down, unless it goes up fast enough.',
  body: play('escape')
  + p('A thrown ball trades speed for height. Close to the ground the price of each metre is always the same. But gravity fades as you climb, so each kilometre costs less than the last. The whole climb, all the way out, has a finite price.')
  + eq('v = \\sqrt{\\frac{2 G M}{r}}') + p('That is the *escape speed*. It just pays the full price.')
  + why('Where does it come from?', 'Energy of motion is $m v^2 / 2$. The energy it takes to climb from $r$ to very far away is $G M m / r$. That is the pull at the start, $G M m / r^2$, times the distance $r$: a pull that fades as distance squared does as much work over the whole way out as the full pull would over just $r$. Set the two equal:', '=\\frac{1}{2} m v^2 = \\frac{G M m}{r}', 'The small mass cancels again. A pebble and a ship need the same speed.')
  + why('Why is it only 1.41 times orbit speed?', 'Compare it with the circle’s $\\sqrt{G M / r}$. The only difference is the 2, so the ratio is $\\sqrt{2}$. An orbit already pays half the price of leaving. That is why it is said that once you are in orbit you are halfway to anywhere.')
  + ex('Leaving Earth', '=v = 1.414 × 7.91 = 11.2 \\text{ km/s}', 'From the Moon it is 2.4 km/s. The Apollo crews could leave with one small engine, after needing the giant Saturn V to leave here.')
  + h('Why the Moon has no air') + why('What has air to do with escape?', 'Air molecules fly about at hundreds of metres a second, and a few go much faster. If those few beat escape speed, they are gone, and others take their place. After billions of years nothing is left. As a rule of thumb, a gas stays if its usual speed is less than about a sixth of escape speed.', 'Earth keeps oxygen and nitrogen but loses hydrogen. Jupiter, at 60 km/s, keeps everything.')
  + h('When even light can’t leave') + eq('r_s = \\frac{2 G M}{c^2}') + p('Put the speed of light, $c$, in place of $v$ and solve for $r$. Squeeze a mass inside that radius and you have a *black hole*.')
  + ex('Squeezing the Sun', 'It comes to 2.95 km for the Sun, and 9 mm for Earth. Nothing we know of could squeeze Earth that far. A big star’s core, when it dies, can do it to itself.')
  + ph(['M42', 'Hot gas here moves at 10 km/s. The cluster’s escape speed is less, so the nebula is slowly blowing away.'])
  + tryit(['How fast must you go to leave the solar system from Earth’s orbit? Earth itself moves at 29.8 km/s.', '=29.8 × 1.414 = 42.1 \\text{ km/s}', 'Launch in the direction Earth is moving and you already have 29.8 of it.'],
    ['What happens if you launch at 9 km/s, more than orbit speed but less than escape?', 'You get an oval orbit that climbs far out and comes back.'],
    ['How big is a black hole of 4 million Suns?', '=4,000,000 × 2.95 \\text{ km} = 12 \\text{ million km}', 'About 17 times the Sun’s radius. One this heavy sits in the middle of our galaxy.'],
    ['If the Sun turned into a black hole tonight, would Earth be pulled in?', 'No. Its mass and our distance would be the same, so our orbit would be too. We would only freeze.'])
  + deep('*Total energy decides the shape.* Add the energy of motion and the energy of height, counting “very far away” as zero. If the sum is negative you are bound, and your path is an ellipse. At exactly zero it is a parabola, and above zero a *hyperbola* that never returns. The visitor 1I/ʻOumuamua came through in 2017 on a hyperbola, so we knew it came from another star.', '*The right answer for the wrong reason.* The black hole sum above uses Newton where he doesn’t apply. Einstein’s theory happens to give exactly the same radius.', '*Slingshots.* A spacecraft that swings behind a moving planet leaves faster than it came. It steals a little of the planet’s motion. Voyager 2 did it at Jupiter, Saturn and Uranus.') },

{ id: 'tides', t: 'Tides', s: 'When one side is pulled harder',
  lead: 'The Sun pulls on Earth 180 times harder than the Moon does. Yet the Moon makes the bigger tide.',
  body: play('tide')
  + p('Tides come from a *difference* in pull. The near side of Earth is closer to the Moon than the centre is, and the far side is farther away. So the near side is pulled a bit more, and the far side a bit less.')
  + why('Why are there two bulges?', 'All of Earth is falling toward the Moon. The near ocean falls a little faster than the planet, so it runs ahead. The far ocean falls a little slower and gets left behind. Compared with the middle, both sides are stretched outward.', 'Earth turns under the two bulges, so most coasts get two high tides a day, about 12 hours 25 minutes apart. The extra 25 minutes are the Moon moving on.')
  + eq('\\text{tide} ∝ \\frac{M}{d^3}')
  + why('Why the cube, and not the square?', 'The pull goes as $1 / d^2$. The tide is how much that changes as you cross Earth. Far away, one Earth’s width is a smaller part of the whole distance, so the change shrinks by one more factor of $d$. Square times one more makes a cube.')
  + ex('Moon against Sun', 'The Sun has 27 million times the Moon’s mass but is 389 times farther:', '=\\frac{27,100,000}{389^3} = 0.46', 'So the Sun’s tide is a bit less than half of the Moon’s.')
  + h('Spring tides and neap tides') + p('At new and full Moon, the Sun and Moon stretch Earth along the same line, and the tides add. At half Moon they work across each other. The ratio is')
  + eq('\\frac{1 + 0.46}{1 - 0.46} = 2.7')
  + p('That is out in the open sea, where the tide is only about half a metre. The shape of the coast changes it a great deal. In Canada’s Bay of Fundy the water rises 16 m, because the bay sloshes in time with the tide.')
  + h('What tides do to worlds') + p('Earth’s spin drags the bulges slightly ahead of the Moon. They pull it forward, and it climbs 3.8 cm higher every year. The same tug slows Earth’s spin. That is the lengthening day from Day and night.')
  + tryit(['The Moon’s distance changes by 14% from near to far. How much does its tide change?', '=1.14^3 = 1.48', 'Nearly half as much again when it is near.'],
    ['If the Moon were twice as far away, how strong would its tide be?', '=\\frac{1}{2^3} = \\frac{1}{8}'],
    ['High tide is at 3:00p today. When is it tomorrow afternoon?', 'About 50 minutes later, at 3:50p, the same delay as moonrise.'],
    ['Why does the Moon always show us one face?', 'Earth raises a bulge in the Moon’s rock too. Long ago the Moon spun faster, and Earth’s pull on that bulge braked it until it turned just once per lap.'])
  + deep('*The factor of two.* Written out, the stretch across a ball of radius $R$ is', '=\\frac{2 G M R}{d^3}', 'For the Moon on Earth that is 1.1 millionths of a m/s², a ten-millionth of your weight. It moves oceans because it acts on all the water at once.', '*Fire from tides.* Jupiter’s moon Io is as far from Jupiter as our Moon is from us, but Jupiter has 26,000 times the Moon’s mass. Io’s rock flexes by up to 100 m in every lap. The heat makes it the most volcanic world we know.', '*Torn apart.* Inside about 2.4 times a planet’s radius, tides can beat a moon’s own gravity. This is the *Roche limit*. Saturn’s bright rings lie just inside its limit. In 1992 Jupiter pulled the comet Shoemaker–Levy 9 into more than twenty pieces, and in 1994 they hit it one after another.') },

{ id: 'weigh', t: 'Weighing worlds', s: 'Mass from motion',
  lead: 'No one has ever put a planet on a scale. All you need is something going round it, a clock and a ruler.',
  body: play('scale')
  + eq('M = \\frac{4 π^2 a^3}{G P^2}') + def(['M', 'the mass in the middle'], ['a', 'the size of the orbit'], ['P', 'the time for one lap'])
  + why('Why does a lap tell you the mass?', 'A heavier planet pulls harder, so its moon must move faster to keep from falling in. A big orbit done quickly means a lot of mass. This is Kepler’s third law with the constants put back, solved for $M$.', 'The moon’s own mass isn’t in it, as long as it is small. So a pebble would weigh Jupiter just as well.')
  + ex('The Sun', 'Earth is 1.496 × 10¹¹ m away, and one lap takes 3.156 × 10⁷ s:', '=M = \\frac{4 π^2 × (1.496 × 10^{11})^3}{6.674 × 10^{-11} × (3.156 × 10^7)^2}', '=M = 1.99 × 10^{30} \\text{ kg}', 'That is 333,000 Earths.')
  + h('The easy way') + p('In years, Earth distances and Suns, the constants drop out:') + eq('M = \\frac{a^3}{P^2}')
  + why('Why do they vanish?', 'Because for Earth and Sun all three are 1. Any other orbit is then a comparison with ours, and in a comparison the constants cancel.')
  + ex('The black hole in the middle of our galaxy', 'A star called S2 goes round something dark there. Its orbit is 1,035 Earth distances in size, and takes 16.05 years:', '=M = \\frac{1,035^3}{16.05^2} = 4,300,000 \\text{ Suns}', 'All that inside a space smaller than our solar system, and it doesn’t shine. The two groups who followed S2 for decades shared a Nobel Prize in 2020.')
  + h('But who measured G?') + p('Newton never knew $G$, so he could only compare masses. In 1798 Henry Cavendish hung two small lead balls from a wire and brought two large ones near. The wire twisted by a hair. From that he had the pull between things of known mass, and so the mass of Earth: about 6 × 10²⁴ kg. He was within about 1%.')
  + h('Double stars') + p('Two stars circle a point between them. The same equation gives their mass together. The heavier one makes the smaller circle, and that shares it out. Every star mass we know began with a pair like this.')
  + ph(['M81', 'Watch how fast a galaxy’s edge turns and you can weigh it. The answer is far more than all its stars.'])
  + tryit(['Our Moon is 384,400 km away and takes 27.32 days. Use $M = 4 π^2 a^3 / (G P^2)$ to weigh Earth.', '=M = 6.03 × 10^{24} \\text{ kg}', 'That is Earth and Moon together. The Moon is 1.2% of it.'],
    ['Sirius A and B are 20 Earth distances apart on average, and take 50.1 years. What do they weigh together?', '=M = \\frac{20.0^3}{50.1^2} = 3.2 \\text{ Suns}'],
    ['Venus has no moon. How was it weighed?', 'By how much it bent the path of passing spacecraft. The first was Mariner 2, in 1962. Before that people used its small tugs on Earth and Mercury.'],
    ['Io and Callisto have very different orbits. Do they give Jupiter different masses?', 'No, the same one. That is the best test of the law, and the project below lets you make it.'])
  + deep('*Density gives a planet away.* Mass divided by volume tells you what a world is made of. Earth comes to 5.5 times water, so there must be iron below the rock. Jupiter comes to 1.3, so it is mostly hydrogen. Saturn, at 0.7, would float.', '*When the sum goes wrong.* Stars at the edges of galaxies move far too fast for the matter we can see. Either there is unseen mass there, or the law changes at great distances. Most evidence points to the first, and it is called *dark matter*. It gets its own chapter in Galaxies.', '*Planets by their tug.* A planet makes its star circle too, by a little. Jupiter moves the Sun at 12.5 m/s, a good sprint. The first planet around another Sun-like star was found from a wobble like that, in 1995.') }
];

const projects = [
{ id: 'jupiter', ch: 'weigh', t: 'Weigh Jupiter', s: 'From its moons in your photos',
  lead: 'Galileo saw four specks beside Jupiter in 1610. They are in your photos too, and each of them can weigh the planet.',
  how: p('Thule measures how far each moon is from Jupiter in your photo. The angle and Jupiter’s distance that night give kilometres. Then it is this chapter’s rule:') + eq('M = \\frac{4 π^2 a^3}{G P^2}')
   + why('Why isn’t the gap in the photo the size of the orbit?', 'We see the orbits almost edge-on, so a moon swings from side to side in front of and behind Jupiter. Most of the time it looks closer in than it is. Thule knows where in its lap each moon was that night, and divides by the part of the gap you could see. The lap times come from four centuries of watching.')
   + why('Why do the answers differ a little?', 'The distance is cubed. An error of 1% in the gap becomes 3% in the mass. One pixel is about 1% to 3% of a gap here. Averaging several moons brings the errors down, by the square root rule.')
   + deep('*Doing it as Galileo did.* You don’t need the tables. Photograph Jupiter at the same hour for two or three weeks and plot each moon’s place. Each makes a smooth wave. Its height is the orbit’s size and its length is the lap time.', '*The moons are a clock.* They move enough in an hour that their places give the time. In the 1600s people hoped to find their longitude at sea with them. It worked on land, and maps of France were redrawn: the king joked that he had lost more land to his astronomers than to his enemies. Thule uses the same trick to check what time zone the camera’s clock was in.', '*And the speed of light.* In 1676 Ole Rømer saw that Io’s eclipses ran late when Jupiter was far from us. The light had farther to come.') },
{ id: 'swing', ch: 'newton', t: 'Weigh Earth', s: 'With a string, a key and this stopwatch',
  lead: 'A swinging key keeps time by gravity. Time it, and you can work out how hard Earth pulls and how much it weighs.',
  how: eq('T = 2 π \\sqrt{\\frac{L}{g}}') + def(['T', 'the time for one swing, there and back'], ['L', 'the length of the string, to the middle of the key'])
   + why('Why a square root?', 'The key is falling along a curve. From chapter 1, distance goes as time squared, so time goes as the root of distance over $g$. A string four times longer takes only twice as long to swing. The $2 π$ comes in because a swing is one shadow of a steady circle.')
   + why('Why doesn’t the size of the swing matter?', 'Pull it farther out and it has farther to go, but it starts on a steeper part of the curve and moves faster. For small swings the two cancel. Keep it under about 15°.')
   + p('Solve for $g$. Then chapter 2 gives the mass:') + eq('g = \\frac{4 π^2 L}{T^2}') + eq('M = \\frac{g R^2}{G}')
   + why('Why time 20 swings?', 'Your finger is off by perhaps a fifth of a second. On a single swing that would be 10%. Shared among 20 it is half a percent.')
   + deep('*Where the error comes from.* The length counts once and the time twice. For a string of 1 m, half a centimetre is half a percent of $g$. A fifth of a second in 40 is another half percent, doubled to 1%.', '*Gravity isn’t the same everywhere.* It is 9.78 at the equator and 9.83 at the poles, because Earth bulges and spins. In 1672 a clock carried from Paris to South America lost two and a half minutes a day. That was the first sign that Earth isn’t a perfect ball.') },
{ id: 'satellite', ch: 'orbit', t: 'How high is that satellite?', s: 'Time it across the sky',
  lead: 'A low satellite rushes over and a high one strolls. Time one across the top of the sky, and gravity tells you how high it is.',
  how: p('Six fists at arm’s length are about 60° of sky. Something moving at speed $v$ at height $h$ covers that, near the top, in about') + eq('t = \\frac{1.15 h}{v}')
   + why('Why 1.15?', 'Going 30° to each side of straight up makes two right triangles, both $h$ tall. Each is $h \\tan 30°$ wide, and twice that is $1.15 h$. For higher ones Earth’s curve matters a little, and Thule allows for it.')
   + p('Gravity sets the speed for each height, so only one height fits your time:') + eq('v = \\sqrt{\\frac{G M}{R + h}}')
   + why('Why can’t it just fly slower?', 'It would fall. For a circle at a given height there is only one speed. That is what lets a stopwatch act as a ruler.')
   + deep('*How good is it?* Your fists may be off by 10%, and so will be the height. Earth’s own turning adds up to 6%, depending on which way it goes. Passes that don’t go near the top look slower, so they seem too high.', '*When to look.* In the first two hours after dark or the last two before dawn. You are in Earth’s shadow by then and the satellite is still in sunlight. If one fades out halfway across, you have seen it cross into the shadow.') }
];
Course.list.push({ id: 'gravity', t: 'Gravity and orbits', s: 'Falling, orbits, tides and weighing worlds', pic: ['M51', 'M81', 'M31'], ch: GRAV });
Course.projects.push(...projects);
Course.map[0][1][3] = 'gravity';
})();
