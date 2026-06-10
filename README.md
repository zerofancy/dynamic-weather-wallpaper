# Dynamic Weather Wallpaper

一个基于 **HTML + CSS + Canvas + 原生 JavaScript** 的动态天空壁纸项目。  
壁纸会根据**一天中的时间**与**北京实时天气**动态调整天空渐变、太阳/月亮、云层、雾感、星空以及雨雪效果。

## Features

- 基于时间的天空分段渐变与平滑过渡
- 针对 `10:30` 上班和 `21:30` 下班时段优化观感
- 北京实时天气驱动的云量、雾感、降雨/降雪变化
- 本地无依赖天气代理，解决浏览器 CORS 问题
- macOS `launchd` 自动启动本地服务
- 适合本地浏览器预览，也可继续适配动态壁纸容器

## Project Structure

- `index.html`：壁纸页面入口
- `style.css`：视觉样式
- `main.js`：时间场景、天气映射、Canvas 动效
- `server.js`：本地静态服务 + 天气代理
- `install_launch_agent.sh`：安装 macOS 开机自启
- `com.dynamicwallpaper.local.plist`：LaunchAgent 模板

## Run Locally

```bash
cd /Users/bytedance/Documents/dynamic_wallpaper
node server.js
```

Open:

```text
http://127.0.0.1:3000/
```

## Install Auto-start on macOS

```bash
cd /Users/bytedance/Documents/dynamic_wallpaper
./install_launch_agent.sh
```

Installed LaunchAgent path:

```text
~/Library/LaunchAgents/com.dynamicwallpaper.local.plist
```

## Useful Commands

Check service status:

```bash
launchctl list | grep dynamicwallpaper
```

Restart service:

```bash
launchctl kickstart -k gui/$(id -u)/com.dynamicwallpaper.local
```

Unload service:

```bash
launchctl unload ~/Library/LaunchAgents/com.dynamicwallpaper.local.plist
rm ~/Library/LaunchAgents/com.dynamicwallpaper.local.plist
```

## License

MIT

## Built with Codex AI

This project was implemented with the help of **Codex AI programming assistance**.
