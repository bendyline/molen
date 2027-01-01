# Architectural style (`molen/archstyle@1`)

How to turn any outline into a styled building: massing, roof grammar, facade rhythm, materials, palettes, props, and detail tiers. World-agnostic; bound to places by a pack or a region atlas.

## Example

```json
{
  "format": "molen/archstyle@1",
  "id": "molen.worldgen.pnw.house",
  "title": "Pacific Northwest house",
  "doc": "Wood-sided single-family homes: steep gable and hip roofs, deep eaves, muted sage, slate, and cedar palettes, exposed foundations on slopes.",
  "version": 1,
  "applicability": {
    "classes": [
      "house",
      "detached",
      "semidetached",
      "residential",
      "bungalow",
      "yes",
      "building"
    ],
    "contextClasses": [
      "residential",
      "none"
    ],
    "areaMax": 400
  },
  "massing": {
    "floorHeight": {
      "min": 2.7,
      "max": 3.1
    },
    "heightFallback": [
      {
        "when": {
          "areaMax": 90
        },
        "levels": {
          "min": 1,
          "max": 1
        }
      },
      {
        "when": {
          "areaMax": 220
        },
        "levels": {
          "min": 1,
          "max": 2
        }
      },
      {
        "levels": {
          "min": 2,
          "max": 2
        }
      }
    ],
    "groundFit": "platform-max",
    "foundation": {
      "height": {
        "min": 0.4,
        "max": 0.9
      },
      "exposeOnSlope": true
    },
    "wings": {
      "split": "rectangles",
      "maxWingSpan": 12,
      "minWingArea": 18,
      "secondaryHeightScale": {
        "min": 0.6,
        "max": 0.95
      }
    },
    "setbacks": [],
    "respectMinHeight": true
  },
  "roof": {
    "perWing": true,
    "ridge": "long-axis",
    "overhang": {
      "min": 0.45,
      "max": 0.75
    },
    "complexFootprint": "wings",
    "choices": [
      {
        "type": "gable",
        "weight": 6,
        "pitchDeg": {
          "min": 30,
          "max": 42
        },
        "when": {
          "elongationMin": 1.15
        }
      },
      {
        "type": "hip",
        "weight": 3,
        "pitchDeg": {
          "min": 25,
          "max": 35
        }
      },
      {
        "type": "pyramid",
        "weight": 1,
        "pitchDeg": {
          "min": 25,
          "max": 32
        },
        "when": {
          "elongationMax": 1.15,
          "areaMax": 90
        }
      }
    ],
    "fallback": "flat",
    "features": {
      "dormers": {
        "probability": 0.35,
        "perRidgeMeters": 5,
        "style": "gable",
        "when": {
          "areaMin": 110
        }
      }
    }
  },
  "facade": {
    "bays": {
      "width": {
        "min": 2.6,
        "max": 3.6
      },
      "cornerMargin": 0.6
    },
    "windows": {
      "style": "punched",
      "width": {
        "min": 1,
        "max": 1.5
      },
      "height": {
        "min": 1.2,
        "max": 1.5
      },
      "sill": {
        "min": 0.8,
        "max": 1
      },
      "probabilityPerBay": 0.8,
      "groundFloor": "same"
    },
    "bands": {
      "base": {
        "height": {
          "min": 0.3,
          "max": 0.5
        }
      },
      "floorLines": false,
      "cornice": {
        "height": 0.18
      }
    }
  },
  "materials": {
    "wall": {
      "choices": [
        {
          "ref": "matgraph:molen.worldgen.material.siding_lap",
          "weight": 4
        },
        {
          "ref": "matgraph:molen.worldgen.material.siding_shingle",
          "weight": 1
        }
      ],
      "palette": "siding",
      "tint": "multiply",
      "uv": "meters",
      "uvScale": [
        3,
        2.9
      ],
      "uvOffset": "meters",
      "uvMirror": true
    },
    "roof": {
      "choices": [
        {
          "ref": "matgraph:molen.worldgen.material.shingle_asphalt",
          "weight": 1
        }
      ],
      "palette": "roof",
      "tint": "multiply",
      "uv": "meters",
      "uvScale": [
        2,
        2
      ],
      "uvOffset": "meters",
      "uvMirror": false
    },
    "trim": {
      "choices": [
        {
          "ref": "palette:#f2efe6",
          "weight": 1
        }
      ],
      "palette": "trim",
      "tint": "multiply",
      "uv": "meters",
      "uvOffset": "none",
      "uvMirror": false
    },
    "foundation": {
      "choices": [
        {
          "ref": "matgraph:molen.worldgen.material.concrete_plain",
          "weight": 1
        }
      ],
      "tint": "none",
      "uv": "meters",
      "uvScale": [
        2,
        2
      ],
      "uvOffset": "meters",
      "uvMirror": false
    }
  },
  "palettes": {
    "siding": {
      "entries": [
        {
          "color": "#8b9a7a",
          "weight": 3,
          "name": "sage"
        },
        {
          "color": "#5e6b7a",
          "weight": 3,
          "name": "slate"
        },
        {
          "color": "#a89f8e",
          "weight": 2,
          "name": "warm grey"
        },
        {
          "color": "#7a5a45",
          "weight": 2,
          "name": "cedar"
        },
        {
          "color": "#ece7dc",
          "weight": 1,
          "name": "cream"
        }
      ],
      "jitter": {
        "hue": 0.015,
        "saturation": 0.06,
        "lightness": 0.06
      }
    },
    "roof": {
      "entries": [
        {
          "color": "#3f4245",
          "weight": 5
        },
        {
          "color": "#5a4a3c",
          "weight": 2
        },
        {
          "color": "#2f3a34",
          "weight": 2
        }
      ],
      "jitter": {
        "hue": 0.01,
        "saturation": 0.04,
        "lightness": 0.05
      }
    },
    "trim": {
      "entries": [
        {
          "color": "#f4f1ea",
          "weight": 4
        },
        {
          "color": "#d9d4c7",
          "weight": 1
        }
      ],
      "jitter": {
        "hue": 0,
        "saturation": 0.02,
        "lightness": 0.03
      }
    }
  },
  "props": [
    {
      "id": "chimney",
      "model": "molen.worldgen.prop.chimney.brick",
      "anchor": "roof-ridge",
      "probability": 0.55,
      "count": {
        "min": 1,
        "max": 1
      },
      "roof": [
        "gable",
        "hip"
      ],
      "spacing": 4,
      "margin": 1.2,
      "scale": {
        "min": 0.9,
        "max": 1.1
      },
      "yaw": "align-wall",
      "lodTier": 0
    }
  ],
  "lod": {
    "tiers": [
      {
        "minTier": 0,
        "keep": [
          "roof-shape",
          "roof-features",
          "facade-texture",
          "facade-bands",
          "props"
        ]
      },
      {
        "minTier": 1,
        "keep": [
          "roof-shape",
          "facade-texture"
        ]
      },
      {
        "minTier": 2,
        "keep": [
          "roof-shape"
        ]
      }
    ]
  }
}
```

