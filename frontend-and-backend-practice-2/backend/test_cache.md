$body = @{email="i.vasilyeva.nd@gmail.com"; password="1"} | ConvertTo-Json
$response = Invoke-WebRequest -Uri "http://localhost:3000/api/auth/login" -Method POST -Body $body -ContentType "application/json"
$response.Content



$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5OTQ1ZjRlMC1iM2FjLTRjOWItOTdhZC1hM2I4ZTg0ZWNiNDQiLCJlbWFpbCI6ImkudmFzaWx5ZXZhLm5kQGdtYWlsLmNvbSIsImZpcnN0X25hbWUiOiLQktCw0YHQuNC70YzQtdCy0LAiLCJsYXN0X25hbWUiOiLQndCw0YLQsNC70YzRjyIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc3ODExNzcyNiwiZXhwIjoxNzc4MTE4NjI2fQ.YFoZTAva7m4VR_ATbBCeGo0zfYMO7jsBDc8Nh_SE71U"
$headers = @{ Authorization = "Bearer $token" }
Invoke-WebRequest -Uri "http://localhost:3000/api/products" -Headers $headers
Invoke-WebRequest -Uri "http://localhost:3000/api/products" -Headers $headers