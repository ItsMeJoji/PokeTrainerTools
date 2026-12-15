import { getPokemonListUpToGeneration, P } from '../utils/pokemon-data.js';
import { getSearchableDropdownHtml, setupSearchableDropdown } from '../utils/ui-utils.js';

const localSpriteModules = import.meta.glob('../assets/images/shiny-bingo/Pokemon/{XY,SM,SS,SV}/*.png', { eager: true, import: 'default' });
const localSpriteMap = Object.fromEntries(
  Object.entries(localSpriteModules).map(([path, url]) => {
    const parts = path.split('/');
    const folder = parts[parts.length - 2];
    const file = parts[parts.length - 1].replace('.png', '');
    return [`${folder}-${file}`, url];
  })
);

const localIconModules = import.meta.glob('../assets/images/shiny-bingo/Icons/*.png', { eager: true, import: 'default' });
const localIconMap = Object.fromEntries(
  Object.entries(localIconModules).map(([path, url]) => [
    path.split('/').pop().replace('.png', ''),
    url
  ])
);

const GAME_OPTIONS = [
  { id: 'all', label: 'All Game Eras', min: 1, max: 1025 },
  { id: 'gsc', label: 'Gold / Silver / Crystal', min: 1, max: 251, spriteSource: 'api', spriteVariants: ['gold', 'silver', 'crystal'], badge: 'GSC', icon: 'GSC', color: 'from-amber-400 to-yellow-600' },
  { id: 'rse', label: 'Ruby / Sapphire / Emerald', min: 1, max: 386, spriteSource: 'api', spriteVariants: ['ruby', 'sapphire', 'emerald'], badge: 'RSE', icon: 'RSE', color: 'from-emerald-500 to-teal-600' },
  { id: 'frlg', label: 'FireRed / LeafGreen', min: 1, max: 386, spriteSource: 'api', spriteVariants: ['firered', 'leafgreen'], badge: 'FRLG', icon: 'FRLG', color: 'from-red-500 to-orange-500' },
  { id: 'dppt', label: 'Diamond / Pearl / Platinum', min: 1, max: 493, spriteSource: 'api', spriteVariants: ['diamond', 'pearl', 'platinum'], badge: 'DPPT', icon: 'DPPT_HGSS', color: 'from-sky-500 to-indigo-600' },
  { id: 'hgss', label: 'HeartGold / SoulSilver', min: 1, max: 493, spriteSource: 'api', spriteVariants: ['heartgold', 'soulsilver'], badge: 'HGSS', icon: 'DPPT_HGSS', color: 'from-yellow-500 to-slate-500' },
  { id: 'bw', label: 'Black / White / B2 / W2', min: 1, max: 649, spriteSource: 'api', spriteVariants: ['black', 'white'], badge: 'BW', icon: 'BW', color: 'from-slate-700 to-slate-900' },
  { id: 'xy', label: 'X / Y', min: 1, max: 721, spriteSource: 'local', localFolder: 'XY', badge: 'XY', icon: 'XY', color: 'from-pink-500 to-fuchsia-600' },
  { id: 'oras', label: 'Omega Ruby / Alpha Sapphire', min: 1, max: 721, spriteSource: 'local', localFolder: 'XY', badge: 'ORAS', icon: 'ORAS', color: 'from-rose-500 to-sky-500' },
  { id: 'sm', label: 'Sun / Moon', min: 1, max: 809, spriteSource: 'local', localFolder: 'SM', badge: 'SM', icon: 'SM', color: 'from-orange-500 to-amber-500' },
  { id: 'usum', label: 'Ultra Sun / Ultra Moon', min: 1, max: 809, spriteSource: 'local', localFolder: 'SM', badge: 'USUM', icon: 'USUM', color: 'from-orange-600 to-purple-600' },
  { id: 'ss', label: 'Sword / Shield', min: 1, max: 905, spriteSource: 'local', localFolder: 'SS', badge: 'SS', icon: 'SS', color: 'from-cyan-500 to-blue-600' },
  { id: 'bdsp', label: 'Brilliant Diamond / Shining Pearl', min: 1, max: 493, spriteSource: 'local', localFolder: 'SS', badge: 'BDSP', icon: 'BDSP', color: 'from-blue-500 to-pink-500' },
  { id: 'lgpe', label: "Let's Go Pikachu / Eevee", min: 1, max: 809, spriteSource: 'local', localFolder: 'SS', badge: 'LGPE', icon: 'LGPE', color: 'from-yellow-400 to-amber-600' },
  { id: 'pla', label: 'Legends: Arceus', min: 1, max: 905, spriteSource: 'local', localFolder: 'SS', badge: 'PLA', icon: 'PLA', color: 'from-slate-500 to-cyan-600', pokedexes: ['hisui'] },
  { id: 'sv', label: 'Scarlet / Violet', min: 1, max: 905, spriteSource: 'local', localFolder: 'SV', badge: 'SV', icon: 'SV', color: 'from-red-500 to-violet-600', pokedexes: ['paldea'] },
  { id: 'plza', label: 'Legends Z-A', min: 1, max: 1025, spriteSource: 'local', localFolder: 'SV', badge: 'PLZA', icon: 'PLZA', color: 'from-emerald-500 to-lime-500', pokedexes: ['lumiose-city', 'hyperspace'] }
];

const SPRITE_PATHS = {
  gold: ['generation-ii', 'gold'],
  silver: ['generation-ii', 'silver'],
  crystal: ['generation-ii', 'crystal'],
  ruby: ['generation-iii', 'ruby-sapphire'],
  sapphire: ['generation-iii', 'ruby-sapphire'],
  emerald: ['generation-iii', 'emerald'],
  firered: ['generation-iii', 'firered-leafgreen'],
  leafgreen: ['generation-iii', 'firered-leafgreen'],
  diamond: ['generation-iv', 'diamond-pearl'],
  pearl: ['generation-iv', 'diamond-pearl'],
  platinum: ['generation-iv', 'platinum'],
  heartgold: ['generation-iv', 'heartgold-soulsilver'],
  soulsilver: ['generation-iv', 'heartgold-soulsilver'],
  black: ['generation-v', 'black-white'],
  white: ['generation-v', 'black-white']
};

