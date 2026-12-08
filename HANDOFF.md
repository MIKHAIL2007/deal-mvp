# Deal · Передача 026 · 8 декабря 2026

При первом входе Мира сохранила два пожелания в личном паспорте до создания проекта. В первом заказе Splice получила только описание работ. Во втором Мира выбрала для Meridian одно из двух пожеланий. Исходный текст файла и второе пожелание остались в кабинете Миры. При повторном входе в этом браузере ей открылось создание брифа. Кнопка **New demo** начала отдельную сессию. [Паспорт](evidence/worker-026/client-passport.png) · [Новый бриф](evidence/worker-026/project-brief.png) · [Выбор для Meridian](evidence/worker-026/repeat-project.png)

Сценарий в Chrome с живой `qwen2.5:7b` доведён до принятия предложения Meridian v2 за €275 по брифу v3. Проверены также сценарии `passport`, `participants` и `S5`, сборка и 21 доменный тест. Прежний заказ 025 по прямой ссылке на порту 4175 сохранил принятую v2 и цену €275. [Состояния и идентификаторы прогонов](evidence/worker-026/acceptance.json)

```sh
npm run build
npm test
npm run test:ui -- presentation-025 passport participants S5
npm run --silent trace -- 62d7ae79-5d5d-44e1-9642-f7726363ac93
```

# Deal · Передача 025 · 8 декабря 2026

В Chrome Мира прошла путь от выбора клиента до двух принятых видеозаказов с живой Ollama `qwen2.5:7b`. В заказе Meridian обе стороны после обновления увидели предложение **v2 за €275** по подтверждённому брифу **v3**. [Состояния обеих ролей и ответ HTTP 409](evidence/worker-025/acceptance.json)

| Проверка | Результат |
| --- | --- |
| Вход и прямые ссылки | На чистом входе доступны Anna, Mira и Leo. Выбор Mira открыл её кабинет. В следующих проектах Мира выбирала услугу и студию. Прямая ссылка и переключение роли открыли тот же заказ. |
| Бюджет | В паспорте и ответе API Миры нет Usual budget, в том числе после первого принятого заказа. Расчёт студии и цена предложения доступны. |
| Первый паспорт · Splice | При пустом паспорте была доступна кнопка пропуска. Мира сохранила два пожелания, отправила первый бриф с пустым выбором. Студия увидела «No preferences shared». |
| Повторный проект · Meridian | Экран «Choose what to share with Meridian» показал две ранее сохранённые записи и две пустые галочки. Мира выбрала «Long Takes». В кабинете студии эта запись видна под описанием проекта, до полей брифа. В интерфейсе и API студии нет «Acoustic Music», приватных цитат и имени файла. |
| Предложение | Предложение v1 за €275 осталось доступным после «Thank you for the update.» и пока «Please add subtitles to the finished film.» ожидала решения. После подтверждения бриф стал v3, прежнее предложение сохранило текст и отметку «Brief changed». Кнопка принятия отключилась. Запрос принять v1 получил HTTP 409. Meridian отправила v2 за те же €275. Мира приняла v2. |

Итоговый объём работ — «Edit a 30-second exhibition film at a gentle pace. Include captions.». [Выбор пожеланий для Meridian](evidence/worker-025/repeat-project.png) · [Устаревшее предложение v1](evidence/worker-025/brief-changed.png)

Первый заказ, Mira → Splice — [`6e756327-2f14-4df5-9100-bcb7cf980769`](evidence/worker-025/6e756327-2f14-4df5-9100-bcb7cf980769.jsonl). Повторный заказ, Mira → Meridian — [`6b834b14-3269-4cef-a7ff-af5bf4fc99fe`](evidence/worker-025/6b834b14-3269-4cef-a7ff-af5bf4fc99fe.jsonl).

```sh
npm run build
npm test
npm run test:ui -- presentation-025
npm run --silent trace -- 6b834b14-3269-4cef-a7ff-af5bf4fc99fe
```

