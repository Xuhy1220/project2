// 性能优化工具类

// 虚拟滚动工具
export class VirtualScroll {
  constructor(options = {}) {
    this.container = options.container || null
    this.itemHeight = options.itemHeight || 60
    this.bufferSize = options.bufferSize || 5
    this.data = options.data || []
    this.renderCallback = options.renderCallback || (() => {})
    this.scrollTop = 0
    this.visibleItems = []
    this.startIndex = 0
    this.endIndex = 0

    if (this.container) {
      this.container.addEventListener('scroll', this.handleScroll.bind(this))
      this.update()
    }
  }

  // 处理滚动事件
  handleScroll() {
    this.scrollTop = this.container.scrollTop
    this.update()
  }

  // 更新虚拟滚动状态
  update() {
    if (!this.container) return

    const containerHeight = this.container.clientHeight
    const totalHeight = this.data.length * this.itemHeight

    // 更新容器总高度
    this.container.style.height = containerHeight + 'px'
    this.container.style.overflowY = 'auto'

    // 计算可见区域的起始和结束索引
    this.startIndex = Math.max(0, Math.floor(this.scrollTop / this.itemHeight) - this.bufferSize)
    this.endIndex = Math.min(this.data.length - 1, Math.ceil((this.scrollTop + containerHeight) / this.itemHeight) + this.bufferSize)

    // 计算可见项目
    this.visibleItems = this.data.slice(this.startIndex, this.endIndex + 1)

    // 计算偏移量
    const offsetTop = this.startIndex * this.itemHeight

    // 触发渲染回调
    this.renderCallback({
      items: this.visibleItems,
      offsetTop,
      startIndex: this.startIndex,
      endIndex: this.endIndex
    })
  }

  // 更新数据
  updateData(newData) {
    this.data = newData || []
    this.update()
  }

  // 更新项目高度
  updateItemHeight(newHeight) {
    this.itemHeight = newHeight || this.itemHeight
    this.update()
  }

  // 销毁虚拟滚动
  destroy() {
    if (this.container) {
      this.container.removeEventListener('scroll', this.handleScroll.bind(this))
      this.container = null
    }
    this.data = []
    this.visibleItems = []
    this.renderCallback = null
  }

  // 获取可见项目
  getVisibleItems() {
    return this.visibleItems
  }

  // 获取滚动位置
  getScrollTop() {
    return this.scrollTop
  }
}

// 懒加载工具
export class LazyLoad {
  constructor(options = {}) {
    this.container = options.container || document
    this.selector = options.selector || '.lazy-load'
    this.loadCallback = options.loadCallback || (() => {})
    this.threshold = options.threshold || 0
    this.observer = null
    this.init()
  }

  // 初始化
  init() {
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(this.handleIntersect.bind(this), {
        root: this.container === document ? null : this.container,
        rootMargin: '0px',
        threshold: this.threshold
      })

      this.observeElements()
    } else {
      // 降级方案：使用滚动监听
      this.container.addEventListener('scroll', this.handleScroll.bind(this))
      this.observeElements()
    }
  }

  // 观察元素
  observeElements() {
    const elements = this.container.querySelectorAll(this.selector)
    elements.forEach(element => {
      if (this.observer) {
        this.observer.observe(element)
      } else {
        // 降级方案：标记元素为需要懒加载
        element.dataset.lazy = 'true'
      }
    })
  }

  // 处理交叉观察
  handleIntersect(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        this.loadElement(entry.target)
        if (this.observer) {
          this.observer.unobserve(entry.target)
        }
      }
    })
  }

  // 处理滚动事件（降级方案）
  handleScroll() {
    const elements = this.container.querySelectorAll('[data-lazy="true"]')
    elements.forEach(element => {
      if (this.isElementVisible(element)) {
        this.loadElement(element)
        element.dataset.lazy = 'false'
      }
    })
  }

  // 检查元素是否可见（降级方案）
  isElementVisible(element) {
    const rect = element.getBoundingClientRect()
    const containerRect = this.container === document ? { top: 0, bottom: window.innerHeight } : this.container.getBoundingClientRect()

    return (
      rect.top <= containerRect.bottom &&
      rect.bottom >= containerRect.top
    )
  }

  // 加载元素
  loadElement(element) {
    this.loadCallback(element)
  }

  // 重新观察元素
  reobserve() {
    if (this.observer) {
      this.observer.disconnect()
    }
    this.observeElements()
  }

  // 销毁懒加载
  destroy() {
    if (this.observer) {
      this.observer.disconnect()
      this.observer = null
    } else {
      this.container.removeEventListener('scroll', this.handleScroll.bind(this))
    }
  }
}

