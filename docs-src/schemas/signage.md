# Regional signage (`molen/signage@2`)

Where signs go and what free-standing ones show, by region: storefront sign forms, roadside boards, board content, fictional telephone ranges.

## Example

```json
{
  "format": "molen/signage@2",
  "version": 1,
  "profiles": {
    "neutral": {
      "title": "Neutral",
      "notes": "One sign a storefront, and a poster board now and then by a main road.",
      "sources": [],
      "roadside": {
        "boards": [
          {
            "id": "poster",
            "mount": "posts",
            "width": 6,
            "height": 3,
            "clearance": 2.2,
            "roads": [
              "primary",
              "secondary"
            ],
            "perKm": 0.5,
            "setback": 4,
            "frame": "#4a4f55"
          }
        ]
      },
      "content": {
        "place": 1,
        "service": 1,
        "vacant": 1
      }
    }
  },
  "bindings": {},
  "default": "neutral",
  "copy": {
    "en": [
      {
        "text": "FRESH BREAD DAILY",
        "icon": "bread"
      }
    ]
  },
  "vacant": {
    "en": {
      "text": "YOUR AD HERE"
    }
  }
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
      "enum": [
        "molen/signage@2",
        "molen/signage@1"
      ]
    },
    "version": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "profiles": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "pattern": "^[a-z][a-z0-9_]*$"
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "notes": {
            "type": "string",
            "minLength": 1,
            "maxLength": 4000
          },
          "sources": {
            "maxItems": 20,
            "type": "array",
            "items": {
              "type": "string",
              "pattern": "^https:\\/\\/\\S+$"
            }
          },
          "storefront": {
            "type": "object",
            "properties": {
              "projecting": {
                "type": "number",
                "minimum": 0,
                "maximum": 4
              },
              "vertical": {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "baysPerEdge": {
                "type": "integer",
                "minimum": 1,
                "maximum": 12
              },
              "stack": {
                "type": "boolean"
              },
              "wall": {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "roof": {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              }
            },
            "additionalProperties": false
          },
          "roadside": {
            "type": "object",
            "properties": {
              "boards": {
                "maxItems": 8,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-z0-9][a-z0-9_-]*$"
                    },
                    "mount": {
                      "type": "string",
                      "enum": [
                        "pole",
                        "posts",
                        "pylon",
                        "stand"
                      ]
                    },
                    "width": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 40
                    },
                    "height": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 20
                    },
                    "clearance": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 30
                    },
                    "roads": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "enum": [
                          "motorway",
                          "trunk",
                          "primary",
                          "secondary",
                          "street"
                        ]
                      }
                    },
                    "perKm": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 40
                    },
                    "contexts": {
                      "maxItems": 20,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    },
                    "setback": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 60
                    },
                    "frame": {
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$"
                    },
                    "facing": {
                      "type": "string",
                      "enum": [
                        "road",
                        "traffic"
                      ]
                    }
                  },
                  "required": [
                    "id",
                    "mount",
                    "width",
                    "height",
                    "clearance",
                    "roads",
                    "perKm",
                    "setback",
                    "frame"
                  ],
                  "additionalProperties": false
                }
              },
              "pylons": {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              }
            },
            "required": [
              "boards"
            ],
            "additionalProperties": false
          },
          "content": {
            "type": "object",
            "properties": {
              "place": {
                "type": "number",
                "minimum": 0
              },
              "invented": {
                "type": "number",
                "minimum": 0
              },
              "service": {
                "type": "number",
                "minimum": 0
              },
              "vacant": {
                "type": "number",
                "minimum": 0
              },
              "abstract": {
                "type": "number",
                "minimum": 0
              },
              "language": {
                "type": "string",
                "pattern": "^[a-z]{2}$"
              },
              "phone": {
                "type": "string",
                "minLength": 1
              },
              "units": {
                "type": "string",
                "enum": [
                  "metric",
                  "imperial",
                  "yards"
                ]
              }
            },
            "additionalProperties": false
          },
          "night": {
            "type": "object",
            "properties": {
              "neon": {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "animated": {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "digital": {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              }
            },
            "additionalProperties": false
          }
        },
        "required": [
          "title",
          "notes",
          "sources"
        ],
        "additionalProperties": false
      }
    },
    "bindings": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "minLength": 1
      },
      "additionalProperties": {
        "type": "string",
        "minLength": 1
      }
    },
    "default": {
      "type": "string",
      "minLength": 1
    },
    "areas": {
      "maxItems": 64,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_.-]*$"
          },
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "profile": {
            "type": "string",
            "minLength": 1
          },
          "priority": {
            "type": "integer",
            "minimum": 0,
            "maximum": 100
          },
          "bbox": {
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
              },
              {
                "type": "number"
              }
            ],
            "items": false,
            "minItems": 4,
            "maxItems": 4
          },
          "polygons": {
            "maxItems": 16,
            "type": "array",
            "items": {
              "minItems": 3,
              "type": "array",
              "items": {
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
              }
            }
          },
          "source": {
            "type": "string",
            "pattern": "^https:\\/\\/\\S+$"
          }
        },
        "required": [
          "id",
          "title",
          "profile",
          "priority",
          "source"
        ],
        "additionalProperties": false
      }
    },
    "phones": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "minLength": 1
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "pattern": {
            "type": "string",
            "pattern": "^[0-9 +()#-]*#[0-9 +()#-]*$"
          },
          "source": {
            "type": "string",
            "pattern": "^https:\\/\\/\\S+$"
          }
        },
        "required": [
          "title",
          "pattern",
          "source"
        ],
        "additionalProperties": false
      }
    },
    "copy": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "pattern": "^[a-z]{2}$"
      },
      "additionalProperties": {
        "maxItems": 200,
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "text": {
              "type": "string",
              "minLength": 1,
              "maxLength": 48
            },
            "second": {
              "type": "string",
              "minLength": 1,
              "maxLength": 48
            },
            "icon": {
              "type": "string",
              "maxLength": 40,
              "pattern": "^[a-z0-9][a-z0-9_-]*$"
            },
            "phone": {
              "type": "boolean"
            }
          },
          "required": [
            "text"
          ],
          "additionalProperties": false
        }
      }
    },
    "vacant": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "pattern": "^[a-z]{2}$"
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "text": {
            "type": "string",
            "minLength": 1,
            "maxLength": 48
          },
          "second": {
            "type": "string",
            "minLength": 1,
            "maxLength": 48
          }
        },
        "required": [
          "text"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "format",
    "version",
    "profiles",
    "bindings",
    "default"
  ],
  "additionalProperties": false
}
```
