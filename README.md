# 趣味数学乐园 · chidren-math-games

A kids' math game website (UI in Simplified Chinese) built with plain HTML/CSS/JavaScript and no build step. It is designed for touch on iPhone and iPad and works in both portrait and landscape.

## Games

| 游戏 | 内容 |
| --- | --- |
| 🧮 乘法计算 | 可选「乘法口诀」（九九乘法表全随机出题，提交后显示口诀如「三七二十一」）、「乘法口算单」（随机乘法等号左右任意位置填空，如 `5 × □ = 20`、`□ × 4 = 20`、`5 × 4 = □`）或「混合运算」（100 以内加减乘混合，如 `3×5 + 4×6`、`8×7 − 3×5`、`3×5 + 18`，先乘后加减，提交后展示分步解析）；可选 10 / 20 / 30 道题。 |
| 📏 线段比较 | 两条带刻度的线段，中括号 [ ] 标出多出的部分；选「长 / 短」并填上相差多少。可选 10 / 20 以内、是否显示格子。 |
| ➕ 加减计算 | 100 以内加减法，可选加法 / 减法 / 混合、10 / 20 / 100 以内、是否进退位、10 / 20 / 30 道题；🔄 换一套题。 |

Every game shares the same flow:

- Questions are laid out as cards. When they don't fit on one screen they are split into pages (use the page buttons, the dots, or swipe).
- Answers are entered with the colorful number wheel. ⌫ deletes a digit and 「下一题」 jumps to the next unanswered question.
- After 「提交」, each card is marked right or wrong, and a result screen awards 1–3 stars with confetti and sound effects:
  - ⭐⭐⭐ all correct and fast
  - ⭐⭐ all correct but slower, or at least 80% correct in reasonable time
  - ⭐ anything else
- Best stars per game are saved in `localStorage` and shown on the home menu.
- Sound effects are synthesized with the Web Audio API (no audio files). There is a mute toggle on the home screen.

## Project layout

```
site/                 ← everything that gets deployed
  index.html
  css/style.css
  js/main.js          ← router, home menu, settings screens
  js/engine.js        ← shared game engine (cards, pagination, number wheel, stars)
  js/sound.js         ← Web Audio sound effects
  js/games/*.js       ← one file per game (question generation + card rendering)
.github/workflows/deploy.yml  ← deploys site/ to GitHub Pages on push to main
```

## Run locally

Any static file server works, for example:

```bash
python3 -m http.server 8000 -d site
# open http://localhost:8000
```

(Opening `index.html` directly via `file://` won't work because the site uses ES modules.)

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` publishes the `site/` folder on every push to `main`, and also supports manually deploying any chosen branch from the Actions tab.

**One-time setup:**

1. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **"GitHub Actions"**.
2. To deploy non-`main` branches directly via the clickable **"Use workflow from"** branch dropdown, go to **Settings → Environments → `github-pages` → Deployment branches and tags** and choose **"No restriction"** (or add a custom branch pattern such as `*` or `cursor/*`).

**Manual deploy of a specific branch:**

1. Open **Actions → Deploy to GitHub Pages → Run workflow**.
2. Either select the branch in the **"Use workflow from"** dropdown (leaving `branch` blank), or keep `main` selected and type the target branch name in the `branch` input.
3. Click **Run workflow**.

The site will be available at `https://<user>.github.io/chidren-math-games/`. On iPhone or iPad, use Safari's 「添加到主屏幕」 to launch it full-screen like an app.

## 许可证

本仓库代码以 [MITNC-1.0](LICENSE) 许可，SPDX 标识为 `LicenseRef-MITNC-1.0`。
