const menu = {
  drinks: [
    {
      name: "Chocolate Wonderland", photo: "chocolate-wonderland", serving: "Hot", special: "Holiday special", featured: 3,
      ingredients: ["Dark hot chocolate", "House-made toasted marshmallow", "Whipped cream", "Cocoa powder"],
      alt: "Hot chocolate topped with toasted marshmallow, whipped cream and cocoa"
    },
    {
      name: "Matcha / Hōjicha Wonderland", photo: "tea-wonderland", serving: "Hot", special: "Holiday special",
      ingredients: ["Marukyu Koyamaen matcha or hōjicha", "Milk", "House-made toasted marshmallow", "Whipped cream", "Matcha or hōjicha powder"],
      alt: "The matcha version of Wonderland with a toasted marshmallow and tea-dusted whipped cream"
    },
    {
      name: "Matcha Tiramisu", photo: "matcha-tiramisu", serving: "Iced",
      ingredients: ["Marukyu Koyamaen matcha", "Milk", "Mascarpone tiramisu foam", "Cocoa powder", "Ladyfinger"],
      alt: "Iced matcha with cocoa-dusted tiramisu foam and a ladyfinger"
    },
    {
      name: "Matcha / Hōjicha Strawberry", photo: "strawberry", serving: "Iced", featured: 2,
      ingredients: ["Marukyu Koyamaen matcha or hōjicha latte", "House-made strawberry purée", "Cold foam", "Dried strawberries"],
      alt: "The matcha version of the strawberry latte with red purée and strawberry-topped cold foam"
    },
    {
      name: "Matcha Mango Sticky Rice", photo: "mango", serving: "Iced", featured: 1,
      ingredients: ["Marukyu Koyamaen matcha latte", "House-made coconut sticky rice", "Mango purée"],
      alt: "An iced green matcha latte layered over mango purée and coconut sticky rice"
    },
    {
      name: "Matcha Latte", photo: "matcha-latte", serving: "Hot or iced",
      ingredients: ["Marukyu Koyamaen matcha", "Milk"],
      alt: "An iced matcha latte with green tea swirling into milk"
    },
    {
      name: "Hōjicha Maple Latte", photo: "hojicha-maple", serving: "Hot or iced",
      ingredients: ["Marukyu Koyamaen hōjicha (roasted green tea)", "Milk", "Amber maple syrup"],
      alt: "An iced, toasted-brown hōjicha maple latte"
    },
    {
      name: "Matcha Yuzu Soda", photo: "matcha-yuzu-soda", serving: "Iced",
      ingredients: ["Marukyu Koyamaen matcha shot", "Yuzu honey paste", "Soda"],
      alt: "Green matcha over sparkling yuzu soda and ice"
    },
    {
      name: "Yuzu / Strawberry Soda", photo: "fruit-soda", serving: "Iced",
      ingredients: ["Yuzu honey paste or house-made strawberry purée", "Soda"],
      alt: "The strawberry soda option with fruit purée, bubbles and ice"
    },
    {
      name: "Cold Brew Latte", photo: "cold-brew-latte", serving: "Iced",
      ingredients: ["House-brewed cold brew", "Milk"],
      alt: "Cold brew coffee and milk swirling over ice"
    },
    {
      name: "Cold Brew Cloud", photo: "cold-brew-cloud", serving: "Iced",
      ingredients: ["House-brewed cold brew", "Cold foam"],
      alt: "Dark iced cold brew topped with a layer of white cold foam"
    },
    {
      name: "Tiramisu Cold Brew", photo: "tiramisu-cold-brew", serving: "Iced",
      ingredients: ["House-brewed cold brew", "Milk", "Tiramisu cold foam", "Cocoa powder", "Ladyfinger"],
      alt: "Iced tiramisu cold brew with cocoa-dusted foam and a ladyfinger"
    }
  ],
  sweets: [
    {
      name: "Japanese Purin", photo: "purin", serving: "Single or pack of 4",
      ingredients: ["Silky egg custard pudding", "Caramel"],
      alt: "A single serving of Japanese egg custard pudding with caramel"
    },
    {
      name: "Cake Jar", photo: "cake-jar", serving: "Single or pack of 4",
      flavors: ["Strawberry latte", "Coconut ube", "Black sesame"],
      alt: "Three cake jars in strawberry latte, coconut ube and black sesame"
    },
    {
      name: "Matcha Opera", photo: "matcha-opera", serving: "Single or pack of 4",
      ingredients: ["Matcha almond cake soaked in matcha syrup", "Matcha French buttercream", "Matcha super ganache", "Dark chocolate ganache"],
      alt: "A slice of matcha opera showing its layers of cake, buttercream and chocolate"
    },
    {
      name: "Matcha Chocolate Truffle Gift Box", photo: "truffle-box", serving: "Box of 6",
      ingredients: ["Matcha super ganache filling", "Toasted buckwheat (sobacha)"],
      alt: "An open gift box of six matcha chocolate truffles topped with toasted buckwheat"
    }
  ]
};
menu.featured = menu.drinks.filter(item => item.featured).sort((a,b) => a.featured - b.featured);

