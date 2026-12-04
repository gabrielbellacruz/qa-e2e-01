-- Total de corridas de táxi por dia (pela data de embarque).
SELECT
  CAST(tpep_pickup_datetime AS DATE) AS dia,
  DATE_FORMAT(CAST(tpep_pickup_datetime AS DATE), 'dd/MM/yyyy') AS dia_formatado,
  COUNT(*) AS total_corridas
FROM samples.nyctaxi.trips
WHERE tpep_pickup_datetime IS NOT NULL
GROUP BY CAST(tpep_pickup_datetime AS DATE)
ORDER BY dia
LIMIT 1000
