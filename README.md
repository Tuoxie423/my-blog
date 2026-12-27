# 个人博客

## 项目地址：[blog.tuoxie.asia](https://blog.tuoxie.asia)

## 简介

一个从零搭建、**前后端分离**的个人博客系统。后端基于 **Go + Gin** 提供 RESTful API，前端基于 **Vue 3 + TypeScript** 构建单页应用，数据层采用 **MySQL + Elasticsearch + Redis** 的组合——关系数据存 MySQL，文章正文与统计存 Elasticsearch 以支撑全文搜索，热榜、浏览量、登录状态等走 Redis 缓存。

博客分为前台和后台。前台支持文章搜索、标签浏览、树形评论、收藏和多平台热榜，后台提供 Markdown 写作、图片管理、用户管理与站点配置。两端均适配移动设备，支持深浅色切换。

## 🛠 技术栈

| 层 | 技术 |
|---|---|
| **后端** | Go 1.26 · Gin · GORM · Elasticsearch 8 · Redis · JWT · Zap · Cron · 七牛云 |
| **前端** | Vue 3 · TypeScript · Vite 5 · Pinia · Vue Router · Axios · Element Plus · Sass · Lucide |
| **Markdown** | md-editor-v3 · Highlight.js |
| **数据 / 中间件** | MySQL 8 · Redis · Elasticsearch 8 |

## 🧩 架构与技术亮点

- **分层后端**　`router → api → service → model` 清晰分层，Gin 提供 RESTful API
- **Elasticsearch 全文搜索**　文章正文存储于 ES，支持关键词 + 标签搜索，Painless 脚本增量更新浏览 / 评论 / 收藏量
- **双 Token 鉴权**　前端通过请求头发送 Access Token，后端通过 Cookie 中的 Refresh Token 续期，支持多点登录互踢
- **Redis 缓存与定时任务**　文章详情页实时叠加 Redis 中的浏览量增量，每小时同步到 ES，热榜每 30 分钟预热一次
- **统一响应**　Axios 拦截器统一处理 `{code, data, msg}` 格式的业务响应、登录续期与服务异常
- **请求复用**　Pinia 统一加载站点信息，标题、图标和页面共用一次请求。后台评论与反馈列表按 UUID 缓存用户名片，同一用户的并发请求只发送一次
- **按需加载**　Vite 按路由分包，Element Plus 组件按需引入。阅读文章时加载 Markdown 预览和本地代码高亮，发布文章或编辑正文时再加载完整编辑器

## ✨ 功能特性

- 📝 **文章**　Elasticsearch 全文搜索、标签云、收藏、浏览量统计（Redis 缓存 + 定时同步）
- ✍️ **写作**　Markdown 编辑与实时预览、代码高亮、图片上传，发布页按账号在当前浏览器自动保存正文草稿
- 💬 **评论**　树形嵌套评论、回复、折叠与展开，仅本人或管理员可删除评论
- 🌓 **界面**　支持桌面端与移动端，首次访问跟随系统深浅色偏好，手动切换后记住选择
- 📊 **热榜**　聚合 8 个平台热搜（百度 / B站 / 知乎 / 抖音 / HelloGitHub / IT之家 / 掘金 / CSDN）
- 👤 **用户**　邮箱注册 / 登录、QQ 登录、忘记密码、冻结 / 解冻、登录日志
- 📮 **反馈**　用户反馈 + 管理员回复
- 🖼 **图片**　本地上传 / 七牛云，多类别管理（插图 / 封面 / 友链等），文章配图支持懒加载和异步解码
- 🗣 **碎碎念**　发布 / 删除 / 登录用户赞同
- ⚙️ **在线配置**　网站 / 系统 / 邮箱 / QQ / 七牛 / JWT / 高德配置（动态写回 `config.yaml`）
- 🛠️ **维护页**　连接失败、请求超时或收到 502 / 503 / 504 时显示维护页。支持手动重试，每 60 秒自动检测一次，服务恢复后刷新页面
- 🌤 **天气**　高德 IP 定位 + 实时天气（Redis 缓存）

## 📁 项目结构

```
myBlog/
├── server/                 # Go 后端
│   ├── main.go             # 入口
│   ├── config.yaml         # 配置文件（含密钥，已 gitignore，需手动创建）
│   ├── api/                # 接口层（handler）
│   ├── router/             # 路由
│   ├── middleware/         # 中间件（JWT、管理员鉴权、登录记录、日志）
│   ├── service/            # 业务逻辑层
│   ├── model/              # 数据模型（database / request / response / ...）
│   ├── initialize/         # 初始化（DB / ES / Redis / 路由 / 定时任务）
│   ├── core/               # 配置加载 / 日志 / 服务器
│   ├── flag/               # CLI 工具（迁移、导入导出、建管理员）
│   ├── task/               # 定时任务
│   ├── utils/              # 工具函数
│   └── uploads/            # 本地上传图片（gitignore）
│
└── web/                    # Vue 3 前端
    ├── src/
    │   ├── api/            # API 封装
    │   ├── components/     # 公共组件及验证码、标签、评论等组合式函数
    │   ├── views/          # 页面（前台 + 后台）
    │   ├── stores/         # Pinia 状态管理
    │   ├── router/         # 路由
    │   ├── utils/          # 请求拦截、Markdown 加载、后台列表分页与筛选
    │   └── assets/         # 深浅色主题、Markdown 与后台列表样式
    ├── public/             # 默认头像、热榜图标与站点兜底图标
    ├── .env                # 前端环境变量
    └── vite.config.ts
```

