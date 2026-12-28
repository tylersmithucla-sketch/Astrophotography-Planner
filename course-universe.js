// The Learn tab's twelfth and last journey: The universe. Same helpers and rules as course.js.
// Expansion 20.7 km/s per million light-years, matter 0.315, dark energy 0.685, glow 2.725 K (Planck 2018).
// Exploding stars: Pantheon+ (Scolnic et al. 2022, Brout et al. 2022). Background galaxies: OpenNGC.
(() => {
const { p, h, eq, def, steps, ex, why, tryit, deep, play, ph } = Course.h;
const UNI = [
{ id: 'night', t: 'Why is the night dark?', s: 'The simplest question with the biggest answer',
  lead: 'It sounds like a child’s question. But if the universe were endless and had always been there, the whole sky would be as bright as the Sun.',
  body: play('night')
  + p('Stand in a small wood and you see fields between the trunks. In a big enough forest you see only trunks, whichever way you look. Stars should do the same. Far enough out, every line of sight should end on a star.')
  + eq('l = \\frac{1}{n σ}') + def(['l', 'how far you see, on average, before something is in the way'], ['n', 'how many things there are in each unit of space'], ['σ', 'how big a target each one is'])
  + why('Where does that come from?', 'Walk a distance $l$ along a line. You hit everything whose middle is closer to the line than its own radius. That is a tube with cross-section $σ$ and volume $σ l$. It holds $n σ l$ things. You expect the first hit when that number is 1.')
  + ex('A forest', 'On flat ground, use the width of a trunk in place of its area. With 0.05 trees on each square metre, each 0.4 m wide:', '=l = \\frac{1}{0.05 × 0.4} = 50 \\text{ m}')
  + h('Far stars are faint. Doesn’t that help?')
  + why('It doesn’t, and here is why', 'Cut space into shells of the same thickness, like an onion. A shell twice as far has 4 times the area, so 4 times the stars. Each looks 4 times fainter. The two cancel. Every shell sends you the same light, so with endless shells you get endless light, until near stars hide the far ones.')
  + ex('The real sky', 'There are about $3 × 10^{-11}$ stars in a cubic light-year, averaged over all space. A star like the Sun covers $1.7 × 10^{-14}$ square light-years:', '=l = \\frac{1}{3 × 10^{-11} × 1.7 × 10^{-14}}', '=l = 2 × 10^{24} \\text{ light-years}')
  + p('So you would have to see two million billion billion light-years to find a star in every direction. We see 13.8 billion years of light, over a hundred thousand billion times too little.')
  + p('*The night is dark because the universe has a beginning.* Light from farther out hasn’t had time to get here, and stars haven’t shone long enough to fill the sky.')
  + ph(['M51', 'The dark between the stars isn’t a wall. Your line of sight goes on through it, almost always without touching anything, back to the beginning.'])
  + tryit(['In a second forest the trees are half as wide, but there are twice as many. How far do you see?', '50 metres again. Only $n × σ$ counts.'],
    ['If every line of sight did end on a Sun, how bright would our sky be? The Sun covers 1/185,000 of it.', '185,000 times as bright as sunlight. The oceans would boil away.'],
    ['Couldn’t dust just block the far stars?', 'Not for ever. It takes in the light and warms up, until it glows as brightly as what it hides.'],
    ['What does a universe 1,000 times as old and full of living stars look like at night?', 'Still dark. A thousand times more than almost nothing is almost nothing. You need a hundred thousand billion times.'])
  + deep('*An old puzzle.* Kepler worried about it in 1610, and it is named after Heinrich Olbers, who wrote about it in 1823. The first good answer came from a poet. In 1848 Edgar Allan Poe suggested that the light from the farthest stars had not reached us yet.', '*It isn’t quite dark.* Every line of sight does end on something hot: the glowing gas of the early universe. It once shone as brightly as a star. Space has stretched its light a thousand times since then, right out of what eyes can see. You will meet it in The oldest light.') },

{ id: 'grow', t: 'Space that grows', s: 'No middle, no edge',
  lead: 'All far galaxies move away from us. It looks as if we were in the middle. We aren’t, and nobody is.',
  body: play('grow')
  + p('Choose another galaxy as home. The picture is the same from there: everything moves away, and twice as far means twice as fast. The galaxies hardly move. The space between them grows.')
  + eq('a = \\frac{1}{1 + z}') + def(['a', 'the size of the universe then, if today is 1'], ['z', 'the redshift of the light that left then'])
  + why('Why does redshift tell the size?', 'A light wave on its way grows along with space. If its wave is twice as long when it gets here, all distances have doubled since it left. The new length over the old one is $1 + z$. So the universe was $1 / (1 + z)$ of today’s size.')
  + ex('The brightest quasar', '3C 273 has a redshift of 0.158:', '=a = \\frac{1}{1.158} = 0.86', 'When this light set out, everything was 14% closer together. That was 2 billion years ago. An 8-inch telescope shows it as a faint star.')
  + ex('Among the farthest galaxies known', 'The Webb telescope has found galaxies at a redshift of 14:', '=a = \\frac{1}{15} = 0.067', 'The universe was a fifteenth of its size and about 300 million years old.')
  + h('Three things that sound wrong')
  + why('What does it grow into?', 'Into nothing. Growing means that the distances between things get longer. It doesn’t need an outside. If space is endless now, it was endless before, only more tightly packed.')
  + why('Do we grow too?', 'No. You are held together by forces between atoms, the solar system by the Sun, and the Milky Way by its own gravity. Where something holds on, the stretching has lost. It wins only between groups of galaxies.')
  + why('Can galaxies go away faster than light?', 'Yes. Nothing can overtake light on its way through space. But space itself may grow at any rate. With 20.7 km/s for each million light-years, light speed is reached at', '=\\frac{299,792}{20.7} = 14,500 \\text{ million light-years}')
  + ph(['M101', 'Its light took 21 million years. In that time all far distances grew by about 0.15%.'])
  + tryit(['A line of hydrogen leaves at 121.6 nm and arrives at 1,824 nm. How big was the universe?', '=1 + z = \\frac{1,824}{121.6} = 15', 'A fifteenth of today’s size. This is how such galaxies are found.'],
    ['How fast does a galaxy 10 billion light-years away recede today?', '=20.7 × 10,000 = 207,000 \\text{ km/s}'],
    ['An exploding star fades in 20 days. How long does it take if we see it at a redshift of 0.5?', '30 days. The last light had farther to come than the first, because space grew in between. This has been measured, and it shows that the growth is real.'],
    ['Where did the Big Bang happen?', 'Everywhere. Wind every distance back and all places were close together. It wasn’t an explosion in one spot.'])
  + deep('*How far can we see?* The oldest light has travelled for 13.8 billion years. But the place it came from has been carried away since, and is now 46 billion light-years off. That is the edge of what we can see. It isn’t the edge of what is.', '*Is it endless?* Nobody knows. Measured with the biggest triangle there is, space is flat to within half a percent. Then it is either endless or much larger than what we see.') },

{ id: 'back', t: 'Winding it back', s: 'How old is everything?',
  lead: 'If galaxies are moving apart, they were closer yesterday. Run the film backwards and it stops after about 14 billion years.',
  body: play('back')
  + eq('T = \\frac{1}{H_0}') + def(['T', 'the time since everything was together, if the speed never changed'], ['H_0', 'how fast space grows, 20.7 km/s for each million light-years'])
  + why('Why is it the same for every galaxy?', 'Time is distance over speed. A galaxy twice as far goes twice as fast, so it needs the same time. All of them arrive back at the same moment. That is why one number gives the age of everything.')
  + ex('Our universe', 'A million light-years are $9.46 × 10^{18}$ km:', '=T = \\frac{9.46 × 10^{18}}{20.7} = 4.6 × 10^{17} \\text{ s}', 'That is 14.5 billion years.')
  + h('But the speed did change') + p('Gravity pulls everything together, so growth should slow down. Then it was faster before, and it took less time to get here. With matter alone the age is two thirds of $T$, or 9.7 billion years. That can’t be right, because there are stars of 12 or 13 billion years. In the 1990s this was a real puzzle. The answer comes in the last chapter. With everything counted, the age is *13.8 billion years*.')
  + h('How much is enough to stop it?')
  + eq('ρ = \\frac{3 H_0^2}{8 π G}') + def(['ρ', 'the *critical density*'], ['G', 'the strength of gravity, $6.67 × 10^{-11}$'])
  + why('Where does that come from?', 'Think of a ball of space with radius $r$. A galaxy on its edge goes away at $H_0 r$. To escape the ball it needs $v^2 = 2 G M / r$, as in Energy and escape. The mass is $4/3 π r^3 ρ$. Set the two speeds equal, and $r$ drops out. What is left is this rule.')
  + ex('In atoms', 'In metres and seconds $H_0$ is $2.19 × 10^{-18}$:', '=ρ = \\frac{3 × (2.19 × 10^{-18})^2}{8 π × 6.67 × 10^{-11}}', '=ρ = 8.6 × 10^{-27} \\text{ kg/m³}', 'That is 5 hydrogen atoms in a cubic metre.')
  + p('The universe weighs just that much. But only 5% of it is atoms, 27% is dark matter, and 68% is something else.')
  + ph(['M13', 'About 12 billion years old. Any age for the universe has to leave room for these stars.'])
  + tryit(['Another team measures 22.4 instead of 20.7. What does that make $T$?', '=\\frac{20.7}{22.4} × 14.5 = 13.4 \\text{ billion years}'],
    ['Hubble’s own first value was about 153. What was wrong with it?', '=\\frac{20.7}{153} × 14.5 = 2.0 \\text{ billion years}', 'Rocks on Earth are older than that. His distances were seven times too short.'],
    ['How many atoms would your room hold, at the critical density? Take 50 m³.', 'About 250. The air in it has $10^{27}$ molecules.'],
    ['If the universe is 5% atoms, how many atoms is that for each cubic metre?', 'One in every four cubic metres.'])
  + deep('*What about the very start?* Near zero the rules we have give endless density, which means that they stop working there. We can follow the film back to a tiny part of a second. What came before that, or whether “before” means anything, is open.', '*Two answers.* The gap between 20.7 and 22.4 is the crack from The top of the ladder. With 22.4 and the same recipe the age is about 12.8 billion years, uncomfortably near that of the oldest stars.') },

{ id: 'glow', t: 'The oldest light', s: 'A photograph of the beginning',
  lead: 'Go back far enough and all of space was as hot as the surface of a star. That light is still here. It fills your room now.',
  body: play('glow')
  + eq('T = 2.725 × (1 + z)') + def(['T', 'the temperature of the universe then, in kelvin'], ['z', 'the redshift from then to now'])
  + why('Why was it hotter?', 'Light stretches with space. A longer wave carries less energy, and temperature follows energy. Halve all distances and every wave is half as long, so it is twice as hot.')
  + h('When the fog lifted') + p('Above about 3,000 K hydrogen comes apart into protons and loose electrons. Loose electrons throw light around, so the universe was a glowing fog. At 3,000 K the electrons settled into atoms. Then, almost at once, light could go straight. It has been on its way ever since.')
  + ex('When was that?', '=1 + z = \\frac{3,000}{2.725} = 1,100', 'The universe was 1,100 times smaller, and 370,000 years old.')
  + why('Why only at 3,000 K?', 'It takes 158,000 K to give a typical bit of light enough energy to break a hydrogen atom. But there are over a billion bits of light for each atom. Even at 4,000 K, enough of them are far above the average to break up all the atoms again.')
  + ex('What colour is it now?', 'Wien’s rule from Colour is temperature, with 2.9 mm K:', '=λ = \\frac{2.9}{2.725} = 1.06 \\text{ mm}', 'A radio wave. When it set out it was orange, like a small cool star.')
  + p('Arno Penzias and Robert Wilson found it by accident in 1964. Their radio dish had a hiss that wouldn’t go away, the same in all directions. They even cleaned out the pigeons.')
  + h('Almost perfectly even') + p('Its temperature is the same all over the sky, to 1 part in 100,000. The tiny differences are places where the gas was a bit denser. Every galaxy began as one of them.')
  + tryit(['How warm was space when the universe was half its size?', '5.45 K. In a few far gas clouds that has really been measured, and it fits.'],
    ['When was it as warm as a room, 293 K?', '=1 + z = \\frac{293}{2.725} = 108', 'About 15 million years after the start. For a while all of space was comfortable.'],
    ['There are 411 of these bits of light in each cubic centimetre. How many are in your 300 cm³ mug?', 'About 123,000, at any moment.'],
    ['One side of the sky is 0.0034 K warmer. Why?', 'We are moving that way at 370 km/s. It is the shift from A star that sways, for the whole sky:', '=2.725 × \\frac{370}{299,792} = 0.0034 \\text{ K}'])
  + deep('*The best match in nature.* Its spectrum is that of a perfectly even glow to within 1 part in 10,000. No lump of coal in a lab does as well. Nothing but a hot, dense beginning is known to make that.', '*A ruler in the sky.* Sound ran through the fog for 370,000 years. It left patches of a known size, and we see them about 1° across. In a curved space they would look bigger or smaller. They don’t, so space is flat.', '*On an old television.* About 1 part in 100 of the snow on an empty channel was this light.') },

{ id: 'brew', t: 'The first three minutes', s: 'Where the helium came from',
  lead: 'A quarter of all the atoms’ weight in the universe is helium. Stars can’t have made that much. It was cooked in the first few minutes.',
  body: play('brew')
  + p('One second after the start it was 10 billion degrees everywhere. No atom could hold together. There were protons and neutrons, and they kept turning into each other.')
  + eq('\\frac{n}{p} = e^{-Q / k T}') + def(['n, p', 'the number of neutrons and of protons'], ['Q', 'the extra energy in a neutron, 1.293 MeV'], ['kT', 'the energy of heat, 0.86 MeV at 10 billion K'])
  + why('Why are there fewer neutrons?', 'A neutron is 0.14% heavier than a proton, and mass is energy. When it is very hot that extra cost is nothing, and there are as many of one as of the other. As it cools the cost begins to hurt, and the heavier kind gets rarer.')
  + why('Why didn’t they all disappear?', 'The swapping needs collisions, and space was thinning out fast. After about a second they came too seldom. The share froze at about 1 neutron to 5 protons. Free neutrons also fall apart by themselves, half of them in 10 minutes. By the time cooking began there was 1 to 7.')
  + ex('A quarter helium', 'Take 2 neutrons and 14 protons. The 2 neutrons join with 2 protons into one helium, of weight 4. That leaves 12 protons:', '=\\frac{4}{4 + 12} = 0.25', 'Now look at the oldest, purest gas in space: 24 to 25% helium.')
  + why('Why did it wait three minutes?', 'The first step is a proton with a neutron. That pair is weak, and the light was hot enough to break it at once. Only below a billion degrees did it last. Then it all went very quickly.')
  + why('Why did it stop at helium?', 'Nothing with 5 or 8 particles holds together. Helium with a proton falls apart, and so does helium with helium. Stars get past that by squeezing three heliums together, but that takes thousands of years. By then the universe was already too thin and cool.')
  + ph(['Sun', 'It is 27% helium. Nearly all of that is older than any star.'])
  + tryit(['What if neutrons never fell apart, so that it stayed 1 to 5?', '2 neutrons and 10 protons:', '=\\frac{4}{12} = 33%'],
    ['Your body is 10% hydrogen by weight. How much of a 70 kg person is from the first minutes?', '7 kg. The rest was made in stars.'],
    ['Where does the gas in a balloon come from, then?', 'Not from the start. That helium escaped from Earth long ago. It comes from radioactive rock.'],
    ['Why did the cooking happen everywhere at once?', 'Because it was the same temperature everywhere. The whole universe was one oven.'])
  + deep('*A scale for atoms.* A little heavy hydrogen was left over, about 1 atom in 40,000. The denser the oven, the less is left. So this trace weighs all atoms in the universe, and it gives 5% of the critical density. The oldest light gives the same 5% by a quite different road. That is the best reason to think that dark matter isn’t made of atoms.', '*One that doesn’t fit.* There should be about three times more lithium than we find in old stars. Whether the stars used it up or the theory lacks something, nobody knows yet.') },

{ id: 'web', t: 'From ripples to galaxies', s: 'How nearly nothing became everything',
  lead: 'The young universe was as smooth as a still lake, with ripples of 1 part in 100,000. Gravity made them into every galaxy there is.',
  body: play('web')
  + eq('δ = δ_0 × \\frac{a}{a_0}') + def(['δ', 'how much denser a place is than the average. 0.01 is 1%'], ['a', 'the size of the universe'], ['δ_0, a_0', 'the same two at the start'])
  + p('A place that is slightly denser pulls slightly more in, and gets denser. While the universe grows to twice its size, the ripples get twice as deep.')
  + why('Why does it grow so slowly?', 'In still gas a clump would run away faster and faster. But here space is growing and pulls everything apart, so gravity works against the wind. What is left is growth in step with the size, and no faster.')
  + h('A sum that doesn’t work') + ex('Atoms alone', 'The glow shows ripples in the gas of about 3 parts in 100,000. The universe has grown 1,090 times since then:', '=δ = 0.00003 × 1,090 = 0.03', 'Only 3% denser than average today. There would be no galaxies, no stars and nobody to ask.')
  + why('Then why are we here?', 'Dark matter doesn’t feel light. While light still shook the gas smooth, dark matter was already falling together. When the fog lifted its ripples were about 1 in 1,000, 30 times deeper. The gas then fell into the hollows that were waiting for it.')
  + ex('With dark matter', 'Growth has been about a fifth weaker lately, so take 0.8 of it:', '=δ = 0.001 × 1,090 × 0.8 = 0.9', 'Near 1, clumps stop growing with space and fall in on themselves. And that is what we see. Smaller patches began deeper, and fell in long ago.')
  + h('The web') + p('A clump doesn’t fall in evenly. It goes flat first, then thin, then round. So matter gathers in sheets, along threads, and in knots where threads meet. The knots are clusters of galaxies. Between them are great empty rooms, 100 million light-years wide and more.')
  + ph(['M87', 'It sits in the nearest big knot, the Virgo Cluster. Over a thousand galaxies have gathered there, and we are on a thread that leads to it.'])
  + tryit(['A dark ripple of 1 in 500 when the fog lifted: how big was the universe when it reached 1?', '=\\frac{a}{a_0} = 500', 'The universe was 1,090 times smaller when the fog lifted. So it was then $500 / 1,090$, just under half of today’s size.'],
    ['Why are there no stars older than about 13.7 billion years?', 'The first clumps deep enough for stars needed 100 to 200 million years.'],
    ['Will the web keep growing?', 'Hardly. Growth has been speeding up again for 6 billion years and now pulls faster than gravity gathers.'])
  + deep('*Where did the ripples come from?* The best idea is that they were quantum noise, the unavoidable trembling of empty space. In the first tiny part of a second space would have blown up enormously and stretched them out. It is called inflation. It fits what we see very well, but there is no proof yet.', '*Too soon?* The Webb telescope finds bright galaxies only 300 million years after the start, more than expected. The first stars may have been larger, or formed faster. The sum above still holds.', '*What you played with.* Each dot moves along a straight line set by its starting ripple, as Yakov Zeldovich suggested in 1970. It is a rough sum, but it gives the right web.') },

{ id: 'fate', t: 'The push, and the end', s: 'What is still to come',
  lead: 'In 1998 two teams set out to measure how much the growth is slowing. It isn’t. It is getting faster.',
  body: play('fate')
  + p('They used exploding stars as lamps of known strength. The far ones were too faint, and so too far away. Space must have grown more than gravity allows. Something pushes. It is called *dark energy*, a name for something we don’t understand.')
  + eq('H^2 = H_0^2 (\\frac{0.315}{a^3} + 0.685)') + def(['H', 'how fast space grows at size $a$'], ['0.315', 'the share of matter today, light and dark'], ['0.685', 'the share of dark energy'])
  + why('Why is one divided by $a^3$ and the other not?', 'When space doubles in length, width and height, the same matter fills 8 times the room, so it is 8 times thinner. Dark energy seems to belong to space itself. New space brings its own. It never thins out, so in the end it always wins.')
  + ex('When did it start to push harder than matter pulls?', 'Growth speeds up as soon as matter is less than twice the dark energy:', '=\\frac{0.315}{a^3} = 2 × 0.685', '=a^3 = 0.23, a = 0.61', 'That was about 6 billion years ago, a little before the Sun was born.')
  + why('Why twice?', 'In Einstein’s gravity pressure also counts, once for each of the three directions of space. Dark energy pushes outward but has negative pressure, like a stretched spring. Its pull counts $1 - 3 = -2$. So matter must be twice as much to balance it.')
  + h('The end, as far as we can tell') + steps('*In 5 billion years* the Sun swells into a giant. The Milky Way and Andromeda may have merged by then.', '*In 100 billion years* every other group of galaxies is out of sight. Astronomers there will think that theirs is the only one, and won’t find any trace of the start.', '*In 100,000 billion years* the last small red stars go out.', '*After that* there are white dwarfs, neutron stars and black holes, ever colder and farther apart.')
  + p('We live early. The sky is full of evidence, the galaxies are still in reach, and most of the stars that will ever be are already shining.')
  + ph(['M31', 'It is one of the few that will stay. Its pull and ours won long before the push began.'])
  + tryit(['When will all far distances have doubled, if only dark energy is left?', 'Then $H$ is constant, $20.7 × \\sqrt{0.685} = 17.1$. One over that is 17.5 billion years, and doubling takes 0.69 of it:', '=0.69 × 17.5 = 12 \\text{ billion years}'],
    ['How much dark energy is in the whole Earth? It weighs $5.9 × 10^{-27}$ kg in a cubic metre, and Earth has $1.08 × 10^{21}$ of them.', '=6.4 × 10^{-6} \\text{ kg}', 'Six thousandths of a gram. It only matters because there is so much space.'],
    ['Can we still reach every galaxy that we see?', 'No. Even light sent today never gets to those now more than about 17 billion light-years away. We see them, but only as they were.'],
    ['What happens with three times the critical density in matter, and no push?', 'Growth stops, turns round, and everything falls together again. Try it above.'])
  + h('Where you are now') + p('You began with the colour of a star. Now you can tell its heat, its weight, its age and its end. You know why the night is dark, and how anyone could know. All of it came from the light that you also collect, on any clear night.')
  + deep('*What is it?* Quantum theory says that empty space should have energy, but the sum comes out wrong by a factor with about 120 zeros. It is the worst guess in physics.', '*Is it getting weaker?* Since 2024 a survey of millions of galaxies, called DESI, has given hints that the push was stronger before. If that holds, the end may be a different one. It isn’t settled.', '*Einstein’s number.* He put such a push into his equations in 1917 to keep the universe still. When it turned out to grow, he took it out again. It was needed after all.') }
];

const projects = [
{ id: 'slope', ch: 'back', t: 'How old is everything?', s: 'From 349 exploding stars',
  lead: 'Two numbers for each exploded star: how far it is and how fast it goes away. The slope of the line gives the age of the universe.',
  how: p('Each dot is a real exploding star of the same kind, seen between 1980 and 2020. Its brightness gave the distance and its redshift the speed.')
   + steps('*1.* Turn the line until as many dots lie above it as below.', '*2.* The slope is $H_0$. The age is one over it.')
   + eq('T = \\frac{1}{H_0} = \\frac{300 \\text{ billion years}}{H_0}') + def(['H_0', 'in km/s for each million light-years'])
   + why('Why 300?', 'Light goes 299,792 km/s. At that speed a million light-years take a million years. At 1 km/s they take 299,792 times as long, which is 300 billion years.')
   + why('Why don’t the dots lie right on the line?', 'Every galaxy has a drift of its own, about 300 km/s. And the lamps aren’t all quite the same, which moves the distance by about 7%. With 349 of them it evens out. With five it wouldn’t.')
   + why('Why isn’t it exactly the age?', 'This is the age if the speed had never changed. First it slowed, and later the push made up for that. By luck the two nearly cancel, and the real age is 95% of it.')
   + deep('*Both camps.* These stars were tied to Cepheids, the road that gives about 22.4. The oldest light gives 20.7. Turn the line to 20.7 and see how many dots are on the wrong side. That is the argument astronomers are having.') },
{ id: 'push', ch: 'fate', t: 'Catch the push', s: 'The discovery of 1998, with today’s stars',
  lead: 'Find the mix of matter and dark energy that fits 1,309 exploding stars. Then try to do it without dark energy.',
  how: p('To the right is farther and longer ago. *Up is fainter* than it would be if nothing pulled or pushed. White dots are averages of about 85 stars each. Blue is what your universe gives.')
   + steps('*1.* Leave dark energy at zero and move matter. You can’t get the line high enough.', '*2.* Add dark energy until the blue line goes through the dots.')
   + why('Why does fainter mean a push?', 'A lamp of known strength looks fainter when it is farther. If the growth has sped up, space has added more distance while the light was on its way.')
   + why('Why does it bend down again on the right?', 'That light left when the universe was small and matter was packed close. Then gravity still won, and growth was slowing. That bend is hard to explain in any other way. Dust or tired old stars would make everything ever fainter.')
   + why('Why do several mixes fit?', 'More matter with more push gives almost the same line. Exploding stars alone can’t tell them apart. The oldest light says that the two must add up to 1. Then only one mix is left: about 0.3 and 0.7.')
   + deep('*The prize.* Two teams found this in 1998, with only about 50 far exploding stars between them. Neither believed it at first. Saul Perlmutter, Brian Schmidt and Adam Riess got the Nobel Prize in 2011.') },
{ id: 'oldest', ch: 'grow', t: 'The oldest light in your photo', s: 'Galaxies you didn’t know you caught',
  lead: 'Behind the galaxy that you aimed at are others, much farther away. Some of them are in your photo as small smudges.',
  how: p('Thule works out where the photo points and marks each known galaxy in it. A *gold* ring means that there really is light there. A faint ring means that your camera should have looked right at it, but it was too dim.')
   + eq('t ≈ \\frac{c z}{H_0} × \\frac{1}{c} = 14.5 \\text{ billion} × z') + def(['t', 'how long the light has been on its way, in years'], ['z', 'its redshift'])
   + why('Why is that so simple?', 'Speed is $c z$, and distance is speed over $H_0$. Light covers that at $c$, so $c$ drops out. It works for small shifts. Farther out the change in growth counts, and Thule adds that up.')
   + why('How does it know what is light and what is noise?', 'It compares the middle of the ring with the empty sky around it. At random places in your photos fewer than 1 in 20 pass that test. Still, look at the close-up and judge for yourself.')
   + deep('*To go farther.* Aim at M87 for dozens of galaxies 55 million light-years away. NGC 1275 in Perseus is 230 million off, and NGC 4889 in Coma 300 million, each with many companions.', '*The record for a small telescope.* The quasar 3C 273 in Virgo looks like a star of magnitude 12.9. Its light is 2 billion years old. On Earth there was then nothing bigger than a single cell. If it is in your photo, it gets a ring too.') }
];
Course.list.push({ id: 'universe', t: 'The universe', s: 'How it began, and how it may end', pic: ['M101', 'M87', 'M51'], ch: UNI });
Course.projects.push(...projects);
for (const g of Course.map) { const L = g[1], i = L.findIndex(q => Array.isArray(q) && q[0] === 'The universe'); if (i >= 0) L[i] = 'universe'; }
})();
