/*
========================================================================
   EDUREWARD PREMIUM SAAS LANDING PAGE - INTERACTIONS SCRIPT
========================================================================
*/

document.addEventListener("DOMContentLoaded", () => {
  
  // Native SHA-256 Hashing Utility
  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Database auto-seeding with hashed credentials
  const seedDatabase = async () => {
    let users = [];
    try {
      users = JSON.parse(localStorage.getItem("edureward_users") || "[]");
      if (!Array.isArray(users)) users = [];
    } catch (e) {
      users = [];
    }

    const defaultUsers = [
      {
        name: "shubham",
        email: "shubhampolist151104@gmail.com",
        password: "94d93d507e556e8dae131a3759425fd1c66a0a0573578e1425724619dfc69867", // hash of shubham@01
        role: "admin",
        institution: "Streva University",
        status: "active",
        rewardWallet: 9999,
        isCustomUser: true
      },
      {
        name: "Dr. Syed Roni",
        email: "academic@edureward.com",
        password: "c57fd13cbb1b1b4a7060d2557172607855220826b5b4167ea42017f919d4b085", // hash of academic123
        role: "faculty",
        facultyCategory: "Academic Staff",
        facultyDesignation: "Professor",
        department: "Computer Science",
        specialization: "Artificial Intelligence",
        employeeId: "EMP-ACAD-2026",
        experience: "12",
        institution: "Streva University",
        status: "active",
        rewardWallet: 2500,
        isCustomUser: true
      },
      {
        name: "Mr. Shravan Kumar",
        email: "adminstaff@edureward.com",
        password: "58b72fcb32605136cb5de49b0717f60f44d0afda9ec7613e4bfba90efb449bbe", // hash of adminstaff123
        role: "faculty",
        facultyCategory: "Administrative Staff",
        facultyDesignation: "Academic Coordinator",
        department: "Registrar Office",
        employeeId: "EMP-ADMIN-2026",
        responsibilityArea: "Academic Scheduling",
        institution: "Streva University",
        status: "active",
        rewardWallet: 1800,
        isCustomUser: true
      },
      {
        name: "Ms. Pooja Sharma",
        email: "supportstaff@edureward.com",
        password: "8d73173bb6456f2e8c139b978f9d93db6a1dc7e6dfa18e6306aa0855a30efa66", // hash of supportstaff123
        role: "faculty",
        facultyCategory: "Support Staff",
        facultyDesignation: "IT Support",
        workArea: "Central Server Lab",
        shiftTiming: "Morning Shift",
        supervisorName: "Dr. Syed Roni",
        institution: "Streva University",
        status: "active",
        rewardWallet: 1200,
        isCustomUser: true
      },
      {
        name: "Sejal Singh",
        email: "student@edureward.com",
        password: "703b0a3d6ad75b649a28adde7d83c6251da457549263bc7ff45ec709b0a8448b", // hash of student123
        role: "student",
        institution: "Streva University",
        status: "active",
        rewardWallet: 500,
        isCustomUser: true
      }
    ];

    let modified = false;
    defaultUsers.forEach(defU => {
      const existingIdx = users.findIndex(u => u.email === defU.email);
      if (existingIdx === -1) {
        users.push(defU);
        modified = true;
      } else {
        const existingUser = users[existingIdx];
        if (existingUser.password.length !== 64) {
          existingUser.password = defU.password;
          modified = true;
        }
      }
    });

    if (modified) {
      localStorage.setItem("edureward_users", JSON.stringify(users));
    }
  };

  // Run database seeding immediately
  seedDatabase();

  // Initialize Lucide Icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  /* --- 1. STICKY NAVBAR SCROLL EVENT --- */
  const navbarWrapper = document.getElementById("navbarWrapper");
  
  const handleScroll = () => {
    if (window.scrollY > 40) {
      navbarWrapper.classList.add("scrolled");
    } else {
      navbarWrapper.classList.remove("scrolled");
    }
  };
  
  window.addEventListener("scroll", handleScroll);
  handleScroll(); // Check once on initial load

  /* --- 2. MOBILE RESPONSIVE NAV MENU --- */
  const mobileNavToggle = document.getElementById("mobileNavToggle");
  const navMenu = document.getElementById("navMenu");
  const menuIcon = document.getElementById("menuIcon");
  
  mobileNavToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    
    // Update Lucide Icon
    if (isOpen) {
      menuIcon.setAttribute("data-lucide", "x");
    } else {
      menuIcon.setAttribute("data-lucide", "menu");
    }
    
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  });

  // Close mobile nav menu when a link is clicked
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      if (navMenu.classList.contains("open")) {
        navMenu.classList.remove("open");
        menuIcon.setAttribute("data-lucide", "menu");
        if (typeof lucide !== "undefined") {
          lucide.createIcons();
        }
      }
    });
  });

  /* --- 3. SCROLL REVEAL (INTERSECTION OBSERVER) --- */
  const revealElements = document.querySelectorAll(".reveal-on-scroll");
  
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target); // Trigger only once
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px" // Trigger slightly before element enters viewport
    });
    
    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach(element => {
      element.classList.add("active");
    });
  }

  /* --- 5. INTERACTIVE WALLET SIMULATOR & PARTICLE CANVAS --- */
  let walletPoints = 2500;
  const walletBalanceEl = document.getElementById("walletBalance");
  const redeemableCards = document.querySelectorAll(".redeemable-card");
  const historyLogList = document.getElementById("historyLogList");
  const historyEmpty = document.getElementById("historyEmpty");
  const sparkleContainer = document.getElementById("sparkleContainer");
  
  // Redeem Trigger Action
  redeemableCards.forEach(card => {
    card.addEventListener("click", () => {
      const cost = parseInt(card.getAttribute("data-cost"));
      const name = card.getAttribute("data-name");
      
      if (walletPoints >= cost) {
        // Process Points Deduction
        walletPoints -= cost;
        updateWalletDisplay();
        
        // Add To History Log
        addHistoryItem(name, cost);
        
        // Trigger Success Glow & Particles
        triggerGoldSparkles(card);
        
      } else {
        // Trigger Insufficient Points Flash
        triggerInsufficientPointsAlert();
      }
    });
  });
  
  // Update Wallet visual numbers
  const updateWalletDisplay = () => {
    walletBalanceEl.innerHTML = `${walletPoints.toLocaleString()} <span style="font-size: 0.75rem; color: var(--text-secondary); margin-left: 1px;">pts</span>`;
    
    // Quick flash scale animation on balance change
    walletBalanceEl.style.transform = "scale(1.1)";
    walletBalanceEl.style.color = "var(--gold-accent)";
    walletBalanceEl.style.transition = "transform 0.15s ease-out, color 0.15s ease-out";
    
    setTimeout(() => {
      walletBalanceEl.style.transform = "scale(1)";
      walletBalanceEl.style.color = "var(--gold-secondary)";
    }, 150);
  };
  
  // Append new history items dynamically
  const addHistoryItem = (rewardName, pointsSpent) => {
    if (historyEmpty) {
      historyEmpty.remove();
    }
    
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `
      <span class="history-item-label">${rewardName}</span>
      <span class="history-item-status">
        <i data-lucide="check-circle-2" style="width: 14px; height: 14px; transform: translateY(1px);"></i> Redeemed (-${pointsSpent} pts)
      </span>
    `;
    
    historyLogList.prepend(item);
    
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  };
  
  // Visual Red Shake alert if balance is too low
  const triggerInsufficientPointsAlert = () => {
    walletBalanceEl.style.color = "#EF4444";
    walletBalanceEl.style.transform = "translateX(5px)";
    walletBalanceEl.style.transition = "transform 0.05s ease-in-out";
    
    // Shake effect
    const shakeSequence = [
      () => walletBalanceEl.style.transform = "translateX(-5px)",
      () => walletBalanceEl.style.transform = "translateX(4px)",
      () => walletBalanceEl.style.transform = "translateX(-4px)",
      () => walletBalanceEl.style.transform = "translateX(3px)",
      () => walletBalanceEl.style.transform = "translateX(-3px)",
      () => {
        walletBalanceEl.style.transform = "translateX(0)";
        walletBalanceEl.style.color = "var(--gold-secondary)";
        walletBalanceEl.style.transition = "var(--transition-smooth)";
      }
    ];
    
    shakeSequence.forEach((step, idx) => {
      setTimeout(step, (idx + 1) * 50);
    });
    
    // Alert user politely using a sleek glass notification if necessary
    const notification = document.createElement("div");
    notification.style.position = "absolute";
    notification.style.bottom = "1.5rem";
    notification.style.left = "50%";
    notification.style.transform = "translateX(-50%) translateY(20px)";
    notification.style.opacity = "0";
    notification.style.background = "rgba(239, 68, 68, 0.9)";
    notification.style.color = "#FFFFFF";
    notification.style.padding = "0.75rem 1.5rem";
    notification.style.borderRadius = "10px";
    notification.style.fontSize = "0.85rem";
    notification.style.fontWeight = "700";
    notification.style.boxShadow = "0 10px 20px rgba(239, 68, 68, 0.2)";
    notification.style.transition = "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
    notification.style.zIndex = "100";
    notification.innerText = "Insufficient wallet points! Earn more points to redeem.";
    
    sparkleContainer.parentElement.appendChild(notification);
    
    // Animate notification
    setTimeout(() => {
      notification.style.transform = "translateX(-50%) translateY(0)";
      notification.style.opacity = "1";
    }, 50);
    
    setTimeout(() => {
      notification.style.transform = "translateX(-50%) translateY(-20px)";
      notification.style.opacity = "0";
      setTimeout(() => notification.remove(), 300);
    }, 2800);
  };
  
  // Creates cute glowing particles inside the wallet simulator
  const triggerGoldSparkles = (clickedCard) => {
    const cardRect = clickedCard.getBoundingClientRect();
    const containerRect = sparkleContainer.getBoundingClientRect();
    
    // Relative coordinates
    const startX = cardRect.left - containerRect.left + cardRect.width / 2;
    const startY = cardRect.top - containerRect.top + cardRect.height / 2;
    
    // Create 15 gold particles
    for (let i = 0; i < 15; i++) {
      const p = document.createElement("div");
      p.style.position = "absolute";
      p.style.width = `${Math.random() * 6 + 4}px`;
      p.style.height = p.style.width;
      p.style.borderRadius = "50%";
      p.style.backgroundColor = i % 2 === 0 ? "var(--gold-accent)" : "var(--gold-light)";
      p.style.left = `${startX}px`;
      p.style.top = `${startY}px`;
      p.style.pointerEvents = "none";
      p.style.boxShadow = "0 0 8px var(--gold-accent)";
      p.style.opacity = "1";
      p.style.transition = "all 0.8s cubic-bezier(0.1, 0.8, 0.1, 1)";
      
      sparkleContainer.appendChild(p);
      
      // Calculate random polar destination vectors
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 120 + 40;
      const destX = startX + Math.cos(angle) * velocity;
      const destY = startY + Math.sin(angle) * velocity;
      
      // Force repaint to make transition trigger correctly
      p.getBoundingClientRect();
      
      p.style.left = `${destX}px`;
      p.style.top = `${destY}px`;
      p.style.opacity = "0";
      p.style.transform = "scale(0)";
      
      // Cleanup particles
      setTimeout(() => {
        p.remove();
      }, 800);
    }
    
    // Clicked Card quick glow transition
    clickedCard.style.borderColor = "var(--gold-accent)";
    clickedCard.style.boxShadow = "0 0 15px rgba(229, 169, 60, 0.25)";
    clickedCard.style.transform = "scale(0.97)";
    clickedCard.style.transition = "transform 0.1s ease, border-color 0.1s ease, box-shadow 0.1s ease";
    
    setTimeout(() => {
      clickedCard.style.transform = "scale(1)";
      clickedCard.style.borderColor = "rgba(229, 169, 60, 0.08)";
      clickedCard.style.boxShadow = "var(--glass-shadow)";
      clickedCard.style.transition = "var(--transition-smooth)";
    }, 150);
  };

  /* --- 6. FEATURES CAROUSEL SLIDER INTERACTIVITY --- */
  const sliderPrevBtn = document.getElementById("sliderPrevBtn");
  const sliderNextBtn = document.getElementById("sliderNextBtn");
  const featuresSliderCards = document.getElementById("featuresSliderCards");
  const sliderDots = document.querySelectorAll(".slider-dot");
  const slideCards = document.querySelectorAll(".features-slide-card");

  if (sliderPrevBtn && sliderNextBtn && slideCards.length) {
    let activeSlideIndex = 1; // Default active (Card 2 - "Automated Incentives")

    const updateSlider = (newIndex) => {
      // Clamp to valid range
      if (newIndex < 0 || newIndex >= slideCards.length) return;

      activeSlideIndex = newIndex;

      // Toggle active-card class on slides
      slideCards.forEach((card, i) => {
        if (i === activeSlideIndex) {
          card.classList.add("active-card");
        } else {
          card.classList.remove("active-card");
        }
      });

      // Toggle active-dot class on dots
      sliderDots.forEach((dot, i) => {
        if (i === activeSlideIndex) {
          dot.classList.add("active-dot");
        } else {
          dot.classList.remove("active-dot");
        }
      });
    };

    // Previous button (UP chevron)
    sliderPrevBtn.addEventListener("click", () => {
      updateSlider(activeSlideIndex - 1);
    });

    // Next button (DOWN chevron)
    sliderNextBtn.addEventListener("click", () => {
      updateSlider(activeSlideIndex + 1);
    });

    // Dot click navigation
    sliderDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = parseInt(dot.getAttribute("data-index"));
        updateSlider(idx);
      });
    });
  }

  /* --- 7. DRAGGABLE & PARALLAX SMARTPHONES --- */
  const phones = document.querySelectorAll(".hero-smartphone-mockup");
  const container = document.querySelector(".hero-smartphones-container");
  const backdropPanel = document.querySelector(".hero-backdrop-panel");

  if (phones.length && container) {
    const phoneStates = new Map();

    phones.forEach((phone) => {
      // Default base translation values from style.css
      let defaultRotation = 0;
      let defaultTranslateX = 0;
      let defaultTranslateY = 0;
      let defaultScale = 1;

      if (phone.classList.contains("phone-motivation")) {
        defaultRotation = -4;
        defaultTranslateX = 0;
        defaultScale = 0.92;
      } else if (phone.classList.contains("phone-perks")) {
        defaultRotation = 0;
        defaultTranslateY = -15;
        defaultScale = 1.02;
      } else if (phone.classList.contains("phone-leaderboard")) {
        defaultRotation = 4;
        defaultTranslateX = 0;
        defaultScale = 0.94;
      }

      phoneStates.set(phone, {
        x: 0, // drag position offset X
        y: 0, // drag position offset Y
        isDragging: false,
        isHovered: false,
        startX: 0,
        startY: 0,
        defaultRotation,
        defaultTranslateX,
        defaultTranslateY,
        defaultScale,
        zIndex: parseInt(window.getComputedStyle(phone).zIndex) || 10,
        parallaxX: 0,
        parallaxY: 0,
        tiltX: 0,
        tiltY: 0
      });

      // Hover states handled in JS to smoothly coordinate scale + rotation with parallax
      phone.addEventListener("mouseenter", () => {
        const state = phoneStates.get(phone);
        state.isHovered = true;
        phones.forEach(p => p.style.zIndex = phoneStates.get(p).zIndex);
        phone.style.zIndex = "50"; // Elevate hovered phone above others
        updatePhoneTransform(phone);
      });

      phone.addEventListener("mouseleave", () => {
        const state = phoneStates.get(phone);
        state.isHovered = false;
        if (!state.isDragging) {
          phone.style.zIndex = state.zIndex; // Restore original z-index
        }
        updatePhoneTransform(phone);
      });

      // Mouse/Touch Drag Handlers
      phone.addEventListener("mousedown", dragStart);
      phone.addEventListener("touchstart", dragStart, { passive: true });

      function dragStart(e) {
        // Prevent selection/highlighting behavior during drag
        if (e.type === "mousedown") {
          e.preventDefault();
        }

        const state = phoneStates.get(phone);
        state.isDragging = true;
        phone.classList.add("is-dragging");
        phone.style.transition = "none"; // Lag-free dragging tracking

        // Bring active dragging phone to front
        phones.forEach(p => p.style.zIndex = phoneStates.get(p).zIndex);
        phone.style.zIndex = "100";

        const clientX = e.type === "touchstart" ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === "touchstart" ? e.touches[0].clientY : e.clientY;

        state.startX = clientX - state.x;
        state.startY = clientY - state.y;

        document.addEventListener("mousemove", dragMove);
        document.addEventListener("touchmove", dragMove, { passive: false });
        document.addEventListener("mouseup", dragEnd);
        document.addEventListener("touchend", dragEnd);
      }

      function dragMove(e) {
        const state = phoneStates.get(phone);
        if (!state.isDragging) return;

        // Prevent body scrolling during mobile touch-dragging
        if (e.type === "touchmove") {
          e.preventDefault();
        }

        const clientX = e.type === "touchmove" ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === "touchmove" ? e.touches[0].clientY : e.clientY;

        state.x = clientX - state.startX;
        state.y = clientY - state.startY;

        updatePhoneTransform(phone);
      }

      function dragEnd() {
        const state = phoneStates.get(phone);
        if (!state.isDragging) return;

        state.isDragging = false;
        phone.classList.remove("is-dragging");
        
        // Restore smooth CSS transitions
        phone.style.transition = "transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.6s cubic-bezier(0.16, 1, 0.3, 1), z-index 0.6s cubic-bezier(0.16, 1, 0.3, 1)";
        
        // Keep dragged phone's z-index slightly elevated
        phone.style.zIndex = "30";

        document.removeEventListener("mousemove", dragMove);
        document.removeEventListener("touchmove", dragMove);
        document.removeEventListener("mouseup", dragEnd);
        document.removeEventListener("touchend", dragEnd);
      }
    });

    // 3D Parallax effect when mouse moves over the large hero backdrop panel
    if (backdropPanel) {
      backdropPanel.addEventListener("mousemove", (e) => {
        const rect = backdropPanel.getBoundingClientRect();
        // Mouse coordinates relative to panel center (-0.5 to 0.5)
        const mouseX = (e.clientX - rect.left) / rect.width - 0.5;
        const mouseY = (e.clientY - rect.top) / rect.height - 0.5;

        phones.forEach((phone) => {
          const state = phoneStates.get(phone);
          if (state.isDragging) return; // Dragging overrides parallax

          // Depth layering (center phone floats more for 3D separation)
          let depthFactor = 15;
          if (phone.classList.contains("phone-perks")) depthFactor = 28;
          if (phone.classList.contains("phone-leaderboard")) depthFactor = 20;

          state.parallaxX = mouseX * depthFactor;
          state.parallaxY = mouseY * depthFactor;

          // 3D rotations based on mouse position
          state.tiltY = mouseX * 12;
          state.tiltX = -mouseY * 12;

          updatePhoneTransform(phone);
        });
      });

      // Smoothly return phones to standard positions on mouse leave
      backdropPanel.addEventListener("mouseleave", () => {
        phones.forEach((phone) => {
          const state = phoneStates.get(phone);
          if (state.isDragging) return;

          state.parallaxX = 0;
          state.parallaxY = 0;
          state.tiltX = 0;
          state.tiltY = 0;

          phone.style.transition = "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.8s cubic-bezier(0.16, 1, 0.3, 1)";
          updatePhoneTransform(phone);
        });
      });
    }

    // Function to calculate and render the active transform matrix
    function updatePhoneTransform(phone) {
      const state = phoneStates.get(phone);
      const isMobile = window.innerWidth <= 768;
      
      let baseTranslate = "";
      
      if (!isMobile) {
        // Desktop positioning matching original CSS stagger offsets
        if (phone.classList.contains("phone-motivation")) {
          baseTranslate = `translateX(${state.defaultTranslateX}px)`;
        } else if (phone.classList.contains("phone-perks")) {
          baseTranslate = `translateX(-50%) translateY(${state.defaultTranslateY}px)`;
        } else if (phone.classList.contains("phone-leaderboard")) {
          baseTranslate = `translateX(${state.defaultTranslateX}px)`;
        }
      }

      // Drag translation offsets
      const dragTranslate = `translate3d(${state.x}px, ${state.y}px, 0)`;
      
      // Mouse Parallax translations
      const parallaxTranslate = `translate3d(${state.parallaxX}px, ${state.parallaxY}px, 0)`;
      
      // Calculate scales (Hovered/Dragged gets 1.08x boost)
      const currentScale = (state.isHovered || state.isDragging) ? state.defaultScale * 1.08 : state.defaultScale;

      // Calculate rotations (Straightens out on Hover/Drag)
      let targetRotation = state.defaultRotation;
      if (state.isHovered || state.isDragging) {
        targetRotation = 0;
      }
      
      // Apply 3D parallax tilt
      const currentRotateY = targetRotation + state.tiltY;
      const currentRotateX = state.tiltX;

      // Apply combined transform
      if (isMobile) {
        // On mobile, keep flex container position clean and only apply dragging and tilts
        phone.style.transform = `
          ${dragTranslate} 
          rotateX(${currentRotateX}deg) 
          rotateY(${currentRotateY}deg) 
          scale(${state.isDragging ? 1.08 : 1})
        `;
      } else {
        phone.style.transform = `
          ${baseTranslate} 
          ${dragTranslate} 
          ${parallaxTranslate} 
          rotateX(${currentRotateX}deg) 
          rotateY(${currentRotateY}deg) 
          scale(${currentScale})
        `;
      }
    }
  }

  /* --- 8. INTERACTIVE & FUNCTIONAL CONTACT FORM --- */
  const contactForm = document.getElementById("sharedContactForm");
  const submitBtn = document.getElementById("contactSubmitBtn");

  if (contactForm && submitBtn) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault(); // Prevent standard submission

      const email = document.getElementById("contactEmail").value;
      const firstName = document.getElementById("contactFirstName").value;
      const lastName = document.getElementById("contactLastName").value;

      if (email && firstName && lastName) {
        // Change button state to sending
        submitBtn.disabled = true;
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = `SENDING...`;
        submitBtn.style.opacity = "0.8";

        setTimeout(() => {
          // Play a dynamic success state
          submitBtn.innerHTML = `SUCCESS ✓`;
          submitBtn.style.backgroundColor = "#10B981"; // Success green glow
          submitBtn.style.boxShadow = "0 6px 20px rgba(16, 185, 129, 0.4)";

          // Clear inputs
          contactForm.reset();

          // Trigger a beautiful floating alert
          showFloatingAlert(`Thank you, ${firstName}! Your message and newsletter subscription have been successfully submitted.`);

          // Restore button state after 3 seconds
          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            submitBtn.style.backgroundColor = "#007c59";
            submitBtn.style.boxShadow = "0 4px 12px rgba(0, 124, 89, 0.2)";
            submitBtn.style.opacity = "1";
          }, 3000);
        }, 1200);
      }
    });
  }

  // Custom Floating Alert Component
  const showFloatingAlert = (message) => {
    const alertBox = document.createElement("div");
    alertBox.style.position = "fixed";
    alertBox.style.bottom = "2rem";
    alertBox.style.right = "2rem";
    alertBox.style.background = "#FFFFFF";
    alertBox.style.color = "#004D40";
    alertBox.style.borderLeft = "5px solid #029870";
    alertBox.style.padding = "1.2rem 2rem";
    alertBox.style.borderRadius = "8px";
    alertBox.style.boxShadow = "0 15px 35px rgba(0,0,0,0.15)";
    alertBox.style.zIndex = "9999";
    alertBox.style.fontFamily = "'Plus Jakarta Sans', sans-serif";
    alertBox.style.fontSize = "0.95rem";
    alertBox.style.fontWeight = "600";
    alertBox.style.transform = "translateY(20px)";
    alertBox.style.opacity = "0";
    alertBox.style.transition = "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease";

    alertBox.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <span style="width: 24px; height: 24px; background: rgba(2, 152, 112, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #029870;">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </span>
        <span>${message}</span>
      </div>
    `;

    document.body.appendChild(alertBox);

    // Trigger slide-in
    setTimeout(() => {
      alertBox.style.transform = "translateY(0)";
      alertBox.style.opacity = "1";
    }, 50);

    // Slide out and remove
    setTimeout(() => {
      alertBox.style.transform = "translateY(20px)";
      alertBox.style.opacity = "0";
      setTimeout(() => alertBox.remove(), 400);
    }, 5000);
  };

  /* --- 9. FUTURISTIC AUTH OVERLAY INTERACTIONS --- */
  // ESC Key dismiss
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (window.location.hash === "#login" || window.location.hash === "#forgot" || window.location.hash === "#register") {
        window.location.hash = "#";
      }
    }
  });

  // Backdrop click dismiss (clicking outside the glass card)
  const overlays = document.querySelectorAll(".login-overlay-section");
  overlays.forEach(overlay => {
    overlay.addEventListener("click", (e) => {
      const isOutsideCard = !e.target.closest(".auth-glass-card") && !e.target.closest(".login-close-btn");
      if (isOutsideCard) {
        window.location.hash = "#";
      }
    });
  });

  // Forgot Password form handling
  const forgotForm = document.getElementById("authForgotForm");
  const forgotSubmitBtn = document.getElementById("forgotSubmitBtn");

  if (forgotForm && forgotSubmitBtn) {
    forgotForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const email = document.getElementById("forgotEmail").value;
      if (email) {
        forgotSubmitBtn.disabled = true;
        const originalText = forgotSubmitBtn.innerHTML;
        forgotSubmitBtn.innerHTML = `<span>SENDING...</span>`;
        forgotSubmitBtn.style.opacity = "0.8";

        setTimeout(() => {
          forgotSubmitBtn.innerHTML = `<span>LINK SENT ✓</span>`;
          forgotSubmitBtn.style.background = "#10B981"; // success green
          forgotSubmitBtn.style.boxShadow = "0 6px 20px rgba(16, 185, 129, 0.4)";

          // Reset input
          forgotForm.reset();

          // Show floating feedback alert using integrated toast system
          showFloatingAlert(`We have sent a secure password reset link to ${email}. Please check your inbox.`);

          // Reset button back to normal after a short delay and close modal
          setTimeout(() => {
            // Revert hash back to sign in screen
            window.location.hash = "#login";
            
            setTimeout(() => {
              forgotSubmitBtn.disabled = false;
              forgotSubmitBtn.innerHTML = originalText;
              forgotSubmitBtn.style.background = "linear-gradient(135deg, var(--gold-primary) 0%, var(--gold-accent) 100%)";
              forgotSubmitBtn.style.boxShadow = "0 4px 15px rgba(217, 119, 6, 0.15)";
              forgotSubmitBtn.style.opacity = "1";
            }, 300);
          }, 2000);
        }, 1200);
      }
    });
  }

  // Registration form handling with dynamic Faculty Staff role system
  const registerForm = document.getElementById("authRegisterForm");
  const registerSubmitBtn = document.getElementById("registerSubmitBtn");

  if (registerForm && registerSubmitBtn) {
    const roleSelect = document.getElementById("registerRole");
    const facultyDynamicWrapper = document.getElementById("facultyDynamicWrapper");
    const facultyCategory = document.getElementById("registerFacultyCategory");
    const facultyDesignation = document.getElementById("registerFacultyDesignation");
    const facultyDesignationGroup = document.getElementById("facultyDesignationGroup");
    const groupAcademicFields = document.getElementById("groupAcademicFields");
    const groupAdministrativeFields = document.getElementById("groupAdministrativeFields");
    const groupSupportFields = document.getElementById("groupSupportFields");

    // Input lists for adding/removing required attribute
    const academicInputs = [
      document.getElementById("registerFacultyDept"),
      document.getElementById("registerFacultySpecialization"),
      document.getElementById("registerFacultyEmpId"),
      document.getElementById("registerFacultyExperience")
    ];
    const administrativeInputs = [
      document.getElementById("registerAdminDept"),
      document.getElementById("registerAdminEmpId"),
      document.getElementById("registerAdminResponsibility")
    ];
    const supportInputs = [
      document.getElementById("registerSupportWorkArea"),
      document.getElementById("registerSupportShift"),
      document.getElementById("registerSupportSupervisor")
    ];

    const designOptions = {
      academic: [
        "Professor",
        "Assistant Professor",
        "Lecturer",
        "Lab Instructor",
        "Mentor",
        "HOD"
      ],
      administrative: [
        "Academic Coordinator",
        "Office Staff",
        "Examination Cell Officer",
        "Department Coordinator",
        "Operations Manager"
      ],
      support: [
        "IT Support",
        "Lab Assistant",
        "Library Staff",
        "Reception Staff",
        "Maintenance Staff"
      ]
    };

    // Helper to clear required attributes and values
    const clearRequiredAndValues = (inputs) => {
      inputs.forEach(input => {
        if (input) {
          input.required = false;
          input.value = "";
        }
      });
    };

    const setRequired = (inputs, isRequired) => {
      inputs.forEach(input => {
        if (input) {
          input.required = isRequired;
        }
      });
    };

    // Initial state setup on load
    const initFacultyFields = () => {
      if (facultyDynamicWrapper) facultyDynamicWrapper.style.display = "none";
      if (facultyDesignationGroup) facultyDesignationGroup.style.display = "none";
      if (groupAcademicFields) groupAcademicFields.style.display = "none";
      if (groupAdministrativeFields) groupAdministrativeFields.style.display = "none";
      if (groupSupportFields) groupSupportFields.style.display = "none";
    };
    initFacultyFields();

    if (roleSelect && facultyDynamicWrapper) {
      roleSelect.addEventListener("change", () => {
        const selectedRole = roleSelect.value;
        
        if (selectedRole === "faculty") {
          // Expand the Faculty Staff dynamic wrapper
          facultyDynamicWrapper.style.display = "flex";
          facultyDynamicWrapper.offsetHeight; // force reflow
          facultyDynamicWrapper.classList.add("expanded");
          if (facultyCategory) facultyCategory.required = true;
        } else {
          // Collapse everything
          facultyDynamicWrapper.classList.remove("expanded");
          if (facultyCategory) {
            facultyCategory.required = false;
            facultyCategory.value = "";
          }
          
          if (facultyDesignationGroup) facultyDesignationGroup.classList.remove("expanded");
          if (facultyDesignation) {
            facultyDesignation.required = false;
            facultyDesignation.value = "";
          }
          
          if (groupAcademicFields) groupAcademicFields.classList.remove("expanded");
          if (groupAdministrativeFields) groupAdministrativeFields.classList.remove("expanded");
          if (groupSupportFields) groupSupportFields.classList.remove("expanded");
          
          // Hide container displays after transition
          setTimeout(() => {
            if (roleSelect.value !== "faculty") {
              facultyDynamicWrapper.style.display = "none";
              if (facultyDesignationGroup) facultyDesignationGroup.style.display = "none";
              if (groupAcademicFields) groupAcademicFields.style.display = "none";
              if (groupAdministrativeFields) groupAdministrativeFields.style.display = "none";
              if (groupSupportFields) groupSupportFields.style.display = "none";
            }
          }, 500);

          clearRequiredAndValues(academicInputs);
          clearRequiredAndValues(administrativeInputs);
          clearRequiredAndValues(supportInputs);
        }
      });
    }

    if (facultyCategory && facultyDesignation && facultyDesignationGroup) {
      facultyCategory.addEventListener("change", () => {
        const category = facultyCategory.value;
        
        // Populate designation choices dynamically
        facultyDesignation.innerHTML = '<option value="" disabled selected hidden></option>';
        const options = designOptions[category] || [];
        options.forEach(opt => {
          const optionEl = document.createElement("option");
          optionEl.value = opt.toLowerCase().replace(/\s+/g, "_");
          optionEl.textContent = opt;
          facultyDesignation.appendChild(optionEl);
        });
        facultyDesignation.value = "";
        
        if (category) {
          // Show designation field with expand transition
          facultyDesignationGroup.style.display = "block";
          facultyDesignationGroup.offsetHeight; // force reflow
          facultyDesignationGroup.classList.add("expanded");
          facultyDesignation.required = true;
        } else {
          facultyDesignationGroup.classList.remove("expanded");
          facultyDesignation.required = false;
          setTimeout(() => {
            if (facultyCategory.value !== category) {
              facultyDesignationGroup.style.display = "none";
            }
          }, 450);
        }

        // Manage additional category-specific dynamic fields
        const categoriesMap = {
          academic: {
            container: groupAcademicFields,
            inputs: academicInputs,
            others: [
              { container: groupAdministrativeFields, inputs: administrativeInputs },
              { container: groupSupportFields, inputs: supportInputs }
            ]
          },
          administrative: {
            container: groupAdministrativeFields,
            inputs: administrativeInputs,
            others: [
              { container: groupAcademicFields, inputs: academicInputs },
              { container: groupSupportFields, inputs: supportInputs }
            ]
          },
          support: {
            container: groupSupportFields,
            inputs: supportInputs,
            others: [
              { container: groupAcademicFields, inputs: academicInputs },
              { container: groupAdministrativeFields, inputs: administrativeInputs }
            ]
          }
        };

        const activeConfig = categoriesMap[category];
        
        if (activeConfig) {
          // First display the target container
          if (activeConfig.container) {
            activeConfig.container.style.display = "block";
            activeConfig.container.offsetHeight; // force reflow
            activeConfig.container.classList.add("expanded");
          }
          setRequired(activeConfig.inputs, true);

          // Collapse others
          activeConfig.others.forEach(other => {
            if (other.container) {
              other.container.classList.remove("expanded");
              setTimeout(() => {
                if (facultyCategory.value !== category) {
                  other.container.style.display = "none";
                }
              }, 450);
            }
            clearRequiredAndValues(other.inputs);
          });
        } else {
          // Collapse all
          [groupAcademicFields, groupAdministrativeFields, groupSupportFields].forEach(c => {
            if (c) {
              c.classList.remove("expanded");
              setTimeout(() => {
                if (!facultyCategory.value) {
                  c.style.display = "none";
                }
              }, 450);
            }
          });
          clearRequiredAndValues(academicInputs);
          clearRequiredAndValues(administrativeInputs);
          clearRequiredAndValues(supportInputs);
        }
      });
    }

    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("registerName").value;
      const email = document.getElementById("registerEmail").value.trim().toLowerCase();
      const password = document.getElementById("registerPassword").value;
      const confirmPassword = document.getElementById("registerConfirmPassword").value;
      const role = roleSelect.options[roleSelect.selectedIndex].text;
      const roleVal = roleSelect.value;
      const institution = document.getElementById("registerInstitution").value;

      if (password !== confirmPassword) {
        showFloatingAlert("Passwords do not match. Please verify your passwords.");
        return;
      }

      registerSubmitBtn.disabled = true;
      const originalText = registerSubmitBtn.innerHTML;
      registerSubmitBtn.innerHTML = `<span>CREATING...</span>`;
      registerSubmitBtn.style.opacity = "0.8";

      // Enforce strict role-based access control for HR/Admin registration
      if (roleVal === "admin") {
        showFloatingAlert("Registration denied: HR/Admin accounts are pre-configured. Please log in directly.");
        registerSubmitBtn.disabled = false;
        registerSubmitBtn.innerHTML = originalText;
        registerSubmitBtn.style.opacity = "1";
        return;
      }

      // Hash the password securely
      const hashedPassword = await hashPassword(password);

      // Save user account in mock local storage database
      let users = [];
      try {
        users = JSON.parse(localStorage.getItem("edureward_users") || "[]");
        if (!Array.isArray(users)) users = [];
      } catch (err) {
        users = [];
      }

      // Check if email already exists
      if (users.some(u => u.email === email)) {
        showFloatingAlert("Registration failed: Email is already registered.");
        registerSubmitBtn.disabled = false;
        registerSubmitBtn.innerHTML = originalText;
        registerSubmitBtn.style.opacity = "1";
        return;
      }

      const userObj = {
        name,
        email: email,
        password: hashedPassword,
        role: roleVal,
        institution,
        status: "active",
        rewardWallet: 0,
        isCustomUser: true
      };

      // Extract dynamic faculty fields if role is Faculty Staff
      if (roleVal === "faculty") {
        const catVal = facultyCategory.value;
        const desText = facultyDesignation.options[facultyDesignation.selectedIndex]?.text || "";
        
        userObj.facultyCategory = facultyCategory.options[facultyCategory.selectedIndex]?.text || "";
        userObj.facultyDesignation = desText;

        if (catVal === "academic") {
          userObj.department = document.getElementById("registerFacultyDept").value;
          userObj.specialization = document.getElementById("registerFacultySpecialization").value;
          userObj.employeeId = document.getElementById("registerFacultyEmpId").value;
          userObj.experience = document.getElementById("registerFacultyExperience").value;
        } else if (catVal === "administrative") {
          userObj.department = document.getElementById("registerAdminDept").value;
          userObj.employeeId = document.getElementById("registerAdminEmpId").value;
          userObj.responsibilityArea = document.getElementById("registerAdminResponsibility").value;
        } else if (catVal === "support") {
          userObj.workArea = document.getElementById("registerSupportWorkArea").value;
          userObj.shiftTiming = document.getElementById("registerSupportShift").value;
          userObj.supervisorName = document.getElementById("registerSupportSupervisor").value;
        }
      }

      users.push(userObj);
      localStorage.setItem("edureward_users", JSON.stringify(users));

      setTimeout(() => {
        registerSubmitBtn.innerHTML = `<span>ACCOUNT CREATED ✓</span>`;
        registerSubmitBtn.style.background = "#10B981"; // success green
        registerSubmitBtn.style.boxShadow = "0 6px 20px rgba(16, 185, 129, 0.4)";

        // Reset input
        registerForm.reset();

        // Collapse dynamic sections smoothly
        if (facultyDynamicWrapper) facultyDynamicWrapper.classList.remove("expanded");
        if (facultyDesignationGroup) facultyDesignationGroup.classList.remove("expanded");
        if (groupAcademicFields) groupAcademicFields.classList.remove("expanded");
        if (groupAdministrativeFields) groupAdministrativeFields.classList.remove("expanded");
        if (groupSupportFields) groupSupportFields.classList.remove("expanded");
        
        setTimeout(() => {
          initFacultyFields();
        }, 500);

        clearRequiredAndValues(academicInputs);
        clearRequiredAndValues(administrativeInputs);
        clearRequiredAndValues(supportInputs);

        // Show floating feedback alert using integrated toast system
        showFloatingAlert(`Welcome, ${name}! Your account as a ${role} at "${institution}" was successfully created. Please sign in.`);

        // Reset button back to normal after a short delay and close modal
        setTimeout(() => {
          // Revert hash back to sign in screen
          window.location.hash = "#login";
          
          setTimeout(() => {
            registerSubmitBtn.disabled = false;
            registerSubmitBtn.innerHTML = originalText;
            registerSubmitBtn.style.background = "linear-gradient(135deg, var(--gold-primary) 0%, var(--gold-accent) 100%)";
            registerSubmitBtn.style.boxShadow = "0 4px 15px rgba(217, 119, 6, 0.15)";
            registerSubmitBtn.style.opacity = "1";
          }, 300);
        }, 2000);
      }, 1500);
    });
  }

  // Functional Sign-In form handling with Student Dashboard Redirection
  const loginForm = document.getElementById("authLoginForm");
  const loginSubmitBtn = loginForm ? loginForm.querySelector("button[type='submit']") : null;

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("loginEmail").value.trim().toLowerCase();
      const password = document.getElementById("loginPassword").value;

      if (!email || !password) {
        showFloatingAlert("Please enter your email and password.");
        return;
      }

      // Check registered users list
      const users = JSON.parse(localStorage.getItem("edureward_users") || "[]");
      const matchedUser = users.find(u => u.email === email);

      if (!matchedUser) {
        showFloatingAlert("Account not found. Please register first.");
        return;
      }

      // Hash input password and verify
      const hashedInput = await hashPassword(password);
      if (matchedUser.password !== hashedInput) {
        showFloatingAlert("Incorrect password.");
        return;
      }

      const userName = matchedUser.name;
      const userRole = matchedUser.role;
      const userInstitution = matchedUser.institution;

      // ENFORCE ROLE-BASED ACCESS CONTROL (NOBODY OTHER THAN SHUBHAM CAN ACCESS ADMIN)
      if (userRole === "admin" && email !== "shubhampolist151104@gmail.com") {
        showFloatingAlert("Access Denied: Administrative access is restricted to the pre-authorized account only.");
        return;
      }

      // If user is a student, redirect to the premium Student Dashboard
      if (userRole === "student") {
        // Save current student session
        localStorage.setItem("current_student_session", JSON.stringify({
          name: userName,
          email: email,
          institution: userInstitution
        }));

        if (loginSubmitBtn) {
          loginSubmitBtn.disabled = true;
          const originalText = loginSubmitBtn.innerHTML;
          loginSubmitBtn.innerHTML = `<span>VERIFYING...</span>`;
          loginSubmitBtn.style.opacity = "0.8";

          setTimeout(() => {
            loginSubmitBtn.innerHTML = `<span>SUCCESS ✓</span>`;
            loginSubmitBtn.style.background = "#10B981"; // success green
            loginSubmitBtn.style.boxShadow = "0 6px 20px rgba(16, 185, 129, 0.4)";

            showFloatingAlert(`Welcome back, ${userName}! Opening your Student Dashboard...`);

            setTimeout(() => {
              window.location.href = "student-dashboard.html";
            }, 1200);
          }, 1000);
        } else {
          window.location.href = "student-dashboard.html";
        }
      } else if (userRole === "admin") {
        // Save current admin session
        localStorage.setItem("current_admin_session", JSON.stringify({
          name: userName,
          email: email,
          institution: userInstitution
        }));

        if (loginSubmitBtn) {
          loginSubmitBtn.disabled = true;
          const originalText = loginSubmitBtn.innerHTML;
          loginSubmitBtn.innerHTML = `<span>VERIFYING...</span>`;
          loginSubmitBtn.style.opacity = "0.8";

          setTimeout(() => {
            loginSubmitBtn.innerHTML = `<span>SUCCESS ✓</span>`;
            loginSubmitBtn.style.background = "#10B981"; // success green
            loginSubmitBtn.style.boxShadow = "0 6px 20px rgba(16, 185, 129, 0.4)";

            showFloatingAlert(`Welcome back, ${userName}! Opening your HR/Admin Dashboard...`);

            setTimeout(() => {
              window.location.href = "admin-dashboard.html";
            }, 1200);
          }, 1000);
        } else {
          window.location.href = "admin-dashboard.html";
        }
      } else if (userRole === "faculty") {
        // Save current faculty session with full profile data
        const facultySessionData = {
          name: userName,
          email: email,
          institution: userInstitution
        };

        // Enrich session with registration profile data if available
        facultySessionData.facultyCategory = matchedUser.facultyCategory || "";
        facultySessionData.facultyDesignation = matchedUser.facultyDesignation || "";
        facultySessionData.department = matchedUser.department || "";
        facultySessionData.specialization = matchedUser.specialization || "";
        facultySessionData.employeeId = matchedUser.employeeId || "";
        facultySessionData.experience = matchedUser.experience || "";
        facultySessionData.responsibilityArea = matchedUser.responsibilityArea || "";
        facultySessionData.workArea = matchedUser.workArea || "";
        facultySessionData.shiftTiming = matchedUser.shiftTiming || "";
        facultySessionData.supervisorName = matchedUser.supervisorName || "";

        localStorage.setItem("current_faculty_session", JSON.stringify(facultySessionData));

        // Determine faculty category for dashboard routing
        const facultyCategory = matchedUser.facultyCategory || "";
        const isAcademicStaff = facultyCategory === "Academic Staff";
        const isAdminStaff = facultyCategory === "Administrative Staff";
        const isSupportStaff = facultyCategory === "Support Staff";

        // Determine target dashboard and message
        let targetDashboard = "faculty-dashboard.html";
        let welcomeMsg = `Welcome back, ${userName}! Signed in as Faculty Staff.`;

        if (isAcademicStaff) {
          targetDashboard = "faculty-dashboard.html";
          welcomeMsg = `Welcome back, ${userName}! Opening your Academic Staff Dashboard...`;
        } else if (isAdminStaff) {
          targetDashboard = "admin-staff-dashboard.html";
          welcomeMsg = `Welcome back, ${userName}! Opening your Administrative Staff Dashboard...`;
        } else if (isSupportStaff) {
          targetDashboard = "support-staff-dashboard.html";
          welcomeMsg = `Welcome back, ${userName}! Opening your Support Staff Dashboard...`;
        }

        if (loginSubmitBtn) {
          loginSubmitBtn.disabled = true;
          const originalText = loginSubmitBtn.innerHTML;
          loginSubmitBtn.innerHTML = `<span>VERIFYING...</span>`;
          loginSubmitBtn.style.opacity = "0.8";

          setTimeout(() => {
            loginSubmitBtn.innerHTML = `<span>SUCCESS ✓</span>`;
            loginSubmitBtn.style.background = "#10B981";
            loginSubmitBtn.style.boxShadow = "0 6px 20px rgba(16, 185, 129, 0.4)";

            showFloatingAlert(welcomeMsg);
            setTimeout(() => {
              window.location.href = targetDashboard;
            }, 1200);
          }, 1000);
        } else {
          window.location.href = targetDashboard;
        }
      }
    });
  }

  /* --- 7. PREMIUM LIGHT & DARK THEME TOGGLE --- */
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
      const newTheme = currentTheme === "dark" ? "light" : "dark";
      
      // Set the global theme attribute
      document.documentElement.setAttribute("data-theme", newTheme);
      
      // Persist in localStorage
      localStorage.setItem("theme", newTheme);
      
      // Refresh Lucide Icons (in case redraw is needed)
      if (typeof lucide !== "undefined") {
        lucide.createIcons();
      }
    });
  }

});
