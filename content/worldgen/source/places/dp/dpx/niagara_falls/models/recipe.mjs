// Niagara Falls. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "niagara_falls",
  "title": "Niagara Falls",
  "anchor": [
    -79.07562,
    43.077305
  ],
  "heading": 0,
  "elevation": 149,
  "description": "Horseshoe Falls between Table Rock and Terrapin Point. The upper river curls into a ribbed turquoise curtain and a band of whitewater at the head of the lower gorge.",
  "estimates": [
    "This model covers Horseshoe Falls in the Niagara system. The American and Bridal Veil Falls lie outside this patch.",
    "Approximate 820 m crest fitted between the two points. Terrarium water pixels merge both river levels. The water datum is estimated at 149 m above and 98 m below from adjacent terrain and the published 51 m drop.",
    "The plunge line, wave detail, vegetation and bank boundaries are schematic. Water and spray are static opaque geometry."
  ],
  "terrain": "Replace the 900 m square of host DEM under the falls. Suppress any flat river overlay in this area to preserve the split river levels. Blend to adjacent bank grades.",
  "sources": [
    {
      "url": "https://qualla.com/niagara-falls/",
      "license": "CC BY-SA 4.0",
      "facts": "Story focus on the Horseshoe’s 167 foot drop and the surrounding gorge.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Horseshoe_Falls",
      "license": "CC BY-SA 4.0",
      "facts": "Falls location 43.077305 N 79.07562 W. Drop 51 m and width 820 m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Terrapin_Point",
      "license": "CC BY-SA 4.0",
      "facts": "East end near 43.080069 N 79.074403 W.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Table_Rock,_Niagara_Falls",
      "license": "CC BY-SA 4.0",
      "facts": "West end near 43.079154 N 79.078442 W.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/9185/12030.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 900 by 900 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/9186/12030.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 900 by 900 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/9185/12031.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 900 by 900 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/9186/12031.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 900 by 900 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces = {
  "rock": {
    "slot": "wall",
    "graph": "stone_limestone_weathered",
    "roughness": 0.96,
    "metallic": 0
  },
  "river": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.24,
    "metallic": 0
  },
  "foam": {
    "slot": "trim",
    "graph": "stone_limestone_raw",
    "roughness": 0.63,
    "metallic": 0
  },
  "trees": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.96,
    "metallic": 0
  }
};

