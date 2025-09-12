# Connect phone wirelessly and start Expo Metro

$PhoneIP = "192.168.1.223"   # change if IP changes

adb tcpip 5555
adb connect "$PhoneIP`:5555"

Write-Output "✅ Phone connected on $PhoneIP:5555"
Write-Output "🚀 Starting Expo Metro..."
npx expo start --dev-client
