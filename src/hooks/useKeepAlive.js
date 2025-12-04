import { onBeforeUnmount, onActivated, onDeactivated } from 'vue'

export const useKeepAlive = () => {
  const cache = new Map()

  // 保存状态
  const saveState = (key, state) => {
    cache.set(key, {
      state,
      timestamp: Date.now()
    })
    // 保存到sessionStorage以支持页面刷新
    try {
      sessionStorage.setItem(`keepalive_${key}`, JSON.stringify(state))
    } catch (error) {
      console.warn('Failed to save state to sessionStorage:', error)
    }
  }

  // 恢复状态
  const restoreState = (key) => {
    // 首先尝试从内存缓存恢复
    const cached = cache.get(key)
    if (cached) {
      return cached.state
    }

    // 如果内存中没有，尝试从sessionStorage恢复
    try {
      const saved = sessionStorage.getItem(`keepalive_${key}`)
      if (saved) {
        const state = JSON.parse(saved)
        // 恢复到内存缓存
        cache.set(key, {
          state,
          timestamp: Date.now()
        })
        return state
      }
    } catch (error) {
      console.warn('Failed to restore state from sessionStorage:', error)
    }

    return null
  }

  // 清除状态
  const clearState = (key) => {
    cache.delete(key)
    try {
      sessionStorage.removeItem(`keepalive_${key}`)
    } catch (error) {
      console.warn('Failed to clear state from sessionStorage:', error)
    }
  }

  // 清除所有状态
  const clearAllStates = () => {
    cache.clear()
    try {
      // 清除所有以keepalive_开头的sessionStorage项
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i)
        if (key && key.startsWith('keepalive_')) {
          sessionStorage.removeItem(key)
          i-- // 因为删除后长度会减1
        }
      }
    } catch (error) {
      console.warn('Failed to clear all states from sessionStorage:', error)
    }
  }

  // 获取缓存的键列表
  const getCachedKeys = () => {
    return Array.from(cache.keys())
  }

  // 获取缓存的数量
  const getCacheSize = () => {
    return cache.size
  }

  // 组件激活时的钩子
  onActivated(() => {
    // 可以在这里添加一些激活时的逻辑
    console.log('Component activated, cache size:', cache.size)
  })

  // 组件失活时的钩子
  onDeactivated(() => {
    // 可以在这里添加一些失活时的逻辑
    console.log('Component deactivated, cache preserved')
  })

  // 组件卸载前的钩子
  onBeforeUnmount(() => {
    // 组件卸载时，我们保留缓存，因为可能会被keep-alive保留
    console.log('Component before unmount, cache preserved')
  })

  return {
    saveState,
    restoreState,
    clearState,
    clearAllStates,
    getCachedKeys,
    getCacheSize
  }
}