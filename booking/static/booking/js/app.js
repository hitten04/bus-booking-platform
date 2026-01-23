const api = {
  routes: "/api/routes/",
  trips: (routeId) => `/api/routes/${routeId}/trips/`,
  seats: (tripId) => `/api/trips/${tripId}/seats/`,
  book: "/api/book/",
};

const els = {
  fromSelect: document.getElementById("fromSelect"),
  toSelect: document.getElementById("toSelect"),
  tripSelect: document.getElementById("tripSelect"),
  seatGridLower: document.getElementById("seatGridLower"),
  seatGridUpper: document.getElementById("seatGridUpper"),
  selectedSeatIds: document.getElementById("selectedSeatIds"),
  selectedMealIds: document.getElementById("selectedMealIds"),
  bookingForm: document.getElementById("bookingForm"),
  customer_name: document.getElementById("customer_name"),
  customer_phone: document.getElementById("customer_phone"),
  customer_age: document.getElementById("customer_age"),
  customer_gender: document.getElementById("customer_gender"),
  bookBtn: document.getElementById("bookBtn"),
  message: document.getElementById("message"),
  step1: document.getElementById("step1"),
  step2: document.getElementById("step2"),
  step3: document.getElementById("step3"),
  step4: document.getElementById("step4"),
  step5: document.getElementById("step5"),
  nextToSeats: document.getElementById("nextToSeats"),
  backToTrip: document.getElementById("backToTrip"),
  nextToMeals: document.getElementById("nextToMeals"),
  backToSeats: document.getElementById("backToSeats"),
  nextToPassenger: document.getElementById("nextToPassenger"),
  backToMeals: document.getElementById("backToMeals"),
  newBooking: document.getElementById("newBooking"),
  downloadTicket: document.getElementById("downloadTicket"),
  mealList: document.getElementById("mealList"),
  mealsTotal: document.getElementById("mealsTotal"),
  grandTotal: document.getElementById("grandTotal"),
  selectedSeatText: document.getElementById("selectedSeatText"),
  selectedSeatsCount: document.getElementById("selectedSeatsCount"),
  totalSeatAmount: document.getElementById("totalSeatAmount"),
  seatCostText: document.getElementById("seatCostText"),
  indicator1: document.getElementById("stepIndicator1"),
  indicator2: document.getElementById("stepIndicator2"),
  indicator3: document.getElementById("stepIndicator3"),
  indicator4: document.getElementById("stepIndicator4"),
  // Trip details
  selectedRoute: document.getElementById("selectedRoute"),
  selectedBus: document.getElementById("selectedBus"),
  selectedDeparture: document.getElementById("selectedDeparture"),
  ticketPrice: document.getElementById("ticketPrice"),
  // Final summary
  finalRoute: document.getElementById("finalRoute"),
  finalBus: document.getElementById("finalBus"),
  finalDeparture: document.getElementById("finalDeparture"),
  finalSeats: document.getElementById("finalSeats"),
  finalMeals: document.getElementById("finalMeals"),
  finalTotal: document.getElementById("finalTotal"),
  // Confirmation elements
  confirmRoute: document.getElementById("confirmRoute"),
  confirmBus: document.getElementById("confirmBus"),
  confirmDeparture: document.getElementById("confirmDeparture"),
  confirmSeats: document.getElementById("confirmSeats"),
  confirmSeatCount: document.getElementById("confirmSeatCount"),
  confirmName: document.getElementById("confirmName"),
  confirmPhone: document.getElementById("confirmPhone"),
  confirmAge: document.getElementById("confirmAge"),
  confirmGender: document.getElementById("confirmGender"),
  confirmMeals: document.getElementById("confirmMeals"),
  confirmSeatCost: document.getElementById("confirmSeatCost"),
  confirmMealCost: document.getElementById("confirmMealCost"),
  confirmTotalAmount: document.getElementById("confirmTotalAmount"),
};

const csrfToken = (() => {
  const match = document.cookie.match(/csrftoken=([^;]+)/);
  return match ? match[1] : "";
})();

let allRoutes = [];
let currentTrips = [];
let currentTripObj = null;
let selectedMeals = new Map();
let selectedSeats = new Set();
let currentMealCategory = 'all';
const ticketPrice = 800;

function toast(msg, ok = true) {
  els.message.textContent = msg;
  els.message.style.color = ok ? "#065f46" : "#991b1b";
  els.message.className = `message ${ok ? 'success' : 'error'}`;
}

