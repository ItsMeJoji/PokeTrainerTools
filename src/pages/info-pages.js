/**
 * Shared HTML builders for static info/trust pages (used by both SPA and build-time pre-rendering).
 */

export function getAboutHtml(profileImageSrc = '/poketrainer-tools-logo.png') {
  return `
        <div class="anim-fade-in text-left max-w-4xl mx-auto">
          <h1 class="mb-8 font-extrabold tracking-tight text-black dark:text-white">About Us</h1>

          <div class="space-y-10">
            <section class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
              <div class="grid grid-cols-1 md:grid-cols-4 gap-8 items-center">
                <div class="col-span-1 flex justify-center md:justify-start">
                  <img src="${profileImageSrc}" alt="ItsMeJoji" class="w-32 h-32 md:w-full md:h-auto aspect-square object-cover rounded-full shadow-lg border-4 border-white dark:border-gray-700">
                </div>
                <div class="col-span-1 md:col-span-3 space-y-4 text-gray-600 dark:text-gray-400">
                  <h2 class="text-2xl font-bold text-black dark:text-white">About Me</h2>
                  <p>
                    Hi, I'm Joji! I'm a lifelong Pokémon fan and the creator of PokéTrainer Tools. 
                    <br><br>
                    I started this project to create tools I needeed for Pokémon games and decided it could be a resources for the community. 
                    <br><br>
                    As a solo developer, I handle everything from coding to design, and I'm always looking for ways to improve and expand the tools based on user feedback. 
                    <br><br>
                    If you got suggestions, ideas, or just want to say hi, feel free to reach out to me on <a href="https://twitter.com/ItsMeJoji" target="_blank" rel="noopener noreferrer" class="brand-link hover:underline">Twitter</a> or <a href="https://bsky.app/profile/itsmejoji.bsky.social" target="_blank" rel="noopener noreferrer" class="brand-link hover:underline">Bluesky</a>!
                    <br><br>
                    If you'd like to support the site, consider donating via Ko-Fi!
                    <a href='https://ko-fi.com/D1D2ZYR3P' target='_blank'>
                      <img height='36' style='border:0px;height:36px;' src='https://storage.ko-fi.com/cdn/kofi5.png?v=6' border='0' alt='Buy Me a Coffee at ko-fi.com' />
                    </a>
                    <br><br>
                  </p>
                </div>
              </div>
            </section>

            <section class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
              <h2 class="text-2xl font-bold text-black dark:text-white mb-4">Credits</h2>
              <div class="space-y-4 text-gray-600 dark:text-gray-400">
                <p>
                  Data and sprites are powered in part by <a href="https://pokeapi.co/" target="_blank" rel="noopener noreferrer" class="brand-link hover:underline">PokéAPI</a> and <a href="https://bulbapedia.bulbagarden.net/wiki/Main_Page" target="_blank" rel="noopener noreferrer" class="brand-link hover:underline">Bulbapedia</a>.
                </p>
                <p>
                  Site logo created by <a href="https://x.com/FortRemy" target="_blank" rel="noopener noreferrer" class="brand-link hover:underline">FortRemy</a>.
                </p>
                <p>
                  Pokémon, Pokémon character names, and related assets belong to Nintendo, GAME FREAK, Creatures, Inc., and The Pokémon Company.
                </p>
              </div>
            </section>
          </div>
        </div>
      `;
}

