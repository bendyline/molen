// Barren Island (Andaman Islands). Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "barren_island_andaman_islands",
  "title": "Barren Island (Andaman Islands)",
  "anchor": [
    93.858333333333,
    12.277777777778
  ],
  "heading": 0,
  "elevation": 0,
  "groundCutout": {
    "outline": [
      [
        -2612.12,
        -2435.36
      ],
      [
        2612.12,
        -2435.36
      ],
      [
        2612.12,
        2435.36
      ],
      [
        -2612.12,
        2435.36
      ]
    ],
    "basis": "Continuous relief replaces the inner terrain. Grade the outer overlap to the measured perimeter. The cutout leaves 1.8 percent of each half extent covered."
  },
  "waterCutout": {
    "outlines": [
      [
        [
          -2612.12,
          -2435.36
        ],
        [
          2612.12,
          -2435.36
        ],
        [
          2612.12,
          2435.36
        ],
        [
          -2612.12,
          2435.36
        ]
      ]
    ],
    "basis": "Use the authored water inside the relief where it meets the measured banks."
  },
  "description": "Barren Island’s exposed dark cone and incomplete caldera wall in the Andaman Sea.",
  "estimates": [
    "Sea-level voids inside the island are filled to an estimated 77 m base. Central vent and rock cover interpreted between DEM returns."
  ],
  "terrain": "Replace the 5320 × 4960 m core patch with absolute elevations and merge over the outer skirt. Blend the seaward edge into sea level.",
  "sources": [
    {
      "url": "https://qualla.com/barren-island-andaman-islands/",
      "license": "CC BY-SA 4.0",
      "facts": "Barren Island (Andaman Islands) location and landscape context. Barren Island’s exposed dark cone and incomplete caldera wall in the Andaman Sea.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/6231/3813.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5320 by 4960 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/6232/3813.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5320 by 4960 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/6231/3814.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5320 by 4960 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/6232/3814.png",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 73 by 73 lattice over 5320 by 4960 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces = {
  "rock": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.96,
    "metallic": 0
  },
  "water": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.32,
    "metallic": 0
  }
};

