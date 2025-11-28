# 手势粒子体验（Three.js + MediaPipe）

## 一键启动（Vite 本地开发环境）
1. 安装依赖（仅首次）：
   ```bash
   npm install
   ```
2. 启动本地开发服务器（默认监听 `http://localhost:5173`，已允许外网/局域网访问）：
   ```bash
   npm run dev
   ```
3. 浏览器访问终端输出的地址，允许摄像头权限即可实时预览（`localhost` 环境可直接授予摄像头）。
4. 结束预览时在终端按 <kbd>Ctrl</kbd> + <kbd>C</kbd> 停止。

## VS Code 提示
- 将仓库文件夹直接打开到 VS Code 中，在集成终端运行上述命令即可；如已安装 Live Server 插件也可右键 `index.html` 进行预览（需依赖安装）。

## 说明
- Three.js 通过 npm 安装并由 Vite 打包；MediaPipe 仍使用官方 CDN 以获得最新模型文件。
- 推荐使用性能较好的 GPU 与现代浏览器以保证高密度粒子实时渲染效果。
