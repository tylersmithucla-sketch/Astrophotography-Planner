# Design notes

These are the owner's style preferences, gathered while designing Thule.
Follow them for new screens in this app, and use them as the starting point for future projects.

## Who it's for

- Used on an iPhone 16 Pro Max almost all the time, and sometimes on a computer. Design for one-handed phone use first.
  In Safari that is a 440 × 858 pt viewport, and the app's tab bar starts at about 787 pt: test at that size.
- Keep friction low and the look Apple-like: few controls, nothing to set up that the app can work out itself.
  Example: the app knows the Dwarf can run in EQ mode and picks alt-az or EQ for each target. There's no switch to flip.

## Look

- **One calm theme: midnight blue.** A deep navy night-sky base (#06102a) with a blue accent (#4f8cff) and blue-tinted glass surfaces (soft translucent fills and thin light borders).
  Colour is kept for meaning (status, cloud cover), never for decoration.
  Loud accent blocks are out: an earlier coral switch "dominated the screen" and was toned down to grey.
  The owner chose midnight blue over a blue accent alone or a bright blue base: everything reads blue but stays dark. Red night mode stays red.
- **The pictures are the focal point.** Photos of the targets should catch the eye first. Controls stay quiet: small icons, not big coloured buttons.
- **Atmospheric, not chart-like.** Data drawn as a scene is preferred to rows of stats.
  The Tonight card (layout "C2") is the reference: the card is the night sky itself, with
  - an even, faint tint (no coloured twilight ends),
  - faint stars,
  - the moon's path dashed across it,
  - big numbers for the moon and the clouds,
  - a cloud band only when it's cloudy,
  - small hour marks, with dusk and dawn at the two ends.
  The Moon is always its real face, phase and tilt, and stays small: a big Moon as the focal point was turned down. No pills or boxes behind the words, and nothing crosses them.
- **Sharp top edge.** iOS 26 blurs whatever sits under a translucent status bar. Keep the status bar style `default`, the top bar solid, and pad titles and top buttons with `var(--st)`, not the raw safe area.
- **Seamless, not sectioned.** No divider lines or contrasting bands between the header, the summary card and the list.
  Bars get their glass background only while content scrolls under them. Avoid decorative colour bands, like the blue "bookends" on an earlier sky card.
- **Titles live in the top bar.** Upcoming, Targets and Gallery put their name in the top bar's empty left side (Tonight has its date there), with no separate heading below. Use warm names over rigid ones: the Log tab became Gallery.
- **Compact top section.** On the phone, pick #1 must be fully visible without scrolling.
  Fold summary info (like the night's verdict) into the card it describes rather than giving it its own line.
- **Cards show only what helps you choose.** A pick card is the photo with the name and a one-word grade over it.
  Times, magnitude and exposure plans live in the detail view one tap away.
- **Big, readable numbers** with short plain captions under them ("Moon sets 6:38p", "Mostly clear").
- **Balanced, centred headers** that use the full width. The date sits in the middle as a pill button with a chevron, the ‹ › arrows sit at the edges, and a small uppercase "TONIGHT" goes under the date.
  Don't crowd everything to one side.
- **No hint text** like "tap to change": make the thing look tappable instead.

## Content

- Lead with a one-line verdict ("Great night · clear, moon sets early"), then the details.
- Leave out figures that don't change a decision. Total dark time was dropped because it's always longer than a session.
- Use plain words in captions and notes, and short times (6:38p).

## Process

- Show two or three visual options as side-by-side phone mock-ups before building. Iterate on the favourite.
- Test in iPhone emulation, including red night mode.

## One system (shapes and states)

A block at the end of the stylesheet in `index.html` ("one system") holds these rules. Follow them for anything new:

- **Every full-screen sheet** (Print, Review order, Add photo) uses the same midnight base and glow as the pages. Only the photo viewer stays pure black.
- **Buttons are pills.** One blue filled button per screen for the main action; everything else is the glass pill. Footer buttons are 44 pt tall at 16 px.
- **Tabs and segments are pills.** The selected one gets the lighter glass fill and a thin ring, never the blue fill.
- **Selected picture tiles** (types, looks, print types) get a 2 px white ring. Blue is for the one main action and for status.
- **Cards** (panels, notes, order boxes) all use the same 16 px corner radius.
- **Rows of filters wrap** on the phone instead of scrolling off the edge.

## Symmetry and width
Rows of controls span the full content width and line up with the cards above and below (equal-width segments, no ragged right edge or dead space). Check edges align before shipping.

## Planets
- Natural colour only: planets look as they would through a spaceship window. No enhanced, false-colour, ultraviolet or infrared versions.
- "What your gear shows" is honest: true size, blurred by that lens, that camera and the air, both scopes at the same scale. Say plainly when something can't be seen.
- Starting exposures come from the owner's own Moon frames, scaled by how bright each patch of the disc is on that date. One set of three numbers, never a table.

## Moon names
- Labels on a Moon photo open a close-up, because the Moon is small in the frame. Off until asked, then they stay on.
- Seas use their English names, the Latin name shows with the fact. Name seas always, ray craters under a high Sun, and ordinary craters only near the shadow line, where they can be seen.
- One fact at a time, under the photo. It starts on a crater, so the page explains itself without a hint.
- Matching happens on the phone. A photo that doesn't match the Moon gets no names rather than wrong ones.

## Events, trips and scores
- An event opens a page: when, where to look, whether it's worth a drive, what you'll see, how, and why it happens.
- Its picture shows what you'd really see: spacing and sizes to scale, and home beside the dark site when the sky matters.
- Never show a time that has already passed as something to do. Times on Tonight follow the clock.
- Trips lists only events the owner chose to plan. Never fill it with suggestions.
- A photo has one print score, whatever the print size. 10s are rare, a weak part drags the score down, and a file that only suits small prints can't score high.
- Moving backgrounds must not restart when something else on the screen changes.

## Teaching
- A target's About tab leads with distance and true size, then how it works, what the colours mean, what the camera catches, and what to look for. The words live in `learn.js`, the pictures in `light.js`.
- Below that, Then / Now / Next tells its life story in three short lines, and "How we know" gives its discovery and one later finding. The longer physics stays folded behind **Go deeper**, one per section. That text lives in `deep.js`: one entry per target, on top of shared text for its type. Add an entry whenever a target is added.
- Say what powers this one target first (its star, its temperature, its age), then the physics of its type. Two to five sentences in all.
- The light strip shows the target's light above the light that gets in its way: town glow for a camera, the eye's own night vision for an eyepiece. White boxes mark the filter. Planets show sunlight above what the planet sends back.
- "What your camera catches" is a simulation from photon counts worked out for the owner's lens, pixels and sky, and checked against measured stacks. Always say it is simulated, and hide the pictures when the sky photo can't load.
- Where sources disagree on a figure, give the range or leave it out.
- The owner wants the physics up front (temperatures, wavelengths, processes), in short plain sentences. Wikipedia text stays folded away.
- Check every figure. Where a target differs from its type (M1, M24, elliptical galaxies), give it its own text.

## Through the eyepiece
- Eyepiece mode opens on **Best 5**: five targets for the evening, in the order to look at them, as large cards. Each has a name, one line on what to look for, and a time. Nothing else.
- The pictures show what the eye will see, not what a camera would. Glows are grey and as faint as they'd look from the user's own sky. Never brighten them to look nicer, and never swap in a photo.
- If a target can't be seen, draw it that way and say "Too faint to see from your sky."
- The five are a mix (planets, clusters, doubles, nebulae, galaxies) that changes from week to week, and only things that will really show.
- Everything goes through `eye.js`: `Eye.judge` for how well something shows, `Eye.draw` for the picture.

## Natural colour in Studio

- Natural is one tap, second in the row after Raw. It opens with a before-and-after line you can drag. Any other change puts the line away; the split button on the photo brings it back.
- What "natural" means: the Moon is a slightly brown grey, planets look as they would from a rocket window, the Sun is white. The Sun also offers Orange, the classic look, made from the same picture.
- Deep sky: the average star is a little warmer than white, so the stars set the colour. The empty sky has no colour. Nothing out there is plain green. Nebulae keep their red and teal.
- Glow around a galaxy or a cluster is mapped and taken out. Around a nebula it is only removed gently, because faint light at the edge may be real.
- Ragged edges from a turning frame are trimmed only where a straight stacking line is found. The Trim dial shows only on those photos.
- Deep, Vivid, Soft and Silver all start from natural colour. Edits saved earlier keep their own settings and come out exactly the same.
- The photo as it came in is always kept.

## Session report

- One button under a photo opens it. The order is fixed: stars out of five, one line of why, one tip for next time, then time, stars, frames and sky.
- Only one tip, the one that would help most. Never a list.
- Every card leads with one number or picture. The physics sits below it in one or two short grey lines.
- The score is measured (`measure.js`): sharpness, roundness, and how far the target stands out of the grain. One weak part drags it down. A rating the owner sets by hand always wins.
- Compare a night only with the owner's own nights on the same scope, never with other people's.
- "Clear" means a typical patch of the target is five times the grain. Time still needed adds up all nights on that target with the same kind of filter.
- Raw brightness must never be compared between nights: the camera's gain changes. Sky glow is measured against stars of known brightness in the same picture, and not at all through the duo-band filter.
- Measurements are stored with the photo (`p.m`) and sync by themselves. They don't count as an edit.
- New Dwarf sessions are measured on their own. Older ones wait until asked, because each original is about 11 MB.

## Supernova watch

- `newstar.js` compares each new galaxy photo with Pan-STARRS (2010 to 2015) by itself, after a Dwarf session has arrived. Older photos only when asked, with one button in the session report.
- Only stars inside a galaxy count: a circle 10% wider than the galaxy. Outside it false alarms are common; inside there were none in the owner's real photos.
- Silent when there is nothing. A find is one note above the evening's targets on Tonight, for 30 days or until it is turned down.
- Never call it a supernova. The title is a question, and the page says what a false alarm looks like.
- The same place on a second night is the strongest sign, so the page says so. A place turned down once stays quiet in every photo.
- Kept with the photo (`p.sn`), with two small cut-outs, and syncs like the session score. The sky survey only gets the place in the sky, never the photo.

## Stars that change brightness

- A tab of its own in camera mode. Five stars at most, in the order of the evening, and at most two of a kind.
- The card is the light curve; the star's own page opens with the picture of what happens there, moving in step with the curve.
- A clock time for an eclipse only when the catalogue's timing is recent (after 1995). Older timings give the period, never a time or a dot on the line.
- Never suggest a star the camera would burn out, and never a time that has passed.
- Settings are always one set of three numbers: exposure, gain, frames.
- Measuring happens by itself when a Dwarf session arrives. Nothing to set up and nothing to press.
- Honest results only: a star that is burnt out, too faint or crowded by a neighbour gets one plain line saying so, with the fix. Unsteady measurements are shown but stay out of the report.
- The AAVSO report uses their extended format: plain green (TG), not transformed, against their own comparison stars with a check star. The observer code is asked for once, only when a report is made.
- Measurements are stored with the photo (`p.vs`) and sync by themselves, like the session score.

## Learn
- The fifth tab. It opens on a row of covers, one for each journey, each made from the owner's own photo with one button (Start, Continue or Read again). The next cover peeks in from the side. Swiping changes the chapters and projects below. It opens on the journey last read.
- A journey gets a cover only once every chapter and project in it is finished. The full map at the bottom lists all 12 in order; the ones to come are grey and don't open. No streaks, points, badges, quizzes or video.
- Text lives in `course.js` (Light and colour), `course-scopes.js` (How telescopes work), `course-sky.js` (The moving sky, and `Course.map`) `course-gravity.js` (Gravity and orbits), `course-solar.js` (The solar system), `course-far.js` (How far is it?), `course-inside.js` (Inside a star), `course-lives.js` (Lives of stars), `course-ends.js` (How stars end), `course-worlds.js` (Other worlds), `course-galaxies.js` (Galaxies) and `course-universe.js` (The universe, the last one), screens and things to play with in `course-ui.js`. Each chapter: something to play with first, then short paragraphs with real equations, worked examples, problems with folded answers, and a folded Go deeper. First-year college level, plain words.
- Never state an equation as a bare fact. Straight after it, say in plain words why it has that shape: the powers, the squares, the odd constants (`why()` in `course.js`). This stays in the main text, not folded.
- Equations are MathML, so they work offline and follow the text colour. Every number in a worked example has to come out when you do the sum.
- Pictures are the owner's own photo when there is one, else the sky survey, and always say which. A made-up picture says Simulated.
- Reading is never disturbed: a sync does not redraw an open chapter, and chapters don't swipe sideways.
- Star temperatures come from unfiltered originals only. The colour scale is set by catalogue stars in the same photo (slope 0.83 for the Dwarf Mini). Left out one at a time, 60 star measurements were typically 1.8% off (median), 90% within 10%. Photos with fewer than three known stars say so instead of guessing.
- Focal length is measured from catalogue stars more than 500 pixels apart. On 21 real originals it came out between 150.05 and 150.33 mm.
- The Sun is drawn white in Learn, because its yellow comes from the filter or our air. Its edge is where the light falls fastest; each pixel is compared with others equally far from the middle, and patches under 90% count as spots. Against NASA's full-size pictures, spots came out typically 6% too wide, nearly always within 25%. On real photos the Sun's distance was within 0.3%.
- The Sun's spin trusts neither the camera's level nor its clock's time zone: it tries every turn up to 90° each way. On 26 real NASA pairs at the Dwarf's scale it gave 24.6 to 25.9 days, and it refused all 33 mismatched pairs. Without two own photos one to seven days apart, the page says so and shows NASA's pair (`sun-a.jpg`, `sun-b.jpg`, `sun-pair.json`).
- Jupiter's mass comes from its moons in a raw photo. Jupiter's middle is taken from the outline of its glare. The moons are named by the fit to their real places, trying every whole hour the camera's clock could be off, and a moon is used only when at least 35% of its orbit's size shows. Lap times are the accepted ones and the page says so. On two real nights six measurements averaged 322 Earths (accepted 318). If the fit misses by more than 8″ it says so instead of guessing.
- A cluster's distance comes from sliding its stars onto a line made from five other clusters measured by Gaia. 60 stars from one real 90-second photo gave 567 light-years for the Beehive (accepted 605). With Gaia's own stars, the clusters outside the line came within 12%. NGC 7789 is left out: its list is mostly giants.
- Delta Cephei by eye: no answer before eight different nights, and a warning under 14. On made-up nights with 0.15 magnitude errors the right beat came out 98 times in 100 from 14 nights, 80 from 10, 38 from five. The estimates are kept with the reading progress (`learn.cep`).
- Hubble's star in Andromeda (about magnitude 19) can't be seen in hours of Dwarf data, so the page says so.
- The Sun's fading toward its edge is measured in red, green and blue from the original (`rim` in `measure.js`). On three real photos green agreed with the accepted curve to 0.6% of full brightness out to 80% of the way, and 2% at 97%. The heat at the middle (6,390 K) is the accepted one, not measured, and the page says so.
- Star weights use light = mass to the power 3.5, with Gaia's distance and dust. Giants, and stars that should already have died, are left out and counted.
- The inside of the Sun in the drawings follows the standard solar model, rounded. The carbon cycle uses the newer, slower rate.
- A dark cloud is weighed by star counts in two circles the owner can drag. No weight is given unless the dark one holds under half as many stars as the clear one, and it is always "at least". On one real photo the dark gulf of the North America Nebula gave 870 Suns or more; the Heart and Pacman photos show too little difference and give none.
- A nebula's age is its radius over a known speed: 10 km/s for gas round young stars, measured speeds for planetary nebulae. The page says how rough that is.
- Giant stars' widths come from colour, brightness and distance. With accepted heats the sums are within 1% to 18% of measured widths.
- The supernova hunt uses the same comparison as Supernova watch: 1.6 magnitudes more than expected and nothing bright in the survey. Made-up stars of magnitude 13 in big galaxies are found 7 to 9 times in 10, in small ones about 2 in 10. The page always says that a circle is most likely a false alarm.
- The Crab's growth uses two dated surveys. The older one's date (1994, give or take 2 years) was worked out from star drift.
- Sound plays only after a tap and stops when the page changes.
- Other worlds in your photos marks stars from `worlds.json` (about 1,540 planet stars to magnitude 13.5). Gold only if the photo really shows a star within 7 pixels of the place; grey if it is too faint. On one real Beehive photo it marks K2-100 and Pr0211.
- Galaxies uses real numbers from `galaxies.json`: 161 globular clusters with modern distances, and five measured rotation curves (SPARC). The balance of the clusters gives 23,600 light-years, not 26,700, and the page says why. The five curves are ones that the simple dark matter line fits.
- Look at it from above stretches the owner's own galaxy photo. M33 and M81 give the right tilt within a few degrees.
- The universe uses real numbers from `universe.json`: 1,309 exploding stars (Pantheon+), and galaxies with their redshifts for The oldest light in your photo. A gold ring needs light at least 1.1 times the noise above the sky around it. On the owner's photos every galaxy that shows passes, and every one that doesn't fails.
- All twelve journeys on the map are built, so no row is grey.
- The two planet projects use real measurements: 51 Pegasi from Lick and HAT-P-7 from Kepler. The answer stays folded until asked for.
- The Moon's distance comes from a circle fitted to its sunlit half only, with the pixel scale the stars gave (150.15 mm). On six real photos it was within 0.2% of the true distance.
- A drawing that exaggerates something says so.
- The Moon and Jupiter are drawn from their maps in natural colour, at their true size in the view.
- Exposure tips stay on Tonight.
- Learn drawings share one brush at the top of the interactives in `course-ui.js`: `disc` for stars (coloured by temperature, slowly boiling), `ball` and `planet` for worlds (the app's real maps, lit from where the star is), `bead` for particles, `spectrum` for colour strips, `space` for a quiet starfield, `pix` for clouds, wrecks and galaxies worked out pixel by pixel once and then kept. Use these, not flat circles.
- Any drawing that reads `clock()` keeps moving while it is on screen, and stops off screen or when the phone asks for less motion. Motion is slow and shows something true; it never replaces a control. Drawings not to scale still say so.
- A picture must not give away a project's answer (the star-ball map shows no Galaxy behind it).
- The owner's own photos stand in the chapters as worked examples (`shown.js`): one row per chapter to swipe through, never a stack to scroll past. The next photo peeks in from the right, dots under it show how many there are, all pictures in a row have one shape, and the text under the row follows the photo in view. Each has a title, the picture with gold rings, then for the chosen ring a close-up, the big line, what it is, what you see and "How we know". No hint text. One photo's own page (`#learn/in-<photo>`) lists everything it shows, with links to the chapters; it is opened from "What this photo shows" in the photo viewer and from the strip on the Learn cover.
- A ring is only drawn where something has put it: the stars in the picture matched to the catalogue, the Moon's own map, the Sun's edge or Jupiter's moons at that hour. It works from the copy on the device, so nothing is downloaded. The star match is only believed when the chance of luck is under 1 in 1,000; on 25 real photos it was within 3 pixels of the answer from the original, and 219 wrong pairings gave no false match. If it can't be sure, the chapter keeps its plain picture. A black-and-white photo doesn't get the marks that talk about colour.
- Learn progress (`prefs.learn`) is saved without touching the profile's own time stamp, and is merged on sync: chapters read add up, and the last chapter opened, the roof timings and the Delta Cephei estimates each carry their own stamp. Anything saved automatically should do the same. The newest profile replaces the other whole, so a stamp from mere reading once wiped gear changes made on another device.
- With a weak signal the app opens from the saved copy: `sw.js` gives the network three seconds, then answers at once for the next twenty. The app's own files are saved as one set when a version installs, so a file changed without a new version number never reaches a phone's saved copy.
- On a phone, only `main` scrolls in Learn, between the two bars. The page itself stays still, because on the iPhone both bars scrolled away with it.
