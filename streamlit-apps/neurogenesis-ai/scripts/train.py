#!/usr/bin/env python3
"""Train the full pipeline and write the model artifact.

Usage: python3 scripts/train.py [--generations 14] [--fast]
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.config import Config  # noqa: E402
from app.ml import train_bundle  # noqa: E402
from app.store import Store  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--generations", type=int, default=14)
    ap.add_argument("--fast", action="store_true",
                    help="skip evolution (known champion genome), seconds")
    args = ap.parse_args()
    bundle = train_bundle(generations=args.generations, fast=args.fast)
    bundle.save(Config.model_path)
    Store(Config.db_path).log_training(bundle.report)
    print(json.dumps(bundle.report, indent=2))
    print(f"\nModel artifact written to {Config.model_path}")


if __name__ == "__main__":
    main()
