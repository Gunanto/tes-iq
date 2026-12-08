import { Level, Puzzle, Pattern, Shape } from './types';

const shapeTypes: Shape['type'][] = ['circle', 'square', 'triangle', 'diamond', 'cross', 'star'];
const sizes: Shape['size'][] = ['small', 'medium', 'large'];
const colors: Shape['color'][] = ['black', 'gray', 'white'];

// Helper function to create a random shape
const createRandomShape = (overrides: Partial<Shape> = {}): Shape => {
  return {
    type: overrides.type || shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
    size: overrides.size || sizes[Math.floor(Math.random() * sizes.length)],
    color: overrides.color || colors[Math.floor(Math.random() * colors.length)],
    rotation: overrides.rotation || 0,
    position: overrides.position || { x: 0.5, y: 0.5 },
    ...overrides
  };
};

// Generate Level 1 puzzles - Simple transformations
const generateLevel1Puzzle = (puzzleIndex: number): Puzzle => {
  const puzzles = [
    // Puzzle 1: Size progression
    () => {
      const baseShape = createRandomShape({ position: { x: 0.5, y: 0.5 } });
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [{ ...baseShape, size: 'small' }] },
          { shapes: [{ ...baseShape, size: 'medium' }] },
          { shapes: [{ ...baseShape, size: 'large' }] }
        ],
        [
          { shapes: [{ ...baseShape, size: 'medium' }] },
          { shapes: [{ ...baseShape, size: 'large' }] },
          { shapes: [{ ...baseShape, size: 'small' }] }
        ],
        [
          { shapes: [{ ...baseShape, size: 'large' }] },
          { shapes: [{ ...baseShape, size: 'small' }] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [{ ...baseShape, size: 'medium' }] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [{ ...baseShape, size: 'small' }] },
        { shapes: [{ ...baseShape, size: 'large' }] },
        { shapes: [{ ...baseShape, type: 'circle' }] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Puzzle 2: Shape rotation
    () => {
      const baseShape = createRandomShape({ type: 'triangle', position: { x: 0.5, y: 0.5 } });
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [{ ...baseShape, rotation: 0 }] },
          { shapes: [{ ...baseShape, rotation: 90 }] },
          { shapes: [{ ...baseShape, rotation: 180 }] }
        ],
        [
          { shapes: [{ ...baseShape, rotation: 90 }] },
          { shapes: [{ ...baseShape, rotation: 180 }] },
          { shapes: [{ ...baseShape, rotation: 270 }] }
        ],
        [
          { shapes: [{ ...baseShape, rotation: 180 }] },
          { shapes: [{ ...baseShape, rotation: 270 }] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [{ ...baseShape, rotation: 0 }] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [{ ...baseShape, rotation: 90 }] },
        { shapes: [{ ...baseShape, rotation: 180 }] },
        { shapes: [{ ...baseShape, rotation: 270 }] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Puzzle 3: Color progression
    () => {
      const baseShape = createRandomShape({ position: { x: 0.5, y: 0.5 } });
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [{ ...baseShape, color: 'black' }] },
          { shapes: [{ ...baseShape, color: 'gray' }] },
          { shapes: [{ ...baseShape, color: 'white' }] }
        ],
        [
          { shapes: [{ ...baseShape, color: 'gray' }] },
          { shapes: [{ ...baseShape, color: 'white' }] },
          { shapes: [{ ...baseShape, color: 'black' }] }
        ],
        [
          { shapes: [{ ...baseShape, color: 'white' }] },
          { shapes: [{ ...baseShape, color: 'black' }] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [{ ...baseShape, color: 'gray' }] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [{ ...baseShape, color: 'black' }] },
        { shapes: [{ ...baseShape, color: 'white' }] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Puzzle 4: Shape sequence
    () => {
      const shapes = [
        createRandomShape({ type: 'circle', position: { x: 0.5, y: 0.5 } }),
        createRandomShape({ type: 'square', position: { x: 0.5, y: 0.5 } }),
        createRandomShape({ type: 'triangle', position: { x: 0.5, y: 0.5 } })
      ];
      
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [shapes[0]] },
          { shapes: [shapes[1]] },
          { shapes: [shapes[2]] }
        ],
        [
          { shapes: [shapes[1]] },
          { shapes: [shapes[2]] },
          { shapes: [shapes[0]] }
        ],
        [
          { shapes: [shapes[2]] },
          { shapes: [shapes[0]] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [shapes[1]] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [shapes[0]] },
        { shapes: [shapes[2]] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Puzzle 5: Addition pattern
    () => {
      const shape1 = createRandomShape({ position: { x: 0.3, y: 0.5 } });
      const shape2 = createRandomShape({ position: { x: 0.7, y: 0.5 } });
      
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [shape1] },
          { shapes: [shape2] },
          { shapes: [shape1, shape2] }
        ],
        [
          { shapes: [shape2] },
          { shapes: [shape1] },
          { shapes: [shape1, shape2] }
        ],
        [
          { shapes: [shape1] },
          { shapes: [shape2] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [shape1, shape2] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [shape1] },
        { shapes: [shape2] },
        { shapes: [createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    }
  ];

  return puzzles[puzzleIndex % puzzles.length]();
};

// Generate Level 2 puzzles - Medium complexity
const generateLevel2Puzzle = (puzzleIndex: number): Puzzle => {
  const puzzles = [
    // Puzzle 1: Two-rule progression (size + rotation)
    () => {
      const baseShape = createRandomShape({ type: 'diamond', position: { x: 0.5, y: 0.5 } });
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [{ ...baseShape, size: 'small', rotation: 0 }] },
          { shapes: [{ ...baseShape, size: 'medium', rotation: 45 }] },
          { shapes: [{ ...baseShape, size: 'large', rotation: 90 }] }
        ],
        [
          { shapes: [{ ...baseShape, size: 'medium', rotation: 45 }] },
          { shapes: [{ ...baseShape, size: 'large', rotation: 90 }] },
          { shapes: [{ ...baseShape, size: 'small', rotation: 135 }] }
        ],
        [
          { shapes: [{ ...baseShape, size: 'large', rotation: 90 }] },
          { shapes: [{ ...baseShape, size: 'small', rotation: 135 }] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [{ ...baseShape, size: 'medium', rotation: 180 }] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [{ ...baseShape, size: 'medium', rotation: 45 }] },
        { shapes: [{ ...baseShape, size: 'large', rotation: 180 }] },
        { shapes: [{ ...baseShape, size: 'small', rotation: 180 }] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Puzzle 2: Multiple shapes with different rules
    () => {
      const shape1 = createRandomShape({ type: 'circle', position: { x: 0.3, y: 0.3 } });
      const shape2 = createRandomShape({ type: 'square', position: { x: 0.7, y: 0.7 } });
      
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [{ ...shape1, size: 'small' }, { ...shape2, size: 'large' }] },
          { shapes: [{ ...shape1, size: 'medium' }, { ...shape2, size: 'medium' }] },
          { shapes: [{ ...shape1, size: 'large' }, { ...shape2, size: 'small' }] }
        ],
        [
          { shapes: [{ ...shape1, size: 'medium' }, { ...shape2, size: 'medium' }] },
          { shapes: [{ ...shape1, size: 'large' }, { ...shape2, size: 'small' }] },
          { shapes: [{ ...shape1, size: 'small' }, { ...shape2, size: 'large' }] }
        ],
        [
          { shapes: [{ ...shape1, size: 'large' }, { ...shape2, size: 'small' }] },
          { shapes: [{ ...shape1, size: 'small' }, { ...shape2, size: 'large' }] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [{ ...shape1, size: 'medium' }, { ...shape2, size: 'medium' }] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [{ ...shape1, size: 'large' }, { ...shape2, size: 'small' }] },
        { shapes: [{ ...shape1, size: 'small' }, { ...shape2, size: 'large' }] },
        { shapes: [{ ...shape1, size: 'medium' }, { ...shape2, size: 'large' }] },
        { shapes: [createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Puzzle 3: Color and shape progression
    () => {
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [createRandomShape({ type: 'circle', color: 'black', position: { x: 0.5, y: 0.5 } })] },
          { shapes: [createRandomShape({ type: 'square', color: 'gray', position: { x: 0.5, y: 0.5 } })] },
          { shapes: [createRandomShape({ type: 'triangle', color: 'white', position: { x: 0.5, y: 0.5 } })] }
        ],
        [
          { shapes: [createRandomShape({ type: 'square', color: 'gray', position: { x: 0.5, y: 0.5 } })] },
          { shapes: [createRandomShape({ type: 'triangle', color: 'white', position: { x: 0.5, y: 0.5 } })] },
          { shapes: [createRandomShape({ type: 'circle', color: 'black', position: { x: 0.5, y: 0.5 } })] }
        ],
        [
          { shapes: [createRandomShape({ type: 'triangle', color: 'white', position: { x: 0.5, y: 0.5 } })] },
          { shapes: [createRandomShape({ type: 'circle', color: 'black', position: { x: 0.5, y: 0.5 } })] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [createRandomShape({ type: 'square', color: 'gray', position: { x: 0.5, y: 0.5 } })] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [createRandomShape({ type: 'circle', color: 'gray', position: { x: 0.5, y: 0.5 } })] },
        { shapes: [createRandomShape({ type: 'square', color: 'black', position: { x: 0.5, y: 0.5 } })] },
        { shapes: [createRandomShape({ type: 'triangle', color: 'gray', position: { x: 0.5, y: 0.5 } })] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Puzzle 4: Position and rotation
    () => {
      const baseShape = createRandomShape({ type: 'star' });
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [{ ...baseShape, position: { x: 0.3, y: 0.3 }, rotation: 0 }] },
          { shapes: [{ ...baseShape, position: { x: 0.7, y: 0.3 }, rotation: 60 }] },
          { shapes: [{ ...baseShape, position: { x: 0.5, y: 0.7 }, rotation: 120 }] }
        ],
        [
          { shapes: [{ ...baseShape, position: { x: 0.7, y: 0.3 }, rotation: 60 }] },
          { shapes: [{ ...baseShape, position: { x: 0.5, y: 0.7 }, rotation: 120 }] },
          { shapes: [{ ...baseShape, position: { x: 0.3, y: 0.3 }, rotation: 180 }] }
        ],
        [
          { shapes: [{ ...baseShape, position: { x: 0.5, y: 0.7 }, rotation: 120 }] },
          { shapes: [{ ...baseShape, position: { x: 0.3, y: 0.3 }, rotation: 180 }] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [{ ...baseShape, position: { x: 0.7, y: 0.3 }, rotation: 240 }] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [{ ...baseShape, position: { x: 0.7, y: 0.3 }, rotation: 60 }] },
        { shapes: [{ ...baseShape, position: { x: 0.5, y: 0.5 }, rotation: 240 }] },
        { shapes: [{ ...baseShape, position: { x: 0.7, y: 0.7 }, rotation: 240 }] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Puzzle 5: Complex addition/subtraction
    () => {
      const shape1 = createRandomShape({ type: 'circle', position: { x: 0.25, y: 0.5 } });
      const shape2 = createRandomShape({ type: 'square', position: { x: 0.75, y: 0.5 } });
      const shape3 = createRandomShape({ type: 'triangle', position: { x: 0.5, y: 0.25 } });
      
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [shape1, shape3] },
          { shapes: [shape2] },
          { shapes: [shape1, shape2, shape3] }
        ],
        [
          { shapes: [shape2, shape3] },
          { shapes: [shape1] },
          { shapes: [shape1, shape2, shape3] }
        ],
        [
          { shapes: [shape1] },
          { shapes: [shape2, shape3] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [shape1, shape2, shape3] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [shape1, shape2] },
        { shapes: [shape2, shape3] },
        { shapes: [shape1, shape3] },
        { shapes: [shape1] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    }
  ];

  return puzzles[puzzleIndex % puzzles.length]();
};

// Generate Level 3 puzzles - High complexity
const generateLevel3Puzzle = (puzzleIndex: number): Puzzle => {
  const puzzles = [
    // Puzzle 1: Complex three-variable progression
    () => {
      const baseShape = createRandomShape({ type: 'cross' });
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [{ ...baseShape, size: 'small', color: 'black', rotation: 0, position: { x: 0.5, y: 0.5 } }] },
          { shapes: [{ ...baseShape, size: 'medium', color: 'gray', rotation: 45, position: { x: 0.5, y: 0.5 } }] },
          { shapes: [{ ...baseShape, size: 'large', color: 'white', rotation: 90, position: { x: 0.5, y: 0.5 } }] }
        ],
        [
          { shapes: [{ ...baseShape, size: 'medium', color: 'gray', rotation: 45, position: { x: 0.5, y: 0.5 } }] },
          { shapes: [{ ...baseShape, size: 'large', color: 'white', rotation: 90, position: { x: 0.5, y: 0.5 } }] },
          { shapes: [{ ...baseShape, size: 'small', color: 'black', rotation: 135, position: { x: 0.5, y: 0.5 } }] }
        ],
        [
          { shapes: [{ ...baseShape, size: 'large', color: 'white', rotation: 90, position: { x: 0.5, y: 0.5 } }] },
          { shapes: [{ ...baseShape, size: 'small', color: 'black', rotation: 135, position: { x: 0.5, y: 0.5 } }] },
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [{ ...baseShape, size: 'medium', color: 'gray', rotation: 180, position: { x: 0.5, y: 0.5 } }] };
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [{ ...baseShape, size: 'medium', color: 'black', rotation: 180, position: { x: 0.5, y: 0.5 } }] },
        { shapes: [{ ...baseShape, size: 'large', color: 'gray', rotation: 180, position: { x: 0.5, y: 0.5 } }] },
        { shapes: [{ ...baseShape, size: 'medium', color: 'gray', rotation: 135, position: { x: 0.5, y: 0.5 } }] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Puzzle 2: Complex multi-shape interaction
    () => {
      const shape1 = createRandomShape({ type: 'circle' });
      const shape2 = createRandomShape({ type: 'square' });
      const shape3 = createRandomShape({ type: 'triangle' });
      
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [{ ...shape1, position: { x: 0.3, y: 0.3 }, size: 'small' }] },
          { shapes: [
            { ...shape1, position: { x: 0.3, y: 0.3 }, size: 'small' },
            { ...shape2, position: { x: 0.7, y: 0.3 }, size: 'medium' }
          ]},
          { shapes: [
            { ...shape1, position: { x: 0.3, y: 0.3 }, size: 'small' },
            { ...shape2, position: { x: 0.7, y: 0.3 }, size: 'medium' },
            { ...shape3, position: { x: 0.5, y: 0.7 }, size: 'large' }
          ]}
        ],
        [
          { shapes: [
            { ...shape1, position: { x: 0.3, y: 0.3 }, size: 'medium' },
            { ...shape2, position: { x: 0.7, y: 0.3 }, size: 'small' }
          ]},
          { shapes: [
            { ...shape1, position: { x: 0.3, y: 0.3 }, size: 'medium' },
            { ...shape2, position: { x: 0.7, y: 0.3 }, size: 'small' },
            { ...shape3, position: { x: 0.5, y: 0.7 }, size: 'large' }
          ]},
          { shapes: [
            { ...shape1, position: { x: 0.3, y: 0.3 }, size: 'medium' },
            { ...shape2, position: { x: 0.7, y: 0.3 }, size: 'small' },
            { ...shape3, position: { x: 0.5, y: 0.7 }, size: 'large' },
            { ...shape1, position: { x: 0.7, y: 0.7 }, size: 'small' }
          ]}
        ],
        [
          { shapes: [
            { ...shape1, position: { x: 0.3, y: 0.3 }, size: 'large' },
            { ...shape2, position: { x: 0.7, y: 0.3 }, size: 'medium' },
            { ...shape3, position: { x: 0.5, y: 0.7 }, size: 'small' }
          ]},
          { shapes: [
            { ...shape1, position: { x: 0.3, y: 0.3 }, size: 'large' },
            { ...shape2, position: { x: 0.7, y: 0.3 }, size: 'medium' },
            { ...shape3, position: { x: 0.5, y: 0.7 }, size: 'small' },
            { ...shape2, position: { x: 0.3, y: 0.7 }, size: 'large' }
          ]},
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [
        { ...shape1, position: { x: 0.3, y: 0.3 }, size: 'large' },
        { ...shape2, position: { x: 0.7, y: 0.3 }, size: 'medium' },
        { ...shape3, position: { x: 0.5, y: 0.7 }, size: 'small' },
        { ...shape2, position: { x: 0.3, y: 0.7 }, size: 'large' },
        { ...shape3, position: { x: 0.7, y: 0.7 }, size: 'medium' }
      ]};
      
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [
          { ...shape1, position: { x: 0.3, y: 0.3 }, size: 'large' },
          { ...shape2, position: { x: 0.7, y: 0.3 }, size: 'medium' },
          { ...shape3, position: { x: 0.5, y: 0.7 }, size: 'small' }
        ]},
        { shapes: [createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape(), createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Add 3 more complex puzzles...
    () => generateLevel2Puzzle(0), // Fallback to level 2 type
    () => generateLevel2Puzzle(1), // Fallback to level 2 type  
    () => generateLevel2Puzzle(2)  // Fallback to level 2 type
  ];

  return puzzles[puzzleIndex % puzzles.length]();
};

// Generate Level 4 puzzles - Hell difficulty (IQ 145+)
const generateLevel4Puzzle = (puzzleIndex: number): Puzzle => {
  const puzzles = [
    // Puzzle 1: Recursive transformation with multiple rules
    () => {
      const baseShape1 = createRandomShape({ type: 'circle', position: { x: 0.25, y: 0.25 } });
      const baseShape2 = createRandomShape({ type: 'square', position: { x: 0.75, y: 0.25 } });
      const baseShape3 = createRandomShape({ type: 'triangle', position: { x: 0.25, y: 0.75 } });
      const baseShape4 = createRandomShape({ type: 'diamond', position: { x: 0.75, y: 0.75 } });
      
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [
            { ...baseShape1, size: 'small', color: 'black', rotation: 0 },
            { ...baseShape2, size: 'large', color: 'white', rotation: 45 }
          ]},
          { shapes: [
            { ...baseShape1, size: 'medium', color: 'gray', rotation: 90 },
            { ...baseShape2, size: 'medium', color: 'black', rotation: 90 },
            { ...baseShape3, size: 'small', color: 'white', rotation: 0 }
          ]},
          { shapes: [
            { ...baseShape1, size: 'large', color: 'white', rotation: 180 },
            { ...baseShape2, size: 'small', color: 'gray', rotation: 135 },
            { ...baseShape3, size: 'medium', color: 'black', rotation: 120 },
            { ...baseShape4, size: 'small', color: 'white', rotation: 0 }
          ]}
        ],
        [
          { shapes: [
            { ...baseShape2, size: 'medium', color: 'gray', rotation: 45 },
            { ...baseShape3, size: 'large', color: 'black', rotation: 60 }
          ]},
          { shapes: [
            { ...baseShape2, size: 'large', color: 'white', rotation: 90 },
            { ...baseShape3, size: 'medium', color: 'gray', rotation: 120 },
            { ...baseShape4, size: 'small', color: 'black', rotation: 45 }
          ]},
          { shapes: [
            { ...baseShape2, size: 'small', color: 'black', rotation: 135 },
            { ...baseShape3, size: 'small', color: 'white', rotation: 180 },
            { ...baseShape4, size: 'medium', color: 'gray', rotation: 90 },
            { ...baseShape1, size: 'large', color: 'black', rotation: 270 }
          ]}
        ],
        [
          { shapes: [
            { ...baseShape3, size: 'large', color: 'white', rotation: 60 },
            { ...baseShape4, size: 'medium', color: 'black', rotation: 90 }
          ]},
          { shapes: [
            { ...baseShape3, size: 'small', color: 'black', rotation: 120 },
            { ...baseShape4, size: 'large', color: 'gray', rotation: 135 },
            { ...baseShape1, size: 'medium', color: 'white', rotation: 180 }
          ]},
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [
        { ...baseShape3, size: 'medium', color: 'gray', rotation: 180 },
        { ...baseShape4, size: 'small', color: 'white', rotation: 180 },
        { ...baseShape1, size: 'large', color: 'black', rotation: 270 },
        { ...baseShape2, size: 'medium', color: 'gray', rotation: 225 }
      ]};
      
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [
          { ...baseShape3, size: 'large', color: 'gray', rotation: 180 },
          { ...baseShape4, size: 'small', color: 'white', rotation: 180 }
        ]},
        { shapes: [
          { ...baseShape3, size: 'medium', color: 'black', rotation: 180 },
          { ...baseShape4, size: 'medium', color: 'white', rotation: 180 }
        ]},
        { shapes: [createRandomShape(), createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Add 4 more hell-level puzzles with similar complexity
    () => generateLevel3Puzzle(0),
    () => generateLevel3Puzzle(1),
    () => generateLevel3Puzzle(0),
    () => generateLevel3Puzzle(1)
  ];

  return puzzles[puzzleIndex % puzzles.length]();
};

// Generate Level 5 puzzles - Celestial difficulty (IQ 150+)
const generateLevel5Puzzle = (puzzleIndex: number): Puzzle => {
  const puzzles = [
    // Puzzle 1: Mathematical sequence with geometric progression
    () => {
      const shapes = [
        createRandomShape({ type: 'circle' }),
        createRandomShape({ type: 'square' }),
        createRandomShape({ type: 'triangle' }),
        createRandomShape({ type: 'diamond' }),
        createRandomShape({ type: 'star' })
      ];
      
      // Fibonacci-like pattern with transformations
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [{ ...shapes[0], position: { x: 0.5, y: 0.5 }, size: 'small', color: 'black' }] },
          { shapes: [{ ...shapes[1], position: { x: 0.5, y: 0.5 }, size: 'small', color: 'black' }] },
          { shapes: [
            { ...shapes[0], position: { x: 0.3, y: 0.5 }, size: 'small', color: 'black' },
            { ...shapes[1], position: { x: 0.7, y: 0.5 }, size: 'small', color: 'gray' }
          ]}
        ],
        [
          { shapes: [{ ...shapes[1], position: { x: 0.5, y: 0.5 }, size: 'medium', color: 'gray' }] },
          { shapes: [
            { ...shapes[0], position: { x: 0.3, y: 0.5 }, size: 'small', color: 'gray' },
            { ...shapes[1], position: { x: 0.7, y: 0.5 }, size: 'medium', color: 'white' }
          ]},
          { shapes: [
            { ...shapes[1], position: { x: 0.2, y: 0.3 }, size: 'medium', color: 'gray' },
            { ...shapes[0], position: { x: 0.5, y: 0.5 }, size: 'small', color: 'white' },
            { ...shapes[1], position: { x: 0.8, y: 0.7 }, size: 'large', color: 'black' }
          ]}
        ],
        [
          { shapes: [
            { ...shapes[0], position: { x: 0.3, y: 0.5 }, size: 'medium', color: 'white' },
            { ...shapes[1], position: { x: 0.7, y: 0.5 }, size: 'large', color: 'black' }
          ]},
          { shapes: [
            { ...shapes[1], position: { x: 0.2, y: 0.3 }, size: 'large', color: 'white' },
            { ...shapes[0], position: { x: 0.5, y: 0.5 }, size: 'medium', color: 'black' },
            { ...shapes[1], position: { x: 0.8, y: 0.7 }, size: 'small', color: 'gray' }
          ]},
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [
        { ...shapes[0], position: { x: 0.15, y: 0.2 }, size: 'large', color: 'black' },
        { ...shapes[1], position: { x: 0.4, y: 0.4 }, size: 'medium', color: 'gray' },
        { ...shapes[0], position: { x: 0.6, y: 0.6 }, size: 'small', color: 'white' },
        { ...shapes[1], position: { x: 0.85, y: 0.8 }, size: 'medium', color: 'black' },
        { ...shapes[2], position: { x: 0.5, y: 0.1 }, size: 'small', color: 'gray' }
      ]};
      
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [createRandomShape(), createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape(), createRandomShape(), createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape()] },
        { shapes: [createRandomShape(), createRandomShape(), createRandomShape(), createRandomShape(), createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Add 4 more celestial-level puzzles
    () => generateLevel4Puzzle(0),
    () => generateLevel4Puzzle(1),
    () => generateLevel4Puzzle(0),
    () => generateLevel4Puzzle(1)
  ];

  return puzzles[puzzleIndex % puzzles.length]();
};

// Generate Level 6 puzzles - AI difficulty (IQ 160+)
const generateLevel6Puzzle = (puzzleIndex: number): Puzzle => {
  const puzzles = [
    // Puzzle 1: Hyper-complex multi-dimensional transformation
    () => {
      const allShapes = shapeTypes.map(type => createRandomShape({ type }));
      
      // Create an extremely complex pattern with multiple recursive rules
      const matrix: (Pattern | null)[][] = [
        [
          { shapes: [
            { ...allShapes[0], position: { x: 0.2, y: 0.2 }, size: 'small', color: 'black', rotation: 0 },
            { ...allShapes[1], position: { x: 0.8, y: 0.2 }, size: 'medium', color: 'gray', rotation: 60 }
          ]},
          { shapes: [
            { ...allShapes[1], position: { x: 0.2, y: 0.2 }, size: 'medium', color: 'gray', rotation: 60 },
            { ...allShapes[2], position: { x: 0.5, y: 0.5 }, size: 'large', color: 'white', rotation: 120 },
            { ...allShapes[0], position: { x: 0.8, y: 0.8 }, size: 'small', color: 'black', rotation: 180 }
          ]},
          { shapes: [
            { ...allShapes[2], position: { x: 0.2, y: 0.2 }, size: 'large', color: 'white', rotation: 120 },
            { ...allShapes[3], position: { x: 0.4, y: 0.4 }, size: 'small', color: 'black', rotation: 180 },
            { ...allShapes[1], position: { x: 0.6, y: 0.6 }, size: 'medium', color: 'gray', rotation: 240 },
            { ...allShapes[0], position: { x: 0.8, y: 0.8 }, size: 'large', color: 'white', rotation: 300 }
          ]}
        ],
        [
          { shapes: [
            { ...allShapes[3], position: { x: 0.2, y: 0.2 }, size: 'medium', color: 'white', rotation: 90 },
            { ...allShapes[4], position: { x: 0.8, y: 0.2 }, size: 'large', color: 'black', rotation: 150 }
          ]},
          { shapes: [
            { ...allShapes[4], position: { x: 0.2, y: 0.2 }, size: 'large', color: 'black', rotation: 150 },
            { ...allShapes[5], position: { x: 0.5, y: 0.5 }, size: 'small', color: 'gray', rotation: 210 },
            { ...allShapes[3], position: { x: 0.8, y: 0.8 }, size: 'medium', color: 'white', rotation: 270 }
          ]},
          { shapes: [
            { ...allShapes[5], position: { x: 0.2, y: 0.2 }, size: 'small', color: 'gray', rotation: 210 },
            { ...allShapes[0], position: { x: 0.35, y: 0.35 }, size: 'medium', color: 'white', rotation: 270 },
            { ...allShapes[4], position: { x: 0.5, y: 0.5 }, size: 'large', color: 'black', rotation: 330 },
            { ...allShapes[3], position: { x: 0.65, y: 0.65 }, size: 'small', color: 'gray', rotation: 30 },
            { ...allShapes[2], position: { x: 0.8, y: 0.8 }, size: 'medium', color: 'white', rotation: 90 }
          ]}
        ],
        [
          { shapes: [
            { ...allShapes[1], position: { x: 0.2, y: 0.2 }, size: 'large', color: 'gray', rotation: 180 },
            { ...allShapes[2], position: { x: 0.8, y: 0.2 }, size: 'small', color: 'white', rotation: 240 }
          ]},
          { shapes: [
            { ...allShapes[2], position: { x: 0.2, y: 0.2 }, size: 'small', color: 'white', rotation: 240 },
            { ...allShapes[3], position: { x: 0.4, y: 0.4 }, size: 'medium', color: 'black', rotation: 300 },
            { ...allShapes[1], position: { x: 0.6, y: 0.6 }, size: 'large', color: 'gray', rotation: 0 },
            { ...allShapes[4], position: { x: 0.8, y: 0.8 }, size: 'small', color: 'white', rotation: 60 }
          ]},
          null
        ]
      ];
      
      const correctAnswer: Pattern = { shapes: [
        { ...allShapes[3], position: { x: 0.2, y: 0.2 }, size: 'medium', color: 'black', rotation: 300 },
        { ...allShapes[4], position: { x: 0.3, y: 0.3 }, size: 'large', color: 'white', rotation: 0 },
        { ...allShapes[5], position: { x: 0.4, y: 0.4 }, size: 'small', color: 'gray', rotation: 60 },
        { ...allShapes[2], position: { x: 0.5, y: 0.5 }, size: 'medium', color: 'black', rotation: 120 },
        { ...allShapes[1], position: { x: 0.6, y: 0.6 }, size: 'large', color: 'white', rotation: 180 },
        { ...allShapes[0], position: { x: 0.7, y: 0.7 }, size: 'small', color: 'gray', rotation: 240 },
        { ...allShapes[4], position: { x: 0.8, y: 0.8 }, size: 'medium', color: 'black', rotation: 300 }
      ]};
      
      const options: Pattern[] = [
        correctAnswer,
        { shapes: [createRandomShape(), createRandomShape(), createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape(), createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape(), createRandomShape(), createRandomShape(), createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape(), createRandomShape()] },
        { shapes: [createRandomShape(), createRandomShape(), createRandomShape(), createRandomShape(), createRandomShape(), createRandomShape()] }
      ];
      
      const shuffledOptions = shuffleArray(options);
      const correctAnswerIndex = shuffledOptions.findIndex(option => 
        JSON.stringify(option) === JSON.stringify(correctAnswer)
      );
      return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
    },

    // Add 4 more AI-level puzzles
    () => generateLevel5Puzzle(0),
    () => generateLevel5Puzzle(1),
    () => generateLevel5Puzzle(0),
    () => generateLevel5Puzzle(1)
  ];

  return puzzles[puzzleIndex % puzzles.length]();
};

// --- Helper khusus level 7 -------------------------------------------------
// pickDistinct: ambil n item berbeda dari array (diacak).
const pickDistinct = <T>(arr: readonly T[], n: number): T[] =>
  shuffleArray([...arr]).slice(0, n);

// pickOne: ambil satu item acak.
const pickOne = <T>(arr: readonly T[]): T =>
  arr[Math.floor(Math.random() * arr.length)];

// Samakan pola jadi string untuk perbandingan kesamaan opsi.
const patternKey = (p: Pattern): string => JSON.stringify(p);

/**
 * Rakit sebuah Puzzle dari matriks + jawaban benar + pengecoh.
 * Menjamin: tepat 6 opsi yang semuanya BERBEDA, dan tepat satu opsi
 * sama dengan jawaban benar. Bila ada duplikat (tidak boleh terjadi
 * pada template level 7 karena pengecoh dibuat deterministik),
 * opsi duplikat dibuang dan dilengkapi pola acak yang dijamin berbeda.
 */
const finishPuzzle = (
  matrix: (Pattern | null)[][],
  correctAnswer: Pattern,
  distractors: Pattern[],
): Puzzle => {
  const seen = new Set<string>();
  const options: Pattern[] = [];
  for (const p of [correctAnswer, ...distractors]) {
    const k = patternKey(p);
    if (!seen.has(k)) {
      seen.add(k);
      options.push(p);
    }
  }
  let guard = 0;
  while (options.length < 6 && guard < 100) {
    guard++;
    const fallback: Pattern = { shapes: [createRandomShape()] };
    const k = patternKey(fallback);
    if (!seen.has(k)) {
      seen.add(k);
      options.push(fallback);
    }
  }
  const shuffledOptions = shuffleArray(options);
  const correctAnswerIndex = shuffledOptions.findIndex(
    (option) => patternKey(option) === patternKey(correctAnswer),
  );
  return { matrix, options: shuffledOptions, correctAnswer: correctAnswerIndex };
};

// Generate Level 7 puzzles - Singularitas (di atas AI).
// Kelima pola BARU ini menggabungkan 2-3 aturan sekaligus —
// berbeda dari level 3-6 yang sebagian meminjam pola level bawah.
const generateLevel7Puzzle = (puzzleIndex: number): Puzzle => {
  const puzzles = [
    // Puzzle 1: Operasi XOR bentuk.
    // Tiap sel berisi subset dari 3 bentuk slot (A, B, C) pada posisi tetap.
    // Aturan: sel ke-3 tiap baris DAN kolom = XOR (selisih simetris) dua sel
    // pertama — bentuk yang muncul di tepat satu dari dua sel pertama.
    () => {
      const slotTypes = pickDistinct(shapeTypes, 3);
      const slotColors = pickDistinct(colors, 3);
      const slotPos = [
        { x: 0.3, y: 0.3 },
        { x: 0.7, y: 0.3 },
        { x: 0.5, y: 0.7 },
      ];
      const slot = (i: number): Shape => ({
        type: slotTypes[i],
        size: 'medium',
        color: slotColors[i],
        rotation: 0,
        position: slotPos[i],
      });
      // mask: bit 0 = A, bit 1 = B, bit 2 = C.
      const cell = (mask: number): Pattern => ({
        shapes: [0, 1, 2].filter((i) => mask & (1 << i)).map(slot),
      });
      const matrix: (Pattern | null)[][] = [
        [cell(1), cell(2), cell(3)],
        [cell(2), cell(3), cell(1)],
        [cell(3), cell(1), null],
      ];
      const correctAnswer: Pattern = cell(2); // {B} = {A,B} XOR {A}
      const distractors: Pattern[] = [
        cell(1), // {A}
        cell(4), // {C}
        cell(3), // {A,B}
        cell(5), // {A,C}
        cell(6), // {B,C}
      ];
      return finishPuzzle(matrix, correctAnswer, distractors);
    },

    // Puzzle 2: Dua aturan sekaligus.
    // Baris: jenis bentuk bersiklus (T0 -> T1 -> T2 -> T0 ...).
    // Kolom: putaran naik 30° tiap langkah (0 -> 30 -> 60).
    // Jawaban harus memenuhi KEDUA aturan. Putaran 30° dipakai supaya
    // putaran terlihat berbeda pada semua jenis bentuk (termasuk
    // persegi dan salib yang simetris pada kelipatan 90°).
    () => {
      const rotatable: Shape['type'][] = ['triangle', 'star', 'square', 'cross', 'diamond'];
      const types = pickDistinct(rotatable, 3);
      const size = pickOne(sizes);
      const color = pickOne(colors);
      const shape = (t: Shape['type'], rot: number): Shape => ({
        type: t,
        size,
        color,
        rotation: rot,
        position: { x: 0.5, y: 0.5 },
      });
      const matrix: (Pattern | null)[][] = [
        [{ shapes: [shape(types[0], 0)] }, { shapes: [shape(types[1], 0)] }, { shapes: [shape(types[2], 0)] }],
        [{ shapes: [shape(types[1], 30)] }, { shapes: [shape(types[2], 30)] }, { shapes: [shape(types[0], 30)] }],
        [{ shapes: [shape(types[2], 60)] }, { shapes: [shape(types[0], 60)] }, null],
      ];
      const correctAnswer: Pattern = { shapes: [shape(types[1], 60)] };
      const distractors: Pattern[] = [
        { shapes: [shape(types[1], 30)] }, // jenis benar, putaran salah
        { shapes: [shape(types[1], 0)] }, // jenis benar, putaran salah
        { shapes: [shape(types[0], 60)] }, // putaran benar, jenis salah
        { shapes: [shape(types[2], 60)] }, // putaran benar, jenis salah
        { shapes: [shape('circle', 0)] }, // jenis di luar siklus
      ];
      return finishPuzzle(matrix, correctAnswer, distractors);
    },

    // Puzzle 3: Deret ganda — jumlah bentuk dan putaran.
    // Jumlah bentuk naik 1 tiap langkah searah baris maupun kolom
    // (siklus 1 -> 2 -> 3 -> 1 ...). Putaran naik 45° searah baris
    // dan TURUN 45° searah kolom (arah berlawanan).
    () => {
      const type = pickOne(['triangle', 'star'] as const);
      const color = pickOne(colors);
      const positionsFor = (k: number): { x: number; y: number }[] =>
        k === 1
          ? [{ x: 0.5, y: 0.5 }]
          : k === 2
            ? [{ x: 0.3, y: 0.5 }, { x: 0.7, y: 0.5 }]
            : [{ x: 0.25, y: 0.5 }, { x: 0.5, y: 0.5 }, { x: 0.75, y: 0.5 }];
      const cell = (k: number, rot: number): Pattern => ({
        shapes: positionsFor(k).map((p) => ({
          type,
          size: 'small',
          color,
          rotation: rot,
          position: p,
        })),
      });
      const matrix: (Pattern | null)[][] = [
        [cell(1, 0), cell(2, 45), cell(3, 90)],
        [cell(2, -45), cell(3, 0), cell(1, 45)],
        [cell(3, -90), cell(1, -45), null],
      ];
      const correctAnswer: Pattern = cell(2, 0);
      const distractors: Pattern[] = [
        cell(2, 45), // jumlah benar, putaran salah
        cell(2, -45), // jumlah benar, putaran salah
        cell(1, 0), // putaran benar, jumlah salah
        cell(3, 0), // putaran benar, jumlah salah
        cell(1, 45), // keduanya salah
      ];
      return finishPuzzle(matrix, correctAnswer, distractors);
    },

    // Puzzle 4: Pola bersarang.
    // Bentuk luar (besar) bersiklus searah baris; bentuk kecil di
    // dalamnya mengikuti aturan yang SAMA (bersiklus searah baris juga,
    // dan searah kolom). Jawaban harus memenuhi kedua siklus.
    () => {
      const outerTypes = pickDistinct(shapeTypes, 3);
      const innerTypes = pickDistinct(
        shapeTypes.filter((t) => !outerTypes.includes(t)),
        3,
      );
      const outerColor = pickOne(['black', 'gray'] as const);
      const cell = (o: number, i: number): Pattern => ({
        shapes: [
          {
            type: outerTypes[o],
            size: 'large',
            color: outerColor,
            rotation: 0,
            position: { x: 0.5, y: 0.5 },
          },
          {
            type: innerTypes[i],
            size: 'small',
            color: 'white',
            rotation: 0,
            position: { x: 0.5, y: 0.5 },
          },
        ],
      });
      const matrix: (Pattern | null)[][] = [
        [cell(0, 0), cell(1, 1), cell(2, 2)],
        [cell(1, 1), cell(2, 2), cell(0, 0)],
        [cell(2, 2), cell(0, 0), null],
      ];
      const correctAnswer: Pattern = cell(1, 1);
      const distractors: Pattern[] = [
        cell(1, 0), // luar benar, dalam salah
        cell(1, 2), // luar benar, dalam salah
        cell(0, 1), // dalam benar, luar salah
        cell(2, 1), // dalam benar, luar salah
        cell(0, 2), // keduanya salah
      ];
      return finishPuzzle(matrix, correctAnswer, distractors);
    },

    // Puzzle 5: Bentuk bergerak.
    // Posisi bentuk bergerak searah jarum jam mengelilingi empat sudut
    // tiap langkah (searah baris maupun kolom). Ukuran bersiklus
    // kecil -> sedang -> besar searah kolom (dan sebaliknya searah baris).
    () => {
      const type = pickOne(shapeTypes);
      const color = pickOne(colors);
      const corners = [
        { x: 0.25, y: 0.25 },
        { x: 0.75, y: 0.25 },
        { x: 0.75, y: 0.75 },
        { x: 0.25, y: 0.75 },
      ];
      const sizeCycle: Shape['size'][] = ['small', 'medium', 'large'];
      const cell = (p: number, s: number): Pattern => ({
        shapes: [{ type, size: sizeCycle[s], color, rotation: 0, position: corners[p] }],
      });
      const matrix: (Pattern | null)[][] = [
        [cell(0, 0), cell(1, 2), cell(2, 1)],
        [cell(1, 1), cell(2, 0), cell(3, 2)],
        [cell(2, 2), cell(3, 1), null],
      ];
      const correctAnswer: Pattern = cell(0, 0);
      const distractors: Pattern[] = [
        cell(0, 1), // posisi benar, ukuran salah
        cell(0, 2), // posisi benar, ukuran salah
        cell(1, 0), // ukuran benar, posisi salah
        cell(3, 0), // ukuran benar, posisi salah
        cell(2, 0), // keduanya salah
      ];
      return finishPuzzle(matrix, correctAnswer, distractors);
    },
  ];

  return puzzles[puzzleIndex % puzzles.length]();
};

// Shuffle array utility
const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const generatePuzzle = (level: Level, puzzleIndex: number): Puzzle => {
  switch (level) {
    case 1:
      return generateLevel1Puzzle(puzzleIndex);
    case 2:
      return generateLevel2Puzzle(puzzleIndex);
    case 3:
      return generateLevel3Puzzle(puzzleIndex);
    case 4:
      return generateLevel4Puzzle(puzzleIndex);
    case 5:
      return generateLevel5Puzzle(puzzleIndex);
    case 6:
      return generateLevel6Puzzle(puzzleIndex);
    case 7:
      return generateLevel7Puzzle(puzzleIndex);
    default:
      return generateLevel1Puzzle(puzzleIndex);
  }
};