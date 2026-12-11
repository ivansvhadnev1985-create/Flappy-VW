# Flappy VW

[Играть в Flappy VW на iPhone и в браузере](https://ivansvhadnev1985-create.github.io/Flappy-VW/)

Чтобы добавить игру на экран «Домой» iPhone, откройте ссылку в Safari, нажмите «Поделиться» → «На экран „Домой“» → «Добавить».

Полноэкранная игра для Android 6.0 и новее. Коснитесь экрана, чтобы поднять машину. За каждый пройденный проём начисляется очко. Рекорд хранится на устройстве. Игра работает офлайн.

Во время заезда город проходит полный цикл от ночи через рассвет, день и закат за 48 секунд. Пауза останавливает игровое время.

Перед заездом можно выбрать Volkswagen, чёрный Dodge Challenger, красное спорткупе, раллийный хэтчбек или зелёный ретропикап. Выбор машины и настройка фоновой музыки сохраняются на устройстве. Фоновый трек играет в темпе 144 BPM и плавно затихает при паузе, проигрыше и выключении музыки.

[Скачать Flappy VW 1.3 для Android](./Flappy-VW.apk?raw=true)

## Windows 11

[Скачать Flappy VW для Windows 11 (x64)](https://github.com/ivansvhadnev1985-create/Flappy-VW/releases/download/windows-v1.3.0/Flappy-VW-Windows-11-x64.zip)

Распакуйте архив целиком и запустите `Flappy VW.exe`. Пробел или щелчок по игровому полю поднимает машину, Escape ставит заезд на паузу.

Для сборки Windows-архива скачайте `electron-v45.7.0-win32-x64.zip` из [релиза Electron](https://github.com/electron/electron/releases/tag/v45.7.0) и запустите:

```sh
python desktop/build_windows.py electron-v45.7.0-win32-x64.zip Flappy-VW-Windows-11-x64.zip 911cf1d9f6f0af55971f53a3e316b5c22706eaba6c54095f976446932c3cfd82
```

## Сборка APK

Откройте корневую папку проекта в Android Studio с Android SDK 35. Выберите Gradle 8.9 и JDK 17 или 21. После синхронизации выберите **Build → Build Bundle(s) / APK(s) → Build APK(s)**. Из терминала с установленным Gradle 8.9 можно выполнить `gradle :app:assembleDebug`.

APK появится в `app/build/outputs/apk/debug/app-debug.apk`.

Игровая сцена лежит в `app/src/main/assets`. Для проверки игровой механики эту папку можно обслуживать любым локальным HTTP-сервером.
