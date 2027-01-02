# 安卓 10：三個系統鍵不能蓋住遊戲的按鈕
set -e
mkdir -p shots; I=io.github.curlymiemie.six
# 模擬器自己的桌面有時會當掉，跳出提示蓋住遊戲；不要顯示（遊戲自己當掉，上面下面都另外有查）
adb shell settings put global hide_error_dialogs 1
adb shell cmd overlay enable com.android.internal.systemui.navbar.threebutton || true
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -W -n $I/.MainActivity; sleep 15
node bars.mjs
adb exec-out screencap -p > shots/old.png
adb shell pidof $I
