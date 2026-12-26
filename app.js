(() => {
  const STORAGE_KEY = "plot-twist.seen-stories.v1";
  const STORAGE_LOCK = "plot-twist.story-reservation";
  const VERSION = 2;
  const fields = ["adjective", "noun", "animal", "verb", "place", "food", "adverb", "exclamation"];
  const templates = window.STORY_TEMPLATES;
  const templateIds = new Set(templates.map((template) => template.id));
  const form = document.querySelector("#mad-libs-form");
  const storyCard = document.querySelector("#story");
  const storyTitle = document.querySelector("#story-title");
  const storyText = document.querySelector("#story-text");
  const progress = document.querySelector("#story-progress");
  const readCount = document.querySelector("#read-count");
  const remainingCount = document.querySelector("#remaining-count");
  const historyStatus = document.querySelector("#history-status");
  const completionMessage = document.querySelector("#completion-message");
  const submitButton = document.querySelector("#submit-button");
  const nextButton = document.querySelector("#next-story-button");
  const copyButton = document.querySelector("#copy-button");
  const copyStatus = document.querySelector("#copy-status");
  let seenStories = new Set();
  let historyUnavailable = false;
  let isGenerating = false;

  function readSeenStories() {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === null) return new Set();

    const record = JSON.parse(saved);
    if (![VERSION, 1].includes(record?.version) || !Array.isArray(record.seen)) {
      throw new Error("The saved story history has an unsupported format.");
    }

    const seen = new Set(record.seen);
    if (
      seen.size !== record.seen.length ||
      [...seen].some((id) => !Number.isInteger(id) || !templateIds.has(id))
    ) {
      throw new Error("The saved story history is invalid.");
    }

    if (record.version === 1) seen.delete(700);
    return seen;
  }

  function pauseForHistoryError() {
    historyUnavailable = true;
    historyStatus.hidden = false;
    historyStatus.textContent = "Saved story history is unavailable. It was left untouched, and story generation is paused to prevent repeats.";
    submitButton.disabled = true;
    submitButton.textContent = "History unavailable";
    progress.removeAttribute("value");
    readCount.textContent = "—";
    remainingCount.textContent = "Progress unavailable";
  }

  function updateProgress() {
    if (historyUnavailable) {
      submitButton.disabled = true;
      return;
    }

    const read = seenStories.size;
    const total = templates.length;
    readCount.textContent = String(read);
    remainingCount.textContent = `${total - read} ${total - read === 1 ? "story" : "stories"} left`;
    progress.max = total;
    progress.value = read;
    progress.setAttribute("aria-label", `${read} of ${total} stories read`);
    const complete = read === total;
    completionMessage.hidden = !complete;
    nextButton.hidden = complete;
    submitButton.disabled = complete || historyUnavailable || isGenerating;
    if (!isGenerating && !historyUnavailable) {
      submitButton.textContent = complete ? "Library complete" : "Make my story";
    }
  }

  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  async function reserveStory() {
    if (!navigator.locks || typeof navigator.locks.request !== "function") {
      throw new Error("Cross-tab-safe story history is not supported in this browser.");
    }

    return navigator.locks.request(STORAGE_LOCK, () => {
      const latestSeen = readSeenStories();
      const available = templates.filter((template) => !latestSeen.has(template.id));
      if (available.length === 0) return { complete: true, seen: latestSeen };

      const template = available[Math.floor(Math.random() * available.length)];
      const nextSeen = new Set(latestSeen);
      nextSeen.add(template.id);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: VERSION,
        seen: [...nextSeen]
      }));

      return { complete: false, template, seen: nextSeen };
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity() || historyUnavailable || isGenerating) return;

    const formData = new FormData(form);
    const words = Object.fromEntries(fields.map((name) => [
      name,
      escapeHtml(formData.get(name).trim())
    ]));

    isGenerating = true;
    submitButton.disabled = true;
    submitButton.textContent = "Saving your story…";

    try {
      const reservation = await reserveStory();
      seenStories = reservation.seen;
      updateProgress();

      if (reservation.complete) return;

      storyTitle.textContent = reservation.template.title;
      storyText.innerHTML = reservation.template.render(words);
      storyCard.hidden = false;
      copyStatus.textContent = "";
      storyCard.focus();
    } catch {
      pauseForHistoryError();
    } finally {
      isGenerating = false;
      updateProgress();
    }
  });

  nextButton.addEventListener("click", () => {
    form.querySelector("input").focus();
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(storyText.innerText);
      copyStatus.textContent = "Story copied.";
    } catch {
      copyStatus.textContent = "Copy isn't available in this browser.";
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    try {
      seenStories = readSeenStories();
      updateProgress();
    } catch {
      pauseForHistoryError();
    }
  });

  try {
    seenStories = readSeenStories();
    if (templates.length !== 700) throw new Error("The story library must contain 700 stories.");
    updateProgress();
  } catch {
    pauseForHistoryError();
  }
})();
