See the repository README for setup. Open the Matiks game and click the Hex Lens toolbar icon. Select the side
you want to analyze. If needed click Share tab and select only Matiks.
Pause Auto scan before editing. Compare the live preview before relying on it.
The panel sends 121 cells, allowed moves and your selected side to the local helper.
The helper exits when Chrome closes its connection. No server is needed.
The first move can take several seconds. Neural search targets 1.75 seconds with a 32 visit cap. Local forced lines and solved endings take priority.
Local fallback means the neural result was unavailable or failed tactical checks.
Search results are estimates. Use only where assistance is permitted.
Engine source and model release https://github.com/hzyhhzy/KataGomo_fork/releases/tag/Hex_20240812

11x11 Auto Play starts off. Use only in games that allow automated moves.
Open the active game via the toolbar icon and select your own color.
Use direct capture with the entire board and your player badge visible.
Click Auto Play to start or stop. Sharing a video tab is analysis-only.
Two matching scans and a matching turn and player badge are required.
An unconfirmed move gets one retry after verification. No automatic rematches.


Auto Play follows the bright color badge next to You. Green opens at D6 to avoid offering the center. Pink swaps on F6 even when the arrow icon is unclear.
As Pink, Auto Play clicks the flip icon when Green opens at F6. Other openings use the engine. If the opponent
takes Green after the opening, Auto Play follows your new Pink badge.
A move is only confirmed after a fresh scan sees the stone.

New duel after every game is checked by default. Turn on Auto Play in a
live game and keep the panel and tab visible. After a win, loss, resignation or abort,
Hex Lens checks the result buttons twice, clicks New Hex Duel (up to two retries while still visible), and waits
for the new game. It never requests a rematch. Turn Auto Play off to stop
future actions. This does not cancel a queue request already sent to Matiks.




After a lost connection, reload or changed board, keep the panel open on the
same duel. Auto Play waits for Matiks to reconnect and for three matching
scans of the position, turn and player badge. It does not restore the network
or press site reconnect prompts. Stop Auto Play to cancel while waiting.




Hex Neural runs in the local native messaging helper using Node and Microsoft
ONNX Runtime Web 1.20.1 (WebAssembly, CPU). It never launches the legacy
OpenCL executable. It uses a fixed 11x11 conversion of the installed August
2024 b18 neural weights with a separate policy/value tree search. Timing is
a target with a minimum of two simulations, so slow inference can exceed it.
The existing browser worker handles forced moves, swaps and fallback analysis.
Keep the Kata folder alongside HexLens. The extension ZIP alone excludes it.


3.1 checks for connections through disjoint pairs of cells. This is a partial
tactical check, not a full Hex solver. During Auto Play the engine evaluates
the opponent's likely replies to cache positions for your next turn.

