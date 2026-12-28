// The Big Catch — photograph-led common carp model
// Anatomy reference: USFWS Mountain Prairie, Sam Stukel, adult common carp,
// photographed 4 March 2021; public-domain USFWS work.
// https://commons.wikimedia.org/wiki/File:Common_Carp_(Cyprinus_carpio)_(2)_(51222524751).jpg
// Mirror-pattern reference: USFWS Mountain Prairie, Sam Stukel, 4 March 2021; public domain.
// https://commons.wikimedia.org/wiki/File:Common_Carp_(Cyprinus_carpio)_Mirror_Variety.jpg
//
// The references guide silhouette, proportions, mouth/barbels, scale direction,
// fin placement and colour. This is original geometry, not a flat photo cut-out.

export function createCommonCarp(THREE) {
  const group = new THREE.Group();
  const length = 2.25;
  const depth = 0.78;
  const width = 0.58;
  const rings = 52;
  const sides = 32;
  const positions = [];
  const uvs = [];
  const indices = [];

  // Photo-led longitudinal silhouette: deep shoulder, full belly, blunt head,
  // and a sharply tapered caudal peduncle.
  function profile(u) {
    const envelope = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.58);
    const shoulder = 1 - 0.36 * Math.pow((u - 0.36) / 0.64, 2);
    const headFullness = 1 + 0.11 * Math.exp(-Math.pow((u - 0.79) / 0.16, 2));
    const belly = 1 + 0.16 * Math.exp(-Math.pow((u - 0.40) / 0.22, 2));
    const peduncle = 1 - 0.34 * Math.pow(Math.max(0, (0.50 - u) * 2), 5);
    return envelope * shoulder * headFullness * belly * peduncle;
  }

  for (let i = 0; i <= rings; i++) {
    const u = i / rings;
    const x = (u - 0.5) * length;
    const p = profile(u);
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      positions.push(x, Math.cos(a) * depth * 0.5 * p, Math.sin(a) * width * 0.5 * p);
      uvs.push(u, j / sides);
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j;
      const b = a + sides + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const bodyGeometry = new THREE.BufferGeometry();
  bodyGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  bodyGeometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  bodyGeometry.setIndex(indices);
  bodyGeometry.computeVertexNormals();

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: "#9c7945", roughness: 0.54, metalness: 0.015,
    side: THREE.DoubleSide
  });
  bodyMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uFishTime = { value: 0 };
    shader.vertexShader = "uniform float uFishTime;\n" + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
       float tailWeight = pow(max(0.0, -position.x / 1.125), 1.45);
       float travellingWave = sin(uFishTime * 5.1 + position.x * 2.8);
       transformed.z += travellingWave * 0.17 * tailWeight;
       transformed.y += sin(uFishTime * 5.1 + position.x * 2.8 + 1.0) * 0.025 * tailWeight;`
    );
    shader.vertexShader = "varying vec2 vCarpUv;\n" + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <uv_vertex>", "#include <uv_vertex>\nvCarpUv = uv;"
    );
    shader.fragmentShader = "varying vec2 vCarpUv;\n" + shader.fragmentShader;
    // Subtle, non-grid scale variation follows the longitudinal UV direction.
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
       float rows = floor(vCarpUv.y * 26.0);
       vec2 cell = vec2(vCarpUv.x * 34.0 + mod(rows, 2.0) * 0.5, vCarpUv.y * 26.0);
       vec2 local = fract(cell) - 0.5;
       float scale = smoothstep(0.46, 0.27, length(vec2(local.x * 0.78, local.y * 1.16)));
       float irregular = sin(cell.x * 1.7 + sin(cell.y * 0.7)) * 0.018;
       diffuseColor.rgb *= 0.965 + scale * 0.075 + irregular;`
    );
    bodyMaterial.userData.shader = shader;
  };
  group.add(new THREE.Mesh(bodyGeometry, bodyMaterial));

  const finMaterial = new THREE.MeshStandardMaterial({
    color: "#8b6948", roughness: 0.68, side: THREE.DoubleSide,
    transparent: true, opacity: 0.94, depthWrite: false
  });
  const rayMaterial = new THREE.MeshStandardMaterial({
    color: "#d0b27b", roughness: 0.72, transparent: true,
    opacity: 0.42, depthWrite: false
  });

  function membrane(points, material = finMaterial, divisions = 12) {
    const [a, tip, b] = points.map((p) => new THREE.Vector3(...p));
    const normal = tip.clone().sub(a).cross(b.clone().sub(a)).normalize();
    const vertices = [];
    const faces = [];
    for (let i = 0; i <= divisions; i++) {
      const t = i / divisions;
      const edge = a.clone().lerp(b, t);
      const outer = tip.clone().lerp(edge, 0.16 + 0.10 * t);
      for (let j = 0; j <= divisions; j++) {
        const u = j / divisions;
        const p = edge.clone().lerp(outer, u);
        p.addScaledVector(normal, Math.sin(Math.PI * u) * Math.sin(Math.PI * t) * 0.024);
        vertices.push(p.x, p.y, p.z);
        if (i < divisions && j < divisions) {
          const n = i * (divisions + 1) + j;
          const q = n + divisions + 1;
          faces.push(n, q, n + 1, q, q + 1, n + 1);
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  }

  function rays(points, count = 8) {
    const [a, tip, b] = points.map((p) => new THREE.Vector3(...p));
    for (let i = 0; i < count; i++) {
      const t = (i + 1) / (count + 1);
      const root = a.clone().lerp(b, t);
      const end = tip.clone().lerp(root, 0.22 + 0.12 * t);
      const curve = new THREE.QuadraticBezierCurve3(root, root.clone().lerp(end, 0.55), end);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.0038, 4, false), rayMaterial));
    }
  }

  // Long, falcate carp dorsal fin with a taller anterior section.
  const dorsal = [[-0.47, 0.23, 0], [-0.67, 0.62, 0], [0.20, 0.25, 0]];
  membrane(dorsal, finMaterial, 18);
  rays(dorsal, 13);

  // Anal fin and paired pelvic fins sit beneath the rear half of the body.
  const anal = [[-0.50, -0.18, 0], [-0.60, -0.43, 0], [0.02, -0.22, 0]];
  membrane(anal, finMaterial, 12);
  rays(anal, 8);

  const pelvicPivots = [];
  for (const side of [-1, 1]) {
    const root = new THREE.Vector3(-0.18, -0.22, side * 0.16);
    const finGroup = new THREE.Group();
    finGroup.position.copy(root);
    const pts = [
      [root.x, root.y, root.z],
      [root.x - 0.17, root.y - 0.24, root.z + side * 0.12],
      [root.x + 0.13, root.y - 0.12, root.z + side * 0.11]
    ];
    const mesh = membrane(pts, finMaterial, 9);
    const meshIndex = group.children.indexOf(mesh);
    group.remove(mesh);
    mesh.geometry.translate(-root.x, -root.y, -root.z);
    finGroup.add(mesh);
    finGroup.position.copy(root);
    group.add(finGroup);
    pelvicPivots.push(finGroup);
    void meshIndex;
  }

  // Pectoral fins are paired, fan-shaped and pivoted at the shoulder.
  const pectoralPivots = [];
  for (const side of [-1, 1]) {
    const root = new THREE.Vector3(0.30, -0.04, side * 0.22);
    const pivot = new THREE.Group();
    pivot.position.copy(root);
    const pts = [
      [root.x, root.y, root.z],
      [root.x - 0.20, root.y - 0.25, side * 0.49],
      [root.x - 0.36, root.y - 0.14, side * 0.39]
    ];
    const finMesh = membrane(pts, finMaterial, 10);
    group.remove(finMesh);
    finMesh.geometry.translate(-root.x, -root.y, -root.z);
    pivot.add(finMesh);
    const [a, tip, b] = pts.map((p) => new THREE.Vector3(...p));
    for (let i = 1; i <= 7; i++) {
      const rootRay = a.clone().lerp(b, i / 8);
      const end = tip.clone().lerp(rootRay, 0.26);
      const curve = new THREE.QuadraticBezierCurve3(rootRay, rootRay.clone().lerp(end, 0.5), end);
      const ray = new THREE.Mesh(new THREE.TubeGeometry(curve, 7, 0.0035, 4, false), rayMaterial);
      ray.position.sub(root);
      pivot.add(ray);
    }
    group.add(pivot);
    pectoralPivots.push(pivot);
  }

  // Broad caudal fin with a rounded fork and central notch.
  const tail = new THREE.Group();
  tail.position.x = -1.04;
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0.04, -0.035);
  tailShape.bezierCurveTo(-0.08, -0.08, -0.25, -0.31, -0.42, -0.34);
  tailShape.quadraticCurveTo(-0.30, -0.12, -0.19, 0);
  tailShape.quadraticCurveTo(-0.30, 0.12, -0.42, 0.34);
  tailShape.bezierCurveTo(-0.25, 0.31, -0.08, 0.08, 0.04, 0.035);
  tailShape.closePath();
  const tailGeometry = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.035, bevelEnabled: true, bevelSegments: 2,
    bevelSize: 0.01, bevelThickness: 0.01, curveSegments: 16
  });
  const tailMesh = new THREE.Mesh(tailGeometry, finMaterial);
  tailMesh.position.z = -0.017;
  tailMesh.rotation.x = Math.PI / 2;
  tail.add(tailMesh);
  for (let i = -5; i <= 5; i++) {
    const t = i / 5;
    const endX = Math.abs(t) < 0.01 ? -0.19 : -0.40;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.02, t * 0.025, 0.025),
      new THREE.Vector3(endX * 0.5, t * 0.16, 0.04),
      new THREE.Vector3(endX, t * 0.34, 0.02)
    );
    tail.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.003, 4, false), rayMaterial));
  }
  group.add(tail);

  // Blunt, downturned carp mouth, fleshy lips and two barbel pairs on each side.
  const snout = new THREE.Mesh(
    new THREE.SphereGeometry(1, 18, 12),
    new THREE.MeshStandardMaterial({ color: "#a38a5e", roughness: 0.64 })
  );
  snout.scale.set(0.19, 0.14, 0.20);
  snout.position.set(1.00, -0.035, 0);
  group.add(snout);
  const mouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 8),
    new THREE.MeshStandardMaterial({ color: "#30271d", roughness: 0.9 })
  );
  mouth.scale.set(1.25, 0.42, 1.3);
  mouth.position.set(1.105, -0.105, 0);
  group.add(mouth);
  const barbelMaterial = new THREE.MeshStandardMaterial({ color: "#c0a274", roughness: 0.7 });
  for (const side of [-1, 1]) {
    for (let pair = 0; pair < 2; pair++) {
      const root = new THREE.Vector3(1.00 - pair * 0.055, -0.075, side * (0.085 + pair * 0.035));
      const tip = root.clone().add(new THREE.Vector3(0.08, -0.13 - pair * 0.025, side * 0.08));
      const mid = root.clone().lerp(tip, 0.55).add(new THREE.Vector3(0.02, -0.025, 0));
      const curve = new THREE.QuadraticBezierCurve3(root, mid, tip);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.008, 5, false), barbelMaterial));
    }
  }

  // Eye sockets and amber irises, positioned against the photographed head profile.
  for (const side of [-1, 1]) {
    const socket = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 14, 10),
      new THREE.MeshStandardMaterial({ color: "#28241d", roughness: 0.8 })
    );
    socket.position.set(0.76, 0.075, side * 0.225);
    group.add(socket);
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 14, 10),
      new THREE.MeshStandardMaterial({ color: "#c59a45", roughness: 0.38 })
    );
    eye.position.set(0.77, 0.077, side * 0.254);
    group.add(eye);
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.021, 12, 8),
      new THREE.MeshStandardMaterial({ color: "#080a08", roughness: 0.2 })
    );
    pupil.position.set(0.78, 0.078, side * 0.273);
    group.add(pupil);
  }

  return {
    group,
    update(time, speed = 1) {
      const shader = bodyMaterial.userData.shader;
      if (shader) shader.uniforms.uFishTime.value = time;
      const beat = time * (3.8 + speed * 1.8);
      tail.rotation.y = Math.sin(beat) * 0.24 * speed;
      tail.rotation.z = Math.sin(beat - 0.6) * 0.035 * speed;
      pectoralPivots.forEach((fin, i) => {
        fin.rotation.x = Math.sin(beat * 0.62 + i * Math.PI) * 0.13;
        fin.rotation.y = Math.sin(beat * 0.62 + i * Math.PI + 0.8) * 0.12;
      });
      pelvicPivots.forEach((fin, i) => {
        fin.rotation.x = Math.sin(beat * 0.5 + i * Math.PI) * 0.07;
      });
    }
  };
}
