// 响应式布局工具类

// 断点定义
const breakpoints = {
  xs: 0,      // 超小屏幕
  sm: 576,    // 小屏幕
  md: 768,    // 中等屏幕
  lg: 992,    // 大屏幕
  xl: 1200,   // 超大屏幕
  xxl: 1600   // 超超大屏幕
}

// 获取当前屏幕尺寸类型
export const getScreenSize = () => {
  const width = window.innerWidth

  if (width >= breakpoints.xxl) {
    return 'xxl'
  } else if (width >= breakpoints.xl) {
    return 'xl'
  } else if (width >= breakpoints.lg) {
    return 'lg'
  } else if (width >= breakpoints.md) {
    return 'md'
  } else if (width >= breakpoints.sm) {
    return 'sm'
  } else {
    return 'xs'
  }
}

// 检查是否为移动设备
export const isMobile = () => {
  const screenSize = getScreenSize()
  return screenSize === 'xs' || screenSize === 'sm'
}

// 检查是否为平板设备
export const isTablet = () => {
  const screenSize = getScreenSize()
  return screenSize === 'md'
}

// 检查是否为桌面设备
export const isDesktop = () => {
  const screenSize = getScreenSize()
  return screenSize === 'lg' || screenSize === 'xl' || screenSize === 'xxl'
}

// 获取响应式配置
export const getResponsiveConfig = () => {
  const screenSize = getScreenSize()

  return {
    // 网格配置
    grid: {
      gutter: screenSize === 'xs' ? 12 : 20,
      span: {
        xs: 24,
        sm: screenSize === 'sm' ? 12 : 24,
        md: 12,
        lg: 8,
        xl: 6
      }
    },

    // 卡片配置
    card: {
      padding: screenSize === 'xs' ? '12px' : (screenSize === 'sm' ? '16px' : '20px'),
      marginBottom: screenSize === 'xs' ? 12 : 20
    },

    // 表格配置
    table: {
      height: screenSize === 'xs' ? 300 : (screenSize === 'sm' ? 350 : 400),
      fontSize: screenSize === 'xs' ? '11px' : (screenSize === 'sm' ? '12px' : '13px'),
      showOverflowTooltip: screenSize !== 'xs'
    },

    // 图表配置
    chart: {
      height: screenSize === 'xs' ? 200 : (screenSize === 'sm' ? 250 : 300),
      showLegend: screenSize !== 'xs',
      showToolbox: screenSize !== 'xs'
    },

    // 表单配置
    form: {
      labelWidth: screenSize === 'xs' ? '80px' : (screenSize === 'sm' ? '100px' : '120px'),
      inputSize: screenSize === 'xs' ? 'small' : 'default'
    },

    // 按钮配置
    button: {
      size: screenSize === 'xs' ? 'small' : 'default',
      iconSize: screenSize === 'xs' ? 14 : 16
    },

    // 间距配置
    spacing: {
      xs: screenSize === 'xs' ? 4 : 8,
      sm: screenSize === 'xs' ? 8 : 12,
      md: screenSize === 'xs' ? 12 : 16,
      lg: screenSize === 'xs' ? 16 : 20,
      xl: screenSize === 'xs' ? 20 : 24
    }
  }
}

// 响应式观察器
export class ResponsiveObserver {
  constructor() {
    this.observers = []
    this.currentScreenSize = getScreenSize()

    // 监听窗口大小变化
    window.addEventListener('resize', this.handleResize.bind(this))
  }

  // 处理窗口大小变化
  handleResize() {
    const newScreenSize = getScreenSize()

    if (newScreenSize !== this.currentScreenSize) {
      this.currentScreenSize = newScreenSize
      this.notifyObservers(newScreenSize)
    }
  }

  // 通知观察者
  notifyObservers(screenSize) {
    this.observers.forEach(observer => {
      if (typeof observer === 'function') {
        observer(screenSize)
      } else if (observer && typeof observer.update === 'function') {
        observer.update(screenSize)
      }
    })
  }

  // 添加观察者
  observe(observer) {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer)
      // 立即通知新观察者当前状态
      if (typeof observer === 'function') {
        observer(this.currentScreenSize)
      } else if (observer && typeof observer.update === 'function') {
        observer.update(this.currentScreenSize)
      }
    }
  }

  // 移除观察者
  unobserve(observer) {
    const index = this.observers.indexOf(observer)
    if (index > -1) {
      this.observers.splice(index, 1)
    }
  }

  // 获取当前屏幕尺寸
  getCurrentScreenSize() {
    return this.currentScreenSize
  }

  // 销毁观察器
  destroy() {
    this.observers = []
    window.removeEventListener('resize', this.handleResize.bind(this))
  }
}

// 创建全局响应式观察器实例
export const responsiveObserver = new ResponsiveObserver()

// 响应式组件混合
export const responsiveMixin = {
  data() {
    return {
      screenSize: getScreenSize(),
      responsiveConfig: getResponsiveConfig()
    }
  },

  created() {
    // 注册响应式观察器
    responsiveObserver.observe(this.updateResponsiveConfig)
  },

  beforeUnmount() {
    // 移除响应式观察器
    responsiveObserver.unobserve(this.updateResponsiveConfig)
  },

  methods: {
    // 更新响应式配置
    updateResponsiveConfig(screenSize) {
      this.screenSize = screenSize
      this.responsiveConfig = getResponsiveConfig()
      // 触发组件更新
      this.$forceUpdate()
    },

    // 检查是否为移动设备
    isMobile() {
      return isMobile()
    },

    // 检查是否为平板设备
    isTablet() {
      return isTablet()
    },

    // 检查是否为桌面设备
    isDesktop() {
      return isDesktop()
    }
  }
}