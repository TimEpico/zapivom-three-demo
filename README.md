# «За ПивОм» в Подольске

[Демонстрационная версия](https://timepico.github.io/zapivom-three-demo/). До согласования с рестораном пометка о демонстрации остаётся в окне 18+ и подвале. Бронь подтверждает администратор по телефону. Данные посетителей на сервер не отправляются формой. Карта подключается по запросу.

## Редактирование и проверка

Запустите локальный сервер в каталоге проекта. Для ES-модулей Three.js нужен HTTP.

```sh
python3 -m pip install beautifulsoup4 Pillow
python3 build.py
python3 audit.py
python3 -m http.server 8756 --bind 127.0.0.1
```

В другом терминале запустите проверки с установленным Chrome.

```sh
npm install --no-save playwright
node check.cjs
npx playwright install webkit
WEBKIT=1 node check.cjs
```

В файле menu.json хранятся исходные названия для сверки, отредактированные названия, описания, цены, порции и номера фотографий. Поля prices и units идут попарно. У сета настоек источник не указал объём. Сохраняйте порядок строк оригинала. В index.html данные попадают из page.html, policy.html и menu.json после запуска build.py. Правки вносите в исходники.

## Сверка цен

```sh
python3 sync.py
python3 sync.py --apply
python3 build.py
python3 audit.py
git diff -- menu.json
```

Скрипт с помощью curl читает 33 страницы раздела меню на [сайте ресторана](https://www.za-pivom.ru/). Проверьте отчёт до применения. При изменении названий, порций или числа позиций разберите отличия вручную. Для новой категории проверьте также разделы вкладок в app.js. Синхронизация запускается редактором. Для публикации отправьте проверенные изменения в main.

Афиши, обеды, условия акций, меню дня, фотографии и составы проверяются вручную. Источники — [акции](https://www.za-pivom.ru/akcii), [обеды](https://www.za-pivom.ru/delovye-obedy), [схема](https://www.za-pivom.ru/bronirovanie), [политика](https://www.za-pivom.ru/politika-cookie). Оригинальный логотип и материалы ресторана принадлежат правообладателям. [Фото входа](https://yandex.ru/maps/org/za_pivom/1252573324/gallery/) — Яндекс. Шрифт Brygada 1918 распространяется по OFL. Условия библиотек приведены в THREE-LICENSE.txt и заголовках GSAP и ScrollTrigger.
