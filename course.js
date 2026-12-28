// The Learn tab's journeys. Exposes window.Course = { list, projects, h }; course-scopes.js adds the second journey with the same helpers (h).
// Each chapter is short HTML built from a few helpers. Equations are written in a small TeX-like form and drawn as MathML, so they
// work offline. {ph:ID|caption} is a slot for the owner's own photo of that target; {play:name} is a slot for something to play with (course-ui.js).
// Constants: CODATA 2018 and IAU 2015. Every worked number is recomputed by the checks described in DESIGN.md.
(() => {
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function tex(src) {
  let i = 0; const s = src;
  const group = () => { if (s[i] === '{') { i++; const r = row('}'); i++; return r; } return atom(); };
  const raw = () => { i++; let r = ''; while (i < s.length && s[i] !== '}') r += s[i++]; i++; return r; };
  function atom() {
    while (s[i] === ' ') i++;
    const c = s[i];
    if (c === '\\') {
      if (s[i + 1] === ',') { i += 2; return '<mspace width="0.22em"/>'; }
      const m = /^\\([a-z]+)/.exec(s.slice(i)); i += m[0].length;
      if (m[1] === 'frac') { const a = group(), b = group(); return `<mfrac><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>`; }
      if (m[1] === 'sqrt') return `<msqrt>${group()}</msqrt>`;
      if (m[1] === 'text') return `<mtext>${esc(raw()).replace(/ /g, '\u00a0')}</mtext>`;
      if (/^(log|cos|sin|tan)$/.test(m[1])) return `<mi>${m[1]}</mi><mspace width="0.2em"/>`;
      throw new Error('tex ' + m[0]);
    }
    if (c === '{') { i++; const r = row('}'); i++; return `<mrow>${r}</mrow>`; }
    if (c === '(') { i++; const r = row(')'); i++; return `<mrow><mo>(</mo>${r}<mo>)</mo></mrow>`; }
    const n = /^\d[\d,]*(\.\d+)?|^\.\d+/.exec(s.slice(i)); if (n) { i += n[0].length; return `<mn>${n[0]}</mn>`; }
    i++; return /[A-Za-zα-ωΑ-Ω]/.test(c) ? `<mi>${c}</mi>` : `<mo>${esc(c === '-' ? '−' : c)}</mo>`;
  }
  function row(end) {
    let out = '';
    while (i < s.length && s[i] !== end) {
      if (s[i] === ' ') { i++; continue; }
      let a = atom(), sub, sup;
      while (s[i] === '_' || s[i] === '^') { const k = s[i++], g = `<mrow>${group()}</mrow>`; if (k === '_') sub = g; else sup = g; }
      out += sub && sup ? `<msubsup>${a}${sub}${sup}</msubsup>` : sub ? `<msub>${a}${sub}</msub>` : sup ? `<msup>${a}${sup}</msup>` : a;
    }
    return out;
  }
  return row();
}
const math = (s, big) => `<math${big ? ' display="block"' : ''}><mrow>${tex(s)}</mrow></math>`;
const p = s => s.split('\n').map(x => x.trim()).filter(Boolean).map(x => `<p>${inl(x)}</p>`).join('');
const inl = s => s.replace(/\$([^$]+)\$/g, (_, m) => math(m)).replace(/\*([^*]+)\*/g, '<b>$1</b>');
const h = s => `<h3 class="uph3">${s}</h3>`;
const eq = s => `<div class="leq">${math(s, 1)}</div>`;
const def = (...a) => `<dl class="ldef">${a.map(([k, v]) => `<dt>${math(k)}</dt><dd>${inl(v)}</dd>`).join('')}</dl>`;
// worked steps: a line of words, then a line of maths, in turn
const steps = (...a) => `<div class="lsteps">${a.map(x => x[0] === '=' ? `<div class="lst">${math(x.slice(1), 1)}</div>` : p(x)).join('')}</div>`;
const ex = (t, ...a) => h('Worked example') + `<h4 class="lh4">${t}</h4>` + steps(...a);
// the reason behind the equation above it: a small heading that asks, then words and steps
const why = (t, ...a) => `<div class="lwhy"><h4 class="lh4">${t}</h4>${steps(...a)}</div>`;
const tryit = (...q) => h('Try it') + `<ol class="ltry">${q.map(([a, ...b]) => `<li><p>${inl(a)}</p><details class="ldeep lans"><summary>Answer</summary>${steps(...b)}</details></li>`).join('')}</ol>`;
const deep = (...a) => `<details class="ldeep lmore"><summary>Go deeper</summary>${steps(...a)}</details>`;
const play = n => `<div class="lplay noswipe" data-play="${n}"></div>`;
const ph = (...a) => `<div class="lph" data-n="${a.length}">${a.map(([id, c]) => `<figure data-ph="${id}"><span></span><figcaption>${inl(c)}</figcaption></figure>`).join('')}</div>`;

const LIGHT = [
{ id: 'light', t: 'What light is', s: 'Waves, photons and their energy',
  lead: 'Light is a wave, and it also arrives in single packets. Both are true, and astronomy needs both.',
  body: play('waves')
  + p(`Light is a ripple in electric and magnetic fields. It needs nothing to travel through, and in empty space every colour moves at the same speed. What changes from one colour to the next is the *wavelength*, the distance from one crest to the next.
  Radio waves, heat, X-rays and the colours you see are all the same thing at different wavelengths. Your eyes catch a very thin slice, from about 400 to 700 nanometres (nm). A nanometre is a billionth of a metre.`)
  + h('Speed, wavelength and frequency') + eq('c = λ f')
  + def(['c', 'the speed of light, 2.998 × 10⁸ m/s'], ['λ', 'the wavelength, in metres'], ['f', 'the frequency: how many crests pass each second, in hertz (Hz)'])
  + p('Since $c$ is fixed, a longer wave must have a lower frequency.')
  + why('Why does multiplying them give the speed?', 'Stand still and let the wave go by. In one second $f$ crests pass you, and each brings a stretch of wave $λ$ long. So the wave has moved $λ × f$ metres in that second, and that is its speed.')
  + h('The energy of one photon') + p('Light is given off and soaked up in packets called *photons*. One photon’s energy depends only on its frequency.')
  + eq('E = h f = \\frac{h c}{λ}')
  + def(['E', 'the energy of one photon'], ['h', 'Planck’s constant, 6.626 × 10⁻³⁴ J·s'])
  + why('Why should energy depend on frequency?', 'Because of an experiment that made no sense for waves. Shine light on clean zinc and it can knock electrons out. Red light fails, however bright it is. Faint ultraviolet works at once.', 'If light were only a wave, a brighter one would shake electrons harder. Instead, in 1905 Albert Einstein said that light comes in packets and one electron takes one packet. Brighter red light brings more packets, but each is still too small.', 'Raise the frequency and the electrons fly out with more energy, in a straight line on the graph. The slope of that line is $h$, and it is the same for every metal.')
  + p('Photon energies are tiny, so physicists use the *electronvolt* (eV), equal to 1.602 × 10⁻¹⁹ joules. In those units the sum becomes easy:')
  + eq('E = \\frac{1240 \\text{ eV·nm}}{λ}')
  + p('The 1240 is just $h c$ in handier units: multiply the two constants, then divide by 1.602 × 10⁻¹⁹ to turn joules into electronvolts.')
  + ex('The red of a nebula', 'Glowing hydrogen gives off red light at 656.3 nm. Its frequency is', '=f = \\frac{c}{λ} = \\frac{2.998 × 10^8}{656.3 × 10^{-9}}', '=f = 4.57 × 10^{14} \\text{ Hz}', 'and each photon carries', '=E = \\frac{1240}{656.3} = 1.89 \\text{ eV}', 'That is about 3 × 10⁻¹⁹ joules. Lifting a grain of rice by a millimetre takes roughly a trillion times more.')
  + ph(['NGC 7000', 'Nearly all of this red arrived as 1.89 eV photons.'])
  + ex('How many photons does your camera get?', 'A star of magnitude 0 sends about 1,000 photons each second through every square centimetre, for each 0.1 nm slice of colour near green. Green filters pass a band about 100 nm wide, which is 1,000 slices.', 'The Dwarf Mini’s lens is 30 mm across:', '=A = π r^2 = π × 1.5^2 = 7.07 \\text{ cm}^2', '=N = 1000 × 1000 × 7.07', '=N ≈ 7 \\text{ million per second}', 'Each magnitude is 2.512 times fainter, so a star of magnitude 10 sends 10,000 times fewer: about 700 a second. Glass, filters and the sensor lose some, but in a 15-second frame thousands still arrive.')
  + tryit(['Oxygen in nebulae glows teal at 500.7 nm. How much energy does each photon carry?', '=E = \\frac{1240}{500.7} = 2.48 \\text{ eV}', 'More than the red photon, because the wave is shorter.'],
    ['Cold hydrogen between the stars gives off radio waves 21.1 cm long. What frequency should a radio telescope tune to?', '=f = \\frac{2.998 × 10^8}{0.211} = 1.42 × 10^9 \\text{ Hz}', 'That is 1,420 MHz, between television and Wi-Fi. Astronomers map our galaxy with it, because it passes straight through dust.'],
    ['Your 10-inch telescope is 254 mm across. How many times more light does it gather than the 30 mm Dwarf Mini?', 'Light gathered goes with area, so with the diameter squared.', '=(\\frac{254}{30})^2 = 72', 'The small mirror in the middle blocks a little of that.'],
    ['The Andromeda Galaxy is 2.5 million light-years away. How far is that in kilometres? One light-year is 9.46 × 10¹² km.', '=2.5 × 10^6 × 9.46 × 10^{12}', '=≈ 2.4 × 10^{19} \\text{ km}'])
  + deep('*Where does the speed come from?* In the 1860s James Clerk Maxwell worked out how electric and magnetic fields push each other along. His equations gave a wave with a speed set by two numbers measured on a lab bench:', '=c = \\frac{1}{\\sqrt{μ_0 ε_0}}', 'Putting in 1.257 × 10⁻⁶ and 8.854 × 10⁻¹² gives 2.998 × 10⁸ m/s, the measured speed of light. That is how we learned what light is.', '*Photons push.* A photon has no mass but it does carry momentum:', '=p = \\frac{h}{λ}', 'The push of sunlight bends a comet’s dust tail away from the Sun.', '*Why both?* Send photons one at a time through two slits and each lands as a single dot. Collect enough dots and they form the stripes of a wave. The wave tells you where a photon is likely to land.') },

{ id: 'temp', t: 'Colour is temperature', s: 'Why hot stars are blue',
  lead: 'Hot things glow, and the hotter they are, the bluer the glow. A star’s colour is a thermometer you can read from trillions of kilometres away.',
  body: play('heat')
  + p(`A dense, hot body gives off every colour at once. How much of each depends almost only on its temperature. Physicists call this a *blackbody* curve, and stars come close to it.
  Heat the star and two things happen. The peak slides toward blue, and every square metre shines brighter at every colour. The drawing keeps each curve the same height, so you can compare shapes.`)
  + why('Why do hot things glow at all?', 'Heat is jiggling. Atoms carry electric charges, and a charge that is shaken sends out ripples in the electric and magnetic fields. Those ripples are light.', '*Why doesn’t it matter what the thing is made of?* Imagine two bodies at the same temperature, facing each other. If one gave off more light than it took in, it would cool while the other warmed, all by itself. Heat never does that. So at one temperature, every perfect absorber must give off the same curve.')
  + h('Where the curve peaks: Wien’s law') + eq('λ_{\\text{max}} = \\frac{b}{T}')
  + def(['λ_{\\text{max}}', 'the wavelength where the curve peaks'], ['T', 'the surface temperature, in kelvin (K)'], ['b', 'a constant of nature, 2.898 × 10⁶ nm·K'])
  + why('Why does the peak move?', 'Temperature is a measure of how much energy each jiggling particle has to spend: about $k T$, where $k$ is Boltzmann’s constant. Making a photon costs $h c / λ$. A short wave costs more, so a cool body can rarely afford one.', 'Double the temperature and each particle can pay for a photon with twice the energy, which is half the wavelength. So the peak goes as $1 / T$.')
  + h('How bright each square metre is: Stefan and Boltzmann') + eq('F = σ T^4')
  + def(['F', 'the power leaving each square metre, in watts'], ['σ', '5.670 × 10⁻⁸ W/m²·K⁴'])
  + p('The fourth power matters. Twice as hot means sixteen times brighter.')
  + why('Why the fourth power?', 'Because heating does two things at once, and they multiply.', '*Each photon carries more.* As you just saw, the typical photon’s energy goes up with $T$.', '*There are more photons.* Picture the hot light filling a box. The waves are $1 / T$ as long, so $T$ times as many fit along the length, the width and the height. That makes $T × T × T$, or $T^3$, times as many.')
  + play('fourth')
  + steps('Put them together:', '=T^3 × T = T^4', 'All light leaves at the same speed, so the power streaming out of the surface follows the light inside. Three of the four powers are there because space has three dimensions.')
  + ex('The Sun', 'The Sun’s surface is 5,772 K.', '=λ_{\\text{max}} = \\frac{2.898 × 10^6}{5772} = 502 \\text{ nm}', 'That is green, yet the Sun is not green. It gives off plenty of red and blue as well, and your eye mixes them into white. For the same reason, no star looks green.', 'Each square metre of the Sun gives off', '=F = 5.670 × 10^{-8} × 5772^4', '=F = 6.3 × 10^7 \\text{ W}', 'That is 63 million watts from a patch the size of a card table.')
  + h('Measuring colour') + p('Astronomers photograph a star through a blue filter (B) and a yellow-green one (V) and subtract the two magnitudes. The result, *B−V*, is near 0 for white stars, below 0 for blue ones and above 1 for orange ones. This works because the two filters sample the curve at two points, and the tilt between them depends only on temperature. A handy formula turns the tilt into kelvin:')
  + eq('T = 4600 (\\frac{1}{0.92x + 1.7} + \\frac{1}{0.92x + 0.62})') + def(['x', 'the star’s B−V colour']) + p('The 0.92, 1.7 and 0.62 come from the wavelengths of the two filters, and from setting the scale so that white stars read zero.')
  + ex('Pollux', 'Pollux has a B−V of 0.99.', '=0.92 × 0.99 = 0.911', '=T = 4600 (\\frac{1}{2.611} + \\frac{1}{1.531})', '=T = 4600 (0.383 + 0.653) ≈ 4770 \\text{ K}', 'Detailed measurements of Pollux give 4,600 to 4,900 K.')
  + ph(['HD 87901', '*Regulus*, about 12,000 K. It peaks in the ultraviolet.'], ['HD 62509', '*Pollux*, about 4,800 K. It peaks in orange.'])
  + tryit(['Betelgeuse is about 3,600 K. Where does its light peak, and can you see that light?', '=λ_{\\text{max}} = \\frac{2.898 × 10^6}{3600} = 805 \\text{ nm}', 'That is infrared, just past the deepest red you can see. Betelgeuse looks orange because you only catch the short side of its curve.'],
    ['Regulus is about 12,000 K and Pollux about 4,800 K. How many times more light does each square metre of Regulus give off?', '=(\\frac{12000}{4800})^4 = 2.5^4 = 39'],
    ['You glow too. Your body is about 310 K. Where does your light peak?', '=λ_{\\text{max}} = \\frac{2.898 × 10^6}{310} ≈ 9300 \\text{ nm}', 'That is deep in the infrared, which is what a thermal camera sees.'],
    ['The Sun’s B−V is 0.65. What temperature does the colour formula give?', '=T = 4600 (\\frac{1}{2.298} + \\frac{1}{1.218})', '=T ≈ 5780 \\text{ K}', 'Within 10 K of the true value.'])
  + deep('The full curve is Planck’s law:', '=B = \\frac{2 h c^2}{λ^5} · \\frac{1}{e^{x} - 1}', '=x = \\frac{h c}{λ k T}', 'Here $k$ is Boltzmann’s constant, 1.381 × 10⁻²³ J/K. At long wavelengths the curve falls slowly. At short ones the exponential takes over and cuts it off sharply.', '*Getting Wien’s law from it.* The peak is where the slope is zero. Setting the derivative to zero leaves an equation with only $x$ in it:', '=x = 5 (1 - e^{-x})', 'Its solution is $x = 4.965$, so', '=λ_{\\text{max}} T = \\frac{h c}{4.965 k} = 2.898 × 10^6 \\text{ nm·K}', '*Getting the fourth power from it.* Add up Planck’s curve over every wavelength and the constant falls out:', '=σ = \\frac{2 π^5 k^4}{15 h^3 c^2} = 5.670 × 10^{-8}', 'Look at the $k^4$. One $k$ is the energy of each photon and three are the count, just as in the box.', '*Why it mattered.* Before 1900, theory said a hot body should pour out endless ultraviolet. Max Planck fixed that by letting energy come only in packets of $h f$. Quantum physics began there.') },

{ id: 'bright', t: 'How bright, how far', s: 'Distance, size and heat',
  lead: 'A bright star may be close, or huge, or hot. Four short equations sort out which.',
  body: play('lum')
  + h('A star’s true power') + p('Multiply the light from each square metre, $σ T^4$, by the number of square metres. A ball of radius $R$ has $4 π R^2$ of them.')
  + eq('L = 4 π R^2 σ T^4') + def(['L', 'luminosity: all the power the star gives off'], ['R', 'its radius'], ['T', 'its surface temperature'])
  + why('Why is temperature so much stronger than size?', 'Make a star twice as wide and it has four times the surface, so it shines four times brighter. Make it twice as hot and it shines sixteen times brighter.', 'Size only adds area, which has two dimensions. Heat packs in more photons in all three dimensions and also gives each one more energy. Three and one make four.') + '<a class="lsee" href="#learn/temp">See it in chapter 2</a>'
  + p('Compared with the Sun, the constants cancel:') + eq('\\frac{L}{L_☉} = (\\frac{R}{R_☉})^2 (\\frac{T}{5772})^4')
  + h('What reaches you') + p('By the time light has travelled a distance $d$, it is spread over a sphere of area $4 π d^2$.')
  + eq('F = \\frac{L}{4 π d^2}') + p('This is the *inverse-square law*. Twice as far means four times fainter.')
  + why('Why the square?', 'Nothing is lost on the way. The same light crosses a small sphere near the star and, later, a huge one far out. It is just spread thinner. Twice as far out, the sphere is twice as wide and twice as tall, so each square metre gets a quarter.')
  + h('Magnitudes') + p('Astronomers still use a scale from ancient Greece. Smaller numbers are brighter, and five magnitudes is a factor of exactly 100.')
  + eq('m_1 - m_2 = -2.5 \\log \\frac{F_1}{F_2}')
  + why('Why a logarithm, and why 2.5?', 'Your eye judges light by ratios. Stars that send 1, 10 and 100 units of light look like equal steps, so the Greeks’ even steps were really multiplications. A logarithm turns multiplying into adding, which is just what is needed.', 'The 2.5 makes the scale fit. A factor of 100 has to be 5 magnitudes, and the logarithm of 100 is 2:', '=\\frac{5}{2} = 2.5', 'The minus sign keeps the old habit that brighter stars have smaller numbers.')
  + p('To compare stars fairly, imagine each one moved to 10 parsecs (32.6 light-years). Its brightness there is its *absolute magnitude*, $M$.')
  + eq('m - M = 5 \\log \\frac{d}{10}') + def(['m', 'the magnitude you see'], ['M', 'the magnitude at 10 parsecs'], ['d', 'the distance in parsecs. One parsec is 3.26 light-years'])
  + why('Where did the 5 come from?', 'From the inverse-square law. Moving a star from 10 parsecs to $d$ changes its light by a square, and a logarithm turns a square into a doubling:', '=2.5 \\log (\\frac{d}{10})^2 = 5 \\log \\frac{d}{10}')
  + ex('Why Betelgeuse is so bright', 'Betelgeuse is cooler than the Sun, about 3,600 K, but roughly 760 times wider.', '=\\frac{L}{L_☉} = 760^2 × (\\frac{3600}{5772})^4', '=\\frac{L}{L_☉} = 577,600 × 0.151 ≈ 87,000', 'Its size wins easily. Put it in the Sun’s place and it would reach past the asteroid belt’s inner edge.')
  + ex('Regulus from here', 'Regulus shines at magnitude 1.36 from 79 light-years, which is 24.3 parsecs.', '=M = 1.36 - 5 \\log 2.43', '=M = 1.36 - 1.93 = -0.57', 'The Sun’s absolute magnitude is 4.83. The gap is 5.40 magnitudes, so', '=\\frac{L}{L_☉} = 10^{0.4 × 5.40} ≈ 145', 'That counts visible light only. Regulus gives off much of its power in the ultraviolet.')
  + ph(['HD 87901', 'Regulus. 79 light-years away and about 145 Suns in visible light.'])
  + tryit(['Move a star 10 times farther away. How many magnitudes fainter does it look?', 'It sends you 100 times less light.', '=2.5 \\log 100 = 5 \\text{ magnitudes}'],
    ['Sirius has a tiny companion, Sirius B, at 25,000 K. Its radius is only 0.0084 of the Sun’s, about Earth’s size. How bright is it compared with the Sun?', '=\\frac{L}{L_☉} = 0.0084^2 × (\\frac{25000}{5772})^4', '=\\frac{L}{L_☉} = 7.06 × 10^{-5} × 352 ≈ 0.025', 'Very hot but very small, so forty times fainter than the Sun. It is a white dwarf.'],
    ['Pollux is at magnitude 1.14 and 33.8 light-years, or 10.4 parsecs. What is its absolute magnitude?', '=M = 1.14 - 5 \\log 1.04 = 1.06', 'It is almost exactly 10 parsecs away, so the two magnitudes nearly match.'],
    ['Two stars have the same temperature. One is 100 times more luminous. How much wider is it?', 'At the same temperature $L$ goes with $R^2$.', '=R = \\sqrt{100} = 10 \\text{ times}', 'This is how astronomers tell a giant from a dwarf without seeing its disc.'])
  + deep('*Where distances begin.* As Earth goes round the Sun, near stars shift slightly against far ones. That shift is the *parallax*, $p$, measured in arcseconds. Half the size means twice the distance. The parsec was chosen to make the sum easy:', '=d = \\frac{1}{p} \\text{ parsecs}', 'Regulus shifts by 0.041 arcseconds:', '=d = \\frac{1}{0.041} = 24 \\text{ parsecs}', 'The Gaia satellite has measured such shifts for more than a billion stars.', '*Finding a size nobody can see.* Turn the first equation around. A star’s luminosity and temperature give its radius:', '=\\frac{R}{R_☉} = \\sqrt{\\frac{L}{L_☉}} (\\frac{5772}{T})^2') },

{ id: 'atoms', t: 'Fingerprints of atoms', s: 'Why nebulae are red and teal',
  lead: 'Every element gives off its own set of colours and no others. That is how we know what stars are made of without touching one.',
  body: play('atom')
  + p('An electron in an atom can only sit on certain energy levels, like the rungs of a ladder. When it drops from a high rung to a lower one, the atom gives off one photon that carries exactly the difference.')
  + why('Why only certain rungs?', 'An electron is also a wave. Bend a wave into a circle around the nucleus and it has to meet itself exactly, crest on crest. One wave fits, or two, or three. Two and a half would cancel itself out. So $n$ counts the waves, and there is nothing in between.')
  + h('Hydrogen’s ladder') + eq('E_n = -\\frac{13.6 \\text{ eV}}{n^2}') + def(['n', 'the level: 1, 2, 3 and so on'], ['E_n', 'its energy. Zero means the electron has just come free'])
  + why('Why one over n squared?', 'Two things compete. The nucleus pulls the electron in. But squeezing a wave into a smaller space shortens it, and a shorter wave means a faster electron.', 'Fit $n$ waves around a circle of radius $r$ and the electron’s momentum goes as $n / r$. Energy of motion goes as momentum squared:', '=\\text{motion} ∝ \\frac{n^2}{r^2} \\text{,   } \\text{pull} ∝ \\frac{1}{r}', 'They balance where $r$ goes as $n^2$. So level 2 is four times as wide as level 1 and level 3 is nine times. The energy goes as $1 / r$, which is $1 / n^2$.', '*Why does each element have its own set?* Each has a different number of protons, so the pull and the rungs are different.')
  + h('The colour of a jump') + p('Combine that with $E = h c / λ$ and you get the Rydberg formula:')
  + eq('\\frac{1}{λ} = R (\\frac{1}{n_1^2} - \\frac{1}{n_2^2})') + def(['n_1', 'the level it lands on'], ['n_2', 'the level it falls from'], ['R', '1.0968 × 10⁷ per metre, for hydrogen'])
  + p('$R$ is nothing new. It is the 13.6 eV divided by the 1240 of chapter 1, which turns an energy into one over a wavelength.')
  + ex('The red of every nebula photo', 'The electron falls from level 3 to level 2.', '=\\frac{1}{λ} = 1.0968 × 10^7 (\\frac{1}{4} - \\frac{1}{9})', '=\\frac{1}{λ} = 1.523 × 10^6 \\text{ per metre}', '=λ = 656 \\text{ nm}', 'This is hydrogen-alpha, or Hα. The dual-band filter has one of its two windows here.')
  + ph(['IC 1805', 'The Heart Nebula, drawn almost entirely by one jump: level 3 to level 2.'])
  + ex('Which stars can light a nebula?', 'First the electron must be torn off. From the lowest level that takes 13.6 eV, so the photon must be shorter than', '=λ = \\frac{1240}{13.6} = 91 \\text{ nm}', 'That is far ultraviolet. A star whose light peaks there has a temperature of', '=T = \\frac{2.898 × 10^6}{91} ≈ 32,000 \\text{ K}', 'Only the hottest, heaviest stars come close. That is why red nebulae always mark places where big stars have just formed.')
  + tryit(['What colour is the jump from level 4 to level 2?', '=\\frac{1}{λ} = 1.0968 × 10^7 (\\frac{1}{4} - \\frac{1}{16})', '=λ = 486 \\text{ nm}', 'Blue-green. This is hydrogen-beta.'],
    ['And from level 2 to level 1? Could you photograph it from your garden?', '=\\frac{1}{λ} = 1.0968 × 10^7 (1 - \\frac{1}{4})', '=λ = 122 \\text{ nm}', 'No. It is ultraviolet, and Earth’s air blocks it. Space telescopes can see it.'],
    ['How much energy does the electron lose falling from level 3 to level 2?', '=E = 13.6 (\\frac{1}{4} - \\frac{1}{9}) = 1.89 \\text{ eV}', 'The same 1.89 eV you found in chapter 1.'],
    ['The jump from level 4 to level 3 is common too. Why is it missing from your photos?', '=\\frac{1}{λ} = 1.0968 × 10^7 (\\frac{1}{9} - \\frac{1}{16})', '=λ = 1876 \\text{ nm}', 'It is far into the infrared. Camera sensors made of silicon stop near 1,000 nm.'])
  + deep('*Three kinds of spectrum.* A hot, dense body gives a full rainbow. A thin, hot gas gives bright lines. A cool gas in front of a hot body leaves dark lines, because its atoms soak up their own colours. Gustav Kirchhoff worked this out in 1859. The dark lines in the Sun’s rainbow showed what the Sun is made of.', '*Where 13.6 comes from.* The balance above puts the first level 0.0529 nm from the nucleus. The electric pull there is worth 1.44 eV·nm divided by the distance, and the electron’s motion pays back half:', '=E_1 = -\\frac{1.44}{2 × 0.0529} = -13.6 \\text{ eV}', 'Niels Bohr found this in 1913. The modern picture swaps his circles for clouds, but the energies are the same.', '*The teal line that puzzled everyone.* Oxygen that has lost two electrons gives off 495.9 and 500.7 nm light. No lab could make those lines, so after their discovery in 1864 they were credited to a new element, later named “nebulium”. In 1927 Ira Bowen solved it. The excited atom has to wait about half a minute before it gives off the photon. In air something bumps it first. In a nebula nothing does.') },

{ id: 'dust', t: 'Dust', s: 'What hides and reddens the stars',
  lead: 'The space between the stars is not quite empty. Fine dust dims starlight and turns it redder, and astronomers have to undo that before they can trust any distance.',
  body: play('dust')
  + p('Dust grains are about as fine as smoke. Blue light is close to their size and gets knocked aside. Red light slips past more easily. So a star behind dust looks both fainter and redder than it is.')
  + why('Why does size matter?', 'Watch the sea at a pier. Long swells roll past the posts as if they weren’t there. Small ripples hit a post and scatter. Dust grains are typically a tenth of a micron or so, smaller than a wave of red light but nearer to blue, so blue is the ripple.')
  + h('How much light gets through') + p('Dimming by dust is called *extinction*, $A$, and it is counted in magnitudes.')
  + eq('\\frac{F}{F_0} = 10^{-0.4 A}') + def(['F_0', 'the light that set out toward you'], ['F', 'the light that arrives'])
  + p('The 0.4 is the 2.5 from chapter 3 turned upside down: one magnitude is a factor of $10^{0.4}$, or 2.512.')
  + h('Weighing the dust by its colour') + p('A star’s spectrum tells you its true colour. The difference from the colour you see is the *colour excess*:')
  + eq('E = (B - V)_{\\text{seen}} - (B - V)_{\\text{true}}') + p('For ordinary dust in our galaxy the dimming in green light is about 3.1 times the reddening:') + eq('A = 3.1 E')
  + why('Why 3.1?', 'It is measured, and it tells you how big the grains are. Tiny grains, far smaller than the light, would scatter blue so much more than green that the number would be about 0.7. Big grains, like fog droplets, block every colour the same and add no reddening at all, so the number would be endless.', 'Our galaxy’s mix gives 3.1. Deep in dark clouds, where grains have stuck together and grown, it climbs to about 5.')
  + h('Fixing the distance') + p('Dust makes a star look farther than it is, so the distance equation needs one more term:') + eq('m - M = 5 \\log \\frac{d}{10} + A')
  + ex('A star in the Heart Nebula', 'HD 15558 is one of the hot stars that light the Heart Nebula. Stars that hot have a true B−V of about −0.32. Its measured colour is 0.43.', '=E = 0.43 - (-0.32) = 0.75', '=A = 3.1 × 0.75 = 2.3 \\text{ magnitudes}', '=\\frac{F}{F_0} = 10^{-0.4 × 2.3} = 0.12', 'Only 12% of its green light gets here. It shines at magnitude 7.9. With no dust in the way it would be 5.6, and you could see it without a telescope from a dark place.')
  + ph(['NGC 7000', 'The dark “Gulf of Mexico” is a cloud of dust in front of the glowing gas.'])
  + tryit(['A cloud dims a star by 1 magnitude. What share of its light gets through?', '=10^{-0.4} = 0.40', 'About 40%.'],
    ['You don’t know about 1.55 magnitudes of dust in front of a star. How wrong is your distance?', '=\\frac{d_{\\text{wrong}}}{d_{\\text{true}}} = 10^{1.55 / 5} = 2.04', 'You would place it twice as far away. Around 1920, before anyone had proved the dust was there, this mistake made the Milky Way look much too big.'],
    ['Toward the centre of our galaxy the dust adds up to about 30 magnitudes in visible light. How much gets through?', '=10^{-0.4 × 30} = 10^{-12}', 'One photon in a trillion. Astronomers study the centre in infrared and radio instead.'],
    ['Air scatters light much more steeply than dust does, as $1 / λ^4$. How much more strongly does it scatter blue (440 nm) than red (700 nm)?', '=(\\frac{700}{440})^4 = 6.4', 'That is why the daytime sky is blue. Dust is gentler, roughly $1 / λ$ in visible light, so it reddens stars without turning them deep red.'])
  + deep('*Counting layers.* Physicists describe fog with *optical depth*, $τ$. Each layer removes the same fraction of what is left:', '=\\frac{F}{F_0} = e^{-τ}', 'Match it with the magnitude version and you find', '=A = 1.086 τ', 'So one magnitude of dimming is almost the same as an optical depth of one.', '*Where the blue goes.* The blue light is not destroyed. It is thrown sideways, and if a cloud sits beside a star you see it: that is a blue reflection nebula. The dark cloud, the red star and the blue nebula are the same dust seen from three sides.', '*Why 1/λ⁴ in air?* Air molecules are far smaller than light. A passing wave shakes their electrons, and a shaken charge gives off light in proportion to how sharply it is accelerated. Shake it twice as fast and the acceleration is four times greater. Brightness is that squared, so sixteen times. It is a fourth power again, but for a different reason.', '*A heavier job.* Dust also blocks the ultraviolet that breaks molecules apart. Deep inside dark clouds the gas stays cold, about 10 K, and that is where new stars begin.') },

{ id: 'move', t: 'Light on the move', s: 'Redshift, and a galaxy coming our way',
  lead: 'Motion stretches light or squeezes it. The shift is small, but it told us that the universe is growing.',
  body: play('shift')
  + p('An ambulance siren sounds higher as it comes and lower as it goes. Light does the same. A source moving away has its waves stretched toward red. One coming closer has them squeezed toward blue. The lines from chapter 4 make this easy to measure, because we know exactly where they belong.')
  + h('Redshift') + eq('z = \\frac{λ_{\\text{seen}} - λ_{\\text{rest}}}{λ_{\\text{rest}}}') + p('For speeds well below that of light:') + eq('v = c z')
  + def(['z', 'the redshift. Negative means the source is coming closer'], ['v', 'the speed along your line of sight'], ['c', '299,792 km/s'])
  + why('Why is it that simple?', 'Between sending one crest and the next, the source has time to move. Light covers one wavelength in the time $λ / c$, and in that time the source backs away by $v λ / c$. The next crest starts that much farther away, so the wave is longer by', '=Δλ = \\frac{v}{c} λ', 'Divide by $λ$ and you have $z = v / c$.')
  + h('Hubble’s law') + p('In the 1920s astronomers found that almost every galaxy is moving away, and that farther ones go faster:')
  + eq('v = H_0 d') + def(['H_0', 'the Hubble constant, about 70 km/s for each megaparsec'], ['d', 'the distance in megaparsecs. One is 3.26 million light-years'])
  + why('Why do farther galaxies go faster?', 'Think of raisins in rising dough. When the loaf doubles, a raisin 1 cm away ends up 2 cm away, and one 10 cm away ends up at 20. In the same time the far one moved ten times as far. Every stretch of space grows alike, so more space between means more speed.', 'It looks the same from every raisin, so nobody is at the centre.', '*Then why is Andromeda coming closer?* It is so near that gravity has won. Our galaxies stopped drifting apart long ago and are falling together.')
  + ex('Andromeda is coming', 'The Andromeda Galaxy approaches us at 300 km/s. Its hydrogen line shifts by', '=Δλ = 656.3 × \\frac{-300}{299,792}', '=Δλ = -0.66 \\text{ nm}', 'A shift of 0.1%. No camera would show it as a change of colour, but a spectrograph measures it easily. Vesto Slipher did so in 1912.')
  + ph(['M31', 'This light set out 2.5 million years ago, from a galaxy moving toward you.'])
  + ex('How far is the Coma Cluster?', 'Its galaxies recede at about 6,900 km/s.', '=d = \\frac{v}{H_0} = \\frac{6900}{70} = 99 \\text{ megaparsecs}', 'That is about 320 million light-years, from one measurement of colour.')
  + tryit(['The quasar 3C 273 has a redshift of 0.158. Where does its 656.3 nm hydrogen line land?', '=λ = 656.3 × (1 + 0.158) = 760 \\text{ nm}', 'Pushed from red into the near infrared. That is why its spectrum baffled astronomers until 1963.'],
    ['At a steady 300 km/s, how long would Andromeda take to cross 2.5 million light-years?', 'Its speed is 0.0010 of light’s.', '=t = \\frac{2.5 \\text{ million}}{0.0010} = 2.5 \\text{ billion years}', 'Gravity and its sideways motion change the answer, and the two galaxies may miss. A 2025 study put the odds of a merger in the next 10 billion years at about even.'],
    ['Run the expansion backward at a steady speed. How long until everything was together?', 'Time is distance over speed, and Hubble’s law makes that the same for every galaxy.', '=t = \\frac{d}{v} = \\frac{1}{H_0}', '=t = \\frac{3.09 × 10^{19} \\text{ km}}{70 \\text{ km/s}} = 4.4 × 10^{17} \\text{ s}', 'That is 14 billion years. The careful answer is 13.8.'],
    ['Jupiter’s pull makes the Sun wobble at 12.5 m/s. How far does that move a line at 656.3 nm?', '=Δλ = 656.3 × \\frac{12.5}{2.998 × 10^8}', '=Δλ = 2.7 × 10^{-5} \\text{ nm}', 'Planet hunters measure shifts smaller than this around other stars.'])
  + deep('*Close to light speed.* Time runs slow for a fast source, and the simple rule fails. The full version, with $β = v / c$, is', '=1 + z = \\sqrt{\\frac{1 + β}{1 - β}}', 'For 3C 273 this gives', '=β = \\frac{1.158^2 - 1}{1.158^2 + 1} = 0.146', 'instead of 0.158.', '*Stretching space.* For far galaxies it is better not to think of motion at all. Space itself grows while the light is on its way, and the wave grows with it:', '=1 + z = \\frac{\\text{size of the universe now}}{\\text{size then}}', '*The oldest light.* The glow left from the hot early universe has a redshift of about 1,090. Today it is at 2.725 K, so when it set out it was at', '=T = 2.725 × 1091 ≈ 2970 \\text{ K}', 'That is about the colour of an old light bulb. It is microwaves now.', '*An open question.* Different methods give 67 to 73 for the Hubble constant. Nobody knows yet whether that is a hidden error or new physics.') },

{ id: 'camera', t: 'What your camera records', s: 'Photons, noise and stacking',
  lead: 'A photo of a galaxy is a count of photons. Knowing how counting works tells you how long to shoot, and why.',
  body: play('stack')
  + p('Photons arrive at random, like rain on a roof. Expect 100 in a pixel and you may get 93, or 108. That scatter is *shot noise*, and no camera can avoid it.')
  + h('The noise in a count') + eq('\\text{noise} = \\sqrt{N}') + p('So the signal-to-noise ratio, or SNR, of $N$ photons is $N / \\sqrt{N} = \\sqrt{N}$. Four times the light gives a picture twice as clean.')
  + why('Why the square root?', 'Toss a coin 100 times. You expect 50 heads, but lucky and unlucky tosses never cancel perfectly, and being off by 5 is normal. Toss it 10,000 times and being off by 50 is normal. A hundred times the tosses, but only ten times the error, because most of the luck cancels.', 'Photons are the same. Each tiny slice of time is a toss: one arrives or it doesn’t. So the error grows with the square root of the count, while the count itself grows faster.')
  + h('A real pixel') + p('The sky glows too, and the camera adds a little of its own. For $n$ frames of $t$ seconds:')
  + eq('\\text{SNR} = \\frac{S t \\sqrt{n}}{\\sqrt{S t + B t + r^2}}')
  + def(['S', 'photons per second from the galaxy'], ['B', 'photons per second from the sky'], ['r', 'read noise, added once in every frame'])
  + why('Where does each piece come from?', 'The top is what you want: photons from the galaxy. The bottom is every source of scatter. Galaxy and sky photons each scatter by the square root of their count, so their squares are just $S t$ and $B t$. Separate noises don’t line up, so you add their squares and take the root, as with the sides of a right triangle.', 'Stack $n$ frames and the signal grows $n$ times, but the noise only $\\sqrt{n}$ times. Divide them and $\\sqrt{n}$ is left on top.')
  + ex('One frame, then an hour', 'Take a faint spiral arm under a suburban sky: $S = 0.5$, $B = 5$, $r = 1.5$, with 15-second frames. These are typical figures, not a measurement of your camera.', '=S t = 7.5 \\text{, } B t = 75 \\text{, } r^2 = 2.25', '=\\text{SNR} = \\frac{7.5}{\\sqrt{84.75}} = 0.81', 'Lost in the noise. An hour is 240 frames, and $\\sqrt{240}$ is 15.5:', '=\\text{SNR} = 0.81 × 15.5 = 12.6', 'Now the arm is clear. Look at the bottom of the fraction as well: the sky gives 75 of the 84.75. A darker sky would help more than a better camera.')
  + ph(['M51', 'Each frame alone shows little of the arms. The stack brings them out.'])
  + h('How fine a detail') + p('Light waves spread as they pass through an opening, which blurs the finest detail:')
  + eq('θ = 1.22 \\frac{λ}{D}') + def(['θ', 'the smallest angle you can split, in radians'], ['D', 'the width of the lens or mirror']) + p('Multiply radians by 206,265 to get arcseconds.')
  + why('Why does a wider lens see finer?', 'Light from a star reaches every part of the lens and all of it adds up at the centre of the image. Look slightly to one side, and light from the far edge has farther to go. When that extra path is one whole wave, each ray from one half of the lens meets a ray from the other half that is half a wave behind. They cancel, and the star’s spot ends there.', 'The extra path is $D θ$, so the edge of the spot is at', '=D θ = λ \\text{,   so   } θ = \\frac{λ}{D}', 'A wider lens reaches one whole wave at a smaller angle. The 1.22 is there because a lens is round, not square.')
  + ex('Dwarf Mini against 10-inch', 'In green light, 550 nm, the 30 mm lens manages', '=θ = 1.22 × \\frac{550 × 10^{-9}}{0.030}', '=θ = 2.24 × 10^{-5} \\text{ radians} = 4.6″', 'The 254 mm mirror is 8.5 times wider, so it splits 0.54″. On most nights the air blurs things to about 2″, so the mirror only shows its best in moments of steady air.')
  + tryit(['You want a picture three times cleaner. How much more time do you need?', '=3^2 = 9 \\text{ times}'],
    ['The Dwarf Mini has 2.9 micron pixels behind a 150 mm lens. How much sky does one pixel cover?', '=206,265 × \\frac{0.0029}{150} = 4.0″', 'Close to the 4.6″ blur of the lens, so the two are well matched.'],
    ['You have one hour on a galaxy. How long would it take to reach stars one magnitude fainter, at the same SNR?', 'They send 2.512 times less light. When the sky is the main noise, time goes with the square:', '=2.512^2 = 6.3 \\text{ hours}'],
    ['Moonlight makes the sky four times brighter. How much longer must you shoot a galaxy?', 'SNR goes as $S \\sqrt{n t} / \\sqrt{B}$, so four times the sky needs', '=4 \\text{ times as long}', 'On a red nebula the dual-band filter gets most of that back.'])
  + deep('*The proper name.* Counts of independent arrivals follow the *Poisson distribution*. Its variance equals its average, $N$, so the noise is exactly $\\sqrt{N}$, even for small counts.', '*How long should one frame be?* Long enough that the sky’s noise swamps the read noise. If $B t$ is ten times $r^2$, read noise adds only 5%:', '=\\sqrt{1 + 0.1} = 1.05', 'With the figures above that takes 4.5 seconds. Longer frames gain little.', '*Colour.* A tiny red, green or blue filter covers each pixel: two green for every red and blue, because your eye judges detail mostly by green. The camera fills in the missing two colours from the neighbours.', '*Stretching.* Your screen can’t show a galaxy’s core and its faint arms together, so the picture is stretched. A common curve is nearly straight for faint light and flattens for bright light:', '=y = \\text{asinh}(a x)', 'It changes how bright things look, not what was recorded.') }
];

const projects = [
{ id: 'temps', ch: 'temp', t: 'Take the stars’ temperatures', s: 'Every star in one of your photos',
  lead: 'Your camera records red and blue separately. Compare the two and each star’s heat falls out.',
  how: p('For each star, Thule adds up the blue light and the red light and turns the ratio into a colour, in magnitudes:') + eq('C = -2.5 \\log \\frac{\\text{blue}}{\\text{red}}')
   + p('Your sensor’s blue and red are not the astronomers’ B and V, so the scale has to be set. Stars in the same photo with known colours do that:') + eq('B - V = \\frac{C - z}{0.83}')
   + def(['z', 'the zero point, set by the known stars in this photo'], ['0.83', 'the slope for the Dwarf Mini, found by testing 60 star measurements'])
   + p('Then the formula from *Colour is temperature* does the rest.')
   + deep('*How good is it?* In that test each star was left out in turn and predicted from the others. Half came out within 2% of the temperature its catalogue colour gives, and four in five within 6%.', '*What goes wrong.* Very bright stars burn out, so their colour is lost. Very faint ones are mostly noise. Dust between you and a star reddens it, so a dusty star reads too cool. The dual-band filter blocks most colours, so those photos can’t be used.') },
{ id: 'dust', ch: 'dust', t: 'Weigh the dust', s: 'How much starlight never reaches you',
  lead: 'Some stars are so hot that we know their true colour. Whatever red they show beyond that was added by dust on the way here.',
  how: p('The hottest stars, type O, all have a true B−V of about −0.32. They peak far out in the ultraviolet, so blue and green both fall on the long tail of the curve, and the tail has the same slope however hot the star is. Measure the colour you see, and the rest is subtraction:') + eq('E = (B - V)_{\\text{seen}} + 0.32') + eq('A = 3.1 E') + eq('\\frac{F}{F_0} = 10^{-0.4 A}')
   + deep('*The weight in grams.* Astronomers have compared dust dimming with the gas along many lines of sight. One magnitude goes with about 1.9 × 10²¹ hydrogen atoms behind each square centimetre, and dust is roughly 1% of the gas by weight. For two magnitudes that is', '=2 × 1.9 × 10^{21} × 1.67 × 10^{-24} × 0.01', '=≈ 6 × 10^{-5} \\text{ grams}', 'Less than a tenth of a milligram of dust in a column one centimetre wide and thousands of light-years long. That is enough to hide most of a star’s light.') },
{ id: 'age', ch: 'bright', t: 'Date a star cluster', s: 'Read its age from its stars',
  lead: 'A cluster’s stars were born together. The heavy ones burn out first, so the brightest star still in its prime tells you the age.',
  how: p('Plot every star by colour and true brightness. Most fall on one slanting line, the *main sequence*, where stars burn hydrogen. At the top the line bends away to the right. That bend is the *turn-off*: the stars there are just running out.')
   + p('A star’s fuel goes with its mass $M$, and it burns at a rate $L$. Measured in Suns, and with the Sun’s own lifetime of 10 billion years:') + eq('t = 10 \\text{ billion years} × \\frac{M}{L}')
   + p('Heavy stars are far brighter, roughly $L = M^{3.5}$. Swap out the mass and only the brightness is left:') + eq('t = 10 \\text{ billion years} × L^{-0.71}')
   + why('Why are heavy stars so much brighter?', 'More weight pressing down needs a hotter centre to hold it up. The centre’s temperature goes as $M / R$. The light trapped inside goes as $T^4$ times the volume, $R^3$. It leaks out by bouncing from particle to particle, which takes a time that goes as $M / R$. Light held, divided by time to leak:', '=L ∝ \\frac{R^3 (M / R)^4}{M / R} = M^3', 'The size cancels. Real stars come out a little steeper, near 3.5, because heavy stars are also more transparent inside.')
   + p('The absolute magnitude at the turn-off gives $L$, with the Sun at 4.7 in the light Gaia measures:') + eq('L = 10^{0.4 (4.7 - M_{\\text{turn-off}})}')
   + deep('*Where 0.71 comes from.* If $L = M^{3.5}$ then $M = L^{1/3.5} = L^{0.286}$. So', '=\\frac{M}{L} = L^{0.286 - 1} = L^{-0.71}', '*How good is it?* Within a factor of two, usually. Real stars mix their fuel, spin, and brighten before they leave the line. Professionals fit computer-made curves to the whole diagram instead of one point.', '*The strays.* Look for a few blue stars above the bend, where nothing should be left. They are *blue stragglers*, probably two stars that merged or one that stole gas from its partner.') }
];
window.Course = { h: { p, h, eq, def, steps, ex, why, tryit, deep, play, ph }, list: [{ id: 'colour', pic: ['IC 1805', 'M42', 'M8', 'NGC 281', 'NGC 7000'], t: 'Light and colour', s: 'What starlight says, and how to read it', ch: LIGHT }], projects };
})();
