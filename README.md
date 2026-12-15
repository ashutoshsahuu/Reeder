# TimeJump

Turn a list of YouTube timestamps into a searchable chapter menu. Paste times from a comment, the video description, or your own notes once. When you reopen the video, TimeJump brings your list back.

[Install](#installation) · [Try an example](#how-to-use-timejump) · [Keyboard shortcuts](#keyboard-shortcuts) · [Backups](#backups-and-privacy)

## What it does

- Jump to any chapter from a floating panel or the browser toolbar.
- Search by title, section, or time. The current chapter stays highlighted as the video plays.
- Save separate lists for up to **100 videos** in your browser profile.
- Drag the floating button out of the way or hide it and use the toolbar instead.

TimeJump works with timestamps you provide. It doesn't scan comments, transcribe audio, or generate chapters from a video link.

## How it works

1. **Identify the video.** TimeJump reads the video ID from the `v` parameter of a YouTube watch URL. When you switch videos, it loads the matching list from local storage.
2. **Parse the text.** It finds a time at the beginning or end of each line, converts it to seconds, and sorts the entries. A line without a time becomes a section heading. Blank lines are ignored.
3. **Control playback.** Clicking a chapter sets the YouTube player's playback position and resumes a paused video. As playback advances, the panel highlights the most recent timestamp and scrolls it into view.

TimeJump uses plain JavaScript and Manifest V3. It runs locally without an account, server, API key, or build step.

## Installation

### Chrome, Edge, and Brave

1. Open [TimeJump.zip](dist/TimeJump.zip) on GitHub and click **Download raw file**. Extract it into a folder you plan to keep. If you already cloned this repository, you can use the project root directly.
2. Open your browser's extensions page using the address below.

   | Browser | Address |
   | --- | --- |
   | Chrome | `chrome://extensions` |
   | Edge | `edge://extensions` |
   | Brave | `brave://extensions` |

3. Enable **Developer mode** and click **Load unpacked**.
4. Select the folder that directly contains `manifest.json`. Keep that folder in place after installation.
5. Pin TimeJump from the browser's Extensions menu for easy access. Refresh any open YouTube tabs and allow access to YouTube if prompted.

### Firefox 140 or newer

1. Download [TimeJump-Firefox.zip](dist/TimeJump-Firefox.zip) and extract it into a separate folder.
2. Open `about:debugging#/runtime/this-firefox` and click **Load Temporary Add-on**.
3. Select `manifest.json` inside the extracted Firefox folder. Allow access to YouTube if prompted, then refresh the video page.

This installation lasts until Firefox restarts. See [Mozilla's temporary installation guide](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/) for details.

### Safari

Safari requires a Mac and Xcode to package the extension. Expand the conversion guide below for the steps.

<details>
<summary>Convert TimeJump for Safari on macOS</summary>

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

</details>

## How to use TimeJump

1. Open a recorded YouTube video longer than 90 seconds.
2. Click the round blue skip button in the lower-right corner or open TimeJump from the browser toolbar.
3. Choose **Paste timestamps** and paste this example.

   ```text
   Java basics
   [0:00] - Introduction
   0:15 Classes and objects

   Practice
   0:40 – Creating an object
   Anonymous objects | 1:10
   ```

4. Check that the preview shows **4 timestamps found, 2 sections**, then click **Save**.
5. Click **Creating an object** to jump to 0:40. Search for `anonymous` to find the final chapter.
6. Reopen the same video to see your saved list. Use the pencil or **+ Add timestamps** to edit it.

**Using your own notes:** Put one timestamp per line. Use `M:SS`, `MM:SS`, or `H:MM:SS`, with optional brackets. For example, `[04:12:30] - Jagged arrays` and `Jagged arrays | 04:12:30` both work.

### Keyboard shortcuts

| Action | Shortcut |
| --- | --- |
| Open or minimize the panel | `Alt+T` |
| Previous chapter | `Alt+[` or `Alt+Comma` |
| Next chapter | `Alt+]` or `Alt+Period` |
| Close the panel | `Esc` |
| Move the floating button | Focus it with `Tab`, then use the arrow keys |

On macOS, use **Option** for Alt. The bracket shortcuts work on the watch page. If your browser reserves a shortcut, use the panel buttons or change the browser commands in your extension shortcut settings.

## Backups and privacy

TimeJump saves your video IDs, titles, pasted text, and preferences in the current browser profile. It doesn't send your lists to a server. See the [privacy notice](PRIVACY.md).

Saving or reopening a video marks its list as recently used. **Saving a 101st video removes the least recently used list.** Export a backup before switching profiles, uninstalling, or clearing extension data.

Open **Settings** using the sliders icon.

- **Export JSON** saves all lists to `timejump.json`.
- **Import JSON** merges a backup with your lists. Imported entries replace matching videos, and the 100-video limit still applies.
- **Delete this video's list** removes the current list. **Clear all** removes every saved list after confirmation.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| The floating button is missing | Open a regular YouTube `/watch?v=…` page, refresh it, and check site access. In the toolbar popup, enable **Show floating icon on YouTube**. |
| Save is disabled | Include at least one valid time. Write `1:05` instead of `1:5`. |
| A chapter won't play | Wait for ads to finish and the video to load. Check that the timestamp is within the video's duration. Shorts and live streams are unsupported. |
| An update isn't showing | Reload TimeJump on the extensions page, then refresh the YouTube tab. |

## Developer resources

<details>
<summary>Modify, test, and package the extension</summary>

### Modify the code and see changes

1. Export your lists. Make a working copy of the source folder and keep the original as a backup. Open the working folder in VS Code with **File → Open Folder**. Load this same folder unpacked.
2. Open the file matching the change below. Save with Command+S or Ctrl+S.
3. For example, in background.js change `const MAX_VIDEOS = 100;` to `const MAX_VIDEOS = 125;`. Use a positive integer. Raising the cap cannot recover previously evicted lists. Lowering it can discard lists on the next write.
4. To change the accent, edit `--blue` in content.css for both themes. The launcher uses icons/128.png. The editable vector is icons/mark.svg. For width, change 354px in the panel and popup rules. The launcher size also appears in content.js positioning calculations.
5. To add a new separator, update the separator expression in parser.js. Add the same character to the delimiters test in tests/parser.test.js and run the tests below.
6. On the extensions page click **Reload** on TimeJump's card. Refresh the YouTube tab separately and reopen the popup. For Firefox, reload the temporary add-on or repackage the changed files and extract them over the test copy.
7. Repeat [the usage example](#how-to-use-timejump). Check the extension card for errors. Use YouTube's developer console for the content script, Inspect on the popup for popup errors and the service worker link on the extension card for background errors.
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

### Automated tests and manual checks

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

### Create release ZIPs

On macOS or Linux, run this in the source folder with the zip utility installed.

```sh
sh package.sh
```

The dist folder gets **TimeJump.zip** for Chrome, Edge, Brave and Safari conversion, **TimeJump-Firefox.zip** for Firefox and **TimeJump-source.zip** for developers. The script replaces those output ZIPs. No packaging step is needed to run from source.

On Windows, create an empty release folder. Copy manifest.json, background.js, content.js, content.css, parser.js, ui.js, popup.html, popup.js and icons into it. Select **the contents** of this folder and compress to a ZIP. Open the archive and check manifest.json is at its root. For Firefox, copy manifest.firefox.json into the release folder as manifest.json, replacing the Chrome manifest.

</details>

<details>
<summary>Share or publish TimeJump</summary>

### No-cost option

For personal use, stop after [the installation steps](#installation). To share source with a trusted tester, send the release ZIP privately with [the installation steps](#installation). For optional public sharing, create a GitHub repository, choose **Releases → Draft a new release**, add a version tag such as v1.0.0, attach the clean release ZIP and installation instructions, then publish only if you intend public access. Review files first and exclude personal backups. Recipients must extract and load it manually. Subsequent updates require replacing files and reloading. Hosting a ZIP does not give one-click Chrome installation or automatic updates.

### Official Google listing

1. Test the clean Chrome release in a separate profile. Check the extension name, version and contact information. Enable two-step verification for the Google account you plan to keep.
2. Open the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole). Sign in, accept the agreement, complete requested identity and contact details and pay Google's **one-time registration fee** if you have no developer account. Check the amount displayed before paying. There is no need to buy a server.
3. Prepare a short description, detailed usage instructions, the 128px icon, a real screenshot of the panel in use and any promotional assets requested by the dashboard. Use a test video and remove personal information. Follow the current dashboard dimensions.
4. Review PRIVACY.md, add a working contact address and publish that notice at a publicly accessible URL. A public GitHub Pages site can host it for free. Create a public repository, add the reviewed notice as index.md, select Settings → Pages → Deploy from a branch → main → root → Save. Open the resulting site signed out to verify access. Publish only the notice if the source is private.
5. In the dashboard choose **New item** and upload **TimeJump.zip**. Do not upload the source or Firefox ZIP. Fix any validation errors before proceeding.
6. Complete Store listing with description, category, language, icon and screenshots. Describe the single purpose as saving and navigating user-pasted timestamps on YouTube.
7. Complete Privacy practices accurately. Explain that storage holds lists and icon preferences locally. YouTube host access allows watch-page detection and interaction with the player. State that the extension uses no remote code. Review the actual data disclosures and paste the privacy notice URL.
8. Under Distribution select the desired regions and visibility. Public is discoverable, unlisted is accessible to anyone with the link, and private is for eligible restricted audiences. Choose a free listing. Check current restrictions before selecting visibility.
9. Add reviewer instructions using [the usage example](#how-to-use-timejump), preview the listing and submit for review. Review time and approval are up to Google. After approval publish if manual publishing is enabled, then test the store installation from its listing URL.
10. For updates, increase the version, package again and upload the new ZIP to the **existing item**. Review disclosures and submit again. Export local data before switching from unpacked to store installation because IDs can differ.

[Registration](https://developer.chrome.com/docs/webstore/register) · [Publishing workflow](https://developer.chrome.com/docs/webstore/publish) · [Listing requirements](https://developer.chrome.com/docs/webstore/program-policies/listing-requirements/)

</details>
