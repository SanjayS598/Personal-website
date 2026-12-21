# Sanjay Shankar’s portfolio

A React portfolio with previews for About, Experience, and Projects, followed by an inline contact form. The detail pages provide more information, with research presentations listed alongside projects. Existing project and experience links still resolve to their entries.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Edit profile, project, and experience details in `src/content.js`. GitHub Pages serves `dist`, including the custom domain in `public/CNAME`. The contact form uses the existing Formspree endpoint.

## Visual direction

The live [uixmat.dev](https://www.uixmat.dev/) and its [source repository](https://github.com/uixmat/personal) informed the dark canvas and restrained interface. This portfolio samples its Geist headings into WebGL particles. On the homepage, wheel, swipe, and keyboard input move through a fixed viewport. Letterforms disperse and assemble into the next chapter, while a separate layer of dust provides depth. A white point sheds a trail of particles as the pointer moves, and violet particles gather around links and controls. Anime.js drives the opening assembly on the homepage and the dedicated pages. Regular text and the native pointer are available with reduced motion.
