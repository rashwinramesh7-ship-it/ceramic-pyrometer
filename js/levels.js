// Level definitions (900x540 canvas coordinate space)
(function (global) {
  const LEVELS = [
    {
      name: "Level 1: First Steps",
      spawn: { x: 60, y: 420 },
      goal: { x: 820, y: 120, width: 36, height: 50 },
      zones: [
        { name: "Bisque Zone", xMax: 450, base: 820, regulated: 900 },
        { name: "Glaze Zone", xMax: 900, base: 980, regulated: 940 }
      ],
      platforms: [
        { x: 0, y: 500, width: 900, height: 40 },
        { x: 180, y: 420, width: 150, height: 20 },
        { x: 390, y: 340, width: 150, height: 20 },
        { x: 600, y: 260, width: 150, height: 20 },
        { x: 760, y: 170, width: 140, height: 20 }
      ],
      hazards: [
        { x: 360, y: 484, width: 80, height: 16 },
        { x: 560, y: 484, width: 80, height: 16 }
      ],
      coins: [
        { x: 255, y: 385, radius: 10 },
        { x: 465, y: 305, radius: 10 },
        { x: 675, y: 225, radius: 10 },
        { x: 830, y: 465, radius: 10 }
      ],
      cores: [
        { x: 240, y: 392, width: 22, height: 28, health: 100 },
        { x: 660, y: 232, width: 22, height: 28, health: 100 }
      ]
    },
    {
      name: "Level 2: Sky Bridges",
      spawn: { x: 50, y: 420 },
      goal: { x: 820, y: 90, width: 36, height: 50 },
      pyrometerNodes: 3,
      zones: [
        { name: "Bisque Zone", xMax: 300, base: 860, regulated: 900 },
        { name: "Glaze Zone", xMax: 600, base: 1010, regulated: 940 },
        { name: "Sintering Zone", xMax: 900, base: 1140, regulated: 945 }
      ],
      platforms: [
        { x: 0, y: 500, width: 220, height: 40 },
        { x: 280, y: 430, width: 120, height: 20 },
        { x: 470, y: 360, width: 120, height: 20 },
        { x: 260, y: 270, width: 130, height: 20 },
        { x: 470, y: 190, width: 140, height: 20 },
        { x: 700, y: 140, width: 180, height: 20 }
      ],
      hazards: [
        { x: 220, y: 524, width: 680, height: 16 },
        { x: 510, y: 174, width: 40, height: 16 }
      ],
      coins: [
        { x: 340, y: 395, radius: 10 },
        { x: 530, y: 325, radius: 10 },
        { x: 325, y: 235, radius: 10 },
        { x: 580, y: 155, radius: 10 },
        { x: 750, y: 105, radius: 10 }
      ],
      cores: [
        { x: 330, y: 402, width: 22, height: 28, health: 100 },
        { x: 520, y: 162, width: 22, height: 28, health: 100 },
        { x: 780, y: 112, width: 22, height: 28, health: 100 }
      ],
      cracks: [
        { x: 285, y: 426, width: 24, maxWidth: 110, speed: 10 },
        { x: 475, y: 186, width: 24, maxWidth: 120, speed: 12 }
      ]
    },
    {
      name: "Level 3: Final Kiln Challenge",
      spawn: { x: 50, y: 420 },
      goal: { x: 820, y: 80, width: 36, height: 50 },
      pyrometerNodes: 4,
      windStrength: 140,
      stabilizer: { x: 455, y: 190, width: 32, height: 40 },
      zones: [
        { name: "Pre-Heat Zone", xMax: 225, base: 850, regulated: 900 },
        { name: "Bisque Zone", xMax: 450, base: 980, regulated: 920 },
        { name: "Glaze Zone", xMax: 675, base: 1080, regulated: 940 },
        { name: "Sintering Zone", xMax: 900, base: 1180, regulated: 945 }
      ],
      platforms: [
        { x: 0, y: 500, width: 160, height: 40 },
        { x: 230, y: 440, width: 100, height: 20 },
        { x: 410, y: 380, width: 100, height: 20 },
        { x: 600, y: 320, width: 110, height: 20 },
        { x: 420, y: 230, width: 110, height: 20 },
        { x: 210, y: 160, width: 110, height: 20 },
        { x: 450, y: 130, width: 120, height: 20 },
        { x: 710, y: 130, width: 170, height: 20 }
      ],
      hazards: [
        { x: 160, y: 524, width: 740, height: 16 },
        { x: 640, y: 304, width: 32, height: 16 },
        { x: 495, y: 114, width: 32, height: 16 }
      ],
      coins: [
        { x: 280, y: 405, radius: 10 },
        { x: 460, y: 345, radius: 10 },
        { x: 615, y: 285, radius: 10 },
        { x: 475, y: 195, radius: 10 },
        { x: 265, y: 125, radius: 10 },
        { x: 760, y: 95, radius: 10 }
      ],
      cores: [
        { x: 270, y: 412, width: 22, height: 28, health: 100 },
        { x: 465, y: 202, width: 22, height: 28, health: 100 },
        { x: 750, y: 102, width: 22, height: 28, health: 100 }
      ],
      cracks: [
        { x: 235, y: 436, width: 20, maxWidth: 90, speed: 12 },
        { x: 425, y: 226, width: 20, maxWidth: 100, speed: 14 }
      ]
    }
  ];

  global.LEVELS = LEVELS;
})(window);
