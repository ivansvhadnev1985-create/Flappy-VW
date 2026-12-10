# Flappy VW

Полноэкранная игра для Android 6.0 и новее. Коснитесь экрана, чтобы поднять машину. За каждый пройденный проём начисляется очко. Рекорд хранится на устройстве. Игра работает офлайн.

[Скачать Flappy VW 1.1 для Android](./Flappy-VW.apk?raw=true)

## Сборка APK

Откройте корневую папку проекта в Android Studio с Android SDK 35. Выберите Gradle 8.9 и JDK 17 или 21. После синхронизации выберите **Build → Build Bundle(s) / APK(s) → Build APK(s)**. Из терминала с установленным Gradle 8.9 можно выполнить `gradle :app:assembleDebug`.

APK появится в `app/build/outputs/apk/debug/app-debug.apk`.

Игровая сцена лежит в `app/src/main/assets`. Для проверки игровой механики эту папку можно обслуживать любым локальным HTTP-сервером.
