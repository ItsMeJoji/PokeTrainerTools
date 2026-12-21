import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import Sitemap from 'vite-plugin-sitemap';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { getShinyHuntingGuideHtml } from './src/articles/shiny-hunting-guide.js';
import { getSosHuntingGuideHtml } from './src/articles/sos-hunting-guide.js';
import { getMmoGuideHtml } from './src/articles/mmo-guide.js';
import { getRibbonMasterGuideHtml } from './src/articles/ribbon-master-guide.js';
import { getAboutHtml, getPrivacyHtml, getContactHtml } from './src/pages/info-pages.js';
import {
  POKEMON_LOOKUP_INSTRUCTIONS,
  ENCOUNTER_CALC_INSTRUCTIONS,
  CATCH_RATE_INSTRUCTIONS,
  SHINY_ODDS_INSTRUCTIONS,
  SOS_MOVE_TRACKER_INSTRUCTIONS,
  RIBBON_TRACKER_INSTRUCTIONS,
  SHINY_BINGO_INSTRUCTIONS,
  MMO_PERMUTATIONS_INSTRUCTIONS,
} from './src/utils/instruction-content.js';

const siteUrl = 'https://poketrainer.tools';
const seoImageUrl = `${siteUrl}/poketrainer-tools-logo.png`;

const spaRoutes = [
    '/pokemon-lookup',
    '/encounter',
    '/catch-rate',
    '/shiny-odds',
    '/sos-tracker',
    '/mmo-permutations',
    '/ribbon-tracker',
    '/ribbon-popout',
    '/shiny-bingo',
    '/contest-accessories',
    '/info/shiny-hunting',
    '/info/sos-hunting',
    '/info/mmo-guide',
    '/info/ribbon-master-guide',
    '/about',
    '/contact',
    '/privacy',
];
const noIndexRoutes = new Set(['/ribbon-popout']);
const sitemapRoutes = spaRoutes
    .filter((route) => !noIndexRoutes.has(route))
    .map((route) => `${route}/`);

const routeSeo = {
    '/pokemon-lookup': {
        title: 'Pokemon Lookup | PokeTrainer Tools',
        description: 'Find where any Pokemon can be encountered across all games.',
        heading: 'Pokemon Lookup',
    },
    '/encounter': {
        title: 'Encounter Calculator | PokeTrainer Tools',
        description: 'Calculate the probability of encountering specific Pokemon in various regions and conditions.',
        heading: 'Encounter Calculator',
    },
    '/catch-rate': {
        title: 'Catch Rate Calculator | PokeTrainer Tools',
        description: 'Determine your chances of a successful catch based on HP, status, and various Pokeballs.',
        heading: 'Catch Rate Calculator',
    },
    '/shiny-odds': {
        title: 'Shiny Odds Calculator | PokeTrainer Tools',
        description: 'Calculate your chances of finding a Shiny Pokemon based on game version and method.',
        heading: 'Shiny Odds Calculator',
    },
    '/sos-tracker': {
        title: 'SOS Move Tracker | PokeTrainer Tools',
        description: 'Track the PP of Wild Pokémon during SOS Battles to prevent them from Struggling.',
        heading: 'SOS Move Tracker',
    },
    '/mmo-permutations': {
        title: 'MMO Permutations | PokeTrainer Tools',
        description: 'Track which Massive Mass Outbreak catch and multi-KO combinations you have tested to find your shiny!',
        heading: 'MMO Permutations',
    },
    '/ribbon-tracker': {
        title: 'Pokemon Ribbon Tracker | PokeTrainer Tools',
        description: 'Track ribbons and marks for your Pokemon across games and generations.',
        heading: 'Ribbon Tracker',
    },
    '/ribbon-popout': {
        title: 'Ribbon Tracker Popout | PokeTrainer Tools',
        description: 'Mini pop-out stream overlay and tracker for Pokemon ribbons and marks.',
        heading: 'Ribbon Tracker Popout',
    },
    '/shiny-bingo': {
        title: 'Shiny Bingo Generator | PokeTrainer Tools',
        description: 'Generate and export shiny hunting bingo boards for your next challenge.',
        heading: 'Shiny Bingo Generator',
    },
    '/contest-accessories': {
        title: 'Pokemon Gen 4 Contest Accessories | PokeTrainer Tools',
        description: 'Choose the best accessories for the visual part of the contest to maximize score in Pokémon Diamond, Pearl, and Platinum.',
        heading: 'Contest Accessories',
    },
    '/info/shiny-hunting': {
        title: 'Shiny Hunting Guide | PokeTrainer Tools',
        description: 'Learn shiny hunting methods, odds, and practical strategies.',
        heading: 'Shiny Hunting Guide',
    },
    '/info/sos-hunting': {
        title: 'SOS Chaining Guide | PokeTrainer Tools',
        description: 'SOS chaining fundamentals, setup, and best practices in Alola games.',
        heading: 'SOS Chaining Guide',
    },
    '/info/mmo-guide': {
        title: 'MMO Guide | PokeTrainer Tools',
        description: 'A practical guide to MMO routes, checks, and reset workflows in PLA.',
        heading: 'MMO Permutation Guide',
    },
    '/info/ribbon-master-guide': {
        title: 'Ribbon Master Guide | PokeTrainer Tools',
        description: 'A complete Ribbon Master progression guide across generations.',
        heading: 'Ribbon Master Guide',
    },
    '/about': {
        title: 'About Us | PokeTrainer Tools',
        description: 'Learn about PokeTrainer Tools and the credits behind the site, logo, data, and Pokemon resources.',
        heading: 'About Us',
    },
    '/contact': {
        title: 'Contact | PokeTrainer Tools',
        description: 'Contact the creator of PokeTrainer Tools with feedback and corrections.',
        heading: 'Contact',
    },
    '/privacy': {
        title: 'Privacy Policy | PokeTrainer Tools',
        description: 'Privacy details for PokeTrainer Tools, including Google Drive sync behavior.',
        heading: 'Privacy Policy',
    },
};