const width = 5320, depth = 4960;
const samples = [
  '0 0 0 0 0 0 0 0 0 1 4 6 2 1 3 4 -4 -3 -3 -2 -5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 -4 5 10 12 13 7 4 -3 0 -1 0 0 0 0 0 0 0 -3 2 2 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 8 1 5 10 1 -1 0 0 0 0 0 0 0 -10 -6 7 -1 -8 2 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-9 4 0 0 0 0 0 0 0 0 0 0 4 -3 2 0 0 0 0 0 0 0 0 -1 -3 2 1 3 3 7 2 0 0 0 1 1 1 1 1 1 0 0 1 0 0 -1 -2 -1 -1 0 0 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-2 1 0 0 0 0 0 0 0 0 0 0 0 -2 -1 0 0 0 0 0 0 0 0 7 -4 2 5 0 -1 -1 -4 0 0 1 1 1 1 1 1 0 0 0 0 0 -1 -2 -3 -3 -2 -1 0 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '6 8 5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 6 2 0 -2 -1 1 0 0 0 0 0 0 0 0 -1 -1 -1 -1 -1 -1 0 -1 -1 -2 -2 -2 -2 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '6 7 -1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2 1 2 5 -2 0 0 0 0 0 0 0 0 -1 -2 -2 -3 -2 -2 -1 0 0 0 1 2 4 4 4 3 1 0 -1 -1 -1 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '5 -6 3 2 -3 -1 0 0 0 0 0 0 0 0 0 0 0 0 1 1 6 -6 -4 0 -1 0 0 0 0 0 0 0 0 0 -1 -2 -3 -4 -3 0 3 2 1 5 8 13 17 0 0 -1 6 2 -1 -3 -2 -1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '3 -2 -3 8 4 -1 0 0 0 0 0 0 0 0 0 0 0 -4 -12 3 -3 -2 -4 3 0 0 0 0 0 0 0 0 0 0 0 -2 -3 -3 -1 4 9 1 8 1 4 4 11 14 17 19 12 5 0 -2 -2 0 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '6 0 1 7 2 2 -4 0 0 0 0 0 0 0 0 0 0 -11 -4 -8 -6 -4 -6 8 0 0 0 0 0 0 0 0 0 0 2 1 0 1 5 1 3 26 48 33 35 46 61 72 81 52 10 11 5 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 1 0 -7 0 0 0 0 0 0 0 0 0 -3 4 3 1 5 -3 0 0 0 0 0 0 0 0 0 0 0 0 8 10 4 -3 4 36 91 93 83 81 89 86 109 106 68 3 4 -1 10 5 1 -1 -1 0 1 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 -5 2 0 0 0 0 0 0 0 0 0 0 0 0 5 17 6 9 -1 14 38 98 111 112 123 117 113 132 125 79 8 13 19 1 11 3 -2 -3 -1 1 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 0 2 0 0 0 0 0 0 0 0 7 1 -1 0 0 0 0 0 0 0 0 0 0 0 0 7 29 52 51 61 74 89 117 139 159 170 164 162 166 131 71 53 90 79 29 1 7 -3 -5 -2 0 1 1 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 1 4 -3 0 0 0 0 0 0 0 0 21 -8 -11 0 0 0 0 0 0 0 0 0 0 5 14 62 81 92 112 116 110 97 132 165 179 186 189 189 172 126 83 115 126 115 57 6 1 -1 -6 -5 -2 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 1 -3 1 -2 0 0 0 0 0 0 0 0 -17 -13 0 0 0 0 0 0 0 0 0 11 22 68 79 105 112 135 135 120 115 120 143 171 181 197 195 166 134 122 139 147 124 70 18 0 0 -4 -5 -4 -2 0 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 2 5 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 12 38 72 99 120 134 146 162 162 149 138 138 145 150 156 174 197 196 175 165 169 164 125 88 87 34 1 0 -1 -3 -2 -1 0 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 3 -1 11 6 -1 0 0 0 0 0 0 0 0 0 0 0 0 0 8 16 18 31 59 80 125 148 143 160 181 179 192 183 188 173 164 165 182 187 199 205 203 204 168 150 133 113 72 34 0 0 3 0 0 1 1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 4 4 10 11 -7 0 0 0 0 0 0 0 0 0 1 0 0 3 16 33 43 42 76 103 137 159 150 172 190 182 176 199 193 186 181 181 155 171 191 206 213 201 158 158 143 125 107 67 6 2 10 3 1 1 1 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 0 0 0 0 0 -1 6 7 22 -1 0 0 0 0 0 0 0 0 0 -7 1 0 0 25 78 82 66 78 123 155 164 175 188 199 194 173 159 154 156 158 180 179 186 193 196 215 231 215 198 201 171 136 97 72 38 5 9 3 1 0 0 0 0 0 0 0 0 0 0',
  '0 0 0 0 -2 0 0 0 0 -2 -6 0 -1 0 0 0 0 0 0 0 0 0 0 0 1 0 0 24 86 106 96 80 71 115 184 193 198 156 150 136 144 136 132 -31 4 -15 -2 136 173 206 228 233 240 232 200 166 149 115 90 40 7 6 1 -1 -1 0 1 1 0 0 0 0 0',
  '0 0 0 1 -2 0 0 0 0 0 0 0 0 0 0 0 2 -3 0 0 0 0 1 2 3 8 0 10 50 83 77 60 -3 -18 167 182 148 148 146 125 126 126 140 -5 0 0 1 -33 148 192 230 248 257 253 229 200 167 141 93 56 5 -2 1 -2 -2 0 2 1 0 0 0 0 0',
  '0 0 0 2 -5 0 0 0 0 0 0 0 0 0 0 -1 2 1 -6 0 0 0 2 3 6 11 14 0 -3 -5 -6 0 0 -1 6 171 140 125 115 121 140 172 193 -6 0 0 0 11 114 167 243 250 264 250 248 214 166 121 88 38 3 0 -1 -4 -3 0 2 2 0 0 0 0 0',
  '0 0 0 3 -1 0 0 0 0 0 0 0 0 0 0 1 11 -10 -1 0 0 1 3 5 7 15 24 3 -2 -1 -1 -1 -1 1 5 121 103 108 128 155 179 177 138 -22 0 0 0 0 8 137 225 248 257 269 229 227 189 140 101 65 15 1 -2 -5 -4 -1 2 2 0 0 0 0 0',
  '1 0 -11 1 0 0 0 0 0 0 0 1 0 0 -1 3 -1 0 0 0 0 1 6 10 8 17 22 28 38 48 56 64 77 50 110 103 113 120 134 196 200 193 155 124 1 0 -2 1 1 21 212 20 214 313 253 250 210 179 128 85 21 0 -3 -6 -4 -1 2 2 0 0 0 0 0',
  '-6 0 6 5 -1 0 0 0 0 0 0 -9 0 0 8 0 1 0 0 0 0 3 10 12 9 19 20 25 38 47 57 60 74 77 91 106 112 130 -3 89 201 200 166 -26 0 7 53 38 -1 -7 148 175 234 316 287 252 218 184 136 91 22 9 -3 -6 -4 -1 2 2 0 0 0 0 0',
  '0 0 -1 3 -1 0 0 0 0 -1 -1 3 3 -1 0 2 0 0 0 0 0 2 8 9 18 21 24 26 33 47 57 62 76 84 93 99 110 1 0 29 193 201 176 161 18 33 110 135 -21 10 165 223 249 289 296 241 217 176 121 78 4 0 -3 -6 -4 0 2 2 0 0 0 0 0',
  '0 0 0 0 0 0 -3 11 6 4 2 -4 -2 5 -1 0 0 0 0 0 0 0 0 9 14 16 26 27 28 47 57 68 73 78 84 88 104 2 0 -24 175 193 186 187 21 19 164 129 113 195 201 205 227 287 297 272 229 171 114 67 3 0 -2 -7 -5 -1 2 1 0 0 0 0 0',
  '0 0 0 0 1 0 7 8 5 0 4 3 -3 -1 0 0 0 0 0 0 0 0 0 6 9 19 28 29 34 50 57 65 73 75 83 96 -6 0 0 3 37 183 191 185 158 172 177 164 140 108 186 178 208 255 302 277 245 172 124 73 8 1 -1 -7 -5 -2 1 1 0 0 0 0 0',
  '0 0 0 0 3 3 5 3 5 -1 -1 10 4 0 0 0 0 0 0 0 0 0 0 17 17 34 51 69 47 56 58 63 68 72 76 91 1 0 0 0 -1 168 192 209 217 217 211 194 167 165 155 163 204 255 303 279 258 209 165 93 30 7 0 0 -4 -2 1 1 0 0 0 0 0',
  '0 0 0 1 0 -4 -9 3 5 -2 -3 2 0 0 0 0 0 0 0 0 0 0 0 19 35 50 58 85 77 80 65 63 68 71 69 76 1 0 0 0 0 0 185 211 225 225 216 198 185 126 129 156 217 281 304 297 270 228 180 109 73 56 6 -3 2 -1 1 1 0 0 0 0 0',
  '0 0 0 4 2 -6 -6 4 5 7 0 6 0 0 0 0 0 0 0 0 0 0 0 18 47 59 69 91 110 121 93 70 69 73 69 82 -3 0 0 0 0 -19 177 201 214 211 191 187 121 111 135 164 235 300 309 285 265 234 183 104 73 53 6 3 -1 0 1 1 0 0 0 0 0',
  '0 0 0 6 1 -3 -5 6 -2 11 13 6 0 0 0 0 0 0 0 0 0 0 0 -1 36 76 86 119 130 139 132 85 71 72 76 75 74 -1 0 0 0 -28 163 193 186 178 169 115 108 120 145 202 270 312 296 273 240 193 150 111 78 59 46 14 8 0 1 0 0 0 0 0 0',
  '0 0 0 1 5 3 -3 2 -1 6 4 4 -1 0 0 0 0 0 0 0 0 0 0 0 10 77 111 128 136 157 152 103 82 71 72 76 76 -1 1 0 1 -25 155 144 129 102 97 102 115 142 165 243 287 302 293 263 214 166 145 116 90 80 55 43 30 0 0 -1 0 0 0 0 0',
  '0 0 0 5 3 0 0 0 0 0 0 7 1 0 0 0 0 0 0 0 0 0 0 4 13 80 120 151 152 162 165 109 88 80 75 71 76 75 3 1 4 -9 121 122 103 92 95 106 128 163 188 244 305 308 280 257 203 161 128 106 86 78 65 53 24 0 -1 -1 0 1 0 0 0',
  '0 0 -1 3 -5 0 0 0 0 0 -1 2 -4 0 0 0 0 0 0 0 0 0 1 15 63 117 147 198 147 192 160 117 108 114 102 84 78 83 82 93 83 87 96 94 89 95 107 123 153 184 230 280 312 299 275 252 206 160 115 99 85 87 72 53 4 3 -2 -1 1 1 0 0 0',
  '0 0 3 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 17 47 90 153 191 108 153 170 166 127 143 158 136 114 93 94 97 91 91 87 92 98 108 115 127 154 186 229 277 313 325 293 276 236 190 143 124 87 70 75 66 16 4 1 -3 -1 1 1 0 0 0',
  '0 -3 10 2 -2 0 0 0 0 0 0 1 7 0 0 0 0 0 0 0 5 18 51 85 144 26 58 104 142 156 188 155 177 196 164 150 119 109 109 111 105 104 113 119 135 157 176 199 241 274 320 318 303 278 262 216 160 125 111 69 55 59 55 -1 1 -2 -3 -1 1 1 0 0 0',
  '0 9 6 8 3 -5 0 0 0 0 0 -8 0 7 0 0 0 0 0 2 11 42 82 115 148 32 56 91 121 133 191 199 192 187 198 182 143 128 122 128 121 117 136 148 176 195 216 245 273 296 340 317 297 273 252 206 178 185 141 90 50 47 21 1 3 -2 -2 -1 1 1 0 0 0',
  '0 -1 -3 5 4 -6 1 0 -1 0 5 1 -6 7 6 0 0 0 0 9 27 92 135 152 175 193 50 69 87 97 110 134 170 214 245 245 188 170 158 157 155 159 176 205 227 250 268 289 305 314 333 319 309 275 256 242 246 210 179 126 81 43 3 1 1 -1 -1 0 0 0 0 0 0',
  '-5 -7 5 9 -2 -1 -8 -4 3 0 3 5 2 9 8 0 0 0 0 0 60 113 133 141 169 185 49 56 64 74 93 128 176 231 270 278 261 233 210 205 212 222 236 255 276 296 309 321 327 325 309 296 292 270 277 289 269 237 200 169 113 58 0 1 -1 -1 0 1 0 0 0 0 0',
  '1 0 1 2 -4 0 -2 0 2 -3 1 12 1 2 2 0 0 0 0 5 57 101 125 150 181 193 53 55 60 69 90 128 178 234 276 290 281 261 244 241 247 258 272 290 307 322 330 335 335 330 300 295 280 275 292 282 260 237 204 176 121 77 21 1 -1 -1 0 1 0 0 0 0 0',
  '3 0 0 0 -8 8 7 3 -5 -7 -8 3 4 4 1 1 0 0 8 24 64 113 152 167 185 190 197 65 68 78 99 134 179 229 270 292 296 290 283 283 289 298 310 323 334 340 340 337 332 326 296 277 296 311 294 267 234 217 190 159 114 74 34 1 0 -1 0 0 0 0 0 0 0',
  '1 0 0 0 7 0 -1 4 -1 -3 0 1 5 0 -2 0 0 2 -2 73 104 122 138 148 173 185 176 81 87 98 116 144 179 218 254 281 298 307 311 314 318 324 332 339 342 339 333 323 315 309 302 307 322 314 288 259 227 202 162 128 94 56 20 0 1 -1 -1 0 0 0 0 0 0',
  '0 0 0 -1 10 1 0 -7 2 0 0 -1 -9 0 0 0 0 0 -1 66 96 105 116 134 145 144 162 190 101 112 128 150 177 208 239 269 293 312 323 327 329 333 337 340 338 329 321 307 295 287 307 308 315 296 281 240 217 184 153 120 82 54 12 0 1 -1 -1 0 0 0 0 0 0',
  '-4 2 -4 6 9 0 1 5 -1 0 0 0 0 0 0 0 0 0 0 8 53 71 102 116 124 114 146 168 199 123 138 155 175 197 223 252 282 307 324 330 331 331 330 327 321 311 300 283 264 249 283 286 278 268 263 245 201 176 139 116 89 55 8 9 1 -1 -1 0 0 0 0 0 0',
  '-1 3 9 7 4 -2 -2 0 0 0 0 0 0 0 0 0 0 0 0 5 36 80 102 103 78 96 130 136 144 182 186 158 173 190 211 239 268 295 313 321 321 319 315 309 301 290 278 258 233 210 237 251 253 242 224 215 199 168 141 93 61 57 4 7 0 -1 0 0 0 0 0 0 0',
  '-5 8 -1 7 2 5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 16 81 76 68 85 103 123 139 147 159 173 173 187 206 231 258 283 301 308 309 307 303 297 288 276 263 240 213 186 213 225 232 220 207 213 193 163 130 102 74 53 11 5 0 -1 0 1 0 0 0 0 0',
  '3 5 6 4 4 5 0 0 0 0 0 0 0 -1 -3 0 2 3 0 0 0 1 -4 33 37 58 57 92 120 121 136 165 178 187 203 224 247 267 282 289 292 292 291 287 277 262 246 221 192 165 200 191 181 206 187 173 167 152 129 99 60 21 2 1 -1 0 1 1 0 0 0 0 0',
  '2 1 4 3 -2 -6 0 0 0 0 0 0 4 12 4 1 2 -1 2 0 0 0 0 10 20 23 39 56 82 94 116 147 158 189 205 222 239 254 266 272 277 282 286 199 274 254 235 208 198 148 154 153 145 165 147 142 149 128 99 69 18 3 4 -2 -2 0 1 1 0 0 0 0 0',
  '2 1 -2 0 -1 8 0 0 0 0 0 0 10 20 -6 -3 -5 -6 7 1 0 0 0 -1 8 21 27 48 75 90 99 136 163 189 206 221 234 246 256 264 271 279 171 176 158 163 180 193 171 122 121 139 129 141 125 125 120 100 80 37 7 0 1 -3 -2 0 1 1 0 0 0 0 0',
  '9 5 0 -1 -2 6 0 0 0 0 0 0 -6 4 7 -1 -4 -2 4 0 0 0 0 0 0 8 15 50 64 69 86 137 177 183 180 196 225 236 248 181 177 164 151 147 119 121 145 158 129 87 84 98 88 93 86 81 93 59 37 7 0 5 -2 -3 -2 0 1 1 0 0 0 0 0',
  '7 5 3 -7 -4 8 0 0 -2 0 -6 -2 -7 1 0 0 1 0 0 0 0 0 1 18 3 2 23 35 44 48 85 130 163 161 166 177 185 180 166 149 149 154 121 101 91 80 111 140 93 48 30 -9 -6 -3 0 2 -4 19 4 11 6 2 -1 -2 -1 0 0 0 0 0 0 0 0',
  '10 -1 2 -5 -6 -11 7 0 8 -4 -8 4 5 0 0 0 0 0 0 0 0 0 19 9 -2 2 23 19 33 53 82 105 124 128 143 146 141 137 142 124 123 144 100 79 65 44 60 62 29 2 0 0 0 0 0 0 0 9 5 2 0 0 0 0 -1 0 0 0 0 0 0 0 0',
  '1 0 -2 5 -10 -14 6 6 2 -6 -9 1 1 0 0 0 0 0 1 -3 -1 17 11 5 0 7 29 8 -2 -1 46 86 115 109 122 109 108 106 126 112 113 111 59 51 34 3 12 -4 -1 0 0 0 0 0 0 0 0 4 1 -1 -2 0 1 0 0 0 0 0 0 0 0 0 0',
  '-2 0 -9 -5 -4 7 -1 0 -6 5 0 0 0 0 0 0 0 4 3 -3 0 8 4 3 6 19 41 1 0 0 11 71 84 98 87 27 59 70 94 90 83 88 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2 -2 0 1 1 0 0 0 0 0 0 0 0 0',
  '-1 1 -6 -4 2 4 0 0 2 10 2 0 0 0 0 0 5 7 0 6 3 0 1 5 16 34 4 0 -1 0 0 -9 51 31 10 2 9 32 41 1 -6 25 151 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 3 0 -1 0 0 0 0 0 0 0 0 0 0 0 0',
  '2 8 -3 -3 0 3 0 0 0 -1 0 0 0 0 1 3 2 2 -6 3 -1 -2 1 9 25 -1 2 3 4 0 0 0 11 -1 1 0 1 -2 5 1 66 80 118 1 0 0 0 0 0 0 0 0 0 0 0 0 0 4 4 1 0 0 0 0 0 0 0 0 0 0 0 0 0',
  '-7 12 8 -4 0 0 0 0 0 0 0 0 0 0 -1 0 6 0 2 0 -2 -2 5 15 34 2 0 1 -2 0 0 0 0 0 0 0 0 125 90 48 26 43 86 3 5 -1 0 0 0 0 0 0 0 0 0 0 -2 8 6 3 1 0 0 0 0 0 0 0 0 0 0 0 0',
  '6 1 0 -1 -3 1 0 0 0 0 0 0 0 0 -3 0 9 1 1 0 -1 2 11 23 0 3 0 2 -2 0 1 0 0 0 0 0 4 94 58 21 4 23 66 3 3 7 1 0 0 0 0 0 0 0 0 0 -1 7 4 4 2 1 0 0 0 0 0 0 0 0 0 0 0',
  '5 -3 -3 -3 -4 5 0 0 0 0 0 0 0 0 0 -1 5 0 0 0 1 6 16 0 1 7 2 5 -5 -1 1 0 0 0 0 0 5 77 41 9 -3 16 56 -1 -4 7 3 0 0 0 0 1 1 3 1 0 0 -1 8 5 3 1 0 0 0 0 0 0 0 0 0 0 0',
  '-1 3 7 1 4 3 0 0 0 0 0 0 0 0 -3 4 0 -1 -1 0 4 12 9 14 3 6 4 5 5 0 -1 2 1 -1 0 -1 6 63 30 4 -5 12 47 4 2 4 2 0 4 1 5 8 5 2 1 -2 0 2 10 6 3 1 0 0 0 0 0 0 0 0 0 0 0',
  '-2 -3 2 4 5 2 5 -8 1 0 0 0 0 0 -6 0 0 -1 -1 2 8 1 6 7 -2 -1 2 7 8 1 -4 8 6 -1 0 0 0 60 30 5 -4 9 37 71 0 0 8 4 4 4 15 10 4 2 -1 1 14 1 3 -4 4 1 0 0 0 0 0 0 0 0 0 0 0',
  '3 4 -1 5 1 1 10 -9 -1 0 0 0 2 1 0 0 0 -1 -1 3 10 2 1 4 1 1 4 12 4 -1 4 6 4 2 0 0 0 6 34 9 -2 6 30 61 5 5 6 -1 3 1 10 2 0 3 0 5 10 0 0 -4 4 2 0 0 0 0 0 0 0 0 0 0 0',
  '4 4 2 6 -1 1 -4 -8 9 0 1 3 9 0 0 0 0 -1 0 5 -1 0 0 0 8 7 8 6 0 -3 -1 -2 0 2 0 0 0 0 39 14 0 4 22 48 1 5 6 2 0 1 5 3 1 0 1 2 6 -2 5 3 4 2 0 0 0 0 0 0 0 0 0 0 0',
  '2 5 -1 -9 0 -3 9 7 4 -2 -2 -2 0 0 0 0 0 0 2 3 -1 -5 -5 0 0 7 2 7 4 1 1 -1 4 5 0 0 0 0 40 17 3 3 16 37 -1 6 1 4 2 3 4 2 6 2 5 1 5 8 1 -3 4 2 0 0 0 0 0 0 0 0 0 0 0',
  '4 8 7 4 -2 -13 4 1 5 10 13 0 0 0 0 0 0 2 4 -4 1 -4 -11 -8 -7 1 0 3 2 0 4 2 7 -1 0 0 0 0 39 18 4 2 11 29 5 1 2 2 3 5 6 3 -2 0 4 2 3 7 4 -1 -2 2 0 0 0 0 0 0 0 0 0 0 0',
  '3 3 3 -1 -3 3 7 4 9 10 0 0 0 0 0 0 0 2 -2 -5 5 1 -3 -3 -2 4 0 1 -1 5 -3 -1 3 0 0 0 0 0 36 17 3 0 7 23 4 2 5 0 1 9 5 3 -1 0 -3 1 8 11 11 3 -1 2 0 0 0 0 0 0 0 0 0 0 0',
  '2 -6 1 0 2 1 6 3 9 0 0 0 0 0 0 0 0 6 1 0 9 5 3 6 -3 4 4 8 3 -2 -1 -1 1 0 0 0 0 0 33 16 2 -2 3 16 4 4 7 3 2 3 4 1 0 0 0 3 3 12 7 -5 -4 2 0 0 0 0 0 0 0 0 0 0 0',
  '6 4 2 -2 2 8 5 1 0 0 0 0 0 0 0 0 0 6 0 4 7 -4 2 12 18 2 -7 -6 -2 -2 -9 -1 3 0 5 -6 -1 0 30 15 2 -2 1 10 24 4 1 4 -4 2 6 3 2 8 3 -4 -2 0 9 2 4 2 1 0 0 0 0 0 0 0 0 0 0',
  '2 2 4 6 -3 0 -4 -1 0 0 0 0 0 0 0 0 9 2 -6 6 6 -11 1 8 4 -1 1 -8 -7 -7 -8 -3 1 4 4 -5 9 5 28 14 3 -3 -1 7 18 3 -5 5 -2 1 6 1 9 9 -4 0 2 2 6 1 0 5 1 0 0 0 0 0 0 0 0 0 0',
  '-2 -2 -7 15 1 -6 -7 0 0 0 0 0 0 0 0 4 5 3 3 5 -2 0 7 2 1 6 4 -2 0 -6 0 -3 -2 -7 3 -3 0 6 24 12 2 -2 -2 4 13 1 0 0 0 2 0 1 -3 -5 -2 -1 -1 4 2 -2 -3 1 1 1 0 0 0 0 0 0 0 0 0',
  '3 4 6 9 8 -3 0 0 0 0 0 0 0 0 0 2 1 8 5 9 1 3 0 0 2 4 2 8 5 4 -3 6 -3 -2 -2 -3 -5 -7 19 10 2 -2 -2 2 8 0 0 0 0 1 -5 -3 2 3 3 4 0 9 4 0 -2 5 1 0 0 0 0 0 0 0 0 0 0',
  '4 8 8 3 15 0 0 0 0 0 0 0 0 0 3 9 8 8 3 2 7 4 1 3 -1 0 -3 5 9 4 -2 6 4 1 2 -3 -6 0 -1 8 1 -2 -2 1 5 0 0 -1 -8 -11 -9 3 1 2 5 5 1 1 3 -3 4 5 1 0 0 0 0 0 0 0 0 0 0',
].map(row => row.split(' ').map(Number));

