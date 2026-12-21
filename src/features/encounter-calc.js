import grassSprite from '../assets/images/grass-sprite.png';
import unknownSprite from '../assets/images/unknown-sprite.png';
import { getVersions, getLocationsForVersion, getEncounters } from '../utils/pokeapi.js';
import { setupSearchableDropdown, updateDropdownLoading, getSearchableDropdownHtml } from '../utils/ui-utils.js';
import { ENCOUNTER_CALC_INSTRUCTIONS } from '../utils/instruction-content.js';

function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Initializes the Encounter Calculator page.
 * @param {HTMLElement} appContainer - The container to render the page into.
 */
export async function initEncounterCalc(appContainer) {
  appContainer.innerHTML = `
    <div class="encounter-page text-center max-w-2xl mx-auto px-4">
      <h1 class="mb-6 text-4xl text-black px-8 py-3 dark:text-white font-extrabold text-shadow-lg">Encounter Calculator</h1>
      <p class="mb-8 text-lg text-gray-500 dark:text-gray-400">Calculate the probability of encountering specific Pokemon in various regions and conditions.</p>

      <!-- Instructions Collapsible -->
      <details class="group mb-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden text-center">
        <summary class="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-300 list-none [&::-webkit-details-marker]:hidden border-b border-transparent group-open:border-gray-100 dark:group-open:border-gray-700">
          <div class="flex items-center space-x-3">
            <span class="w-1.5 h-6 bg-green-600 rounded-full"></span>
            <span class="text-xl font-bold text-gray-900 dark:text-white">How to Use This Tool</span>
          </div>
          <svg class="w-6 h-6 text-gray-400 transform transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </summary>
        <div class="p-6 bg-gray-50/50 dark:bg-gray-900/20">
          ${ENCOUNTER_CALC_INSTRUCTIONS}
        </div>
      </details>
      
      <!-- Selections Container -->
      <div id="selection-container" class="relative z-20 space-y-6 mb-8 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl transition-all duration-300">
        <!-- Game Selection -->
        <div id="game-select-container">
          ${getSearchableDropdownHtml('game-dropdown', 'Select Game', 'Search games...')}
        </div>

        <!-- Location Selection -->
        <div id="location-wrapper" class="hidden opacity-0 transition-all duration-500">
          ${getSearchableDropdownHtml('location-dropdown', 'Select Location', 'Search locations...')}
        </div>

        <!-- Advanced Filter Grid (DPPT) -->
        <div id="dppt-filter-wrapper" class="hidden opacity-0 transition-opacity duration-500">
          <label class="block mb-2 text-sm font-medium text-gray-900 dark:text-white text-left">Encounters Conditions</label>
          <div class="grid grid-cols-4 gap-4 mb-4">
            <!-- Radar -->
            <div class="flex items-center">
              <input id="check-radar" type="checkbox" class="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
              <label for="check-radar" class="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300 select-none cursor-pointer">Radar</label>
            </div>
            <!-- Swarm -->
            <div class="flex items-center">
              <input id="check-swarm" type="checkbox" class="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
              <label for="check-swarm" class="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300 select-none cursor-pointer">Swarm</label>
            </div>
            <!-- Time -->
            <div class="flex items-center">
              <input id="check-time" type="checkbox" class="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
              <label for="check-time" class="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300 select-none cursor-pointer">Time</label>
            </div>
            <!-- Slot 2 -->
            <div class="flex items-center">
              <input id="check-slot2" type="checkbox" class="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
              <label for="check-slot2" class="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300 select-none cursor-pointer">Slot 2</label>
            </div>
          </div>

          <!-- Conditional Dropdowns -->
          <div class="space-y-3">
            <!-- Time Dropdown -->
            <div id="time-dropdown-container" class="hidden">
               <select id="select-time" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-red-500 focus:border-red-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-red-500 dark:focus:border-red-500">
                <option value="">Select Time</option>
                <option value="time-morning">Morning</option>
                <option value="time-day">Day</option>
                <option value="time-night">Night</option>
              </select>
            </div>
            <!-- Slot 2 Dropdown -->
            <div id="slot2-dropdown-container" class="hidden">
               <select id="select-slot2" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-red-500 focus:border-red-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-red-500 dark:focus:border-red-500">
                <option value="">Select Cartridge</option>
                <option value="slot2-ruby">Ruby</option>
                <option value="slot2-sapphire">Sapphire</option>
                <option value="slot2-emerald">Emerald</option>
                <option value="slot2-firered">FireRed</option>
                <option value="slot2-leafgreen">LeafGreen</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Advanced Filter Grid (HGSS) -->
        <div id="hgss-filter-wrapper" class="hidden opacity-0 transition-opacity duration-500">
          <label class="block mb-2 text-sm font-medium text-gray-900 dark:text-white text-left">Encounters Conditions</label>
          <div class="grid grid-cols-3 gap-4 mb-4">
            <!-- Time -->
            <div class="flex items-center">
              <input id="check-hgss-time" type="checkbox" class="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
              <label for="check-hgss-time" class="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300 select-none cursor-pointer">Time</label>
            </div>
            <!-- Radio -->
            <div class="flex items-center">
              <input id="check-radio" type="checkbox" class="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
              <label for="check-radio" class="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300 select-none cursor-pointer">Radio</label>
            </div>
            <!-- Swarm -->
            <div class="flex items-center">
              <input id="check-hgss-swarm" type="checkbox" class="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
              <label for="check-hgss-swarm" class="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300 select-none cursor-pointer">Swarm</label>
            </div>
          </div>

          <!-- Conditional Dropdowns -->
          <div class="space-y-3">
            <!-- Time Dropdown (HGSS) -->
            <div id="hgss-time-dropdown-container" class="hidden">
               <select id="select-hgss-time" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-red-500 focus:border-red-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-red-500 dark:focus:border-red-500">
                <option value="">Select Time</option>
                <option value="time-morning">Morning</option>
                <option value="time-day">Day</option>
                <option value="time-night">Night</option>
              </select>
            </div>
            <!-- Radio Dropdown -->
            <div id="radio-dropdown-container" class="hidden">
               <select id="select-radio" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-red-500 focus:border-red-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-red-500 dark:focus:border-red-500">
                <option value="">Select Radio Sound</option>
                <option value="radio-hoenn">Hoenn Sound</option>
                <option value="radio-sinnoh">Sinnoh Sound</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Advanced Filter Grid (Gen 5: BW / B2W2) -->
        <div id="gen5-filter-wrapper" class="hidden opacity-0 transition-opacity duration-500">
          <label class="block mb-2 text-sm font-medium text-gray-900 dark:text-white text-left">Encounters Conditions</label>
          <div class="flex items-center mb-4">
            <input id="check-gen5-season" type="checkbox" class="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
            <label for="check-gen5-season" class="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300 select-none cursor-pointer">Season</label>
          </div>
          <div id="gen5-season-dropdown-container" class="hidden">
            <select id="select-gen5-season" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-red-500 focus:border-red-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-red-500 dark:focus:border-red-500">
              <option value="">Select Season</option>
              <option value="season-spring">Spring 🌱</option>
              <option value="season-summer">Summer ☀️</option>
              <option value="season-autumn">Autumn 🍂</option>
              <option value="season-winter">Winter ❄️</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Action Button -->
      <div class="flex items-center justify-center h-12 mb-8">
          <button id="start-encounter" class="text-black px-8 py-3 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 dark:text-white font-bold rounded-full shadow-lg transform transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
            Start Encounter
          </button>
          <button id="reset-encounter" class="hidden text-black px-8 py-3 bg-[#ef4444] hover:bg-[#dc2626] dark:text-white font-bold rounded-full shadow-lg transform transition active:scale-95">
            Reset Encounter
          </button>
      </div>

      <!-- Results Header (Centered Title) -->
      <h1 id="results-header" class="hidden text-3xl text-black px-8 py-3 dark:text-white font-bold mb-4 z-20 relative opacity-0 transition-opacity duration-1000 mt-2 text-shadow-lg">
        <!-- Location Name Will Go Here -->
      </h1>

      <div class="relative w-full min-h-[400px] mt-0">
        <!-- Pokemon Encounters (Flow Document) -->
        <div id="encounter-results" class="z-0 w-full flex flex-col items-center gap-12 opacity-0 transition-opacity duration-500 pointer-events-none p-4 pt-24 pb-12">
          <!-- Pokemon cards categorized by method will be injected here -->
        </div>

        <!-- Grass Scene (Overlay) -->
        <div class="grass-scene flex flex-col items-center justify-center p-8 sm:p-20 min-h-[300px]">
          <div class="grass-wrapper relative w-full h-full flex items-center justify-center">
            <img src="${grassSprite}" class="grass-sprite side-left" alt="grass" />
            <img src="${grassSprite}" class="grass-sprite center-left" alt="grass" />
            <img src="${grassSprite}" class="grass-sprite center-right" alt="grass" />
            <img src="${grassSprite}" class="grass-sprite side-right" alt="grass" />
          </div>
        </div>
      </div>
    </div>
  `;

  const startBtn = document.getElementById('start-encounter');
  const resetBtn = document.getElementById('reset-encounter');
  const gameDropdown = document.getElementById('game-dropdown');
  const locationDropdown = document.getElementById('location-dropdown');
  const locationWrapper = document.getElementById('location-wrapper');

  const dpptFilterWrapper = document.getElementById('dppt-filter-wrapper');
  const checkRadar = document.getElementById('check-radar');
  const checkSwarm = document.getElementById('check-swarm');
  const checkTime = document.getElementById('check-time');
  const checkSlot2 = document.getElementById('check-slot2');

  const timeDropdownContainer = document.getElementById('time-dropdown-container');
  const selectTime = document.getElementById('select-time');
  const slot2DropdownContainer = document.getElementById('slot2-dropdown-container');
  const selectSlot2 = document.getElementById('select-slot2');

  const resultsHeader = document.getElementById('results-header');

  const hgssFilterWrapper = document.getElementById('hgss-filter-wrapper');
  const checkHgssTime = document.getElementById('check-hgss-time');
  const checkRadio = document.getElementById('check-radio');
  const checkHgssSwarm = document.getElementById('check-hgss-swarm');

  const hgssTimeDropdownContainer = document.getElementById('hgss-time-dropdown-container');
  const selectHgssTime = document.getElementById('select-hgss-time');
  const radioDropdownContainer = document.getElementById('radio-dropdown-container');
  const selectRadio = document.getElementById('select-radio');

  const gen5FilterWrapper = document.getElementById('gen5-filter-wrapper');
  const checkGen5Season = document.getElementById('check-gen5-season');
  const gen5SeasonDropdownContainer = document.getElementById('gen5-season-dropdown-container');
  const selectGen5Season = document.getElementById('select-gen5-season');

  checkGen5Season.addEventListener('change', () => {
    if (checkGen5Season.checked) {
      gen5SeasonDropdownContainer.classList.remove('hidden');
    } else {
      gen5SeasonDropdownContainer.classList.add('hidden');
      selectGen5Season.value = "";
    }
  });

  const encounterResults = document.getElementById('encounter-results');
  const sprites = document.querySelectorAll('.grass-sprite');

  startBtn.disabled = true;

  // Array to exclude specific games from the dropdown.
  const EXCLUDED_GAMES = [
    'red-japan', 'green', 'green-japan',
    'sword', 'shield',
    'lets-go-pikachu', 'lets-go-eevee',
    'brilliant-diamond', 'shining-pearl',
    'scarlet', 'violet',
    'legends-arceus', 'legends-za'
  ];

  // Populate games
  updateDropdownLoading(gameDropdown, "Loading Games");
  try {
    const versions = await getVersions();
    const filteredVersions = versions.filter(v => !EXCLUDED_GAMES.includes(v.name));

    const gameItems = filteredVersions.map(v => ({
      name: v.name,
      displayName: v.name.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    }));

    setupSearchableDropdown(gameDropdown, gameItems, (game) => {
      handleGameChange(game.name);
    }, "Choose a game");

  } catch (error) {
    console.error('Failed to load games:', error);
    const selectedSpan = gameDropdown.querySelector('.selected-item span');
    selectedSpan.textContent = "Error loading games";
    selectedSpan.classList.add('text-red-500');
  }

  let selectedGame = null;
  let selectedLocation = null;

  async function handleGameChange(selectedVersion) {
    selectedGame = selectedVersion;
    startBtn.disabled = true;
    selectedLocation = null;

    // Reset Filter UI
    dpptFilterWrapper.classList.add('hidden', 'opacity-0');
    hgssFilterWrapper.classList.add('hidden', 'opacity-0');
    gen5FilterWrapper.classList.add('hidden', 'opacity-0');

    [checkRadar, checkSwarm, checkTime, checkSlot2, checkHgssTime, checkRadio, checkHgssSwarm, checkGen5Season].forEach(c => { if (c) c.checked = false; });
    timeDropdownContainer.classList.add('hidden');
    slot2DropdownContainer.classList.add('hidden');
    hgssTimeDropdownContainer.classList.add('hidden');
    radioDropdownContainer.classList.add('hidden');
    gen5SeasonDropdownContainer.classList.add('hidden');

    selectTime.value = "";
    selectSlot2.value = "";
    selectHgssTime.value = "";
    selectRadio.value = "";
    selectGen5Season.value = "";

    // Toggle Handlers
    checkTime.addEventListener('change', () => {
      if (checkTime.checked) {
        timeDropdownContainer.classList.remove('hidden');
      } else {
        timeDropdownContainer.classList.add('hidden');
        selectTime.value = "";
      }
    });

    checkSlot2.addEventListener('change', () => {
      if (checkSlot2.checked) {
        slot2DropdownContainer.classList.remove('hidden');
      } else {
        slot2DropdownContainer.classList.add('hidden');
        selectSlot2.value = "";
      }
    });

    // Toggle Handlers (HGSS)
    checkHgssTime.addEventListener('change', () => {
      if (checkHgssTime.checked) {
        hgssTimeDropdownContainer.classList.remove('hidden');
      } else {
        hgssTimeDropdownContainer.classList.add('hidden');
        selectHgssTime.value = "";
      }
    });

    checkRadio.addEventListener('change', () => {
      if (checkRadio.checked) {
        radioDropdownContainer.classList.remove('hidden');
      } else {
        radioDropdownContainer.classList.add('hidden');
        selectRadio.value = "";
      }
    });

    if (!selectedVersion) {
      locationWrapper.classList.add('hidden');
      return;
    }

    const isHgss = ['heartgold', 'soulsilver'].includes(selectedVersion);
    const isGen5 = ['black', 'white', 'black-2', 'white-2'].includes(selectedVersion);
    const usesDpptFilter = ['diamond', 'pearl', 'platinum'].includes(selectedVersion);

    if (isHgss) {
      hgssFilterWrapper.classList.remove('hidden');
      void hgssFilterWrapper.offsetWidth;
      hgssFilterWrapper.classList.remove('opacity-0');
    } else if (isGen5) {
      gen5FilterWrapper.classList.remove('hidden');
      void gen5FilterWrapper.offsetWidth;
      gen5FilterWrapper.classList.remove('opacity-0');
    } else if (usesDpptFilter) {
      dpptFilterWrapper.classList.remove('hidden');
      void dpptFilterWrapper.offsetWidth;
      dpptFilterWrapper.classList.remove('opacity-0');
    }

    locationWrapper.classList.remove('hidden');
    void locationWrapper.offsetWidth;
    locationWrapper.classList.remove('opacity-0');

    updateDropdownLoading(locationDropdown, "Loading Locations");

    try {
      const locations = await getLocationsForVersion(selectedVersion);
      const locationItems = locations.map(loc => ({
        name: loc.name, // API location slug (used for encounter fetch)
        locationName: loc.name,
        displayName: loc.displayName
      }));

      setupSearchableDropdown(locationDropdown, locationItems, (loc) => {
        selectedLocation = loc.locationName || loc.name;
        startBtn.disabled = false;
      }, "Choose a location");

      if (locationItems.length === 0) {
        const selectedSpan = locationDropdown.querySelector('.selected-item span');
        selectedSpan.textContent = "No locations found";
        selectedSpan.classList.add('italic');
      }
    } catch (error) {
      console.error('Failed to load locations:', error);
      const selectedSpan = locationDropdown.querySelector('.selected-item span');
      selectedSpan.textContent = "Error loading locations";
      selectedSpan.classList.add('text-red-500');
    }
  }

  // Shiny Toggle Handler
  encounterResults.addEventListener('click', (e) => {
    const card = e.target.closest('.pokemon-card');
    if (!card) return;

    const img = card.querySelector('img');
    const normalSrc = img.dataset.normal;
    const shinySrc = img.dataset.shiny;

    if (!shinySrc || shinySrc === 'null') return; // No shiny sprite available

    const isShiny = img.src === shinySrc;

    // Toggle Source
    img.src = isShiny ? normalSrc : shinySrc;

    // Trigger sparkles if becoming shiny
    if (!isShiny) {
      // Create blue star sparkles (oneshot)
      for (let i = 0; i < 4; i++) {
        const sparkle = document.createElement('div');
        sparkle.classList.add('blue-star', 'anim-shiny-sparkle-oneshot');

        // Directional expansion
        const directions = [
          { x: -40, y: -40 }, // Top Left
          { x: 40, y: -40 },  // Top Right
          { x: -40, y: 40 },  // Bottom Left
          { x: 40, y: 40 }    // Bottom Right
        ];

        sparkle.style.setProperty('--tx', `${directions[i].x}px`);
        sparkle.style.setProperty('--ty', `${directions[i].y}px`);

        // Add a slight delay for variety
        sparkle.style.animationDelay = `${i * 0.05}s`;

        card.appendChild(sparkle);

        // Remove after animation
        sparkle.addEventListener('animationend', () => {
          sparkle.remove();
        });
      }
    }
  });

  startBtn.addEventListener('click', async () => {
    const version = selectedGame;
    const location = selectedLocation;

    // Collect Filter Options
    const isHgss = ['heartgold', 'soulsilver'].includes(version);
    const isGen5 = ['black', 'white', 'black-2', 'white-2'].includes(version);

    let filterOptions = {};

    if (isHgss) {
      filterOptions = {
        radar: false, // HGSS doesnt have radar filter here
        swarm: document.getElementById('check-hgss-swarm') ? document.getElementById('check-hgss-swarm').checked : false,
        time: document.getElementById('check-hgss-time') && document.getElementById('check-hgss-time').checked ? document.getElementById('select-hgss-time').value : null,
        slot2: null,
        radio: document.getElementById('check-radio') && document.getElementById('check-radio').checked ? document.getElementById('select-radio').value : null,
      };
    } else if (isGen5) {
      const selectedSeasons = checkGen5Season.checked && selectGen5Season.value
        ? [selectGen5Season.value]
        : [];
      filterOptions = {
        radar: false,
        swarm: false,
        time: null,
        slot2: null,
        radio: null,
        seasons: selectedSeasons
      };
    } else {
      filterOptions = {
        radar: document.getElementById('check-radar') ? document.getElementById('check-radar').checked : false,
        swarm: document.getElementById('check-swarm') ? document.getElementById('check-swarm').checked : false,
        time: document.getElementById('check-time') && document.getElementById('check-time').checked ? document.getElementById('select-time').value : null,
        slot2: document.getElementById('check-slot2') && document.getElementById('check-slot2').checked ? document.getElementById('select-slot2').value : null,
        radio: null
      };
    }

    // Start UI animation
    startBtn.classList.add('hidden');
    document.getElementById('selection-container').classList.add('hidden');

    // Trigger Rustling
    sprites.forEach(sprite => {
      sprite.classList.remove('anim-fade-in', 'anim-part-left', 'anim-part-right');
      sprite.classList.add('anim-rustle');
    });

    // Fetch encounters while animating
    let groupedEncounters = {};
    try {
      groupedEncounters = await getEncounters(version, location, filterOptions);
    } catch (error) {
      console.error('Error in encounter fetch:', error);
    }


    const SEASONS = ['Spring 🌱', 'Summer ☀️', 'Autumn 🍂', 'Winter ❄️'];
    const TIME_ICONS = ['🌅', '☀️', '🌙'];

    const areaSections = Object.entries(groupedEncounters).map(([areaName, methods], index) => {
      const isOpen = index === 0 ? 'open' : '';

      const seenSeasonBases = new Set();
      const seenTimeBases = new Set();

      const methodHtml = Object.entries(methods).map(([method, pokemon]) => {
        let isMethodOpen = true;

        const isSeason = (method.includes('🌱') || method.includes('☀️') || method.includes('🍂') || method.includes('❄️')) &&
          (method.includes('Spring') || method.includes('Summer') || method.includes('Autumn') || method.includes('Winter'));
        if (isSeason) {
          const base = method.split(' - ')[0];
          if (seenSeasonBases.has(base)) {
            isMethodOpen = false;
          } else {
            seenSeasonBases.add(base);
            isMethodOpen = true;
          }
        } else {
          const timeMatch = TIME_ICONS.find(t => method.endsWith(` - ${t}`));
          if (timeMatch) {
            const base = method.replace(` - ${timeMatch}`, '');
            if (seenTimeBases.has(base)) {
              isMethodOpen = false;
            } else {
              seenTimeBases.add(base);
              isMethodOpen = true;
            }
          }
        }

        return `
        <details class="group/method method-section w-full max-w-4xl mb-5 last:mb-0 bg-white/70 dark:bg-gray-800/70 rounded-xl border border-gray-200/80 dark:border-gray-700/80 overflow-hidden shadow-sm" ${isMethodOpen ? 'open' : ''}>
          <summary class="cursor-pointer list-none px-4 sm:px-5 py-3.5 flex items-center justify-between bg-white/90 dark:bg-gray-800/90 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors select-none [&::-webkit-details-marker]:hidden border-b border-transparent group-open/method:border-gray-200/80 dark:group-open/method:border-gray-700/80">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-1.5 h-4 bg-yellow-500 rounded-full shrink-0"></span>
              <h3 class="text-base sm:text-lg font-bold text-gray-800 dark:text-gray-100 truncate">${method}</h3>
              <span class="text-xs font-mono text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/60 px-2 py-0.5 rounded-full shrink-0 font-medium">${pokemon.length} species</span>
            </div>
            <span class="text-gray-400 transform transition-transform duration-200 group-open/method:rotate-180 shrink-0 ml-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </summary>
          <div class="p-4 sm:p-6 bg-gray-50/40 dark:bg-gray-900/20">
             <div class="flex flex-wrap justify-center gap-6 max-w-2xl mx-auto">
               ${pokemon.length > 0 ? pokemon.map(p => `
                 <div class="pokemon-card relative flex flex-col items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700 w-40 sm:w-52 transition-transform hover:scale-105 cursor-pointer select-none">
                   <img 
                     src="${p.sprite || unknownSprite}" 
                     data-normal="${p.sprite || unknownSprite}"
                     data-shiny="${p.shinySprite || 'null'}"
                     alt="${p.displayName}" 
                     class="w-16 h-16 sm:w-20 sm:h-20 object-contain mb-2 transition-opacity duration-200" 
                   />
                   <span class="text-sm font-bold text-gray-800 dark:text-gray-100 mb-1.5 text-center">${p.displayName}</span>
                   <div class="flex items-center gap-1.5 flex-wrap justify-center mb-1">
                     <span class="text-xs font-mono font-bold px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-100 rounded-full">${p.rate}%</span>
                     ${p.levelText ? `<span class="text-xs font-mono font-semibold px-2 py-0.5 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50 rounded-full">${p.levelText}</span>` : ''}
                   </div>
                   ${Array.isArray(p.conditionTexts) && p.conditionTexts.length > 0 ? `
                     <ul class="mt-2 w-full list-disc list-outside pl-4 space-y-1 text-left text-[11px] leading-snug italic text-gray-500 dark:text-gray-400">
                       ${p.conditionTexts.map(conditionText => `<li>${escapeHtml(conditionText)}</li>`).join('')}
                     </ul>
                   ` : p.conditionText ? `
                     <ul class="mt-2 w-full list-disc list-outside pl-4 text-left text-[11px] leading-snug italic text-gray-500 dark:text-gray-400">
                       <li>${escapeHtml(p.conditionText)}</li>
                     </ul>
                   ` : ''}
                 </div>
               `).join('') : `
                 <div class="flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-600 w-full max-w-sm mx-auto">
                   <span class="text-gray-500 dark:text-gray-400 font-medium italic">No encounters</span>
                 </div>
               `}
             </div>
          </div>
        </details>
      `;
      }).join('');

      return `
        <details class="group w-full max-w-5xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6" ${isOpen}>
          <summary class="cursor-pointer list-none p-6 flex items-center justify-between bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <span class="text-2xl font-extrabold text-gray-800 dark:text-white flex items-center gap-3">
              <span class="w-2 h-8 brand-marker-yellow rounded-full"></span>
              ${areaName}
            </span>
            <span class="text-gray-400 transform transition-transform duration-300 group-open:rotate-180">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </summary>
          <div class="p-6 pt-2 bg-white/30 dark:bg-gray-900/30">
            ${methodHtml}
          </div>
        </details>
      `;
    }).join('') || '<div class="text-gray-500 font-medium text-lg bg-gray-100 dark:bg-gray-800 py-4 px-8 rounded-full">No encounters found in data.</div>';

    encounterResults.innerHTML = areaSections;

    // Set and Show Results Header

    const locationNameDisplay = locationDropdown.querySelector('.selected-item span').textContent;
    resultsHeader.textContent = locationNameDisplay;


    setTimeout(() => {
      resultsHeader.classList.remove('hidden');
      resultsHeader.classList.remove('opacity-0');
      resultsHeader.classList.add('opacity-100');
    }, 1100);


    setTimeout(() => {
      sprites.forEach(sprite => {
        sprite.classList.remove('anim-rustle');
        if (sprite.classList.contains('center-left') || sprite.classList.contains('side-left')) {
          sprite.classList.add('anim-part-left');
        } else {
          sprite.classList.add('anim-part-right');
        }
      });


      encounterResults.classList.remove('opacity-0');
      encounterResults.classList.add('opacity-100');
      encounterResults.style.pointerEvents = 'auto';
    }, 1100);


    setTimeout(() => {
      resetBtn.classList.remove('hidden');
      resetBtn.classList.add('anim-fade-in');
    }, 2000);
  });

  resetBtn.addEventListener('click', () => {
    // Hide results
    encounterResults.classList.add('opacity-0');
    encounterResults.classList.remove('opacity-100');
    encounterResults.style.pointerEvents = 'none';

    // Hide Header
    resultsHeader.classList.add('hidden', 'opacity-0');

    // Swap buttons back
    resetBtn.classList.add('hidden');
    startBtn.classList.remove('hidden');

    // Show selection container
    document.getElementById('selection-container').classList.remove('hidden');
    document.getElementById('selection-container').classList.add('anim-fade-in');

    // Reset sprites with fade in
    sprites.forEach(sprite => {
      sprite.classList.remove('anim-part-left', 'anim-part-right');
      sprite.classList.add('anim-fade-in');
    });
  });
}
