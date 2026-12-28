// The Learn tab's eighth journey: Lives of stars. Same helpers and rules as course.js.
// The Sun's future: Schröder & Smith 2008 (MNRAS 386, 155). Star numbers by mass: Kroupa 2001. Settling times: Siess et al. 2000, rounded.
(() => {
const { p, h, eq, def, steps, ex, why, tryit, deep, play, ph } = Course.h;
const LIVES = [
{ id: 'cloud', t: 'Cold clouds', s: 'When gas gives in to its own weight',
  lead: 'Stars are the hottest things around, and they are born in the coldest. The clouds that make them are ten degrees above absolute zero.',
  body: play('cloud')
  + p('A cloud is pulled two ways. Its gravity draws it in, and the motion of its warm particles spreads it out. If it is heavy enough for its heat, gravity wins and it falls in. The smallest mass that can do this is the *Jeans mass*.')
  + eq('M_J = 5.4 × (\\frac{T}{10})^{3/2} × (\\frac{n}{10,000})^{-1/2}') + def(['M_J', 'in Suns'], ['T', 'degrees above absolute zero'], ['n', 'hydrogen molecules in each cubic centimetre'])
  + why('Why does heat matter that way?', 'Each particle’s energy of motion goes as $T$. The pull that holds it goes as mass over size, $M / R$. At the edge the two are equal, so $M / R$ goes as $T$. For a given density, $R$ grows as the cube root of $M$. So $M^{2/3}$ goes as $T$, and $M$ goes as $T^{3/2}$.')
  + why('Why is a dense cloud easier to collapse?', 'Pack the same mass closer and gravity gets stronger, while the heat of each particle stays the same. So a denser cloud needs less mass to fall.')
  + ex('Two clouds', 'Thin gas between the stars, at 100 K and 100 per cubic centimetre:', '=5.4 × 10^{1.5} × 0.01^{-0.5} = 1,700 \\text{ Suns}', 'A cold core at 10 K and 10,000:', '=5.4 × 1 × 1 = 5.4 \\text{ Suns}')
  + why('Why does a big cloud make many small stars?', 'As it falls in, it gets denser. As long as it can shine its heat away, it stays at 10 K, and the Jeans mass keeps going down. So parts of the cloud start to fall in on their own. It breaks up, again and again, until the pieces are so thick that their heat is trapped.')
  + h('How long it takes') + eq('t = 340,000 \\text{ years} × (\\frac{n}{10,000})^{-1/2}')
  + why('Why does the size of the cloud not come in?', 'A bigger cloud has farther to fall, but it also has more mass and pulls harder. At the same density the two cancel. It is why every part of an even cloud would arrive in the middle at once.')
  + ph(['NGC 7000', 'The dark “Gulf of Mexico” is a cloud like this, in front of the glow. The project weighs it from the stars it hides.'])
  + tryit(['A cloud is squeezed until it is 100 times denser, at the same heat. What happens to its Jeans mass?', '=100^{-1/2} = \\frac{1}{10}'],
    ['And if it warms from 10 to 20 K instead?', '=2^{1.5} = 2.8', 'It takes 2.8 times as much mass.'],
    ['The air around you is far denser than any cloud. Why doesn’t your room collapse into a star?', 'At 290 K and 2.7 × 10¹⁹ per cubic centimetre, the rule for air gives a Jeans mass of 2 × 10²³ kg, about three Moons. The air in your room weighs some 50 kilograms.'],
    ['Why are the clouds so cold?', 'Dust keeps starlight out, and molecules like carbon monoxide shine the heat away as radio waves.'])
  + deep('*Most gas never makes it.* By these sums our galaxy should turn all its cold gas into stars in a few million years. In fact it makes about two Suns’ worth a year, a hundred times less. Swirling motion and magnetic fields hold the clouds up, and new hot stars soon blow them apart.', '*A push helps.* A blast wave or the edge of a glowing nebula can squeeze a cloud over the limit. Bright rims with small dark knots, as in the Heart Nebula, are places where that may be happening.') },

{ id: 'spark', t: 'Before they shine', s: 'Growing, spinning and settling',
  lead: 'A new star is wrapped in dust for its first few hundred thousand years. It already shines, but not by fusion.',
  body: play('spark')
  + p('Gas rains onto the young star, first straight in, then through a flat disc. Each bit hits the surface at hundreds of kilometres a second and gives up its energy as light.')
  + eq('L = \\frac{G M m}{R}') + def(['M', 'the star’s mass so far'], ['m', 'the mass that lands each second'], ['R', 'its radius'])
  + why('Where does that energy come from?', '$G M / R$ is the energy that one kilogram gains by falling to the surface from far away, as in Energy and escape. When it stops, that energy becomes heat. Times the kilograms that land each second, it is a power.')
  + ex('Half a Sun and growing', 'The star is 3 Suns wide, and a Sun’s mass lands every 100,000 years. That is 6.3 × 10²⁰ kg a second:', '=L = \\frac{6.64 × 10^{19} × 6.3 × 10^{20}}{2.09 × 10^9}', '=L = 2.0 × 10^{28} \\text{ W} = 52 \\text{ Suns}')
  + h('Jets') + p('Not all of it lands. Magnetic fields fling about a tenth back out in two thin jets, at right angles to the disc. They carry away spin.')
  + why('Why must spin go away?', 'A cloud turns very slowly, but shrinking speeds it up, as with a skater. Left alone, the star would soon spin so fast that no more gas could land. The disc and the jets take that spin out.')
  + h('The long settling') + p('When the rain stops, the star shrinks and heats, as in How hot is the middle? It lives on that until fusion takes over. How long that is depends on how much energy it has and how fast it spends it:')
  + eq('t ≈ \\frac{G M^2}{R L}')
  + why('Why does this favour the heavy ones?', 'The energy grows as mass squared, but the light grows much faster. So a star of 10 Suns is done in 200,000 years, before its cloud has cleared. The Sun took some 40 million, and the smallest take nearly a billion.')
  + ph(['M42', 'Under a million or so years old on average. Most stars here are still settling, and many have discs that may become planets.'])
  + tryit(['A young star has the Sun’s mass, twice its radius and half its light. How long can it live on shrinking? For the Sun the sum gives 31 million years.', '=\\frac{31}{2 × 0.5} = 31 \\text{ million years}'],
    ['Gas falls onto a star of 1 Sun and 2 Suns’ radius. How fast does it land?', '=v = \\frac{618}{\\sqrt{2}} = 437 \\text{ km/s}', 'The Sun’s own escape speed is 618.'],
    ['A cluster is 5 million years old. Which of its stars are still settling?', 'Those lighter than about 2.5 Suns. They look brighter and redder than they will be later.'],
    ['Why do we see newborn stars best in the infrared?', 'Dust blocks light with waves about as long as its grains are wide. Infrared waves are longer and pass by.'])
  + deep('*First light, twice.* Before hydrogen, a trace of heavy hydrogen burns at 1 million degrees. For small stars that halts the shrinking for a million years or so.', '*Lithium as a clock.* Lithium is destroyed at 2.5 million degrees. In a cluster, the faintest stars that have lost it tell its age, since lighter stars take longer to get that hot. For the Pleiades that gives about 115 million years.') },

{ id: 'crowd', t: 'Many small, few big', s: 'What a cloud turns into',
  lead: 'Stars are born in crowds, and the crowd always looks alike: a swarm of small red ones, some like the Sun, and very rarely a giant.',
  body: play('crowd')
  + p('Count the stars in many clusters and sort them by weight. Above half a Sun the numbers fall by a steady rule:')
  + eq('N ∝ M^{-1.35}') + def(['N', 'how many stars are heavier than M'])
  + why('What does that power mean?', 'Every time you double the mass, $2^{-1.35} = 0.39$ of the stars are left. Ten times the mass leaves 4 to 5 in 100. It is the same kind of rule as for craters or city sizes: there is no typical size, just fewer of the big ones.')
  + ex('How rare is a supernova star?', 'Of all stars heavier than 1 Sun, how many are over 8?', '=8^{-1.35} = 0.060', '6 in 100. And only about 1 star in 10 is over 1 Sun to begin with, so about 1 in 160 will explode.')
  + why('Why is the rule nearly the same everywhere?', 'That is not fully known. A cloud is full of swirls of all sizes, and those make clumps of all sizes. The heaviest clumps then draw in the most gas. Computer models with only gas, gravity and swirls come out close to the real thing.')
  + h('Few, but they run the place') + p('One star of 20 Suns outshines tens of thousands of small ones. So in a photo of a cluster you see its few big stars. Nearly all its mass is in the ones you can’t see.')
  + ex('Light and weight', 'One star of 10 Suns gives 4,400 Suns of light. A hundred of 0.1 Suns weigh the same, and each gives a thousandth of a Sun:', '=100 × 0.001 = 0.1 \\text{ Suns}')
  + h('Why glowing nebulae need a big star') + p('To light up hydrogen, light must knock its electron off. That takes ultraviolet light under 91 nm. Only stars over about 15 Suns are hot enough to give much of it. So each red nebula has at least one, and it won’t live long.')
  + ph(['IC 1805', 'The small cluster in the middle holds several of these. They light the whole heart, and have hollowed it out in 2 to 3 million years.'])
  + tryit(['A cluster has 1,000 stars heavier than half a Sun. How many are over 5?', '=1,000 × 10^{-1.35} = 45'],
    ['How many over 50, by the same rule?', '=1,000 × 100^{-1.35} = 2'],
    ['A cluster has no stars over 3 Suns. Was it born without them?', 'It could be, if it is small. But most likely it is older than 600 million years, and they are gone.'],
    ['Why are there so many red dwarfs in the galaxy?', 'For two reasons. More are born, and none has ever died. They are three stars in every four.'])
  + deep('*The first count.* Edwin Salpeter found the rule in 1955 with the stars near the Sun. He was careful to add back the heavy ones that had already died. His slope still holds.', '*It bends.* Below half a Sun the numbers grow more slowly, and the most common star is about 0.2 to 0.3 Suns. Brown dwarfs are fewer than stars, perhaps one for every four or five.', '*Clusters fall apart.* Nine in ten lose their gas and drift apart within 10 million years or so. The Sun came from one of these. Its sisters are now spread all around the galaxy.') },

{ id: 'middle', t: 'The long middle', s: 'Nine tenths of a life, on one line',
  lead: 'Once hydrogen burns in the core, not much happens for a very long time. That is why most stars you see are in this stage.',
  body: play('middle')
  + p('Plot stars by heat and light, and nine in ten lie on one band, the *main sequence*. It isn’t a path that stars move along. Each star has its own place, set by its weight, and stays near it while its core has hydrogen.')
  + why('Why are most stars there?', 'It is a matter of time. If you photograph a crowd, most people are doing whatever takes longest. Stars spend 90% of their lives on hydrogen in the core.')
  + h('Slowly brighter') + p('Near it, but not quite still. The Sun is now 40% brighter than when it was born.')
  + eq('L = \\frac{1}{1 + 0.4 (1 - t / 4.57)}') + def(['L', 'compared with today'], ['t', 'its age in billions of years'])
  + why('Why does it get brighter as it uses its fuel?', 'Four hydrogens become one helium. So there are fewer particles to push back. The core has to shrink a little and get hotter to hold up the same weight. A hotter core leaks more heat, and so the star shines brighter. It is an unavoidable part of growing old.')
  + ex('A billion years from now', '=L = \\frac{1}{1 + 0.4 (1 - 5.57 / 4.57)} = 1.10', 'Earth’s heat follows the fourth root:', '=1.10^{0.25} = 1.024', '2.4% of 288 K is 7 degrees. More water then goes into the air and traps more heat. The oceans probably won’t last much longer than that.')
  + why('Then why wasn’t the early Earth frozen?', 'With 30% less sunlight it should have been. But there is clear evidence of water over 4 billion years ago. Most likely the air held far more carbon dioxide and other gases that trap heat. It is still being worked out.')
  + ph(['M44', 'Nearly every star here is on the main sequence. The few yellow giants have just left it.'])
  + tryit(['How bright was the Sun when the dinosaurs died, 66 million years ago?', '=\\frac{1}{1 + 0.4 × 0.0144} = 0.994', 'Only 0.6% fainter than today.'],
    ['A star spends 1.5 billion years on the main sequence and 0.15 as a giant. In a big mixed crowd, how many giants are there for each 100 such stars?', 'About 9, since $0.15 / 1.65 = 0.09$. Counting types of stars is a way of timing them.'],
    ['Do stars slide down the line as they cool with age?', 'No. People believed so a hundred years ago, and it is why blue stars are still called “early” and red ones “late”.'],
    ['Why does the Sun have about 5 billion years left and not 100?', 'It only uses the hydrogen in its core, about a tenth. The rest never gets hot enough, because the layer above the core doesn’t mix.'])
  + deep('*Who drew it.* Ejnar Hertzsprung and Henry Norris Russell made the first plots of this kind around 1910, on their own. It is called the HR diagram, and it may be the most useful drawing in astronomy.', '*How we know the Sun’s age.* From meteorites, as in Reading the age of a rock. The sound waves inside the Sun give the same answer, since they speed up or slow down with the amount of helium in the core.') },

{ id: 'swell', t: 'Becoming a giant', s: 'The core shrinks and the rest swells',
  lead: 'When the hydrogen in the core runs out, the fire doesn’t go out. It moves, and the star grows a hundred times wider.',
  body: play('swell')
  + p('What is left in the middle is helium, not yet hot enough to burn. With no fire of its own the core shrinks and gets hotter. It heats the hydrogen just around it, and that begins to burn in a thin shell. The shell is much fiercer than the core ever was.')
  + why('Why does the outside swell when the core shrinks?', 'The shell must stay at about the heat at which hydrogen burns. As the core shrinks below it, gravity at the shell gets stronger. The shell answers by burning far more. All that heat can’t get out through the layers above, so it pushes them outward until they are thin enough to let it through.')
  + why('Why does it turn red?', 'The surface grows even more than the light does. The same power spread over a much larger skin means each part is cooler, and cooler is redder.')
  + h('How wide?') + eq('R = \\sqrt{L} × (\\frac{5,772}{T})^2') + def(['R', 'the radius, in Suns'], ['L', 'the light, in Suns'], ['T', 'the heat of the surface'])
  + why('Where does that come from?', 'A square metre of surface gives off light as $T^4$, and the number of square metres goes as $R^2$. So $L = R^2 T^4$, all compared with the Sun. Solve that for $R$.')
  + ex('The Sun in 7.6 billion years', 'It will give 2,730 times its light at 2,602 K:', '=R = \\sqrt{2,730} × (\\frac{5,772}{2,602})^2', '=R = 52.2 × 4.92 = 257 \\text{ Suns}', 'That is 1.2 times the distance from here to the Sun.')
  + h('And Earth?') + p('Mercury and Venus will be swallowed. For Earth it is close. The Sun will have lost a third of its mass by then, and with less pull the orbits widen. But the swollen Sun also raises tides on itself that drag Earth back. The best sums say Earth goes too. It will have been bare hot rock for billions of years.')
  + ph(['M67', 'About as old as the Sun. Its brightest orange stars show what is in store: they were a little heavier, so they are already giants.'])
  + tryit(['Arcturus gives 170 Suns of light at 4,290 K. How wide is it?', '=\\sqrt{170} × (\\frac{5,772}{4,290})^2 = 23.6 \\text{ Suns}', 'Measured directly it is 25.'],
    ['Two stars have the same colour. One gives 10,000 times more light. How much wider is it?', '=\\sqrt{10,000} = 100 \\text{ times}'],
    ['The Sun loses a third of its mass. How far out does Earth’s orbit move, if nothing drags it?', '=\\frac{1}{0.67} = 1.5 \\text{ times}', 'Distance goes as one over the mass when it is lost slowly.'],
    ['A giant has the mass of the Sun and 100 times its radius. How dense is it on average?', '=\\frac{1.41}{100^3} = 1.4 × 10^{-6} \\text{ g/cm}^3', 'A thousandth of the density of the air around you.'])
  + deep('*Heavy stars do it differently.* Over about 8 Suns they swell without getting much brighter, since they are already near the limit of what a star can give. They are called supergiants. In the Sun’s place, Betelgeuse would reach past the asteroid belt.', '*An honest gap.* The swelling comes out of every computer model, but there is still no short explanation that all experts agree on. The one here gives the main idea.', '*Red clump.* Giants that burn helium all end up nearly equally bright, about 50 times the Sun. So they are good lamps for measuring the galaxy.') },

{ id: 'carbon', t: 'Making carbon', s: 'Three heliums at once',
  lead: 'Every carbon atom in you was made inside a star, by a meeting so unlikely that it seemed impossible.',
  body: play('carbon')
  + p('Two heliums can join, but what they make falls apart again after a tenth of a millionth of a billionth of a second. Only if a third helium hits within that time do you get carbon. It takes about 100 million degrees and a very dense core.')
  + eq('3 \\text{ He} = \\text{C} + \\text{energy}') + eq('\\text{rate} ∝ T^{40}')
  + why('Why such a huge power?', 'The nuclei have to meet at just the energy where carbon has a matching level. At 100 million degrees very few have that much, about one part in $e^{44}$. A little more heat helps that number enormously. It works out to a power of 41 near 100 million degrees.')
  + ex('Just 10% hotter', '=1.1^{40} = 45 \\text{ times faster}')
  + h('How much energy?') + ex('Weigh before and after', 'Three heliums weigh 12.0078 units, carbon exactly 12:', '=\\frac{0.0078}{12.0078} = 0.00065', '0.065%. Hydrogen gave 0.71%, 11 times more.')
  + p('So helium is poor fuel, and a giant burns it fast. The Sun’s helium will last about 100 million years. Its hydrogen lasts 10 billion.')
  + h('The flash') + p('In a star like the Sun the core is by then packed so tight that its electrons hold it up. That kind of push doesn’t depend on heat.')
  + why('Why is that dangerous?', 'In normal gas, heat makes it swell, and swelling cools it. That is the thermostat. In packed gas nothing swells. So it gets hotter, the rate goes up by the 40th power, and it gets hotter still. For a few seconds the core gives as much power as a whole galaxy.')
  + why('Why does the star not blow up?', 'At about 300 million degrees heat takes over again as the main push. The core swells and the thermostat is back. All that energy goes into lifting the core out of its own pit. Nothing shows from outside, except that the star then gets smaller and calmer.')
  + ph(['M44', 'The orange stars among the blue ones are giants, and most are quietly burning helium right now.'])
  + tryit(['How long would the Sun’s core last on helium? It has 0.47 Suns of it, 0.065% becomes energy, and it shines at 54 Suns.', 'The mass that turns into energy is $0.47 × 2 × 10^{30} × 0.00065$ kg, or 6.1 × 10²⁶ kg:', '=6.1 × 10^{26} × 9 × 10^{16} = 5.5 × 10^{43} \\text{ J}', '=\\frac{5.5 × 10^{43}}{54 × 3.83 × 10^{26}} = 2.7 × 10^{15} \\text{ s}', 'About 85 million years. The hydrogen shell helps out and makes it a bit more.'],
    ['Why was no carbon made in the Big Bang?', 'By the time there was helium, the gas was already too thin and cooling too fast for three to meet.'],
    ['Do all stars have a flash?', 'No. Over about 2 Suns, helium lights before the core is packed. Those start gently.'],
    ['Where does the oxygen you breathe come from?', 'From the next step: a carbon catches one more helium. That happens in the same core. So you get both.'])
  + deep('*A level predicted from life.* In 1953 Fred Hoyle argued that carbon must have a special energy level at about 7.7 MeV. Without it there would be almost no carbon, and nobody to ask. The people in the lab doubted it, but looked, and found it at 7.65.', '*A second climb.* When the helium in the core is gone, the same thing happens again. The core of carbon and oxygen shrinks, now two shells burn around it, and the star swells for the second and last time.') },

{ id: 'shed', t: 'Giving it back', s: 'How a giant blows itself away',
  lead: 'A star like the Sun doesn’t explode. It breathes out its outer half, and for a short while that breath glows.',
  body: play('shed')
  + p('A giant’s surface is so far from its centre that it hardly holds on to it. Late in life the star also begins to pulse, once in about a year. Each beat throws gas up to where it is cool enough for dust to form. Then light pushes on the dust, and the dust drags the gas along.')
  + eq('g ∝ \\frac{M}{R^2}')
  + why('How weak is that?', 'At 200 times the radius the pull is 40,000 times less than on the Sun today. The Sun’s surface pulls 28 times as hard as Earth’s. The giant’s pulls less than a thousandth as hard as Earth’s.')
  + p('At the end it loses a Sun’s mass in 10,000 to 100,000 years. What remains is the bare hot core. Its ultraviolet light makes the gas glow, and that is a *planetary nebula*. It has nothing to do with planets. They looked like little discs in old telescopes.')
  + h('How old is one?') + eq('t = \\frac{R}{v}') + def(['R', 'the radius of the shell'], ['v', 'how fast it grows, about 20 to 30 km/s'])
  + why('How do we know the speed?', 'From the colours of the gas, as in Light on the move. The near side comes toward us and is shifted to blue, and the far side to red. Half the difference is the speed.')
  + ex('The Dumbbell', 'It is 1.35 light-years in radius and grows at 31 km/s. A light-year is 9.46 × 10¹² km:', '=t = \\frac{1.35 × 9.46 × 10^{12}}{31} = 4.1 × 10^{11} \\text{ s}', 'About 13,000 years.')
  + why('Why do they fade so soon?', 'The same gas fills a growing ball, so it thins as $1 / R^3$. How brightly it glows depends on particles meeting, which goes as density squared. After 20,000 years or so there is nothing left to see. So of all the billions of stars in the galaxy, only a few thousand show one now.')
  + h('What it gives') + p('In the last stage the star brings up fresh carbon from below. It also builds heavier elements by adding neutrons one by one: strontium, barium, lead. All that goes out into space, and into the next clouds.')
  + ph(['M27', 'The outer half of a star, 13,000 years after it let go. The faint blue dot in the middle is its core.'], ['M57', 'The Ring Nebula, about 5,000 years old.'])
  + tryit(['The Ring is 0.43 light-years in radius and grows at 25 km/s. How old is it?', '=\\frac{0.43 × 9.46 × 10^{12}}{25} = 1.6 × 10^{11} \\text{ s}', 'About 5,200 years.'],
    ['How big will it be in another 5,200 years, and how much thinner?', 'Twice as wide, and $2^3 = 8$ times thinner.'],
    ['A star of 1 Sun leaves a core of 0.55 Suns. How much goes back to space?', '45% of it. A star of 5 Suns leaves 0.9, so it gives back 82%.'],
    ['How can we tell that stars really make heavy elements?', 'In 1952 Paul Merrill found technetium in some red giants. It has no lasting form and is gone in a few million years. So it must have been made there, recently.'])
  + deep('*Why so many shapes?* A lone round star should blow a round shell. But four in five planetary nebulae are not round. Most likely many of these stars had a partner, or a big planet, that stirred the wind into a disc or jets.', '*Will the Sun make one?* It is right on the edge. Its core may heat up too slowly, so that the gas is gone before it can glow. The newest models say it will make a faint one.', '*What comes next.* The core cools for ever as a white dwarf. The heavy stars go out in quite another way. Both are in the next journey, How stars end.') }
];

const projects = [
{ id: 'darkcloud', ch: 'cloud', t: 'Weigh a dark cloud', s: 'Count the stars it hides',
  lead: 'A dark cloud gives no light of its own. But it hides the stars behind it, and the number that are missing tells you how much dust there is.',
  how: p('Put the *blue* circle on the dark cloud and the *gold* one on a clear part of the same photo. Thule counts the stars in both.') + eq('A = \\frac{\\log (N_0 / N)}{0.35 × 0.82}') + def(['N_0', 'stars in the clear circle'], ['N', 'stars in the dark one'], ['A', 'magnitudes of light lost'])
   + why('Why a log over 0.35?', 'If you could see one magnitude fainter, you would count more stars. In the Milky Way it is about $10^{0.35} = 2.2$ times more. Dust works the other way: each magnitude it takes away costs you a factor of 2.2. So the log of the missing factor counts the magnitudes.')
   + why('What is the 0.82?', 'The photo is mostly red light here, and dust stops red a little less than green. This turns it into the usual figure for green.')
   + p('Then the dust gives the gas, because the two come together in a steady mix:') + eq('M = 20 × A × π R^2') + def(['M', 'in Suns'], ['R', 'the circle’s radius in parsecs'])
   + why('Where does the 20 come from?', 'One magnitude of dust goes with 1.9 × 10²¹ hydrogen atoms behind each square centimetre. With helium, over a square one parsec wide, that weighs 20 Suns.')
   + p('Last, the cloud’s size and weight give its density, and that gives the Jeans mass at 10 K. If the cloud weighs more, it can fall in.')
   + why('Why is the weight only a lower limit?', 'Stars in front of the cloud are still there, so you count some that aren’t behind it. Where it is thickest, all the others are gone, and a photo can’t tell thick from very thick.')
   + deep('*An old method.* Max Wolf thought of it in 1923, with photos on glass.', '*How it did.* On one real 54-minute Dwarf photo of the North America Nebula, the dark gulf held only 1 to 14 stars where clear sky held 25 to 71. That gives at least 870 Suns in a circle 11 light-years wide. Its Jeans mass is about 20. Young stars have been found in it with infrared telescopes.', '*When not to trust it.* If the dark circle holds more than half as many stars as the clear one, it may just be chance or thin cloud, and Thule says so.') },
{ id: 'nebage', ch: 'shed', t: 'How old is a nebula?', s: 'From its width in your photo',
  lead: 'Glowing gas spreads at a speed we know. So its size tells you when it began.',
  how: p('Lay the circle over the nebula. The photo’s scale turns its size into an angle, and the distance turns that into light-years:') + eq('R = d × \\frac{\\text{angle}}{206,265}') + eq('t = \\frac{R}{v}')
   + why('Where does 206,265 come from?', 'It is the number of arcseconds in the angle whose arc is as long as its radius. For small angles, size over distance is just the angle measured that way.')
   + why('How fast does it spread?', 'For gas around young stars Thule takes 10 km/s. It is heated to about 10,000 degrees, and that is how fast such gas pushes out into its cold surroundings. For the shell of a dying star it is 20 to 30 km/s, measured from its colours.')
   + why('How good is it?', 'For planetary nebulae, to within a third or so. For star-forming ones, a factor of two or three. They slow down as they sweep up gas, which makes them older than this. But winds from the stars push as well, which makes them younger. The distance is rarely known to better than 10%.')
   + deep('*Compare.* The Heart Nebula comes out at 2 to 3 million years. Its cluster is 1 to 4 million years old by its stars. The Dumbbell comes out at 13,000 years, the usual figure being 10,000 to 15,000.', '*Watch it grow.* Compare photos of the Ring from 50 years apart and it has really become wider, by about 1″. With the speed in km/s, that also gives its distance.') },
{ id: 'giantsize', ch: 'swell', t: 'Size up a giant', s: 'With your eyes, tonight',
  lead: 'Some of the brightest stars are giants. Match their colour, and you can work out how wide they are.',
  how: steps('*1.* Pick a star that is up. Look at it for a minute with your eyes, or with binoculars slightly out of focus. That shows the colour better.', '*2.* Move the slider until the dot on the screen has the same colour.')
   + p('Its brightness and distance are known, so they give its light. Then:') + eq('R = \\sqrt{L} × (\\frac{5,772}{T})^2')
   + why('Why does the colour matter so much?', 'It comes in twice. A cooler surface gives less light from each square metre, so the star has to be bigger to look this bright. It also gives most of its light in the infrared, which you can’t see, and that has to be added.')
   + why('How far off can I be?', 'If you are 10% wrong in heat, the width is wrong by 20 to 60%. The coolest stars are the worst. With the eye alone that is about what to expect.')
   + deep('*How we know the real widths.* Several telescopes far apart can work together like one huge one. That shows some stars as tiny discs. Betelgeuse was the first, in 1920. Its disc is 0.05″ wide, a coin seen from 100 km.', '*How it does.* With the accepted heat for each star, these sums give Aldebaran and Pollux to 1%, Arcturus to 3%, and Betelgeuse 18% too wide. Its distance and dust are poorly known.') }
];
Course.list.push({ id: 'starlives', t: 'Lives of stars', s: 'From cold clouds to giants', pic: ['IC 1805', 'M42', 'M27'], ch: LIVES });
Course.projects.push(...projects);
for (const g of Course.map) { const L = g[1], i = L.findIndex(q => Array.isArray(q) && q[0] === 'Lives of stars'); if (i >= 0) L[i] = 'starlives'; }
})();
