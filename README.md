# 秘密任务 · Secret Mission · Geheimauftrag

[中文](#中文) · [English](#english) · [Deutsch](#deutsch)

---

## 中文

### 这是什么
一款线下聚会用的潜伏游戏。每人扫码进房间，抽 4 张任务卡、偷偷选 1 张，在聚会中不被发现地完成它。最后大家互相猜任务、由当事人作证、翻牌算分。网站是纯静态网页，实时同步用 Firebase Realtime Database。

### 一局流程
1. **开房**：任一玩家点「开个新房间」，成为房主。房主选模式和时长，至少 2 人即可开局。
2. **入座**：扫码或输入 4 位房间号，填昵称、选头像；普通模式选性别（只影响「异性」卡），交流模式选母语。
3. **抽卡**：每人 4 张卡直接显示，不限时，点一下选中，再点两次锁定。每人至少有 1 张 ★ 和 1 张 ★★★。
4. **潜伏**：长按大卡片偷看自己的任务。完成后点「我完成了」，选一位作证人。
5. **结算**：时间到、所有人都点「我想结算了」、或房主强制结算，进入竞猜。
6. **竞猜**：对每位其他玩家，从 TA 抽到的 4 张卡里猜 1 张。
7. **作证**：被点名的人确认「真的发生过吗」。
8. **揭秘**：房主逐张翻牌，系统自动算分，最后出排行榜，可「再来一局」。

### 两种模式
| 模式 | 说明 |
| --- | --- |
| 普通模式 | 100 张三语任务卡（语言 25、动作 18、挑战 16、社交 15、离谱 17、圣诞 9）。 |
| 中德交流模式 | 中文母语的人抽「说中文」卡：引诱德语母语的人说出指定中文（带拼音和释义）；德语母语的人抽「说德语」卡：引诱中文母语的人说出指定德语。各 50 张，分 ★ 到 ★★★。作证人只能选另一种母语的人。至少需要 1 位中文母语和 1 位德语母语。 |

### 计分
| 事件 | 得分 |
| --- | --- |
| 完成 ★ / ★★ / ★★★ 任务（作证人确认） | +2 / +4 / +6 |
| 你猜中一位玩家的任务 | 你 +1 |
| 一位玩家猜错你的任务（你已完成任务时） | 你 +1 |
| 平分 | 先比任务难度，再比完成时间 |

### 时长
15 / 30 / 45 / 60 / 90 分钟，或「不限时」：可以玩一整晚甚至好几天，关掉网页后输入房间号回来（同一部手机、同一个浏览器）。

### 语言
右上角「中 / EN / DE」随时切换，只影响自己的手机，任务卡也跟着切换。

### 少重复
同一个房间里连续玩多局时，系统优先发这个房间还没出现过的卡，全部出现过之后再发最久没出现的。换一个新房间会重新开始计算。

### 认领座位（掉线重进）
如果有人换了浏览器、用了无痕模式或不小心关掉页面，重新进房后会看到玩家名单，点自己名字旁的「这是我」：
- 普通玩家的座位由**房主**批准；
- 房主自己的座位由**其他任意玩家**批准。

批准后这台设备直接接管原来的身份，任务、完成状态、竞猜和证词都保留。被拒绝则回到名单。开局前的大厅里也可以点「之前已经入座过？认领原来的座位」。

### 文件
| 文件 | 作用 |
| --- | --- |
| `index.html` | 页面入口 |
| `style.css` | 样式 |
| `app.js` | 游戏流程、页面、计分 |
| `tasks.js` | 任务库（普通 100 张 + 交流 50 + 50 张），改任务只改这里 |
| `i18n.js` | 界面文字（中英德） |
| `store.js` | 数据层：Firebase 或本地演示模式 |
| `firebase-config.js` | 你的 Firebase 配置（开头必须是 `export const firebaseConfig`） |
| `database.rules.json` | Firebase 数据库规则 |

### 本地试玩
```bash
cd secret-mission
python -m http.server 8000
```
打开 http://localhost:8000 。`firebase-config.js` 留空时进入本地演示模式，同一个浏览器的每个标签页算一名玩家。

### 配置 Firebase
1. https://console.firebase.google.com 新建项目。
2. 「构建 → Realtime Database → 创建数据库」，位置选 europe-west1。
3. 「规则」标签粘贴 `database.rules.json`，点「发布」。
4. 「项目概览」添加 Web 应用，把 `firebaseConfig` 里的值复制进 `firebase-config.js`，确认有 `databaseURL`，并且第一行是 `export const firebaseConfig = {`。

### 部署到 Netlify
把整个文件夹拖进 https://app.netlify.com/drop 。更新时在项目的 Deploys 页面再拖一次，网址不变。**更新代码时别覆盖你自己的 `firebase-config.js`。**

### 已知限制
- 数据库对所有人开放读写，懂技术的人能偷看别人的任务；朋友之间可以接受。
- 身份保存在浏览器里，换浏览器后需要「认领座位」并等人批准；如果房主和所有其他玩家都不在线，就没人能批准。
- 房主负责推进阶段；房主掉线时，其他人可以点底部「我来当」接管。

### 更新记录
- **v3**：认领座位（房主批准，房主的座位由其他玩家批准）；普通题库扩充到 100 张，交流模式两边各 50 张；同一房间优先发没出现过的卡。
- **v2**：中英德三语切换；最少 2 人；抽卡改为 4 选 1、不限时、直接显示；潜伏页偷看卡片加大；新增中德交流模式（按母语发卡）。
- **v1.1**：不限时模式、「我想结算了」投票、回到上次的房间、配置出错时显示原因。
- **v1**：基础版。

---

## English

### What it is
An undercover party game. Everyone scans a QR code to join, draws 4 task cards and secretly picks 1, then tries to complete it during the party without being noticed. At the end, players guess each other's tasks, the people involved confirm them, and the cards are revealed and scored. The site is a static web page; real-time sync runs on Firebase Realtime Database.

### How a round works
1. **Open a room**: any player taps "Open a new room" and becomes the host. The host picks the mode and duration. 2 players are enough to start.
2. **Join**: scan or enter the 4-digit code, enter a nickname, pick an avatar; in Classic mode pick a gender (only affects the "opposite sex" card), in Exchange mode pick your native language.
3. **Draw**: your 4 cards are shown face up, with no time limit. Tap one, then tap the lock button twice. Every hand has at least one ★ and one ★★★ card.
4. **Undercover**: hold the big card to peek at your task. When done, tap "I did it!" and pick a witness.
5. **Finish**: the round ends when time runs out, when everyone has tapped "I'm ready to finish", or when the host ends it.
6. **Guess**: for each other player, guess which of their 4 cards they picked.
7. **Witness**: the people named confirm whether it really happened.
8. **Reveal**: the host reveals the cards one by one, scores are counted automatically, then the leaderboard appears. The host can start another round.

### Two modes
| Mode | Description |
| --- | --- |
| Classic | 100 trilingual task cards (talk 25, action 18, challenge 16, social 15, absurd 17, Christmas 9). |
| Chinese–German exchange | Chinese native speakers get "Say it in Chinese" cards: get a German native speaker to say a given Chinese phrase (with pinyin and meaning). German native speakers get "Say it in German" cards: get a Chinese native speaker to say a given German phrase. 50 cards each, rated ★ to ★★★. The witness must have the other native language. Needs at least one Chinese and one German native speaker. |

### Scoring
| Event | Points |
| --- | --- |
| Complete a ★ / ★★ / ★★★ task (confirmed by the witness) | +2 / +4 / +6 |
| You guess another player's task correctly | +1 for you |
| A player guesses your task wrong (only if you completed it) | +1 for you |
| Tie | Harder task wins, then earlier completion |

### Duration
15 / 30 / 45 / 60 / 90 minutes, or "No limit": play all evening or even for days. Close the page and come back with the room code (same phone, same browser).

### Language
Switch with "中 / EN / DE" in the top right at any time. It only affects your own phone; task cards switch too.

### Fewer repeats
When you play several rounds in the same room, cards that haven't appeared in that room yet are dealt first; once all have appeared, the least recently seen ones come first. A new room starts fresh.

### Reclaiming a seat (rejoining)
If someone switches browsers, uses private mode or closes the page by accident, they'll see the player list when they come back. They tap "This is me" next to their own name:
- a regular player's seat is approved by the **host**;
- the host's own seat is approved by **any other player**.

Once approved, the device takes over the old identity, with task, completion, guesses and testimony intact. If declined, they're back at the list. In the lobby before the round starts, there's also "Already joined before? Reclaim your seat".

### Files
| File | Purpose |
| --- | --- |
| `index.html` | Entry page |
| `style.css` | Styles |
| `app.js` | Game flow, screens, scoring |
| `tasks.js` | Task library (100 classic + 50 + 50 exchange); edit tasks here only |
| `i18n.js` | UI text (Chinese, English, German) |
| `store.js` | Data layer: Firebase or local demo mode |
| `firebase-config.js` | Your Firebase config (must start with `export const firebaseConfig`) |
| `database.rules.json` | Firebase database rules |

### Try it locally
```bash
cd secret-mission
python -m http.server 8000
```
Open http://localhost:8000. With an empty `firebase-config.js` the site runs in local demo mode, where each tab in the same browser counts as one player.

### Set up Firebase
1. Create a project at https://console.firebase.google.com.
2. "Build → Realtime Database → Create database", location europe-west1.
3. In the "Rules" tab, paste `database.rules.json` and click "Publish".
4. In "Project overview", add a web app and copy the `firebaseConfig` values into `firebase-config.js`. Make sure `databaseURL` is there and the first line is `export const firebaseConfig = {`.

### Deploy to Netlify
Drag the whole folder into https://app.netlify.com/drop. To update, drag it again onto the project's Deploys page; the URL stays the same. **Don't overwrite your own `firebase-config.js` when updating the code.**

### Known limitations
- The database is open for reading and writing; someone technical could peek at others' tasks. Fine among friends.
- Your identity is stored in the browser. After switching browsers you need to reclaim your seat and wait for approval; if the host and all other players are offline, nobody can approve.
- The host moves the game between phases; if the host drops out, anyone can tap "I'll take over" at the bottom.

### Changelog
- **v3**: seat reclaiming (approved by the host; the host's seat by another player); classic library expanded to 100 cards, exchange mode to 50 per side; unseen cards dealt first within a room.
- **v2**: Chinese/English/German switcher; minimum 2 players; drawing is now pick 1 of 4, untimed, face up; bigger peek card while undercover; new Chinese–German exchange mode (cards dealt by native language).
- **v1.1**: no-limit mode, "ready to finish" vote, back to last room, error message when the config is wrong.
- **v1**: first version.

---

## Deutsch

### Worum geht's
Ein Undercover-Partyspiel. Alle scannen einen QR-Code, ziehen 4 Aufgabenkarten und wählen heimlich 1 aus. Diese Aufgabe erledigt man während der Party, ohne aufzufallen. Am Ende tippen alle, welche Aufgaben die anderen hatten, die Beteiligten bestätigen, dann werden die Karten aufgedeckt und Punkte vergeben. Die Seite ist eine statische Webseite; die Echtzeit-Synchronisation läuft über Firebase Realtime Database.

### Ablauf einer Runde
1. **Raum öffnen**: Wer „Neuen Raum öffnen“ tippt, ist Host. Der Host wählt Modus und Dauer. Ab 2 Personen kann es losgehen.
2. **Beitreten**: Code scannen oder eingeben, Spitzname und Avatar wählen; im klassischen Modus das Geschlecht (nur für die Karte „anderes Geschlecht“), im Austauschmodus die Muttersprache.
3. **Ziehen**: Die 4 Karten liegen offen, ohne Zeitlimit. Eine antippen, dann den Sperr-Button zweimal tippen. Jede Hand hat mindestens eine ★- und eine ★★★-Karte.
4. **Undercover**: Die große Karte gedrückt halten, um die eigene Aufgabe anzusehen. Wenn erledigt: „Geschafft!“ tippen und einen Zeugen wählen.
5. **Ende**: Die Runde endet, wenn die Zeit abläuft, wenn alle „Ich will auflösen“ getippt haben oder wenn der Host beendet.
6. **Tippen**: Für jede andere Person tippen, welche ihrer 4 Karten sie gewählt hat.
7. **Bezeugen**: Die genannten Personen bestätigen, ob es wirklich passiert ist.
8. **Auflösung**: Der Host deckt die Karten einzeln auf, die Punkte werden automatisch gezählt, dann kommt die Rangliste. Der Host kann eine neue Runde starten.

### Zwei Modi
| Modus | Beschreibung |
| --- | --- |
| Klassisch | 100 dreisprachige Aufgabenkarten (Sprache 25, Aktion 18, Challenge 16, Sozial 15, Absurd 17, Weihnachten 9). |
| Chinesisch–Deutsch-Austausch | Wer Chinesisch als Muttersprache hat, bekommt „Sag es auf Chinesisch“-Karten: jemanden mit Deutsch als Muttersprache dazu bringen, einen bestimmten chinesischen Satz zu sagen (mit Pinyin und Bedeutung). Wer Deutsch als Muttersprache hat, bekommt „Sag es auf Deutsch“-Karten: jemanden mit Chinesisch als Muttersprache dazu bringen, einen bestimmten deutschen Satz zu sagen. Je 50 Karten, von ★ bis ★★★. Als Zeuge zählt nur jemand mit der anderen Muttersprache. Mindestens eine Person pro Muttersprache nötig. |

### Punkte
| Ereignis | Punkte |
| --- | --- |
| ★- / ★★- / ★★★-Aufgabe erledigt (vom Zeugen bestätigt) | +2 / +4 / +6 |
| Du tippst die Aufgabe einer Person richtig | +1 für dich |
| Jemand tippt deine Aufgabe falsch (nur wenn du sie erledigt hast) | +1 für dich |
| Gleichstand | Schwierigere Aufgabe gewinnt, dann die frühere Erledigung |

### Dauer
15 / 30 / 45 / 60 / 90 Minuten oder „Ohne Limit“: den ganzen Abend oder sogar mehrere Tage. Seite schließen und mit dem Raumcode zurückkommen (gleiches Handy, gleicher Browser).

### Sprache
Oben rechts mit „中 / EN / DE“ jederzeit umschalten. Das gilt nur für das eigene Handy; die Aufgabenkarten wechseln mit.

### Weniger Wiederholungen
Spielt ihr mehrere Runden im selben Raum, werden zuerst Karten verteilt, die in diesem Raum noch nicht vorkamen; danach die, die am längsten nicht dran waren. Ein neuer Raum fängt von vorn an.

### Platz zurückholen (Wiedereinstieg)
Wer den Browser wechselt, den privaten Modus nutzt oder die Seite versehentlich schließt, sieht beim Zurückkommen die Spielerliste und tippt neben dem eigenen Namen auf „Das bin ich“:
- Den Platz einer normalen Person bestätigt der **Host**;
- den Platz des Hosts bestätigt **irgendeine andere Person**.

Nach der Zustimmung übernimmt das Gerät die alte Identität, mit Aufgabe, Erledigt-Status, Tipps und Aussagen. Bei Ablehnung geht es zurück zur Liste. In der Lobby vor dem Start gibt es außerdem „Schon mal beigetreten? Platz zurückholen“.

### Dateien
| Datei | Zweck |
| --- | --- |
| `index.html` | Einstiegsseite |
| `style.css` | Styles |
| `app.js` | Spielablauf, Bildschirme, Punkte |
| `tasks.js` | Aufgabenkatalog (100 klassisch + 50 + 50 Austausch); Aufgaben nur hier ändern |
| `i18n.js` | Oberflächentexte (Chinesisch, Englisch, Deutsch) |
| `store.js` | Datenschicht: Firebase oder lokaler Demo-Modus |
| `firebase-config.js` | Deine Firebase-Konfiguration (muss mit `export const firebaseConfig` beginnen) |
| `database.rules.json` | Firebase-Datenbankregeln |

### Lokal ausprobieren
```bash
cd secret-mission
python -m http.server 8000
```
http://localhost:8000 öffnen. Mit leerer `firebase-config.js` läuft die Seite im lokalen Demo-Modus; jeder Tab im selben Browser ist eine Person.

### Firebase einrichten
1. Unter https://console.firebase.google.com ein Projekt anlegen.
2. „Build → Realtime Database → Datenbank erstellen“, Standort europe-west1.
3. Im Tab „Regeln“ den Inhalt von `database.rules.json` einfügen und „Veröffentlichen“ klicken.
4. In der „Projektübersicht“ eine Web-App hinzufügen und die Werte aus `firebaseConfig` in `firebase-config.js` kopieren. `databaseURL` muss dabei sein, und die erste Zeile muss `export const firebaseConfig = {` lauten.

### Auf Netlify veröffentlichen
Den ganzen Ordner auf https://app.netlify.com/drop ziehen. Zum Aktualisieren den Ordner erneut auf die Deploys-Seite des Projekts ziehen; die URL bleibt gleich. **Beim Aktualisieren die eigene `firebase-config.js` nicht überschreiben.**

### Bekannte Einschränkungen
- Die Datenbank ist für alle les- und schreibbar; technisch versierte Leute könnten fremde Aufgaben sehen. Unter Freunden okay.
- Die Identität wird im Browser gespeichert. Nach einem Browserwechsel muss man den Platz zurückholen und auf Zustimmung warten; sind der Host und alle anderen offline, kann niemand zustimmen.
- Der Host schaltet die Phasen weiter; fällt der Host aus, kann jede Person unten „Ich übernehme“ tippen.

### Änderungen
- **v3**: Platz zurückholen (Zustimmung durch den Host; den Host-Platz bestätigt eine andere Person); klassischer Katalog auf 100 Karten erweitert, Austauschmodus auf je 50; im selben Raum zuerst noch nicht gezogene Karten.
- **v2**: Umschalter Chinesisch/Englisch/Deutsch; mindestens 2 Personen; Ziehen jetzt 1 aus 4, ohne Zeitlimit, offen; größere Spickkarte im Undercover-Modus; neuer Chinesisch–Deutsch-Austauschmodus (Karten nach Muttersprache).
- **v1.1**: Modus ohne Limit, Abstimmung „Ich will auflösen“, zurück zum letzten Raum, Fehlermeldung bei falscher Konfiguration.
- **v1**: erste Version.
