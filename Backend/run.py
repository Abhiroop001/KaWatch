import os
import sys

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
try:
    import google.protobuf.runtime_version
    google.protobuf.runtime_version.ValidateProtobufRuntimeVersion = lambda *args, **kwargs: None
except Exception:
    pass

import uvicorn


def main():
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", 8000))
    reload_flag = os.getenv("RELOAD", "False").lower() in ("true", "1", "yes")

    print("\n" + "=" * 64)
    print(">> KaWatch Rockfall AI Backend Server (FastAPI + PyTorch GPU)")
    print(f">> API Address  : http://{host}:{port}")
    print(f">> Swagger Docs : http://{host}:{port}/docs")
    print(f">> Health Check : http://{host}:{port}/api/health")
    print("=" * 64 + "\n")

    uvicorn.run("main:app", host=host, port=port, reload=reload_flag, log_level="info")


if __name__ == "__main__":
    main()