const clamp = x => Math.min(1, Math.max(0, x));
function height(x,z) {
  const n = samples.length-1;
  const u = clamp(.5+x/width)*n, v = clamp(.5+z/depth)*n;
  const i = Math.min(n-1,Math.floor(u)), j = Math.min(n-1,Math.floor(v));
  const lerp = row => row[i] + (row[i+1]-row[i])*(u-i);
  return lerp(samples[j])*(1-v+j) + lerp(samples[j+1])*(v-j);
}

// Blend continuous colours in world space. Two rotated, differently sized
// value-noise lattices soften the effects of height and local exposure.
function grain(x,z) {
  const hash=(a,b)=>{
    let h=Math.imul(a,0x9e3779b1)^Math.imul(b,0x85ebca77);
    h=Math.imul(h^(h>>>16),0x7feb352d);
    h=Math.imul(h^(h>>>15),0x846ca68b);
    return ((h^(h>>>16))>>>0)/2147483648-1;
  };
  const i=Math.floor(x), j=Math.floor(z);
  const smooth=t=>t*t*(3-2*t);
  const u=smooth(x-i), v=smooth(z-j);
  const row=k=>hash(i,k)*(1-u)+hash(i+1,k)*u;
  return row(j)*(1-v)+row(j+1)*v;
}
function cover(x,z,scale) {
  const u=x/scale,v=z/scale;
  return .7*grain(.84*u+.54*v+31,.84*v-.54*u-9)
    +.3*grain(1.65*u-2.07*v-14,2.07*u+1.65*v+23);
}
function mix(a,b,t) {
  const from=typeof a==='string'?rgb(a):a, to=typeof b==='string'?rgb(b):b;
  return from.map((v,i)=>v+(to[i]-v)*clamp(t));
}

