(function () {
  "use strict";

  const GB = window.GB || (window.GB = {});

  GB.CONFIG = {
    TITLE: "GRANARY BOBBIN",
    SUBTITLE: "Weave the thread. Gather the grain.",
    CANVAS_WIDTH: 960,
    CANVAS_HEIGHT: 600,
    TOTAL_LEVELS: 5,
    PHASE: "title",
    COLORS: {
      skyTop: "#2f2014",
      skyMid: "#5b3d22",
      skyBottom: "#8a5c30",
      woodDark: "#3e2715",
      woodLight: "#6f4929",
      wheatGold: "#e7b85d",
      wheatBright: "#f8dc94",
      threadRed: "#c94c38",
      cream: "#fbf0d9",
      shadow: "rgba(18, 10, 4, 0.55)"
    },
    DUST_COUNT: 36
  };
})();
