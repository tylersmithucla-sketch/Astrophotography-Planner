# Credits, data sources and notes

These used to be printed at the bottom of every page and in a few panes. They are kept here so the page stays clean. Keep them with the project, and restore them in the app (for example under Setup) if a licence ever needs visible attribution.

## Data and licences
- Positions of the Sun, Moon and planets: Astronomy Engine (MIT licence), `astronomy.browser.min.js`.
- Deep-sky positions are J2000 and good to about a third of a degree.
- Light-pollution zones: World Atlas 2025 by David Lorenz (`lp/` tiles; djlorenz.github.io/astronomy/lp). Bortle is an estimate from sky brightness.
- Comet orbits and brightness: COBS (cobs.si), via `comets.json`.
- Weather forecasts and place search: Open-Meteo. Place names: BigDataCloud, when the page can reach them.
- Sky view stars (`sky-stars.bin`): Hipparcos catalogue (ESA) to magnitude 8, from d3-celestial, copyright (c) 2015 Olaf Frohn, BSD-3-Clause (`licenses/d3-celestial.txt`).
- Reference stars for session reports (`phot-stars.bin`): 176,460 Sun-like stars of magnitude 9 to 10.2, positions and brightness from Gaia (ESA/Gaia/DPAC) and Hipparcos (ESA), taken from Stellarium's star catalogue `stars_3_0v0_10.cat` (stellarium.org).
- Sky view Milky Way (`sky-mw.jpg`): made from the Gaia DR3 colour flux map, ESA/Gaia/DPAC, served by CDS.
- Target pictures: DSS2 colour (STScI, AAO/ROE, UKSTU), SDSS DR9 and Pan-STARRS1, through the CDS hips2fits service (alasky.cds.unistra.fr).
- Planet globes (`planets/`, `globe.js`): Earth, Blue Marble with real clouds (NASA Earth Observatory / Visible Earth), from the example pictures of three-globe, copyright (c) Vasco Asturiano, MIT; Moon, LROC WAC (NASA/GSFC/Arizona State University); Mercury, MESSENGER MDIS (NASA/JHUAPL/Carnegie Institution); Mars, Viking MDIM 2.1 (NASA/USGS); Jupiter, Cassini PIA07782 (NASA/JPL/Space Science Institute); Neptune, Voyager 2 (NASA/JPL). Maps served by CDS, then toned to natural colour. Venus, Saturn and Uranus were drawn for Thule from their known colours and ring sizes, not photographed.
- Names, positions and sizes of Moon features (`moon.js`): IAU Gazetteer of Planetary Nomenclature (USGS, planetarynames.wr.usgs.gov), taken from Stellarium's `nomenclature.dat`. The one-line facts were written for Thule.
- Eyepiece view stars (`eye-stars.bin`): 80,627 stars to magnitude 13.75 around the app's targets, positions, brightness and colour from Gaia (ESA/Gaia/DPAC) and Hipparcos (ESA), taken from Stellarium's star catalogues (stellarium.org).
- Eyepiece view glows (`eye-glow.webp`): surface brightness of 143 targets, measured from DSS2 blue plates (STScI, AAO/ROE, UKSTU) with bright centres from SDSS DR9 and Pan-STARRS1, through the CDS hips2fits service.
- What the eye can see (`eye.js`): faintest star from Crumey 2014 (MNRAS 442, 2600); moonlit sky from Krisciunas and Schaefer 1991 (PASP 103, 1033); globular cluster sizes from the Harris catalogue. The limits for faint glows are Thule's own fit, checked against observers' reports from city skies.
- Stars that change brightness (`vary.json`, `vary.js`): types, ranges, periods and dates from the General Catalogue of Variable Stars 5.1 (Samus et al., Sternberg Astronomical Institute), as supplied with Stellarium. Comparison stars, their V magnitudes and the chart numbers: AAVSO Variable Star Plotter (aavso.org). The drawings and the words were made for Thule.
- How star brightness is measured (`measure.js`): checked against 11 variable stars in a published Dwarf mini night on NGC 869 by AAVSO observer KTFA, CC BY 4.0 (github.com/tepliyk/dwarf-mini-aavso). That data is not included in the app.
- Star types, temperatures, ages and wind speeds in `learn.js`: checked in December 2026 against published papers and pages from NASA, ESA, NOIRLab and Wikipedia. The words were written for Thule.
- Star colours for Learn (`colour-stars.bin`): 103,314 stars from the Hipparcos catalogue (ESA), taken from [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn, BSD 3-Clause.
- Star clusters for Learn (`clusters.json`): members, distances, dust and ages from Cantat-Gaudin et al. 2020 (A&A 640, A1), measured by Gaia (ESA/Gaia/DPAC).
- The two example pictures of the Sun in Learn (`sun-a.jpg`, `sun-b.jpg`): continuum images from 5 and 8 July 2014, courtesy of NASA/SDO and the HMI science team, made smaller and slightly blurred. Accepted spin of sunspots: Howard, Gilman & Gilman 1984.
- Pulsing stars: the rule linking beat and brightness, and Delta Cephei's distance, from Benedict et al. 2007 (AJ 133, 1810).
- Inside the Sun: standard solar model of Bahcall, Serenelli & Basu 2005 (ApJ 621, L85), rounded. Brightness from the Sun's middle to its edge: Cox (ed.) 2000, Allen's Astrophysical Quantities.
- The Sun's future: Schröder & Smith 2008 (MNRAS 386, 155), smoothed between their points. How many stars of each mass: Kroupa 2001 (MNRAS 322, 231).
- The first gravitational-wave signal (GW150914): data from the Gravitational Wave Open Science Center, gwosc.org, a service of LIGO, Virgo and KAGRA (CC BY 4.0), whitened, filtered and added for this app.
- Survey pictures in How stars end: Pan-STARRS1, Zwicky Transient Facility and the Digitized Sky Survey, served by CDS, Strasbourg.
- Burning stages of a heavy star: Woosley, Heger & Weaver 2002 (Rev. Mod. Phys. 74, 1015).
- Planets of other stars (`worlds.json`): [Open Exoplanet Catalogue](https://github.com/OpenExoplanetCatalogue/open_exoplanet_catalogue) (MIT licence, Hanno Rein and contributors), December 2026, shortened; estimated masses and sizes, and anything over 13 Jupiters, left out.
- 51 Pegasi speeds: Lick Observatory, Butler et al. 2006 (ApJ 646, 505). HAT-P-7 light: NASA Kepler, quarter 2, from the Mikulski Archive for Space Telescopes.
- Water zone: Kopparapu et al. 2013 (ApJ 765, 131), rounded.
- Exploding stars (`universe.json`): Pantheon+, Scolnic et al. 2022 (ApJ 938, 113) and Brout et al. 2022 (ApJ 938, 110).
- Galaxies with redshifts (`universe.json`): [OpenNGC](https://github.com/mattiaverga/OpenNGC) by Mattia Verga (CC BY-SA 4.0), shortened. The galaxy list in that file is shared under the same licence.
- Age, make-up and temperature of the universe: Planck 2018 results VI (A&A 641, A6).
- Rotation curves of galaxies (`galaxies.json`): SPARC, Lelli, McGaugh & Schombert 2016 (AJ 152, 157).
- Places and distances of globular clusters (`galaxies.json`): Baumgardt & Vasiliev 2021 (MNRAS 505, 5957), by way of [galpy](https://github.com/jobovy/galpy) (BSD licence, Jo Bovy).
- Stars around the centre of the Milky Way: Gillessen et al. 2017 (ApJ 837, 30). Its dark halo: McMillan 2017 (MNRAS 465, 76), rounded.
- Colour to temperature: Ballesteros 2012 (EPL 97, 34008). The words, drawings and problems in the `course` files were written for Thule. Sun, Moon and planet positions: Astronomy Engine (Don Cross, MIT).
- Discovery credits, life stories and later findings in `deep.js`: checked in December 2026 against each target's Wikipedia page (CC BY-SA 4.0), with some discovery dates from [Deep⋆Sky Corner](https://www.deepskycorner.ch). The wording is our own.
- Sky photos behind "What your camera catches": DSS2 colour, CDS Strasbourg hips2fits.
- Print and framing: Prodigi (see `worker/`).
- Places and dates of the objects marked on the owner's photos in Learn (`shown.js`): OpenNGC (CC BY-SA 4.0) and Wikipedia (CC BY-SA 4.0), in our own words.

## Notes that used to appear on screen
- Times are shown in the site's time zone, set in Setup.
- Exposure and integration figures are starting points, not rules.
- Tonight picks are scored on hours above the minimum altitude in darkness, moon, clouds, sky brightness and fit with the rig (visual mode: aperture, Bortle, eyepiece fit). In a trip view they are scored for the dark site, not home.
- Planets look sharpest when they are highest and the air is steady (the sky card now shows the air-steadiness caption).
- Targets: peak altitude is the highest the object ever gets from the saved location.
- Trips: new-moon weekends when a drive to a dark site (about Bortle 2) pays off most; under each, the targets that gain most compared with home.
- Dark sites: drive times are straight-line estimates. A light-pollution map link: lightpollutionmap.info.
- Backup files and GitHub sync are in Setup.