const width = 900, depth = 900;
const samples = [
  '190 190 189 190 191 191 189 187 184 181 176 168 163 158 150 139 127 112 94 77 77 77 76 77 78 80 79 81 110 111 114 115 116 116 117 118 118 118 119 125 140 148 160 167 168 168 168 168 168 168 169 169 169 169 169',
  '190 189 189 190 191 191 189 186 182 178 172 165 161 155 148 136 123 108 92 77 77 76 76 77 78 77 76 89 111 112 110 114 115 116 116 117 117 119 125 139 145 157 168 168 168 168 168 168 168 168 169 169 169 169 169',
  '189 189 189 189 190 191 188 185 179 174 168 163 159 153 145 132 120 103 87 77 76 76 76 77 76 75 79 78 91 112 109 113 115 116 116 117 120 123 139 145 154 166 168 168 168 168 168 168 168 168 169 169 169 169 169',
  '189 189 188 188 190 190 188 184 177 170 165 161 158 152 143 129 117 98 80 77 76 76 76 76 75 76 79 89 103 111 110 111 115 115 117 119 121 134 144 151 159 167 168 168 168 168 168 168 168 168 169 169 169 169 169',
  '189 189 188 188 189 189 186 181 174 167 162 159 156 150 140 126 114 94 76 77 76 76 76 75 75 77 80 86 85 105 112 112 113 117 118 121 134 143 150 156 162 168 168 168 168 168 168 168 168 168 169 169 169 169 169',
  '190 189 188 187 188 188 183 178 170 164 161 158 154 148 137 119 102 88 76 76 76 76 76 76 76 77 80 81 81 109 112 113 115 118 125 136 143 149 154 159 162 167 168 168 168 168 168 168 169 169 169 169 169 169 169',
  '190 190 189 188 187 185 179 173 167 163 160 157 153 146 135 108 80 76 76 76 76 75 75 76 77 78 78 82 86 88 115 113 120 132 139 143 149 151 157 159 165 166 167 168 168 168 168 168 168 169 169 169 169 169 169',
  '190 190 190 189 187 182 175 169 164 162 160 157 153 145 134 104 74 75 76 76 76 75 75 77 78 78 78 81 85 95 116 119 130 140 143 149 150 153 158 160 166 166 167 168 168 168 168 168 168 169 169 169 169 169 169',
  '191 191 190 188 184 178 171 166 162 160 159 157 154 145 133 107 83 78 75 76 75 75 76 77 79 79 79 82 85 98 112 127 139 144 147 149 152 155 158 161 165 167 167 167 167 168 168 168 168 169 169 169 169 169 169',
  '192 192 189 186 180 173 167 163 160 160 160 158 155 146 132 115 101 86 75 75 75 75 76 77 78 80 81 81 85 86 105 136 140 144 147 148 154 155 158 161 165 166 167 167 167 167 168 168 168 169 169 169 169 169 169',
  '194 192 187 182 175 168 163 161 159 159 159 158 155 146 133 118 106 89 75 75 75 75 76 77 79 80 82 85 83 74 84 135 136 141 143 149 152 155 157 160 164 166 166 167 167 167 168 168 168 169 169 169 169 169 169',
  '194 190 184 178 170 165 161 159 158 158 158 157 154 146 133 117 105 89 75 75 75 75 76 77 79 81 83 85 87 93 109 123 132 135 141 146 148 153 156 159 163 166 166 166 167 167 167 168 168 168 169 169 169 169 169',
  '193 189 181 175 168 163 160 158 158 158 158 156 153 145 133 117 105 90 75 75 75 75 76 77 79 81 83 86 91 99 108 118 125 132 142 143 147 150 155 157 161 165 166 166 167 167 167 168 168 168 169 169 169 169 169',
  '191 186 178 171 165 161 158 157 156 156 156 154 151 143 131 116 105 90 75 75 75 75 76 77 79 81 83 86 94 97 77 95 117 134 138 141 145 148 150 155 158 162 165 166 166 166 167 167 167 168 168 169 169 169 169',
  '190 183 174 168 163 159 157 155 154 154 153 151 147 139 127 114 104 90 75 75 75 75 76 77 79 81 84 87 93 96 107 88 119 128 132 140 143 146 148 151 155 159 161 163 165 165 166 167 167 168 168 168 168 168 168',
  '188 180 172 166 161 158 155 153 151 150 148 146 142 134 122 106 92 83 75 75 75 75 76 77 79 81 84 88 89 97 94 96 118 118 132 135 141 143 146 148 150 155 158 159 162 164 165 166 166 167 167 167 167 168 168',
  '186 177 169 164 159 156 153 151 148 146 144 141 137 128 118 98 79 76 75 75 75 75 76 77 79 80 84 87 90 92 88 125 100 121 127 136 138 142 144 146 149 150 154 156 157 160 163 164 165 165 166 166 166 167 167',
  '183 175 167 162 158 154 150 148 144 141 138 133 129 121 110 92 75 75 75 75 75 75 76 77 78 81 83 85 89 88 103 107 111 116 126 132 135 139 142 145 147 149 149 150 154 155 156 160 163 163 164 165 165 166 165',
  '181 173 165 160 156 152 147 144 139 135 130 125 121 113 100 82 75 75 75 75 75 75 75 77 78 80 82 85 86 95 100 87 127 116 125 127 134 136 141 143 145 148 147 149 150 150 152 154 155 156 158 158 159 159 158',
  '179 171 163 159 154 150 144 140 133 127 122 117 111 98 87 75 75 75 75 75 75 75 75 76 78 79 81 82 87 95 95 106 99 124 119 127 129 135 138 140 144 145 146 147 147 147 149 150 150 152 152 152 153 153 154',
  '177 169 162 158 153 148 141 136 128 120 113 108 96 78 76 75 75 75 75 75 75 75 75 76 78 79 80 82 88 90 98 98 118 112 121 121 129 132 136 139 141 143 146 145 144 146 147 147 148 149 148 149 150 150 151',
  '176 168 161 157 152 146 139 133 123 114 108 97 83 74 75 75 75 75 75 75 75 75 75 76 77 79 79 83 85 89 96 103 112 107 123 119 128 129 135 137 137 142 143 142 143 145 144 145 147 146 146 148 148 147 150',
  '174 166 160 156 151 145 137 130 119 109 103 89 74 75 75 75 75 75 75 75 75 75 75 76 77 78 79 82 83 89 91 105 86 131 112 122 120 127 131 131 135 140 138 138 142 140 142 144 143 142 145 144 144 146 147',
  '172 165 159 156 151 144 135 127 115 106 101 88 74 75 75 75 75 75 75 75 75 75 75 76 76 77 80 80 83 84 91 92 113 100 120 113 119 123 122 127 135 131 133 137 136 137 140 141 139 140 141 141 142 144 143',
  '171 164 159 157 152 144 135 126 114 104 102 90 74 75 75 75 75 75 75 75 75 75 75 75 76 78 78 80 81 85 85 87 90 118 99 103 123 110 112 135 128 122 128 131 128 135 137 133 136 137 134 137 141 139 141',
  '170 164 160 157 152 145 135 126 113 104 103 92 74 75 75 75 75 75 75 75 75 75 75 75 76 77 78 80 80 82 81 86 80 103 79 113 93 106 107 136 111 120 132 117 128 136 128 127 134 132 130 135 136 136 139',
  '170 164 161 158 153 146 136 126 114 105 105 93 74 75 75 75 75 75 75 75 75 75 75 75 76 77 78 78 80 79 81 79 86 87 97 106 88 107 116 68 110 110 105 115 129 123 116 136 127 124 133 130 124 135 138',
  '170 165 162 160 155 148 137 127 115 106 105 93 74 75 75 75 75 75 74 75 75 75 75 75 76 76 77 78 78 79 78 80 83 85 94 95 94 101 98 89 104 106 98 122 103 97 121 116 115 117 142 116 117 135 134',
  '170 165 162 160 156 149 139 129 117 107 105 92 74 75 75 75 75 78 74 75 75 75 75 75 76 76 77 77 77 77 77 80 80 86 88 89 95 95 89 92 95 94 101 109 94 95 117 81 116 117 93 120 112 126 126',
  '170 166 163 160 157 151 141 132 118 109 106 91 74 75 75 75 75 78 76 75 75 75 75 75 75 76 76 76 77 76 78 78 81 83 83 87 91 88 89 90 89 91 99 95 92 97 96 98 105 107 87 119 109 98 111',
  '171 166 163 161 158 152 143 133 120 110 106 93 76 75 75 75 75 76 76 75 75 75 75 75 75 76 76 76 76 77 77 78 81 81 83 86 86 87 88 87 87 90 91 90 91 93 90 97 102 95 98 106 111 96 117',
  '172 167 164 162 159 154 144 135 123 112 106 102 91 76 75 75 75 75 75 75 75 75 75 75 75 75 76 75 76 76 77 79 79 80 82 83 83 85 86 85 86 88 86 87 90 87 90 93 92 92 98 99 99 100 109',
  '173 167 164 163 160 155 146 137 125 115 107 107 106 92 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76 76 77 78 78 80 81 80 82 83 83 84 86 84 85 86 85 86 89 88 87 92 92 94 93 99 96',
  '173 168 165 163 161 155 146 138 126 116 109 109 109 93 75 75 75 75 75 75 75 75 75 75 75 75 75 76 75 76 77 77 78 79 79 79 81 81 82 83 83 83 84 84 83 86 86 86 87 88 90 89 93 91 92',
  '174 168 165 163 161 156 147 138 127 117 110 111 104 78 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76 76 77 78 78 78 79 79 80 81 81 81 82 82 82 83 84 84 85 86 86 87 88 90 88 90',
  '174 168 165 163 161 156 147 138 126 116 110 112 101 71 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76 76 77 77 77 78 78 79 79 79 80 81 80 81 82 82 82 84 84 84 85 87 85 87 89',
  '175 168 165 163 161 156 147 138 125 114 107 106 103 84 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76 76 76 76 76 77 77 77 78 78 78 79 80 80 80 81 82 82 82 84 83 84 86 87',
  '175 169 165 163 161 156 147 137 124 111 102 99 103 101 79 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76 76 76 76 77 77 77 78 78 78 79 79 80 80 81 81 81 82 84 83',
  '177 170 165 163 161 156 146 136 122 108 97 92 96 104 93 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76 76 76 76 76 77 77 78 78 78 79 79 80 81 81 82',
  '178 171 166 164 161 156 146 136 121 105 93 88 90 100 95 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76 76 76 76 77 77 77 78 79 79 79 80',
  '180 174 168 165 162 156 147 136 120 103 89 83 85 93 94 78 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76 76 76 77 77 77 78 78',
  '182 176 169 166 162 157 148 138 120 102 86 78 80 86 91 86 76 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76 76 76 76 76',
  '184 178 172 168 163 157 149 139 122 104 85 74 76 79 80 79 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 76',
  '185 180 174 169 164 158 150 141 124 106 87 76 75 76 74 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '186 182 175 171 166 160 152 144 128 110 94 80 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '187 183 177 172 167 161 154 146 133 116 101 85 74 75 75 75 75 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '187 184 178 174 168 162 155 149 137 123 108 94 83 75 75 75 77 90 74 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '188 185 179 174 168 163 157 151 142 130 116 104 94 80 73 76 86 103 94 89 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '188 185 180 174 168 163 159 153 145 135 123 110 102 88 74 78 92 106 116 110 78 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '188 185 180 174 168 164 160 156 149 141 131 119 111 100 84 80 97 108 122 127 102 77 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '188 186 181 176 169 165 161 158 152 145 138 128 119 110 99 93 103 113 122 130 124 103 92 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '189 187 182 177 171 166 163 160 155 149 143 136 129 120 113 111 114 121 128 132 134 132 119 84 73 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '189 187 183 179 173 168 164 161 156 152 146 140 135 128 122 121 123 129 134 137 139 138 129 105 76 74 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '188 187 185 181 175 170 165 162 158 154 149 144 141 137 133 132 134 138 143 146 145 142 136 125 103 100 94 75 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
  '189 188 185 182 177 172 167 163 159 154 150 146 145 144 143 143 144 148 151 153 152 149 143 135 129 124 115 92 85 74 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75 75',
].map(row => row.split(' ').map(Number));

