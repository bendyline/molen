# Storefront sign looks (`molen/sign-looks@3`)

Palettes, lettering and styles for signs that show mapped place names, the icons their words call for, and the descriptor words a second line sets apart.

## Example

```json
{
  "format": "molen/sign-looks@3",
  "version": 1,
  "families": {
    "cafe": {
      "palettes": [
        {
          "plate": "#4c4036",
          "ink": "#f3e4c7"
        },
        {
          "plate": "#efe9df",
          "ink": "#1f5a46",
          "stripe": "#1f5a46"
        }
      ],
      "lettering": [
        {
          "font": "serif"
        },
        {
          "font": "script",
          "case": "title",
          "second": {
            "font": "sans",
            "case": "upper",
            "letterSpacing": 0.12,
            "rules": true
          }
        }
      ],
      "styles": [
        "plate",
        "plate",
        "framed",
        "letters"
      ],
      "icons": 0.6,
      "blades": 0.25
    }
  },
  "icons": [
    {
      "icon": "cup",
      "words": [
        "coffee",
        "espresso",
        "café"
      ],
      "classes": [
        "cafe"
      ]
    }
  ],
  "descriptors": [
    "coffee",
    "cafe",
    "roasters"
  ],
  "chains": {
    "neighborhood_grocery": {
      "look": {
        "plate": "#bc2530",
        "ink": "#ffffff"
      }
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
        "molen/sign-looks@3",
        "molen/sign-looks@2"
      ]
    },
    "version": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "families": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "enum": [
          "grocery",
          "restaurant",
          "cafe",
          "pharmacy",
          "shop",
          "mall",
          "department_store",
          "outlet_mall",
          "strip_mall",
          "casino",
          "hotel",
          "nightlife",
          "theatre"
        ]
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "palettes": {
            "minItems": 1,
            "maxItems": 64,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "plate": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                },
                "ink": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                },
                "stripe": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                },
                "trim": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                },
                "accent": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                },
                "iconInk": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                },
                "secondInk": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                }
              },
              "required": [
                "plate",
                "ink"
              ],
              "additionalProperties": false
            }
          },
          "lettering": {
            "minItems": 1,
            "maxItems": 64,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "font": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 100
                },
                "case": {
                  "type": "string",
                  "enum": [
                    "as-is",
                    "upper",
                    "title"
                  ]
                },
                "letterSpacing": {
                  "type": "number",
                  "minimum": -0.1,
                  "maximum": 0.5
                },
                "second": {
                  "type": "object",
                  "properties": {
                    "font": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 100
                    },
                    "case": {
                      "type": "string",
                      "enum": [
                        "as-is",
                        "upper",
                        "title"
                      ]
                    },
                    "letterSpacing": {
                      "type": "number",
                      "minimum": -0.1,
                      "maximum": 0.5
                    },
                    "rules": {
                      "type": "boolean"
                    }
                  },
                  "additionalProperties": false
                }
              },
              "additionalProperties": false
            }
          },
          "styles": {
            "minItems": 1,
            "maxItems": 32,
            "type": "array",
            "items": {
              "type": "string",
              "enum": [
                "plate",
                "framed",
                "cabinet",
                "pill",
                "letters",
                "marquee"
              ]
            }
          },
          "icons": {
            "type": "number",
            "minimum": 0,
            "maximum": 1
          },
          "blades": {
            "type": "number",
            "minimum": 0,
            "maximum": 1
          }
        },
        "required": [
          "palettes",
          "lettering"
        ],
        "additionalProperties": false
      }
    },
    "icons": {
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "icon": {
            "type": "string",
            "maxLength": 40,
            "pattern": "^[a-z0-9][a-z0-9_-]*$"
          },
          "words": {
            "maxItems": 200,
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 40
            }
          },
          "classes": {
            "maxItems": 60,
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 60
            }
          }
        },
        "required": [
          "icon"
        ],
        "additionalProperties": false
      }
    },
    "descriptors": {
      "maxItems": 1000,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1,
        "maxLength": 40
      }
    },
    "chains": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "minLength": 1
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "display": {
            "type": "string",
            "minLength": 1,
            "maxLength": 48
          },
          "look": {
            "type": "object",
            "properties": {
              "plate": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "ink": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "stripe": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "trim": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "accent": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "iconInk": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "secondInk": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "font": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100
              },
              "case": {
                "type": "string",
                "enum": [
                  "as-is",
                  "upper",
                  "title"
                ]
              },
              "letterSpacing": {
                "type": "number",
                "minimum": -0.1,
                "maximum": 0.5
              },
              "second": {
                "type": "object",
                "properties": {
                  "font": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 100
                  },
                  "case": {
                    "type": "string",
                    "enum": [
                      "as-is",
                      "upper",
                      "title"
                    ]
                  },
                  "letterSpacing": {
                    "type": "number",
                    "minimum": -0.1,
                    "maximum": 0.5
                  },
                  "rules": {
                    "type": "boolean"
                  }
                },
                "additionalProperties": false
              },
              "style": {
                "type": "string",
                "enum": [
                  "plate",
                  "framed",
                  "cabinet",
                  "pill",
                  "letters",
                  "marquee"
                ]
              }
            },
            "additionalProperties": false
          }
        },
        "additionalProperties": false
      }
    }
  },
  "required": [
    "format",
    "version",
    "families"
  ],
  "additionalProperties": false
}
```
