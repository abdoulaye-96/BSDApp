import { useEffect, useState, useRef } from 'react'

export const usePaginatedQuery = (queryFn, initialParams = {}, refetchKey = 0) => {
  const [params, setParams] = useState(initialParams)
  const [data, setData] = useState({ items: [], meta: {} })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await queryFn(params)
      setData(response)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, queryFn, refetchKey])

  return { data, loading, error, setParams, refetch: fetchData }
}

