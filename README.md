# MathLab — Beta

MathLab is a static educational platform with interactive mathematics trainers.
This beta package includes two ready-to-use courses:

- **Higher Algebra**
- **Integration**

Other courses are planned and are not included in this beta release.

## Run locally

Open `index.html` in a modern browser. The site uses local CSS, JavaScript and KaTeX assets; no build step or external CDN is required for the core interface.

## Publish with GitHub Pages

1. Put the contents of this folder in the root of a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then click **Save**.

## Progress storage

Learning progress is stored in the browser's `localStorage`. It is not synchronized between devices or browsers.

## Beta note

This package is based on the MathLab v1.0.1 working update. It contains only the files needed to serve the website; internal backups, development tests, templates and project instructions are intentionally not included in the public deployment package.
