// The Learn tab's ninth journey: How stars end. Same helpers and rules as course.js.
// Burning stages: Woosley, Heger & Weaver 2002 (star of 20 Suns). White dwarf sizes: Nauenberg 1972. Cooling: Mestel 1952.
(() => {
const { p, h, eq, def, steps, ex, why, tryit, deep, play, ph } = Course.h;
const ENDS = [
{ id: 'ember', t: 'White dwarfs', s: 'A Sun’s worth of ash, the size of Earth',
  lead: 'More than nine stars in ten end quietly. What is left is a hot ball of carbon and oxygen that no longer burns anything.',
  body: play('ember')
  + p('A normal star is held up by heat. A white dwarf isn’t. It could cool for ever and not shrink, because its *electrons* hold it up, and they need no heat for it.')
  + why('How can cold electrons push back?', 'No two electrons can be in the same place with the same motion. It is a basic rule of nature, the *exclusion principle*. Pack them tightly and each has less room, so its motion must be faster to be different from its neighbours’. That motion is a pressure, and it is there even at absolute zero. It is the packed core from Making carbon, now on its own.')
  + h('Heavier is smaller') + eq('R = 0.012 × M^{-1/3}') + def(['R', 'the radius, in Suns'], ['M', 'the mass, in Suns, up to about half a Sun'])
  + why('Why does adding mass shrink it?', 'The weight to hold up goes as $M^2 / R^4$. The push of the electrons goes as density to the power $5/3$, which is $M^{5/3} / R^5$. Set them equal and $R$ goes as $M^{-1/3}$. More mass means more weight, and the electrons only push harder if they are packed closer.')
  + ex('A teaspoon of Sirius B', 'The bright star Sirius has a white dwarf beside it. It has 1.02 times the Sun’s mass in 0.0081 of its radius, less than Earth’s:', '=ρ = \\frac{2.03 × 10^{30}}{4.19 × (5.64 × 10^6)^3} = 2.7 × 10^9 \\text{ kg/m}^3', 'That is 2.7 tons in each cubic centimetre, and 13 tons in a teaspoon.')
  + h('The limit') + p('Near the top of the slider the rule breaks, and the star shrinks to nothing. No white dwarf can be heavier than *1.44 Suns*.')
  + why('Why is there a limit at all?', 'Squeezed hard enough, the electrons move at nearly the speed of light. They can’t go faster, so extra squeezing helps less. The push now goes as density to the $4/3$, which is $M^{4/3} / R^4$. The weight goes as $M^2 / R^4$. The size is the same on both sides and drops out. Only one mass balances. Go over it, and no size is small enough.')
  + h('Fading for ever') + eq('t = 5.2 \\text{ million years} × L^{-5/7}') + def(['t', 'its age as a white dwarf, for 0.6 Suns'], ['L', 'its light, in Suns'])
  + why('Why does it take so long to cool?', 'It holds as much heat as a star’s core had, and has only the skin of a planet to lose it through. As it cools it shines less, so it cools more slowly still.')
  + ex('A faint one', 'A white dwarf gives a thousandth of the Sun’s light:', '=t = 5.2 × 1,000^{0.714} = 720 \\text{ million years}')
  + ph(['M27', 'The faint star in the middle is a white dwarf in the making. It still has 85,000 degrees left to lose.'])
  + tryit(['A white dwarf has 0.2 Suns of mass and another has 0.4. How do their sizes compare?', '=2^{-1/3} = 0.79', 'The heavier one is about a fifth smaller.'],
    ['How old is one with 1/10,000 of the Sun’s light?', '=5.2 × 10,000^{0.714} = 3,700 \\text{ million years}'],
    ['The faintest white dwarfs near us give about 1/25,000. What does that say about our part of the galaxy?', '=5.2 × 25,000^{0.714} = 7,200 \\text{ million years}', 'Stars have been dying here for at least that long. With better cooling sums it comes to 8 to 10 billion years.'],
    ['Will the Sun’s white dwarf ever collapse?', 'No. It will have about 0.54 Suns, far under the limit.'])
  + deep('*Worked out at sea.* Subrahmanyan Chandrasekhar found the limit in 1930, aged 19, on the ship from India to England. It was argued against for years.', '*They turn to crystal.* When it is cool enough, the carbon and oxygen lock into a lattice. That gives off a little heat and delays the fading by a billion years or so. The Gaia satellite saw the pile-up in 2019.', '*When one is fed.* A white dwarf that takes gas from a partner, or meets another white dwarf, can catch fire all at once. That is the exploding lamp from Exploding stars.') },

{ id: 'iron', t: 'Down to iron', s: 'Each fuel is hotter, poorer and quicker',
  lead: 'A star over about 8 Suns can go on burning its own ash, five times over. Each time buys it less time, and then it reaches iron.',
  body: play('iron')
  + p('When one fuel runs out, the core shrinks and heats until the next can burn. In the end the star is layered like an onion, with hydrogen outside and iron in the middle.')
  + why('Why does each fuel need more heat?', 'A carbon nucleus has six protons and an oxygen nucleus eight. The more charge, the harder they push each other away, so they must hit each other faster.')
  + h('How tightly a nucleus is held')
  + p('Fusion pays because the new nucleus is held together more tightly than the pieces were. This is how tightly, for each particle in it:')
  + p('Helium 7.07 · Carbon 7.68 · Oxygen 7.98 · Silicon 8.45 · *Iron 8.79* · Uranium 7.59')
  + eq('E = 9.65 × 10^{13} × (B_2 - B_1)') + def(['E', 'joules from each kilogram'], ['B_1, B_2', 'before and after, from the list. Loose hydrogen is 0'])
  + why('Why does iron come out on top?', 'The force that glues a nucleus only reaches the next neighbour, but charge pushes from right across it. In a small nucleus, adding particles gives each more neighbours. In a big one, it mostly adds push. Iron is where the two are even.')
  + ex('What is left to gain?', 'Hydrogen to helium:', '=9.65 × 10^{13} × 7.07 = 6.8 × 10^{14} \\text{ J}', 'Silicon to iron:', '=9.65 × 10^{13} × 0.34 = 3.3 × 10^{13} \\text{ J}', 'The last fuel gives a twentieth as much as the first.')
  + h('Why it speeds up so much') + p('Poorer fuel is only part of it. Hydrogen lasts 8 million years in a star of 20 Suns, and silicon lasts under two weeks.')
  + why('Where does all the energy go?', 'Above half a billion degrees, light in the core is strong enough to make pairs of particles, and some of those end as *neutrinos*. Neutrinos fly straight out. The core is suddenly like a house with no walls. To stay hot it must burn thousands of times faster. The surface hardly notices, since light from the core would take thousands of years to get there.')
  + why('Why does it stop at iron?', 'Joining iron to anything makes a nucleus that is held less tightly. So it takes energy instead of giving it. The core has nothing left to burn, and it is held up only by its electrons. They have the limit from White dwarfs.')
  + tryit(['How much energy does a kilogram of helium give when it becomes carbon?', '=9.65 × 10^{13} × 0.61 = 5.9 × 10^{13} \\text{ J}', 'About a twelfth of what hydrogen gave.'],
    ['Splitting uranium into middle-sized pieces (about 8.5) gives energy too. How much?', '=9.65 × 10^{13} × 0.9 = 8.7 × 10^{13} \\text{ J}', 'It comes down the other side of the same hill.'],
    ['The silicon in the core makes iron at about 0.13 Suns a day. How long until there are 1.44 Suns?', '=\\frac{1.44}{0.13} = 11 \\text{ days}'],
    ['Could you see from outside that a star has reached silicon?', 'Hardly. The news would have to come by light through the whole star. Neutrinos would tell, and for Betelgeuse today’s detectors could warn us hours to days ahead.'])
  + deep('*It is really nickel.* Silicon burning makes mostly nickel-56, which has as many protons as neutrons. It decays to cobalt in days and then to iron in months. That decay lights up a supernova for its first year.', '*Where you come from.* The oxygen you breathe and the calcium in your bones were mostly made in shells like these. The iron in your blood came from both kinds of supernova.') },

{ id: 'collapse', t: 'A quarter of a second', s: 'How a heavy star dies',
  lead: 'It takes a star millions of years to build its iron core. The core falls in faster than you can blink.',
  body: play('collapse')
  + p('At about 1.4 Suns the electrons lose. The core, as wide as the Moon, drops to a ball some 60 kilometres wide. Then it stops dead, because its nuclei touch.')
  + eq('t = \\sqrt{\\frac{3π}{32 G ρ}}') + def(['t', 'the time to fall in with nothing holding it up'], ['ρ', 'the density at the start'])
  + why('What makes it fall so freely?', 'Two things take away the support. The heat is so great that light breaks iron back into helium, which swallows energy. And electrons are pushed into protons to make neutrons, so the very electrons that held it up are gone.')
  + ex('How fast?', 'The core starts at 2 × 10¹¹ kilograms per cubic metre:', '=t = \\sqrt{\\frac{9.42}{32 × 6.67 × 10^{-11} × 2 × 10^{11}}} = 0.15 \\text{ s}')
  + h('Where the energy comes from') + eq('E = \\frac{3}{5} × \\frac{G M^2}{R}')
  + ex('One neutron star', 'With 1.4 Suns ending up 12 kilometres in radius:', '=E = 0.6 × \\frac{6.67 × 10^{-11} × (2.8 × 10^{30})^2}{12,000}', '=E = 2.6 × 10^{46} \\text{ J}', 'That is over 200 times all the light the Sun will give in 10 billion years.')
  + why('Why does it explode if it falls in?', 'The middle stops, but the rest is still coming. It hits the hard ball and bounces, and that sends out a shock. The shock stalls after 150 kilometres or so. For half a second a flood of neutrinos from the hot ball heats the gas behind it. Only 1 in 100 needs to be caught to get it going again. Then it takes hours to reach the surface.')
  + p('So 99% goes out as neutrinos. About half a per cent throws the star apart. And one part in ten thousand is the light, which still outshines a galaxy.')
  + h('Seen in 1987') + p('A star blew up 168,000 light-years away, in the galaxy next door. Three detectors deep underground caught 24 of its neutrinos within 13 seconds, hours before anyone saw its light.')
  + why('Why did the neutrinos win the race?', 'They left when the core fell in and went straight through the star. Light had to wait for the shock to break out of the surface.')
  + tryit(['About 1.4 × 10⁵⁸ neutrinos left that star. How many went through each square centimetre of the Earth? It was 1.6 × 10²³ cm away.', '=\\frac{1.4 × 10^{58}}{4π × (1.6 × 10^{23})^2} = 4 × 10^{10}', '40 billion, and nobody felt a thing.'],
    ['Our galaxy should have one or two of these a century. Why has nobody seen one here since 1604?', 'Dust. Most happen far off in the disc, behind the same dark clouds that you see in the Milky Way. Neutrinos would tell us at once.'],
    ['A supernova in M101 peaks at magnitude 11. The galaxy is 21 million light-years away. How bright was it really, as a magnitude at 32.6 light-years?', '=11 - 5 × \\log (\\frac{21,000,000}{32.6}) = -18', 'As bright as a billion Suns.'])
  + deep('*Some fail.* If too much falls back, the ball becomes a black hole, and the star may just go out. One star of 25 Suns in NGC 6946 seems to have done this in 2009.', '*Betelgeuse.* It will do this some time in the next 100,000 years. It will be about as bright as a half Moon, all in one point, for a few months. At 550 light-years it can’t harm us.') },

{ id: 'wreck', t: 'What gets blown out', s: 'Shells that glow for 50,000 years',
  lead: 'The star’s outer layers fly off at a thirtieth of the speed of light. They plough into the gas around them, and that is what you photograph.',
  body: play('wreck')
  + p('For a few hundred years nothing slows them. Then the shell has swept up more gas than it brought, and it behaves like a blast wave.')
  + eq('R = 1.15 × (\\frac{E t^2}{ρ})^{1/5}') + def(['R', 'the radius in metres'], ['E', 'the energy, about 10⁴⁴ joules'], ['ρ', 'the density of the gas around it']) 
  + why('Why the fifth root?', 'The energy stays, but it is shared by more and more gas. That gas has mass $ρ R^3$ and speed $R / t$. So $E$ goes as $ρ R^3 × R^2 / t^2$, which is $ρ R^5 / t^2$. Solve for $R$. It means that even a mistake of 10 times in the energy changes the size by only 1.6 times.')
  + ex('After a thousand years', 'With one atom in each cubic centimetre, $ρ$ is 2.3 × 10⁻²¹:', '=R = 1.15 × (\\frac{10^{44} × (3.2 × 10^{10})^2}{2.3 × 10^{-21}})^{0.2}', '=R = 1.5 × 10^{17} \\text{ m} = 16 \\text{ light-years}')
  + h('Slower, then brighter') + eq('v = \\frac{2 R}{5 t}')
  + why('Why two fifths?', 'If the radius grew steadily, its speed would be $R / t$. But it grows as $t^{2/5}$, slower and slower. So the speed now is two fifths of the average so far.')
  + why('Why do old ones make the best photos?', 'A young shell is at millions of degrees and shines in X-rays. When it slows to about 200 km/s, the gas behind the edge can cool to 10,000 degrees. There oxygen glows blue-green and hydrogen red. Where you look along the edge of a thin sheet, you see a bright thread.')
  + ph(['NGC 6960', 'Part of the Veil. It is 10,000 to 20,000 years old, and the threads are sheets seen edge on.'])
  + h('What it is made of') + p('The wreck carries the onion with it. A star of 20 Suns throws out about 2 Suns of oxygen and a tenth of a Sun of iron, and that mixes into the next clouds. Each generation of stars has a little more to make planets with.')
  + tryit(['How wide is the same shell, across, after 20,000 years?', '=2 × 16 × 20^{0.4} = 106 \\text{ light-years}'],
    ['And how fast is it by then? Its radius is 5 × 10¹⁷ metres and 20,000 years is 6.3 × 10¹¹ seconds.', '=v = \\frac{2 × 5 × 10^{17}}{5 × 6.3 × 10^{11}} = 320 \\text{ km/s}'],
    ['The Crab is 5.5 light-years in radius and spreads at 1,500 km/s. How old is it if it never changed speed?', '=\\frac{5.2 × 10^{16}}{1.5 × 10^6} = 3.5 × 10^{10} \\text{ s} = 1,100 \\text{ years}'],
    ['The Crab doesn’t follow the fifth-root rule. Why not?', 'It has swept up little gas so far, and the star left inside is still pushing it.'])
  + deep('*The bomb.* Geoffrey Taylor worked out this formula in 1941 for the first atomic bomb. He later got its secret energy from dated photos in a magazine.', '*Cosmic rays.* Particles that cross the shock back and forth gain speed each time. Much of the fast stuff that hits our air comes from such shells.', '*Iron on the sea floor.* A layer about 2 to 3 million years old holds iron-60, which only stars make. A supernova went off within about 300 light-years of us then.') },

{ id: 'pulsar', t: 'Neutron stars', s: 'A lighthouse 24 kilometres wide',
  lead: 'What is left of the core weighs more than the Sun and would fit over a city. It can spin hundreds of times a second.',
  body: play('pulsar')
  + p('It has beams of radio waves from its magnetic poles, which are not quite where it turns. Each time a beam sweeps past us there is a tick. That is a *pulsar*.')
  + h('Why it spins so fast') + eq('P_2 = P_1 × (\\frac{R_2}{R_1})^2') + def(['P', 'the time for one turn'], ['R', 'the radius, before and after'])
  + why('Why squared?', 'Spin is kept: mass times speed times radius stays the same. Halve the radius and the speed doubles. There is also only half as far to go round. So one turn takes a quarter of the time.')
  + ex('A core that turns once in 8 minutes', 'It goes from 1,500 kilometres to 12:', '=480 × (\\frac{12}{1,500})^2 = 0.031 \\text{ s}', 'About 32 turns a second. The Crab’s makes 30.')
  + h('How we know what it is') + eq('ρ > \\frac{3π}{G P^2}')
  + why('How can a tick give a density?', 'At its equator, a spinning star must hold on by gravity. It flies apart if the turn is shorter than an orbit at the surface. By Kepler’s rule that orbit depends only on density.')
  + ex('The Crab', 'It turns in 0.0334 seconds:', '=ρ > \\frac{9.42}{6.67 × 10^{-11} × 0.00112}', '=ρ > 1.3 × 10^{14} \\text{ kg/m}^3', 'White dwarfs are at most about 10¹³. So it has to be something denser, and only a neutron star is.')
  + h('Slowing down') + p('Its field drags on space like a paddle, so it slows. The Crab’s turn gets longer by 4.2 × 10⁻¹³ seconds every second. That gives an age:')
  + eq('t = \\frac{P}{2 P\'}') + def(['P\'', 'how fast the turn grows'])
  + why('Why the 2?', 'It slowed much faster when it was young. Dividing by today’s rate alone would make it twice too old.')
  + ex('Its age', '=t = \\frac{0.0334}{2 × 4.2 × 10^{-13}} = 4.0 × 10^{10} \\text{ s}', 'That is 1,260 years.', 'It was seen to explode in 1054, so it is really under 1,000. The rule is only rough.')
  + ph(['M1', 'The star in the middle turns 30 times a second. The energy it loses is what makes the whole cloud shine.'])
  + tryit(['How much does a teaspoon (5 cm³) of neutron star weigh? Its density is 3.8 × 10¹⁷ kg/m³.', '=3.8 × 10^{17} × 5 × 10^{-6} = 1.9 × 10^{12} \\text{ kg}', 'About 2 billion tons, as much as a small mountain.'],
    ['Vela turns in 0.0893 s and slows by 1.25 × 10⁻¹³. How old is it?', '=\\frac{0.0893}{2.5 × 10^{-13}} = 3.6 × 10^{11} \\text{ s} = 11,000 \\text{ years}'],
    ['The fastest one turns in 0.0014 s with a radius of 12 km. How fast does its equator move?', '=\\frac{2π × 12,000}{0.0014} = 5.4 × 10^7 \\text{ m/s}', 'Almost a fifth of the speed of light.'],
    ['There may be a hundred million neutron stars in our galaxy, but we know about 4,000 pulsars. Where are the rest?', 'Most have slowed until their beams went out. And of those still going, most beams never sweep past us.'])
  + deep('*Little green men.* Jocelyn Bell found the first in 1967, as a bit of scruff on a paper chart. It ticked every 1.337 seconds, so evenly that they jokingly called it LGM-1.', '*Held up by neutrons.* The exclusion principle works for neutrons too, with help from the force between them. There is a limit again, at about 2.2 Suns or a bit more.', '*Better than most clocks.* Old pulsars that were spun up by a partner keep time to a millionth of a second over years. Dozens of them together are used to feel slow ripples in space.') },

{ id: 'hole', t: 'Black holes', s: 'Where even light can’t get out',
  lead: 'Above two or three Suns nothing we know can hold a dead core up. It falls in on itself, and what is left is mostly a rule about space and time.',
  body: play('hole')
  + eq('R = \\frac{2 G M}{c^2}') + eq('R = 2.95 \\text{ km} × M') + def(['R', 'the edge, the *horizon*'], ['M', 'the mass, in Suns'])
  + why('Where does that come from?', 'Take the escape speed, $v = \\sqrt{2 G M / R}$, and ask when it is the speed of light. That is not really a fair way to do it, since light doesn’t slow down as it climbs. But the full theory gives exactly the same size.')
  + ex('A few edges', 'The Sun, if you could squeeze it: 3 kilometres. Earth: 9 millimetres. The one in the middle of our galaxy, 4.3 million Suns:', '=2.95 × 4.3 × 10^6 = 1.3 × 10^7 \\text{ km}', 'Less than a quarter of the way from the Sun to Mercury.')
  + h('Time runs slow') + eq('\\text{rate} = \\sqrt{1 - \\frac{R}{r}}') + def(['r', 'how far from the centre a clock hangs'])
  + why('Why does time slow down?', 'Light that climbs out loses energy, so its waves come fewer per second. But no wave can go missing on the way. So if 100 leave each second down there, and only 50 arrive each second up here, their second must be two of ours.')
  + why('Is this real, or only maths?', 'It is real enough that satellites need it. Clocks in GPS satellites gain 45 millionths of a second a day because they are higher up. Without the correction, your map would drift by kilometres a day.')
  + h('What it does not do') + p('It doesn’t suck. From far away it pulls just like any star of the same mass. If the Sun became one, Earth would keep to its orbit.')
  + h('Being pulled apart') + eq('a = \\frac{2 G M l}{r^3}') + def(['a', 'the difference in pull from your head to your feet'], ['l', 'your height'])
  + why('Why are the big ones gentler?', 'At the horizon $r$ goes as $M$, so $a$ goes as $M / M^3$, or $1 / M^2$. A hole of 10 Suns would tear you apart long before you got there. You could cross the edge of the one in our galaxy without feeling a thing.')
  + h('How do you weigh nothing?') + p('With things that go round it. The star S2 circles the middle of our galaxy in 16.05 years, at 1,025 times the distance from here to the Sun:')
  + eq('M = \\frac{a^3}{P^2}') + ex('Our galaxy’s own', '=M = \\frac{1,025^3}{16.05^2} = 4.2 \\text{ million Suns}', 'At its closest S2 comes within 120 Earth–Sun distances, so all that mass is inside. And nothing is seen there but a faint radio glow.')
  + tryit(['How slow does a clock run at twice the size of the horizon?', '=\\sqrt{1 - 1/2} = 0.71'],
    ['How close must you hang for time to run at half speed?', '$1 - R / r = 0.25$, so $r = 1.33 R$. For a hole of 10 Suns that is 39 km from the centre, 10 km above the edge.'],
    ['The hole in M87 has 6.5 billion Suns. How wide is its horizon, compared with the orbit of Neptune (4.5 billion km in radius)?', '=2.95 × 6.5 × 10^9 = 1.9 × 10^{10} \\text{ km}', 'Four times larger.'],
    ['Why are some black holes among the brightest things in the sky?', 'Gas that falls in forms a disc first and rubs itself hot. That turns 6 to 40% of its mass into light. Fusion manages 0.7%.'])
  + deep('*The picture.* In 2019 radio telescopes across the Earth, working as one, showed the shadow of the hole in M87. It is 42 millionths of an arcsecond wide, a doughnut on the Moon.', '*In your own photos.* M31, M51, M81 and M101 have one in the middle, or may have. M31’s has over 100 million Suns. The glow you see there is stars, not the hole.', '*What is inside?* Nobody knows. The maths ends in a point with no size, which most likely means that the maths is missing something.') },

{ id: 'merge', t: 'When two meet', s: 'Hearing space shake',
  lead: 'Two dead stars that circle each other lose energy to ripples in space itself. They get closer, faster and louder, until they touch.',
  body: play('merge')
  + p('Any two things that circle each other make *gravitational waves*. For planets they are hopelessly weak. For two black holes they are, for a moment, more powerful than all the stars we can see.')
  + why('Why do they spiral in?', 'The waves carry energy off. An orbit that loses energy gets smaller, and a smaller orbit is faster. Faster orbits make stronger waves. So it runs away, and the pitch rises in a *chirp*.')
  + h('Weighing with a chirp') + eq('t = 0.0104 \\text{ s} × (\\frac{f}{100})^{-8/3} × (\\frac{M}{30})^{-5/3}') + def(['t', 'the time left until they meet'], ['f', 'waves per second right now'], ['M', 'the *chirp mass*, in Suns'])
  + why('What is a chirp mass?', 'Two masses go into the sum, but always in the same mix: $(m_1 m_2)^{3/5} / (m_1 + m_2)^{1/5}$. For two equal ones it is 0.87 of either. So the chirp gives this one number very well, and each mass less well.')
  + why('Why do heavy ones chirp faster?', 'Their waves are far stronger, so they lose energy faster. It takes them less time to go from low to high.')
  + ex('Two neutron stars', 'With 1.4 Suns each, the chirp mass is 1.2. From 30 waves a second:', '=t = 0.0104 × 0.3^{-8/3} × 0.04^{-5/3} = 55 \\text{ s}', 'Two black holes of 30 Suns take a third of a second.')
  + why('Why is the pitch twice the orbit?', 'After half a turn the two have swapped places. For space around them that looks the same again. So there are two waves in each turn.')
  + h('How small it is') + p('The first one was caught on 14 September 2015. It made two 4-kilometre tunnels in the United States longer and shorter by a four-hundredth of the width of a proton. The source had turned three whole Suns of mass into waves, 1.4 billion years ago.')
  + h('Where gold comes from') + p('In 2017 two neutron stars were heard to merge, and 70 telescopes then saw the glow. Its colours showed newly made heavy metals. Such crashes make much of the gold and platinum there is.')
  + why('Why does that take neutron stars?', 'Nuclei heavier than iron can’t be made by fusion for profit. They are made by firing neutrons into iron, faster than the new nuclei can decay. That needs a huge crowd of loose neutrons, and tearing a neutron star gives just that.')
  + tryit(['Two black holes have 36 and 29 Suns. What is their chirp mass?', '=\\frac{(36 × 29)^{0.6}}{65^{0.2}} = 28 \\text{ Suns}'],
    ['How much energy is in 3 Suns of mass?', '=3 × 2 × 10^{30} × 9 × 10^{16} = 5.4 × 10^{47} \\text{ J}', 'About 20 times the energy of a supernova, neutrinos and all.'],
    ['A chirp is at 30 waves a second and has 6 seconds left. How heavy?', '$6 = 0.0104 × 24.8 × (M / 30)^{-5/3}$, so $(M / 30)^{-5/3} = 23$ and $M = 4.6$ Suns.'],
    ['Will the Sun and Earth ever spiral together this way?', 'Not in any time that matters. They give off 200 watts, enough for a few light bulbs.'])
  + deep('*First seen without hearing it.* In 1974 Russell Hulse and Joseph Taylor found a pulsar circling another neutron star. Its orbit shrinks by 3.5 metres a year, just as Einstein’s sums say.', '*How many?* About 300 mergers had been caught by 2025. Most are black holes of 10 to 40 Suns, heavier than anyone expected.', '*A new kind of ruler.* The chirp gives the mass, the mass gives the true loudness, and that gives the distance. No ladder is needed.') }
];
const projects = [
{ id: 'snhunt', ch: 'collapse', t: 'Hunt for a supernova', s: 'In your own galaxy photos',
  lead: 'A star that blows up in another galaxy looks like one new dot in your photo. People with small telescopes find them every year.',
  how: p('Thule works out exactly where your photo points and fetches a survey picture of the same place, taken between 2010 and 2015. Then it compares how bright each of your stars is in the two. Any star in the galaxy that is four times brighter than it should be, or wasn’t there, gets a circle.')
   + p('New galaxy photos are checked like this by themselves. If something turns up, Tonight tells you.')
   + p('Switch between the two and look for yourself as well. *Plant one* hides a made-up star in your photo, to see if you can find it.')
   + why('Why not just look at the photo?', 'A galaxy is full of dots: stars of our own in front of it, clusters and glowing clouds. A new star looks no different. Only an older picture can tell.')
   + why('How often does it happen?', 'A big spiral has one every 30 to 100 years. Photograph 30 galaxies all year, and you could expect to have one in view about once. M101 has had five since 1909, the last in 2023, and it was bright enough for a Dwarf.')
   + h('If something is circled') + steps('*1.* Take another photo on another night. A real one is still there, in the same place.', '*2.* An asteroid will have moved, or gone. This is the most common false alarm near the path of the planets.', '*3.* Look at the list of recent bright supernovae (search for “Latest Supernovae”). Someone has often been there first.', '*4.* If it isn’t listed, report it to the Transient Name Server.')
   + deep('*How well it does.* On 14 real Dwarf photos of galaxies, about 7,700 stars were compared and none inside a galaxy was circled by mistake. Eight outside were, so only the galaxy itself is searched. Made-up stars of magnitude 13, put inside big galaxies such as M51 and M101, were found 7 to 9 times in 10. In small galaxies it was about 2 in 10, and at magnitude 15 almost none. So no circle doesn’t prove that nothing is there.', '*What it misses.* Mostly stars that land on top of another star or a bright knot. A longer photo goes fainter.', '*Why the survey looks odd.* In a galaxy as wide as M31 its smooth glow was taken out, so mostly the dust and stars are left.') },
{ id: 'crabgrow', ch: 'wreck', t: 'Watch a wreck grow', s: 'And find the year it blew up',
  lead: 'The Crab Nebula is growing fast enough to see. Two sky surveys photographed it 25 years apart.',
  how: steps('*1.* Switch between 1994 and 2019. The stars stay where they are, but the threads move outward.', '*2.* Stretch the old picture until the threads fall on top of the new ones. The number goes up as you get closer.')
   + p('If every thread has always moved at the same speed, the growth gives the age:') + eq('t = \\frac{25 \\text{ years}}{g}') + def(['g', 'the growth: 2% is 0.02'])
   + why('Why does that work?', 'Something that started from a point and has kept its speed is $v t$ wide. In 25 more years it gains $25 v$. The gain divided by the whole is $25 / t$, and the speed drops out. You don’t need the distance either.')
   + why('Why do the threads all fit one stretch?', 'Those farther out are the ones that are faster. That is why they are farther out. It is the same pattern as in the universe as a whole.')
   + why('How close does it get?', 'Chinese astronomers wrote down a new star here on 4 July 1054. The match is about equally good from 2.5 to 2.8%, which gives a year from 1020 to 1130. That is what 25 years can do. Pictures farther apart in time narrow it to 1120 to 1140.')
   + why('Then why isn’t that 1054?', 'The threads must move faster now than they used to. The pulsar in the middle is still pushing them. So counting back at today’s speed gives too short a time.')
   + deep('*When was the old picture taken?* The survey doesn’t say for each place. It was worked out for this page from the drift of 24 stars between three surveys: 1994, give or take 2 years.') },
{ id: 'chirp', ch: 'merge', t: 'Weigh two black holes', s: 'With the first signal ever caught',
  lead: 'This is the real signal of 14 September 2015, as two detectors 3,000 kilometres apart felt it. You can weigh the black holes that made it.',
  how: p('The *gold* line is the measured signal. The *blue* one is what the formula says for the mass on the slider. Find the mass where the waves fall on top of each other.')
   + eq('f = \\frac{1}{π} × (\\frac{5}{256 t})^{3/8} × (\\frac{G M}{c^3})^{-5/8}') + def(['f', 'waves per second'], ['t', 'time left until they meet'], ['M', 'the chirp mass'])
   + why('Where does this come from?', 'It is the rule from When two meet, solved for the pitch. An orbit has a certain energy, and Einstein’s theory says how fast waves carry it off. Together they fix how the pitch must rise.')
   + h('Why black holes?') + p('Two equal ones with this chirp mass weigh about 78 Suns together. Just before the end the waves came 150 times a second, so they circled 75 times a second. Kepler’s rule then gives how far apart they were:')
   + eq('r = (\\frac{G M}{ω^2})^{1/3}') + ex('How close?', '$ω$ is $2π × 75 = 471$ per second:', '=r = (\\frac{1.0 × 10^{22}}{471^2})^{1/3} = 3.6 × 10^5 \\text{ m}', '360 kilometres. Nothing with that mass is so small, except black holes, whose two edges add up to 230.')
   + why('Why doesn’t the formula fit at the end?', 'It treats the two as points that move much slower than light. In the last few waves they go at half the speed of light, and then there is only one. That part needs a supercomputer.')
   + deep('*How it did.* The simple formula fits best at about 34 Suns. The full theory gives 31 as it arrives here. The universe has stretched the waves by 9% on the way, so at the source it was 28.', '*What was done to the signal.* The raw data shakes far more from the ground and from power lines. Each pitch was divided by its usual noise, and only 35 to 350 waves a second were kept. The two detectors were lined up, 7 thousandths of a second apart, and added. Data from the Gravitational Wave Open Science Center.') }
];
Course.list.push({ id: 'starends', t: 'How stars end', s: 'White dwarfs, neutron stars and black holes', pic: ['M1', 'NGC 6960', 'M27'], ch: ENDS });
Course.projects.push(...projects);
for (const g of Course.map) { const L = g[1], i = L.findIndex(q => Array.isArray(q) && q[0] === 'How stars end'); if (i >= 0) L[i] = 'starends'; }
})();
