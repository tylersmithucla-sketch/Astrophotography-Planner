// The Learn tab's tenth journey: Other worlds. Same helpers and rules as course.js.
// Planet and star data: Open Exoplanet Catalogue (MIT). Water zone: Kopparapu et al. 2013, rounded.
(() => {
const { p, h, eq, def, steps, ex, why, tryit, deep, play, ph } = Course.h;
const WORLDS = [
{ id: 'tug', t: 'A star that sways', s: 'Finding what you can’t see by its pull',
  lead: 'A planet next to its star is like a firefly beside a lighthouse. But it pulls on the star, and that you can measure.',
  body: play('tug')
  + p('A planet doesn’t circle its star. Both circle the point where they would balance. The star is so heavy that its circle is tiny, but it takes just as long to go round.')
  + eq('M V = m v') + def(['M, V', 'the star’s mass and speed'], ['m, v', 'the planet’s'])
  + why('Why must the two be equal?', 'They pull on each other with the same force, in opposite directions. So whatever push the planet gets, the star gets too, the other way. If the star is 1,000 times heavier, it moves 1,000 times slower.')
  + h('How fast does it move?') + eq('V = 28.4 \\text{ m/s} × m × M^{-2/3} × P^{-1/3}') + def(['m', 'the planet’s mass, in Jupiters'], ['M', 'the star’s, in Suns'], ['P', 'the time for one round, in years'])
  + why('Why do close planets show up best?', 'Kepler’s rule says that close means fast. A fast planet has more $m v$, and the star has to match it. Speed goes as $P^{-1/3}$, so a planet with a year 1,000 times shorter moves its star 10 times faster.')
  + ex('Jupiter and Earth, seen from afar', 'Jupiter takes 11.86 years:', '=V = 28.4 × 1 × 11.86^{-1/3} = 12.5 \\text{ m/s}', 'Earth is 1/318 of Jupiter and takes one year:', '=V = \\frac{28.4}{318} = 0.09 \\text{ m/s}', 'That is 9 centimetres a second, slower than a tortoise.')
  + h('How do you see it?') + p('By colour, as in Light on the move. When the star comes towards us its lines move to the blue, and when it goes away, to the red.') + eq('\\frac{Δλ}{λ} = \\frac{V}{c}')
  + ex('A shift of 56 metres a second', '=\\frac{56}{3 × 10^8} = 1.9 × 10^{-7}', 'A green line at 500 nm moves by a ten-thousandth of a nanometre. That is about a hundredth of one pixel on the camera.')
  + why('How can you measure a hundredth of a pixel?', 'Not with one line. A star like the Sun has thousands. Each gives a poor answer, but errors in different directions cancel. With 5,000 lines the average is about 70 times better than one line.')
  + why('Why is it only “at least” this heavy?', 'We only see the part of the motion that is towards us. If we look at the orbit from above, there is no shift at all. So the planet has the mass we find, or more.')
  + ph(['HD 62509', 'Pollux. Its light shifts by 41 metres a second and back every 590 days. The planet has at least 2.3 times the mass of Jupiter.'])
  + tryit(['A planet of half a Jupiter goes round a Sun in 4 days (0.011 years). How fast does the star move?', '=28.4 × 0.5 × 0.011^{-1/3} = 64 \\text{ m/s}'],
    ['The best instruments reach about 0.3 m/s. Can they find an Earth around a Sun?', 'No, that is 0.09. But around a star of 0.12 Suns, in the 11-day orbit of Proxima’s planet, it is 1.2 m/s:', '=\\frac{28.4}{318} × 0.12^{-2/3} × 0.031^{-1/3} = 1.2'],
    ['How big is the Sun’s own circle because of Jupiter? Jupiter is 778 million km away and 1/1,047 of its mass.', '=\\frac{778,000,000}{1,047} = 743,000 \\text{ km}', 'The balance point is just outside the Sun’s surface.'],
    ['Why did nobody look for planets with 4-day years before 1995?', 'Nobody thought that they could exist. Ours are all far out, and giants need ice to form.'])
  + deep('*Stars are noisy.* Their surface boils at hundreds of metres a second and has spots that turn with it. Many claimed planets were really spots. That is now the limit, not the instruments.', '*Seen from the side.* The Gaia satellite measures the sway across the sky instead of towards us. That gives the true mass, and it should add thousands of far-out giants.') },

{ id: 'wink', t: 'A star that winks', s: 'When a planet passes in front',
  lead: 'If the orbit is edge on, the planet crosses its star once every round. The star gets a little fainter, always by the same amount.',
  body: play('wink')
  + eq('\\text{dip} = (\\frac{r}{R})^2') + def(['r', 'the planet’s radius'], ['R', 'the star’s'])
  + why('Why squared?', 'What counts is how much of the star’s face is covered. That is one round area over another, and areas go as the radius squared.')
  + ex('Jupiter and Earth in front of the Sun', 'Jupiter is a tenth as wide as the Sun:', '=0.103^2 = 0.0106 = 1.1%', 'Earth is a hundred and ninth:', '=0.00916^2 = 0.000084', 'That is 84 parts in a million, like one switched-off bulb in 12,000.')
  + why('Why is the bottom of the dip round?', 'A star is darker at its rim, as you saw in your own photos of the Sun. A planet in front of the rim hides less light than one in front of the middle.')
  + h('How likely is it?') + eq('\\text{chance} = \\frac{R}{a}') + def(['a', 'the planet’s distance from the star'])
  + why('Where does that come from?', 'The orbit can be tipped any way at all. We see a crossing only if its edge points at us to within the star’s own width. From the planet, the star’s radius looks $R / a$ big, and that is the share of the sky from which it works.')
  + ex('Two chances', 'Earth, 215 Suns’ radii away:', '=\\frac{1}{215} = 0.5%', 'A giant in a 4-day orbit, 10 radii away: 10%. So for every hot giant we see cross, nine don’t.')
  + h('How long it lasts') + eq('t = \\frac{P}{π} × \\frac{R}{a}')
  + why('Why?', 'In a time $P$ the planet goes $2 π a$. To cross the whole star it must go $2 R$. The share of the year is $2 R / (2 π a)$.')
  + ex('Earth again', '=t = \\frac{365 × 24}{3.14 × 215} = 13 \\text{ hours}', 'Thirteen hours, once a year, with a 0.5% chance. That is why the Kepler satellite had to stare at 150,000 stars for four years.')
  + tryit(['A star of 0.5 Suns’ radius dips by 1%. How wide is the planet?', '=0.5 × \\sqrt{0.01} = 0.05 \\text{ Suns}', 'About 5.5 Earths.'],
    ['An Earth crosses a red dwarf of 0.12 Suns’ radius. How deep is the dip?', '=(\\frac{0.00916}{0.12})^2 = 0.0058 = 0.6%', '70 times deeper than for the Sun. Small stars are the best place to find small planets.'],
    ['What else could make a star dip like that?', 'Two stars that just graze each other, or a pair far behind the one you look at. A dip needs a check by the sway of the star, or by its shape and colour.'],
    ['A star has dips every 3.0 days and other dips every 6.1 days. What could that be?', 'Two planets. They pull on each other, so the dips come minutes early or late, and that gives their masses.'])
  + deep('*You can do this.* Amateurs measure 1 to 2% dips with small telescopes and send the times to the professionals. It takes a few hundred short exposures over 4 or 5 hours, with steady comparison stars in the field.', '*Seven at once.* TRAPPIST-1, 41 light-years away, is a star hardly larger than Jupiter. It has seven planets of about Earth’s size that all cross it.') },

{ id: 'kinds', t: 'What are they made of?', s: 'Size and weight together',
  lead: 'The dip gives the size and the sway gives the weight. Together they tell rock from water from gas.',
  body: play('kinds')
  + eq('ρ = 5.5 × \\frac{m}{r^3}') + def(['ρ', 'grams in each cubic centimetre'], ['m, r', 'mass and radius, in Earths'])
  + why('Why the cube?', 'Density is mass over volume, and volume goes as the radius cubed. So the size matters most. If you are 10% wrong in $r$, the density is 30% off.')
  + ex('Two planets', 'Kepler-10 b has 3.3 Earths of mass and 1.47 of radius:', '=ρ = 5.5 × \\frac{3.3}{1.47^3} = 5.7', 'That is rock with an iron core. GJ 1214 b has 8.2 and 2.74:', '=ρ = 5.5 × \\frac{8.2}{2.74^3} = 2.2', 'That must be lots of water, or rock under a thick layer of gas.')
  + why('Why do the rock and water lines bend over?', 'If rock kept its density, the radius would grow as $m^{0.33}$. But the weight squeezes it, so it only grows as $m^{0.27}$. For the heaviest planets the squeezing wins, and Jupiter and one ten times as heavy are the same size.')
  + h('The most common kind') + p('Most of the planets found are between Earth and Neptune in size. Our own system has none of those.')
  + h('The gap') + p('Sort close-in planets by size, and few have around 1.8 Earth radii. There are many smaller ones and many larger ones.')
  + why('Why would a size be missing?', 'They probably all began as rock with a little hydrogen around it. Just 1% of the mass in hydrogen doubles the width. Strong light from the young star, or the planet’s own heat, blows it off. A light one loses it all and becomes bare rock. A heavy one keeps it and stays big. Hardly any end up in between.')
  + h('Giants too close to the fire') + p('Hot Jupiters can’t have formed where they are. There was no ice there and too little to build from. They moved in, either by drifting through the young disc, or by being thrown into a long orbit that tides then made round.')
  + tryit(['A planet has 5 Earths of mass and 1.6 of radius. What is it?', '=5.5 × \\frac{5}{4.1} = 6.7', 'Squeezed rock and iron.'],
    ['Another has 5 Earths and a radius of 6.', '=5.5 × \\frac{5}{216} = 0.13', 'Lighter than cork. Nearly all its volume is warm hydrogen.'],
    ['How strong is gravity on the first one, compared with Earth?', '=\\frac{5}{1.6^2} = 2.0'],
    ['A planet of rock and thin gas can have the same density as one of water. How could you tell them apart?', 'Not by mass and size. You have to look at its air, which is the subject of Reading its air.'])
  + deep('*Inside out.* On the hottest rocky planets the day side is a sea of lava, and rock evaporates and rains down again on the night side.', '*Free ones.* Some planets have been thrown out and drift between the stars with no sun at all. There may be more of them than there are stars.') },

{ id: 'glare', t: 'Seeing one directly', s: 'A firefly beside a lighthouse',
  lead: 'Only about one in a hundred known planets has been seen as a dot of its own. This is why it is so hard, and how it is done.',
  body: play('glare')
  + h('How faint?') + eq('\\text{share} = A × (\\frac{r}{2 a})^2') + def(['A', 'how much of the light it sends back'], ['r, a', 'its radius and its distance from the star'])
  + why('Where does the 2 come from?', 'The star’s light spreads over a ball with area $4 π a^2$. The planet catches a disc of $π r^2$. Divide the two and it is $(r / 2a)^2$.')
  + ex('Jupiter from far away', 'It is 71,500 km in radius, 778 million km from the Sun, and sends back half:', '=0.5 × (\\frac{71,500}{1.56 × 10^9})^2 = 1.1 × 10^{-9}', 'A billion times fainter than the Sun. That is 22 magnitudes.')
  + h('How close?') + eq('θ = \\frac{a}{d}') + def(['θ', 'the angle, in arcseconds'], ['a', 'in Earth–Sun distances'], ['d', 'in parsecs'])
  + why('Why does this come out in arcseconds?', 'It is how the parsec is defined, as in Stars that shift: one Earth–Sun distance, seen from one parsec, is one arcsecond.')
  + p('Jupiter from 10 parsecs is 0.5″ from the Sun. Any large telescope can split that. The trouble is the glare. Even a perfect mirror spreads a star into rings, as in How sharp can it be, and they are thousands of times brighter than the planet.')
  + h('Three tricks') + steps('*Cover the star.* A small mask in the telescope blocks it, and a second one catches the light that bends around the first.', '*Take out the air.* A mirror that changes shape a thousand times a second undoes the shimmer.', '*Look for heat.* A young planet still glows from its birth.')
  + why('Why does looking for heat help so much?', 'In visible light a planet is only a mirror. In the infrared it shines by itself. At 1,000 K it glows a hundred thousand times fainter than its star instead of a billion. That is why nearly all planets with pictures are young, hot, large and far out.')
  + ex('The outermost planet of HR 8799', 'It is 70 Earth–Sun distances from its star, 41 parsecs away:', '=θ = \\frac{70}{41} = 1.7 \\text{″}', 'That is as wide as many double stars you could split. Four planets have been seen there, moving year by year.')
  + tryit(['Earth is 6,371 km in radius, 150 million km out, and sends back 30%. How faint is it beside the Sun?', '=0.3 × (\\frac{6,371}{3 × 10^8})^2 = 1.4 × 10^{-10}', 'Seven billion times fainter.'],
    ['How far from its star would Earth look at 10 parsecs?', '=\\frac{1}{10} = 0.1 \\text{″}'],
    ['How large a mirror just splits 0.1″ in green light? Use 126 mm for 1″.', '=\\frac{126 \\text{ mm}}{0.1} = 1.3 \\text{ m}', 'To get out of the glare you need several times that.'],
    ['Would a planet be easier or harder to see in the infrared around an old star?', 'Harder than around a young one. Jupiter has cooled to 125 K, and gives off heat only at waves so long that telescopes can’t split it from the Sun.'])
  + deep('*A star behind a flower.* One plan is to fly a petal-shaped screen, 50 metres wide, tens of thousands of kilometres in front of a space telescope. The star would be in shadow before its light reached the mirror.', '*The next big one.* A space telescope to photograph Earths is planned for the 2040s. It has to reach one part in ten billion.') },

{ id: 'zone', t: 'Where water can be', s: 'Not too near, not too far',
  lead: 'Every star has a ring where a planet like ours could have oceans. For a dim star it is very close in.',
  body: play('zone')
  + p('A planet warms up until it gives off as much as it gets. You did this for our own planets in Warm worlds, cold worlds.')
  + eq('T = 279 \\text{ K} × \\frac{L^{1/4}}{\\sqrt{a}} × (1 - A)^{1/4}') + def(['L', 'the star’s light, in Suns'], ['a', 'distance, in Earth–Sun distances'], ['A', 'the share it reflects'])
  + why('Why the fourth root?', 'A warm body gives off $T^4$. So sixteen times more light only makes a planet twice as hot. That is why the zone is as wide as it is.')
  + h('The zone') + eq('a = \\sqrt{L / S}') + def(['S', 'sunlight compared with Earth: 1.1 at the inner edge, about 0.36 at the outer'])
  + why('What sets the inner edge?', 'More heat puts more water in the air. Water vapour traps heat, so it gets hotter still. Past a certain point there is no stopping it, and the ocean boils away. That probably happened to Venus.')
  + why('And the outer edge?', 'A cold planet can keep warm with thick carbon dioxide. But when it is too cold, that gas freezes into clouds and snow. Adding more no longer helps.')
  + ex('The Sun’s zone', '=\\sqrt{1 / 1.1} = 0.95 \\text{ to } \\sqrt{1 / 0.36} = 1.67', 'Mars, at 1.52, is inside. It is too small to have kept its air.')
  + ex('Proxima', 'It gives 0.0016 Suns:', '=\\sqrt{0.0016 / 1.1} = 0.038 \\text{ to } 0.067', 'Its planet b is at 0.049, with a year of 11 days.')
  + h('Trouble close in') + p('So near a small star, tides lock the planet. One side always has day and the other always night. And red dwarfs flare, some for billions of years, which can strip a planet of its air.')
  + why('Then why look there?', 'They are three stars in every four. A small star makes the dip deeper and the sway larger, and a short year means many crossings. They are simply where we can look first.')
  + ph(['M44', 'Even in this young cluster planets have been found. The project shows you which stars.'])
  + tryit(['A star gives 4 times the Sun’s light. Where does a planet get as much as Earth?', '=\\sqrt{4} = 2', 'Twice as far out.'],
    ['How warm is a planet with 0.3 reflected, at 0.05 from a star of 1 Sun?', '=279 × \\frac{0.915}{\\sqrt{0.05}} = 1,140 \\text{ K}', 'Hot enough to melt aluminium.'],
    ['The Sun gets 10% brighter in a billion years. Where is the inner edge then?', '=\\sqrt{1.1 / 1.1} = 1.0', 'Right where we are.'],
    ['Could there be life outside the zone?', 'Yes. Europa and Enceladus have oceans under ice, kept warm by tides. The zone is only for water on the surface, where we could notice it from here.'])
  + deep('*The word is generous.* “In the habitable zone” says how much light a planet gets. It doesn’t say that it has water, or air, or that it is rock.', '*Two kinds of clock.* Big stars have wide zones but die in under a billion years. Small ones last for trillions. Those a little smaller than the Sun may be the best of both.') },

{ id: 'airs', t: 'Reading its air', s: 'Starlight through a thin ring',
  lead: 'While a planet crosses, a little starlight goes through its air. The gases take out their own colours, and so the planet looks a bit wider in those.',
  body: play('airs')
  + p('In a colour that the air blocks, the dip is deeper. Measure the dip in every colour, and you have a spectrum of a sky that nobody has ever seen.')
  + h('How thick is the air?') + eq('H = \\frac{k T}{μ g}') + def(['H', 'the height in which the air thins to about a third'], ['μ', 'the mass of one particle'], ['g', 'the pull of gravity'])
  + why('Why that?', '$k T$ is the energy a particle has from heat. $μ g H$ is what it costs to lift it by $H$. So $H$ is as high as heat can throw it. Light gas, high heat and weak gravity all make puffy air.')
  + ex('Earth and a hot Jupiter', 'Earth, at 288 K, with particles of 29 hydrogen masses:', '=H = \\frac{1.38 × 10^{-23} × 288}{4.8 × 10^{-26} × 9.8} = 8,400 \\text{ m}', 'A hot Jupiter at 1,400 K, with hydrogen at 2.3 and the same gravity:', '=H = \\frac{1.38 × 10^{-23} × 1,400}{3.8 × 10^{-27} × 9.8} = 520 \\text{ km}')
  + h('How much does it show?') + eq('\\text{signal} = \\frac{2 r × 5 H}{R^2}')
  + why('Where does that come from?', 'The air is a thin ring around the planet. Its area is the way round, $2 π r$, times its height. A strong gas blocks light up to about five $H$. Divide by the star’s face, $π R^2$.')
  + ex('Three signals', 'HD 209458 b, a hot Jupiter: 0.07%, or 700 parts in a million. Easy. TRAPPIST-1 e, if it has air like ours: about 70. Hard, but it can be done with dozens of crossings. Earth and the Sun: 1. Nobody can do that yet.')
  + why('Why are clouds such a nuisance?', 'High haze blocks all colours alike. Then you only see the thin air above it, and the bumps in the spectrum go flat. Many planets have disappointed like this.')
  + h('Signs of life?') + p('No single gas proves it. What would be striking is a *mix* that shouldn’t last.')
  + why('Why a mix?', 'Oxygen and methane destroy each other in sunlight within years. Earth has both only because living things keep making them. If you found both on another world, something would have to be making them there too.')
  + tryit(['Titan’s air is at 94 K, with particles of 28, and its gravity is 1.35. How thick is it?', '=H = \\frac{1.38 × 10^{-23} × 94}{4.65 × 10^{-26} × 1.35} = 21 \\text{ km}', 'More than twice Earth’s, in spite of the cold.'],
    ['A planet’s air could be hydrogen (2.3) or carbon dioxide (44). How do their signals compare?', '=\\frac{44}{2.3} = 19', 'Hydrogen shows 19 times better.'],
    ['Why is a small star better here too?', 'The signal goes as $1 / R^2$. A star a tenth as wide gives 100 times the signal.'],
    ['How would our own air look from outside?', 'You have seen it: a red ring around the Earth lights up the Moon in a total eclipse. Its spectrum shows oxygen, ozone and water.'])
  + deep('*What has been found.* Sodium first, in 2002. Then water, carbon monoxide and methane. In 2022 the Webb telescope saw carbon dioxide on WASP-39 b, and even sulphur dioxide made by sunlight.', '*Handle with care.* There have been claims of gases linked to life, as on K2-18 b in 2023 and 2025. Other teams didn’t find them in the same data. That is how it should work.', '*Day and night.* When the planet goes behind the star, its own glow is missing for a while. Measure a planet’s shadow lets you see that for yourself.') },

{ id: 'odds', t: 'How many are there?', s: 'Counting what you miss',
  lead: 'Over 6,000 planets are known. Each method finds its own kind, so the count needs care before it tells you anything.',
  body: play('odds')
  + p('Each dot is a real planet. Look at one method at a time. Dips find those with short years. The sway finds heavy ones. Pictures find giants far out. The empty corner at the lower right, where Earth is, isn’t empty. We just can’t see into it yet. The sway doesn’t give a size, so for those it is worked out from the mass.')
  + h('Putting back what you missed') + eq('\\text{true number} = \\text{found} × \\frac{a}{R}')
  + why('Why?', 'If only 1 in 50 orbits is tipped so that it crosses, then for each one you find there are 49 others. You can’t say which stars have them. But you know how many.')
  + ex('A small survey', 'Among 10,000 stars, 8 have an Earth-sized planet at 60 star radii:', '=8 × 60 = 480', 'So about 5 in 100 stars have one in such an orbit.')
  + p('Done with care for all of Kepler’s stars, this gives *more planets than stars*. Rocky ones in the water zone may be found around a third to a half of stars like the Sun. That last number is still quite uncertain, since only a few were caught.')
  + h('How far is the nearest one?') + p('Around some star within 20 light-years, quite likely. That isn’t near.')
  + eq('t = \\frac{d}{v}') + ex('A trip to Proxima', 'It is 4.24 light-years away. Voyager 1 does 17 km/s, and light does 300,000:', '=t = 4.24 × \\frac{300,000}{17} = 75,000 \\text{ years}')
  + h('Is anybody there?') + p('In 1961 Frank Drake wrote the question as a sum:') + eq('N = R × f × n × l × i × c × T') + def(['R', 'stars born each year, about 2'], ['f × n', 'habitable planets for each star, about 0.2'], ['l, i, c', 'the chance of life, of intelligence, and of signals'], ['T', 'how many years they last'])
  + why('What is the use, if you don’t know most of it?', 'It shows what you don’t know. The first ones were guesses in 1961, and now they are measured. The rest have only one example, us. And from one example you can’t say whether something is common, because we would be here to ask in either case.')
  + tryit(['A survey finds 3 giants at 10 star radii among 1,000 stars. How many are there really?', '=3 × 10 = 30', 'About 3 in 100. The true figure for stars like the Sun is nearer 1.'],
    ['If $l × i × c$ is one in a thousand and they last 10,000 years, how many are in our galaxy now?', '=2 × 0.2 × 0.001 × 10,000 = 4'],
    ['Suppose aliens 50 light-years away have our instruments. What would they find first here?', 'Jupiter, by the Sun’s sway of 12.5 m/s, after watching for 12 years or more. Or Earth, if they are among the 1 in 200 that see us cross.'],
    ['Which of the four planets nearest the Sun would be the easiest to see crossing it?', 'Mercury has the best chance, 1 in 83, but Venus and Earth make the deepest dips.'])
  + deep('*Lenses.* A star that passes exactly in front of another bends its light and makes it flare up. A planet beside it adds a short spike. This finds cold planets thousands of light-years away, each only once.', '*The first ones.* They were found in 1992 around a pulsar, of all things, by the timing of its ticks. The first around a star like the Sun was 51 Pegasi b, in 1995. You can find that one yourself in the project First planet of another sun.') }
];
const projects = [
{ id: 'firstplanet', ch: 'tug', t: 'First planet of another sun', s: 'Find it in the real measurements',
  lead: 'In October 1995 a strange planet was announced at the star 51 Pegasi. Within days, others pointed their telescope at it to check. These are their numbers.',
  how: p('Each dot is one measurement of the star’s speed towards us or away. At first it looks like nothing but noise.')
   + steps('*1.* Move the first slider. It folds the 56 days on top of each other, as if they were all one round. At the wrong length the dots are a cloud. At the right one, they fall on a wave.', '*2.* Move the second slider until the wave is as high as the dots.')
   + p('Then you have $P$ and $V$, and the rule from A star that sways gives the mass:') + eq('m = \\frac{V × M^{2/3} × P^{1/3}}{28.4}') + def(['M', 'the star has 1.1 Suns']) 
   + why('Why does folding work?', 'A planet does the same thing in every round. So measurements from different rounds belong together. The noise doesn’t repeat, and so it only makes the wave a little fuzzy.')
   + why('Why was it so hard to believe?', 'A giant, seven times nearer to its star than Mercury is to the Sun. No theory had room for it. Many thought that the star itself was pulsing. When other stars like it were found, and one of them was seen to dip, the doubts ended.')
   + deep('*The accepted numbers.* 4.231 days, 56 metres a second, at least 0.47 of Jupiter’s mass. The finders, Michel Mayor and Didier Queloz, got the Nobel Prize in 2019.', '*See the star.* 51 Pegasi has magnitude 5.5. It is just right of the Great Square of Pegasus, and easy in binoculars.', '*The data.* Lick Observatory, by Geoff Marcy and Paul Butler’s team, published in 2006. Measurements within an hour are averaged here.') },
{ id: 'shadow', ch: 'wink', t: 'Measure a planet’s shadow', s: 'With the Kepler satellite’s own data',
  lead: 'This is the light of one star over 14 days in 2009, measured every half hour. Something keeps passing in front of it.',
  how: steps('*1.* Fold it, as with 51 Pegasi, until all the dips fall on top of each other. That is the planet’s year.', '*2.* Then set the planet’s size until the blue line follows the dots.')
   + p('The star, HAT-P-7, is twice as wide as the Sun. So the size follows from the depth:') + eq('r = R × \\sqrt{\\text{dip}}')
   + why('Why is the size a bit smaller than the bare sum gives?', 'The middle of a star is brighter than its rim. A planet near the middle hides more light than its share of the area. The blue line takes that into account.')
   + h('Now zoom in 100 times') + p('Between the dips the light isn’t flat. It rises slowly and falls again, and halfway there is a tiny step down.')
   + why('What is that?', 'It is the planet’s own light. It always shows its star the same face, and that side glows at 2,700 degrees. After the dip we see more and more of it. Then the planet goes behind the star and its light is gone for four hours. The step is 70 parts in a million. You are seeing the day side of another world disappear.')
   + deep('*The accepted numbers.* One round in 2.2047 days, and 0.078 of the star’s width, which makes it about 1.4 to 1.5 times as wide as Jupiter.', '*Backwards.* It circles its star over the poles or even the wrong way round. That is a sign that it was thrown in, and didn’t drift.', '*The data.* Kepler, quarter 2, from the archive of the Space Telescope Science Institute.') },
{ id: 'hosts', ch: 'odds', t: 'Other worlds in your photos', s: 'Which of your stars have planets',
  lead: 'You may have photographed stars with planets without knowing it. Thule works out where your photo points and marks every one it knows.',
  how: p('It knows some 1,540 stars brighter than magnitude 13.5 that have confirmed planets. A *gold* ring means that your photo shows the star. A *grey* one means that it is too faint here, but this is where it is.')
   + why('Why do most photos have none?', 'Galaxies are photographed where there are few stars of our own, and planet hunters have looked at only some of the sky. Most stars in your photo very likely have planets. We only know the ones that happen to cross, or are bright enough to measure.')
   + why('Can’t I see the planet?', 'No. It is lost in the light of its star, a million to a billion times fainter. What you have is the light of its sun.')
   + h('With your own eyes') + p('The list below the photo has the stars with planets that are up now, brightest first. Pollux, Hamal and Algieba are easy to find even from a city.')
   + deep('*Which photo to take.* The Beehive has the most: at least eight stars with known planets in one field. For your eyes, Pollux is the brightest star in the sky thought to have a planet, though astronomers are still checking it.', '*What the numbers are.* The size is given if the planet crosses its star. Otherwise it is the least mass it can have. The heat is what it would have without any air.', '*The data.* Open Exoplanet Catalogue. Some claimed planets around giant stars are still debated.') }
];
Course.list.push({ id: 'worlds', t: 'Other worlds', s: 'Planets around other stars', pic: ['M44', 'M45', 'HD 62509'], ch: WORLDS });
Course.projects.push(...projects);
for (const g of Course.map) { const L = g[1], i = L.findIndex(q => Array.isArray(q) && q[0] === 'Other worlds'); if (i >= 0) L[i] = 'worlds'; }
})();
