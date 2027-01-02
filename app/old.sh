# 安卓 10：三個系統鍵不能蓋住遊戲的按鈕
set -e
mkdir -p shots; I=io.github.curlymiemie.six
adb shell cmd overlay enable com.android.internal.systemui.navbar.threebutton || true
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -W -n $I/.MainActivity; sleep 15
node bars.mjs
adb exec-out screencap -p > shots/old.png
adb shell pidof $I
