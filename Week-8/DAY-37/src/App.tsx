import { ReleaseChecklist } from "./components/ReleaseChecklist.tsx";
import type { ReleaseGate } from "./types.ts";

const DEFAULT_GATES: readonly ReleaseGate[] = [
  {
    id: "gate-1",
    title: "Strict TypeScript build passes",
    owner: "Jay",
    passed: true
  },
  {
    id: "gate-2",
    title: "Component user interactions verified",
    owner: "Vedant",
    passed: false
  }
];

export function App() {
  return <ReleaseChecklist initialGates={DEFAULT_GATES} />;
}

export default App;