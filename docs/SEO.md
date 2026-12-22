# Индексация FRAME NO. 9

## Сборка и домен

Основной адрес сайта — `https://www.frame-no9.com`. При аудите запрос к `https://frame-no9.com/de` получил 308 на этот домен. Конечный ответ вернул 200, метатег robots и заголовок X-Robots-Tag со значением `noindex, nofollow`. Canonical и hreflang отсутствовали, robots.txt содержал `Disallow: /`, а sitemap.xml был пуст.

В исходном коде `readLaunch` определял окружение только через `SITE_ENV` с умолчанием `local`. Для индексации требовались также `SITE_INDEXING=index` и публичный origin. Системное окружение Vercel игнорировалось. Флаг `launch.indexable` одновременно управлял HTML, заголовком из next.config.ts, robots.txt и sitemap. У юридических страниц был ещё и отдельный запрет на уровне маршрута.

В Vercel включите предоставление системных переменных окружения при сборке, проверьте привязку www к Production и перенаправление с корневого домена. Выполните новую сборку в Production. Простое назначение Production-домена готовой Preview-сборке сохранит её заранее сгенерированный HTML.

| Сигнал | Production | Preview |
|---|---|---|
| Окружение сборки | `VERCEL_ENV=production` | `VERCEL_ENV=preview` |
| HTML публичных страниц | index, follow | noindex, nofollow |
| X-Robots-Tag публичных страниц | приложение не добавляет | noindex, nofollow |
| robots.txt | разрешены страницы, закрыт /api/ | Disallow: / |
| sitemap.xml | canonical всех публичных страниц | пустая карта |
| metadataBase, canonical, hreflang | https://www.frame-no9.com | https://www.frame-no9.com |

Адреса с фильтрами портфолио ссылаются на canonical без параметров. Для каждой страницы есть de, en, uk, el и x-default на немецкую версию. В sitemap входят опубликованные кейсы по мере их появления. Сейчас карта включает 24 URL, в том числе Impressum и Datenschutz. Datenschutz содержит рабочую редакцию, которую владелец ещё не утвердил.

Vercel может самостоятельно добавить заголовок noindex на уникальном URL деплоя. Проверяйте результат публикации на основном домене. [Заголовки Vercel](https://vercel.com/docs/headers/response-headers)

## Автоматические проверки

GitHub Actions собирает оба окружения для pull request и push в main, запускает unit-тесты и проверяет конечные HTTP-ответы. После назначения Production-домена workflow SEO запускает проверку на www.frame-no9.com по событию `vercel.deployment.promoted`. Для автоматического запуска нужны включённые Actions, workflow в основной ветке и интеграция Vercel for GitHub. При ручном деплое запустите Actions → SEO → Run workflow либо выполните команду ниже из корня проекта (Python 3.9+). [События Vercel](https://github.com/vercel/repository-dispatch#supported-events)

```sh
python3 scripts/check-seo.py
```

Команда завершится с ошибкой при блокирующем заголовке, неправильном canonical, расхождении языковых ссылок, проблеме в robots.txt, sitemap или перенаправлении. Для доступного по HTTP Preview запустите `python3 scripts/check-seo.py --base https://<preview-host> --preview`. Защищённый Preview требует авторизованного доступа.

## Google Search Console

1. В Search Console выберите «Добавить ресурс» → «Доменный ресурс» и введите `frame-no9.com`. Скопируйте предложенную запись TXT вида `google-site-verification=…`. Добавьте её в DNS корня домена (обычно имя `@`) у провайдера авторитативных DNS. После появления записи нажмите «Подтвердить» и сохраните TXT для последующих проверок владения. [Подтверждение владения](https://support.google.com/webmasters/answer/9008080?hl=ru)
2. После успешной проверки Production откройте «Файлы Sitemap», отправьте `https://www.frame-no9.com/sitemap.xml` и проверьте статус обработки. [Отчёт о файлах Sitemap](https://support.google.com/webmasters/answer/7451001?hl=ru)
3. В «Проверке URL» введите `https://www.frame-no9.com/de`, нажмите «Проверить URL на сайте». Убедитесь, что сканирование и индексирование разрешены, затем нажмите «Запросить индексирование». Повторите для приоритетных страниц других языков. Для всех остальных URL достаточно карты сайта. [Проверка URL](https://support.google.com/webmasters/answer/9012289?hl=ru)
4. После повторного обхода проверьте в отчёте индексирования страниц дату сканирования, причину прежнего исключения и выбранный Google канонический URL. Запрос отправляет страницу в очередь обхода. Решение об индексации принимает Google.
