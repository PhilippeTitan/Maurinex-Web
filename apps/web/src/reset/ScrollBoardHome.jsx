import React, { useEffect, useRef, useState } from 'react'
import { SERVICE_COUNT } from '@mx/services'
import { useT } from '@mx/i18n'
import ContactPanel from './ContactPanel.jsx'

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
  const mergeProgress = clamp((scrollProgress - 0.35) / 0.07, 0, 1)
  const boxShrinkProgress = clamp((scrollProgress - 0.46) / 0.07, 0, 1)
  const workProgress = clamp((scrollProgress - 0.57) / 0.07, 0, 1)
  const workMergeProgress = clamp((scrollProgress - 0.68) / 0.07, 0, 1)
  const boxContactProgress = clamp((workMergeProgress - 0.85) / 0.15, 0, 1)
  const aboutProgress = clamp((scrollProgress - 0.79) / 0.07, 0, 1)
  const aboutImageProgress = clamp(aboutProgress / 0.5, 0, 1)
  const aboutTextProgress = clamp((aboutProgress - 0.3) / 0.55, 0, 1)
  const contactProgress = clamp((scrollProgress - 0.9) / 0.07, 0, 1)
  const serviceFrameScaleY = 1 - boxShrinkProgress * 0.55 + workMergeProgress * 0.05
  const workShelfHeight = 40 + workMergeProgress * 16
  const isMobile = viewportWidth <= 700
  const initialGap = isMobile ? 12 : clamp(viewportWidth * 0.02, 12, 24)
  const cardGap = initialGap * (1 - mergeProgress)
  const boardPadding = clamp(viewportWidth * 0.04, 20, 52)
  const boardContentWidth = Math.max(0, viewportWidth - boardPadding * 2)
  const initialTrackWidth = isMobile ? boardContentWidth : 900 + initialGap * 2
  const horizontalExpansion = isMobile
    ? 0
    : Math.max(0, boardContentWidth - initialTrackWidth) * workMergeProgress
  const trackWidth = initialTrackWidth + horizontalExpansion
  const cardWidth = 300 + initialGap * 2 * mergeProgress / 3 + horizontalExpansion / 3
  const workShelfWidth = isMobile
    ? boardContentWidth
    : initialTrackWidth + horizontalExpansion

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
            <h2 id="service-board-title" style={{ opacity: 1 - aboutProgress }}>{t('nav.services')}</h2>
            <div className="serviceCardTrackViewport">
              <div
                className="serviceCardTrack"
                style={{
                  columnGap: `${cardGap}px`,
                  rowGap: `${cardGap}px`,
                  width: `${trackWidth}px`,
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
                    borderColor: `rgba(255, 255, 255, ${mergeProgress * 0.76})`,
                    transform: `scaleY(${serviceFrameScaleY})`,
                    transformOrigin: 'top center',
                    opacity: (1 - boxContactProgress) * (1 - aboutProgress),
                  }}
                />
                {cards.map((cardIndex) => {
                  const fadeStart = 0.1 + cardIndex * 0.04
                  const fadeProgress = clamp((scrollProgress - fadeStart) / 0.05, 0, 1)
                  const riseY = (1 - fadeProgress) * viewportHeight * 0.45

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
                          borderColor: `rgba(255, 255, 255, ${1 - mergeProgress})`,
                          opacity: 1 - aboutProgress,
                        }}
                      >
                        <span className="servicePlaceholderMedia" />
                        <span className="servicePlaceholderBody" />
                      </div>
                    </div>
                  )
                })}
              </div>
              <div
                className="serviceWorkShelf"
                aria-labelledby="service-work-title"
                style={{
                  opacity: workProgress * (1 - aboutProgress),
                  height: `${workShelfHeight}%`,
                  width: `${workShelfWidth}px`,
                }}
              >
                <h3 id="service-work-title" style={{ opacity: 1 - workMergeProgress }}>WORK</h3>
                <div className="serviceWorkShelfBoard">
                  <div
                    className="serviceWorkShelfCards"
                    style={{ gap: `${(isMobile ? 12 : 24) * (1 - workMergeProgress)}px` }}
                  >
                  {[0, 1, 2].map((workIndex) => {
                    const cardProgress = clamp((workProgress - workIndex * 0.18) / 0.64, 0, 1)

                    return (
                      <div
                        className="serviceWorkCard"
                        key={workIndex}
                        aria-hidden="true"
                        style={{
                          opacity: cardProgress,
                          transform: `scale(${0.94 + cardProgress * 0.06})`,
                          borderColor: `rgba(255, 255, 255, ${cardProgress * (1 - boxContactProgress)})`,
                        }}
                      />
                    )
                  })}
                  </div>
                </div>
              </div>
              <div
                className="serviceMergedFrame"
                aria-hidden="true"
                style={{ opacity: boxContactProgress }}
              />
              <section
                className={`aboutTransitionStage${isMobile ? ' is-mobile' : ''}`}
                aria-labelledby="about-transition-title"
                style={{ opacity: aboutProgress }}
              >
                <div
                  className="aboutTransitionImage"
                  aria-hidden="true"
                  style={{
                    flexBasis: `${36 * aboutImageProgress}%`,
                    height: isMobile ? `${36 * aboutImageProgress}%` : undefined,
                  }}
                />
                <div className="aboutTransitionText" style={{ opacity: aboutTextProgress * (1 - contactProgress) }}>
                  <p className="aboutTransitionKicker">{t('nav.about')}</p>
                  <h3 id="about-transition-title">Melchisedek Philippe Maurice</h3>
                  <p>{t('about.bio.lead')}</p>
                  <p>{t('about.bio.body')}</p>
                </div>
              </section>
              <div
                className="serviceContactStage"
                style={{ opacity: contactProgress }}
                aria-hidden={contactProgress === 0}
              >
                <ContactPanel />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