async function fetchJSON(url) {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

function clearGrid() {
  els.seatGridLower.innerHTML = "";
  els.seatGridUpper.innerHTML = "";
  selectedSeats.clear();
  updateSeatSummary();
  updateNavigationButtons();
}

function formatINR(n) {
  const num = typeof n === "number" ? n : parseFloat(n || "0");
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(num);
}

function showStep(n) {
  [els.step1, els.step2, els.step3, els.step4, els.step5].forEach((s, i) => {
    if (!s) return;
    s.style.display = i === n - 1 ? "" : "none";
  });
  [els.indicator1, els.indicator2, els.indicator3, els.indicator4].forEach((el, i) => {
    if (!el) return;
    el.classList.toggle('active', i === n - 1);
  });
}

function updateSeatSummary() {
  const seatCount = selectedSeats.size;
  const totalSeatPrice = ticketPrice * seatCount;
  
  if (els.selectedSeatsCount) els.selectedSeatsCount.textContent = seatCount;
  if (els.totalSeatAmount) els.totalSeatAmount.textContent = formatINR(totalSeatPrice);
  if (els.seatCostText) els.seatCostText.textContent = formatINR(totalSeatPrice);
  
  const selectedSeatNumbers = Array.from(selectedSeats).map(id => {
    const seat = window.currentSeats?.find(seat => seat.id === id);
    return seat ? seat.seat_number : '';
  }).filter(Boolean);
  
  if (els.selectedSeatText) els.selectedSeatText.textContent = selectedSeatNumbers.length > 0 
    ? selectedSeatNumbers.join(', ') 
    : '-';
}

function updateTotals() {
  const mealSum = Array.from(selectedMeals.values()).reduce((acc, m) => acc + parseFloat(m.price), 0);
  const seatCount = selectedSeats.size;
  const totalSeatPrice = ticketPrice * seatCount;
  const grandTotalAmount = totalSeatPrice + mealSum;
  
  if (els.mealsTotal) els.mealsTotal.textContent = formatINR(mealSum);
  if (els.grandTotal) els.grandTotal.textContent = formatINR(grandTotalAmount);
  if (els.finalTotal) els.finalTotal.textContent = formatINR(grandTotalAmount);
  
  updateSeatSummary();
}

function updateNavigationButtons() {
  const hasTrip = els.tripSelect?.value;
  const hasSeats = selectedSeats.size > 0;
  const hasName = els.customer_name?.value.trim();
  const hasPhone = els.customer_phone?.value.trim();
  const hasAge = els.customer_age?.value;
  const hasGender = els.customer_gender?.value;
  
  if (els.nextToSeats) els.nextToSeats.disabled = !hasTrip;
  if (els.nextToMeals) els.nextToMeals.disabled = !hasSeats;
  if (els.nextToPassenger) els.nextToPassenger.disabled = false; // Meals are optional
  if (els.bookBtn) els.bookBtn.disabled = !(hasSeats && hasName && hasPhone && hasAge && hasGender);
}

function updateTripDetails() {
  if (!currentTripObj) return;
  
  const route = `${currentTripObj.route.origin} → ${currentTripObj.route.destination}`;
  const departure = new Date(currentTripObj.departure_time).toLocaleString();
  
  if (els.selectedRoute) els.selectedRoute.textContent = route;
  if (els.selectedBus) els.selectedBus.textContent = currentTripObj.bus.name;
  if (els.selectedDeparture) els.selectedDeparture.textContent = departure;
  
  // Update final summary
  if (els.finalRoute) els.finalRoute.textContent = route;
  if (els.finalBus) els.finalBus.textContent = currentTripObj.bus.name;
  if (els.finalDeparture) els.finalDeparture.textContent = departure;
}

function showConfirmation(bookingData) {
  if (!currentTripObj) return;
  
  const route = `${currentTripObj.route.origin} → ${currentTripObj.route.destination}`;
  const departure = new Date(currentTripObj.departure_time).toLocaleString();
  
  const selectedSeatNumbers = Array.from(selectedSeats).map(id => {
    const seat = window.currentSeats?.find(seat => seat.id === id);
    return seat ? seat.seat_number : '';
  }).filter(Boolean);
  
  const selectedMealNames = Array.from(selectedMeals.values()).map(m => m.name);
  const mealSum = Array.from(selectedMeals.values()).reduce((acc, m) => acc + parseFloat(m.price), 0);
  const totalSeatPrice = ticketPrice * selectedSeats.size;
  const grandTotalAmount = totalSeatPrice + mealSum;
  
  // Update confirmation details
  if (els.confirmRoute) els.confirmRoute.textContent = route;
  if (els.confirmBus) els.confirmBus.textContent = currentTripObj.bus.name;
  if (els.confirmDeparture) els.confirmDeparture.textContent = departure;
  if (els.confirmSeats) els.confirmSeats.textContent = selectedSeatNumbers.join(', ');
  if (els.confirmSeatCount) els.confirmSeatCount.textContent = selectedSeats.size;
  if (els.confirmName) els.confirmName.textContent = els.customer_name.value;
  if (els.confirmPhone) els.confirmPhone.textContent = els.customer_phone.value;
  if (els.confirmAge) els.confirmAge.textContent = els.customer_age.value;
  if (els.confirmGender) {
    const genderText = els.customer_gender.value.charAt(0).toUpperCase() + els.customer_gender.value.slice(1);
    els.confirmGender.textContent = genderText;
  }
  if (els.confirmMeals) els.confirmMeals.textContent = selectedMealNames.length > 0 ? selectedMealNames.join(', ') : 'None';
  if (els.confirmSeatCost) els.confirmSeatCost.textContent = formatINR(totalSeatPrice);
  if (els.confirmMealCost) els.confirmMealCost.textContent = formatINR(mealSum);
  if (els.confirmTotalAmount) els.confirmTotalAmount.textContent = formatINR(grandTotalAmount);
  
  showStep(5);
}

function renderOrigins(routes) {
  const origins = Array.from(new Set(routes.map((r) => r.origin))).sort();
  els.fromSelect.innerHTML =
    '<option value="" selected disabled>Choose origin city</option>' +
    origins.map((o) => `<option value="${o}">${o}</option>`).join("");
  els.toSelect.disabled = true;
  els.tripSelect.disabled = true;
  updateNavigationButtons();
}

function renderDestinations(origin) {
  const dests = Array.from(
    new Set(allRoutes.filter((r) => r.origin === origin).map((r) => r.destination))
  ).sort();
  els.toSelect.innerHTML =
    '<option value="" selected disabled>Choose destination city</option>' +
    dests.map((d) => `<option value="${d}">${d}</option>`).join("");
  els.toSelect.disabled = dests.length === 0;
}

function renderTrips(trips) {
  currentTrips = trips;
  els.tripSelect.innerHTML =
    '<option value="" selected disabled>Choose trip</option>' +
    trips
      .map(
        (t) =>
          `<option value="${t.id}">${t.route.origin} → ${t.route.destination} | ${new Date(
            t.departure_time
          ).toLocaleString()} | ${t.bus.name}</option>`
      )
      .join("");
  els.tripSelect.disabled = trips.length === 0;
  updateNavigationButtons();
}

function renderSeats(seats) {
  clearGrid();
  if (seats.length === 0) {
    els.seatGridLower.innerHTML = "<p>No seats available for this trip.</p>";
    els.seatGridUpper.innerHTML = "";
    return;
  }
  
  window.currentSeats = seats;
  
  const makeSeatEl = (s) => {
    const div = document.createElement("div");
    div.className = `seat ${s.is_booked ? "booked" : "free"}`;
    div.textContent = s.seat_number;
    div.dataset.seatId = s.id;
    
    if (!s.is_booked) {
      div.addEventListener("click", () => {
        if (selectedSeats.has(s.id)) {
          selectedSeats.delete(s.id);
          div.classList.remove("selected");
        } else {
          selectedSeats.add(s.id);
          div.classList.add("selected");
        }
        
        updateSeatSummary();
        updateNavigationButtons();
        
        if (selectedSeats.size > 0) {
          const selectedSeatNumbers = Array.from(selectedSeats).map(id => {
            const seat = window.currentSeats.find(seat => seat.id === id);
            return seat ? seat.seat_number : '';
          }).filter(Boolean);
          toast(`Selected ${selectedSeats.size} seat(s): ${selectedSeatNumbers.join(', ')}`);
        } else {
          toast("No seats selected");
        }
      });
    }
    return div;
  };
  
  seats.forEach((s) => {
    const el = makeSeatEl(s);
    if (s.deck === "upper") {
      els.seatGridUpper.appendChild(el);
    } else {
      els.seatGridLower.appendChild(el);
    }
  });
}

function getMealCategory(mealName) {
  const name = mealName.toLowerCase();
  if (name.includes('water') || name.includes('tea') || name.includes('coffee') || 
      name.includes('juice') || name.includes('chai') || name.includes('lime')) {
    return 'beverages';
  }
  if (name.includes('sandwich') || name.includes('samosa') || name.includes('pakora') || 
      name.includes('bhel') || name.includes('pav') || name.includes('poha') || name.includes('upma')) {
    return 'snacks';
  }
  if (name.includes('cake') || name.includes('ice cream') || name.includes('kulfi') || 
      name.includes('gulab') || name.includes('rasgulla') || name.includes('fruit')) {
    return 'desserts';
  }
  if (name.includes('pizza')) {
    return 'pizza';
  }
  if (name.includes('dosa')) {
    return 'dosa';
  }
  return 'main';
}

function renderMeals(trip) {
  selectedMeals.clear();
  els.mealList.innerHTML = "";
  
  const meals = (trip && trip.meals) ? trip.meals : [];
  if (meals.length === 0) {
    els.mealList.innerHTML = "<p>No meals available for this trip.</p>";
    updateTotals();
    return;
  }
  
  // Add category filter functionality
  const categoryTabs = document.querySelectorAll('.tab-btn');
  categoryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      categoryTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentMealCategory = tab.dataset.category;
      renderMealItems(meals);
    });
  });
  
  renderMealItems(meals);
  updateTotals();
}

