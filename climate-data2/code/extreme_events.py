from pyspark.sql import SparkSession
from pyspark.sql.functions import *
from pyspark.sql.window import Window

spark = SparkSession.builder.appName(
    "ExtremeEventsCityYearlySummary"
).getOrCreate()


df = spark.read.parquet(
    "gs://climate-data2/output/cleaned_data"
)

df = df.withColumn("year", year(col("date")))
df = df.withColumn("month", month(col("date")))

df = df.withColumn("extreme_heat", col("temperature_2m_max") > 40)
df = df.withColumn("extreme_cold", col("temperature_2m_min") < -20)
df = df.withColumn("heavy_rain", col("precipitation") > 25)
df = df.withColumn("heavy_snow", col("snowfall") > 40)

w = Window.partitionBy("station_id").orderBy("date")
df = df.withColumn("prev_TMAX", lag("temperature_2m_max").over(w))
df = df.withColumn(
    "temp_spike",
    abs(col("temperature_2m_max") - col("prev_TMAX")) >= 10
)

station_year = df.groupBy(
    "station_id", "year", "latitude", "longitude", "elevation"
).agg(
    sum(col("extreme_heat").cast("int")).alias("extreme_heat_days"),
    sum(col("extreme_cold").cast("int")).alias("extreme_cold_days"),
    sum(col("heavy_rain").cast("int")).alias("heavy_rain_days"),
    sum(col("heavy_snow").cast("int")).alias("heavy_snow_days"),
    sum(col("temp_spike").cast("int")).alias("temp_spike_days"),
    avg("temperature_2m_max").alias("avg_yearly_tmax"),
    avg("temperature_2m_min").alias("avg_yearly_tmin")
)

city_year = station_year.groupBy(
    "year", "latitude", "longitude", "elevation"
).agg(
    first("station_id").alias("station_id"),
    sum("extreme_heat_days").alias("extreme_heat_days"),
    sum("extreme_cold_days").alias("extreme_cold_days"),
    sum("heavy_rain_days").alias("heavy_rain_days"),
    sum("heavy_snow_days").alias("heavy_snow_days"),
    sum("temp_spike_days").alias("temp_spike_days"),
    avg("avg_yearly_tmax").alias("avg_yearly_tmax"),
    avg("avg_yearly_tmin").alias("avg_yearly_tmin")
)

city_year.write.mode("overwrite").json(
    "gs://climate-data2/output/extreme_summary"
)

spark.stop()