function escapeAttribute(value) {
    return value.replace(/"/g, '&quot;');
}

function removeExistingSeoTags(html) {
    return html
        .replace(/\n?\s*<meta\s+name="description"\s+content="[^"]*"\s*\/?>/gi, '')
        .replace(/\n?\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, '')
        .replace(/\n?\s*<meta\s+property="og:[^"]+"\s+content="[^"]*"\s*\/?>/gi, '')
        .replace(/\n?\s*<meta\s+name="twitter:[^"]+"\s+content="[^"]*"\s*\/?>/gi, '');
}

function createSeoTags(meta, canonical, { noIndex = false } = {}) {
    const title = escapeAttribute(meta.title);
    const description = escapeAttribute(meta.description);

    return [
        noIndex ? '  <meta name="robots" content="noindex, nofollow" />' : null,
        `  <meta name="description" content="${description}" />`,
        `  <link rel="canonical" href="${canonical}" />`,
        '  <meta property="og:type" content="website" />',
        `  <meta property="og:title" content="${title}" />`,
        `  <meta property="og:description" content="${description}" />`,
        `  <meta property="og:url" content="${canonical}" />`,
        `  <meta property="og:image" content="${seoImageUrl}" />`,
        '  <meta property="og:image:alt" content="PokéTrainer Tools logo" />',
        '  <meta name="twitter:card" content="summary_large_image" />',
        `  <meta name="twitter:title" content="${title}" />`,
        `  <meta name="twitter:description" content="${description}" />`,
        `  <meta name="twitter:image" content="${seoImageUrl}" />`,
    ].filter(Boolean).join('\n');
}

function getHomeStaticHtml() {
    return `
    <main style="max-width: 960px; margin: 2rem auto; padding: 0 1rem; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; line-height: 1.6;">
      <h1>PokéTrainer Tools</h1>
      <p>Your companion for Pokémon training, shiny hunting, encounter planning, and Ribbon Master tracking across mainline games.</p>

      <section>
        <h2>Interactive Calculators &amp; Trackers</h2>
        <ul>
          <li><a href="/pokemon-lookup/">Pokémon Lookup</a> — Search where any Pokémon appears across mainline games and compare encounter details.</li>
          <li><a href="/encounter/">Encounter Calculator</a> — Explore wild encounter pools by game, location, time of day, season, and encounter method.</li>
          <li><a href="/catch-rate/">Catch Rate Calculator</a> — Calculate capture odds by HP, status condition, Poké Ball type, and generation mechanics.</li>
          <li><a href="/shiny-odds/">Shiny Odds Calculator</a> — Compare shiny hunting probabilities across generations, methods, and Shiny Charm bonuses.</li>
          <li><a href="/ribbon-tracker/">Ribbon Tracker</a> — Track Ribbons and Marks for your Pokémon across generations with transfer-safety warnings.</li>
          <li><a href="/sos-tracker/">SOS Move Tracker</a> — Monitor wild Pokémon PP during Gen 7 SOS chains so targets never Struggle.</li>
          <li><a href="/mmo-permutations/">MMO Permutations</a> — Track Massive Mass Outbreak catch and multi-KO combinations in Pokémon Legends: Arceus.</li>
          <li><a href="/shiny-bingo/">Shiny Bingo Generator</a> — Build, customize, lock, and export 5x5 shiny hunting bingo cards.</li>
          <li><a href="/contest-accessories/">Gen 4 Contest Accessories</a> — Optimize Visual Competition accessory scores in Diamond, Pearl, and Platinum.</li>
        </ul>
      </section>

      <section>
        <h2>Strategy &amp; Mechanics Guides</h2>
        <ul>
          <li><a href="/info/shiny-hunting/">Shiny Hunting Guide</a> — Learn shiny hunting history, base odds, and generation-by-generation methods.</li>
          <li><a href="/info/sos-hunting/">SOS Chaining Guide</a> — Master Harvest setups, PP tracking, and Alola SOS chaining mechanics.</li>
          <li><a href="/info/mmo-guide/">MMO Permutation Guide</a> — Understand second-wave outbreaks and permutation resets in Legends: Arceus.</li>
          <li><a href="/info/ribbon-master-guide/">Ribbon Master Guide</a> — Step-by-step Ribbon Master planning from Generation 3 through Generation 9.</li>
        </ul>
      </section>
    </main>
  `;
}

function wrapToolStaticHtml(heading, description, instructionsHtml, sectionTitle = 'How to Use This Tool', extraLinkHtml = '') {
    return `
    <main style="max-width: 960px; margin: 2rem auto; padding: 0 1rem; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; line-height: 1.6;">
      <h1>${heading}</h1>
      <p>${description}</p>
      <hr />
      <section>
        <h2>${sectionTitle}</h2>
        ${extraLinkHtml}
        ${instructionsHtml}
      </section>
    </main>
  `;
}

const routeStaticHtmlBuilders = {
    '/pokemon-lookup': () => wrapToolStaticHtml(
        'Pokemon Lookup',
        'Find where any Pokemon can be encountered across all games.',
        POKEMON_LOOKUP_INSTRUCTIONS
    ),
    '/encounter': () => wrapToolStaticHtml(
        'Encounter Calculator',
        'Calculate the probability of encountering specific Pokemon in various regions and conditions.',
        ENCOUNTER_CALC_INSTRUCTIONS
    ),
    '/catch-rate': () => wrapToolStaticHtml(
        'Catch Rate Calculator',
        'Determine your chances of a successful catch based on HP, status, and various Pokeballs.',
        CATCH_RATE_INSTRUCTIONS
    ),
    '/shiny-odds': () => wrapToolStaticHtml(
        'Shiny Odds Calculator',
        'Calculate your chances of finding a Shiny Pokemon based on game version and method.',
        SHINY_ODDS_INSTRUCTIONS,
        'How to Use This Tool',
        '<p><a href="/info/shiny-hunting/">Read the Shiny Hunting Guide</a></p>'
    ),
    '/sos-tracker': () => wrapToolStaticHtml(
        'SOS Move Tracker',
        'Track the PP of Wild Pokémon during SOS Battles to prevent them from Struggling.',
        SOS_MOVE_TRACKER_INSTRUCTIONS,
        'How to Use This Tool',
        '<p><a href="/info/sos-hunting/">Read the SOS Chaining Guide</a></p>'
    ),
    '/mmo-permutations': () => wrapToolStaticHtml(
        'MMO Permutations',
        'Track which Massive Mass Outbreak catch and multi-KO combinations you have tested to find your shiny!',
        MMO_PERMUTATIONS_INSTRUCTIONS,
        'How to Read the Permutations',
        '<p><a href="/info/mmo-guide/">Learn more about Massive Mass Outbreak Mechanics</a></p>'
    ),
    '/ribbon-tracker': () => wrapToolStaticHtml(
        'Ribbon Tracker',
        'Track ribbons and marks for your unique Pokémon journey.',
        RIBBON_TRACKER_INSTRUCTIONS,
        'How to Use This Tool',
        '<p><a href="/info/ribbon-master-guide/">Read the Ribbon Master Guide</a></p>'
    ),
    '/shiny-bingo': () => wrapToolStaticHtml(
        'Shiny Bingo Generator',
        'Generate and export shiny hunting bingo boards for your next challenge.',
        SHINY_BINGO_INSTRUCTIONS
    ),
    '/info/shiny-hunting': getShinyHuntingGuideHtml,
    '/info/sos-hunting': getSosHuntingGuideHtml,
    '/info/mmo-guide': getMmoGuideHtml,
    '/info/ribbon-master-guide': getRibbonMasterGuideHtml,
    '/about': () => getAboutHtml(),
    '/privacy': getPrivacyHtml,
    '/contact': () => getContactHtml(),
};

function toRouteHtml(indexHtml, route) {
    const meta = routeSeo[route] || {
        title: 'PokeTrainer Tools',
        description: 'Pokemon calculators, trackers, and guides.',
        heading: 'PokeTrainer Tools',
    };

    const canonical = `${siteUrl}${route}/`;
    const staticHtmlBuilder = routeStaticHtmlBuilders[route];
    const fallbackContent = staticHtmlBuilder
        ? staticHtmlBuilder()
        : `
    <main style="max-width: 960px; margin: 2rem auto; padding: 0 1rem; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;">
      <h1>${meta.heading}</h1>
      <p>${meta.description}</p>
    </main>
  `;

    let html = removeExistingSeoTags(indexHtml).replace(/<title>[\s\S]*?<\/title>/i, `<title>${meta.title}</title>`);

    if (html.includes('</head>')) {
        html = html.replace(
            '</head>',
            `${createSeoTags(meta, canonical, { noIndex: noIndexRoutes.has(route) })}\n</head>`
        );
    }

    html = html.replace('<div id="app">', `<div id="app">${fallbackContent}`);
    return html;
}

function staticRoutePages(routes) {
    let outDir = 'dist';

    return {
        name: 'static-route-pages',
        apply: 'build',
        configResolved(config) {
            outDir = config.build.outDir;
        },
        async closeBundle() {
            const indexPath = path.join(outDir, 'index.html');
            const indexHtml = await readFile(indexPath, 'utf-8');
            for (const route of routes) {
                const trimmedRoute = route.replace(/^\/+|\/+$/g, '');
                if (!trimmedRoute) continue;

                const routeDir = path.join(outDir, trimmedRoute);
                await mkdir(routeDir, { recursive: true });
                await writeFile(path.join(routeDir, 'index.html'), toRouteHtml(indexHtml, route), 'utf-8');
            }

            if (indexHtml.includes('<div id="app">')) {
                await writeFile(
                    indexPath,
                    indexHtml.replace('<div id="app">', `<div id="app">${getHomeStaticHtml()}`),
                    'utf-8'
                );
            }
        },
    };
}

function enforceTrailingSlashInSitemap() {
    let outDir = 'dist';

    return {
        name: 'enforce-trailing-slash-in-sitemap',
        apply: 'build',
        configResolved(config) {
            outDir = config.build.outDir;
        },
        async closeBundle() {
            const sitemapPath = path.join(outDir, 'sitemap.xml');
            let xml;

            try {
                xml = await readFile(sitemapPath, 'utf-8');
            } catch {
                return;
            }

            const patched = xml.replace(/<loc>(https:\/\/poketrainer\.tools(?:\/[^<]*)?)<\/loc>/g, (match, url) => {
                if (url === 'https://poketrainer.tools/' || url.endsWith('/')) {
                    return `<loc>${url}</loc>`;
                }
                return `<loc>${url}/</loc>`;
            });

            if (patched !== xml) {
                await writeFile(sitemapPath, patched, 'utf-8');
            }
        },
    };
}

export default defineConfig({
    plugins: [
        tailwindcss(),
        staticRoutePages(spaRoutes),
        Sitemap({
            hostname: siteUrl,
            dynamicRoutes: sitemapRoutes,
            exclude: ['/404', '/404/'],
        }),
        enforceTrailingSlashInSitemap(),
    ],
    base: '/',
})
