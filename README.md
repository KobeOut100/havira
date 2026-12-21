# Havira

**找到下一处安心落脚的地方。** Havira 是一个基于 **Clean Architecture + DDD + CQRS** 的公寓预订全栈示例项目：后端使用 .NET 10，前端使用 Nuxt 4 + Nuxt UI 4，通过 Nitro BFF 将访问令牌安全地保存在 httpOnly 会话 Cookie 中。

![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)
![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core-Web_API-512BD4?logo=dotnet&logoColor=white)
![EF Core 10](https://img.shields.io/badge/EF_Core-10-512BD4)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)
![Keycloak](https://img.shields.io/badge/Keycloak-Identity-00A6A6)
![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82?logo=nuxt&logoColor=white)
![Nuxt UI 4](https://img.shields.io/badge/Nuxt_UI-4-00DC82)

> **品牌释义**：**Havira** 取自 *Haven（安心落脚之处）* 与 *Aura（城市散发的独特气息）*。希望每一次抵达，都从一处让人放松的空间开始。下面所有命令均从仓库根目录执行。

## 目录

- [演示 GIF](#演示-gif)
- [界面预览](#界面预览)
- [核心功能](#核心功能)
- [系统架构](#系统架构)
- [预订流程与业务规则](#预订流程与业务规则)
- [技术栈](#技术栈)
- [工程结构](#工程结构)
- [快速开始](#快速开始)
- [配置说明](#配置说明)
- [API 一览](#api-一览)
- [测试与质量](#测试与质量)
- [已知限制与后续方向](#已知限制与后续方向)

## 演示 GIF

从输入关键词筛选房源，到确认预订、查看价格明细，再到个人中心里的最近预订——下面是一段来自本地开发环境的真实界面录屏：

![Havira 完整预订流程 GIF 演示：输入 LLC 筛选房源、打开预订弹窗确认日期、提交预订、查看价格明细并跳转个人中心](docs/images/demo.gif)

演示动线：

`已登录首页输入“LLC”筛选（7 个结果）` → `选择 Breitenberg LLC 并点击“立即预订”` → `在弹窗核对 3 晚入住日期与房费后点击“确认预订”` → `查看预订详情与价格拆分` → `个人中心查看最近预订`。

> 演示中的房东名称、地址与房源信息由 Faker 演示数据生成；截图与 GIF 均取自真实运行页面，不包含示意性 UI 合成。GIF 为 1200 × 750、约 14 秒的循环演示，已剪去操作之间的等待帧。

## 界面预览

| 亮色主题 · 房源搜索 | 深色主题 · 关键词筛选 |
| :---: | :---: |
| ![亮色主题首页：日期搜索栏与三列可预订公寓卡片](docs/images/home-light.png) | ![深色主题首页：输入 LLC 后筛出匹配的公寓](docs/images/home-dark-filter.png) |

| 预订确认弹窗 | 预订详情与价格明细 |
| :---: | :---: |
| ![预订确认弹窗：可调整入住和离店日期，实时显示 3 晚、房费与确认按钮](docs/images/booking-modal.png) | ![预订详情页：订单状态、3 晚日期区间、房费/清洁费/设施附加费与总价](docs/images/booking-detail.png) |

| 个人中心 · 最近预订 | 登录页 |
| :---: | :---: |
| ![个人中心：用户资料卡、退出登录与最近预订列表](docs/images/profile.png) | ![登录页：邮箱和密码登录表单，支持深浅色主题切换](docs/images/login.png) |

亮色与深色主题可随时切换；房源列表支持按名称或城市即时筛选、客户端分页，外币金额与日期均按当前界面语言格式化。

> 上图的亮色首页是新建演示会话的初始状态（100 个可预订房源）；深色筛选、预订详情与个人中心取自同一账号完成预订后的真实状态。预订 `Breitenberg LLC` 后，再筛选 `LLC` 的结果从 7 个变为 6 个——已订房源会即时从可预订列表中消失。

## 核心功能

| 模块 | 用户能看到什么 | 实现要点 |
| --- | --- | --- |
| 找房与筛选 | 选择入住/离店日期后搜索可预订公寓；按名称或城市即时过滤；每页 24 条；深浅色主题 | Nuxt 4 页面与 `useAuth` 等 composables；`SearchApartmentsQueryHandler` 通过 Dapper 查询可用房源 |
| 在线预订 | 在房源卡片点击“立即预订”，弹窗内可调整日期并实时看到晚数、房费与总价；确认后生成预订 | `ReserveBookingCommand` + FluentValidation + 重叠检查 + `PricingService` 自动计价 + 乐观并发保护 |
| 订单详情 | 查看订单编号、日期、状态、房费/清洁费/设施附加费/总价；非本人订单不可见 | `GetBookingQueryHandler` 校验 `booking.UserId == 当前用户`；查询结果经 Redis 缓存 |
| 个人中心 | 查看账户资料与最近预订，退出登录 | `useRecentBookings` 将最近预订保存在浏览器本地，资料来自会话用户 |
| 账户与认证 | 邮箱注册、登录、自动恢复会话、退出登录 | Keycloak 管理用户与签发令牌；Nitro BFF 使用加密 httpOnly Cookie 托管会话 |
| 评价能力 | 订单未完成时提示“完成入住后可评价” | `Review` 聚合、`AddReviewCommand` 与 `POST /api/v1/reviews` 已实现，仅有 `Completed` 订单可评价 |
| 工程与可靠性 | 统一的校验错误与异常响应、请求关联 ID、链路日志、健康检查 | MediatR 管道行为、Outbox + Quartz、Serilog + Seq、OpenTelemetry、Aspire ServiceDefaults |

## 系统架构

```mermaid
flowchart TB
    subgraph Client["浏览器"]
        UI["Nuxt UI 页面<br/>搜索 · 预订 · 详情 · 评价 · 个人中心"]
    end

    subgraph Web["Havira.Web · Nuxt 4"]
        Pages["Vue 页面 / Composables"]
        BFF["Nitro BFF 路由<br/>httpOnly 会话 Cookie"]
        Pages --> BFF
    end

    subgraph Api["Havira.Api · ASP.NET Core"]
        Controllers["版本化 Controllers<br/>/api/v1"]
        Pipeline["MediatR 管道<br/>校验 · 查询缓存"]
        Controllers --> Pipeline
    end

    subgraph App["Havira.Application"]
        Handlers["Commands · Queries<br/>领域事件处理器"]
    end

    subgraph Domain["Havira.Domain"]
        Model["聚合 · 值对象 · 领域事件 · 领域规则"]
    end

    subgraph Infra["Havira.Infrastructure"]
        Persistence["EF Core 仓储 · Dapper"]
        Outbox["Quartz Outbox 任务"]
        Identity["Keycloak 管理客户端<br/>JWT · 权限服务 · 缓存"]
    end

    Pg[(PostgreSQL)]
    Redis[(Redis)]
    Kc[(Keycloak)]
    Seq[(Seq / OpenTelemetry)]

    UI --> Pages
    BFF -- "REST /api/v1 · Bearer Token" --> Controllers
    Pipeline --> Handlers
    Handlers --> Model
    Handlers --> Persistence
    Persistence --> Pg
    Handlers --> Redis
    Outbox --> Handlers
    Identity --> Kc
    Api --> Seq
```

依赖方向遵循整洁架构原则：`Api → Application → Domain`，`Infrastructure` 实现 `Application` 声明的端口并由 `Api` 在启动时组合；`Domain` 不依赖其他项目。

| 项目 | 职责 | 关键实现 |
| --- | --- | --- |
| `Havira.Domain` | 企业核心业务规则 | `Apartment`、`Booking`、`Review`、`User` 聚合，`Money`、`DateRange`、`PricingService` 等领域模型与领域事件 |
| `Havira.Application` | 用例编排与端口定义 | MediatR 命令/查询、FluentValidation 验证器、异常/缓存/日志行为、领域事件处理器 |
| `Havira.Infrastructure` | 技术实现 | EF Core + Npgsql 持久化、Dapper 只读查询、Redis 缓存、Keycloak Admin/JWT、Quartz Outbox |
| `Havira.Api` | HTTP 入口 | 版本化控制器、自定义异常处理中间件、权限策略、Swagger、健康检查 |
| `Havira.ServiceDefaults` | 服务默认能力 | OpenTelemetry、标准健康检查、服务发现、HTTP 弹性策略 |
| `Havira.AppHost` | .NET Aspire 编排 | PostgreSQL、Redis、Keycloak、Seq、API 与 Nuxt 前端的依赖关系与配置注入 |
| `Havira.Web` | 前端与 BFF | Nuxt 4 + Nuxt UI 4 页面、composables、Nitro 同源 BFF 路由、会话 Cookie |

### 身份认证与 BFF

浏览器只访问 Nuxt 同源的 `/api/*` 路由，从不在浏览器中持有或直接发送 Keycloak 访问令牌：

```text
浏览器 ──同源请求──▶ Nitro BFF ──Authorization: Bearer <token>──▶ Havira.Api/Users/login ──▶ Keycloak
                         │
                         └─ 加密会话写入 httpOnly Cookie（havira-session）
```

- **注册**：BFF 调用 API；API 通过 Keycloak Admin API 创建用户，读取新建用户的 `Location` 作为 `identityId`，再保存业务数据库中的 `User` 并绑定默认 `Registered` 角色。
- **登录**：API 使用 Password Grant 从 Keycloak 获取访问令牌；BFF 将令牌及其 `exp` 写入加密会话 Cookie。
- **会话**：Cookie 为 `httpOnly`、`sameSite=lax`，生产环境自动启用 `secure`，最长 7 天；BFF 每次读取会话都会检查令牌 `exp`（预留 5 秒余量），过期后清除会话并返回 `401 登录已过期，请重新登录`。
- **授权**：JWT 通过后，自定义 Claims 转换以 `identityId` 加载数据库角色并补充 `sub` 与角色声明；`[HasPermission("users:read")]` 由动态权限策略按用户权限集合校验。

开发 realm 中的访问令牌有效期为 **300 秒**，而会话 Cookie 上限为 7 天：超过令牌有效期需要重新登录，目前没有 refresh token 静默续期。

## 预订流程与业务规则

```mermaid
sequenceDiagram
    actor U as 用户
    participant W as Nuxt Web
    participant B as Nitro BFF
    participant A as Havira.Api
    participant D as PostgreSQL
    participant Q as Quartz Outbox
    participant K as Keycloak

    Note over U,K: 登录与会话
    U->>W: 输入邮箱和密码
    W->>B: POST /api/auth/login
    B->>A: POST /api/v1/users/login
    A->>K: Password Grant
    K-->>A: accessToken
    A-->>B: accessToken
    B-->>W: 写入 httpOnly 会话 Cookie

    Note over U,D: 搜索可订房源
    U->>W: 选择入住/离店日期并搜索
    W->>B: GET /api/apartments?startDate=...&endDate=...
    B->>A: GET /api/v1/apartments（Bearer）
    A->>D: 排除与活跃订单重叠的公寓
    D-->>A: 可预订公寓列表
    A-->>W: JSON → 客户端筛选与分页

    Note over U,Q: 创建预订
    U->>W: 在弹窗中确认日期并点击“确认预订”
    W->>B: POST /api/bookings
    B->>A: POST /api/v1/bookings（Bearer）
    A->>D: 校验、重叠检查与事务保存
    A-->>B: 201 Created + bookingId
    B-->>W: 跳转 /bookings/{id}
    Q->>D: 定时轮询 outbox_messages
    Q->>Q: 发布 BookingReservedDomainEvent → IEmailService（当前为空实现）
```

**计价规则**（`PricingService`）：

- **房费** = 公寓每晚价格 × 入住晚数（`End.DayNumber - Start.DayNumber`）；
- **设施附加费** = 房费 × 设施比例之和：花园景观 `GardenView` 与山景 `MountainView` 各 `+5%`，空调 `AirConditioning` 与停车 `Parking` 各 `+1%`，其余设施不额外收费；
- **总价** = 房费 + 清洁费 + 设施附加费。金额使用 `decimal` 计算，界面展示时四舍五入到两位小数。

以演示弹窗中的房源为例：`US$84.69 × 3 晚 = US$254.07`，清洁费 `US$156.98`，设施比例为 `5% + 1% = 6%`，附加费为 `US$15.2442`，原值合计 `US$426.2942`，页面展示为 **US$426.30**。

**预订状态与一致性**：

- 新建预订初始状态为 `Reserved`（界面显示“待确认”）。领域模型支持 `Confirm`、`Reject`、`Complete`、`Cancel` 状态迁移；其中 `Cancel` 仅允许在入住日开始之前或当天执行。
- 搜索查询排除状态为 `Reserved`、`Confirmed`、`Completed` 且日期区间重叠的预订；创建预订时再次检查重叠，并捕获 EF Core 并发异常转换为 `Booking.Overlap` 业务错误。
- 领域事件由 `ApplicationDbContext.SaveChangesAsync` 转为 `OutboxMessage`，与业务数据在同一数据库事务中写入；Quartz 默认每 10 秒批量处理最多 10 条未处理消息，经 MediatR 发布后回写处理时间或错误信息。
- `GetBookingQuery` 的缓存键为 `bookings-{BookingId}`，默认写入 Redis 1 分钟；角色与权限查询同样使用 1 分钟 Redis 缓存。

## 技术栈

| 领域 | 技术选型 |
| --- | --- |
| 后端 | .NET 10、ASP.NET Core Web API、MediatR 12、FluentValidation、Dapper、API Versioning |
| 数据与缓存 | PostgreSQL、EF Core 10 + Npgsql、Dapper、Redis（StackExchangeRedisCache） |
| 身份与权限 | Keycloak、JWT Bearer、Keycloak Admin REST 客户端、自定义 Claims 转换、动态权限策略 |
| 一致性与任务 | 领域事件、事务性 Outbox、Quartz、Result/Error 模式 |
| 前端 | Nuxt 4、Vue 3、TypeScript、Nuxt UI 4、Tailwind CSS 4、Nitro BFF、pnpm |
| 可观测性 | Serilog + Seq、OpenTelemetry、ASP.NET Core Health Checks、请求关联 ID |
| 编排与测试 | .NET Aspire 13、Docker、xUnit、FluentAssertions、NSubstitute、NetArchTest、Testcontainers、WebApplicationFactory |

NuGet 版本集中管理在 `Directory.Packages.props`，构建属性与分析器规则位于 `Directory.Build.props`；前端包版本见 `src/Havira.Web/package.json`。

## 工程结构

```text
Havira/                               # 仓库根目录
├── README.md                          # 项目主文档（本文件）
├── docs/
│   └── images/                        # 演示 GIF 与 README 截图
├── Havira.slnx                       # 解决方案入口
├── Directory.Build.props              # 共享 MSBuild 属性、分析器与警告策略
├── Directory.Packages.props           # NuGet 中央包版本管理
├── docker-compose.yml                 # PostgreSQL、Redis、Keycloak、Seq 及 API 容器
├── .files/
│   └── havira-realm-export.json       # Keycloak 开发 realm 导出
├── src/
│   ├── Havira.Domain/                # 聚合、值对象、领域事件、领域错误
│   ├── Havira.Application/           # CQRS 命令/查询、验证器、行为与端口
│   ├── Havira.Infrastructure/        # EF Core、Dapper、缓存、认证、Outbox
│   ├── Havira.Api/                   # Controllers、中间件、Swagger、启动配置
│   ├── Havira.ServiceDefaults/       # OpenTelemetry、健康检查、弹性策略
│   ├── Havira.AppHost/               # .NET Aspire 编排入口
│   └── Havira.Web/                   # Nuxt 4 前端
│       ├── app/                       # pages、composables、middleware、utils
│       ├── server/                    # Nitro BFF 路由与会话工具
│       ├── shared/                    # 前后端共享类型
│       └── nuxt.config.ts             # 运行时配置与模块
└── test/
    ├── Havira.Domain.UnitTests/
    ├── Havira.Application.UnitTests/
    ├── Havira.ArchitectureTests/
    ├── Havira.Application.IntegrationTests/
    └── Havira.Api.FunctionalTests/
```

前端主要页面位于 `app/pages/`：`index.vue`（找房与预订弹窗）、`bookings/[id].vue`（预订详情）、`profile.vue`（个人中心）、`login.vue`、`register.vue`。BFF 路由位于 `server/routes/api/`，包括 `auth/login`、`auth/register`、`auth/logout`、`auth/session`、`apartments`、`bookings`、`bookings/[id]` 与 `reviews`。

## 快速开始

### 前置条件

- **.NET 10 SDK**
- **Docker Desktop / Docker Engine**（运行 PostgreSQL、Redis、Keycloak、Seq）
- **Node.js 24** 与 **pnpm**（仓库声明的 `packageManager` 为 `pnpm@12.15.0`）
- 可选：**.NET Aspire CLI**（未安装时可直接使用 `dotnet run`）

### 方式一：Aspire 一键编排（推荐）

```bash
aspire start --apphost src/Havira.AppHost
# 未安装 Aspire CLI 时：
# dotnet run --project src/Havira.AppHost
```

AppHost 会启动并编排以下资源，**实际访问地址以 Aspire 仪表板为准**（仪表板默认位于 <http://localhost:15888>）：

| 资源 | 说明 |
| --- | --- |
| `postgres` / `database` | PostgreSQL，宿主端口 `6543`，数据卷 `havira-postgres-data`，并附带 pgAdmin |
| `cache` | Redis，数据卷 `havira-redis-data` |
| `keycloak` | 导入 `.files/havira-realm-export.json` 的开发 realm，数据卷 `havira-keycloak-data` |
| `seq` | 集中日志查看端，接收 API 的 Serilog 输出 |
| `api` | ASP.NET Core API；等待数据库、Redis、Keycloak 就绪并注入身份与日志地址，健康检查 `/health` |
| `web` | Nuxt 开发服务器；通过 pnpm 安装依赖并将 `NUXT_API_BASE` 指向 API，等待 API 就绪 |

首次启动需要拉取容器镜像并执行前端依赖安装，耗时取决于网络。停止时在终端按 `Ctrl+C`，或执行 `aspire stop`。首次查看前端的地址请从 Aspire 仪表板的 `web` 资源获取。

### 方式二：手动启动依赖、API 与前端

适用于未安装 Aspire CLI 或需要分别调试前后端的场景。

**1. 启动基础设施**

在仓库根目录启动 PostgreSQL、Redis、Keycloak 与 Seq（Compose 已包含 API，此处只选择依赖服务；若只想用容器运行整个后端，可自行执行 `docker compose up -d --build`）：

```bash
docker compose up -d havira-db havira-redis havira-idp havira-seq
```

**2. 在宿主机启动 API**

`appsettings.Development.json` 中的主机名面向 Compose 容器网络，宿主机运行时需用环境变量覆盖为 `localhost`（以下为 Bash 写法）：

```bash
export ConnectionStrings__Database='Host=localhost;Port=5432;Database=havira;Username=postgres;Password=postgres'
export ConnectionStrings__Cache='localhost:6379'
export Authentication__ValidIssuer='http://localhost:18080/realms/havira'
export Authentication__MetadataUrl='http://localhost:18080/realms/havira/.well-known/openid-configuration'
export Keycloak__BaseUrl='http://localhost:18080'
export Keycloak__AdminUrl='http://localhost:18080/admin/realms/havira/'
export Keycloak__TokenUrl='http://localhost:18080/realms/havira/protocol/openid-connect/token'
export Serilog__WriteTo__1__Name='Seq'
export Serilog__WriteTo__1__Args__serverUrl='http://localhost:5341'

dotnet run --project src/Havira.Api --launch-profile http
```

API 以 Development 环境启动时会自动执行 EF Core 迁移、写入演示房源并开启 Swagger。启动后访问：

- API：<http://localhost:5000>
- Swagger UI：<http://localhost:5000/swagger>
- 健康检查：<http://localhost:5000/health>、<http://localhost:5000/alive>
- Keycloak 管理控制台：<http://localhost:18080>（开发默认账号 `admin` / `admin`）

> PowerShell 请使用 `$env:变量名='值'` 的形式设置环境变量；也可以使用 User Secrets 或 IDE 启动配置注入。

**3. 启动 Nuxt 前端**

新开终端，在仓库根目录执行：

```bash
cd src/Havira.Web
pnpm install

export NUXT_API_BASE='http://localhost:5000'
export NUXT_SESSION_PASSWORD='replace-with-a-random-secret-of-at-least-32-chars'
pnpm dev
```

打开 <http://localhost:3000>。Keycloak realm **不预置业务用户与演示账号**，请先进入注册页 <http://localhost:3000/register> 创建账号（姓、名、邮箱、至少 8 位密码），随后使用该邮箱和密码登录。

### 手动启动的停止方式

- 前端与 API：在各自终端按 `Ctrl+C`；
- 基础设施：`docker compose down`（保留数据卷；如需清空本地数据请显式使用 `docker compose down -v`）。

## 配置说明

| 配置项 | 所在位置 | 说明 |
| --- | --- | --- |
| `ConnectionStrings__Database` | API | PostgreSQL 连接串；Aspire 下由 `database` 资源注入 |
| `ConnectionStrings__Cache` | API | Redis 连接串；Aspire 下由 `cache` 资源注入 |
| `Authentication__Audience` / `ValidIssuer` / `MetadataUrl` | API | JWT Bearer 校验参数，`RequireHttpsMetadata` 在开发配置中为 `false` |
| `Keycloak__BaseUrl` / `AdminUrl` / `TokenUrl` | API | Keycloak 地址、Admin API 与管理令牌端点；客户端 ID 与密钥位于 Development 配置，生产必须替换 |
| `Serilog__WriteTo__1__Name` / `Serilog__WriteTo__1__Args__serverUrl` | API | Seq 日志输出名称与接收地址；全量配置会覆盖 `appsettings.Development.json` 中的同名数组，手动启动时两者需一起提供，Aspire 会自动注入 |
| `Outbox__IntervalInSeconds` / `BatchSize` | API | Outbox 轮询间隔与批大小，`appsettings.Development.json` 中默认为 `10` / `10` |
| `NUXT_API_BASE` | Web（服务端） | BFF 访问后端 API 的基地址，默认 `http://localhost:5000`；Aspire 自动注入 API 地址 |
| `NUXT_SESSION_PASSWORD` | Web（服务端） | 加密会话 Cookie 的密钥，开发默认值仅供本地使用；生产必须设置为足够长的随机密钥（建议 32 字符以上） |
| `ASPNETCORE_ENVIRONMENT=Development` | API | 开启 Swagger、自动迁移与演示数据填充；生产环境不要启用 |

> **安全提示**：仓库中的 PostgreSQL 密码、Keycloak `admin/admin` 以及 realm 导出里的客户端密钥全部是**本地开发默认值**。部署到共享或生产环境前，请通过环境变量或密钥管理服务替换，且不要将真实凭据提交到版本库。

## API 一览

Swagger UI（仅 Development 环境开启）展示了全部 7 个版本化端点：

![Swagger UI 展示 Havira.Api v1 的公寓、预订、评价与用户端点](docs/images/swagger.png)

所有业务端点位于 `/api/v1`，JSON 请求与响应使用 camelCase：

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| `POST` | `/api/v1/users/register` | 匿名 | 请求体：`email`、`firstName`、`lastName`、`password`；创建 Keycloak 用户与业务用户，成功返回用户 ID |
| `POST` | `/api/v1/users/login` | 匿名 | 请求体：`email`、`password`；成功返回 `{ accessToken }`，凭据错误返回 `401` |
| `GET` | `/api/v1/users/me` | Bearer + `users:read` | 返回当前登录用户的 `id`、`firstName`、`lastName`、`email` |
| `GET` | `/api/v1/apartments` | Bearer | 查询参数：`startDate`、`endDate`（`YYYY-MM-DD`）；返回该日期区间内可预订的公寓 |
| `POST` | `/api/v1/bookings` | Bearer | 请求体：`apartmentId`、`userId`、`startDate`、`endDate`；成功返回 `201 Created`、预订 ID 与 `Location` 头 |
| `GET` | `/api/v1/bookings/{id}` | Bearer | 返回当前用户自己的预订详情；不存在或不属于当前用户时返回 `404` |
| `POST` | `/api/v1/reviews` | Bearer | 请求体：`bookingId`、`rating`（1–5）、`comment`；仅 `Completed` 订单可评价，成功返回 `200 OK` |

补充说明：

- **统一错误语义**：业务错误使用 `Result` / `Error` 返回并映射为相应 HTTP 状态码；FluentValidation 校验失败由异常处理中间件转换为 `400 ProblemDetails`，标题为 `Validation error`，并附带各字段错误。
- **健康检查**：`/health` 汇总 PostgreSQL、Redis 与 Keycloak 依赖健康状态，`/alive` 为进程存活探针。
- **业务端点之外的 BFF 路由**：浏览器侧调用的是 Nuxt 的 `/api/auth/login`、`/api/auth/register`、`/api/auth/logout`、`/api/auth/session`、`/api/apartments`、`/api/bookings`、`/api/bookings/{id}` 与 `/api/reviews`，由 Nitro 代理并附加令牌。

## 测试与质量

### 后端测试

```bash
dotnet test Havira.slnx
```

测试工程按层次划分，共包含 **46 个用例**（含 `[Theory]` 展开）：

| 测试项目 | 用例数 | 覆盖重点 |
| --- | ---: | --- |
| `Havira.Domain.UnitTests` | 6 | `Booking` 预订事件、`PricingService` 计价、`User` 创建事件与默认角色 |
| `Havira.Application.UnitTests` | 6 | `ReserveBooking` 的用户/公寓校验、重叠拒绝、并发异常转换、成功路径与仓储写入 |
| `Havira.ArchitectureTests` | 14 | 层间依赖方向、领域事件命名与密封约束、命令/查询处理器与验证器命名约束 |
| `Havira.Application.IntegrationTests` | 4 | 使用 Testcontainers 验证房源搜索与预订命令的数据库交互 |
| `Havira.Api.FunctionalTests` | 16 | 注册校验、登录与鉴权、当前用户接口的端到端 HTTP 行为 |

集成与功能测试通过 `WebApplicationFactory` 与 Testcontainers 启动真实的 PostgreSQL、Redis 与 Keycloak 容器，运行前需确保 Docker 可用且能拉取对应镜像。

### 前端检查

```bash
cd src/Havira.Web
pnpm lint
pnpm typecheck
pnpm build
```

拆分设计：`Havira.Domain.UnitTests` 与 `Application.UnitTests` 验证核心规则；`ArchitectureTests` 以 NetArchTest 固化分层边界；`IntegrationTests` 验证数据库查询与命令处理器；`FunctionalTests` 覆盖 HTTP 契约和认证握手。

## 已知限制与后续方向

| 主题 | 当前实现 | 可以继续完善 |
| --- | --- | --- |
| 预订生命周期 | HTTP API 与 Web 仅支持创建、查询预订；`Confirm`、`Reject`、`Complete`、`Cancel` 只在 Application 层实现，界面中的新预订保持“待确认” | 增加管理端/房东端操作入口与状态流转界面 |
| 支付与通知 | 不包含支付；`EmailService` 为空实现，Outbox 只负责发布事件并调用它，不会发送真实邮件，也没有“10 分钟未确认自动取消”的任务 | 接入支付网关、真实邮件服务、超时取消任务 |
| 评价入口 | 领域规则要求订单为 `Completed` 才可评价；界面据此禁用未完成订单的评价；但 `POST /reviews` 尚未校验调用者是否为预订本人，也没有一人一评唯一约束 | 增加订单归属与重复评价校验，并提供可到达 `Completed` 的业务流程 |
| 预订归属校验 | `ReserveBookingRequest` 的 `userId` 目前由调用方传入，服务端尚未强制其等于令牌用户；BFF 正常流程传入会话用户 | 服务端直接从认证主体解析用户 ID，忽略请求体中的 `userId` |
| 查询与种子数据 | 房源搜索一次返回所有可用公寓，由浏览器完成关键词筛选与 24 条/页分页；开发环境每次启动都会追加约 100 条 Faker 演示房源 | 将筛选、排序与分页下推到服务端；使开发种子数据幂等 |
| 日期边界 | 搜索与重叠检查使用闭区间（退房日等于另一订单入住日也算重叠），而创建预订要求离店日严格晚于入住日 | 统一为半开区间 `[start, end)` 并同步相关测试 |
| 会话续期 | realm 访问令牌有效期 300 秒，BFF 会话 Cookie 最长 7 天；令牌过期后清除会话并要求重新登录，没有 refresh token | 在 BFF 中实现安全的服务端刷新与并发请求协调 |
| 错误提示映射 | 前端错误映射使用部分复数键（如 `Bookings.Overlap`），后端错误码为单数（如 `Booking.Overlap`），少数业务错误可能回退为通用提示 | 统一错误码契约，补充端到端错误文案测试 |

---

**Havira** · Clean Architecture × DDD × CQRS × .NET 10 × Nuxt 4