const clamp = x => Math.min(1, Math.max(0, x));
function height(x,z) {
  const n = samples.length-1;
  const u = clamp(.5+x/width)*n, v = clamp(.5+z/depth)*n;
  const i = Math.min(n-1,Math.floor(u)), j = Math.min(n-1,Math.floor(v));
  const lerp = row => row[i] + (row[i+1]-row[i])*(u-i);
  return lerp(samples[j])*(1-v+j) + lerp(samples[j+1])*(v-j);
}

// Successive rows pass through the same named breaks of slope, at
// higher resolutions for close views. Close the skirts and bottom.
function ribbon(out,d,base,profile,surface) {
  const n=[18,36,72,162][d],floor=base-site.elevation;
  const rows=Array.from({length:n+1},(_,i)=>profile(i*18/n,n));
  function face(a,b,c,j){
    const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3+site.elevation,z=(a[2]+b[2]+c[2])/3;
    const [slot,color]=surface(x,y,z,j,n);
    const tone=1+.051*Math.sin(.62*x+.93*z)+.037*Math.sin(.13*x-.11*z);
    tri(out,slot,a,b,c,rgb(color).map(u=>Math.min(1,u*tone)));
  }
  const edge=(a,b)=>{
    const u=[a[0],floor,a[2]],v=[b[0],floor,b[2]],col=rgb(bedColor);
    tri(out,'rock',a,b,v,col);tri(out,'rock',a,v,u,col);tri(out,'rock',u,v,[0,floor,0],col);
  };
  for(let i=0;i<n;i++){
    for(let j=0;j<n;j++) {
      const a=rows[i][j],b=rows[i][j+1],c=rows[i+1][j+1],e=rows[i+1][j];
      face(a,b,c,j);face(a,c,e,j);
    }
    edge(rows[i][0],rows[i+1][0]);edge(rows[n][i],rows[n][i+1]);
    edge(rows[i+1][n],rows[i][n]);edge(rows[0][i+1],rows[0][i]);
  }
}

