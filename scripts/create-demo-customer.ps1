$email = 'client.test@example.com'
$password = 'SasLocalTest-2026!'
$baseUrl = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1'
$signInUrl = "$baseUrl/accounts:signInWithPassword?key=demo-api-key"
$signUpUrl = "$baseUrl/accounts:signUp?key=demo-api-key"
$body = @{
    email = $email
    password = $password
    returnSecureToken = $true
} | ConvertTo-Json

try {
    Invoke-RestMethod -Uri $signInUrl -Method Post -ContentType 'application/json' -Body $body | Out-Null
} catch {
    try {
        Invoke-RestMethod -Uri $signUpUrl -Method Post -ContentType 'application/json' -Body $body | Out-Null
    } catch {
        Write-Error "Impossible de preparer le compte test. Verifiez que l'emulateur Firebase Auth ecoute sur 127.0.0.1:9099. $($_.Exception.Message)"
        exit 1
    }
}

Write-Output "Compte client de test pret : $email"
Write-Output "Mot de passe : $password"
Write-Output "Ce compte est reserve a l'emulateur local ; ne le creez pas dans Firebase en production."
