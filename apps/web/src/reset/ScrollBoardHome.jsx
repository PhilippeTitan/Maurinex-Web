import React, { useEffect, useRef, useState } from 'react'
import { SERVICE_COUNT } from '@mx/services'
import { useT } from '@mx/i18n'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export default function ScrollBoardHome({ title }) {
  const t = useT()
  const chapterRef = useRef(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(0)
  const cards = Array.from({ length: SERVICE_COUNT }, (_, index) => index)

  useEffect(() => {
    let animationFrame = 0

    const update = () => {
      cancelAnimationFrame(animationFrame)
      animationFrame = requestAnimationFrame(() => {
        const chapter = chapterRef.current
        if (!chapter) return

        const range = Math.max(1, chapter.offsetHeight - window.innerHeight)
        const progress = clamp(-chapter.getBoundingClientRect().top / range, 0, 1)

        setScrollProgress((previous) => Math.abs(previous - progress) < 0.002 ? previous : progress)
      })
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const updateViewport = () => setViewportHeight(window.innerHeight)
    updateViewport()
    window.addEventListener('resize', updateViewport)
    return () => {
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('resize', updateViewport)
    }
  }, [])

  const homeFade = clamp(scrollProgress / 0.2, 0, 1)
  const boardProgress = clamp(scrollProgress / 0.12, 0, 1)
  const cardReveal = clamp((scrollProgress - 0.08) / 0.14, 0, 1)
  const horizontalProgress = clamp((scrollProgress - 0.22) / 0.52, 0, 1)
  const viewportWidth = typeof window === 'undefined' ? 0 : window.innerWidth
  const trackX = viewportWidth * 0.82 * (1 - horizontalProgress)

  return (
    <main id="main" className="blackScreenHomeMain" tabIndex={-1}>
      <section
        ref={chapterRef}
        className="serviceScrollChapter"
        aria-labelledby="service-board-title"
      >
        <div className="serviceScrollSticky">
          <div
            className="blackScreenHomeHero"
            aria-labelledby="home-title"
            style={{ opacity: 1 - homeFade }}
          >
            <h1 id="home-title">{title}</h1>
          </div>
          <div className="serviceBoard" style={{ opacity: boardProgress }}>
            <h2 id="service-board-title">{t('nav.services')}</h2>
            <div
              className="serviceCardTrackViewport"
              style={{
                opacity: cardReveal,
                transform: `translate3d(0, ${(1 - cardReveal) * viewportHeight * 0.45}px, 0)`,
              }}
            >
              <div
                className="serviceCardTrack"
                style={{ transform: `translate3d(${trackX}px, 0, 0)` }}
              >
                {cards.map((cardIndex) => {
                  const dropStart = 0.75 + (cardIndex / Math.max(1, cards.length)) * 0.18
                  const dropProgress = clamp((scrollProgress - dropStart) / 0.1, 0, 1)
                  const dropY = dropProgress * (viewportHeight + 40)

                  return (
                    <div className="serviceCardSlot" key={cardIndex}>
                      <div className="casePlaceholder" aria-hidden="true">
                        <span className="casePlaceholderMedia" />
                        <span className="casePlaceholderBody" />
                      </div>
                      <div
                        className="servicePlaceholder"
                        aria-hidden="true"
                        style={{
                          opacity: 1 - dropProgress,
                          transform: `translate3d(0, ${dropY}px, 0)`,
                        }}
                      >
                        <span className="servicePlaceholderMedia" />
                        <span className="servicePlaceholderBody" />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
