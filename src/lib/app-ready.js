// The build pre-renders every page's HTML, and on the package pages our ads
// open that includes the hero, so the photo, name and price are on screen
// before any script runs. Page code is lazy-loaded, so React mounted straight
// into #root would first replace that hero with the loading spinner and then
// with the same hero again: a visible blink, on the pages people paid to reach.
// main.jsx therefore renders off-screen and swaps the app in when the routed
// page (or its error screen) has actually committed.
let onReady = () => {};

export function whenAppReady(callback) {
  onReady = callback;
}

export function appReady() {
  onReady();
}