// 防抖工具
export const debounce = (func, wait, immediate = false) => {
  let timeout

  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      if (!immediate) func(...args)
    }

    const callNow = immediate && !timeout

    clearTimeout(timeout)
    timeout = setTimeout(later, wait)

    if (callNow) func(...args)
  }
}

// 节流工具
export const throttle = (func, limit) => {
  let inThrottle

  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// 缓存工具
export class Cache {
  constructor(options = {}) {
    this.maxSize = options.maxSize || 100
    this.cache = new Map()
    this.accessTimes = new Map()
  }

  // 设置缓存
  set(key, value, ttl = null) {
    // 如果缓存已满，删除最久未使用的项目
    if (this.cache.size >= this.maxSize) {
      this.evict()
    }

    this.cache.set(key, {
      value,
      ttl: ttl ? Date.now() + ttl : null,
      createdAt: Date.now()
    })
  }

  // 获取缓存
  get(key) {
    const item = this.cache.get(key)

    if (!item) return null

    // 检查缓存是否过期
    if (item.ttl && Date.now() > item.ttl) {
      this.cache.delete(key)
      this.accessTimes.delete(key)
      return null
    }

    // 更新访问时间
    this.accessTimes.set(key, Date.now())

    return item.value
  }

  // 删除缓存
  delete(key) {
    this.cache.delete(key)
    this.accessTimes.delete(key)
  }

  // 清空缓存
  clear() {
    this.cache.clear()
    this.accessTimes.clear()
  }

  // 获取缓存大小
  size() {
    return this.cache.size
  }

  // 获取缓存键列表
  keys() {
    return Array.from(this.cache.keys())
  }

  // 驱逐最久未使用的项目
  evict() {
    if (this.cache.size === 0) return

    let leastRecentKey
    let leastRecentTime = Infinity

    // 找到最久未使用的项目
    this.accessTimes.forEach((time, key) => {
      if (time < leastRecentTime) {
        leastRecentTime = time
        leastRecentKey = key
      }
    })

    // 如果没有访问时间记录，使用创建时间
    if (!leastRecentKey) {
      let oldestKey
      let oldestTime = Infinity

      this.cache.forEach((item, key) => {
        if (item.createdAt < oldestTime) {
          oldestTime = item.createdAt
          oldestKey = key
        }
      })

      leastRecentKey = oldestKey
    }

    // 删除最久未使用的项目
    this.cache.delete(leastRecentKey)
    this.accessTimes.delete(leastRecentKey)
  }
}

// 创建全局缓存实例
export const globalCache = new Cache({ maxSize: 100 })

// 性能监控工具
export class PerformanceMonitor {
  constructor() {
    this.metrics = new Map()
    this.startTime = new Map()
  }

  // 开始性能测量
  start(name) {
    this.startTime.set(name, performance.now())
  }

  // 结束性能测量
  end(name) {
    const startTime = this.startTime.get(name)
    if (startTime) {
      const duration = performance.now() - startTime
      this.metrics.set(name, {
        duration,
        timestamp: Date.now()
      })
      this.startTime.delete(name)
      return duration
    }
    return null
  }

  // 获取性能指标
  getMetrics() {
    return Object.fromEntries(this.metrics)
  }

  // 获取特定性能指标
  getMetric(name) {
    return this.metrics.get(name)
  }

  // 清除性能指标
  clear() {
    this.metrics.clear()
    this.startTime.clear()
  }

  // 报告性能指标
  report() {
    const metrics = this.getMetrics()
    console.log('Performance Metrics:', metrics)
    return metrics
  }
}

// 创建全局性能监控实例
export const performanceMonitor = new PerformanceMonitor()