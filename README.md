# PassForge - Password Generator

PassForge is a modern, responsive password generator page built with HTML, CSS, JavaScript, and Tailwind CSS CDN. It uses an authentication-style split layout with glassmorphism, gradients, dark mode, smooth animations, and real password security controls.

## Features

- Modern split-screen authentication UI
- Responsive layout for desktop, tablet, and mobile
- Light and dark mode toggle
- Auto-generates a password on page load
- Regenerates password when settings change
- Password length slider
- Toggle options for uppercase, lowercase, numbers, and symbols
- Avoid ambiguous characters option
- Password strength indicator with animated progress bar
- Security suggestions based on length and character diversity
- Copy-to-clipboard button with toast feedback
- Show/hide password toggle
- Smooth hover, focus, toggle, and regeneration animations
- Saves user preferences in `localStorage`

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Tailwind CSS via CDN
- Lucide icons via CDN

## Project Structure

```text
Password generator/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Getting Started

Clone the repository:

```bash
git clone https://github.com/your-username/your-repository-name.git
```

Open the project folder:

```bash
cd your-repository-name
```

Run with a local server:

```bash
python -m http.server 5173
```

Then open:

```text
http://localhost:5173
```

You can also open `index.html` directly in a browser, but using a local server is recommended for the best clipboard behavior.

## GitHub Pages Deployment

1. Push the project to GitHub.
2. Open the repository on GitHub.
3. Go to `Settings`.
4. Open `Pages`.
5. Under `Build and deployment`, choose `Deploy from a branch`.
6. Select the `main` branch and `/root`.
7. Save the settings.

GitHub will provide a live URL after deployment.

## Notes

This project is frontend-only and does not store or send generated passwords anywhere. Password generation happens locally in the browser using the Web Crypto API.

## License

This project is open source and available under the MIT License.
