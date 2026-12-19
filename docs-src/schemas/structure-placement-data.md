# Runtime structure placements (`molen/structure-placement-data@1`)

Geographic placement data with authoring explanations omitted.

## Example

```json
{
  "format": "molen/structure-placement-data@1",
  "title": "Example region",
  "entries": []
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
      "const": "molen/structure-placement-data@1"
    },
    "title": {
      "type": "string",
      "minLength": 1
    },
    "entries": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z0-9][a-z0-9.-]*$"
          },
          "title": {
            "type": "string",
            "minLength": 1
          },
          "asset": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_.-]*$"
          },
          "anchor": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number",
                "minimum": -180,
                "maximum": 180
              },
              {
                "type": "number",
                "minimum": -90,
                "maximum": 90
              }
            ],
            "items": false,
            "minItems": 2,
            "maxItems": 2
          },
          "heading": {
            "type": "number"
          },
          "scale": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number",
                "exclusiveMinimum": 0
              },
              {
                "type": "number",
                "exclusiveMinimum": 0
              },
              {
                "type": "number",
                "exclusiveMinimum": 0
              }
            ],
            "items": false,
            "minItems": 3,
            "maxItems": 3
          },
          "datum": {
            "type": "string",
            "enum": [
              "terrain",
              "sea-level"
            ]
          },
          "elevation": {
            "type": "number"
          },
          "terrainReference": {
            "type": "object",
            "properties": {
              "anchor": {
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number",
                    "minimum": -180,
                    "maximum": 180
                  },
                  {
                    "type": "number",
                    "minimum": -90,
                    "maximum": 90
                  }
                ],
                "items": false,
                "minItems": 2,
                "maxItems": 2
              },
              "modelHeight": {
                "type": "number"
              },
              "basis": {
                "not": {}
              }
            },
            "required": [
              "anchor",
              "modelHeight"
            ],
            "additionalProperties": false
          },
          "bounds": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number",
                "minimum": -180,
                "maximum": 180
              },
              {
                "type": "number",
                "minimum": -90,
                "maximum": 90
              },
              {
                "type": "number",
                "minimum": -180,
                "maximum": 180
              },
              {
                "type": "number",
                "minimum": -90,
                "maximum": 90
              }
            ],
            "items": false,
            "minItems": 4,
            "maxItems": 4
          },
          "replaceRoads": {
            "type": "object",
            "properties": {
              "length": {
                "type": "number",
                "exclusiveMinimum": 0
              },
              "width": {
                "type": "number",
                "exclusiveMinimum": 0
              },
              "outline": {
                "minItems": 3,
                "maxItems": 512,
                "type": "array",
                "items": {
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
              "deckHeight": {
                "type": "number"
              },
              "deckHeights": {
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
              "deckProfile": {
                "minItems": 2,
                "maxItems": 512,
                "type": "array",
                "items": {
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
              },
              "includeTransverseBridges": {
                "type": "boolean"
              },
              "deckEndpoints": {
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
                      }
                    ],
                    "items": false,
                    "minItems": 2,
                    "maxItems": 2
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
                ],
                "items": false,
                "minItems": 2,
                "maxItems": 2
              },
              "includeConnectedApproaches": {
                "type": "boolean"
              },
              "bridgeFeatureIds": {
                "minItems": 1,
                "maxItems": 64,
                "type": "array",
                "items": {
                  "anyOf": [
                    {
                      "type": "integer",
                      "minimum": -9007199254740991,
                      "maximum": 9007199254740991
                    },
                    {
                      "type": "string",
                      "minLength": 1
                    }
                  ]
                }
              },
              "approachFeatureIds": {
                "minItems": 1,
                "maxItems": 64,
                "type": "array",
                "items": {
                  "anyOf": [
                    {
                      "type": "integer",
                      "minimum": -9007199254740991,
                      "maximum": 9007199254740991
                    },
                    {
                      "type": "string",
                      "minLength": 1
                    }
                  ]
                }
              },
              "pavingAreaIds": {
                "minItems": 1,
                "maxItems": 64,
                "type": "array",
                "items": {
                  "anyOf": [
                    {
                      "type": "integer",
                      "minimum": -9007199254740991,
                      "maximum": 9007199254740991
                    },
                    {
                      "type": "string",
                      "minLength": 1
                    }
                  ]
                }
              },
              "additionalDecks": {
                "minItems": 1,
                "maxItems": 8,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "length": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "width": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "outline": {
                      "minItems": 3,
                      "maxItems": 512,
                      "type": "array",
                      "items": {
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
                    "deckHeight": {
                      "type": "number"
                    },
                    "deckHeights": {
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
                    "deckProfile": {
                      "minItems": 2,
                      "maxItems": 512,
                      "type": "array",
                      "items": {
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
                    },
                    "includeTransverseBridges": {
                      "type": "boolean"
                    },
                    "deckEndpoints": {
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
                            }
                          ],
                          "items": false,
                          "minItems": 2,
                          "maxItems": 2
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
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2
                    },
                    "includeConnectedApproaches": {
                      "type": "boolean"
                    },
                    "bridgeFeatureIds": {
                      "minItems": 1,
                      "maxItems": 64,
                      "type": "array",
                      "items": {
                        "anyOf": [
                          {
                            "type": "integer",
                            "minimum": -9007199254740991,
                            "maximum": 9007199254740991
                          },
                          {
                            "type": "string",
                            "minLength": 1
                          }
                        ]
                      }
                    },
                    "approachFeatureIds": {
                      "minItems": 1,
                      "maxItems": 64,
                      "type": "array",
                      "items": {
                        "anyOf": [
                          {
                            "type": "integer",
                            "minimum": -9007199254740991,
                            "maximum": 9007199254740991
                          },
                          {
                            "type": "string",
                            "minLength": 1
                          }
                        ]
                      }
                    },
                    "pavingAreaIds": {
                      "minItems": 1,
                      "maxItems": 64,
                      "type": "array",
                      "items": {
                        "anyOf": [
                          {
                            "type": "integer",
                            "minimum": -9007199254740991,
                            "maximum": 9007199254740991
                          },
                          {
                            "type": "string",
                            "minLength": 1
                          }
                        ]
                      }
                    }
                  },
                  "required": [
                    "length",
                    "width"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "length",
              "width"
            ],
            "additionalProperties": false
          },
          "replaceFootprint": {
            "type": "boolean"
          },
          "surfacePassageIds": {
            "minItems": 1,
            "maxItems": 32,
            "type": "array",
            "items": {
              "type": "integer",
              "exclusiveMinimum": 0,
              "maximum": 9007199254740991
            }
          },
          "buildingCutout": {
            "type": "object",
            "properties": {
              "minimumCoverage": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 1
              },
              "outline": {
                "minItems": 3,
                "maxItems": 512,
                "type": "array",
                "items": {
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
              "outlines": {
                "minItems": 1,
                "maxItems": 64,
                "type": "array",
                "items": {
                  "minItems": 3,
                  "maxItems": 512,
                  "type": "array",
                  "items": {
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
                }
              },
              "holes": {
                "minItems": 1,
                "maxItems": 64,
                "type": "array",
                "items": {
                  "minItems": 3,
                  "maxItems": 512,
                  "type": "array",
                  "items": {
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
                }
              },
              "basis": {
                "not": {}
              }
            },
            "required": [
              "outline"
            ],
            "additionalProperties": false
          },
          "neighborBuildings": {
            "description": "Storeys and use of mapped buildings near the landmark that the map leaves unmeasured, by area in native model X/Z metres.",
            "minItems": 1,
            "maxItems": 16,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "outline": {
                  "minItems": 3,
                  "maxItems": 512,
                  "type": "array",
                  "items": {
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
                "levels": {
                  "description": "Storeys of a building the map gives no height or storeys.",
                  "type": "integer",
                  "minimum": 1,
                  "maximum": 200
                },
                "use": {
                  "description": "Its use, in the map's own terms (`house`, `temple`), where the map gives none.",
                  "type": "string",
                  "pattern": "^[a-z][a-z0-9_]{0,39}$"
                },
                "basis": {
                  "not": {}
                }
              },
              "required": [
                "outline"
              ],
              "additionalProperties": false
            }
          },
          "groundCutout": {
            "type": "object",
            "properties": {
              "preservePaving": {
                "type": "boolean"
              },
              "minHeight": {
                "type": "number"
              },
              "pavingOutlines": {
                "minItems": 1,
                "maxItems": 64,
                "type": "array",
                "items": {
                  "minItems": 3,
                  "maxItems": 512,
                  "type": "array",
                  "items": {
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
                }
              },
              "outline": {
                "minItems": 3,
                "maxItems": 512,
                "type": "array",
                "items": {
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
              "outlines": {
                "minItems": 1,
                "maxItems": 64,
                "type": "array",
                "items": {
                  "minItems": 3,
                  "maxItems": 512,
                  "type": "array",
                  "items": {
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
                }
              },
              "additionalOutlines": {
                "maxItems": 63,
                "type": "array",
                "items": {
                  "minItems": 3,
                  "maxItems": 512,
                  "type": "array",
                  "items": {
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
                }
              },
              "basis": {
                "not": {}
              }
            },
            "required": [
              "outline"
            ],
            "additionalProperties": false
          },
          "waterCutout": {
            "type": "object",
            "properties": {
              "outlines": {
                "minItems": 1,
                "maxItems": 16,
                "type": "array",
                "items": {
                  "minItems": 3,
                  "maxItems": 512,
                  "type": "array",
                  "items": {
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
                }
              },
              "basis": {
                "not": {}
              }
            },
            "required": [
              "outlines"
            ],
            "additionalProperties": false
          },
          "mapIdentity": {
            "type": "object",
            "properties": {
              "wikidata": {
                "type": "string",
                "pattern": "^Q[1-9][0-9]*$"
              },
              "names": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                }
              },
              "maxDistance": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 10000
              }
            },
            "additionalProperties": false
          },
          "orientation": {
            "type": "string",
            "enum": [
              "fixed",
              "mapped"
            ]
          },
          "lengthAxis": {
            "type": "string",
            "enum": [
              "x",
              "z"
            ]
          },
          "minLevel": {
            "type": "integer",
            "minimum": 0,
            "maximum": 26
          },
          "status": {
            "type": "string",
            "enum": [
              "preview",
              "draft",
              "historical",
              "proposal"
            ]
          },
          "appearance": {
            "type": "object",
            "properties": {
              "kind": {
                "type": "string",
                "const": "historical"
              },
              "currentWorldEligible": {
                "type": "boolean",
                "const": false
              },
              "representedDate": {
                "type": "string",
                "minLength": 1
              },
              "validFrom": {
                "type": "string"
              },
              "validUntil": {
                "type": "string"
              },
              "basis": {
                "not": {}
              }
            },
            "required": [
              "kind",
              "currentWorldEligible",
              "validFrom",
              "validUntil"
            ],
            "additionalProperties": false
          },
          "hiddenDuring": {
            "type": "object",
            "properties": {
              "validFrom": {
                "type": "string"
              },
              "validUntil": {
                "type": "string"
              }
            },
            "required": [
              "validFrom",
              "validUntil"
            ],
            "additionalProperties": false
          },
          "hiddenByProposal": {
            "type": "string",
            "pattern": "^[a-z0-9][a-z0-9.-]*$"
          },
          "portals": {
            "minItems": 1,
            "maxItems": 8,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "pattern": "^[a-z0-9][a-z0-9-]*$",
                  "description": "Unique within its placement, e.g. `elevator`."
                },
                "kind": {
                  "type": "string",
                  "enum": [
                    "elevator",
                    "stairs",
                    "door"
                  ],
                  "description": "What kind of passage this is."
                },
                "title": {
                  "description": "What a prompt calls it, e.g. \"Elevator\".",
                  "type": "string",
                  "minLength": 1
                },
                "stops": {
                  "minItems": 2,
                  "maxItems": 16,
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "pattern": "^[a-z0-9][a-z0-9-]*$",
                        "description": "Unique within its portal, e.g. `base` or `deck`."
                      },
                      "title": {
                        "type": "string",
                        "minLength": 1,
                        "description": "What a prompt calls this stop, e.g. \"Observation deck\"."
                      },
                      "position": {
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
                        "description": "Where the walker stands: native model X, floor Y and Z metres."
                      },
                      "facing": {
                        "description": "The direction the walker looks on arrival, a native model X/Z vector.",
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
                      "reach": {
                        "description": "How near in metres the walker must be to use the portal here (default 2).",
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 6
                      },
                      "snap": {
                        "description": "`ground`: stand on the drawn ground at this X/Z; Y is ignored.",
                        "type": "string",
                        "const": "ground"
                      },
                      "area": {
                        "type": "object",
                        "properties": {
                          "circle": {
                            "description": "A round floor.",
                            "type": "object",
                            "properties": {
                              "center": {
                                "description": "Centre in native model X/Z metres; defaults to the model origin.",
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
                              "radius": {
                                "type": "number",
                                "exclusiveMinimum": 0,
                                "description": "Radius in metres."
                              }
                            },
                            "required": [
                              "radius"
                            ],
                            "additionalProperties": false
                          },
                          "outline": {
                            "description": "A simple polygon floor in native model X/Z metres.",
                            "minItems": 3,
                            "maxItems": 512,
                            "type": "array",
                            "items": {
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
                          "rail": {
                            "description": "Height in metres of an invisible wall round the edge; omitted, the edge is open.",
                            "type": "number",
                            "exclusiveMinimum": 0,
                            "maximum": 4
                          }
                        },
                        "additionalProperties": false,
                        "description": "The floor round an elevated stop, at its height. While the walker is on it, a collision floor holds them up even if the model is not drawn in full detail."
                      }
                    },
                    "required": [
                      "id",
                      "title",
                      "position"
                    ],
                    "additionalProperties": false,
                    "description": "One end or level of a portal."
                  },
                  "description": "Lowest first. With two the interact key toggles; with more it goes up and wraps."
                },
                "car": {
                  "type": "object",
                  "properties": {
                    "path": {
                      "minItems": 2,
                      "maxItems": 16,
                      "type": "array",
                      "items": {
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
                      "description": "Where the cab's floor stands (its centre) at each stop, in stop order."
                    },
                    "facing": {
                      "description": "The way the cab looks out (its front), a native model X/Z direction.",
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
                    "size": {
                      "description": "The cab's width, height and depth in metres.",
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
                    "eye": {
                      "description": "The rider's eyes in the cab's own metres (+Z its front).",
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
                    "seconds": {
                      "description": "Seconds from one stop to the next (default 16).",
                      "type": "number",
                      "minimum": 2,
                      "maximum": 60
                    },
                    "vantage": {
                      "description": "The outside shot's camera, native model metres (default: out in front of the line).",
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
                    "finish": {
                      "description": "The cab's finish (default gold).",
                      "type": "string",
                      "enum": [
                        "gold",
                        "glass"
                      ]
                    }
                  },
                  "required": [
                    "path"
                  ],
                  "additionalProperties": false,
                  "description": "An elevator's cab, ridden between stops in view: seen climbing, then from inside."
                }
              },
              "required": [
                "id",
                "kind",
                "stops"
              ],
              "additionalProperties": false,
              "description": "A door or lift that moves a walker between stops on this structure."
            },
            "description": "Doors and lifts a walker can use to reach other parts of the structure."
          },
          "guideways": {
            "minItems": 1,
            "maxItems": 4,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "top": {
                  "type": "number",
                  "description": "The beams' running surface (their top), native model Y metres."
                },
                "outline": {
                  "minItems": 3,
                  "maxItems": 128,
                  "type": "array",
                  "items": {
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
                  "description": "Where mapped monorail track runs level at `top`: native model X/Z metres."
                }
              },
              "required": [
                "top",
                "outline"
              ],
              "additionalProperties": false,
              "description": "A stretch of monorail guideway this structure carries at a fixed height."
            },
            "description": "Monorail guideways the structure carries (a station): the host holds mapped monorail track level inside each outline."
          },
          "scene": {
            "description": "A scene that plays in the model's place near the viewer, in the model's frame; the model is not drawn meanwhile.",
            "type": "object",
            "properties": {
              "ref": {
                "type": "string",
                "pattern": "^[a-z0-9][a-z0-9./-]*$",
                "description": "The scene by ref (a data-only diorama of the content packs)."
              },
              "enterDistance": {
                "description": "Metres from the anchor within which it plays (default 350).",
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 5000
              },
              "exitDistance": {
                "description": "Metres out to which it keeps playing once it plays (default 1.2 × enter).",
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 6000
              },
              "config": {
                "description": "Handed to the scene (its `config` entity's vars).",
                "type": "object",
                "propertyNames": {
                  "type": "string"
                },
                "additionalProperties": {
                  "type": [
                    "string",
                    "number",
                    "boolean"
                  ]
                }
              }
            },
            "required": [
              "ref"
            ],
            "additionalProperties": false
          },
          "night": {
            "type": "object",
            "properties": {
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
              }
            },
            "additionalProperties": false,
            "description": "The placement's night look, joined from its night sheet."
          },
          "source": {
            "type": "string",
            "format": "uri"
          },
          "note": {
            "not": {}
          }
        },
        "required": [
          "id",
          "title",
          "asset",
          "anchor",
          "status",
          "source"
        ],
        "additionalProperties": false
      }
    },
    "rules": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z0-9][a-z0-9.-]*$"
          },
          "title": {
            "type": "string",
            "minLength": 1
          },
          "asset": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_.-]*$"
          },
          "match": {
            "type": "object",
            "properties": {
              "classes": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                }
              },
              "subclasses": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                }
              },
              "names": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                }
              },
              "tags": {
                "type": "object",
                "propertyNames": {
                  "type": "string",
                  "minLength": 1
                },
                "additionalProperties": {
                  "minItems": 1,
                  "type": "array",
                  "items": {
                    "type": "string",
                    "minLength": 1
                  }
                }
              }
            },
            "additionalProperties": false
          },
          "dimensions": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number",
                "exclusiveMinimum": 0
              },
              {
                "type": "number",
                "exclusiveMinimum": 0
              },
              {
                "type": "number",
                "exclusiveMinimum": 0
              }
            ],
            "items": false,
            "minItems": 3,
            "maxItems": 3
          },
          "bounds": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number",
                "minimum": -180,
                "maximum": 180
              },
              {
                "type": "number",
                "minimum": -90,
                "maximum": 90
              },
              {
                "type": "number",
                "minimum": -180,
                "maximum": 180
              },
              {
                "type": "number",
                "minimum": -90,
                "maximum": 90
              }
            ],
            "items": false,
            "minItems": 4,
            "maxItems": 4
          },
          "orientation": {
            "type": "string",
            "enum": [
              "direction",
              "longest-edge",
              "north"
            ]
          },
          "lengthAxis": {
            "type": "string",
            "enum": [
              "x",
              "z"
            ]
          },
          "fit": {
            "type": "string",
            "enum": [
              "native",
              "footprint"
            ]
          },
          "replaceFootprint": {
            "type": "boolean"
          },
          "minLevel": {
            "type": "integer",
            "minimum": 0,
            "maximum": 26
          },
          "maxPerTile": {
            "type": "integer",
            "minimum": 1,
            "maximum": 64
          },
          "source": {
            "type": "string",
            "format": "uri"
          }
        },
        "required": [
          "id",
          "title",
          "asset",
          "match",
          "dimensions",
          "source"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "format",
    "title",
    "entries"
  ],
  "additionalProperties": false
}
```
