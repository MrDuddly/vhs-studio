<p align="center"><img src="img/logo.svg" alt="VHS Studio" width="320"></p>

# VHS Studio

Design your own VHS box covers and tape labels in the browser, then print them at real size.

## Features

- Canvas-style editor with layers, images, text, stickers and photo frames
- Unfolded box layout with front, back, spines, top and bottom
- Face label and spine label pages
- Gradients, patterns and background images
- 3D preview and panels that open in separate windows
- Copy and paste items between projects
- PNG and print-ready PDF export, including two projects on one sheet
- Black and white themes

## How to use

1. Open `index.html` (or the published site) in Chrome or Edge.
2. Design your cover and labels.
3. Name your project and press `Ctrl+S` to save it.
4. Print the PDF at **100% / actual size**. Test on plain paper first.

An internet connection is needed for web fonts, PDF export and image search. Image search also needs your own [Serper](https://serper.dev) API key, typed in the app. Never commit the key.

## Project structure

| Path | Content |
|---|---|
| `index.html` | Page layout |
| `css/` | Editor layout and theme colors |
| `js/app.js` | Editor |
| `js/interface.js` | Theme, windows, saving, copy and paste |
| `js/footer.js` | Default back cover footer |
| `img/` | Logo |

## Notes

Fan-made tool for personal projects. Movie and cartoon titles, characters and artwork belong to their owners.

## Author

Created by **MrDuddly**.

Live site: https://mrduddly.github.io/vhs-studio/
