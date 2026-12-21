(function () {
  "use strict";

  const state = { data: null, activeCategory: "全部", query: "" };
  const searchInput = document.querySelector("#search");
  const clearButton = document.querySelector("#clear-search");
  const featuredSection = document.querySelector("#featured-section");
  const featuredGrid = document.querySelector("#featured-grid");
  const categoryButtons = document.querySelector("#category-buttons");
  const categorySections = document.querySelector("#category-sections");
  const searchResults = document.querySelector("#search-results");
  const searchGrid = document.querySelector("#search-grid");
  const searchCount = document.querySelector("#search-count");
  const emptyState = document.querySelector("#empty-state");
  const cardTemplate = document.querySelector("#resource-card-template");

  const dateAtTaipei = (value, endOfDay) => {
    if (!value) return null;
    return new Date(`${value}T${endOfDay ? "23:59:59" : "00:00:00"}+08:00`);
  };

  const isActive = (item) => {
    const now = new Date();
    const start = dateAtTaipei(item.startDate, false);
    const end = dateAtTaipei(item.endDate, true);
    return (!start || now >= start) && (!end || now <= end);
  };

  const normalize = (value) => String(value || "").toLocaleLowerCase("zh-Hant").replace(/\s+/g, "");

  // Hand-drawn atlas: row-major cells, six columns and six rows.
  const pencilNames = [
    "Google Classroom", "Google 雲端硬碟", "因材網", "布可星球", "品學堂", "學生認證系統",
    "億載圖書館", "數位閱讀平台", "圖書館電子書庫", "臺南市 Hami 書城", "適性閱讀", "教育大市集",
    "科技化評量", "學生基本學習能力施測", "因雄崛起", "翰林全國師生網", "均一教育平台", "學習吧",
    "PaGamO", "學生自主學習量表", "電腦課學習平台", "Scratch 線上版", "Draw.io 流程圖", "花蓮打字網",
    "智慧魔鏡・臺南 AI 課程", "e-Game 學習樂園", "校園生活問卷", "學生心理困擾問卷", "全民資安素養自評", "人權環境評估",
    "114 健康促進問卷", "申請頒獎", "班級網頁", "億載兒童報", "校園行動載具管理規範"
  ];
  const createCard = (item) => {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.href = item.url;
    card.setAttribute("aria-label", `${item.name}（另開新視窗）`);
    const iconBox = card.querySelector(".card-icon");
    const fallbackIcon = item.icon || "🔗";
    const pencilIndex = pencilNames.indexOf(item.name);
    if (pencilIndex >= 0) {
      iconBox.classList.add("pencil-icon");
      iconBox.style.backgroundPosition = `${(pencilIndex % 6) * 20}% ${Math.floor(pencilIndex / 6) * 20}%`;
    } else if (item.iconUrl && item.iconStyle === "pencil") {
      iconBox.classList.add("pencil-icon");
      iconBox.style.backgroundImage = `url("${item.iconUrl}")`;
      iconBox.style.backgroundSize = "contain";
      iconBox.style.backgroundPosition = "center";
    } else if (item.iconUrl) {
      const image = document.createElement("img");
      image.src = item.iconUrl;
      image.alt = "";
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      image.addEventListener("error", () => {
        image.remove();
        iconBox.textContent = fallbackIcon;
      }, { once: true });
      iconBox.append(image);
    } else {
      iconBox.textContent = fallbackIcon;
    }
    card.querySelector(".card-title").textContent = item.name;
    card.querySelector(".card-description").textContent = item.description || "前往學習平台";
    if (item.badge) {
      const badge = card.querySelector(".card-badge");
      badge.textContent = item.badge;
      badge.hidden = false;
    }
    return card;
  };

  const renderGrid = (target, items) => {
    target.replaceChildren(...items.map(createCard));
  };

  const renderCategoryButtons = () => {
    if (categoryButtons.children.length) {
      categoryButtons.querySelectorAll("button").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.textContent === state.activeCategory));
      });
      return;
    }
    const labels = ["全部", ...state.data.categories.map((category) => category.name)];
    categoryButtons.replaceChildren(...labels.map((label) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "category-button";
      button.textContent = label;
      button.setAttribute("aria-pressed", String(label === state.activeCategory));
      button.addEventListener("click", () => {
        state.activeCategory = label;
        state.query = "";
        searchInput.value = "";
        clearButton.hidden = true;
        render();
        // Keep keyboard focus on the chosen category; do not force scrolling.
      });
      return button;
    }));
  };

  const renderSections = (items) => {
    const selected = state.activeCategory === "全部"
      ? state.data.categories
      : state.data.categories.filter((category) => category.name === state.activeCategory);

    const sections = selected.map((category) => {
      const categoryItems = items.filter((item) => item.category === category.name && (!item.featured || state.activeCategory !== "全部"));
      if (!categoryItems.length) return null;
      const section = document.createElement("section");
      section.className = "content-section";
      section.innerHTML = `<div class="section-heading"><div><p class="section-kicker">${category.subtitle}</p><h2>${category.name}</h2></div><span class="section-note">${categoryItems.length} 個入口</span></div><div class="resource-grid"></div>`;
      renderGrid(section.querySelector(".resource-grid"), categoryItems);
      return section;
    }).filter(Boolean);

    categorySections.replaceChildren(...sections);
  };

  const renderSearch = (items) => {
    const query = normalize(state.query);
    const matched = items.filter((item) => normalize([item.name, item.description, item.category, ...(item.tags || [])].join(" ")).includes(query));
    searchCount.textContent = `${matched.length} 個結果`;
    renderGrid(searchGrid, matched);
    emptyState.hidden = matched.length > 0;
  };

  const render = () => {
    const activeItems = state.data.links.filter(isActive);
    renderCategoryButtons();
    const searching = Boolean(state.query.trim());
    featuredSection.hidden = searching || state.activeCategory !== "全部";
    categorySections.hidden = searching;
    searchResults.hidden = !searching;

    if (searching) {
      renderSearch(activeItems);
    } else {
      renderGrid(featuredGrid, activeItems.filter((item) => item.featured));
      renderSections(activeItems);
    }
  };

  searchInput.addEventListener("input", (event) => {
    state.query = event.target.value;
    clearButton.hidden = !state.query;
    render();
  });

  clearButton.addEventListener("click", () => {
    state.query = "";
    searchInput.value = "";
    clearButton.hidden = true;
    searchInput.focus();
    render();
  });

  fetch("links.json", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("無法載入連結資料");
      return response.json();
    })
    .then((data) => {
      state.data = data;
      document.querySelector("#last-updated").textContent = data.updatedAt || "—";
      render();
    })
    .catch(() => {
      featuredSection.hidden = true;
      categorySections.innerHTML = '<div class="empty-state"><span aria-hidden="true">⚠️</span><h3>連結資料暫時無法載入</h3><p>請稍後再試，或通知資訊組。</p></div>';
    });
})();
