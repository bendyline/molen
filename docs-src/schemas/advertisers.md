# Invented advertisers (`molen/advertisers@1`)

Fictional advertisers, their colors and slogans, for free-standing boards.

## Example

```json
{
  "format": "molen/advertisers@1",
  "version": 1,
  "notes": "Invented advertisers named from the publisher’s own marks.",
  "advertisers": [
    {
      "name": "Example Cola",
      "icon": "bottle",
      "plate": "#b8312f",
      "ink": "#ffffff",
      "slogans": {
        "en": [
          "Ice cold"
        ]
      }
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
      "const": "molen/advertisers@1"
    },
    "version": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "notes": {
      "type": "string",
      "minLength": 1,
      "maxLength": 4000
    },
    "advertisers": {
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string",
            "minLength": 1,
            "maxLength": 40
          },
          "icon": {
            "type": "string",
            "maxLength": 40,
            "pattern": "^[a-z0-9][a-z0-9_-]*$"
          },
          "plate": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "ink": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "accent": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "font": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "slogans": {
            "type": "object",
            "propertyNames": {
              "type": "string",
              "pattern": "^[a-z]{2}$"
            },
            "additionalProperties": {
              "minItems": 1,
              "maxItems": 12,
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 48
              }
            }
          },
          "phone": {
            "type": "boolean"
          }
        },
        "required": [
          "name",
          "plate",
          "ink",
          "slogans"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "format",
    "version",
    "notes",
    "advertisers"
  ],
  "additionalProperties": false
}
```
