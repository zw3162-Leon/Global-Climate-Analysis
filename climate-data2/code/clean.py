from pyspark.sql import SparkSession
from pyspark.sql.functions import *
from pyspark.sql import functions as F

spark = SparkSession.builder.appName(
    "ClimateClean-Final-Schema"
).getOrCreate()

raw = spark.read.csv(
    "gs://climate-data2/noaa_years/*.csv.gz",
    header=False,
    inferSchema=True
).toDF(
    "station",
    "date",
    "elem",
    "value",
    "mflag",
    "qflag",
    "sflag",
    "obstime"
)

clean = raw.withColumn("value", col("value").cast("int"))
clean = clean.withColumn(
    "value",
    when(col("value") <= -9000, None).otherwise(col("value"))
)
clean = clean.filter(col("value").isNotNull())

clean = clean.withColumn(
    "value",
    when(
        col("elem").isin(
            "TMAX", "TMIN", "TAVG",
            "PRCP", "SNOW", "SNWD"
        ),
        col("value") / 10.0
    ).otherwise(col("value"))
)

agg_df = (
    clean
    .groupBy("station", "date")
    .agg(
        F.max(when(col("elem") == "TMAX", col("value")))
            .alias("temperature_2m_max"),
        F.max(when(col("elem") == "TMIN", col("value")))
            .alias("temperature_2m_min"),
        F.max(when(col("elem") == "TAVG", col("value")))
            .alias("temperature_avg_from_noaa"),
        F.max(when(col("elem") == "PRCP", col("value")))
            .alias("precipitation"),
        F.max(when(col("elem") == "SNOW", col("value")))
            .alias("snowfall"),
        F.max(when(col("elem") == "SNWD", col("value")))
            .alias("snow_depth")
    )
)

agg_df = (
    agg_df
    .withColumn(
        "temperature_2m_mean",
        when(
            col("temperature_avg_from_noaa").isNotNull(),
            col("temperature_avg_from_noaa")
        ).otherwise(
            (col("temperature_2m_max") + col("temperature_2m_min")) / 2
        )
    )
    .withColumn("date", to_date(col("date"), "yyyyMMdd"))
)

stations_raw = spark.read.text(
    "gs://climate-data2/stations/ghcnd-stations.txt"
)

stations = (
    stations_raw
    .withColumn("station", trim(substring(col("value"), 1, 11)))
    .withColumn("latitude", substring(col("value"), 13, 8).cast("double"))
    .withColumn("longitude", substring(col("value"), 22, 9).cast("double"))
    .withColumn("elevation", substring(col("value"), 32, 6).cast("double"))
    .withColumn("name", trim(substring(col("value"), 42, 30)))
    .select(
        "station",
        "latitude",
        "longitude",
        "elevation",
        "name"
    )
)

joined = agg_df.join(stations, on="station", how="left")

joined = joined.withColumnRenamed("station", "station_id")

joined = (
    joined
    .withColumn("relative_humidity_2m_mean", lit(None).cast("float"))
    .withColumn("weathercode", lit(None).cast("int"))
)

final_df = joined.select(
    "station_id",
    "latitude",
    "longitude",
    "elevation",
    "date",
    "temperature_2m_max",
    "temperature_2m_min",
    "temperature_2m_mean",
    "precipitation",
    "snowfall",
    "snow_depth",
    "relative_humidity_2m_mean",
    "weathercode"
)


final_df.write.mode("overwrite").parquet(
    "gs://climate-data2/output/cleaned_data"
)

spark.stop()