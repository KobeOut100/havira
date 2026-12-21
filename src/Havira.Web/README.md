# Havira Web

Havira 的前端应用，基于 **Nuxt 4 + Nuxt UI 4**，通过 **Nitro BFF** 访问后端 API，并将 Keycloak 访问令牌保存在 httpOnly 会话 Cookie 中。完整的项目介绍、架构、截图、GIF 与启动指南请见[根目录 README](../../README.md)。

## 页面

| 路径 | 说明 |
| --- | --- |
| `/login` | 邮箱与密码登录 |
| `/register` | 注册新账户（姓、名、邮箱、至少 8 位密码） |
| `/` | 按日期搜索可预订公寓；客户端关键词筛选、分页（每页 24 条）、深浅色主题与预订弹窗 |
| `/bookings/[id]` | 当前用户的预订详情、价格拆分与评价入口 |
| `/profile` | 个人资料与本地保存的最近预订 |

## BFF 路由

浏览器只调用同源 `/api/*`，由 Nitro 服务端附加 Bearer Token 后转发至 `NUXT_API_BASE` 指向的 `Havira.Api`：

| 方法 | Nuxt 路由 | 说明 |
| --- | --- | --- |
| `GET` | `/api/auth/session` | 读取当前会话用户 |
| `POST` | `/api/auth/login` | 登录并写入加密会话 Cookie |
| `POST` | `/api/auth/register` | 注册账户 |
| `POST` | `/api/auth/logout` | 清除会话 |
| `GET` | `/api/apartments` | 按 `startDate`、`endDate` 查询可用公寓 |
| `POST` | `/api/bookings` | 创建预订 |
| `GET` | `/api/bookings/[id]` | 查询本人预订详情 |
| `POST` | `/api/reviews` | 提交评价 |

会话 Cookie 名为 `havira-session`，使用 `httpOnly`、`sameSite=lax`，生产环境启用 `secure`。BFF 按访问令牌的 `exp` 判断过期（预留 5 秒余量），过期后清除会话并返回 401；当前不包含 refresh token 静默续期。

## 环境变量

| 变量 | 默认值 / 说明 |
| --- | --- |
| `NUXT_API_BASE` | 服务端访问后端 API 的基地址，默认 `http://localhost:5000`；使用 Aspire 时自动注入 |
| `NUXT_SESSION_PASSWORD` | 加密会话 Cookie 的服务端密钥；仓库内开发默认值仅用于本地，部署时必须设置为足够长的随机密钥（至少 32 字符） |

## 本地开发

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

需要先启动后端 API 及其依赖（PostgreSQL、Redis、Keycloak），推荐使用根目录说明中的 Aspire 编排。

常用脚本：

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 启动 Nuxt 开发服务器 |
| `pnpm build` | 构建生产产物 |
| `pnpm preview` | 预览生产构建 |
| `pnpm lint` | 运行 ESLint |
| `pnpm typecheck` | 运行 Nuxt / TypeScript 类型检查 |

## 目录导览

```text
app/
├── pages/          # 首页、预订详情、个人中心、登录、注册
├── composables/    # useAuth、useRecentBookings
├── middleware/     # 全局登录守卫
├── utils/          # API 错误映射与格式化
└── assets/css/     # Tailwind CSS 与主题变量
server/
├── routes/api/     # Nitro BFF 路由
└── utils/          # API 转发与会话工具
shared/
└── types.ts        # 前后端共享类型
```
