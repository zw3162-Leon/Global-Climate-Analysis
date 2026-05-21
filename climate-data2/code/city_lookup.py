import json
from pyspark.sql import SparkSession
from pyspark.sql.functions import *
from pyspark.sql.types import *

spark = SparkSession.builder.appName(
    "CityLookupBuilder"
).getOrCreate()

INPUT_PATH = "gs://climate-data2/stations/ghcnd-stations.txt"
OUTPUT_PATH = "gs://climate-data2/output/cities_lookup.json"

raw_text = spark.read.text(INPUT_PATH)

stations = raw_text.select(
    trim(substring(col("value"), 1, 11)).alias("station_id"),
    trim(substring(col("value"), 42, 30)).alias("city")
)

stations = stations.filter(
    col("station_id").isNotNull() &
    (length(col("station_id")) > 0) &
    col("city").isNotNull() &
    (length(col("city")) > 0)
)

lookup_df = (
    stations
    .groupBy("city")
    .agg(sort_array(collect_set("station_id")).alias("stations"))
    .orderBy("city")
)

lookup_list = [
    {
        "city": row["city"],
        "stations": row["stations"]
    }
    for row in lookup_df.collect()
]

with open("/tmp/cities_lookup.json", "w") as f:
    json.dump(lookup_list, f, indent=2)

spark.sparkContext._jsc.hadoopConfiguration().set(
    "fs.gs.impl",
    "com.google.cloud.hadoop.fs.gcs.GoogleHadoopFileSystem"
)

import subprocess
subprocess.run([
    "gsutil",
    "cp",
    "/tmp/cities_lookup.json",
    OUTPUT_PATH
], check=True)

spark.stop()
