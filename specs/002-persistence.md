# RFC 002: Persistence & Data Management

## 1. Overview
The application must persist user-created content (Monsters, Skills, Statuses) in the browser's LocalStorage. This allows users to create their own game content and return to it later.

## 2. Storage Strategy
We will use a single JSON object stored in `localStorage` under the key `battle-sim-data`.
This object will contain all user definitions.

## 3. Data Schema
The stored data structure:
```typescript
interface SaveData {
  version: number;
  monsters: Monster[]; // Templates, not active instances
  skills: Skill[];
  statuses: ActiveStatus[]; // Templates
}
```

### Versioning
Current Version: `1`
When loading, if the version is lower than the current app version, we run migration functions.

## 4. Default Content (Presets)
The app will initialize with a set of default content if no save data is found.
- **Monsters:** Fire Lizard, Water Turtle, Leaf Plant.
- **Skills:** Scratch, Ember, Water Gun, Razor Leaf.
- **Status:** Burn, Poison.

## 5. Image Handling
Images for sprites will be stored as:
- **Presets:** Relative paths (e.g. `/assets/sprites/fire.png`).
- **User Uploads:** Base64 Data URIs strings.
  - *Constraint:* We should limit image size/resolution before saving to avoid hitting LocalStorage quotas (usually 5MB). We will resize images to max 128x128px.

## 6. Implementation Details
- **Zod:** Use Zod to validate data loaded from LocalStorage to prevent crashes from corrupted data.
- **Context:** A React Context `GameDataContext` will provide `monsters`, `skills`, `addMonster`, `updateMonster`, etc. to the UI.
