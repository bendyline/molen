# Controller description (`molen/controller@1`)

A game controller the engine recognizes: how to match it from what the browser reports (USB vendor and product ids, name, mapping), its physical controls with their names and roles, and where each sits in the browser's axes and buttons per browser engine and operating system. Roles give a recommended mapping, so a throttle quadrant's levers drive power, propeller and mixture without the player learning axis numbers.

## Example

```json
{
  "format": "molen/controller@1",
  "id": "example-throttle",
  "name": "Example throttle quadrant",
  "kind": "throttle",
  "match": [
    {
      "vendor": "1234",
      "product": "abcd"
    }
  ],
  "controls": [
    {
      "id": "lever-1",
      "label": "Throttle",
      "type": "lever",
      "usage": "x",
      "rest": "min",
      "role": "power"
    },
    {
      "id": "lever-2",
      "label": "Propeller",
      "type": "lever",
      "usage": "y",
      "rest": "min",
      "role": "propeller"
    },
    {
      "id": "gear",
      "label": "Gear lever",
      "type": "switch",
      "button": 30,
      "role": "gear-down",
      "positions": {
        "on": "Down",
        "off": "Up"
      }
    }
  ],
  "layouts": [
    {
      "when": {
        "engine": "chromium",
        "os": "windows"
      },
      "numbering": "hid-usage"
    }
  ],
  "status": "unverified",
  "sources": [
    "https://example.com/manual.pdf"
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
      "const": "molen/controller@1"
    },
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9][a-z0-9-]*$",
      "description": "Database id, e.g. \"honeycomb-bravo\"."
    },
    "name": {
      "type": "string",
      "minLength": 1,
      "description": "Product name for people."
    },
    "maker": {
      "type": "string",
      "minLength": 1
    },
    "kind": {
      "type": "string",
      "enum": [
        "gamepad",
        "flight-gamepad",
        "stick",
        "yoke",
        "throttle",
        "hotas",
        "pedals",
        "wheel",
        "panel",
        "other"
      ]
    },
    "match": {
      "minItems": 1,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "vendor": {
            "type": "string",
            "pattern": "^[0-9a-f]{4}$",
            "description": "USB vendor id."
          },
          "product": {
            "type": "string",
            "pattern": "^[0-9a-f]{4}$",
            "description": "USB product id."
          },
          "name": {
            "type": "string",
            "minLength": 1,
            "description": "Text the browser's device name contains (case-insensitive)."
          },
          "mapping": {
            "type": "string",
            "const": "standard",
            "description": "The browser lays it out as the standard gamepad."
          }
        },
        "additionalProperties": false
      },
      "description": "Any one of these recognizes the device."
    },
    "controls": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z0-9][a-z0-9-]*$",
            "description": "Lower-case letters, digits and hyphens."
          },
          "label": {
            "type": "string",
            "minLength": 1,
            "description": "What the control is called on the device."
          },
          "type": {
            "type": "string",
            "enum": [
              "stick",
              "axis",
              "lever",
              "pedal",
              "trigger",
              "wheel",
              "hat",
              "button",
              "switch"
            ],
            "description": "Physical form; axis-like types read an axis."
          },
          "usage": {
            "type": "string",
            "enum": [
              "x",
              "y",
              "z",
              "rx",
              "ry",
              "rz",
              "slider",
              "dial",
              "wheel",
              "hat"
            ],
            "description": "HID usage of an axis or hat; a hid-usage layout numbers the axis from it."
          },
          "button": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991,
            "description": "Zero-based button index (HID button usage minus 1)."
          },
          "rest": {
            "type": "string",
            "enum": [
              "center",
              "min",
              "max"
            ],
            "description": "Where an axis rests when nobody touches it."
          },
          "role": {
            "type": "string",
            "enum": [
              "pitch",
              "roll",
              "yaw",
              "steer",
              "power",
              "propeller",
              "mixture",
              "flaps",
              "vector",
              "trim",
              "brake",
              "brake-left",
              "brake-right",
              "accelerator",
              "clutch",
              "look",
              "look-x",
              "look-y",
              "gear",
              "gear-up",
              "gear-down",
              "flaps-up",
              "flaps-down",
              "trim-up",
              "trim-down",
              "engine",
              "parking-brake",
              "parking-brake-off",
              "throttle-up",
              "throttle-down",
              "yaw-left",
              "yaw-right",
              "view",
              "interact",
              "recover",
              "boost",
              "horn",
              "jump",
              "sprint",
              "cyclic"
            ],
            "description": "What the control is for; drives the recommended mapping."
          },
          "invert": {
            "type": "boolean",
            "description": "The raw value runs against the role's direction (a lever reading -1 at full)."
          },
          "positions": {
            "type": "object",
            "properties": {
              "on": {
                "type": "string",
                "minLength": 1
              },
              "off": {
                "type": "string",
                "minLength": 1
              }
            },
            "required": [
              "on",
              "off"
            ],
            "additionalProperties": false,
            "description": "A switch's positions: pressed (on) and released (off)."
          }
        },
        "required": [
          "id",
          "label",
          "type"
        ],
        "additionalProperties": false
      }
    },
    "layouts": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "when": {
            "type": "object",
            "properties": {
              "engine": {
                "type": "string",
                "enum": [
                  "chromium",
                  "gecko",
                  "webkit"
                ]
              },
              "os": {
                "type": "string",
                "enum": [
                  "windows",
                  "mac",
                  "linux",
                  "android",
                  "ios",
                  "chromeos"
                ]
              }
            },
            "additionalProperties": false,
            "description": "Browser engine and operating system; omit a field to match any."
          },
          "numbering": {
            "type": "string",
            "enum": [
              "hid-usage",
              "explicit"
            ],
            "description": "hid-usage numbers axes by HID usage (Chromium on Windows); explicit uses `axes`."
          },
          "axes": {
            "type": "object",
            "propertyNames": {
              "type": "string",
              "pattern": "^[a-z0-9][a-z0-9-]*$",
              "description": "Lower-case letters, digits and hyphens."
            },
            "additionalProperties": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "description": "Control id to zero-based axis index."
          },
          "buttons": {
            "type": "object",
            "propertyNames": {
              "type": "string",
              "pattern": "^[a-z0-9][a-z0-9-]*$",
              "description": "Lower-case letters, digits and hyphens."
            },
            "additionalProperties": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "description": "Control id to zero-based button index."
          },
          "axisCount": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991,
            "description": "Axes the browser reports."
          },
          "buttonCount": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991,
            "description": "Buttons the browser reports."
          },
          "verified": {
            "type": "string",
            "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
            "description": "ISO date this layout was checked on real hardware."
          }
        },
        "required": [
          "numbering"
        ],
        "additionalProperties": false
      }
    },
    "status": {
      "type": "string",
      "enum": [
        "verified",
        "unverified"
      ],
      "description": "verified: names and roles checked on the device; unverified: from public specs."
    },
    "recommended": {
      "type": "string",
      "enum": [
        "roles",
        "defaults"
      ],
      "description": "roles (default) maps controls by role; defaults keeps the engine's mapping."
    },
    "sources": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "description": "Where the facts came from."
    },
    "notes": {
      "type": "string"
    }
  },
  "required": [
    "format",
    "id",
    "name",
    "kind",
    "match",
    "controls",
    "layouts",
    "status"
  ],
  "additionalProperties": false
}
```
