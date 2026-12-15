# TimeJump

Paste a YouTube comment once and jump between its timestamps while you watch. TimeJump works locally with no server, account, API key, npm installation or build step.

## 1. Start for free on Chrome, Edge or Brave

**For your own computer, use Load unpacked.** No Google developer registration or hosting is needed. A public Chrome Web Store listing requires a paid developer registration. You can still make the extension free for users.

1. Unzip **TimeJump.zip** into a permanent folder such as Documents/TimeJump. For development, use **TimeJump-source.zip** or the existing project folder instead. Load only one copy at a time.
2. Open that folder. You should see manifest.json, content.js and icons directly inside it. If you see another folder, go one level deeper.
3. Open the appropriate address in a new desktop browser tab.

   | Browser | Extensions page |
   | --- | --- |
   | Google Chrome | `chrome://extensions` |
   | Microsoft Edge | `edge://extensions` |
   | Brave | `brave://extensions` |

4. Enable **Developer mode**. In Edge the switch may be in the left sidebar.
5. Click **Load unpacked** and select the folder containing manifest.json. Select the folder itself, not a ZIP or an individual file.
6. Confirm TimeJump appears and is enabled. In the browser's Extensions menu, pin TimeJump or choose Show in toolbar.
7. Refresh any existing YouTube tabs. Open a normal video with a URL like `https://www.youtube.com/watch?v=VIDEO_ID`. Allow YouTube site access if prompted.
8. Look for the gradient skip button in the lower right. Keep the folder in place. Moving or deleting it can break the installation.

