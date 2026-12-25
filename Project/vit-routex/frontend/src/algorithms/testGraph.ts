
import { bfs, dfs, dijkstra } from "./graph";

const start = "Main Gate";
const destination = "Library";

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`);
  }

  console.log(`PASS: ${message}`);
}

function testRoute(
  name: string,
  result: ReturnType<typeof bfs>,
  start: string,
  destination: string
): void {
  assert(result.path.length > 0, `${name} finds a route`);
  assert(result.path[0] === start, `${name} starts correctly`);
  assert(
    result.path[result.path.length - 1] === destination,
    `${name} ends correctly`
  );
  assert(
    Number.isFinite(result.distance),
    `${name} returns a finite distance`
  );
  assert(
    result.visitedOrder.includes(destination),
    `${name} visits the destination`
  );
}

console.log("\n--- BFS ---");
const bfsResult = bfs(start, destination);
console.log(bfsResult);
testRoute("BFS", bfsResult, start, destination);

console.log("\n--- DFS ---");
const dfsResult = dfs(start, destination);
console.log(dfsResult);
testRoute("DFS", dfsResult, start, destination);

console.log("\n--- Dijkstra ---");
const dijkstraResult = dijkstra(start, destination);
console.log(dijkstraResult);
testRoute("Dijkstra", dijkstraResult, start, destination);

assert(
  dijkstraResult.distance <= bfsResult.distance,
  "Dijkstra's distance is no greater than BFS's distance"
);

console.log("\nAll basic tests passed!");
