import json
import subprocess
import sys
import time
import urllib.request

BASE = "http://127.0.0.1:3000"


def post_json(path, payload):
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as response:
        return json.loads(response.read())


def get_json(path):
    with urllib.request.urlopen(BASE + path, timeout=30) as response:
        return json.loads(response.read())


def run_job(url, quality="best", compat=False, label="", cancel_after=None, timeout=300):
    print(f"\n=== {label or url} | quality={quality} compat={compat} ===")
    job = post_json("/api/jobs", {"url": url, "quality": quality, "compat": compat})
    job_id = job["id"]
    started = time.time()
    cancelled = False

    while time.time() - started < timeout:
        state = get_json(f"/api/jobs/{job_id}")
        print(
            f"  {state['status']:<8} {state['stage']:<12} {state['progress']:5.1f}%"
            f"  speed={state['speed']}  eta={state['eta']}"
            f"  {state['downloaded']}/{state['total']}"
            + (f"  ERR={state['error']}" if state["error"] else "")
        )

        if cancel_after and not cancelled and time.time() - started > cancel_after:
            req = urllib.request.Request(BASE + f"/api/jobs/{job_id}", method="DELETE")
            with urllib.request.urlopen(req, timeout=20) as response:
                print("  CANCELED ->", json.loads(response.read())["status"])
            cancelled = True
            break

        if state["status"] == "ready":
            path = f"/tmp/job-{job_id[:8]}.bin"
            with urllib.request.urlopen(BASE + f"/api/jobs/{job_id}/file", timeout=120) as response:
                headers = dict(response.headers)
                data = response.read()
            with open(path, "wb") as handle:
                handle.write(data)
            print("  FILE:", headers.get("content-disposition"))
            print("  SIZE:", len(data), "bytes")
            probe = subprocess.run(
                ["ffprobe", "-v", "error", "-show_entries",
                 "format=duration:stream=codec_type,codec_name,width,height",
                 "-of", "csv=p=0", path],
                capture_output=True, text=True,
            )
            print("  PROBE:", probe.stdout.strip().replace("\n", " | "))
            return True

        if state["status"] in ("error", "canceled"):
            return state["status"] == "canceled"
        time.sleep(1.5)

    print("  TIMEOUT waiting for job")
    return False


if __name__ == "__main__":
    cases = json.loads(sys.argv[1])
    results = []
    for case in cases:
        results.append((case.get("label", case["url"]), run_job(**case)))
    print("\n=== SUMMARY ===")
    for label, ok in results:
        print(f"{'PASS' if ok else 'FAIL'}  {label}")
