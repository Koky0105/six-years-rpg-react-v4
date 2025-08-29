# 小熙的六年回憶 · 中世紀謎行（React + Vite）

## v4 亮點
- 中世紀神秘美術：墨綠＋古銅＋羊皮紙
- 魔法書櫃抽屜 → 羊皮紙 → 符文小問答
- 封蠟印章 NPC（未解 ✸ / 已解 ✪）
- 魔法陣傳送門（旋轉＋星光粒子）
- 霧場聚光：玩家附近可見，周圍微暗
- 星辰符文收集 ✦（已解 / 總題數）
- 通關打字機信件，播放《遂願》
- 背景音樂《滿天星辰不及你》，可🔊/🔇

## 開發
```bash
npm install
npm run dev
# build
npm run build && npm run preview
```

## 圖片與聲音
- 把你們的照片放到 `public/images/`，在 `src/AnniversaryRPG.tsx` 的 `PHOTO_QUESTS.photoUrl` 改為 `/images/xxx.jpg` 即可。
- 音樂檔：`public/audio/bgm.mp3`（滿天星辰不及你）、`public/audio/final.mp3`（遂願）。

## 客製
- 新增題目：在 `PHOTO_QUESTS` 裡增加，`npcOrObjectId` 要對應 `NPCS_BY_YEAR` 內的 `id`。
- 改地形：`YEAR_OBSTACLES` 的 `walls`/`water`。
- 改 NPC 座標：調整 `x, y`。
