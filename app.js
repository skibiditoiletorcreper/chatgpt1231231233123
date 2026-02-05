const items = [
  {
    id: "vip",
    name: "Ranga VIP",
    description: "Zyskaj dostęp do komend /fly, /kit vip i większego limitu działek.",
    price: "29.99 PLN",
  },
  {
    id: "legend",
    name: "Ranga Legend",
    description: "Ekskluzywny prefix, zestaw legendy i podwójne dropy.",
    price: "69.99 PLN",
  },
  {
    id: "crate",
    name: "Skrzynka Premium",
    description: "10 losowych kluczy do skrzynek premium na spawn.",
    price: "19.99 PLN",
  },
  {
    id: "coins",
    name: "Pakiet 500 coinów",
    description: "Waluta do sklepu serwera, przydatna na eventach.",
    price: "24.99 PLN",
  },
];

const defaultOrders = [
  {
    id: "ORD-1001",
    player: "Steve",
    item: "Ranga VIP",
    status: "Oczekuje",
    createdAt: "2024-04-21 19:40",
  },
  {
    id: "ORD-1002",
    player: "Alex",
    item: "Skrzynka Premium",
    status: "Zrealizowane",
    createdAt: "2024-04-21 20:10",
  },
];

const sessionStatus = document.getElementById("sessionStatus");
const sessionMessage = document.getElementById("sessionMessage");
const logoutBtn = document.getElementById("logoutBtn");
const itemList = document.getElementById("itemList");
const orderList = document.getElementById("orderList");
const loginModal = document.getElementById("loginModal");
const loginForm = document.getElementById("loginForm");
const loginTitle = document.getElementById("loginTitle");
const loginHint = document.getElementById("loginHint");
const closeModal = document.getElementById("closeModal");
const clearOrdersBtn = document.getElementById("clearOrdersBtn");

const storedOrders = JSON.parse(localStorage.getItem("orders") || "null");
let orders = storedOrders ?? [...defaultOrders];
let session = JSON.parse(localStorage.getItem("session") || "null");
let loginRole = "user";

const credentials = {
  user: { username: "player", password: "minecraft" },
  admin: { username: "admin", password: "panel" },
};

const saveOrders = () => {
  localStorage.setItem("orders", JSON.stringify(orders));
};

const saveSession = () => {
  if (session) {
    localStorage.setItem("session", JSON.stringify(session));
  } else {
    localStorage.removeItem("session");
  }
};

const renderItems = () => {
  itemList.innerHTML = "";
  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "item";
    card.innerHTML = `
      <h3>${item.name}</h3>
      <p>${item.description}</p>
      <div class="item__price">${item.price}</div>
      <button class="btn btn--ghost" data-item="${item.id}">
        Zamów
      </button>
    `;
    const button = card.querySelector("button");
    button.addEventListener("click", () => handleOrder(item));
    itemList.appendChild(card);
  });
};

const renderOrders = () => {
  orderList.innerHTML = "";

  if (!orders.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "Brak zamówień. Czekamy na pierwsze zakupy!";
    orderList.appendChild(empty);
    clearOrdersBtn.disabled = true;
    return;
  }

  orders.forEach((order) => {
    const wrapper = document.createElement("div");
    wrapper.className = "order";
    const isDone = order.status === "Zrealizowane";

    wrapper.innerHTML = `
      <div class="order__meta">
        <div>
          <strong>${order.item}</strong>
          <div class="muted">Gracz: ${order.player}</div>
        </div>
        <div class="muted">${order.createdAt}</div>
      </div>
      <div class="order__meta">
        <span class="order__status ${isDone ? "order__status--done" : ""}">
          ${order.status}
        </span>
        <span class="muted">${order.id}</span>
      </div>
      <div class="order__actions"></div>
    `;

    const actions = wrapper.querySelector(".order__actions");
    const statusBtn = document.createElement("button");
    statusBtn.className = "btn btn--ghost";
    statusBtn.textContent = isDone ? "Cofnij" : "Zrealizuj";
    statusBtn.disabled = session?.role !== "admin";
    statusBtn.addEventListener("click", () => toggleOrderStatus(order.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn--danger";
    deleteBtn.textContent = "Usuń";
    deleteBtn.disabled = session?.role !== "admin";
    deleteBtn.addEventListener("click", () => deleteOrder(order.id));

    actions.append(statusBtn, deleteBtn);
    orderList.appendChild(wrapper);
  });

  clearOrdersBtn.disabled = session?.role !== "admin";
};

const updateSessionUI = () => {
  if (!session) {
    sessionStatus.textContent = "Nie zalogowano";
    sessionMessage.textContent =
      "Zaloguj się, aby składać zamówienia lub zarządzać nimi w panelu admina.";
    logoutBtn.disabled = true;
    return;
  }

  const roleLabel = session.role === "admin" ? "Admin" : "Gracz";
  sessionStatus.textContent = `${roleLabel}: ${session.username}`;
  sessionMessage.textContent =
    session.role === "admin"
      ? "Masz pełen dostęp do listy zamówień. Możesz usuwać i realizować zamówienia."
      : "Możesz składać zamówienia. Panel admina jest zablokowany.";
  logoutBtn.disabled = false;
};

const handleOrder = (item) => {
  if (!session || session.role !== "user") {
    openLogin("user");
    return;
  }

  const order = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    player: session.username,
    item: item.name,
    status: "Oczekuje",
    createdAt: new Date().toLocaleString("pl-PL"),
  };

  orders = [order, ...orders];
  saveOrders();
  renderOrders();
};

const toggleOrderStatus = (id) => {
  orders = orders.map((order) =>
    order.id === id
      ? {
          ...order,
          status: order.status === "Zrealizowane" ? "Oczekuje" : "Zrealizowane",
        }
      : order
  );
  saveOrders();
  renderOrders();
};

const deleteOrder = (id) => {
  orders = orders.filter((order) => order.id !== id);
  saveOrders();
  renderOrders();
};

const openLogin = (role) => {
  loginRole = role;
  loginTitle.textContent = role === "admin" ? "Logowanie admina" : "Logowanie gracza";
  loginHint.textContent =
    role === "admin"
      ? "Demo: admin / panel"
      : "Demo: player / minecraft";
  loginModal.setAttribute("aria-hidden", "false");
};

const closeLogin = () => {
  loginModal.setAttribute("aria-hidden", "true");
  loginForm.reset();
};

const handleLogin = (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const username = formData.get("username").toString().trim();
  const password = formData.get("password").toString().trim();
  const allowed = credentials[loginRole];

  if (username === allowed.username && password === allowed.password) {
    session = { username, role: loginRole };
    saveSession();
    updateSessionUI();
    renderOrders();
    closeLogin();
  } else {
    loginHint.textContent = "Niepoprawne dane. Spróbuj ponownie.";
  }
};

const handleLogout = () => {
  session = null;
  saveSession();
  updateSessionUI();
  renderOrders();
};

clearOrdersBtn.addEventListener("click", () => {
  if (session?.role !== "admin") return;
  orders = [];
  saveOrders();
  renderOrders();
});

logoutBtn.addEventListener("click", handleLogout);
closeModal.addEventListener("click", closeLogin);
loginModal.addEventListener("click", (event) => {
  if (event.target === loginModal) closeLogin();
});
loginForm.addEventListener("submit", handleLogin);

document.querySelectorAll("[data-open-login]").forEach((button) => {
  button.addEventListener("click", () =>
    openLogin(button.getAttribute("data-open-login"))
  );
});

renderItems();
renderOrders();
updateSessionUI();
