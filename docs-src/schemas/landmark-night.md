# Landmark night sheet (`molen/landmark-night@1`)

A placed landmark's night look (window row, lit surfaces, glows and beams) with its references.

## Example

```json
{
  "format": "molen/landmark-night@1",
  "id": "sample.tower",
  "windows": "late",
  "surfaces": [
    {
      "select": {
        "box": [
          [
            -20,
            0,
            -20
          ],
          [
            20,
            120,
            20
          ]
        ],
        "facing": "side"
      },
      "color": "#ffd9a0",
      "strength": 0.4,
      "rise": [
        0,
        120
      ]
    }
  ],
  "glows": [
    {
      "kind": "point",
      "at": [
        0,
        124,
        0
      ],
      "color": "#ff2a1a",
      "strength": 2,
      "size": 1
    }
  ],
  "sources": [
    {
      "url": "https://example.com/tower",
      "title": "Sample tower",
      "accessed": "2026-12-09"
    }
  ]
}
```

## JSON Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "format": {
      "type": "string",
      "const": "molen/landmark-night@1"
    },
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9][a-z0-9.-]*$"
    },
    "windows": {
      "description": "Whose windows the model's glass is, for how many are lit by the hour.",
      "type": "string",
      "enum": [
        "home",
        "work",
        "shop",
        "late",
        "always"
      ]
    },
    "glass": {
      "description": "Source material names drawn as windows too (glazing the model does not mark).",
      "minItems": 1,
      "maxItems": 16,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "glassTint": {
      "description": "Colour of the glass its lit windows shine through; default clear.",
      "type": "string",
      "pattern": "^#[0-9a-fA-F]{6}$"
    },
    "surfaces": {
      "minItems": 1,
      "maxItems": 24,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "select": {
            "anyOf": [
              {
                "type": "object",
                "properties": {
                  "box": {
                    "description": "Faces whose centre lies in this box, [[minX, minY, minZ], [maxX, maxY, maxZ]].",
                    "type": "array",
                    "prefixItems": [
                      {
                        "type": "array",
                        "prefixItems": [
                          {
                            "type": "number"
                          },
                          {
                            "type": "number"
                          },
                          {
                            "type": "number"
                          }
                        ],
                        "items": false,
                        "minItems": 3,
                        "maxItems": 3
                      },
                      {
                        "type": "array",
                        "prefixItems": [
                          {
                            "type": "number"
                          },
                          {
                            "type": "number"
                          },
                          {
                            "type": "number"
                          }
                        ],
                        "items": false,
                        "minItems": 3,
                        "maxItems": 3
                      }
                    ],
                    "items": false,
                    "minItems": 2,
                    "maxItems": 2
                  },
                  "around": {
                    "description": "Faces whose centre lies between `radius` metres of an axis line (a wheel's rim).",
                    "type": "object",
                    "properties": {
                      "center": {
                        "type": "array",
                        "prefixItems": [
                          {
                            "type": "number"
                          },
                          {
                            "type": "number"
                          },
                          {
                            "type": "number"
                          }
                        ],
                        "items": false,
                        "minItems": 3,
                        "maxItems": 3
                      },
                      "axis": {
                        "type": "string",
                        "enum": [
                          "x",
                          "y",
                          "z"
                        ]
                      },
                      "radius": {
                        "type": "array",
                        "prefixItems": [
                          {
                            "type": "number"
                          },
                          {
                            "type": "number"
                          }
                        ],
                        "items": false,
                        "minItems": 2,
                        "maxItems": 2
                      }
                    },
                    "required": [
                      "center",
                      "axis",
                      "radius"
                    ],
                    "additionalProperties": false
                  },
                  "facing": {
                    "description": "`up`, `down`, `side`, or a model X/Z direction the faces look within 60° of.",
                    "anyOf": [
                      {
                        "type": "string",
                        "enum": [
                          "up",
                          "down",
                          "side"
                        ]
                      },
                      {
                        "type": "array",
                        "prefixItems": [
                          {
                            "type": "number"
                          },
                          {
                            "type": "number"
                          }
                        ],
                        "items": false,
                        "minItems": 2,
                        "maxItems": 2
                      }
                    ]
                  },
                  "materials": {
                    "description": "Source material names; coarse detail levels often carry only one.",
                    "minItems": 1,
                    "maxItems": 16,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    }
                  }
                },
                "additionalProperties": false,
                "description": "Which faces a surface covers; a face must pass every given test."
              },
              {
                "minItems": 1,
                "maxItems": 8,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "box": {
                      "description": "Faces whose centre lies in this box, [[minX, minY, minZ], [maxX, maxY, maxZ]].",
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "array",
                          "prefixItems": [
                            {
                              "type": "number"
                            },
                            {
                              "type": "number"
                            },
                            {
                              "type": "number"
                            }
                          ],
                          "items": false,
                          "minItems": 3,
                          "maxItems": 3
                        },
                        {
                          "type": "array",
                          "prefixItems": [
                            {
                              "type": "number"
                            },
                            {
                              "type": "number"
                            },
                            {
                              "type": "number"
                            }
                          ],
                          "items": false,
                          "minItems": 3,
                          "maxItems": 3
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2
                    },
                    "around": {
                      "description": "Faces whose centre lies between `radius` metres of an axis line (a wheel's rim).",
                      "type": "object",
                      "properties": {
                        "center": {
                          "type": "array",
                          "prefixItems": [
                            {
                              "type": "number"
                            },
                            {
                              "type": "number"
                            },
                            {
                              "type": "number"
                            }
                          ],
                          "items": false,
                          "minItems": 3,
                          "maxItems": 3
                        },
                        "axis": {
                          "type": "string",
                          "enum": [
                            "x",
                            "y",
                            "z"
                          ]
                        },
                        "radius": {
                          "type": "array",
                          "prefixItems": [
                            {
                              "type": "number"
                            },
                            {
                              "type": "number"
                            }
                          ],
                          "items": false,
                          "minItems": 2,
                          "maxItems": 2
                        }
                      },
                      "required": [
                        "center",
                        "axis",
                        "radius"
                      ],
                      "additionalProperties": false
                    },
                    "facing": {
                      "description": "`up`, `down`, `side`, or a model X/Z direction the faces look within 60° of.",
                      "anyOf": [
                        {
                          "type": "string",
                          "enum": [
                            "up",
                            "down",
                            "side"
                          ]
                        },
                        {
                          "type": "array",
                          "prefixItems": [
                            {
                              "type": "number"
                            },
                            {
                              "type": "number"
                            }
                          ],
                          "items": false,
                          "minItems": 2,
                          "maxItems": 2
                        }
                      ]
                    },
                    "materials": {
                      "description": "Source material names; coarse detail levels often carry only one.",
                      "minItems": 1,
                      "maxItems": 16,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    }
                  },
                  "additionalProperties": false,
                  "description": "Which faces a surface covers; a face must pass every given test."
                }
              }
            ]
          },
          "color": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$",
            "description": "sRGB colour, `#rrggbb`."
          },
          "strength": {
            "description": "Brightness at the top of `rise` (default 0.5).",
            "type": "number",
            "minimum": 0,
            "maximum": 1
          },
          "rise": {
            "description": "Model Y metres [bottom, top] over which the light rises, as a flood from below.",
            "type": "array",
            "prefixItems": [
              {
                "type": "number"
              },
              {
                "type": "number"
              }
            ],
            "items": false,
            "minItems": 2,
            "maxItems": 2
          },
          "base": {
            "description": "Share of `strength` at the bottom of `rise` (default 0.35).",
            "type": "number",
            "minimum": 0,
            "maximum": 1
          },
          "effect": {
            "description": "`wash` (default) steady; `cycle` turning hue; `chase` running bands; `screen`.",
            "type": "string",
            "enum": [
              "wash",
              "cycle",
              "chase",
              "screen"
            ]
          },
          "cell": {
            "description": "Metres across and up of one cell of a chase or screen (default [8, 8]).",
            "type": "array",
            "prefixItems": [
              {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 200
              },
              {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 200
              }
            ],
            "items": false,
            "minItems": 2,
            "maxItems": 2
          }
        },
        "required": [
          "select",
          "color"
        ],
        "additionalProperties": false,
        "description": "Light laid over the model's own faces."
      }
    },
    "glows": {
      "minItems": 1,
      "maxItems": 64,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "kind": {
            "type": "string",
            "enum": [
              "point",
              "line",
              "ring"
            ]
          },
          "at": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number"
              },
              {
                "type": "number"
              },
              {
                "type": "number"
              }
            ],
            "items": false,
            "minItems": 3,
            "maxItems": 3,
            "description": "A point's place, a line's start, a ring's centre."
          },
          "to": {
            "description": "A line's end.",
            "type": "array",
            "prefixItems": [
              {
                "type": "number"
              },
              {
                "type": "number"
              },
              {
                "type": "number"
              }
            ],
            "items": false,
            "minItems": 3,
            "maxItems": 3
          },
          "radius": {
            "description": "A ring's radius, metres.",
            "type": "number",
            "exclusiveMinimum": 0,
            "maximum": 2000
          },
          "axis": {
            "description": "The axis a ring turns about (default y).",
            "type": "string",
            "enum": [
              "x",
              "y",
              "z"
            ]
          },
          "count": {
            "type": "integer",
            "minimum": 1,
            "maximum": 4096
          },
          "color": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$",
            "description": "sRGB colour, `#rrggbb`."
          },
          "strength": {
            "description": "Brightness at the core (default 1).",
            "type": "number",
            "minimum": 0,
            "maximum": 4
          },
          "size": {
            "description": "The glare's radius, metres (1.5).",
            "type": "number",
            "exclusiveMinimum": 0,
            "maximum": 100
          },
          "pixels": {
            "description": "Fewest pixels drawn (default 1.5).",
            "type": "number",
            "minimum": 0.5,
            "maximum": 16
          }
        },
        "required": [
          "kind",
          "at",
          "color"
        ],
        "additionalProperties": false,
        "description": "Points of glow: one, an evenly spaced line, or a ring."
      }
    },
    "beams": {
      "minItems": 1,
      "maxItems": 4,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "from": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number"
              },
              {
                "type": "number"
              },
              {
                "type": "number"
              }
            ],
            "items": false,
            "minItems": 3,
            "maxItems": 3
          },
          "length": {
            "type": "number",
            "exclusiveMinimum": 0,
            "maximum": 20000
          },
          "radius": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 100
              },
              {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 500
              }
            ],
            "items": false,
            "minItems": 2,
            "maxItems": 2
          },
          "color": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$",
            "description": "sRGB colour, `#rrggbb`."
          },
          "strength": {
            "description": "Brightness at the lamp (default 0.6), fading upward.",
            "type": "number",
            "minimum": 0,
            "maximum": 1
          }
        },
        "required": [
          "from",
          "color"
        ],
        "additionalProperties": false,
        "description": "A searchlight beam from a point up into the sky."
      }
    },
    "sources": {
      "minItems": 1,
      "maxItems": 20,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "url": {
            "type": "string",
            "format": "uri"
          },
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 200
          },
          "accessed": {
            "type": "string",
            "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
          },
          "covers": {
            "description": "What in the sheet this reference supports.",
            "type": "string",
            "minLength": 1,
            "maxLength": 400
          }
        },
        "required": [
          "url",
          "title",
          "accessed"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "format",
    "id",
    "sources"
  ],
  "additionalProperties": false
}
```