const gamePokemonAvailabilityCache = new Map();

async function loadGamePokemonAvailability(gameId) {
  if (gamePokemonAvailabilityCache.has(gameId)) {
    return gamePokemonAvailabilityCache.get(gameId);
  }

  const game = getSelectedGame(gameId);
  const pokedexes = game?.pokedexes;
  if (!pokedexes?.length) {
    const emptySet = new Set();
    gamePokemonAvailabilityCache.set(gameId, emptySet);
    return emptySet;
  }

  const idSet = new Set();
  await Promise.all(pokedexes.map(async (pokedexName) => {
    try {
      const pokedexData = await P.getPokedexByName(pokedexName);
      pokedexData.pokemon_entries.forEach((entry) => {
        const pokemonId = parseInt(entry.pokemon_species.url.split('/').filter(Boolean).pop(), 10);
        if (!Number.isNaN(pokemonId)) {
          idSet.add(pokemonId);
        }
      });
    } catch (error) {
      console.warn(`Failed to load ${pokedexName} pokedex for ${gameId}:`, error);
    }
  }));

  gamePokemonAvailabilityCache.set(gameId, idSet);
  return idSet;
}

function getGamePokemonAvailability(gameId) {
  return gamePokemonAvailabilityCache.get(gameId) || null;
}

const pokemonDetailsCache = new Map();
const exportImageDataUrlCache = new Map();
const transparentSpriteCache = new Map();

function getBingoHeaderLetterDataUrl(letter) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="224" height="180" viewBox="0 0 224 180">
      <rect width="224" height="180" fill="none" />
      <text
        x="50%"
        y="50%"
        text-anchor="middle"
        dominant-baseline="central"
        fill="#ffffff"
        font-family="Leelawadee UI, Arial, sans-serif"
        font-size="92"
        font-weight="900"
      >${letter}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function sampleUnique(items, count) {
  const pool = [...items];
  const picked = [];

  while (pool.length > 0 && picked.length < count) {
    const index = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(index, 1)[0]);
  }

  return picked;
}

function getSelectedGame(gameId) {
  return GAME_OPTIONS.find(option => option.id === gameId) || GAME_OPTIONS[0];
}

function gameSupportsPokemon(game, pokemonId) {
  if (!game || game.id === 'all') {
    return true;
  }

  if (game.id === 'lgpe') {
    return (pokemonId >= 1 && pokemonId <= 151) || pokemonId === 808 || pokemonId === 809;
  }

  if (['pla', 'sv', 'plza'].includes(game.id)) {
    const availabilitySet = getGamePokemonAvailability(game.id);
    if (availabilitySet && availabilitySet.size > 0) {
      return availabilitySet.has(pokemonId);
    }
  }

  return pokemonId >= game.min && pokemonId <= game.max;
}

function getFilteredPokemon(allPokemon, gameFilter) {
  const gameIds = Array.isArray(gameFilter) ? gameFilter : [gameFilter];
  if (gameIds.length === 0 || gameIds.includes('all')) {
    return allPokemon;
  }

  const selectedGames = gameIds.map(id => getSelectedGame(id)).filter(Boolean);
  return allPokemon.filter(pokemon => selectedGames.some(game => gameSupportsPokemon(game, pokemon.id)));
}

function getRandomGameVariant(gameFilter, pokemonId) {
  const gameIds = Array.isArray(gameFilter) ? gameFilter : [gameFilter];
  const candidatePool = (gameIds.length === 0 || gameIds.includes('all'))
    ? GAME_OPTIONS.filter(option => option.id !== 'all')
    : GAME_OPTIONS.filter(option => option.id !== 'all' && gameIds.includes(option.id));

  const weightedGames = candidatePool.filter(option => gameSupportsPokemon(option, pokemonId));
  if (weightedGames.length === 0) {
    const fallbackGame = candidatePool[0] || getSelectedGame('sv');
    const variant = fallbackGame.spriteVariants
      ? fallbackGame.spriteVariants[Math.floor(Math.random() * fallbackGame.spriteVariants.length)]
      : null;
    return { gameId: fallbackGame.id, variant };
  }

  const randomGame = weightedGames[Math.floor(Math.random() * weightedGames.length)];
  const variant = randomGame.spriteVariants
    ? randomGame.spriteVariants[Math.floor(Math.random() * randomGame.spriteVariants.length)]
    : null;
  return { gameId: randomGame.id, variant };
}

async function getPokemonDetails(pokemonName) {
  if (pokemonDetailsCache.has(pokemonName)) {
    return pokemonDetailsCache.get(pokemonName);
  }

  const details = await P.getPokemonByName(pokemonName);
  pokemonDetailsCache.set(pokemonName, details);
  return details;
}

function getApiSpriteUrl(details, variant) {
  const spritePath = SPRITE_PATHS[variant];
  if (!spritePath) {
    return null;
  }

  const [generation, version] = spritePath;
  return details.sprites?.versions?.[generation]?.[version]?.front_shiny || details.sprites?.front_shiny || null;
}

function variantNeedsWhiteBgRemoval(variant) {
  return ['gold', 'silver', 'crystal'].includes(variant);
}

