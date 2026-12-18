"""Build or verify the Hayashi review terrain from the original open Taiwan MOI DEM."""
from argparse import ArgumentParser
from hashlib import file_digest, sha256
from io import BytesIO
import json
from pathlib import Path

import numpy as np
from PIL import Image
import rasterio
from rasterio.warp import transform
from rasterio.windows import Window

SOURCE_HASH = "f05912e2233b40497c1b9d7f469893f668823f72005a949e9634ce69303d0e3f"


def json_bytes(value):
    return (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode()


def sample(raster, frame, x, z):
    lon, lat = np.radians(frame["anchor"])
    c, s = np.cos(frame["heading"]), np.sin(frame["heading"])
    scale = 6378137 * np.cos(lat)
    world_z = -scale * np.arcsinh(np.tan(lat)) - s * x + c * z
    lons = np.degrees(lon + (c * x + s * z) / scale)
    lats = np.degrees(np.arctan(np.sinh(-world_z / scale)))
    east, north = transform("EPSG:4326", raster.crs, lons.ravel(), lats.ravel())
    u, v = ~raster.transform * (np.asarray(east), np.asarray(north))
    u, v = u - .5, v - .5
    cols, rows = np.floor(u).astype(int), np.floor(v).astype(int)
    left, top = cols.min(), rows.min()
    width, height = cols.max() - left + 2, rows.max() - top + 2
    values = raster.read(1, window=Window(left, top, width, height), masked=True)
    col, row, a, b = cols - left, rows - top, u - cols, v - rows
    near = values[row, col] * (1 - a) + values[row, col + 1] * a
    far = values[row + 1, col] * (1 - a) + values[row + 1, col + 1] * a
    out = near * (1 - b) + far * b
    assert not np.any(out.mask) and np.all(np.isfinite(out.data))
    return np.asarray(out).reshape(x.shape)


def main():
    args = ArgumentParser(description=__doc__)
    args.add_argument("dem", type=Path)
    args.add_argument("--bundle", type=Path, default=Path(__file__).resolve().parents[1])
    args.add_argument("--out", type=Path, help="Write a candidate instead of verifying the bundle.")
    opts = args.parse_args()
    with opts.dem.open("rb") as source:
        assert file_digest(source, "sha256").hexdigest() == SOURCE_HASH
    frame = json.loads((opts.bundle / "map-frame.json").read_bytes())
    descriptor = json.loads((opts.bundle / "terrain-review.terrain.json").read_bytes())
    descriptor["name"] = "Hayashi Department Store: open Taiwan MOI 20 m review terrain"
    assert descriptor["origin"] == [-128, -128] and descriptor["tileResolution"] == 257
    grid_x, grid_z = np.meshgrid(np.arange(-128, 129), np.arange(-128, 129))
    ring = np.asarray(frame["geometry"]["outline"])
    perimeter = np.concatenate([np.linspace(start, end, 41) for start, end in zip(ring, ring[1:])])
    contact = frame["terrainContact"]
    with rasterio.open(opts.dem) as raster:
        assert raster.res == (20, 20)
        absolute = sample(raster, frame, grid_x, grid_z)
        x, z = contact["local"]
        datum = float(sample(raster, frame, np.array([x]), np.array([z]))[0]) - contact["modelY"]
        approach = sample(raster, frame, *perimeter.T) - datum
    q = np.round(absolute, 4)
    relative = q - round(datum, 4)
    low, high = descriptor["height"]["min"], descriptor["height"]["max"]
    assert low < relative.min() < relative.max() < high
    pixels = np.rint((relative - low) * (65535 / (high - low))).astype(np.uint16)
    image = BytesIO()
    Image.fromarray(pixels).save(image, format="PNG")
    png = image.getvalue()
    height_hash = "sha256:" + sha256(png).hexdigest()
    proof = {
        "format": "molen/structure-relief-grid@1", "candidateId": "QS-b063c7421594",
        "anchor": frame["anchor"], "heading": frame["heading"], "origin": descriptor["origin"],
        "stepMeters": 1, "size": [257, 257], "modelDatumElevationMeters": round(datum, 4),
        "contact": contact, "verticalDatum": "Taiwan Vertical Datum 2001 (TWVD2001)",
        "sourcePixelGroundSpacing": 20,
        "sources": [{"url": "https://data.gov.tw/dataset/178729", "license": "Open Government Data License 1.0 Taiwan",
                     "licenseUrl": "https://data.gov.tw/license", "sha256": "sha256:" + SOURCE_HASH,
                     "file": "DEMg_tawiwan_20m_20260228_g14_update.tif"}],
        "method": "Bilinear interpolation of original MOI bare-earth cell centers in the delivered projected CRS. The 1 m review grid preserves the 20 m source resolution and leaves native Earth terrain untouched.",
        "reviewHeightfieldHash": height_hash, "heightsMeters": q.tolist(),
    }
    if opts.out:
        opts.out.mkdir(parents=True, exist_ok=True)
        (opts.out / "terrain-grid.json").write_bytes(json_bytes(proof))
        (opts.out / "terrain-review.terrain.json").write_bytes(json_bytes(descriptor))
        (opts.out / "terrain-review.height.png").write_bytes(png)
    else:
        current = json.loads((opts.bundle / "terrain-grid.json").read_bytes())
        actual = (opts.bundle / "terrain-review.height.png").read_bytes()
        proof["reviewHeightfieldHash"] = "sha256:" + sha256(actual).hexdigest()
        assert current == proof
        assert np.array_equal(np.array(Image.open(BytesIO(actual))), pixels)
        assert json.loads((opts.bundle / "terrain-review.terrain.json").read_bytes()) == descriptor
    print(json.dumps({"datumM": round(datum, 6), "perimeterRelativeRangeM": [float(approach.min()), float(approach.max())],
                      "relativeRangeM": [float(relative.min()), float(relative.max())], "heightHash": height_hash}))


if __name__ == "__main__":
    main()
