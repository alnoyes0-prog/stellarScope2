const burgerBtn = document.querySelector('.burger__btn');
const nav = document.querySelector('.nav');
const navItems = document.querySelectorAll('.nav__item');
const navActive = document.querySelectorAll('.nav__active');
const headerLogo = document.querySelectorAll('.logo');



burgerBtn.addEventListener('click', () => {
  nav.classList.toggle('nav__active');
  burgerBtn.classList.toggle('burger__btn-active');
  document.body.classList.toggle('no-scroll');

  headerLogo.forEach(item => {
    item.classList.toggle('logo__hidden');
  })
})

navItems.forEach(item => {
  item.addEventListener('click', () => {
    nav.classList.toggle('nav__active');
    burgerBtn.classList.toggle('burger__btn-active');
    document.body.classList.remove('no-scroll');
  });
})

const year = document.querySelector('.year');
const thisYear = new Date().getFullYear();
year.textContent = thisYear;

document.addEventListener("DOMContentLoaded", () => {
  const circles = document.querySelectorAll(".aboute__circle");
  if (!circles.length) return;

  circles.forEach(circle => {
    const rotator = circle.querySelector(".circle__rotator");
    let rotation = 0;
    let frame;
    let running = false;

    const rotate = () => {
      rotation += 1;
      rotator.style.transform = `rotate(${rotation}deg)`;
      frame = requestAnimationFrame(rotate);
    };

    circle.addEventListener("mouseenter", () => {
      if (!running) {
        running = true;
        rotate();
      }
    });

    circle.addEventListener("mouseleave", () => {
      running = false;
      cancelAnimationFrame(frame);
    });
  });
});


// Slider


