#!/usr/bin/env python3
import importlib.util
import shutil
from pathlib import Path

MODULES = [
    "annotated_types",
    "anyio",
    "click",
    "fastapi",
    "greenlet",
    "h11",
    "idna",
    "pydantic",
    "pydantic_core",
    "psycopg",
    "psycopg_binary",
    "sqlalchemy",
    "starlette",
    "typing_extensions",
    "typing_inspection",
    "uvicorn",
]

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "vendor"
SITE_PACKAGES = Path(importlib.util.find_spec("fastapi").origin).parent.parent
EXTRA_PATHS = ["psycopg_binary.libs"]


def copy_module(name: str) -> None:
    spec = importlib.util.find_spec(name)
    if spec is None:
        raise RuntimeError(f"module not found: {name}")

    if spec.origin and spec.origin.endswith(".py") and spec.submodule_search_locations is None:
        src = Path(spec.origin)
        shutil.copy2(src, TARGET / src.name)
        return

    if spec.submodule_search_locations:
        src = Path(list(spec.submodule_search_locations)[0])
        dst = TARGET / src.name
        if dst.exists():
            shutil.rmtree(dst)
        shutil.copytree(src, dst)
        return

    raise RuntimeError(f"unsupported module layout: {name}")


def main() -> None:
    if TARGET.exists():
        shutil.rmtree(TARGET)
    TARGET.mkdir(parents=True, exist_ok=True)

    for module in MODULES:
        copy_module(module)

    for rel in EXTRA_PATHS:
        src = SITE_PACKAGES / rel
        if not src.exists():
            continue
        dst = TARGET / src.name
        if src.is_dir():
            shutil.copytree(src, dst, dirs_exist_ok=True)
        else:
            shutil.copy2(src, dst)

    for module in MODULES:
        patterns = {
            f"{module}-*.dist-info",
            f"{module.replace('_', '-')}-*.dist-info",
        }
        for pattern in patterns:
            for src in SITE_PACKAGES.glob(pattern):
                dst = TARGET / src.name
                if src.is_dir():
                    shutil.copytree(src, dst, dirs_exist_ok=True)


if __name__ == "__main__":
    main()
