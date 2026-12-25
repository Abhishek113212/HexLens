# Hex Lens

[**Download Hex Lens 2.7.1 for Windows x64 (139 MB)**](https://github.com/Abhishek113212/HexLens/releases/download/v2.7.1/HexLens-2.7.1-Windows-x64.zip) · [Release notes](https://github.com/Abhishek113212/HexLens/releases/tag/v2.7.1)

Hex Lens reads an 11×11 Matiks Hex board and suggests moves in a Chrome side panel. Pink connects left to right. Green connects top to bottom. Use move assistance and automation only where permitted.

**Choose the download above for a complete installation.** It includes the Chrome extension, KataHex OpenCL engine, hex27x3 model weights and portable Node.js. GitHub’s green **Code → Download ZIP** button downloads source code only.

## See Hex Lens in action

![Live Matiks Hex board beside Hex Lens showing 47 stones and highlighting F1 for Pink](./hexlens-matiks.png)

*In this Matiks game, Hex Lens recommends **F1** for Pink because it creates two winning threats at **K2** and **K3**.*

### Reading the recommendation

The yellow cell marks the recommended move. In these two manual examples, Pink can win at **F6** and Green must play **F6** to stop Pink.

| Pink · Win in one | Green · Block an immediate win |
| :---: | :---: |
| ![Hex Lens with Pink selected and F6 highlighted to complete the left-to-right connection](./hexlens-pink.png) | ![Hex Lens with Green selected and F6 highlighted to block Pink’s connection](./hexlens-green.png) |

## From 1,200 to 3,401 in three days

I used **KataHex recommendations and Auto Play** during my ranked climb on Matiks. In three days, my rating went from **1,200 to 3,401**, a gain of **2,201 points**.

I started Hex Lens because I loved playing Hex and wanted something like the chess engines I’d seen. I had one question after a close loss. Which move did I miss?

The first challenge was getting the board into a side panel before the clock ran down. Then Matiks moved from 9×9 to 11×11, so I had to update the scanner and the engine. Once the panel could follow a game, I could see why some of my blocks came too late. I’d close one gap and my opponent would finish through another. The F1 screenshot above shows the same idea from the winning side.

I connected KataHex to my GPU for move recommendations and added Auto Play to make moves for me. Getting it to handle a full game took more work than I expected. It had to read my colour from the badge, wait for my turn and pick up the position again after a disconnect.

One rule even changed how I wanted the engine to open. Green moves first, but the second player can swap colours after that move. When Hex Lens opened at F6, my opponent could take the centre stone just by swapping. That’s why version 2.7.1 opens at D6 and takes the swap when the opponent opens at F6.

When I took this screenshot on December 25, 2026, my account was **#1 worldwide on the [Matiks Global Strategy leaderboard](https://matiks.com/leaderboard?tab=GLOBAL&category=STRATEGY)**. The screenshot shows **3,402**, one point above the three-day milestone.

![Matiks Global Strategy leaderboard on December 25, 2026 showing abhishek468 in first place with 3,402 points](./matiks-leaderboard.png)

## Before you start

You need 64-bit Windows and Google Chrome. GPU analysis also requires an OpenCL-compatible GPU and its drivers. You can use basic local analysis without setting up the GPU helper.

## Install on Windows

1. **Extract the ZIP.** Right-click the downloaded file, choose **Extract All** and select a permanent location. Open the extracted **HexLens-Windows** folder. You should see **Setup.cmd**, **HexLens** and **Kata** together. Keep them together.
2. **Open Chrome’s extensions page.** Paste `chrome://extensions` into the address bar and press Enter. Turn on **Developer mode** in the upper right.
3. **Load the extension.** Click **Load unpacked**. Select the inner **HexLens** folder containing `manifest.json`. The Hex Lens card should appear.
4. **Copy the extension ID.** On the Hex Lens card, copy the 32 lowercase letters after **ID**. If needed, click **Details** to find it.
5. **Connect KataHex.** In the outer **HexLens-Windows** folder, double-click **Setup.cmd**. Paste the ID into the prompt and press Enter. Wait for **Registered**. This replaces the current Windows user’s `com.hexlens.kata` Chrome registration. Skip this step for basic local analysis.
6. **Reload and pin.** Back at `chrome://extensions`, click the circular reload arrow on the Hex Lens card. Open Chrome’s puzzle-piece menu and pin **Hex Lens**.

## Run your first analysis

1. Open a Matiks Hex board where assistance is allowed. Keep the entire dark 11×11 board visible.
2. Click the **Hex Lens** toolbar icon on that tab. Select **Pink** or **Green** to match the badge beside your name.
3. Leave **Auto scan** enabled or click **Scan now**. Check that the side panel matches the board. To set up a practice position manually, pause Auto scan and click cells to cycle their colours.
4. Look for a highlighted coordinate when it is your turn. **KataHex · neural search** confirms the GPU engine supplied that move. Opening rules and immediate tactical moves can appear instead. Suggestions are estimates.

> **First launch can take several minutes.** KataHex tunes OpenCL for your GPU. Our first test on Intel UHD Graphics took about seven minutes. Keep the panel open while it initializes.

**Auto Play** starts off. In games that permit automation, keep the player badge visible and use the toolbar icon for direct capture. Click **Auto Play** to start or stop. Leave **New duel after every game** unchecked unless you want to keep playing. **Share tab** supports analysis only.

## Troubleshooting

| Symptom | What to do |
| --- | --- |
| Chrome cannot find the manifest | Extract the ZIP first and select the inner `HexLens` folder. |
| Setup.cmd is missing | Use the Windows download at the top of this page. If Windows hides extensions, look for **Setup** in the outer folder. |
| Waiting for a board | Keep Matiks in the foreground, click the extension icon and fit the entire board on screen. For analysis, try **Share tab** and select only the game tab. |
| Local fallback persists | After initial tuning, check the extension ID, run **Setup.cmd** again and reload the extension. Confirm your graphics driver supports OpenCL. |
| Windows blocks the unsigned engine | Keep security protections enabled. Use basic local analysis if the GPU helper cannot start. |
| You moved the folder | Load the extension from its new location and repeat setup with the current ID. |

## Privacy and removal

The local helper receives board positions and the selected colour. To uninstall, remove Hex Lens from Chrome. If the registry key `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.hexlens.kata` still points to this installation, remove that registration before deleting the extracted folder.

## Credits

[KataHex and hex27x3 weights](https://github.com/hzyhhzy/KataGomo_fork/releases/tag/Hex_20240812) by HZY (hzyhhzy), based on [KataGo](https://github.com/lightvector/KataGo) by David Wu (lightvector) and contributors. [Node.js](https://nodejs.org/) by the Node.js contributors. See the Windows package’s **Notices** folder for upstream notices.

## Development

For a source checkout, install Node.js separately. The local JavaScript engine works directly from the HexLens folder. For GPU search, use the Windows package above.

Run these offline checks from the root with Node.js.

    node opening-test.cjs
    node center-test.cjs
    node auto-test.cjs
    node swap-test.cjs
    node recovery-test.cjs
    node duel-test.cjs

The experimental-wasm folder contains the alternative 3.1 panel. Its helper uses Kata/host.cjs, search.mjs and network.mjs. It requires a separate ONNX Runtime Web distribution in Kata/runtime-web and a converted model at Kata/hex.onnx. Use Kata/register.ps1 with -ExtensionId and -Wasm for that panel. Run node pair-test.cjs experimental-wasm to test its bridge logic.