document.addEventListener("DOMContentLoaded", () => {
  const track = document.querySelector(".slider__track");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const prevBtn = document.querySelector(".slider__btn.prev");
  const nextBtn = document.querySelector(".slider__btn.next");
  const viewport = document.querySelector(".slider__viewport");

  if (!track || slides.length === 0 || !prevBtn || !nextBtn || !viewport) return;

  // --- ОТКЛЮЧЕНИЕ СЛАЙДЕРА НА УЗКИХ ЭКРАНАХ (<= 920px) ---
  if (window.innerWidth <= 920) {
    track.style.transform = "";
    track.style.transition = "";
    track.style.width = "";
    return;
  }

  const gap = 15;
  const visibleSlides = 7;
  const originalLength = slides.length;

  let slideWidth = slides[0].offsetWidth || 208;
  let activeSlideWidth = slides.find(s => s.classList.contains("active"))?.offsetWidth || 316;
  let totalWidth = slideWidth + gap;
  let viewportWidth = viewport.offsetWidth;

  let initialIndex = slides.findIndex(s => s.classList.contains("active"));
  if (initialIndex === -1) initialIndex = 8; // по умолчанию 9-й слайд (index 8)

  const clonesBefore = slides.slice(-visibleSlides).reverse().map(s => s.cloneNode(true));
  const clonesAfter = slides.slice(0, visibleSlides).map(s => s.cloneNode(true));
  clonesBefore.forEach(c => track.prepend(c));
  clonesAfter.forEach(c => track.append(c));

  const allSlides = Array.from(track.querySelectorAll(".slide"));

  track.style.width = `${allSlides.length * totalWidth}px`;

  let positionIndex = visibleSlides + initialIndex;
  let isTransitioning = false;

  function isMobileView() {
    return window.innerWidth <= 920;
  }

  function updateActive(instant = false) {
    if (isMobileView()) return;

    // убрать active со всех
    allSlides.forEach(slide => {
      if (slide.classList.contains("active")) {
        if (instant) slide.style.transition = "none";
        slide.classList.remove("active");
        if (instant) requestAnimationFrame(() => { slide.style.transition = ""; });
      }
    });

    // расчёт translateX (сохранена твоя формула)
    const translateX = viewportWidth * 0.7 - (positionIndex * totalWidth) - activeSlideWidth;

    if (instant) {
      track.style.transition = "none";
      track.style.transform = `translateX(${translateX}px)`;
      void track.offsetWidth; // рефлоу
    } else {
      track.style.transition = "transform 0.6s ease";
      track.style.transform = `translateX(${translateX}px)`;
    }

    // назначаем active
    const activeSlide = allSlides[positionIndex];
    if (activeSlide) {
      if (instant) activeSlide.style.transition = "none";
      requestAnimationFrame(() => {
        activeSlide.classList.add("active");
        if (instant) requestAnimationFrame(() => { activeSlide.style.transition = ""; });
        console.log("Active slide index:", positionIndex, "Content:", activeSlide.textContent || activeSlide.innerHTML);
      });
    }

    updateButtonPositions();
  }

  function updateButtonPositions() {
    if (isMobileView()) return;

    // Реальное положение активного слайда относительно viewport
    const activeCenter = viewportWidth * 0.7; // Центр активного слайда
    const activeLeftEdge = activeCenter - (activeSlideWidth / 2); // Левый край активного слайда
    const activeRightEdge = activeCenter + (activeSlideWidth / 2); // Правый край активного слайда

    // Позиция левой стрелки: 16px слева от левого края активного слайда
    const prevLeft = Math.max(0, activeLeftEdge - 205);

    // Позиция правой стрелки: 16px справа от правого края активного слайда
    const nextRight = Math.max(0, viewportWidth - (activeRightEdge - 110));

    prevBtn.style.left = `${prevLeft}px`;
    nextBtn.style.right = `${nextRight}px`;
  }

  function nextSlide() {
    if (isTransitioning || isMobileView()) return;
    isTransitioning = true;
    positionIndex++;
    updateActive();
    track.addEventListener(
      "transitionend",
      () => {
        // если дошли до конца клонов — "перепрыгиваем" на первый реальный
        if (positionIndex >= visibleSlides + originalLength) {
          positionIndex = visibleSlides; // первый реальный
          updateActive(true);
          console.log("Reset to 1st slide, positionIndex:", positionIndex);
        }
        isTransitioning = false;
      },
      { once: true }
    );
  }

  function prevSlide() {
    if (isTransitioning || isMobileView()) return;
    isTransitioning = true;
    positionIndex--;
    updateActive();
    track.addEventListener(
      "transitionend",
      () => {
        // если дошли до начала клонов — "перепрыгиваем" на последний реальный
        if (positionIndex < visibleSlides) {
          positionIndex = visibleSlides + originalLength - 1; // последний реальный
          updateActive(true);
          console.log("Reset to last real slide, positionIndex:", positionIndex);
        }
        isTransitioning = false;
      },
      { once: true }
    );
  }

  // свайпы (сохранён как у тебя)
  let startX = 0;
  track.addEventListener("touchstart", e => {
    if (!isMobileView()) startX = e.touches[0].clientX;
  });
  track.addEventListener("touchend", e => {
    if (!isMobileView()) {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) diff > 0 ? nextSlide() : prevSlide();
    }
  });

  nextBtn.addEventListener("click", nextSlide);
  prevBtn.addEventListener("click", prevSlide);

  // реагируем на ресайз: пересчёт viewport и ширин, и обновление трека
  window.addEventListener("resize", () => {
    const newViewportWidth = viewport.offsetWidth;
    if (newViewportWidth !== viewportWidth) {
      viewportWidth = newViewportWidth;
      // пересчитать реальные ширины на случай, если css изменился
      slideWidth = slides[0].offsetWidth || slideWidth;
      activeSlideWidth = slides.find(s => s.classList.contains("active"))?.offsetWidth || activeSlideWidth;
      totalWidth = slideWidth + gap;
      // обновить width трека
      track.style.width = `${allSlides.length * totalWidth}px`;
      updateActive(true); // instant пересчёт
    }
  });

  // инициализация
  updateButtonPositions();
  updateActive(true);
});