const bedColor='6f6354';
function profile(k,n) {
  const t=clamp((k-4)/10),a=t*Math.PI;
  const x=k<4?-450+205*k/4:k>14?105+345*(k-14)/4:-70-175*Math.cos(a);
  const water=x>=-245&&x<=105;
  const scallop=Math.sin(a*18)+.41*Math.cos(a*46);
  const lip=-220-90*t+322*Math.pow(Math.max(0,Math.sin(a)),.74)+2.1*scallop;
  const waves=Math.sin(x*.19)+.67*Math.cos(x*.61);
  return Array.from({length:n+1},(_,j)=>{
    const v=j*18/n;
    let z,y;
    if(v<=5){
      const u=v/5;
      z=-450+u*(lip+420);
      y=98+(.4+1.5*u*u)*Math.sin(z*.12+x*.11)+u*u*(2+.78*waves);
    } else if(v<=6) {
      z=lip-30+18*(v-5);
      y=100+1.7*waves+(v-5)*(3+2*Math.cos(x*.35));
    } else if(v<=11){
      const s=(v-6)/5;
      z=lip-12+12*(.4*s+.6*s*s)+Math.sin(Math.PI*s)*(.86*waves+.37*Math.cos(2*x+s*7));
      y=103+46*(1-(1-s)*(1-s))+(1-s)*1.3*waves;
    } else {
      const s=(v-11)/7;
      z=lip+(450-lip)*s;
      y=149+4*s+.5*waves*Math.sin(.11*z+x*.017);
    }
    if(!water) {
      const island=x>105;
      const bank=height(x,z);
      const spill=clamp((z-lip)/96);
      const join=clamp((island?x-105:-245-x)/32);
      const level=149+clamp((z-lip)/480)*4+.41*Math.sin(z*.15-.09*x);
      const high=Math.max(151+1.5*waves,bank);
      const shore=island?clamp((z+235-(x-105)*.89)/46):clamp((x+295-(z+180)*.18)/35);
      y=y*(1-join)+join*(high*(1-shore*spill)+level*shore*spill);
    }
    return [x,y-site.elevation,z];
  });
}
export function build(out,d) {
  ribbon(out,d,86,profile,(x,y,z,j,n)=>{
    const v=j*18/n;
    const stripe=Math.sin(.5*x+.027*z)+.7*Math.cos(.21*x-.031*z);
    if(x< -245||x>105) {
      if(y<147) return ['rock',stripe>.1?'92816b':'74675b'];
      if(x>105&&z>-210+(x-105)*.89) return ['river',stripe>.8?'669b8e':'428c81'];
      if(x< -245&&x> -282+(z+180)*.18) return ['river','598f88'];
      return ['trees',stripe>.7?'687843':'495f35'];
    }
    if(v<4) return ['river',stripe>.96?'8fccc0':'467d80'];
    if(v<5.8&&stripe<-.3)return ['river','7fc6c1']
    if(v<7.5) return ['foam',stripe>0?'f0f5ec':'cfe9e7'];
    if(v<11) return stripe+.23*Math.sin(x*2.74)<-.32?['river','499a97']:['foam',stripe>.3?'eff9fa':'a4cecd'];
    if(v<12) return ['river',stripe>.61?'a6dfd8':'399b8c'];
    return ['river',stripe>1.04?'94cec1':'34777a'];
  });
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
