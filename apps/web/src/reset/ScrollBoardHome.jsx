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
  const isMobile = viewportWidth <= 700
  const initialGap = isMobile ? 12 : clamp(viewportWidth * 0.02, 12, 24)
  const cardGap = initialGap * (1 - mergeProgress)
  const cardWidth = 300 + (isMobile ? 0 : initialGap * 2 * mergeProgress / 3)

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
                style={{
                  columnGap: `${cardGap}px`,
                  rowGap: `${cardGap}px`,
                  gridTemplateColumns: isMobile
                    ? undefined
                    : `repeat(3, ${cardWidth}px)`,
                }}
              >
                <div
                  className="serviceCardTrackFrame"
                  aria-hidden="true"
                  style={{
                    inset: 0,
                    borderColor: mergeProgress > 0 ? 'rgba(255, 255, 255, 0.76)' : 'transparent',
                  }}
                />
                {cards.map((cardIndex) => {
                  const fadeStart = 0.2 + cardIndex * 0.075
                  const fadeProgress = clamp((scrollProgress - fadeStart) / 0.075, 0, 1)
                  const riseY = (1 - fadeProgress) * viewportHeight * 0.45
                  const dropStart = 0.86 + cardIndex * 0.02
                  const dropProgress = clamp((scrollProgress - dropStart) / 0.06, 0, 1)
                  const dropY = dropProgress * (viewportHeight + 40)
                  const laserPaths = [
                    [
                      { d: 'M100 0 V100', lineIndex: 0 },
                      { d: 'M100 100 H0', lineIndex: 1 },
                    ],
                    [
                      { d: 'M0 0 H100', lineIndex: 2 },
                      { d: 'M100 0 V100', lineIndex: 3 },
                    ],
                    [
                      { d: 'M0 0 V100', lineIndex: 4 },
                      { d: 'M100 100 V0', lineIndex: 5 },
                    ],
                    [
                      { d: 'M0 0 V100', lineIndex: 6 },
                      { d: 'M0 100 H100', lineIndex: 7 },
                    ],
                    [
                      { d: 'M100 0 H0', lineIndex: 8 },
                      { d: 'M0 0 V100', lineIndex: 9 },
                    ],
                  ]
                  const cardLaserPaths = laserPaths[cardIndex]

                  return (
                    <div
                      className="serviceCardSlot"
                      key={cardIndex}
                      style={{
                        opacity: fadeProgress,
                        transform: `translate3d(0, ${riseY}px, 0)`,
                      }}
                    >
                      <div
                        className="casePlaceholder"
                        aria-hidden="true"
                        style={{ borderColor: mergeProgress > 0 ? 'transparent' : undefined }}
                      >
                        <span className="casePlaceholderMedia" />
                        <span className="casePlaceholderBody" />
                      </div>
                      <div
                        className="servicePlaceholder"
                        aria-hidden="true"
                        style={{
                          opacity: 1 - dropProgress,
                          transform: `translate3d(0, ${dropY}px, 0)`,
                          borderColor: mergeProgress > 0 ? 'transparent' : '#fff',
                        }}
                      >
                        <span className="servicePlaceholderMedia" />
                        <span className="servicePlaceholderBody" />
                        <svg className="serviceEdgeLaser" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                          {cardLaserPaths.map(({ d, lineIndex }) => {
                            const lineStart = 0.62 + lineIndex * 0.024
                            const lineProgress = clamp((scrollProgress - lineStart) / 0.08, 0, 1)

                            return (
                              <path
                                key={lineIndex}
                                d={d}
                                pathLength="100"
                                className="serviceEdgeLaserPath"
                                strokeDasharray="100 100"
                                strokeDashoffset={lineProgress * 100}
                                opacity={mergeProgress > 0 ? 1 : 0}
                              />
                            )
                          })}
                        </svg>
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
