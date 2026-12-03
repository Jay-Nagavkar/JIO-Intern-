import { useState } from "react";

const MINUTES_PER_BLOCK = 25;
const MAX_BLOCKS = 12;

export function FocusCounterCard() {
  const [blocks, setBlocks] = useState<number>(2);

  function handleIncrement(): void {
    setBlocks(prev => Math.min(prev + 1, MAX_BLOCKS));
  }

  function handleAddSprintTriple(): void {
    setBlocks(prev => Math.min(prev + 1, MAX_BLOCKS));
    setBlocks(prev => Math.min(prev + 1, MAX_BLOCKS));
    setBlocks(prev => Math.min(prev + 1, MAX_BLOCKS));
  }

  function handleDecrement(): void {
    setBlocks(prev => Math.max(prev - 1, 0));
  }

  function handleReset(): void {
    setBlocks(0);
  }

  const totalMinutes = blocks * MINUTES_PER_BLOCK;

  return (
    <section className="card-surface" aria-labelledby="focus-heading">
      <div className="section-top">
        <h2 id="focus-heading" className="section-title">Deep-Work Focus Block Counter</h2>
        <span className="metric-label">Max {MAX_BLOCKS} blocks / day</span>
      </div>

      <div className="counter-display">
        <div className="metric-group">
          <span className="metric-value">{blocks} {blocks === 1 ? "block" : "blocks"}</span>
          <span className="metric-label">Logged focus time: {totalMinutes} minutes</span>
        </div>

        <div className="button-row">  
          <button
            type="button"
            className="btn"
            onClick={handleDecrement}
            disabled={blocks === 0}
          >
            -1 Block
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleIncrement}
            disabled={blocks >= MAX_BLOCKS}
          >
            +1 Block
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleAddSprintTriple}
            disabled={blocks >= MAX_BLOCKS}
          >
            +3 Batch
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleReset}
            disabled={blocks === 0}
          >
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}