// The cap and skirt meet the same boundary vertices as the relief.
function relief(out,d,base,ground,surface) {
  const n = [18,36,72,144][d];
  // Interpolate coarse surface classes in local east/south metres.
  // EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH
  // (Contains modified Copernicus Sentinel data 2016), CC BY 4.0.
  const coverMap='.............................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................d.................................................g.........................................dg...................................d.d..dg..................................dddd..gg.................................ddddd.dgg.................................ddddd..ggg..............................d.d.....gggg...........................ddddd.....ggggg...........................ggdd......ggggg.........................dggdgg....ggggggg........................dgg.gggggggggggggg.........................ggdgggggggggggggg.........................dddd.gggggggggggd...........................d.ddgggggggggd..............................gggggggd..................................dd.dg....................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/7235)*size-.5,v=clamp(.5+z/7235)*size-.5;
    const i=Math.floor(u),j=Math.floor(v);
    const at=(a,b)=>{
      if(a<0||b<0||a>=size||b>=size)return tone;
      const c=coverMap[b*size+a];
      return c==='g'?rgb('375831'):c==='r'?rgb('ad5535'):c==='s'?rgb('c4a371'):c==='d'?rgb('595344'):tone;
    };
    return mix(mix(at(i,j),at(i+1,j),u-i),mix(at(i,j+1),at(i+1,j+1),u-i),v-j);
  };
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('3d5c36','675650',clamp((slope-.18)*1.7));
    const weight=/water|river|lake|foam|sea|surf|building|beacon/i.test(slot)?0:0.235*clamp((.84-Math.max(...baseColor))/.36);
    tri(out,slot,a,b,c,mix(baseColor,mix(tone,sampleTone(x,z,tone),.66),weight*1.43));
  };
  const rows = Array.from({length:n+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
    const x=width*(i/n-.5), z=depth*(j/n-.5);
    return [x,ground(x,z,height(x,z))-site.elevation,z];
  }));
  // Compare both possible diagonals with a fresh center sample of the source
  // elevation field. Add a center vertex only where neither diagonal resolves the shape.
  // Boundary samples are unchanged, so the terrain skirt shares all of its edge vertices.
  const cells=[], limit=[68,488,2384,10400][d];
  const tolerance=Math.max(.015,Math.min(width,depth)/n*.009);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=rows[j][i],b=rows[j+1][i],c=rows[j+1][i+1],e=rows[j][i+1];
    const x=(a[0]+c[0])*.5,z=(a[2]+c[2])*.5;
    const y=ground(x,z,height(x,z))-site.elevation;
    const ac=Math.abs(y-(a[1]+c[1])*.5), be=Math.abs(y-(b[1]+e[1])*.5);
    cells.push({a,b,c,e,x,y,z,ac,be,error:Math.min(ac,be)});
  }
  cells.sort((a,b)=>b.error-a.error);
  for(const [j,{a,b,c,e,x,y,z,ac,be,error}] of cells.entries()){
    if(j<limit && error>tolerance){
      const m=[x,y,z];face(a,b,m);face(b,c,m);face(c,e,m);face(e,a,m);
    }else if(ac<be){face(a,b,c);face(c,e,a);}
    else{face(a,b,e);face(b,c,e);}
  }
  const floor=base-site.elevation, center=[width*.0173,floor,depth*.0237], bed=Object.keys(surfaces)[0];
  const edge=(a,b)=>{
    const u=[a[0],floor,a[2]],v=[b[0],floor,b[2]],col=rgb(bedColor);
    tri(out,bed,a,b,v,col);tri(out,bed,a,v,u,col);tri(out,bed,u,v,center,col);
  };
  for(let i=0;i<n;i++){
    edge(rows[0][i],rows[0][i+1]);edge(rows[i][n],rows[i+1][n]);
    edge(rows[n][i+1],rows[n][i]);edge(rows[i+1][0],rows[i][0]);
  }
}

