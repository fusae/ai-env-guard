// Chinese static homepage and high-intent SEO/GEO landing page definitions for /zh/.

export const ZH_HOME = {
  title: 'AI Env Guard — AI 防封与网络浏览器环境检测（IP纯净度 / WebRTC / 时区）',
  description: '免费免登录检测出口 IP 纯净度（住宅 ISP vs 机房 ASN）、WebRTC 真实 IP 泄露、时区不一致与浏览器自动化信号。一键排查 Claude 封号、ChatGPT 降智、Cursor 限制与 Stripe 拒付。',
  ogTitle: 'AI 防封环境检测（3 秒自检 IP / WebRTC / 时区）| AI Env Guard',
  ogDescription: '免费免登录排查出口 IP ASN、WebRTC 公网泄露、系统时区冲突与浏览器硬件信号，支持一键复制不含真实 IP 的脱敏报告。',
  h1: '检测你的 AI 防封网络与浏览器环境',
  faqs: [
    {
      q: '为什么新注册的 Claude 账号经常秒封或停用？',
      a: '大多数秒封并非邮箱问题，而是出口 IP 属于机房/数据中心 ASN（如 AWS、GCP、DigitalOcean、Vultr、腾讯云等）或高复用共享机场节点，再叠加 WebRTC 泄露本地真实 IP 或浏览器时区冲突。建议在注册前先用 envguard.dev 自检，换用独享静态住宅 ISP IP 并隔离浏览器环境。'
    },
    {
      q: '为什么 ChatGPT 会突然降智或频繁弹出人机验证？',
      a: '当出口 IP 被归类为数据中心/代理网段或同一 IP 上有大量异常并发请求时，OpenAI 风控会触发静默降级、强制验证或限制高阶模型。可通过 envguard.dev 检测当前 IP 是否被标记为机房/代理以及是否存在 WebRTC 泄露。'
    },
    {
      q: '为什么在 Claude Pro、Cursor、ChatGPT Plus 上用 Stripe 绑卡总是拒付？',
      a: 'Stripe Radar 会联合校验出口 IP 类型、IP 所在地区、浏览器时区、WebRTC 候选地址与账单邮编。使用机房 IP 或美国 IP 却上报东八区时区极易触发高风险拒付。建议配合干净的静态住宅 ISP IP、同步时区并使用俄勒冈（OR）、特拉华（DE）、蒙大拿（MT）或新罕布什尔（NH）等美国 0% 免税州账单地址。'
    },
    {
      q: '为什么网页版 Claude 正常，终端里的 Claude Code 却报 Region not supported？',
      a: '因为浏览器代理插件或指纹浏览器只接管浏览器进程流量，终端里的 Claude Code、Codex CLI 与 API SDK 默认直连本地宽带。需要配置 HTTP_PROXY / HTTPS_PROXY 或开启全局 TUN 模式，并用开源终端检测工具 claude-env-check 验证终端出口。'
    },
    {
      q: '在 envguard.dev 检测会泄露我的真实 IP 或隐私吗？',
      a: '不会。工具免登录使用，硬件与时区检测全部在浏览器本地完成；点击「复制报告（不含 IP）」时会自动剔除真实 IP、地理位置、运营商、时区、语言和显卡标识，只保留评分与四项结论。'
    }
  ]
};

