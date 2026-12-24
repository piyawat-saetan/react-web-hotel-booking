# Laem Tawan

A website for a fictional pool villa hotel. It opens with a tour in one unbroken drone shot, from sunrise to night, and the scrollbar is the throttle. Below it is the rest of the hotel: villas, dining, spa, activities, events, directions and dates.

### [▶ Open the live demo](https://piyawat-saetan.github.io/react-web-hotel-booking/)

[![A flight over the sea, across a pool, through a bedroom, up a forest path, through a round gate, past a diver at sunset and back to the cape at night](docs/demo.webp)](https://piyawat-saetan.github.io/react-web-hotel-booking/)

Built with [React](https://react.dev), [three.js](https://threejs.org), CSS `position: sticky` and [Vite](https://vite.dev). The sea, trees, buildings, diver and textures are all generated in the browser: no photos, no 3D models, no animation library.

## The idea

A hotel site has to answer two questions: what is it like, and what do I get? The tour answers the first, and each stop links to the part of the page that answers the second.

One-take drone films of hotels share a rhythm. They rush between rooms, change pace when something passes the lens, and almost stop for the one moment worth watching. This page turns that rhythm into a scroll: 1% of scroll covers over 13 metres above the open water and about 30 centimetres during the dive.

## Things to try

- Pick a villa type and see where those villas are on the map. The map is traced from the same height function as the 3D land.
- Move through the day in **Things to do**.
- Scroll slowly through the dive, then scroll back up. It follows real gravity in both directions.
- Follow the drone link in the footer for a split screen: the shot above, the drone and its flight line below. White is slow, orange is fast.
- Press **Take the tour** to watch it as a film.
- At the end, drag the sun to any hour, and drag the picture to look around.
- Turn on "reduce motion" in your system settings: the tour becomes two stills and the rest of the site stays the same. The same happens without WebGL.

## How it works

React owns the page: the words, the villa picker, the map, the date form and the tour controls. The 3D scene changes 60 times a second, so it runs outside React and only reports things that rarely change, such as the current stop.

| Part | What it does | Where |
|---|---|---|
| App | Page order and the state shared between sections: chosen villa, menu, drone view. | [`src/App.jsx`](src/App.jsx) |
| Components | One file for each section of the page. | [`src/components`](src/components) |
| Content | Villas, rates, dining, treatments, activities and tour captions as plain data. | [`src/data`](src/data) |
| Bridge | Starts the scene from an effect, turns scroll into frames, and cleans up on unmount. | [`src/scene/tour.js`](src/scene/tour.js) |
| Flight plan | Camera keys, the speed ramp, the clock, lens width and the dive's own clock. All are functions of the scroll position. | [`src/scene/take.js`](src/scene/take.js) |
| Light | One table of colours by hour, and one sky function shared by the dome, the sea and the pools. | [`src/scene/light.js`](src/scene/light.js) |
| Land and map | One height function read by the mesh, the trees, the shoreline and the map of the villas. | [`src/scene/land.js`](src/scene/land.js), [`map.js`](src/scene/map.js) |
| Water | Fresnel reflection of the sky, depth colour, foam, refracted pool tiles, and the ripple from the dive. | [`src/scene/water.js`](src/scene/water.js) |
| Plants | Instanced trees, palms and leaves in 36 m cells, with cheaper versions far away. | [`src/scene/plants.js`](src/scene/plants.js) |
| Resort | Concrete, timber, stone and glass boxes, merged by material. | [`src/scene/resort.js`](src/scene/resort.js) |
| Dive | A ballistic arc and 1,500 drops, each launched once and then left to gravity. | [`src/scene/dive.js`](src/scene/dive.js) |
| Stage | Shadows, bloom, streaks while moving, the outside camera, and automatic resolution on slower machines. | [`src/scene/stage.js`](src/scene/stage.js) |

The resort, camera, light and dive never remember the previous frame, so scrolling up plays the whole day backwards. Only waves, wind and boats run on their own clock.

## Run it

```sh
npm install
npm run dev
```

## Credits

Laem Tawan is fictional, and so are its rates and services. The date form only does the sum in the page; it sends nothing. This is not a real hotel, and this project is not affiliated with or endorsed by any hotel. It contains no hotel photos, names or logos. Personal, non-commercial project.

Typeface: [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk), SIL Open Font License. Made by [piyawat-saetan](https://github.com/piyawat-saetan) with [Claude Code](https://claude.com/claude-code).
