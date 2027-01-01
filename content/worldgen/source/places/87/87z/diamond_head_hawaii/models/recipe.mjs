// Diamond Head. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "diamond_head_hawaii",
  "title": "Diamond Head",
  "anchor": [
    -157.805,
    21.262
  ],
  "heading": 0,
  "elevation": 89,
  "description": "Leʻahi’s volcanic bowl. A steep southwest fin rises above a broad low crater floor and a lower broken eastern rim.",
  "estimates": [
    "Anchor is on the crater floor, northeast of the story summit pin. DEM summit height is corrected towards 232 m.",
    "Tuff grooves, grass cover and ground colour are stylized. Built facilities and tunnels are outside the natural landform model."
  ],
  "terrain": "Replace the 1900 × 1650 m terrain patch about the 89 m floor. Merge perimeter into DEM grade and preserve the hollow.",
  "sources": [
    {
      "url": "https://qualla.com/diamond-head-hawaii/",
      "license": "CC BY-SA 4.0",
      "facts": "Hawaiian volcanic tuff cone with a distinct high southwest rim, 760 ft summit at the story location and an interior hiking ascent.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/1009/7200.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1900 by 1650 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/1010/7200.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1900 by 1650 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/1009/7201.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1900 by 1650 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/1010/7201.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 1900 by 1650 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces = {
  "tuff": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.96,
    "metallic": 0
  },
  "grass": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.96,
    "metallic": 0
  },
  "soil": {
    "slot": "trim",
    "graph": "stone_limestone_weathered",
    "roughness": 0.96,
    "metallic": 0
  }
};