[Chrome's unpacked installation guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)

## 2. First test in two minutes

Use a regular recorded video longer than 90 seconds. Click the skip button, choose **Paste timestamps** and paste this example.

```text
Java foundations
[0:00] - Introduction
0:15 Classes: first example
Objects
Anonymous objects | 1:10
0:40 – Creating an object
```

1. Check the preview shows **4 timestamps found, 2 sections**. Save.
2. Expect 0:00, 0:15, 0:40 and 1:10 in that order. Pause the video, click 0:40 and check playback resumes there.
3. Search for `anonymous`, check only one result remains, then clear the search. Drag YouTube's playback slider past 1:10 and watch the blue highlight move.
4. Click the pencil to edit. **+ Add timestamps** opens the same text with the cursor at the end. Append a new line, then save. Cancel leaves stored text unchanged.
5. Drag the blue button to another corner and reload. Reopen it to verify both the position and list survived.

**Parsing rules.** Use one timestamp per line, at either end. Seconds need two digits. With hours, minutes also need two digits and must be below 60. Minute-only values may exceed 59. Brackets are optional. A time alone gets the title “Untitled”. A nonempty line without a recognized edge timestamp sets the heading for subsequent entries. Blank lines are ignored. Only headings with entries appear. Sorting is global, so a heading may repeat. Equal times retain their original order. The last matching row is active and navigation skips duplicate times.

## 3. Controls and backups

| Action | How |
| --- | --- |
| Open or minimize | Click the skip button, Alt+T, or use the minus button. Esc closes the open panel. |
| Previous / next | Alt+[ or Alt+] on the watch page, or the footer buttons. Previous goes to the preceding distinct chapter. |
| Browser-level shortcuts | Alt+Comma and Alt+Period. Use Option on a Mac. Change bindings at `chrome://extensions/shortcuts` or the browser's extension shortcuts screen. |
| Keyboard navigation | Tab or Shift+Tab, then Enter or Space. Focus the floating button and use arrow keys to move it. |
| Hide or restore the icon | Open the toolbar popup and change **Show floating icon on YouTube**. The popup works with the icon hidden. |
| Export | Settings (sliders) → Export JSON. Save timejump.json somewhere private. |
| Restore | Settings (sliders) → Import JSON → choose the backup → Confirm. Imported lists come first and replace matching IDs. Older lists may be removed. |
| Delete | Settings (sliders) → Delete this video's list or Clear all → Confirm. Clear all leaves icon preferences and exported files intact. |

[Chrome commands](https://developer.chrome.com/docs/extensions/reference/api/commands#supported-keys) do not accept bracket keys. TimeJump handles the physical bracket keys on YouTube and declares valid alternatives through the commands API. Browser or system shortcuts may take priority. Use the buttons when typing or if a shortcut is reserved.

**Storage limit.** Saving or reopening a saved video makes it most recent. Saving a 101st distinct video evicts the least recently used list and displays a notice. Back up before testing this. Storage is per browser profile. Uninstalling, clearing extension data or changing extension IDs can lose lists. A browser storage quota also applies. A backup contains raw pasted text, titles and IDs. Treat it as private.

## 4. Firefox temporary installation

1. Use desktop Firefox 140 or newer. Extract **TimeJump-Firefox.zip** into a separate folder. It already contains the Firefox version of manifest.json.
2. From source instead, copy the project into a separate folder and replace that copy's manifest.json with manifest.firefox.json, renamed to manifest.json. Keep the Chrome original.
3. Open `about:debugging#/runtime/this-firefox` → **This Firefox** → **Load Temporary Add-on**.
4. Select the Firefox folder's **manifest.json**. Allow YouTube site access in the Extensions menu or add-on permissions if needed.
5. Refresh YouTube and run section 2. Use **Reload** on the debugging page after changes. Temporary installation ends on browser restart. Export your lists before removing it.
6. For permanent distribution use [Mozilla add-on signing](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/). Choose your own stable Gecko ID before your first submission.

[Firefox temporary installation](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/)

## 5. Safari conversion on a Mac

1. Install full Xcode, open it once and finish setup. Extract **TimeJump.zip**. Use the folder containing the Chrome manifest, without tests.
2. Open Terminal. Run the following with your actual folder path. You can drag a folder from Finder into Terminal to insert its path.

   ```sh
   xcrun safari-web-extension-packager "$HOME/Documents/TimeJump"
   ```

   On older Xcode versions use the earlier tool name if available.

   ```sh
   xcrun safari-web-extension-converter "$HOME/Documents/TimeJump"
   ```

3. Follow the prompts, choose an output location and open the generated project. Review compatibility warnings, especially background scripts and commands. If the packager reports service worker issues, try a copy using the Firefox background scripts declaration without browser_specific_settings.
4. Select the macOS app scheme and My Mac in Xcode. Configure Signing & Capabilities with your team and unique bundle IDs as needed. Build and run with Command+R.
5. For unsigned local development, enable developer features in Safari Settings → Advanced and allow unsigned extensions in the developer settings if necessary. This permission may reset on restart.
6. Open Safari Settings → Extensions, enable TimeJump and allow access to YouTube. Refresh the watch page. Test the panel, toolbar and keyboard separately. Safari may reserve shortcuts.
7. For iPhone or iPad use the generated iOS app target, signing and a device or simulator. A desktop ZIP cannot be installed directly on iOS. The mobile YouTube website is supported by the URL matcher. The native YouTube app is outside the extension's scope.

[Apple packaging documentation](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari)

## 6. Modify the code and see changes

1. Export your lists. Make a working copy of the source folder and keep the original as a backup. Open the working folder in VS Code with **File → Open Folder**. Load this same folder unpacked.
2. Open the file matching the change below. Save with Command+S or Ctrl+S.
3. For example, in background.js change `const MAX_VIDEOS = 100;` to `const MAX_VIDEOS = 125;`. Use a positive integer. Raising the cap cannot recover previously evicted lists. Lowering it can discard lists on the next write.
4. To change the accent, edit `--blue` in content.css for both themes. The launcher uses icons/128.png. The editable vector is icons/mark.svg. For width, change 354px in the panel and popup rules. The launcher size also appears in content.js positioning calculations.
5. To add a new separator, update the separator expression in parser.js. Add the same character to the delimiters test in tests/parser.test.js and run section 7.
6. On the extensions page click **Reload** on TimeJump's card. Refresh the YouTube tab separately and reopen the popup. For Firefox, reload the temporary add-on or repackage the changed files and extract them over the test copy.
7. Repeat section 2. Check the extension card for errors. Use YouTube's developer console for the content script, Inspect on the popup for popup errors and the service worker link on the extension card for background errors.
8. When ready to share an update, increment version in **both** manifests, rerun tests and recreate the packages. Keep the same store listing and extension ID.

| File | Where to change behavior |
| --- | --- |
| manifest.json / manifest.firefox.json | Permissions, version, shortcuts, icons, script order. Firefox uses background scripts and Gecko settings. |
| parser.js | Pure parseTimestamps(raw) function returning seconds, label, title and section. |
| background.js | Limit, serialized storage updates, backup validation, command forwarding. |
| content.js | Watch navigation, single Shadow DOM host, drag, shortcuts, ad checks, player selection and seeking. |
| ui.js | Shared panel views, search, live preview, binary search for the active row, import and export. |
| content.css | Panel geometry, focus, motion and theme. |
| popup.html / popup.js | Toolbar entry point, active tab messages and icon preference. |
| icons/ | Replace the four PNGs with matching square pixel sizes. |
| tests/ | Node tests for parser, storage, manifests and simulated YouTube behavior. |
| PRIVACY.md | Review whenever data handling changes. |

## 7. Automated tests and manual checks

For automated tests only, install [Node.js](https://nodejs.org/) 20 or newer. Open a terminal in the source folder. No dependencies to install.

```sh
node --test tests/*.test.js
```

On shells that do not expand wildcards, run `node --test`. The tests simulate browser storage and video APIs. They do not open YouTube or validate real browser rendering.

- [ ] Navigate from video A to B through a YouTube link without refreshing. Confirm B has its own list. Return to A and verify its list.
- [ ] Test both www.youtube.com and m.youtube.com where available. Leave /watch for Home or Shorts and verify the icon disappears.
- [ ] During an ad or live stream check that seeking fails gracefully. After the ad ends retry on the main video.
- [ ] Paste a long list. Play across a boundary and verify the active row scrolls into view. Check light and dark themes, keyboard focus, minimize and Esc.
- [ ] Disable the icon. Seek and edit through the popup. Re-enable it and check the panel mirrors changes.
- [ ] Export a backup, delete one list and restore it. Test Clear all in a disposable profile. Invalid JSON should leave data unchanged.
- [ ] In a disposable profile save 100 videos, revisit the first, then save a 101st. Verify the second was evicted and a notice appeared. For a quick test set the limit to two and use three videos, then restore 100.

**Troubleshooting.** Missing icon? Check the URL has /watch and v=, site access, popup preference and page refresh. Wrong list? Verify the current video ID and close any stale popup. No seek? Wait until ads finish and the recorded video has loaded. The browser may require a manual Play click. Fullscreen players can cover the floating button. Use the toolbar after leaving fullscreen. The extension never adds chapters to YouTube itself.

## 8. Create release ZIPs

On macOS or Linux, run this in the source folder with the zip utility installed.

```sh
sh package.sh
```

The dist folder gets **TimeJump.zip** for Chrome, Edge, Brave and Safari conversion, **TimeJump-Firefox.zip** for Firefox and **TimeJump-source.zip** for developers. The script replaces those output ZIPs. No packaging step is needed to run from source.

On Windows, create an empty release folder. Copy manifest.json, background.js, content.js, content.css, parser.js, ui.js, popup.html, popup.js and icons into it. Select **the contents** of this folder and compress to a ZIP. Open the archive and check manifest.json is at its root. For Firefox substitute its manifest as described in section 4.

## 9. Free sharing and Chrome Web Store publishing

### No-cost option

For personal use, stop after section 1. To share source with a trusted tester, send the release ZIP privately with section 1. For optional public sharing, create a GitHub repository, choose **Releases → Draft a new release**, add a version tag such as v1.0.0, attach the clean release ZIP and installation instructions, then publish only if you intend public access. Review files first and exclude personal backups. Recipients must extract and load it manually. Subsequent updates require replacing files and reloading. Hosting a ZIP does not give one-click Chrome installation or automatic updates.

### Official Google listing

1. Test the clean Chrome release in a separate profile. Check the extension name, version and contact information. Enable two-step verification for the Google account you plan to keep.
2. Open the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole). Sign in, accept the agreement, complete requested identity and contact details and pay Google's **one-time registration fee** if you have no developer account. Check the amount displayed before paying. There is no need to buy a server.
3. Prepare a short description, detailed usage instructions, the 128px icon, a real screenshot of the panel in use and any promotional assets requested by the dashboard. Use a test video and remove personal information. Follow the current dashboard dimensions.
4. Review PRIVACY.md, add a working contact address and publish that notice at a publicly accessible URL. A public GitHub Pages site can host it for free. Create a public repository, add the reviewed notice as index.md, select Settings → Pages → Deploy from a branch → main → root → Save. Open the resulting site signed out to verify access. Publish only the notice if the source is private.
5. In the dashboard choose **New item** and upload **TimeJump.zip**. Do not upload the source or Firefox ZIP. Fix any validation errors before proceeding.
6. Complete Store listing with description, category, language, icon and screenshots. Describe the single purpose as saving and navigating user-pasted timestamps on YouTube.
7. Complete Privacy practices accurately. Explain that storage holds lists and icon preferences locally. YouTube host access allows watch-page detection and interaction with the player. State that the extension uses no remote code. Review the actual data disclosures and paste the privacy notice URL.
8. Under Distribution select the desired regions and visibility. Public is discoverable, unlisted is accessible to anyone with the link, and private is for eligible restricted audiences. Choose a free listing. Check current restrictions before selecting visibility.
9. Add reviewer instructions using section 2, preview the listing and submit for review. Review time and approval are up to Google. After approval publish if manual publishing is enabled, then test the store installation from its listing URL.
10. For updates, increase the version, package again and upload the new ZIP to the **existing item**. Review disclosures and submit again. Export local data before switching from unpacked to store installation because IDs can differ.

[Registration](https://developer.chrome.com/docs/webstore/register) · [Publishing workflow](https://developer.chrome.com/docs/webstore/publish) · [Listing requirements](https://developer.chrome.com/docs/webstore/program-policies/listing-requirements/)
