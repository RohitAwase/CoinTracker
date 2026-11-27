const API_URL =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false";

const elements = {
  tbody: document.querySelector("#coinTableBody"),
  search: document.querySelector("#searchInput"),
  status: document.querySelector("#status"),
  sortMarketCap: document.querySelector("#sortMarketCapBtn"),
  sortPercentage: document.querySelector("#sortPercentageBtn"),
  fetchThen: document.querySelector("#fetchThenBtn"),
  fetchAsync: document.querySelector("#fetchAsyncBtn"),
};

let coins = [];
let sortState = { key: null, direction: "desc" };

const formatCurrency = (value) => {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value);
};

const formatNumber = (value) => {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return new Intl.NumberFormat("en-US").format(value);
};

function setStatus(message = "") {
  elements.status.textContent = message;
}

function renderCoins(list = getVisibleCoins()) {
  elements.tbody.innerHTML = "";

  if (!list.length) {
    setStatus('');
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "empty";
    cell.textContent = "No coins match your search.";
    row.append(cell);
    elements.tbody.append(row);
    return;
  }

  const fragment = document.createDocumentFragment();

  list.forEach((coin) => {
    const row = document.createElement("tr");

    const coinCell = document.createElement("td");
    const coinInfo = document.createElement("div");
    coinInfo.className = "coin-cell";

    const image = document.createElement("img");
    image.className = "coin-image";
    image.src = coin.image;
    image.alt = coin.name;
    image.loading = "lazy";

    const name = document.createElement("span");
    name.textContent = coin.name;

    coinInfo.append(image, name);
    coinCell.append(coinInfo);

    const symbolCell = document.createElement("td");
    symbolCell.className = "symbol";
    symbolCell.textContent = coin.symbol;

    const priceCell = document.createElement("td");
    priceCell.className = "price";
    priceCell.textContent = formatCurrency(coin.current_price);

    const volumeCell = document.createElement("td");
    volumeCell.className = "volume";
    volumeCell.textContent = formatNumber(coin.total_volume);

    const changeCell = document.createElement("td");
    const change = coin.price_change_percentage_24h;
    changeCell.className = `change ${change >= 0 ? "positive" : "negative"}`;
    changeCell.textContent = change == null ? "—" : `${change.toFixed(2)}%`;

    const marketCapCell = document.createElement("td");
    marketCapCell.className = "market-cap";
    marketCapCell.textContent = `Mkt Cap : ${formatCurrency(coin.market_cap)}`;

    row.append(coinCell, symbolCell, priceCell, volumeCell, changeCell, marketCapCell);
    fragment.append(row);
  });

  elements.tbody.append(fragment);
  setStatus(`Loaded ${list.length} coins.`);
}

function getVisibleCoins() {
  const searchTerm = elements.search.value.trim().toLowerCase();
  let result = coins.filter((coin) =>
    coin.name.toLowerCase().includes(searchTerm) ||
    coin.symbol.toLowerCase().includes(searchTerm) ||
    coin.id.toLowerCase().includes(searchTerm)
  );

  if (sortState.key) {
    result = [...result].sort((a, b) => {
      const aValue = Number(a[sortState.key] ?? 0);
      const bValue = Number(b[sortState.key] ?? 0);
      return sortState.direction === "asc" ? aValue - bValue : bValue - aValue;
    });
  }

  return result;
}

function applySort(key) {
  if (sortState.key === key) {
    sortState.direction = sortState.direction === "desc" ? "asc" : "desc";
  } else {
    sortState = { key, direction: "desc" };
  }
  renderCoins();
}

function validateResponse(response) {
  if (!response.ok) {
    throw new Error(`API request failed (${response.status}). Please try again.`);
  }
  return response.json();
}

// Promise-chain version, as required by the project.
function fetchCoinsWithThen() {
  setStatus("Loading coins with .then()...");
  fetch(API_URL)
    .then(validateResponse)
    .then((data) => {
      coins = data;
      sortState = { key: null, direction: "desc" };
      renderCoins();
      setStatus(`Loaded ${coins.length} coins.`);
    })
    .catch((error) => setStatus(error.message));
}

// async/await version, as required by the project.
async function fetchCoinsWithAsyncAwait() {
  setStatus("Loading coins with async/await...");
  try {
    const response = await fetch(API_URL);
    const data = await validateResponse(response);
    coins = data;    
    sortState = { key: null, direction: "desc" };
    renderCoins();
    setStatus(`Loaded ${coins.length} coins.`);
  } catch (error) {
    setStatus(error.message);
  }
}

elements.search.addEventListener("input", () => renderCoins());
elements.sortMarketCap.addEventListener("click", () => applySort("market_cap"));
elements.sortPercentage.addEventListener("click", () => applySort("price_change_percentage_24h"));
elements.fetchThen.addEventListener("click", fetchCoinsWithThen);
elements.fetchAsync.addEventListener("click", fetchCoinsWithAsyncAwait);

// Initial page load demonstrates async/await. The second fetch option remains available.
fetchCoinsWithAsyncAwait();
