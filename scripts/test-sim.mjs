// Logic checks for the lab simulation engines. Run: node scripts/test-sim.mjs
// (compiles src/lib/sim.ts to a temp dir first)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync("npx tsc src/lib/sim.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-simtest", { stdio: "inherit" });
const sim = createRequire(import.meta.url)("/tmp/ai-teacher-simtest/sim.js");
let fail = 0;
const check = (name, cond, extra = "") => { console.log(cond ? "OK " : "FAIL", name, extra); if (!cond) fail++; };

// MLP learns XOR
{
  const train = sim.makeDataset("xor", 160, 7), val = sim.makeDataset("xor", 120, 99);
  const net = new sim.MLP([8], "tanh", 3);
  let loss = 9; for (let e = 0; e < 400; e++) loss = net.trainEpoch(train, 0.8);
  check("MLP XOR val acc > 0.9", net.accuracy(val) > 0.9, `acc=${net.accuracy(val).toFixed(3)} loss=${loss.toFixed(3)}`);
}
// MLP circles + overfit gap with label noise and big net
{
  const train = sim.makeDataset("circles", 80, 5, 0.2), val = sim.makeDataset("circles", 300, 6);
  const net = new sim.MLP([16, 16], "tanh", 1);
  for (let e = 0; e < 1500; e++) net.trainEpoch(train, 1.0);
  check("MLP circles train>val (noise overfit)", net.accuracy(train) > net.accuracy(val),
    `train=${net.accuracy(train).toFixed(3)} val=${net.accuracy(val).toFixed(3)}`);
}
// GD converges at lr=0.1, diverges at lr=0.3 (threshold 2/K=0.2)
{
  let [x, y] = [2.5, 1.2]; for (let i = 0; i < 200; i++) [x, y] = sim.gdStep(x, y, 0.1);
  check("GD lr=0.1 converges", sim.gdLoss(x, y) < 1e-6, `loss=${sim.gdLoss(x, y).toExponential(2)}`);
  let [x2, y2] = [2.5, 1.2]; for (let i = 0; i < 60; i++) [x2, y2] = sim.gdStep(x2, y2, 0.3);
  check("GD lr=0.3 diverges", sim.gdLoss(x2, y2) > 100, `loss=${sim.gdLoss(x2, y2).toExponential(2)}`);
}
// KNN
{
  const train = [{a:0,b:0,label:0},{a:1,b:0,label:0},{a:10,b:10,label:1},{a:11,b:10,label:1}];
  const r = sim.knnClassify(train, {a:10.4,b:9.6}, 3, {scale:false, metric:"euclidean", weighted:false});
  check("KNN classifies cluster 1", r.label === 1 && r.neighbors.length === 3);
  const r2 = sim.knnClassify(train, {a:0.4,b:0.4}, 1, {scale:true, metric:"manhattan", weighted:true});
  check("KNN classifies cluster 0", r2.label === 0);
}
// Convolution: identity kernel, edge kernel on vertical step
{
  const img = [[0,0,1],[0,0,1],[0,0,1]];
  const id = sim.convolve(img, [[0,0,0],[0,1,0],[0,0,0]]);
  check("conv identity", JSON.stringify(id) === JSON.stringify(img));
  const edge = sim.convolve(img, [[-1,0,1],[-1,0,1],[-1,0,1]]);
  check("conv vertical edge center = 3", edge[1][1] === 3, `got ${edge[1][1]}`);
}
// Attention: weights sum to 1, causal mask zeroes future
{
  const E = [[1,0],[0,1],[1,1]], I = [[1,0],[0,1]];
  const a = sim.attention(E, I, I, I, true);
  check("attention rows sum to 1", a.weights.every(r => Math.abs(r.reduce((s,v)=>s+v,0)-1) < 1e-9));
  check("causal mask", a.weights[0][1] < 1e-6 && a.weights[0][2] < 1e-6);
}
// Diffusion endpoints
{
  const x0 = [[1,-1],[-1,1]], noise = sim.noiseGrid(2, 5);
  const at0 = sim.diffuse(x0, noise, 0), at1 = sim.diffuse(x0, noise, 1);
  check("diffusion t=0 is x0", JSON.stringify(at0) === JSON.stringify(x0));
  check("diffusion t=1 is noise", Math.abs(at1[0][0] - noise[0][0]) < 1e-9);
}
console.log(fail ? `\n${fail} FAILURES` : "\nALL SIM CHECKS OK");
process.exit(fail ? 1 : 0);