const menuGrid = document.getElementById("menu-grid");
const categoryPicker = document.querySelector(".filters");
const filters = [...categoryPicker.querySelectorAll("[data-filter]")];
const swipeLayout = matchMedia("(width < 600px)");

function alignSwipeCard(card) {
  if (!swipeLayout.matches) return;
  const bounds = card.getBoundingClientRect();
  const rail = menuGrid.getBoundingClientRect();
  if (bounds.left < rail.left - 1 || bounds.right > rail.right + 1) {
    menuGrid.scrollTo({left:menuGrid.scrollLeft + bounds.left - rail.left, behavior:"instant"});
  }
}
function menuText(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function makeStirIllustration(item, id) {
  const art = document.createElement("div");
  art.className = "stir-art";
  art.setAttribute("aria-hidden", "true");
  const layers = {
    "chocolate-wonderland":["#f3e2c9","#75503f"],
    "tea-wonderland":["#e9ddc3","#87a656"],
    strawberry:["#91ad61","#dc8290"],
    mango:["#90ad5e","#eab84e"],
    "hojicha-maple":["#b28b69","#e0bd8b"],
    "matcha-yuzu-soda":["#91ad61","#eacb79"],
    "fruit-soda":["#e9b8af","#ca6f75"],
    "cold-brew-latte":["#8c634e","#e2c6a6"],
    "cold-brew-cloud":["#f1e6d2","#74503e"],
    "tiramisu-cold-brew":["#cbb297","#7d5949"]
  };
  if (layers[item.photo]) {
    const [top,bottom] = layers[item.photo];
    art.style.setProperty("--tea-layer",top);
    art.style.setProperty("--base-layer",bottom);
  }

  // The ink outline stays still while the liquid lines and spoon make one turn.
  art.innerHTML = `<svg viewBox="0 0 90 97" fill="none">
    <defs><clipPath id="${id}-glass"><path d="M13 29 Q45 34 77 29 L69 81 Q46 91 21 81Z"/></clipPath></defs>
    <g clip-path="url(#${id}-glass)">
      <path fill="#f8efcf" d="M10 28H80V88H10z"/>
      <path class="stir-base" d="M6 66 Q19 60 34 67T61 68T86 60 V94 H6Z"/>
      <path class="stir-tea" d="M4 25 H86 V47 Q70 53 57 48T30 47T4 52Z"/>
      <path class="stir-ripple" d="M15 51 Q27 44 41 49T67 51T82 47"/>
      <path class="stir-ripple stir-ripple-lower" d="M8 70 Q26 61 41 68T70 69T83 65"/>
    </g>
    <path d="M12 25 Q45 35 78 25 L70 81 Q68 86 46 87 Q25 87 20 81Z" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
    <ellipse cx="45" cy="25" rx="33" ry="6" fill="var(--tea-layer)" stroke="currentColor" stroke-width="1.65"/>
    <path class="stir-surface" d="M25 25c7-3 18-3 23-2m4 4 8-1" stroke="#e5ecd4" stroke-width="1.5" stroke-linecap="round"/>
    <path class="stir-spoon" d="M46 25 62 5q1-2 3-1t1 3L49 26" stroke="currentColor" fill="#e7ceb0" stroke-width="1.55" stroke-linejoin="round"/>
  </svg>`;
  return art;
}

function fillDetails(panel, item, isDrink) {
  const summary = document.createElement("div");
  summary.className = "ingredient-summary";
  const ingredientCopy = document.createElement("div");
  const ingredients = item.flavors || item.ingredients;
  const heading = menuText("h3", "ingredients-heading", item.flavors ? "Flavors" : "Ingredients");
  heading.append(menuText("span", "detail-for", " · " + item.name));
  ingredientCopy.append(heading);
  const list = document.createElement("ul");
  list.className = "ingredient-list";
  list.append(...ingredients.map(name => menuText("li", "", name)));
  ingredientCopy.append(list);
  summary.append(ingredientCopy);
  if (isDrink) summary.append(makeStirIllustration(item, panel.id));
  panel.append(summary);
}

function renderMenu(category) {
  if (categoryPicker.dataset.current === category) return;
  const previousIndex = filters.findIndex(button => button.dataset.filter === categoryPicker.dataset.current);
  categoryPicker.dataset.current = category;
  const isDrink = category !== "sweets";
  document.getElementById("drink-extras").hidden = !isDrink;
  filters.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === category)));
  const cards = menu[category].map((item, index) => {
    const card = document.createElement("article");
    card.className = "menu-card";
    // In the two-column tablet grid, place details below the selected pair of photos.
    card.style.setProperty("--compact-row", Math.floor(index / 2));
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "card-toggle";
    toggle.innerHTML = '<span class="card-photo"><img loading="lazy" decoding="async" alt=""></span><span class="card-text"><span class="card-caption"><span class="card-title"></span><span class="card-meta"></span></span><span class="detail-plus" aria-hidden="true">+</span></span>';
    const image = toggle.querySelector("img");
    image.src = "assets/menu-boards/" + item.photo + ".webp";
    image.alt = item.alt || "";
    const title = toggle.querySelector(".card-title");
    title.textContent = item.name;
    const meta = [item.serving, item.special].filter(Boolean).join(" · ");
    toggle.querySelector(".card-meta").textContent = meta;
    const panel = document.createElement("div");
    panel.id = "menu-details-" + category + "-" + index;
    panel.className = "card-detail";
    panel.hidden = true;
    toggle.setAttribute("aria-controls", panel.id);
    function setOpen(open) {
      if (open && !panel.hasChildNodes()) fillDetails(panel, item, isDrink);
      toggle.setAttribute("aria-expanded", String(open));
      const details = item.flavors ? "flavors" : "ingredients";
      toggle.setAttribute("aria-label", item.name + ", " + meta + ". " + (open ? "Hide " : "Show ") + details);
      toggle.querySelector(".detail-plus").textContent = open ? "−" : "+";
      panel.hidden = !open;
    }
    setOpen(false);
    toggle.addEventListener("click", () => {
      if (panel.hidden) alignSwipeCard(card);
      setOpen(panel.hidden);
    });
    card.addEventListener("keydown", event => {
      if (event.key === "Escape" && !panel.hidden) {
        setOpen(false);
        toggle.focus({preventScroll:true});
      }
    });
    card.append(toggle, panel);
    return card;
  });
  menuGrid.replaceChildren(...cards);
  menuGrid.scrollLeft = 0;
  if (previousIndex >= 0 && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    const nextIndex = filters.findIndex(button => button.dataset.filter === category);
    const offset = nextIndex > previousIndex ? "9px" : "-9px";
    menuGrid.getAnimations().forEach(animation => animation.cancel());
    menuGrid.animate(
      [{ opacity: 0.18, transform: "translateX(" + offset + ")" }, { opacity: 1, transform: "none" }],
      { duration: 250, easing: "cubic-bezier(.2,.75,.25,1)" }
    );
  }
}

