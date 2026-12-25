<h1 align="center">🏆 World Rank #1 on Matiks · Global Strategy</h1>

<p align="center">
  <strong>Hex Lens</strong> · An 11×11 Hex analysis panel for Chrome<br>
  I reached first place using <strong>KataHex recommendations and Auto Play</strong>.
</p>

<p align="center">
  <img src="./matiks-leaderboard.png" width="650" alt="Matiks Global Strategy podium showing abhishek468 in first place with a rating of 3,402">
  <br>
  <sub><a href="https://matiks.com/leaderboard?tab=GLOBAL&amp;category=STRATEGY">Matiks Global Strategy</a> · December 25, 2026 · Rating at capture <strong>3,402</strong></sub>
</p>

<p align="center">
  <strong>1,200 → 3,401</strong> &nbsp; · &nbsp; <strong>+2,201 rating points</strong> &nbsp; · &nbsp; <strong>3 days</strong>
</p>

<p align="center">
  <a href="https://github.com/Abhishek113212/HexLens/releases/download/v2.7.1/HexLens-2.7.1-Windows-x64.zip"><strong>Download Hex Lens 2.7.1 for Windows x64 (139 MB)</strong></a><br>
  <a href="#see-hex-lens-in-action">Screenshots</a> &nbsp; · &nbsp;
  <a href="#from-1200-to-3401-in-three-days">My story</a> &nbsp; · &nbsp;
  <a href="#install-on-windows">Installation</a> &nbsp; · &nbsp;
  <a href="#troubleshooting">Troubleshooting</a> &nbsp; · &nbsp;
  <a href="https://github.com/Abhishek113212/HexLens/releases/tag/v2.7.1">Release notes</a>
</p>

## See Hex Lens in action

Hex Lens reads the board from your Matiks tab, mirrors it in Chrome’s side panel and highlights a suggested move in yellow. Pink connects **left to right**. Green connects **top to bottom**.

![Live Matiks board with Hex Lens highlighting F1 for Pink](./hexlens-matiks.png)

**Why F1?** It gives Pink two ways to finish. If Green blocks K2, Pink can play K3. If Green blocks K3, Pink can play K2.

<details>
<summary><strong>Compare two positions where the same cell wins or saves the game</strong></summary>

In the first example, F6 completes Pink’s connection. In the second, F6 is Green’s only move to prevent an immediate loss.

| Pink · Win in one | Green · Block the win |
| :---: | :---: |
| ![Pink wins at F6](./hexlens-pink.png) | ![Green blocks at F6](./hexlens-green.png) |

</details>

## From 1,200 to 3,401 in three days

After a close loss, I kept asking myself *which move did I miss?* I wanted the kind of analysis I’d seen chess players get from their engines, right beside my Hex board.

**Reading the board.** My first challenge was getting the position into Chrome’s side panel before the clock ran down. Then Matiks switched from 9×9 to 11×11. Reworking the scanner and engine gave me a way to study a pattern I kept missing. I’d block one gap, only to watch my opponent finish through another. The F1 screenshot above shows that pattern from the winning side.

**Playing a full game.** I connected KataHex to my GPU for recommendations and built Auto Play to make moves for me. It had to read my colour from the player badge, wait for my turn and recognise the board after a disconnect.

**Rethinking the opening.** Green moves first, but the second player can swap colours after the opening move. When my engine opened at F6, my opponent could claim the centre just by swapping. That’s why version 2.7.1 opens at D6 and takes the swap when the opponent opens at F6.

**Reaching the podium.** With KataHex and Auto Play, my rating climbed from 1,200 to 3,401 in three days. By the time I took the screenshot above, my account was first on the global Strategy leaderboard at 3,402.

## Install on Windows

[**Download the complete Windows ZIP**](https://github.com/Abhishek113212/HexLens/releases/download/v2.7.1/HexLens-2.7.1-Windows-x64.zip) · Includes the extension, KataHex, hex27x3 weights and portable Node.js. GitHub’s **Code → Download ZIP** contains only the source.

You’ll need **64-bit Windows and Chrome**. For GPU search, you’ll also need an OpenCL-compatible GPU and drivers. For basic local analysis, skip steps 4 and 5.

1. **Extract the ZIP.** Right-click the downloaded file, choose **Extract All** and select a permanent location. Open the extracted **HexLens-Windows** folder. You should see **Setup.cmd**, **HexLens** and **Kata** together. Keep them together.
2. **Open Chrome’s extensions page.** Paste `chrome://extensions` into the address bar and press Enter. Turn on **Developer mode** in the upper right.
3. **Load the extension.** Click **Load unpacked**. Select the inner **HexLens** folder containing `manifest.json`. The Hex Lens card should appear.
4. **Copy the extension ID.** On the Hex Lens card, copy the 32 lowercase letters after **ID**. If needed, click **Details** to find it.
5. **Connect KataHex.** In the outer **HexLens-Windows** folder, double-click **Setup.cmd**. Paste the ID into the prompt and press Enter. Wait for **Registered**. This replaces the current Windows user’s `com.hexlens.kata` Chrome registration. Skip this step for basic local analysis.
6. **Reload and pin.** Back at `chrome://extensions`, click the circular reload arrow on the Hex Lens card. Open Chrome’s puzzle-piece menu and pin **Hex Lens**.

## Run your first analysis

> Use move assistance and automation only where permitted.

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

The `experimental-wasm` folder contains the alternative 3.1 panel. Its helper uses Kata/host.cjs, search.mjs and network.mjs. It requires a separate ONNX Runtime Web distribution in Kata/runtime-web and a converted model at Kata/hex.onnx. Use Kata/register.ps1 with -ExtensionId and -Wasm for that panel. Run node pair-test.cjs experimental-wasm to test its bridge logic.
