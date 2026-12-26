# Plot Twist — Mad Libs

A responsive Mad Libs game with 700 distinct story templates. Enter eight words to generate a story and explore the library without repeats.

## Run locally

Serve this folder from localhost (for example, `python -m http.server 8000`) and open `http://localhost:8000`. The browser's Web Locks API is used to reserve stories safely across tabs.

## No-repeat history

Read story IDs are saved in this browser's local storage before a story is shown. The library won't repeat a saved story and stops after all 700 have been read. Progress is local to this browser profile; clearing this site's data removes that history.

## Publish with GitHub Pages

This is a static site with no build step. In the repository settings, choose **Pages**, set the source to the `main` branch and `/ (root)`, then save. The site will be available at:

<https://swyvern1.github.io/mad-libs-generator/>

## Font

Mona Sans is bundled locally in `fonts/` and licensed under the SIL Open Font License. See `fonts/OFL.txt`.
