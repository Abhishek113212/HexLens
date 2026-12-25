# Hex Lens

Hex Lens is a Windows Chrome side panel for studying 11×11 Hex. It reads the visible Matiks dark board, shows the position and suggests moves. Pink connects left to right. Green connects top to bottom.

The main extension is version 2.7.1. It opens at D6 and can swap colours after an opponent opens at F6. Auto Play can click moves and request another duel. Leave it off for analysis and use assistance only where permitted.

## Start with local analysis

1. Download or clone this repository. Open chrome://extensions and enable Developer mode.
2. Click **Load unpacked** and select the **HexLens** subfolder. Pin Hex Lens.
3. Open the side panel on a visible board. Select your colour and scan, or pause scanning to edit cells. The local JavaScript engine works without the GPU helper.

## Optional GPU search

Install [Node.js](https://nodejs.org/) on Windows and use a GPU with OpenCL support. Obtain a compatible [KataHex build and model](https://github.com/hzyhhzy/KataGo/releases/tag/Hex_20240908) separately. This project does not distribute the external binaries or weights. Keep Windows protections enabled. If the executable is blocked, use local analysis.

- Put the OpenCL executable at Kata/engine/hex13x_opencl.exe with its required libraries alongside it.
- Put the compressed model at Kata/weights/hex27x3.bin.gz.
- Copy the extension ID from chrome://extensions. From the repository root in PowerShell run the following command with your ID.

    .\Kata\register.ps1 -ExtensionId YOUR_EXTENSION_ID

This writes a launcher and a native messaging manifest in Kata and sets the current user's Chrome host registration for com.hexlens.kata. It replaces any previous registration for that name. Register again after moving the folder. Reload the extension and reopen the panel. GPU startup can take a minute. Look for **KataHex · neural search**. Local fallback indicates that the native result was unavailable or rejected.

To uninstall, remove the extension and its registration under HKCU\Software\Google\Chrome\NativeMessagingHosts\com.hexlens.kata if it still points to this copy.

## Development

Run these offline checks from the root with Node.js.

    node opening-test.cjs
    node center-test.cjs
    node auto-test.cjs
    node swap-test.cjs
    node recovery-test.cjs
    node duel-test.cjs

The experimental-wasm folder contains the alternative 3.1 panel. Its helper uses Kata/host.cjs, search.mjs and network.mjs. It requires a separate ONNX Runtime Web distribution in Kata/runtime-web and a converted model at Kata/hex.onnx. Register that panel's ID with the -Wasm switch instead of the GPU configuration. Run node pair-test.cjs experimental-wasm to test its bridge logic.

The scanner processes visible frames locally. The native helper receives board positions and colour. Do not publish screenshots, generated host files or machine logs with bug reports.
