## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层"
        "index.html" --> "styles.css"
        "index.html" --> "frames.js"
        "index.html" --> "progress.js"
        "index.html" --> "narration.js"
        "index.html" --> "app.js"
    end
    subgraph "数据层"
        "frames.js" --> "画幅数据 A-H"
    end
    subgraph "部署层"
        "Dockerfile" --> "nginx:alpine"
        "nginx.conf" --> "静态文件服务"
    end
    "前端层" --> "部署层"
```

## 2. 技术说明

- **前端**：纯 HTML + CSS + JavaScript（无框架），ES Module 分文件组织
- **构建工具**：无（纯静态文件，Vite 不需要）
- **状态管理**：自定义事件总线 + 共享状态对象
- **部署**：Docker + nginx:alpine 静态文件服务

## 3. 文件结构

| 文件路径 | 职责 |
|----------|------|
| `src/index.html` | 主页面结构 |
| `src/styles.css` | 全局样式、布局、动画 |
| `src/frames.js` | 画幅数据定义（8幅画的代号、标题、旁白） |
| `src/progress.js` | 进度同步逻辑（索引管理、进度条联动、列表高亮） |
| `src/narration.js` | 旁白切换逻辑（淡入动画、文案更新） |
| `src/app.js` | 主入口，初始化并绑定所有交互 |
| `Dockerfile` | Docker 镜像构建 |
| `nginx.conf` | nginx 配置 |

## 4. 模块交互

```mermaid
flowchart LR
    "frames.js" -->|"提供画幅数据"| "app.js"
    "progress.js" -->|"管理当前索引"| "app.js"
    "narration.js" -->|"更新旁白DOM"| "app.js"
    "app.js" -->|"调用 goTo(n)"| "progress.js"
    "progress.js" -->|"触发 indexChange 事件"| "narration.js"
    "progress.js" -->|"触发 indexChange 事件"| "app.js"
```

### 4.1 frames.js — 画幅数据

导出 `FRAMES` 数组，每项包含 `id`（代号）、`title`（标题）、`narration`（旁白）。

### 4.2 progress.js — 进度同步

- 维护 `currentIndex` 状态
- 提供 `goTo(index)`、`next()`、`prev()`、`reset()` 方法
- 索引变更时触发 `indexChange` 自定义事件
- 同步更新进度条位置和列表高亮

### 4.3 narration.js — 旁白切换

- 监听 `indexChange` 事件
- 切换时先淡出当前旁白，更新文案后淡入
- 使用 CSS transition 实现淡入淡出

### 4.4 app.js — 主入口

- 导入其他模块
- 初始化 DOM 绑定
- 连接按钮事件、进度条拖动、列表点击

## 5. 路由定义

无路由，单页面应用。

## 6. 部署架构

- **Dockerfile**：基于 `nginx:alpine`，将 `src/` 目录复制到 `/usr/share/nginx/html/`
- **nginx.conf**：配置默认端口 80，启用 gzip，SPA 回退
- 浏览器全屏访问 `http://localhost:80`
