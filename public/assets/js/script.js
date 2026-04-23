'use strict';



/**
 * PRELOAD
 * 
 * loading will be end after document is loaded
 */

const preloader = document.querySelector("[data-preaload]");
if (preloader) {
  preloader.classList.add("loaded");
}
document.body.classList.add("loaded");

// Also add loaded immediately in case window load already fired
setTimeout(() => {
  if (preloader) preloader.classList.add("loaded");
  document.body.classList.add("loaded");
}, 100);



/**
 * add event listener on multiple elements
 */

const addEventOnElements = function (elements, eventType, callback) {
  for (let i = 0, len = elements.length; i < len; i++) {
    elements[i].addEventListener(eventType, callback);
  }
}



/**
 * NAVBAR
 */

const navbar = document.querySelector("[data-navbar]");
const navTogglers = document.querySelectorAll("[data-nav-toggler]");
const overlay = document.querySelector("[data-overlay]");

const toggleNavbar = function () {
  navbar.classList.toggle("active");
  overlay.classList.toggle("active");
  document.body.classList.toggle("nav-active");
}

addEventOnElements(navTogglers, "click", toggleNavbar);



/**
 * HEADER & BACK TOP BTN
 */

const header = document.querySelector("[data-header]");
const backTopBtn = document.querySelector("[data-back-top-btn]");

let lastScrollPos = 0;

const hideHeader = function () {
  const isScrollBottom = lastScrollPos < window.scrollY;
  if (isScrollBottom) {
    header.classList.add("hide");
  } else {
    header.classList.remove("hide");
  }

  lastScrollPos = window.scrollY;
}

window.addEventListener("scroll", function () {
  if (window.scrollY >= 50) {
    header.classList.add("active");
    backTopBtn.classList.add("active");
    hideHeader();
  } else {
    header.classList.remove("active");
    backTopBtn.classList.remove("active");
  }
});



/**
 * HERO SLIDER
 */

const heroSlider = document.querySelector("[data-hero-slider]");
const heroSliderItems = document.querySelectorAll("[data-hero-slider-item]");
const heroSliderPrevBtn = document.querySelector("[data-prev-btn]");
const heroSliderNextBtn = document.querySelector("[data-next-btn]");

let currentSlidePos = 0;
let lastActiveSliderItem = heroSliderItems[0];

const updateSliderPos = function () {
  lastActiveSliderItem.classList.remove("active");
  heroSliderItems[currentSlidePos].classList.add("active");
  lastActiveSliderItem = heroSliderItems[currentSlidePos];
}

const slideNext = function () {
  if (currentSlidePos >= heroSliderItems.length - 1) {
    currentSlidePos = 0;
  } else {
    currentSlidePos++;
  }

  updateSliderPos();
}

if (heroSliderNextBtn) {
  heroSliderNextBtn.addEventListener("click", slideNext);
}

const slidePrev = function () {
  if (currentSlidePos <= 0) {
    currentSlidePos = heroSliderItems.length - 1;
  } else {
    currentSlidePos--;
  }

  updateSliderPos();
}

if (heroSliderPrevBtn) {
  heroSliderPrevBtn.addEventListener("click", slidePrev);
}

/**
 * auto slide
 */

let autoSlideInterval;

const autoSlide = function () {
  autoSlideInterval = setInterval(function () {
    slideNext();
  }, 7000);
}

if (heroSliderNextBtn && heroSliderPrevBtn) {
  addEventOnElements([heroSliderNextBtn, heroSliderPrevBtn], "mouseover", function () {
    clearInterval(autoSlideInterval);
  });

  addEventOnElements([heroSliderNextBtn, heroSliderPrevBtn], "mouseout", autoSlide);
}

window.addEventListener("load", autoSlide);
// If already loaded
if (document.readyState === 'complete') {
  autoSlide();
}



/**
 * RESERVATION FORM - تفعيل نموذج الحجز
 */

const reservationForm = document.querySelector('.reservation-form form');

if (reservationForm) {
  reservationForm.addEventListener('submit', function(e) {
    e.preventDefault();

    // جمع البيانات من النموذج
    const formData = {
      name: reservationForm.querySelector('input[name="name"]').value,
      phone: reservationForm.querySelector('input[name="phone"]').value,
      person: reservationForm.querySelector('select[name="person"]').value,
      date: reservationForm.querySelector('input[name="reservation-date"]').value,
      time: reservationForm.querySelector('select[name="person"]:last-of-type').value,
      message: reservationForm.querySelector('textarea[name="message"]').value
    };

    // التحقق من البيانات
    if (!formData.name || !formData.phone || !formData.date) {
      alert('الرجاء ملء جميع الحقول المطلوبة!');
      return;
    }

    // عرض رسالة نجاح
    console.log('بيانات الحجز:', formData);
    alert('شكراً لك! تم استقبال طلب الحجز الخاص بك. سيتم التواصل معك قريباً.');
    
    // تنظيف النموذج
    reservationForm.reset();
  });
}



/**
 * NEWSLETTER FORM - تفعيل نموذج النشرة الإخبارية
 */

const newsletterForm = document.querySelector('.footer-brand .input-wrapper');

if (newsletterForm) {
  const form = newsletterForm.closest('form');
  
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();

      // جمع البيانات من النموذج
      const email = form.querySelector('input[name="email_address"]').value;

      // التحقق من البريد الإلكتروني
      if (!email || !email.includes('@')) {
        alert('الرجاء إدخال بريد إلكتروني صحيح!');
        return;
      }

      // عرض رسالة نجاح
      console.log('البريد الإلكتروني:', email);
      alert('شكراً لك على الاشتراك! ستتلقى عروضاً حصرية بنسبة 25% خصم.');
      
      // تنظيف النموذج
      form.reset();
    });
  }
}



/**
 * BOOK A TABLE BUTTONS - تفعيل أزرار "Book A Table"
 */

const bookButtons = document.querySelectorAll('button:not([type="submit"]):not([aria-label])');
bookButtons.forEach(btn => {
  if (btn.textContent.includes('Book A Table')) {
    btn.addEventListener('click', function() {
      // الذهاب إلى قسم الحجز
      const reservationSection = document.querySelector('.reservation');
      if (reservationSection) {
        reservationSection.scrollIntoView({ behavior: 'smooth' });
        // تركيز على حقل الاسم
        setTimeout(() => {
          reservationForm.querySelector('input[name="name"]').focus();
        }, 500);
      }
    });
  }
});



/**
 * PARALLAX EFFECT
 */

const parallaxItems = document.querySelectorAll("[data-parallax-item]");

let x, y;

window.addEventListener("mousemove", function (event) {

  x = (event.clientX / window.innerWidth * 10) - 5;
  y = (event.clientY / window.innerHeight * 10) - 5;

  // reverse the number eg. 20 -> -20, -5 -> 5
  x = x - (x * 2);
  y = y - (y * 2);

  for (let i = 0, len = parallaxItems.length; i < len; i++) {
    x = x * Number(parallaxItems[i].dataset.parallaxSpeed);
    y = y * Number(parallaxItems[i].dataset.parallaxSpeed);
    parallaxItems[i].style.transform = `translate3d(${x}px, ${y}px, 0px)`;
  }

});