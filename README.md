# Aperture One

A dependency-free cinematic landing page concept for a product or studio launch.
It uses plain HTML, CSS, and JavaScript to create a moody full-screen experience
with animated typography, smooth section navigation, an interactive canvas
atmosphere, and responsive layouts.

## Features

- Fixed cinematic navigation with anchored sections
- Canvas-based atmosphere that reacts to pointer movement and scroll
- Word-by-word headline reveal animation
- Smooth wheel and anchor scrolling
- Scroll progress meter on desktop
- Responsive hero, story, feature, and launch sections
- `prefers-reduced-motion` support for users who request less animation

## Project Structure

```text
.
+-- index.html    # Page markup and section content
+-- styles.css    # Layout, visual design, responsive rules, animations
`-- app.js        # Canvas animation, reveal observers, smooth scrolling
```

## Getting Started

No build step or package installation is required.

Open `index.html` directly in a browser, or serve the folder with any static
file server:

```bash
python -m http.server 8000
```

Then visit:

```text
http://localhost:8000
```

## Customization

- Update brand, navigation labels, section copy, and the email link in
  `index.html`.
- Adjust the color palette and spacing variables in the `:root` block of
  `styles.css`.
- Tune canvas particle density, scroll smoothing, and pointer response in
  `app.js`.

## Browser Support

The page uses modern browser APIs including `canvas`, `IntersectionObserver`,
CSS custom properties, and `prefers-reduced-motion`. It is intended for current
desktop and mobile browsers.
