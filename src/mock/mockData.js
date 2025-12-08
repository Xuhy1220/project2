import dayjs from 'dayjs'

// 生成随机数
const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

// 生成随机小数
const randomFloat = (min, max, decimals = 2) => {
  const num = Math.random() * (max - min) + min
  return parseFloat(num.toFixed(decimals))
}

// 地区列表
const regions = [
  '北京市', '上海市', '天津市', '重庆市', '河北省', '山西省', '辽宁省',
  '吉林省', '黑龙江省', '江苏省', '浙江省', '安徽省', '福建省', '江西省',
  '山东省', '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省',
  '四川省', '贵州省', '云南省', '陕西省', '甘肃省', '青海省', '内蒙古自治区',
  '新疆维吾尔自治区', '西藏自治区', '宁夏回族自治区', '台湾省', '香港特别行政区',
  '澳门特别行政区'
]

// 行业列表
const industries = [
  '工业', '商业', '居民生活', '农业', '服务业', '交通运输业', '建筑业', '公共事业'
]

// 告警类型
const alarmTypes = [
  '过载告警', '电压异常', '电流异常', '功率因素异常', '设备故障', '线路故障', '电量突变'
]

// 告警级别
const alarmLevels = ['紧急', '重要', '一般', '提示']

// 生成趋势数据
const generateTrendData = (days = 30, baseValue = 1000) => {
  const data = []
  const today = dayjs()

  for (let i = days - 1; i >= 0; i--) {
    const date = today.subtract(i, 'day').format('YYYY-MM-DD')
    const value = baseValue + random(-200, 300) + randomFloat(-50, 50)
    data.push({ date, value })
  }

  return data
}

// 生成地区用电数据
const generateRegionData = (count = 20) => {
  const data = []
  const shuffledRegions = [...regions].sort(() => Math.random() - 0.5)

  for (let i = 0; i < count; i++) {
    const region = shuffledRegions[i]
    const usage = random(500, 20000) + randomFloat(0, 1000)
    const growth = randomFloat(-15, 25)

    data.push({ region, usage, growth })
  }

  return data.sort((a, b) => b.usage - a.usage)
}

// 生成行业用电数据
const generateIndustryData = () => {
  return industries.map(industry => ({
    industry,
    usage: random(10000, 80000) + randomFloat(0, 10000),
    proportion: randomFloat(5, 35)
  }))
}

// 生成告警数据
const generateAlarmData = (page = 1, pageSize = 20, total = 200) => {
  const data = []
  const startIndex = (page - 1) * pageSize

  for (let i = startIndex; i < Math.min(startIndex + pageSize, total); i++) {
    const alarmTime = dayjs().subtract(random(0, 30), 'day')
      .subtract(random(0, 24), 'hour')
      .subtract(random(0, 60), 'minute')

    data.push({
      id: `ALARM${String(i + 1).padStart(6, '0')}`,
      type: alarmTypes[random(0, alarmTypes.length - 1)],
      level: alarmLevels[random(0, alarmLevels.length - 1)],
      region: regions[random(0, regions.length - 1)],
      equipment: `设备${random(1000, 9999)}`,
      alarmTime: alarmTime.format('YYYY-MM-DD HH:mm:ss'),
      description: `${alarmTypes[random(0, alarmTypes.length - 1)]} - 详细描述信息...`,
      status: Math.random() > 0.3 ? '未处理' : (Math.random() > 0.5 ? '处理中' : '已处理'),
      handler: Math.random() > 0.5 ? `处理人${random(100, 999)}` : null
    })
  }

  return {
    list: data,
    total,
    page,
    pageSize
  }
}