async function removeWhiteBackgroundFromSprite(imageUrl) {
  if (!imageUrl) {
    return null;
  }

  if (imageUrl.startsWith('data:')) {
    return imageUrl;
  }

  if (transparentSpriteCache.has(imageUrl)) {
    return transparentSpriteCache.get(imageUrl);
  }

  try {
    const response = await fetch(imageUrl, { mode: 'cors' });
    if (!response.ok) {
      throw new Error(`Image request failed: ${response.status}`);
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    const processedDataUrl = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;

          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0);

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const { data } = imageData;
          const width = canvas.width;
          const height = canvas.height;
          const visited = new Uint8Array(width * height);
          const queue = [];

          const isNearWhite = (offset) => {
            const r = data[offset];
            const g = data[offset + 1];
            const b = data[offset + 2];
            const a = data[offset + 3];
            return a > 0 && r >= 245 && g >= 245 && b >= 245;
          };

          const enqueueIfBackground = (x, y) => {
            if (x < 0 || y < 0 || x >= width || y >= height) {
              return;
            }

            const index = y * width + x;
            if (visited[index]) {
              return;
            }
            visited[index] = 1;

            const offset = index * 4;
            if (isNearWhite(offset)) {
              queue.push(index);
            }
          };

          for (let x = 0; x < width; x += 1) {
            enqueueIfBackground(x, 0);
            enqueueIfBackground(x, height - 1);
          }

          for (let y = 0; y < height; y += 1) {
            enqueueIfBackground(0, y);
            enqueueIfBackground(width - 1, y);
          }

          while (queue.length > 0) {
            const index = queue.shift();
            const offset = index * 4;
            data[offset + 3] = 0;

            const x = index % width;
            const y = Math.floor(index / width);
            enqueueIfBackground(x - 1, y);
            enqueueIfBackground(x + 1, y);
            enqueueIfBackground(x, y - 1);
            enqueueIfBackground(x, y + 1);
          }

          ctx.putImageData(imageData, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch (error) {
          reject(error);
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      };
      img.onerror = (error) => {
        URL.revokeObjectURL(objectUrl);
        reject(error);
      };
      img.src = objectUrl;
    });

    transparentSpriteCache.set(imageUrl, processedDataUrl);
    return processedDataUrl;
  } catch (error) {
    console.warn('Failed to remove white background from sprite:', imageUrl, error);
    return imageUrl;
  }
}

async function buildBoardCell(pokemon, forcedGameId = null) {
  const gameSelection = getRandomGameVariant(forcedGameId || 'all', pokemon.id);
  const game = getSelectedGame(gameSelection.gameId);
  let sprite = null;

  if (game.spriteSource === 'local') {
    const key = `${game.localFolder}-${String(pokemon.id).padStart(3, '0')}`;
    sprite = localSpriteMap[key] || null;
  } else {
    const details = await getPokemonDetails(pokemon.name);
    sprite = getApiSpriteUrl(details, gameSelection.variant) || details.sprites?.front_default;
    if (variantNeedsWhiteBgRemoval(gameSelection.variant)) {
      sprite = await removeWhiteBackgroundFromSprite(sprite);
    }
  }

  return {
    pokemonId: pokemon.id,
    pokemonName: pokemon.displayName,
    pokemonApiName: pokemon.name,
    gameId: game.id,
    gameLabel: game.badge,
    gameIcon: localIconMap[game.icon] || null,
    gameColor: game.color,
    sprite
  };
}

const HOLD_DURATION_MS = 450;
const HOLD_MOVE_THRESHOLD_PX = 10;
let bingoAbortController = null;

function getInstructionsHtml() {
  return `
    <div class="space-y-4 text-left text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
      <p>Build a custom 5x5 shiny-hunting bingo board, then optionally use <strong class="text-gray-900 dark:text-white">Game Era Filter</strong> to control which Pokemon and Games can appear</p>
      <p>Use <strong class="text-gray-900 dark:text-white">Reroll Board</strong> to generate a fresh card, <strong class="text-gray-900 dark:text-white">click</strong> any square to rerandomize just that tile, or <strong class="text-gray-900 dark:text-white">hold click</strong> on a square to open the editor, set an exact Pokemon, or lock the space to prevent rerolling.</p>
      <p><strong class="text-gray-900 dark:text-white">Export Board</strong> saves the current board as an image with the BINGO header and game icons. Sprites come from <strong class="text-gray-900 dark:text-white">PokeAPI for Gen 1-5</strong> and an imported sprite archive for <strong class="text-gray-900 dark:text-white">Gen 6+</strong>.</p>
    </div>
  `;
}

function getCellHtml(cell, index) {
  return `
    <button
      type="button"
      class="shiny-bingo-cell group relative aspect-square sm:aspect-auto overflow-visible sm:overflow-hidden rounded-none border ${cell.locked ? 'border-amber-400 dark:border-amber-400/80' : 'border-slate-200 dark:border-white/40'} bg-white dark:bg-[#4b4f59] p-1.5 sm:p-3 shadow-[0_10px_26px_rgba(148,163,184,0.24)] hover:shadow-[0_16px_34px_rgba(148,163,184,0.32)] dark:shadow-md dark:hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left select-none"
      data-index="${index}"
      title="${cell.locked ? 'Locked — hold to edit or unlock' : 'Click to reroll, hold to edit this space'}"
      ${cell.isRerolling ? 'disabled' : ''}
    >
      <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${cell.gameColor} opacity-90 pointer-events-none"></div>
      ${cell.locked
        ? `<div class="absolute top-1 left-1 z-20 sm:top-2 sm:left-2 pointer-events-none flex items-center justify-center w-5 h-5 sm:w-7 sm:h-7 rounded-md bg-amber-500/95 text-white shadow-sm" aria-label="Locked">
            <i class="fas fa-lock text-[10px] sm:text-xs"></i>
          </div>`
        : ''}
      <div class="absolute top-1 right-1 z-20 sm:top-2 sm:right-2 pointer-events-none">
        ${cell.gameIcon
          ? `<img src="${cell.gameIcon}" alt="${cell.gameLabel}" class="w-5 h-5 sm:w-8 sm:h-8 rounded-md bg-white shadow-sm object-cover" draggable="false">`
          : `<span class="inline-flex items-center rounded-md bg-white/90 px-1.5 py-1 text-[9px] font-black tracking-[0.18em] text-gray-700">${cell.gameLabel}</span>`}
      </div>
      <div class="absolute inset-0 z-0 flex items-center justify-center pt-4 sm:static sm:h-full sm:pt-0 sm:mt-6 sm:min-h-28 pointer-events-none">
        ${cell.isRerolling
          ? `<div class="flex items-center justify-center w-[90%] h-[90%] sm:w-20 sm:h-20 text-gray-400 dark:text-gray-300"><i class="fas fa-spinner fa-spin text-2xl"></i></div>`
          : cell.sprite
            ? `<img src="${cell.sprite}" alt="${cell.pokemonName}" class="w-[90%] h-[90%] sm:w-20 sm:h-20 object-contain pointer-events-none" style="image-rendering: pixelated;" draggable="false">`
            : `<div class="w-[90%] h-[90%] sm:w-20 sm:h-20 rounded-full bg-gray-100 dark:bg-gray-700"></div>`}
      </div>
    </button>
  `;
}

