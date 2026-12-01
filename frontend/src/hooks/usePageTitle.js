import { useEffect } from 'react'

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | AI Resume Coach` : 'AI Resume Coach'
  }, [title])
}