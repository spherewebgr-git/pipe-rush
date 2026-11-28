// Pipe Rush: Android-specific behaviour for the Capacitor build.
// The game itself lives in index.html and stays unchanged.
(function () {
  // Pause sound when the app goes to the background, resume when it returns.
  document.addEventListener('visibilitychange', function () {
    try {
      if (typeof audio === 'undefined' || !audio) return;
      if (document.hidden) audio.suspend(); else audio.resume();
    } catch (e) {}
  });

  var App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (!App) return;

  // Android Back: never leave the game by accident.
  // During a level it clears the planned route; a second press within 2 s exits.
  // TODO: open Settings during play once the Settings menu exists (design doc, section Δ).
  var lastBack = 0;
  App.addListener('backButton', function () {
    var now = Date.now();
    if (typeof mode !== 'undefined' && mode === 'fossil') return; // Collect is the only way out
    if (now - lastBack < 2000) { App.exitApp(); return; }
    lastBack = now;
    try {
      if (typeof queue !== 'undefined') queue = [];
      if (typeof setStatus === 'function') setStatus('Press Back again to exit', 'Your museum collection is saved.');
    } catch (e) {}
  });
})();
