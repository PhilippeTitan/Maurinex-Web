import React, { useEffect, useRef, useState } from 'react'
import { PROJECTS, SERVICES, localizeServices } from '@mx/services'
import { MetallicWordmark } from '@mx/brand'
import { useT } from '@mx/i18n'
import ContactPanel from './ContactPanel.jsx'
import '@mx/brand/wordmark.css'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const smoothStep = (value) => value * value * (3 - 2 * value)
const DETAIL_FRAME_RETURN_DURATION = 600
const SERVICE_CARD_REVEAL_DURATION = 0.06
const SERVICE_CARD_REVEAL_STAGGER = 0.04
const HOME_STAGE_PROGRESS = {
  home: 0,
  services: 0.325,
  work: 0.67,
  about: 0.89,
  contact: 1,
}
const HOME_STAGE_ENTRY_PROGRESS = {
  home: 0,
  services: 0.1,
  work: 0.585,
  about: 0.805,
  contact: 0.915,
}

function scrollToHomeStage(chapter, stage, behavior = 'smooth') {
  const targetProgress = HOME_STAGE_PROGRESS[stage]
  if (targetProgress === undefined || !chapter) return
  const range = Math.max(1, chapter.offsetHeight - window.innerHeight)
  const top = window.scrollY + chapter.getBoundingClientRect().top + range * targetProgress
  window.scrollTo({ top, behavior })
}

