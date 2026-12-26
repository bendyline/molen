# Coquelles passenger terminal placement review

Reviewed on 2026-12-23 for the July 2024 public passenger building.

The July 2024 public passenger-building preview follows all twenty vertices of named OpenStreetMap way 106762285 v15. The rendered entrance fronts and column bases meet a continuous pale apron in Economy and Balanced. The single bounded paving patch excludes neighboring buildings and forecourt roads.

The before views show a green strip covering the authored paving and both doorway approaches. The CC0 dated photograph shows uninterrupted pale paving in that strip and dark asphalt outside it. The reviewed patch follows the existing authored sidewalk, approximately 77.3 m by 7.7 m. The matched street views show a continuous pale apron, the dark approach lane and the original orange-red soffit, silver cladding and blue-gray glazing. The Cité Europe footprint has zero overlap with the patch; the opposite-plinth and high views retain the surrounding buildings and road context. Advertising, artwork and future frontage changes are outside this dated review.

The drawn surface next to both doorways is 0.05–0.15 m below the modeled sill. Column feet enter the drawn contact surface. IGN RGE ALTI gives 3.44 m at the model anchor. Native elevations here are about 6.73–6.74 m, and paired observations across the site are about 3.25–4.16 m higher than IGN. The approval is an approximate terrain-relative preview for this building. Absolute surveyed levels and precise curb heights remain unresolved.

The photo-location comparison uses the reference geotag and reported heading. Exact camera angle, lens parameters and historical changes outside the building were not calibrated.

[Source licences and observations](reference-rights/current-placement.json)

<details>

<summary>Native capture and measured contact receipts</summary>

