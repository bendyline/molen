## three.js tips

- Geometry is centered on its position: a box of height `h` standing on a surface at height `y0` has `position.y = y0 + h / 2`.
- Keep one helper that makes and places a part, and name each mesh so problems can be reported by name:
  `function part(name, geometry, color, x, y, z) { const m = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color })); m.name = name; m.position.set(x, y, z); group.add(m); return m; }`
- `CylinderGeometry` and `ConeGeometry` stand along Y. Set `rotation.z = Math.PI / 2` to lay one along X (an axle across a car) or `rotation.x = Math.PI / 2` to lay it along Z.
- Compute each part's position from the size of the part it attaches to, not by guessing.
