# Star catalog

`stars.bin` (molen/stars@1) holds numeric star positions and photometry extracted from:

Hoffleit, D. and Warren, W. H. Jr. (1991), **The Bright Star Catalogue, 5th Revised Edition
(Preliminary Version)**, Astronomical Data Center, NSSDC/ADC. Catalog identifier: CDS V/50.

- Catalog and field definitions: https://cdsarc.cds.unistra.fr/ftp/V/50/ (CDS mirror at the CfA:
  https://vizier.cfa.harvard.edu/ftp/cats/V/50/)
- NASA HEASARC description: https://heasarc.gsfc.nasa.gov/W3Browse/star-catalog/bsc5p.html

Obtained via the VizieR catalogue access tool, CDS, Strasbourg, France (doi:10.26093/cds/vizier);
also distributed by NASA's High Energy Astrophysics Science Archive Research Center (HEASARC) as
table BSC5P.

**Terms** (checked 2026-12-15). No licence for this catalogue has been found anywhere:

- The catalogue's own ReadMe (CDS V/50) has no copyright, licence or acknowledgement section.
- VizieR's rules of usage: "The data retrieved with VizieR are free of usage in a scientific
  context", "The commercial usage of the data is subject to rules depending of the origin", and
  "The copyrights of a catalogue depend on the data origin" (pointing back to the ReadMe).
- NASA HEASARC provides the catalogue "solely for the purposes of scientific research", says it
  "does not own the copyright and, therefore, does not control the licensing for commercial
  usage", and notes that Yale University Observatory or the authors may retain rights in this
  5th edition. Yale University Observatory publishes no statement about it.
- Debian distributes the catalogue only in its non-free archive.

This pack carries only numeric observations of stars (position, brightness and colour) for the
stars that pass a fixed magnitude cut, re-encoded; it holds no catalogue text, names, notes,
cross-references or layout. Molen relies on those values being facts, not on a licence. A
redistributor who needs licensed terms should take that up with Yale University Observatory and
the authors, or substitute a catalogue with explicit terms.

The subset contains the 8,404 records with valid J2000 equatorial positions and visual magnitude
at most 6.5: right ascension, declination, visual magnitude and B−V colour, quantized to six bytes
a star. Missing B−V values use 0. Regenerate from the CDS `catalog.gz` (input SHA-256
`3dc44b1e90be8fbe5bcc7656032560f51275f985c7e3f783c9028e1838ec7bed`) with
`node packages/client/scripts/generate-star-catalog.mjs <catalog.gz>`.