const fade=(x,z)=>clamp(Math.min(.5-Math.abs(x)/width,.5-Math.abs(z)/depth)*14);
const bell=(x,z,sx,sz)=>Math.exp(-Math.pow(x/sx,2)-Math.pow(z/sz,2));

const bedColor='393534';

function ground(x,z,h) {
  const f=fade(x,z);
  const furrows=cover(x+width*3.133,z,width*.034)+.42*cover(z,x,width*.011);
  let y=h+f*furrows*13.13;
  y=h<=12?0:Math.max(.36,h+furrows*Math.min(h*.078,11));
  const radial=Math.hypot(x-435,z+224);
  if(radial>1930)y=0;
  if(radial<1180)y=Math.max(y,77+27*furrows);
  const r=Math.hypot(x-560,z-385);
  if(r<561)y+=(340-((r<112)?.64:.38)*Math.abs(r-112)-y)*clamp((561-r)/243);
  return y;
}

export function build(out,d){
  relief(out,d,-11,ground,(x,y,z,slope)=>{
    const broad=cover(x,z,width*.101),fine=cover(z,x,width*.026);
    const band=.49+.42*broad+.35*fine+.21*((y-(-33))/375-.5);
    const index=clamp(.52+.32*broad+.25*fine+.36*cover(x,z,width*.055));
    const grass=mix('45342d','926b59',band);
    const cliff=mix('393534','867771',index);
    const bare=clamp((slope-0.31)*3.6+.29*fine+.22*broad);
    let col=mix(grass,cliff,bare);
    
    if(y<=.024)return ['water',mix('0f4655','459790',.23+.23*broad+.1*fine+.4*clamp((height(x+width*.04,z)+height(x-width*.04,z)+height(x,z+depth*.04)+height(x,z-depth*.04))/16))];
    if(y<2.5)col=mix(col,'d4c598',.62);
    if(Math.hypot(x-560,z-385)>813)col=mix(col,'46592c',clamp(.66+.31*broad));
    return ['rock',col];
  });
  
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
