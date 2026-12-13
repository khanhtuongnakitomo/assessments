# Creates (or resets) the practice databases. Use -Reset to replace all three local databases.
#   pvfc     lecture-style tables   (customerid, productstandardprice ...)
#   pvfc_ca  class-activity tables  (customer_id, standard_price ...)
#   sandbox  empty, for CREATE TABLE / INSERT practice (weeks 2 and 5)
param([switch]$Reset)
$ErrorActionPreference = 'Stop'
if (-not $Reset) { throw 'Use -Reset only to drop and recreate pvfc, pvfc_ca and sandbox on localhost.' }
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

$bin = Get-ChildItem 'C:\Program Files\PostgreSQL\*\bin\psql.exe' -ErrorAction SilentlyContinue |
       Sort-Object FullName -Descending | Select-Object -First 1
if (-not $bin) { throw 'PostgreSQL is not installed (C:\Program Files\PostgreSQL\<version>\bin\psql.exe not found).' }
$psql = $bin.FullName

$env:PGCLIENTENCODING = 'UTF8'
$env:PGOPTIONS = '-c client_min_messages=warning'
$common = @('-X', '-q', '-h', 'localhost', '-p', '5432', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1')

foreach ($db in 'pvfc', 'pvfc_ca', 'sandbox') {
    & $psql @common -d postgres -c "DROP DATABASE IF EXISTS $db WITH (FORCE);" | Out-Null
    & $psql @common -d postgres -c "CREATE DATABASE $db;" | Out-Null
    if ($LASTEXITCODE) { throw "Could not create $db" }
}
& $psql @common -d pvfc    -f "$here\db\01_pvfc_lecture.sql"  | Out-Null; if ($LASTEXITCODE) { throw 'Loading pvfc failed' }
& $psql @common -d pvfc_ca -f "$here\db\02_pvfc_classact.sql" | Out-Null; if ($LASTEXITCODE) { throw 'Loading pvfc_ca failed' }

Push-Location $here
python check.py --new | Out-Null
Pop-Location

& $psql @common -d pvfc -c "SELECT 'pvfc' AS db, (SELECT count(*) FROM customer_t) AS customers, (SELECT count(*) FROM product_t) AS products, (SELECT count(*) FROM order_t) AS orders;"
& $psql @common -d pvfc_ca -c "SELECT 'pvfc_ca' AS db, (SELECT count(*) FROM customer_t) AS customers, (SELECT count(*) FROM product_t) AS products, (SELECT count(*) FROM order_t) AS orders;"
Write-Host 'Practice databases ready: pvfc, pvfc_ca, sandbox.'
