# Diff Details

Date : 2025-11-06 10:18:15

Directory /home/zsigsza/Documents/Projects/partsofluck/src

Total : 53 files,  706 codes, 8 comments, 73 blanks, all 787 lines

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [src/client/controllers/gui-controller.ts](/src/client/controllers/gui-controller.ts) | TypeScript | 3 | 0 | 1 | 4 |
| [src/client/store/menu/menu-selector.ts](/src/client/store/menu/menu-selector.ts) | TypeScript | 3 | 0 | 1 | 4 |
| [src/client/store/menu/menu-slice.ts](/src/client/store/menu/menu-slice.ts) | TypeScript | 23 | 0 | 3 | 26 |
| [src/client/ui/app/app.tsx](/src/client/ui/app/app.tsx) | TypeScript JSX | 30 | 8 | 1 | 39 |
| [src/client/ui/components/ability-button.tsx](/src/client/ui/components/ability-button.tsx) | TypeScript JSX | 72 | 0 | 4 | 76 |
| [src/client/ui/components/gui-frame.tsx](/src/client/ui/components/gui-frame.tsx) | TypeScript JSX | 58 | 1 | 2 | 61 |
| [src/client/ui/components/icon-buttom.tsx](/src/client/ui/components/icon-buttom.tsx) | TypeScript JSX | 49 | 0 | 3 | 52 |
| [src/client/ui/components/premade/charge-bar.tsx](/src/client/ui/components/premade/charge-bar.tsx) | TypeScript JSX | 1 | 0 | 0 | 1 |
| [src/client/ui/components/premade/currency-indicator.tsx](/src/client/ui/components/premade/currency-indicator.tsx) | TypeScript JSX | 10 | 0 | 2 | 12 |
| [src/client/ui/components/premade/leaderboard-container.tsx](/src/client/ui/components/premade/leaderboard-container.tsx) | TypeScript JSX | -244 | -4 | -24 | -272 |
| [src/client/ui/components/premade/level-bar.tsx](/src/client/ui/components/premade/level-bar.tsx) | TypeScript JSX | 97 | 2 | 12 | 111 |
| [src/client/ui/components/premade/menu-container.tsx](/src/client/ui/components/premade/menu-container.tsx) | TypeScript JSX | 12 | 0 | 3 | 15 |
| [src/client/ui/components/premade/menus/inventories/ability-inventory.tsx](/src/client/ui/components/premade/menus/inventories/ability-inventory.tsx) | TypeScript JSX | 36 | 0 | 2 | 38 |
| [src/client/ui/components/premade/menus/inventories/ability-view.tsx](/src/client/ui/components/premade/menus/inventories/ability-view.tsx) | TypeScript JSX | 85 | 0 | 9 | 94 |
| [src/client/ui/components/premade/menus/leaderboard-container.tsx](/src/client/ui/components/premade/menus/leaderboard-container.tsx) | TypeScript JSX | 249 | 3 | 25 | 277 |
| [src/client/ui/components/premade/menus/shop/ability-shop.tsx](/src/client/ui/components/premade/menus/shop/ability-shop.tsx) | TypeScript JSX | -16 | 0 | -3 | -19 |
| [src/client/ui/components/premade/top-info.tsx](/src/client/ui/components/premade/top-info.tsx) | TypeScript JSX | 0 | 1 | 0 | 1 |
| [src/client/ui/components/primitive/base-button/base-button.tsx](/src/client/ui/components/primitive/base-button/base-button.tsx) | TypeScript JSX | 15 | 0 | 0 | 15 |
| [src/client/ui/components/primitive/base-progress.tsx](/src/client/ui/components/primitive/base-progress.tsx) | TypeScript JSX | 2 | -4 | 1 | -1 |
| [src/client/ui/components/utils/animated-show.tsx](/src/client/ui/components/utils/animated-show.tsx) | TypeScript JSX | 2 | 0 | 0 | 2 |
| [src/client/ui/components/utils/scrolling-frame.tsx](/src/client/ui/components/utils/scrolling-frame.tsx) | TypeScript JSX | 7 | 0 | 0 | 7 |
| [src/client/ui/hooks/use-equipped-ability.ts](/src/client/ui/hooks/use-equipped-ability.ts) | TypeScript | 6 | 0 | 2 | 8 |
| [src/client/ui/stories/menus/hud.story.tsx](/src/client/ui/stories/menus/hud.story.tsx) | TypeScript JSX | 22 | 0 | 2 | 24 |
| [src/client/ui/stories/testing/canvas.story.tsx](/src/client/ui/stories/testing/canvas.story.tsx) | TypeScript JSX | -1 | 0 | 0 | -1 |
| [src/client/ui/stories/testing/xp.story.tsx](/src/client/ui/stories/testing/xp.story.tsx) | TypeScript JSX | 45 | 0 | 5 | 50 |
| [src/server/constants/default-data.ts](/src/server/constants/default-data.ts) | TypeScript | 3 | 0 | 0 | 3 |
| [src/server/disasters/part-contraction.ts](/src/server/disasters/part-contraction.ts) | TypeScript | -25 | -1 | -7 | -33 |
| [src/server/disasters/part-expansion.ts](/src/server/disasters/part-expansion.ts) | TypeScript | -25 | -1 | -7 | -33 |
| [src/server/disasters/part-movedown.ts](/src/server/disasters/part-movedown.ts) | TypeScript | 1 | 0 | 0 | 1 |
| [src/server/disasters/part-moveup.ts](/src/server/disasters/part-moveup.ts) | TypeScript | 3 | 0 | 0 | 3 |
| [src/server/disasters/part-rotation.ts](/src/server/disasters/part-rotation.ts) | TypeScript | 1 | 0 | 0 | 1 |
| [src/server/hooks/character.ts](/src/server/hooks/character.ts) | TypeScript | 1 | 0 | -1 | 0 |
| [src/server/services/ability-service.ts](/src/server/services/ability-service.ts) | TypeScript | 7 | 0 | 1 | 8 |
| [src/server/services/event-service.ts](/src/server/services/event-service.ts) | TypeScript | -4 | 0 | 0 | -4 |
| [src/server/services/part-service.ts](/src/server/services/part-service.ts) | TypeScript | 2 | -1 | 1 | 2 |
| [src/server/services/round-service.ts](/src/server/services/round-service.ts) | TypeScript | 19 | -5 | 3 | 17 |
| [src/server/store/middleware/broadcaster.ts](/src/server/store/middleware/broadcaster.ts) | TypeScript | 0 | 0 | -1 | -1 |
| [src/shared/classes/player-part.ts](/src/shared/classes/player-part.ts) | TypeScript | 11 | 0 | 3 | 14 |
| [src/shared/constants/game.ts](/src/shared/constants/game.ts) | TypeScript | 2 | 0 | 0 | 2 |
| [src/shared/constants/images.ts](/src/shared/constants/images.ts) | TypeScript | 4 | 0 | -1 | 3 |
| [src/shared/constants/theme.ts](/src/shared/constants/theme.ts) | TypeScript | 1 | 0 | 0 | 1 |
| [src/shared/items/index.ts](/src/shared/items/index.ts) | TypeScript | 6 | 0 | 3 | 9 |
| [src/shared/items/skins/base-skin.ts](/src/shared/items/skins/base-skin.ts) | TypeScript | 10 | 0 | 2 | 12 |
| [src/shared/remotes.ts](/src/shared/remotes.ts) | TypeScript | 1 | 0 | 0 | 1 |
| [src/shared/store/player/player-selectors.ts](/src/shared/store/player/player-selectors.ts) | TypeScript | 41 | 0 | 7 | 48 |
| [src/shared/store/player/stat.ts](/src/shared/store/player/stat.ts) | TypeScript | 18 | 0 | 3 | 21 |
| [src/shared/store/round/round-selector.ts](/src/shared/store/round/round-selector.ts) | TypeScript | 7 | 0 | 0 | 7 |
| [src/shared/store/round/round-slice.ts](/src/shared/store/round/round-slice.ts) | TypeScript | 6 | 0 | 2 | 8 |
| [src/shared/types/item.d.ts](/src/shared/types/item.d.ts) | TypeScript | 30 | 5 | 10 | 45 |
| [src/shared/types/player-save.d.ts](/src/shared/types/player-save.d.ts) | TypeScript | 4 | 0 | 0 | 4 |
| [src/shared/types/replicatedstorage.d.ts](/src/shared/types/replicatedstorage.d.ts) | TypeScript | 3 | 0 | 0 | 3 |
| [src/shared/utils/math.ts](/src/shared/utils/math.ts) | TypeScript | 3 | 0 | 1 | 4 |
| [src/shared/utils/object.ts](/src/shared/utils/object.ts) | TypeScript | 10 | 4 | 3 | 17 |

[Summary](results.md) / [Details](details.md) / [Diff Summary](diff.md) / Diff Details