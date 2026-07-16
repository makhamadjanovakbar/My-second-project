// WanderGlow — Логика интерактивного приложения

document.addEventListener("DOMContentLoaded", () => {
  // === 1. ИНИЦИАЛИЗАЦИЯ СОСТОЯНИЯ ===
  let state = {
    selectedCountry: "all",
    selectedVibe: "all",
    searchQuery: "",
    sortBy: "rating",
    itinerary: JSON.parse(localStorage.getItem("wanderglow_itinerary")) || [],
    currentOpenPlaceId: null,
  };

  // === 2. НАХОЖДЕНИЕ DOM ЭЛЕМЕНТОВ ===
  const elements = {
    header: document.getElementById("site-header"),
    searchInput: document.getElementById("search-input"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    countriesList: document.getElementById("countries-list"),
    placesContainer: document.getElementById("places-container"),
    resultsCount: document.getElementById("results-count"),
    sortSelect: document.getElementById("sort-select"),
    
    // Вкладки навигации
    btnExplore: document.getElementById("btn-explore"),
    btnMap: document.getElementById("btn-map"),
    btnPlanner: document.getElementById("btn-planner"),
    
    // Секции
    secExplorer: document.getElementById("main-explorer"),
    secMap: document.getElementById("interactive-map-section"),
    secItinerary: document.getElementById("itinerary-section"),
    heroBanner: document.getElementById("hero-banner"),
    
    // Планировщик
    itineraryItems: document.getElementById("itinerary-items"),
    itineraryEmpty: document.getElementById("itinerary-empty"),
    itineraryBadge: document.getElementById("itinerary-badge"),
    goExploreBtn: document.getElementById("go-explore-btn"),
    clearAllItinerary: document.getElementById("clear-all-itinerary"),
    statCountries: document.getElementById("stat-countries"),
    statPlaces: document.getElementById("stat-places"),
    statDuration: document.getElementById("stat-duration"),
    statBudget: document.getElementById("stat-budget"),
    timelineConnector: document.getElementById("timeline-connector"),
    btnExportTxt: document.getElementById("btn-export-pdf"),
    btnShare: document.getElementById("btn-share-itinerary"),
    toastMessage: document.getElementById("toast-message"),
    
    // Детальный Драуэр
    drawer: document.getElementById("detail-drawer"),
    drawerOverlay: document.getElementById("drawer-overlay"),
    closeDrawerBtn: document.getElementById("close-drawer-btn"),
    drawerImg: document.getElementById("drawer-img"),
    drawerTitle: document.getElementById("drawer-title"),
    drawerCountryBadge: document.getElementById("drawer-country-badge"),
    drawerDesc: document.getElementById("drawer-desc"),
    drawerBestTime: document.getElementById("drawer-best-time"),
    drawerChecklist: document.getElementById("drawer-checklist-items"),
    drawerAddBtn: document.getElementById("drawer-add-itinerary-btn"),
    metricRating: document.getElementById("metric-rating"),
    metricDuration: document.getElementById("metric-duration"),
    metricCost: document.getElementById("metric-cost"),
    
    // 3D Карточка героя
    hero3DCard: document.getElementById("hero-3d-card"),
    heroCardImg: document.getElementById("hero-card-img"),
    heroCardTitle: document.getElementById("hero-card-title"),
    heroCardDesc: document.getElementById("hero-card-desc"),
    heroCardExploreBtn: document.getElementById("hero-card-explore-btn")
  };

  // === 3. НАСТРОЙКА ХОЛСТА ЧАСТИЦ (HTML5 CANVAS PARTICLES) ===
  const initParticles = () => {
    const canvas = document.getElementById("particles-canvas");
    const ctx = canvas.getContext("2d");
    let particlesArray = [];
    
    // Ресайз
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Координаты мыши
    const mouse = {
      x: null,
      y: null,
      radius: 120
    };
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.x;
      mouse.y = e.y;
    });

    // Класс частицы
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2.5 + 0.5;
        this.speedX = Math.random() * 0.3 - 0.15;
        this.speedY = Math.random() * 0.3 - 0.15;
        this.color = this.getRandomColor();
      }

      getRandomColor() {
        const colors = [
          "rgba(0, 240, 255, 0.15)", // Cyan
          "rgba(255, 0, 127, 0.12)", // Magenta
          "rgba(112, 0, 255, 0.15)", // Purple
          "rgba(0, 255, 135, 0.1)"   // Emerald
        ];
        return colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Отскок от краев
        if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
        if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;

        // Отталкивание мышью
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.hypot(dx, dy);
        if (distance < mouse.radius) {
          const force = (mouse.radius - distance) / mouse.radius;
          const directionX = dx / distance;
          const directionY = dy / distance;
          this.x -= directionX * force * 1.5;
          this.y -= directionY * force * 1.5;
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fill();
      }
    }

    const init = () => {
      particlesArray = [];
      const numberOfParticles = Math.min(Math.floor((canvas.width * canvas.height) / 16000), 120);
      for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesArray.forEach(p => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animate);
    };

    init();
    animate();
    window.addEventListener("resize", init);
  };
  initParticles();

  // === 4. ЭФФЕКТ НАВЕДЕНИЯ 3D-КАРТОЧКИ В ГЕРОЕ ===
  if (elements.hero3DCard) {
    elements.hero3DCard.addEventListener("mousemove", (e) => {
      const rect = elements.hero3DCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const xPercent = (x / rect.width - 0.5) * 20; // Угол наклона по X
      const yPercent = (y / rect.height - 0.5) * -20; // Угол наклона по Y
      
      elements.hero3DCard.querySelector(".visual-card-inner").style.transform = 
        `rotateY(${xPercent}deg) rotateX(${yPercent}deg)`;
    });

    elements.hero3DCard.addEventListener("mouseleave", () => {
      elements.hero3DCard.querySelector(".visual-card-inner").style.transform = 
        `rotateY(0deg) rotateX(0deg)`;
    });
  }

  // === 5. ОТРИСОВКА КАРУСЕЛИ СТРАН ===
  const renderCountries = () => {
    // Очистим, кроме первого дефолтного элемента "Все страны"
    const allCountryCard = elements.countriesList.querySelector('[data-country="all"]');
    elements.countriesList.innerHTML = "";
    elements.countriesList.appendChild(allCountryCard);

    travelData.countries.forEach(country => {
      const card = document.createElement("div");
      card.className = "country-card";
      card.setAttribute("data-country", country.id);
      if (state.selectedCountry === country.id) {
        card.classList.add("active");
      }

      card.innerHTML = `
        <div class="country-card-bg" style="background: url('${country.bgImage}'); background-size: cover; background-position: center;"></div>
        <div class="country-card-info">
          <span class="country-flag">${country.flag}</span>
          <h4>${country.name}</h4>
          <p>${country.description}</p>
        </div>
        <div class="active-glow"></div>
      `;

      card.addEventListener("click", () => {
        selectCountry(country.id);
      });

      elements.countriesList.appendChild(card);
    });
  };

  const selectCountry = (countryId) => {
    state.selectedCountry = countryId;
    
    // Обновляем активность в DOM
    document.querySelectorAll(".country-card").forEach(card => {
      if (card.getAttribute("data-country") === countryId) {
        card.classList.add("active");
      } else {
        card.classList.remove("active");
      }
    });

    // Синхронизируем с маркерами на интерактивной карте
    document.querySelectorAll(".map-marker").forEach(marker => {
      if (marker.getAttribute("data-country") === countryId) {
        marker.querySelector(".core").setAttribute("r", "8");
        marker.querySelector(".core").setAttribute("fill", "#ff007f");
      } else {
        marker.querySelector(".core").setAttribute("r", "5");
        const origColor = marker.querySelector(".ping").getAttribute("fill");
        marker.querySelector(".core").setAttribute("fill", origColor);
      }
    });

    renderPlaces();
  };

  // === 6. ОТРИСОВКА СЕТКИ МЕСТ ===
  const renderPlaces = () => {
    elements.placesContainer.innerHTML = "";

    // Фильтрация
    let filtered = travelData.places.filter(place => {
      const matchCountry = (state.selectedCountry === "all" || place.countryId === state.selectedCountry);
      const matchVibe = (state.selectedVibe === "all" || place.vibe === state.selectedVibe);
      
      const searchLower = state.searchQuery.toLowerCase();
      const placeCountry = travelData.countries.find(c => c.id === place.countryId);
      const countryName = placeCountry ? placeCountry.name : "";
      
      const matchSearch = !state.searchQuery || 
        place.name.toLowerCase().includes(searchLower) ||
        place.shortDesc.toLowerCase().includes(searchLower) ||
        countryName.toLowerCase().includes(searchLower) ||
        place.description.toLowerCase().includes(searchLower);

      return matchCountry && matchVibe && matchSearch;
    });

    // Сортировка
    filtered.sort((a, b) => {
      if (state.sortBy === "rating") {
        return b.rating - a.rating;
      } else if (state.sortBy === "name") {
        return a.name.localeCompare(b.name);
      } else if (state.sortBy === "duration") {
        // Конвертируем строки типа "1-2 дня" или "4 часа" в число
        const getHours = (str) => {
          if (str.includes("час")) return parseInt(str) || 0;
          if (str.includes("ден") || str.includes("дня") || str.includes("дней")) {
            return (parseInt(str) || 1) * 24;
          }
          return 0;
        };
        return getHours(a.duration) - getHours(b.duration);
      }
      return 0;
    });

    elements.resultsCount.textContent = filtered.length;

    if (filtered.length === 0) {
      elements.placesContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">🔍</div>
          <h4>Ничего не найдено</h4>
          <p>Попробуйте смягчить условия поиска или переключить категорию вайба.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(place => {
      const placeCountry = travelData.countries.find(c => c.id === place.countryId);
      const countryFlag = placeCountry ? placeCountry.flag : "";
      const countryName = placeCountry ? placeCountry.name : "";

      const card = document.createElement("article");
      card.className = "place-card";
      card.innerHTML = `
        <img src="${place.image}" alt="${place.name}" class="place-card-img" loading="lazy">
        <div class="place-card-content">
          <div class="place-badge-row">
            <span class="place-vibe-tag vibe-${place.vibe}">${getVibeNameRu(place.vibe)}</span>
            <span class="place-rating">⭐ ${place.rating.toFixed(1)}</span>
          </div>
          <h3>${place.name}</h3>
          <p class="place-card-desc">${place.shortDesc}</p>
          <div class="place-card-meta">
            <span>📍 ${countryFlag} ${countryName}</span>
            <span>⏳ ${place.duration}</span>
          </div>
        </div>
      `;

      card.addEventListener("click", () => {
        openDetailDrawer(place.id);
      });

      elements.placesContainer.appendChild(card);
    });
  };

  const getVibeNameRu = (vibe) => {
    const vibes = {
      nature: "Природа",
      culture: "Культура",
      history: "История",
      adventure: "Приключения",
      chill: "Релакс"
    };
    return vibes[vibe] || vibe;
  };

  // === 7. ИНТЕРАКТИВНЫЙ ДРАУЭР ДЕТАЛЕЙ ===
  const openDetailDrawer = (placeId) => {
    const place = travelData.places.find(p => p.id === placeId);
    if (!place) return;

    state.currentOpenPlaceId = placeId;
    const country = travelData.countries.find(c => c.id === place.countryId);

    // Заполнение DOM
    elements.drawerImg.src = place.image;
    elements.drawerImg.alt = place.name;
    elements.drawerTitle.textContent = place.name;
    elements.drawerCountryBadge.textContent = `${country.flag} ${country.name}`;
    elements.drawerDesc.textContent = place.description;
    elements.drawerBestTime.textContent = place.bestTime;
    
    elements.metricRating.textContent = place.rating.toFixed(1);
    elements.metricDuration.textContent = place.duration;
    elements.metricCost.textContent = place.cost;

    // Отрисовка чеклиста дел
    elements.drawerChecklist.innerHTML = "";
    
    // Получаем текущие данные чеклиста для этого места из маршрута
    const itineraryItem = state.itinerary.find(item => item.id === placeId);
    const completedTasks = itineraryItem ? (itineraryItem.completedTasks || []) : [];

    place.checklist.forEach((task, index) => {
      const isChecked = completedTasks.includes(index);
      
      const li = document.createElement("li");
      li.className = `checklist-item ${isChecked ? 'checked' : ''}`;
      li.innerHTML = `
        <input type="checkbox" id="task-${index}" ${isChecked ? 'checked' : ''}>
        <label class="checklist-text" for="task-${index}">${task}</label>
      `;

      // Клик по чекбоксу
      const checkbox = li.querySelector("input");
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          li.classList.add("checked");
          markTaskComplete(placeId, index, true);
        } else {
          li.classList.remove("checked");
          markTaskComplete(placeId, index, false);
        }
      });

      // Клик по всей строчке для удобства
      li.addEventListener("click", (e) => {
        if (e.target !== checkbox && e.target.tagName !== "LABEL") {
          checkbox.checked = !checkbox.checked;
          checkbox.dispatchEvent(new Event("change"));
        }
      });

      elements.drawerChecklist.appendChild(li);
    });

    // Состояние кнопки добавления в маршрут
    updateDrawerAddButtonState(placeId);

    // Показываем драуэр
    elements.drawer.classList.add("active");
    elements.drawerOverlay.classList.add("active");
    document.body.style.overflow = "hidden"; // Блокируем скролл фона
  };

  const closeDetailDrawer = () => {
    elements.drawer.classList.remove("active");
    elements.drawerOverlay.classList.remove("active");
    document.body.style.overflow = ""; // Разблокируем скролл фона
    state.currentOpenPlaceId = null;
  };

  const updateDrawerAddButtonState = (placeId) => {
    const isAdded = state.itinerary.some(item => item.id === placeId);
    if (isAdded) {
      elements.drawerAddBtn.textContent = "Удалить из маршрута";
      elements.drawerAddBtn.classList.add("added");
    } else {
      elements.drawerAddBtn.textContent = "Добавить в маршрут";
      elements.drawerAddBtn.classList.remove("added");
    }
  };

  // Чеклист задач
  const markTaskComplete = (placeId, taskIndex, isComplete) => {
    const itemIndex = state.itinerary.findIndex(item => item.id === placeId);
    if (itemIndex === -1) return; // Если не добавлено в маршрут, не храним прогресс чеклиста

    if (!state.itinerary[itemIndex].completedTasks) {
      state.itinerary[itemIndex].completedTasks = [];
    }

    if (isComplete) {
      if (!state.itinerary[itemIndex].completedTasks.includes(taskIndex)) {
        state.itinerary[itemIndex].completedTasks.push(taskIndex);
      }
    } else {
      state.itinerary[itemIndex].completedTasks = state.itinerary[itemIndex].completedTasks.filter(idx => idx !== taskIndex);
    }

    saveItinerary();
    renderItinerary();
  };

  // Добавление / удаление из маршрута через кнопку Драуэра
  elements.drawerAddBtn.addEventListener("click", () => {
    if (!state.currentOpenPlaceId) return;
    
    const placeId = state.currentOpenPlaceId;
    const isAdded = state.itinerary.some(item => item.id === placeId);

    if (isAdded) {
      // Удаляем
      state.itinerary = state.itinerary.filter(item => item.id !== placeId);
    } else {
      // Добавляем
      state.itinerary.push({
        id: placeId,
        completedTasks: []
      });
    }

    saveItinerary();
    updateDrawerAddButtonState(placeId);
    renderItinerary();
    
    // Слегка подсветим изменения на вкладке
    elements.btnPlanner.classList.add("pulse-highlight");
    setTimeout(() => elements.btnPlanner.classList.remove("pulse-highlight"), 1000);
  });

  // === 8. УПРАВЛЕНИЕ МАРШРУТОМ (MY ITINERARY) ===
  const saveItinerary = () => {
    localStorage.setItem("wanderglow_itinerary", JSON.stringify(state.itinerary));
    elements.itineraryBadge.textContent = state.itinerary.length;
  };

  const renderItinerary = () => {
    elements.itineraryItems.innerHTML = "";

    if (state.itinerary.length === 0) {
      elements.itineraryEmpty.style.display = "flex";
      elements.statCountries.textContent = "0";
      elements.statPlaces.textContent = "0";
      elements.statDuration.textContent = "~0 дней";
      elements.statBudget.textContent = "—";
      elements.timelineConnector.innerHTML = "";
      return;
    }

    elements.itineraryEmpty.style.display = "none";

    let uniqueCountryIds = new Set();
    let totalDays = 0;
    let budgetLevels = { "Бесплатно": 0, "Низкий": 0, "Средний": 0, "Высокий": 0 };

    // Отрисовываем элементы
    state.itinerary.forEach((itObject, index) => {
      const place = travelData.places.find(p => p.id === itObject.id);
      if (!place) return;

      const country = travelData.countries.find(c => c.id === place.countryId);
      uniqueCountryIds.add(place.countryId);

      // Считаем дни
      const durStr = place.duration;
      if (durStr.includes("день") || durStr.includes("дня") || durStr.includes("дней")) {
        const val = parseInt(durStr) || 1;
        totalDays += val;
      }

      // Считаем бюджет
      const budgetVal = place.cost.includes("Бесплатно") ? "Бесплатно" : place.cost;
      budgetLevels[budgetVal] = (budgetLevels[budgetVal] || 0) + 1;

      // Создаем элемент в списке
      const item = document.createElement("div");
      item.className = "itinerary-item";
      item.innerHTML = `
        <div class="itinerary-item-handle" title="Порядок в маршруте">${index + 1}</div>
        <img src="${place.image}" alt="${place.name}" class="itinerary-item-img">
        <div class="itinerary-item-info">
          <h4>${place.name}</h4>
          <p>${country.flag} ${country.name} • ⏳ ${place.duration}</p>
        </div>
        <div class="itinerary-item-actions">
          <button class="remove-itinerary-btn" data-place-id="${place.id}" title="Убрать из маршрута">&times;</button>
        </div>
      `;

      // Удаление кнопкой-крестиком
      item.querySelector(".remove-itinerary-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        state.itinerary = state.itinerary.filter(it => it.id !== place.id);
        saveItinerary();
        renderItinerary();
        if (state.currentOpenPlaceId === place.id) {
          updateDrawerAddButtonState(place.id);
        }
      });

      // Переход к деталям по клику на карточку в маршруте
      item.addEventListener("click", () => {
        openDetailDrawer(place.id);
      });

      elements.itineraryItems.appendChild(item);
    });

    // Выводим статистику
    elements.statCountries.textContent = uniqueCountryIds.size;
    elements.statPlaces.textContent = state.itinerary.length;
    elements.statDuration.textContent = `~${totalDays || state.itinerary.length * 2} дней`;

    // Определяем доминирующий бюджет
    let maxBudget = "Средний";
    let maxCount = -1;
    for (let key in budgetLevels) {
      if (budgetLevels[key] > maxCount) {
        maxCount = budgetLevels[key];
        maxBudget = key;
      }
    }
    elements.statBudget.textContent = maxBudget;

    // Рисуем графический таймлайн-коннектор
    renderTimeline(uniqueCountryIds);
  };

  const renderTimeline = (uniqueCountryIds) => {
    elements.timelineConnector.innerHTML = "";
    
    state.itinerary.forEach((itObject, index) => {
      const place = travelData.places.find(p => p.id === itObject.id);
      if (!place) return;
      const country = travelData.countries.find(c => c.id === place.countryId);

      const node = document.createElement("div");
      node.className = "timeline-node";
      node.innerHTML = `
        <span class="timeline-flag">${country.flag}</span>
        <div class="timeline-circle"></div>
        <span class="timeline-label" title="${place.name}">${place.name}</span>
      `;
      elements.timelineConnector.appendChild(node);

      // Если это не последний элемент, рисуем соединительную линию
      if (index < state.itinerary.length - 1) {
        const line = document.createElement("div");
        line.className = "timeline-line";
        elements.timelineConnector.appendChild(line);
      }
    });
  };

  // Очистка всего маршрута
  elements.clearAllItinerary.addEventListener("click", () => {
    if (confirm("Вы уверены, что хотите очистить весь спланированный маршрут?")) {
      state.itinerary = [];
      saveItinerary();
      renderItinerary();
      if (state.currentOpenPlaceId) {
        updateDrawerAddButtonState(state.currentOpenPlaceId);
      }
    }
  });

  // === 9. ПОИСК И СОРТИРОВКА ===
  elements.searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    if (state.searchQuery) {
      elements.clearSearchBtn.style.display = "block";
    } else {
      elements.clearSearchBtn.style.display = "none";
    }
    renderPlaces();
  });

  elements.clearSearchBtn.addEventListener("click", () => {
    elements.searchInput.value = "";
    state.searchQuery = "";
    elements.clearSearchBtn.style.display = "none";
    renderPlaces();
  });

  elements.sortSelect.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderPlaces();
  });

  // Фильтр по вайбам в герое
  document.querySelectorAll(".vibe-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".vibe-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      state.selectedVibe = btn.getAttribute("data-vibe");
      renderPlaces();
      
      // Скроллим к списку результатов для удобства
      elements.secExplorer.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // === 10. КЛИКИ ПО КАРТЕ МИРА ===
  document.querySelectorAll(".map-marker").forEach(marker => {
    marker.addEventListener("click", () => {
      const countryId = marker.getAttribute("data-country");
      selectCountry(countryId);
      
      // Переключаемся на секцию Эксплорера и прокручиваем
      switchSection("main-explorer");
      elements.secExplorer.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // === 11. НАВИГАЦИЯ МЕЖДУ СЕКЦИЯМИ ===
  const switchSection = (targetSectionId) => {
    // Скрываем все
    elements.secExplorer.classList.add("hide");
    elements.secMap.classList.add("hide");
    elements.secItinerary.classList.add("hide");
    
    // Показываем нужный
    if (targetSectionId === "main-explorer") {
      elements.secExplorer.classList.remove("hide");
      elements.heroBanner.style.display = "grid";
    } else if (targetSectionId === "interactive-map-section") {
      elements.secMap.classList.remove("hide");
      elements.heroBanner.style.display = "none";
    } else if (targetSectionId === "itinerary-section") {
      elements.secItinerary.classList.remove("hide");
      elements.heroBanner.style.display = "none";
    }

    // Обновляем шапку меню
    document.querySelectorAll(".nav-btn").forEach(btn => {
      if (btn.getAttribute("data-section") === targetSectionId) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });
  };

  // Клик по кнопкам навигации
  document.querySelectorAll(".nav-btn, .footer-nav-link").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const sectionId = btn.getAttribute("data-section");
      switchSection(sectionId);
    });
  });

  elements.goExploreBtn.addEventListener("click", () => {
    switchSection("main-explorer");
  });

  // === 12. ШАПКА ПРИ СКРОЛЛЕ ===
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      elements.header.classList.add("scrolled");
    } else {
      elements.header.classList.remove("scrolled");
    }
  });

  // === 13. ЗАКРЫТИЕ ДРАУЭРА ===
  elements.closeDrawerBtn.addEventListener("click", closeDetailDrawer);
  elements.drawerOverlay.addEventListener("click", closeDetailDrawer);
  
  // Закрытие на клавишу Escape
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDetailDrawer();
    }
  });

  // === 14. ЭКСПОРТ И ШЕРИНГ МАРШРУТА ===
  // Экспорт в текстовый файл
  elements.btnExportTxt.addEventListener("click", () => {
    if (state.itinerary.length === 0) return;

    let textContent = `==================================================\n`;
    textContent += `      WANDERGLOW — ПЛАН ВАШЕГО ПУТЕШЕСТВИЯ       \n`;
    textContent += `==================================================\n\n`;

    state.itinerary.forEach((itObject, index) => {
      const place = travelData.places.find(p => p.id === itObject.id);
      if (!place) return;
      const country = travelData.countries.find(c => c.id === place.countryId);

      textContent += `${index + 1}. ${place.name.toUpperCase()} (${country.name})\n`;
      textContent += `   - Настроение: ${getVibeNameRu(place.vibe)}\n`;
      textContent += `   - Длительность визита: ${place.duration}\n`;
      textContent += `   - Примерный бюджет: ${place.cost}\n`;
      textContent += `   - Лучшее время для поездки: ${place.bestTime}\n`;
      
      const completedTasks = itObject.completedTasks || [];
      if (place.checklist && place.checklist.length > 0) {
        textContent += `   - Ваш чек-лист дел:\n`;
        place.checklist.forEach((task, tIdx) => {
          const done = completedTasks.includes(tIdx) ? "[x]" : "[ ]";
          textContent += `     ${done} ${task}\n`;
        });
      }
      textContent += `\n--------------------------------------------------\n\n`;
    });

    textContent += `Сгенерировано сайтом WanderGlow в 2026 году.\nПриятных открытий и безопасных дорог! 🎒✈️`;

    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "wanderglow-travel-itinerary.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  });

  // Шеринг ссылки
  elements.btnShare.addEventListener("click", () => {
    // В реальном приложении здесь можно сформировать ссылку с query-параметрами
    // Например: wanderglow.com/share?items=fuji,blue-lagoon
    const baseShareUrl = window.location.origin + window.location.pathname;
    const ids = state.itinerary.map(item => item.id).join(",");
    const shareUrl = ids ? `${baseShareUrl}?trip=${ids}` : baseShareUrl;

    navigator.clipboard.writeText(shareUrl).then(() => {
      elements.toastMessage.classList.add("show");
      setTimeout(() => {
        elements.toastMessage.classList.remove("show");
      }, 3000);
    }).catch(err => {
      alert("Не удалось скопировать ссылку в буфер обмена: " + err);
    });
  });

  // Чтение параметров при загрузке (если перешли по ссылке шеринга)
  const parseSharedTrip = () => {
    const params = new URLSearchParams(window.location.search);
    const tripParam = params.get("trip");
    if (tripParam) {
      const placeIds = tripParam.split(",");
      const validItinerary = [];
      placeIds.forEach(id => {
        if (travelData.places.some(p => p.id === id)) {
          validItinerary.push({
            id: id,
            completedTasks: []
          });
        }
      });

      if (validItinerary.length > 0) {
        state.itinerary = validItinerary;
        saveItinerary();
        switchSection("itinerary-section");
      }
    }
  };

  // === 15. ЗАПУСК ИСХОДНОГО СОСТОЯНИЯ ===
  parseSharedTrip();
  renderCountries();
  renderPlaces();
  renderItinerary();
  elements.itineraryBadge.textContent = state.itinerary.length;

  // Интеграция 3D Карточки героя с кликом
  if (elements.heroCardExploreBtn) {
    elements.heroCardExploreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openDetailDrawer("fuji");
    });
  }
  if (elements.hero3DCard) {
    elements.hero3DCard.addEventListener("click", () => {
      openDetailDrawer("fuji");
    });
  }
});