const width = 1900, depth = 1650;
const samples = [
  '6 7 7 8 9 9 10 12 13 14 16 17 20 21 23 24 26 27 29 30 31 34 35 37 38 40 40 42 44 47 48 51 51 51 49 49 49 49 49 48 47 45 42 39 37 32 29 26 25 23 21 20 19 18 17',
  '6 7 8 8 9 10 11 12 13 15 17 19 22 23 26 27 29 31 33 34 35 38 41 43 44 43 44 46 49 50 51 53 55 56 54 52 50 47 46 44 42 40 38 37 33 29 25 24 24 21 20 19 18 18 17',
  '7 7 8 9 9 10 12 13 14 16 18 20 23 24 28 31 32 34 37 38 39 42 45 48 49 47 49 52 53 54 57 59 59 58 57 55 50 47 46 43 40 37 37 34 31 28 25 24 23 21 20 19 18 18 17',
  '7 8 9 9 10 11 12 13 16 18 20 23 25 27 31 33 36 37 39 42 43 47 50 52 55 53 56 59 59 60 64 64 62 62 63 58 52 49 47 45 41 37 35 33 30 27 26 24 23 21 20 19 19 18 17',
  '8 8 9 10 11 12 14 15 18 21 23 26 28 32 36 37 38 42 45 48 50 55 59 61 64 64 68 70 73 73 73 73 69 70 67 59 55 53 51 48 45 40 37 34 32 29 27 25 23 21 20 19 19 18 17',
  '8 9 10 10 11 12 14 17 20 22 24 28 32 36 41 42 43 46 53 56 60 66 72 72 75 79 83 84 85 88 87 86 76 77 74 62 59 55 54 50 47 43 39 36 33 31 28 26 24 22 21 20 19 18 17',
  '8 10 11 12 12 13 15 19 21 24 26 31 35 46 49 50 54 56 66 72 71 84 96 93 95 100 106 112 111 113 106 102 98 91 84 67 64 60 56 51 47 44 40 37 35 33 30 28 25 23 22 20 19 18 17',
  '9 11 13 12 13 14 17 20 23 25 30 33 37 50 53 54 61 68 74 90 89 94 113 113 114 119 129 132 131 130 126 120 111 108 100 78 69 64 60 55 49 44 41 39 37 35 32 29 26 24 22 20 19 18 17',
  '10 12 14 16 17 18 20 23 25 30 34 38 41 51 58 63 71 74 90 101 113 118 133 135 125 121 119 125 125 120 127 126 133 131 117 98 84 68 66 63 54 47 44 41 39 36 33 30 28 25 22 20 19 18 17',
  '11 13 16 18 20 21 23 25 29 33 38 43 50 52 67 73 86 88 98 117 131 133 127 120 116 109 106 110 110 106 111 117 124 134 128 110 90 79 71 66 59 52 47 43 39 36 34 31 29 26 24 20 19 18 17',
  '12 14 17 20 22 23 26 29 32 37 41 48 52 66 74 85 93 108 109 131 131 123 116 110 106 99 94 92 93 95 93 103 104 120 132 119 98 91 83 71 64 57 48 45 40 36 34 32 29 26 24 21 20 18 17',
  '12 14 17 21 24 28 32 36 38 47 48 56 64 71 91 105 114 128 135 132 122 113 105 96 94 89 89 89 89 89 89 93 95 103 125 135 122 105 98 78 69 60 54 49 43 38 36 32 29 26 24 22 20 18 17',
  '13 14 18 21 25 31 34 40 43 50 60 66 74 85 92 119 136 137 133 125 116 107 101 89 89 89 89 89 89 89 89 89 91 97 123 134 140 115 102 87 74 63 57 51 45 40 37 33 30 26 23 21 20 18 18',
  '16 17 20 22 27 35 40 44 51 61 63 81 92 108 119 132 136 125 119 110 106 99 90 89 89 89 89 89 89 89 89 89 89 98 115 130 136 134 122 99 82 69 61 52 46 41 37 34 31 26 23 21 20 18 18',
  '18 19 21 23 28 37 45 50 64 67 76 80 109 122 135 136 118 109 108 99 96 89 89 89 89 89 89 89 89 89 89 89 89 95 103 115 132 137 133 114 89 76 64 56 47 41 37 34 31 26 24 22 21 18 17',
  '21 22 23 27 34 39 49 54 66 80 87 103 114 135 121 112 100 93 90 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 100 122 133 137 133 113 88 71 62 48 43 39 35 32 28 25 23 21 19 17',
  '22 24 27 32 40 52 54 61 61 83 102 116 138 133 117 99 92 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 93 106 126 132 138 120 98 78 60 50 45 40 37 34 31 27 24 21 19 18',
  '24 26 31 36 45 58 69 70 79 79 104 135 139 123 107 95 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 94 112 123 135 129 104 82 61 51 47 42 38 36 32 29 26 22 20 18',
  '24 29 35 37 45 50 65 86 100 115 118 150 133 113 99 95 96 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 96 108 131 133 111 96 78 63 50 45 41 37 33 29 26 24 21 18',
  '24 31 36 39 47 52 62 73 95 114 151 143 128 107 100 100 99 90 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 92 100 125 134 109 87 70 65 54 47 42 37 33 29 26 24 23 19',
  '29 38 42 48 53 69 65 80 104 124 169 153 123 109 108 103 94 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 98 120 132 114 87 74 66 56 47 41 36 33 29 27 24 23 21',
  '31 43 52 51 59 80 90 92 106 150 173 161 134 119 110 93 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 93 113 128 118 102 83 74 61 48 42 36 33 30 28 25 23 20',
  '35 44 56 65 71 80 93 113 128 170 168 153 139 122 107 90 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 98 121 125 118 92 70 56 47 41 37 34 31 29 26 24 22',
  '38 46 51 59 70 85 105 119 149 165 146 134 126 110 100 91 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 96 116 123 121 97 69 55 48 41 36 34 32 30 28 25 24',
  '37 46 52 60 67 81 101 126 165 152 134 124 111 103 99 92 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 93 111 124 118 87 66 56 50 43 36 33 31 29 28 26 24',
  '43 54 67 83 94 108 114 127 168 140 122 110 104 103 97 93 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 90 111 124 119 92 71 59 52 43 36 32 30 28 26 25 24',
  '42 50 69 91 105 120 136 148 158 142 127 108 109 113 100 93 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 90 110 124 111 87 69 58 51 43 36 32 29 26 24 24 22',
  '35 49 68 77 88 97 122 151 157 139 120 115 134 114 100 91 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 105 124 110 85 68 55 47 40 35 31 28 25 23 22 20',
  '36 38 54 68 87 114 133 155 162 137 121 126 137 113 99 92 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 90 111 123 106 80 67 56 45 39 34 31 27 24 23 21 20',
  '54 50 60 78 100 117 137 176 170 140 125 142 132 113 101 95 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 90 112 124 109 84 66 55 45 39 34 30 27 24 22 21 19',
  '69 67 80 83 98 124 150 193 170 146 138 160 144 128 108 96 90 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 94 114 120 110 85 66 53 45 38 34 29 25 23 22 20 19',
  '69 80 93 104 110 127 150 205 175 155 160 142 127 123 106 94 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 93 108 104 95 80 64 51 43 37 32 27 24 22 21 20 18',
  '81 92 100 126 137 153 170 209 201 179 167 144 113 105 98 94 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 94 107 96 74 66 58 48 39 34 27 24 22 21 20 18 16',
  '83 101 118 144 157 160 198 214 200 175 154 139 119 106 100 96 90 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 98 99 81 67 57 49 42 37 31 24 22 21 20 19 18 16',
  '88 112 126 124 127 146 197 219 196 180 176 142 124 111 104 98 93 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 93 100 90 67 57 53 45 38 33 27 22 21 19 18 17 16 17',
  '99 104 105 105 111 135 180 225 209 199 186 147 122 111 106 103 96 91 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 97 98 83 65 51 45 41 35 30 25 21 20 19 17 16 16 18',
  '80 77 73 85 102 121 155 202 210 204 191 158 135 123 114 106 97 94 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 96 99 85 68 56 45 39 32 30 27 24 21 19 17 15 15 17 18',
  '64 63 70 76 97 122 154 175 189 200 191 155 136 120 115 107 99 96 90 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 90 99 95 74 60 49 41 35 27 25 24 22 20 18 16 14 15 16 18',
  '46 47 50 72 93 120 151 148 153 172 173 170 148 128 119 109 100 96 90 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 89 91 100 83 82 67 48 47 33 27 24 22 21 19 16 14 13 12 12 15 17',
  '37 37 51 73 105 126 125 113 126 138 143 163 165 142 122 110 101 96 96 90 89 89 89 89 89 89 89 89 89 89 89 89 89 89 91 88 87 69 63 58 42 32 25 23 20 19 18 16 14 12 11 11 11 12 15',
  '32 40 52 70 101 114 103 93 105 114 117 141 146 146 131 119 105 101 104 103 98 90 89 89 89 89 89 89 89 89 89 89 91 97 88 82 68 61 48 50 37 25 20 18 16 16 15 14 12 10 9 10 10 11 13',
  '25 46 67 87 94 94 74 71 76 77 88 106 101 124 126 120 120 113 122 124 111 100 94 90 89 90 91 89 89 89 94 99 95 90 70 60 54 48 43 32 27 17 15 13 11 11 12 10 9 7 7 7 8 10 11',
  '36 54 72 73 71 76 63 56 59 66 70 87 80 104 110 107 123 126 136 131 120 105 99 101 94 95 97 97 98 99 99 90 73 71 60 47 43 38 35 24 20 15 13 11 8 9 9 8 7 6 5 5 5 7 11',
  '44 47 53 53 48 59 41 40 49 59 58 68 61 74 73 88 99 101 123 134 135 120 115 113 112 112 110 100 104 88 68 68 55 54 51 38 32 32 28 22 17 13 11 9 5 5 6 5 4 4 3 3 3 4 8',
  '37 35 39 39 39 51 40 36 47 52 52 59 59 59 60 73 71 79 98 106 116 123 117 109 94 107 87 80 81 73 56 51 49 39 41 33 29 25 24 18 13 12 10 7 3 3 4 3 3 2 2 1 1 1 5',
  '22 28 31 34 34 35 31 38 44 44 43 53 42 47 47 61 54 66 77 83 88 79 98 87 66 86 81 58 61 59 51 35 37 31 30 22 19 14 15 11 9 9 7 5 3 2 1 1 1 1 1 1 6 5 2',
  '11 22 23 34 29 26 29 34 40 40 36 47 38 40 40 51 48 61 63 76 67 66 88 75 58 75 68 51 53 49 47 34 30 24 23 13 10 10 11 9 6 5 3 2 1 1 0 23 22 22 22 22 22 21 0',
  '6 7 9 15 24 22 21 22 27 29 32 38 36 37 36 41 44 52 52 65 53 55 70 64 51 63 54 52 40 34 33 31 24 14 10 7 6 6 6 4 3 2 1 1 0 22 22 21 21 21 21 20 20 20 20',
  '3 4 6 6 15 17 11 10 12 15 27 29 29 33 34 34 35 37 43 48 48 45 54 51 46 52 39 32 32 28 26 18 8 6 3 3 2 2 1 1 1 21 21 20 20 20 20 20 19 19 19 19 19 18 18',
  '1 1 3 3 6 7 5 2 3 7 11 20 27 33 29 30 33 34 35 36 42 33 39 42 38 36 29 23 20 9 5 3 2 1 1 1 1 20 20 20 20 19 19 19 19 19 18 18 18 18 18 17 17 17 17',
  '27 27 26 26 26 26 25 25 25 0 1 5 12 23 17 20 30 31 29 31 33 30 28 31 32 24 15 6 1 0 20 20 19 19 19 19 19 18 18 18 18 18 17 17 17 17 17 16 16 16 16 16 15 15 15',
  '26 26 26 25 25 25 24 24 24 23 23 0 1 8 10 8 16 23 23 27 28 25 17 25 18 13 5 1 19 19 18 18 18 18 18 17 17 17 17 17 17 16 16 16 16 15 15 15 15 15 15 14 14 14 14',
  '25 25 24 24 23 23 23 22 22 22 22 21 21 21 0 0 2 2 6 7 11 7 4 3 2 1 0 17 17 17 17 17 16 16 16 16 16 15 15 15 15 15 14 14 14 14 14 13 13 13 13 13 13 12 12',
  '24 23 23 23 22 22 22 21 21 21 20 20 20 20 19 19 19 19 0 1 1 1 0 0 17 16 16 16 16 16 15 15 15 15 15 14 14 14 14 14 13 13 13 13 13 12 12 12 12 12 12 11 11 11 11',
  '23 22 22 21 21 21 20 20 20 20 19 19 19 18 18 18 18 17 17 17 16 16 16 16 15 15 15 15 15 14 14 14 14 14 13 13 13 13 13 12 12 12 12 12 11 11 11 11 11 10 10 10 10 10 10',
].map(row => row.split(' ').map(Number));

