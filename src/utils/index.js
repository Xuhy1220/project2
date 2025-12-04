// 格式化数字为千分位
export const formatNumber = (num, decimals = 2) => {
  if (num === null || num === undefined) return '0'

  const rounded = Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals)
  return rounded.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
}

// 格式化百分比
export const formatPercent = (value, decimals = 1) => {
  if (value === null || value === undefined) return '0%'
  return `${(value * 100).toFixed(decimals)}%`
}

// 格式化容量单位（自动转换为合适的单位）
export const formatCapacity = (value) => {
  if (value === null || value === undefined) return '0'

  const units = ['', 'K', 'M', 'G', 'T']
  let unitIndex = 0
  let formattedValue = value

  while (formattedValue >= 1000 && unitIndex < units.length - 1) {
    formattedValue /= 1000
    unitIndex++
  }

  return `${formattedValue.toFixed(2)}${units[unitIndex]}`
}

// 格式化时间
export const formatTime = (timestamp, format = 'YYYY-MM-DD HH:mm:ss') => {
  if (!timestamp) return '-'

  try {
    return dayjs(timestamp).format(format)
  } catch (error) {
    return '-'
  }
}

// 生成随机颜色
export const generateRandomColor = (opacity = 1) => {
  const r = Math.floor(Math.random() * 255)
  const g = Math.floor(Math.random() * 255)
  const b = Math.floor(Math.random() * 255)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

// 生成渐变颜色
export const generateGradientColors = (count, startColor = '#667eea', endColor = '#764ba2') => {
  const colors = []

  // 解析起始和结束颜色
  const start = {
    r: parseInt(startColor.slice(1, 3), 16),
    g: parseInt(startColor.slice(3, 5), 16),
    b: parseInt(startColor.slice(5, 7), 16)
  }

  const end = {
    r: parseInt(endColor.slice(1, 3), 16),
    g: parseInt(endColor.slice(3, 5), 16),
    b: parseInt(endColor.slice(5, 7), 16)
  }

  // 生成中间颜色
  for (let i = 0; i < count; i++) {
    const ratio = count === 1 ? 0.5 : i / (count - 1)

    const r = Math.round(start.r + (end.r - start.r) * ratio)
    const g = Math.round(start.g + (end.g - start.g) * ratio)
    const b = Math.round(start.b + (end.b - start.b) * ratio)

    colors.push(`rgb(${r}, ${g}, ${b})`)
  }

  return colors
}

// 防抖函数
export const debounce = (func, wait) => {
  let timeout

  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }

    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// 节流函数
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

// 深拷贝
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj

  if (obj instanceof Date) return new Date(obj.getTime())

  if (obj instanceof Array) return obj.map(item => deepClone(item))

  if (typeof obj === 'object') {
    const clonedObj = {}
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key])
      }
    }
    return clonedObj
  }
}

// 数据导出为Excel（使用xlsx库）
export const exportToExcel = (data, filename, sheetName = 'Sheet1') => {
  try {
    const XLSX = require('xlsx')

    // 创建工作簿和工作表
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(data)

    // 调整列宽
    const colWidths = data[0] ? Object.keys(data[0]).map(key => {
      const maxLength = Math.max(
        key.length,
        ...data.map(row => (row[key] != null ? String(row[key]).length : 0))
      )
      return { wch: maxLength + 2 }
    }) : []

    ws['!cols'] = colWidths

    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(wb, ws, sheetName)

    // 导出文件
    XLSX.writeFile(wb, `${filename}.xlsx`)

    return true
  } catch (error) {
    console.error('Export to Excel failed:', error)
    return false
  }
}

// 生成UUID
export const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// 判断是否为移动端
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

// 获取浏览器信息
export const getBrowserInfo = () => {
  const userAgent = navigator.userAgent

  let browser = 'Unknown'
  let version = 'Unknown'

  // 检测浏览器类型
  if (userAgent.indexOf('Chrome') > -1) {
    browser = 'Chrome'
    version = userAgent.match(/Chrome\/([\d.]+)/)[1]
  } else if (userAgent.indexOf('Firefox') > -1) {
    browser = 'Firefox'
    version = userAgent.match(/Firefox\/([\d.]+)/)[1]
  } else if (userAgent.indexOf('Safari') > -1 && userAgent.indexOf('Chrome') === -1) {
    browser = 'Safari'
    version = userAgent.match(/Version\/([\d.]+)/)[1]
  } else if (userAgent.indexOf('Edge') > -1) {
    browser = 'Edge'
    version = userAgent.match(/Edg\/([\d.]+)/)[1]
  } else if (userAgent.indexOf('IE') > -1 || userAgent.indexOf('Trident') > -1) {
    browser = 'IE'
    version = userAgent.match(/(?:MSIE |rv:)([\d.]+)/)[1]
  }

  return {
    browser,
    version,
    userAgent
  }
}