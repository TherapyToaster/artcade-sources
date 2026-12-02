(function () {
  function go() {
    const canvas = document.getElementById("game");
    if (!canvas) {
      console.error("Skullz: Crumb Dungeon — #game canvas missing");
      return;
    }
    Game.boot(canvas);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", go);
  } else {
    go();
  }
})();
