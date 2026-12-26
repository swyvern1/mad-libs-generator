const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const templatesContext = { window: {} };
vm.runInNewContext(
  fs.readFileSync(path.join(root, "story-library.js"), "utf8"),
  templatesContext
);
const templates = templatesContext.window.STORY_TEMPLATES;
const sampleWords = {
  adjective: "bright",
  noun: "bicycle",
  animal: "otter",
  verb: "moonwalk",
  place: "a quiet beach",
  food: "dumplings",
  adverb: "unexpectedly",
  exclamation: "Well, that explains it!"
};

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, value);
    }
  };
}

function createLocks() {
  let queue = Promise.resolve();
  return {
    request(_name, callback) {
      const result = queue.then(callback);
      queue = result.then(() => undefined, () => undefined);
      return result;
    }
  };
}

function createApp(storage, locks, words = sampleWords) {
  const elements = new Map();
  const makeElement = () => ({
    attributes: {},
    disabled: false,
    hidden: false,
    textContent: "",
    value: 0,
    addEventListener(type, callback) {
      this[`on${type}`] = callback;
    },
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    removeAttribute(name) {
      delete this.attributes[name];
    },
    focus() {},
    scrollIntoView() {}
  });
  const document = {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, makeElement());
      return elements.get(selector);
    }
  };
  const form = document.querySelector("#mad-libs-form");
  form.reportValidity = () => true;
  form.querySelector = () => ({ focus() {} });
  const window = {
    STORY_TEMPLATES: templates,
    localStorage: storage,
    addEventListener() {}
  };
  class TestFormData {
    get(name) {
      return words[name];
    }
  }

  vm.runInNewContext(
    fs.readFileSync(path.join(root, "app.js"), "utf8"),
    { document, window, navigator: { locks }, FormData: TestFormData }
  );

  return {
    elements,
    async submit() {
      await form.onsubmit({ preventDefault() {} });
    }
  };
}

test("builds 700 distinct, complete story templates", () => {
  assert.equal(templates.length, 700);
  assert.equal(new Set(templates.map(({ id }) => id)).size, 700);
  assert.equal(new Set(templates.map(({ title }) => title)).size, 700);

  const stories = templates.map((template) => template.render(sampleWords));
  assert.equal(new Set(stories).size, 700);
  assert.ok(stories.every((story) => story.includes(sampleWords.exclamation)));
  assert.ok(stories.every((story) => story.includes(sampleWords.place)));
});

test("includes the original Most Unusual Day story with all eight prompts", () => {
  const original = templates.find(({ title }) => title === "The Most Unusual Day");
  assert.ok(original);

  const story = original.render(sampleWords);
  for (const word of Object.values(sampleWords)) {
    assert.ok(story.includes(word), `story is missing the prompt value "${word}"`);
  }
  assert.equal(story.match(/moonwalk/g).length, 2);
  assert.ok(story.includes("The locals gasped as it began to"));
  assert.ok(story.includes("Nobody questioned it."));
});

test("escapes submitted words before rendering them as story markup", async () => {
  const storage = createStorage();
  const hostileWords = { ...sampleWords, adjective: '<img src=x onerror="alert(1)">' };
  const app = createApp(storage, createLocks(), hostileWords);

  await app.submit();
  const output = app.elements.get("#story-text").innerHTML;
  assert.equal(output.includes("<img"), false);
  assert.ok(output.includes("&lt;img"));
});

test("reserves distinct stories across tabs and keeps history after reload", async () => {
  const storage = createStorage();
  const locks = createLocks();
  const firstTab = createApp(storage, locks);
  const secondTab = createApp(storage, locks);

  await Promise.all([firstTab.submit(), secondTab.submit()]);

  const saved = JSON.parse(storage.getItem("plot-twist.seen-stories.v1"));
  assert.equal(saved.version, 2);
  assert.equal(saved.seen.length, 2);
  assert.notEqual(
    firstTab.elements.get("#story-title").textContent,
    secondTab.elements.get("#story-title").textContent
  );

  const reloadedTab = createApp(storage, locks);
  await reloadedTab.submit();
  const afterReload = JSON.parse(storage.getItem("plot-twist.seen-stories.v1"));
  assert.equal(afterReload.seen.length, 3);
  assert.ok(afterReload.seen.includes(saved.seen[0]));
  assert.ok(afterReload.seen.includes(saved.seen[1]));
});

test("migrates prior progress so the original story can replace slot 700", async () => {
  const oldSeen = Array.from({ length: 700 }, (_, index) => index + 1);
  const storage = createStorage({
    "plot-twist.seen-stories.v1": JSON.stringify({ version: 1, seen: oldSeen })
  });
  const app = createApp(storage, createLocks());

  assert.equal(app.elements.get("#read-count").textContent, "699");
  await app.submit();

  assert.equal(app.elements.get("#story-title").textContent, "The Most Unusual Day");
  const saved = JSON.parse(storage.getItem("plot-twist.seen-stories.v1"));
  assert.equal(saved.version, 2);
  assert.equal(saved.seen.length, 700);
});

test("stops after all 700 stories instead of replaying the library", async () => {
  const storage = createStorage();
  const app = createApp(storage, createLocks());

  for (let index = 0; index < 700; index += 1) {
    await app.submit();
  }

  const saved = JSON.parse(storage.getItem("plot-twist.seen-stories.v1"));
  assert.equal(saved.seen.length, 700);
  assert.equal(new Set(saved.seen).size, 700);
  assert.equal(app.elements.get("#submit-button").disabled, true);
  assert.equal(app.elements.get("#completion-message").hidden, false);
});
