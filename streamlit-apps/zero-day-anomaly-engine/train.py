"""Train the production bundle and regenerate evaluation artefacts.

Usage:  python train.py [--scale 1.0]
Outputs: model.pkl, results.json, plots/*.png
"""
import argparse
from pathlib import Path

import engine

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--scale", type=float, default=1.0,
                    help="dataset scale (1.0 = full final-year run)")
    args = ap.parse_args()
    here = Path(__file__).resolve().parent
    data = engine.make_dataset(scale=args.scale)
    pipe = engine.build_pipeline(data)
    engine.save_bundle(pipe, data, here / "model.pkl")
    results = engine.run_all(here)  # full evaluation + plots + results.json
    engine.print_summary(results)
    print(f"Saved {here / 'model.pkl'}")
