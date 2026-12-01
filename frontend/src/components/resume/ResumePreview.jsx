import { useEffect, useRef, useState } from 'react'
import Loader from '../common/Loader'

const PAGE_W = 794 // A4 width in px at 96 dpi
const PAGE_H = 1123

export default function ResumePreview({ html, onFitChange }) {
  const wrapRef = useRef(null)
  const frameRef = useRef(null)
  const [scale, setScale] = useState(0.6)

  // scale the A4 page to the width of its container
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const update = () => setScale(Math.min(1, el.clientWidth / PAGE_W))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // the page tells us whether the content fits on one page
  useEffect(() => {
    const onMessage = (e) => {
      if (e.source === frameRef.current?.contentWindow && typeof e.data?.resumeFit === 'boolean') {
        onFitChange?.(e.data.resumeFit)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onFitChange])

  return (
    <div
      ref={wrapRef}
      className="w-full overflow-hidden rounded-lg border bg-white shadow-sm"
      style={{ height: PAGE_H * scale }}
    >
      {html ? (
        <iframe
          ref={frameRef}
          title="Resume preview"
          srcDoc={html}
          sandbox="allow-scripts"
          scrolling="no"
          style={{
            width: PAGE_W,
            height: PAGE_H,
            border: 0,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        />
      ) : (
        <Loader text="Loading preview..." />
      )}
    </div>
  )
}