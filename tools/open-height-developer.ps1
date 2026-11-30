param([switch]$PublicKey)
$ErrorActionPreference = 'Stop'
$keyName = 'SJQLab.HeightReport.Developer'
$provider = [System.Security.Cryptography.CngProvider]::MicrosoftSoftwareKeyStorageProvider

if ([System.Security.Cryptography.CngKey]::Exists($keyName, $provider)) {
    $key = [System.Security.Cryptography.CngKey]::Open($keyName, $provider)
} elseif ($PublicKey) {
    $options = New-Object System.Security.Cryptography.CngKeyCreationParameters
    $options.Provider = $provider
    $options.KeyUsage = [System.Security.Cryptography.CngKeyUsages]::Signing
    $key = [System.Security.Cryptography.CngKey]::Create(
        [System.Security.Cryptography.CngAlgorithm]::ECDsaP256, $keyName, $options
    )
} else {
    throw 'The developer key has not been set up for this Windows account.'
}
function ConvertTo-Base64Url([byte[]]$Value) {
    [Convert]::ToBase64String($Value).TrimEnd('=').Replace('+', '-').Replace('/', '_')
}
try {
    if ($PublicKey) {
        $blob = $key.Export([System.Security.Cryptography.CngKeyBlobFormat]::EccPublicBlob)
        @{ kty = 'EC'; crv = 'P-256'; x = ConvertTo-Base64Url $blob[8..39]; y = ConvertTo-Base64Url $blob[40..71] } |
            ConvertTo-Json -Compress
        exit
    }

    $origin = 'https://sjqlab.top'
    $expires = [DateTimeOffset]::UtcNow.AddHours(8).ToUnixTimeSeconds()
    $payload = [Text.Encoding]::UTF8.GetBytes("height-report-developer|${origin}|${expires}")
    $signer = [System.Security.Cryptography.ECDsaCng]::new($key)
    try {
        $signature = $signer.SignData($payload, [System.Security.Cryptography.HashAlgorithmName]::SHA256)
    } finally {
        $signer.Dispose()
    }
    $ticket = (ConvertTo-Base64Url $payload) + '.' + (ConvertTo-Base64Url $signature)
    Start-Process -FilePath "$origin/pages/height-prediction.html#developer=$ticket"
} finally {
    $key.Dispose()
}
