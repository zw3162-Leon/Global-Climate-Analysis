from pyspark.sql import SparkSession
from pyspark.sql.functions import *

spark = SparkSession.builder.appName("TrendAnalysis").getOrCreate()

df = spark.read.parquet(
    "gs://climate-data2/output/cleaned_data"
)

df = df.withColumn("year", year(col("date")))

yearly = (
    df.groupBy("station_id", "year")
      .agg(
          avg("temperature_2m_max").alias("avg_temp_max"),
          avg("temperature_2m_min").alias("avg_temp_min"),
          avg("temperature_2m_mean").alias("avg_temp_mean"),
          avg("precipitation").alias("avg_precip"),
          avg("snowfall").alias("avg_snowfall")
      )
)

yearly = yearly.select(
    "station_id",
    "year",
    "avg_temp_max",
    "avg_temp_min",
    "avg_temp_mean",
    "avg_precip",
    "avg_snowfall"
)

yearly.write.mode("overwrite").json(
    "gs://climate-data2/output/yearly_trends"
)

spark.stop()