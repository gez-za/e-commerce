/**
 * Splits the source "pack of 12" GLB into one optimized GLB per colorway.
 *
 * Source: nike_air_force_1_pack_of_12.glb (97 MB, kept out of git)
 * Output: public/models/colorway-XX.glb (~0.2 MB each, WebP textures + meshopt)
 *
 * Requires one-off dev dependencies:
 *   npm i -D @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions sharp meshoptimizer
 *
 * Usage: node scripts/split-models.mjs [0 1 2 ...]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "nike_air_force_1_pack_of_12.glb");
const OUT_DIR = path.join(ROOT, "public", "models");

async function loadDeps() {
  try {
    const [{ NodeIO }, { ALL_EXTENSIONS }, { dedup, meshopt, prune, textureCompress }, { MeshoptDecoder, MeshoptEncoder }, sharp] =
      await Promise.all([
        import("@gltf-transform/core"),
        import("@gltf-transform/extensions"),
        import("@gltf-transform/functions"),
        import("meshoptimizer"),
        import("sharp"),
      ]);
    return { NodeIO, ALL_EXTENSIONS, dedup, meshopt, prune, textureCompress, MeshoptDecoder, MeshoptEncoder, sharp: sharp.default ?? sharp };
  } catch (error) {
    console.error("Dépendances manquantes. Installez :");
    console.error("npm i -D @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions sharp meshoptimizer");
    console.error(error.message);
    process.exit(1);
  }
}

const { NodeIO, ALL_EXTENSIONS, dedup, meshopt, prune, textureCompress, MeshoptDecoder, MeshoptEncoder, sharp } =
  await loadDeps();

if (!fs.existsSync(SRC)) {
  console.error(`Source introuvable : ${SRC}`);
  process.exit(1);
}

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

async function splitColorway(index) {
  const doc = await io.read(SRC);
  const root = doc.getRoot();
  const scene = root.listScenes()[0];
  const materials = root.listMaterials();

  const targetMat = materials[index];
  if (!targetMat) throw new Error(`Aucun matériau à l'index ${index}`);

  const partNodes = root.listNodes().filter((node) => {
    const mesh = node.getMesh();
    return mesh && mesh.listPrimitives().some((prim) => prim.getMaterial() === targetMat);
  });
  if (partNodes.length === 0) throw new Error(`Aucun maillage pour ${targetMat.getName()}`);

  for (const animation of root.listAnimations()) animation.dispose();

  const parent = partNodes[0].getParentNode();
  const wrapper = doc.createNode("model-root").setMatrix(
    parent
      ? parent.getWorldMatrix()
      : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  );
  for (const part of partNodes) wrapper.addChild(part);
  scene.addChild(wrapper);

  const keep = new Set([wrapper, ...partNodes]);
  for (const node of [...root.listNodes()]) {
    if (keep.has(node)) continue;
    try {
      node.dispose();
    } catch {
      // déjà supprimé avec un ancêtre
    }
  }

  await doc.transform(
    dedup(),
    prune(),
    textureCompress({ encoder: sharp, targetFormat: "webp", quality: 85, resize: [1536, 1536] }),
    meshopt({ encoder: MeshoptEncoder, level: "high" }),
    dedup(),
  );

  const outPath = path.join(OUT_DIR, `colorway-${String(index + 1).padStart(2, "0")}.glb`);
  await io.write(outPath, doc);
  const size = fs.statSync(outPath).size;

  const verify = await io.read(outPath);
  return {
    outPath,
    size,
    meshes: verify.getRoot().listMeshes().length,
    textures: verify.getRoot().listTextures().length,
  };
}

fs.mkdirSync(OUT_DIR, { recursive: true });
await MeshoptEncoder.ready;

const argIndices = process.argv.slice(2).map(Number).filter((n) => Number.isInteger(n));
const indices = argIndices.length > 0 ? argIndices : Array.from({ length: 12 }, (_, i) => i);

for (const i of indices) {
  const started = Date.now();
  const result = await splitColorway(i);
  console.log(
    `colorway ${i + 1}: ${(result.size / 1024 / 1024).toFixed(2)} MB, meshes=${result.meshes}, textures=${result.textures} (${((Date.now() - started) / 1000).toFixed(1)}s)`,
  );
}
console.log("Terminé");
