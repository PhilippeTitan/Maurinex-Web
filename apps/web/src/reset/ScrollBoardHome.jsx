import React, { useEffect, useRef, useState } from 'react'
import { SERVICE_COUNT } from '@mx/services'
import { useT } from '@mx/i18n'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export default function ScrollBoardHome({ title }) {
  const t = useT()
  const chapterRef = useRef(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(0)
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
    const updateViewport = () => {
      setViewportHeight(window.innerHeight)
      setViewportWidth(window.innerWidth)
    }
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
  const mergeProgress = clamp((scrollProgress - 0.62) / 0.1, 0, 1)
  const cardGap = viewportWidth <= 700 ? 12 : clamp(viewportWidth * 0.02, 12, 24)
  const isMobile = viewportWidth <= 700
  const frameHorizontalInset = isMobile ? 0 : cardGap * mergeProgress / 2
  const frameVerticalInset = cardGap * mergeProgress / 2
  const lineOpacity = 1 - mergeProgress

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
            <div className="serviceCardTrackViewport">
              <div
                className="serviceCardTrack"
              >
                <div
                  className="serviceCardTrackFrame"
                  aria-hidden="true"
                  style={{
                    inset: `${frameVerticalInset}px ${frameHorizontalInset}px`,
                    borderColor: `rgba(255, 255, 255, ${mergeProgress * 0.76})`,
                  }}
                />
                {cards.map((cardIndex) => {
                  const riseStart = 0.2 + cardIndex * 0.075
                  const riseProgress = clamp((scrollProgress - riseStart) / 0.075, 0, 1)
                  const dropStart = 0.82 + cardIndex * 0.03
                  const dropProgress = clamp((scrollProgress - dropStart) / 0.08, 0, 1)
                  const riseY = (1 - riseProgress) * viewportHeight * 0.45
                  const dropY = dropProgress * (viewportHeight + 40)
                  const desktopX = cardIndex < 2 ? cardGap / 2 : cardIndex > 2 ? -cardGap / 2 : 0
                  const mobileX = cardIndex === 0 || cardIndex === 1
                    ? -cardGap / 2
                    : cardIndex === 3 || cardIndex === 4
                      ? cardGap / 2
                      : 0
                  const isTopRow = isMobile ? cardIndex === 0 || cardIndex === 3 : cardIndex === 0 || cardIndex === 3
                  const isBottomRow = isMobile ? cardIndex === 1 || cardIndex === 4 : cardIndex === 1 || cardIndex === 4
                  const mergeX = (isMobile ? mobileX : desktopX) * mergeProgress
                  const mergeY = (isTopRow ? cardGap / 2 : isBottomRow ? -cardGap / 2 : 0) * mergeProgress
                  const cardTransform = `translate3d(${mergeX}px, ${riseY + mergeY}px, 0)`

                  return (
                    <div
                      className="serviceCardSlot"
                      key={cardIndex}
                      style={{
                        opacity: riseProgress,
                        transform: cardTransform,
                      }}
                    >
                      <div
                        className="casePlaceholder"
                        aria-hidden="true"
                        style={{ borderColor: `rgba(255, 255, 255, ${0.2 * lineOpacity})` }}
                      >
                        <span className="casePlaceholderMedia" style={{ borderBottomColor: `rgba(255, 255, 255, ${0.32 * lineOpacity})` }} />
                        <span className="casePlaceholderBody" />
                      </div>
                      <div
                        className="servicePlaceholder"
                        aria-hidden="true"
                        style={{
                          opacity: 1 - dropProgress,
                          transform: `translate3d(0, ${dropY}px, 0)`,
                          borderColor: `rgba(255, 255, 255, ${lineOpacity})`,
                        }}
                      >
                        <span className="servicePlaceholderMedia" style={{ borderBottomColor: `rgba(255, 255, 255, ${0.32 * lineOpacity})` }} />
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
