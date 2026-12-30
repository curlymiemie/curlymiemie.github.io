set -e
mkdir -p shots
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n io.github.curlymiemie.six/.MainActivity
sleep 20; adb exec-out screencap -p > shots/android-1.png
adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof io.github.curlymiemie.six | tr -d '\r')
node check.mjs
# 模擬器偶爾會自己斷線，重新接上再拍
adb reconnect offline || true; timeout 60 adb wait-for-device
adb exec-out screencap -p > shots/android-2.png
adb logcat -d | grep -E "FATAL|Capacitor/Console" | tail -20 || true
adb shell pidof io.github.curlymiemie.six
