# U.S. retail expansion

The catalog recognizes 44 mapped source businesses and routes them to generic descriptor models;
the expansion added 36 mappings and four retail-center categories. For example, mapped Walmart
records select `sign.mart_store`, Taco Bell selects `sign.taco_place`, Best Buy selects
`sign.electronics_store`, and The Home Depot selects `sign.hardware_store`.

Storefront signs show mapped names (see [Names on signs](#names-on-signs)). The descriptor
models' filenames, model IDs, titles, wordmarks and emblems stay generic category descriptions:
they are what a place without a name shows, and every place when a host asks for generic signs.
Each emblem is formed from the descriptor's initials; source-inspired palettes distinguish visual
variants without displaying source names or logos. Source aliases and brand IDs below were checked
against the OpenStreetMap Name Suggestion Index at revision
`44f3d1a395b63f1438ccc37687a9470720e4f42b`. Only the U.S. ALDI Süd identity is included.
Nordstrom Rack and Macy's Backstage remain separate identities and are not inferred as their parent
store.

| Identity | Canonical ID | Wikidata | Verified NSI source |
| --- | --- | --- | --- |
| Best Buy | `best_buy` | `Q533415` | [Best Buy](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/electronics.json) |
| Costco | `costco` | `Q715583` | [Costco](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/wholesale.json) |
| Sam's Club | `sams_club` | `Q1972120` | [Sam's Club](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/wholesale.json) |
| The Home Depot | `home_depot` | `Q864407` | [The Home Depot](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/doityourself.json) |
| Lowe's | `lowes` | `Q1373493` | [Lowe's](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/doityourself.json) |
| IKEA | `ikea` | `Q54078` | [IKEA](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/furniture.json) |
| Macy's | `macys` | `Q629269` | [Macy's](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/department_store.json) |
| Kohl's | `kohls` | `Q967265` | [Kohl's](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/department_store.json) |
| Nordstrom | `nordstrom` | `Q174310` | [Nordstrom](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/department_store.json) |
| JCPenney | `jcpenney` | `Q920037` | [JCPenney](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/department_store.json) |
| TJ Maxx | `tj_maxx` | `Q10860683` | [TJ Maxx](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/department_store.json) |
| Marshalls | `marshalls` | `Q15903261` | [Marshalls](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/department_store.json) |
| Ross Dress for Less | `ross` | `Q3442791` | [Ross](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/department_store.json) |
| Burlington | `burlington` | `Q4999220` | [Burlington](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/department_store.json) |
| Dick's Sporting Goods | `dicks` | `Q5272601` | [Dick's Sporting Goods](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/sports.json) |
| PetSmart | `petsmart` | `Q3307147` | [PetSmart](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/pet.json) |
| Petco | `petco` | `Q7171798` | [Petco](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/pet.json) |
| Dollar Tree | `dollar_tree` | `Q5289230` | [Dollar Tree](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/variety_store.json) |
| Dollar General | `dollar_general` | `Q145168` | [DGX](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/variety_store.json) |
| Walgreens | `walgreens` | `Q1591889` | [Walgreens](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/pharmacy.json) |
| ALDI | `aldi` | `Q41171672` | [Aldi (Aldi Süd group)](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/supermarket.json) |
| Kroger | `kroger` | `Q153417` | [Kroger](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/supermarket.json) |
| Publix | `publix` | `Q672170` | [Publix](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/supermarket.json) |
| Whole Foods Market | `whole_foods` | `Q1809448` | [Whole Foods Market](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/shop/supermarket.json) |
| Burger King | `burger_king` | `Q177054` | [Burger King](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| Wendy's | `wendys` | `Q550258` | [Wendy's](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| Taco Bell | `taco_bell` | `Q752941` | [Taco Bell](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| Chick-fil-A | `chick_fil_a` | `Q491516` | [Chick-fil-A](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| Subway | `subway` | `Q244457` | [Subway](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| KFC | `kfc` | `Q524757` | [KFC](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| Popeyes | `popeyes` | `Q1330910` | [Popeyes](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| Chipotle | `chipotle` | `Q465751` | [Chipotle](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| Panera Bread | `panera` | `Q7130852` | [Panera Bread](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| Dunkin' | `dunkin` | `Q847743` | [Dunkin'](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |
| Pizza Hut | `pizza_hut` | `Q191615` | [Pizza Hut](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/restaurant.json) |
| Domino's | `dominos` | `Q839466` | [Domino's](https://github.com/osmlab/name-suggestion-index/blob/44f3d1a395b63f1438ccc37687a9470720e4f42b/data/brands/amenity/fast_food.json) |

Generic category models: `sign.mall`, `sign.department_store`, `sign.outlet_mall`, `sign.strip_mall`. A mall category identifies a building treatment; it does not infer a chain or invent tenant names.

Architectural styles: `big_box`, `warehouse`, `restaurant`, `department_store`, `shopping_mall`, `strip_mall`, `outlet_mall`, under `molen.worldgen.generic`. Landmark `storefront.style` is an optional preference applied only to a directly identified low-rise host when that style exists in the active pack. Mapped dimensions remain authoritative.

## Names on signs

A recognized place's sign shows its name, set from the glyph atlases (`fonts/signs.glyphs.json`,
plus any region glyph pack) in a look from [sign-looks.json](sign-looks.json)
(`molen/sign-looks@3`):

- A chain in the catalog shows one display name on every branch: its first alias, a `display`
  from the looks document, or the alias the map wrote in another script (マクドナルド). Its plate,
  letters and accent band take its descriptor sign's palette (`background`, `foreground`, `mark`);
  the looks document's `chains` can override any of them, as it does for Safeway's white on red.
  A chain's sign is a plain plate with no icon, second line or projecting sign unless its entry
  asks otherwise.
- Any other named place shows its own mapped name, cleaned (store numbers, a trailing
  parenthesized branch and decorative symbols go), in a look its category's family picks by the
  name, so branches of a local chain match.
- A name the atlases cannot set falls back to the map's English name, then to the descriptor sign;
  so does a place with no name.

A family is three lists, and a place takes one entry of each by its own hash of the name:

- `palettes`: plate and letter colors, with an optional band (`stripe`), `trim` (frame line,
  cabinet case, letter shadow), `accent` (the storefront's fascia, canopy and pilasters),
  `iconInk` and `secondInk`.
- `lettering`: a font role (`bold`, `sans`, `serif`, `script`, `slab`, `condensed`, `round`,
  `display`, `brush`, `geometric`), `case` (`upper`, or `title` to give a name mapped in capitals
  its lower case back) and letter spacing; with a `second` line, a descriptor at the end or start
  of the name (Lee's **Kitchen**, **Pizzeria** Pulcinella) is set small under or over it.
- `styles`: `plate`, `framed`, `cabinet`, `pill`, `letters` or `marquee` (a cabinet ringed with
  bulbs that chase at night); list one more than once to favor it.

`icons` and `blades` are the shares of places that show a matched pictogram beside the name and
that hang a projecting sign. The document's `icons` rules say which words (whole words, without
case or accents; anywhere in a name written without spaces) and which mapped classes call for
which pictogram, most specific first; `descriptors` are the words a second line may take.

A look never carries a logo, emblem or brand typeface. The pictograms are Molen's own generic
drawings of a category (a burger, a cup, scissors), chosen by a word of the name and never by the
business; a catalog chain's sign shows none. The cross is never red on a light plate: there it is
drawn green.

To see a change, run `node scripts/sign-sheet.mjs --signs` from the repository root (after
`tsdown` in `packages/worldgen-earth`): it draws sample names through the real looks and sign
mesh into `.artifacts/signs/`.

## Signs by region and billboards

[signage.json](signage.json) (`molen/signage@2`) says how each region signs: its storefront
forms (projecting and tall vertical boards, stacked tenants, side-wall and roof signs) and the
free-standing boards by its roads, with their sizes, densities and content. Profiles are bound to
the world atlas's architectural regions; `areas` override them where a city or state has rules of
its own. Every profile's `notes` say what its numbers rest on and its `sources` link to them; a
profile whose notes call it an estimate was drawn from street imagery, not from rules that were
checked. Sources were read on 2026-11-28:

| Profile | What it rests on |
| --- | --- |
| `north_american` | 23 U.S.C. 131 (billboards by Interstate and primary highways only in commercial or industrial areas); OAAA bulletin and poster sizes |
| `las_vegas` | The North American rules, with the Strip's and Fremont Street's night look: most names neon (half moving), most bulletins screens, more pylons and wall and roof signs (estimates; the Strip, Fremont Street canopy and NASA night imagery pages) |
| `no_billboards` | Hawaii HRS 445-112, Vermont 10 V.S.A. 488, Maine 23 M.R.S. 1908, Alaska AS 19.25.075 |
| `british` | Control of Advertisements Regulations 2007, Schedule 3; 48-, 96- and 6-sheet sizes from the operators |
| `french` | Code de l'environnement L581-7 (no advertising outside built-up areas) |
| `german` | Grossflaeche and City-Light-Poster formats (a marketplace's format sheet) |
| `mediterranean_south`, `iberian` | Codice della Strada art. 23; Ley 37/2015 de carreteras art. 37 |
| `nordic` | Norway's Veglova, Sweden's LGS and Denmark's Naturbeskyttelsesloven |
| `east_asian_dense` | Tokyo's outdoor advertising guide (projecting, rooftop and wall signs) |
| `kyoto` | Kyoto City's ordinance: no rooftop signs, projecting signs in one column |
| `chinese` | Beijing's 2017 removal of rooftop signs |
| `hong_kong` | Buildings Department signboard rules |
| `southeast_asian` | Singapore URA conservation guidelines for shophouse signs |
| `south_asian`, `lutyens_delhi` | NDMC outdoor advertising policy 2017; ORF and Sahapedia |
| `clean_city` | São Paulo Lei 14.223 (Cidade Limpa) |
| `australian` | an operator's format list |

[advertisers.json](advertisers.json) (`molen/advertisers@1`) is the invented roster boards may
show: names built from the publisher's own marks (Bendy, Molen, Qualla), their colors, pictogram
and slogans by language. A board for a real place shows its name in its own look and only facts
from the map (its street, distance and direction), never a slogan or a number. Telephone numbers
appear only on invented advertisers and generic offers, drawn from the `phones` ranges that
regulators set aside for fiction; a region whose range could not be checked at its source (the
United Kingdom, Australia) shows none.

Copy and slogans must be settable in the shipped atlases: Japanese lines use only letters the
Kyoto atlas holds (it carries the letters of the region's mapped names). `signage.test.ts` checks
this, the bindings, the areas and the phone ranges.

## Source identities and trademarks

The real names and aliases in [catalog.json](catalog.json) may be trademarks of their respective
owners. Molen is not affiliated with, endorsed by or sponsored by any of them. They recognize a
mapped business and choose the name its signs show; they are set in Molen's own lettering, and no
source logo, emblem or wordmark is reproduced. A host that sets `signNames: 'generic'` on the Earth
view shows the generic descriptors instead, with no business name. See the root
[NOTICE](../../../../../NOTICE.md) for the repository-wide inventory.

## Data source and license

The identity list — canonical names, the alias strings used for matching, and the Wikidata QIDs in
`brandIds` — was transcribed from the [OpenStreetMap Name Suggestion Index](https://github.com/osmlab/name-suggestion-index)
at revision `44f3d1a395b63f1438ccc37687a9470720e4f42b` (the per-brand source files are linked in
the table above). The NSI is published under the 3-Clause BSD License; its `LICENSE.md` at that
revision reads `Copyright 2026, name-suggestion-index contributors` and the project states no
separate terms for the index data. The underlying facts are collected from OpenStreetMap and
linked to Wikidata. Retaining the notice below satisfies the license's source-redistribution
condition:

```text
Copyright 2026, name-suggestion-index contributors
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted
provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions
   and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of
   conditions and the following disclaimer in the documentation and/or other materials provided
   with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to
   endorse or promote products derived from this software without specific prior written
   permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR
IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR
CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER
IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT
OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

The sign geometry and palettes in the landmark pack are Molen's own authored work under the
repository's MIT license; only the identity data above comes from the NSI.