export const ZH_LANDING_PAGES = [
  {
    slug: 'claude-ban-check',
    enSlug: 'claude-ban-check',
    navLabel: 'Claude 封号排查',
    title: 'Claude 注册秒封怎么排查？IP 纯净度与浏览器环境自检 | AI Env Guard',
    description: '注册 Claude 或开通 Claude Pro 后秒封？3 秒免费检测出口 IP 是否为机房/机场 ASN、是否存在 WebRTC 真实 IP 泄露、时区不一致与浏览器自动化特征。',
    h1: 'Claude 账号秒封排查：3 秒自检 IP、WebRTC 与浏览器风控信号',
    guideTitle: '为什么 Anthropic Claude 新号容易注册秒封或订阅后被停用？',
    tldr: 'Claude 秒封的核心诱因通常是「出口 IP 被识别为机房/共享 VPN ASN」叠加「WebRTC 泄露真实 IP 或浏览器时区冲突」。在重新注册或登录前，先用上方工具把 IP、WebRTC、时区三项核心信号测到 100 分，再绑定独享静态住宅 IP 与独立浏览器容器。',
    paragraphs: [
      '许多用户遇到 Claude 注册几分钟就被禁用（Account Disabled），或者刚充完 Claude Pro 就退款封号，第一反应是怀疑邮箱或手机号。但实测中，绝大多数即时风控来自网络声誉与环境一致性：Anthropic 会实时校验出口 IP 的 ASN 归属、历史滥用密度以及浏览器环境信号。绝大多数普通机场和廉价 VPS 出口落在 AWS、Google Cloud、DigitalOcean、Vultr、Hetzner、OVH 或腾讯云等机房网段，成千上万个账号共享同一批 IPv4，新号一上线就容易连坐封禁。',
      '即便更换了更贵的节点，仍有两类隐蔽泄露会让新号直接暴露：第一是 WebRTC STUN 泄露——浏览器即使配置了 HTTP/SOCKS 代理，WebRTC 仍可能通过 UDP 暴露你本地真实的运营商公网 IP；第二是时区与环境关联——美国出口 IP 搭配 <code>Asia/Shanghai</code> 系统时区、残留旧账号 Cookie 或异常 WebGL/WebDriver 自动化信号，都会在注册与手机验证环节迅速拉高风控分。',
      '操作建议：先看上方四项检测结果，再决定是否注册或切号。理想标准是：IP 明确显示为非机房、非代理的运营商/商业宽带（推荐独享 <a href="/go/proxy?from=zh-claude-ban-check" target="_blank" rel="noopener sponsored">静态住宅 ISP 代理</a>，结账输入优惠码 <code>GXQVUA_081067</code>），WebRTC 零额外公网 IP，浏览器时区与出口 IP 完全一致，并用 <a href="/go/adspower?from=zh-claude-ban-check" target="_blank" rel="noopener sponsored">AdsPower 指纹浏览器</a>（推荐码 <code>YtPJkN</code>）做到「一号一 IP 一容器」。如果你同时使用终端版 Claude Code，务必继续核对 <a href="/zh/claude-code-proxy-test/">Claude Code 终端代理自检</a>。'
    ],
    checklist: [
      '出口 IP 类型必须为 ISP 或 Business（非 Hosting / VPN / Proxy），且固定地区不频繁跳国。',
      'WebRTC 检测必须显示「没有额外的公网 IP」或已被容器安全拦截。',
      '浏览器时区必须与出口 IP 所在州/国家严格一致（如美国俄勒冈对应 <code>America/Los_Angeles</code>）。',
      '避免在同一普通浏览器里反复切换被封过的 Claude 账号，用独立浏览器容器隔离 Cookie 与指纹。'
    ],
    faqs: [
      {
        q: '普通机场的「家宽专线」或「原生节点」能防 Claude 封号吗？',
        a: '不一定。很多机场标称「原生」或「住宅」，底层仍是多人共享的商业代理或托管机房 ASN。用本页顶部工具测一次，只要 IP 卡片标红为机房或代理，就依然存在连坐风控风险。'
      },
      {
        q: '已经被封过号的设备，换个节点就能重新注册 Claude 吗？',
        a: '不建议直接用原浏览器重试。旧 Cookie、LocalStorage、硬件指纹和时区习惯会关联旧号。先用指纹浏览器建全新独立配置，绑定全新独享静态住宅 IP 并确认本页得分 100 再注册。'
      },
      {
        q: '用浏览器登 Claude 没问题，为什么连上 Claude Code 就封号？',
        a: '终端 CLI 默认不走浏览器代理，极易直接从本地不支持地区发请求，造成「同一账号瞬间跨国登录」。请查看本网站的 Claude Code 终端代理排查页。'
      }
    ]
  },
  {
    slug: 'stripe-decline-check',
    enSlug: 'stripe-decline-check',
    navLabel: 'Stripe 拒付排查',
    title: 'Stripe 绑卡拒付怎么解决？AI 订阅风控自检与美国 0% 免税州参考 | AI Env Guard',
    description: '开通 Claude Pro、Cursor、ChatGPT Plus 时 Stripe 提示 Your card has been declined？3 秒检测 Stripe Radar 关注的机房 IP、时区冲突、WebRTC 泄露，附美国 0% 免税州邮编参考。',
    h1: 'Stripe 绑卡拒付排查：检查 Radar 风控信号与美国 0% 免税州配置',
    guideTitle: '为什么订阅 AI 服务时 Stripe Radar 会拦截你的虚拟卡或外币卡？',
    tldr: '遇到「Your card has been declined」或「Your card does not support this type of purchase」，很多时候并非余额不足，而是 Stripe Radar 触发了风控拦截。付款前务必消除机房 IP、WebRTC 泄露和时区冲突，并让出口 IP 所在地区与美国免税州账单邮编保持一致。',
    paragraphs: [
      '在订阅 Claude Pro、Cursor Pro、Kiro 或 ChatGPT Plus 时，Stripe Radar 会对每一次结账请求做多维反欺诈评分，重点核对：出口 IP 是否属于云主机/机场 ASN、IP 地理位置与浏览器系统时区是否矛盾、WebRTC 是否暴露第二地区的公网 IP，以及账单地址是否合理。在共享 VPN 或机房 IP 下提交虚拟卡/跨境卡，请求甚至还没到发卡行授权就会被 Stripe 直接拒付。',
      '另一个高频踩坑是「连续猛点重试」与「地区割裂」。例如出口 IP 定位在洛杉矶或纽约，但浏览器上报的是 <code>Asia/Shanghai</code> 时区，或者拒付一次后在脏 IP 下连续刷卡三五次——这会被 Radar 判定为高风险盗刷/测卡（Card Testing），导致卡片指纹和当前网段进入冷却期。',
      '结账前建议按三步校准：第一，通过上方扫描器把网络环境调至绿灯，优先换用与目标州匹配的独享 <a href="/go/proxy?from=zh-stripe-decline-check" target="_blank" rel="noopener sponsored">静态住宅 ISP IP</a>（优惠码 <code>GXQVUA_081067</code>）；第二，在 <a href="/go/adspower?from=zh-stripe-decline-check" target="_blank" rel="noopener sponsored">AdsPower 独立容器</a>（推荐码 <code>YtPJkN</code>）中开启按 IP 自动同步时区并锁定 WebRTC；第三，结合页面下方的美国 0% 消费税免税州参考（俄勒冈 OR、特拉华 DE、蒙大拿 MT、新罕布什尔 NH），选用与出口 IP 时区一致的州邮编，既省州税又降低地理冲突率。'
    ],
    checklist: [
      '付款前先确保本页 IP 检测未命中机房/代理标记，避免在共享机场下刷卡。',
      '确保浏览器时区与出口 IP 时区完全一致（美西配 <code>America/Los_Angeles</code>，美东配 <code>America/New_York</code>）。',
      '使用美国 0% 免税州邮编（OR / DE / MT / NH）时，尽量让出口 IP 与所选州在同区域/同时区。',
      '若已被拒付，不要在原环境反复点 Pay；先换干净环境并间隔数小时再试。'
    ],
    faqs: [
      {
        q: '美国哪些州订阅 AI 服务是 0% 消费税？',
        a: '常用的 4 个美国无州销售税免税州是：俄勒冈州（OR，如 Portland 97204）、特拉华州（DE，如 Wilmington 19801）、蒙大拿州（MT，如 Billings 59101）和新罕布什尔州（NH，如 Manchester 03101）。页面下方可直接一键复制。'
      },
      {
        q: '为什么卡里余额充足、发卡行也没收到扣款记录就被 Stripe 拒绝了？',
        a: '这正是典型的 Stripe Radar 前置风控拦截——Stripe 在向发卡行发起扣款请求前就因 IP 信誉差、WebRTC 泄露或时区异常直接拒绝了交易。'
      },
      {
        q: '换了干净住宅 IP 还是拒付怎么办？',
        a: '除了网络与时区信号，还要检查该卡段（BIN）是否已被对应 AI 平台拉黑，以及是否刚在同一浏览器里高频失败过。建议更换新容器并静置 24 小时，或改用支持该商户的卡段。'
      }
    ]
  },
  {
    slug: 'claude-code-proxy-test',
    enSlug: 'claude-code-proxy-test',
    navLabel: 'Claude Code 终端检测',
    title: 'Claude Code 提示 Region not supported？浏览器与终端 CLI 代理漏连排查 | AI Env Guard',
    description: '网页版 Claude 正常，但终端运行 Claude Code 提示 Region not supported 或封号风险？同时排查浏览器代理与终端 HTTP_PROXY / HTTPS_PROXY / TUN 漏连。',
    h1: 'Claude Code 地区不支持排查：浏览器 + 终端 CLI 双层代理防漏检',
    guideTitle: '为什么网页版 Claude 能打开，终端里的 Claude Code 却依然泄露真实地区？',
    tldr: '浏览器代理插件（SwitchyOmega 等）和指纹浏览器只作用于浏览器进程，zsh / bash / PowerShell 里的 Claude Code、Codex CLI 和 API SDK 默认直接走本地宽带。必须同时完成「浏览器自检」与「终端出口自检」，确保两边出口落在同一个受支持地区的干净 IP。',
    paragraphs: [
      '开发者最常遇到的困惑之一：Chrome 里正常和 Claude 对话，一打开终端跑 <code>claude</code>（Claude Code）、Codex CLI 或 Anthropic SDK 就弹出地区不支持（Region not supported）甚至触发账号异常提醒。根源在于架构差异——浏览器扩展和独立浏览器容器不会接管你操作系统的 Shell 进程，终端里的 Node.js / Python 请求会绕过浏览器规则直连本地宽带。',
      '即便你在代理客户端打开了系统代理，终端漏连依然非常普遍：部分命令行工具只认环境变量 <code>HTTPS_PROXY</code> / <code>HTTP_PROXY</code> / <code>ALL_PROXY</code> 而忽略 macOS/Windows 系统代理；还有些情况下开启了 IPv4 TUN 却漏掉了 IPv6 直连或本地 DNS 解析，导致 Anthropic 同时看到你的美国浏览器会话和不支持地区的终端 API 请求，瞬间触发异地风控。',
      '推荐采用双层自检流程：第一步，在当前页面确认浏览器出口为纯净的非机房 ASN（如标红，建议换用独享 <a href="/go/proxy?from=zh-claude-code-proxy-test" target="_blank" rel="noopener sponsored">静态住宅 ISP 代理</a>，优惠码 <code>GXQVUA_081067</code>）且无 WebRTC/时区冲突；第二步，在你启动 Claude Code 的同一个终端窗口里运行配套开源脚本 <a href="/go/github?from=zh-claude-code-proxy-test" target="_blank" rel="noopener"><code>claude-env-check</code></a>，直接核实 Shell 的实际公网出口、DNS 与环境变量配置，确认与浏览器一致后再登录授权。'
    ],
    checklist: [
      '在当前页确认浏览器出口 IP 归属受支持国家且未被标记为机房/高风险代理。',
      '在启动 Claude Code 的同一个终端中执行 <code>export HTTPS_PROXY=...</code> 或开启完整 TUN 模式（并检查 IPv6 是否漏流）。',
      '运行开源工具 <code>github.com/fusae/claude-env-check</code> 验证终端实际出口 IP 与浏览器一致。',
      '避免一边开着美国网页会话，一边在未配代理的服务器/本地终端里跑同一个 Anthropic 账号。'
    ],
    faqs: [
      {
        q: '为什么设置了系统代理，终端里的 curl 和 Claude Code 还是直连？',
        a: 'macOS 和 Windows 的「系统代理」不会自动注入 Shell 环境变量。除非代理软件开启了全局 TUN 虚拟网卡模式，否则必须在终端显式导出 HTTP_PROXY 与 HTTPS_PROXY。'
      },
      {
        q: '如何一键测试终端里的 Claude Code 实际走了哪个出口 IP？',
        a: '可以使用本站配套的开源脚本 claude-env-check（页尾有直达链接），在目标终端直接检测代理变量、实际出口 IP、地区与连通性。'
      },
      {
        q: '开启 TUN 模式后还需要注意什么？',
        a: '注意两点：一是确认出口节点本身是纯净的静态住宅/高质量 IP 而非万人共享机房节点；二是检查系统是否开启了 IPv6 旁路直连。'
      }
    ]
  },
  {
    slug: 'isp-vs-datacenter-ip',
    enSlug: 'isp-vs-datacenter-ip',
    navLabel: '住宅 IP 真假检测',
    title: '静态住宅 IP 与机房 IP 真假检测：3 秒验证原生 ISP 代理 | AI Env Guard',
    description: '花钱买了号称「原生静态住宅 IP」的代理，到底是不是真 ISP？通过 Cloudflare ASN 与 ipapi.is 逐 IP 威胁情报，3 秒辨别真住宅 ISP 与伪装机房 IP。',
    h1: '静态住宅 IP 真假检测：一键验证 ISP 归属与机房 ASN 标记',
    guideTitle: '如何辨别真正的静态住宅 ISP 代理与「伪住宅」机房 IP？',
    tldr: '市面上大量号称「美国原生 IP」「家宽节点」的廉价代理，底层依然是云主机或托管机房 ASN。真正的静态住宅 ISP 代理在 ASN 和威胁情报库中会明确归属运营商（isp/business），且 is_datacenter、is_vpn、is_proxy 全为 false。',
    paragraphs: [
      '许多用户花钱买了标榜「原生住宅」的 VPS 或代理，结果登 Claude、ChatGPT 或过 Stripe 照样被风控。原因在于「广播地区是美国」不等于「属性是住宅 ISP」。风控系统核心看的是 ASN 归属与专业 IP 情报标签：真正的静态住宅 ISP IP 由本地宽带/电信运营商（如 Comcast、AT&amp;T、Verizon、Cox、RCN 等）宣告，情报属性为 <code>isp</code> 或 <code>business</code>；而机房 IP 归属于 AWS、GCP、Azure、DigitalOcean、Vultr、Hetzner、OVH、Zenlayer、腾讯云等数据中心网段，天然带有高自动化与滥用权重。',
      '当你在 envguard.dev 运行检测时，后端会结合 Cloudflare 边缘实时 ASN 数据与 <code>ipapi.is</code> 对当前精确出口 IP 的独立信誉查询——不做相邻 IP 段猜测，直接返回该 IP 是否命中 <code>is_datacenter</code>、<code>is_vpn</code>、<code>is_proxy</code> 以及 <code>company.type</code>（机房 / 运营商 / 商业宽带）。只要测出类型为「机房」或被标为代理，再怎么清浏览器缓存也没法让风控把它当住宅看。',
      '购买新代理后的标准验货流程：先不要绑定正式账号，直接把代理挂进测试环境打开本页扫描。确认 IP 卡片绿灯通过后，再绑定到正式用途；如果当前代理翻车，可直接对比换用经过验证的独享 <a href="/go/proxy?from=zh-isp-vs-datacenter-ip" target="_blank" rel="noopener sponsored">静态住宅 ISP 代理</a>（结账优惠码 <code>GXQVUA_081067</code>），并搭配 <a href="/go/adspower?from=zh-isp-vs-datacenter-ip" target="_blank" rel="noopener sponsored">AdsPower 独立浏览器环境</a>（推荐码 <code>YtPJkN</code>）固定一对一绑定。'
    ],
    checklist: [
      '点开上方「IP 与网络」卡片的「详情」，核对类型是否为「运营商」或「商业宽带」（避免「机房」）。',
      '核对顶部摘要行的 ASN 机构名称，确认不是常见云服务商（AWS / GCP / DigitalOcean / Vultr 等）。',
      '同时检查 WebRTC 与时区是否匹配，避免「真住宅 IP 配错时区或漏本地 IP」白花钱。',
      '每个高价值 AI 账号尽量做到「1 个静态住宅 IP 固定绑定 1 个独立浏览器配置」。'
    ],
    faqs: [
      {
        q: '动态住宅 IP 和静态住宅 ISP IP，防封该选哪种？',
        a: 'AI 账号长期使用（Claude、ChatGPT、Cursor）优先选「独享静态住宅 ISP IP」。动态住宅 IP 每次连接都会换城市甚至换运营商，反而容易触发频繁异地登录风控。'
      },
      {
        q: '为什么有的代理商说自己是双 ISP，测出来还是标红？',
        a: '部分服务商把被多人重复使用过、已进入代理/VPN 黑名单的静态 IP 继续转售，虽然 ASN 归属运营商，但 is_proxy 或滥用标记已经触发。建议购入后先在本页实测再绑定重要账号。'
      },
      {
        q: '自建海外 VPS 搭建独享节点算不算干净 IP？',
        a: '虽然只有你一个人用，但绝大多数 VPS 的 IP 仍归属数据中心 ASN（Hosting）。对一般网页访问足够，但面对 Claude、ChatGPT 降智检测和 Stripe Radar 时仍容易被归类为机房流量。'
      }
    ]
  },
  {
    slug: 'chatgpt-downgrade-check',
    navLabel: 'ChatGPT 降智检测',
    title: 'ChatGPT 降智检测与频繁验证排查：测出口 IP 纯净度与 ASN | AI Env Guard',
    description: 'ChatGPT 突然变笨降智、不调用联网/推理、频繁弹 Cloudflare 验证？3 秒免费检测当前出口 IP 是否被识别为机房/共享代理，排查 WebRTC 泄露与环境风险。',
    h1: 'ChatGPT 降智检测：排查出口 IP 纯净度、机房 ASN 与 WebRTC 泄露',
    guideTitle: '为什么 ChatGPT 会出现「降智」、禁联网或疯狂弹人机验证？',
    tldr: 'ChatGPT 降智与高频风控（Cloudflare 盾、强制登录验证、关闭深度思考/工具调用）最常见的原因是出口 IP 纯净度太差——共享机场或机房 ASN 触发了 OpenAI 的 PoW/风险降级机制。先在顶部测一遍 IP 类型与 WebRTC，再针对性更换干净住宅出口。',
    paragraphs: [
      '很多 ChatGPT Plus / Pro 用户发现，明明选的是高阶模型，回答却突然变敷衍、逻辑变弱、不触发搜索与代码执行，或者每隔几分钟就要求重新通过 Cloudflare 人机验证。社区俗称的「ChatGPT 降智」，绝大多数情况下与账号本身无关，而是 OpenAI 边缘风控根据你当前出口 IP 的风险分（IP 类型、并发密度、历史滥用记录）对会话实施了降级保护。',
      '普通机场节点和热门云厂商机房（如 AWS、GCP、DigitalOcean、Vultr、甲骨文云等）往往同时承载成百上千名用户的自动化请求，极易被标记为 <code>hosting</code> 或 <code>proxy/vpn</code>。如果浏览器还叠加了 WebRTC 泄露真实本地 IP 或时区错乱，风控等级会进一步上升，不仅容易降智，在续费订阅时还可能直接遭遇 <a href="/zh/stripe-decline-check/">Stripe 拒付</a>。',
      '排查与恢复方法非常直接：先看页面顶部的「IP 与网络」和「WebRTC」两项检测结果。如果显示「被标记为机房或代理」或出现额外公网 IP，说明当前线路正是降智元凶。切换到未被标记的独享 <a href="/go/proxy?from=zh-chatgpt-downgrade-check" target="_blank" rel="noopener sponsored">静态住宅 ISP 代理</a>（优惠码 <code>GXQVUA_081067</code>），并在干净的 <a href="/go/adspower?from=zh-chatgpt-downgrade-check" target="_blank" rel="noopener sponsored">独立浏览器环境</a>（推荐码 <code>YtPJkN</code>）中重新登录后，再观察模型推理质量与人机验证频率。'
    ],
    checklist: [
      '查看顶部「IP 与网络」卡片：尽量保证显示绿色「未被标记为机房或代理」。',
      '确认 WebRTC 未暴露第二公网 IP，避免代理出口与本地宽带同时曝光。',
      '保持常用节点地区稳定（如固定美西或日本纯净 ISP），不要在单次会话中频繁切国。',
      '切换干净 IP 后，建议清理旧会话或新开独立浏览器容器，避免沿用被降级的会话指纹。'
    ],
    faqs: [
      {
        q: '如何判断 ChatGPT 是真的降智了，还是单纯网络风控？',
        a: '可以结合两步确认：先在本页测试当前出口 IP 是否命中机房/代理标记；如果标红且你同时遇到频繁弹验证、语音/搜索受限或回复明显变短，基本就是 IP 纯净度触发了降级策略。'
      },
      {
        q: 'ChatGPT 换干净 IP 后，降智会自动恢复吗？',
        a: '通常在更换纯净的静态住宅 ISP IP、关闭 WebRTC 泄露并重新开启新会话后，高风险验证和降级现象会明显缓解或恢复正常。'
      },
      {
        q: '用手机 App 和网页版 ChatGPT，为什么表现不一样？',
        a: '手机端常通过移动蜂窝网络或不同代理分流规则出口，IP 属性和浏览器环境（WebRTC/指纹）与电脑端不同。建议在出现问题的那台设备浏览器里直接打开 envguard.dev 自检。'
      }
    ]
  },
  {
    slug: 'cursor-region-ban-check',
    navLabel: 'Cursor 封号与地区排查',
    title: 'Cursor 地区不支持 / 账号封禁 / 支付失败排查：IP 与环境自检 | AI Env Guard',
    description: '使用 Cursor 提示地区受限、账号异常封禁或升级 Pro 绑卡失败？3 秒检测出口 IP 是否为机房 ASN、WebRTC 泄露及终端与浏览器代理分流一致性。',
    h1: 'Cursor 封号与地区限制排查：检查 IP 纯净度与支付风控环境',
    guideTitle: '为什么 Cursor 会提示地区不支持、触发账号风控或升级 Pro 失败？',
    tldr: 'Cursor 背后同时接入 Anthropic Claude / OpenAI 模型接口与 Stripe 计费系统，对脏机房 IP、多账号同指纹复用及 IDE/浏览器分流不一致非常敏感。先用上方工具确认 IP、WebRTC 与时区无异常，再排查 IDE 本地代理设置。',
    paragraphs: [
      'Cursor 开发者最常碰到三类问题：一是调用 Claude 等模型时突然报地区限制；二是多账号切换或共享脏节点触发风控封号；三是升级 Cursor Pro 时在 Stripe 结账页被拒付。由于 Cursor 客户端请求既经过自身后端，又受上游模型供应商区域政策及 Stripe Radar 约束，只要出口 IP 落入高滥用机房网段或出现地区漂移，就会频繁踩雷。',
      '此外，很多人在 Chrome 里挂好了干净代理去注册或付钱，回到 Cursor 桌面端却没有正确接管代理流量（类似 <a href="/zh/claude-code-proxy-test/">Claude Code 终端漏连</a>），导致账号网页端和 IDE 端来自两个不同国家，直接触发风控校验。',
      '建议先在本页完成浏览器端 4 项体检：若出口 IP 标红为机房/代理，优先换用稳定的独享 <a href="/go/proxy?from=zh-cursor-region-ban-check" target="_blank" rel="noopener sponsored">静态住宅 ISP 代理</a>（优惠码 <code>GXQVUA_081067</code>）；注册与支付环节使用 <a href="/go/adspower?from=zh-cursor-region-ban-check" target="_blank" rel="noopener sponsored">AdsPower 独立容器</a>（推荐码 <code>YtPJkN</code>）隔离环境并同步时区；IDE 本身通过全局 TUN 模式或明确代理配置保持与浏览器同一出口。'
    ],
    checklist: [
      '确认当前出口 IP 位于受支持地区（如美国/日本/新加坡纯净线路）且未被标记为机房/代理。',
      '确保 Cursor 桌面端实际走的出口与浏览器注册/支付出口一致（建议用 TUN 模式验证）。',
      '订阅 Cursor Pro 遇到拒付时，核对下方美国 0% 免税州邮编与浏览器时区是否匹配。',
      '避免在同一台设备的脏 IP 下高频注册和切换多个试用账号。'
    ],
    faqs: [
      {
        q: '为什么 Cursor 里用其他模型正常，一切到 Claude 就报错？',
        a: '因为 Anthropic 对节点地区和 IP 类型（机房/代理黑名单）的校验往往比其他模型更严格。用本页检测如果 IP 属于香港/不支持地区或高危机房 ASN，就会优先在 Claude 模型上报错。'
      },
      {
        q: 'Cursor 升级 Pro 一直提示卡被拒绝怎么排查？',
        a: 'Cursor 使用 Stripe 收款。请先确保本页四项全绿，关闭 WebRTC 泄露，把浏览器时区同步到美国出口所在州，并配合免税州账单地址重试。'
      },
      {
        q: '怎么知道 Cursor 桌面端有没有走对代理？',
        a: '可以在 Cursor 内置终端里直接运行本站配套的 claude-env-check，核实 IDE 进程实际继承的代理环境变量和公网出口 IP。'
      }
    ]
  },
  {
    slug: 'gemini-region-check',
    navLabel: 'Gemini 地区限制排查',
    title: 'Gemini / Google AI Studio 提示所在地区不受支持？IP 与泄露排查 | AI Env Guard',
    description: '明明挂了美国代理，Gemini 或 Google AI Studio 还是提示「所在地区不受支持」？3 秒检测出口 IP 真实归属、WebRTC 公网泄露与浏览器时区语言信号。',
    h1: 'Gemini 地区不支持排查：检测出口 IP 归属、WebRTC 与时区冲突',
    guideTitle: '为什么挂了海外节点，Google Gemini 依然判断你处于不支持地区？',
    tldr: 'Google 对地区定位不仅看当前代理 IP，还会综合参考出口 IP 的真实地理库归属、WebRTC 泄露地址、IPv6 旁路出口与 Google 账号关联地区。先用上方工具 3 秒查出到底是不是节点漂移或 WebRTC 漏了本地 IP。',
    paragraphs: [
      '很多用户在打开 Gemini 或 Google AI Studio 时遇到「Gemini 暂不支持您所在的国家/地区」，明明代理软件显示连的是美国或日本节点。最常见的原因有三个：第一，很多机场的所谓「美国节点」其实是使用广播 IP（送中或归属地数据库仍指向香港/不支持地区），Google 识别到的地区和你看到的名字完全不同；第二，浏览器发生 WebRTC STUN 泄露或 IPv6 直连，暴露了本地真实宽带地址；第三，机房 ASN 段被大量共享使用，位置信号已被污染。',
      '通过本页顶部检测，你可以立刻看到 Cloudflare 与 <code>ipapi.is</code> 返回的真实出口国家代码、ASN 运营商名称、是否被标记为机房/VPN，以及 WebRTC 是否漏出了第二公网 IP。不用靠猜，3 秒锁定问题出在节点本身还是本地漏流。',
      '如果检测发现出口落在不支持地区或标红为高污染机房网段，建议更换归属地准确且纯净的 <a href="/go/proxy?from=zh-gemini-region-check" target="_blank" rel="noopener sponsored">静态住宅 ISP 代理</a>（优惠码 <code>GXQVUA_081067</code>），同时把常用 Google AI 账号放进独立 <a href="/go/adspower?from=zh-gemini-region-check" target="_blank" rel="noopener sponsored">指纹浏览器容器</a>（推荐码 <code>YtPJkN</code>）中锁定 WebRTC 与对应时区，避免和其他地区节点混用导致账号地区关联被锁。'
    ],
    checklist: [
      '核对顶部摘要中的国家代码，确认出口 IP 真实归属美国、日本等 Gemini 支持地区（非 HK/不支持地区）。',
      '检查「IP 与网络」卡片是否命中机房或代理标记，避开被污染的广播 IP 节点。',
      '确认 WebRTC 未泄露额外公网 IP，且排查系统是否意外走了直连 IPv6。',
      '长期固定同一地区的干净 IP 登录 Google 账号，避免频繁跨区跳动。'
    ],
    faqs: [
      {
        q: '为什么测出来显示是美国 IP，但打开 Google 还是跳到香港或提示不支持？',
        a: '这是因为该 IP 段在 Google 自有地理数据库中已被「送中」或标记为其他地区（常见于高复用机场节点）。换用真正归属美国本土运营商的静态住宅 ISP IP 通常能立刻解决。'
      },
      {
        q: 'Google AI Studio 免费额度或绑卡也被风控怎么办？',
        a: 'Google Cloud / AI Studio 绑卡同样严查机房 IP 与时区一致性。确保本页检测 100 分且与账单国家匹配后再绑定支付方式。'
      },
      {
        q: '浏览器语言是中文会影响 Gemini 访问吗？',
        a: '语言偏好本身不会直接封锁地区（本站也不对语言扣分），真正决定地区判定的是出口 IP 归属、IP 纯净度、WebRTC 泄露与账号关联地区。'
      }
    ]
  },
  {
    slug: 'webrtc-ip-leak-test',
    navLabel: 'WebRTC 泄露检测',
    title: 'WebRTC 真实 IP 泄露在线检测：挂代理还暴露本地 IP 怎么关闭？| AI Env Guard',
    description: '免费在线测试浏览器是否存在 WebRTC STUN 公网 IP 泄露。解析为什么开启 HTTP/SOCKS 代理仍会暴露真实宽带 IP，以及 Chrome 与指纹浏览器彻底关闭方法。',
    h1: 'WebRTC 真实 IP 泄露在线检测：3 秒排查代理旁路暴露',
    guideTitle: '为什么挂了代理，网站依然能通过 WebRTC 看到你的真实公网 IP？',
    tldr: 'WebRTC 原本用于浏览器音视频直连，它通过 STUN 协议走 UDP 探测本机可达公网地址，常常绕过只代理 TCP/HTTP 的浏览器代理规则。只要上方「WebRTC」卡片提示发现额外公网 IP，就意味着存在真实地址泄露风险。',
    paragraphs: [
      '许多用户排查 Claude 封号或 Stripe 拒付时，只顾着看自己连的代理 IP 干不干净，却忽略了浏览器底层的 WebRTC 通道。当你使用浏览器代理插件或局部代理时，普通网页请求（HTTPS/TCP）走的是海外出口，但网站前端脚本只要发起一次极轻量的 STUN ICE 候选收集，浏览器就可能通过本地网卡 UDP 把你真实的电信/联通/移动公网 IPv4 或 IPv6 直接回传给风控脚本。',
      '站在风控系统的视角，这是最明显的异常信号之一：HTTP 层声称自己在「美国俄勒冈」，WebRTC 层却同时报出一个「中国大陆宽带公网 IP」。本站 WebRTC 检测使用 Google 与 Cloudflare STUN 服务器在浏览器本地实时探测，并自动过滤局域网私有地址（如 <code>192.168.x.x</code>、<code>10.x.x.x</code>），只对真正暴露出来的额外公网 IP 报红。如果浏览器完全阻止了 WebRTC 或无 UDP 响应且零公网泄露，本站会诚实标绿为「已受保护」。',
      '彻底堵住 WebRTC 泄露有两种常见方案：轻量用户可以给 Chrome 安装 WebRTC 防泄露插件并设为「Disable non-proxied UDP」；但如果你需要同时管理多个 AI 账号并兼顾时区、Canvas/WebGL 指纹与 Cookie 隔离，最省心的办法是直接使用 <a href="/go/adspower?from=zh-webrtc-ip-leak-test" target="_blank" rel="noopener sponsored">AdsPower 指纹浏览器</a>（推荐码 <code>YtPJkN</code>），在容器配置里将 WebRTC 设为「替换」或「禁用」，再配合独享 <a href="/go/proxy?from=zh-webrtc-ip-leak-test" target="_blank" rel="noopener sponsored">静态住宅 ISP 代理</a>（优惠码 <code>GXQVUA_081067</code>）回到本页复测即可。'
    ],
    checklist: [
      '观察上方「WebRTC」卡片：绿色「没有额外的公网 IP」或「未暴露额外公网 IP（WebRTC 已被阻止）」均代表安全。',
      '如果出现红色「发现额外的公网 IP」，点开「详情」查看具体泄露的是本地 IPv4 还是 IPv6。',
      '不要把局域网内网 IP（如 192.168/10 网段）误判为公网泄露；重点消除任何与出口不同的公网地址。',
      '在指纹浏览器中开启 WebRTC 替换/禁用，或在系统代理中开启完整 UDP/TUN 转发后重新扫描。'
    ],
    faqs: [
      {
        q: '为什么 WebRTC 显示「已被阻止或无 UDP 响应」，还是给了 100 分？',
        a: '因为没有暴露任何额外的公网 IP。很多注重隐私的浏览器、代理配置或防火墙会直接拦截 STUN UDP，这在防泄露角度属于保护生效，不是风险。'
      },
      {
        q: 'WebRTC 泄露了 IPv6 地址也有风险吗？',
        a: '有风险。如果代理只接管了 IPv4 而本地宽带分配了公网 IPv6，WebRTC 依然可能把你的本地公网 IPv6 暴露给风控脚本。建议禁用多余 IPv6 或在容器内统一接管 WebRTC。'
      },
      {
        q: '只在 Chrome 装防泄露插件，和用指纹浏览器有什么区别？',
        a: '防泄露插件只能处理 WebRTC 单项问题；指纹浏览器还能同时隔离 Cookie、按出口 IP 自动同步时区、统一语言和硬件指纹，更适合多账号防封与跨境支付。'
      }
    ]
  },
  {
    slug: 'proxy-purity-check',
    navLabel: '机场/代理纯净度检测',
    title: '机场节点与代理 IP 纯净度在线检测：为什么共享节点容易封号？| AI Env Guard',
    description: '3 秒免费测试你的机场节点、VPN 或代理 IP 纯净度：检测 ASN 归属、机房/代理风险标记、WebRTC 泄露与时区匹配度，告别多人共享连坐封号。',
    h1: '机场与代理 IP 纯净度检测：3 秒看清节点是否已被风控标记',
    guideTitle: '为什么平时看视频很快的机场节点，用来登 AI 账号却频频封号？',
    tldr: '「速度快」和「IP 纯净」是两回事。看流媒体看重带宽与延迟，而 Claude、ChatGPT、Cursor、Stripe 看重出口 IP 的 ASN 类型与复用人数。共享机场节点通常同时有数百人访问同一 AI 域名，极易被直接打上 Hosting/Proxy 高危标签。',
    paragraphs: [
      '许多用户挑节点时只看测速延迟和能不能看 Netflix，结果一拿来注册 Claude、聊 ChatGPT 或绑卡付 Cursor，轻则频繁验证降智，重则直接秒封。根本原因在于：大多数机场为了控制带宽成本，采购的是廉价云主机/数据中心（Datacenter）出口，或者把少量落地 IP 共享给成百上千名订阅用户。一旦同节点上有人跑脚本、批量注册或拒付，整个 IP 乃至整个 C 段都会被威胁情报库拉黑。',
      '本页顶部的实时检测器直接从风控视角替你「体检」当前节点：一边校验出口 IP 的精确 ASN 与 <code>ipapi.is</code> 机房/代理/VPN 标记，一边同步排查 WebRTC 泄露和浏览器时区是否穿帮。你还可以把不同节点逐一切换进来对比，一眼分清哪条线路真的干净、哪条线路只是表面能连通。',
      '如果你每天深度依赖 Claude / ChatGPT / Cursor 工作，建议把「日常冲浪看视频的机场」和「高价值 AI 账号专用出口」彻底分开：高价值账号只走独享 <a href="/go/proxy?from=zh-proxy-purity-check" target="_blank" rel="noopener sponsored">静态住宅 ISP 代理</a>（优惠码 <code>GXQVUA_081067</code>），再配合 <a href="/go/adspower?from=zh-proxy-purity-check" target="_blank" rel="noopener sponsored">独立浏览器容器</a>（推荐码 <code>YtPJkN</code>）固定绑定，既不用折腾全局规则，也彻底避免被陌生人连坐。'
    ],
    checklist: [
      '把常用节点切过去后点「重新检测」，优先保留「IP 与网络」显示绿灯的线路。',
      '点开 IP 卡片「详情」，确认不是「机房（Hosting）」，且 ASN 不是常见云厂商。',
      '不要用同一条公共机场节点同时操作 AI 账号注册、Stripe 绑卡与高并发 API 调用。',
      '给核心 AI 生产账号单独配一条独享静态住宅 IP，长期固定不频繁切换国家。'
    ],
    faqs: [
      {
        q: '为什么有些节点延迟很低、网速很快，但在本页只得了 55 分？',
        a: '因为它们虽然网络质量好，但出口 IP 归属数据中心或已被标记为代理/VPN（扣 45 分）。这类线路适合常规上网，但不适合高风控 AI 注册和支付场景。'
      },
      {
        q: '分流规则里给 AI 域名单独指定干净落地节点可行吗？',
        a: '可行，但务必同时满足两点：一是该落地节点本身必须在本页测出纯净非机房；二是确保 WebRTC 和浏览器时区与该落地节点所在地区一致。'
      },
      {
        q: '检测结果复制出去分享给朋友，会暴露我的节点 IP 吗？',
        a: '不会。点击「复制报告（不含 IP）」会自动剔除你的真实 IP、ASN、地区、时区和显卡标识，只保留总分与四项状态，可放心发群里讨论。'
      }
    ]
  },
  {
    slug: 'fingerprint-browser-check',
    navLabel: '浏览器指纹防关联检测',
    title: '浏览器指纹与多账号防关联检测：WebGL、WebDriver、时区与 WebRTC | AI Env Guard',
    description: '免费检测当前浏览器是否存在自动化 WebDriver 标记、虚拟显卡/软件渲染、时区与 IP 冲突及 WebRTC 泄露，排查多账号关联封号风险。',
    h1: '浏览器指纹与防关联环境检测：排查自动化、虚拟显卡与时区穿帮',
    guideTitle: '为什么换了干净住宅 IP，多账号操作还是会被关联封禁？',
    tldr: '只换 IP 不隔离浏览器环境，Cookie、本地存储、时区、WebRTC 和 WebGL 硬件指纹依然会把多个账号串在一起。先看上方「时区」和「硬件与自动化」卡片是否存在异常信号，再建立「一号一 IP 一指纹容器」的隔离规范。',
    paragraphs: [
      '不少跨境运营和 AI 重度用户明明花钱买了独享住宅 IP，却还是在同一台电脑上接连封号。问题往往出在浏览器层：普通 Chrome 即使开了无痕模式，也无法改变底层的系统时区、WebRTC 行为和 WebGL 显卡渲染特征；而如果使用了劣质脚本、云手机/无头浏览器或配置不当的虚拟机，<code>navigator.webdriver</code> 自动化标记、<code>SwiftShader</code> / <code>llvmpipe</code> 软件渲染、<code>VMware</code> 虚拟显卡或「macOS 系统却上报 Windows Direct3D 显卡」等明显矛盾特征会立刻暴露异常。',
      '本站在你浏览器本地完成硬件与自动化体检（绝不上传设备数据），重点核查四类实证信号：<code>navigator.webdriver</code> 自动化控制、软件光栅渲染器、虚拟 GPU 标识、以及操作系统与图形 API 矛盾；同时对比出口 IP 地理时区与浏览器 <code>Intl.DateTimeFormat</code> 时区是否一致。对于正常的隐私浏览器隐藏显卡信息，本站明确不误杀扣分。',
      '如果你需要长期稳定维护多个 Claude、ChatGPT、Cursor 或跨境电商/广告账号，最佳实践是把「环境隔离」和「纯净出口」配对使用：在 <a href="/go/adspower?from=zh-fingerprint-browser-check" target="_blank" rel="noopener sponsored">AdsPower 指纹浏览器</a>（推荐码 <code>YtPJkN</code>）中为每个账号创建独立配置文件，开启「基于 IP 自动同步时区」与 WebRTC 保护，再给每个容器单独绑定一条 <a href="/go/proxy?from=zh-fingerprint-browser-check" target="_blank" rel="noopener sponsored">静态住宅 ISP 代理</a>（优惠码 <code>GXQVUA_081067</code>），打开本页拿到 100 分后再正式登录使用。'
    ],
    checklist: [
      '确认「硬件与自动化」卡片无 WebDriver 自动化标记、无明显虚拟显卡或跨系统 API 矛盾。',
      '开启指纹浏览器的「按 IP 自动匹配时区」，消除美国 IP 配东八区时钟的低级穿帮。',
      '在容器内锁定 WebRTC，避免多账号共用同一宿主机真实公网 IP。',
      '切勿在同一浏览器配置下轮流登录多个被风控过的账号，做到真正的一号一容器。'
    ],
    faqs: [
      {
        q: '浏览器隐藏了显卡信息（GPU 不可用）会被 AI 平台直接封号吗？',
        a: '不一定。许多注重隐私的浏览器默认屏蔽调试显卡信息，因此本站不会仅因隐藏 GPU 就扣分。真正危险的是明显的自动化控制（WebDriver）或明显的系统/显卡伪造矛盾。'
      },
      {
        q: '普通 Chrome 开「多用户配置文件」能替代指纹浏览器吗？',
        a: 'Chrome 多用户只能隔离 Cookie 和书签，但不同配置共享同一套 WebRTC 策略、系统时区、硬件指纹，也无法按配置单独绑定独立静态住宅代理。涉及高风控多账号时，指纹浏览器更稳妥。'
      },
      {
        q: '配置好指纹浏览器后怎么验证有没有漏项？',
        a: '直接在新建好的指纹浏览器窗口里打开 envguard.dev/zh/ 跑一遍自动检测，确认 IP、WebRTC、时区、硬件四项全部正常后再注册或登录目标平台。'
      }
    ]
  }
];
