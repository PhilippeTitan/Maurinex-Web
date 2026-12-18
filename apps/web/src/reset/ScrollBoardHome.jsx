import React, { useEffect, useRef, useState } from 'react'
import { PROJECTS, SERVICES, localizeServices } from '@mx/services'
import { useT } from '@mx/i18n'
import ContactPanel from './ContactPanel.jsx'
import { WORK_STAGE_HIDDEN } from './homeStageConfig.js'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const smoothStep = (value) => value * value * (3 - 2 * value)
const DETAIL_FRAME_RETURN_DURATION = 600
const SERVICE_CARD_REVEAL_DURATION = 0.06
const SERVICE_CARD_REVEAL_STAGGER = 0.04
const PROJECT_STACK_TRANSLATIONS = {
  maurair: {
    'Folder Watcher': 'work.project.maurair.stack.folderWatcher',
    'Tray UI': 'work.project.maurair.stack.trayUi',
  },
  maurtransfer: {
    'Conversion API': 'work.project.maurtransfer.stack.conversionApi',
    'Presigned URLs': 'work.project.maurtransfer.stack.presignedUrls',
  },
  mccee: {
    '12 Program Modules': 'work.project.mccee.stack.programModules',
    'Custom CMS': 'work.project.mccee.stack.customCms',
    Multilingual: 'work.project.mccee.stack.multilingual',
  },
}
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
  about: WORK_STAGE_HIDDEN ? 0.545 : 0.805,
  contact: 0.915,
}

function scrollToHomeStage(chapter, stage, behavior = 'smooth') {
  const targetProgress = HOME_STAGE_PROGRESS[stage]
  if (targetProgress === undefined || !chapter) return
  const range = Math.max(1, chapter.offsetHeight - window.innerHeight)
  const top = window.scrollY + chapter.getBoundingClientRect().top + range * targetProgress
  window.scrollTo({ top, behavior })
}

function getHomeStageAtProgress(progress) {
  if (progress < 0.18) return 'home'
  if (progress < (WORK_STAGE_HIDDEN ? 0.545 : 0.56)) return 'services'
  if (WORK_STAGE_HIDDEN) return progress < 0.91 ? 'about' : 'contact'
  if (progress < 0.79) return 'work'
  if (progress < 0.91) return 'about'
  return 'contact'
}

