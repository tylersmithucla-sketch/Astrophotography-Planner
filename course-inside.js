// The Learn tab's seventh journey: Inside a star. Same helpers and rules as course.js.
// Inside of the Sun: standard solar model (Bahcall, Serenelli & Basu 2005), rounded. Fusion rates: Kippenhahn, Weigert & Weiss 2012.
(() => {
const { p, h, eq, def, steps, ex, why, tryit, deep, play, ph } = Course.h;
const INSIDE = [
{ id: 'balance', t: 'Holding itself up', s: 'Gravity in, pressure out',
  lead: 'A star is a ball of gas, and its own weight is trying to crush it. If nothing pushed back, the Sun would collapse in half an hour.',
  body: play('balance')
  + p('Every layer of a star carries the weight of all the layers above it. So the pressure has to grow with depth, just as it does in the sea. At each level the extra push from below holds up exactly one layer.')
  + eq('\\frac{ΔP}{Δr} = -\\frac{G m ρ}{r^2}') + def(['P', 'the pressure'], ['r', 'the distance from the centre'], ['m', 'the mass inside that distance'], ['ρ', 'the density of the gas there'])
  + why('Where does that come from?', 'Take a slab of gas with an area of one square metre and a thickness of $Δr$. Its mass is $ρ Δr$. Gravity pulls each kilogram with $G m / r^2$. So its weight is $G m ρ Δr / r^2$, and the pressure below must be that much greater than above. The minus sign says that pressure falls as you go outward.')
  + why('Why only the mass inside?', 'The pulls from a shell around you cancel out exactly. The near side is closer, but the far side has more in it. Only what lies below you still pulls.')
  + h('A rough pressure for the centre') + p('Put the whole star into the rule, with its mass spread over a size of $R$:') + eq('P ≈ \\frac{G M^2}{R^4}')
  + why('Why the fourth power?', 'Two of them come from gravity, which gets weaker with distance squared. The other two come from area: pressure is weight shared over a surface, and surface goes as size squared.')
  + ex('The Sun', '=\\frac{6.67 × 10^{-11} × (1.99 × 10^{30})^2}{(6.96 × 10^8)^4}', '=P ≈ 1.1 × 10^{15} \\text{ Pa}', 'That is 11 billion times the air around you. The real figure is 230 billion, because the Sun is much denser in the middle than outside.')
  + ph(['Sun', 'It has kept this balance for 4.6 billion years. If pressure and weight differed by one part in a thousand, you would see it change within a day.'])
  + tryit(['A star has the Sun’s mass but twice its radius. How does its central pressure compare?', '=\\frac{1}{2^4} = \\frac{1}{16}'],
    ['How does the Moon hold itself up?', 'It is solid. Its rock pushes back when squeezed, so it needs no heat. A star is gas, and gas only pushes if it is hot. That is the next chapter.'],
    ['The time to fall in is about $1.1 \\sqrt{R^3 / (G M)}$. How long for the Sun?', '=\\sqrt{\\frac{(6.96 × 10^8)^3}{1.327 × 10^{20}}} = 1,594 \\text{ s}', '=1.1 × 1,594 = 1,750 \\text{ s}', 'Half an hour.'],
    ['Why is a star round?', 'Gravity pulls equally toward the centre from all sides, and gas can’t hold up a mountain. Any bump sinks until the pressure is the same at each depth.'])
  + deep('*Light pushes too.* In heavy stars the pressure of the light itself matters. At about 100 Suns it holds up as much as the gas does. Much beyond that the star blows its own outer layers away, so there is a limit to how heavy a star can be.', '*Spin.* Vega turns once in about 16 hours. Its equator bulges out by nearly a fifth, so up there gravity is weaker and the gas is cooler and dimmer than at the poles.', '*Shown with a shake.* A star out of balance swings back, overshoots and rings. That is what a pulsing star does, in the chapter Pulsing stars.') },

{ id: 'core', t: 'How hot is the middle?', s: 'Fifteen million degrees, worked out by hand',
  lead: 'Nobody has been there, and no light comes straight from it. But the Sun’s weight and size are enough to tell you its temperature.',
  body: play('core')
  + p('Gas pushes because its particles fly about and bounce. The hotter it is, the faster they fly. To hold up a star, the average particle in the middle needs roughly as much energy as it would take to lift it out against gravity:')
  + eq('k T ≈ \\frac{G M m}{R}') + def(['k', 'Boltzmann’s constant, 1.38 × 10⁻²³. It turns a temperature into an energy'], ['T', 'degrees above absolute zero'], ['m', 'the mass of an average particle'])
  + why('Why should those two be equal?', 'If the particles had much less energy, they would sink, and the star would shrink. If they had much more, they would fly off, and it would swell. Only near this value does it stay the size it is.')
  + why('What is an average particle?', 'It is too hot for whole atoms. A hydrogen atom has come apart into a proton and an electron. The electron pushes just as hard but weighs almost nothing. With some helium mixed in, the average is 0.6 of a proton, or 1.0 × 10⁻²⁷ kg.')
  + ex('The Sun', '=T ≈ \\frac{1.327 × 10^{20} × 1.0 × 10^{-27}}{1.38 × 10^{-23} × 6.96 × 10^8}', '=T ≈ 13.8 \\text{ million K}', 'The best models say 15.7 million.')
  + h('A strange kind of heat') + p('Now let a star lose heat. It shrinks, so $R$ gets smaller, and $T$ goes *up*. A star that loses energy gets hotter.')
  + why('How can that be?', 'When it shrinks, gas falls inward and gravity gives out energy. Half of that is lost as light. The other half stays and heats the gas. It is the reason stars light up at all: a cold cloud shrinks and heats until something else takes over.')
  + why('Why does a small one never light?', 'If the gas is squeezed enough, its electrons can’t be packed any closer. They hold it up even when it is cold. Below 0.08 Suns that happens before the middle is hot enough. What is left is a *brown dwarf*, which only cools.')
  + ph(['M42', 'Hundreds of stars here are still shrinking and heating up. Most have not yet reached full fusion in their cores.'])
  + tryit(['A young Sun is five times its present size. How hot is its middle?', '=\\frac{15.7}{5} = 3.1 \\text{ million K}', 'Not hot enough yet.'],
    ['Sirius has 2.06 Suns of mass and 1.71 of radius. How hot is its core by this rule?', '=15.7 × \\frac{2.06}{1.71} = 18.9 \\text{ million K}', 'Detailed models say about 22, because its mass is packed more toward the middle.'],
    ['Without fusion the Sun could live on shrinking alone. It would have about 3.8 × 10⁴¹ J to spend. How long at 3.83 × 10²⁶ W?', '=\\frac{3.8 × 10^{41}}{3.83 × 10^{26}} = 10^{15} \\text{ s}', 'About 30 million years. The oldest rocks said that was far too short, long before anyone knew of fusion.'],
    ['What would happen if the Sun’s core suddenly made too much heat?', 'It would swell and so cool down, and that would slow the fusion. It corrects itself. This makes a star a very safe reactor.'])
  + deep('*The virial theorem.* The exact form is that twice the energy of motion equals the energy of gravity. It holds for any system in balance held by gravity, from a star to a cluster of galaxies. It is how we know that clusters hold far more mass than we see.', '*Deuterium first.* At about 1 million degrees a rare heavy kind of hydrogen already burns. It holds up the shrinking for a while but soon runs out. Even large brown dwarfs do it.') },

{ id: 'tunnel', t: 'How fusion can happen at all', s: 'It is far too cold, and it works anyway',
  lead: 'Four hydrogen nuclei become one helium nucleus. The helium weighs a little less, and the rest comes out as energy.',
  body: play('tunnel')
  + eq('E = m c^2')
  + why('Why does losing mass give energy?', 'Mass is a very concentrated form of energy. When the pieces lock together they drop into a deeper hold, like a ball falling into a pit. The energy they lose doesn’t vanish. It leaves as light and motion, and the bound nucleus weighs less by just that amount.')
  + why('Why is it so much?', '$c^2$ is the speed of light times itself, 9 × 10¹⁶. So one gram is worth 90 trillion joules, which is a day of a large power station.')
  + ex('Four become one', 'Four hydrogens weigh 4.0313 units, one helium 4.0026:', '=\\frac{4.0313 - 4.0026}{4.0313} = 0.0071', '0.7% turns into energy. To shine, the Sun must lose', '=\\frac{L}{c^2} = \\frac{3.83 × 10^{26}}{9 × 10^{16}} = 4.3 \\text{ billion kg}', 'every second. It fuses 600 million tonnes of hydrogen a second to do it.')
  + h('The wall between them') + p('Two protons push each other away. To touch, they would need about 1,000 times the energy they have at 15 million degrees. By the old physics the Sun can’t shine.')
  + why('So why does it?', 'A proton isn’t a hard little ball. It is also a wave, and a wave doesn’t stop dead at a wall. It fades inside, and a trace comes out on the other side. So now and then a proton is found past the wall without having climbed it. This is called *tunnelling*.')
  + eq('\\text{chance} = e^{-\\sqrt{E_G / E}}') + def(['E', 'the energy of the meeting'], ['E_G', '493 keV for two protons. It measures how strongly they repel'])
  + why('Why does only a narrow band count?', 'Slow pairs are common but hardly ever get through. Fast pairs get through but are very rare. Multiply the two, and what is left is a small hill between them. That is the bright curve above. In the Sun it peaks at 6 keV, about three times the average.')
  + ph(['Sun', 'All this light began as mass. Since you started reading this page the Sun has lost several hundred billion kilograms.'])
  + tryit(['How likely is it to get through at 6 keV?', '=e^{-\\sqrt{493 / 6}} = e^{-9.1} = 0.0001', 'One in 9,000. And that is only the first hurdle.'],
    ['How long can the Sun live if it uses a tenth of its hydrogen-rich mass?', 'The mass that turns into energy is $0.1 × 0.0071 × 2 × 10^{30}$ kg, or 1.42 × 10²⁷ kg:', '=1.42 × 10^{27} × 9 × 10^{16} = 1.3 × 10^{44} \\text{ J}', '=\\frac{1.3 × 10^{44}}{3.83 × 10^{26}} = 3.3 × 10^{17} \\text{ s}', 'About 10 billion years. It is nearly halfway.'],
    ['How much of its mass has the Sun turned into light in 4.6 billion years?', '=\\frac{4.3 × 10^9 × 1.45 × 10^{17}}{2 × 10^{30}} = 0.0003', '0.03%, or about 100 Earths.'],
    ['Helium has twice the charge. Why does it need more heat to fuse?', 'The push between two heliums is four times as strong. They need about 100 million degrees.'])
  + deep('*The slowest step in the sky.* After getting through, two protons fly apart again at once, unless one of them turns into a neutron at that very moment. That is so rare that a proton in the Sun’s core waits about 9 billion years on average. This is why the Sun lasts so long.', '*Weaker than you.* The Sun’s centre gives off about 280 watts for each cubic metre. That is like a compost heap. Your body gives off over 1,000. The Sun is hot because it is huge and holds its heat in.', '*Iron ends it.* Joining nuclei gives energy only up to iron and nickel. Beyond that it costs energy. That is the end of a heavy star, in the journey How stars end.') },

{ id: 'burn', t: 'Two ways to burn hydrogen', s: 'Why heavy stars run on carbon',
  lead: 'Small stars join protons one at a time. Heavy stars use carbon as a helper, and that way is very touchy about temperature.',
  body: play('burn')
  + p('In the Sun protons join step by step. This is the *proton chain*. In hotter stars a carbon nucleus catches four protons one after the other, then lets go of a finished helium. The carbon comes out unchanged and starts again. This is the *carbon cycle*.')
  + eq('\\text{chain} ∝ T^4') + eq('\\text{cycle} ∝ T^{17}')
  + why('Why are the powers so different?', 'Carbon has six times the charge of a proton, and so it pushes six times as hard. The wall is much higher. At first almost none get through, but each bit of extra heat helps a lot more.')
  + why('Why does the chain win when it is cool?', 'Its wall is the lowest there is. It is slowed by the rare change of a proton into a neutron, not by the wall. So it runs at temperatures where the cycle has not yet started.')
  + ex('Ten percent hotter', 'The chain gets faster by', '=1.1^4 = 1.46', 'and the cycle by', '=1.1^{17} = 5.1')
  + p('The two are level at a little under 20 million degrees, in stars of around 1.3 Suns. In the Sun only 1% comes from the cycle. In Sirius it is nearly everything.')
  + h('What that does to a star') + p('With a power like 17, almost all the energy is made in a small spot at the very centre. So much heat from so little space can’t get out as light. The core boils and stirs itself. That mixes fresh hydrogen in, and the star can use more of its fuel.')
  + why('Why don’t these stars explode?', 'A runaway needs heat that builds up. But a hotter core swells, and swelling cools it. So a power of 17 doesn’t make it wild. It makes the thermostat very precise: to give 10 times more power, the core needs to be only 14% hotter.')
  + ph(['M45', 'The bright blue stars here all run on the carbon cycle. The faint yellow ones among them use the chain, like the Sun.'])
  + tryit(['How much hotter must a core get to double the output of the cycle?', '=2^{1/17} = 1.042', 'Just 4%.'],
    ['And the chain?', '=2^{1/4} = 1.19', '19%.'],
    ['The very first stars had no carbon. What did they do?', 'They could only use the chain. So they had to shrink and heat until helium began to fuse and made a little carbon. That is one reason they were so hot.'],
    ['Why is there so much nitrogen on Earth?', 'The slowest step of the cycle comes after nitrogen, so it piles up there. Most of the air you breathe went through a star’s carbon cycle.'])
  + deep('*Who worked it out.* Hans Bethe wrote down the whole cycle in 1938, and much of the chain. He won the Nobel Prize for it in 1967.', '*Seen directly.* In 2020 the Borexino detector under a mountain in Italy caught neutrinos from the carbon cycle in the Sun. Their number fits the 1%.', '*Where the power comes from.* The power isn’t a constant of nature. It is the slope of the curve above at one point. For the cycle it falls from about 20 at 15 million degrees to 14 at 40 million.') },

{ id: 'leak', t: 'The long way out', s: 'Light’s hundred-thousand-year walk',
  lead: 'Light crosses the space between the Sun and us in eight minutes. To get out of the Sun itself takes it something like a hundred thousand years.',
  body: play('leak')
  + p('In the core light can’t go half a millimetre on average before it hits something. Then it sets off again in any direction, even straight back. So it staggers.')
  + eq('N = (\\frac{R}{l})^2') + def(['N', 'the number of steps to get a distance R away'], ['l', 'the length of one step'])
  + why('Why squared?', 'After each step the next one is as likely to help as to hurt, so most of them cancel. What is left grows only as the root of the number: 100 steps take you 10 steps away. To get twice as far you need four times as many.')
  + ex('Out of the Sun', '=N = (\\frac{7 × 10^8}{5 × 10^{-4}})^2 = 2 × 10^{24}', 'Each step is half a millimetre, at the speed of light:', '=\\frac{2 × 10^{24} × 5 × 10^{-4}}{3 × 10^8} = 3.3 × 10^{12} \\text{ s}', 'About 100,000 years. The true step length changes with depth, and careful sums give anything from 10,000 to 170,000.')
  + why('Is it the same light?', 'No. In the core it is X-rays. At each stop it is swallowed and given out again, always matching the gas around it. So one X-ray ends up as a couple of thousand pieces of visible light.')
  + h('The last stretch boils') + p('In the outer 29% of the Sun the gas is cool enough for some electrons to stick to atoms. That makes it cloudy, and light gets stuck. So the heat pushes up another way: hot gas rises, cools at the top, and sinks. This is *convection*, as in a pan of soup.')
  + why('When does gas start to boil over?', 'Imagine a blob that rises a little. It expands and so it cools. If it is still warmer than the gas around it, it is also lighter, and it keeps rising. That happens when the temperature drops very steeply with height, and cloudy gas forces just that.')
  + p('Each bubble at the surface is about 1,000 km across and lasts some ten minutes. In a big solar telescope the surface looks like rice.')
  + ph(['Sun', 'The heat in this light was made before there were any towns, farms or writing.'])
  + tryit(['You take 400 steps of 1 metre in random directions. How far do you expect to be?', '=\\sqrt{400} = 20 \\text{ m}'],
    ['If the Sun’s fusion stopped now, when would we notice in the light?', 'Not for a very long time. The Sun would live on its stored heat and slow shrinking. But neutrinos would tell us in eight minutes.'],
    ['How long would straight light take from centre to surface?', '=\\frac{7 × 10^8}{3 × 10^8} = 2.3 \\text{ s}'],
    ['Small red stars boil all the way through. What does that do for them?', 'It stirs all their hydrogen into the core. They can use nearly all of it, not just a tenth, and that adds to their very long lives.'])
  + deep('*Which light, how long?* There are two answers. A single packet of light walks out in about 100,000 years. But if the core changed its output, the surface would need about 30 million years to settle, because all the stored heat has to adjust.', '*Upside down.* Heavy stars boil in the core and are calm outside. Light ones are calm in the core and boil outside. The change comes at about 1.3 Suns, close to where the carbon cycle takes over.') },

{ id: 'heavy', t: 'Weight decides everything', s: 'One number sets a star’s light, colour and life',
  lead: 'Tell an astronomer how much a new star weighs, and they can tell you how bright it will be, what colour, and how long it will live.',
  body: play('heavy')
  + eq('L = M^{3.5}') + def(['L', 'the light it gives off, in Suns'], ['M', 'its mass, in Suns'])
  + why('Why does weight matter so much?', 'Think of heat leaking out of the star. A heavier star is hotter inside, as $M/R$, and the light it holds goes as the fourth power of that. It also has a thicker blanket. Work it through and the output comes to about $M^3$. Heavy stars also have clearer gas, which lets more out. So the best fit to real stars is near 3.5.')
  + p('Notice what isn’t in that reasoning: fusion. The star shines because it is hot and leaks. Fusion only replaces what is lost, and the thermostat sees to it that it does so exactly.')
  + h('How long it lasts') + eq('t = 10 \\text{ billion years} × \\frac{M}{L}') + eq('t = 10 × M^{-2.5}')
  + why('Why do heavy stars die young?', 'Twice the mass means twice the fuel. But it is burned $2^{3.5} = 11$ times as fast. So it runs out in a sixth of the time.')
  + ex('Two stars', 'Sirius, 2.06 Suns:', '=10 × 2.06^{-2.5} = 1.6 \\text{ billion years}', 'A star of 10 Suns:', '=10 × 10^{-2.5} = 0.032 \\text{ billion years}', 'It lives for 32 million years. The dinosaurs have been gone for twice that.')
  + h('The lightest and the heaviest') + p('Below 0.08 Suns the core never gets hot enough. Above about 150 the light pushes harder than gravity holds. All stars lie between. For each star like Rigel there are many thousands of small red ones.')
  + why('How do we know any star’s weight?', 'From pairs. Two stars that circle each other show their mass by how far apart they are and how long a lap takes, as in Weigh anything. A few hundred such pairs gave us the 3.5.')
  + ph(['M44', 'All of these were born together. The bright ones weigh just over 2 Suns, the faintest in your photo less than 1. The project weighs them.'])
  + tryit(['A star gives off 100 times the Sun’s light. How heavy is it?', '=100^{1/3.5} = 3.7 \\text{ Suns}'],
    ['How long will it live?', '=10 × 3.7^{-2.5} = 0.38 \\text{ billion years}'],
    ['By this rule, how long would a star of 0.5 Suns last?', '=10 × 0.5^{-2.5} = 57 \\text{ billion years}', 'Four times the age of the universe. None has ever died of old age.'],
    ['Life took about 4 billion years to get from the first cells to us. Which stars live that long?', '=M = (\\frac{4}{10})^{-1/2.5} = 1.44', 'Only those under about 1.4 Suns.'])
  + deep('*The power isn’t the same everywhere.* Among the smallest stars it is about 2.3, near the Sun 4, and for heavy ones 3.5 falling to 1. The drawing above uses those. One power of 3.5 is a fair average.', '*It was known before the reason was.* Arthur Eddington explained the rule in 1924, 14 years before anyone knew how stars make energy. That was possible just because fusion isn’t in it.') },

{ id: 'listen', t: 'Seeing the centre', s: 'Ghostly particles and a star that rings',
  lead: 'Light only shows us a star’s skin. But two things come to us from deep inside: neutrinos and sound.',
  body: play('listen')
  + h('Ringing like a bell') + p('The boiling surface of the Sun makes noise. Sound waves run down into it, and because the gas is hotter below, they speed up, bend, and come back to the surface. There they are turned back in again. So the surface rises and falls again and again, about once in five minutes.')
  + eq('c = \\sqrt{\\frac{5 P}{3 ρ}}') + def(['c', 'the speed of sound'], ['P', 'the pressure'], ['ρ', 'the density'])
  + why('Why does sound go faster where it is hotter?', 'Sound is passed on by particles that bump into each other. In hot gas they move faster, so the message does too. $P/ρ$ is just a measure of that heat. In the Sun’s centre it is 500 km a second.')
  + why('Why do the waves turn round?', 'The lower part of the wave is in hotter gas and runs ahead. That swings the wave upward, like a car whose left wheels are on tarmac and right ones on sand. Waves that start steeply go deeper before they turn.')
  + p('Thousands of tones ring at once. Some go only skin deep and some reach the core. Each one tests a different depth, so together they give the speed of sound at every level, to better than 1%. Earthquakes show us the inside of Earth in the same way.')
  + h('Ghosts from the core') + p('Each helium made sends out two *neutrinos*. They hardly touch anything. So they leave the Sun in two seconds and reach us eight minutes later.')
  + eq('F = \\frac{2 L}{Q × 4 π d^2}') + def(['F', 'neutrinos through each square metre per second'], ['Q', 'the energy from one helium, 4.28 × 10⁻¹² J'])
  + why('Why does the light tell us their number?', 'Every helium gives a fixed amount of energy and always two neutrinos. Divide the Sun’s light by the energy, and you have the number made. Then spread them over a ball as big as our orbit.')
  + ex('Through your hand', '=F = \\frac{2 × 3.83 × 10^{26}}{4.28 × 10^{-12} × 2.81 × 10^{23}}', '=F = 6.4 × 10^{14} \\text{ per m}^2', 'So 64 billion go through your thumbnail each second, at night too. They come up through Earth.')
  + why('What did they show?', 'First, that the Sun really runs on fusion. But for 30 years only a third to a half of the expected number was found. The Sun wasn’t wrong. Neutrinos change from one kind to another on the way, and the early detectors only saw one kind. That can happen only if they have mass.')
  + ph(['Sun', 'A photo shows the outer 500 km. That is less than a thousandth of the way in.'])
  + tryit(['How fast is sound where P = 6.4 × 10¹² Pa and ρ = 200 kg/m³?', '=c = \\sqrt{\\frac{5 × 6.4 × 10^{12}}{3 × 200}} = 231,000 \\text{ m/s}', '231 km/s. That is at the bottom of the boiling zone.'],
    ['Why does no sound reach us from the Sun?', 'Sound needs something to travel in. Space is nearly empty. We see the surface move instead, from the shift in its colour.'],
    ['Why must neutrino detectors be deep underground?', 'To hide from other particles that rain from the sky. Rock stops those, but not neutrinos.'],
    ['In 1987 a star exploded 168,000 light-years away, and 25 neutrinos were caught hours before its light. Why before?', 'They left when the core collapsed. The light had to wait until the blast reached the surface.'])
  + deep('*Other stars ring too.* Space telescopes have caught the tones of thousands of stars as tiny changes in brightness. They give a star’s mass and size to a few percent, and even its age, from how much helium has built up in the core.', '*Looking behind the Sun.* Sound arrives early if it passed below a sunspot. By listening on our side we can spot big ones on the far side, up to two weeks before they turn into view.', '*A detector of cleaning fluid.* Ray Davis put 380,000 litres of it down a gold mine. Out of all that he caught about one changed atom every two days, for over 20 years. He shared a Nobel Prize in 2002.') }
];

const projects = [
{ id: 'rim', ch: 'balance', t: 'See into the Sun', s: 'Its heat, layer by layer, from your photo',
  lead: 'The Sun’s edge is dimmer than its middle. Measure by how much, and you find that it gets hotter as you go in.',
  how: p('You can see only a certain way into glowing gas. In the middle you look straight down. Near the edge you look at a slant, so your view ends higher up. Going from middle to edge in the photo is going *up* through the Sun’s top layer.')
   + eq('μ = \\sqrt{1 - r^2}') + def(['r', 'how far from the middle, where 1 is the edge'], ['μ', 'how steeply you look in. 1 is straight down, 0 is along the surface'])
   + why('Where does the root come from?', 'Draw a circle with radius 1. Go $r$ to the side, and the height of the circle there is $\\sqrt{1 - r^2}$, by Pythagoras. That height is also the cosine of the angle between your view and straight down.')
   + p('Then the brightness gives a temperature, by the law of glowing things:') + eq('\\frac{I}{I_0} = \\frac{e^{b / T_0} - 1}{e^{b / T} - 1}') + def(['I/I_0', 'the brightness compared with the middle'], ['T_0', 'the heat at the middle of the disc, 6,390 K. This one is not from your photo'], ['b', '26,600 K for green light'])
   + why('What does it prove?', 'Heat only flows from hot to cold. If it gets hotter all the way down, heat must be coming up from inside. A ball that was equally warm all over would look like a flat plate, equally bright to the edge.')
   + why('Why is the edge redder?', 'Cooler things lose their blue first. In your photo the blue should fade more than the red.')
   + deep('*How well it works.* Three real Dwarf Mini photos with its solar filter were compared with the accepted curve for green light. From the middle to 80% of the way out they agreed to 0.6%. At 97% they were about 2% of full brightness too high, because a little light is smeared near the edge.', '*How thin this is.* The whole change happens within about 100 km. On your photo that is a thirtieth of a pixel, and yet you can measure it, because the slant spreads it across the disc.', '*A straight-line law.* Karl Schwarzschild showed in 1906 that if light carries the heat, brightness should go nearly as $0.4 + 0.6 μ$. It did. So we know that the top layer doesn’t boil.') },
{ id: 'lives', ch: 'heavy', t: 'Weigh a star cluster', s: 'Each star’s weight and life, from your photo',
  lead: 'You know how far away the cluster is. So the brightness of each star gives its true light, and that gives its weight.',
  how: p('First take the distance out, as in Known lamps:') + eq('L = 10^{0.4 (4.67 - M)}') + def(['M', 'the magnitude from 10 parsecs. 4.67 is the Sun’s in this kind of light'], ['L', 'its light, in Suns'])
   + p('Then turn the rule from the chapter round:') + eq('\\text{mass} = L^{1/3.5}') + eq('\\text{life} = 10 × \\text{mass}^{-2.5}')
   + why('Why turn the power upside down?', 'If $L$ is the mass to the power 3.5, then the mass is $L$ to the power 1/3.5. This is kind to errors: a star that is measured 20% too bright comes out only 5% too heavy.')
   + why('Why are some stars left out?', 'The rule is only for stars that burn hydrogen in the core. Giants have finished that and are far brighter than their weight. Thule leaves out any star much brighter than the line for ordinary stars. It also leaves out stars that should have died long ago. Those are mostly two stars that merged and look young again.')
   + why('Why so few faint ones?', 'There are really more of them the fainter you go. Your photo just can’t reach them. The lightest star it shows is the end of your photo, not of the cluster.')
   + deep('*How sure it is.* The rule itself scatters by about 10% in mass, and a pair that looks like one star comes out up to 22% too heavy. The distance and dust are Gaia’s.', '*A check.* The heaviest star still on the line should live longer than the cluster’s age. In the Beehive it is 2.3 Suns, good for over a billion years. The cluster is 0.7 billion years old.') },
{ id: 'sunpower', ch: 'tunnel', t: 'Weigh the Sun’s fire', s: 'With a tray of water',
  lead: 'Let the Sun warm some water for ten minutes. From that you can work out how much mass it turns into light each second.',
  how: steps('*1.* Take a shallow dark tray or pan, and measure its width and length. Pour in a weighed amount of cool water, about 1 cm deep. Cover it with cling film.', '*2.* Put it on something that doesn’t carry heat, in full sun and out of the wind. Lie it flat. Stir and read the temperature.', '*3.* Wait ten minutes, stir and read again.')
   + p('*Never look at the Sun.* You don’t need to for this.')
   + eq('S = \\frac{4,186 × m × ΔT}{A × t × \\sin h}') + def(['m', 'the water, in kg'], ['ΔT', 'how much it warmed, in °C'], ['A', 'the tray’s area, in m²'], ['t', 'the time, in seconds'], ['h', 'how high the Sun is'])
   + why('Why 4,186?', 'It takes that many joules to warm one kilogram of water by one degree.')
   + why('Why the sine?', 'A flat tray under a low Sun catches less, because the light comes in at a slant. Seen from the Sun the tray looks narrower.')
   + p('Air swallows part of the light, more so if the Sun is low. Thule puts it back with a common rule for clear sky. Then spread it over a ball the size of our orbit, and divide by $c^2$:') + eq('\\text{mass lost} = \\frac{4 π d^2 S}{c^2}')
   + deep('*In good company.* Claude Pouillet and John Herschel did this in the 1830s with blackened cans of water. Pouillet came within 10%.', '*What goes wrong.* The tray reflects a bit and loses heat to the air, so you will probably come out low, perhaps by a third. Starting with water a few degrees cooler than the air helps, because the loss and gain then cancel. This has not been tried out for Thule. The sums have been checked, but the tray is yours.') }
];
Course.list.push({ id: 'inside', t: 'Inside a star', s: 'Pressure, heat and fusion', pic: ['M45', 'Sun', 'M44'], ch: INSIDE });
Course.projects.push(...projects);
for (const g of Course.map) { const L = g[1], i = L.findIndex(q => Array.isArray(q) && q[0] === 'Inside a star'); if (i >= 0) L[i] = 'inside'; }
})();