```json
{
  "placementHash": "sha256:bed7c6a8b5458734d27cf2489f9ba483a661c2a79ecf65e3ab971423826dbee4",
  "sourceHash": "sha256:9b42753f603c297f8b8bfb764051ada99e7873a5304fec1100e12b600a67d66b",
  "runtimeHash": "sha256:7748f52118d48adc01d2ca6ebe8fabc696bf8da3bc1d6ed66a6fe1c1e0701fa2",
  "modelCheck": "9aff88dd3f4eaa80",
  "proposedApronHash": "sha256:0426253cf993c7a0a36a54f0bfb389d2e2b9cecdbe635ea7d26e992e0edf0ecb",
  "perLevel": [
    {
      "label": "economy",
      "level": 14,
      "terminalDraws": 1,
      "datum": 6.728353101988731,
      "relativeToIgnAtAnchor": 3.2883531019887307,
      "minAbsoluteDifference": 3.252136968636187,
      "maxAbsoluteDifference": 4.145317315337463,
      "residuals": [
        {
          "site": "entrance apron 32.3",
          "visibleNearbyPaving": 7.132591832924252,
          "modelThreshold": 7.208353101988731,
          "residualMeters": 0.07576126906447911
        },
        {
          "site": "entrance apron 40.5",
          "visibleNearbyPaving": 7.144933093279288,
          "modelThreshold": 7.208353101988731,
          "residualMeters": 0.06342000870944275
        }
      ]
    },
    {
      "label": "balanced",
      "level": 15,
      "terminalDraws": 2,
      "datum": 6.736506068770353,
      "relativeToIgnAtAnchor": 3.2965060687703533,
      "minAbsoluteDifference": 3.2602281964352007,
      "maxAbsoluteDifference": 4.160997031728911,
      "residuals": [
        {
          "site": "entrance apron 32.3",
          "visibleNearbyPaving": 7.089826259079906,
          "modelThreshold": 7.216506068770354,
          "residualMeters": 0.12667980969044734
        },
        {
          "site": "entrance apron 40.5",
          "visibleNearbyPaving": 7.123360046946146,
          "modelThreshold": 7.216506068770354,
          "residualMeters": 0.09314602182420728
        }
      ]
    }
  ],
  "reports": [
    {
      "folder": "native-current-economy-14",
      "reportHash": "sha256:5816f3b667d264100ac677777800f428ba78fe4bfdd985ff3c6104d9f8ff911b",
      "inspected": [
        {
          "name": "dated-southeast-photo",
          "imageHash": "sha256:972c3e506b10ef0009f1d196472a7dc984d475b49e13941754836b667af7db5c"
        },
        {
          "name": "canopy-and-entrance-ground",
          "imageHash": "sha256:e2691e76921d14c4efe4487696f2c4166e41d6306627ceb28c8d9cba725217eb"
        },
        {
          "name": "east-apron-and-canopy-columns",
          "imageHash": "sha256:9ee59c96b9dff7107f353019ba06da9e8893cbf86783feef21cc464935665d22"
        },
        {
          "name": "west-apron-and-canopy-columns",
          "imageHash": "sha256:f073af35b24f4cf4764caee8655011dad22b3999ce6349c646d7b6ee0a1b3db8"
        },
        {
          "name": "opposite-plinth-and-neighbor",
          "imageHash": "sha256:58e4a1f2e7d6562a00acdfec871ccf63ca8f7aa587dab94c1e679a1ccaf6fdc9"
        },
        {
          "name": "public-building-in-context",
          "imageHash": "sha256:f5287b7ce879d9ce20dc2e4cfb59e39f55af1dae3505bad1c66d3ddc73da965f"
        }
      ]
    },
    {
      "folder": "native-camera-controls-economy-14",
      "reportHash": "sha256:a8b121261524d223114f1b9ba2173f1014c06200225e1c0a52501220f3c46e5e",
      "inspected": [
        {
          "name": "opposite-plinth-and-neighbor",
          "imageHash": "sha256:4f17388d2a501100abf60f0a28f5c746d9bc3bf12bac554765b980b46fdc3fd1"
        },
        {
          "name": "reference-camera-public-front",
          "imageHash": "sha256:e2de61ad072f34c31f3ca5221244aa82f90799445a27455f6b958a3123d128e6"
        }
      ]
    },
    {
      "folder": "native-apron-economy-14",
      "reportHash": "sha256:6c8252415c22e47dc8a03c1f25e9d5415c30c73bee816fa0810ea883bd65e73b",
      "inspected": [
        {
          "name": "dated-southeast-photo",
          "imageHash": "sha256:d7b321416a7bf5cab9cc38a7abe65b8403400e11a0927a9f87b02d9cd8bb20c1"
        },
        {
          "name": "canopy-and-entrance-ground",
          "imageHash": "sha256:0a3fce00df3128789687ba63d050a2557355e3665b75c3f3c2cadb9877a56de6"
        },
        {
          "name": "east-apron-and-canopy-columns",
          "imageHash": "sha256:a4bab3f1ed132ed2893bea5bd1dcc3d5eab583c1913b5321e6216dfb7a202253"
        },
        {
          "name": "west-apron-and-canopy-columns",
          "imageHash": "sha256:1f513ac84077ef9f86401f7384dda1a93b6ecb230e5afcc3d60630604cef4695"
        },
        {
          "name": "opposite-plinth-and-neighbor",
          "imageHash": "sha256:b8caafa859f38f7242780b8f785079c88440f1bfe7e830a2c0e955b5f6adedd2"
        },
        {
          "name": "public-building-in-context",
          "imageHash": "sha256:520ae66b1e6740570a63afff6cd0e04ef25aeacdf6832421a596e039b5d84f87"
        },
        {
          "name": "reference-camera-public-front",
          "imageHash": "sha256:49abf174cb6c8bfe9c35b0eaadfdad1fa481b7c6d8627ad5ae6ac6a4fa19025d"
        }
      ]
    },
    {
      "folder": "native-current-balanced-15",
      "reportHash": "sha256:7e6bdf62da5c9dbdcb1b45a2f4b1c36ba0f2d3f6162b29a1cdd441b7211a238e",
      "inspected": [
        {
          "name": "dated-southeast-photo",
          "imageHash": "sha256:0c75860b9676f191451a4cbe8205d74296918675013add21a1aea62b7580aae9"
        },
        {
          "name": "canopy-and-entrance-ground",
          "imageHash": "sha256:9ac0c964f10e26ee1799a88044b3c961a8287d47d3b57ebb692caa3a092bab70"
        },
        {
          "name": "east-apron-and-canopy-columns",
          "imageHash": "sha256:097e033d93f55898fa8aa16c42000a97699e2f43671a29de97a4e4bbe810785c"
        },
        {
          "name": "west-apron-and-canopy-columns",
          "imageHash": "sha256:b7fc821c808b22a97007e48a2cda1044204ea87f7dd12a72d3c2d047253b83df"
        },
        {
          "name": "opposite-plinth-and-neighbor",
          "imageHash": "sha256:c99560502f09f3f448244742162c5af2e85eef68d3d580b342a2a45ffd3c49f8"
        },
        {
          "name": "public-building-in-context",
          "imageHash": "sha256:ab405378279a210a874651acc25340638789c4c8ae16a85a613d9620cd851981"
        }
      ]
    },
    {
      "folder": "native-camera-controls-balanced-15",
      "reportHash": "sha256:4a3161fdd12682dc16b351c37b20cd8793a59bba954e15155ecaca11fe693712",
      "inspected": [
        {
          "name": "opposite-plinth-and-neighbor",
          "imageHash": "sha256:d79b33e4ab5f14c0189494a36aea093fded34dd4144ec8a2c0ed3b0691c7da6c"
        },
        {
          "name": "reference-camera-public-front",
          "imageHash": "sha256:c5dbf99db930e9076401da48f874573c3392c259986306b8468b0c7c3f04f3b1"
        }
      ]
    },
    {
      "folder": "native-apron-balanced-15",
      "reportHash": "sha256:1760a44094cd9195a5ba9625a0f727312f386a3d7303ed3d77443839362fae5c",
      "inspected": [
        {
          "name": "dated-southeast-photo",
          "imageHash": "sha256:965ddf18db878401dc39ec0dd67b46c1cc6428ef5b5c18d4393896ed154e913d"
        },
        {
          "name": "canopy-and-entrance-ground",
          "imageHash": "sha256:049cb56fa6cd8bc5cdda7389e68af173431dd2955c6ad86fdef7eae992defaaa"
        },
        {
          "name": "east-apron-and-canopy-columns",
          "imageHash": "sha256:ab5487dd68afc931e7aef784b38950342f0003517336c53da0a38848e155bb23"
        },
        {
          "name": "west-apron-and-canopy-columns",
          "imageHash": "sha256:853b14d09db30960df4230f9ade493e068a9b51c58d1f72cf4c70db8da1f1b16"
        },
        {
          "name": "opposite-plinth-and-neighbor",
          "imageHash": "sha256:6f7817adcb948acf0b044713578f6259de597fd25ef10f368c717e6d5518d2ff"
        },
        {
          "name": "public-building-in-context",
          "imageHash": "sha256:5d15d426f6baf32d22d5e478040232dc07af832599449b677e535c031f8ccf85"
        },
        {
          "name": "reference-camera-public-front",
          "imageHash": "sha256:41f45587d277d3e564bff791d567a84ed62be75034856096f3cf49676509707b"
        }
      ]
    }
  ]
}
```

</details>
