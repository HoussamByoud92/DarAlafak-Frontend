"use client"

import { useState, useEffect } from "react"

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

interface UseApiOptions {
  immediate?: boolean
}

export function useApi<T>(
  apiCall: () => Promise<{ data: T }>,
  options: UseApiOptions = { immediate: true }
) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const execute = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const response = await apiCall()
      setState({
        data: response.data,
        loading: false,
        error: null,
      })
      return response.data
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "حدث خطأ غير متوقع"
      setState({
        data: null,
        loading: false,
        error: errorMessage,
      })
      throw error
    }
  }

  const reset = () => {
    setState({
      data: null,
      loading: false,
      error: null,
    })
  }

  useEffect(() => {
    if (options.immediate) {
      execute()
    }
  }, [])

  return {
    ...state,
    execute,
    reset,
  }
}

export function usePaginatedApi<T>(
  apiCall: (params: any) => Promise<{ data: any }>,
  initialParams: any = {}
) {
  const [state, setState] = useState({
    data: [] as T[],
    loading: false,
    error: null as string | null,
    currentPage: 1,
    lastPage: 1,
    total: 0,
    perPage: 12,
  })

  const [params, setParams] = useState(initialParams)

  const fetchData = async (newParams: any = {}) => {
    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const response = await apiCall({ ...params, ...newParams })
      const paginatedData = response.data
      
      setState(prev => ({
        ...prev,
        data: paginatedData.data,
        loading: false,
        currentPage: paginatedData.current_page,
        lastPage: paginatedData.last_page,
        total: paginatedData.total,
        perPage: paginatedData.per_page,
      }))
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "حدث خطأ غير متوقع"
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }))
    }
  }

  const updateParams = (newParams: any) => {
    const updatedParams = { ...params, ...newParams }
    setParams(updatedParams)
    fetchData(updatedParams)
  }

  const goToPage = (page: number) => {
    updateParams({ page })
  }

  const refresh = () => {
    fetchData(params)
  }

  useEffect(() => {
    fetchData(params)
  }, [])

  return {
    ...state,
    params,
    updateParams,
    goToPage,
    refresh,
  }
}