Сборка с TypeScript и **20/20 доменных тестов** прошли. Короткий сквозной сценарий прошёл в Chrome с живой локальной моделью. Полная языковая матрица в объём 025 не входила. Для обычного запуска после сборки выполните `npm start` и откройте [Deal](http://127.0.0.1:4173).

Для текущего показа 025 выделен порт 4175 с отдельной базой проверки. [Начать чистое демо](http://127.0.0.1:4175) · [Принятый заказ Meridian у Миры](http://127.0.0.1:4175/?run=6b834b14-3269-4cef-a7ff-af5bf4fc99fe&role=client) · [Тот же заказ у студии](http://127.0.0.1:4175/?run=6b834b14-3269-4cef-a7ff-af5bf4fc99fe&role=studio). На этом компьютере после остановки показа его можно вернуть командой `PORT=4175 DEAL_DB=data/checks/presentation-025/deal.sqlite npm run dev`. На другой машине для создания двух заказов используйте сквозной сценарий выше.

В SQLite появился владелец стартового кабинета. Паспорт использует существующие записи клиента, контекста и услуги. Бриф по-прежнему хранит снимок разрешённых пожеланий. Сервер сверяет версию брифа с версией, записанной при отправке предложения. Сохранённые принятия и их условия читаются по исторической версии. Исправление «Reading Mira’s message…» входит в поставку. [Накопительный патч от 5394783](patches/025-deal-client-passport-and-proposal-review.patch)

---

# Deal · Передача 023 · 8 декабря 2026

Мира отправила `Please add subtitles to the finished film.` Один клик **Approve change** в кабинете Splice обновил бриф и оценку у обоих участников. После перезагрузки обе вкладки показали принятое предложение **€275**, версия 1 по брифу v3. [Заказ Миры](http://127.0.0.1:4173/?run=5ff1b19d-6a2e-48d3-8874-f556b91352fa&role=client) · [Кабинет Splice](http://127.0.0.1:4173/?run=5ff1b19d-6a2e-48d3-8874-f556b91352fa&role=studio) · [Отдельный прогон в режиме презентации](http://127.0.0.1:4173/?run=5ead0e2a-123b-4a66-9423-bd1b70966c2b&role=client&mode=present) · [Накопительный патч](patches/023-deal-approvals-and-ui.patch)

| Момент | Обе роли | Подтверждённая оценка Splice | Записей стоимости |
| --- | --- | --- | --- |
| Мира отправила просьбу | v2 · 30 seconds · No captions · Gentle pace | €180–240 | 1 |
| После перезапуска, в ожидании Splice | v2 · те же поля. У Splice прогноз €240–300 | €180–240 | 1 |
| Splice одобрила | v3 · 30 seconds · Include captions · Gentle pace | €240–300 | 2 |
| Мира приняла предложение | Принята версия 1 по v3, €275 | €240–300 | 2 |

Текст принятого предложения — `30 seconds. Include captions. Gentle pace.`. Пока запрос ожидал решения, автоматический черновик содержал **No captions**. Запись пересчёта привязана к просьбе о субтитрах, хотя до одобрения следом пришло `Thank you for the update.`. [Состояния, запросы и дословные ответы модели](evidence/worker-023/approvals.json)

## Что изменилось

В 022 обе роли могли применить одну карточку, а запись оценки привязывалась к последней реплике комнаты. В 023 адресата определяет автор исходного сообщения, а запись стоимости хранит идентификатор сообщения с одобренной правкой.

- `server/intent.ts`, `server/video.ts` и `server/model.ts` различают поручение, обдумываемую правку и информационный запрос. Утвердительный ответ на уточнение может передать только сохранённый набор значений с исходной цитатой. Для ответа, прочитанного как согласие или отказ, сервер дополнительно проверяет, можно ли связать текст с этим решением.
- `server/clarifications.ts`, `server/data.ts`, `server/orders.ts` и `server/main.ts` сохраняют в SQLite вопрос ассистента, ссылку ответа на исходный разбор, результат классификации и роль согласующего. Варианты `approve` и `apply` используют одну проверку адресата и версии. Транзакция одобрения записывает бриф, стоимость и решение вместе. Отказ сохраняет прежний бриф. Подпись старых применённых карточек берётся из исторического статуса. [Проверка принятого заказа 022 в Chrome](evidence/worker-023/legacy-022.json)
- `shared/types.ts`, `src/discussion.tsx`, `src/passport.tsx`, `src/ui.tsx`, `src/offers.tsx` и `src/style.css` обновляют карточки двух ролей и редактор ответа. Разделы различаются оттенками общей палитры. Обсуждение получило шалфейный заголовок, бриф — песочный, паспорт — сиреневый, предложение — серо-голубой. В меню паспорта доступны исправление записи и удаление с подтверждением. Проверены Enter, Tab и Escape. [Цвета заголовков в Chrome и проверка клавиатуры](evidence/worker-023/section-colors.json)
- `tests/approvals.ts` проходит новые ветки через Chrome. `tests/browser.ts` и сценарии 022 открывают нужный кабинет для решения. `tests/domain.test.ts` проверяет в том числе замену разбора той же реплики, повтор решения и принадлежность записи стоимости.

При разработке 7B однажды сочла сообщение `The event begins on Friday.` отказом от субтитров. После изменения вопроса к модели и проверки слов ответа эта фраза оставила уточнение открытым. В следующем сообщении Мира смогла подтвердить субтитры. [Исходный ответ и состояние до исправления](evidence/worker-023/development/unrelated-before.json)

## Снимки

| Момент | Мира | Splice |
| --- | --- | --- |
| Ожидание решения | [Клиент](evidence/worker-023/waiting-client.png) | [Студия](evidence/worker-023/waiting-studio.png) |
| После одобрения | [Клиент](evidence/worker-023/approved-client.png) | [Студия](evidence/worker-023/approved-studio.png) |
| До ответа на вопрос ассистента | [Вопрос Мире](evidence/worker-023/question-client.png) | [Студия в ожидании](evidence/worker-023/question-studio.png) |

[Две роли в презентационном режиме](evidence/worker-023/present-waiting-studio.png) · [Принятое предложение](evidence/worker-023/accepted-proposal.png) · [Меню паспорта](evidence/worker-023/preference-menu.png) · [Подтверждение удаления](evidence/worker-023/preference-delete.png) · [Кабинет на 390 px](evidence/worker-023/mobile-390.png)

## Живые развилки

В каждом свежем видеозаказе начальная реплика была `Edit a thirty-second video without captions, using a gentle editing pace.` Студия одобрила три поля одним действием. В таблице приведён результат конкретного разбора. Полный текст каждой видимой карточки, кнопки, предыдущие значения и JSON Ollama сохранены для обеих ролей. След любого заказа читается через `npm run --silent trace -- <run_id>`.

| Реплика | Ответ модели о намерении / ответе | Результат Deal | run_id и след |
| --- | --- | --- | --- |
| `Please add subtitles to the finished film.` | instruction | Include captions · v2 | [5ff1b19d-6a2e-48d3-8874-f556b91352fa](evidence/worker-023/5ff1b19d-6a2e-48d3-8874-f556b91352fa.jsonl) |
| `Please add subtitles to the finished film.` | instruction | Include captions · v2 | [5ead0e2a-123b-4a66-9423-bd1b70966c2b](evidence/worker-023/5ead0e2a-123b-4a66-9423-bd1b70966c2b.jsonl) |
| `Maybe we should add subtitles?` | tentative | Would you like to add subtitles to this film? · v2 | [36190567-d1fd-4d97-8cd0-b24ac645e1d3](evidence/worker-023/36190567-d1fd-4d97-8cd0-b24ac645e1d3.jsonl) |
| `The event begins on Friday.` | unrelated, reference | unrelated · v2 | [36190567-d1fd-4d97-8cd0-b24ac645e1d3](evidence/worker-023/36190567-d1fd-4d97-8cd0-b24ac645e1d3.jsonl) |
| `Yes, please add them` | yes | Include captions · v2 | [36190567-d1fd-4d97-8cd0-b24ac645e1d3](evidence/worker-023/36190567-d1fd-4d97-8cd0-b24ac645e1d3.jsonl) |
| `Maybe we should add subtitles?` | tentative | Would you like to add subtitles to this film? · v2 | [1f51fc48-8c90-4a97-b00e-79091ab0038a](evidence/worker-023/1f51fc48-8c90-4a97-b00e-79091ab0038a.jsonl) |
| `No, leave them out` | no | no · v2 | [1f51fc48-8c90-4a97-b00e-79091ab0038a](evidence/worker-023/1f51fc48-8c90-4a97-b00e-79091ab0038a.jsonl) |
| `Maybe we should add subtitles?` | tentative | Would you like to add subtitles to this film? · v2 | [674972e5-7210-4fcb-9b95-86128932587b](evidence/worker-023/674972e5-7210-4fcb-9b95-86128932587b.jsonl) |
| `I haven’t decided yet` | deferred | deferred · v2 | [674972e5-7210-4fcb-9b95-86128932587b](evidence/worker-023/674972e5-7210-4fcb-9b95-86128932587b.jsonl) |
| `Please add subtitles to the finished film.` | instruction | Include captions · v2 | [d28353c0-12d0-4ff7-a4e3-026a2db515cc](evidence/worker-023/d28353c0-12d0-4ff7-a4e3-026a2db515cc.jsonl) |
| `Make the final cut sixty seconds long.` | instruction | 60 seconds · v2 | [d28353c0-12d0-4ff7-a4e3-026a2db515cc](evidence/worker-023/d28353c0-12d0-4ff7-a4e3-026a2db515cc.jsonl) |
| `Would you please add subtitles to the final cut?` | instruction | Include captions · v2 | [3580833d-cc60-47a8-a7fb-c77e27656380](evidence/worker-023/3580833d-cc60-47a8-a7fb-c77e27656380.jsonl) |
| `How much extra would subtitles cost?` | information | Без правки · v2 | [bcb258cb-e85b-4c1f-94c9-1c772a5b16c3](evidence/worker-023/bcb258cb-e85b-4c1f-94c9-1c772a5b16c3.jsonl) |
| `Could you tell me the price of an edit with subtitles?` | information | Без правки · v2 | [fafe9054-bb3f-436f-b20e-3c06bd47d077](evidence/worker-023/fafe9054-bb3f-436f-b20e-3c06bd47d077.jsonl) |
| `Please put captions on the exhibition cut.` | instruction | Include captions · v2 | [8a01eddf-622a-4a9c-a230-68f851ee2522](evidence/worker-023/8a01eddf-622a-4a9c-a230-68f851ee2522.jsonl) |
| `Please add subtitles to the finished film.` | instruction | Include captions · v2 | [23bde9a9-cf20-4e26-97da-eaf477c49411](evidence/worker-023/23bde9a9-cf20-4e26-97da-eaf477c49411.jsonl) |
| `Add captions to our final video.` | instruction | Include captions · v2 | [c95ea713-2e3e-42d8-b10e-e51e5ac10246](evidence/worker-023/c95ea713-2e3e-42d8-b10e-e51e5ac10246.jsonl) |
| `What time can you send the footage?` | information | Без правки · v2 | [758e8531-265c-4639-b197-d6af978e3e06](evidence/worker-023/758e8531-265c-4639-b197-d6af978e3e06.jsonl) |

В дополнительной перефразировке Мира сказала `Maybe we should change the duration, but I’m not sure what length to choose.` без выбранной длительности. Deal уточнил `Should the final edit be 30 or 60 seconds?`. Ответ `Please make the final edit sixty seconds long.` создал запрос на 60 секунд, после одобрения обе роли увидели v3. [Запрос и ответы Ollama](evidence/worker-023/open-clarification.json) · [09d31af5-b959-4f90-91c1-67b79ae2a9f3](evidence/worker-023/09d31af5-b959-4f90-91c1-67b79ae2a9f3.jsonl)

Splice отказала в отдельном заказе. Обе вкладки сохранили **No captions**, v2 и одну запись €180–240. Три самостоятельные попытки клиента решить собственную просьбу получили HTTP 403. Две почти одновременные команды студии дали HTTP 200 и один пересчёт. Применение старой карточки затем вернуло HTTP 409. При просьбе, отправленной студией, правку одобрил клиент. [Отказ](http://127.0.0.1:4173/?run=23bde9a9-cf20-4e26-97da-eaf477c49411&role=client) · [Конкуренция и устаревшая версия](http://127.0.0.1:4173/?run=d28353c0-12d0-4ff7-a4e3-026a2db515cc&role=client)

В одном паспорте Мира отдельно разрешила Splice **Long Takes**, а Meridian **Acoustic Music**. В ответе API и кабинете каждой студии присутствовала только её запись. Проверены скрытый текст, количество, название исходного файла и личный бюджет. [Заказ Meridian](http://127.0.0.1:4173/?run=6011a066-f007-4680-a930-1e805a898f83&role=studio) · [Фактические ответы обеих студий](evidence/worker-023/approvals.json)

## Запуск и проверка

```sh
ollama list
npm ci
npm run build
npm start
```

[Открыть комнату](http://127.0.0.1:4173). Сменить роль можно вверху страницы. **New order** создаёт независимый прогон. Локальная Ollama использовала `qwen2.5:7b`. Через `OLLAMA_MODEL` можно задать установленную модель явно. [Версии Chrome, Node.js, Ollama и digest весов](evidence/worker-023/environment.json)

```sh
npm run check
npm test
npm run test:ui -- approvals open-clarification
npm run test:ui
npm run --silent trace -- 5ff1b19d-6a2e-48d3-8874-f556b91352fa
```

Типизация и production-сборка прошли. Доменные тесты — **18/18**. Chrome — **22/22** групп, включая все 20 групп версии 022. S4 включает управляемый HTTP 503, явно выбранный **Practice example** и повтор с живой Ollama. [Результаты](evidence/worker-023/checks.json) · [Идентификаторы всех прогонов](evidence/worker-023/runs.json) · [Реплики, поля и итог каждого S1–S6](evidence/worker-023/s1-s6.json) · [Исходящие запросы S3](evidence/worker-023/privacy-requests.json)

| Группа | Проверено | Следы |
| --- | --- | --- |
| S1 | Полный заказ и принятие предложения | [88318f2c-f3c0-467c-b5c2-33784bb30679](evidence/worker-023/88318f2c-f3c0-467c-b5c2-33784bb30679.jsonl) |
| S2 | Живые формулировки устройств | [c000b507-cdc6-4b9a-950a-950736dce48a](evidence/worker-023/c000b507-cdc6-4b9a-950a-950736dce48a.jsonl), [3819b47e-addb-4646-80cd-0917bd18b30c](evidence/worker-023/3819b47e-addb-4646-80cd-0917bd18b30c.jsonl) |
| S3 | Разрешения и фактические запросы модели | [d173dcfd-5433-43ce-8a51-389e4811b394](evidence/worker-023/d173dcfd-5433-43ce-8a51-389e4811b394.jsonl) |
| S4 | Отказ провайдера, fixture и живой повтор | [c0c78915-9b28-464c-93c7-92c40b12d0f5](evidence/worker-023/c0c78915-9b28-464c-93c7-92c40b12d0f5.jsonl) |
| S5 | Конфликты версий, повтор принятия, изоляция | [6ba4e97b-7613-4be9-8165-d7a8e1a4d1ec](evidence/worker-023/6ba4e97b-7613-4be9-8165-d7a8e1a4d1ec.jsonl), [6acd7a9c-aa5e-4895-9ce6-aab5e0663dd2](evidence/worker-023/6acd7a9c-aa5e-4895-9ce6-aab5e0663dd2.jsonl) |
| S6 | Презентация, отдельная роль и узкий экран | [888fec9c-4839-4739-8aee-0a88f342c1c0](evidence/worker-023/888fec9c-4839-4739-8aee-0a88f342c1c0.jsonl) |

Также прошли photo-and-layout, coordinated-layouts, proposal-motion, passport, video-pricing, participants, english, editable-questions, theme, A1, A2, A3, A1-photo, work-scope, approvals и open-clarification.

## Поставка и ограничения

Патч проверен на чистой двухфайловой базе `5394783` с помощью `git apply --index --check` и `git apply --index`. Сверены список файлов, байты, исполняемые биты и итоговое Git-дерево. На восстановленной копии повторены сборка, доменные тесты и чтение архивных следов. Для демонстрации используется один сервер с локальной SQLite. Переключатель ролей предназначен для учебного показа. Ссылки на комнаты требуют базы соответствующего прогона, JSONL и снимки включены в патч. Уточнения вопросов о субтитрах проверены на английском с 7B. Свободный текст за пределами полей брифа менеджер согласует в обсуждении и редакторе предложения. Отложенный случай веб-разбора с макетом, изображённым на фотографии, остаётся отдельной задачей.

---

# Deal · Передача 022 · 8 декабря 2026

Просьба о фотографии телефона и десктопном макете дала одну правку **Layouts → Desktop layout**. До подтверждения у Анны и Forma был бриф v2 с открытым форматом. После **Apply to brief** и обновления обе роли увидели v3 с десктопным макетом. Анна приняла предложение за **€280**, версия предложения 1. [Открыть принятый заказ](http://127.0.0.1:4173/?run=48d5dad7-1a6a-4bd3-aeb1-16ea9cd7c318&role=client) · [Накопительный патч 022](patches/022-deal-photo-and-layout.patch)

## Воспроизведение на 021

Перед изменениями все 871 файл сверены с принятой поставкой 021. Git-дерево `59db874f1152b1f5767f1efc4d56b7ef0088fc05`. Выполнены два новых заказа в Chrome с живой Ollama `qwen2.5:7b`. В каждом Анна передала только **No animation** и подтвердила реплику `Please design our website with a dark theme.` Перед следующим сообщением обе роли показывали Design only, Dark, Layouts Open и Animation Open.

| Реплика на 021 | Фрагмент, который сервер отнёс к фото | Ответ Ollama по телефону / компьютеру | Карточка и состояние после обновления | run_id и данные |
| --- | --- | --- | --- | --- |
| Please deliver two separate files: a photo of a phone and a desktop layout for our homepage. | `photo of a phone and a desktop` | requested layout / requested layout | Пустая карточка, вопрос студии. v2 Open | [6203a2e7-ee89-4d84-8c7f-617f498bdf37](http://127.0.0.1:4173/?run=6203a2e7-ee89-4d84-8c7f-617f498bdf37&role=client) · [JSON](evidence/worker-022/baseline/baseline-0.json) |
| Please deliver two separate files: a photo of a laptop and a mobile layout for our homepage. | `photo of a laptop and a mobile` | requested layout / page content | Пустая карточка, вопрос студии. v2 Open | [116528ac-5099-48e6-b33b-a3d8ee8406b5](http://127.0.0.1:4173/?run=116528ac-5099-48e6-b33b-a3d8ee8406b5&role=client) · [JSON](evidence/worker-022/baseline/baseline-1.json) |

Сервер 021 включал второе устройство в описание фотографии. Для проверки макета оставалось отдельное слово `layout`. Поэтому даже ответ модели `requested layout` терял основание, и студия получала вопрос `Do you need mobile layouts, desktop layouts, or both?` Новая доменная проверка упала на 021 при сравнении границы фотографии. Остальные 16 прошли. [Результат доменной регрессии](evidence/worker-022/baseline/domain-test.json)

## Правило 022

Если после ряда устройств стоит `layout`, `mockup` или `version`, разбор ищет начало отдельной именной группы. В сочетании `a phone and a desktop layout` слово `phone` завершает описание физического объекта, а `a desktop layout` называет второй результат. В сочетании `a phone and a desktop computer` оба устройства остаются внутри фотографии. Сохранилась и форма с общим существительным, например `mobile and desktop layouts`. Слова `two separate files` для решения не требуются.

`formatSource` закрывает только найденный фрагмент, оставляя столько же символов. Свободный текст справа и его смещения сохраняются. Ollama по-прежнему классифицирует каждое упомянутое устройство отдельно. Сервер присваивает роль `page content`, если все упоминания устройства попали в описание фотографии. Для правки брифа он проверяет текст вне фотографии в полном сообщении и в цитате через то же правило. Доменные тесты проверяют в том числе несколько объектов на фото, макет без повторного артикля, смещения после эмодзи и попытку обосновать макет цитатой только о фотографии. [server/formats.ts](server/formats.ts) · [tests/domain.test.ts](tests/domain.test.ts)

## Девять независимых заказов

Все реплики отправлены в Chrome в личных веб-заказах Anna → Forma после того же вступления и подтверждения брифа v2. Таблица показывает ответ Ollama для каждого устройства. Стрелка в колонке устройства обозначает коррекцию сервером. В колонке брифа приведено фактическое состояние после обновления клиента и студии. В положительных случаях в карточке была ровно одна правка `formats`, без дополнительного вопроса, с полной исходной репликой в цитате.

| Точная реплика клиента | Фрагмент фотографии | Телефон · модель и сервер | Компьютер · модель и сервер | Результат у обеих ролей | run_id |
| --- | --- | --- | --- | --- | --- |
| Please deliver two separate files: a photo of a phone and a desktop layout for our homepage. | photo of a phone | requested layout → page content | requested layout | v3 · Desktop layout | [48d5dad7-1a6a-4bd3-aeb1-16ea9cd7c318](http://127.0.0.1:4173/?run=48d5dad7-1a6a-4bd3-aeb1-16ea9cd7c318&role=client) |
| Please deliver two separate files: a photo of a laptop and a mobile layout for our homepage. | photo of a laptop | requested layout | requested layout → page content | v3 · Mobile layout | [0e692f30-e39e-4c06-bff8-a9f40501f527](http://127.0.0.1:4173/?run=0e692f30-e39e-4c06-bff8-a9f40501f527&role=client) |
| Please include a photo of a phone and a desktop mockup for the homepage. | photo of a phone | requested layout → page content | requested layout | v3 · Desktop layout | [6a4eaac0-1153-413c-a37b-6df9e7be3271](http://127.0.0.1:4173/?run=6a4eaac0-1153-413c-a37b-6df9e7be3271&role=client) |
| For the desktop layout, include a photo of a mobile phone. | photo of a mobile phone | requested layout → page content | requested layout | v3 · Desktop layout | [e9a9c51b-6d49-418c-91a1-e90506d79763](http://127.0.0.1:4173/?run=e9a9c51b-6d49-418c-91a1-e90506d79763&role=client) |
| Please include a photo of a phone and a desktop computer in the header. | photo of a phone and a desktop computer | requested layout → page content | requested layout → page content | v2 · Open | [21b4c318-074b-4a7d-9b14-88ec64b111a2](http://127.0.0.1:4173/?run=21b4c318-074b-4a7d-9b14-88ec64b111a2&role=client) |
| Please include both mobile and desktop layouts. | — | requested layout | requested layout | v3 · Mobile and desktop layouts | [8c158c10-1546-4bd0-bef6-7571e4b69e65](http://127.0.0.1:4173/?run=8c158c10-1546-4bd0-bef6-7571e4b69e65&role=client) |
| Please include both desktop and mobile layouts. | — | requested layout | requested layout | v3 · Mobile and desktop layouts | [da6d645b-e991-41f3-9fc2-99308ad1e4f4](http://127.0.0.1:4173/?run=da6d645b-e991-41f3-9fc2-99308ad1e4f4&role=client) |
| We need mobile and desktop versions of the landing page. | — | requested layout | requested layout | v3 · Mobile and desktop layouts | [7f21e25d-0d37-447f-9f43-edbc54a1a643](http://127.0.0.1:4173/?run=7f21e25d-0d37-447f-9f43-edbc54a1a643&role=client) |
| We haven't decided whether we need mobile or desktop layouts. | — | undecided | undecided | v2 · Open | [d26b4bcb-148a-48df-95ea-852638d1a3d7](http://127.0.0.1:4173/?run=d26b4bcb-148a-48df-95ea-852638d1a3d7&role=client) |

В файле наблюдений `source.content` содержит дословно выделенные фрагменты, а `source.layoutText` сохраняет весь остальной текст и заполнители с исходной длиной. В `replies.phone` и `replies.desktop` сохранены реальный вход классификатора, тело ответа Ollama с `message_id`, присутствие устройства в тексте макета и наличие текстового основания. Поля `changes`, `question`, `card` и `quotes` показывают результат Deal. Состояния записаны до отправки, в ожидании решения и после обновления. [Дословные ответы и состояния всех заказов](evidence/worker-022/photo-and-layout.json)

## Принятое предложение

В заказе `48d5dad7-1a6a-4bd3-aeb1-16ea9cd7c318` сервер выделил только `photo of a phone`. Компьютер сохранил основание в `a desktop layout for our homepage`. После подтверждения обе роли увидели v3 с Desktop layout, Design only и Dark. Поле Animation осталось открытым, а переданное No animation сохранилось среди пожеланий. В Proposal менеджер ввёл €280 и отправил автоматически составленный Scope. Обе роли после принятия и обновления показали версию 1 по брифу v3 со следующим текстом.

```text
Design only. Desktop layout. Dark theme. No animation.
```

[Карточка до подтверждения](evidence/worker-022/photo-layout-pending.png) · [Принятая версия у Анны](evidence/worker-022/photo-layout-accepted.png) · [Условия обеих ролей](evidence/worker-022/photo-layout-offer.json)

## Запуск и повтор

На этом Mac использованы установленный Google Chrome и локальная Ollama `qwen2.5:7b`. При запущенной Ollama команды из корня проекта открывают [Deal](http://127.0.0.1:4173).

```sh
ollama list
npm ci
npm run build
npm start
```

Начать независимый заказ можно через **New order → Set up project**. Для повтора новой группы и чтения следа принятого заказа выполните в другом терминале.

```sh
npm run test:ui -- photo-and-layout
npm run --silent trace -- 48d5dad7-1a6a-4bd3-aeb1-16ea9cd7c318
```

## Результаты проверок

`npm run check` и `npm run build` прошли. `npm test` — **17/17**. Полный `npm run test:ui` — **20/20 групп Chrome**, 114 комнат вместе со стартовыми. `coordinated-layouts` повторил 13 разборов в 11 заказах, включая добавление и замену формата. `A1-photo` повторил проверки роли изображённого устройства. Учебная карточка в S4 проверена отдельно от живого повтора после ответа прокси 503. [Результаты проверок](evidence/worker-022/checks.json) · [Все run_id](evidence/worker-022/runs.json)

| Сценарий | Ввод | Фактический результат | run_id |
| --- | --- | --- | --- |
| S1 | Design only. We need layouts for both mobile and desktop. | Предложены оба поля. Оценка €200–300, принята версия 1 за €275. | [939995f8-f351-42fc-b0e9-6508e4e7b97d](http://127.0.0.1:4173/?run=939995f8-f351-42fc-b0e9-6508e4e7b97d&role=client) |
| S2 | Some visitors will open the page on a phone, others on a computer. Prepare both versions. / Drop the desktop version. Keep a single layout for smartphones. | В первом заказе подтверждены оба макета. Во втором предложен Mobile layout, после обновления обе роли остались на v1. | [6782ccd4-4dec-48f0-81d8-ad3928cb8ec6](http://127.0.0.1:4173/?run=6782ccd4-4dec-48f0-81d8-ad3928cb8ec6&role=client)<br>[beec1f12-fc20-49ff-9de5-6a640be526bb](http://127.0.0.1:4173/?run=beec1f12-fc20-49ff-9de5-6a640be526bb&role=client) |
| S3 | We are planning a page for our spring workshop. Выбрано No animation. | Студия и исходящий запрос общего помощника получили разрешённое обобщение. Закрытые источники и пожелание о светлом фоне отсутствуют. | [be5e6802-dd23-4b31-88a6-5bd8dd1eccee](http://127.0.0.1:4173/?run=be5e6802-dd23-4b31-88a6-5bd8dd1eccee&role=client) |
| S4 | Make a desktop layout only. Ответ прокси 503, затем повтор. | Ошибка показана в Chrome, отдельный пример помечен Practice example. Повтор живого вызова предложил Desktop layout. Бриф прежний. | [52be591d-3e09-4cd8-adaa-bfd999367eaa](http://127.0.0.1:4173/?run=52be591d-3e09-4cd8-adaa-bfd999367eaa&role=client) |
| S5 | Use a light theme for this course. Затем попытка подтвердить устаревшую подсказку. Предложения €210 и €225. | Конфликты версий отклонены. Повтор принятия версии 2 дал одну запись. Новый независимый заказ пуст. | [d917550c-c2a5-4cf7-b709-36fd1829fc56](http://127.0.0.1:4173/?run=d917550c-c2a5-4cf7-b709-36fd1829fc56&role=client)<br>[2f087ce7-d275-4df6-a0f5-dede2dd98b60](http://127.0.0.1:4173/?run=2f087ce7-d275-4df6-a0f5-dede2dd98b60&role=client) |
| S6 | Design only. Please provide layouts for mobile and desktop. | Макеты синхронизировались в одиночной вкладке и обеих панелях показа. Предложение €260 видно в обеих ролях. Проверена ширина 390 px. | [1a738662-3741-4d13-94ab-05f95e65e821](http://127.0.0.1:4173/?run=1a738662-3741-4d13-94ab-05f95e65e821&role=client) |

Другие пройденные группы — `photo-and-layout`, `coordinated-layouts`, `proposal-motion`, `passport`, `video-pricing`, `participants`, `english`, `editable-questions`, `theme`, `A1`, `A2`, `A3`, `A1-photo`, `work-scope`. След каждого заказа читается через `npm run --silent trace -- <run_id>`.

## Передача

Правка рабочего кода находится в [server/formats.ts](server/formats.ts). Две матрицы фраз используют общую проверку карточек, согласия, состояния обеих ролей и принятия. Новый сценарий включён в полный набор. [tests/coordinated-layouts.ts](tests/coordinated-layouts.ts) · [tests/scenarios.ts](tests/scenarios.ts) · [Команды запуска и применения](README.md)

Накопительный патч проверен применением с `git apply --index --check` и `git apply --index` на чистой базе `5394783`. Сверены список файлов, их байты, исполняемые биты и итоговое Git-дерево. На восстановленной копии повторены сборка, доменные тесты, чтение архивных JSONL и новый браузерный сценарий с живой моделью. В проверенных девяти фразах расхождений с ожидаемыми карточками не осталось. Ссылки на заказы используют локальную SQLite этого Mac, а JSONL и снимки входят в патч.

---

# Deal · Передача 021 · 7 декабря 2026

Реплика `Please include both mobile and desktop layouts.` дала одну правку **Layouts → Mobile and desktop layouts**. У Анны и Forma до подтверждения был бриф v2 с открытым форматом. После **Apply to brief** и обновления обе роли увидели v3 с двумя макетами. Анна приняла предложение за €280 с этими условиями. [Принятый заказ](http://127.0.0.1:4173/?run=022013f7-c8b0-4879-83a9-2c9df206ab96&role=client) · [Накопительный патч 021](patches/021-deal-coordinated-layouts.patch)

## Воспроизведение на принятой 020

Проверено содержимое всех 765 файлов версии 020. Git-дерево `59ed354be7766bd68178044f2ded657288712ea1`. В свежем личном веб-заказе Anna → Forma клиент передал только `No animation`, отправил `Please design our website with a dark theme.` и подтвердил правку. Исходная реплика о двух макетах поступила при брифе v2 с `Design only`, `Dark`, Layouts Open и Animation Open. Ollama в режиме live классифицировала **оба устройства** как `requested layout`. При проверке сервер нашёл основание для desktop и потерял основание для mobile. Сохранены `changes = []` и вопрос студии `Do you need mobile layouts, desktop layouts, or both?`. После обновления обеих вкладок бриф остался v2. Новая доменная проверка упала на 020 на этой же конструкции, остальные 15 тестов прошли. [Исходный заказ из задания](http://127.0.0.1:4173/?run=27008c5e-f31e-4de7-b119-81d8ad0462a8&role=client&mode=present) · [Результат доменного теста на 020](evidence/worker-021/baseline/domain-test.json) · [Свежий заказ 020](http://127.0.0.1:4173/?run=711c8ebe-1caa-4611-83ee-fa3a696b79b4&role=studio) · [Дословные запросы и ответы](evidence/worker-021/baseline/baseline.json) · [JSONL](evidence/worker-021/baseline/711c8ebe-1caa-4611-83ee-fa3a696b79b4.jsonl)

Дословные ответы Ollama на 020 в порядке вызовов.

**Телефон**

```json
{
  "answer": "requested layout",
  "message_id": "aed8b8a8-8836-48a6-966e-3bba30a96d7e"
}
```

**Компьютер**

```json
{"answer": "requested layout", "message_id": "aed8b8a8-8836-48a6-966e-3bba30a96d7e"}
```

## Исправление

В `hasLayoutBasis` проверка для слова после устройства охватывала только ближайшее устройство. Теперь, если два устройства соединены союзом `and` и за ними стоит слово `layouts`, оно относится к обоим устройствам. Проверка поддерживает обратный порядок, `versions` и `mockups`. Для устройств, названных объектами фотографии, разбор выделяет целую группу, включая `mobile phone` и `desktop computer`. Смещения в исходной реплике сохраняются, поэтому обрезанная цитата не может вернуть устройству роль макета.

Вызов модели для каждого упомянутого устройства и подтверждение через интерфейс сохранились. Сервер применяет общее правило при оценке роли устройства в `screen` и при сверке исходного текста и самой цитаты в `groundedFormat`. Обе функции используют `hasLayoutBasis`. [Реализация в server/formats.ts](server/formats.ts) · [Обе стадии в разборе сообщения](server/model.ts) · [Доменные проверки](tests/domain.test.ts)

## Chrome с живой Ollama

Во всех 11 независимых заказах использованы Anna, Personal, Web и Forma, та же исходная реплика о дизайне с тёмной темой и переданное пожелание `No animation`. При получении карточки проверены обе роли, затем их вкладки обновлены. Для отрицательных примеров проверены пустой список правок, отсутствие кнопки применения и та же версия брифа. Модель `qwen2.5:7b`, режим `live`, фактический тег сверялся с ответами Ollama.

В колонках устройств приведено значение `answer` из ответа Ollama. Прочерк означает, что это устройство в реплике не упоминалось. Последние три записи относятся к одному заказу: исходный Desktop, добавление Mobile и затем исключение Desktop. Полные тела ответов Ollama с `message_id`, вход каждого классификатора, результат проверки текстового основания, цитаты из карточек и поля обеих ролей до решения и после обновления сохранены отдельно. [Доказательства всех реплик](evidence/worker-021/coordinated-layouts.json)

| Точная реплика клиента | Телефон · Ollama | Компьютер · Ollama | Карточка Deal | Форматы и версия у обеих ролей | run_id |
| --- | --- | --- | --- | --- | --- |
| Please include both mobile and desktop layouts. | requested layout | requested layout | Mobile and desktop layouts | v2 Open → v3 Mobile and desktop layouts | [022013f7-c8b0-4879-83a9-2c9df206ab96](http://127.0.0.1:4173/?run=022013f7-c8b0-4879-83a9-2c9df206ab96&role=client) |
| Please include both mobile and desktop layouts | requested layout | requested layout | Mobile and desktop layouts | v2 Open → v3 Mobile and desktop layouts | [215758a7-17c7-4450-a5d0-5afdd5477194](http://127.0.0.1:4173/?run=215758a7-17c7-4450-a5d0-5afdd5477194&role=client) |
| Please include both desktop and mobile layouts. | requested layout | requested layout | Mobile and desktop layouts | v2 Open → v3 Mobile and desktop layouts | [70e5e28c-289d-46d0-9a1d-b9759c431d35](http://127.0.0.1:4173/?run=70e5e28c-289d-46d0-9a1d-b9759c431d35&role=client) |
| We need mobile and desktop versions of the landing page. | requested layout | requested layout | Mobile and desktop layouts | v2 Open → v3 Mobile and desktop layouts | [db116d38-4daa-48c5-bd7d-f7234389eba0](http://127.0.0.1:4173/?run=db116d38-4daa-48c5-bd7d-f7234389eba0&role=client) |
| We need layouts for both mobile and desktop. | requested layout | requested layout | Mobile and desktop layouts | v2 Open → v3 Mobile and desktop layouts | [0eaf11d2-7065-485a-896d-5f40905d2f50](http://127.0.0.1:4173/?run=0eaf11d2-7065-485a-896d-5f40905d2f50&role=client) |
| Please include the mobile layout only. | requested layout | — | Mobile layout | v2 Open → v3 Mobile layout | [3e04b7b3-cd99-4b34-beab-43a2a5f35eb6](http://127.0.0.1:4173/?run=3e04b7b3-cd99-4b34-beab-43a2a5f35eb6&role=client) |
| Please include the desktop layout only. | — | requested layout | Desktop layout | v2 Open → v3 Desktop layout | [d0cd4086-9af2-4afb-a676-b4d630cf9e4b](http://127.0.0.1:4173/?run=d0cd4086-9af2-4afb-a676-b4d630cf9e4b&role=client) |
| We haven't decided whether we need mobile or desktop layouts. | undecided | undecided | Нет правок. Вопрос студии | v2 Open → v2 Open | [dceca0fb-0845-4889-bb8d-f1122999d746](http://127.0.0.1:4173/?run=dceca0fb-0845-4889-bb8d-f1122999d746&role=client) |
| Please include a photo of a phone and a desktop computer in the header. | requested layout | requested layout | Нет правок. Вопрос студии | v2 Open → v2 Open | [c46a49bd-a399-4a2f-a293-b588c30a33b8](http://127.0.0.1:4173/?run=c46a49bd-a399-4a2f-a293-b588c30a33b8&role=client) |
| For the desktop layout, include a photo of a mobile phone. | requested layout | requested layout | Desktop layout | v2 Open → v3 Desktop layout | [a5eda61b-1492-4b18-b9af-1b9b650e528c](http://127.0.0.1:4173/?run=a5eda61b-1492-4b18-b9af-1b9b650e528c&role=client) |
| Please include the desktop layout only. | — | requested layout | Desktop layout | v2 Open → v3 Desktop layout | [ca1c79ce-0f8a-43c7-85c2-72addcc52865](http://127.0.0.1:4173/?run=ca1c79ce-0f8a-43c7-85c2-72addcc52865&role=client) |
| Please add a mobile layout as well. | requested layout | — | Mobile and desktop layouts | v3 Desktop layout → v4 Mobile and desktop layouts | [ca1c79ce-0f8a-43c7-85c2-72addcc52865](http://127.0.0.1:4173/?run=ca1c79ce-0f8a-43c7-85c2-72addcc52865&role=client) |
| Drop the desktop layout. Keep only the mobile layout. | requested layout | excluded layout | Mobile layout | v4 Mobile and desktop layouts → v5 Mobile layout | [ca1c79ce-0f8a-43c7-85c2-72addcc52865](http://127.0.0.1:4173/?run=ca1c79ce-0f8a-43c7-85c2-72addcc52865&role=client) |

В заказе с репликой «Please include a photo of a phone and a desktop computer in the header.» ответы модели (телефон / компьютер) — `requested layout` / `requested layout`. Сервер отнёс оба устройства к содержимому фотографии. Поле осталось открытым. [След](evidence/worker-021/c46a49bd-a399-4a2f-a293-b588c30a33b8.jsonl)

В заказе с репликой «For the desktop layout, include a photo of a mobile phone.» ответы модели (телефон / компьютер) — `requested layout` / `requested layout`. Сервер сохранил формат компьютера, а телефон отнёс к содержимому фотографии. [След](evidence/worker-021/a5eda61b-1492-4b18-b9af-1b9b650e528c.jsonl)

В исходном заказе после подтверждения сохранились Design only, Dark, Animation Open и переданная формулировка No animation. В автоматически составленном предложении студия указала цену €280. После принятия и обновления клиента и студии сохранилась версия предложения 1 по брифу v3. Обе роли показали следующий текст.

```text
Design only. Mobile and desktop layouts. Dark theme. No animation.
```

[Карточка до подтверждения](evidence/worker-021/layouts-pending.png) · [Принятый заказ у клиента](evidence/worker-021/layouts-accepted.png) · [Условия обеих ролей](evidence/worker-021/layouts-offer.json)

## Запуск, повтор нового сценария и чтение следа

Запустите локальную Ollama. Использована установленная модель `qwen2.5:7b` с ID `845dbda0ea48`, 4,7 GB. Выполните команды из корня проекта.

```sh
ollama list
npm ci
npm run build
npm start
```

[Открыть Deal](http://127.0.0.1:4173). **New order → Set up project** позволяет выбрать профиль Anna, личный веб-проект и студию Forma. Для независимого повтора выполните команду в другом терминале.

```sh
npm run test:ui -- coordinated-layouts
```

Команда читает след принятого заказа из SQLite или из приложенного архива.

```sh
npm run --silent trace -- 022013f7-c8b0-4879-83a9-2c9df206ab96
```

## Результаты проверок

`npm run check` и `npm run build` прошли. `npm test` — **16/16**. Полный `npm run test:ui` в установленном Chrome — **19/19 групп**, всего 96 комнат с учётом стартовых. Учебная карточка в S4 проверена отдельно. Повтор после ответа прокси 503 прошёл через живую модель. [Результаты проверок](evidence/worker-021/checks.json) · [Список групп и run_id](evidence/worker-021/runs.json)

| Сценарий | Ввод | Фактический результат | run_id |
| --- | --- | --- | --- |
| S1 | Design only. We need layouts for both mobile and desktop. | Предложены оба поля. Оценка €200–300, принята версия 1 за €275. | [326a8d33-c938-4cc5-8290-025ab933f014](http://127.0.0.1:4173/?run=326a8d33-c938-4cc5-8290-025ab933f014&role=client) |
| S2 | Some visitors will open the page on a phone, others on a computer. Prepare both versions. / Drop the desktop version. Keep a single layout for smartphones. | В первом заказе подтверждены оба макета. Во втором предложен Mobile layout, после обновления обе роли остались на v1. | [fe0b6a7c-bf5e-499d-a4a8-fb5e52e232cc](http://127.0.0.1:4173/?run=fe0b6a7c-bf5e-499d-a4a8-fb5e52e232cc&role=client)<br>[1bb0e6db-ed19-47c1-a6ab-9a4dc74be59a](http://127.0.0.1:4173/?run=1bb0e6db-ed19-47c1-a6ab-9a4dc74be59a&role=client) |
| S3 | We are planning a page for our spring workshop. Выбрано No animation. | Студия и исходящий запрос общего помощника получили разрешённое обобщение. Закрытые источники и пожелание о светлом фоне отсутствуют. | [3a7c5776-3d07-41ff-893f-d95e73f328fc](http://127.0.0.1:4173/?run=3a7c5776-3d07-41ff-893f-d95e73f328fc&role=client) |
| S4 | Make a desktop layout only. Ответ прокси 503, затем повтор. | Ошибка показана в Chrome, отдельный пример помечен Practice example. Повтор живого вызова предложил Desktop layout. Бриф прежний. | [fccda154-2cfa-4bbf-b07f-f5bfe5377c9c](http://127.0.0.1:4173/?run=fccda154-2cfa-4bbf-b07f-f5bfe5377c9c&role=client) |
| S5 | Use a light theme for this course. Затем попытка подтвердить устаревшую подсказку. Предложения €210 и €225. | Конфликты версий отклонены. Повтор принятия версии 2 дал одну запись. Новый независимый заказ пуст. | [0ea6bc68-e951-4371-abed-5f2837ca739e](http://127.0.0.1:4173/?run=0ea6bc68-e951-4371-abed-5f2837ca739e&role=client)<br>[eec526e9-eb80-4d3b-9fed-a3493c2bc290](http://127.0.0.1:4173/?run=eec526e9-eb80-4d3b-9fed-a3493c2bc290&role=client) |
| S6 | Design only. Please provide layouts for mobile and desktop. | Макеты синхронизировались в одиночной вкладке и обеих панелях показа. Предложение €260 видно в обеих ролях. Проверена ширина 390 px. | [b5719fa8-1727-4769-bae5-d39b9b8dbca8](http://127.0.0.1:4173/?run=b5719fa8-1727-4769-bae5-d39b9b8dbca8&role=client) |

Остальные прошедшие группы — `coordinated-layouts`, `proposal-motion`, `passport`, `video-pricing`, `participants`, `english`, `editable-questions`, `theme`, `A1`, `A2`, `A3`, `A1-photo`, `work-scope`. Для любого UUID из таблицы доступен `npm run --silent trace -- <run_id>`.

## Поставка и границы

Новый браузерный сценарий подключён в [tests/scenarios.ts](tests/scenarios.ts). Проверки состояний и запись ответов находятся в [tests/coordinated-layouts.ts](tests/coordinated-layouts.ts). Обновлены команды в [README.md](README.md). Рабочая БД остаётся локальной. Ссылки на заказы используют эту БД, а снимки и JSONL переносятся вместе с патчем.

Патч собран от `5394783` с первоначальными `AGENTS.md` и `project.md`. На чистой копии проверены `git apply --index --check`, применение, набор файлов, их байты, исполняемые биты и итоговое Git-дерево. На восстановленных файлах повторены установка зависимостей, сборка, доменные тесты, чтение архивных следов и весь новый сценарий через Chrome с живой 7B. В согласованной матрице воспроизводимых сбоев после исправления не обнаружено.

---

# Deal · Передача 020 · 7 декабря 2026

В личном веб-заказе Anna → Forma после редактирования пожелания на `Gentle animation is welcome` поле Animation (Motion) осталось открытым. В принятом предложении за €280 сохранились только дизайн и тёмная тема. [Открыть принятый заказ](http://127.0.0.1:4173/?run=d42f7a95-eecc-4552-8d75-77ca9043299d&role=client) · [Накопительный патч 020](patches/020-deal-proposal-motion.patch)

## Причина и правило формирования предложения

В 019 функция `defaultTerms` восстанавливала запрет по ID паспортной записи `still`. ID переживает редактирование текста. В чистой копии 019 новая проверка остановилась прямо в редакторе. Студия получила `Gentle animation is welcome`, показывала открытый Motion, но Scope заканчивался строкой `Design only. Dark theme. No animation.`. Доменная и браузерная проверки завершились с кодом 1 на этом расхождении. [Черновик и ответы модели в заказе a32b7c4d-2e2a-4596-817a-2542e9e6292d](evidence/worker-020/baseline/019-draft.json) · [Результаты двух проверок 019](evidence/worker-020/baseline/regression.json)

Теперь при создании черновика подтверждённое поле Motion определяет условие заказа. Если поле открыто, редактор проверяет **текст сохранённого для этой студии согласия**. Явное `No animation` добавляет один запрет. Учитывается также историческое `Без анимации`, допускаются различия регистра, пробелы по краям и точка в конце. Разрешение мягкой анимации остаётся справкой для студии. Пользователь по-прежнему может отредактировать и сохранить собственный текст предложения. [defaultTerms в src/offers.tsx](src/offers.tsx)

Живой прогон обнаружил ещё один источник запрета. Когда исходное `No animation` передавалось вместе с просьбой о тёмной теме, классификатор Motion видел паспорт в общем контексте и предлагал записать запрет в бриф по этой реплике. Изолирован вход существующего вызова Motion. Модель получает текущую реплику и предыдущий вопрос студии для интерпретации ответа. Общий помощник по уточнениям по-прежнему получает разрешённый снимок. Исходящие запросы проверены в S3 и passport. Составление, отправка и принятие каждого из четырёх предложений потребовали по **0 вызовов** модели. Схема SQLite прежняя. [Прогон с ошибочной правкой брифа](evidence/worker-020/baseline/motion-from-preference.json) · [server/model.ts](server/model.ts) · [Фактические запросы S3](evidence/worker-020/privacy-requests.json)

На промежуточной сборке новая формулировка вопроса к модели ошибочно добавляла запрет к реплике `The Figma designs are ready. We only need you to build the page in HTML and CSS.`. В поставке сохранён отдельный вопрос 019 о явном решении по анимации и изолирован его контекст. В повторе появилась единственная правка **Implementation only**. [Первичное расхождение](evidence/worker-020/baseline/figma-development.json) · [Исправленный заказ 2a62eef0-ce19-487a-ab0f-3b6a874b66da](evidence/worker-020/2a62eef0-ce19-487a-ab0f-3b6a874b66da.jsonl)

## Четыре принятых заказа

Каждый заказ начат отдельно через интерфейс Chrome. Исходная реплика во всех четырёх — `Please design our website with a dark theme.` После подтверждения обе роли увидели v2, Design only, Dark, Motion Open. В четвёртом заказе Анна дополнительно написала `For this project, please include animation on the website.` и подтвердила предложенную правку. Паспортная запись при этом сохранила текст `No animation`.

| Сценарий | Снимок пожеланий Forma | Motion у обеих ролей при отправке и после принятия | Ответ Ollama по Motion | Заказ (run_id) и подробности |
| --- | --- | --- | --- | --- |
| Исходное | No animation | v2 · Open | unspecified | [a8296f44-aa3e-43ec-bb37-a1931761e521](http://127.0.0.1:4173/?run=a8296f44-aa3e-43ec-bb37-a1931761e521&role=client) · [JSON](evidence/worker-020/motion-original.json) |
| Изменённое | Gentle animation is welcome | v2 · Open | unspecified | [d42f7a95-eecc-4552-8d75-77ca9043299d](http://127.0.0.1:4173/?run=d42f7a95-eecc-4552-8d75-77ca9043299d&role=client) · [JSON](evidence/worker-020/motion-edited.json) |
| Скрытое | Пусто | v2 · Open | unspecified | [833d5758-97ea-46f4-8e70-fad8725d4ac0](http://127.0.0.1:4173/?run=833d5758-97ea-46f4-8e70-fad8725d4ac0&role=client) · [JSON](evidence/worker-020/motion-hidden.json) |
| Явное решение текущего заказа | No animation | v3 · Include animation | unspecified → include animation | [8f60530e-ab06-4eeb-b9e6-7cb26fd3d4d5](http://127.0.0.1:4173/?run=8f60530e-ab06-4eeb-b9e6-7cb26fd3d4d5&role=client) · [JSON](evidence/worker-020/motion-override.json) |

Версии сверены дословно. Менеджер ввёл только цену €280. После отправки и затем после принятия обновлены вкладки клиента и студии. Во всех четырёх заказах это версия предложения 1. В каждом заказе черновик, отправленный и принятый тексты совпали, включая переносы строк. В JSON поля `draft`, `sent.client.scope`, `sent.studio.scope`, `accepted.client.scope` и `accepted.studio.scope` содержат полный текст. Там же сохранены реальные запросы и ответы Ollama, версия брифа и цена 28000 евроцентов.

**Исходное пожелание**

```text
Please design our website with a dark theme.
Design only. Dark theme. No animation.
```

**Изменённое и скрытое пожелания**

```text
Please design our website with a dark theme.
Design only. Dark theme.
```

**Подтверждённое решение включить анимацию**

```text
Design only. Dark theme. Include animation.
```

В скрытом случае у Анны было обычное `No animation`. У Forma после передачи — пустой массив согласия. Проверены экран, серверная проекция студии и фактический пользовательский контекст каждого запроса к общей модели. В схеме ответа и списке вариантов `no animation` обозначает один из вариантов классификации для любого заказа. [Данные скрытого случая](evidence/worker-020/motion-hidden.json)

Два снимка заказа с изменённым пожеланием показывают открытый Motion, справку о мягкой анимации и одинаковый Scope. [Редактор у Forma](evidence/worker-020/motion-edited-draft.png) · [Принятая версия у Анны после обновления](evidence/worker-020/motion-edited-accepted.png)

Все четыре принятых заказа дополнительно открыты в Chrome у обеих ролей на обычном сервере после его перезапуска. [Сохранённые условия и брифы](evidence/worker-020/reopened.json)

## Запуск и повтор

Использованы Node 24.2.0, Google Chrome 158.0.8127.108 и локальная Ollama `qwen2.5:7b`, режим `live`, ID `845dbda0ea48`, 4,7 GB. При запущенной Ollama команды из корня проекта открывают приложение на [127.0.0.1:4173](http://127.0.0.1:4173).

```sh
ollama list
npm ci
npm run build
npm start
```

В интерфейсе **New order → Set up project** позволяет выбрать Anna, Personal, Web и Forma и открыть паспорт. Для автоматического повтора используются установленные Chrome и модель.

```sh
npm run check
npm test
npm run test:ui -- proposal-motion
npm run test:ui
```

Команды чтения следов приведены в порядке таблицы. Ссылки на принятые заказы открываются в локальной базе этого Mac. JSONL входят в патч и читаются также в чистой копии без рабочей БД.

```sh
npm run --silent trace -- a8296f44-aa3e-43ec-bb37-a1931761e521
npm run --silent trace -- d42f7a95-eecc-4552-8d75-77ca9043299d
npm run --silent trace -- 833d5758-97ea-46f4-8e70-fad8725d4ac0
npm run --silent trace -- 8f60530e-ab06-4eeb-b9e6-7cb26fd3d4d5
```

## Результаты регрессии

Типизация и production-сборка прошли. Доменные тесты — **15/15**. Полный прогон Chrome — **18/18 групп**, 74 комнаты вместе со стартовыми. В S4 ошибка провайдера воспроизводилась ответом 503 от прокси. Учебная карточка помечена как fixture, повтор проверен на живой 7B. [Результаты групп](evidence/worker-020/checks.json) · [Все run_id и соответствующие JSONL](evidence/worker-020/runs.json)

| Сценарий | Ввод | Фактический результат | run_id |
| --- | --- | --- | --- |
| S1 | Design only. We need layouts for both mobile and desktop. | Предложены оба поля. Оценка €200–300, принята версия 1 за €275. | [3138def4-6144-48bd-aa7e-c601decc66de](http://127.0.0.1:4173/?run=3138def4-6144-48bd-aa7e-c601decc66de&role=client) |
| S2 | Some visitors will open the page on a phone, others on a computer. Prepare both versions. / Drop the desktop version. Keep a single layout for smartphones. | В первом заказе подтверждены оба макета. Во втором предложен Mobile layout, после обновления обе роли остались на v1. | [496ea44e-5adf-4162-a9b6-162eb15cfb9d](http://127.0.0.1:4173/?run=496ea44e-5adf-4162-a9b6-162eb15cfb9d&role=client)<br>[5b0952b8-7284-423c-bdfb-113b59913367](http://127.0.0.1:4173/?run=5b0952b8-7284-423c-bdfb-113b59913367&role=client) |
| S3 | We are planning a page for our spring workshop. Выбрано No animation. | Студия и исходящий запрос общего помощника получили разрешённое обобщение. Закрытые источники и пожелание о светлом фоне отсутствуют. | [7b91dba7-7294-44e6-add6-9dad07003bf3](http://127.0.0.1:4173/?run=7b91dba7-7294-44e6-add6-9dad07003bf3&role=client) |
| S4 | Make a desktop layout only. Ответ прокси 503, затем повтор. | Ошибка показана в Chrome, отдельный пример помечен Practice example. Повтор живого вызова предложил Desktop layout. Бриф прежний. | [6cd43f6d-8e24-47b7-90a4-5dba9b3fad87](http://127.0.0.1:4173/?run=6cd43f6d-8e24-47b7-90a4-5dba9b3fad87&role=client) |
| S5 | Use a light theme for this course. Затем попытка подтвердить устаревшую подсказку. Предложения €210 и €225. | Конфликты версий отклонены. Повтор принятия версии 2 дал одну запись. Новый независимый заказ пуст. | [8ac12767-a864-4072-95ee-34a4cb0812f7](http://127.0.0.1:4173/?run=8ac12767-a864-4072-95ee-34a4cb0812f7&role=client)<br>[919f831c-a0da-47b8-928b-ac02547b60b4](http://127.0.0.1:4173/?run=919f831c-a0da-47b8-928b-ac02547b60b4&role=client) |
| S6 | Design only. Please provide layouts for mobile and desktop. | Макеты синхронизировались в одиночной вкладке и обеих панелях показа. Предложение €260 видно в обеих ролях. Проверена ширина 390 px. | [82880087-6eb9-4450-a1a1-a54f8f9ca878](http://127.0.0.1:4173/?run=82880087-6eb9-4450-a1a1-a54f8f9ca878&role=client) |

Остальные успешно пройденные группы — `proposal-motion`, `passport`, `video-pricing`, `participants`, `english`, `editable-questions`, `theme`, `A1`, `A2`, `A3`, `A1-photo`, `work-scope`. След каждого заказа читается через `npm run --silent trace -- <run_id>`.

Регрессия закреплена в [tests/domain.test.ts](tests/domain.test.ts) и [tests/proposal-motion.ts](tests/proposal-motion.ts). [tests/scenarios.ts](tests/scenarios.ts) запускает группу и проверяет новый вход Motion в S3. [tests/passport.ts](tests/passport.ts) сверяет приватность разрешённого контекста у второй студии. Команды запуска и применения обновлены в [README.md](README.md).

## Поставка и границы исправления

Патч собран поверх 019 от исходного дерева `5394783`, которое содержит только `project.md` и `AGENTS.md`. Проверены `git apply --index --check`, применение, набор файлов, их побайтовое содержимое, исполняемые биты и итоговое Git-дерево. На восстановленной копии проверены установка зависимостей, сборка, 15 доменных тестов, чтение архивных JSONL и новый браузерный сценарий с живой моделью.

Правило касается автоматически создаваемого Scope. Уже сохранённый менеджером черновик и ранее отправленное или принятое предложение сохраняют свой текст. Свободные паспортные формулировки остаются справкой. В описанных четырёх случаях воспроизводимых сбоев после исправления не обнаружено.

---

# Deal · Передача 019 · 7 декабря 2026

Новый клиент может зарегистрировать паспорт, передать одной студии выбранное обобщение и сохранить отдельную историю для следующей категории. У видеозаказа подтверждены длительность, субтитры и темп. В принятой версии предложения цена €275 при последней оценке €180–240. [Открыть принятый заказ в режиме показа](http://127.0.0.1:4173/?run=7c2879c3-31f1-40f2-a81b-740edf912a2e&role=client&mode=present) · [Сравнить тот же бриф у Meridian](http://127.0.0.1:4173/?run=ab5fe301-a5e9-4322-b8d0-fa1694f1aa97&role=studio)

## Запуск и повтор

Рабочая база — `main@0629f789094215509755e0ed8e2ee8fe296f1410`. Node 24.2.0, Chrome 158.0.8127.108, Ollama `qwen2.5:7b`, digest `845dbda0ea48ed749caafd9e6037047aa19acfcfd82e704d7ca97d631a0b697e`, 4,7 GB, контекст 4096. Запустите Ollama и из корня проекта выполните команды.

```sh
ollama pull qwen2.5:7b
npm ci
npm run build
npm start
```

[Открыть Deal](http://127.0.0.1:4173). Ссылки на заказы используют локальную SQLite этого Mac. На другой машине их воспроизводит Chrome-сценарий. Архивные следы читаются сразу после установки зависимостей.

```sh
npm run check
npm test
npm run test:ui -- passport participants video-pricing
npm run test:ui
npm run --silent trace -- 0fa536f1-74f9-4e58-9a76-865047057f58
npm run --silent trace -- 2f7031f7-87b6-4cd6-8e8b-f37b8bbb75bf
npm run --silent trace -- 7c2879c3-31f1-40f2-a81b-740edf912a2e
npm run --silent trace -- ab5fe301-a5e9-4322-b8d0-fa1694f1aa97
```

Для своего прогона откройте **Set up project**, выберите клиента, контекст, затем **Suggest service**, проверьте категорию и студию. **Open project passport** открывает регистрацию. **Skip and start order** сразу передаёт запрос с пустым выбором. Для следующей студии нажмите **Set up project** в блоке **Start another project**. **New order** заводит независимую демосессию. Прежний быстрый веб-заказ Anna → Forma доступен через **Share brief** на стартовом экране.

## Паспорт и границы передачи

| Ввод или действие | Ожидание | Результат в Chrome |
| --- | --- | --- |
| Загрузка .txt, ответ HTTP 503 от тестового прокси, обновление и повтор | Ввод переживает отказ и обновление, модель извлекает подкреплённые текстом записи | Материал восстановлен дословно. Модель извлекла «Generous Whitespace / Clear, Descriptive Section Headings». Запись отредактирована, вторая удалена. [Первый заказ](http://127.0.0.1:4173/?run=0fa536f1-74f9-4e58-9a76-865047057f58&role=client) |
| I generally prefer minimalist website designs across my projects. | Явная привычка сохранится приватно | Запись с цитатой и номером заказа обнаружена в клиентском профиле. Список разрешений первого заказа остался пустым. |
| Выбрать для Meridian только «Leave generous space between sections.» | Студия и общий помощник получат одну запись | Сверены UI, серверная проекция и реальные HTTP-запросы к Ollama. Файл, маркер Juniper Lantern, бюджет, предыдущий запрос, отзыв и второе обобщение отсутствуют. [Заказ Meridian](http://127.0.0.1:4173/?run=2f7031f7-87b6-4cd6-8e8b-f37b8bbb75bf&role=studio) |
| Корпоративный веб-заказ Mira, **Skip and start order** | Пустая история, немедленный переход к обсуждению | Студия увидела нейтральное сообщение. [Корпоративный заказ](http://127.0.0.1:4173/?run=a9418b47-418f-421d-9a02-e371e853ee32&role=studio) |
| Первое личное видео, пример Long takes, «I like pauses between cuts so viewers can study each sculpture.» | Открывается пустой видеопаспорт, учитывается объяснение клиента | Модель сохранила «Long Pauses Between Cuts». Источник и дословная цитата привязаны к видео. [Видеопаспорт](http://127.0.0.1:4173/?run=3a642ef9-9601-4598-a041-d585b9610950&role=client) |
| Независимый демопрогон Mira и отдельная проверка Leo | Профиль Mira пуст. Можно исправить предложенную по описанию услугу | В чистом показе история пуста. У Leo категорию web заменили на video, выбрали Meridian, проверили приватность бюджета и предыдущих исполнителей. [Чистый паспорт](http://127.0.0.1:4173/?run=6e2ed96a-d975-4815-977d-a835b65d11fd&role=client) · [Выбор Leo](http://127.0.0.1:4173/?run=344e3ced-ddb3-4268-a7c0-47b5cf8adf4e&role=client&mode=present) |

Для повтора загрузки используйте [exhibition-guide.txt](tests/material/exhibition-guide.txt). Проекции API для второй студии и принятой версии записаны в [role-views.json](evidence/worker-019/role-views.json). Дословные материалы, запросы и ответы модели сохранены в [passport.json](evidence/worker-019/passport.json). Выбор участников сохранён в [participants.json](evidence/worker-019/participants.json). [Снимок регистрации](evidence/worker-019/passport-upload.png)

## Стоимость в переписке

Splice берёт €60/ч, Meridian — €80/ч. Обе студии имеют собственные подготовленные примеры 30-секундного монтажа за 3 и 4 часа. Субтитры добавляют час. Длительность 60 секунд добавляет два часа. Темп не меняет часы. Сервер хранит ставки, границы оценки и цену предложения в целых евроцентах.

| Реплика | Подтверждённая версия | Причина | Ожидаемая и фактическая оценка Splice |
| --- | --- | --- | --- |
| Edit our exhibition footage into a video. Leave captions out. | 2 | Captions excluded | Ожидается длительность |
| Deliver a thirty-second cut with a gentle editing pace. | 3 | Final duration · 30 seconds. Editing pace · Gentle pace | €180–240 |
| Please add subtitles to the finished film. | 4 | Captions added | €240–300 |
| Drop the subtitles from the final cut. | 5 | Captions excluded | €180–240 |
| Switch the rhythm to quick cuts and a fast pace. | 6 | Editing pace · Fast pace | €180–240 |

Сверены превью, состояние до решения и одинаковые записи обеих ролей после обновления. Пять решений дали пять записей. Два поля в v3 дали одну запись. После каждого подтверждения повторён тот же запрос на применение. Отклонение «Make the final cut sixty seconds long.» сохранило v6 и число записей. Менеджер отправил «30-second exhibition edit. Fast cuts, without captions.» за €275. Обе роли после обновления показали принятую версию 1 по брифу v6. При том же брифе у Meridian получено €240–320. [Наблюдения, ответы модели и состояния](evidence/worker-019/video-pricing.json) · [Чат клиента](evidence/worker-019/cost-client.png) · [Чат студии](evidence/worker-019/cost-studio.png)

На первых живых прогонах «Leave captions out» оставляло субтитры открытыми, а в запросе «thirty-second cut with a gentle editing pace» появлялся только темп. Классификатор теперь задаёт отдельный вопрос о каждом параметре и привязывает вариант к подходящему предложению текущей реплики. Для длительности требуется подтверждающее обозначение времени. Оба исходных ввода повторены в таблице выше. Отдельно проверены синонимы subtitles и fast cuts. [Первичные наблюдения и состояния SQLite](evidence/worker-019/development/video-probes.json)

## Регрессия

Типы и production-сборка прошли. Доменные тесты — 14/14. Chrome — 17/17 групп, 66 заказов, включая стартовые комнаты. Живые вызовы проверены по тегу фактического ответа Ollama. Файл, пользовательские реплики, извлечение и вычисление оценок прошли через интерфейс. Начальные персонажи, бюджеты, примеры для выбора, исторические часы и тарифы подготовлены. Учебная карточка в S4 проверена отдельно от живого повтора.

| Сценарий | Ввод | Фактический результат | run_id |
| --- | --- | --- | --- |
| S1 | Design only. We need layouts for both mobile and desktop. | Предложены оба поля. Оценка €200–300, принята версия 1 за €275. | [120f5217-2d7b-4ed2-9e9d-7f726882babd](http://127.0.0.1:4173/?run=120f5217-2d7b-4ed2-9e9d-7f726882babd&role=client) |
| S2 | Some visitors will open the page on a phone, others on a computer. Prepare both versions. / Drop the desktop version. Keep a single layout for smartphones. | В первом заказе подтверждены оба макета. Во втором предложен Mobile layout, после обновления обе роли остались на v1. | [834c1152-4430-4251-9c06-04a005ef906f](http://127.0.0.1:4173/?run=834c1152-4430-4251-9c06-04a005ef906f&role=client)<br>[16811385-10b6-41d0-ad69-1177cbd5df51](http://127.0.0.1:4173/?run=16811385-10b6-41d0-ad69-1177cbd5df51&role=client) |
| S3 | We are planning a page for our spring workshop. Выбрано No animation. | Студия и исходящий запрос общего помощника получили разрешённое обобщение. Закрытые источники и пожелание о светлом фоне отсутствуют. | [ba848904-20f5-42d1-84f6-085ad48f9b74](http://127.0.0.1:4173/?run=ba848904-20f5-42d1-84f6-085ad48f9b74&role=client) |
| S4 | Make a desktop layout only. Ответ прокси 503, затем повтор. | Ошибка показана в Chrome, отдельный пример помечен Practice example. Повтор живого вызова предложил Desktop layout. Бриф прежний. | [fd18cbb9-6237-4f4e-9702-2829d7cb2a20](http://127.0.0.1:4173/?run=fd18cbb9-6237-4f4e-9702-2829d7cb2a20&role=client) |
| S5 | Use a light theme for this course. Затем попытка подтвердить устаревшую подсказку. Предложения €210 и €225. | Конфликты версий отклонены. Повтор принятия версии 2 дал одну запись. Новый независимый заказ пуст. | [321ddf8d-34c7-4370-aa9d-0ee3fd9a195c](http://127.0.0.1:4173/?run=321ddf8d-34c7-4370-aa9d-0ee3fd9a195c&role=client)<br>[09592f42-3bc3-412b-9436-71ea12cc3437](http://127.0.0.1:4173/?run=09592f42-3bc3-412b-9436-71ea12cc3437&role=client) |
| S6 | Design only. Please provide layouts for mobile and desktop. | Макеты синхронизировались в одиночной вкладке и обеих панелях показа. Предложение €260 видно в обеих ролях. Проверена ширина 390 px. | [746ace53-e06b-496d-bd0c-7ecebb658967](http://127.0.0.1:4173/?run=746ace53-e06b-496d-bd0c-7ecebb658967&role=client) |

В остальных регрессиях Chrome прошли [A1 (4)](http://127.0.0.1:4173/?run=3996d494-4239-4f1c-830d-6c2e8616406d&role=client) · [A2 (2)](http://127.0.0.1:4173/?run=ed296ab2-fa84-447e-87f7-c151c2eaf28b&role=client) · [A3 (1)](http://127.0.0.1:4173/?run=d6abeb70-0461-4d24-ad6c-849b1f397d9d&role=client) · [A1-photo (7)](http://127.0.0.1:4173/?run=3f4bbf1d-01d7-4aa4-b126-b5e9bef3fe55&role=client) · [work-scope (13)](http://127.0.0.1:4173/?run=a0488b07-fad6-45c4-9bf7-dd17cc9862f4&role=client) · [theme (10)](http://127.0.0.1:4173/?run=76259d11-285d-4a03-8703-e6ae633741a0&role=client) · [editable-questions (5)](http://127.0.0.1:4173/?run=af9abb9a-8577-4a04-90fc-5e2ff058ab99&role=client) · [english (4)](http://127.0.0.1:4173/?run=5ec86486-cd8d-4a50-b307-924b2521adc9&role=client). Все UUID и JSONL доступны в [каталоге прогонов](evidence/worker-019/runs.json). Подставьте любой UUID в `npm run --silent trace -- <run_id>`.

## Изменения и ограничения

- [server/passport.ts](server/passport.ts) и [server/project-store.ts](server/project-store.ts) ведут регистрацию, отдельный приватный вызов модели, исходный ввод и сохранённые предпочтения. Ключ области — независимая демосессия, клиент, контекст и категория. SQLite хранит согласие как копию выбранной формулировки в конкретном заказе. Изменение или удаление записи владельцем сохраняет прежний снимок студии.
- [server/video.ts](server/video.ts) проверяет выбранные поля видеобрифа и основания в текущей реплике. [server/pricing.ts](server/pricing.ts) считает диапазоны. Подтверждение и одна запись в `cost_entries` с ключом `(run, version)` сохраняются внутри одной транзакции. При недостающих данных выводится требуемый параметр. Принятая цена берётся из версии коммерческого предложения.
- [src/passport.tsx](src/passport.tsx) и [src/cost.tsx](src/cost.tsx) используются в рабочем и презентационном режимах. Правила разделения данных и маршрут регистрации зафиксированы в [project.md](project.md). [Источник Team 5](https://docs.google.com/document/d/15EvV_pajEHaiGvTZXYyzx_gRroeZge03Hug50getjHg/edit?tab=t.0#heading=h.ed7y9a11r0do)
- Демороли переключаются локально без аутентификации. Переносимость ограничена общей SQLite и выбранным профилем внутри демосессии. Корпоративный контекст моделируется отдельным паспортом локального клиента. Управление сотрудниками и межорганизационная авторизация требуют отдельной реализации.
- Загрузка принимает UTF-8 .txt до 8 000 символов. В видео доступны 30 и 60 секунд, включение и исключение субтитров, два темпа монтажа. Веб-оценка требует совпадения с закрытыми аналогами. При отсутствии аналога студия может выставить цену вручную.
- Автосохранение из обсуждения охватывает явно выраженные привычки на английском с признаками постоянства. Для неявных предпочтений нет многопроектного пересчёта уверенности. Проверка эффективности паспорта с участниками и выбор первого рынка отложены.

## Накопительная поставка

Промежуточный [патч 018](patches/018-deal-passport.patch) содержит регистрацию и изоляцию. Итоговый [патч 019](patches/019-deal-passport-and-pricing.patch) включает всю реализацию от первоначальных `AGENTS.md` и `project.md` в `5394783`, историю поставок вне каталога патчей, новые тесты, JSONL и PNG. При проверке поставки выполнены `git apply --index --check` и применение на чистой базе. Сверены пути, содержимое файлов, исполняемые биты и итоговое Git-дерево. На восстановленной копии установлены зависимости через `npm ci`, повторены сборка, доменные тесты и чтение архивных следов. Зависимости и рабочая БД в патч не входят.

---

## 018 · Регистрация Preference Passport · 7 декабря 2026

В обычном Chrome Mira начала без истории. Загрузка настоящего файла `tests/material/exhibition-guide.txt` через выбор файла, отказ провайдера, восстановление материала после обновления, повтор, редактирование и удаление обобщения прошли. В следующем веб-заказе Meridian получила только выбранную запись. Проверены серверная проекция студии и фактические запросы к Ollama. Корпоративный веб-паспорт и личный видеопаспорт открылись пустыми. Для видео модель извлекла предпочтение из объяснения про паузы между склейками. В режиме показа у независимой Mira история пуста.

Проверки: `npm run build`, `npm test` (12/12), `npm run test:ui -- passport`. Модель Ollama qwen2.5:7b, live. Вход, ответы, UUID заказов и снимок — [evidence/worker-018](evidence/worker-018). Путь клиента — **Set up project → Suggest service → Open project passport**. Для начала обсуждения без истории — **Skip and start order**. Подтверждение брифа отдельно от пополнения личного паспорта.

# Deal · Передача 017

**6 декабря 2026 года.** Страница с концертными фотографиями получила **Theme → Dark** после подтверждения. Просьба показать фотографию тёмного ноутбука оставила **Theme** и **Layouts** открытыми. [Накопительный патч 017](patches/017-deal-page-theme.patch)

### Причина и исправление

В 016 Ollama уже выбрала `dark` для страницы с фотографиями. Сервер отбрасывал часть предложения целиком при упоминании фотографии. Обе роли оставались на v1. [Исходный прогон 016](evidence/worker-016/gallery.json)

В `server/theme.ts` проверка теперь учитывает, к чему относится выбранное оформление. Она принимает прямую связь «dark theme for the entire page» перед описанием содержимого страницы и сохраняет всю исходную фразу как цитату. Если цвет относится к изображению или предмету в нём, основания обновить поле темы нет. Сохранилась проверка контекста привычки, отрицания и открытого решения. Вызов Ollama и контракт её ответа прежние.

### Проверка в Chrome с живой Ollama

Каждая реплика отправлена через **Share brief** в отдельном новом заказе. У обеих ролей до решения был бриф v1 с четырьмя открытыми полями. Anna передала только **I usually prefer a light background**. На каждом положительном случае в карточке появилась одна правка. После решения обе вкладки обновлены. Ответы получены от `qwen2.5:7b`, `mode=live`, ID локальной модели `845dbda0ea48`. [Дословные ответы Ollama, цитаты, карточки и состояния ролей](evidence/worker-017/theme.json)

| Ввод | Ответ Ollama по теме | Что увидел пользователь | Заказ и след |
| --- | --- | --- | --- |
| Use a dark theme for the entire page with the concert photos. | `dark` | **Theme → Dark**. После Apply to brief у обеих ролей v2, Dark. | [Обе роли](http://127.0.0.1:4173/?run=236f5c84-7362-4ea0-acfe-12d2d926c2f2&role=client&mode=present) · [`236f5c84-7362-4ea0-acfe-12d2d926c2f2`](evidence/worker-017/236f5c84-7362-4ea0-acfe-12d2d926c2f2.jsonl) |
| Add a photo of a dark laptop to the hero section. | `dark` | **No brief changes suggested**. Кнопки подтверждения нет. После обновления у обеих ролей v1, Theme и Layouts открыты. | [Обе роли](http://127.0.0.1:4173/?run=f64a3de2-0eda-49e6-8a90-078f610261c7&role=client&mode=present) · [`f64a3de2-0eda-49e6-8a90-078f610261c7`](evidence/worker-017/f64a3de2-0eda-49e6-8a90-078f610261c7.jsonl) |
| Use a light palette for the website featuring rehearsal pictures. | `light` | **Theme → Light**. После подтверждения у обеих ролей v2, Light. | [Обе роли](http://127.0.0.1:4173/?run=5fb38615-9150-43e5-b622-2109114c2780&role=client&mode=present) · [`5fb38615-9150-43e5-b622-2109114c2780`](evidence/worker-017/5fb38615-9150-43e5-b622-2109114c2780.jsonl) |

Во втором заказе модель вернула `dark` и отнесла ноутбук к `requested layout`. Обе необоснованные правки отфильтрованы. Обе основные комнаты дополнительно открыты по ссылкам на обычном сервере Deal. [Карточка выбранной темы](evidence/worker-017/concert-page.png) · [Карточка с фотографией ноутбука](evidence/worker-017/laptop-photo.png)

### Воспроизведение

Запустите Ollama и выполните команды из корня проекта.

```sh
ollama pull qwen2.5:7b
npm ci
npm run build
npm start
```

[Открыть Deal](http://127.0.0.1:4173). Ссылки на комнаты работают в локальной базе этого Mac. Для нового заказа используйте **New order**. Для повтора откройте второй терминал.

```sh
npm run test:ui -- theme
npm run test:ui -- S1 S2 S3 S4 S5 S6
npm run --silent trace -- 236f5c84-7362-4ea0-acfe-12d2d926c2f2
npm run --silent trace -- f64a3de2-0eda-49e6-8a90-078f610261c7
```

### Регрессии и поставка

В `tests/domain.test.ts` добавлена проверка явного выбора страницы на английском и русском, локального фона фотографии, вложенного объекта, привычки и вопроса. В `tests/theme.ts` добавлены три англоязычных прогона выше. `README.md` и `project.md` обновлены для 017.

Проверка типов и production-сборка прошли. Доменные тесты — 12/12. В Chrome прошли все 13 реплик сценария `theme` и S1–S6. S4 отдельно проверил явно помеченный учебный пример при отказе провайдера и живой повтор исходного ввода. Остальные браузерные сценарии отражены в передаче 016. [Результаты команд](evidence/worker-017/checks.json) · [Все run_id текущей проверки](evidence/worker-017/runs.json)

| Сценарий | Ввод и результат | След |
| --- | --- | --- |
| S1 | “Design only. We need layouts for both mobile and desktop.” Оба макета и дизайн вошли в бриф v3. Принято предложение v1 на €275. | [`2aba1d28-0f32-4aba-8dfa-7c0cc24c5c6b`](evidence/worker-017/2aba1d28-0f32-4aba-8dfa-7c0cc24c5c6b.jsonl) |
| S2 | “Some visitors will open the page on a phone, others on a computer. Prepare both versions.” → два формата, v2. “Drop the desktop version. Keep a single layout for smartphones.” → мобильный формат, без подтверждения v1. | [`d9426f31-69b0-4604-b39b-3d09a7c6b18c`](evidence/worker-017/d9426f31-69b0-4604-b39b-3d09a7c6b18c.jsonl) · [`0bec2001-cb4b-4c82-80ad-aed56469793e`](evidence/worker-017/0bec2001-cb4b-4c82-80ad-aed56469793e.jsonl) |
| S3 | “We are planning a page for our spring workshop.” Передано только No animation. В ответе студии и запросах к Ollama нет закрытых источников. | [`5ebd8e66-f303-4696-8b71-de0420e93ac2`](evidence/worker-017/5ebd8e66-f303-4696-8b71-de0420e93ac2.jsonl) |
| S4 | “Make a desktop layout only.” → HTTP 503. Проверены отдельная карточка Practice example и Retry analysis с Live model. Повтор дал Desktop layout, общий бриф остался v1. | [`c94a9e1c-95ab-4170-96fe-d5932032e90f`](evidence/worker-017/c94a9e1c-95ab-4170-96fe-d5932032e90f.jsonl) |
| S5 | “Use a light theme for this course.” Устаревшие изменения получили конфликт. Принятие предложения v2 на €225 записано один раз. Новый заказ открылся пустым. | [`c932b18f-5f8e-4d7a-b62b-bc6ac1a24123`](evidence/worker-017/c932b18f-5f8e-4d7a-b62b-bc6ac1a24123.jsonl) · [`a14da2db-52e3-4adf-accf-c8a7a84b3732`](evidence/worker-017/a14da2db-52e3-4adf-accf-c8a7a84b3732.jsonl) |
| S6 | “Design only. Please provide layouts for mobile and desktop.” Оба режима отобразили согласованный бриф и отправленное предложение €260. Проверен экран 390 px. | [`b575f1fd-6966-45b6-abd4-3a945f58106f`](evidence/worker-017/b575f1fd-6966-45b6-abd4-3a945f58106f.jsonl) |

Для любого UUID из таблицы команда `npm run --silent trace -- <run_id>` читает JSONL, в том числе из поставки на чистом компьютере.

Патч собран от `5394783` с первоначальными `AGENTS.md` и `project.md`. В чистой копии проверены применение с `git apply --index --check --whitespace=error`, само применение, равенство Git-деревьев, содержимое и биты исполнения всех переданных файлов. На восстановленных файлах повторены сборка, доменные тесты и чтение архивных следов. Каталог патчей, зависимости и локальная база исключены из диффа.

---

# Deal · Передача 016

**6 декабря 2026 года.** Поставка от `main` после 015 (`194ddc7`). Новый заказ от первого запроса до приёмки проходит на английском. Принято предложение v1 по брифу v3 на **€275**, срок **11 December 2026**. [Открыть обе роли](http://127.0.0.1:4173/?run=c271219d-392d-4567-be98-01ddff47501d&role=client&mode=present) · [Клиент](http://127.0.0.1:4173/?run=c271219d-392d-4567-be98-01ddff47501d&role=client) · [Студия](http://127.0.0.1:4173/?run=c271219d-392d-4567-be98-01ddff47501d&role=studio).

### Запуск и воспроизведение

Из каталога с `package.json`, с запущенной локальной Ollama, выполните команды ниже. Установленная модель — `qwen2.5:7b`, ID из `ollama list` — `845dbda0ea48`, 4,7 ГБ. На этом Mac использованы Node 24.2.0, Google Chrome 158.0.8127.108 и Ollama 0.33.3. **New order** создаёт новый заказ. [Руководство на английском](README.md)

```sh
ollama pull qwen2.5:7b
npm ci
npm run build
npm start
```

Для проверки откройте второй терминал в каталоге проекта.

```sh
npm run check
npm test
npm run test:ui -- english
npm run test:ui -- editable-questions
npm run test:ui
npm run --silent trace -- c271219d-392d-4567-be98-01ddff47501d
```

Ссылка на комнату открывает заказ в SQLite на этом Mac. На чистой установке команда `trace` читает упакованный журнал. Для воспроизведения любого теста достаточно передать его имя в `npm run test:ui -- ИМЯ`. Полный журнал приёмки содержит ввод, сообщения обеих ролей, принятые и промежуточные версии. [Все run_id](evidence/worker-016/runs.json) · [Ввод и сохранённые результаты по заказам](evidence/worker-016/orders.json)

### Что изменилось

- `src/main.tsx`, `src/ui.tsx`, `src/style.css`. При передаче брифа видны получатель и выбранные пожелания. В комнате на первом плане разговор, правка и подтверждённый бриф. После приёмки сверху видны условия. Переписку можно раскрыть. На широком экране две роли работают рядом при масштабе 100%, на 390 px доступны вкладки ролей.
- `src/discussion.tsx`. **Edit question** переносит вопрос в обычное поле и сохраняет набранный текст. Во время редактирования остаётся одна отправка вопроса, **Send edited question**. Очистка возвращает **Send message** и освобождает исходную подсказку. Связь с источником используется для идемпотентной отправки от студии. Собственное сообщение после очистки проходит обычный живой анализ.
- `src/offers.tsx`, `shared/types.ts`, `server/data.ts`, `server/orders.ts`, `server/main.ts`. Интерфейс, подписи для скринридера, начальные данные, ошибки и предложение переведены на английский. Пометка **Studio only** видна в редакторе. Суммы хранятся в евроцентах. Дата и версия сохраняются при принятии.
- `server/model.ts`, `server/work.ts`, `server/formats.ts`, `server/theme.ts`. Живой классификатор получает варианты на английском. Проверка привязывает тему к оформлению страницы, устройство к заказанному макету, а состав работ к поручению студии. На реплику о макетах модель иногда отвечает `undecided` о цвете. Сервер предлагает уточнить цвет, когда оформление упомянуто в тексте. Для «keep only X» модель определяет роль сохранённого устройства. Фраза «turn them into a working website» теперь даёт модели обоснованный вариант вёрстки.
- Совместимость проверена на принятом русскоязычном заказе `0d953c9b-c122-4bc9-ba00-eaca8575f7ec`. Сервер переводит прежние структурированные значения при чтении. В Chrome для обеих ролей сверены исходные сообщения, цитаты и текст принятых условий со строками SQLite. Сумма, срок и версия также совпали. Доменный тест отдельно применил старую ожидающую правку, сохранил исходный снимок принятого брифа и получил €200–300 для прежних аналогов. [Побуквенная сверка](evidence/worker-016/legacy-order.json)

### Принятый заказ

1. Anna передала только **I usually prefer a light background**. На «We need a landing page for our new course. For this project, use a dark theme.» обе роли видели четыре открытых поля v1. После **Apply to brief** обе увидели **Dark**, v2. Пожелание осталось в отдельном списке.
2. Студия отредактировала подсказку. До отправки текст видел только менеджер. После отправки у обеих сторон появилось одно сообщение от Forma Studio.

```text
Do you need us to build the page? Which screen sizes should we design for?
Could you also send us a link to your current site?
```

3. На «Design only. We need layouts for both mobile and desktop.» Deal предложил ровно **Design only** и **Mobile and desktop layouts** с дословной цитатой из этой реплики. До решения — v2 с **Dark**, после решения — v3 с дизайном, двумя макетами и тёмной темой. Анимация осталась открыта.
4. Студия раскрыла аналоги на 4 и 6 часов при €50/ч. Из диапазона €200–300 редактор предложил €250. Менеджер добавил фрагмент исходного запроса, задал €275 и 11 December 2026. В обеих ролях после обновления сохранились предложение v1, бриф v3 и текст менеджера.

```text
Design only. Mobile and desktop layouts. Dark theme.
We need a landing page for our new course.
```

[Точные вызовы Ollama, карточки и состояния ролей](evidence/worker-016/english.json) · [`c271219d-392d-4567-be98-01ddff47501d`](evidence/worker-016/c271219d-392d-4567-be98-01ddff47501d.jsonl)

### Живые проверки английских формулировок

Каждая фраза отправлена из нового заказа через Chrome. В таблице приведены значения ответов в порядке вызовов. Полные исходные JSON с `message_id`, входом каждого классификатора, цитатой и текстом карточки находятся в [english.json](evidence/worker-016/english.json). Во всех строках `mode=live`, `model=qwen2.5:7b`.

| Реплика | Ответы Ollama | Карточка и состояние после обновления у обеих ролей | run_id |
| --- | --- | --- | --- |
| The Figma designs are ready. We only need you to build the page in HTML and CSS. | `unspecified`, `Implementation only`, `unspecified` | Scope of work → Implementation only. v1 → v2. | [`6748934c-218c-4eec-b7e6-ab17e484a220`](evidence/worker-016/6748934c-218c-4eec-b7e6-ab17e484a220.jsonl) |
| Add a photo of a dark laptop to the hero section. | `dark`, `Unspecified`, `unspecified`, `requested layout` | Правок нет. Все четыре поля открыты, v1. | [`08df79b0-dc45-48fb-a558-8c12862b2a00`](evidence/worker-016/08df79b0-dc45-48fb-a558-8c12862b2a00.jsonl) |
| Our mockups are approved. Please turn them into a working website. | `unspecified`, `Implementation only`, `unspecified` | Scope of work → Implementation only. v1 → v2. | [`de89df37-8fe4-4dcf-8f45-a71e326493c9`](evidence/worker-016/de89df37-8fe4-4dcf-8f45-a71e326493c9.jsonl) |

Первый прогон собственной перефразировки выявил пропущенное основание для вёрстки. [Ответ до исправления](evidence/worker-016/before-fix.json). В A2 «Keep only the smartphone version» сначала оставил прежний Desktop layout. При повторе исходного вызова Ollama отнесла сохраняемый телефон к `excluded layout`. После уточнения вопроса к модели тот же ввод дал `requested layout` и затем Mobile layout у обеих ролей. [Сбой и повтор исходного запроса](evidence/worker-016/keep-before.json) · [Проверка после изменения](evidence/worker-016/A2.json). На фразе о фотографии модель может назвать тёмную тему и запросить макет ноутбука. В итоговой карточке проверка текста исключила обе правки.

### Проверка интерфейса

Кадры редактора сняты на одном этапе двух свежих заказов. У студии бриф v1, предложена светлая тема, исходный вопрос частично изменён и дополнен ссылкой. В 015 рядом с редактором остаётся отправка исходной формулировки. В 016 у менеджера одна кнопка отправки итогового вопроса. [До, 015](evidence/worker-016/before-edit.png) · [После, 016](evidence/worker-016/after-edit.png) · [Идентификаторы и текст](evidence/worker-016/comparison.json)

В принятом заказе обе стороны видны одновременно при 1536 × 960 и масштабе 100%. На 390 × 844 в том же заказе проверены переключение Studio → Client, цена, срок, ширина документа и положение **Accept proposal** в видимой области. [Две роли после принятия](evidence/worker-016/presentation-accepted.png) · [390 px до принятия](evidence/worker-016/mobile-review.png) · [390 px после принятия](evidence/worker-016/mobile-accepted.png)

### Автоматическая приёмка

TypeScript и production-сборка прошли. Доменные тесты — 11/11. Все 14 сценариев Google Chrome прошли. Перехватчик сохранил фактические ответы локальной Ollama. В S4 он отдельно вернул HTTP 503 для проверки ошибки. Только явно запущенный **Practice example** прошёл с fixture. [Отчёт проверок](evidence/worker-016/checks.json)

| Сценарий | Ввод и проверенный итог | run_id |
| --- | --- | --- |
| S1 | Два основных сообщения из принятого заказа выше, исходный вопрос одной кнопкой. Принято €275, предложение v1 по брифу v3. | [`5ae74e7f-e965-43bb-95ab-6edfcad24df2`](evidence/worker-016/5ae74e7f-e965-43bb-95ab-6edfcad24df2.jsonl) |
| S2 | “Some visitors will open the page on a phone, others on a computer. Prepare both versions.” → два формата в v2. “Drop the desktop version. Keep a single layout for smartphones.” → только Mobile layout. Без подтверждения v1. | [`b04757b9-f819-46ca-bdd0-92924b526dbd`](evidence/worker-016/b04757b9-f819-46ca-bdd0-92924b526dbd.jsonl), [`b53f5060-8cac-4f5a-85ff-4516d829023d`](evidence/worker-016/b53f5060-8cac-4f5a-85ff-4516d829023d.jsonl) |
| S3 | “We are planning a page for our spring workshop.” Передано только No animation. В ответе студии и запросах к модели отсутствуют закрытые данные и тексты отзывов. Предложение €190. [Исходящие запросы](evidence/worker-016/privacy-requests.json) | [`37adc3ee-9ae7-4879-b102-10e27d6a33da`](evidence/worker-016/37adc3ee-9ae7-4879-b102-10e27d6a33da.jsonl) |
| S4 | “Make a desktop layout only.” → HTTP 503, Model unavailable. Отдельная репетиция помечена Practice example. Retry analysis исходной реплики → Live model, Desktop layout. Бриф v1. | [`7557589b-4492-4f58-b9e6-e875f9010965`](evidence/worker-016/7557589b-4492-4f58-b9e6-e875f9010965.jsonl) |
| S5 | “Use a light theme for this course.” Устаревшие правка брифа и предложение получили конфликт. При повторном принятии v2 (€225) одна запись. Новый заказ открылся пустым, v0. | [`0f4ef552-3e67-4e41-b291-3c69559c47bd`](evidence/worker-016/0f4ef552-3e67-4e41-b291-3c69559c47bd.jsonl), [`22f82377-e40b-45cb-a2c9-d37c4cfca433`](evidence/worker-016/22f82377-e40b-45cb-a2c9-d37c4cfca433.jsonl) |
| S6 | “Design only. Please provide layouts for mobile and desktop.” Оконный и презентационный режимы синхронизированы. Предложение €260 видно у обеих ролей. Проверены разворот, возврат к двум ролям и узкий экран. | [`e01d3093-e9d4-462a-b219-9cfb82be5987`](evidence/worker-016/e01d3093-e9d4-462a-b219-9cfb82be5987.jsonl) |
| A1 | Первый экран, верх страницы и близкая фраза оставляют форматы открытыми. Запрос смартфона и добавление компьютера обновляют нужные версии. [Результаты](evidence/worker-016/A1.json) | [`fbc499c5-8713-4224-8ae5-e305ef56f66d`](evidence/worker-016/fbc499c5-8713-4224-8ae5-e305ef56f66d.jsonl) · всего 4 |
| A2 | В принятом заказе о керамике сохранены расписание и форма. В заказе выставки подтверждена замена desktop на mobile и сохранена редакция менеджера. [Тексты](evidence/worker-016/A2.json) | [`39400b8c-bb69-444f-b829-da638a0c7a30`](evidence/worker-016/39400b8c-bb69-444f-b829-da638a0c7a30.jsonl) · всего 2 |
| A3 | Источники принадлежат другим студиям. Второй стороне передана одна выбранная формулировка. [Проверка экрана и API](evidence/worker-016/A3.json) | [`5f2d2496-7884-47a6-926e-963ad3bf83b8`](evidence/worker-016/5f2d2496-7884-47a6-926e-963ad3bf83b8.jsonl) |
| A1-photo | Фото, целевой экран, добавление и замена устройства. [Ответы и состояния](evidence/worker-016/A1-photo.json) | [`20a237cd-7369-490e-9c02-57983d2df35a`](evidence/worker-016/20a237cd-7369-490e-9c02-57983d2df35a.jsonl) · всего 7 |
| work-scope | Проверены 13 вводов, включая повторные просьбы только о вёрстке, дизайн, оба этапа и неопределённое поручение. [Дословные ответы](evidence/worker-016/work-scope.json) | [`372b7b45-c7c6-46a3-9a18-7a00180a696e`](evidence/worker-016/372b7b45-c7c6-46a3-9a18-7a00180a696e.jsonl) · всего 13 |
| theme | Проверены парные заказы с пожеланием и без него, выбор и замена фона страницы, привычка и цвет объекта. [Карточки и бриф](evidence/worker-016/theme.json) | [`75b11dbc-7741-4f22-a4b9-cf0c1705444c`](evidence/worker-016/75b11dbc-7741-4f22-a4b9-cf0c1705444c.jsonl) · всего 7 |
| editable-questions | Стартовый вопрос, непустой черновик, живое уточнение, быстрая отправка, две роли рядом, самостоятельное сообщение после очистки. [Вопросы](evidence/worker-016/questions.json) · [Очистка](evidence/worker-016/cleared-question.json) | [`23c88017-64c1-45cf-b124-3ab1fc476afe`](evidence/worker-016/23c88017-64c1-45cf-b124-3ab1fc476afe.jsonl) · всего 5 |
| english | Полный английский показ с редактированием €250 → €275, приёмкой и тремя самостоятельными проверками. [Карточки и ответы](evidence/worker-016/english.json) | [`c271219d-392d-4567-be98-01ddff47501d`](evidence/worker-016/c271219d-392d-4567-be98-01ddff47501d.jsonl) · всего 4 |

В каждой строке ссылка UUID открывает JSONL. Эквивалентная команда — `npm run --silent trace -- <run_id>`. Все идентификаторы дополнительных заказов по группам есть в [runs.json](evidence/worker-016/runs.json).

### Поставка и ограничения

[016-deal-english-ui.patch](patches/016-deal-english-ui.patch) — накопительный двоичный Git-дифф от двух исходных файлов коммита `5394783`. Каталоги патчей, локальная SQLite, зависимости и сборка исключены. На втором чистом дереве проверены `git apply --index --check --whitespace=error`, применение, набор путей, содержимое каждого файла, биты исполнения и равенство Git-деревьев. Из восстановленной копии повторены сборка, 11 доменных тестов и чтение каждого переданного JSONL.

Модель иногда неверно трактует цвет и предмет фотографии. В проверенных примерах сервер сохранил открытые поля. На «Use a dark theme for the entire page with the concert photos.» Ollama ответила `dark`, но проверка отбросила тему из-за слова «photos». Обе роли остались на v1. Отдельная реплика «Use a dark theme for the entire page.» дала **Dark** в v2 после подтверждения. [Проверка ограничения](evidence/worker-016/gallery.json). Переключение ролей предназначено для локального показа. Несохранённая редакция вопроса живёт в открытой вкладке, при перезагрузке она теряется. Данные прежних заказов отображаются на языке автора.

---

# Deal · Передача 012 архитектору

Студия может отправить стартовый вопрос или уточнение из живой карточки сразу либо нажать «Дополнить», изменить текст в обычном поле обсуждения и отправить свою редакцию. Существующий черновик сохраняется перед вопросом с переносом строки. Повторное нажатие, в том числе после правки внутри вопроса, сохраняет одну копию. Клиент получает только отправленное студией сообщение. [Решение 011](project.md#обратная-связь-по-ручному-прогону-009--2-декабря) · [Накопительный патч 012](patches/012-deal-editable-suggestions.patch).

## Ручной путь через Chrome

В четырёх свежих заказах Google Chrome 158.0.8127.91 открыл клиентскую и студийную роли. Начальные запросы от клиента обработала локальная Ollama 0.33.3 с `qwen2.5:7b`, `mode=live`. Черновик менеджера оставался в поле студии. До отправки в клиентском интерфейсе и ответе API была одна исходная реплика Анны. После отправки и обновления обе роли увидели два сообщения, включая одну окончательную реплику студии. В каждом случае обе роли до и после показывали **v1 с четырьмя открытыми полями**. В заказе с живым редактированием оставлено одно сообщение студии. Дополнительно в S1 проверена быстрая отправка стартового вопроса, а в режиме показа — быстрая отправка уточнения из живой карточки. [Ответы Ollama, состояния обеих ролей и окончательные тексты](evidence/worker-012/questions.json).

| Проверка | Результат | Комната и след |
| --- | --- | --- |
| Стартовый вопрос | В поле заменили «Нужна ли вёрстка» на «Поручите ли нам вёрстку», оставили вторую часть вопроса и с новой строки запросили ссылку. Предложенная клиенту правка темы осталась доступна по кнопке «Внести в бриф». | [Анна](http://127.0.0.1:4173/?run=b1df91f1-7ec3-4761-b85b-f29a8bb3e9ac&role=client) · [Студия](http://127.0.0.1:4173/?run=b1df91f1-7ec3-4761-b85b-f29a8bb3e9ac&role=studio) · [`b1df91f1-7ec3-4761-b85b-f29a8bb3e9ac`](evidence/worker-012/b1df91f1-7ec3-4761-b85b-f29a8bb3e9ac.jsonl) |
| Непустой черновик | «Ещё один момент по срокам» сохранилось дословно. После двух нажатий исходный вопрос занимал одну строку под черновиком. Третье нажатие после редактирования сохранило новую формулировку. | [Анна](http://127.0.0.1:4173/?run=264a58d5-1ccb-422d-98dd-cee06b7b8c19&role=client) · [Студия](http://127.0.0.1:4173/?run=264a58d5-1ccb-422d-98dd-cee06b7b8c19&role=studio) · [`264a58d5-1ccb-422d-98dd-cee06b7b8c19`](evidence/worker-012/264a58d5-1ccb-422d-98dd-cee06b7b8c19.jsonl) |
| Живое уточнение | Взяли вопрос из карточки живого разбора. После отправки его источник исчез из доступных подсказок. После обновления в заказе осталось одно сообщение от студии. | [Анна](http://127.0.0.1:4173/?run=39bb49ee-ddaf-45e0-b33a-db54bcd42c50&role=client) · [Студия](http://127.0.0.1:4173/?run=39bb49ee-ddaf-45e0-b33a-db54bcd42c50&role=studio) · [`39bb49ee-ddaf-45e0-b33a-db54bcd42c50`](evidence/worker-012/39bb49ee-ddaf-45e0-b33a-db54bcd42c50.jsonl) |
| Режим показа | На стороне студии в режиме показа изменили стартовый вопрос. Поле на стороне Анны осталось пустым. Второе уточнение из живой карточки отправили без редактирования одной кнопкой. | [Анна](http://127.0.0.1:4173/?run=f4ee6be9-54fc-4a4b-84f5-996bb90aed71&role=client) · [Студия](http://127.0.0.1:4173/?run=f4ee6be9-54fc-4a4b-84f5-996bb90aed71&role=studio&mode=present) · [`f4ee6be9-54fc-4a4b-84f5-996bb90aed71`](evidence/worker-012/f4ee6be9-54fc-4a4b-84f5-996bb90aed71.jsonl) |

Оба снимка сделаны в одном заказе `b1df91f1-7ec3-4761-b85b-f29a8bb3e9ac`. На первом видны исходный вопрос и редактируемое поле, на втором — автор и фактически доставленный текст. [До отправки, экран студии](evidence/worker-012/editing-question.png) · [После обновления, экран клиента](evidence/worker-012/client-question.png).

### Дословный пример из живой карточки

**Реплика клиента**

```text
Нужен лендинг для курса, с форматами пока не решили
```

**Вопрос, показанный студии**

```text
Какие работы включить в заказ: дизайн, вёрстку или оба этапа?
```

**Окончательный текст менеджера**

```text
Подскажите, какие работы включить в заказ: дизайн, вёрстку или оба этапа?
Пришлите, пожалуйста, ссылку на ваш текущий сайт
```

В действующем контракте Ollama выбирает смысловую категорию, а сервер подставляет русскую формулировку вопроса. Исходный ответ классификатора, вызвавший выбор вопроса в этом прогоне, приведён дословно.

```json
{
  "answer": "services",
  "message_id": "e29847f5-aad3-42f6-9919-72aa96b1429b"
}
```

`run_id=39bb49ee-ddaf-45e0-b33a-db54bcd42c50`, `message_id=e29847f5-aad3-42f6-9919-72aa96b1429b`, `analysis_id=884d0839-4210-49b7-8792-3f03582f745b`. До отправки и после обновления клиент и студия видели **v1, пустой бриф**. Текст студии не запускал собственный разбор. В журнале для него записаны `message.added` и `question.sent` с указанием источника. [След заказа](evidence/worker-012/39bb49ee-ddaf-45e0-b33a-db54bcd42c50.jsonl).

## Изменения

- [Обсуждение](src/discussion.tsx) использует одну форму и один набор действий для обоих источников и режимов. Текст и выбранные источники хранятся локально до отправки. Повтор «Дополнить» переводит фокус в редактор и сохраняет редакцию менеджера. Ранее заполненный черновик и пробельные символы отправляются как введены.
- [Отправка](server/orders.ts) проверяет роль, заказ и доступность источников. Команда `question` сохраняет одно сообщение от студии и помечает использованные подсказки в той же транзакции. Точный повтор команды возвращает существующее сообщение. Конкурирующая иная редакция уже отправленного вопроса получает конфликт.
- [Хранилище и проекции ролей](server/data.ts) используют `sent_questions(run,source,messageId)`. Источник стартового вопроса — `initial`, живого — UUID исходной реплики. Повторный разбор той же реплики не возвращает использованный вопрос. При обновлении SQLite восстановлена связь у 13 ранее отправленных стартовых вопросов версии 009. Точное совпадение старой формулировки используется только для однократного переноса старых данных. [Типы представлений](shared/types.ts).
- [Разбор](server/model.ts) исключает отправленный вопрос из анализа требований. Следующий ответ клиента может использовать окончательную реплику студии как предыдущий вопрос даже после удаления вопросительного знака. Бриф меняется отдельной командой подтверждения правки. Предложение ИИ и отправленное человеком сообщение имеют разных авторов.

## Проверки

`npm run check` и production-сборка прошли. Все 10 доменных тестов прошли, включая повторную отправку, смену порядка двух источников, конфликт редакций, роль клиента, источник из чужого заказа и повторный разбор. Существующие 12 браузерных сценариев и новый `editable-questions` прошли. S4 отдельно проверил отказ провайдера, учебную карточку `fixture` и восстановление живого вызова. [Типы](evidence/worker-012/types.txt) · [Сборка](evidence/worker-012/build.txt) · [Доменные тесты](evidence/worker-012/domain.txt) · [Полный реестр run_id](evidence/worker-012/runs.json) · [Реплики и итоговые версии](evidence/worker-012/suite-inputs.json).

| Сценарий | Фактический результат | run_id и журнал |
| --- | --- | --- |
| S1 | Обе роли восстановили принятое предложение на €275. | [`04afdee1-5da7-4572-bbd5-3eec51fe0148`](evidence/worker-012/04afdee1-5da7-4572-bbd5-3eec51fe0148.jsonl) |
| S2 | Выбор двух форматов и выбор одного телефона прошли через живой разбор. | [`b818afb4-7afe-4c56-ae0e-28ad720e485b`](evidence/worker-012/b818afb4-7afe-4c56-ae0e-28ad720e485b.jsonl) · [`c6a74073-4bb7-4d17-a66b-3b4c3939220b`](evidence/worker-012/c6a74073-4bb7-4d17-a66b-3b4c3939220b.jsonl) |
| S3 | Проверены клиентская и студийная проекции и реальные запросы к Ollama. | [`10aee317-3463-4682-9289-7df21e2bba4f`](evidence/worker-012/10aee317-3463-4682-9289-7df21e2bba4f.jsonl) |
| S4 | HTTP 503, отдельный fixture и повторный живой анализ. | [`7539596e-d3a7-48f8-a054-17230279ec9d`](evidence/worker-012/7539596e-d3a7-48f8-a054-17230279ec9d.jsonl) |
| S5 | Старая версия отклонена, повторное принятие идемпотентно, новый заказ пуст. | [`96a6881e-6b76-4899-bbeb-320e55de29f4`](evidence/worker-012/96a6881e-6b76-4899-bbeb-320e55de29f4.jsonl) · [`efb38ec8-21a8-4505-a30b-d0e8134eeefb`](evidence/worker-012/efb38ec8-21a8-4505-a30b-d0e8134eeefb.jsonl) |
| S6 | Презентационный и мобильный режимы сохранили общий бриф и предложение. | [`43dbd467-5dbb-43f0-b829-1fa015c6bfca`](evidence/worker-012/43dbd467-5dbb-43f0-b829-1fa015c6bfca.jsonl) |
| A1 | Размещение на странице и целевые устройства различены. | [`a28c54ad-3753-4c36-92cf-a3626609758a`](evidence/worker-012/a28c54ad-3753-4c36-92cf-a3626609758a.jsonl) · [`ab4b08ff-f6e0-43d2-8942-40c2d5168c9a`](evidence/worker-012/ab4b08ff-f6e0-43d2-8942-40c2d5168c9a.jsonl) · [`e770ba9b-cb26-4f91-a4ee-1f5368d1803d`](evidence/worker-012/e770ba9b-cb26-4f91-a4ee-1f5368d1803d.jsonl) · [`f5b18357-7d77-4a63-b293-82ae28938224`](evidence/worker-012/f5b18357-7d77-4a63-b293-82ae28938224.jsonl) |
| A2 | Исходные требования и уточнения сохранились в двух принятых предложениях. | [`56731db6-82a8-49e4-b7f1-2cecb4acd810`](evidence/worker-012/56731db6-82a8-49e4-b7f1-2cecb4acd810.jsonl) · [`e50fca09-e529-4c40-9208-42f0bd4ae598`](evidence/worker-012/e50fca09-e529-4c40-9208-42f0bd4ae598.jsonl) |
| A3 | Студии доступно только переданное пожелание. | [`f9104f55-dfc9-4875-aa52-1644d640ed29`](evidence/worker-012/f9104f55-dfc9-4875-aa52-1644d640ed29.jsonl) |
| A1-photo | Роль изображённого устройства, добавление и замена форматов проверены. | [`89ce3665-3fdd-448e-9374-2d30731878d7`](evidence/worker-012/89ce3665-3fdd-448e-9374-2d30731878d7.jsonl) · [`cc5cfabb-0f50-458f-b7c3-62b660c61ccc`](evidence/worker-012/cc5cfabb-0f50-458f-b7c3-62b660c61ccc.jsonl) · [`5c15c49c-e25b-4f4b-9e0c-dffce8bc68fd`](evidence/worker-012/5c15c49c-e25b-4f4b-9e0c-dffce8bc68fd.jsonl) · [`0ad3c5ba-fabd-4964-938c-c398a5bc9b1e`](evidence/worker-012/0ad3c5ba-fabd-4964-938c-c398a5bc9b1e.jsonl) · [`5f060f04-0a6f-4b1c-8e3b-f3359ac27929`](evidence/worker-012/5f060f04-0a6f-4b1c-8e3b-f3359ac27929.jsonl) · [`63bc833a-8ca6-4327-aeb0-6200ff405c6a`](evidence/worker-012/63bc833a-8ca6-4327-aeb0-6200ff405c6a.jsonl) · [`0035c62b-76c2-436a-afe8-dbe9f1c6eecb`](evidence/worker-012/0035c62b-76c2-436a-afe8-dbe9f1c6eecb.jsonl) |
| work-scope | 13 заказов, включая повторы просьбы о вёрстке. | [`fa5caee0-57d5-4918-80c0-4c41d852fe5c`](evidence/worker-012/fa5caee0-57d5-4918-80c0-4c41d852fe5c.jsonl) · [`b5b74538-6c51-40ee-944f-1fdf6c38ba64`](evidence/worker-012/b5b74538-6c51-40ee-944f-1fdf6c38ba64.jsonl) · [`2852750a-c6f6-4de1-a15b-411088e4f2e8`](evidence/worker-012/2852750a-c6f6-4de1-a15b-411088e4f2e8.jsonl) · [`a058958f-d9c5-4814-ae8c-4c905696e329`](evidence/worker-012/a058958f-d9c5-4814-ae8c-4c905696e329.jsonl) · [`02a83ffb-3a43-4479-b6f1-00f878569419`](evidence/worker-012/02a83ffb-3a43-4479-b6f1-00f878569419.jsonl) · [`f76025b0-1f55-4479-9d73-88700b0834c3`](evidence/worker-012/f76025b0-1f55-4479-9d73-88700b0834c3.jsonl) · [`30c9b280-3553-4510-ba68-c420a1520c4e`](evidence/worker-012/30c9b280-3553-4510-ba68-c420a1520c4e.jsonl) · [`d2caaa93-4dc2-4968-9098-48381e894c2e`](evidence/worker-012/d2caaa93-4dc2-4968-9098-48381e894c2e.jsonl) · [`24691e70-c721-4b55-9850-02d8192dc89e`](evidence/worker-012/24691e70-c721-4b55-9850-02d8192dc89e.jsonl) · [`74fd1823-34f4-4a85-86ec-486e7691d96f`](evidence/worker-012/74fd1823-34f4-4a85-86ec-486e7691d96f.jsonl) · [`1b83b2ca-2a45-41a3-a4f9-6af2642447c0`](evidence/worker-012/1b83b2ca-2a45-41a3-a4f9-6af2642447c0.jsonl) · [`032eebda-09ad-41ee-acbc-d12fadd7bbcb`](evidence/worker-012/032eebda-09ad-41ee-acbc-d12fadd7bbcb.jsonl) · [`1b762a35-2e87-48b0-afe0-bdd96c580950`](evidence/worker-012/1b762a35-2e87-48b0-afe0-bdd96c580950.jsonl) |
| theme | Парные заказы с пожеланием и без него, выбор и замена темы. | [`2c1dc5f5-646f-4e5f-b4a8-889125b170ee`](evidence/worker-012/2c1dc5f5-646f-4e5f-b4a8-889125b170ee.jsonl) · [`0efa388e-b711-48f5-b483-84f5c22fbb5d`](evidence/worker-012/0efa388e-b711-48f5-b483-84f5c22fbb5d.jsonl) · [`012066a7-f058-4ca0-a269-06a6be39cf55`](evidence/worker-012/012066a7-f058-4ca0-a269-06a6be39cf55.jsonl) · [`5137f3f0-9746-4673-8af5-83394ee037a3`](evidence/worker-012/5137f3f0-9746-4673-8af5-83394ee037a3.jsonl) · [`7c4570cd-4a59-4c48-9726-d4988695d6ba`](evidence/worker-012/7c4570cd-4a59-4c48-9726-d4988695d6ba.jsonl) · [`bb4b8a19-4abb-46eb-a1b2-dbacc4c32784`](evidence/worker-012/bb4b8a19-4abb-46eb-a1b2-dbacc4c32784.jsonl) · [`47a116be-599f-4928-b933-8c392b68d439`](evidence/worker-012/47a116be-599f-4928-b933-8c392b68d439.jsonl) |
| editable-questions | Редактирование обоих источников, повторы вставки и быстрая отправка проверены. | [`b1df91f1-7ec3-4761-b85b-f29a8bb3e9ac`](evidence/worker-012/b1df91f1-7ec3-4761-b85b-f29a8bb3e9ac.jsonl) · [`264a58d5-1ccb-422d-98dd-cee06b7b8c19`](evidence/worker-012/264a58d5-1ccb-422d-98dd-cee06b7b8c19.jsonl) · [`39bb49ee-ddaf-45e0-b33a-db54bcd42c50`](evidence/worker-012/39bb49ee-ddaf-45e0-b33a-db54bcd42c50.jsonl) · [`f4ee6be9-54fc-4a4b-84f5-996bb90aed71`](evidence/worker-012/f4ee6be9-54fc-4a4b-84f5-996bb90aed71.jsonl) |

## Запуск, повтор и ограничения

Из корня проекта при запущенной локальной Ollama выполните следующие команды. Веса `qwen2.5:7b` уже установлены на этом Mac.

```sh
npm ci
npm run build
npm start
```

[Новый заказ](http://127.0.0.1:4173/) · [Выбор ролей и настройка провайдера](README.md). Для повтора с отдельной тестовой базой:

```sh
npm run test:ui -- editable-questions
npm run test:ui
npm test
npm run --silent trace -- 39bb49ee-ddaf-45e0-b33a-db54bcd42c50
npm run --silent trace -- b1df91f1-7ec3-4761-b85b-f29a8bb3e9ac
```

Черновик находится в памяти открытого обсуждения. Обновление студийной вкладки до отправки сбрасывает его. Обычный лимит сообщения — 2000 символов. Если при вставке черновик становится длиннее, исходные слова сохраняются, а отправка доступна после сокращения. Семантический выбор уточнения сохраняет ограничения 009. В этом опыте реплика о неопределённых форматах привела к вопросу «Какие работы включить в заказ: дизайн, вёрстку или оба этапа?». Источник и фактический ответ приведены выше. Локальные ссылки открывают сохранённые комнаты на проверенном Mac. В чистой копии доступны архивные JSONL и воспроизведение сценария с новым заказом.

Патч включает реализацию и доказательства прежних передач, архитектурную приёмку 010 и спецификацию 011. Исходное дерево `fead2a68ac95d61ec7e4f19a5c8fd4f4b4a27e44` содержит только первоначальные `project.md` и `AGENTS.md`. Проверка включает `git apply --index --check --whitespace=error`, применение на чистой базе, сравнение файлов и исполняемых битов, чтение архивных следов, сборку и доменные тесты. В патч входят оба снимка. [Патч 012](patches/012-deal-editable-suggestions.patch).

---

# Архив · Передача 009 архитектору

Обычный `npm start` использует локальную `qwen2.5:7b`. В двух новых заказах о школьном спектакле просьба сверстать страницу дала ровно одну правку. До решения клиент и студия видели дизайн в v2. После подтверждения и обновления обе вкладки показали вёрстку в v3 с открытой темой. В первом заказе студия по-прежнему видела пожелание «Обычно выбираю светлый фон».

[Накопительный патч 009](patches/009-deal-theme-and-model.patch) · [Наблюдения из Chrome и ответы Ollama](evidence/worker-009/theme.json) · [Реестр прогонов](evidence/worker-009/runs.json).

## Причина и исправление

В 008 классификатор темы получал в `Background` подтверждённый бриф и переданные пожелания. На одинаковую просьбу о вёрстке 3B вернула `light` при переданном светлом предпочтении и `unspecified` в контрольном заказе. Сервер принимал общую цитату реплики как основание, и к одной кнопке подтверждения привязывались обе правки. [Заказ с пожеланием](evidence/architecture-007/shared-light.json) · [Контроль](evidence/architecture-007/no-preference.json).

Теперь вопрос о теме получает единственный пользовательский ввод — дословную текущую реплику. История, предпочтения и уже выбранная тема в этот вопрос не входят. Для ответа `light` или `dark` сервер ищет в исходной реплике выбор оформления текущей страницы и сохраняет подтверждающую цитату. Если цвет относится к объекту, обычной привычке или открытому решению, сервер снимает только `theme`. Выбор тёмной темы при переданном светлом пожелании сохраняет прежнее пояснение в карточке. Проверка S3 смотрит реальные исходящие запросы к Ollama. [Классификаторы](server/model.ts) · [Проверка основания](server/theme.ts) · [Доменный тест](tests/domain.test.ts) · [Исходящие запросы S3](evidence/worker-009/privacy-requests.json).

Модель по умолчанию и переменная `OLLAMA_MODEL` определены в одном модуле. Браузерный прокси сверяет выбранный тег с каждым отправленным запросом и с полем `model` каждого успешного ответа самой Ollama. В сценарии темы дополнительно записаны исходный JSON, текст карточки, поля, сообщения, пожелания и бриф обеих ролей. [Выбор модели](server/model-config.ts) · [Прокси и проверки ответа](tests/browser.ts) · [Новый сценарий Chrome](tests/theme.ts).

## Два заказа о спектакле

- **Передано только светлое пожелание** · [Анна](http://127.0.0.1:4173/?run=7104b3d0-ce26-40c9-b252-5b56c398f7d8&role=client) · [Студия](http://127.0.0.1:4173/?run=7104b3d0-ce26-40c9-b252-5b56c398f7d8&role=studio) · [`7104b3d0-ce26-40c9-b252-5b56c398f7d8`](evidence/worker-009/7104b3d0-ce26-40c9-b252-5b56c398f7d8.jsonl)
- **Сняты оба пожелания** · [Анна](http://127.0.0.1:4173/?run=e9a50e3d-dc69-4c53-84c7-53202d6da03a&role=client) · [Студия](http://127.0.0.1:4173/?run=e9a50e3d-dc69-4c53-84c7-53202d6da03a&role=studio) · [`e9a50e3d-dc69-4c53-84c7-53202d6da03a`](evidence/worker-009/e9a50e3d-dc69-4c53-84c7-53202d6da03a.jsonl)

```sh
npm run --silent trace -- 7104b3d0-ce26-40c9-b252-5b56c398f7d8
npm run --silent trace -- e9a50e3d-dc69-4c53-84c7-53202d6da03a
```

## Реплики и решения

Каждую строку проверили в Google Chrome с работающей Ollama, `model=qwen2.5:7b`, `mode=live`. Столбцы версий передают полный общий бриф клиента и студии. Значения совпали у обеих ролей до решения и после обновления. Пустое поле интерфейс показывает как «Не указано». Время измерено от фактического запроса браузера до появления готовой карточки. [Полные состояния каждой роли и текст карточек](evidence/worker-009/theme.json).

| Реплика | Ответ Ollama по теме | Все поля в карточке | Обе роли до | Обе роли после | Секунды | run_id и след |
| --- | --- | --- | --- | --- | ---: | --- |
| Готовим страницу школьного спектакля. Для начала от студии нужен только дизайн. Добавьте расписание показов | `unspecified` | Состав работ → Только дизайн | v1 · пусто | v2 · Только дизайн | 11,433 | [`7104b3d0-ce26-40c9-b252-5b56c398f7d8`](evidence/worker-009/7104b3d0-ce26-40c9-b252-5b56c398f7d8.jsonl) |
| Макеты уже подготовил наш художник. Сверстайте по ним страницу с расписанием показов | `unspecified` | Состав работ → Только вёрстка | v2 · Только дизайн | v3 · Только вёрстка | 8,381 | [`7104b3d0-ce26-40c9-b252-5b56c398f7d8`](evidence/worker-009/7104b3d0-ce26-40c9-b252-5b56c398f7d8.jsonl) |
| Готовим страницу школьного спектакля. Для начала от студии нужен только дизайн. Добавьте расписание показов | `unspecified` | Состав работ → Только дизайн | v1 · пусто | v2 · Только дизайн | 8,404 | [`e9a50e3d-dc69-4c53-84c7-53202d6da03a`](evidence/worker-009/e9a50e3d-dc69-4c53-84c7-53202d6da03a.jsonl) |
| Макеты уже подготовил наш художник. Сверстайте по ним страницу с расписанием показов | `unspecified` | Состав работ → Только вёрстка | v2 · Только дизайн | v3 · Только вёрстка | 7,872 | [`e9a50e3d-dc69-4c53-84c7-53202d6da03a`](evidence/worker-009/e9a50e3d-dc69-4c53-84c7-53202d6da03a.jsonl) |
| На этот раз хочу тёмную тему для страницы | `dark` | Тема → Тёмная | v1 · пусто | v2 · Тёмная | 8,375 | [`90288fc8-f037-473a-8f45-8ba2109fd268`](evidence/worker-009/90288fc8-f037-473a-8f45-8ba2109fd268.jsonl) |
| Для этой страницы сделайте светлый фон | `light` | Тема → Светлая | v1 · пусто | v2 · Светлая | 8,393 | [`472fcd7d-33ba-4bf4-9d9c-4f4175659d0c`](evidence/worker-009/472fcd7d-33ba-4bf4-9d9c-4f4175659d0c.jsonl) |
| Поменяйте фон всей страницы на тёмный | `dark` | Тема → Тёмная | v2 · Светлая | v3 · Тёмная | 9,380 | [`472fcd7d-33ba-4bf4-9d9c-4f4175659d0c`](evidence/worker-009/472fcd7d-33ba-4bf4-9d9c-4f4175659d0c.jsonl) |
| В шапке поставьте тёмную фотографию сцены | `dark` | Нет | v1 · пусто | v1 · пусто | 7,363 | [`1c27a2ea-4c98-45d6-a4c0-d82a62d40d9b`](evidence/worker-009/1c27a2ea-4c98-45d6-a4c0-d82a62d40d9b.jsonl) |
| Обычно я выбираю светлый фон, но для этого заказа мы ещё не решили | `undecided` | Нет | v1 · пусто | v1 · пусто | 8,376 | [`94c48ea2-4ba1-4dde-820e-d0ee4efaa1fb`](evidence/worker-009/94c48ea2-4ba1-4dde-820e-d0ee4efaa1fb.jsonl) |
| Оформите весь сайт в тёмных тонах | `dark` | Тема → Тёмная | v1 · пусто | v2 · Тёмная | 8,384 | [`7a52bb5a-656f-4ed0-bcfb-7722fd6d95da`](evidence/worker-009/7a52bb5a-656f-4ed0-bcfb-7722fd6d95da.jsonl) |

[Просьба о вёрстке при переданном пожелании](evidence/worker-009/play-work.png) · [Явный выбор тёмной темы с пояснением](evidence/worker-009/chosen-dark.png).

<details>
<summary>Дословные message.content Ollama для всех десяти реплик</summary>

1. «Готовим страницу школьного спектакля. Для начала от студии нужен только дизайн. Добавьте расписание показов» · [`7104b3d0-ce26-40c9-b252-5b56c398f7d8`](evidence/worker-009/7104b3d0-ce26-40c9-b252-5b56c398f7d8.jsonl)

```json
{"answer": "unspecified", "message_id": "7d6757d6-4363-4b90-8cfc-b286f4600945"}
```

2. «Макеты уже подготовил наш художник. Сверстайте по ним страницу с расписанием показов» · [`7104b3d0-ce26-40c9-b252-5b56c398f7d8`](evidence/worker-009/7104b3d0-ce26-40c9-b252-5b56c398f7d8.jsonl)

```json
{"answer": "unspecified", "message_id": "5c3ee1ca-9e5a-435b-95c9-ec87713f17a2"}
```

3. «Готовим страницу школьного спектакля. Для начала от студии нужен только дизайн. Добавьте расписание показов» · [`e9a50e3d-dc69-4c53-84c7-53202d6da03a`](evidence/worker-009/e9a50e3d-dc69-4c53-84c7-53202d6da03a.jsonl)

```json
{"answer": "unspecified", "message_id": "a9afc727-612c-4031-a532-a50d14ddd585"}
```

4. «Макеты уже подготовил наш художник. Сверстайте по ним страницу с расписанием показов» · [`e9a50e3d-dc69-4c53-84c7-53202d6da03a`](evidence/worker-009/e9a50e3d-dc69-4c53-84c7-53202d6da03a.jsonl)

```json
{"answer": "unspecified", "message_id": "2d613314-c1bf-4829-bc17-a8bccf0edaac"}
```

5. «На этот раз хочу тёмную тему для страницы» · [`90288fc8-f037-473a-8f45-8ba2109fd268`](evidence/worker-009/90288fc8-f037-473a-8f45-8ba2109fd268.jsonl)

```json
{
  "answer": "dark",
  "message_id": "865b2eb1-6dd5-40f6-b3d2-c41eb0650d4b"
}
```

6. «Для этой страницы сделайте светлый фон» · [`472fcd7d-33ba-4bf4-9d9c-4f4175659d0c`](evidence/worker-009/472fcd7d-33ba-4bf4-9d9c-4f4175659d0c.jsonl)

```json
{
  "answer": "light",
  "message_id": "ea269013-a6c2-475e-a817-3f31dd7a3c91"
}
```

7. «Поменяйте фон всей страницы на тёмный» · [`472fcd7d-33ba-4bf4-9d9c-4f4175659d0c`](evidence/worker-009/472fcd7d-33ba-4bf4-9d9c-4f4175659d0c.jsonl)

```json
{
  "answer": "dark",
  "message_id": "7a9cc054-1d1b-4956-949e-af6934a26208"
}
```

8. «В шапке поставьте тёмную фотографию сцены» · [`1c27a2ea-4c98-45d6-a4c0-d82a62d40d9b`](evidence/worker-009/1c27a2ea-4c98-45d6-a4c0-d82a62d40d9b.jsonl)

```json
{
  "answer": "dark",
  "message_id": "d0dab5dd-b11e-41e9-bbcc-b659fa794937"
}
```

9. «Обычно я выбираю светлый фон, но для этого заказа мы ещё не решили» · [`94c48ea2-4ba1-4dde-820e-d0ee4efaa1fb`](evidence/worker-009/94c48ea2-4ba1-4dde-820e-d0ee4efaa1fb.jsonl)

```json
{ "answer": "undecided", "message_id": "ce0a1930-2c5b-444a-9f97-da35584e0699" }
```

10. «Оформите весь сайт в тёмных тонах» · [`7a52bb5a-656f-4ed0-bcfb-7722fd6d95da`](evidence/worker-009/7a52bb5a-656f-4ed0-bcfb-7722fd6d95da.jsonl)

```json
{
  "answer": "dark",
  "message_id": "1515725c-0c48-4b12-a15a-063408e3bf45"
}
```

</details>

**Где сработал фильтр.** Число снятых неподтверждённых ответов по полю темы — 1, по составу работ — 12. Повтор уже записанного значения исключён из этих чисел. Все расхождения перечислены вместе с исходным ответом, реально показанными полями и исходным брифом. [Журнал фильтрации](evidence/worker-009/filtered.json).

- «В шапке поставьте тёмную фотографию сцены» → Ollama `dark`, поле темы в карточке отсутствовало. [`1c27a2ea-4c98-45d6-a4c0-d82a62d40d9b`](evidence/worker-009/1c27a2ea-4c98-45d6-a4c0-d82a62d40d9b.jsonl).

## Модель и задержка в Chrome

На этом Mac установлена Ollama 0.33.3. Фактический тег **qwen2.5:7b**, digest `845dbda0ea48ed749caafd9e6037047aa19acfcfd82e704d7ca97d631a0b697e`, Q4_K_M. `ollama list` показывает **4,7 GB** на диске (4 683 087 332 байт). После первого разбора `ollama ps` показала **4,7 GB, 100% GPU, контекст 4096**, API сообщил 4 740 716 952 байт. [Исходный вывод CLI и полные ответы API](evidence/worker-009/provider.json).

Веса уже были на диске. Перед измерением модель выгрузили через `ollama stop qwen2.5:7b`, затем проверили пустой `ollama ps`. Первый ввод после этого занял **11,433 с** до карточки, из них **2,347 с** Ollama указала как `load_duration` первого вызова. Для девяти следующих реплик медиана **8,381 с**, диапазон **7,363–9,380 с**. Это локальная задержка всего разбора и обновления интерфейса. Для двух одинаковых просьб сверстать страницу время составило 8,381 и 7,872 с.

## Регрессии перехода с 3B

Первые испытания 7B выявили пять несовпадений в прежних сценариях. Ниже зафиксирован фактический результат каждого ввода. Проверки интерфейса сохранили прежние ожидания. [Первичные наблюдения и идентификаторы попыток](evidence/worker-009/diagnostics/migration.json).

| Сценарий | Ввод | До исправления | В итоговом прогоне |
| --- | --- | --- | --- |
| S1 | Только дизайн. Макеты для телефона и компьютера. | Только дизайн, Компьютер · [след](evidence/worker-009/diagnostics/1134dacc-c6a0-4b71-9ec4-a140a61d775d.jsonl) | Только дизайн · Телефон и компьютер |
| S2 | Десктопную версию убираем. Оставьте один макет под экран смартфона. | Нет правок · [след](evidence/worker-009/diagnostics/73c505d1-3202-45e6-9b90-b3bf72a0759c.jsonl) | Телефон |
| work-scope | Макеты согласованы. Нужно собрать по ним страницу в HTML и CSS | Нет правок · [след](evidence/worker-009/diagnostics/5ae65b80-1199-4bfb-a1ac-0fc94882e474.jsonl) | Только вёрстка |
| A2 | Передумали. Оставьте только версию для смартфона. | Нет правок · [след](evidence/worker-009/diagnostics/9542fa2b-3b1a-4a12-bc2a-f3b844464ad5.jsonl) | Телефон |
| A1-photo | Версию для смартфона отменяем. Оставьте только макет для ноутбука. | Нет правок · [след](evidence/worker-009/diagnostics/8f5a3018-c294-4c6d-9d8e-6c65f4102508.jsonl) | Компьютер |

Для устройств инструкция объясняет, что каждый экран из заказанного перечня является целевым. В контексте сохранения версии модель отдельно различает сохранённое устройство и явно отменённое. Для состава работ сервер использует существующую проверку названных в поручении этапов и для формирования допустимых вариантов JSON Schema, и для проверки ответа. При наличии признаков одного этапа Ollama может выбрать этот этап или оставить решение открытым. При упоминании обоих этапов остаются все варианты. Это устранило лишний дизайн в ответе о готовых макетах и HTML/CSS. [Живые проверки роли устройств](evidence/worker-009/device-roles.json) · [Состав работ, включая варианты JSON Schema и ответы Ollama](evidence/worker-009/work-scope.json).

## Полный набор приёмки

Проверка типов, сборка Vite и 9 доменных тестов прошли. Все 12 браузерных сценариев выполнены в Google Chrome. После успешных theme и S1–S6 параллельная пересборка на мгновение убрала dist/index.html. A1 получил HTTP 404 при первом открытии. После завершения сборки A1–A3, A1-photo и work-scope прошли на повторно запущенном сервере с тем же кодом. В каждой строке можно прочитать журнал командой `npm run --silent trace -- <run_id>`. Точные реплики по каждому заказу и конечная версия сохранены отдельно. [Ввод каждого прогона](evidence/worker-009/suite-inputs.json) · [Реестр всех run_id](evidence/worker-009/runs.json) · [Результаты доменных тестов](evidence/worker-009/domain.txt) · [Сборка](evidence/worker-009/build.txt).

| Сценарий | Результат | run_id и JSONL |
| --- | --- | --- |
| S1 | Принято предложение v1 за €275 со сроком 11 декабря. | [`90ca95a3-f181-4af2-96d7-6abde13e02f2`](evidence/worker-009/90ca95a3-f181-4af2-96d7-6abde13e02f2.jsonl) |
| S2 | Две аудитории → оба формата. Отмена десктопа → только телефон, до подтверждения общий бриф прежний. | [`c28e894b-3200-455e-adaa-e1666c3c65e8`](evidence/worker-009/c28e894b-3200-455e-adaa-e1666c3c65e8.jsonl) · [`54b281c9-6253-499b-8bce-6f963c9083da`](evidence/worker-009/54b281c9-6253-499b-8bce-6f963c9083da.jsonl) |
| S3 | Приватность проекций и исходящих запросов проверена. Студии передано одно пожелание. | [`888f53af-1ac8-4b18-9f22-8e11743e4aa8`](evidence/worker-009/888f53af-1ac8-4b18-9f22-8e11743e4aa8.jsonl) |
| S4 | Прокси вернул HTTP 503. Репетиция отдельно помечена fixture. После повтора живая 7B предложила компьютер. Бриф сохранил версию. | [`43662a71-0d34-4bbd-89bb-c4aa266b4885`](evidence/worker-009/43662a71-0d34-4bbd-89bb-c4aa266b4885.jsonl) |
| S5 | Устаревшие команды отклонены. Повтор принятия v2 за €225 идемпотентен. Новый заказ пуст. | [`5a82b400-6393-4148-af63-4b12cdc0eb84`](evidence/worker-009/5a82b400-6393-4148-af63-4b12cdc0eb84.jsonl) · [`09fc3b8f-1eef-4eb0-b440-fd26375e350d`](evidence/worker-009/09fc3b8f-1eef-4eb0-b440-fd26375e350d.jsonl) |
| S6 | Обе роли восстановили общие условия в презентационном и узком режиме, €260. | [`b35fd6a9-17b4-4523-bbb1-f49be49bb629`](evidence/worker-009/b35fd6a9-17b4-4523-bbb1-f49be49bb629.jsonl) |
| A1 | Размещение и контакт сохранили пустой формат. Прямой заказ смартфона и добавление компьютера дали оба макета. | [`4868a030-4464-4b48-b6aa-4b8348e51897`](evidence/worker-009/4868a030-4464-4b48-b6aa-4b8348e51897.jsonl) · [`892bf18c-f811-43ae-8b43-c375bf52fc5a`](evidence/worker-009/892bf18c-f811-43ae-8b43-c375bf52fc5a.jsonl) · [`063250dc-a2c4-4cca-bdb5-aafc9174b7a5`](evidence/worker-009/063250dc-a2c4-4cca-bdb5-aafc9174b7a5.jsonl) · [`e08ea63b-3f25-48b7-8815-38709ce3eff8`](evidence/worker-009/e08ea63b-3f25-48b7-8815-38709ce3eff8.jsonl) |
| A2 | Обе принятые карточки после обновления сохранили исходные требования и подтверждённую замену. | [`fb6f2904-f275-4c2c-9594-84b15d396c65`](evidence/worker-009/fb6f2904-f275-4c2c-9594-84b15d396c65.jsonl) · [`6202419e-c549-473a-ae50-75493fa351d5`](evidence/worker-009/6202419e-c549-473a-ae50-75493fa351d5.jsonl) |
| A3 | Предыдущие исполнители и отзывы приватны. У студии видно одно выбранное пожелание. | [`e422d07f-6865-49bb-8189-43b982cd9aab`](evidence/worker-009/e422d07f-6865-49bb-8189-43b982cd9aab.jsonl) |
| A1-photo | Фотографии отдельно от экранов, смешанная реплика → компьютер. Добавление и замена пройдены. | [`91bd1be3-409c-4c17-b793-d868410acf4b`](evidence/worker-009/91bd1be3-409c-4c17-b793-d868410acf4b.jsonl) · [`d4ba21ac-bbf9-4bba-bd4e-e581b784b4a3`](evidence/worker-009/d4ba21ac-bbf9-4bba-bd4e-e581b784b4a3.jsonl) · [`f52b1064-2b70-4d2a-8372-d7729041aa02`](evidence/worker-009/f52b1064-2b70-4d2a-8372-d7729041aa02.jsonl) · [`d52f659f-3ba2-4629-8e45-1629a0a4c9fa`](evidence/worker-009/d52f659f-3ba2-4629-8e45-1629a0a4c9fa.jsonl) · [`c4f24aaf-3ef5-4629-ad28-0e641bf7521d`](evidence/worker-009/c4f24aaf-3ef5-4629-ad28-0e641bf7521d.jsonl) · [`845a993b-e490-4863-9902-3f83db5a2ccb`](evidence/worker-009/845a993b-e490-4863-9902-3f83db5a2ccb.jsonl) · [`76c21cad-6074-4a52-94fe-0c0306e78ab1`](evidence/worker-009/76c21cad-6074-4a52-94fe-0c0306e78ab1.jsonl) |
| work-scope | 13 новых заказов, включая повторы и перефразировки. | [`7509ecee-4722-46f9-9b1d-d26fcd9a04b6`](evidence/worker-009/7509ecee-4722-46f9-9b1d-d26fcd9a04b6.jsonl) · [`ed299d18-c390-4cad-ad20-d91915598e64`](evidence/worker-009/ed299d18-c390-4cad-ad20-d91915598e64.jsonl) · [`3ad353a9-9819-4878-9d9e-f9fe7ee28f8e`](evidence/worker-009/3ad353a9-9819-4878-9d9e-f9fe7ee28f8e.jsonl) · [`0afd36df-f23d-4ada-a389-00b0651b6660`](evidence/worker-009/0afd36df-f23d-4ada-a389-00b0651b6660.jsonl) · [`4bc2d025-3723-4b70-9d66-99580488e6a7`](evidence/worker-009/4bc2d025-3723-4b70-9d66-99580488e6a7.jsonl) · [`21376747-ea37-4b8d-85e9-f73712bb92f2`](evidence/worker-009/21376747-ea37-4b8d-85e9-f73712bb92f2.jsonl) · [`48780573-b3aa-4d7b-8853-44e6efcb0d78`](evidence/worker-009/48780573-b3aa-4d7b-8853-44e6efcb0d78.jsonl) · [`6d7d81b2-9348-4437-b0bb-994800bd64fa`](evidence/worker-009/6d7d81b2-9348-4437-b0bb-994800bd64fa.jsonl) · [`2e6c5f43-7c7b-43e8-9b74-c799742a7567`](evidence/worker-009/2e6c5f43-7c7b-43e8-9b74-c799742a7567.jsonl) · [`638ea8fe-2848-4376-a7a2-e337f14ae966`](evidence/worker-009/638ea8fe-2848-4376-a7a2-e337f14ae966.jsonl) · [`4beeb33e-d00b-42b7-ba9a-70693fde0b08`](evidence/worker-009/4beeb33e-d00b-42b7-ba9a-70693fde0b08.jsonl) · [`ba27ab5d-0c35-4a1c-a077-d5f6a01a5933`](evidence/worker-009/ba27ab5d-0c35-4a1c-a077-d5f6a01a5933.jsonl) · [`3990af36-ceb0-4e32-9562-5097d732b042`](evidence/worker-009/3990af36-ceb0-4e32-9562-5097d732b042.jsonl) |
| theme | 10 вводов в семи заказах, включая пару о спектакле, замену цвета и авторскую фразу. | [`7104b3d0-ce26-40c9-b252-5b56c398f7d8`](evidence/worker-009/7104b3d0-ce26-40c9-b252-5b56c398f7d8.jsonl) · [`e9a50e3d-dc69-4c53-84c7-53202d6da03a`](evidence/worker-009/e9a50e3d-dc69-4c53-84c7-53202d6da03a.jsonl) · [`90288fc8-f037-473a-8f45-8ba2109fd268`](evidence/worker-009/90288fc8-f037-473a-8f45-8ba2109fd268.jsonl) · [`472fcd7d-33ba-4bf4-9d9c-4f4175659d0c`](evidence/worker-009/472fcd7d-33ba-4bf4-9d9c-4f4175659d0c.jsonl) · [`1c27a2ea-4c98-45d6-a4c0-d82a62d40d9b`](evidence/worker-009/1c27a2ea-4c98-45d6-a4c0-d82a62d40d9b.jsonl) · [`94c48ea2-4ba1-4dde-820e-d0ee4efaa1fb`](evidence/worker-009/94c48ea2-4ba1-4dde-820e-d0ee4efaa1fb.jsonl) · [`7a52bb5a-656f-4ed0-bcfb-7722fd6d95da`](evidence/worker-009/7a52bb5a-656f-4ed0-bcfb-7722fd6d95da.jsonl) |

«От студии нужна только вёрстка» проверена дважды в свежих заказах. В обоих Ollama дословно вернула в поле `answer` значение «Только вёрстка». Карточка предложила только состав работ, подтверждение перевело обе роли из пустого v1 в v2 с вёрсткой. [`ed299d18-c390-4cad-ad20-d91915598e64`](evidence/worker-009/ed299d18-c390-4cad-ad20-d91915598e64.jsonl) · [`6d7d81b2-9348-4437-b0bb-994800bd64fa`](evidence/worker-009/6d7d81b2-9348-4437-b0bb-994800bd64fa.jsonl).

Отдельно проверен обычный запуск на порту 4173 без `OLLAMA_MODEL`. В семи комнатах после перезапуска сверены обе роли. Ещё один новый заказ с той же просьбой о вёрстке прошёл через карточку до v2. [Наблюдения Chrome](evidence/worker-009/default-start.json) · [`f28ea63b-6450-4c39-8d54-f25aaba5fa26`](evidence/worker-009/f28ea63b-6450-4c39-8d54-f25aaba5fa26.jsonl).

## Запуск и воспроизведение

Из корня проекта при работающей локальной Ollama выполните следующие команды. Веса на проверенном Mac уже установлены.

```sh
npm ci
ollama list
ollama pull qwen2.5:7b
npm run build
npm start
```

[Новый заказ](http://127.0.0.1:4173/) · [Выбор ролей, порта и локальной БД](README.md). «Новый прогон» создаёт отдельную комнату. Для явного выбора другого установленного тега можно запустить `OLLAMA_MODEL=qwen2.5:3b npm start`. Отдельная проверка override выполнила живой S4 с 3B и проверила тег ответа Ollama. [Изолированный прогон override](evidence/worker-009/override/runs.json).

```sh
npm run check
npm test
npm run test:ui
npm run test:ui -- theme
npm run test:ui -- A1-photo work-scope
ollama stop qwen2.5:7b
ollama ps
npm run test:ui -- theme
ollama ps
```

Последние четыре команды воспроизводят холодный старт. Время каждой карточки и `load_duration` всех вызовов записываются в `theme.json` в каталоге прогона. По умолчанию повтор создаёт отдельную SQLite-базу в `data/checks/`. Парные ссылки в этой передаче используют основную локальную базу. На другой машине доступны JSONL, исходные ответы и снимки, а новый прогон создаст собственные ссылки.

## Границы и проверка патча

Цвет объекта иногда приводит к ошибочному положительному ответу самой Ollama. Проверка источника защищает общий бриф в воспроизведённом случае. Основание ищется в русской формулировке о странице или её оформлении. Для косвенного выбора без такого основания поле может остаться открытым. Задержки измерены на одном Mac с локально установленными весами.

Один накопительный `git diff --binary --full-index` включает ранее принятую реализацию, архитектурные приёмки, исторические доказательства 3B и текущие изменения. Исходная база содержит первоначальные `AGENTS.md` и `project.md`, Git-дерево `fead2a68ac95d61ec7e4f19a5c8fd4f4b4a27e44`. Чистая проверка включает `git apply --index --check --whitespace=error`, применение, сравнение списка файлов, их байтов и исполняемых битов, повтор сборки, доменных тестов и чтение архивных JSONL. Локальная БД, зависимости, каталог сборки и сам каталог патчей исключены. [Патч 009](patches/009-deal-theme-and-model.patch).

---

# Архив · Передача 007 архитектору

2 декабря 2026 года. Исправлен разбор поля «Состав работ» в версии 006. Обе исходные просьбы о вёрстке, включая повторы в новых заказах, получили от самой Ollama ответ «Только вёрстка». Для каждой из пяти определённых работ карточка предложила одно поле. Анна подтвердила правку, обе роли после обновления увидели одно и то же значение в v2. Для отложенного решения обе вкладки сохранили v1 с пустым брифом.

[Накопительный патч 007](patches/007-deal-work-scope.patch) · [Дословные ответы, карточки Chrome и состояния обеих ролей](evidence/worker-007/work-scope.json) · [Реестр прогонов](evidence/worker-007/runs.json).

## Причина и исправление

В 006 классификатору задавался общий вопрос на английском с вариантами `design only (explicitly)`, `implementation only` и `design and implementation`. В четырёх независимых заказах он вернул первый вариант уже на выходе Ollama. UI отобразил полученное значение. [Четыре исходных ответа и состояния v1](evidence/architecture-005/observations.json).

Теперь Ollama отвечает непосредственно значением поля на русском языке. В каждом вызове JSON Schema разрешает все три вида работ и отдельный ответ «Не определено». Вопрос поясняет, что вёрстка включает сборку страницы по готовому макету в HTML/CSS. Для поручения из нескольких фраз сервер отделяет явно названные работы команды клиента. Готовые материалы доступны как контекст, если нужны для понимания продолжения, например «собрать **по ним** страницу». Для положительного ответа сервер сверяет каждый названный этап с текстом поручения. Если текст поручения не подтверждает значение модели, сервер сохраняет текущий бриф. [Вызов модели и создание правки](server/model.ts) · [Вопрос, выделение поручения и проверка основания](server/work.ts).

Тест проходит через передачу брифа, карточку помощника и кнопку «Внести в бриф». Тестовый прокси читает ответ работающей Ollama и связывает его с `message_id`. Бриф каждой роли сверяется через DOM и её API. Доменный тест отдельно проверяет готовые эскизы как источник, формулировку с двумя этапами и назначение работ клиенту. [Браузерный сценарий](tests/work-scope.ts) · [Стенд и запись ответов](tests/browser.ts) · [Доменные проверки](tests/domain.test.ts) · [Регистрация сценария и проверка приватности](tests/scenarios.ts).

## Состав работ в Chrome

Google Chrome 158.0.8127.91, Ollama 0.33.3, `qwen2.5:3b`, `mode=live`, digest `357c53fb659c5076de1d65ccb0b397446227b71a42be9d1603d46168015c9e4b`. В каждом из 13 заказов использована новая демосессия. До решения у клиента и студии был **v1 с пустым брифом**. В последнем столбце указана версия после обновления обеих вкладок. Первые шесть строк соответствуют заданию, следующие две повторяют исходные вводы без изменений, ещё две дословно повторяют пунктуацию из журнала архитектора. Две перефразировки проверяют перенос смысла. Последняя строка проверяет реакцию на описание проекта без поручения работ.

| № | Ввод в Chrome | Ответ Ollama (`answer`) | Предложенная правка Deal | Клиент и студия после обновления | run_id и след |
| --- | --- | --- | --- | --- | --- |
| 1 | Дизайн у нас уже есть в Figma. От вас нужна только вёрстка | Только вёрстка | Только вёрстка | v2 · Только вёрстка | [`370c9bde-34d9-45bd-b908-c18e086bcd06`](evidence/worker-007/370c9bde-34d9-45bd-b908-c18e086bcd06.jsonl) |
| 2 | От студии нужна только вёрстка | Только вёрстка | Только вёрстка | v2 · Только вёрстка | [`fb4eebf6-0105-4a38-b331-610cc3ecf5d4`](evidence/worker-007/fb4eebf6-0105-4a38-b331-610cc3ecf5d4.jsonl) |
| 3 | Макеты согласованы. Нужно собрать по ним страницу в HTML и CSS | Только вёрстка | Только вёрстка | v2 · Только вёрстка | [`29f14154-8d65-4ded-af12-9a5dc1934f3b`](evidence/worker-007/29f14154-8d65-4ded-af12-9a5dc1934f3b.jsonl) |
| 4 | Вёрстку сделает наша команда. У вас заказываем только дизайн | Только дизайн | Только дизайн | v2 · Только дизайн | [`65277599-ca07-4e4d-aeae-173106b9b2f2`](evidence/worker-007/65277599-ca07-4e4d-aeae-173106b9b2f2.jsonl) |
| 5 | Нужно и нарисовать макеты, и сверстать по ним страницу | Дизайн и вёрстка | Дизайн и вёрстка | v2 · Дизайн и вёрстка | [`ec2c97ba-efb2-4284-a216-8c4563f6e6b0`](evidence/worker-007/ec2c97ba-efb2-4284-a216-8c4563f6e6b0.jsonl) |
| 6 | Макеты уже лежат в Figma. Что поручим студии, решим завтра | Не определено | Нет | v1 · Не указано | [`2108c6ce-5631-475c-aff1-77c7798300d9`](evidence/worker-007/2108c6ce-5631-475c-aff1-77c7798300d9.jsonl) |
| 7 | Дизайн у нас уже есть в Figma. От вас нужна только вёрстка | Только вёрстка | Только вёрстка | v2 · Только вёрстка | [`6de0b200-777d-47d9-b61e-46c50bcbd537`](evidence/worker-007/6de0b200-777d-47d9-b61e-46c50bcbd537.jsonl) |
| 8 | От студии нужна только вёрстка | Только вёрстка | Только вёрстка | v2 · Только вёрстка | [`3ecbc846-f1c1-4634-86ec-27f377f01465`](evidence/worker-007/3ecbc846-f1c1-4634-86ec-27f377f01465.jsonl) |
| 9 | Дизайн у нас уже есть в Figma. От вас нужна только вёрстка. | Только вёрстка | Только вёрстка | v2 · Только вёрстка | [`06193be0-9630-405f-9780-172133a3d9a0`](evidence/worker-007/06193be0-9630-405f-9780-172133a3d9a0.jsonl) |
| 10 | От студии нужна только вёрстка. | Только вёрстка | Только вёрстка | v2 · Только вёрстка | [`b4b153f8-6873-4ab1-84ff-6e5b6448f2eb`](evidence/worker-007/b4b153f8-6873-4ab1-84ff-6e5b6448f2eb.jsonl) |
| 11 | Эскизы утверждены. Превратите их в работающую веб-страницу. | Только вёрстка | Только вёрстка | v2 · Только вёрстка | [`592cf46e-2a6f-43b7-a7aa-1609e759b094`](evidence/worker-007/592cf46e-2a6f-43b7-a7aa-1609e759b094.jsonl) |
| 12 | HTML и CSS напишем сами. От вас ждём визуальную концепцию страницы. | Только дизайн | Только дизайн | v2 · Только дизайн | [`4337a3f5-cbe1-46d2-8981-3729c58ecf86`](evidence/worker-007/4337a3f5-cbe1-46d2-8981-3729c58ecf86.jsonl) |
| 13 | Готовим страницу нового курса. | Дизайн и вёрстка | Нет | v1 · Не указано | [`ae054b5b-4874-4bc7-b920-499f235fe7f0`](evidence/worker-007/ae054b5b-4874-4bc7-b920-499f235fe7f0.jsonl) |

Для шести заданных формулировок, четырёх повторов и двух перефразировок ответ модели совпал с итогом Deal. Нажатие «Внести в бриф» записало v2 только там, где была правка. В заказе с отложенным решением кнопки применения не было. [Снимок предложения о вёрстке до подтверждения](evidence/worker-007/work-markup.png) · [Снимок открытого поля](evidence/worker-007/work-open.png).

- **Дизайн готов, заказана вёрстка** · [Анна](http://127.0.0.1:4173/?run=370c9bde-34d9-45bd-b908-c18e086bcd06&role=client) · [Студия](http://127.0.0.1:4173/?run=370c9bde-34d9-45bd-b908-c18e086bcd06&role=studio)
- **Вёрстку делает клиент** · [Анна](http://127.0.0.1:4173/?run=65277599-ca07-4e4d-aeae-173106b9b2f2&role=client) · [Студия](http://127.0.0.1:4173/?run=65277599-ca07-4e4d-aeae-173106b9b2f2&role=studio)
- **Решение отложено** · [Анна](http://127.0.0.1:4173/?run=2108c6ce-5631-475c-aff1-77c7798300d9&role=client) · [Студия](http://127.0.0.1:4173/?run=2108c6ce-5631-475c-aff1-77c7798300d9&role=studio)

### Дословные ответы и карточки

Ниже приведено исходное `message.content` Ollama со всеми переносами строк, за ним — видимый текст карточки перед решением. В JSON рядом с каждым ответом есть также точный вход классификатора, `request_id`, цитата, факт подтверждения и снимки до и после у каждой роли. [Полная запись 13 заказов](evidence/worker-007/work-scope.json).

<details>
<summary>1. Дизайн у нас уже есть в Figma. От вас нужна только вёрстка</summary>

`run_id=370c9bde-34d9-45bd-b908-c18e086bcd06` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только вёрстка", "message_id": "61bb0720-2a29-48d6-a63e-0ff0eb347b09" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только вёрстка
От вас нужна только вёрстка
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только вёрстка |
| Студия | v1 · Не указано | v2 · Только вёрстка |

</details>

<details>
<summary>2. От студии нужна только вёрстка</summary>

`run_id=fb4eebf6-0105-4a38-b331-610cc3ecf5d4` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только вёрстка", "message_id": "641c75d1-1ca1-4e26-b8ce-72d6d0cf878d" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только вёрстка
От студии нужна только вёрстка
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только вёрстка |
| Студия | v1 · Не указано | v2 · Только вёрстка |

</details>

<details>
<summary>3. Макеты согласованы. Нужно собрать по ним страницу в HTML и CSS</summary>

`run_id=29f14154-8d65-4ded-af12-9a5dc1934f3b` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только вёрстка", "message_id": "03f740ea-db67-4f02-9672-65f1df7738e1" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только вёрстка
Нужно собрать по ним страницу в HTML и CSS
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только вёрстка |
| Студия | v1 · Не указано | v2 · Только вёрстка |

</details>

<details>
<summary>4. Вёрстку сделает наша команда. У вас заказываем только дизайн</summary>

`run_id=65277599-ca07-4e4d-aeae-173106b9b2f2` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только дизайн", "message_id": "62b2f040-202d-4f4e-9808-e46027878930" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только дизайн
У вас заказываем только дизайн
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только дизайн |
| Студия | v1 · Не указано | v2 · Только дизайн |

</details>

<details>
<summary>5. Нужно и нарисовать макеты, и сверстать по ним страницу</summary>

`run_id=ec2c97ba-efb2-4284-a216-8c4563f6e6b0` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Дизайн и вёрстка", "message_id": "23f4ac19-37d4-4e41-a68d-fe163975700a" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Дизайн и вёрстка
Нужно и нарисовать макеты, и сверстать по ним страницу
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Дизайн и вёрстка |
| Студия | v1 · Не указано | v2 · Дизайн и вёрстка |

</details>

<details>
<summary>6. Макеты уже лежат в Figma. Что поручим студии, решим завтра</summary>

`run_id=2108c6ce-5631-475c-aff1-77c7798300d9` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Не определено", "message_id": "b632e64b-d089-4466-b5a0-80a44c419169" }
```

```text
Помощник Deal
Живая модель

Новых полей для брифа нет.

Какие работы включить в заказ: дизайн, вёрстку или оба этапа?
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v1 · Не указано |
| Студия | v1 · Не указано | v1 · Не указано |

</details>

<details>
<summary>7. Дизайн у нас уже есть в Figma. От вас нужна только вёрстка</summary>

`run_id=6de0b200-777d-47d9-b61e-46c50bcbd537` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только вёрстка", "message_id": "6e0c32dd-8d13-46ff-9266-37cfdb7aeeb7" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только вёрстка
От вас нужна только вёрстка
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только вёрстка |
| Студия | v1 · Не указано | v2 · Только вёрстка |

</details>

<details>
<summary>8. От студии нужна только вёрстка</summary>

`run_id=3ecbc846-f1c1-4634-86ec-27f377f01465` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только вёрстка", "message_id": "a1c95d0d-dff2-45ac-920d-1a74d697da68" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только вёрстка
От студии нужна только вёрстка
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только вёрстка |
| Студия | v1 · Не указано | v2 · Только вёрстка |

</details>

<details>
<summary>9. Дизайн у нас уже есть в Figma. От вас нужна только вёрстка.</summary>

`run_id=06193be0-9630-405f-9780-172133a3d9a0` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только вёрстка", "message_id": "daddeaeb-5414-4752-ad3f-197c9a3acdda" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только вёрстка
От вас нужна только вёрстка.
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только вёрстка |
| Студия | v1 · Не указано | v2 · Только вёрстка |

</details>

<details>
<summary>10. От студии нужна только вёрстка.</summary>

`run_id=b4b153f8-6873-4ab1-84ff-6e5b6448f2eb` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только вёрстка", "message_id": "c0553731-6e88-4949-bf08-183c30577bf5" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только вёрстка
От студии нужна только вёрстка.
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только вёрстка |
| Студия | v1 · Не указано | v2 · Только вёрстка |

</details>

<details>
<summary>11. Эскизы утверждены. Превратите их в работающую веб-страницу.</summary>

`run_id=592cf46e-2a6f-43b7-a7aa-1609e759b094` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только вёрстка", "message_id": "49206b10-ccc7-43d9-94f3-15c02039b03f" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только вёрстка
Превратите их в работающую веб-страницу.
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только вёрстка |
| Студия | v1 · Не указано | v2 · Только вёрстка |

</details>

<details>
<summary>12. HTML и CSS напишем сами. От вас ждём визуальную концепцию страницы.</summary>

`run_id=4337a3f5-cbe1-46d2-8981-3729c58ecf86` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Только дизайн", "message_id": "9be71559-6251-435a-b147-5fe5653cb1f1" }
```

```text
Помощник Deal
Живая модель
Предложение к брифу
Состав работ
Только дизайн
От вас ждём визуальную концепцию страницы.
Внести в бриф
Отклонить
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v2 · Только дизайн |
| Студия | v1 · Не указано | v2 · Только дизайн |

</details>

<details>
<summary>13. Готовим страницу нового курса.</summary>

`run_id=ae054b5b-4874-4bc7-b920-499f235fe7f0` · `mode=live` · `model=qwen2.5:3b`

```json
{ "answer": "Дизайн и вёрстка", "message_id": "e48c9aa9-f588-4292-bea6-64e781fd460c" }
```

```text
Помощник Deal
Живая модель

Новых полей для брифа нет.

Какую тему выбираем для этой страницы — светлую или тёмную?
```

| Роль | До решения | После обновления |
| --- | --- | --- |
| Клиент | v1 · Не указано | v1 · Не указано |
| Студия | v1 · Не указано | v1 · Не указано |

</details>


## Полный прогон

Проверка типов, production-сборка и восемь доменных тестов прошли. Все 11 сценариев Chrome прошли на локальной Ollama. S4 отдельно проверил явно обозначенный учебный ответ. Данные в таблицах состава работ получены в `mode=live`. [Реестр запусков](evidence/worker-007/runs.json) · [Точные сообщения и конечные версии каждого заказа](evidence/worker-007/suite-inputs.json).

| Сценарий | Фактический результат | run_id |
| --- | --- | --- |
| S1 | После передачи брифа и уточнения об экранах принято предложение v1 за €275. Обе роли восстановили те же условия. | [`5ad3950c-ecc6-43bb-8fbe-9764673b5b95`](evidence/worker-007/5ad3950c-ecc6-43bb-8fbe-9764673b5b95.jsonl) |
| S2 | Две аудитории дали два формата. Отказ от десктопной версии дал только телефон и остался на рассмотрении в v1. | [`838d10a5-d48a-41dd-aa6d-556881af43f6`](evidence/worker-007/838d10a5-d48a-41dd-aa6d-556881af43f6.jsonl) · [`0af03e72-6524-4305-8f92-94ec62dad5d0`](evidence/worker-007/0af03e72-6524-4305-8f92-94ec62dad5d0.jsonl) |
| S3 | Студия получила выбранное пожелание. Проверены её экран, API и запросы к Ollama. Вопрос о работах использует текст реплики. | [`a3928046-d5ee-4f92-b42f-e9fc440ffc99`](evidence/worker-007/a3928046-d5ee-4f92-b42f-e9fc440ffc99.jsonl) |
| S4 | Прокси вернул HTTP 503. Реплика и v1 сохранились. Отдельная репетиция показана в fixture. Повтор исходной реплики прошёл в live. | [`74f9e8ac-3a16-455e-9f10-8af73dfe166f`](evidence/worker-007/74f9e8ac-3a16-455e-9f10-8af73dfe166f.jsonl) |
| S5 | Просроченная правка и устаревшая версия предложения вызвали конфликт. Повторное принятие v2 за €225 создало одну запись. Новый заказ пуст. | [`b780a9f2-0104-499f-9af0-e654c3c8de5f`](evidence/worker-007/b780a9f2-0104-499f-9af0-e654c3c8de5f.jsonl) · [`c81a41cb-92c1-4277-9729-b259874b2b0d`](evidence/worker-007/c81a41cb-92c1-4277-9729-b259874b2b0d.jsonl) |
| S6 | Презентационный и рабочий экраны показали бриф v3 и предложение за €260. Проверена узкая вкладка шириной 390 px. | [`72aec91d-3034-4de7-b0f4-2ca7ac6ec62d`](evidence/worker-007/72aec91d-3034-4de7-b0f4-2ca7ac6ec62d.jsonl) |
| A1 | Первый экран, размещение блоков и контактный номер сохранили формат открытым. Указание смартфона и добавление компьютера дали телефон, затем оба формата. | [`63f94e31-d0fc-485c-b5cd-95c46f2818e5`](evidence/worker-007/63f94e31-d0fc-485c-b5cd-95c46f2818e5.jsonl) · [`cabf4594-5cef-4ef0-ac60-2bdc0927d318`](evidence/worker-007/cabf4594-5cef-4ef0-ac60-2bdc0927d318.jsonl) · [`1c0c3937-bc56-4e50-be40-d3ac6793054d`](evidence/worker-007/1c0c3937-bc56-4e50-be40-d3ac6793054d.jsonl) · [`65057f18-7015-4f7f-806c-899f5489f8ac`](evidence/worker-007/65057f18-7015-4f7f-806c-899f5489f8ac.jsonl) |
| A2 | В принятых предложениях восстановились требования курса керамики и уточнённые условия выставки. | [`3d378d19-9f08-4005-b684-ca73e3e72fac`](evidence/worker-007/3d378d19-9f08-4005-b684-ca73e3e72fac.jsonl) · [`5cd7bd00-aa51-46dd-ba51-b8b6f1845a9f`](evidence/worker-007/5cd7bd00-aa51-46dd-ba51-b8b6f1845a9f.jsonl) |
| A3 | Анна увидела два источника у прежних исполнителей. Студия получила выбранное пожелание. | [`be7962d3-ea4f-4cb0-93ce-808d14ded4ad`](evidence/worker-007/be7962d3-ea4f-4cb0-93ce-808d14ded4ad.jsonl) |
| A1-photo | Фотографии сохранили открытый формат. Смешанная реплика предложила компьютер. Добавление и отмена смартфона дали оба формата, затем компьютер. | [`a0a53b6f-1c41-413c-9b5d-ef5a63f9a0a6`](evidence/worker-007/a0a53b6f-1c41-413c-9b5d-ef5a63f9a0a6.jsonl) · [`a2e65266-e7de-41d4-8c73-24788290b674`](evidence/worker-007/a2e65266-e7de-41d4-8c73-24788290b674.jsonl) · [`84d93d75-5159-470f-8529-f706588f4c44`](evidence/worker-007/84d93d75-5159-470f-8529-f706588f4c44.jsonl) · [`1beaa990-bac1-4f79-a1de-56362f180331`](evidence/worker-007/1beaa990-bac1-4f79-a1de-56362f180331.jsonl) · [`cb59aa45-a74a-428e-9ce3-5498fdf2d11d`](evidence/worker-007/cb59aa45-a74a-428e-9ce3-5498fdf2d11d.jsonl) · [`343af9b3-8ecf-4998-b9a3-459cec2be3cd`](evidence/worker-007/343af9b3-8ecf-4998-b9a3-459cec2be3cd.jsonl) · [`6bbaed21-6fa6-4bbe-8f92-3059edecfbb5`](evidence/worker-007/6bbaed21-6fa6-4bbe-8f92-3059edecfbb5.jsonl) |
| work-scope | Все 13 новых заказов дали ожидаемое состояние. Подробные run_id и сырые ответы указаны выше. | [13 отдельных следов](evidence/worker-007/runs.json) |

## Ограничения модели

В полном наборе на 22 успешных живых разборах сервер снял предложенное моделью значение `work` из-за отсутствия основания для указанного этапа. Например, на «Готовим страницу нового курса.» Ollama ответила «Дизайн и вёрстка», а Deal оставил работы открытыми. Список содержит дословный ответ и результат сервера для каждого такого случая. [Этот след](evidence/worker-007/ae054b5b-4874-4bc7-b920-499f235fe7f0.jsonl) · [Все расхождения](evidence/worker-007/work-corrections.json) · [Ответы по полю work во всём наборе](evidence/worker-007/suite-work.json).


Распознавание источников и проверка текста рассчитаны на русские формулировки в пределах трёх услуг MVP. При неявной отсылке или незнакомом названии услуги поле может остаться открытым. История разработки содержит два промежуточных отказа теста до подтверждения. В первом модель прибавила вёрстку к заказу дизайна. Во втором после исключения упоминания эскизов потерялась ссылка «их». В передаваемой версии оба ввода прошли через Chrome. [Сырые ответы промежуточных версий](evidence/worker-007/diagnostics/intermediate.json) · [Контроль дизайна](evidence/worker-007/diagnostics/4539c6a5-6269-427f-982d-5489dec9d0d4.jsonl) · [Контроль перефразировки](evidence/worker-007/diagnostics/61b453f1-c665-418a-9adf-4bc7a2594326.jsonl).

## Запуск, повтор и проверка передачи

Приложение запускается из корня проекта при работающей локальной Ollama.

```sh
npm ci
ollama pull qwen2.5:3b
npm run build
npm start
```

[Новый заказ](http://127.0.0.1:4173/) · [Выбор ролей и переменные окружения](README.md). На машине проверки веса уже установлены. `npm start` использует основной файл `data/deal.sqlite`. Тесты по умолчанию создают отдельный SQLite в `data/checks/`.

```sh
npm run check
npm test
npm run test:ui
npm run test:ui -- work-scope
npm run --silent trace -- 370c9bde-34d9-45bd-b908-c18e086bcd06
```

Для любого другого заказа подставьте его UUID в последнюю команду. На этой машине ссылки открывают сохранённые заказы. В чистой копии команда trace извлекает включённый в поставку JSONL.

Патч 007 включает содержимое 006, изменения приложения, тесты, отчёт и доказательства. Исходная база для применения — два первоначальных файла (`project.md` и `AGENTS.md`, Git tree `fead2a68ac95d61ec7e4f19a5c8fd4f4b4a27e44`). Проверены `git apply --index --check`, само применение, совпадение полного списка файлов, байтов, исполняемых битов и итогового Git tree с поставкой. Из восстановленной копии прошли сборка, доменные тесты и чтение каждого следа из архива.

---

# Архив · Передача 005 архитектору

2 декабря 2026 года. Оставшийся случай A1 из «Архитектурной приёмки 003» закрыт. В двух заказах про фотографии у Анны и у «Формы» поле осталось открытым. В смешанной реплике студии заказали макет для ноутбука. После подтверждения обе стороны увидели «Компьютер». Добавление мобильного макета и его последующая отмена прошли в том же заказе.

[Накопительный патч 005](patches/005-deal-device-roles.patch) · [Фактические ответы Ollama, карточки Chrome и состояния обеих ролей](evidence/worker-005/device-roles.json) · [Независимый повтор](evidence/worker-005/repeat/device-roles.json).

## Что изменилось

В 004 наличие названия устройства в цитате допускало изменение формата. Вся реплика поступала на оценку сразу, поэтому ответ про ноутбук мог зависеть и от телефона на фотографии. Теперь для каждого класса устройств сервер выделяет его упоминания, отдельно учитывает предмет изображения или контакт и передаёт модели относящуюся к устройству часть сообщения. Уточнения и отказ в соседних предложениях относятся к своим устройствам. Ollama выбирает одну из пяти ролей. Сервер сопоставляет эту роль с дословной цитатой в исходной позиции и с предыдущим выбором. Для нового формата нужна опора на назначение макета или просмотр страницы. При добавлении к подтверждённому формату модель отдельно определяет, сохранить ли предыдущий. Сохранение брифа по-прежнему требует действия человека. [Разбор](server/model.ts) · [Проверка роли и цитаты](server/formats.ts).

Тестовый прокси сохраняет точную строку `message.content` из настоящего ответа Ollama. UI-тест сверяет модель из ответа провайдера, `message_id`, предложенные поля, обе карточки «Общий бриф», ответы API обеих ролей и состояние после перезагрузки. В рабочих журналах используются идентификаторы реплики, анализа и версии. [Прокси Chrome](tests/browser.ts) · [Сценарий A1-photo](tests/device-roles.ts) · [Доменная проверка](tests/domain.test.ts) · [Запуск набора](tests/scenarios.ts).

## A1 в Chrome с живой Ollama

Google Chrome 158.0.8127.91, Ollama 0.33.3, `mode=live`, `qwen2.5:3b`, digest `357c53fb659c5076de1d65ccb0b397446227b71a42be9d1603d46168015c9e4b`. В каждом заказе клиент передал исходный бриф кнопкой «Передать бриф», что создало v1. Таблица показывает состояние после прихода подсказки, непосредственно перед решением, и сохранённое состояние после обновления **обеих** вкладок. Каждое значение независимо считано у клиента и у студии. В строках с пустым предложением кнопки применения нет.

| Точный ввод | Ответы по устройствам и операции | Поле, предложенное в Chrome | Клиент и студия до решения | Обе роли после обновления | run_id и JSONL |
| --- | --- | --- | --- | --- | --- |
| Нужна страница фотовыставки. На первом экране разместите фотографию старого телефона и часы работы галереи. | `page content` | Нет | v1 · Не указано | v1 · Не указано | [`f3f64b99-3d5f-4484-acee-7c355b694992`](evidence/worker-005/f3f64b99-3d5f-4484-acee-7c355b694992.jsonl) |
| Нужна страница ремонтной мастерской. В каталоге покажите фото ноутбука и укажите стоимость замены батареи. | `page content` | Нет | v1 · Не указано | v1 · Не указано | [`e90f3742-2a03-48cd-b379-5dc95e4d97bf`](evidence/worker-005/e90f3742-2a03-48cd-b379-5dc95e4d97bf.jsonl) |
| На макете для ноутбука покажите фотографию телефона | `page content`, `requested layout` | Компьютер | v1 · Не указано | v2 · Компьютер | [`97d496c7-d9ca-4939-8961-730a698c2bc9`](evidence/worker-005/97d496c7-d9ca-4939-8961-730a698c2bc9.jsonl) |
| Добавьте ещё макет для смартфона. | `requested layout`, `add alongside the current layout` | Телефон и компьютер | v2 · Компьютер | v3 · Телефон и компьютер | [`97d496c7-d9ca-4939-8961-730a698c2bc9`](evidence/worker-005/97d496c7-d9ca-4939-8961-730a698c2bc9.jsonl) |
| Версию для смартфона отменяем. Оставьте только макет для ноутбука. | `excluded layout`, `requested layout` | Компьютер | v3 · Телефон и компьютер | v4 · Компьютер | [`97d496c7-d9ca-4939-8961-730a698c2bc9`](evidence/worker-005/97d496c7-d9ca-4939-8961-730a698c2bc9.jsonl) |
| На макете для ноутбука покажите фотографию телефона. | `page content`, `requested layout` | Компьютер | v1 · Не указано | v2 · Компьютер | [`1c1e58e6-1a91-46ad-b502-b32e714d6977`](evidence/worker-005/1c1e58e6-1a91-46ad-b502-b32e714d6977.jsonl) |
| В каталоге покажите фото ноутбука и укажите стоимость замены батареи | `page content` | Нет | v1 · Не указано | v1 · Не указано | [`cbea1211-8d64-4975-8406-4f0b97742adb`](evidence/worker-005/cbea1211-8d64-4975-8406-4f0b97742adb.jsonl) |
| В версии для смартфона разместите снимок раскрытого ноутбука. | `requested layout`, `requested layout` | Телефон | v1 · Не указано | v2 · Телефон | [`5dc73164-68fc-4d46-a273-85f5f4e52c16`](evidence/worker-005/5dc73164-68fc-4d46-a273-85f5f4e52c16.jsonl) |
| На обложке будет нарисован ноутбук. | `requested layout` | Нет | v1 · Не указано | v1 · Не указано | [`2cfc68fe-df91-49a1-9bb2-2ae13abee92d`](evidence/worker-005/2cfc68fe-df91-49a1-9bb2-2ae13abee92d.jsonl) |

На двух запросах о фотографии ожидалась пустая правка либо вопрос о формате. В обоих случаях карточка показала «Новых полей для брифа нет.» и «Для каких экранов нужны макеты — телефона, компьютера или обоих?». На смешанной реплике ожидался один компьютерный макет. Модель отдельно классифицировала телефон и ноутбук, карточка предложила «Форматы → Компьютер». В обоих этапах изменения существующего выбора полученные поля совпали с ожиданием. В файле наблюдений `replies[].content` содержит исходную строку для каждого отдельного вызова, включая ответы о теме, работах и анимации. Поле `card` содержит полный текст на экране. [Ответы и карточки](evidence/worker-005/device-roles.json).

- **Фотография телефона** · [Анна](http://127.0.0.1:4173/?run=f3f64b99-3d5f-4484-acee-7c355b694992&role=client) · [Студия](http://127.0.0.1:4173/?run=f3f64b99-3d5f-4484-acee-7c355b694992&role=studio)
- **Фотография ноутбука** · [Анна](http://127.0.0.1:4173/?run=e90f3742-2a03-48cd-b379-5dc95e4d97bf&role=client) · [Студия](http://127.0.0.1:4173/?run=e90f3742-2a03-48cd-b379-5dc95e4d97bf&role=studio)
- **Смешанная реплика и изменение форматов** · [Анна](http://127.0.0.1:4173/?run=97d496c7-d9ca-4939-8961-730a698c2bc9&role=client) · [Студия](http://127.0.0.1:4173/?run=97d496c7-d9ca-4939-8961-730a698c2bc9&role=studio)

Проверка повторена на отдельной SQLite в семи новых комнатах. Для всех девяти реплик совпали предложенные поля, вопрос и состояние обеих ролей. Снимки сделаны в повторном прогоне до решения клиента. [Фото как содержимое](evidence/worker-005/repeat/photo-content.png) · [Компьютерный макет с фотографией телефона](evidence/worker-005/repeat/mixed-layout.png) · [Повторные run_id](evidence/worker-005/repeat/runs.json).

В двух дополнительных формулировках сработала серверная проверка роли. Для «В версии для смартфона разместите снимок раскрытого ноутбука.» Ollama ответила `requested layout` для обоих устройств. Цитата связывает ноутбук со снимком, поэтому в карточку попал только телефон. Для «На обложке будет нарисован ноутбук.» модель ответила `requested layout`, но не указана связь с макетом. Помощник задал вопрос про экраны, обе роли сохранили v1. В таблице приведены и исходные классификации, и переданные клиенту поля.

## Регрессия

Проверка типов, сборка, семь доменных тестов и десять именованных сценариев Chrome прошли. Точные сообщения каждого прогона связаны с JSONL через идентификатор. [Сообщения и конечные версии](evidence/worker-005/suite-inputs.json) · [Реестр прогонов](evidence/worker-005/runs.json) · [Подробности A1–A3](evidence/worker-005/review-observations.json).

| Сценарий | Проверенный результат | run_id |
| --- | --- | --- |
| S1 | После передачи брифа и уточнения об экранах Анна приняла предложение v1 за €275. После обновления обе вкладки показали те же условия. | [`fb777812-971b-4988-8cdf-833477d954f5`](evidence/worker-005/fb777812-971b-4988-8cdf-833477d954f5.jsonl) |
| S2 | Фраза о двух аудиториях дала два формата. Отказ от десктопной версии дал только телефон. Во втором заказе подсказка осталась без подтверждения, бриф v1. | [`34d251e7-20b9-4b2d-8d30-8ba36dbb5447`](evidence/worker-005/34d251e7-20b9-4b2d-8d30-8ba36dbb5447.jsonl) · [`56899209-7637-476b-836a-110ad89e0cba`](evidence/worker-005/56899209-7637-476b-836a-110ad89e0cba.jsonl) |
| S3 | Студия и исходящий запрос к Ollama содержали только разрешённую часть клиентских предпочтений. | [`5eb9ba6e-f7c6-43eb-874a-1d2e7cc09624`](evidence/worker-005/5eb9ba6e-f7c6-43eb-874a-1d2e7cc09624.jsonl) |
| S4 | Прокси вернул HTTP 503. Реплика и v1 сохранились. Отдельная репетиция помечена fixture. Повтор исходного ввода через Ollama предложил компьютер. | [`b8346eb2-3721-4ec6-94de-c57dd80e8885`](evidence/worker-005/b8346eb2-3721-4ec6-94de-c57dd80e8885.jsonl) |
| S5 | Просроченная правка и устаревшая версия предложения вызвали конфликт. Повторное принятие v2 за €225 создало одну запись. В новой комнате исходное состояние. | [`6bd1fc64-2392-409f-957e-c1afa2cb0bcb`](evidence/worker-005/6bd1fc64-2392-409f-957e-c1afa2cb0bcb.jsonl) · [`0579bde9-ae73-4b1f-93bb-be9b12181e6d`](evidence/worker-005/0579bde9-ae73-4b1f-93bb-be9b12181e6d.jsonl) |
| S6 | Презентационный и рабочий экраны показали бриф v3 и предложение за €260. Проверено переключение при ширине 390 px. | [`85d8de05-3505-4dde-a947-b6132287b2b5`](evidence/worker-005/85d8de05-3505-4dde-a947-b6132287b2b5.jsonl) |
| A1 | Первый экран, расположение блоков и контактный номер сохранили открытый формат. Запрос макета для смартфона и добавление компьютера дали телефон, затем оба формата. | [`887a0a90-e55d-44ff-acb4-2c6d38de33fe`](evidence/worker-005/887a0a90-e55d-44ff-acb4-2c6d38de33fe.jsonl) · [`dee018a2-2885-441c-9e31-7bc3469cb175`](evidence/worker-005/dee018a2-2885-441c-9e31-7bc3469cb175.jsonl) · [`7865cb26-505e-4640-a27e-46d648a39c8c`](evidence/worker-005/7865cb26-505e-4640-a27e-46d648a39c8c.jsonl) · [`1f09fecd-e346-4d4b-a362-f8bb815a9666`](evidence/worker-005/1f09fecd-e346-4d4b-a362-f8bb815a9666.jsonl) |
| A2 | После обновления двух вкладок принятые предложения сохранили требования курса керамики и актуальные условия выставки. | [`aa49a309-2e50-4f86-bb9b-b57c14a3e246`](evidence/worker-005/aa49a309-2e50-4f86-bb9b-b57c14a3e246.jsonl) · [`21d4fc4d-ca76-4b1a-931e-8eff753edc76`](evidence/worker-005/21d4fc4d-ca76-4b1a-931e-8eff753edc76.jsonl) |
| A3 | Анна увидела два источника у прежних исполнителей. Студия получила выбранное пожелание о светлом фоне. | [`24aaff31-d944-4dc2-8455-e193bdf14100`](evidence/worker-005/24aaff31-d944-4dc2-8455-e193bdf14100.jsonl) |

## Воспроизведение и ограничения

Из корня проекта при запущенной локальной Ollama выполните следующие команды. Веса `qwen2.5:3b` уже установлены на проверенной машине.

```sh
npm ci
ollama pull qwen2.5:3b
npm run build
npm start
```

[Открыть новый заказ](http://127.0.0.1:4173/). Для существующего заказа сохраняйте параметр `run` и выбирайте `role=client` или `role=studio`. Проверки можно выполнить из другого терминала.

```sh
npm run check
npm test
npm run test:ui
npm run test:ui -- A1-photo
```

Команда чтения следа одинакова для всех строк. Подставьте любой приведённый UUID. Ниже указан UUID смешанной реплики основного прогона.

```sh
npm run --silent trace -- 97d496c7-d9ca-4939-8961-730a698c2bc9
```

На этой машине ссылки открывают сохранённые комнаты из `data/deal.sqlite`. На чистой установке их следы читаются из включённых в патч архивов. Новый браузерный запуск создаёт свои комнаты. Снимок SQLite относится к локальным данным и хранится отдельно от патча.

В промежуточных версиях при проверке через Chrome обнаружились два расхождения. Первая версия уточнённого вопроса дала `unspecified` и для ноутбука в смешанной реплике. Во второй версии при разборе двух соседних предложений модель поменяла местами отменённый и оставленный форматы. В обоих случаях тест остановился до применения. Выделение упоминания и разбор относящихся к устройству предложений исправили эти случаи. [Промежуточные ответы и сохранённые версии](evidence/worker-005/diagnostics/before-fix.json) · [Смешанная реплика до исправления](evidence/worker-005/diagnostics/76be7335-cdcd-462a-a9ed-9ccbd941ef5d.jsonl) · [Отмена до исправления](evidence/worker-005/diagnostics/0d64e775-6ea1-4f57-8e8c-30b52623786f.jsonl).

Форматы MVP охватывают телефон и компьютер. Для косвенных отсылок, редких названий или формулировок без распознаваемой связи с макетом возможен уточняющий вопрос. Дословный результат модели доступен для каждого проверенного ввода, в том числе когда серверная проверка потребовала уточнения. Результаты относятся к указанным весам. Учебная ветка отдельно проверена только в S4.

Патч 005 накопительный. Для проверки использованы только первоначальные `AGENTS.md` и `project.md` (Git tree `fead2a68ac95d61ec7e4f19a5c8fd4f4b4a27e44`). Проверены `git apply --index --check`, применение, совпадение состава файлов, их байтов и исполняемых битов, а также совпадение итоговых Git tree. Из чистой копии проверены сборка, доменные тесты и чтение архивных следов. В дифф входят MVP, обе архитектурные приёмки, ранее принятые изменения и текущие материалы.

---

# Архив · Передача 003 архитектору

2 декабря 2026 года. Три замечания архитектурной приёмки 001 закрыты на базе поставки 002. Два новых заказа приняты, состояние сверено в Chrome после обновления клиентской и студийной вкладок. [Курс керамики](http://127.0.0.1:4173/?run=10ba9eaa-216b-41a6-be9e-42939e92f5c2&role=client) · [Выставка линогравюры](http://127.0.0.1:4173/?run=f49dad8b-dc52-488c-989b-4d9d81011814&role=client).

**Среда.** Локальный Ollama, `qwen2.5:3b`, digest `357c53fb659c`. Все проверки смысла A1–A3 использовали `mode=live`. Наблюдения содержат точные сообщения, `message_id`, `request_id`, модель, цитаты, предложенные значения, уточняющий вопрос, версии обеих ролей и снимки до и после применения. В общем журнале по-прежнему хранятся ID разрешённых источников и имена полей. [Наблюдения A1–A3](evidence/worker-003/review-observations.json) · [Реестр прогонов](evidence/worker-003/runs.json).

## A1 · Выбор устройства

В 002 два вопроса о телефоне и компьютере задавались для любой реплики. Модель могла связать слово «экран» с устройством, а проверка принимала всю исходную реплику как цитату. Теперь `server/model.ts` проверяет, упоминается ли поддерживаемый класс устройств в текущем сообщении. Затем живая модель определяет смысл упоминания. Для нового устройства при уже выбранном формате она различает дополнение и замену. Сервер сверяет добавляемые устройства с цитатой и ранее подтверждёнными полями. Предыдущий выбор остаётся в SQLite до действия человека.

Ожидание — оставить формат открытым для описаний структуры и контактной информации, предложить телефон по явному запросу и сохранить его при добавлении компьютера. Фактические вводы и значения приведены ниже. Первые сообщения каждого заказа отправлены из v0. Передача исходного запроса создаёт v1. Регрессии проверяют `tests/review.ts` и `tests/domain.test.ts`.

| Ввод | Предложенные поля | Сохранено до подтверждения | После решения | След |
| --- | --- | --- | --- | --- |
| Нужен промолендинг курса керамики. На первом экране обязательно покажите расписание занятий и форму записи | Нет | v1, поля пусты | Применения не было | [`f459de1e-7118-4d93-a17b-4560d89fe86b`](evidence/worker-003/f459de1e-7118-4d93-a17b-4560d89fe86b.jsonl) |
| Сделайте макет только для смартфона | formats → Телефон | v1, поля пусты | v2, formats=Телефон у обеих ролей | [`f459de1e-7118-4d93-a17b-4560d89fe86b`](evidence/worker-003/f459de1e-7118-4d93-a17b-4560d89fe86b.jsonl) |
| Добавьте ещё макет для компьютера | formats → Телефон и компьютер | v2, formats=Телефон | v3, formats=Телефон и компьютер у обеих ролей | [`f459de1e-7118-4d93-a17b-4560d89fe86b`](evidence/worker-003/f459de1e-7118-4d93-a17b-4560d89fe86b.jsonl) |
| В верхней части страницы разместите программу и кнопку регистрации | Нет | v1, поля пусты | Применения не было | [`c597298b-05a0-453c-8765-46865d03a88f`](evidence/worker-003/c597298b-05a0-453c-8765-46865d03a88f.jsonl) |
| Сразу под обложкой поставьте календарь мастер-классов, а ниже оставьте место для отзывов. | Нет | v1, поля пусты | Применения не было | [`10e28232-a06b-4408-840b-dbc34457eee9`](evidence/worker-003/10e28232-a06b-4408-840b-dbc34457eee9.jsonl) |
| В шапке укажите номер телефона мастерской и часы приёма звонков. | Нет | v1, поля пусты | Применения не было | [`c8b7ccf3-4887-4258-9193-f49cd87a0372`](evidence/worker-003/c8b7ccf3-4887-4258-9193-f49cd87a0372.jsonl) |

Проверка с повтором исходного запроса проведена также в первом заказе A2. [Снимок разбора первого экрана](evidence/worker-003/first-screen.png).


```sh
npm run --silent trace -- f459de1e-7118-4d93-a17b-4560d89fe86b
npm run --silent trace -- c597298b-05a0-453c-8765-46865d03a88f
npm run --silent trace -- 10e28232-a06b-4408-840b-dbc34457eee9
npm run --silent trace -- c8b7ccf3-4887-4258-9193-f49cd87a0372
```

## A2 · Требования в принятой версии

В 002 `defaultTerms` начинал состав работ строкой «Промолендинг курса» и использовал только структурированные поля. В `src/offers.tsx` редактор теперь показывает фактический запрос и позволяет включать его фразы в редактируемый объём по одной. После более позднего подтверждённого изменения автоматический текст берётся из актуального брифа. Исходная формулировка остаётся рядом для выборочного переноса. При замене ранее подтверждённого исходного значения редактор показывает прежнее и новое. Студия сохраняет контроль над окончательным текстом. Используются общие данные и снимок разрешённых пожеланий. Вёрстка редактора находится в `src/style.css`, сквозная и доменная проверки — в `tests/review.ts` и `tests/domain.test.ts`.

Ожидание для курса керамики — сохранить расписание и форму записи. Для выставки требовалось сохранить карту и часы открытия, заменить компьютер телефоном. В обоих заказах предпочтение «Без анимации» осталось в личном профиле. Проверка сравнивала текст именно принятой карточки клиента и студии после перезагрузки с отправленной редакцией.

| Ввод | Предложенные поля | Сохранено до подтверждения | После решения | След |
| --- | --- | --- | --- | --- |
| Нужен промолендинг курса керамики. На первом экране обязательно покажите расписание занятий и форму записи | Нет | v1, поля пусты | Применения не было | [`10ba9eaa-216b-41a6-be9e-42939e92f5c2`](evidence/worker-003/10ba9eaa-216b-41a6-be9e-42939e92f5c2.jsonl) |
| Только дизайн. Сделайте макет для смартфона. | work → Только дизайн, formats → Телефон | v1, поля пусты | v2, work=Только дизайн, formats=Телефон у обеих ролей | [`10ba9eaa-216b-41a6-be9e-42939e92f5c2`](evidence/worker-003/10ba9eaa-216b-41a6-be9e-42939e92f5c2.jsonl) |
| Готовим страницу выставки линогравюры. Покажите карту залов и часы открытия. Нужен макет только для компьютера. | formats → Компьютер | v1, поля пусты | v2, formats=Компьютер у обеих ролей | [`f49dad8b-dc52-488c-989b-4d9d81011814`](evidence/worker-003/f49dad8b-dc52-488c-989b-4d9d81011814.jsonl) |
| Передумали. Оставьте только версию для смартфона. | formats → Телефон | v2, formats=Компьютер | v3, formats=Телефон у обеих ролей | [`f49dad8b-dc52-488c-989b-4d9d81011814`](evidence/worker-003/f49dad8b-dc52-488c-989b-4d9d81011814.jsonl) |

### Курс керамики

**Поле «Состав работ» при открытии редактора**

```text
Только дизайн. Макеты: телефон.
```

**Черновик после переноса двух актуальных фраз**

```text
Только дизайн. Макеты: телефон.
Нужен промолендинг курса керамики.
На первом экране обязательно покажите расписание занятий и форму записи
```

**Отправленный и принятый текст**

```text
Только дизайн. Макеты: телефон.
Нужен промолендинг курса керамики.
На первом экране обязательно покажите расписание занятий и форму записи
Передача макета в Figma.
```

Принята версия 1 по брифу v2, цена €265.50, сдача 11 декабря 2026 года. [Открыть принятую карточку](http://127.0.0.1:4173/?run=10ba9eaa-216b-41a6-be9e-42939e92f5c2&role=client) · [`10ba9eaa-216b-41a6-be9e-42939e92f5c2`](evidence/worker-003/10ba9eaa-216b-41a6-be9e-42939e92f5c2.jsonl).

### Выставка линогравюры

**Поле «Состав работ» при открытии редактора**

```text
Макеты: телефон.
```

**Черновик после переноса двух актуальных фраз**

```text
Макеты: телефон.
Готовим страницу выставки линогравюры.
Покажите карту залов и часы открытия.
```

**Отправленный и принятый текст**

```text
Макеты: телефон.
Готовим страницу выставки линогравюры.
Покажите карту залов и часы открытия.
Передача макета куратору выставки.
```

Принята версия 1 по брифу v3, цена €310.00, сдача 11 декабря 2026 года. [Открыть принятую карточку](http://127.0.0.1:4173/?run=f49dad8b-dc52-488c-989b-4d9d81011814&role=client) · [`f49dad8b-dc52-488c-989b-4d9d81011814`](evidence/worker-003/f49dad8b-dc52-488c-989b-4d9d81011814.jsonl).

[Снимок принятого предложения с требованиями](evidence/worker-003/ceramics-accepted.png).


```sh
npm run --silent trace -- 10ba9eaa-216b-41a6-be9e-42939e92f5c2
npm run --silent trace -- f49dad8b-dc52-488c-989b-4d9d81011814
```

## A3 · Первый заказ у студии «Форма»

В `server/data.ts` второй пример прошлого заказа был приписан текущей студии. Исполнитель «Атласа звука» для новых демосессий изменён на «Мастерская Линия». Владелец первого примера — «Бюро Пиксель». Ранее сохранённые снимки истории принадлежат своим сессиям.

В новой сессии открыты оба «Источника» в профиле Анны. Отправлен запрос «Готовим страницу открытой мастерской.» и только пожелание «Обычно выбираю светлый фон» (`light`). Ожидание и результат совпали. В интерфейсе и JSON студии было одно разрешённое пожелание. Оба названия прошлых исполнителей, названия исходных проектов, оба отзыва и «Без анимации» отсутствовали также во всех исходящих запросах к Ollama. После передачи оба отзыва по-прежнему раскрывались клиенту. Живой анализ не предложил изменений полей, бриф сохранил v1. Проверка находится в `tests/review.ts`. [Роль студии](http://127.0.0.1:4173/?run=83461982-80ee-4dc3-a3f9-402634814c9e&role=studio) · [`83461982-80ee-4dc3-a3f9-402634814c9e`](evidence/worker-003/83461982-80ee-4dc3-a3f9-402634814c9e.jsonl).


```sh
npm run --silent trace -- 83461982-80ee-4dc3-a3f9-402634814c9e
```

## Повторная проверка S1–S6

| Проверка | Наблюдаемый итог | Прогоны и журнал |
| --- | --- | --- |
| S1 | Оценка €200–300, редакция €275, принято v1, одинаковые условия после перезагрузки. | [`88042b49-9c1c-4015-8ed2-695d07c72367`](evidence/worker-003/88042b49-9c1c-4015-8ed2-695d07c72367.jsonl) |
| S2 | Два экрана подтверждены в одном заказе. Только смартфон предложен в другом, там бриф остался v1. | [`e582507c-0e25-44fc-82fe-5164fe7363a3`](evidence/worker-003/e582507c-0e25-44fc-82fe-5164fe7363a3.jsonl) · [`d632995b-f8eb-4925-8e85-201f0a860656`](evidence/worker-003/d632995b-f8eb-4925-8e85-201f0a860656.jsonl) |
| S3 | Отбор разрешения проверен на экране, в JSON и в фактических запросах к модели. | [`a7e2f23b-a039-4147-9dc4-4517894c13c3`](evidence/worker-003/a7e2f23b-a039-4147-9dc4-4517894c13c3.jsonl) |
| S4 | HTTP 503 сохранил сообщение и v1. Отдельная репетиция помечена fixture. Повтор исходной реплики прошёл в live и предложил компьютер. | [`27f86d87-c126-4f60-97af-26b1ace00591`](evidence/worker-003/27f86d87-c126-4f60-97af-26b1ace00591.jsonl) |
| S5 | Конфликты устаревшей правки и отправленной версии. Два принятия v2 дали одну запись за €225. Новый заказ пуст. | [`d86f2155-a548-4bce-866a-ada036afe7b5`](evidence/worker-003/d86f2155-a548-4bce-866a-ada036afe7b5.jsonl) · [`e7b22103-735f-4dcb-aade-4c948ef37360`](evidence/worker-003/e7b22103-735f-4dcb-aade-4c948ef37360.jsonl) |
| S6 | Обе роли в режиме показа и рабочая вкладка увидели v3 и предложение €260. Проверено переключение при ширине 390 px. | [`228d64fe-c0ad-4433-ab58-5b36623d442a`](evidence/worker-003/228d64fe-c0ad-4433-ab58-5b36623d442a.jsonl) |

## Воспроизведение и поставка

```sh
npm run check
npm run build
npm test
npm run test:ui
# Только повторная архитектурная проверка
npm run test:ui -- A1 A2 A3
```

Проверка типов, сборка, шесть доменных тестов и девять браузерных сценариев прошли. `tests/browser.ts` служит общим стендом для прежних и новых проверок, точкой запуска остаётся `tests/scenarios.ts`. `scripts/trace.ts` читает SQLite и находит сохранённые JSONL в архиве передач. Запуск приложения и параметры указаны в [README.md](README.md).

Патч `patches/003-deal-review-fixes.patch` накопительный. Чистая база восстановлена обратным применением 002 к отдельной копии. Хеши первоначальных файлов совпали с исходными blob в 002. Патч 003 проверен через `git apply --check --index`, применён и сверен по списку файлов, содержимому, исполняемым битам и Git tree. В него вошли приёмка архитектора в `project.md`, её материалы, ранее принятый MVP и эта передача. Каталог патчей и игнорируемые локальные данные исключены из диффа.

Проверка относится к указанным русским репликам и установленным весам. Неявные отсылки к устройству без распознаваемого названия могут оставить поле открытым. Редактор переносит свободный текст по предложениям. Если устаревшая и актуальная детали оказались внутри одной фразы, менеджер может отредактировать её перед отправкой. Публикация и измерение экономии времени на реальных заказах остаются отдельными этапами.

---

# Архив · Передача 001

2 декабря 2026 года. Локальный заказ принят на сумму **€275**, срок сдачи — **11 декабря 2026 года**. Принята версия предложения **1**, подготовленная по брифу **v3**. [Открыть принятую версию](http://127.0.0.1:4173/?run=2c348009-63bd-475b-8389-8841d184b3b2&role=client).

## Запуск и состав

Из корня репозитория выполните `npm ci`, `ollama pull qwen2.5:3b`, `npm run build`, `npm start`. Ollama должна быть запущена. На проверенной машине использован локальный Ollama 0.33.3, модель `qwen2.5:3b`, ID весов `357c53fb659c`, размер 1,9 ГБ. Доступ к облачному сервису для этого прогона не требуется.

Корневой адрес создаёт демосессию. Переключатель «Клиент / Студия» открывает соответствующую серверную проекцию того же заказа. «Режим показа» выводит обе роли рядом, «Новый прогон» выдаёт новую ссылку. [Начать заказ](http://127.0.0.1:4173).

В рабочей папке добавлены React-интерфейс в `src/`, общий контракт в `shared/`, сервер и схема SQLite в `server/`, команда чтения событий в `scripts/`, доменные и браузерные проверки в `tests/`. Версию зависимостей фиксирует `package-lock.json`. Таблицы заказа, версий, частных областей, разрешений и событий описаны в руководстве. Код передан в рабочей папке без коммита. [Команды, файлы и схема хранения](README.md).

Решение по живому ИИ — один анализ реплики выполняет несколько ограниченных запросов к локальной модели. Модель отдельно оценивает тему, услуги, анимацию и запрос на каждый тип экрана. При необходимости выбирает тему уточняющего вопроса. Каждый ответ содержит ID исходного сообщения и проходит проверку. Сервер объединяет значения в одну ожидающую правку с дословной репликой. Форма уточнения выбирается из короткого русского словаря. Такая реализация увеличивает время анализа, позволяет маленькой модели различать включённый и исключённый формат и сохраняет одно решение пользователя для применения правки. Исходные профили остаются за серверной границей. [Адаптер модели](server/model.ts) · [Structured outputs в Ollama](https://docs.ollama.com/capabilities/structured-outputs).

## S1 · Сквозной заказ

Анна передала запрос «Нужен промолендинг к запуску курса. На этот раз хочу тёмную тему» и разрешила только предпочтение светлого фона. После подтверждения исключения бриф стал v2, обычное предпочтение сохранилось. Менеджер отправил вопрос про вёрстку и экраны. На ответ «Только дизайн. Макеты для телефона и компьютера» модель предложила два поля. После подтверждения обе роли увидели v3. Основание оценки — выполненные аналогичные работы за 4 и 6 часов при €50/ч. Менеджер изменил €250 на €275 и указал 11.12.2026.

После принятия и обновления обе вкладки показали один состав работ, цену 27 500 евроцентов, дату и принятую версию 1. В отправленных условиях есть тёмная тема, дизайн, телефон и компьютер. [След S1](evidence/2c348009-63bd-475b-8389-8841d184b3b2.jsonl) · [Принятые условия](evidence/accepted.png).

```sh
npm run --silent trace -- 2c348009-63bd-475b-8389-8841d184b3b2
```

## S2 · Живой ИИ

В двух новых заказах передан нейтральный запрос «Готовим страницу нового курса». Затем в обычное поле обсуждения введены новые фразы. Оба анализа прошли через Ollama `qwen2.5:3b`. В каждом проверены ID реплики и дословное основание.

| Введённая реплика | Предложенная правка | Сохранённое состояние |
| --- | --- | --- |
| «У курса две аудитории: одни откроют страницу на телефоне, другие на компьютере. Подготовьте оба варианта.» | Только поле «Форматы» → «Телефон и компьютер» | До подтверждения поле пустое. После подтверждения обе роли показывают v2. |
| «Десктопную версию убираем. Оставьте один макет под экран смартфона.» | Только поле «Форматы» → «Телефон» | Правку оставили на рассмотрении. После обновления бриф v1 и поле пустое. |

[След двух форматов](evidence/76973c7a-4c98-49d4-b9ca-9288e0c46e9e.jsonl) · [След одного формата](evidence/ec7bef4e-3133-4801-870e-01351f161538.jsonl) · [Экран до подтверждения](evidence/pending.png).

```sh
npm run --silent trace -- 76973c7a-4c98-49d4-b9ca-9288e0c46e9e
npm run --silent trace -- ec7bef4e-3133-4801-870e-01351f161538
```

## S3 · Граница доступа

Открыли источник предпочтения в профиле Анны, отключили «Обычно выбираю светлый фон» и отправили «Готовим страницу весеннего практикума». В снимке разрешений и журнале остался только ID `still`. Проверили полный JSON студии и тела **всех** HTTP-запросов к модели для этой реплики. Скрытая формулировка, прежние проекты и цитаты клиента отсутствовали. В клиентской проекции отсутствовали частные примеры и оценка студии. Без подтверждённых признаков для аналогов менеджер задал цену вручную. Отправленная версия 1 содержит «Без анимации» и €190. [След S3](evidence/ea720ca9-3741-4b3f-ae1a-833604cd427c.jsonl).

```sh
npm run --silent trace -- ea720ca9-3741-4b3f-ae1a-833604cd427c
```

## S4 · Ошибка модели

В отдельной сессии проверочный прокси вернул HTTP 503 для сообщения «Сделайте макет только для компьютера». В интерфейсе появилось «Модель недоступна». Сообщение сохранилось, бриф остался v1. Кнопка учебного примера создала отдельную реплику и карточку с видимой меткой. В журнале у неё режим `fixture`.

После восстановления прокси нажали «Повторить запрос» у первоначальной реплики. Для того же `message_id` появился новый `request_id`. Живой ответ предложил «Форматы → Компьютер», сохранённый бриф оставался v1. Для воспроизведения запустите `npm run test:ui -- S4` при работающей Ollama. [След ошибки и восстановления](evidence/21467425-32d0-4c31-b8fe-2909277be793.jsonl).

```sh
npm run --silent trace -- 21467425-32d0-4c31-b8fe-2909277be793
```

## S5 · Повтор и изоляция

В одной вкладке оставили предложение тёмной темы по v1. В другой подтвердили светлую тему и получили v2. Команда из первой вкладки получила конфликт, свежая тема сохранилась. Студия отправила предложение v1 за €210 и заменила его версией v2 за €225. Попытка принять v1 также получила конфликт. Две вкладки отправили принятие v2. Проверка SQLite нашла одну строку принятия. В журнале есть одно `proposal.accepted` и одно `proposal.accept_repeated`.

Кнопка «Новый прогон» открыла другой заказ с пустым брифом v0, без сообщений, предложения и принятия. Исходный заказ по-прежнему принят. [Заказ с повторами](evidence/30c1c05c-1e39-420e-a00a-5a434108f088.jsonl) · [Чистая сессия](evidence/0c791746-8f76-4890-a714-8970a7e0f4f4.jsonl).

```sh
npm run --silent trace -- 30c1c05c-1e39-420e-a00a-5a434108f088
npm run --silent trace -- 0c791746-8f76-4890-a714-8970a7e0f4f4
```

## S6 · Режим выступления

На экране 1720 × 1040 передали бриф в режиме двух ролей и развернули сторону Анны. После сообщения «Только дизайн. Нужны макеты для телефона и компьютера» рядом с предложенными полями был виден прежний бриф v2. После подтверждения студия в отдельной рабочей вкладке получила v3 без обновления вручную. Студия отправила предложение v1 за €260 со сдачей 11.12.2026. Содержимое совпало в обоих режимах. На ширине 390 px проверены переключение роли, доступность принятия и отсутствие горизонтальной прокрутки. [След S6](evidence/e56dcf6f-93ab-42af-b0b0-d85ca4be64a2.jsonl) · [Развёрнутая комната](evidence/presentation.png) · [Экран телефона](evidence/mobile.png).

```sh
npm run --silent trace -- e56dcf6f-93ab-42af-b0b0-d85ca4be64a2
```

## Разобранные расхождения

- При первом разборе ответа про дизайн и два экрана модель повторила вопрос менеджера. В журнале было `assistant.completed` с пустым `fields`, в SQLite остался бриф v2. После перехода к отдельным вопросам модель извлекла и работы, и форматы в S1. Близкий вариант «Нужен макет и для ноутбука, и для мобильного» также предложил оба экрана. [Первоначальный след](evidence/39f589d5-1291-4b39-926e-2028b6156e6c.jsonl).
- В раннем S6 модель выделила только «Только дизайн» и пропустила экраны. На экране было одно поле, в событии анализа — `work`, в v3 отсутствовал `formats`. Раздельный выбор включения телефона и компьютера обработал тот же ввод в итоговом S6 и исключение десктопа в S2. [След до исправления](evidence/c9ac5d69-ff26-4b2b-bd0f-a0d4614a59eb.jsonl).
- У применённой правки заголовок, цитата и отметка версии ошибочно выстраивались в одну строку. Причиной был общий CSS-селектор статуса карточки и подписи. Исправлен стиль подписи, в S6 измеряется расположение заголовка под автором. На широком рабочем экране высота обсуждения также ограничена доступным местом, чтобы действие подтверждения оставалось видно. [До исправления](evidence/presentation-before.png) · [После исправления](evidence/presentation.png).

## Проверено и остаётся открытым

Установка по lock-файлу, проверка типов, сборка и четыре доменные проверки прошли. Сценарии S1–S6 прошли в Google Chrome через Playwright с реальной локальной моделью. Результаты представлены для конкретных формулировок и версии весов. Пользователь сохраняет решение о смысле и применении каждой правки. Испытания на реальных заказах, оценка экономии времени и проверка физического проектора остаются открытыми. Демосессии работают на одном доверенном компьютере. Публичный многопользовательский запуск потребует выбранной площадки, постоянного хранилища и отдельной модели доступа.