function renderMealItems(meals) {
  els.mealList.innerHTML = "";
  
  const filteredMeals = currentMealCategory === 'all' 
    ? meals 
    : meals.filter(m => getMealCategory(m.name) === currentMealCategory);
  
  if (filteredMeals.length === 0) {
    els.mealList.innerHTML = `<p>No meals available in ${currentMealCategory} category.</p>`;
    return;
  }
  
  filteredMeals.forEach((m) => {
    const mealItem = document.createElement("div");
    mealItem.className = "meal-item";
    
    const imgDiv = document.createElement("div");
    imgDiv.className = "meal-image";
    const img = document.createElement("img");
    if (m.image) {
      img.src = `/static/booking/images/meals/${m.image}`;
      img.alt = m.name;
      img.onerror = function() {
        this.style.opacity = '0';
        imgDiv.classList.add('has-fallback');
      };
      img.onload = function() {
        this.style.opacity = '1';
        imgDiv.classList.remove('has-fallback');
      };
    } else {
      imgDiv.classList.add('has-fallback');
    }
    imgDiv.appendChild(img);
    
    const contentDiv = document.createElement("div");
    contentDiv.className = "meal-content";
    
    const nameDiv = document.createElement("div");
    nameDiv.className = "meal-name";
    nameDiv.textContent = m.name;
    
    const priceDiv = document.createElement("div");
    priceDiv.className = "meal-price";
    priceDiv.textContent = formatINR(m.price);
    
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.id = `meal_${m.id}`;
    cb.name = "meals";
    cb.value = m.id;
    cb.checked = selectedMeals.has(m.id);
    
    contentDiv.appendChild(nameDiv);
    contentDiv.appendChild(priceDiv);
    
    mealItem.appendChild(imgDiv);
    mealItem.appendChild(contentDiv);
    mealItem.appendChild(cb);
    
    mealItem.addEventListener("click", (e) => {
      if (e.target !== cb) {
        cb.checked = !cb.checked;
        toggleMeal(m, cb.checked);
        mealItem.classList.toggle("selected", cb.checked);
      }
    });
    
    cb.addEventListener("change", () => {
      toggleMeal(m, cb.checked);
      mealItem.classList.toggle("selected", cb.checked);
    });
    
    mealItem.classList.toggle("selected", cb.checked);
    els.mealList.appendChild(mealItem);
  });
}

