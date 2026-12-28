// The Learn tab's sixth journey: How far is it? Same helpers and rules as course.js.
// Cepheids: Benedict et al. 2007. Exploding stars: -19.2 at peak. Expansion: 70 km/s per megaparsec, 21.5 per million light-years.
(() => {
const { p, h, eq, def, steps, ex, why, tryit, deep, play, ph } = Course.h;
const FAR = [
{ id: 'girth', t: 'The size of Earth', s: 'A stick, a shadow and a long walk',
  lead: 'Every distance in the sky rests on one closer to home. The first step was measured over 2,200 years ago, with a stick.',
  body: play('girth')
  + p('In southern Egypt, at noon on the longest day, the Sun shone straight down a deep well. On the same day in Alexandria, about 800 km north, a stick still had a shadow. Eratosthenes saw what that meant: the ground between them is curved.')
  + eq('\\text{around Earth} = \\frac{360°}{θ} × d') + def(['θ', 'the angle between a stick’s shadow line and straight down'], ['d', 'the distance between the two places'])
  + why('Why is the shadow’s angle the same as the angle at Earth’s centre?', 'The Sun is so far away that its light reaches both places along parallel lines. Now imagine the stick and the well carried on down until they meet at Earth’s centre. The stick’s line crosses two parallel lines: the sunbeam at its tip, and the well. A line that crosses two parallel lines makes the same angle with both.')
  + why('Why 360 over the angle?', 'The walk from one city to the other covers θ degrees of a full circle. If it covers a fiftieth of the circle, the whole circle is fifty such walks.')
  + ex('Eratosthenes', 'The angle was 7.2°:', '=\\frac{360}{7.2} × 800 = 40,000 \\text{ km}', '=R = \\frac{40,000}{2 π} = 6,370 \\text{ km}', 'The true figure is 40,008 km pole to pole. He counted in stadia and nobody is sure how long his were, so he may have been this close or 15% off.')
  + h('On to the Moon') + eq('d = \\frac{R}{\\sin p}') + def(['p', 'how far the Moon shifts against the stars between Earth’s middle and its edge'])
  + why('Why does the size of Earth give the Moon’s distance?', 'Hold up a finger and close one eye, then the other. The finger jumps because your eyes are apart. Two people on opposite sides of Earth are a much wider pair of eyes, and for them the Moon jumps. Earth’s radius is one side of a long thin triangle, and the Moon is at the far tip.')
  + ex('The Moon', 'The shift is 57′, or 0.95°:', '=d = \\frac{6,371}{\\sin 0.95°} = 384,000 \\text{ km}')
  + ph(['Moon', 'Its light took 1.3 seconds to reach your camera. It is the only thing in the sky people have been to.'])
  + tryit(['You drive 111 km due north. How much higher does the North Star stand?', '=\\frac{111}{40,000} × 360 = 1.0°'],
    ['On Mars, whose radius is 3,390 km, how far apart must two sticks be for a difference of 7.2°?', '=\\frac{7.2}{360} × 2 π × 3,390 = 426 \\text{ km}'],
    ['Could Eratosthenes’ result also fit a flat Earth with a nearby Sun?', 'With two sticks, yes: a Sun about 6,300 km up would do. A third stick settles it, because the angles then only fit a curve.'],
    ['Why was it done on the longest day?', 'Any day works, if both shadows are measured at local noon. That day was easy because one of the angles was zero.'])
  + deep('*The Moon without leaving home.* You don’t need a friend abroad. Earth’s spin carries you thousands of kilometres in a few hours, so the Moon shifts against the stars during one night. The project How far is the Moon? caught this as a change in its size.', '*A first try at the Sun.* Around 270 BC Aristarchus used the angle between the half Moon and the Sun. He got 19 times the Moon’s distance. The truth is 389. The method was right, but the angle is 89.85°, and he took 87°. A small slip in an angle near 90° makes an enormous one in the distance.') },

{ id: 'echo', t: 'The distance to the Sun', s: 'An echo from Venus',
  lead: 'For a long time everyone knew the shape of the solar system, but not its size. It was a perfect map with no scale on it.',
  body: play('echo')
  + p('Kepler’s third law turns the length of a planet’s year into its distance, but only compared with ours. Venus is 0.723 Earth distances from the Sun. In kilometres, nobody knew. One real distance, anywhere on the map, would settle all of them.')
  + h('The echo') + eq('d = \\frac{c t}{2}') + def(['c', 'the speed of light, 299,792 km/s'], ['t', 'the time until the echo comes back'])
  + why('Why divide by two?', 'The signal goes there and back. The time is for both trips, and you want one.')
  + why('Why not send it to the Sun?', 'The Sun has no hard surface to send back a clean echo, and it roars with radio noise of its own. Venus is solid under its clouds, and radio waves go through clouds.')
  + ex('Venus at its nearest', 'In 1961 radio pulses came back after about 276.4 seconds:', '=d = \\frac{299,792 × 276.4}{2} = 41.4 \\text{ million km}', 'On the map that gap is $1 - 0.723 = 0.277$, so', 'Earth’s own distance is 1 on the map:', '=\\frac{41.4}{0.277} = 149.6 \\text{ million km}')
  + p('This length is so useful that it has a name, the *astronomical unit*, or AU.')
  + h('How it was done before radio') + p('Now and then Venus crosses the face of the Sun. Seen from two far-apart places on Earth it takes slightly different paths across. That is the finger trick again. In 1769 people sailed as far as Tahiti and Siberia to time it. They came within about 2% of today’s value.')
  + ph(['Sun', 'Its light left 8.3 minutes before the shutter opened.'])
  + tryit(['How long does an echo from the Moon take, at 384,400 km?', '=t = \\frac{2 × 384,400}{299,792} = 2.56 \\text{ s}', 'You can hear this gap in the Apollo radio talk.'],
    ['Jupiter is 5.2 AU from the Sun. How far is it from us at its nearest?', '=(5.2 - 1) × 149.6 = 628 \\text{ million km}'],
    ['How long does sunlight take to reach Neptune, at 30.1 AU?', '=30.1 × 8.32 = 250 \\text{ minutes}', 'Just over four hours.'],
    ['The echo time is measured to a millionth of a second. How exact is the distance?', '=\\frac{299,792 × 0.000001}{2} = 0.15 \\text{ km}', '150 metres.'])
  + deep('*Lasers on the Moon.* Apollo crews left mirrors there. A laser pulse sent to them comes back after 2.5 seconds, and the timing gives the distance to about a millimetre. That is how we know the Moon is leaving by 3.8 cm a year.', '*A fixed number.* Since 2012 the astronomical unit isn’t measured any more. It is 149,597,870,700 metres by definition, and so is the speed of light, 299,792,458 m/s.', '*Why the echo is so faint.* The pulse spreads out on the way there, by distance squared, and again on the way back. So it falls as distance to the fourth power. The 1961 echo was less than a billionth of a billionth of what was sent.') },

{ id: 'jump', t: 'Stars that shift', s: 'Our orbit as a pair of eyes',
  lead: 'Look at a star in January and again in July. You have moved 300 million kilometres, and the nearest stars have moved too, by almost nothing.',
  body: play('jump')
  + p('Your two eyes see a finger in different places. That shift is called *parallax*. Astronomers use Earth’s orbit as the pair of eyes, half a year apart, with far-off stars as the background.')
  + eq('d = \\frac{1}{p}') + def(['d', 'the distance in *parsecs*. One is 3.26 light-years'], ['p', 'half the full shift, in arcseconds (″)'])
  + why('Why is it so simple?', 'The unit was made to fit. At a certain distance the gap from Earth to Sun looks 1″ wide, and that distance is called one parsec. Twice as far, it looks half as big. So one is just the other turned upside down.')
  + why('Why is a parsec 3.26 light-years?', '1″ is a 206,265th of the angle whose arc is as long as its radius. So a parsec is 206,265 times our distance from the Sun. Light covers that distance in 8.32 minutes:', '=\\frac{206,265 × 8.32}{60 × 24 × 365.25} = 3.26 \\text{ years}')
  + ex('The nearest star', 'Proxima Centauri has a parallax of 0.768″:', '=d = \\frac{1}{0.768} = 1.30 \\text{ parsecs}', '=1.30 × 3.26 = 4.2 \\text{ light-years}', 'And 0.768″ is a quarter seen from 6.5 km away.')
  + h('Why it took until 1838') + p('The Greeks looked for this shift and didn’t find it. Some took that as proof that Earth stands still. The other answer was that the stars are unbelievably far away. Friedrich Bessel settled it with the star 61 Cygni, whose shift is 0.29″.')
  + p('The Gaia satellite has now done it for over a billion stars. At its best it measures 0.00002″. That is a human hair seen from 700 km.')
  + why('Why does the method give out?', 'The shift gets smaller with distance, but the error of the measurement stays the same. At 10 parsecs an error of 0.001″ is 1%. At 1,000 parsecs the whole shift is only 0.001″, so you know next to nothing. Beyond that we need another way.')
  + ph(['M44', 'Gaia measured each of these stars. Their shift is 0.0054″, so they are 605 light-years away. The project in the next chapter gets this from the stars’ colours.'])
  + tryit(['Vega’s parallax is 0.130″. How far is it?', '=\\frac{1}{0.130} = 7.7 \\text{ parsecs} = 25 \\text{ light-years}'],
    ['A star is 100 light-years away. What is its parallax?', '=\\frac{3.26}{100} = 0.033″'],
    ['From Neptune’s orbit, 30 times wider than ours, how much better could you do?', '30 times: the same star would shift 30 times as much. But half a lap would take 82 years.'],
    ['One pixel in your Dwarf photos is 4″. Could you see Proxima shift?', 'It moves 1.5″ in all, a bit over a third of a pixel. A star’s middle can be found to a small part of a pixel, so it is just possible in principle. It would take a careful year, and the southern sky.'])
  + deep('*Stars also drift.* Every star is really moving, and the nearest go faster than their parallax. Barnard’s Star slides 10″ a year. So the path in the sky is a wavy line: the waves are us and the slope is the star.', '*A trap.* If you pick only stars with a large measured parallax, you also collect some that are really farther but whose errors made them look near. On average your sample seems closer than it is. Every good catalogue study has to correct for this.', '*Why the background isn’t needed.* The far stars shift a little too. Gaia gets around that by watching two directions at a wide angle at once, and solving for all the stars together.') },

{ id: 'lamp', t: 'Known lamps', s: 'If you know how bright it is, you know how far',
  lead: 'A distant streetlight looks faint, but you know it isn’t a candle. If you know what a lamp gives off, its faintness tells you how far it is.',
  body: play('lamp')
  + eq('m - M = 5 \\log \\frac{d}{10}') + def(['m', 'how bright it looks, in magnitudes. Bigger is fainter'], ['M', 'how bright it would look from 10 parsecs'], ['d', 'its distance in parsecs'])
  + why('Why five times a log?', 'Light thins as distance squared, so 10 times farther is 100 times fainter. Five magnitudes are defined as exactly 100 times. So each factor of ten in distance is five magnitudes, and counting factors of ten is what a log does.')
  + why('Why ten parsecs?', 'Only because one had to be chosen. Put every star at the same distance and you compare the stars, not their places. From 10 parsecs the Sun would be a dim star of magnitude 4.8.')
  + p('Turn it round for the distance:') + eq('d = 10 × 10^{(m - M) / 5}')
  + h('But how do you know the lamp?') + p('From the light itself. A star’s colour gives its temperature. And most stars, for most of their lives, follow one line: the hotter, the brighter. That line is the *main sequence*. So a colour gives you $M$.')
  + why('Why is one star not enough?', 'Any single star may be a pair, or old and swollen, or just a bit odd. But a cluster is hundreds of stars at the same distance. Plot them all and the line shows clearly. Then slide it up or down until it lies on the line for near stars. The slide is $m - M$.')
  + ex('The Beehive', 'Its line has to be moved by 6.34 magnitudes:', '=d = 10 × 10^{6.34 / 5} = 185 \\text{ parsecs}', '=185 × 3.26 = 605 \\text{ light-years}')
  + h('Dust spoils it') + p('Dust makes a star look fainter, and so farther. But it also makes it redder, and that gives it away. The amount of reddening tells you how much to take off, as in Reddened by dust.')
  + ph(['M44', 'All its stars are at nearly the same distance. That is what makes a cluster such a good ruler.'])
  + tryit(['A star with $M = 4.8$, like the Sun, looks like magnitude 9.8. How far is it?', 'The difference is 5, so ten times 10 parsecs: 100 parsecs, or 326 light-years.'],
    ['Sirius looks like magnitude −1.46 and is 2.64 parsecs away. What is its $M$?', '=M = -1.46 - 5 \\log 0.264 = 1.43', 'So it is about 23 times brighter than the Sun.'],
    ['You are wrong about $M$ by half a magnitude. How wrong is the distance?', '=10^{0.5 / 5} = 1.26', '26%. That is why everyone wants better lamps.'],
    ['Unseen dust dims a cluster by 1 magnitude. Do you put it too near or too far?', 'Too far, by $10^{1/5} = 1.58$ times.'])
  + deep('*What the line depends on.* Stars richer in iron are a little brighter at the same colour. If you ignore that, clusters come out up to 10% off. The Beehive has more iron than the Sun, by a third or more.', '*Rungs of a ladder.* We trust the main sequence because parallax gave us the true brightness of near stars. Each method is set by the one below it. That makes it a *distance ladder*, and a mistake low down moves everything above it.') },

{ id: 'pulse', t: 'Pulsing stars', s: 'The rule Henrietta Leavitt found',
  lead: 'Some giant stars swell and shrink like clockwork. The slower they beat, the brighter they are. That one rule opened up the universe.',
  body: play('pulse')
  + p('They are called *Cepheids*, after Delta Cephei. Between 1908 and 1912 Henrietta Leavitt studied dozens of them in the Small Magellanic Cloud, a little galaxy beside ours. All of them are at about the same distance, so the ones that looked brighter really were. She saw that these were also the slower ones.')
  + eq('M = -2.43 (\\log P - 1) - 4.05') + def(['P', 'the time for one beat, in days'], ['M', 'the average true brightness, in magnitudes'])
  + why('What do the numbers mean?', 'Start with a star that beats in 10 days. Then $\\log P = 1$ and the bracket is zero. So the −4.05 is the brightness of a 10-day star, 3,600 Suns. The −2.43 says how much each factor of ten adds. The numbers come from ten Cepheids with a parallax from the Hubble telescope.')
  + why('Why does a brighter star beat more slowly?', 'A brighter Cepheid is a bigger and puffier one. The beat is the star falling in and bouncing back. It is like a pendulum: weak gravity and a long way to go make it slow. For any ball of gas the time goes as one over the root of its density.')
  + why('Why does it beat at all?', 'Any other star would stop, like a bell. These have a layer of helium at just the right depth. When it is squeezed it goes cloudy and traps heat, so it pushes outward. When it has spread out it clears, the heat escapes, and it falls back. It works like the valve of an engine.')
  + ex('Delta Cephei', 'It beats in 5.37 days:', '=M = -2.43 (0.730 - 1) - 4.05 = -3.39', 'Its average is magnitude 3.95, and dust takes 0.25 of that:', '=m - M = 3.95 - 0.25 + 3.39 = 7.09', '=d = 10 × 10^{7.09 / 5} = 262 \\text{ parsecs} = 854 \\text{ ly}', 'Hubble’s parallax gives about 890.')
  + h('The star that made the universe bigger') + p('In 1923 Edwin Hubble found a Cepheid in the Andromeda “nebula”. It beat in 31 days, so it had to be 11,000 times brighter than the Sun. Yet it was so faint that it had to be far outside our galaxy. So Andromeda was a galaxy of its own.')
  + ph(['M31', 'Hubble’s star, V1, is in this galaxy. At about magnitude 19 it is too faint for a small telescope, even over several hours.'])
  + tryit(['A Cepheid beats in 31.4 days. What is its true brightness?', '=M = -2.43 (1.497 - 1) - 4.05 = -5.26'],
    ['Andromeda has $m - M = 24.4$. How bright should that star look?', '=m = 24.4 - 5.26 = 19.1'],
    ['You mistake a 10-day Cepheid for a 20-day one. How far off is its distance?', 'The brightness is off by $2.43 × \\log 2 = 0.73$ magnitudes:', '=10^{0.73 / 5} = 1.40', '40% too far. So the beat has to be right.'],
    ['Why use the average brightness, and not the brightest moment?', 'Either would work if you always did the same. The average uses every measurement, so single errors matter less.'])
  + deep('*Two kinds, one big mistake.* There are older, lighter Cepheids that are about 1.5 magnitudes fainter at the same beat. Until the 1940s nobody knew. When Walter Baade sorted them out, the distance to Andromeda doubled overnight, and with it the size of the whole universe.', '*Smaller cousins.* RR Lyrae stars beat in about half a day and are all close to 50 Suns. They are fainter but far more common, and are how we measure the globular clusters.', '*Leavitt’s share.* She was paid 30 cents an hour at Harvard and wasn’t free to choose her own work. She died in 1921. A Swedish mathematician wanted to put her up for the Nobel Prize a few years later, not knowing it was too late.') },

{ id: 'boom', t: 'Exploding stars', s: 'Lamps you can see across the universe',
  lead: 'For a few weeks one dying star can outshine billions of others. One kind always reaches nearly the same brightness.',
  body: play('boom')
  + p('A *white dwarf* is the core left by a star like the Sun: as heavy as the Sun, but the size of Earth. If it gains enough from a companion, its carbon lights all at once and the whole star is blown apart. This is called a *type Ia* supernova.')
  + why('Why are they all so alike?', 'They all start from nearly the same thing. A white dwarf can’t weigh more than 1.4 Suns without giving way. So each has about the same fuel, and burns it completely. Its glow then comes from about half a Sun’s worth of radioactive nickel made in the blast.')
  + eq('M = -19.2') + p('That is about 4 billion Suns at the peak.')
  + why('Are they exactly the same?', 'No, they differ by a factor of two or so. But the brighter ones fade more slowly. Watch one for two weeks after the peak, see how much it fades, and you can correct for it. After that each one gives a distance good to about 7%.')
  + ex('The Pinwheel, 2011', 'One went off in M101 and reached magnitude 10.0:', '=m - M = 10.0 + 19.2 = 29.2', '=d = 10 × 10^{29.2 / 5} = 6.9 \\text{ million parsecs}', 'That is 23 million light-years. Cepheids in the same galaxy say 21.')
  + ph(['M101', 'The light in your photo left before there were any great apes. For three weeks in 2011 you could have found the new star with the Dwarf.'])
  + h('How far do they reach?') + p('Cepheids can be followed out to about 130 million light-years with the biggest telescopes. These explosions are 14 magnitudes brighter, so they can be followed across most of the universe. The most distant so far went off over 10 billion years ago.')
  + why('What did they show?', 'In 1998 two teams found that distant ones were about 25% fainter than they should have been. So they were farther away than anyone had expected, which means the universe isn’t slowing down as it grows. It is speeding up. The unknown cause was named *dark energy*.')
  + tryit(['How bright would a type Ia get in Andromeda, with $m - M = 24.4$?', '=m = 24.4 - 19.2 = 5.2', 'You could see it without a telescope. One did in 1885, though it was an odd, faint one and got to about 6.'],
    ['How much brighter is it than a Cepheid of $M = -5$?', 'The difference is 14.2 magnitudes:', '=100^{14.2 / 5} = 480,000 \\text{ times}'],
    ['And how many times farther away can you see it?', '=\\sqrt{480,000} = 690 \\text{ times}'],
    ['In a galaxy like ours one goes off about every 300 years. How do astronomers find thousands of them?', 'They photograph hundreds of thousands of galaxies every few nights, and let a computer look for a new dot.'])
  + deep('*What sets them off is still argued.* It may be gas pulled from a companion, or two white dwarfs spiralling into each other. That matters: if the mix was different long ago, the lamp was too.', '*The other kind.* Heavy stars also explode, when their cores collapse. Those vary a lot in brightness, so they make poor lamps. The journey How stars end has both.', '*The stretch in time.* Far ones seem to go off in slow motion. If the light was stretched to twice its length on the way, a rise of 18 days takes 36. That is one of the best proofs that space itself is growing.') },

{ id: 'stretch', t: 'The top of the ladder', s: 'Distance from the colour of galaxies',
  lead: 'Nearly every galaxy is moving away from us. The farther it is, the faster it goes, so its speed is a ruler.',
  body: play('stretch')
  + eq('z = \\frac{Δλ}{λ}') + def(['z', 'the *redshift*'], ['λ', 'the wavelength a line has in the lab'], ['Δλ', 'how much longer it is when it reaches us'])
  + p('Hydrogen always shines and absorbs at the same colours. In the light of a galaxy the same pattern turns up, moved toward red. For small shifts the speed is the shift times the speed of light:')
  + eq('v = c z') + eq('d = \\frac{v}{H_0}') + def(['H_0', 'the *Hubble constant*, about 21.5 km/s for each million light-years'])
  + why('Why does speed go with distance?', 'Think of raisins in rising dough. In an hour everything doubles. A raisin 1 cm away is now at 2 cm and has moved 1 cm. One that was 5 cm away is at 10 and has moved 5. No raisin is at the centre, and each sees the same thing.')
  + why('Why is light stretched?', 'The space it travels through grows on the way, and the wave grows with it. A redshift of 0.1 means that everything in the universe has grown by 10% since the light set out.')
  + ex('The Coma cluster', 'Its lines are shifted by 0.0231:', '=v = 299,792 × 0.0231 = 6,930 \\text{ km/s}', '=d = \\frac{6,930}{21.5} = 322 \\text{ million light-years}')
  + h('The whole ladder') + p('Each rung is set by the one below: Earth’s size, the Sun’s distance, parallax for near stars, main sequences and Cepheids, exploding stars, and then redshift for everything else.')
  + why('Why not skip straight to the top?', 'A redshift gives only a speed. To turn it into a distance you need $H_0$, and that has to come from galaxies whose distance you already know. That is the job of all the other rungs.')
  + h('A crack in it') + p('Climb this ladder and $H_0$ comes out near 22.4. Work it out from the oldest light in the universe, and it is 20.7. The gap is 8%, and each side says it is good to 1 or 2%. Either there is an error that nobody has found, or something is missing from our picture. It is one of the big open questions.')
  + ph(['M51', 'It moves away at about 460 km/s. The rule alone would put it at 21 million light-years. Better methods say 28, because its own drift spoils so small a speed.'])
  + tryit(['A galaxy’s hydrogen line has moved from 656.3 to 669.4 nm. How far is it?', '=z = \\frac{13.1}{656.3} = 0.0200', '=v = 5,980 \\text{ km/s}', '=d = \\frac{5,980}{21.5} = 278 \\text{ million light-years}'],
    ['Andromeda is coming toward us at 110 km/s. Is the rule wrong?', 'No. It is only 2.5 million light-years away, where the expansion gives just 54 km/s. The pull between our two galaxies won long ago.'],
    ['Galaxies have their own drift of about 300 km/s. How far out must you go for that to be under 5%?', 'The speed must be over $300 / 0.05 = 6,000$ km/s:', '=\\frac{6,000}{21.5} = 280 \\text{ million light-years}'],
    ['If every distance grew at today’s speed all along, how long has it been growing?', 'One million light-years at 21.5 km/s. A light-year is 9.46 × 10¹² km:', '=\\frac{9.46 × 10^{18}}{21.5} = 4.4 × 10^{17} \\text{ s}', 'That is 14 billion years, very near the true age of 13.8.'])
  + deep('*Which distance?* The light from a galaxy at $z = 1$ travelled for about 8 billion years. By now the galaxy is 11 billion light-years away. For close galaxies the two hardly differ, but far out you must say which you mean.', '*Ripples as rulers.* When two neutron stars collide, the shape of their gravitational waves tells how strong they were at the start. That gives a distance with no ladder at all. The first, in 2017, gave an $H_0$ between the two camps, but not yet well enough to choose.', '*Where the rule comes from.* It was Georges Lemaître in 1927 and Edwin Hubble in 1929 who joined speeds with distances. The speeds were mostly Vesto Slipher’s, from years of patient work. Hubble’s first value was seven times too big, because his Cepheids were of two kinds.') }
];

const projects = [
{ id: 'slide', ch: 'lamp', t: 'How far is the Beehive?', s: 'Slide its stars onto the line',
  lead: 'This is how star clusters were measured before satellites. All you need is the colour and brightness of its stars, and one photo holds both.',
  how: p('The band is where ordinary stars would lie at a distance of 10 parsecs. Move it down until your stars lie on it. The number of magnitudes you moved it gives the distance:') + eq('d = 10 × 10^{(m - M) / 5} \\text{ parsecs}')
   + why('Which stars should lie on the band?', 'Most of them, on its lower part. Those above it on the right are giants, or pairs that count as one. A pair of equal stars is 0.75 magnitudes above the line. So lay the band where the stars crowd most, and don’t let the ones above pull it up.')
   + why('Why is dust not in the sum?', 'Thule takes it off first, using the known dust for each cluster. For the Beehive there is almost none.')
   + why('How far off can it be?', 'If you are wrong by 0.2 magnitudes, the distance is wrong by $10^{0.2/5} = 1.10$, so 10%.')
   + deep('*Where the band comes from.* It is the average of five other clusters whose distances Gaia measured by parallax. That is the rung below on the ladder.', '*How it did.* With 60 stars from one real 90-second Dwarf photo, a computer fit gave 567 light-years. Gaia says 605. With Gaia’s own stars, the five clusters that aren’t part of the band all came within 12%.') },
{ id: 'cepheid', ch: 'pulse', t: 'Follow a pulsing star', s: 'Delta Cephei, with only your eyes',
  lead: 'It changes from magnitude 3.5 to 4.4 and back in under six days. You can see that without a telescope. After about 14 clear nights you can work out how far away it is.',
  how: p('Beside it are two stars that don’t change. Zeta is magnitude 3.4, about as bright as Delta ever gets. Epsilon is 4.2, close to its faintest. Each clear night, judge where Delta lies between them.')
   + why('How do you judge a magnitude by eye?', 'Look from one star to the other a few times. If Delta is halfway, it is 3.8. If it is a quarter of the way from Zeta to Epsilon, it is 3.6. With practice people get within 0.1 or 0.2.')
   + why('What does the slider do?', 'It folds your nights on top of each other. With the wrong beat they make a cloud. With the right one they fall on a single curve: a quick rise and a slow fall.')
   + p('Then the beat gives the true brightness, and the average gives the distance:') + eq('M = -2.43 (\\log P - 1) - 4.05') + eq('d = 10 × 10^{(m - 0.25 - M) / 5}')
   + why('What is the 0.25?', 'The light that dust takes away on the way here.')
   + deep('*You are in good company.* John Goodricke, 19 years old and deaf, found this star’s beat by eye in 1784. He was right to within about ten minutes. It is 5 days, 8 hours and 47 minutes.', '*How it was tested.* On made-up nights with errors of 0.15 magnitudes, spread as clear nights really are. With 14 nights it found the right beat 98 times in 100, with 10 nights 80. It hasn’t been tried on a real sky.', '*With the Dwarf.* Thule’s star brightness reports include fainter Cepheids that suit a camera, such as X Cygni.') },
{ id: 'thumb', ch: 'jump', t: 'Measure with your thumb', s: 'Parallax from your window',
  lead: 'You can find the distance of a far-off house with the same trick that gives the distance of stars.',
  how: steps('*1.* Hold out your arm with your thumb up. Close your left eye and put your thumb on something far away.', '*2.* Keep still, and swap eyes. Your thumb jumps sideways.', '*3.* Guess how many metres it jumped over there. Use things you know: a car is 4.5 m long, a door 0.9 m wide, a storey 3 m high.')
   + eq('d = \\text{jump} × \\frac{\\text{arm}}{\\text{eyes}}')
   + why('Why does that work?', 'Two lines run from your eyes, cross at your thumb, and go on to the far scene. That makes two triangles of the same shape, one tiny and one huge. In the small one the length is about ten times the width. So it is in the big one too.')
   + why('And the stars?', 'Swap the parts. Your eyes become Earth in January and July, 300 million km apart. Your thumb becomes the near star.')
   + deep('*Where the error is.* Your arm and eyes are known to a few percent. The jump is a guess, perhaps 20% off, and so the distance will be too. Astronomers also spend nearly all their effort on that angle.', '*Soldiers and sailors* have used this for centuries, with the rule “times ten”. Check yours against a map.') }
];
Course.list.push({ id: 'far', t: 'How far is it?', s: 'From the size of Earth to exploding stars', pic: ['M101', 'M31', 'M44'], ch: FAR });
Course.projects.push(...projects);
Course.map[1][1][1] = 'far';
})();
