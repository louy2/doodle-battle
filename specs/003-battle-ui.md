# RFC 003: Battle UI & Interaction

## 1. Overview
The Battle UI is the visual representation of the turn-based engagement. It connects the `BattleState` from the engine to React components.

## 2. Setup Flow
Before the battle starts, the user must select the combatants.
1. **Lobby Screen:**
   - Dropdown for Player 1 Monster.
   - Dropdown for Player 2 Monster.
   - "Start Battle" button.

## 3. Battle Layout
The screen is divided into three main sections:

### A. The Arena (Top)
- **Player 2 (Opponent):** Top Right.
  - Sprite.
  - HUD: Name, HP Bar (Green -> Red), Status Icons.
- **Player 1 (Self):** Bottom Left.
  - Sprite (Back view if available, otherwise Front).
  - HUD: Name, HP Bar, Status Icons.

### B. The Log (Middle/Overlay)
- A scrolling text box showing "Char-Lizard used Ember!", "It's super effective!", etc.

### C. Controls (Bottom)
- **Status Text:** "Player 1's Turn: Select a Skill"
- **Skill Grid:** 4 Buttons displaying Skill Name, Type, and PP/Cost (if any).
- **Tooltips:** Hovering a skill shows Power/Accuracy/Effect.

## 4. Interaction Loop (Hotseat)
1. **P1 Turn:**
   - Overlay: "Player 1, get ready!"
   - Actions: Click Skill.
   - State Update: Store P1 Action.
2. **P2 Turn:**
   - Overlay: "Player 2, get ready!"
   - Actions: Click Skill.
   - State Update: Store P2 Action.
3. **Resolution:**
   - The engine processes the round.
   - The UI displays the *Resulting State* (instant update for now, animations later if time permits).
   - The Log is updated with the turn events.
4. **Game Over:**
   - Overlay: "Player X Wins!"
   - Button: "Return to Dashboard".

## 5. Mobile Responsiveness
The layout should stack vertically on mobile (Arena Top, Controls Bottom).
