import type { TemplateText } from './templateText';

/** Simplified Chinese text for the template pages; keep numbers and component names in step with templates.ts */
export const TEMPLATES_ZH: Record<string, TemplateText> = {
  'side-project': {
    title: '个人项目',
    description: '一台小型 Node.js 服务器，内嵌 SQLite 数据库。',
    watch: [
      '早高峰流量逐步上升，大约在第 80 秒超过单个 vCPU 的处理能力。',
      '请求开始排队，延迟升到数秒，排队中的请求不断占用内存，最终进程因内存耗尽而崩溃。',
    ],
    tryNext: ['给服务器增加 vCPU 或内存，或换成可横向扩展的服务器组。'],
  },
  'small-startup': {
    title: '小型创业公司',
    description: 'Nginx 后面是两台应用服务器，共用一个 PostgreSQL 数据库。',
    watch: ['应用层还有余量，但每个请求都要查询唯一的数据库。', '随着流量上升，PostgreSQL 最先达到 100% CPU：查询排队、延迟陡增，达到连接上限后开始拒绝请求。'],
    tryNext: ['为数据库增加只读副本或更多 vCPU。', '在应用服务器和数据库之间加一层缓存。'],
  },
  'cached-web-app': {
    title: '带缓存的 Web 应用',
    description: '一个 ALB、三台使用 ElastiCache（旁路缓存模式）的 EC2 服务器，后端是小规格的 RDS PostgreSQL。',
    watch: [
      '缓存命中率为 90% 时，数据库只处理十分之一的请求，几乎空闲。',
      '第 60 秒缓存被清空：所有读请求直接打到 RDS，数据库饱和并开始拒绝连接。',
      '缓存在接下来的半分钟内重新预热，数据库自行恢复。',
    ],
    tryNext: ['按冷缓存而不是热缓存来规划数据库容量。', '增加一个只读副本来承接缓存未命中。'],
  },
  'read-heavy-multi-az': {
    title: '跨两个可用区的读密集架构',
    description: 'CloudFront、一个 ALB，每个可用区一个自动扩缩组，从带副本的 Aurora 读取数据。',
    watch: [
      '每个可用区的 CPU 约 75%，看起来很安全。',
      '第 40 秒可用区 A 故障。ALB 把全部流量发给可用区 B，远超其容量：p95 升到数秒，随后队列填满，新实例启动的一分钟内约 11% 的请求被拒绝。',
      '约第 100 秒新实例就绪，拒绝停止，但积压让 p95 保持在 10 秒以上。可用区 A 在第 120 秒恢复；第 125 秒时 p95 仍是数秒，积压清空后约第 140 秒才回到约 90 毫秒。延迟的恢复远远落后于容量的恢复。',
    ],
    tryNext: ['降低扩容阈值或提高最小实例数，让单个可用区能承载全部流量（N+1）。', '用更小的镜像或预热池缩短实例启动时间。'],
  },
  'async-pipeline': {
    title: '异步处理流水线',
    description: 'API Gateway 和 Lambda 接收订单，SQS 缓冲，工作进程写入 DynamoDB。',
    watch: ['第 20 秒突发流量达到平时的五倍，持续 30 秒。', 'API 依然很快：Lambda 只负责向 SQS 发送消息，峰值由积压队列吸收。', '工作进程按自身节奏消费队列；观察峰值结束后多久积压归零。'],
    tryNext: ['增加工作进程或并发数以缩短排空时间。', '对比实验：让 Lambda 直接写 DynamoDB，再跑同样的峰值。'],
  },
  'event-driven-microservices': {
    title: '事件驱动微服务',
    description: 'EKS 上的订单服务向 Kafka 发布事件；库存服务和搜索索引器各自独立消费。',
    watch: ['每个消费者按自己的速度读取完整事件流，一个慢消费者不会拖慢另一个。', '第 45 秒搜索索引器被停掉：它的消费延迟不断增长，而库存服务照常跟进，订单继续成功。', '第 80 秒它恢复运行并追赶积压。'],
    tryNext: ['让索引器处理速度低于事件流，观察延迟无限增长。', '增加分区或工作进程以加快追赶。'],
  },
  'serverless-edge': {
    title: '无服务器边缘架构',
    description: 'Vercel Functions 通过 Upstash Redis 读取数据，未命中时回源到 Neon Postgres。',
    watch: ['第 20 秒突发流量到来时函数瞬间扩容，少数请求经历冷启动。', '数据库并不会随之扩容：缓存未命中增至五倍，Neon 饱和并触及连接上限。'],
    tryNext: ['提高缓存命中率或增加 Neon 的 vCPU。', '限制函数并发数，保护数据库，让多余请求快速失败。'],
  },
  'rate-limited-api': {
    title: '带限流的公开 API',
    description: 'Cloudflare CDN、带限流的 API 网关、自动扩缩的 Cloud Run 和 Cloud SQL。',
    watch: ['一半流量由 CDN 返回，网关处理其余部分。', '在流量爬升和 4 倍峰值期间，网关超过 400 请求/秒后开始返回 429，保护 Cloud Run 和数据库。', '对比错误率和后端 CPU：后端保持健康，而客户端看到错误。'],
    tryNext: ['提高限流阈值，观察 Cloud Run 和 Cloud SQL 能否跟上。', '提高 CDN 命中率，减少到达网关的流量。'],
  },
  'slow-dependency': {
    title: '支付服务商变慢',
    description: '结账服务器在写入 PostgreSQL 订单之前，对每个请求同步调用 Stripe。',
    watch: ['第 30 秒 Stripe 响应变慢 2 秒。你自己的系统没有任何改动。', '请求一边等待 Stripe 一边占用内存。Checkout 1（2 GB）最先耗尽内存崩溃。', '流量转移到 Checkout 2，随后它也崩溃。Stripe 仍然缓慢时重启后会再次崩溃；第 90 秒 Stripe 恢复后一切恢复正常。'],
    tryNext: ['降低单个请求的内存占用或增加内存。', '把支付调用放到队列之后，让结账请求不必一直挂起。'],
  },
  tedushop: {
    title: 'TeduShop：第一个瓶颈',
    description: 'TEDU-70 实验架构：Nginx 后面是两个经由 Redis 读取 PostgreSQL 的 .NET API，外加一个结账 API，它写入订单并通过 RabbitMQ 交给工作进程。',
    watch: [
      '运行前先估算：两个 API × 2 vCPU × 1000 ms ÷ 每请求 8 ms ≈ 500 请求/秒的浏览容量。早高峰最终达到 400 的 150%，即 600 请求/秒。',
      '约第 100 秒两个商品 API 最先达到 100% CPU，而 PostgreSQL 远低于上限：Redis 承担了 85% 的读取。',
      '请求在 API 中排队，延迟上升，队列满后 API 开始拒绝请求。结账因为有独立的 API 而继续正常工作。',
    ],
    tryNext: ['增加第三个商品 API（用 Ctrl+D 复制一个）：错误消失。现在哪个节点最接近上限？', '在三个 API 的情况下，把 Redis 命中率降到 0.3：瓶颈变成 PostgreSQL，因此要按缓存未命中来规划数据库容量。', '运行时对 Redis 点击 Flush cache，看看 PostgreSQL 离上限有多近。'],
  },
  'flash-sale': {
    title: '秒杀结账',
    description: '自动扩缩的结账 API 承接秒杀：从 Redis 读取库存，订单经 RabbitMQ 交给工作进程写入 PostgreSQL。API 只保留很短的请求队列。',
    watch: [
      '第 20 秒到来五倍于平时的流量，持续 30 秒，远超三个 API 实例的处理能力。',
      '自动扩容立即开始，但新实例需要 45 秒启动，等它们就绪时秒杀已经结束。',
      '短队列快速丢弃超额请求（返回错误而不是崩溃）：延迟保持有界，PostgreSQL 从不过载，因为订单在 RabbitMQ 中等待，工作进程在峰值后消化积压。',
    ],
    tryNext: ['秒杀前预扩容：把最小实例数提高到 6 再运行一次。', '把 Max queued 提高到 5000：起初拒绝更少，但要观察延迟和内存，直到实例崩溃。', '把订单工作进程从 8 vCPU 降到 6：用户看到的秒杀过程相同，但积压排空明显变慢（订单确认更晚，但不丢失）。'],
  },
  'retry-storm': {
    title: '重试风暴',
    description: '订单 API 以 300 ms 超时和 3 次重试调用库存服务（许多 HTTP 客户端的默认配置），库存服务从 PostgreSQL 读取。选中 API → Inventory 连线可查看其策略。',
    watch: [
      '第 30 秒库存服务变慢 400 ms（一次糟糕的发布或 GC 停顿）。此时每次调用都会超时。',
      '每次超时重试 3 次，库存服务在最脆弱的时候收到约四倍流量。它的队列填满后宕机。',
      '第 60 秒变慢已经消失，但库存服务始终无法恢复：仅靠重试流量就让它持续过载（亚稳态故障）。故障比起因持续得更久。',
    ],
    tryNext: ['选中 API → Inventory 连线，把熔断器设为 50%：变慢期间调用快速失败，库存服务恢复后约 15 秒系统恢复健康。', '把重试次数设为 0：变慢期间一半订单失败，但库存服务一恢复一切立即恢复。', '设为重试 1 次、退避 500 ms：额外负载减半，库存服务仍然无法恢复。只减少重试次数是不够的。'],
  },
};
