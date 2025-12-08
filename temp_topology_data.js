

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