menuGrid.addEventListener("focusin", event => {
  const card = event.target.closest(".menu-card");
  if (card && event.target.matches(":focus-visible")) alignSwipeCard(card);
});

// A detail panel from a previous swipe should not leave space below the new card.
menuGrid.addEventListener("scrollend", () => {
  if (!swipeLayout.matches) return;
  const rail = menuGrid.getBoundingClientRect();
  for (const toggle of menuGrid.querySelectorAll('.card-toggle[aria-expanded="true"]')) {
    const card = toggle.getBoundingClientRect();
    const center = card.left + card.width / 2;
    if (center < rail.left || center > rail.right) toggle.click();
  }
});

filters.forEach(button => button.addEventListener("click", () => renderMenu(button.dataset.filter)));
const requestedMenu = new URLSearchParams(location.search).get("menu");
renderMenu(filters.some(button => button.dataset.filter === requestedMenu) ? requestedMenu : "featured");

const navToggle = document.querySelector(".nav-toggle");
const mobileNav = document.getElementById("mobile-nav");
function toggleMenu(open) {
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  mobileNav.hidden = !open;
}
navToggle.addEventListener("click", () => toggleMenu(mobileNav.hidden));
mobileNav.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link) return;
  if (link.hash) {
    event.preventDefault();
    toggleMenu(false);
    if (location.hash === link.hash) document.querySelector(link.hash)?.scrollIntoView();
    else location.hash = link.hash;
  } else {
    toggleMenu(false);
  }
});
document.addEventListener("click", event => {
  if (!mobileNav.hidden && !mobileNav.contains(event.target) && !navToggle.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !mobileNav.hidden) {
    toggleMenu(false);
    navToggle.focus();
  }
});
matchMedia("(max-width: 700px)").addEventListener("change", () => toggleMenu(false));
