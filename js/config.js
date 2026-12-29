(function () {
  "use strict";

  const GB = window.GB || (window.GB = {});

  GB.CONFIG = {
    TITLE: "GRANARY BOBBIN",
    SUBTITLE: "Weave the thread. Gather the grain.",
    CANVAS_WIDTH: 960,
    CANVAS_HEIGHT: 600,
    DT_CAP: 0.033,
    TOTAL_LEVELS: 5,
    PHASE: "level-select",
    STORAGE_KEY: "granary_bobbin_progress_v1",
    GRAVITY: 620,
    FIXED_STEP: 1 / 240,
    WALL_BOUNCE: 0.86,
    MAX_LAUNCH_SPEED: 760,
    MIN_DRAG_DISTANCE: 12,
    MAX_DRAG_DISTANCE: 145,
    AIM_DOT_COUNT: 9,
    AIM_DOT_STEP: 0.055,
    STATES: {
      MENU: "MENU",
      HOW_TO_PLAY: "HOW_TO_PLAY",
      PLAYING: "PLAYING",
      PAUSED: "PAUSED",
      WIN: "WIN",
      LOSE: "LOSE"
    },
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
    DUST_COUNT: 36,
    MAX_PARTICLES: 200
  };
})();
