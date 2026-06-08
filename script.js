const characterSets = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?"
};

const ambiguousCharacters = new Set(["O", "0", "I", "l", "1"]);
const storageKey = "passforge-preferences";

const defaultPreferences = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  avoidAmbiguous: false,
  darkMode: window.matchMedia("(prefers-color-scheme: dark)").matches
};

const elements = {
  passwordCard: document.querySelector("#passwordCard"),
  passwordOutput: document.querySelector("#passwordOutput"),
  length: document.querySelector("#length"),
  lengthValue: document.querySelector("#lengthValue"),
  optionInputs: document.querySelectorAll("[data-option]"),
  copyBtn: document.querySelector("#copyBtn"),
  visibilityBtn: document.querySelector("#visibilityBtn"),
  regenerateBtn: document.querySelector("#regenerateBtn"),
  regenerateIcon: document.querySelector(".regen-icon"),
  themeToggle: document.querySelector("#themeToggle"),
  strengthLabel: document.querySelector("#strengthLabel"),
  strengthScore: document.querySelector("#strengthScore"),
  strengthBar: document.querySelector("#strengthBar"),
  suggestions: document.querySelector("#suggestions"),
  toast: document.querySelector("#toast"),
  brandLength: document.querySelector("#brandLength"),
  brandTypes: document.querySelector("#brandTypes"),
  brandScore: document.querySelector("#brandScore")
};

const renderIcons = () => {
  if (window.lucide) {
    lucide.createIcons();
  }
};

const loadPreferences = () => {
  try {
    return { ...defaultPreferences, ...JSON.parse(localStorage.getItem(storageKey)) };
  } catch {
    return { ...defaultPreferences };
  }
};

let preferences = loadPreferences();
let toastTimer;

const savePreferences = () => {
  localStorage.setItem(storageKey, JSON.stringify(preferences));
};

const randomInteger = (max) => {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % max;
};

const sanitizeSet = (characters) => {
  if (!preferences.avoidAmbiguous) return characters;
  return [...characters].filter((char) => !ambiguousCharacters.has(char)).join("");
};

const getActiveSets = () => {
  return Object.entries(characterSets)
    .filter(([key]) => preferences[key])
    .map(([key, characters]) => ({ key, characters: sanitizeSet(characters) }))
    .filter((set) => set.characters.length > 0);
};

const shuffle = (items) => {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInteger(index + 1);
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
  return items;
};

const generatePassword = () => {
  const activeSets = getActiveSets();

  if (!activeSets.length) {
    preferences.lowercase = true;
    document.querySelector("[data-option='lowercase']").checked = true;
    return generatePassword();
  }

  const pool = activeSets.map((set) => set.characters).join("");
  const requiredCharacters = activeSets.map((set) => set.characters[randomInteger(set.characters.length)]);
  const remainingLength = Math.max(preferences.length - requiredCharacters.length, 0);
  const password = [...requiredCharacters];

  for (let index = 0; index < remainingLength; index += 1) {
    password.push(pool[randomInteger(pool.length)]);
  }

  return shuffle(password).slice(0, preferences.length).join("");
};

const calculateStrength = (password) => {
  const diversityChecks = [
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password)
  ];

  const diversity = diversityChecks.filter(Boolean).length;
  const lengthScore = Math.min(password.length * 3.2, 64);
  const diversityScore = diversity * 9;
  const ambiguityBonus = preferences.avoidAmbiguous ? 4 : 0;
  const score = Math.min(Math.round(lengthScore + diversityScore + ambiguityBonus), 100);
  const label = score >= 76 ? "Strong" : score >= 46 ? "Medium" : "Weak";
  const suggestions = [];

  if (password.length < 12) suggestions.push("Use at least 12 characters.");
  if (password.length < 16) suggestions.push("Increase length to 16+ for stronger protection.");
  if (diversity < 3) suggestions.push("Mix uppercase, lowercase, numbers, and symbols.");
  if (!preferences.symbols) suggestions.push("Enable symbols for better entropy.");
  if (!preferences.avoidAmbiguous) suggestions.push("Turn on ambiguous-character filtering when readability matters.");
  if (!suggestions.length) suggestions.push("Excellent mix of length and character diversity.");

  return { score, label, diversity, suggestions };
};

const strengthColor = (label) => {
  if (label === "Strong") return "strength-strong";
  if (label === "Medium") return "strength-medium";
  return "strength-weak";
};

const animateRegeneration = () => {
  elements.passwordCard.classList.remove("password-card-regen");
  elements.regenerateIcon.classList.remove("regen-spin");
  void elements.passwordCard.offsetWidth;
  elements.passwordCard.classList.add("password-card-regen");
  elements.regenerateIcon.classList.add("regen-spin");
};

const updateStrength = (password) => {
  const result = calculateStrength(password);
  elements.strengthLabel.textContent = result.label;
  elements.strengthScore.textContent = `${result.score}/100`;
  elements.strengthBar.style.width = `${result.score}%`;
  elements.strengthBar.className = `strength-bar ${strengthColor(result.label)}`;
  elements.suggestions.textContent = result.suggestions.join(" ");
  elements.brandLength.textContent = preferences.length;
  elements.brandTypes.textContent = result.diversity;
  elements.brandScore.textContent = result.score;
};

const syncControls = () => {
  elements.length.value = preferences.length;
  elements.lengthValue.textContent = preferences.length;
  elements.optionInputs.forEach((input) => {
    input.checked = Boolean(preferences[input.dataset.option]);
  });
  document.documentElement.classList.toggle("dark", preferences.darkMode);
  renderIcons();
};

const refreshPassword = ({ animate = true } = {}) => {
  const password = generatePassword();
  elements.passwordOutput.value = password;
  updateStrength(password);
  savePreferences();

  if (animate) {
    animateRegeneration();
  }
};

const showToast = (message) => {
  clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  toastTimer = setTimeout(() => elements.toast.classList.remove("show"), 1900);
};

const copyPassword = async () => {
  try {
    await navigator.clipboard.writeText(elements.passwordOutput.value);
    showToast("Password copied to clipboard");
  } catch {
    elements.passwordOutput.select();
    document.execCommand("copy");
    showToast("Password copied");
  }
};

const toggleVisibility = () => {
  const isHidden = elements.passwordOutput.type === "password";
  elements.passwordOutput.type = isHidden ? "text" : "password";
  elements.visibilityBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  elements.visibilityBtn.innerHTML = `<i data-lucide="${isHidden ? "eye-off" : "eye"}"></i>`;
  renderIcons();
};

const bindEvents = () => {
  elements.length.addEventListener("input", (event) => {
    preferences.length = Number(event.target.value);
    elements.lengthValue.textContent = preferences.length;
    refreshPassword();
  });

  elements.optionInputs.forEach((input) => {
    input.addEventListener("change", (event) => {
      preferences[event.target.dataset.option] = event.target.checked;
      refreshPassword();
    });
  });

  elements.copyBtn.addEventListener("click", copyPassword);
  elements.visibilityBtn.addEventListener("click", toggleVisibility);
  elements.regenerateBtn.addEventListener("click", () => refreshPassword());
  elements.themeToggle.addEventListener("click", () => {
    preferences.darkMode = !preferences.darkMode;
    syncControls();
    savePreferences();
  });
};

syncControls();
bindEvents();
refreshPassword({ animate: false });