// 模拟数据看板数据
export const mockDashboardData = (params = {}) => {
  const { region = '全部' } = params

  // 基础值根据地区调整
  const baseMultiplier = region === '全部' ? 1 : randomFloat(0.3, 1.5)

  return {
    // 指标卡片数据
    metrics: {
      totalUsage: {
        value: (random(800000, 1200000) + randomFloat(0, 100000)) * baseMultiplier,
        growth: randomFloat(-5, 15),
        unit: '万千瓦时'
      },
      peakDemand: {
        value: (random(5000, 8000) + randomFloat(0, 1000)) * baseMultiplier,
        growth: randomFloat(-8, 12),
        unit: '万千瓦'
      },
      powerFactor: {
        value: randomFloat(0.85, 0.98),
        growth: randomFloat(-0.02, 0.03),
        unit: ''
      },
      alarmCount: {
        value: random(50, 300) * (region === '全部' ? 1 : randomFloat(0.2, 2)),
        growth: randomFloat(-20, 30),
        unit: '条'
      }
    },

    // 趋势图数据
    trendData: {
      usageTrend: generateTrendData(30, 10000 * baseMultiplier),
      demandTrend: generateTrendData(30, 500 * baseMultiplier),
      factorTrend: generateTrendData(30, 0.9)
    },

    // 行业占比数据
    industryData: generateIndustryData().map(item => ({
      ...item,
      usage: item.usage * baseMultiplier
    })),

    // 地区排名数据
    regionRanking: generateRegionData(10)
  }
}

// 模拟统计分析数据
export const mockAnalysisData = (params = {}) => {
  const {
    region = '全部',
    industry = '全部',
    startDate = dayjs().subtract(30, 'day').format('YYYY-MM-DD'),
    endDate = dayjs().format('YYYY-MM-DD')
  } = params

  const days = dayjs(endDate).diff(dayjs(startDate), 'day') + 1

  return {
    // 趋势分析数据
    trendAnalysis: {
      dailyUsage: generateTrendData(days, 8000),
      dailyPeak: generateTrendData(days, 400),
      monthlyComparison: [
        { month: '1月', usage: random(60000, 90000) },
        { month: '2月', usage: random(50000, 80000) },
        { month: '3月', usage: random(65000, 95000) },
        { month: '4月', usage: random(70000, 100000) },
        { month: '5月', usage: random(75000, 105000) },
        { month: '6月', usage: random(80000, 110000) },
        { month: '7月', usage: random(90000, 120000) },
        { month: '8月', usage: random(95000, 125000) },
        { month: '9月', usage: random(85000, 115000) },
        { month: '10月', usage: random(80000, 110000) },
        { month: '11月', usage: random(75000, 105000) },
        { month: '12月', usage: random(85000, 115000) }
      ]
    },

    // 行业分析数据
    industryAnalysis: generateIndustryData().map(item => ({
      ...item,
      usage: item.usage * (industry === '全部' ? 1 : randomFloat(0.5, 1.5))
    })),

    // 地区分析数据
    regionAnalysis: generateRegionData(20).map(item => ({
      ...item,
      usage: item.usage * (region === '全部' ? 1 : randomFloat(0.3, 1.8))
    })),

    // 明细数据
    detailData: {
      total: random(500, 2000),
      list: Array.from({ length: 20 }, (_, i) => ({
        id: `DATA${String(i + 1).padStart(6, '0')}`,
        date: dayjs(startDate).add(random(0, days - 1), 'day').format('YYYY-MM-DD'),
        region: regions[random(0, regions.length - 1)],
        industry: industries[random(0, industries.length - 1)],
        usage: random(1000, 50000) + randomFloat(0, 10000),
        peakDemand: random(50, 2000) + randomFloat(0, 500),
        powerFactor: randomFloat(0.8, 0.99)
      }))
    }
  }
}

// 模拟告警数据
// 模拟告警数据
export const mockAlarmData = (params = {}) => {
  const {
    page = 1,
    pageSize = 20,
    region = '全部',
    status = '全部',
    level = '全部',
    startTime = null,
    endTime = null
  } = params

  // 模拟总数
  const total = random(100, 500)

  // 生成基础数据
  let data = generateAlarmData(page, pageSize, total).list

  // 根据筛选条件过滤
  if (region !== '全部') {
    data = data.filter(item => item.region === region)
  }

  if (status !== '全部') {
    data = data.filter(item => item.status === status)
  }

  if (level !== '全部') {
    data = data.filter(item => item.level === level)
  }

  if (startTime && endTime) {
    data = data.filter(item =>
      dayjs(item.alarmTime).isAfter(dayjs(startTime)) &&
      dayjs(item.alarmTime).isBefore(dayjs(endTime))
    )
  }

  // 统计不同级别的告警数量
  const critical = data.filter(item => item.level === '紧急').length
  const important = data.filter(item => item.level === '重要').length
  const normal = data.filter(item => item.level === '一般').length

  return {
    critical,
    important,
    normal,
    alarms: data,
    total: data.length,
    page,
    pageSize
  }
}


