"""Engine tests: protocol integrity is tested, not just code paths."""
import numpy as np
import pytest

import engine


@pytest.fixture(scope="module")
def small():
    data = engine.make_dataset(scale=0.08)
    pipe = engine.build_pipeline(data)
    return data, pipe


def test_zero_day_families_only_in_test():
    data = engine.make_dataset(scale=0.05)
    for split in ["train_normal", "val_normal", "test_normal",
                  "train_known", "test_known"]:
        assert not set(data[split]["family"]) & set(engine.ZERO_DAY_FAMILIES), split
    assert set(data["test_zero_day"]["family"]) == set(engine.ZERO_DAY_FAMILIES)


def test_dataset_shapes_and_labels():
    data = engine.make_dataset(scale=0.05)
    assert list(data["train_normal"].columns[:18]) == engine.FEATURES
    assert (data["train_normal"]["label"] == 0).all()
    assert (data["test_zero_day"]["label"] == 1).all()
    assert np.isfinite(data["test_zero_day"][engine.FEATURES]).all().all()


def test_threshold_from_validation_normal(small):
    data, pipe = small
    val = pipe.score_frame(data["val_normal"])["ensemble"]
    assert pipe.threshold == pytest.approx(
        float(np.quantile(val, 1 - engine.TARGET_FPR)), rel=1e-9)


def test_scores_finite_and_ordered(small):
    data, pipe = small
    normal = pipe.score_frame(data["test_normal"])["ensemble"]
    zero_day = pipe.score_frame(data["test_zero_day"])["ensemble"]
    assert np.isfinite(normal).all() and np.isfinite(zero_day).all()
    # Zero-day traffic must score more anomalous than normal on average.
    assert zero_day.mean() > normal.mean()


def test_evaluate_structure(small):
    data, pipe = small
    results, _ = engine.evaluate(pipe, data)
    for key in ["operating_point", "known", "zero_day", "families",
                "detectors", "ablation", "alert_burden", "latency"]:
        assert key in results
    assert set(results["families"]) == set(
        engine.KNOWN_FAMILIES + engine.ZERO_DAY_FAMILIES)
    for fam in results["families"].values():
        lo, hi = fam["ensemble_ci95"]
        assert lo <= fam["ensemble_detection"] <= hi + 0.05


def test_bundle_roundtrip_and_score_one(small, tmp_path):
    data, pipe = small
    path = engine.save_bundle(pipe, data, tmp_path / "model.pkl")
    bundle = engine.load_bundle(path)
    flow = data["test_zero_day"][engine.FEATURES].median().to_dict()
    out = engine.score_one(bundle, flow)
    assert set(out) >= {"anomaly_score", "threshold", "alert", "severity",
                        "detector_percentiles", "top_deviating_features",
                        "provenance"}
    assert out["provenance"]["training_data"].startswith("synthetic")
    assert len(out["top_deviating_features"]) == 4
