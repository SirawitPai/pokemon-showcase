# Pokémon Showcase

A fan-made Pokémon guide and team builder that runs in the browser. Browse every Pokémon, look up items, Poké Balls and regions, then pick a team of six and line them up for a group photo on an animated stage.

Pokémon, item and location data loads live from [PokéAPI](https://pokeapi.co/). The stage scenes, the world map and the music were made for this project.

<!-- To show a screenshot here, save one as docs/screenshot.png and remove the comment marks around the next line.
![Pokémon Showcase collection page](docs/screenshot.png)
-->

## What you can do

### Collection

Every Pokémon from Generation I onward. Search by name or Pokédex number (for example `Pikachu` or `#0025`) and filter by type, generation and category (standard, Legendary or Mythical). Open a Pokémon to see its official artwork, types, height, weight, abilities, base stats and evolution line. Add it to your team from its card or from the details panel.

### Items

Every item in PokéAPI, sorted into 11 groups: held items, medicine, berries, battle items, evolution items, training items, Mega/Z/Dynamax items, Poké Balls, key items, treasures, and TMs and HMs. Each item shows what it does, its in-game description, its price, how it can be used, and which wild Pokémon might be holding it.

### Poké Balls

47 balls on one page:

- the 29 balls from the main-series games
- the 9 Hisuian balls from Pokémon Legends: Arceus
- 5 balls seen only in the anime and movies, such as the GS Ball and the Dark Ball
- 4 balls from side games, such as the Snag Ball from Colosseum

Each ball lists its catch modifier, when it works best and where it comes from. The "Which ball should I throw?" finder suggests balls for 17 situations, such as a sleeping target, a battle at night or in a cave, or a very fast Pokémon.

### Regions

A dotted world map marks the real-world place that inspired each region, with a closer map of Japan for the regions set there. Each region page lists its games, professor and starter Pokémon, plus a searchable list of every location in PokéAPI. The page covers Kanto to Paldea, plus Hisui, Kitakami, Orre and the region from Pokémon Winds & Waves. A region's scene can be sent straight to your team stage.

### My Team

Build a team of up to six, give it a name and change the order. Choose one of 13 stage backgrounds: four classic sets (Forest, Beach, Cave and Arena) and one for each main region. Press **Present Team** to watch your Pokémon walk on and pose for the group photo. Your team is saved in the browser and is still there when you come back.

### Music

Two relaxed lo-fi chiptune tracks written for this site, "Cozy Route" and "Lakeside Evening", play one after the other and keep going as you move between pages. Soft sound effects play when a Pokémon joins or leaves the team. Browsers block sound until you interact with the page, so the music starts after your first click or key press. The button in the header pauses it.

## Built with

- [React 19](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- [Vite 6](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Motion for React](https://motion.dev/) for animation
- [lucide-react](https://lucide.dev/) for icons
- The Web Audio API for the music and sound effects, so there are no audio files to download
- [PokéAPI](https://pokeapi.co/) for data and the [PokéAPI sprites](https://github.com/PokeAPI/sprites) repository for images

## Getting started

You need [Node.js](https://nodejs.org/) 18 or newer.

```bash
npm install
npm run dev
```

Then open <http://localhost:5173/>.

| Command             | What it does                                 |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Starts the development server                |
| `npm run build`     | Builds a production version into `dist/`     |
| `npm run preview`   | Serves the production build locally          |
| `npm run typecheck` | Checks the TypeScript types without building |

### Step by step on macOS with VS Code

1. Install [Visual Studio Code](https://code.visualstudio.com/) and Node.js 18 or newer (22 LTS or 24 LTS recommended). You can get Node from [nodejs.org](https://nodejs.org/) or with Homebrew: `brew install node`. Check the version in Terminal with `node -v`.
2. Clone or unzip the project somewhere easy to find, such as your Desktop.
3. In VS Code, choose **File → Open Folder…** and select the `pokemon-showcase` folder.
4. Open the built-in terminal with **Terminal → New Terminal** (or <kbd>Ctrl</kbd> + <kbd>`</kbd>).
5. Run `npm install`, then `npm run dev`.
6. Hold <kbd>⌘</kbd> and click the `http://localhost:5173/` link in the terminal, or paste it into your browser.

Press <kbd>Ctrl</kbd> + <kbd>C</kbd> in the terminal to stop the server. VS Code will offer the recommended **Tailwind CSS IntelliSense** extension for class name completion; it is optional.

## How it works

- **Fast search across every Pokémon.** On the first visit the app builds a small index (name, Pokédex number, types, generation and category) from about 28 PokéAPI list requests and keeps it in `localStorage` for 14 days. Full details are downloaded only when you open a Pokémon, item or region, and every response is cached.
- **Legendary and Mythical flags** start from a built-in list and correct themselves from PokéAPI species data whenever the two disagree.
- **Hash routes** (`#/`, `#/items`, `#/balls`, `#/regions`, `#/team`) mean any page can be refreshed or shared as a link on a static host, with no server rewrites.
- **Accessibility.** Everything works with a keyboard, and panels and dialogs keep focus inside them while open. If "Reduce motion" is on in your system settings, the stage shows the finished team at once and other movement is toned down.

## Project structure

```
src/
  App.tsx                 page shell, routing and the details panel
  components/
    Header.tsx            navigation and the music button
    Hero.tsx              collection page hero
    Collection.tsx        search, filters and the Pokémon grid
    DetailPanel.tsx       Pokémon details: stats, abilities, evolutions
    TeamTray.tsx          team list on desktop
    MobileTeamBar.tsx     team bar on phones
    items/                item guide and item panel
    balls/                Poké Ball guide and ball finder
    regions/              dotted map, region cards and region panel
    showcase/             team stage, entrance animation and 13 backgrounds
  lib/                    PokéAPI client, search index, filters, and the
                          item, Poké Ball and region data
  state/                  team, search index, toasts, audio and animation providers
  audio/                  the two songs and the Web Audio sequencer
```

## Using your own music

Official Pokémon music is copyrighted, so it is not included. To play a track you have the rights to use, save it as `public/music/theme.mp3` and restart `npm run dev`. The site finds the file and loops it on every page instead of the built-in tracks.

## Troubleshooting

- **`command not found: npm`**: Node.js isn't installed, or the terminal was opened before you installed it. Install Node, then open a new terminal.
- **Port 5173 is busy**: Vite picks the next free port. Use the link it prints.
- **Start over with an empty team**: in the browser's developer tools, clear `localStorage` for the site.

## Sources and credits

- Pokémon, item and location data: [PokéAPI](https://pokeapi.co/). Artwork and sprites: [PokéAPI/sprites](https://github.com/PokeAPI/sprites).
- Facts that PokéAPI doesn't have (catch modifiers, anime appearances, real-world inspirations) were collected from [Bulbapedia](https://bulbapedia.bulbagarden.net/) and official announcements and rewritten in our own words. Each page links its sources.
- The stage backgrounds, the world map and the music are original work for this project. They are inspired by the regions, not copied from the games.

## Disclaimer

This is an unofficial, non-commercial fan project. It is not affiliated with or endorsed by Nintendo, Creatures Inc., GAME FREAK inc. or The Pokémon Company. Pokémon and Pokémon character names are trademarks of Nintendo, Creatures Inc. and GAME FREAK inc.