function buildExportBoardElement(boardState) {
  const wrapper = document.createElement('div');
  wrapper.style.width = '1120px';
  wrapper.style.padding = '24px';
  wrapper.style.background = 'linear-gradient(180deg, #5b5f69 0%, #424651 100%)';
  wrapper.style.fontFamily = '"Leelawadee UI", system-ui, sans-serif';
  wrapper.style.boxSizing = 'border-box';

  const header = document.createElement('div');
  header.style.display = 'grid';
  header.style.gridTemplateColumns = 'repeat(5, 1fr)';
  header.style.gap = '0';
  header.style.marginBottom = '16px';
  header.style.border = '1px solid rgba(255,255,255,0.4)';

  ['B', 'I', 'N', 'G', 'O'].forEach((letter, index) => {
    const cell = document.createElement('div');
    cell.style.height = '180px';
    cell.style.display = 'flex';
    cell.style.alignItems = 'center';
    cell.style.justifyContent = 'center';
    cell.style.padding = '0';
    cell.style.background = 'rgba(255,255,255,0.06)';
    if (index < 4) {
      cell.style.borderRight = '1px solid rgba(255,255,255,0.4)';
    }

    const letterInner = document.createElement('img');
    letterInner.src = getBingoHeaderLetterDataUrl(letter);
    letterInner.alt = letter;
    letterInner.style.display = 'block';
    letterInner.style.width = '100%';
    letterInner.style.height = '100%';
    letterInner.style.objectFit = 'contain';

    cell.appendChild(letterInner);
    header.appendChild(cell);
  });

  const grid = document.createElement('div');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(5, 1fr)';
  grid.style.gap = '16px';

  boardState.forEach((entry) => {
    const tile = document.createElement('div');
    tile.style.position = 'relative';
    tile.style.background = '#4b4f59';
    tile.style.border = '1px solid rgba(255,255,255,0.4)';
    tile.style.padding = '12px';
    tile.style.minHeight = '180px';
    tile.style.boxSizing = 'border-box';

    const accent = document.createElement('div');
    accent.style.position = 'absolute';
    accent.style.left = '0';
    accent.style.right = '0';
    accent.style.top = '0';
    accent.style.height = '4px';
    accent.style.background = '#60a5fa';
    tile.appendChild(accent);

    const badgeWrap = document.createElement('div');
    badgeWrap.style.position = 'absolute';
    badgeWrap.style.top = '8px';
    badgeWrap.style.right = '8px';
    if (entry.gameIcon) {
      const icon = document.createElement('img');
      icon.src = entry.gameIcon;
      icon.alt = entry.gameLabel;
      icon.style.width = '34px';
      icon.style.height = '34px';
      icon.style.objectFit = 'cover';
      icon.style.borderRadius = '6px';
      icon.style.background = '#ffffff';
      badgeWrap.appendChild(icon);
    } else {
      const label = document.createElement('div');
      label.textContent = entry.gameLabel;
      label.style.background = 'rgba(255,255,255,0.92)';
      label.style.color = '#374151';
      label.style.padding = '4px 6px';
      label.style.borderRadius = '6px';
      label.style.fontSize = '10px';
      label.style.fontWeight = '900';
      badgeWrap.appendChild(label);
    }
    tile.appendChild(badgeWrap);

    const spriteWrap = document.createElement('div');
    spriteWrap.style.display = 'flex';
    spriteWrap.style.alignItems = 'center';
    spriteWrap.style.justifyContent = 'center';
    spriteWrap.style.minHeight = '132px';
    spriteWrap.style.marginTop = '18px';
    if (entry.sprite) {
      const sprite = document.createElement('img');
      sprite.src = entry.sprite;
      sprite.alt = entry.pokemonName;
      sprite.style.width = '88px';
      sprite.style.height = '88px';
      sprite.style.objectFit = 'contain';
      sprite.style.imageRendering = 'pixelated';
      spriteWrap.appendChild(sprite);
    }
    tile.appendChild(spriteWrap);

    grid.appendChild(tile);
  });

  wrapper.appendChild(header);
  wrapper.appendChild(grid);
  return wrapper;
}

async function getExportSafeImageUrl(imageUrl) {
  if (!imageUrl) {
    return null;
  }

  if (imageUrl.startsWith('data:') || imageUrl.startsWith('blob:')) {
    return imageUrl;
  }

  if (exportImageDataUrlCache.has(imageUrl)) {
    return exportImageDataUrlCache.get(imageUrl);
  }

  try {
    const response = await fetch(imageUrl, { mode: 'cors' });
    if (!response.ok) {
      throw new Error(`Image request failed: ${response.status}`);
    }

    const blob = await response.blob();
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    exportImageDataUrlCache.set(imageUrl, dataUrl);
    return dataUrl;
  } catch (error) {
    console.warn('Failed to convert image for export:', imageUrl, error);
    return imageUrl;
  }
}

