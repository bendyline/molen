# Las Vegas North Strip terrain correction

The World Explorer Las Vegas selector reads the terrain package in this example’s public directory.
The model and placement recipes are independent of this regional mapping data. Their published
preview availability stays the same.

The OpenStreetMap and Protomaps derivatives here are distributed under ODbL 1.0. The exact upstream
descriptor, archived map tiles, versioned ways, and measured-versus-approximate geometry are
described in update.json and the package’s SOURCES.json.

Regular World Explorer builds copy the public terrain package. A full regional terrain regeneration
replaces the descriptor and vector archive. Reapply this update to the pinned Protomaps source to
reproduce the validated package. If the source archive changes, recheck the four recorded source
tile digests before making a new update.

## Recover the original package

Once the website serves the updated package, recover the exact input files from repository commit
`119f5eae09803de6e2e08ee14ab6397bb2b3025d` in a new temporary directory. Run from the repository
root in PowerShell. The archive contains the original binary tiles, descriptor and license records.

```powershell
$original = Join-Path ([IO.Path]::GetTempPath()) ("molen-las-vegas-" + [Guid]::NewGuid().ToString("N"))
$sourcePath = "examples/world-explorer/public/terrain/las-vegas"
$commit = "119f5eae09803de6e2e08ee14ab6397bb2b3025d"
git archive --format=zip "--output=$original.zip" $commit -- $sourcePath
Expand-Archive -LiteralPath "$original.zip" -DestinationPath $original
$package = Join-Path $original $sourcePath
node packages/tooling/dist/cli.mjs validate "$package/terrain-package.json" --verify-files
$corrected = "$original-corrected"
node examples/world-explorer/terrain-updates/las-vegas-north-strip/reproduce.mjs $package $corrected
node packages/tooling/dist/cli.mjs validate "$corrected/terrain-package.json" --verify-files
```

The input world archive is `81908aa23887d744ad89038472824e7ebe121f6b917863a6b063b0fc70c1e4a4` (SHA-256).
The reproducer verifies it, the four original and replacement tile hashes, and the two output archives.