function toggleMeal(meal, isSelected) {
  if (isSelected) {
    selectedMeals.set(meal.id, meal);
  } else {
    selectedMeals.delete(meal.id);
  }
  updateTotals();
}

async function init() {
  try {
    allRoutes = await fetchJSON(api.routes);
    renderOrigins(allRoutes);
    showStep(1);
  } catch (e) {
    toast("Failed to load routes", false);
  }
}

// Event Listeners
els.fromSelect.addEventListener("change", (e) => {
  renderDestinations(e.target.value);
  clearGrid();
  els.tripSelect.innerHTML = '<option value="" selected disabled>Choose trip</option>';
  els.tripSelect.disabled = true;
  updateNavigationButtons();
});

els.toSelect.addEventListener("change", async (e) => {
  const origin = els.fromSelect.value;
  const destination = e.target.value;
  const route = allRoutes.find((r) => r.origin === origin && r.destination === destination);
  if (!route) {
    toast("No route found for selected origin/destination", false);
    return;
  }
  els.tripSelect.disabled = true;
  els.tripSelect.innerHTML = '<option>Loading trips...</option>';
  clearGrid();
  try {
    const trips = await fetchJSON(api.trips(route.id));
    renderTrips(trips);
  } catch (err) {
    toast("Failed to load trips", false);
  }
});