export default function ScrollBoardHome({ initialStage }) {
  const t = useT()
  const chapterRef = useRef(null)
  const trackViewportRef = useRef(null)
  const backButtonRef = useRef(null)
  const removeDetailTimerRef = useRef(0)
  const expandDetailTimerRef = useRef(0)
  const homeNavigationTimerRef = useRef(0)
  const categoryNavigationTimerRef = useRef(0)
  const categoryNavigationFrameRef = useRef(0)
  const categoryNavigationActiveRef = useRef(false)
  const scrollProgressRef = useRef(0)
  const returnAnimationFrameRef = useRef(0)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isCategoryNavigationActive, setIsCategoryNavigationActive] = useState(false)
  const [isNavigationCurtainVisible, setIsNavigationCurtainVisible] = useState(false)
  const [navigationStage, setNavigationStage] = useState(null)
  const [viewportHeight, setViewportHeight] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(0)
  const [activeDetail, setActiveDetail] = useState(null)
  const [detailExpanded, setDetailExpanded] = useState(false)
  const [returningFromDetail, setReturningFromDetail] = useState(false)
  const [backRevealProgress, setBackRevealProgress] = useState(0)
  const localizedServices = localizeServices(SERVICES, t)
  const workCards = PROJECTS.slice(0, 3)

  useEffect(() => {
    if (!initialStage) return undefined
    const frame = window.requestAnimationFrame(() => {
      scrollToHomeStage(chapterRef.current, initialStage, 'auto')
    })
    return () => window.cancelAnimationFrame(frame)
  }, [initialStage])

  const openDetail = (kind, index, event) => {
    event.preventDefault()
    event.stopPropagation()
    if (activeDetail || !trackViewportRef.current) return
    window.clearTimeout(removeDetailTimerRef.current)
    window.clearTimeout(expandDetailTimerRef.current)
    window.cancelAnimationFrame(returnAnimationFrameRef.current)
    setReturningFromDetail(false)
    setBackRevealProgress(0)
    const viewportRect = trackViewportRef.current.getBoundingClientRect()
    const cardRect = event.currentTarget.getBoundingClientRect()
    const imageElement = event.currentTarget.querySelector('img')
    const imageRect = imageElement?.getBoundingClientRect() || cardRect
    setActiveDetail({
      kind,
      index,
      trigger: event.currentTarget,
      initialRect: {
        left: cardRect.left - viewportRect.left,
        top: cardRect.top - viewportRect.top,
        width: cardRect.width,
        height: cardRect.height,
      },
      initialImageRect: {
        left: imageRect.left - cardRect.left,
        top: imageRect.top - cardRect.top,
        width: imageRect.width,
        height: imageRect.height,
      },
    })
    setDetailExpanded(false)
    if (kind === 'work') {
      expandDetailTimerRef.current = window.setTimeout(() => setDetailExpanded(true), 360)
    } else {
      window.requestAnimationFrame(() => setDetailExpanded(true))
    }
  }

  const closeDetail = () => {
    if (!activeDetail) return
    setReturningFromDetail(true)
    setBackRevealProgress(0)
    setDetailExpanded(false)
    window.clearTimeout(removeDetailTimerRef.current)
    window.clearTimeout(expandDetailTimerRef.current)
    window.cancelAnimationFrame(returnAnimationFrameRef.current)
    const trigger = activeDetail.trigger
    const cardCount = activeDetail.kind === 'service' ? localizedServices.length : workCards.length
    const returnDuration = 900 + (cardCount - 1) * 200 + DETAIL_FRAME_RETURN_DURATION
    const animationStartedAt = performance.now()
    const animateReturn = (now) => {
      const progress = clamp((now - animationStartedAt) / returnDuration, 0, 1)
      setBackRevealProgress(progress)
      if (progress < 1) returnAnimationFrameRef.current = window.requestAnimationFrame(animateReturn)
    }
    returnAnimationFrameRef.current = window.requestAnimationFrame(animateReturn)
    removeDetailTimerRef.current = window.setTimeout(() => {
      setActiveDetail(null)
      setReturningFromDetail(false)
      setBackRevealProgress(0)
      window.requestAnimationFrame(() => trigger?.focus())
    }, returnDuration)
  }

  useEffect(() => {
    const handleHomeNavigation = (event) => {
      const stage = event.detail?.stage
      if (HOME_STAGE_PROGRESS[stage] === undefined || !chapterRef.current) return

      window.clearTimeout(homeNavigationTimerRef.current)
      window.clearTimeout(categoryNavigationTimerRef.current)
      window.cancelAnimationFrame(categoryNavigationFrameRef.current)

      const beginCategoryNavigation = () => {
        const startProgress = HOME_STAGE_ENTRY_PROGRESS[stage]
        const endProgress = HOME_STAGE_PROGRESS[stage]
        categoryNavigationActiveRef.current = true
        setIsCategoryNavigationActive(true)
        setNavigationStage(stage)
        setIsNavigationCurtainVisible(true)

        categoryNavigationTimerRef.current = window.setTimeout(() => {
          const chapter = chapterRef.current
          if (!chapter) {
            categoryNavigationActiveRef.current = false
            setIsCategoryNavigationActive(false)
            setNavigationStage(null)
            setIsNavigationCurtainVisible(false)
            return
          }

          const range = Math.max(1, chapter.offsetHeight - window.innerHeight)
          const top = window.scrollY + chapter.getBoundingClientRect().top + range * endProgress
          window.scrollTo({ top, behavior: 'auto' })
          scrollProgressRef.current = startProgress
          setScrollProgress(startProgress)
          setIsNavigationCurtainVisible(false)

          const animationStartedAt = performance.now()
          const animationDuration = stage === 'home' ? 280 : stage === 'services' ? 1400 : 900
          const animateEntry = (now) => {
            const linearProgress = clamp((now - animationStartedAt) / animationDuration, 0, 1)
            const easedProgress = smoothStep(linearProgress)
            const progress = startProgress + (endProgress - startProgress) * easedProgress
            scrollProgressRef.current = progress
            setScrollProgress(progress)

            if (linearProgress < 1) {
              categoryNavigationFrameRef.current = window.requestAnimationFrame(animateEntry)
              return
            }

            scrollProgressRef.current = endProgress
            categoryNavigationActiveRef.current = false
            setScrollProgress(endProgress)
            setIsCategoryNavigationActive(false)
            setNavigationStage(null)
          }

          categoryNavigationFrameRef.current = window.requestAnimationFrame(animateEntry)
        }, 280)
      }

      if (activeDetail) {
        const cardCount = activeDetail.kind === 'service' ? localizedServices.length : workCards.length
        closeDetail()
        const returnDuration = 900 + (cardCount - 1) * 200 + DETAIL_FRAME_RETURN_DURATION
        homeNavigationTimerRef.current = window.setTimeout(beginCategoryNavigation, returnDuration + 50)
      } else {
        beginCategoryNavigation()
      }
    }

    window.addEventListener('maurinex:home-navigate', handleHomeNavigation)
    return () => window.removeEventListener('maurinex:home-navigate', handleHomeNavigation)
  }, [activeDetail])

  useEffect(() => {
    if (!activeDetail) return undefined
    const originalBodyOverflow = document.body.style.overflow
    const originalBodyPaddingRight = document.body.style.paddingRight
    const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth)
    document.body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      const currentPaddingRight = Number.parseFloat(getComputedStyle(document.body).paddingRight) || 0
      document.body.style.paddingRight = `${currentPaddingRight + scrollbarWidth}px`
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeDetail()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = originalBodyOverflow
      document.body.style.paddingRight = originalBodyPaddingRight
      document.removeEventListener('keydown', handleKeyDown)
      window.clearTimeout(removeDetailTimerRef.current)
      window.clearTimeout(expandDetailTimerRef.current)
      window.cancelAnimationFrame(returnAnimationFrameRef.current)
    }
  }, [activeDetail])

  useEffect(() => {
    if (activeDetail && detailExpanded) backButtonRef.current?.focus()
  }, [activeDetail, detailExpanded])

  const isMobile = viewportWidth <= 700
  const detailTargetRect = isMobile
    ? { left: 0, top: 0, width: '100%', height: '36%' }
    : { left: 0, top: 0, width: '36%', height: '100%' }
  const selectedItem = activeDetail
    ? activeDetail.kind === 'service'
      ? localizedServices[activeDetail.index]
      : workCards[activeDetail.index]
    : null
  const selectedImage = selectedItem?.image || null
  const returnCardCount = activeDetail
    ? (activeDetail.kind === 'service' ? localizedServices.length : workCards.length) - 1
    : 0
  const siblingReturnDuration = 900 + returnCardCount * 200
  const returnDuration = siblingReturnDuration + DETAIL_FRAME_RETURN_DURATION
  const returnElapsed = backRevealProgress * returnDuration
  const selectedRestoreProgress = clamp((returnElapsed - 780) / 120, 0, 1)
  const selectedServiceRestoreProgress = returningFromDetail
    && activeDetail?.kind === 'service'
    && returnElapsed >= 780
    ? 1
    : 0
  const frameReturnProgress = returningFromDetail
    ? clamp((returnElapsed - siblingReturnDuration) / DETAIL_FRAME_RETURN_DURATION, 0, 1)
    : 1
  const siblingRevealProgress = clamp((returnElapsed - 900) / Math.max(1, siblingReturnDuration - 900), 0, 1)
  const getBackCardProgress = (index, selectedIndex, cardCount) => {
    const sequenceIndex = index < selectedIndex ? index : index - 1
    const remainingCards = cardCount - 1
    const revealDuration = 0.48
    const stagger = remainingCards > 1 ? (1 - revealDuration) / (remainingCards - 1) : 0
    const localProgress = clamp((siblingRevealProgress - sequenceIndex * stagger) / revealDuration, 0, 1)
    return {
      card: clamp(localProgress / 0.78, 0, 1),
      title: clamp((localProgress - 0.78) / 0.22, 0, 1),
    }
  }

  useEffect(() => {
    let animationFrame = 0

    const update = () => {
      if (categoryNavigationActiveRef.current) return
      cancelAnimationFrame(animationFrame)
      animationFrame = requestAnimationFrame(() => {
        if (categoryNavigationActiveRef.current) return
        const chapter = chapterRef.current
        if (!chapter) return

        const range = Math.max(1, chapter.offsetHeight - window.innerHeight)
        const progress = clamp(-chapter.getBoundingClientRect().top / range, 0, 1)
        scrollProgressRef.current = progress

        setScrollProgress((previous) => Math.abs(previous - progress) < 0.0002 ? previous : progress)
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

  useEffect(() => () => {
    window.clearTimeout(homeNavigationTimerRef.current)
    window.clearTimeout(categoryNavigationTimerRef.current)
    window.cancelAnimationFrame(categoryNavigationFrameRef.current)
  }, [])

  const homeFade = clamp(scrollProgress / 0.2, 0, 1)
  const boardProgress = clamp(scrollProgress / 0.12, 0, 1)
  const mergeProgress = clamp((scrollProgress - 0.365) / 0.07, 0, 1)
  const boxShrinkProgress = clamp((scrollProgress - 0.475) / 0.07, 0, 1)
  const workProgress = clamp((scrollProgress - 0.585) / 0.07, 0, 1)
  const workMergeProgress = clamp((scrollProgress - 0.695) / 0.07, 0, 1)
  const boxContactProgress = clamp((workMergeProgress - 0.85) / 0.15, 0, 1)
  const aboutProgress = clamp((scrollProgress - 0.805) / 0.07, 0, 1)
  const aboutImageProgress = clamp(aboutProgress / 0.5, 0, 1)
  const aboutTextProgress = clamp((aboutProgress - 0.3) / 0.55, 0, 1)
  const contactProgress = clamp((scrollProgress - 0.915) / 0.085, 0, 1)
  const serviceCheckpointReady = scrollProgress >= 0.323 && mergeProgress === 0
  const isServiceCardsInteractive = serviceCheckpointReady && !activeDetail && !isCategoryNavigationActive
  const isWorkCardsInteractive = workProgress === 1 && workMergeProgress === 0 && aboutProgress === 0 && !activeDetail && !isCategoryNavigationActive
  const serviceFrameScaleY = 1 - boxShrinkProgress * 0.55 + workMergeProgress * 0.05
  const workShelfHeight = 40 + workMergeProgress * 16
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
        className={`serviceScrollChapter${scrollProgress > 0.2 ? ' is-background-blurred' : ''}`}
        aria-labelledby="service-board-title"
      >
        <div className="serviceScrollSticky">
          <div
            className="blackScreenHomeHero"
            aria-labelledby="home-title"
            style={{ opacity: navigationStage === 'services' ? 0 : 1 - homeFade }}
          >
            <h1 id="home-title" aria-label="Maurinex"><MetallicWordmark /></h1>
          </div>
          <div className="serviceBoard" style={{ opacity: boardProgress }}>
            <h2 id="service-board-title" style={{ opacity: 1 - mergeProgress }}>{t('nav.services')}</h2>
            <div
              ref={trackViewportRef}
              className={`serviceCardTrackViewport${activeDetail && !returningFromDetail ? ' is-detail-open' : ''}${returningFromDetail ? ' is-detail-returning' : ''}`}
            >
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
                    borderColor: `rgba(var(--mx-card-border-rgb), ${mergeProgress * 0.76})`,
                    transform: `translate3d(0, ${(1 - frameReturnProgress) * 18}px, 0) scaleY(${serviceFrameScaleY})`,
                    transformOrigin: 'top center',
                    opacity: returningFromDetail
                      ? frameReturnProgress
                      : (1 - workMergeProgress) * (1 - aboutProgress),
                  }}
                />
                {localizedServices.map((service, cardIndex) => {
                  const fadeStart = 0.09 + cardIndex * SERVICE_CARD_REVEAL_STAGGER
                  const fadeProgress = clamp((scrollProgress - fadeStart) / SERVICE_CARD_REVEAL_DURATION, 0, 1)
                  const isReturningService = returningFromDetail && activeDetail?.kind === 'service'
                  const isSelectedReturningService = isReturningService && cardIndex === activeDetail.index
                  const siblingReturn = isReturningService && !isSelectedReturningService
                    ? getBackCardProgress(cardIndex, activeDetail.index, localizedServices.length)
                    : { card: fadeProgress, title: fadeProgress }
                  const cardReturnProgress = isSelectedReturningService
                    ? 1
                    : isReturningService ? siblingReturn.card : smoothStep(fadeProgress)
                  const cardOpacity = isSelectedReturningService ? selectedServiceRestoreProgress : cardReturnProgress
                  const titleOpacity = isReturningService
                    ? isSelectedReturningService ? selectedRestoreProgress : siblingReturn.title
                    : smoothStep(clamp((scrollProgress - fadeStart - SERVICE_CARD_REVEAL_DURATION) / 0.012, 0, 1))
                  const riseY = isSelectedReturningService ? 0 : (1 - cardReturnProgress) * viewportHeight * 0.45

                  return (
                    <button
                      type="button"
                      className={`serviceCardSlot${activeDetail?.kind === 'service' && activeDetail.index === cardIndex ? ' is-selected-detail' : ''}`}
                      key={cardIndex}
                      aria-label={service.title}
                      aria-expanded={activeDetail?.kind === 'service' && activeDetail.index === cardIndex}
                      aria-controls={activeDetail ? 'service-card-detail' : undefined}
                      disabled={fadeProgress < 1 || !isServiceCardsInteractive}
                      onClick={(event) => openDetail('service', cardIndex, event)}
                      style={{
                        opacity: cardOpacity,
                        transform: `translate3d(0, ${riseY}px, 0)`,
                        pointerEvents: fadeProgress === 1 && isServiceCardsInteractive ? 'auto' : 'none',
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
                          borderColor: `rgba(var(--mx-card-border-rgb), ${1 - mergeProgress})`,
                          opacity: (1 - mergeProgress) * (1 - boxShrinkProgress) * (1 - aboutProgress),
                        }}
                      >
                        <span className="servicePlaceholderMedia">
                          <img src={service.image} alt="" />
                        </span>
                        <span className="servicePlaceholderBody">
                          <span className="servicePlaceholderTitle" style={{ opacity: titleOpacity * (1 - mergeProgress) }}>{service.title}</span>
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
              <div
                className={`serviceWorkShelf${isWorkCardsInteractive ? ' is-interactive' : ''}`}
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
                  {workCards.map((project, workIndex) => {
                    const workRevealDuration = 0.56
                    const scrollCardProgress = clamp((workProgress - workIndex * 0.18) / workRevealDuration, 0, 1)
                    const isReturningWork = returningFromDetail && activeDetail?.kind === 'work'
                    const isSelectedReturningWork = isReturningWork && workIndex === activeDetail.index
                    const siblingReturnProgress = isReturningWork
                      ? getBackCardProgress(workIndex, activeDetail.index, workCards.length)
                      : {
                          card: scrollCardProgress,
                          title: clamp((workProgress - workIndex * 0.18 - workRevealDuration) / 0.08, 0, 1),
                        }
                    const cardProgress = isSelectedReturningWork ? 1 : siblingReturnProgress.card
                    const cardOpacity = isSelectedReturningWork
                      ? selectedRestoreProgress
                      : siblingReturnProgress.card * (1 - workMergeProgress)
                    const workTitleOpacity = isSelectedReturningWork
                      ? selectedRestoreProgress
                      : siblingReturnProgress.title * (1 - workMergeProgress)
                    const workRise = isSelectedReturningWork
                      ? 0
                      : isReturningWork
                      ? (1 - siblingReturnProgress.card) * viewportHeight * 0.18
                      : (1 - scrollCardProgress) * viewportHeight * 0.18

                    return (
                      <button
                        type="button"
                        className={`serviceWorkCard${activeDetail?.kind === 'work' && activeDetail.index === workIndex ? ' is-selected-detail' : ''}`}
                        key={workIndex}
                        aria-label={project.name}
                        aria-expanded={activeDetail?.kind === 'work' && activeDetail.index === workIndex}
                        aria-controls={activeDetail ? 'service-card-detail' : undefined}
                        disabled={cardProgress < 1 || workMergeProgress > 0 || aboutProgress > 0 || Boolean(activeDetail)}
                        onClick={(event) => openDetail('work', workIndex, event)}
                        style={{
                          opacity: cardOpacity,
                          transform: `translate3d(0, ${workRise}px, 0) scale(${0.94 + cardProgress * 0.06})`,
                          borderColor: `rgba(var(--mx-card-border-rgb), ${cardProgress * (1 - boxContactProgress)})`,
                        }}
                      >
                        {project.image && <img className="serviceWorkImage" src={project.image} alt="" />}
                        <span className="serviceWorkLabel" style={{ opacity: workTitleOpacity }}>{project.name}</span>
                      </button>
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
                className={`serviceContactStage${contactProgress === 1 ? ' is-interactive' : ''}`}
                style={{ opacity: contactProgress }}
                aria-hidden={contactProgress < 1}
                inert={contactProgress < 1}
              >
                <ContactPanel />
              </div>
              {activeDetail && selectedItem && (
                <div
                  className={`serviceDetailTransition${detailExpanded ? ' is-expanded' : ''}`}
                  id="service-card-detail"
                  aria-labelledby="service-detail-title"
                >
                  <div
                    className="serviceDetailImageFrame"
                    style={{
                      ...(detailExpanded ? detailTargetRect : activeDetail.initialRect),
                      opacity: returningFromDetail
                        ? 1 - (activeDetail.kind === 'service' ? selectedServiceRestoreProgress : selectedRestoreProgress)
                        : 1,
                    }}
                  >
                    {selectedImage && (
                      <img
                        className="serviceDetailImageContent"
                        src={selectedImage}
                        alt={selectedItem.title || selectedItem.name}
                        style={detailExpanded
                          ? { left: 0, top: 0, width: '100%', height: '100%' }
                          : activeDetail.initialImageRect}
                      />
                    )}
                  </div>
                  <section className="serviceDetailInfo" aria-label={activeDetail.kind === 'service' ? t('nav.services') : t('nav.work')}>
                    <button
                      ref={backButtonRef}
                      type="button"
                      className="serviceDetailBack"
                      onClick={closeDetail}
                      tabIndex={detailExpanded ? 0 : -1}
                    >
                      <span aria-hidden="true">←</span> {t('ui.back')}
                    </button>
                    <div className="serviceDetailCopy">
                      <p className="serviceDetailKicker">{activeDetail.kind === 'service' ? t('nav.services') : selectedItem.type}</p>
                      <h2 id="service-detail-title">{selectedItem.title || selectedItem.name}</h2>
                      {activeDetail.kind === 'service' ? (
                        <>
                          <p className="serviceDetailLead">{selectedItem.tagline}</p>
                          <div className="serviceDetailTiers">
                            {selectedItem.tiers.map((tier) => (
                              <article className="serviceDetailTier" key={tier.nameKey}>
                                <div className="serviceDetailTierHead">
                                  <h3>{tier.name}</h3>
                                  <span>{tier.price}</span>
                                </div>
                                <p>{tier.desc}</p>
                              </article>
                            ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <p className="serviceDetailLead">{selectedItem.desc}</p>
                          <p className="serviceDetailMeta">{selectedItem.year} · {selectedItem.type}</p>
                          <ul className="serviceDetailStack">
                            {selectedItem.stack.map((item) => <li key={item}>{item}</li>)}
                          </ul>
                          {selectedItem.url && (
                            <a className="serviceDetailLink" href={selectedItem.url} target="_blank" rel="noopener noreferrer">
                              Visit project <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </>
                      )}
                    </div>
                  </section>
                  <div className="serviceDetailOuterBorder" aria-hidden="true" />
                </div>
              )}
            </div>
          </div>
          <div
            className={`navTransitionCurtain${isNavigationCurtainVisible ? ' is-visible' : ''}`}
            aria-hidden="true"
          />
        </div>
      </section>
    </main>
  )
}