// 生成电力设备拓扑数据
export const mockTopologyData = (params = {}) => {
  const { type = '', status = '' } = params

  // 设备状态列表
  const statuses = ['normal', 'heavyload', 'overload']

  // 生成变电站数据
  const substations = Array.from({ length: 6 }, (_, i) => ({
    id: `substation-${i + 1}`,
    name: `变电站${String.fromCharCode(65 + i)}`,
    type: 'substation',
    status: statuses[random(0, statuses.length - 1)],
    capacity: random(100, 500),
    voltage: [220, 110, 35][random(0, 2)],
    location: regions[random(0, regions.length - 1)]
  }))

  // 生成变压器数据
  const transformers = Array.from({ length: 8 }, (_, i) => ({
    id: `transformer-${i + 1}`,
    name: `变压器${i + 1}`,
    type: 'transformer',
    status: statuses[random(0, statuses.length - 1)],
    capacity: random(50, 200),
    load: random(30, 120),
    voltage: [110, 35, 10][random(0, 2)],
    location: regions[random(0, regions.length - 1)]
  }))

  // 生成输电线路数据
  const lines = Array.from({ length: 8 }, (_, i) => ({
    id: `line-${i + 1}`,
    name: `线路${i + 1}`,
    type: 'line',
    status: statuses[random(0, statuses.length - 1)],
    voltage: [220, 110, 35][random(0, 2)],
    length: randomFloat(10, 100),
    load: random(20, 100),
    location: regions[random(0, regions.length - 1)]
  }))

  // 合并所有设备节点
  let nodes = [...substations, ...transformers, ...lines]

  // 根据筛选条件过滤节点
  if (type) {
    nodes = nodes.filter(node => node.type === type)
  }

  if (status) {
    nodes = nodes.filter(node => node.status === status)
  }

  // 生成连接关系
  const links = []

  // 连接变电站到变压器
  for (let i = 0; i < substations.length; i++) {
    const substation = substations[i]
    // 每个变电站连接2-3个变压器
    const transformerCount = random(2, 3)

    for (let j = 0; j < transformerCount; j++) {
      const transformerIndex = random(0, transformers.length - 1)
      const transformer = transformers[transformerIndex]

      // 避免重复连接
      const existingLink = links.find(
        link => (link.source === substation.id && link.target === transformer.id) ||
                (link.source === transformer.id && link.target === substation.id)
      )

      if (!existingLink) {
        links.push({
          source: substation.id,
          target: transformer.id
        })
      }
    }
  }

  // 连接变压器到输电线路
  for (let i = 0; i < transformers.length; i++) {
    const transformer = transformers[i]
    // 每个变压器连接1-2个输电线路
    const lineCount = random(1, 2)

    for (let j = 0; j < lineCount; j++) {
      const lineIndex = random(0, lines.length - 1)
      const line = lines[lineIndex]

      // 避免重复连接
      const existingLink = links.find(
        link => (link.source === transformer.id && link.target === line.id) ||
                (link.source === line.id && link.target === transformer.id)
      )

      if (!existingLink) {
        links.push({
          source: transformer.id,
          target: line.id
        })
      }
    }
  }

  // 连接输电线路之间的连接
  for (let i = 0; i < lines.length; i++) {
    const line1 = lines[i]
    // 有20%的概率连接到其他线路
    if (Math.random() > 0.8) {
      const line2Index = random(0, lines.length - 1)
      if (line2Index !== i) {
        const line2 = lines[line2Index]

        // 避免重复连接
        const existingLink = links.find(
          link => (link.source === line1.id && link.target === line2.id) ||
                  (link.source === line2.id && link.target === line1.id)
        )

        if (!existingLink) {
          links.push({
            source: line1.id,
            target: line2.id
          })
        }
      }
    }
  }

  // 过滤连接关系，只保留与筛选后节点相关的连接
  const filteredLinks = links.filter(link => {
    const sourceExists = nodes.find(node => node.id === link.source)
    const targetExists = nodes.find(node => node.id === link.target)
    return sourceExists && targetExists
  })

  return {
    nodes: nodes,
    links: filteredLinks
  }
}