const clamp = x => Math.min(1, Math.max(0, x));
function height(x,z) {
  const n = samples.length-1;
  const u = clamp(.5+x/width)*n, v = clamp(.5+z/depth)*n;
  const i = Math.min(n-1,Math.floor(u)), j = Math.min(n-1,Math.floor(v));
  const lerp = row => row[i] + (row[i+1]-row[i])*(u-i);
  return lerp(samples[j])*(1-v+j) + lerp(samples[j+1])*(v-j);
}

// The cap and skirt meet the same boundary vertices as the relief.
function relief(out,d,base,ground,surface) {
  const n = [18,36,72,144][d];
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('86775a','796451',clamp((slope-.18)*1.7));
    const weight=/water|river|lake|foam|sea|surf|building|beacon/i.test(slot)?0:0.235*clamp((.84-Math.max(...baseColor))/.36);
    tri(out,slot,a,b,c,mix(baseColor,tone,weight));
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
  const floor=base-site.elevation, center=[0,floor,0], bed=Object.keys(surfaces)[0];
  const edge=(a,b)=>{
    const u=[a[0],floor,a[2]],v=[b[0],floor,b[2]],col=rgb(bedColor);
    tri(out,bed,a,b,v,col);tri(out,bed,a,v,u,col);tri(out,bed,u,v,center,col);
  };
  for(let i=0;i<n;i++){
    edge(rows[0][i],rows[0][i+1]);edge(rows[i][n],rows[i+1][n]);
    edge(rows[n][i+1],rows[n][i]);edge(rows[i+1][0],rows[i][0]);
  }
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

const bedColor='866749';
export function build(out,d) {
  relief(out,d,-8,(x,z,h)=>{
    const a=Math.atan2(z,x), r=Math.hypot(x,z);
    const flutes=Math.cos(a*48+.006*r)+Math.sin(a*81-.009*r)*.44+Math.sin(a*27+.02*r)*.74;
    const shoulder=clamp((r-320)/190)*clamp((790-r)/130)*clamp((h-25)/65);
    const summit=9*Math.exp(-Math.pow((x+705)/90,2)-Math.pow((z-245)/85,2));
    return Math.min(232,h+summit+shoulder*(flutes*4+1.2*Math.cos(h*.4)));
  },(x,y,z,slope)=>{
    const patch=cover(x,z,173);
    const flank=clamp((slope-.18)*1.6+patch*.25);
    const shade=mix('68793c','b6a156',.51+patch*.66);
    const bowl=clamp(1-Math.abs(y-89)/13)*clamp(1-slope*4);
    const grass=mix(shade,'91a053',bowl*.86);
    const soil=mix('be915d','825640',clamp((y-55)/149)+patch*.33);
    const exposure=clamp(flank+clamp((y-131)/57)+clamp((32-y)/27));
    return [y>145||flank>.74?'tuff':exposure>.42?'soil':'grass',mix(grass,soil,exposure)];
  });
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
