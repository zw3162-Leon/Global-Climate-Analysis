import json
import subprocess

INPUT_GCS = "gs://climate-data2/output/yearly.json"
OUTPUT_GCS = "gs://climate-data2/yearly.json"

TMP_INPUT = "/tmp/yearly_raw.json"
TMP_OUTPUT = "/tmp/yearly.json"

if __name__ == "__main__":

    subprocess.run(
        ["gsutil", "cp", INPUT_GCS, TMP_INPUT],
        check=True
    )

    records = []
    with open(TMP_INPUT, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                records.append(json.loads(line))

    with open(TMP_OUTPUT, "w", encoding="utf-8") as f:
        json.dump(records, f, ensure_ascii=False, indent=2)

    subprocess.run(
        ["gsutil", "cp", TMP_OUTPUT, OUTPUT_GCS],
        check=True
    )