export async function initShinyBingo(appContainer) {
  appContainer.innerHTML = `
    <div class="text-center max-w-6xl mx-auto px-4 pb-12">
      <h1 class="mb-4 text-4xl sm:text-5xl font-extrabold tracking-tight text-black dark:text-white text-shadow-lg">Shiny Bingo Generator</h1>
      <p class="mb-8 text-lg text-gray-500 dark:text-gray-400 max-w-3xl mx-auto">Generate a shiny-hunting bingo board across every generation, reroll targets, and export the challenge card when the lineup feels right.</p>

      <details class="group mb-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden text-center">
        <summary class="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-300 list-none [&::-webkit-details-marker]:hidden border-b border-transparent group-open:border-gray-100 dark:group-open:border-gray-700">
          <div class="flex items-center space-x-3">
            <span class="w-1.5 h-6 bg-yellow-500 rounded-full"></span>
            <span class="text-xl font-bold text-gray-900 dark:text-white">How to Use This Tool</span>
          </div>
          <svg class="w-6 h-6 text-gray-400 transform transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </summary>
        <div class="p-6 bg-gray-50/50 dark:bg-gray-900/20">
          ${getInstructionsHtml()}
        </div>
      </details>

      <div class="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-visible">
        <div class="rounded-t-3xl p-6 sm:p-8 bg-gradient-to-br from-amber-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-slate-900 border-b border-gray-100 dark:border-gray-700">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div>
              <span class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Game Era Filter</span>
              <div id="bingo-game-dropdown" class="relative">
                <button
                  type="button"
                  id="bingo-game-dropdown-toggle"
                  aria-haspopup="true"
                  aria-expanded="false"
                  class="flex items-center justify-between gap-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg w-full p-2.5 text-left"
                >
                  <span id="bingo-game-dropdown-label" class="truncate">All Game Eras</span>
                  <svg id="bingo-game-dropdown-chevron" class="w-4 h-4 shrink-0 text-gray-500 dark:text-gray-300 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </button>
                <div
                  id="bingo-game-filters"
                  class="hidden absolute left-0 right-0 mt-1 z-30 max-h-72 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 shadow-xl p-1.5 space-y-0.5"
                >
                  ${GAME_OPTIONS.map(option => {
                    const iconUrl = option.icon ? localIconMap[option.icon] : null;
                    const isAll = option.id === 'all';
                    return `
                      <label class="flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-600/70 cursor-pointer select-none transition-colors">
                        <input type="checkbox" name="bingo-game" value="${option.id}" class="h-4 w-4 shrink-0 rounded border-gray-300 text-red-500 focus:ring-red-500" ${isAll ? 'checked' : ''}>
                        ${iconUrl ? `<img src="${iconUrl}" alt="" class="w-4 h-4 rounded-sm object-cover shrink-0 bg-white">` : ''}
                        <span class="text-sm text-gray-900 dark:text-white truncate">${option.label}</span>
                      </label>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
            <div class="flex items-end">
              <div class="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button id="reroll-bingo-board" class="w-full px-5 py-3 bg-[#ef4444] hover:bg-[#dc2626] text-black dark:text-white font-black rounded-xl shadow-lg transition-transform active:scale-95">Reroll Board</button>
                <button id="export-bingo-board" class="w-full px-5 py-3 bg-[#ef4444] hover:bg-[#dc2626] text-black dark:text-white font-black rounded-xl shadow-lg transition-transform active:scale-95">Export Board</button>
              </div>
            </div>
          </div>
          <p id="bingo-status" class="mt-4 text-sm font-medium text-gray-500 dark:text-gray-400 text-left"></p>
        </div>

        <div id="bingo-export-area" class="shiny-bingo-results rounded-b-3xl p-4 sm:p-8 bg-[radial-gradient(circle_at_top,#fef3c7,transparent_35%),linear-gradient(180deg,#fffdf5_0%,#ffffff_35%,#f8fafc_100%)] dark:bg-[radial-gradient(circle_at_top,#4b5563,transparent_25%),linear-gradient(180deg,#111827_0%,#0f172a_40%,#020617_100%)]">
          <div class="mb-4 grid grid-cols-5 border border-white/40">
            ${['B', 'I', 'N', 'G', 'O'].map(letter => `
              <div class="flex items-center justify-center min-h-16 sm:min-h-20 text-3xl sm:text-5xl font-black tracking-[0.25em] text-slate-700 border-r last:border-r-0 border-slate-200/80 bg-white/70 shadow-[0_8px_20px_rgba(148,163,184,0.16)] dark:text-white dark:border-white/40 dark:bg-white/5 dark:shadow-none">
                ${letter}
              </div>
            `).join('')}
          </div>
          <div id="bingo-board" class="grid grid-cols-5 gap-2 sm:gap-4"></div>
        </div>
      </div>

      <div id="bingo-cell-editor" class="shiny-bingo-editor-overlay hidden fixed inset-0 z-50 items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div class="shiny-bingo-editor-panel w-full max-w-md rounded-2xl sm:rounded-3xl bg-white dark:bg-gray-800 shadow-2xl border border-gray-100 dark:border-gray-700 overflow-visible">
          <div class="rounded-t-2xl sm:rounded-t-3xl flex items-start justify-between gap-4 p-4 sm:p-5 border-b border-gray-100 dark:border-gray-700 bg-yellow-50 dark:bg-yellow-900/20">
            <div>
              <h3 class="text-lg sm:text-xl font-black text-gray-900 dark:text-white">Set Bingo Space</h3>
              <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Choose a game and Pokemon for this square.</p>
            </div>
            <button id="close-bingo-editor" class="shrink-0 p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
          <div class="p-4 sm:p-5 space-y-4 sm:space-y-5">
            <div>
              <label for="editor-game" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Game</label>
              <select id="editor-game" class="bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg block w-full p-2.5">
                ${GAME_OPTIONS.filter(option => option.id !== 'all').map(option => `<option value="${option.id}">${option.label}</option>`).join('')}
              </select>
            </div>
            <div id="editor-pokemon-dropdown-wrap">
              ${getSearchableDropdownHtml('editor-pokemon-dropdown', 'Pokemon', 'Search Pokemon...')}
            </div>
            <label class="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/60 cursor-pointer select-none">
              <input type="checkbox" id="editor-lock-space" class="h-4 w-4 shrink-0 rounded border-gray-300 text-amber-500 focus:ring-amber-500">
              <span class="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-white">
                <i class="fas fa-lock text-amber-500 text-xs"></i>
                Lock this space (prevent rerolling)
              </span>
            </label>
            <div class="flex flex-col sm:flex-row justify-end gap-3 pt-2">
              <button id="cancel-bingo-editor" class="w-full sm:w-auto px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold rounded-xl transition-transform active:scale-95">Cancel</button>
              <button id="save-bingo-editor" class="w-full sm:w-auto px-4 py-2.5 bg-[#ef4444] hover:bg-[#dc2626] text-black dark:text-white font-bold rounded-xl transition-transform active:scale-95">Set Space</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const gameDropdown = document.getElementById('bingo-game-dropdown');
  const gameDropdownToggle = document.getElementById('bingo-game-dropdown-toggle');
  const gameDropdownLabel = document.getElementById('bingo-game-dropdown-label');
  const gameDropdownChevron = document.getElementById('bingo-game-dropdown-chevron');
  const gameFiltersContainer = document.getElementById('bingo-game-filters');
  const rerollButton = document.getElementById('reroll-bingo-board');
  const exportButton = document.getElementById('export-bingo-board');
  const boardContainer = document.getElementById('bingo-board');
  const statusText = document.getElementById('bingo-status');
  const exportArea = document.getElementById('bingo-export-area');
  const editorModal = document.getElementById('bingo-cell-editor');
  const editorGame = document.getElementById('editor-game');
  const editorLockCheckbox = document.getElementById('editor-lock-space');
  const closeEditorButton = document.getElementById('close-bingo-editor');
  const cancelEditorButton = document.getElementById('cancel-bingo-editor');
  const saveEditorButton = document.getElementById('save-bingo-editor');

  let allPokemon = [];
  let boardState = [];
  let boardGenerationId = 0;
  let editingCellIndex = null;
  let editorPokemonDropdown = null;
  let editorSelectedPokemon = null;
  let hasRenderedBoard = false;
  let editorCloseTimeout = null;
  let activePress = null;
  let suppressNextClick = false;
  let suppressClickTimeout = null;
  let lastPointerWasTouch = false;
  let hoverErrorEl = null;
  let hoverErrorTimeout = null;

  bingoAbortController?.abort();
  bingoAbortController = new AbortController();
  const { signal } = bingoAbortController;

  function showHoverError(anchorEl, message) {
    if (!anchorEl) {
      return;
    }
    if (hoverErrorTimeout) {
      clearTimeout(hoverErrorTimeout);
      hoverErrorTimeout = null;
    }
    if (hoverErrorEl) {
      hoverErrorEl.remove();
      hoverErrorEl = null;
    }

    const rect = anchorEl.getBoundingClientRect();
    const tooltip = document.createElement('div');
    tooltip.className = 'shiny-bingo-hover-error';
    tooltip.setAttribute('role', 'alert');
    tooltip.textContent = message;
    tooltip.style.left = `${rect.left + rect.width / 2}px`;
    tooltip.style.top = `${rect.top}px`;
    document.body.appendChild(tooltip);
    hoverErrorEl = tooltip;

    requestAnimationFrame(() => {
      tooltip.classList.add('is-visible');
    });

    hoverErrorTimeout = setTimeout(() => {
      tooltip.classList.remove('is-visible');
      setTimeout(() => {
        if (hoverErrorEl === tooltip) {
          tooltip.remove();
          hoverErrorEl = null;
        }
      }, 200);
    }, 1600);
  }

  signal.addEventListener('abort', () => {
    if (hoverErrorTimeout) {
      clearTimeout(hoverErrorTimeout);
      hoverErrorTimeout = null;
    }
    if (hoverErrorEl) {
      hoverErrorEl.remove();
      hoverErrorEl = null;
    }
  });

  function clearSuppressNextClickSoon() {
    if (suppressClickTimeout) {
      clearTimeout(suppressClickTimeout);
    }
    suppressClickTimeout = setTimeout(() => {
      suppressNextClick = false;
      suppressClickTimeout = null;
    }, 0);
  }

  function cancelPendingHold() {
    if (!activePress) {
      return;
    }
    clearTimeout(activePress.timerId);
    activePress.cell.classList.remove('is-holding');
    activePress = null;
  }

  function showBoardLoadingState() {
    boardContainer.innerHTML = `
      <div class="col-span-full py-14 flex items-center justify-center">
        <div class="flex flex-col items-center gap-3 text-gray-500 dark:text-gray-400">
          <i class="fas fa-spinner fa-spin text-3xl"></i>
          <p class="text-sm font-medium">Generating bingo targets...</p>
        </div>
      </div>
    `;
  }

  function getSelectedGameIds() {
    const checked = Array.from(gameFiltersContainer.querySelectorAll('input[name="bingo-game"]:checked')).map(input => input.value);
    if (checked.length === 0 || checked.includes('all')) {
      return ['all'];
    }
    return checked;
  }

  function getSelectedGameLabel(selectedGameIds) {
    if (selectedGameIds.length === 0 || selectedGameIds.includes('all')) {
      return 'All Game Eras';
    }
    if (selectedGameIds.length === 1) {
      return getSelectedGame(selectedGameIds[0]).label;
    }
    if (selectedGameIds.length <= 4) {
      return selectedGameIds.map(id => getSelectedGame(id).badge).join(', ');
    }
    return `${selectedGameIds.length} selected games`;
  }

  async function generateBoard() {
    const lockedCells = new Map();
    boardState.forEach((cell, index) => {
      if (cell?.locked) {
        lockedCells.set(index, cell);
      }
    });

    if (boardState.length > 0 && lockedCells.size === boardState.length) {
      showHoverError(rerollButton, 'All spaces are locked');
      return;
    }

    const activeGenerationId = ++boardGenerationId;
    cancelPendingHold();
    showBoardLoadingState();
    statusText.textContent = 'Generating bingo board...';

    const selectedGameIds = getSelectedGameIds();
    const filteredPokemon = getFilteredPokemon(allPokemon, selectedGameIds);

    if (filteredPokemon.length === 0) {
      if (activeGenerationId !== boardGenerationId) {
        return;
      }
      if (lockedCells.size === 0) {
        boardState = [];
        boardContainer.innerHTML = '<div class="col-span-full text-center py-12 text-gray-500 dark:text-gray-400 italic">No Pokemon match the current filter.</div>';
        statusText.textContent = 'No valid Pokemon found for that filter combination.';
        return;
      }
    }

    const lockedPokemonIds = new Set(Array.from(lockedCells.values()).map(cell => cell.pokemonId));
    const unlockedPool = filteredPokemon.filter(pokemon => !lockedPokemonIds.has(pokemon.id));
    const targetBoardSize = lockedCells.size > 0 ? Math.max(boardState.length, 25) : Math.min(25, filteredPokemon.length);
    const unlockedIndices = [];
    for (let i = 0; i < targetBoardSize; i += 1) {
      if (!lockedCells.has(i)) {
        unlockedIndices.push(i);
      }
    }

    const selectedPokemon = sampleUnique(
      unlockedPool.length >= unlockedIndices.length ? unlockedPool : filteredPokemon,
      Math.min(unlockedIndices.length, filteredPokemon.length)
    );
    const gameFilterParam = selectedGameIds.includes('all') ? null : selectedGameIds;
    const generatedCells = await Promise.all(selectedPokemon.map(pokemon => buildBoardCell(pokemon, gameFilterParam)));
    if (activeGenerationId !== boardGenerationId) {
      return;
    }

    const nextBoardState = [];
    let generatedCursor = 0;
    for (let i = 0; i < targetBoardSize; i += 1) {
      if (lockedCells.has(i)) {
        nextBoardState.push(lockedCells.get(i));
      } else if (generatedCursor < generatedCells.length) {
        nextBoardState.push(generatedCells[generatedCursor]);
        generatedCursor += 1;
      }
    }

    boardState = nextBoardState;
    renderBoard();
    if (!hasRenderedBoard && boardState.length > 0) {
      hasRenderedBoard = true;
      requestAnimationFrame(() => {
        exportArea.classList.add('is-visible');
      });
    }

    const gameLabel = getSelectedGameLabel(selectedGameIds);
    const lockedSuffix = lockedCells.size > 0 ? ` (${lockedCells.size} locked)` : '';
    statusText.textContent = `Showing ${boardState.length} targets from ${gameLabel}${lockedSuffix}. Click a tile to reroll it, or hold click to edit or lock it.`;
  }

  async function rerollCell(index, cellEl = null) {
    const currentCell = boardState[index];
    if (!currentCell || currentCell.isRerolling) {
      return;
    }

    if (currentCell.locked) {
      const targetEl = cellEl || boardContainer.querySelector(`.shiny-bingo-cell[data-index="${index}"]`);
      if (targetEl) {
        targetEl.classList.remove('is-locked-shake');
        void targetEl.offsetWidth;
        targetEl.classList.add('is-locked-shake');
      }
      showHoverError(targetEl, 'Locked — hold to unlock');
      return;
    }

    const selectedGameIds = getSelectedGameIds();
    const filteredPokemon = getFilteredPokemon(allPokemon, selectedGameIds);
    if (filteredPokemon.length === 0) {
      return;
    }

    const usedPokemonIds = new Set(
      boardState
        .map((cell, cellIndex) => (cellIndex !== index ? cell.pokemonId : null))
        .filter((id) => id !== null)
    );

    let candidates = filteredPokemon.filter(
      (pokemon) => !usedPokemonIds.has(pokemon.id) && pokemon.id !== currentCell.pokemonId
    );
    if (candidates.length === 0) {
      candidates = filteredPokemon.filter((pokemon) => pokemon.id !== currentCell.pokemonId);
    }
    if (candidates.length === 0) {
      candidates = filteredPokemon;
    }

    const nextPokemon = candidates[Math.floor(Math.random() * candidates.length)];
    const activeGenerationId = boardGenerationId;

    boardState[index] = {
      ...currentCell,
      isRerolling: true
    };
    renderBoard();

    try {
      const nextCell = await buildBoardCell(
        nextPokemon,
        selectedGameIds.includes('all') ? null : selectedGameIds
      );
      if (activeGenerationId !== boardGenerationId) {
        return;
      }
      boardState[index] = nextCell;
      renderBoard();
    } catch (error) {
      console.error('Failed to reroll bingo space:', error);
      if (activeGenerationId !== boardGenerationId) {
        return;
      }
      boardState[index] = currentCell;
      renderBoard();
    }
  }

  function renderBoard() {
    boardContainer.innerHTML = boardState.map((cell, index) => getCellHtml(cell, index)).join('');
  }

  function updateEditorPokemonOptions() {
    const filteredPokemon = getFilteredPokemon(allPokemon, editorGame.value);
    if (!editorPokemonDropdown) {
      editorPokemonDropdown = setupSearchableDropdown('editor-pokemon-dropdown', filteredPokemon, (pokemon) => {
        editorSelectedPokemon = pokemon;
      }, 'Select Pokemon');
      return;
    }

    editorSelectedPokemon = null;
    editorPokemonDropdown.updateItems(filteredPokemon);
    editorPokemonDropdown.setSelected(null);
  }

  function openEditor(index) {
    editingCellIndex = index;
    const currentCell = boardState[index];
    editorGame.value = currentCell.gameId;
    updateEditorPokemonOptions();

    const currentPokemon = allPokemon.find(pokemon => pokemon.id === currentCell.pokemonId) || null;
    editorSelectedPokemon = currentPokemon;
    if (currentPokemon && editorPokemonDropdown) {
      editorPokemonDropdown.setSelected(currentPokemon);
    }
    editorLockCheckbox.checked = Boolean(currentCell.locked);

    editorModal.classList.remove('hidden');
    editorModal.classList.add('flex');
    if (editorCloseTimeout) {
      clearTimeout(editorCloseTimeout);
      editorCloseTimeout = null;
    }
    requestAnimationFrame(() => {
      editorModal.classList.add('is-visible');
    });
  }

  function closeEditor() {
    editingCellIndex = null;
    editorSelectedPokemon = null;
    editorModal.classList.remove('is-visible');
    editorCloseTimeout = setTimeout(() => {
      editorModal.classList.add('hidden');
      editorModal.classList.remove('flex');
      editorCloseTimeout = null;
    }, 220);
  }

  async function exportBoardAsPng() {
    if (!window.html2canvas) {
      alert('PNG export is not available right now.');
      return;
    }

    exportButton.disabled = true;
    const originalLabel = exportButton.textContent;
    exportButton.textContent = 'Exporting...';

    const exportBoardState = await Promise.all(
      boardState.map(async (entry) => ({
        ...entry,
        sprite: await getExportSafeImageUrl(entry.sprite),
        gameIcon: await getExportSafeImageUrl(entry.gameIcon)
      }))
    );

    const exportNode = buildExportBoardElement(exportBoardState);
    exportNode.style.position = 'fixed';
    exportNode.style.left = '-10000px';
    exportNode.style.top = '0';
    document.body.appendChild(exportNode);

    try {
      const canvas = await window.html2canvas(exportNode, {
        backgroundColor: '#4b4f59',
        scale: 2,
        logging: false
      });

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'shiny-bingo-card.png';
      link.click();
    } catch (error) {
      console.error('Failed to export bingo board:', error);
      alert('Failed to export the bingo board. Please try again.');
    } finally {
      exportNode.remove();
      exportButton.disabled = false;
      exportButton.textContent = originalLabel;
    }
  }

  boardContainer.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    const cell = event.target.closest('.shiny-bingo-cell');
    if (!cell) return;

    const index = Number(cell.dataset.index);
    if (Number.isNaN(index) || boardState[index]?.isRerolling) return;

    cancelPendingHold();
    suppressNextClick = false;
    lastPointerWasTouch = event.pointerType === 'touch';
    cell.classList.add('is-holding');

    const pressState = {
      index,
      cell,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      timerId: null
    };

    pressState.timerId = setTimeout(() => {
      if (activePress !== pressState) {
        return;
      }
      suppressNextClick = true;
      cell.classList.remove('is-holding');
      activePress = null;
      openEditor(index);
    }, HOLD_DURATION_MS);

    activePress = pressState;
  });

  boardContainer.addEventListener('pointermove', (event) => {
    if (!activePress || event.pointerId !== activePress.pointerId) {
      return;
    }

    const distance = Math.hypot(event.clientX - activePress.startX, event.clientY - activePress.startY);
    if (distance > HOLD_MOVE_THRESHOLD_PX) {
      suppressNextClick = true;
      cancelPendingHold();
    }
  });

  boardContainer.addEventListener('pointerout', (event) => {
    if (!activePress || event.pointerId !== activePress.pointerId) {
      return;
    }

    const cell = event.target.closest('.shiny-bingo-cell');
    if (cell === activePress.cell && !cell.contains(event.relatedTarget)) {
      cancelPendingHold();
    }
  });

  window.addEventListener('pointerup', (event) => {
    if (activePress && event.pointerId === activePress.pointerId) {
      cancelPendingHold();
    }
    if (suppressNextClick) {
      clearSuppressNextClickSoon();
    }
  }, { signal });

  window.addEventListener('pointercancel', (event) => {
    if (activePress && event.pointerId === activePress.pointerId) {
      cancelPendingHold();
    }
    if (suppressNextClick) {
      clearSuppressNextClickSoon();
    }
  }, { signal });

  boardContainer.addEventListener('contextmenu', (event) => {
    const cell = event.target.closest('.shiny-bingo-cell');
    if (cell && (lastPointerWasTouch || activePress || suppressNextClick)) {
      event.preventDefault();
    }
  });

  boardContainer.addEventListener('click', (event) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      if (suppressClickTimeout) {
        clearTimeout(suppressClickTimeout);
        suppressClickTimeout = null;
      }
      return;
    }

    const cell = event.target.closest('.shiny-bingo-cell');
    if (!cell) return;

    const index = Number(cell.dataset.index);
    if (Number.isNaN(index)) return;

    rerollCell(index, cell);
  });

  function setGameDropdownOpen(isOpen) {
    gameFiltersContainer.classList.toggle('hidden', !isOpen);
    gameDropdownToggle.setAttribute('aria-expanded', String(isOpen));
    gameDropdownChevron.classList.toggle('rotate-180', isOpen);
  }

  function updateGameDropdownLabel() {
    gameDropdownLabel.textContent = getSelectedGameLabel(getSelectedGameIds());
  }

  rerollButton.addEventListener('click', generateBoard);
  gameDropdownToggle.addEventListener('click', () => {
    const isHidden = gameFiltersContainer.classList.contains('hidden');
    setGameDropdownOpen(isHidden);
  });
  document.addEventListener('click', (event) => {
    if (!gameDropdown.contains(event.target)) {
      setGameDropdownOpen(false);
    }
  }, { signal });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setGameDropdownOpen(false);
    }
  }, { signal });
  gameFiltersContainer.addEventListener('change', (event) => {
    const checkbox = event.target.closest('input[name="bingo-game"]');
    if (!checkbox) return;

    const allCheckbox = gameFiltersContainer.querySelector('input[name="bingo-game"][value="all"]');
    const gameCheckboxes = Array.from(gameFiltersContainer.querySelectorAll('input[name="bingo-game"]:not([value="all"])'));

    if (checkbox.value === 'all') {
      if (checkbox.checked) {
        gameCheckboxes.forEach(input => { input.checked = false; });
      } else if (!gameCheckboxes.some(input => input.checked)) {
        checkbox.checked = true;
      }
    } else if (gameCheckboxes.some(input => input.checked)) {
      if (allCheckbox) allCheckbox.checked = false;
    } else if (allCheckbox) {
      allCheckbox.checked = true;
    }

    updateGameDropdownLabel();
    generateBoard();
  });
  exportButton.addEventListener('click', exportBoardAsPng);
  editorGame.addEventListener('change', updateEditorPokemonOptions);
  closeEditorButton.addEventListener('click', closeEditor);
  cancelEditorButton.addEventListener('click', closeEditor);
  editorModal.addEventListener('click', (event) => {
    if (event.target.id === 'bingo-cell-editor') {
      closeEditor();
    }
  });
  saveEditorButton.addEventListener('click', async () => {
    if (editingCellIndex === null || !editorSelectedPokemon) {
      return;
    }

    saveEditorButton.disabled = true;
    const originalText = saveEditorButton.textContent;
    saveEditorButton.textContent = 'Setting...';

    try {
      const currentCell = boardState[editingCellIndex];
      const nextLocked = editorLockCheckbox.checked;
      if (
        currentCell &&
        currentCell.pokemonId === editorSelectedPokemon.id &&
        currentCell.gameId === editorGame.value
      ) {
        boardState[editingCellIndex] = {
          ...currentCell,
          locked: nextLocked
        };
      } else {
        const nextCell = await buildBoardCell(editorSelectedPokemon, editorGame.value);
        boardState[editingCellIndex] = {
          ...nextCell,
          locked: nextLocked
        };
      }
      renderBoard();
      closeEditor();
    } finally {
      saveEditorButton.disabled = false;
      saveEditorButton.textContent = originalText;
    }
  });

  statusText.textContent = 'Loading Pokemon pool...';
  showBoardLoadingState();
  allPokemon = await getPokemonListUpToGeneration(9);
  await Promise.all(['pla', 'sv', 'plza'].map(loadGamePokemonAvailability));
  await generateBoard();
}
