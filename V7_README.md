# 易经空间 · v7 前端组装

把并入的 **v7 资产**（独立八卦环 + 三枚独立铜钱，来自 `xuanjing-bagua-coins`）组装成完整的 React Three Fiber 互动占卜网页，强调深度鼠标交互 + 3D 与视频结合。

## 运行

```bash
cd iching_spatial_frontend
npm run dev          # vite，默认 5173；或
npm run dev -- --port 5180 --host 127.0.0.1
```
打开后建议 **横屏/桌面**（≥1200 宽）观感最佳；竖屏会自动堆叠面板（移动布局）。
`App.tsx` 默认渲染 `IChingSpatialV7`（旧版 `IChingSpatialDemo` 保留可回退）。

## 资产（public/assets/v7 + 复用既有）

- `v7/models/bagua-ring.glb` —— 八卦环，**8 个独立卦门**（gate_qian…gate_kun，因 3 材质槽在 glTF 内拆为 `gate_*`/`_1`/`_2` 三段，命名解析仍取卦键）+ 卦符浮雕 + 卦名 + 64 卦刻度 + 金边 + 朱砂灯点。
- `v7/models/coin-{qianlong,jiaqing,daoguang}.glb` —— 三枚各自独立铜钱（几何居中、带 pivot）。
- 中心太极复用 `v2/models/bronze-mirror.glb`（半径 3.0，正好被环内孔 3.0 套住）+ `v5/textures/taiji-static.png`（阴阳鱼）+ `v5/video/taiji-fluid-loop.mp4`（流动墨）双层叠加。
- 视频：`v4 wuji-ink-mist`（背景）、`v4 entry-wuji-to-taiji`（入场）、`v4 plate-gold-wake`（金色流光）、`v4 coin-cast-burst`（铜钱爆发）、`v2 jiji-water-fire`（既济）。环境 `v3 environment-reflection.hdr`。

## 新增/改动的代码

```
src/features/iching-spatial/
  bagua.ts                       八卦数据(卦名/卦义/二进制/方位) + 卦键解析 + 卦象→上下卦门映射
  IChingSpatialV7.tsx            v7 编排：复用状态机/UI，新增卦门 DOM 提示 + 交互提示
  scene/SceneCanvasV7.tsx        画布/灯光/环境
  scene/ExperienceSceneV7.tsx    场景组合 + 指针视差 + 金色流光叠加
  scene/BaguaRingV7.tsx          八卦环设备：8 卦门逐门交互 + 太极中心 + 拖拽旋转
  scene/RitualCoinsV7.tsx        三枚独立铜钱：前景静置 + 起卦抛掷翻转
assets.ts                        +v7 模型路径
App.tsx                          → IChingSpatialV7
IChingSpatialDemo.module.css     +.gateTooltip / .interactionHint
```

## 深度鼠标交互

- **拖拽旋转**：在罗盘上按住拖动 → 整体 yaw/tilt 旋转（带惯性，tilt 受限）。
- **逐卦门 hover**：移到某一卦门 → 该门 emissive 点亮 + 抬起 + 跟随光标的 DOM 卦名/卦义提示；离开复原。（8 门独立 mesh，真正逐门，区别于 v5 整体一体器）
- **点击卦门聚焦**：点某门 → 罗盘沿最短路径把该门转到正上方并强高亮；再点取消。
- **中心太极 hover**：流体墨暂停（凝住），离开继续循环。
- **指针视差**：场景随光标微倾。
- **投币起卦**：点「点击起卦」→ 三枚铜钱依次抛起高速翻转 → 六爻自下而上逐条生成（含三钱点数/动爻）→ 算出本卦/互卦/变卦 → 环上对应上下卦门高亮 + 金色流光/铜钱爆发视频。
- **六十四卦抽屉**：直接选卦定位。

## 备注 / 可继续优化

- GLB 已 WebP 内嵌瘦身（环 3.2MB、每钱 ~1.85MB，总 ~8.7MB）。
- 移动端竖屏布局可再打磨（面板堆叠）；当前以桌面横屏为主。
- 64 卦若要逐卦点亮，建议按 `KINGWEN` 表在 Three.js 实例化重建外圈（现为单 mesh）。
- R3F 指针事件用真实鼠标驱动；合成 DOM 事件无法触发其光线投射（仅影响自动化测试，不影响实际使用）。
