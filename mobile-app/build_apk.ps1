$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $ScriptDir

Write-Host "=== WalletLedger Hub Android APK Builder ===" -ForegroundColor Cyan

# 1. Build web app (dist/)
Push-Location $RepoRoot
Write-Host "[1/7] Building Vite web bundle..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) { throw "npm run build failed." }
Pop-Location

# 2. Copy dist/ into mobile-app/assets/
$AssetsDir = Join-Path $ScriptDir "assets"
if (Test-Path $AssetsDir) { Remove-Item $AssetsDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $AssetsDir | Out-Null
Copy-Item -Path (Join-Path $RepoRoot "dist\*") -Destination $AssetsDir -Recurse -Force
Write-Host "[2/7] Copied web bundle to mobile-app/assets/" -ForegroundColor Green

# 3. Locate Android SDK 34
$SdkPath = $env:ANDROID_HOME
if (-not $SdkPath) { $SdkPath = $env:ANDROID_SDK_ROOT }
if (-not $SdkPath) { $SdkPath = Join-Path $env:LOCALAPPDATA "Android\Sdk" }
if (-not (Test-Path $SdkPath)) {
    throw "Android SDK not found. Set ANDROID_HOME or install Android SDK 34."
}

$AndroidJar = Join-Path $SdkPath "platforms\android-34\android.jar"
if (-not (Test-Path $AndroidJar)) {
    throw "android-34 platform not found at $AndroidJar"
}

$BuildToolsDir = Join-Path $SdkPath "build-tools\34.0.0"
if (-not (Test-Path $BuildToolsDir)) {
    $Found = Get-ChildItem (Join-Path $SdkPath "build-tools") -Directory | Where-Object { $_.Name -like "34.*" } | Sort-Object Name -Descending | Select-Object -First 1
    if ($Found) { $BuildToolsDir = $Found.FullName }
}
if (-not (Test-Path $BuildToolsDir)) {
    throw "Android build-tools 34.x not found under $SdkPath\build-tools"
}

$Aapt2 = Join-Path $BuildToolsDir "aapt2.exe"
$D8 = Join-Path $BuildToolsDir "d8.bat"
$ZipAlign = Join-Path $BuildToolsDir "zipalign.exe"
$ApkSigner = Join-Path $BuildToolsDir "apksigner.bat"

# 4. Prepare build directories
$BuildDir = Join-Path $ScriptDir "build"
if (Test-Path $BuildDir) { Remove-Item $BuildDir -Recurse -Force }
$GenDir = Join-Path $BuildDir "gen"
$ClassesDir = Join-Path $BuildDir "classes"
$DexDir = Join-Path $BuildDir "dex"
New-Item -ItemType Directory -Force -Path $BuildDir, $GenDir, $ClassesDir, $DexDir | Out-Null

# 5. Compile & link resources with aapt2
Write-Host "[3/7] Compiling Android resources (aapt2)..." -ForegroundColor Yellow
$ResZip = Join-Path $BuildDir "compiled_res.zip"
& $Aapt2 compile --dir (Join-Path $ScriptDir "res") -o $ResZip
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed." }

$UnsignedApk = Join-Path $BuildDir "unsigned.apk"
& $Aapt2 link -o $UnsignedApk `
    -I $AndroidJar `
    --manifest (Join-Path $ScriptDir "AndroidManifest.xml") `
    --java $GenDir `
    -A $AssetsDir `
    --auto-add-overlay `
    $ResZip
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed." }

# 6. Compile Java sources
Write-Host "[4/7] Compiling Java sources (javac)..." -ForegroundColor Yellow
$JavaFiles = @(
    Get-ChildItem -Path (Join-Path $ScriptDir "src") -Filter "*.java" -Recurse | ForEach-Object { $_.FullName }
    Get-ChildItem -Path $GenDir -Filter "*.java" -Recurse | ForEach-Object { $_.FullName }
)
& javac -source 11 -target 11 -classpath $AndroidJar -d $ClassesDir $JavaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed." }

# 7. Dex with d8 & package classes.dex into APK
Write-Host "[5/7] Running d8 dexer..." -ForegroundColor Yellow
$ClassFiles = Get-ChildItem -Path $ClassesDir -Filter "*.class" -Recurse | ForEach-Object { $_.FullName }
& $D8 --min-api 24 --lib $AndroidJar --output $DexDir $ClassFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed." }

Add-Type -AssemblyName System.IO.Compression.FileSystem
$Zip = [System.IO.Compression.ZipFile]::Open($UnsignedApk, [System.IO.Compression.ZipArchiveMode]::Update)
$DexFile = Join-Path $DexDir "classes.dex"
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($Zip, $DexFile, "classes.dex") | Out-Null
$Zip.Dispose()

# 8. Align with zipalign
Write-Host "[6/7] Aligning APK (zipalign)..." -ForegroundColor Yellow
$AlignedApk = Join-Path $BuildDir "aligned.apk"
& $ZipAlign -f -p 4 $UnsignedApk $AlignedApk
if ($LASTEXITCODE -ne 0) { throw "zipalign failed." }

# 9. Sign with apksigner
Write-Host "[7/7] Signing APK (apksigner)..." -ForegroundColor Yellow
$KeystorePath = Join-Path $ScriptDir "keystore.jks"
if (-not (Test-Path $KeystorePath)) {
    Write-Host "Generating local signing keystore..." -ForegroundColor DarkGray
    & keytool -genkey -v -keystore $KeystorePath -alias walletledger -keyalg RSA -keysize 2048 -validity 10000 -storepass android -keypass android -dname "CN=Reazul, OU=Mobile, O=WalletLedger, L=Dhaka, S=Dhaka, C=BD"
    if ($LASTEXITCODE -ne 0) { throw "keytool failed." }
}

$OutApk = Join-Path $RepoRoot "dist\WalletLedgerHub.apk"
& $ApkSigner sign --ks $KeystorePath --ks-key-alias walletledger --ks-pass pass:android --key-pass pass:android --out $OutApk $AlignedApk
if ($LASTEXITCODE -ne 0) { throw "apksigner failed." }

Write-Host "`nSUCCESS! Signed APK created at: $OutApk" -ForegroundColor Green
