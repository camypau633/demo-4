(() => {
  "use strict";

  const money = new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0
  });

  const vehicleInputs = Array.from(document.querySelectorAll('input[name="vehicle"]'));
  const hoursInput = document.getElementById("hours");
  const hoursOutput = document.getElementById("hours-output");
  const loadersSelect = document.getElementById("loaders");
  const outsideCityCheckbox = document.getElementById("outside-city");
  const distanceWrap = document.getElementById("distance-wrap");
  const distanceInput = document.getElementById("distance");
  const totalPrice = document.getElementById("total-price");
  const summaryVehicle = document.getElementById("summary-vehicle");
  const summaryCarCost = document.getElementById("summary-car-cost");
  const summaryHoursLabel = document.getElementById("summary-hours-label");
  const summaryLoadersCost = document.getElementById("summary-loaders-cost");
  const summaryDistanceRow = document.getElementById("summary-distance-row");
  const summaryDistanceCost = document.getElementById("summary-distance-cost");
  const orderForm = document.getElementById("order-form");
  const formNotice = document.getElementById("form-notice");
  const toast = document.getElementById("toast");
  let toastTimer;

  function pluralizeHours(value) {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return "час";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "часа";
    return "часов";
  }

  function formatMoney(value) {
    return money.format(value) + " ₽";
  }

  function getSelectedVehicle() {
    const selected = vehicleInputs.find((input) => input.checked);
    return {
      rate: selected ? Number(selected.value) : 900,
      name: selected ? selected.dataset.name : "Газель 3м"
    };
  }

  function calculate() {
    const vehicle = getSelectedVehicle();
    const hours = Number(hoursInput.value);
    const loaders = Number(loadersSelect.value);
    const distanceEnabled = outsideCityCheckbox.checked;
    const distance = distanceEnabled
      ? Math.max(0, Number(distanceInput.value) || 0)
      : 0;

    const carCost = vehicle.rate * hours;
    const loadersCost = loaders * 500 * hours;
    const distanceCost = distance * 35;
    const total = carCost + loadersCost + distanceCost;

    hoursOutput.textContent = hours + " " + pluralizeHours(hours);
    totalPrice.textContent = money.format(total);
    summaryVehicle.textContent = vehicle.name;
    summaryCarCost.textContent = formatMoney(carCost);
    summaryHoursLabel.textContent = "Аренда, " + hours + " " + pluralizeHours(hours);
    summaryLoadersCost.textContent = formatMoney(loadersCost);
    summaryDistanceRow.hidden = !distanceEnabled;
    summaryDistanceCost.textContent = formatMoney(distanceCost);

    return {
      vehicle: vehicle.name,
      hours,
      loaders,
      distance: distanceEnabled ? distance : 0,
      total
    };
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 4200);
  }

  vehicleInputs.forEach((input) => input.addEventListener("change", calculate));
  hoursInput.addEventListener("input", calculate);
  loadersSelect.addEventListener("change", calculate);

  outsideCityCheckbox.addEventListener("change", () => {
    distanceWrap.hidden = !outsideCityCheckbox.checked;
    distanceInput.disabled = !outsideCityCheckbox.checked;
    calculate();
  });

  distanceInput.addEventListener("input", calculate);

  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!orderForm.reportValidity()) return;

    const order = calculate();
    const customerName = document.getElementById("customer-name").value.trim();
    const customerPhone = document.getElementById("customer-phone").value.trim();

    if (customerName.length < 2 || customerPhone.length < 5) {
      formNotice.hidden = false;
      formNotice.textContent = "Проверьте имя и номер телефона.";
      return;
    }

    formNotice.hidden = false;
    formNotice.textContent =
      "Заявка подготовлена: " + order.vehicle + ", " +
      order.hours + " " + pluralizeHours(order.hours) + ", " +
      formatMoney(order.total) + ". Отправка на сервер не настроена — свяжитесь с диспетчером по телефону.";
    showToast("Расчёт сформирован. Для подтверждения заказа позвоните диспетчеру.");
  });

  document.getElementById("current-year").textContent = String(new Date().getFullYear());
  calculate();
})();