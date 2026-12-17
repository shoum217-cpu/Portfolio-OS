# AFTERHOURS

**Live Website:** https://itsmeshoum.vercel.app/

Shoumil Mandal’s personal developer workspace. Projects, research, student leadership, and ways to connect are organized as desktop apps.

## Run locally

From this folder, run `python -m http.server 4173 --bind 127.0.0.1` and open http://127.0.0.1:4173/. There are no package dependencies. Serve over loopback so that storage and calendar navigation behave consistently.

## Personalize

Edit `profile.js` to add approved identity, socials, case files, contact details, and related content. GitHub and LinkedIn links appear in Socials when their records include valid URLs. Project records have example field names in comments. Only evidence designated public is rendered in Results. Add approved assets under `assets/` and use relative URLs. The workspace clock defaults to the visitor’s browser time zone until an owner time zone is set.

Change `enabledApps` in `profile.js` to activate apps when their content is ready. The Field Notes route is intentionally marked noindex until approved articles are available. Add canonical URLs and a sitemap once the public site address is chosen. The preview has no analytics.

Open apps from the desktop shortcuts, centered dock, or Start menu. Select a dock icon to open or bring forward its window, or select it again while active to minimize. Show Desktop hides visible windows and restores them on the next press. Drag a window by its title bar on desktop. Use Ctrl+K or Command+K for search.

The desktop starts without an open app. The About Me sticky note, desktop app, and system bar open the same profile. The wallpaper cycles through five nature scenes every 70 seconds while the page is visible. Move any app window by its title bar, or resize it from its bottom-right grip. With keyboard focus on the grip, use the arrow keys to resize and hold Shift for smaller steps.

## Music and Games

Music opens from the dock or Start menu. The Spotify preview player is opt-in and accepts public Spotify share links. Its playback length is controlled by Spotify. With Spotify Premium connected, Previous and Next control tracks inside the playing album or playlist. For local music, choose a folder or select multiple files. Local Next and Previous start the selected track immediately. The queue is held only for the current page session and local files are never uploaded.

The desktop companion opens the portfolio assistant. It answers from `profile.js` and can open local apps and case files. Messages stay in memory for the current page session. The assistant uses local matching and does not require an external AI service.

To enable full Spotify browser playback, in-app search, and account playlists, register the exact page URL (including its trailing slash) as a redirect in your Spotify app, then set its public client ID in `profile.js`. The production redirect URL is `https://itsmeshoum.vercel.app/`. The local redirect is `http://127.0.0.1:4173/`. The site uses PKCE and never requires a client secret. Full playback needs an eligible Premium account, and account access depends on the Spotify app’s permissions. Without configuration, catalog search opens Spotify’s website and share links use the embedded preview. See [Spotify’s browser authorization guide](https://developer.spotify.com/personal/documentation/web-api/tutorials/user-authorization-with-pkce) and [Web Playback SDK](https://developer.spotify.com/personal/documentation/web-playback-sdk).

Fall Line fills the Games window, which uses the same move, resize, minimize, maximize, and close controls as other apps. Click the turret to start, move the mouse to aim, and click anywhere in the playfield to fire. On touch screens, tap to aim and fire. You can also use the arrow keys and Space, or press M to mute.

Desktop shortcuts can be reordered by dragging. Sticky notes and UI preferences are stored in the current browser and can be cleared or reset from Whiteboard. Hover over or focus the companion to reveal Reset position.

## Public Launch

AFTERHOURS is live and publicly accessible at:

**https://itsmeshoum.vercel.app/**

The website is hosted on Vercel and deployed directly from the `main` branch of the [Portfolio-OS GitHub repository](https://github.com/shoum217-cpu/Portfolio-OS).

The project uses a static configuration with no build step or environment variables. The repository root contains `index.html` and `vercel.json`.

For deployment configuration, see [Vercel’s static site build settings](https://vercel.com/docs/builds/configure-a-build).