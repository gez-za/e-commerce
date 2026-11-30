/**
 * Renders product imagery from the GLB models (headless Chromium + WebGL).
 *
 * Output: public/images/products/<model>-<view>.webp (1600x1600, transparent)
 * Views: profil, trois-quarts, haut, derriere
 *
 * Usage: node scripts/render-product-images.mjs [--models colorway-01,colorway-02]
 */
import { createServer } from "node:http";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MODELS_DIR = path.join(ROOT, "public", "models");
const OUT_DIR = path.join(ROOT, "public", "images", "products");
const PORT = Number(process.env.RENDER_PORT || 4319);

const VIEWS = [
  { name: "profil", azimuth: 90, elevation: 4 },
  { name: "trois-quarts", azimuth: 42, elevation: 14 },
  { name: "haut", azimuth: 25, elevation: 50 },
  { name: "derriere", azimuth: -135, elevation: 8 },
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".css": "text/css",
  ".glb": "model/gltf-binary",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const PAGE = `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><title>NGOÀ render</title></head>
<body style="margin:0;background:#f2f2f2">
<script type="importmap">
{
  "imports": {
    "three": "/node_modules/three/build/three.module.js",
    "three/addons/": "/node_modules/three/examples/jsm/"
  }
}
</script>
<script type="module">
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const SIZE = 1600;

const canvas = document.createElement("canvas");
canvas.width = SIZE;
canvas.height = SIZE;
document.body.appendChild(canvas);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(SIZE, SIZE, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping ?? THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 1;

const key = new THREE.DirectionalLight(0xffffff, 2.4);
key.position.set(4, 7, 5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -2;
key.shadow.camera.right = 2;
key.shadow.camera.top = 2;
key.shadow.camera.bottom = -2;
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 20;
key.shadow.bias = -0.0004;
key.shadow.radius = 4;
scene.add(key);

const fill = new THREE.DirectionalLight(0xffffff, 0.55);
fill.position.set(-5, 3, 2);
scene.add(fill);

const rim = new THREE.DirectionalLight(0xffffff, 0.8);
rim.position.set(-1, 3, -6);
scene.add(rim);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.ShadowMaterial({ opacity: 0.22 }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.4;
ground.receiveShadow = true;
scene.add(ground);

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

function normalize(root) {
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) throw new Error("Boîte vide");
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = 1 / maxDim;

  const holder = new THREE.Group();
  holder.scale.setScalar(scale);
  holder.position.copy(center).multiplyScalar(-scale);
  holder.add(root);
  scene.add(holder);
  return holder;
}

function placeCamera(view) {
  const az = (view.azimuth * Math.PI) / 180;
  const el = (view.elevation * Math.PI) / 180;
  const distance = 2.45;
  camera.position.set(
    distance * Math.cos(el) * Math.sin(az),
    distance * Math.sin(el),
    distance * Math.cos(el) * Math.cos(az),
  );
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
}

window.__render = async (modelUrl, views) => {
  const gltf = await loader.loadAsync(modelUrl);
  const root = gltf.scene;
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = false;
      if (obj.material) {
        obj.material.envMapIntensity = 1;
      }
    }
  });
  const holder = normalize(root);

  const shots = [];
  for (const view of views) {
    placeCamera(view);
    renderer.render(scene, camera);
    shots.push({ name: view.name, dataUrl: canvas.toDataURL("image/webp", 0.92) });
  }

  scene.remove(holder);
  root.traverse((obj) => {
    if (obj.isMesh) obj.geometry?.dispose?.();
  });
  return shots;
};

window.__ready = true;
</script>
</body>
</html>`;

function startServer() {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
      if (url.pathname === "/render.html") {
        res.writeHead(200, { "content-type": MIME[".html"] });
        res.end(PAGE);
        return;
      }
      const decoded = decodeURIComponent(url.pathname);
      const filePath = path.join(ROOT, decoded);
      if (!filePath.startsWith(ROOT)) {
        res.writeHead(403).end();
        return;
      }
      const data = await readFile(filePath);
      res.writeHead(200, {
        "content-type": MIME[path.extname(filePath)] || "application/octet-stream",
        "cache-control": "no-store",
      });
      res.end(data);
    } catch {
      res.writeHead(404).end("not found");
    }
  });
  return new Promise((resolve) => server.listen(PORT, "127.0.0.1", () => resolve(server)));
}

async function main() {
  const onlyArg = process.argv.find((a) => a.startsWith("--models="));
  const only = onlyArg ? onlyArg.split("=")[1].split(",") : null;

  const files = (await readdir(MODELS_DIR))
    .filter((f) => f.endsWith(".glb"))
    .filter((f) => (only ? only.includes(f.replace(/\.glb$/, "")) : true))
    .sort();

  if (files.length === 0) {
    console.error("Aucun modèle GLB trouvé dans public/models");
    process.exit(1);
  }

  await mkdir(OUT_DIR, { recursive: true });
  const server = await startServer();
  console.log(`Serveur sur http://127.0.0.1:${PORT} (${files.length} modèles)`);

  const { chromium } = await import("playwright");
  const browser = await chromium.launch({
    channel: "chrome",
    args: [
      "--no-sandbox",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
      "--enable-webgl",
    ],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(180000);

  await page.goto(`http://127.0.0.1:${PORT}/render.html`, { waitUntil: "load" });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });

  let total = 0;
  for (const file of files) {
    const slug = file.replace(/\.glb$/, "");
    const started = Date.now();
    const shots = await page.evaluate(
      async ({ modelUrl, views }) => {
        try {
          return { ok: true, shots: await window.__render(modelUrl, views) };
        } catch (error) {
          return { ok: false, error: String(error?.message || error) };
        }
      },
      { modelUrl: `/public/models/${file}`, views: VIEWS },
    );

    if (!shots.ok) {
      console.error(`${slug}: ÉCHEC — ${shots.error}`);
      continue;
    }

    for (const shot of shots.shots) {
      const base64 = shot.dataUrl.split(",")[1];
      const outPath = path.join(OUT_DIR, `${slug}-${shot.name}.webp`);
      await writeFile(outPath, Buffer.from(base64, "base64"));
      total += 1;
    }
    console.log(`${slug}: ${shots.shots.length} vues (${((Date.now() - started) / 1000).toFixed(1)}s)`);
  }

  await browser.close();
  server.close();
  console.log(`${total} images écrites dans public/images/products`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