els.tripSelect.addEventListener("change", async (e) => {
  const tripId = e.target.value;
  currentTripObj = currentTrips.find((t) => String(t.id) === String(tripId)) || null;
  updateNavigationButtons();
  updateTripDetails();
  clearGrid();
  try {
    renderSeats(await fetchJSON(api.seats(tripId)));
  } catch (err) {
    toast("Failed to load seats", false);
  }
});

// Navigation
els.nextToSeats.addEventListener("click", () => {
  if (!els.tripSelect.value) return;
  showStep(2);
});

els.backToTrip.addEventListener("click", () => {
  showStep(1);
});

els.nextToMeals.addEventListener("click", () => {
  if (selectedSeats.size === 0) return;
  renderMeals(currentTripObj);
  showStep(3);
});

els.backToSeats.addEventListener("click", () => {
  showStep(2);
});

els.nextToPassenger.addEventListener("click", () => {
  updateFinalSummary();
  showStep(4);
});

els.backToMeals.addEventListener("click", () => {
  showStep(3);
});

function updateFinalSummary() {
  updateTripDetails();
  
  const selectedSeatNumbers = Array.from(selectedSeats).map(id => {
    const seat = window.currentSeats?.find(seat => seat.id === id);
    return seat ? seat.seat_number : '';
  }).filter(Boolean);
  
  const selectedMealNames = Array.from(selectedMeals.values()).map(m => m.name);
  
  if (els.finalSeats) els.finalSeats.textContent = selectedSeatNumbers.length > 0 
    ? selectedSeatNumbers.join(', ') 
    : 'None';
    
  if (els.finalMeals) els.finalMeals.textContent = selectedMealNames.length > 0 
    ? selectedMealNames.join(', ') 
    : 'None';
    
  updateTotals();
}

// Form validation
["input", "change"].forEach((ev) => {
  [els.customer_name, els.customer_phone, els.customer_age, els.customer_gender].forEach(el => {
    if (el) {
      el.addEventListener(ev, updateNavigationButtons);
    }
  });
});

// Confirmation actions
if (els.newBooking) {
  els.newBooking.addEventListener("click", () => {
    // Reset everything and start over
    selectedSeats.clear();
    selectedMeals.clear();
    els.bookingForm.reset();
    els.fromSelect.selectedIndex = 0;
    els.toSelect.innerHTML = '<option value="" selected disabled>Choose destination city</option>';
    els.toSelect.disabled = true;
    els.tripSelect.innerHTML = '<option value="" selected disabled>Choose trip</option>';
    els.tripSelect.disabled = true;
    currentTripObj = null;
    clearGrid();
    showStep(1);
    toast("Ready for new booking!");
  });
}

if (els.downloadTicket) {
  els.downloadTicket.addEventListener("click", () => {
    toast("Ticket download feature coming soon!");
  });
}

// Booking
els.bookingForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const tripId = els.tripSelect.value;
  const name = els.customer_name.value.trim();
  const phone = els.customer_phone.value.trim();
  const age = parseInt(els.customer_age.value);
  const gender = els.customer_gender.value;
  
  if (!tripId || selectedSeats.size === 0 || !name || !phone || !age || !gender) {
    toast("Please complete all required fields and select at least one seat.", false);
    return;
  }
  
  try {
    const bookingPromises = Array.from(selectedSeats).map(async (seatId) => {
      const res = await fetch(api.book, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        credentials: "same-origin",
        body: JSON.stringify({
          trip: parseInt(tripId, 10),
          seat: parseInt(seatId, 10),
          customer_name: name,
          customer_phone: phone,
          customer_age: age,
          customer_gender: gender,
        }),
      });
      
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || `Booking failed for seat ${seatId}`);
      }
      return res.json();
    });
    
    const bookingResults = await Promise.all(bookingPromises);
    
    // Show confirmation page instead of going back to seats
    showConfirmation(bookingResults);
    
  } catch (err) {
    toast(err.message || "Booking failed", false);
  }
});

init();
