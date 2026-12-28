# Open DC

**[Play it in your browser](https://gregmiller00.github.io/open-dc/)** (best on a laptop; the first view loads about 80 MB)

Open DC is a 3D model of downtown Washington, D.C. that you can walk around in, in a web browser. It is built from public data: the city's own maps and laser survey, OpenStreetMap and published timetables. It is a set of plain files. There is no account and no game server, and it asks no other site for anything while you play.

This is a start. The hope is a model of DC built by the people who know it, one block at a time. If you see something wrong or missing on a street you know, [come help build it](#add-or-fix-something).

![The west front of the Capitol in Open DC](docs/media/capitol.jpg)

It was built with AI coding agents, directed by a person. They wrote the code, the building models and most of this documentation. Expect mistakes, and please report the ones you find.

## What you can do

- Walk, cycle, drive, or fly a camera drone over the area from Rosslyn and Georgetown to Union Market, and from U Street to the Wharf and the Navy Yard (about 7.4 by 5.4 km).
- Go down into Metro stations and ride the trains. Ride the buses. Both run on a clock and follow WMATA's published schedules.
- Take a bike from a Capital Bikeshare dock and return it at another.
- Search for a place, an address or a street corner, and go there.
- Follow walks between monuments and museums and collect a passport stamp at each stop.
- Change the time of day, season and weather, take photos, and copy a link to the exact spot where you stand.

## Controls

| Key | Action |
|---|---|
| W A S D | Move |
| Mouse | Look around |
| Shift | Run, go faster |
| Space | Jump |
| E | Use: board, ride, enter, take a bike |
| B, C, F | Bike, car, drone |
| V | First person |
| G | Speed 1x, 2x, 4x |
| N | Fast forward on Metro and buses |
| M | Map and search |
| T | Time and weather |
| K | Passport |
| P | Photo |
| R | Get unstuck |

Touch screens and game controllers have their own controls. If it runs slowly, choose a lower graphics level in Settings.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer and a recent browser with WebGL 2.

```sh
npm install
npm start
```

Then open <http://127.0.0.1:8080>. The page rebuilds itself from `src/` each time you reload.

### Make a static copy

```sh
npm run build
```

This writes `dist/`: the page, one script and the data, about 400 MB in some 4,300 files. Put the folder on any web host. All paths are relative, so it also works in a subfolder. To try it: `python3 -m http.server 8000 -d dist`. The browser loads only the parts near you: in one test on the Mall the first view took about 80 MB.

`.github/workflows/pages.yml` puts the same folder on GitHub Pages. It runs only when someone starts it by hand.

### Make a Mac app

```sh
npm run mac
```

This writes `release/Open DC-darwin-<chip>/Open DC.app`, about 670 MB, for the chip of the computer you run it on. Drag it to Applications. All the data is inside, so it works offline. It needs macOS 13 or newer to run and Node.js 22.12 or newer to build. To choose the chip: `node tools/mac.mjs arm64` (Apple) or `x64` (Intel). It also builds on Linux if [`rcodesign`](https://crates.io/crates/apple-codesign) is installed.

The app is [Electron](https://www.electronjs.org) around the static copy, so it runs at about the speed of Chrome. Photos go to Downloads. "Copy a link to this spot" gives a link to the public web copy, and File > Go to Copied Link opens such a link in the app. It is not signed by a registered Apple developer, so macOS warns before opening a copy that was downloaded.

## What is real and what is not

**From public data**

- Streets, sidewalks, curbs, bridges, water and terrain: the city's survey maps and 2024 laser survey.
- Building footprints and heights: city footprints from 2023, checked against the 2024 laser survey and the city's 3D roof data. The laser survey is blanked out around the White House and the Capitol, so other sources were used there.
- Street trees, lamps, signals, street signs, bike lanes, bus stops: city inventories, with some corrections from OpenStreetMap and aerial photos.
- Metro and bus times: WMATA's schedules, read in late December 2026. They will go out of date. There are no live positions or delays.
- Shop names: OpenStreetMap, Overture Maps and city licence records. We searched for 40 shops picked at random: 1 was wrong and 6 were doubtful. Nobody walked the streets to check. Shops close and move.

**Approximate or made up**

- Most ordinary building fronts. A set of rules draws them from age, use, height and wall material. 1,095 have a written description in `facades/`, some of them from general knowledge rather than a photo.
- Rooms behind windows, shop displays and most interiors.
- Every person, car and boat, and what they do.
- Landmarks are modelled one by one from footprints, heights and photographs. Their proportions should be close. Sculpture, lettering and small details are simplified. Station interiors are simplified as well.
- Bike dock positions are read from an aerial photo where it was clear, and placed by rule elsewhere.
- Some of the city changed between the dates of the sources, and construction sites are often missing.

**Do not use it** for navigation, for engineering, planning or legal decisions, for security or accessibility planning, or in an emergency.

**Not affiliated** with, endorsed by or checked by WMATA, Capital Bikeshare, the DC government, the federal government, or any business, museum or institution shown. Names and marks belong to their owners and appear only because they are part of the street.

## What is in it

Counted from the data files on 27 December 2026:

| | |
|---|---|
| Buildings | 35,246 |
| Landmarks and other sites modelled one by one | 185 |
| Trees | 90,960 |
| Shop signs with a real name | 2,797 |
| Metro stations | 25 |
| Bus routes / stops | 41 / 631 |
| Bike share stations | 232 |
| Addresses you can search | 32,971 |

## How the city is made

Python scripts in `pipeline/` turn the downloaded data into small binary tiles, 256 m on a side, in `public/data/`. Node scripts turn the landmark models in `landmarks/` into meshes. The browser code in `src/` loads the tiles around you and draws them with [three.js](https://threejs.org). Brick, stone, grass and other surfaces are generated by code, not photographed. Sound is synthesised in the browser.

| Folder | What is in it |
|---|---|
| `src/` | the browser program |
| `public/` | the finished data it loads |
| `landmarks/` | one file for each modelled building or place |
| `facades/` | descriptions of ordinary building fronts |
| `pipeline/` | scripts that make the data |
| `tools/` | server, static build, landmark baking, screenshots |
| `docs/` | how the parts work. Start with [ARCHITECTURE.md](docs/ARCHITECTURE.md) |

### Rebuild the data

You do not need this to run Open DC or to change a building front. The finished data is in the repository; the source data (about 5 GB) is not.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cd pipeline
../.venv/bin/python fetch_vec.py       # city map layers
../.venv/bin/python roof3d.py          # unpack the detailed roofs
../.venv/bin/python fetch_ras.py       # laser survey and aerial photo
../.venv/bin/python fetch_osm.py       # OpenStreetMap
../.venv/bin/python fetch_cama.py      # building age and wall material
../.venv/bin/python stores_fetch.py    # shops
```

Then run the builders. Each script says at the top what it reads, what it writes and what must run first. The main order is `terrain`, `buildings`, `ground_prep`, `ground_land`, `ground_pave`, `ground`, `ground_far`, `roads`, `stores`, `facades`, `trees`, `props`, `signs`, `metro`, `buses`, `places`, `minimap`.

There is no single command for a full rebuild from nothing, and nobody has tested one on a clean computer. A few inputs were collected separately, among them the WMATA schedules, the bike share station list and the sidewalk materials. Rebuilding one part at a time is what works today.

## Add or fix something

**An ordinary building.** Find its id in the city footprints, describe its front in a file in `facades/`, and run `facades.py`. The fields are in [docs/FACADES.md](docs/FACADES.md).

**A shop.** Best fixed at the source: correct it in [OpenStreetMap](https://www.openstreetmap.org), and it comes in with the next rebuild. To set it by hand, add a `shops` entry for the building in `facades/`; that always wins. See [docs/STORES.md](docs/STORES.md).

**A landmark.** Write `landmarks/<name>.mjs` with the modelling kit, then run `node tools/bake.mjs <name>`. See it alone at `http://127.0.0.1:8080/?studio=<name>`. The guide is [docs/LANDMARKS.md](docs/LANDMARKS.md).

**Something else.** Open an issue with the place, what is wrong and how you know. A copied link to the spot helps. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licences

The code is under the [MIT licence](LICENSE). The data is not: it keeps the terms of its sources, and files built with OpenStreetMap data are under the ODbL. Read [DATA_LICENSES.md](DATA_LICENSES.md) before you reuse anything in `public/data`. Credits are in [docs/CREDITS.md](docs/CREDITS.md).

© OpenStreetMap contributors. Contains data from DC Open Data (CC BY 4.0), changed.

## Thanks

To Burhan Azeem and the contributors to [Open Cambridge](https://github.com/burhanazeem/open-cambridge) (MIT). Their walkable Cambridge, Massachusetts, inspired this project and its approach, including the idea of drawing rooms behind the windows. To the volunteers who map Washington in OpenStreetMap, and to the DC government for publishing its maps openly.
