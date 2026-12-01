// ======== 1. LÓGICA DO HEADER (Menu Mobile) ========
const menuButton = document.getElementById("mobile-menu-btn")
const mobileMenu = document.querySelector(".mobile-menu")

function closeMenu() {
  mobileMenu.classList.remove("active")
  menuButton.setAttribute("aria-expanded", false)
  menuButton.innerHTML = "☰"
  menuButton.setAttribute("aria-label", "Abrir menu de navegação")
}

function openMenu() {
  mobileMenu.classList.add("active")
  menuButton.setAttribute("aria-expanded", true)
  menuButton.innerHTML = "&times;" // Ícone "X"
  menuButton.setAttribute("aria-label", "Fechar menu de navegação")
}

menuButton.addEventListener("click", () => {
  const isExpanded = mobileMenu.classList.contains("active")
  if (isExpanded) {
    closeMenu()
  } else {
    openMenu()
  }
})

document.querySelectorAll(".mobile-menu a").forEach((link) => {
  link.addEventListener("click", () => {
    if (mobileMenu.classList.contains("active")) {
      closeMenu()
    }
  })
})

// ======== 2. LÓGICA DO HEADER (Efeito de Scroll) ========
const header = document.querySelector(".header")
window.addEventListener("scroll", () => {
  if (window.scrollY > 10) {
    header.classList.add("scrolled")
  } else {
    header.classList.remove("scrolled")
  }
})

// ======== 3. LÓGICA DO PORTFÓLIO (Carrossel) ========
const carousel = document.getElementById("portfolio-carousel")
const prevBtn = document.getElementById("prev-btn")
const nextBtn = document.getElementById("next-btn")
const dotsContainer = document.getElementById("carousel-dots")
const carouselCards = document.querySelectorAll(".portfolio-card")
const cardCount = carouselCards.length

// Verificação de segurança
if (!carousel || !prevBtn || !nextBtn) {
  console.error('Elementos essenciais do carrossel não encontrados')
}

let cardWidth = 0
let cardGap = 0
let isDragging = false
let startX
let startScrollLeft
let resizeTimer

function scrollToPage(pageIndex) {
  const visibleWidth = carousel.clientWidth || 1
  carousel.scrollTo({
    left: pageIndex * visibleWidth,
    behavior: "smooth",
  })
}

function getPageCount() {
  const mobileBreakpoint = 768
  let pageCount = 0

  if (window.innerWidth <= mobileBreakpoint) {
    // LÓGICA MÓVEL: 1 dot por card
    pageCount = cardCount
  } else {
    // LÓGICA DESKTOP: 1 dot por "página"
    const totalScrollWidth = carousel.scrollWidth
    const visibleWidth = carousel.clientWidth
    if (visibleWidth > 0) {
      pageCount = Math.ceil(totalScrollWidth / visibleWidth)
    } else {
      pageCount = 1
    }
  }
  return pageCount
}

function createDots() {
  if (!dotsContainer || cardCount === 0) return
  dotsContainer.innerHTML = ""

  const mobileBreakpoint = 768
  const pageCount = getPageCount()

  if (pageCount <= 1) return

  for (let i = 0; i < pageCount; i++) {
    const dot = document.createElement("button")
    dot.classList.add("carousel-dot")

    if (window.innerWidth <= mobileBreakpoint) {
      // Mobile: scroll to card
      dot.setAttribute("aria-label", `Ir para o projeto ${i + 1}`)
      dot.addEventListener("click", () => scrollToCard(i))
    } else {
      // Desktop: scroll to page
      dot.setAttribute("aria-label", `Ir para a página ${i + 1}`)
      dot.addEventListener("click", () => scrollToPage(i))
    }
    dotsContainer.appendChild(dot)
  }
}

function scrollToCard(cardIndex) {
  if (!carouselCards[cardIndex]) return
  getCardDimensions()
  const scrollPosition = (cardWidth + cardGap) * cardIndex
  carousel.scrollTo({
    left: scrollPosition,
    behavior: "smooth",
  })
}

function getCardDimensions() {
  if (cardWidth === 0 && carouselCards[0]) {
    cardWidth = carouselCards[0].offsetWidth
    cardGap = parseInt(window.getComputedStyle(carousel).gap) || 32
  }
  if (cardWidth === 0) return 382
  return cardWidth + cardGap
}