## 🚀 快速开始

### 环境要求

- Go 1.26.3+
- Node.js 18+（推荐 20+）
- MySQL 8
- Redis
- Elasticsearch 8

### 1. 后端

先启动 MySQL、Redis 和 Elasticsearch，并按下方「配置说明」创建 `server/config.yaml`。后端在解析命令行参数前会初始化这三个服务。

```bash
cd server

# 初始化 MySQL 表结构
go run . -sql

# 初始化 Elasticsearch 索引
go run . -es

# 创建管理员账号（交互式输入邮箱和密码）
go run . -admin

# 启动服务（监听地址和端口由 system.host、system.port 指定）
go run .
```

### 2. 前端

另开一个终端，从项目根目录启动前端。

```bash
cd web
npm install
npm run dev
```

开发服务器默认监听 `80` 端口，访问 [http://localhost](http://localhost) 即可打开博客。若端口被占用，可用 `npm run dev -- --port 5173` 换端口。

### 3. 类型检查与生产构建

在 `web/` 目录下执行。

| 命令 | 说明 |
|---|---|
| `npm run type-check` | 单独执行 TypeScript 类型检查 |
| `npm run build` | 并行执行类型检查和 Vite 生产构建，产物输出到 `web/dist/` |
| `npm run preview` | 本地预览已构建的前端 |

## ⚙️ 配置说明

### 后端配置

后端从运行目录读取 `config.yaml`。在 `server/` 下执行 `go run .` 时，配置文件路径为 `server/config.yaml`。该文件含密钥，已被 `.gitignore` 忽略，需自行创建。字段定义见 [server/config](server/config)。

| 配置块 | 说明 |
|---|---|
| `mysql` | MySQL 连接（host / port / db_name / 账号密码） |
| `redis` | Redis 连接 |
| `es` | Elasticsearch 连接 |
| `system` | 服务地址 / 端口 / 环境 / 路由前缀 / 单点登录 |
| `jwt` | access / refresh token 密钥与有效期 |
| `email` | SMTP 发信配置（验证码邮件） |
| `qiniu` | 七牛云对象存储 |
| `qq` | QQ 登录 appid / key / 回调 |
| `gaode` | 高德天气 key |
| `captcha` | 图形验证码参数 |
| `upload` | 上传大小 / 本地存储路径 |
| `website` | 网站信息（标题 / Logo / 网站版本 / 备案 / 社交链接 / 联系方式等） |
| `hot` | 热榜平台列表（开关 / 图标） |
| `yiyan` | 一言开关与默认句 |
| `zap` | 日志配置 |

> 后端直接解析 YAML，不会自动替换文件里的 `${变量名}`。如需使用环境变量，请在启动前用部署脚本生成配置文件。使用后台在线配置时，请确保服务进程可以写回该文件。

### 前端环境变量

默认值见 `web/.env`。本地开发可用 `web/.env.local` 覆盖，修改后重启开发服务器。生产环境修改前端变量后需重新构建。

| 变量 | 说明 |
|---|---|
| `VITE_BASE_API` | 接口前缀，默认 `/api`，与后端 `system.router_prefix` 保持一致 |
| `VITE_SERVER_URL` | Vite 开发代理目标，默认 `http://127.0.0.1:8080`，用于转发 `/api` 和 `/uploads` |
| `VITE_CONTACT_EMAIL_B64` | 维护页联系邮箱的 Base64 编码，留空时隐藏联系方式 |

> 页脚版本号取自 `website.version`，可在「后台 → 系统管理 → 应用配置 → 网站配置」修改，无需重新构建前端。

## 🧰 CLI 工具

后端支持以下命令行参数（`go run . <flag>`）：

| 参数 | 说明 |
|---|---|
| `-sql` | 初始化 MySQL 表结构 |
| `-sql-export` | 导出表结构到 `.sql` |
| `-sql-import <file>` | 导入 SQL 数据 |
| `-es` | 初始化 ES 索引 |
| `-es-export` | 导出 ES 数据到 `.json` |
| `-es-import <file>` | 导入 ES 数据 |
| `-admin` | 交互式创建管理员 |

> 一次只能传一个 flag。不带任何 flag 则正常启动服务。

## 🔧 部署

生产环境需要 **Go 后端 + 前端静态资源（Nginx）+ MySQL + Redis + Elasticsearch**。

1. 启动 MySQL、Redis 和 Elasticsearch，按「快速开始」完成首次初始化并启动 Go 后端。
2. 在 `web/` 下执行 `npm run build`，将 `dist/` 内的文件部署到 Nginx 站点根目录，保留 `assets/` 和 `image/` 目录结构。
3. 配置接口代理、前端路由回退和静态资源缓存。以下示例假设博客部署在域名根路径，后端监听 `127.0.0.1:8080`，可放入 Nginx 的 `server` 块中。

```nginx
# 保留 /api 和 /uploads 路径前缀
location /api/ {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}

location /uploads/ {
    proxy_pass http://127.0.0.1:8080;
}

# Vite 生成的资源文件名包含哈希，可长期缓存
location /assets/ {
    try_files $uri =404;
    expires 1y;
}

# 每次访问都检查入口文件是否有更新
location = /index.html {
    add_header Cache-Control "no-cache";
}

# Vue Router 使用 History 模式，直接访问文章页或后台页面时回退到前端入口
location / {
    try_files $uri $uri/ /index.html;
}
```

部署后可访问 `/api/website/info` 检查接口代理，再打开一篇文章并刷新页面，确认前端路由正常。