export default function ScrollBoardHome({ initialStage }) {
  const t = useT()
  const chapterRef = useRef(null)
  const trackViewportRef = useRef(null)
  const aboutContentRef = useRef(null)
  const aboutGridRef = useRef(null)
  const aboutSectionBackRef = useRef(null)
  const aboutSectionTriggerRef = useRef(null)
  const aboutSectionReturnTimerRef = useRef(0)
  const backButtonRef = useRef(null)
  const removeDetailTimerRef = useRef(0)
  const expandDetailTimerRef = useRef(0)
  const homeNavigationTimerRef = useRef(0)
  const categoryNavigationTimerRef = useRef(0)
  const categoryNavigationFrameRef = useRef(0)
  const categoryNavigationActiveRef = useRef(false)
  const scrollProgressRef = useRef(0)
  const lastAnnouncedStageRef = useRef(null)
  const returnAnimationFrameRef = useRef(0)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isCategoryNavigationActive, setIsCategoryNavigationActive] = useState(false)
  const [isNavigationCurtainVisible, setIsNavigationCurtainVisible] = useState(false)
  const [navigationStage, setNavigationStage] = useState(null)
  const [viewportHeight, setViewportHeight] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(0)
  const [activeDetail, setActiveDetail] = useState(null)
  const [activeAboutSection, setActiveAboutSection] = useState(null)
  const [aboutSectionOrigin, setAboutSectionOrigin] = useState(null)
  const [aboutSectionExpanded, setAboutSectionExpanded] = useState(false)
  const [detailExpanded, setDetailExpanded] = useState(false)
  const [returningFromDetail, setReturningFromDetail] = useState(false)
  const [backRevealProgress, setBackRevealProgress] = useState(0)
  const localizedServices = localizeServices(SERVICES, t)
  const workCards = PROJECTS.slice(0, 3)
  const aboutSections = [
    { id: 'company', titleKey: 'about.company.title' },
    { id: 'philosophy', titleKey: 'about.philosophy.title' },
    { id: 'history', titleKey: 'about.history.title' },
    { id: 'approach', titleKey: 'about.approach.title' },
    { id: 'founder', titleKey: 'about.founder.title' },
  ].map(({ id, titleKey }) => ({ id, title: t(titleKey), teaser: t(`about.overview.${id}`) }))
  const aboutDetailContent = {
    company: (
      <>
        <p>{t('about.company.body')}</p>
        <p className="aboutStoryCapabilities">{t('about.company.capabilities')}</p>
      </>
    ),
    philosophy: (
      <>
        <p>{t('about.philosophy.body')}</p>
        <p className="aboutStoryExamples">{t('about.philosophy.examples')}</p>
        <p className="aboutStoryPrinciple">{t('about.philosophy.principle')}</p>
      </>
    ),
    history: (
      <div className="aboutTimeline">
        {['foundation', 'commercial', 'company'].map((stage) => (
          <article className="aboutTimelineStage" key={stage}>
            <h3>{t(`about.history.${stage}.title`)}</h3>
            <p>{t(`about.history.${stage}.body`)}</p>
          </article>
        ))}
      </div>
    ),
    approach: (
      <>
        <div className="aboutApproachGrid">
          {['understand', 'guide', 'execute', 'empower'].map((step, index) => (
            <article className="aboutApproachStep" key={step}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3>{t(`about.approach.${step}.title`)}</h3>
              <p>{t(`about.approach.${step}.body`)}</p>
            </article>
          ))}
        </div>
        <p className="aboutStoryPrinciple">{t('about.approach.principle')}</p>
      </>
    ),
    founder: (
      <>
        <h3 className="aboutFounderName">{t('about.founder.name')}</h3>
        <p>{t('about.founder.body')}</p>
        <div className="aboutInitiatives">
          <h4>{t('about.founder.initiatives')}</h4>
          <p>{t('about.founder.initiatives.body')}</p>
        </div>
      </>
    ),
  }
  const workIntroText = t('work.introTitle').toLocaleUpperCase()
  const workIntroCharacterCount = Array.from(workIntroText).length
  const workIntroWords = workIntroText.split(/\s+/)
  const workIntroEmphasis = workIntroWords.pop()
  const workIntroPrefix = workIntroWords.join(' ')
  const announceActiveStage = (progress) => {
    const stage = getHomeStageAtProgress(progress)
    if (lastAnnouncedStageRef.current === stage) return
    lastAnnouncedStageRef.current = stage
    window.dispatchEvent(new CustomEvent('maurinex:home-stage-change', { detail: { stage } }))
  }

  const openAboutSection = (sectionId, event) => {
    window.clearTimeout(aboutSectionReturnTimerRef.current)
    const card = event.currentTarget.closest('.aboutSectionCard')
    const gridRect = aboutGridRef.current?.getBoundingClientRect()
    const cardRect = card?.getBoundingClientRect()
    if (!gridRect || !cardRect) return
    aboutSectionTriggerRef.current = event.currentTarget
    setAboutSectionOrigin({
      left: cardRect.left - gridRect.left,
      top: cardRect.top - gridRect.top,
      width: cardRect.width,
      height: cardRect.height,
    })
    setAboutSectionExpanded(false)
    if (aboutContentRef.current) aboutContentRef.current.scrollTop = 0
    setActiveAboutSection(sectionId)
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      const grid = aboutGridRef.current
      if (grid && card?.isConnected) {
        const gridRect = grid.getBoundingClientRect()
        card.style.left = '0px'
        card.style.top = '0px'
        card.style.width = `${gridRect.width}px`
        card.style.height = `${gridRect.height}px`
        card.classList.add('is-expanded')
      }
      setAboutSectionExpanded(true)
    }))
  }

  const closeAboutSection = () => {
    if (aboutContentRef.current) aboutContentRef.current.scrollTop = 0
    setAboutSectionExpanded(false)
    const selectedCard = aboutSectionBackRef.current?.closest('.aboutSectionCard')
    if (selectedCard && aboutSectionOrigin) {
      selectedCard.classList.remove('is-expanded')
      selectedCard.style.left = `${aboutSectionOrigin.left}px`
      selectedCard.style.top = `${aboutSectionOrigin.top}px`
      selectedCard.style.width = `${aboutSectionOrigin.width}px`
      selectedCard.style.height = `${aboutSectionOrigin.height}px`
    }
    window.clearTimeout(aboutSectionReturnTimerRef.current)
    aboutSectionReturnTimerRef.current = window.setTimeout(() => {
      setActiveAboutSection(null)
      setAboutSectionOrigin(null)
    }, 520)
  }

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
      const requestedStage = event.detail?.stage
      const stage = WORK_STAGE_HIDDEN && requestedStage === 'work' ? 'about' : requestedStage
      if (HOME_STAGE_PROGRESS[stage] === undefined || !chapterRef.current) return

      if (stage !== 'about') {
        setActiveAboutSection(null)
        if (aboutContentRef.current) aboutContentRef.current.scrollTop = 0
      }

      window.clearTimeout(homeNavigationTimerRef.current)
      window.clearTimeout(categoryNavigationTimerRef.current)
      window.cancelAnimationFrame(categoryNavigationFrameRef.current)

      const isSharedAboutContactNavigation =
        scrollProgressRef.current >= HOME_STAGE_ENTRY_PROGRESS.about &&
        (stage === 'about' || stage === 'contact')

      if (isSharedAboutContactNavigation) {
        categoryNavigationActiveRef.current = false
        setIsCategoryNavigationActive(false)
        setNavigationStage(null)
        setIsNavigationCurtainVisible(false)
        scrollToHomeStage(chapterRef.current, stage, 'smooth')
        return
      }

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
          announceActiveStage(startProgress)
          setIsNavigationCurtainVisible(false)

          const animationStartedAt = performance.now()
          const animationDuration = stage === 'home' ? 280 : stage === 'services' ? 1400 : 900
          const animateEntry = (now) => {
            const linearProgress = clamp((now - animationStartedAt) / animationDuration, 0, 1)
            const easedProgress = smoothStep(linearProgress)
            const progress = startProgress + (endProgress - startProgress) * easedProgress
            scrollProgressRef.current = progress
            setScrollProgress(progress)
            announceActiveStage(progress)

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

  useEffect(() => {
    if (!activeAboutSection) {
      if (isAboutInteractive) aboutSectionTriggerRef.current?.focus()
      return undefined
    }
    aboutSectionBackRef.current?.focus({ preventScroll: true })
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeAboutSection()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [activeAboutSection])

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
        announceActiveStage(progress)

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
  const workProgress = WORK_STAGE_HIDDEN ? 0 : clamp((scrollProgress - 0.585) / 0.07, 0, 1)
  const workBackgroundProgress = smoothStep(clamp(workProgress / 0.24, 0, 1))
  const workIntroProgress = smoothStep(clamp((workProgress - 0.2) / 0.3, 0, 1))
  const workCardsProgress = smoothStep(clamp((workProgress - 0.48) / 0.52, 0, 1))
  const workMergeProgress = WORK_STAGE_HIDDEN ? 0 : clamp((scrollProgress - 0.695) / 0.07, 0, 1)
  const boxContactProgress = clamp((workMergeProgress - 0.85) / 0.15, 0, 1)
  const aboutProgress = clamp((scrollProgress - (WORK_STAGE_HIDDEN ? 0.545 : 0.805)) / 0.07, 0, 1)
  const aboutImageProgress = clamp(aboutProgress / 0.5, 0, 1)
  const aboutTextProgress = clamp((aboutProgress - 0.3) / 0.55, 0, 1)
  const contactProgress = clamp((scrollProgress - 0.915) / 0.085, 0, 1)
  const isAboutInteractive = aboutProgress >= 0.98 && contactProgress === 0 && !isCategoryNavigationActive
  const isContactInteractive = contactProgress >= 0.98 && !isCategoryNavigationActive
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
  const workIntroPadding = isMobile ? 8 : clamp(viewportWidth * 0.04, 16, 52)
  const workIntroAvailableWidth = Math.max(0, trackWidth - workIntroPadding * 2)
  const workIntroBaseFontSize = isMobile
    ? clamp(viewportWidth * 0.05, 18, 30)
    : clamp(viewportWidth * 0.06, 34, 68)
  const workIntroFontSize = Math.min(
    workIntroBaseFontSize,
    workIntroAvailableWidth / (workIntroCharacterCount * (isMobile ? 0.7 : 0.82)),
  )

  return (
    <main id="main" className="blackScreenHomeMain" tabIndex={-1}>
      <section
        ref={chapterRef}
        className={`serviceScrollChapter${scrollProgress > 0.2 ? ' is-background-blurred' : ''}`}
        aria-label={t('nav.services')}
      >
        <div className="serviceScrollSticky">
          <div
            className="blackScreenHomeHero"
            aria-labelledby="home-title"
            style={{ opacity: navigationStage === 'services' ? 0 : 1 - homeFade }}
          >
            <div className="homeHeroLockup">
              <h1 id="home-title"><span>M</span><span className="heroAccent">Λ</span><span>U</span><span>R</span><span className="heroAccent">I</span><span>N</span><span>E</span><span>X</span></h1>
              <p>{t('hero.tagline.word1')} . {t('hero.tagline.word2')} . {t('hero.tagline.word3')}</p>
            </div>
          </div>
          <div className="serviceBoard" style={{ opacity: boardProgress }}>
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
                  aria-hidden={WORK_STAGE_HIDDEN || workProgress === 0 || aboutProgress > 0}
                  style={{
                    inset: 0,
                    background: 'transparent',
                    borderColor: `rgba(var(--mx-card-border-rgb), ${mergeProgress * 0.76})`,
                    transform: `translate3d(0, ${(1 - frameReturnProgress) * 18}px, 0) scaleY(${serviceFrameScaleY})`,
                    transformOrigin: 'top center',
                    opacity: WORK_STAGE_HIDDEN ? 0 : returningFromDetail
                      ? frameReturnProgress
                      : (1 - workMergeProgress) * (1 - aboutProgress),
                  }}
                >
                  <span
                    className="serviceWorkFrameSurface"
                    aria-hidden="true"
                    style={{ opacity: workBackgroundProgress * (1 - workMergeProgress) * (1 - aboutProgress) }}
                  />
                  <span
                    className="serviceWorkIntroTitle"
                    style={{
                      opacity: workIntroProgress * (1 - workMergeProgress) * (1 - aboutProgress),
                      transform: `scaleY(${1 / serviceFrameScaleY})`,
                      fontSize: `${workIntroFontSize}px`,
                    }}
                  >
                    <span className="serviceWorkIntroLetters">
                      <span>{workIntroPrefix}</span>{' '}
                      <span className="serviceWorkIntroEmphasis">{workIntroEmphasis}</span>
                    </span>
                  </span>
                </div>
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
                aria-label={t('nav.work')}
                aria-hidden={WORK_STAGE_HIDDEN}
                inert={WORK_STAGE_HIDDEN ? '' : undefined}
                style={{
                  opacity: workProgress * (1 - aboutProgress),
                  height: `${workShelfHeight}%`,
                  width: `${workShelfWidth}px`,
                }}
              >
                <div className="serviceWorkShelfBoard">
                  <div
                    className="serviceWorkShelfCards"
                    style={{ gap: `${(isMobile ? 12 : 24) * (1 - workMergeProgress)}px` }}
                  >
                  {workCards.map((project, workIndex) => {
                    const workRevealDuration = 0.56
                    const scrollCardProgress = clamp((workCardsProgress - workIndex * 0.18) / workRevealDuration, 0, 1)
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
                className={`aboutTransitionStage${isMobile ? ' is-mobile' : ''}${isAboutInteractive ? ' is-interactive' : ''}`}
                aria-label={t('nav.about')}
                aria-hidden={!isAboutInteractive}
                inert={!isAboutInteractive ? '' : undefined}
                style={{ opacity: aboutProgress * (1 - contactProgress) }}
              >
                <aside
                  className="aboutTransitionIdentity"
                  style={{
                    flexBasis: `${36 * aboutImageProgress}%`,
                    height: isMobile ? `${36 * aboutImageProgress}%` : undefined,
                  }}
                >
                  <span className="aboutIdentityLabel">MAURINEX · {t('about.identity.label')}</span>
                  <strong>{t('about.identity.promise')}</strong>
                  <span className="aboutIdentityRule" aria-hidden="true" />
                  <span className="aboutIdentityDescriptor">{t('about.identity.descriptor')}</span>
                </aside>
                <div
                  ref={aboutContentRef}
                  className={`aboutTransitionText${activeAboutSection ? ' has-active-section' : ''}`}
                  style={{ opacity: aboutTextProgress * (1 - contactProgress) }}
                >
                  <div ref={aboutGridRef} className={`aboutSectionGrid${activeAboutSection ? ' has-active-card' : ''}`}>
                    <h2 className="aboutOverviewHeading">{t('about.overview.kicker')}</h2>
                    {aboutSections.map((section, index) => (
                      <article
                        className={`aboutSectionCard aboutSectionCard--${section.id}${activeAboutSection === section.id ? ' is-selected' : ''}${activeAboutSection && activeAboutSection !== section.id ? ' is-dismissed' : ''}${activeAboutSection === section.id && aboutSectionExpanded ? ' is-expanded' : ''}`}
                        key={section.id}
                        aria-hidden={Boolean(activeAboutSection && activeAboutSection !== section.id)}
                        style={activeAboutSection === section.id && aboutSectionOrigin ? {
                          '--about-card-left': `${aboutSectionOrigin.left}px`,
                          '--about-card-top': `${aboutSectionOrigin.top}px`,
                          '--about-card-width': `${aboutSectionOrigin.width}px`,
                          '--about-card-height': `${aboutSectionOrigin.height}px`,
                          left: aboutSectionExpanded ? 0 : `${aboutSectionOrigin.left}px`,
                          top: aboutSectionExpanded ? 0 : `${aboutSectionOrigin.top}px`,
                          width: aboutSectionExpanded ? '100%' : `${aboutSectionOrigin.width}px`,
                          height: aboutSectionExpanded ? '100%' : `${aboutSectionOrigin.height}px`,
                        } : undefined}
                      >
                        <button
                          type="button"
                          className="aboutSectionCardOpen"
                          aria-expanded={activeAboutSection === section.id}
                          aria-hidden={activeAboutSection === section.id}
                          inert={activeAboutSection === section.id ? '' : undefined}
                          onClick={(event) => openAboutSection(section.id, event)}
                        >
                          <span className="aboutSectionCardIndex">{String(index + 1).padStart(2, '0')}</span>
                          <span className="aboutSectionCardCopy">
                            <strong>{section.title}</strong>
                            <span>{section.teaser}</span>
                          </span>
                          <span className="aboutSectionCardArrow" aria-hidden="true">↗</span>
                        </button>
                        {activeAboutSection === section.id && (
                          <section className="aboutSectionDetail" aria-labelledby="about-section-detail-title">
                            <button ref={aboutSectionBackRef} type="button" className="aboutSectionDetailBack" onClick={closeAboutSection}>
                              <span aria-hidden="true">←</span> {t('about.overview.back')}
                            </button>
                            <div className="aboutSectionDetailHeading">
                              <span className="aboutStoryIndex">{String(index + 1).padStart(2, '0')} / 05</span>
                              <h2 id="about-section-detail-title">{section.title}</h2>
                            </div>
                            <div className="aboutSectionDetailContent">{aboutDetailContent[activeAboutSection]}</div>
                          </section>
                        )}
                      </article>
                    ))}
                    {activeAboutSection && <div className={`aboutSectionCardPlaceholder aboutSectionCardPlaceholder--${activeAboutSection}`} aria-hidden="true" />}
                  </div>
                </div>
              </section>
              <div
                className={`serviceContactStage${isContactInteractive ? ' is-interactive' : ''}`}
                style={{ opacity: contactProgress }}
                aria-hidden={!isContactInteractive}
                inert={!isContactInteractive ? '' : undefined}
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
                      {activeDetail.kind !== 'service' && selectedItem.type && (
                        <p className="serviceDetailKicker">{t(`work.project.${selectedItem.id}.type`)}</p>
                      )}
                      {activeDetail.kind === 'service' ? (
                        <>
                          <div className="serviceDetailTitleRow">
                            <h2 id="service-detail-title">{selectedItem.title || selectedItem.name}</h2>
                            <button
                              className="serviceDetailRequestLink"
                              type="button"
                              onClick={() => {
                                window.dispatchEvent(new CustomEvent('maurinex:contact-service-request', {
                                  detail: { serviceId: selectedItem.id },
                                }))
                                window.dispatchEvent(new CustomEvent('maurinex:home-navigate', {
                                  detail: { stage: 'contact' },
                                }))
                              }}
                            >
                              {t('contact.request.chooseThis')} <span aria-hidden="true">↗</span>
                            </button>
                          </div>
                          <p className="serviceDetailLead">{selectedItem.tagline}</p>
                          <div className="serviceDetailTiers">
                            {selectedItem.tiers.map((tier) => (
                              <article className="serviceDetailTier" key={tier.nameKey}>
                                <div className="serviceDetailTierHead"><h3>{tier.name}</h3></div>
                                {tier.inheritLabel && <p className="serviceDetailTierInherit">{tier.inheritLabel}</p>}
                                <p>{tier.desc}</p>
                                <ul className="serviceDetailFeatures">
                                  {tier.features.map((feature, featureIndex) => <li key={`${tier.nameKey}-${featureIndex}`}>{feature}</li>)}
                                </ul>
                              </article>
                            ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <h2 id="service-detail-title">{selectedItem.title || selectedItem.name}</h2>
                          {selectedItem.desc && <p className="serviceDetailLead">{t(`work.project.${selectedItem.id}.desc`)}</p>}
                          {(selectedItem.year || selectedItem.type) && (
                            <p className="serviceDetailMeta">{[selectedItem.year, selectedItem.type && t(`work.project.${selectedItem.id}.type`)].filter(Boolean).join(' · ')}</p>
                          )}
                          <ul className="serviceDetailStack">
                            {selectedItem.stack.map((item) => {
                              const translationKey = PROJECT_STACK_TRANSLATIONS[selectedItem.id]?.[item]
                              return <li key={item}>{translationKey ? t(translationKey) : item}</li>
                            })}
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
