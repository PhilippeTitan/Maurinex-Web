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
                  const edgeStart = 0.62 + cardIndex * 0.025
                  const edgeProgress = clamp((scrollProgress - edgeStart) / 0.14, 0, 1)
                  const firstEdgeShare = cardIndex === 0 || cardIndex === 3 ? 0.42 : 0.5
                  const firstEdgeProgress = clamp(edgeProgress / firstEdgeShare, 0, 1)
                  const secondEdgeProgress = clamp((edgeProgress - firstEdgeShare) / (1 - firstEdgeShare), 0, 1)
                  const dropStart = 0.86 + cardIndex * 0.02
                  const dropProgress = clamp((scrollProgress - dropStart) / 0.06, 0, 1)
                  const dropY = dropProgress * (viewportHeight + 40)
                  let innerEdges = []
                  let laser = null

                  if (cardIndex === 0) {
                    innerEdges = [
                      { edge: 'right', clipPath: `inset(${firstEdgeProgress * 100}% 0 0 0)` },
                      { edge: 'bottom', clipPath: `inset(0 ${secondEdgeProgress * 100}% 0 0)` },
                    ]
                    laser = edgeProgress < firstEdgeShare
                      ? { edge: 'horizontal', left: '100%', top: `${firstEdgeProgress * 100}%` }
                      : { edge: 'vertical', left: `${(1 - secondEdgeProgress) * 100}%`, top: '100%' }
                  } else if (cardIndex === 3) {
                    innerEdges = [
                      { edge: 'left', clipPath: `inset(${firstEdgeProgress * 100}% 0 0 0)` },
                      { edge: 'bottom', clipPath: `inset(0 0 0 ${secondEdgeProgress * 100}%)` },
                    ]
                    laser = edgeProgress < firstEdgeShare
                      ? { edge: 'horizontal', left: 0, top: `${firstEdgeProgress * 100}%` }
                      : { edge: 'vertical', left: `${secondEdgeProgress * 100}%`, top: '100%' }
                  } else if (cardIndex === 1) {
                    innerEdges = [
                      { edge: 'top', clipPath: `inset(0 0 0 ${firstEdgeProgress * 100}%)` },
                      { edge: 'right', clipPath: `inset(${secondEdgeProgress * 100}% 0 0 0)` },
                    ]
                    laser = edgeProgress < firstEdgeShare
                      ? { edge: 'vertical', left: `${firstEdgeProgress * 100}%`, top: 0 }
                      : { edge: 'horizontal', left: '100%', top: `${secondEdgeProgress * 100}%` }
                  } else if (cardIndex === 4) {
                    innerEdges = [
                      { edge: 'top', clipPath: `inset(0 ${firstEdgeProgress * 100}% 0 0)` },
                      { edge: 'left', clipPath: `inset(${secondEdgeProgress * 100}% 0 0 0)` },
                    ]
                    laser = edgeProgress < firstEdgeShare
                      ? { edge: 'vertical', left: `${(1 - firstEdgeProgress) * 100}%`, top: 0 }
                      : { edge: 'horizontal', left: 0, top: `${secondEdgeProgress * 100}%` }
                  } else {
                    innerEdges = [
                      { edge: 'right', clipPath: `inset(0 0 ${firstEdgeProgress * 100}% 0)` },
                      { edge: 'left', clipPath: `inset(0 0 ${secondEdgeProgress * 100}% 0)` },
                    ]
                    laser = edgeProgress < firstEdgeShare
                      ? { edge: 'horizontal', left: '100%', top: `${(1 - firstEdgeProgress) * 100}%` }
                      : { edge: 'horizontal', left: 0, top: `${(1 - secondEdgeProgress) * 100}%` }
                  }
                  const innerEdgeStyles = Object.fromEntries(innerEdges.map(({ edge, clipPath }) => [edge, clipPath]))
                  const cardSides = ['top', 'right', 'bottom', 'left']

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
                        {cardSides.map((edge) => (
                          <span
                            className={`serviceCardSide serviceCardSide-${edge}`}
                            key={edge}
                            aria-hidden="true"
                            style={{
                              opacity: mergeProgress > 0 ? 1 : 0,
                              clipPath: innerEdgeStyles[edge],
                            }}
                          />
                        ))}
                        <span
                          className={`serviceLaserHead serviceLaserHead-${laser.edge}`}
                          aria-hidden="true"
                          style={{
                            left: laser.left,
                            top: laser.top,
                            opacity: edgeProgress > 0 && edgeProgress < 1 ? 1 : 0,
                          }}
                        />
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
