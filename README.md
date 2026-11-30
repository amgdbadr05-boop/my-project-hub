# My Project Hub
Static HTML/CSS/JavaScript directory. No dependencies or build step.

## Run
Open this folder using VS Code Live Server or run `python -m http.server 8000` from the folder and visit `http://localhost:8000`. Do not open index.html using file://.

## Add a project
1. Copy your unchanged project folder into `projects/` (external sites need no folder).
2. Put its screenshot in `assets/images/`.
3. Add an object to `projects.json`, following the existing examples. Use a unique id, bilingual name and description, image path, projectUrl, githubUrl (or empty string), category. Use relative local paths without a leading slash, or full HTTPS URLs for external sites. Keep valid JSON (no trailing commas).
4. Commit and push. No HTML or JavaScript changes are needed.

The included three sample entries are placeholders, not implementations of your existing projects. Replace or remove them. Their artwork is illustrative. Preview shows a screenshot and description rather than embedding the live website (external sites may block iframes). Visit and GitHub open new tabs so the hub remains available. Arbitrary category labels are shown as entered unless they match a built-in translation; project names/descriptions are always read from JSON. Missing repository links are disabled. Contact points to project repositories because no personal contact details were provided.

## Deploy
GitHub Pages: put the contents of this folder at the repository root, then Settings → Pages → Deploy from a branch → main / root. Netlify: upload the folder or connect the repository; no build command, publish directory `.`. Existing projects must themselves support static hosting; backend-dependent sites should be linked externally. Relative paths in the hub support repository subpaths, but original projects must manage their own asset paths.

Only language and theme preferences are saved locally. No project records are stored in browser storage.