## JSON Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "lotFences": {
      "description": "Weighted fence types for invented residential lots. none leaves the yard open.",
      "minItems": 1,
      "maxItems": 16,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "kind": {
            "type": "string",
            "enum": [
              "none",
              "timber",
              "masonry",
              "rail"
            ]
          },
          "weight": {
            "type": "number",
            "exclusiveMinimum": 0
          }
        },
        "required": [
          "kind",
          "weight"
        ],
        "additionalProperties": false
      }
    },
    "lotPlans": {
      "minItems": 1,
      "maxItems": 32,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "shape": {
            "type": "string",
            "enum": [
              "cottage",
              "ranch",
              "front-garage",
              "side-garage",
              "courtyard",
              "compact",
              "shopfront"
            ]
          },
          "weight": {
            "type": "number",
            "exclusiveMinimum": 0
          }
        },
        "required": [
          "shape",
          "weight"
        ],
        "additionalProperties": false
      },
      "description": "Weighted resizable plans for vacant lots; supplied outlines remain authoritative."
    },
    "lots": {
      "type": "object",
      "properties": {
        "compact": {
          "type": "boolean",
          "description": "Detached lots fill most of their frontage, close to the street."
        },
        "rows": {
          "type": "number",
          "minimum": 0,
          "maximum": 1,
          "description": "Share of invented blocks built as rows: fronts wall to wall along the street, in place of houses in yards."
        },
        "units": {
          "type": "object",
          "properties": {
            "min": {
              "type": "integer",
              "minimum": 1,
              "maximum": 4
            },
            "max": {
              "type": "integer",
              "minimum": 1,
              "maximum": 4
            }
          },
          "required": [
            "min",
            "max"
          ],
          "additionalProperties": false,
          "description": "Buildings to each 16 m of a row frontage: 3 is a 5.3 m front, 1 a 16 m one."
        },
        "setback": {
          "type": "object",
          "properties": {
            "min": {
              "type": "number",
              "description": "Minimum distance a row front stands behind the street footway, meters."
            },
            "max": {
              "type": "number",
              "description": "Maximum distance a row front stands behind the street footway, meters (>= min)."
            }
          },
          "required": [
            "min",
            "max"
          ]
        },
        "depth": {
          "type": "object",
          "properties": {
            "min": {
              "type": "number",
              "description": "Minimum depth of a row building, meters."
            },
            "max": {
              "type": "number",
              "description": "Maximum depth of a row building, meters (>= min)."
            }
          },
          "required": [
            "min",
            "max"
          ]
        },
        "levels": {
          "type": "object",
          "properties": {
            "min": {
              "type": "number",
              "description": "Minimum storeys of a row building."
            },
            "max": {
              "type": "number",
              "description": "Maximum storeys of a row building (>= min)."
            }
          },
          "required": [
            "min",
            "max"
          ]
        },
        "gap": {
          "type": "number",
          "minimum": 0,
          "maximum": 1,
          "description": "Share of row frontages left open: a yard, a lane, a vacant plot."
        },
        "upper": {
          "type": "number",
          "minimum": 0,
          "maximum": 1,
          "description": "Share of invented houses in yards with a second storey; a block leans one way by up to 0.15 either side. Default 0.3."
        }
      },
      "additionalProperties": false,
      "description": "How the style lays out lots it invents along a street where no building is mapped. Supplied outlines remain authoritative."
    },
    "format": {
      "type": "string",
      "const": "molen/archstyle@1",
      "description": "Format envelope; always 'molen/archstyle@1'."
    },
    "id": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$",
      "description": "Style id under the pack namespace, e.g. 'molen.worldgen.pnw.house'."
    },
    "title": {
      "type": "string",
      "minLength": 1,
      "description": "Human title."
    },
    "doc": {
      "type": "string",
      "description": "What the style looks like and where it applies."
    },
    "version": {
      "default": 1,
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991,
      "description": "Bump to re-roll every building using this style."
    },
    "applicability": {
      "type": "object",
      "properties": {
        "classes": {
          "minItems": 1,
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Labels this style is meant for."
        },
        "contextClasses": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "description": "Surrounding labels it suits."
        },
        "areaMin": {
          "type": "number",
          "minimum": 0,
          "description": "Smallest suitable footprint, m²."
        },
        "areaMax": {
          "type": "number",
          "minimum": 0,
          "description": "Largest suitable footprint, m²."
        },
        "notes": {
          "type": "string"
        }
      },
      "required": [
        "classes"
      ],
      "additionalProperties": false
    },
    "massing": {
      "type": "object",
      "properties": {
        "floorHeight": {
          "type": "object",
          "properties": {
            "min": {
              "type": "number",
              "description": "Minimum floor height in meters."
            },
            "max": {
              "type": "number",
              "description": "Maximum floor height in meters (>= min)."
            }
          },
          "required": [
            "min",
            "max"
          ],
          "description": "Sampled once per building."
        },
        "groundFloorHeight": {
          "type": "object",
          "properties": {
            "min": {
              "type": "number",
              "description": "Minimum ground floor height in meters."
            },
            "max": {
              "type": "number",
              "description": "Maximum ground floor height in meters (>= min)."
            }
          },
          "required": [
            "min",
            "max"
          ],
          "description": "Ground floor height; defaults to floorHeight."
        },
        "heightFallback": {
          "minItems": 1,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "when": {
                "type": "object",
                "properties": {
                  "class": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Match when any label equals or contains one of these words; \"house\" matches \"semidetached_house\" but not \"warehouse\"."
                  },
                  "notClass": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Reject when any label matches one of these words."
                  },
                  "contextClass": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Match the surrounding label (e.g. the land class); 'none' matches an absent context."
                  },
                  "notContextClass": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Reject when the surrounding label matches."
                  },
                  "setting": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Match how built-up the surroundings are: 'core' is a dense town centre, 'downtown' the middle of a city a catalog lists. A building with no setting never matches."
                  },
                  "areaMin": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Minimum footprint area in m²."
                  },
                  "areaMax": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Maximum footprint area in m²."
                  },
                  "heightMin": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Minimum known height in meters; never matches an unknown height."
                  },
                  "heightMax": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Maximum known height in meters; never matches an unknown height."
                  },
                  "hasHeight": {
                    "type": "boolean",
                    "description": "Require (true) or forbid (false) a known source height."
                  },
                  "levelsMin": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Minimum floor count; roof choices also use resolved estimates."
                  },
                  "levelsMax": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Maximum floor count; roof choices also use resolved estimates."
                  },
                  "elongationMin": {
                    "type": "number",
                    "minimum": 1,
                    "description": "Minimum long/short axis ratio of the oriented bounding box (>= 1)."
                  },
                  "elongationMax": {
                    "type": "number",
                    "minimum": 1,
                    "description": "Maximum long/short axis ratio of the oriented bounding box (>= 1)."
                  },
                  "rectangularityMin": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1,
                    "description": "Minimum area / (width * depth), 0..1."
                  },
                  "rectangularityMax": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1,
                    "description": "Maximum area / (width * depth), 0..1."
                  },
                  "verticesMax": {
                    "type": "integer",
                    "minimum": 3,
                    "maximum": 9007199254740991,
                    "description": "Maximum outline vertex count after cleaning."
                  },
                  "holes": {
                    "type": "boolean",
                    "description": "Require (true) or forbid (false) holes (courtyards)."
                  },
                  "wingsMin": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991,
                    "description": "Minimum roof wing count (archstyle rules only)."
                  },
                  "wingsMax": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991,
                    "description": "Maximum roof wing count (archstyle rules only)."
                  }
                },
                "additionalProperties": false,
                "description": "Conditions; omit on the last (catch-all) rule."
              },
              "levels": {
                "type": "object",
                "properties": {
                  "min": {
                    "type": "number",
                    "description": "Minimum floor count."
                  },
                  "max": {
                    "type": "number",
                    "description": "Maximum floor count (>= min)."
                  }
                },
                "required": [
                  "min",
                  "max"
                ],
                "description": "Floor count range to sample from."
              },
              "height": {
                "type": "object",
                "properties": {
                  "min": {
                    "type": "number",
                    "description": "Minimum height in meters."
                  },
                  "max": {
                    "type": "number",
                    "description": "Maximum height in meters (>= min)."
                  }
                },
                "required": [
                  "min",
                  "max"
                ],
                "description": "Height range in meters to sample from."
              }
            },
            "additionalProperties": false
          },
          "description": "Used only when a request has neither height nor levels; ordered, first match wins, the last rule must have no \"when\"."
        },
        "groundFit": {
          "default": "platform-average",
          "type": "string",
          "enum": [
            "platform-average",
            "platform-max",
            "platform-min"
          ],
          "description": "How the platform height follows the terrain under the outline."
        },
        "foundation": {
          "type": "object",
          "properties": {
            "height": {
              "type": "object",
              "properties": {
                "min": {
                  "type": "number",
                  "description": "Minimum exposed foundation height in meters."
                },
                "max": {
                  "type": "number",
                  "description": "Maximum exposed foundation height in meters (>= min)."
                }
              },
              "required": [
                "min",
                "max"
              ]
            },
            "exposeOnSlope": {
              "default": true,
              "type": "boolean",
              "description": "Emit a foundation skirt where the ground falls below the platform."
            }
          },
          "required": [
            "height"
          ],
          "additionalProperties": false
        },
        "wings": {
          "type": "object",
          "properties": {
            "split": {
              "default": "rectangles",
              "type": "string",
              "enum": [
                "none",
                "rectangles"
              ],
              "description": "'rectangles' decomposes L/T/U/... outlines into roof wings."
            },
            "maxWingSpan": {
              "default": 14,
              "type": "number",
              "exclusiveMinimum": 0,
              "description": "Widest wing (meters) that still gets a pitched roof; wider wings go flat."
            },
            "minWingArea": {
              "default": 12,
              "type": "number",
              "minimum": 0,
              "description": "Wings smaller than this (m²) are dropped from the roof."
            },
            "secondaryHeightScale": {
              "type": "object",
              "properties": {
                "min": {
                  "type": "number",
                  "description": "Minimum secondary wing height scale, 0..1."
                },
                "max": {
                  "type": "number",
                  "description": "Maximum secondary wing height scale, 0..1 (>= min)."
                }
              },
              "required": [
                "min",
                "max"
              ],
              "description": "Height of non-dominant wings relative to the main wing."
            }
          },
          "required": [
            "secondaryHeightScale"
          ],
          "additionalProperties": false
        },
        "setbacks": {
          "default": [],
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "aboveHeight": {
                "type": "number",
                "minimum": 0,
                "description": "Height in meters above which the setback applies."
              },
              "inset": {
                "type": "number",
                "minimum": 0,
                "description": "Inset in meters."
              }
            },
            "required": [
              "aboveHeight",
              "inset"
            ],
            "additionalProperties": false
          },
          "description": "Stepped insets for tall buildings, lowest first."
        },
        "respectMinHeight": {
          "default": true,
          "type": "boolean",
          "description": "Honor a request minHeight (raised parts) instead of grounding everything."
        }
      },
      "required": [
        "floorHeight",
        "heightFallback",
        "foundation",
        "wings"
      ],
      "additionalProperties": false
    },
    "roof": {
      "type": "object",
      "properties": {
        "perWing": {
          "default": true,
          "type": "boolean",
          "description": "One roof per wing (true) or one over the main wing."
        },
        "ridge": {
          "default": "long-axis",
          "type": "string",
          "enum": [
            "long-axis",
            "short-axis"
          ],
          "description": "Default ridge orientation."
        },
        "overhang": {
          "type": "object",
          "properties": {
            "min": {
              "type": "number",
              "description": "Minimum default eave overhang in meters."
            },
            "max": {
              "type": "number",
              "description": "Maximum default eave overhang in meters (>= min)."
            }
          },
          "required": [
            "min",
            "max"
          ]
        },
        "complexFootprint": {
          "default": "wings",
          "type": "string",
          "enum": [
            "flat",
            "wings"
          ],
          "description": "Roof for outlines that cannot be decomposed: flat, or roofs over whatever wings exist."
        },
        "choices": {
          "minItems": 1,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "flat",
                  "gable",
                  "hip",
                  "half-hip",
                  "gablet",
                  "pyramid",
                  "shed",
                  "mansard",
                  "gambrel"
                ],
                "description": "Roof form."
              },
              "weight": {
                "type": "number",
                "minimum": 0,
                "maximum": 1000,
                "description": "Relative weight among sibling entries; 0 disables the entry."
              },
              "when": {
                "type": "object",
                "properties": {
                  "class": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Match when any label equals or contains one of these words; \"house\" matches \"semidetached_house\" but not \"warehouse\"."
                  },
                  "notClass": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Reject when any label matches one of these words."
                  },
                  "contextClass": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Match the surrounding label (e.g. the land class); 'none' matches an absent context."
                  },
                  "notContextClass": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Reject when the surrounding label matches."
                  },
                  "setting": {
                    "minItems": 1,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "minLength": 1
                    },
                    "description": "Match how built-up the surroundings are: 'core' is a dense town centre, 'downtown' the middle of a city a catalog lists. A building with no setting never matches."
                  },
                  "areaMin": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Minimum footprint area in m²."
                  },
                  "areaMax": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Maximum footprint area in m²."
                  },
                  "heightMin": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Minimum known height in meters; never matches an unknown height."
                  },
                  "heightMax": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Maximum known height in meters; never matches an unknown height."
                  },
                  "hasHeight": {
                    "type": "boolean",
                    "description": "Require (true) or forbid (false) a known source height."
                  },
                  "levelsMin": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Minimum floor count; roof choices also use resolved estimates."
                  },
                  "levelsMax": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Maximum floor count; roof choices also use resolved estimates."
                  },
                  "elongationMin": {
                    "type": "number",
                    "minimum": 1,
                    "description": "Minimum long/short axis ratio of the oriented bounding box (>= 1)."
                  },
                  "elongationMax": {
                    "type": "number",
                    "minimum": 1,
                    "description": "Maximum long/short axis ratio of the oriented bounding box (>= 1)."
                  },
                  "rectangularityMin": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1,
                    "description": "Minimum area / (width * depth), 0..1."
                  },
                  "rectangularityMax": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1,
                    "description": "Maximum area / (width * depth), 0..1."
                  },
                  "verticesMax": {
                    "type": "integer",
                    "minimum": 3,
                    "maximum": 9007199254740991,
                    "description": "Maximum outline vertex count after cleaning."
                  },
                  "holes": {
                    "type": "boolean",
                    "description": "Require (true) or forbid (false) holes (courtyards)."
                  },
                  "wingsMin": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991,
                    "description": "Minimum roof wing count (archstyle rules only)."
                  },
                  "wingsMax": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991,
                    "description": "Maximum roof wing count (archstyle rules only)."
                  }
                },
                "additionalProperties": false,
                "description": "Eligibility, e.g. elongationMin for gables."
              },
              "pitchDeg": {
                "type": "object",
                "properties": {
                  "min": {
                    "type": "number",
                    "description": "Minimum roof pitch in degrees (5..75)."
                  },
                  "max": {
                    "type": "number",
                    "description": "Maximum roof pitch in degrees (5..75) (>= min)."
                  }
                },
                "required": [
                  "min",
                  "max"
                ],
                "description": "Required for every type except flat."
              },
              "lowerPitchDeg": {
                "type": "object",
                "properties": {
                  "min": {
                    "type": "number",
                    "description": "Minimum lower slope pitch in degrees (mansard, gambrel)."
                  },
                  "max": {
                    "type": "number",
                    "description": "Maximum lower slope pitch in degrees (mansard, gambrel) (>= min)."
                  }
                },
                "required": [
                  "min",
                  "max"
                ]
              },
              "overhang": {
                "type": "object",
                "properties": {
                  "min": {
                    "type": "number",
                    "description": "Minimum eave overhang in meters."
                  },
                  "max": {
                    "type": "number",
                    "description": "Maximum eave overhang in meters (>= min)."
                  }
                },
                "required": [
                  "min",
                  "max"
                ],
                "description": "Overrides roof.overhang."
              },
              "ridge": {
                "type": "string",
                "enum": [
                  "long-axis",
                  "short-axis"
                ],
                "description": "Ridge orientation relative to the wing."
              },
              "parapet": {
                "type": "object",
                "properties": {
                  "height": {
                    "type": "object",
                    "properties": {
                      "min": {
                        "type": "number",
                        "description": "Minimum parapet height in meters."
                      },
                      "max": {
                        "type": "number",
                        "description": "Maximum parapet height in meters (>= min)."
                      }
                    },
                    "required": [
                      "min",
                      "max"
                    ]
                  },
                  "thickness": {
                    "default": 0.3,
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "description": "Parapet thickness in meters."
                  },
                  "of": {
                    "type": "string",
                    "enum": [
                      "trim",
                      "wall"
                    ],
                    "description": "What its faces are made of: the trim (default), or the wall carried on up under a coping of trim."
                  }
                },
                "required": [
                  "height"
                ],
                "additionalProperties": false,
                "description": "Flat roofs only."
              },
              "shedDirection": {
                "type": "string",
                "enum": [
                  "downhill",
                  "random",
                  "long-axis"
                ],
                "description": "Which way a shed roof rises."
              }
            },
            "required": [
              "type",
              "weight"
            ],
            "additionalProperties": false
          },
          "description": "Weighted roof forms; eligible ones are drawn by weight."
        },
        "fallback": {
          "default": "flat",
          "type": "string",
          "enum": [
            "flat",
            "hipped"
          ],
          "description": "Roof for a footprint the chosen pitched form cannot cover (irregular, too wide, around a courtyard): flat, or slopes rising from every wall to a level deck."
        },
        "partyRidge": {
          "type": "string",
          "enum": [
            "between",
            "along"
          ],
          "description": "Ridge of a building that shares walls with neighbours: from party wall to party wall, eaves to the street (between), or along the party walls, a gable to the street (along). Such roofs are gabled."
        },
        "features": {
          "type": "object",
          "properties": {
            "dormers": {
              "type": "object",
              "properties": {
                "probability": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1,
                  "description": "Chance a qualifying building gets dormers."
                },
                "perRidgeMeters": {
                  "type": "number",
                  "exclusiveMinimum": 0,
                  "description": "One dormer per this many ridge meters."
                },
                "style": {
                  "type": "string",
                  "enum": [
                    "gable",
                    "shed"
                  ],
                  "description": "Dormer roof form."
                },
                "when": {
                  "type": "object",
                  "properties": {
                    "class": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Match when any label equals or contains one of these words; \"house\" matches \"semidetached_house\" but not \"warehouse\"."
                    },
                    "notClass": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Reject when any label matches one of these words."
                    },
                    "contextClass": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Match the surrounding label (e.g. the land class); 'none' matches an absent context."
                    },
                    "notContextClass": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Reject when the surrounding label matches."
                    },
                    "setting": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Match how built-up the surroundings are: 'core' is a dense town centre, 'downtown' the middle of a city a catalog lists. A building with no setting never matches."
                    },
                    "areaMin": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Minimum footprint area in m²."
                    },
                    "areaMax": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Maximum footprint area in m²."
                    },
                    "heightMin": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Minimum known height in meters; never matches an unknown height."
                    },
                    "heightMax": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Maximum known height in meters; never matches an unknown height."
                    },
                    "hasHeight": {
                      "type": "boolean",
                      "description": "Require (true) or forbid (false) a known source height."
                    },
                    "levelsMin": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Minimum floor count; roof choices also use resolved estimates."
                    },
                    "levelsMax": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Maximum floor count; roof choices also use resolved estimates."
                    },
                    "elongationMin": {
                      "type": "number",
                      "minimum": 1,
                      "description": "Minimum long/short axis ratio of the oriented bounding box (>= 1)."
                    },
                    "elongationMax": {
                      "type": "number",
                      "minimum": 1,
                      "description": "Maximum long/short axis ratio of the oriented bounding box (>= 1)."
                    },
                    "rectangularityMin": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Minimum area / (width * depth), 0..1."
                    },
                    "rectangularityMax": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Maximum area / (width * depth), 0..1."
                    },
                    "verticesMax": {
                      "type": "integer",
                      "minimum": 3,
                      "maximum": 9007199254740991,
                      "description": "Maximum outline vertex count after cleaning."
                    },
                    "holes": {
                      "type": "boolean",
                      "description": "Require (true) or forbid (false) holes (courtyards)."
                    },
                    "wingsMin": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 9007199254740991,
                      "description": "Minimum roof wing count (archstyle rules only)."
                    },
                    "wingsMax": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 9007199254740991,
                      "description": "Maximum roof wing count (archstyle rules only)."
                    }
                  },
                  "additionalProperties": false
                }
              },
              "required": [
                "probability",
                "perRidgeMeters",
                "style"
              ],
              "additionalProperties": false
            },
            "crossGable": {
              "type": "object",
              "properties": {
                "probability": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1,
                  "description": "Chance a qualifying building gets a cross gable."
                },
                "width": {
                  "type": "object",
                  "properties": {
                    "min": {
                      "type": "number",
                      "description": "Minimum gable width as a share of the wall it stands on (0.2 to 0.6)."
                    },
                    "max": {
                      "type": "number",
                      "description": "Maximum gable width as a share of the wall it stands on (0.2 to 0.6) (>= min)."
                    }
                  },
                  "required": [
                    "min",
                    "max"
                  ]
                },
                "when": {
                  "type": "object",
                  "properties": {
                    "class": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Match when any label equals or contains one of these words; \"house\" matches \"semidetached_house\" but not \"warehouse\"."
                    },
                    "notClass": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Reject when any label matches one of these words."
                    },
                    "contextClass": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Match the surrounding label (e.g. the land class); 'none' matches an absent context."
                    },
                    "notContextClass": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Reject when the surrounding label matches."
                    },
                    "setting": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      },
                      "description": "Match how built-up the surroundings are: 'core' is a dense town centre, 'downtown' the middle of a city a catalog lists. A building with no setting never matches."
                    },
                    "areaMin": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Minimum footprint area in m²."
                    },
                    "areaMax": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Maximum footprint area in m²."
                    },
                    "heightMin": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Minimum known height in meters; never matches an unknown height."
                    },
                    "heightMax": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Maximum known height in meters; never matches an unknown height."
                    },
                    "hasHeight": {
                      "type": "boolean",
                      "description": "Require (true) or forbid (false) a known source height."
                    },
                    "levelsMin": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Minimum floor count; roof choices also use resolved estimates."
                    },
                    "levelsMax": {
                      "type": "number",
                      "minimum": 0,
                      "description": "Maximum floor count; roof choices also use resolved estimates."
                    },
                    "elongationMin": {
                      "type": "number",
                      "minimum": 1,
                      "description": "Minimum long/short axis ratio of the oriented bounding box (>= 1)."
                    },
                    "elongationMax": {
                      "type": "number",
                      "minimum": 1,
                      "description": "Maximum long/short axis ratio of the oriented bounding box (>= 1)."
                    },
                    "rectangularityMin": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Minimum area / (width * depth), 0..1."
                    },
                    "rectangularityMax": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Maximum area / (width * depth), 0..1."
                    },
                    "verticesMax": {
                      "type": "integer",
                      "minimum": 3,
                      "maximum": 9007199254740991,
                      "description": "Maximum outline vertex count after cleaning."
                    },
                    "holes": {
                      "type": "boolean",
                      "description": "Require (true) or forbid (false) holes (courtyards)."
                    },
                    "wingsMin": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 9007199254740991,
                      "description": "Minimum roof wing count (archstyle rules only)."
                    },
                    "wingsMax": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 9007199254740991,
                      "description": "Maximum roof wing count (archstyle rules only)."
                    }
                  },
                  "additionalProperties": false
                }
              },
              "required": [
                "probability",
                "width"
              ],
              "additionalProperties": false,
              "description": "A gable on one long wall of a gable, hip, half-hip or gablet roof, its ridge running back into the slope. Kept at every tier that keeps the roof shape."
            }
          },
          "additionalProperties": false
        }
      },
      "required": [
        "overhang",
        "choices"
      ],
      "additionalProperties": false
    },
    "facade": {
      "type": "object",
      "properties": {
        "details": {
          "type": "object",
          "properties": {
            "entrance": {
              "type": "object",
              "properties": {
                "width": {
                  "type": "number",
                  "minimum": 0.7,
                  "maximum": 8
                },
                "height": {
                  "type": "number",
                  "minimum": 1.8,
                  "maximum": 6
                },
                "style": {
                  "type": "string",
                  "enum": [
                    "single",
                    "double",
                    "service"
                  ]
                }
              },
              "required": [
                "width",
                "height",
                "style"
              ],
              "additionalProperties": false,
              "description": "A fitted visual entrance on the longest eligible exterior edge; omitted when structural ground openings exist."
            },
            "shutters": {
              "type": "boolean",
              "description": "Paired louvered shutters beside punched windows."
            },
            "paint": {
              "minItems": 1,
              "maxItems": 12,
              "type": "array",
              "items": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "description": "Colors a building paints its shutters and door leaf, one drawn per building; without it they take the trim darkened."
            },
            "cornerBoards": {
              "type": "boolean",
              "description": "Trim boards up each outside wall corner, as on lap-sided houses."
            },
            "balconies": {
              "type": "object",
              "properties": {
                "depth": {
                  "default": 0.7,
                  "type": "number",
                  "minimum": 0.25,
                  "maximum": 2,
                  "description": "Balcony projection in meters."
                },
                "railing": {
                  "default": "open",
                  "type": "string",
                  "enum": [
                    "open",
                    "solid"
                  ],
                  "description": "Slender rails or a solid parapet."
                },
                "every": {
                  "default": 1,
                  "type": "integer",
                  "minimum": 1,
                  "maximum": 8,
                  "description": "One balcony per this many upper-floor window bays."
                }
              },
              "additionalProperties": false
            },
            "framing": {
              "type": "object",
              "properties": {
                "style": {
                  "type": "string",
                  "enum": [
                    "timber",
                    "pilasters"
                  ],
                  "description": "Exposed half-timber framing or classical pilasters."
                },
                "width": {
                  "default": 0.16,
                  "type": "number",
                  "minimum": 0.08,
                  "maximum": 0.5,
                  "description": "Member width in meters; fitted to available wall."
                }
              },
              "required": [
                "style"
              ],
              "additionalProperties": false
            },
            "awnings": {
              "type": "object",
              "properties": {
                "depth": {
                  "default": 0.9,
                  "type": "number",
                  "minimum": 0.25,
                  "maximum": 2,
                  "description": "Sloping canopy projection above windows, meters."
                }
              },
              "additionalProperties": false
            },
            "veranda": {
              "type": "object",
              "properties": {
                "depth": {
                  "default": 1.4,
                  "type": "number",
                  "minimum": 0.5,
                  "maximum": 3,
                  "description": "Ground veranda canopy projection, meters."
                },
                "columns": {
                  "default": true,
                  "type": "boolean",
                  "description": "Support the canopy with slender posts."
                }
              },
              "additionalProperties": false
            },
            "porch": {
              "type": "object",
              "properties": {
                "probability": {
                  "default": 1,
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1,
                  "description": "Share of buildings whose entrance gets the porch."
                },
                "depth": {
                  "default": 1.1,
                  "type": "number",
                  "minimum": 0.4,
                  "maximum": 2.5,
                  "description": "Projection of the step and its canopy, meters."
                },
                "canopy": {
                  "default": "pitched",
                  "type": "string",
                  "enum": [
                    "none",
                    "flat",
                    "pitched"
                  ],
                  "description": "Roof over the entrance step, on two posts."
                }
              },
              "additionalProperties": false,
              "description": "A step in front of the entrance, under a small canopy."
            },
            "ornament": {
              "type": "object",
              "properties": {
                "material": {
                  "type": "string",
                  "enum": [
                    "trim",
                    "wall"
                  ],
                  "description": "What it is made of: the trim, or the wall's own material a shade lighter."
                },
                "heads": {
                  "type": "object",
                  "properties": {
                    "principal": {
                      "minItems": 1,
                      "maxItems": 8,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "enum": [
                          "none",
                          "lintel",
                          "jack",
                          "keystone",
                          "cornice",
                          "pediment",
                          "segmental",
                          "alternating",
                          "hood"
                        ]
                      },
                      "description": "Over the windows of the first floor above the ground; one drawn per building."
                    },
                    "upper": {
                      "minItems": 1,
                      "maxItems": 8,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "enum": [
                          "none",
                          "lintel",
                          "jack",
                          "keystone",
                          "cornice",
                          "pediment",
                          "segmental",
                          "alternating",
                          "hood"
                        ]
                      },
                      "description": "Over the windows of the floors above that; one drawn per building."
                    }
                  },
                  "additionalProperties": false,
                  "description": "What stands over the windows: a stone lintel, a splayed jack arch, a keystone, a cornice, a triangular or segmental pediment (or the two alternating), a hood mould."
                },
                "arches": {
                  "type": "object",
                  "properties": {
                    "floors": {
                      "type": "string",
                      "enum": [
                        "principal",
                        "top",
                        "all"
                      ],
                      "description": "The floors above the ground whose windows are arched."
                    },
                    "shape": {
                      "type": "string",
                      "enum": [
                        "round",
                        "segmental",
                        "pointed",
                        "horseshoe"
                      ]
                    }
                  },
                  "required": [
                    "floors",
                    "shape"
                  ],
                  "additionalProperties": false,
                  "description": "Windows with arched heads."
                },
                "ground": {
                  "type": "object",
                  "properties": {
                    "form": {
                      "type": "string",
                      "enum": [
                        "arcade",
                        "shops"
                      ],
                      "description": "One large opening to a bay: arched, or square under a fascia."
                    },
                    "shape": {
                      "type": "string",
                      "enum": [
                        "round",
                        "segmental",
                        "pointed",
                        "horseshoe"
                      ],
                      "description": "Shape of an arcade (default round)."
                    }
                  },
                  "required": [
                    "form"
                  ],
                  "additionalProperties": false,
                  "description": "A ground floor of large openings in place of the style's windows there."
                },
                "rustication": {
                  "type": "object",
                  "properties": {
                    "floors": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 12,
                      "description": "Storeys from the ground that have it."
                    },
                    "course": {
                      "type": "number",
                      "minimum": 0.2,
                      "maximum": 1.2,
                      "description": "Height of a course, meters."
                    }
                  },
                  "required": [
                    "floors",
                    "course"
                  ],
                  "additionalProperties": false,
                  "description": "Channelled stone courses."
                },
                "quoins": {
                  "type": "boolean",
                  "description": "Dressed stones up the ends of each front."
                },
                "order": {
                  "type": "object",
                  "properties": {
                    "form": {
                      "type": "string",
                      "enum": [
                        "pilaster",
                        "column"
                      ],
                      "description": "Flat pilasters or engaged half-columns."
                    },
                    "every": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 8,
                      "description": "One between every so many bays."
                    },
                    "from": {
                      "type": "string",
                      "enum": [
                        "ground",
                        "first"
                      ],
                      "description": "Where it stands: the ground or the first floor."
                    }
                  },
                  "required": [
                    "form",
                    "every",
                    "from"
                  ],
                  "additionalProperties": false,
                  "description": "A giant order rising through the storeys between the windows."
                },
                "belts": {
                  "type": "string",
                  "enum": [
                    "ground",
                    "ends",
                    "all"
                  ],
                  "description": "String courses: over the ground floor, there and under the top floor, or at every floor."
                },
                "cornice": {
                  "type": "object",
                  "properties": {
                    "form": {
                      "type": "string",
                      "enum": [
                        "plain",
                        "dentil",
                        "modillion",
                        "bracket"
                      ],
                      "description": "What carries it: a bed mould alone, dentils, modillions or tall brackets."
                    },
                    "height": {
                      "type": "number",
                      "minimum": 0.2,
                      "maximum": 2.5,
                      "description": "Height, meters."
                    },
                    "depth": {
                      "type": "number",
                      "minimum": 0.1,
                      "maximum": 1.5,
                      "description": "Reach past the wall, meters."
                    }
                  },
                  "required": [
                    "form",
                    "height",
                    "depth"
                  ],
                  "additionalProperties": false,
                  "description": "The crowning cornice, drawn in place of `bands.cornice`."
                },
                "parapet": {
                  "type": "string",
                  "enum": [
                    "balustrade",
                    "panels"
                  ],
                  "description": "Dressing of a flat roof's parapet."
                },
                "pediment": {
                  "type": "object",
                  "properties": {
                    "form": {
                      "type": "string",
                      "enum": [
                        "triangular",
                        "segmental"
                      ]
                    },
                    "probability": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Share of buildings that have it."
                    }
                  },
                  "required": [
                    "form",
                    "probability"
                  ],
                  "additionalProperties": false,
                  "description": "A pediment over the middle bays of the longest front."
                },
                "portico": {
                  "type": "object",
                  "properties": {
                    "columns": {
                      "type": "integer",
                      "minimum": 2,
                      "maximum": 12,
                      "description": "Columns across its front."
                    },
                    "depth": {
                      "type": "number",
                      "minimum": 1,
                      "maximum": 5,
                      "description": "Reach past the wall, meters."
                    },
                    "storeys": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 6,
                      "description": "Storeys it rises through."
                    },
                    "probability": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Share of buildings that have it."
                    }
                  },
                  "required": [
                    "columns",
                    "depth",
                    "storeys",
                    "probability"
                  ],
                  "additionalProperties": false,
                  "description": "A columned porch in front of the door under a pediment."
                },
                "gable": {
                  "type": "object",
                  "properties": {
                    "form": {
                      "type": "string",
                      "enum": [
                        "stepped",
                        "bell",
                        "mission"
                      ]
                    },
                    "at": {
                      "type": "string",
                      "enum": [
                        "end",
                        "centre"
                      ],
                      "description": "Over the end of a gabled roof, or on the middle of a long front."
                    },
                    "probability": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Share of buildings that have it."
                    }
                  },
                  "required": [
                    "form",
                    "at",
                    "probability"
                  ],
                  "additionalProperties": false,
                  "description": "A shaped gable."
                },
                "dormers": {
                  "type": "object",
                  "properties": {
                    "every": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 8,
                      "description": "One to every so many bays."
                    },
                    "head": {
                      "type": "string",
                      "enum": [
                        "pediment",
                        "segmental",
                        "flat"
                      ]
                    }
                  },
                  "required": [
                    "every",
                    "head"
                  ],
                  "additionalProperties": false,
                  "description": "Windows in a mansard's steep slope, in line with the bays below."
                },
                "oriels": {
                  "type": "object",
                  "properties": {
                    "form": {
                      "type": "string",
                      "enum": [
                        "box",
                        "canted"
                      ]
                    },
                    "every": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 8,
                      "description": "One to every so many bays."
                    },
                    "depth": {
                      "type": "number",
                      "minimum": 0.3,
                      "maximum": 1.5,
                      "description": "Reach past the wall, meters."
                    },
                    "from": {
                      "type": "string",
                      "enum": [
                        "ground",
                        "first"
                      ],
                      "description": "The floor it starts at."
                    },
                    "probability": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Share of buildings that have them."
                    }
                  },
                  "required": [
                    "form",
                    "every",
                    "depth",
                    "from",
                    "probability"
                  ],
                  "additionalProperties": false,
                  "description": "Projecting windows stacked up the front."
                },
                "balconies": {
                  "type": "object",
                  "properties": {
                    "form": {
                      "type": "string",
                      "enum": [
                        "iron",
                        "stone"
                      ]
                    },
                    "runs": {
                      "type": "string",
                      "enum": [
                        "none",
                        "principal",
                        "ends"
                      ],
                      "description": "Running balconies: none, the principal floor, or that and the top floor."
                    },
                    "windows": {
                      "type": "boolean",
                      "description": "A guard at each window without a running balcony."
                    },
                    "stacks": {
                      "type": "object",
                      "properties": {
                        "every": {
                          "type": "integer",
                          "minimum": 1,
                          "maximum": 8,
                          "description": "One at every so many bays, on each floor above the ground."
                        },
                        "depth": {
                          "type": "number",
                          "minimum": 0.4,
                          "maximum": 2,
                          "description": "Projection, meters."
                        },
                        "railing": {
                          "type": "string",
                          "enum": [
                            "solid",
                            "open"
                          ],
                          "description": "A solid parapet or slender rails."
                        },
                        "awnings": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 1,
                          "description": "Share with a blind drawn out over them, in the paint color."
                        }
                      },
                      "required": [
                        "every",
                        "depth",
                        "railing"
                      ],
                      "additionalProperties": false,
                      "description": "Balconies of single flats, one above another up the front."
                    }
                  },
                  "required": [
                    "form",
                    "runs",
                    "windows"
                  ],
                  "additionalProperties": false
                },
                "piers": {
                  "type": "object",
                  "properties": {
                    "every": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 8,
                      "description": "One between every so many bays."
                    },
                    "depth": {
                      "type": "number",
                      "minimum": 0.05,
                      "maximum": 1,
                      "description": "Projection, meters."
                    },
                    "crown": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 2,
                      "description": "Rise past the roof, meters."
                    },
                    "spandrels": {
                      "type": "boolean",
                      "description": "Colored panels between the floors of windows."
                    }
                  },
                  "required": [
                    "every",
                    "depth",
                    "crown",
                    "spandrels"
                  ],
                  "additionalProperties": false,
                  "description": "Upright piers between the bays."
                },
                "screens": {
                  "type": "object",
                  "properties": {
                    "form": {
                      "type": "string",
                      "enum": [
                        "shelves",
                        "fins",
                        "grid",
                        "lattice"
                      ]
                    },
                    "depth": {
                      "type": "number",
                      "minimum": 0.15,
                      "maximum": 1.5,
                      "description": "Projection, meters."
                    }
                  },
                  "required": [
                    "form",
                    "depth"
                  ],
                  "additionalProperties": false,
                  "description": "Shade: shelves over the windows, upright fins, both, or a lattice at each window."
                },
                "portal": {
                  "type": "string",
                  "enum": [
                    "cornice",
                    "pediment",
                    "segmental",
                    "arch"
                  ],
                  "description": "The frame of the entrance."
                },
                "turret": {
                  "type": "object",
                  "properties": {
                    "probability": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Share of corner buildings that have one."
                    }
                  },
                  "required": [
                    "probability"
                  ],
                  "additionalProperties": false,
                  "description": "A domed turret on a street corner."
                }
              },
              "additionalProperties": false,
              "description": "The ornament of an architectural style on the building's fronts, fitted to its bays and storeys; lists and probabilities are drawn once per building."
            }
          },
          "additionalProperties": false,
          "description": "Optional near-detail geometry fitted to the live outline and openings; follows facade-bands LOD."
        },
        "bays": {
          "type": "object",
          "properties": {
            "width": {
              "type": "object",
              "properties": {
                "min": {
                  "type": "number",
                  "description": "Minimum window bay width in meters."
                },
                "max": {
                  "type": "number",
                  "description": "Maximum window bay width in meters (>= min)."
                }
              },
              "required": [
                "min",
                "max"
              ]
            },
            "cornerMargin": {
              "default": 0.5,
              "type": "number",
              "minimum": 0,
              "description": "Blank wall at each corner, meters."
            }
          },
          "required": [
            "width"
          ],
          "additionalProperties": false
        },
        "windows": {
          "type": "object",
          "properties": {
            "style": {
              "default": "punched",
              "type": "string",
              "enum": [
                "punched",
                "ribbon",
                "grid",
                "none"
              ],
              "description": "Window rhythm; none omits upper windows but still allows ground-floor storefronts."
            },
            "width": {
              "type": "object",
              "properties": {
                "min": {
                  "type": "number",
                  "description": "Minimum window width in meters; also controls storefront pane spacing."
                },
                "max": {
                  "type": "number",
                  "description": "Maximum window width in meters; also controls storefront pane spacing (>= min)."
                }
              },
              "required": [
                "min",
                "max"
              ]
            },
            "height": {
              "type": "object",
              "properties": {
                "min": {
                  "type": "number",
                  "description": "Minimum window height in meters; caps storefront glazing below the solid wall above."
                },
                "max": {
                  "type": "number",
                  "description": "Maximum window height in meters; caps storefront glazing below the solid wall above (>= min)."
                }
              },
              "required": [
                "min",
                "max"
              ]
            },
            "sill": {
              "type": "object",
              "properties": {
                "min": {
                  "type": "number",
                  "description": "Minimum sill height above the floor in meters."
                },
                "max": {
                  "type": "number",
                  "description": "Maximum sill height above the floor in meters (>= min)."
                }
              },
              "required": [
                "min",
                "max"
              ]
            },
            "probabilityPerBay": {
              "default": 0.8,
              "type": "number",
              "minimum": 0,
              "maximum": 1,
              "description": "Chance each bay carries a window."
            },
            "groundFloor": {
              "default": "same",
              "type": "string",
              "enum": [
                "same",
                "storefront",
                "none"
              ],
              "description": "Ground floor treatment."
            },
            "glass": {
              "minItems": 1,
              "type": "array",
              "items": {
                "type": "string",
                "enum": [
                  "blue-grey",
                  "green-grey",
                  "bronze",
                  "silver"
                ]
              },
              "description": "Tints this style draws its glass from; without it any of them, by window rhythm and wall."
            }
          },
          "required": [
            "width",
            "height",
            "sill"
          ],
          "additionalProperties": false
        },
        "bands": {
          "type": "object",
          "properties": {
            "base": {
              "type": "object",
              "properties": {
                "height": {
                  "type": "object",
                  "properties": {
                    "min": {
                      "type": "number",
                      "description": "Minimum base band height in meters."
                    },
                    "max": {
                      "type": "number",
                      "description": "Maximum base band height in meters (>= min)."
                    }
                  },
                  "required": [
                    "min",
                    "max"
                  ]
                }
              },
              "required": [
                "height"
              ],
              "additionalProperties": false
            },
            "floorLines": {
              "default": false,
              "type": "boolean",
              "description": "Emit a trim line at each floor."
            },
            "cornice": {
              "type": "object",
              "properties": {
                "height": {
                  "type": "number",
                  "exclusiveMinimum": 0,
                  "description": "Cornice height in meters."
                }
              },
              "required": [
                "height"
              ],
              "additionalProperties": false
            }
          },
          "required": [
            "base"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "bays",
        "windows",
        "bands"
      ],
      "additionalProperties": false
    },
    "materials": {
      "type": "object",
      "properties": {
        "wall": {
          "type": "object",
          "properties": {
            "choices": {
              "minItems": 1,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "ref": {
                    "type": "string",
                    "pattern": "^(palette:#[0-9a-fA-F]{6}|matgraph:\\S+|pixelgrid:\\S+)$",
                    "description": "materialRef: 'palette:#rrggbb', 'matgraph:<pack material id or path>', or 'pixelgrid:<id or path>'."
                  },
                  "weight": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1000,
                    "description": "Relative weight among sibling entries; 0 disables the entry."
                  },
                  "palette": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Key of `palettes` that tints this choice instead of the part palette, so brick stays brick-colored and concrete stays concrete-colored."
                  },
                  "uvScale": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "description": "Meters per texture repeat [u, v] for this choice instead of the part scale, so each material keeps its own course and board size."
                  }
                },
                "required": [
                  "ref",
                  "weight"
                ],
                "additionalProperties": false
              },
              "description": "Weighted materials; one is picked per building."
            },
            "palette": {
              "type": "string",
              "minLength": 1,
              "description": "Key of `palettes` used to tint this part."
            },
            "tint": {
              "default": "multiply",
              "type": "string",
              "enum": [
                "multiply",
                "none"
              ],
              "description": "'multiply' = vertex color times texture (author textures light); 'none' = texture as is."
            },
            "uv": {
              "default": "meters",
              "type": "string",
              "enum": [
                "meters",
                "cell"
              ],
              "description": "'meters': world-metric UVs; 'cell': one repeat per (bay, floor) facade cell."
            },
            "uvScale": {
              "minItems": 2,
              "maxItems": 2,
              "type": "array",
              "items": {
                "type": "number",
                "exclusiveMinimum": 0
              },
              "description": "Meters per texture repeat [u, v] when uv is meters."
            },
            "uvOffset": {
              "default": "meters",
              "type": "string",
              "enum": [
                "cell",
                "meters",
                "none"
              ],
              "description": "Seeded per-building UV shift so neighbours never align."
            },
            "uvMirror": {
              "default": false,
              "type": "boolean",
              "description": "Allow a seeded horizontal flip."
            }
          },
          "required": [
            "choices"
          ],
          "additionalProperties": false
        },
        "roof": {
          "type": "object",
          "properties": {
            "choices": {
              "minItems": 1,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "ref": {
                    "type": "string",
                    "pattern": "^(palette:#[0-9a-fA-F]{6}|matgraph:\\S+|pixelgrid:\\S+)$",
                    "description": "materialRef: 'palette:#rrggbb', 'matgraph:<pack material id or path>', or 'pixelgrid:<id or path>'."
                  },
                  "weight": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1000,
                    "description": "Relative weight among sibling entries; 0 disables the entry."
                  },
                  "palette": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Key of `palettes` that tints this choice instead of the part palette, so brick stays brick-colored and concrete stays concrete-colored."
                  },
                  "uvScale": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "description": "Meters per texture repeat [u, v] for this choice instead of the part scale, so each material keeps its own course and board size."
                  }
                },
                "required": [
                  "ref",
                  "weight"
                ],
                "additionalProperties": false
              },
              "description": "Weighted materials; one is picked per building."
            },
            "palette": {
              "type": "string",
              "minLength": 1,
              "description": "Key of `palettes` used to tint this part."
            },
            "tint": {
              "default": "multiply",
              "type": "string",
              "enum": [
                "multiply",
                "none"
              ],
              "description": "'multiply' = vertex color times texture (author textures light); 'none' = texture as is."
            },
            "uv": {
              "default": "meters",
              "type": "string",
              "enum": [
                "meters",
                "cell"
              ],
              "description": "'meters': world-metric UVs; 'cell': one repeat per (bay, floor) facade cell."
            },
            "uvScale": {
              "minItems": 2,
              "maxItems": 2,
              "type": "array",
              "items": {
                "type": "number",
                "exclusiveMinimum": 0
              },
              "description": "Meters per texture repeat [u, v] when uv is meters."
            },
            "uvOffset": {
              "default": "meters",
              "type": "string",
              "enum": [
                "cell",
                "meters",
                "none"
              ],
              "description": "Seeded per-building UV shift so neighbours never align."
            },
            "uvMirror": {
              "default": false,
              "type": "boolean",
              "description": "Allow a seeded horizontal flip."
            }
          },
          "required": [
            "choices"
          ],
          "additionalProperties": false
        },
        "flatRoof": {
          "type": "object",
          "properties": {
            "choices": {
              "minItems": 1,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "ref": {
                    "type": "string",
                    "pattern": "^(palette:#[0-9a-fA-F]{6}|matgraph:\\S+|pixelgrid:\\S+)$",
                    "description": "materialRef: 'palette:#rrggbb', 'matgraph:<pack material id or path>', or 'pixelgrid:<id or path>'."
                  },
                  "weight": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1000,
                    "description": "Relative weight among sibling entries; 0 disables the entry."
                  },
                  "palette": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Key of `palettes` that tints this choice instead of the part palette, so brick stays brick-colored and concrete stays concrete-colored."
                  },
                  "uvScale": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "description": "Meters per texture repeat [u, v] for this choice instead of the part scale, so each material keeps its own course and board size."
                  }
                },
                "required": [
                  "ref",
                  "weight"
                ],
                "additionalProperties": false
              },
              "description": "Weighted materials; one is picked per building."
            },
            "palette": {
              "type": "string",
              "minLength": 1,
              "description": "Key of `palettes` used to tint this part."
            },
            "tint": {
              "default": "multiply",
              "type": "string",
              "enum": [
                "multiply",
                "none"
              ],
              "description": "'multiply' = vertex color times texture (author textures light); 'none' = texture as is."
            },
            "uv": {
              "default": "meters",
              "type": "string",
              "enum": [
                "meters",
                "cell"
              ],
              "description": "'meters': world-metric UVs; 'cell': one repeat per (bay, floor) facade cell."
            },
            "uvScale": {
              "minItems": 2,
              "maxItems": 2,
              "type": "array",
              "items": {
                "type": "number",
                "exclusiveMinimum": 0
              },
              "description": "Meters per texture repeat [u, v] when uv is meters."
            },
            "uvOffset": {
              "default": "meters",
              "type": "string",
              "enum": [
                "cell",
                "meters",
                "none"
              ],
              "description": "Seeded per-building UV shift so neighbours never align."
            },
            "uvMirror": {
              "default": false,
              "type": "boolean",
              "description": "Allow a seeded horizontal flip."
            }
          },
          "required": [
            "choices"
          ],
          "additionalProperties": false,
          "description": "Replaces `roof` when the style resolves a flat roof (a flat choice or the flat fallback), so a pitched style keeps shingles on its slopes but light membrane or gravel on flat tops."
        },
        "trim": {
          "type": "object",
          "properties": {
            "choices": {
              "minItems": 1,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "ref": {
                    "type": "string",
                    "pattern": "^(palette:#[0-9a-fA-F]{6}|matgraph:\\S+|pixelgrid:\\S+)$",
                    "description": "materialRef: 'palette:#rrggbb', 'matgraph:<pack material id or path>', or 'pixelgrid:<id or path>'."
                  },
                  "weight": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1000,
                    "description": "Relative weight among sibling entries; 0 disables the entry."
                  },
                  "palette": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Key of `palettes` that tints this choice instead of the part palette, so brick stays brick-colored and concrete stays concrete-colored."
                  },
                  "uvScale": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "description": "Meters per texture repeat [u, v] for this choice instead of the part scale, so each material keeps its own course and board size."
                  }
                },
                "required": [
                  "ref",
                  "weight"
                ],
                "additionalProperties": false
              },
              "description": "Weighted materials; one is picked per building."
            },
            "palette": {
              "type": "string",
              "minLength": 1,
              "description": "Key of `palettes` used to tint this part."
            },
            "tint": {
              "default": "multiply",
              "type": "string",
              "enum": [
                "multiply",
                "none"
              ],
              "description": "'multiply' = vertex color times texture (author textures light); 'none' = texture as is."
            },
            "uv": {
              "default": "meters",
              "type": "string",
              "enum": [
                "meters",
                "cell"
              ],
              "description": "'meters': world-metric UVs; 'cell': one repeat per (bay, floor) facade cell."
            },
            "uvScale": {
              "minItems": 2,
              "maxItems": 2,
              "type": "array",
              "items": {
                "type": "number",
                "exclusiveMinimum": 0
              },
              "description": "Meters per texture repeat [u, v] when uv is meters."
            },
            "uvOffset": {
              "default": "meters",
              "type": "string",
              "enum": [
                "cell",
                "meters",
                "none"
              ],
              "description": "Seeded per-building UV shift so neighbours never align."
            },
            "uvMirror": {
              "default": false,
              "type": "boolean",
              "description": "Allow a seeded horizontal flip."
            }
          },
          "required": [
            "choices"
          ],
          "additionalProperties": false
        },
        "foundation": {
          "type": "object",
          "properties": {
            "choices": {
              "minItems": 1,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "ref": {
                    "type": "string",
                    "pattern": "^(palette:#[0-9a-fA-F]{6}|matgraph:\\S+|pixelgrid:\\S+)$",
                    "description": "materialRef: 'palette:#rrggbb', 'matgraph:<pack material id or path>', or 'pixelgrid:<id or path>'."
                  },
                  "weight": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1000,
                    "description": "Relative weight among sibling entries; 0 disables the entry."
                  },
                  "palette": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Key of `palettes` that tints this choice instead of the part palette, so brick stays brick-colored and concrete stays concrete-colored."
                  },
                  "uvScale": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "description": "Meters per texture repeat [u, v] for this choice instead of the part scale, so each material keeps its own course and board size."
                  }
                },
                "required": [
                  "ref",
                  "weight"
                ],
                "additionalProperties": false
              },
              "description": "Weighted materials; one is picked per building."
            },
            "palette": {
              "type": "string",
              "minLength": 1,
              "description": "Key of `palettes` used to tint this part."
            },
            "tint": {
              "default": "multiply",
              "type": "string",
              "enum": [
                "multiply",
                "none"
              ],
              "description": "'multiply' = vertex color times texture (author textures light); 'none' = texture as is."
            },
            "uv": {
              "default": "meters",
              "type": "string",
              "enum": [
                "meters",
                "cell"
              ],
              "description": "'meters': world-metric UVs; 'cell': one repeat per (bay, floor) facade cell."
            },
            "uvScale": {
              "minItems": 2,
              "maxItems": 2,
              "type": "array",
              "items": {
                "type": "number",
                "exclusiveMinimum": 0
              },
              "description": "Meters per texture repeat [u, v] when uv is meters."
            },
            "uvOffset": {
              "default": "meters",
              "type": "string",
              "enum": [
                "cell",
                "meters",
                "none"
              ],
              "description": "Seeded per-building UV shift so neighbours never align."
            },
            "uvMirror": {
              "default": false,
              "type": "boolean",
              "description": "Allow a seeded horizontal flip."
            }
          },
          "required": [
            "choices"
          ],
          "additionalProperties": false
        },
        "window": {
          "type": "object",
          "properties": {
            "choices": {
              "minItems": 1,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "ref": {
                    "type": "string",
                    "pattern": "^(palette:#[0-9a-fA-F]{6}|matgraph:\\S+|pixelgrid:\\S+)$",
                    "description": "materialRef: 'palette:#rrggbb', 'matgraph:<pack material id or path>', or 'pixelgrid:<id or path>'."
                  },
                  "weight": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1000,
                    "description": "Relative weight among sibling entries; 0 disables the entry."
                  },
                  "palette": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Key of `palettes` that tints this choice instead of the part palette, so brick stays brick-colored and concrete stays concrete-colored."
                  },
                  "uvScale": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "description": "Meters per texture repeat [u, v] for this choice instead of the part scale, so each material keeps its own course and board size."
                  }
                },
                "required": [
                  "ref",
                  "weight"
                ],
                "additionalProperties": false
              },
              "description": "Weighted materials; one is picked per building."
            },
            "palette": {
              "type": "string",
              "minLength": 1,
              "description": "Key of `palettes` used to tint this part."
            },
            "tint": {
              "default": "multiply",
              "type": "string",
              "enum": [
                "multiply",
                "none"
              ],
              "description": "'multiply' = vertex color times texture (author textures light); 'none' = texture as is."
            },
            "uv": {
              "default": "meters",
              "type": "string",
              "enum": [
                "meters",
                "cell"
              ],
              "description": "'meters': world-metric UVs; 'cell': one repeat per (bay, floor) facade cell."
            },
            "uvScale": {
              "minItems": 2,
              "maxItems": 2,
              "type": "array",
              "items": {
                "type": "number",
                "exclusiveMinimum": 0
              },
              "description": "Meters per texture repeat [u, v] when uv is meters."
            },
            "uvOffset": {
              "default": "meters",
              "type": "string",
              "enum": [
                "cell",
                "meters",
                "none"
              ],
              "description": "Seeded per-building UV shift so neighbours never align."
            },
            "uvMirror": {
              "default": false,
              "type": "boolean",
              "description": "Allow a seeded horizontal flip."
            }
          },
          "required": [
            "choices"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "wall",
        "roof",
        "trim",
        "foundation"
      ],
      "additionalProperties": false
    },
    "palettes": {
      "default": {},
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "entries": {
            "minItems": 1,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "color": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$",
                  "description": "'#rrggbb' color."
                },
                "weight": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1000,
                  "description": "Relative weight among sibling entries; 0 disables the entry."
                },
                "name": {
                  "type": "string"
                }
              },
              "required": [
                "color",
                "weight"
              ],
              "additionalProperties": false
            }
          },
          "jitter": {
            "type": "object",
            "properties": {
              "hue": {
                "default": 0,
                "type": "number",
                "minimum": 0,
                "maximum": 0.5,
                "description": "Hue jitter, ± fraction of the wheel (0..0.5)."
              },
              "saturation": {
                "default": 0,
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Saturation jitter, ± (0..1)."
              },
              "lightness": {
                "default": 0,
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Lightness jitter, ± (0..1)."
              }
            },
            "additionalProperties": false
          }
        },
        "required": [
          "entries",
          "jitter"
        ],
        "additionalProperties": false
      },
      "description": "Named color palettes referenced by parts and props."
    },
    "props": {
      "default": [],
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_-]*$",
            "description": "Prop id, unique within the style."
          },
          "model": {
            "type": "string",
            "pattern": "^(builtin:[a-z][a-z0-9_.]*|[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+)$",
            "description": "Model: an asset id (e.g. 'molen.worldgen.prop.chimney.brick') or 'builtin:<name>'."
          },
          "anchor": {
            "type": "string",
            "enum": [
              "roof-ridge",
              "roof-flat",
              "roof-edge",
              "wall-any",
              "ground-any"
            ],
            "description": "Where instances attach."
          },
          "probability": {
            "default": 1,
            "type": "number",
            "minimum": 0,
            "maximum": 1,
            "description": "Chance the building gets this prop at all."
          },
          "count": {
            "type": "object",
            "properties": {
              "min": {
                "type": "number",
                "description": "Minimum instance count."
              },
              "max": {
                "type": "number",
                "description": "Maximum instance count (>= min)."
              }
            },
            "required": [
              "min",
              "max"
            ]
          },
          "perAreaM2": {
            "type": "number",
            "exclusiveMinimum": 0,
            "description": "When set, count = clamp(round(area / perAreaM2), count.min, count.max)."
          },
          "when": {
            "type": "object",
            "properties": {
              "class": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Match when any label equals or contains one of these words; \"house\" matches \"semidetached_house\" but not \"warehouse\"."
              },
              "notClass": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Reject when any label matches one of these words."
              },
              "contextClass": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Match the surrounding label (e.g. the land class); 'none' matches an absent context."
              },
              "notContextClass": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Reject when the surrounding label matches."
              },
              "setting": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Match how built-up the surroundings are: 'core' is a dense town centre, 'downtown' the middle of a city a catalog lists. A building with no setting never matches."
              },
              "areaMin": {
                "type": "number",
                "minimum": 0,
                "description": "Minimum footprint area in m²."
              },
              "areaMax": {
                "type": "number",
                "minimum": 0,
                "description": "Maximum footprint area in m²."
              },
              "heightMin": {
                "type": "number",
                "minimum": 0,
                "description": "Minimum known height in meters; never matches an unknown height."
              },
              "heightMax": {
                "type": "number",
                "minimum": 0,
                "description": "Maximum known height in meters; never matches an unknown height."
              },
              "hasHeight": {
                "type": "boolean",
                "description": "Require (true) or forbid (false) a known source height."
              },
              "levelsMin": {
                "type": "number",
                "minimum": 0,
                "description": "Minimum floor count; roof choices also use resolved estimates."
              },
              "levelsMax": {
                "type": "number",
                "minimum": 0,
                "description": "Maximum floor count; roof choices also use resolved estimates."
              },
              "elongationMin": {
                "type": "number",
                "minimum": 1,
                "description": "Minimum long/short axis ratio of the oriented bounding box (>= 1)."
              },
              "elongationMax": {
                "type": "number",
                "minimum": 1,
                "description": "Maximum long/short axis ratio of the oriented bounding box (>= 1)."
              },
              "rectangularityMin": {
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Minimum area / (width * depth), 0..1."
              },
              "rectangularityMax": {
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Maximum area / (width * depth), 0..1."
              },
              "verticesMax": {
                "type": "integer",
                "minimum": 3,
                "maximum": 9007199254740991,
                "description": "Maximum outline vertex count after cleaning."
              },
              "holes": {
                "type": "boolean",
                "description": "Require (true) or forbid (false) holes (courtyards)."
              },
              "wingsMin": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991,
                "description": "Minimum roof wing count (archstyle rules only)."
              },
              "wingsMax": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991,
                "description": "Maximum roof wing count (archstyle rules only)."
              }
            },
            "additionalProperties": false
          },
          "roof": {
            "type": "array",
            "items": {
              "type": "string",
              "enum": [
                "flat",
                "gable",
                "hip",
                "half-hip",
                "gablet",
                "pyramid",
                "shed",
                "mansard",
                "gambrel"
              ]
            },
            "description": "Only on these roof forms."
          },
          "spacing": {
            "default": 2,
            "type": "number",
            "minimum": 0,
            "description": "Minimum spacing between instances, meters."
          },
          "margin": {
            "default": 0.5,
            "type": "number",
            "minimum": 0,
            "description": "Distance from edges, meters."
          },
          "scale": {
            "type": "object",
            "properties": {
              "min": {
                "type": "number",
                "description": "Minimum uniform scale."
              },
              "max": {
                "type": "number",
                "description": "Maximum uniform scale (>= min)."
              }
            },
            "required": [
              "min",
              "max"
            ]
          },
          "yaw": {
            "default": "align-wall",
            "type": "string",
            "enum": [
              "align-wall",
              "random",
              "fixed"
            ],
            "description": "Orientation policy."
          },
          "tintPalette": {
            "type": "string",
            "description": "Palette key for instance tint."
          },
          "lodTier": {
            "default": 0,
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991,
            "description": "Highest detail tier that still shows this prop."
          }
        },
        "required": [
          "id",
          "model",
          "anchor",
          "count",
          "scale"
        ],
        "additionalProperties": false
      },
      "description": "Attached props (chimneys, rooftop units, ...)."
    },
    "lod": {
      "type": "object",
      "properties": {
        "tiers": {
          "minItems": 1,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "minTier": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991,
                "description": "Detail tier this entry applies from (0 = full detail)."
              },
              "keep": {
                "type": "array",
                "items": {
                  "type": "string",
                  "enum": [
                    "roof-shape",
                    "roof-features",
                    "facade-texture",
                    "facade-bands",
                    "props"
                  ]
                },
                "description": "Features kept at this tier."
              }
            },
            "required": [
              "minTier",
              "keep"
            ],
            "additionalProperties": false
          },
          "description": "Ordered by minTier; beyond the last tier the building is a tinted box."
        }
      },
      "required": [
        "tiers"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "format",
    "id",
    "title",
    "applicability",
    "massing",
    "roof",
    "facade",
    "materials",
    "lod"
  ],
  "additionalProperties": false
}
```
