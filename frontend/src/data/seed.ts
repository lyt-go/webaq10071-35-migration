import type { EntryRow } from './types'

// 示例数据：首次打开时播种，之后浏览器里的改动优先，重置才会回到这份。
// 每个模块3-5条有意义的示例数据，数据之间有关联关系
export const SEED_ROWS: Record<string, EntryRow[]> = {
  "timeline": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "页面路径": "/dashboard", "起始时刻": "0", "就绪时刻": "3200",
      "登记编号": "TIME-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "首页仪表盘加载序列"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "页面路径": "/products", "起始时刻": "0", "就绪时刻": "4800",
      "登记编号": "TIME-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "商品列表页加载较慢"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": false,
      "页面路径": "/checkout", "起始时刻": "0", "就绪时刻": "5600",
      "登记编号": "TIME-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "结算页加载最慢"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "页面路径": "/profile", "起始时刻": "0", "就绪时刻": "2100",
      "登记编号": "TIME-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "个人中心待审核"
    },
    {
      "id": 5, "status": "草稿", "pending": true, "abnormal": false,
      "页面路径": "/search", "起始时刻": "0", "就绪时刻": "1800",
      "登记编号": "TIME-0005", "负责人": "陈晓", "生效版本": "v2.4.0", "附注": "搜索页草稿"
    },
  ],
  "dns": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "解析域名": "api.example.com", "解析耗时": "42", "返回地址": "192.168.1.100,10.0.0.1",
      "登记编号": "DNS-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "主API域名解析"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "解析域名": "cdn.example.com", "解析耗时": "15", "返回地址": "203.0.113.50",
      "登记编号": "DNS-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "CDN域名解析很快"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": false,
      "解析域名": "analytics.example.com", "解析耗时": "280", "返回地址": "198.51.100.20",
      "登记编号": "DNS-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "分析服务解析偏慢"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "解析域名": "images.example.com", "解析耗时": "68", "返回地址": "192.0.2.80",
      "登记编号": "DNS-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "图片域名新接入"
    },
  ],
  "tcp": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "目标地址": "api.example.com:443", "握手耗时": "25", "复用标记": "是",
      "登记编号": "TCP-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "API连接复用"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "目标地址": "cdn.example.com:443", "握手耗时": "12", "复用标记": "是",
      "登记编号": "TCP-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "CDN连接复用"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": false,
      "目标地址": "analytics.example.com:443", "握手耗时": "85", "复用标记": "否",
      "登记编号": "TCP-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "分析服务需新建连接"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "目标地址": "images.example.com:443", "握手耗时": "18", "复用标记": "是",
      "登记编号": "TCP-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "图片CDN新连接"
    },
  ],
  "ssl": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "证书域名": "api.example.com", "协议版本": "TLS 1.3", "握手耗时": "45",
      "登记编号": "SSL-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "TLS 1.3优秀"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "证书域名": "cdn.example.com", "协议版本": "TLS 1.3", "握手耗时": "30",
      "登记编号": "SSL-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "CDN TLS性能佳"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": false,
      "证书域名": "analytics.example.com", "协议版本": "TLS 1.2", "握手耗时": "120",
      "登记编号": "SSL-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "需升级TLS 1.3"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "证书域名": "images.example.com", "协议版本": "TLS 1.3", "握手耗时": "38",
      "登记编号": "SSL-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "待审核TLS配置"
    },
  ],
  "ttfb": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "请求URL": "/api/dashboard", "TTFB毫秒": "120", "服务响应": "200",
      "登记编号": "TTFB-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "仪表盘API正常"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": true,
      "请求URL": "/api/products", "TTFB毫秒": "850", "服务响应": "200",
      "登记编号": "TTFB-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "商品列表API TTFB偏高"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": false,
      "请求URL": "/api/search", "TTFB毫秒": "95", "服务响应": "200",
      "登记编号": "TTFB-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "搜索API快速"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": true,
      "请求URL": "/api/analytics", "TTFB毫秒": "2200", "服务响应": "503",
      "登记编号": "TTFB-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "分析服务超时需关注"
    },
    {
      "id": 5, "status": "草稿", "pending": true, "abnormal": false,
      "请求URL": "/api/profile", "TTFB毫秒": "160", "服务响应": "200",
      "登记编号": "TTFB-0005", "负责人": "陈晓", "生效版本": "v2.4.0", "附注": "用户信息API草稿"
    },
  ],
  "fcp": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "绘制元素": "header-logo", "绘制时刻": "1200", "屏幕占比": "8%",
      "登记编号": "FCP-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "顶部logo首次绘制"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "绘制元素": "hero-banner", "绘制时刻": "1800", "屏幕占比": "45%",
      "登记编号": "FCP-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "首页主图绘制"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": false,
      "绘制元素": "nav-menu", "绘制时刻": "850", "屏幕占比": "15%",
      "登记编号": "FCP-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "导航菜单快速绘制"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "绘制元素": "product-grid", "绘制时刻": "2500", "屏幕占比": "60%",
      "登记编号": "FCP-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "商品网格绘制偏慢"
    },
  ],
  "lcp": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "元素标签": "img.hero-banner", "呈现时刻": "3200", "加载来源": "CDN",
      "登记编号": "LCP-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "主图CDN加载"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "元素标签": "div.product-grid", "呈现时刻": "4100", "加载来源": "网络",
      "登记编号": "LCP-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "商品网格呈现代入"
    },
    {
      "id": 3, "status": "待确认", "pending": true, "abnormal": false,
      "元素标签": "img.carousel-main", "呈现时刻": "2800", "加载来源": "预加载",
      "登记编号": "LCP-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "轮播图预加载效果佳"
    },
    {
      "id": 4, "status": "草稿", "pending": true, "abnormal": false,
      "元素标签": "video.promo", "呈现时刻": "6500", "加载来源": "网络",
      "登记编号": "LCP-0004", "负责人": "陈晓", "生效版本": "v2.4.0", "附注": "视频资源LCP过大"
    },
  ],
  "fid": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "事件类型": "click", "输入延迟": "45", "处理耗时": "12",
      "登记编号": "FID-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "按钮点击响应快"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "事件类型": "keydown", "输入延迟": "85", "处理耗时": "8",
      "登记编号": "FID-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "搜索框输入正常"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": true,
      "事件类型": "scroll", "输入延迟": "320", "处理耗时": "65",
      "登记编号": "FID-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "滚动延迟需优化"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "事件类型": "touchstart", "输入延迟": "55", "处理耗时": "16",
      "登记编号": "FID-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "移动端触控良好"
    },
  ],
  "tti": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "就绪时刻": "3800", "长任务数": "3", "阻塞因素": "大型JS解析",
      "登记编号": "TTI-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "仪表盘交互就绪达标"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": true,
      "就绪时刻": "7500", "长任务数": "12", "阻塞因素": "第三方脚本SDK",
      "登记编号": "TTI-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "大量长任务阻塞TTI"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": false,
      "就绪时刻": "4200", "长任务数": "5", "阻塞因素": "图片懒加载初始化",
      "登记编号": "TTI-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "懒加载影响TTI"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "就绪时刻": "3100", "长任务数": "2", "阻塞因素": "CSS动画引擎启动",
      "登记编号": "TTI-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "动画优化后TTI改善"
    },
  ],
  "slow": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": true,
      "资源路径": "/assets/vendor-bundle.js", "加载耗时": "4800", "阻塞影响": "阻塞首屏渲染约4.8秒",
      "登记编号": "SLOW-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "vendor包过大需拆包"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": true,
      "资源路径": "https://cdn.example.com/hero-image.jpg", "加载耗时": "3500", "阻塞影响": "LCP严重延迟",
      "登记编号": "SLOW-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "主图未压缩影响LCP"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": false,
      "资源路径": "/assets/styles.css", "加载耗时": "980", "阻塞影响": "CSS阻塞解析",
      "登记编号": "SLOW-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "CSS文件适中"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "资源路径": "https://analytics.example.com/sdk.js", "加载耗时": "2200", "阻塞影响": "分析SDK延迟文档解析",
      "登记编号": "SLOW-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "第三方SDK影响加载"
    },
  ],
  "priority": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "资源路径": "/assets/main.js", "请求优先级": "High", "获取次序": "1",
      "登记编号": "PRIO-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "主JS高优先级"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "资源路径": "/assets/styles.css", "请求优先级": "Highest", "获取次序": "2",
      "登记编号": "PRIO-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "CSS最高优先级"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": true,
      "资源路径": "/assets/font.woff2", "请求优先级": "Low", "获取次序": "5",
      "登记编号": "PRIO-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "字体优先级需提升"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "资源路径": "/assets/analytics.js", "请求优先级": "Lowest", "获取次序": "8",
      "登记编号": "PRIO-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "分析脚本最低优先级正确"
    },
  ],
  "block": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": true,
      "阻塞资源": "/assets/vendor-bundle.js", "阻塞类型": "Render-blocking", "阻塞时长": "3500",
      "登记编号": "BLOC-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "vendor包阻塞渲染"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "阻塞资源": "/assets/styles.css", "阻塞类型": "Style-blocking", "阻塞时长": "450",
      "登记编号": "BLOC-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "CSS阻塞样式但可接受"
    },
    {
      "id": 3, "status": "待确认", "pending": true, "abnormal": true,
      "阻塞资源": "https://fonts.googleapis.com/css", "阻塞类型": "Font-blocking", "阻塞时长": "1200",
      "登记编号": "BLOC-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "外部字体阻塞"
    },
    {
      "id": 4, "status": "草稿", "pending": true, "abnormal": false,
      "阻塞资源": "/assets/lazy-module.js", "阻塞类型": "Parser-blocking", "阻塞时长": "250",
      "登记编号": "BLOC-0004", "负责人": "陈晓", "生效版本": "v2.4.0", "附注": "懒加载模块解析阻塞"
    },
  ],
  "render": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "阶段名称": "parse_html", "开始时刻": "200", "结束时刻": "680",
      "登记编号": "REND-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "HTML解析480ms"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "阶段名称": "style_recalc", "开始时刻": "700", "结束时刻": "950",
      "登记编号": "REND-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "样式重算250ms"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": true,
      "阶段名称": "layout", "开始时刻": "960", "结束时刻": "1800",
      "登记编号": "REND-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "布局计算840ms偏慢"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "阶段名称": "paint", "开始时刻": "1810", "结束时刻": "2100",
      "登记编号": "REND-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "绘制阶段290ms正常"
    },
    {
      "id": 5, "status": "草稿", "pending": true, "abnormal": false,
      "阶段名称": "composite", "开始时刻": "2110", "结束时刻": "2380",
      "登记编号": "REND-0005", "负责人": "陈晓", "生效版本": "v2.4.0", "附注": "合成阶段270ms"
    },
  ],
  "gc": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "回收类型": "Minor GC", "回收时刻": "1500", "释放体积": "32MB",
      "登记编号": "GC-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "新生代回收"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "回收类型": "Scavenge", "回收时刻": "3800", "释放体积": "48MB",
      "登记编号": "GC-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "清除回收有效"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": true,
      "回收类型": "Mark-Sweep", "回收时刻": "5500", "释放体积": "256MB",
      "登记编号": "GC-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "全量标记清除耗时注意"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "回收类型": "Incremental GC", "回收时刻": "7200", "释放体积": "64MB",
      "登记编号": "GC-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "增量回收减少卡顿"
    },
  ],
  "event": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "事件类型": "click", "捕获时间": "2026-09-01", "处理耗时": "15",
      "登记编号": "EVEN-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "点击事件响应<16ms"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "事件类型": "scroll", "捕获时间": "2026-09-02", "处理耗时": "62",
      "登记编号": "EVEN-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "滚动事件需要节流优化"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": false,
      "事件类型": "input", "捕获时间": "2026-09-03", "处理耗时": "8",
      "登记编号": "EVEN-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "输入事件快速"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": true,
      "事件类型": "resize", "捕获时间": "2026-09-04", "处理耗时": "220",
      "登记编号": "EVEN-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "窗口缩放事件需优化"
    },
  ],
  "summary": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "页面路径": "/dashboard", "采样次数": "150", "中位耗时": "3100",
      "登记编号": "SUMM-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "仪表盘聚合150次采样"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "页面路径": "/products", "采样次数": "200", "中位耗时": "4500",
      "登记编号": "SUMM-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "商品页中位耗时偏高"
    },
    {
      "id": 3, "status": "待确认", "pending": true, "abnormal": false,
      "页面路径": "/checkout", "采样次数": "80", "中位耗时": "5200",
      "登记编号": "SUMM-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "结算页采样较少"
    },
    {
      "id": 4, "status": "草稿", "pending": true, "abnormal": false,
      "页面路径": "/search", "采样次数": "60", "中位耗时": "1800",
      "登记编号": "SUMM-0004", "负责人": "陈晓", "生效版本": "v2.4.0", "附注": "搜索页性能最佳"
    },
  ],
  "threshold": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "指标名称": "LCP", "预设阈值": "2500", "达标判定": "未达标",
      "证据编号": "", "复核口径": "", "采样轮次": "",
      "登记编号": "THRE-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "LCP 3200ms未达2500ms标准"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "指标名称": "FID", "预设阈值": "100", "达标判定": "达标",
      "证据编号": "", "复核口径": "FID", "采样轮次": "历史",
      "登记编号": "THRE-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "FID 45ms达标，旧口径已确认"
    },
    {
      "id": 3, "status": "已确认", "pending": false, "abnormal": true,
      "指标名称": "TTFB", "预设阈值": "800", "达标判定": "未达标",
      "证据编号": "", "复核口径": "", "采样轮次": "",
      "登记编号": "THRE-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "TTFB 850ms未达标"
    },
    {
      "id": 4, "status": "待确认", "pending": true, "abnormal": false,
      "指标名称": "FID", "预设阈值": "100", "达标判定": "达标",
      "证据编号": "", "复核口径": "FID", "采样轮次": "历史",
      "登记编号": "THRE-0004", "负责人": "王鹏", "生效版本": "v2.4.0", "附注": "FID 55ms达标（旧口径待确认）"
    },
  ],
  "export": [
    {
      "id": 1, "status": "已确认", "pending": false, "abnormal": false,
      "报告格式": "CSV", "覆盖日期": "2026-09-01", "生成时刻": "2026-09-01T18:30:00",
      "登记编号": "EXPO-0001", "负责人": "王鹏", "生效版本": "v2.3.1", "附注": "日度性能数据CSV导出"
    },
    {
      "id": 2, "status": "已确认", "pending": false, "abnormal": false,
      "报告格式": "JSON", "覆盖日期": "2026-09-01", "生成时刻": "2026-09-01T19:00:00",
      "登记编号": "EXPO-0002", "负责人": "李敏", "生效版本": "v2.3.1", "附注": "JSON格式完整导出"
    },
    {
      "id": 3, "status": "待确认", "pending": true, "abnormal": false,
      "报告格式": "PDF", "覆盖日期": "2026-09-02", "生成时刻": "2026-09-02T09:15:00",
      "登记编号": "EXPO-0003", "负责人": "赵刚", "生效版本": "v2.3.0", "附注": "周报PDF待确认"
    },
    {
      "id": 4, "status": "草稿", "pending": true, "abnormal": false,
      "报告格式": "Excel", "覆盖日期": "2026-09-03", "生成时刻": "2026-09-03T14:00:00",
      "登记编号": "EXPO-0004", "负责人": "陈晓", "生效版本": "v2.4.0", "附注": "季度报告草稿"
    },
  ],
}