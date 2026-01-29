document.addEventListener("DOMContentLoaded", () => {
  const navItems = document.querySelectorAll(".nav-item");
  const views = document.querySelectorAll(".view");
  const pageTitle = document.getElementById("page-title");
  const pageSubtitle = document.getElementById("page-subtitle");

  const pageInfo = {
    dashboard: {
      title: "Dashboard",
      subtitle: "Welcome back! Ready to plan your next adventure?",
    },
    holidays: {
      title: "Holidays",
      subtitle: "Explore public holidays around the world",
    },
    events: {
      title: "Events",
      subtitle: "Find concerts, sports, and entertainment",
    },
    weather: {
      title: "Weather",
      subtitle: "Check forecasts for any destination",
    },
    "long-weekends": {
      title: "Long Weekends",
      subtitle: "Find the perfect mini-trip opportunities",
    },
    currency: {
      title: "Currency",
      subtitle: "Convert currencies with live exchange rates",
    },
    "sun-times": {
      title: "Sun Times",
      subtitle: "Check sunrise and sunset times worldwide",
    },
    "my-plans": {
      title: "My Plans",
      subtitle: "Manage your saved trips and plans",
    },
  };

  function showView(viewName) {
    views.forEach((v) => v.classList.add("hidden"));
    document.getElementById(`${viewName}-view`)?.classList.remove("hidden");

    navItems.forEach((i) => i.classList.remove("active"));
    document
      .querySelector(`.nav-item[data-view="${viewName}"]`)
      ?.classList.add("active");

    if (pageInfo[viewName]) {
      pageTitle.textContent = pageInfo[viewName].title;
      pageSubtitle.textContent = pageInfo[viewName].subtitle;
    }

    if (viewName === "holidays") {
      updateHolidaysSection(
        selectedCountryCode,
        selectedCountryName.textContent,
        yearSelect.value
      );
    }
  }

  navItems.forEach((item) =>
    item.addEventListener("click", (e) => {
      e.preventDefault();
      showView(item.dataset.view);
    })
  );

  showView("dashboard");

  const API_KEY = "VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y";
  let selectedCountryCode = null;

  const dropdown = document.getElementById("countryDropdown");
  const selectedCountry = document.getElementById("selectedCountry");
  const dropdownMenu = dropdown.querySelector(".dropdown-menu");
  const countryList = document.getElementById("countryList");
  const searchInput = document.getElementById("countrySearch");
  const citySelect = document.getElementById("global-city");
  const yearSelect = document.getElementById("global-year");

  const selectedDestination = document.getElementById("selected-destination");
  const selectedCountryFlag = document.getElementById("selected-country-flag");
  const selectedCountryName = document.getElementById("selected-country-name");
  const selectedCityName = document.getElementById("selected-city-name");
  const clearBtn = document.getElementById("clear-selection-btn");

  const placeholderDiv = document.querySelector(".country-dashboard");
  const contentDiv = document.getElementById("dashboard-country-content");

  const holidaysView = document.getElementById("holidays-view");
  const holidaysContent = document.getElementById("holidays-content");
  const countryHolidaysDiv = holidaysView.querySelector(".country-holidays");

  selectedDestination.style.display = "none";
  contentDiv.style.display = "none";

  let countriesData = [];

  async function fetchCountries() {
    const res = await fetch("https://date.nager.at/api/v3/AvailableCountries");
    countriesData = await res.json();
    renderCountries(countriesData);
  }

  function renderCountries(data) {
    countryList.innerHTML = "";
    data.forEach(({ countryCode, name }) => {
      const li = document.createElement("li");
      li.className = "country-item";
      li.innerHTML = `
        <img src="https://flagcdn.com/w40/${countryCode.toLowerCase()}.png">
        <span>${name}</span>
      `;
      li.onclick = async () => {
        selectedCountryCode = countryCode;
        selectedCountry.innerHTML = li.innerHTML;
        dropdownMenu.classList.add("hidden");
        await updateSelectedDestination(countryCode, name);
        loadCitiesByCountry(countryCode);
      };
      countryList.appendChild(li);
    });
  }

  selectedCountry.onclick = () => dropdownMenu.classList.toggle("hidden");

  searchInput.oninput = (e) => {
    const val = e.target.value.toLowerCase();
    renderCountries(
      countriesData.filter(
        (c) =>
          c.name.toLowerCase().includes(val) ||
          c.countryCode.toLowerCase().includes(val)
      )
    );
  };

  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target)) dropdownMenu.classList.add("hidden");
  });

  async function getCountryData(code) {
    const res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
    const [country] = await res.json();
    return country;
  }

  function updateSelectedCityDisplay(city) {
    const country = countriesData.find(
      (c) => c.countryCode === selectedCountryCode
    );
    const capital = country?.capital?.[0] || "";

    if (city) {
      selectedCityName.textContent = `• ${city}`;
    } else if (capital) {
      selectedCityName.textContent = `• ${capital} (capital)`;
    } else {
      selectedCityName.textContent = "";
    }
  }

  async function updateSelectedDestination(code, name) {
    selectedDestination.style.display = "flex";
    selectedCountryFlag.src = `https://flagcdn.com/w80/${code.toLowerCase()}.png`;
    selectedCountryName.textContent = name;

    const country = await getCountryData(code);
    const capital = country?.capital?.[0];

    updateSelectedCityDisplay(capital);
  }

  citySelect.addEventListener("change", () => {
    updateSelectedCityDisplay(citySelect.value);

    if (!eventsContent.classList.contains("hidden")) {
      updateEventsSection(
        selectedCountryCode,
        citySelect.value || null,
        selectedCountryName.textContent
      );
    }
    if (!weatherContent.classList.contains("hidden")) {
      updateWeatherSection(
        selectedCountryCode,
        citySelect.value || null,
        selectedCountryName.textContent
      );
    }
    if (!sunContent.classList.contains("hidden")) {
      updateSunTimesSection(
        selectedCountryCode,
        citySelect.value || null,
        selectedCountryName.textContent
      );
    }
  });

  async function loadCitiesByCountry(code) {
    citySelect.innerHTML = `<option>Loading cities...</option>`;
    citySelect.disabled = true;

    try {
      let cities = [];

      try {
        const res = await fetch(
          `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${API_KEY}&countryCode=${code}&size=200`
        );
        const data = await res.json();
        cities = Array.from(
          new Set(
            (data._embedded?.events || []).flatMap((ev) =>
              ev._embedded?.venues?.map((v) => v.city?.name).filter(Boolean)
            )
          )
        );
      } catch {}

      if (!cities.length || cities.length < 3) {
        const country = await getCountryData(code);
        const capital = country?.capital?.[0] || "";

        const famousCitiesMap = {
          EG: ["Cairo", "Alexandria", "Giza"],
          US: ["New York", "Los Angeles", "Chicago"],
          FR: ["Paris", "Marseille", "Lyon"],
        };

        const famous = famousCitiesMap[code] || [];
        cities = Array.from(new Set([capital, ...famous])).filter(Boolean);
      }

      cities.sort();
      citySelect.innerHTML = `<option value="">Select City</option>`;
      cities.forEach((c) =>
        citySelect.insertAdjacentHTML(
          "beforeend",
          `<option value="${c}">${c}</option>`
        )
      );
    } catch (err) {
      console.error(err);
      const country = await getCountryData(code);
      citySelect.innerHTML = country?.capital?.[0]
        ? `<option>${country.capital[0]}</option>`
        : `<option>No cities</option>`;
    } finally {
      citySelect.disabled = false;
    }
  }

  document.getElementById("global-search-btn").onclick = async () => {
    if (!selectedCountryCode) return;
    const country = await getCountryData(selectedCountryCode);
    placeholderDiv.style.display = "none";
    contentDiv.style.display = "block";
    updateCountryInfoContent(country);

    if (!holidaysView.classList.contains("hidden")) {
      updateHolidaysSection(
        selectedCountryCode,
        selectedCountryName.textContent,
        yearSelect.value
      );
    }
  };

  clearBtn.addEventListener("click", () => {
    selectedDestination.style.display = "none";
    selectedCountry.innerHTML = `<span>Select Country</span>`;
    citySelect.innerHTML = `<option value="">Select City</option>`;
    citySelect.disabled = true;
    placeholderDiv.style.display = "flex";
    contentDiv.style.display = "none";
    selectedCountryCode = null;

    if (!holidaysView.classList.contains("hidden")) {
      updateHolidaysSection(null, null, yearSelect.value);
    }
  });

  yearSelect.addEventListener("change", () => {
    if (!holidaysView.classList.contains("hidden") && selectedCountryCode) {
      updateHolidaysSection(
        selectedCountryCode,
        selectedCountryName.textContent,
        yearSelect.value
      );
    }
  });

  async function updateHolidaysSection(code, countryName, year) {
    const badge = holidaysView.querySelector(".current-selection-badge");
    const flag = badge.querySelector(".selection-flag");
    const nameEl = badge.querySelector(".country-name");
    const yearEl = badge.querySelector(".selection-year");
    const subtitle = holidaysView.querySelector(".view-header-content p");
    const goDashboardBtn = countryHolidaysDiv.querySelector(".no-selected-btn");

    if (!code) {
      countryHolidaysDiv.style.display = "flex";
      holidaysContent.style.display = "none";
      subtitle.textContent =
        "Select a country from the dashboard to explore public holidays";
      flag.src = "";
      nameEl.textContent = "-";
      yearEl.textContent = year;
      goDashboardBtn.onclick = () => showView("dashboard");
      return;
    }

    try {
      const res = await fetch(
        `https://date.nager.at/api/v3/PublicHolidays/${year}/${code}`
      );
      const holidays = await res.json();

      countryHolidaysDiv.style.display = "none";
      holidaysContent.style.display = "grid";
      holidaysContent.innerHTML = "";

      holidays.forEach((h) => {
        const d = new Date(h.date);
        holidaysContent.insertAdjacentHTML(
          "beforeend",
          `<div class="holiday-card">
            <div class="holiday-card-header">
              <div class="holiday-date-box">
                <span class="day">${d.getDate()}</span>
                <span class="month">${d.toLocaleString("default", {
                  month: "short",
                })}</span>
              </div>
            </div>
            <h3>${h.localName}</h3>
            <p class="holiday-name">${h.name}</p>
            <div class="holiday-card-footer">
              <span class="holiday-day-badge">
                <i class="fa-regular fa-calendar"></i>
                ${d.toLocaleString("default", { weekday: "long" })}
              </span>
              <span class="holiday-type-badge">Public</span>
            </div>
          </div>`
        );
      });

      flag.src = `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
      nameEl.textContent = countryName;
      yearEl.textContent = year;
      subtitle.textContent = `Public holidays in ${countryName} for ${year}`;
    } catch {
      holidaysContent.style.display = "none";
      countryHolidaysDiv.style.display = "flex";
      subtitle.textContent = "Failed to load holidays";
    }
  }

  const eventsContent = document.getElementById("events-content");
  const countryEventsDiv = document.querySelector(".country-events");
  const currentSelectionBadge = document.querySelector(
    "#events-view .current-selection-badge"
  );
  const eventsNoSelectionBtn =
    countryEventsDiv.querySelector(".no-selected-btn");
  const eventsViewHeaderP = document.querySelector(
    "#events-view .view-header-content p"
  );
  const countryEventsH3 = countryEventsDiv.querySelector("h3");
  const countryEventsP = countryEventsDiv.querySelector("p");

  async function updateEventsSection(countryCode, cityName, countryName) {
    if (!countryCode || !cityName) {
      countryEventsDiv.style.display = "flex";
      eventsContent.style.display = "none";

      currentSelectionBadge.querySelector(".selection-flag").src = "";
      currentSelectionBadge.querySelector("span").textContent =
        countryName || "-";
      currentSelectionBadge.querySelector(".selection-city").textContent =
        cityName ? `• ${cityName}` : "";

      eventsViewHeaderP.textContent = cityName
        ? `Discover concerts, sports, theatre and more in ${cityName}`
        : "Discover concerts, sports, theatre and more";

      countryEventsH3.textContent = "No Events Found";
      countryEventsP.textContent = cityName
        ? `No events found for ${cityName}, ${countryName}`
        : "Select a country and city from the dashboard to discover events";

      eventsNoSelectionBtn.onclick = () => showView("dashboard");
      return;
    }

    try {
      const res = await fetch(
        `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${API_KEY}&city=${encodeURIComponent(
          cityName
        )}&countryCode=${countryCode}&size=20`
      );
      if (!res.ok) throw new Error("Failed to fetch events");

      const data = await res.json();
      const events = data._embedded?.events || [];

      if (!events.length) {
        countryEventsDiv.style.display = "flex";
        eventsContent.style.display = "none";

        countryEventsH3.textContent = "No Events Found";
        countryEventsP.textContent = `No events found for ${cityName}, ${countryName}`;
        eventsViewHeaderP.textContent = `Discover concerts, sports, theatre and more in ${cityName}`;
        currentSelectionBadge.querySelector(
          ".selection-flag"
        ).src = `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
        currentSelectionBadge.querySelector("span").textContent = countryName;
        currentSelectionBadge.querySelector(
          ".selection-city"
        ).textContent = `• ${cityName}`;
        return;
      }

      countryEventsDiv.style.display = "none";
      eventsContent.style.display = "grid";
      eventsContent.innerHTML = "";

      events.forEach((ev) => {
        const eventDate = new Date(
          ev.dates.start.dateTime || ev.dates.start.localDate
        );
        const venue = ev._embedded?.venues?.[0] || {};
        const city = venue.city?.name || cityName;

        eventsContent.insertAdjacentHTML(
          "beforeend",
          `<div class="event-card">
          <div class="event-card-image">
            <img src="${
              ev.images?.[0]?.url || "https://via.placeholder.com/400x200"
            }" alt="${ev.name}" />
            <span class="event-card-category">${
              ev.classifications?.[0]?.segment?.name || "Event"
            }</span>
            <button class="event-card-save"><i class="fa-regular fa-heart"></i></button>
          </div>
          <div class="event-card-body">
            <h3>${ev.name}</h3>
            <div class="event-card-info">
              <div><i class="fa-regular fa-calendar"></i> ${eventDate.toLocaleDateString()} at ${eventDate.toLocaleTimeString(
            [],
            { hour: "2-digit", minute: "2-digit" }
          )}</div>
              <div><i class="fa-solid fa-location-dot"></i> ${
                venue.name || "-"
              }, ${city}</div>
            </div>
            <div class="event-card-footer">
              <button class="btn-event"><i class="fa-regular fa-heart"></i> Save</button>
              <a href="${
                ev.url
              }" target="_blank" class="btn-buy-ticket"><i class="fa-solid fa-ticket"></i> Buy Tickets</a>
            </div>
          </div>
        </div>`
        );
      });

      eventsViewHeaderP.textContent = `Discover concerts, sports, theatre and more in ${cityName}`;
      currentSelectionBadge.querySelector(
        ".selection-flag"
      ).src = `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
      currentSelectionBadge.querySelector("span").textContent = countryName;
      currentSelectionBadge.querySelector(
        ".selection-city"
      ).textContent = `• ${cityName}`;
    } catch (err) {
      console.error("Ticketmaster API error:", err);
      countryEventsDiv.style.display = "flex";
      eventsContent.style.display = "none";

      countryEventsH3.textContent = "No Events Found";
      countryEventsP.textContent = `No events found for ${cityName || "-"}, ${
        countryName || "-"
      }`;
      eventsViewHeaderP.textContent = cityName
        ? `Discover concerts, sports, theatre and more in ${cityName}`
        : "Discover concerts, sports, theatre and more";
    }
  }

  citySelect.addEventListener("change", () => {
    if (selectedCountryCode && citySelect.value) {
      updateEventsSection(
        selectedCountryCode,
        citySelect.value,
        selectedCountryName.textContent
      );
    } else {
      updateEventsSection(null, null, selectedCountryName.textContent);
    }
  });

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      if (item.dataset.view === "events") {
        updateEventsSection(
          selectedCountryCode,
          citySelect.value || null,
          selectedCountryName.textContent
        );
      }
    });
  });

  const weatherContent = document.getElementById("weather-content");
  const countryWeatherDiv = document.querySelector(".country-weather");
  const weatherViewHeader = document.querySelector(
    "#weather-view .view-header-content p"
  );
  const weatherBadge = document.querySelector(
    "#weather-view .current-selection-badge"
  );
  const weatherNoSelectionBtn =
    countryWeatherDiv.querySelector(".no-selected-btn");

  async function updateWeatherSection(countryCode, cityName, countryName) {
    if (!countryCode || !cityName) {
      countryWeatherDiv.style.display = "flex";
      weatherContent.style.display = "none";

      weatherBadge.querySelector(".selection-flag").src = "";
      weatherBadge.querySelector("span").textContent = countryName || "-";
      weatherBadge.querySelector(".selection-city").textContent = cityName
        ? `• ${cityName}`
        : "";

      weatherViewHeader.textContent = cityName
        ? `7-day weather forecast in ${cityName}`
        : "Check 7-day weather forecasts for cities around the world";

      countryWeatherDiv.querySelector("h3").textContent = "No City Selected";
      countryWeatherDiv.querySelector("p").textContent =
        "Select a country and city from the dashboard to see the weather forecast";
      weatherNoSelectionBtn.onclick = () => showView("dashboard");

      return;
    }

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityName
        )}&count=1`
      );
      const geoData = await geoRes.json();
      const location = geoData.results?.[0];
      if (!location) throw new Error("City not found");

      const { latitude, longitude } = location;

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`
      );
      const weatherData = await weatherRes.json();
      const current = weatherData.current_weather;
      const daily = weatherData.daily;

      countryWeatherDiv.style.display = "none";
      weatherContent.style.display = "block";

      weatherBadge.querySelector(
        ".selection-flag"
      ).src = `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
      weatherBadge.querySelector("span").textContent = countryName;
      weatherBadge.querySelector(
        ".selection-city"
      ).textContent = `• ${cityName}`;

      document.querySelector(
        ".weather-hero-card .weather-location span"
      ).textContent = cityName;
      document.querySelector(".weather-hero-card .weather-time").textContent =
        new Date().toLocaleString("default", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      document.querySelector(".weather-hero-card .temp-value").textContent =
        Math.round(current.temperature);
      document.querySelector(
        ".weather-hero-card .weather-condition"
      ).textContent = getWeatherDescription(current.weathercode);
      document.querySelector(
        ".weather-hero-card .weather-feels"
      ).textContent = `Feels like ${Math.round(
        current.apparent_temperature
      )}°C`;
      document.querySelector(
        ".weather-hero-card .weather-high-low .high"
      ).innerHTML = `<i class="fa-solid fa-arrow-up"></i> ${Math.round(
        daily.temperature_2m_max[0]
      )}°`;
      document.querySelector(
        ".weather-hero-card .weather-high-low .low"
      ).innerHTML = `<i class="fa-solid fa-arrow-down"></i> ${Math.round(
        daily.temperature_2m_min[0]
      )}°`;
    } catch (err) {
      console.error(err);
      countryWeatherDiv.style.display = "flex";
      weatherContent.style.display = "none";
      countryWeatherDiv.querySelector("h3").textContent =
        "Failed to load weather";
      countryWeatherDiv.querySelector("p").textContent =
        "Check your network or select a valid city";
    }
  }

  function getWeatherDescription(code) {
    const map = {
      0: "Clear sky",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Fog",
      48: "Depositing rime fog",
      51: "Drizzle: Light",
      53: "Drizzle: Moderate",
      55: "Drizzle: Dense",
      61: "Rain: Slight",
      63: "Rain: Moderate",
      65: "Rain: Heavy",
      71: "Snow: Slight",
      73: "Snow: Moderate",
      75: "Snow: Heavy",
      80: "Rain showers: Slight",
      81: "Rain showers: Moderate",
      82: "Rain showers: Violent",
      95: "Thunderstorm: Moderate",
      99: "Thunderstorm: Heavy",
    };
    return map[code] || "Unknown";
  }

  citySelect.addEventListener("change", () => {
    if (selectedCountryCode && citySelect.value) {
      updateWeatherSection(
        selectedCountryCode,
        citySelect.value,
        selectedCountryName.textContent
      );
    } else {
      updateWeatherSection(null, null, selectedCountryName.textContent);
    }
  });

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      if (item.dataset.view === "weather") {
        updateWeatherSection(
          selectedCountryCode,
          citySelect.value || null,
          selectedCountryName.textContent
        );
      }
    });
  });

  const lwContent = document.getElementById("lw-content");
  const countryLongWeekendsDiv = document.querySelector(
    ".country-long-weekends"
  );
  const lwView = document.getElementById("long-weekends-view");
  const lwBadge = lwView.querySelector(".current-selection-badge");
  const lwGoDashboardBtn =
    countryLongWeekendsDiv.querySelector(".no-selected-btn");
  const lwViewHeaderP = lwView.querySelector(".view-header-content p");

  async function updateLongWeekendsSection(code, countryName, year) {
    if (!code) {
      countryLongWeekendsDiv.style.display = "flex";
      lwContent.style.display = "none";
      lwViewHeaderP.textContent =
        "Select a country from the dashboard to explore long weekends";
      lwBadge.querySelector(".selection-flag").src = "";
      lwBadge.querySelector("span").textContent = "-";
      lwBadge.querySelector(".selection-year").textContent = year;
      lwGoDashboardBtn.onclick = () => showView("dashboard");
      return;
    }

    try {
      const res = await fetch(
        `https://date.nager.at/api/v3/LongWeekend/${year}/${code}`
      );
      const data = await res.json();
      const longWeekends = data || [];

      if (!longWeekends.length) {
        countryLongWeekendsDiv.style.display = "flex";
        lwContent.style.display = "none";
        lwViewHeaderP.textContent = `No long weekends found for ${countryName} in ${year}`;
        lwBadge.querySelector(
          ".selection-flag"
        ).src = `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
        lwBadge.querySelector("span").textContent = countryName;
        lwBadge.querySelector(".selection-year").textContent = year;
        return;
      }

      countryLongWeekendsDiv.style.display = "none";
      lwContent.style.display = "grid";
      lwContent.innerHTML = "";

      longWeekends.forEach((lw, index) => {
        const card = createLongWeekendCard(lw, index);
        lwContent.appendChild(card);
      });

      lwBadge.querySelector(
        ".selection-flag"
      ).src = `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
      lwBadge.querySelector("span").textContent = countryName;
      lwBadge.querySelector(".selection-year").textContent = year;
      lwViewHeaderP.textContent = `Long weekends in ${countryName} for ${year}`;
    } catch (err) {
      console.error(err);
      countryLongWeekendsDiv.style.display = "flex";
      lwContent.style.display = "none";
      lwViewHeaderP.textContent = "Failed to load long weekends";
    }
  }

  function createLongWeekendCard(lw, index) {
    const startDate = new Date(lw.startDate);
    const endDate = new Date(lw.endDate);
    const duration =
      Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

    let extraDaysHTML = "";
    if (lw.extraDaysOffNeeded) {
      extraDaysHTML = `
      <div class="lw-info-box warning">
        <i class="fa-solid fa-info-circle"></i> ${lw.extraDaysOff} extra day(s) off needed! (${lw.longWeekendType})
      </div>`;
    } else {
      extraDaysHTML = `
      <div class="lw-info-box success">
        <i class="fa-solid fa-check-circle"></i> No extra days off needed! (${lw.longWeekendType})
      </div>`;
    }

    const card = document.createElement("div");
    card.className = "lw-card";

    card.innerHTML = `
    <div class="lw-card-header">
      <span class="lw-badge"><i class="fa-solid fa-calendar-days"></i> ${duration} Days</span>
      <button class="holiday-action-btn"><i class="fa-regular fa-heart"></i></button>
    </div>
    <h3>Long Weekend #${index + 1}</h3>
    <div class="lw-dates">
      <i class="fa-regular fa-calendar"></i>
      ${startDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })} - ${endDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}
    </div>
    ${extraDaysHTML}
    <div class="lw-days-visual">
      ${generateLongWeekendDaysVisual(startDate, endDate)}
    </div>
  `;

    card.querySelector(".holiday-action-btn").addEventListener("click", () => {
      card.classList.toggle("favorite");
    });

    return card;
  }

  function generateLongWeekendDaysVisual(start, end) {
    const daysHTML = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      daysHTML.push(
        `<div class="lw-day ${isWeekend ? "weekend" : ""}"><span class="name">${
          dayNames[d.getDay()]
        }</span><span class="num">${d.getDate()}</span></div>`
      );
    }
    return daysHTML.join("");
  }

  yearSelect.addEventListener("change", () => {
    if (!lwView.classList.contains("hidden")) {
      updateLongWeekendsSection(
        selectedCountryCode,
        selectedCountryName.textContent,
        yearSelect.value
      );
    }
  });

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      if (item.dataset.view === "long-weekends") {
        updateLongWeekendsSection(
          selectedCountryCode,
          selectedCountryName.textContent,
          yearSelect.value
        );
      }
    });
  });

  const sunContent = document.getElementById("sun-times-content");
  const countrySunDiv = document.querySelector(".country-sun");
  const sunBadge = document.querySelector(
    "#sun-times-view .current-selection-badge"
  );
  const sunViewHeaderP = document.querySelector(
    "#sun-times-view .view-header-content p"
  );
  const sunNoSelectionBtn = countrySunDiv.querySelector(".no-selected-btn");

  async function updateSunTimesSection(countryCode, cityName, countryName) {
    if (!countryCode || !cityName) {
      countrySunDiv.style.display = "flex";
      sunContent.style.display = "none";

      sunBadge.querySelector(".selection-flag").src = "";
      sunBadge.querySelector("span").textContent = countryName || "-";
      sunBadge.querySelector(".selection-city").textContent = cityName
        ? `• ${cityName}`
        : "";

      sunViewHeaderP.textContent = cityName
        ? `Sunrise and sunset times for ${cityName}`
        : "Check sunrise and sunset times for cities around the world";

      countrySunDiv.querySelector("h3").textContent = "No City Selected";
      countrySunDiv.querySelector("p").textContent =
        "Select a country and city from the dashboard to see sunrise and sunset times";
      sunNoSelectionBtn.onclick = () => showView("dashboard");

      return;
    }

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityName
        )}&count=1`
      );
      const geoData = await geoRes.json();
      const location = geoData.results?.[0];
      if (!location) throw new Error("City not found");

      const { latitude, longitude } = location;
      const today = new Date().toISOString().split("T")[0];
      const res = await fetch(
        `https://api.sunrise-sunset.org/json?lat=${latitude}&lng=${longitude}&date=${today}&formatted=0`
      );
      const data = await res.json();
      const results = data.results;

      if (!results) throw new Error("No sun times data");

      countrySunDiv.style.display = "none";
      sunContent.style.display = "block";

      sunBadge.querySelector(
        ".selection-flag"
      ).src = `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
      sunBadge.querySelector("span").textContent = countryName;
      sunBadge.querySelector(".selection-city").textContent = `• ${cityName}`;

      document.querySelector(".sun-main-header .sun-location h2").textContent =
        cityName;
      document.querySelector(
        ".sun-main-header .sun-date-display .date"
      ).textContent = new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      document.querySelector(
        ".sun-main-header .sun-date-display .day"
      ).textContent = new Date().toLocaleDateString("en-US", {
        weekday: "long",
      });

      const sunCards = sunContent.querySelectorAll(".sun-time-card");
      sunCards.forEach((card) => {
        const label = card.querySelector(".label").textContent.toLowerCase();
        let timeStr = "";
        switch (label) {
          case "dawn":
            timeStr = new Date(results.civil_twilight_begin).toLocaleTimeString(
              [],
              { hour: "2-digit", minute: "2-digit" }
            );
            break;
          case "sunrise":
            timeStr = new Date(results.sunrise).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
            break;
          case "solar noon":
            timeStr = new Date(results.solar_noon).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
            break;
          case "sunset":
            timeStr = new Date(results.sunset).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
            break;
          case "dusk":
            timeStr = new Date(results.civil_twilight_end).toLocaleTimeString(
              [],
              { hour: "2-digit", minute: "2-digit" }
            );
            break;
          case "day length":
            const hours = Math.floor(results.day_length / 3600);
            const mins = Math.floor((results.day_length % 3600) / 60);
            timeStr = `${hours}h ${mins}m`;
            break;
        }
        card.querySelector(".time").textContent = timeStr;
      });
    } catch (err) {
      console.error(err);
      countrySunDiv.style.display = "flex";
      sunContent.style.display = "none";
      countrySunDiv.querySelector("h3").textContent =
        "Failed to load sun times";
      countrySunDiv.querySelector("p").textContent =
        "Check network or select a valid city";
    }
  }

  citySelect.addEventListener("change", () => {
    updateSunTimesSection(
      selectedCountryCode,
      citySelect.value || null,
      selectedCountryName.textContent
    );
  });

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      if (item.dataset.view === "sun-times") {
        updateSunTimesSection(
          selectedCountryCode,
          citySelect.value || null,
          selectedCountryName.textContent
        );
      }
    });
  });

  const convertBtn = document.getElementById("convert-btn");
  const swapBtn = document.getElementById("swap-currencies-btn");
  const amountInput = document.getElementById("currency-amount");
  const fromSelect = document.getElementById("currency-from");
  const toSelect = document.getElementById("currency-to");
  const resultDiv = document.getElementById("currency-result");

  resultDiv.style.display = "none";

  const conversionRates = {
    USD: 1,
    EUR: 0.9234,
    GBP: 0.7856,
    JPY: 148.25,
    CAD: 1.3542,
    AUD: 1.5321,
    CHF: 0.8823,
    CNY: 7.2156,
    INR: 83.125,
    EGP: 30.905,
    AED: 3.6725,
    SAR: 3.75,
    KWD: 0.3078,
    BHD: 0.376,
    OMR: 0.385,
    QAR: 3.64,
    JOD: 0.709,
    MAD: 10.015,
    TRY: 30.5623,
  };

  const lastUpdated = new Date("2026-01-25T00:00:00");

  function convertCurrency() {
    const amount = parseFloat(amountInput.value);
    const from = fromSelect.value;
    const to = toSelect.value;

    if (isNaN(amount) || amount <= 0) {
      resultDiv.style.display = "none";
      return;
    }

    const amountInUSD = amount / conversionRates[from];
    const convertedAmount = amountInUSD * conversionRates[to];

    updateResultDisplay(amount, from, convertedAmount, to);

    resultDiv.style.display = "block";
  }

  function updateResultDisplay(amount, from, converted, to) {
    resultDiv.querySelector(".conversion-from .amount").textContent =
      amount.toFixed(2);
    resultDiv.querySelector(".conversion-from .currency-code").textContent =
      from;

    resultDiv.querySelector(".conversion-to .amount").textContent =
      converted.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    resultDiv.querySelector(".conversion-to .currency-code").textContent = to;

    resultDiv.querySelector(
      ".exchange-rate-info p"
    ).textContent = `1 ${from} = ${(converted / amount).toFixed(4)} ${to}`;
    resultDiv.querySelector(
      ".exchange-rate-info small"
    ).textContent = `Last updated: ${lastUpdated.toLocaleDateString()}`;
  }

  swapBtn.addEventListener("click", () => {
    const temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;

    convertCurrency();
  });

  convertBtn.addEventListener("click", convertCurrency);

  async function updateCountryInfoContent(country) {
    document.querySelector(
      ".dashboard-country-flag"
    ).src = `https://flagcdn.com/w160/${country.cca2.toLowerCase()}.png`;
    document.querySelector(".dashboard-country-title h3").textContent =
      country.name.common;
    document.querySelector(".official-name").textContent =
      country.name.official;
    document.querySelector(
      ".region"
    ).innerHTML = `<i class="fa-solid fa-location-dot"></i> ${
      country.region
    } • ${country.subregion || "-"}`;

    const details = document.querySelectorAll(
      ".dashboard-country-detail .value"
    );
    details[0].textContent = country.capital?.[0] || "-";
    details[1].textContent = country.population?.toLocaleString() || "-";
    details[2].textContent = country.area?.toLocaleString() + " km²" || "-";
    details[3].textContent = country.continents?.[0] || "-";
    details[4].textContent =
      country.idd?.root && country.idd?.suffixes
        ? country.idd.root + country.idd.suffixes[0]
        : "-";
    details[5].textContent = country.car?.side || "-";
    details[6].textContent = country.startOfWeek || "-";

    const extras = document.querySelectorAll(
      ".dashboard-country-extra .extra-tags"
    );
    extras[0].innerHTML = country.currencies
      ? Object.values(country.currencies)
          .map((c) => `${c.name} (${c.symbol || ""})`)
          .join(", ")
      : "-";
    extras[1].innerHTML = country.languages
      ? Object.values(country.languages).join(", ")
      : "-";
    extras[2].innerHTML = country.borders
      ? country.borders
          .map((b) => `<span class="extra-tag border-tag">${b}</span>`)
          .join(" ")
      : "-";

    document.querySelector(
      ".btn-map-link"
    ).href = `https://www.google.com/maps/place/${country.name.common}`;

    extras[2].querySelectorAll(".border-tag").forEach((tag) => {
      tag.addEventListener("click", async () => {
        const neighborCountry = await getCountryData(tag.textContent.trim());
        if (neighborCountry) updateCountryInfoContent(neighborCountry);
      });
    });
  }

  fetchCountries();
});
