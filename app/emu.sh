set -e
mkdir -p shots
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n io.github.curlymiemie.six/.MainActivity
sleep 25; adb exec-out screencap -p > shots/android-1.png
adb shell input swipe 540 1800 540 500 300; sleep 2; adb exec-out screencap -p > shots/android-2.png
adb logcat -d | grep -E "FATAL|Capacitor/Console|chromium" | tail -20 || true
adb shell pidof io.github.curlymiemie.six