function updateCarouselState() {
  const scrollStep = getCardDimensions()
  if (scrollStep === 0) return

  const tolerance = 10
  const currentScroll = carousel.scrollLeft
  const maxScrollLeft = carousel.scrollWidth - carousel.clientWidth

  prevBtn.disabled = currentScroll < tolerance
  nextBtn.disabled = currentScroll >= maxScrollLeft - tolerance

  if (!dotsContainer) return

  let activeDotIndex = 0
  const mobileBreakpoint = 768
  const pageCount = getPageCount()

  if (window.innerWidth <= mobileBreakpoint) {
    // LÓGICA MÓVEL: Baseado no índice do card
    activeDotIndex = Math.round(currentScroll / scrollStep)
  } else {
    // LÓGICA DESKTOP: Baseado no índice da página
    const visibleWidth = carousel.clientWidth || 1

    if (currentScroll >= maxScrollLeft - tolerance) {
      activeDotIndex = pageCount - 1
    } else {
      activeDotIndex = Math.round(currentScroll / visibleWidth)
    }
  }

  const dots = dotsContainer.querySelectorAll(".carousel-dot")
  dots.forEach((dot, index) => {
    if (index === activeDotIndex) {
      dot.classList.add("active")
    } else {
      dot.classList.remove("active")
    }
  })
}

nextBtn.addEventListener("click", () => {
  const mobileBreakpoint = 768
  let scrollAmount = 0

  if (window.innerWidth <= mobileBreakpoint) {
    scrollAmount = getCardDimensions()
  } else {
    scrollAmount = carousel.clientWidth
  }

  carousel.scrollBy({ left: scrollAmount, behavior: "smooth" })
})

prevBtn.addEventListener("click", () => {
  const mobileBreakpoint = 768
  let scrollAmount = 0

  if (window.innerWidth <= mobileBreakpoint) {
    scrollAmount = getCardDimensions()
  } else {
    scrollAmount = carousel.clientWidth
  }

  carousel.scrollBy({ left: -scrollAmount, behavior: "smooth" })
})

carousel.addEventListener("mousedown", (e) => {
  isDragging = true
  carousel.classList.add("active-dragging")
  startX = e.pageX - carousel.offsetLeft
  startScrollLeft = carousel.scrollLeft
})

carousel.addEventListener("mouseleave", () => {
  if (!isDragging) return
  isDragging = false
  carousel.classList.remove("active-dragging")
})

carousel.addEventListener("mouseup", () => {
  if (!isDragging) return
  isDragging = false
  carousel.classList.remove("active-dragging")
  updateCarouselState()
})

carousel.addEventListener("mousemove", (e) => {
  if (!isDragging) return
  e.preventDefault()
  const x = e.pageX - carousel.offsetLeft
  const walk = (x - startX) * 2
  carousel.scrollLeft = startScrollLeft - walk
})

carousel.addEventListener("scrollend", updateCarouselState)

window.addEventListener("load", () => {
  if (cardCount > 0) {
    createDots()
  }
  updateCarouselState()
})

window.addEventListener("resize", () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => {
    cardWidth = 0
    getCardDimensions()
    createDots()
    updateCarouselState()
  }, 250)
})

// ======== 4. LÓGICA DO BOTÃO VOLTAR AO TOPO ========
const backToTopButton = document.getElementById("back-to-top")
const scrollThreshold = 400

function toggleBackToTop() {
  if (window.scrollY > scrollThreshold) {
    backToTopButton.classList.add("show")
  } else {
    backToTopButton.classList.remove("show")
  }
}

window.addEventListener("scroll", toggleBackToTop)

backToTopButton.addEventListener("click", (e) => {
  e.preventDefault()
  const targetId = e.target.getAttribute("href")
  document.querySelector(targetId).scrollIntoView({
    behavior: "smooth",
  })
})

// ======== 5. LÓGICA GLOBAL (Animação de Scroll das Seções) ========
const observerOptions = {
  root: null,
  rootMargin: "0px",
  threshold: 0.1,
}

const observer = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("animate-fadeInUp")
      entry.target.classList.remove("opacity-0", "translate-y-4")
      observer.unobserve(entry.target)
    }
  })
}, observerOptions)

document.querySelectorAll("section:not(#hero)").forEach((section) => {
  section.classList.add(
    "opacity-0",
    "translate-y-4",
    "transition-transform",
    "duration-1000",
    "ease-out"
  )
  observer.observe(section)
})

// ======== 6. LÓGICA GLOBAL (Atualizar Ano no Footer) ========
document.getElementById("year").textContent = new Date().getFullYear()
