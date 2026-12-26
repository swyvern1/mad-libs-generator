(() => {
  const settings = [
    ["The Overnight Museum", "the west gallery after closing time", "a portrait that had quietly changed its pose"],
    ["The Last Train to Elsewhere", "the platform at the end of the line", "a timetable with one impossible destination"],
    ["The Rooftop Garden", "a garden above the busiest street", "a tomato plant taller than the antenna"],
    ["The Floating Market", "a market that drifted along the canal", "a basket that kept arriving before it was sent"],
    ["The Quiet Observatory", "a small observatory on a windy hill", "a telescope pointed at a very familiar rooftop"],
    ["The Clockwork Boardwalk", "a seaside boardwalk full of little machines", "a mechanical gull carrying a handwritten note"],
    ["The Library of Lost Maps", "a library where every map led somewhere new", "an atlas that had drawn a map of itself"],
    ["The Weather Station", "a weather station on a faraway island", "a forecast for weather no instrument could identify"],
    ["The Pocket-Sized Kingdom", "a miniature town tucked inside a suitcase", "a bridge that had packed up and left overnight"],
    ["The Underwater Post Office", "a post office beneath the blue water", "a letter addressed to tomorrow"]
  ];

  const characters = [
    ["the night archivist", "was cataloguing an especially suspicious collection"],
    ["the visiting cartographer", "was trying to fold a map that would not stay still"],
    ["the retired detective", "was following a trail of very neat footprints"],
    ["the junior inventor", "was testing a machine with exactly one button"],
    ["the street musician", "was tuning an instrument that only played one note"],
    ["the theater stage manager", "was looking for a missing prop before curtain time"],
    ["the weather reporter", "was preparing a forecast for an audience of three"],
    ["the tea shop owner", "was perfecting a recipe with an unusually long name"],
    ["the curious courier", "was sorting parcels by smell instead of address"],
    ["the community librarian", "was trying to return a book that kept re-shelving itself"]
  ];

  const missions = [
    ["The Sealed Parcel", "deliver a sealed parcel without learning what was inside", "the recipient turned out to be waiting in the most obvious place"],
    ["The Missing Minute", "find a minute that had vanished from every clock", "the missing minute had been hiding in a very busy pocket"],
    ["The Escaped Parade", "guide a runaway parade float back to its route", "the float stopped only when everyone walked backward"],
    ["The Quiet Festival", "help the town prepare a festival with no sound at all", "the quietest celebration became the most memorable one"],
    ["The Borrowed Color", "return the color that had disappeared from a mural", "the color came back brighter after a little rest"],
    ["The Mystery Echo", "discover who was answering every question from the tunnel", "the echo had been practicing its own introduction"],
    ["The Stubborn Song", "convince a stubborn machine to play one cheerful song", "the machine finally performed a tune nobody could stop humming"]
  ];

  const templates = [];

  settings.forEach(([, setting, clue]) => {
    characters.forEach(([character, task]) => {
      missions.forEach(([mission, goal, ending]) => {
        const number = templates.length + 1;
        if (number === 700) {
          templates.push({
            id: number,
            number,
            title: "The Most Unusual Day",
            render(words) {
              return `On a perfectly ordinary morning, a <span class="story-word">${words.adjective}</span> <span class="story-word">${words.noun}</span> rolled into town riding a <span class="story-word">${words.animal}</span>. The locals gasped as it began to <span class="story-word">${words.verb}</span> all the way to <span class="story-word">${words.place}</span>. There, the mayor offered it a mountain of <span class="story-word">${words.food}</span>. “<span class="story-word">${words.exclamation}</span>,” it cried, and <span class="story-word">${words.adverb}</span> declared itself the new mayor. Nobody questioned it. They were too busy learning to <span class="story-word">${words.verb}</span>.`;
            }
          });
          return;
        }

        templates.push({
          id: number,
          number,
          title: `Story ${String(number).padStart(3, "0")} · ${mission}`,
          render(words) {
            return `At ${words.place}, a <span class="story-word">${words.adjective}</span> <span class="story-word">${words.noun}</span> arrived in ${setting}. ${clue} was waiting for ${character}, who ${task}. A <span class="story-word">${words.animal}</span> had borrowed all the <span class="story-word">${words.food}</span> and would return it only if someone could ${words.verb}. The unlikely team set out to ${goal}. “<span class="story-word">${words.exclamation}</span>,” said ${character} as they worked <span class="story-word">${words.adverb}</span>. In the end, ${ending}.`;
          }
        });
      });
    });
  });

  window.STORY_TEMPLATES = templates;
})();
