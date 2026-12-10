"""Bundle the shared game with an official Electron Windows x64 distribution."""

import argparse
import hashlib
from pathlib import Path, PurePosixPath
from shutil import copyfileobj
from zipfile import ZIP_DEFLATED, ZipFile

DESKTOP = Path(__file__).resolve().parent
PROJECT = DESKTOP.parent
APP_MAIN = PROJECT / "app" / "src" / "main"
BUNDLE = PurePosixPath("Flappy VW")
APP = BUNDLE / "resources" / "app"


def checksum(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def build(runtime_path, output_path, expected_checksum):
    if checksum(runtime_path) != expected_checksum.lower():
        raise ValueError("The Electron archive does not match the expected SHA-256.")
    with ZipFile(runtime_path) as runtime:
        if "electron.exe" not in runtime.namelist():
            raise ValueError("Expected the official Electron Windows x64 archive.")
        with ZipFile(output_path, "w", ZIP_DEFLATED, compresslevel=3) as output:
            for entry in runtime.infolist():
                source_path = PurePosixPath(entry.filename)
                if entry.is_dir() or source_path.name == "default_app.asar":
                    continue
                target = BUNDLE / ("Flappy VW.exe" if entry.filename == "electron.exe" else source_path)
                with runtime.open(entry) as source, output.open(str(target), "w") as destination:
                    copyfileobj(source, destination)
            for name in ("package.json", "main.cjs"):
                output.write(DESKTOP / name, APP / name)
            output.write(APP_MAIN / "res" / "drawable" / "launcher.png", APP / "icon.png")
            for asset in sorted((APP_MAIN / "assets").rglob("*")):
                if asset.is_file():
                    output.write(asset, APP / asset.relative_to(APP_MAIN).as_posix())
            output.write(DESKTOP / "ЗАПУСК.txt", BUNDLE / "ЗАПУСК.txt")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("runtime", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("sha256", help="SHA-256 from the official Electron release")
    args = parser.parse_args()
    build(args.runtime, args.output, args.sha256)
