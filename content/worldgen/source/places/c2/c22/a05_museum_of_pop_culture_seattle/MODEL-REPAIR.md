# MoPOP model correction

Both inspected native tiers contain one visible pair of mapped guideways at unchanged sampled heights. Removing baked rails eliminates the former duplicate ends and piers at the blue west and gold east apertures.

Dark paired glazing occupies the two mapped west-door locations. The rest of the silver lower shell and the mixed silver, purple, blue, gold and red exterior retain their existing scope. The Fifth Avenue façade image is byte-identical before and after within each tier.

The original photographs and public plan identify the open exterior passage and mapped entrance area. The glazing, its separation and its sill are simplified, and are bounded by the public map and survey.

The existing visual approval remains bound to its original assets. The current model correction passed the targeted geometry, four derivative and strict medium-fi budget checks.

Geographic review remains pending. The temporary terrain grade did not produce continuous sill contact in both tiers. Neither terrain trial is part of this model update.

High approach drapes were 0.101 m above the first modeled sill and 0.604 m below the second. Economy drapes remained 1.354–1.522 m below both. The broader diagnostic blend overlaps the neighboring public maze.

The inspected native views and their open-source provenance are recorded below. The geographic comparison includes the temporary grade only as evidence of its remaining contact problem.

```json
{
  "format": "molen/structure-model-repair-report@1",
  "assetId": "molen.worldgen.structure.a05_museum_of_pop_culture_seattle",
  "modelCheck": {
    "first": "933cd545de40c815",
    "preceding": "c72d52be01d5e308",
    "current": "82d816ff9f2ab84e"
  },
  "inputHash": "sha256:2a264c686501a26cd00a4964e34a76c5f4cb50b286c85666548cb422dea0a121",
  "sourceHash": "sha256:05e5dca7fa366096e2d62521e1c6a49bcc21a3865800a28acaed7bf5afc6ecc0",
  "runtimeHash": "sha256:60c0059d32bc0dd92d6af922278ca67023036e398bac536b577f2f22e1f768cd",
  "reviewedOutput": "Supplemental model correction for the existing approved exterior. Geographic review remains pending.",
  "historicalVisualApproval": {
    "qaHash": "sha256:b309bd067d718608df8e9e5c8091a77dc8536459f28accffb6f889b69724e6b3",
    "inputHash": "sha256:27ff5cbd38f250e5e53997c904a38ac050fb4197d7e5fc53999ff34af5c599f3",
    "sourceHash": "sha256:c857a0997428023041c13f70fdd3109e89299076c2e5a01f9801a89fe29ed9d5",
    "runtimeHash": "sha256:5c669fce7ccba19b470df23ac4f077bc26383f8245cf7a2c08ab3ffe5c2f6d6f",
    "captureReportHash": "sha256:7efbf42e21e6e1b0c65403df8c188c1e5da0ef9913bc2fb4c532fc9227016906"
  },
  "placement": {
    "id": "seattle.museum-of-pop-culture",
    "hash": "sha256:b4794145b95e9c45451733aa49e6da7b3a0184b8be9b7c4256ee7c473d1e1cbc",
    "status": "preview",
    "geographicReview": "pending"
  },
  "observation": [
    "Both inspected native tiers contain one visible pair of mapped guideways at unchanged sampled heights. Removing baked rails eliminates the former duplicate ends and piers at the blue west and gold east apertures.",
    "Dark paired glazing occupies the two mapped west-door locations. The rest of the silver lower shell and the mixed silver, purple, blue, gold and red exterior retain their existing scope. The Fifth Avenue façade image is byte-identical before and after within each tier.",
    "The original photographs and public plan identify the open exterior passage and mapped entrance area. The glazing, its separation and its sill are simplified, and are bounded by the public map and survey."
  ],
  "geographyHold": {
    "cause": "The temporary terrain grade did not produce continuous sill contact in both tiers. Neither terrain trial is part of this model update.",
    "trialMeasurement": "High approach drapes were 0.101 m above the first modeled sill and 0.604 m below the second. Economy drapes remained 1.354–1.522 m below both. The broader diagnostic blend overlaps the neighboring public maze.",
    "neighbor": {
      "way": 394955901,
      "version": 8,
      "reference": "https://www.openstreetmap.org/way/394955901",
      "licence": "ODbL 1.0"
    }
  },
  "visualProof": [
    {
      "quality": "high",
      "review": "installed baseline",
      "receiptHash": "sha256:f6ab66e7a34a4f20e11c4fc9e8ddd8625f372097627589b7e842ef5d93e8d2fc",
      "inspectedFrames": [
        {
          "name": "west-mapped-front-doors",
          "imageHash": "sha256:8d9dc1faf49fc5a4691f9307b1402073c3c424334e94081cfc0c557e6555794c"
        },
        {
          "name": "west-transit-portal",
          "imageHash": "sha256:43fc59d8539237ac2ba19a78c52d459acf34ae09583e66e1e79dc7d6ecaf23b3"
        },
        {
          "name": "fifth-ave-transit-portal",
          "imageHash": "sha256:f06c3c1fcb5e79990ef81a5bb564c24a365b24dae6c9f12f49d1f47e4ca820cf"
        },
        {
          "name": "fifth-ave-public-facade",
          "imageHash": "sha256:b81d8f2d0e5930e2705892b0b83354c953d8ccf5c0e618b6c9494753e9917b63"
        }
      ],
      "guidewaySamples": 23,
      "westSillDifferencesM": [
        3.03,
        3.264
      ],
      "fiveAvenueFacadeHash": "sha256:b81d8f2d0e5930e2705892b0b83354c953d8ccf5c0e618b6c9494753e9917b63"
    },
    {
      "quality": "high",
      "review": "repaired model and trial west grade",
      "receiptHash": "sha256:e1b6e54f47a70cdff22a3966f5ed081ba0c591cd6d33d8b217831d3b751848ef",
      "inspectedFrames": [
        {
          "name": "west-door-landing",
          "imageHash": "sha256:067a99d5ef25196d657ffc8bc92543c7e355b17a332ad7abd01f70730abeb7ae"
        },
        {
          "name": "west-connected-approach",
          "imageHash": "sha256:8a5d464536ac7480a875966c98887a2be5ca0a00f5ce37f3c40c25cde939cc8f"
        },
        {
          "name": "west-transit-portal",
          "imageHash": "sha256:e396cbd73bff32e64b394203cd73694e8709b3440a6a1a3b8079ce7ae11fd9aa"
        },
        {
          "name": "fifth-ave-transit-portal",
          "imageHash": "sha256:8bc19e726d113ca8cf24ad51b4d1ea91f1077dd873a9ada19dc2e897419bceab"
        },
        {
          "name": "fifth-ave-public-facade",
          "imageHash": "sha256:b81d8f2d0e5930e2705892b0b83354c953d8ccf5c0e618b6c9494753e9917b63"
        }
      ],
      "guidewaySamples": 23,
      "westSillDifferencesM": [
        -0.101,
        0.604
      ],
      "fiveAvenueFacadeHash": "sha256:b81d8f2d0e5930e2705892b0b83354c953d8ccf5c0e618b6c9494753e9917b63"
    },
    {
      "quality": "economy",
      "review": "installed baseline",
      "receiptHash": "sha256:8ccf9ff2dc701be0ca2639cbc6716815a7616a00fb66dab32cc582a4892f326b",
      "inspectedFrames": [
        {
          "name": "west-mapped-front-doors",
          "imageHash": "sha256:4e645e51f554aa30e1563c03b0dd574fef3c90ff75deea18676d35c5234e0320"
        },
        {
          "name": "west-transit-portal",
          "imageHash": "sha256:ff8521469234e3da58cf968bbdb48095f2af01657304a7acbe323d57155e2255"
        },
        {
          "name": "fifth-ave-transit-portal",
          "imageHash": "sha256:afcff6e4d83367e425d9c947b4b4234e90a94c68e183f13b7cdd40e737f4bf5f"
        },
        {
          "name": "fifth-ave-public-facade",
          "imageHash": "sha256:a613c80f89595c7d70d6c604ce7e71e257731de08399d65f5d1cf0d0ec425183"
        }
      ],
      "guidewaySamples": 21,
      "westSillDifferencesM": [
        1.354,
        1.522
      ],
      "fiveAvenueFacadeHash": "sha256:a613c80f89595c7d70d6c604ce7e71e257731de08399d65f5d1cf0d0ec425183"
    },
    {
      "quality": "economy",
      "review": "repaired model and trial west grade",
      "receiptHash": "sha256:237286a4dd05736b9c66ca41f0e036ce6452d7037c7ae5f8c2acfa085f120dd2",
      "inspectedFrames": [
        {
          "name": "west-door-landing",
          "imageHash": "sha256:f1e92f17c7af193fdc1fe92147255728fbc525deab01909ef04bb598fec8f424"
        },
        {
          "name": "west-connected-approach",
          "imageHash": "sha256:93adb8a138e6d42837b63982907064169e808ba2079362397c446f7bd903f1e1"
        },
        {
          "name": "west-transit-portal",
          "imageHash": "sha256:8e8f28ac72c9819eb785fde97f1f58d4ea2a42545b0f80824e557f52cad1f73d"
        },
        {
          "name": "fifth-ave-transit-portal",
          "imageHash": "sha256:4f0d782889f569cd3212f51d0b9d55da0ddda8a37fe41d7ca53eae7ab128cc75"
        },
        {
          "name": "fifth-ave-public-facade",
          "imageHash": "sha256:a613c80f89595c7d70d6c604ce7e71e257731de08399d65f5d1cf0d0ec425183"
        }
      ],
      "guidewaySamples": 21,
      "westSillDifferencesM": [
        1.354,
        1.522
      ],
      "fiveAvenueFacadeHash": "sha256:a613c80f89595c7d70d6c604ce7e71e257731de08399d65f5d1cf0d0ec425183"
    }
  ],
  "referenceRights": {
    "map": {
      "licence": "ODbL 1.0",
      "excerptHash": "sha256:2e2d5262b6436b14039aa77c1a1a92fda16cca105e84563e921a585fcb621a08",
      "urls": [
        "https://www.openstreetmap.org/node/1735589670",
        "https://www.openstreetmap.org/node/11099857318",
        "https://www.openstreetmap.org/way/1196116722",
        "https://www.openstreetmap.org/way/1196116729",
        "https://www.openstreetmap.org/way/505897789",
        "https://www.openstreetmap.org/way/916411048"
      ]
    },
    "terrain": {
      "licence": "US public domain",
      "url": "https://www.sciencebase.gov/catalog/item/640825e7d34e76f5f75e422f",
      "cropHash": "sha256:08eed16f585966e6aee77270adfad1395d53f14022ba40d04ce6756743a869b3"
    },
    "orthophoto": {
      "licence": "US public domain with attribution",
      "authority": "USDA FPAC-BC Geospatial Enterprise Operations",
      "url": "https://naipeuwest.blob.core.windows.net/naip/v002/wa/2023/wa_060cm_2023/47122/m_4712230_nw_10_060_20231007_20240209.tif",
      "date": "2023-10-07T16:00:00Z",
      "cropHash": "sha256:9c1a19a88a432d64d672cb9262870c703815d5c348e27448a306705fb1c92179"
    },
    "originalExteriors": [
      {
        "page": "https://commons.wikimedia.org/wiki/File:Museum_of_Pop_Culture_Seattle_Washington1.jpg",
        "credit": "Burley Packwood",
        "license": "CC BY-SA 4.0",
        "dateTaken": "2018-07-29",
        "hash": "sha256:9bc8090b24b3becb603035e6b7f2c9dc19e87b385c22b69766569a6721fe92da"
      },
      {
        "page": "https://commons.wikimedia.org/wiki/File:Experience_Music_Project_-_panoramio.jpg",
        "credit": "petemckelvey",
        "license": "CC BY 3.0",
        "dateTaken": "2007-07-08",
        "hash": "sha256:76df569974cb3ff01ac7e5adafe3e30d1ecef0f8d402b5c3808eac705233cb9c"
      },
      {
        "page": "https://commons.wikimedia.org/wiki/File:Monorail_tracks_enter_EMP-SFM_01.jpg",
        "credit": "Joe Mabel",
        "license": "CC BY-SA 3.0",
        "dateTaken": "2009-08-22",
        "hash": "sha256:c1378cc806deb65a88ea7ccb2e97344479f9e45349c07758ebff17f00a958114"
      },
      {
        "page": "https://commons.wikimedia.org/wiki/File:Exterieur_wall_of_the_Museum_of_Pop-Culture_(formerly_knows_as_EMP)_Seattle,_USA_03.jpg",
        "credit": "ABruszik",
        "license": "CC BY-SA 4.0",
        "dateTaken": "2023-02-12",
        "hash": "sha256:a11e8bdd2aa7da5772191fa139d60034e62ea81a8f4b9a8189d6b55372cbe49c"
      }
    ],
    "additionalExteriors": [
      {
        "url": "https://commons.wikimedia.org/wiki/File:Seattle_Center_-_monorail_track_entering_MoPop_from_west_01.jpg",
        "creator": "Joe Mabel",
        "taken": "2017-03-19",
        "licence": "CC BY-SA 4.0",
        "sha256": "sha256:6133e3cadb6c8c5d0b67838c0726f2938178e048cb89581e81c240e4a057f1d3",
        "commonsSha1": "acf951c8bb67438a147f65feb99f10bcf7cc3e64"
      },
      {
        "url": "https://commons.wikimedia.org/wiki/File:Aboard_Seattle_Center_Monorail,_entering_MoPOP_01.jpg",
        "creator": "Joe Mabel",
        "taken": "2017-08-18",
        "licence": "CC BY 4.0",
        "sha256": "sha256:bc11a290a97d88390888e370db4ce6c28af664ccda724e1abe744cdc6a52f850",
        "commonsSha1": "50a3087660d792d7f12fc72211f5b2468360c40c"
      }
    ]
  },
  "geometryValidation": {
    "targetedGeometry": "passed",
    "khronos": "passed",
    "mediumFiBudget": "passed",
    "levels": [
      {
        "name": "skyline",
        "file": "model.skyline.glb",
        "hash": "sha256:60f3a438073a57fb6b226409a85b47ad7b327545e182a9083c253ae4982279bf",
        "bytes": 93628,
        "gzipBytes": 23419,
        "triangles": 822,
        "cpuBytes": 92196,
        "gpuBytes": 92196,
        "errorMeters": 4.5,
        "drawCalls": 1
      },
      {
        "name": "district",
        "file": "model.district.glb",
        "hash": "sha256:874abfff7b67e95389d647b013c138b96946ac1a54340131d5dc5df96ac8896e",
        "bytes": 358660,
        "gzipBytes": 143638,
        "triangles": 3153,
        "cpuBytes": 353756,
        "gpuBytes": 353756,
        "errorMeters": 1.5,
        "drawCalls": 4
      },
      {
        "name": "street",
        "file": "model.street.glb",
        "hash": "sha256:d4dfb229af192e2a0bb4268d7dfdf746fe7a64ef923510c3b54fb3f924f0bdbd",
        "bytes": 1440360,
        "gzipBytes": 543818,
        "triangles": 11982,
        "cpuBytes": 1437840,
        "gpuBytes": 1437840,
        "errorMeters": 0,
        "drawCalls": 4
      },
      {
        "name": "closeup",
        "file": "model.closeup.glb",
        "hash": "sha256:d4dfb229af192e2a0bb4268d7dfdf746fe7a64ef923510c3b54fb3f924f0bdbd",
        "bytes": 1440360,
        "gzipBytes": 543818,
        "triangles": 11982,
        "cpuBytes": 1437840,
        "gpuBytes": 1437840,
        "errorMeters": 0,
        "drawCalls": 4
      }
    ]
  }
}
```