export function getPrivacyHtml() {
  return `
        <div class="anim-fade-in text-left max-w-3xl mx-auto">
          <h1 class="mb-8 font-extrabold tracking-tight text-black dark:text-white">Privacy Policy</h1>
          <div class="space-y-6 text-gray-600 dark:text-gray-400">
            <p>By using PokéTrainer Tools, you consent to this Privacy Policy. We value your privacy and aim to be transparent about how we operate.</p>
            
            <section>
              <h2 class="text-2xl font-bold text-black dark:text-white mb-2">Information We Collect</h2>
              <p>PokéTrainer Tools is designed as a client-side utility. Your tool inputs, hunt counters, and preferences are stored locally in your browser (via localStorage) rather than on our servers.</p>
              <br>
              <p><strong>Google Drive Sync:</strong> If you choose to enable Cloud Sync (e.g., for the Ribbon Tracker), your data is saved directly to a hidden application folder within your own Google Drive. We do not have access to your Google Drive files, and your data never touches our servers.</p>
            </section>

            <section>
              <h2 class="text-2xl font-bold text-black dark:text-white mb-2">Third-Party Advertising and Cookies</h2>
              <p>PokéTrainer Tools uses Google AdSense to display advertisements. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites on the Internet. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to PokéTrainer Tools and/or other sites on the Internet.</p>
              <br>
              <p>You may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" class="brand-link hover:underline">Google Ad Settings</a> or <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" class="brand-link hover:underline">aboutads.info</a>.</p>
            </section>

            <section>
              <h2 class="text-2xl font-bold text-black dark:text-white mb-2">Third-Party Services</h2>
              <p>Some tools fetch game and Pokémon data from <a href="https://pokeapi.co/" target="_blank" rel="noopener noreferrer" class="brand-link hover:underline">PokéAPI</a> directly from your browser. Your requests to PokéAPI are subject to their standard server logging and privacy practices.</p>
            </section>

            <section>
              <h2 class="text-2xl font-bold text-black dark:text-white mb-2">Unofficial Fan Site Disclaimer</h2>
              <p>PokéTrainer Tools is an unofficial, community-made fan resource and is not affiliated with, endorsed, or sponsored by Nintendo, GAME FREAK, Creatures, Inc., or The Pokémon Company.</p>
            </section>
          </div>
        </div>
      `;
}

export function getContactHtml(profileImageSrc = '/poketrainer-tools-logo.png') {
  return `
        <div class="anim-fade-in text-left max-w-3xl mx-auto">
          <h1 class="mb-8 font-extrabold tracking-tight text-black dark:text-white">Get in Touch with Me!</h1>
          
          <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-8 items-center">
              <div class="col-span-1 flex justify-center md:justify-start">
                <img src="${profileImageSrc}" alt="ItsMeJoji" class="w-32 h-32 md:w-full md:h-auto aspect-square object-cover rounded-full shadow-lg border-4 border-white dark:border-gray-700">
              </div>
              <div class="col-span-1 md:col-span-3 space-y-4 text-gray-600 dark:text-gray-400">
                <p class="text-lg">
                  <span class="font-bold text-gray-900 dark:text-white">PokéTrainer Tools</span> is built and maintained by a team of 1 with a huge love for Pokémon. I'm always looking for ways to improve these tools for the community!
                </p>
                <p>
                  If you have any questions, suggestions, or if you find any incorrect information on our site, please reach out! The best way to contact me is via X (formerly Twitter) or Bluesky. Send me a DM or mention me:
                </p>
                <div class="pt-2 flex flex-wrap gap-3">
                  <a href="https://x.com/itsmejoji_" target="_blank" class="inline-flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-900 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-bold rounded-xl transition-all shadow-md active:scale-95">
                    <i class="fab fa-x-twitter text-lg"></i>
                    @ItsMeJoji_
                  </a>
                  <a href="https://bsky.app/profile/itsmejoji.com" target="_blank" class="inline-flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-900 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-bold rounded-xl transition-all shadow-md active:scale-95">
                    <svg class="w-5 h-5 fill-current" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                      <path d="M120.016 137.643c72.488 56.634 116.516 162.783 135.984 213.684 19.467-50.901 63.495-157.05 135.984-213.684 46.155-36.064 120.016-52.126 120.016-6.273 0 76.54-34.965 197.669-45.961 247.923-11.233 51.341-61.942 66.822-108.625 55.451-87.16-21.228-101.414-72.336-101.414-72.336s14.254 51.108-72.903 72.336c-46.683 11.37-97.392-4.11-108.625-55.451-10.996-50.254-45.961-171.383-45.961-247.923 0-45.853 73.861-29.791 120.016 6.273z"/>
                    </svg>
                    @itsmejoji.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
}
