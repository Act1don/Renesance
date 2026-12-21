/* EN / UK / JA interface switcher. English in the templates is the source text. */
(() => {
  "use strict";
  const UK = Object.fromEntries(`
FEEL EVERY FREQUENCY|ВІДЧУЙ КОЖНУ ЧАСТОТУ
DISCOVER|ВІДКРИВАЙ
Home|Головна
Explore|Огляд
Search|Пошук
YOUR SPACE|ВАШ ПРОСТІР
My library|Моя бібліотека
Artist studio|Студія артиста
Create playlist|Створити плейлист
Sign in|Увійти
Register|Реєстрація
Admin panel|Адмін-панель
Edit profile|Редагувати профіль
Log out|Вийти
YOUR WINTER SOUNDTRACK|ВАШ ЗИМОВИЙ САУНДТРЕК
Music for every moment.|Музика для кожної миті.
Search tracks, artists, albums…|Пошук треків, артистів, альбомів…
Up next|Далі в черзі
Choose a track|Оберіть трек
Your soundtrack starts here|Ваш саундтрек починається тут
Continue listening|Продовжити прослуховування
Now playing|Зараз грає
Shuffle|Перемішати
Previous|Попередній
Previous track|Попередній трек
Next|Наступний
Next track|Наступний трек
Restart track|Трек спочатку
Play|Відтворити
Pause|Пауза
Repeat|Повтор
Seek|Перемотування
Volume|Гучність
Mute|Вимкнути звук
Unmute|Увімкнути звук
Muted|Звук вимкнено
Repeat off|Повтор вимкнено
Repeat all|Повторювати все
Repeat one|Повторювати один
Shuffle on|Перемішування увімкнено
Shuffle off|Перемішування вимкнено
Plays next|Буде наступним
Added to queue|Додано в чергу
Remove from queue|Прибрати з черги
Play next|Грати наступним
+ Queue|+ У чергу
Add to queue|Додати в чергу
Toggle favorite|Додати або прибрати з улюблених
Single|Сингл
WINTER EDITION · 2026|ЗИМОВИЙ ВИПУСК · 2026
✦ WINTER EDITION · 2026|✦ ЗИМОВИЙ ВИПУСК · 2026
Feel the Magic|Відчуй магію
of Winter.|зими.
Discover music that matches your mood, explore new artists, and experience every frequency.|Знаходьте музику під настрій, відкривайте нових артистів і відчувайте кожну частоту.
Explore music|Огляд музики
A LITTLE MORE MAGIC|ТРОХИ БІЛЬШЕ МАГІЇ
IN EVERY NOTE|У КОЖНІЙ НОТІ
THE MOST PLAYED|НАЙПОПУЛЯРНІШЕ
Trending now|Зараз у тренді
See all →|Усі →
Your next favorite starts here|Ваш новий улюблений трек починається тут
Music will appear as soon as tracks are added and published by an administrator.|Музика з’явиться, щойно адміністратор опублікує треки.
BACK TO YOUR SOUND|ПОВЕРНІТЬСЯ ДО СВОГО ЗВУКУ
Recently played|Нещодавно прослухані
Your listening history will appear here.|Тут з’явиться історія прослуховування.
BASED ON YOUR TASTE|НА ВАШ СМАК
Recommended for you|Рекомендовано для вас
Listen to a few tracks to build your recommendations.|Послухайте кілька треків, щоб отримати рекомендації.
FRESH FROM THE STUDIO|СВІЖЕ ЗІ СТУДІЇ
New releases|Нові релізи
No releases yet. Check back soon.|Релізів поки немає. Зазирніть пізніше.
MEET THE CREATORS|ЗНАЙОМТЕСЯ З АВТОРАМИ
Popular artists|Популярні артисти
Artists will appear here.|Тут з’являться артисти.
FIND YOUR SOUND|ЗНАЙДІТЬ СВІЙ ЗВУК
Explore genres|Жанри
Genres will appear here.|Тут з’являться жанри.
FIND YOUR FREQUENCY|ЗНАЙДІТЬ СВОЮ ЧАСТОТУ
Follow a sound, discover an artist, find your next repeat.|Ідіть за звуком, відкривайте артистів, знаходьте те, що захочеться повторити.
All music|Уся музика
Nothing playing… yet|Поки що тиша
There are no published tracks in this selection.|У цій добірці немає опублікованих треків.
THE SOUND YOU'RE LOOKING FOR|ЗВУК, ЯКИЙ ВИ ШУКАЄТЕ
What do you want to hear?|Що хочете послухати?
Search →|Шукати →
Tracks|Треки
Artists|Артисти
Albums|Альбоми
Public playlists|Публічні плейлисти
No tracks found.|Треків не знайдено.
No artists found.|Артистів не знайдено.
No albums found.|Альбомів не знайдено.
No public playlists found.|Публічних плейлистів не знайдено.
Artist|Артист
ARTIST|АРТИСТ
ALBUM|АЛЬБОМ
TRACK|ТРЕК
followers|підписників
Follow|Стежити
Following|Ви стежите
Play all|Відтворити все
Popular tracks|Популярні треки
No published tracks.|Немає опублікованих треків.
No albums yet.|Альбомів поки немає.
Release date unavailable|Дата релізу невідома
Edit album|Редагувати альбом
No published tracks in this album.|В альбомі немає опублікованих треків.
▶ Play track|▶ Відтворити трек
No description yet.|Опису поки немає.
WELCOME BACK|З ПОВЕРНЕННЯМ
Log in|Увійти
Pick up where you left off.|Продовжуйте з того місця, де зупинилися.
New here?|Вперше тут?
Create an account|Створити акаунт
JOIN THE FREQUENCY|ПРИЄДНУЙТЕСЯ
Create your account|Створіть акаунт
Build your library and save the music you love.|Збирайте бібліотеку та зберігайте улюблену музику.
Create account|Створити акаунт
Already have an account?|Уже маєте акаунт?
Username:|Ім’я користувача:
Password:|Пароль:
Password confirmation:|Підтвердження пароля:
Email:|Ел. пошта:
Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only.|Обов’язкове поле. До 150 символів: літери, цифри та @/./+/-/_.
Your password can’t be too similar to your other personal information.|Пароль не має бути схожим на ваші особисті дані.
Your password must contain at least 8 characters.|Пароль має містити щонайменше 8 символів.
Your password can’t be a commonly used password.|Пароль не має бути надто поширеним.
Your password can’t be entirely numeric.|Пароль не може складатися лише з цифр.
Enter the same password as before, for verification.|Введіть той самий пароль для перевірки.
Please enter a correct username and password. Note that both fields may be case-sensitive.|Введіть правильні ім’я користувача та пароль. Обидва поля можуть бути чутливими до регістру.
A user with that username already exists.|Користувач із таким іменем уже існує.
The two password fields didn’t match.|Паролі не збігаються.
This field is required.|Це поле обов’язкове.
YOUR PERSONAL COLLECTION|ВАША КОЛЕКЦІЯ
Your saved music, playlists and listening history.|Збережена музика, плейлисти та історія прослуховування.
＋ New playlist|＋ Новий плейлист
Playlists|Плейлисти
You haven't created any playlists yet.|Ви ще не створили жодного плейлиста.
Liked tracks|Улюблені треки
Your favorite tracks will appear here.|Тут з’являться улюблені треки.
No listening history yet.|Історія прослуховування порожня.
MAKE IT YOURS|НА ВАШ СМАК
Create a playlist|Створіть плейлист
Name:|Назва:
Description:|Опис:
Cover:|Обкладинка:
Is public:|Публічний:
Remove from playlist|Прибрати з плейлиста
This playlist is empty.|Плейлист порожній.
Add tracks|Додати треки
＋ Add|＋ Додати
No more published tracks available.|Більше немає доступних треків.
ARTIST STUDIO|СТУДІЯ АРТИСТА
Upload music|Завантажити музику
New uploads are sent for review before appearing publicly.|Нові треки проходять модерацію перед публікацією.
Signed in as|Ви увійшли як
Add to one of your albums (optional)|Додати до свого альбому (необов’язково)
— none / new album below —|— без альбому / новий нижче —
…or new album name (optional, used for all files below)|…або назва нового альбому (необов’язково, для всіх файлів)
Taken from the file tags if empty|Якщо порожньо, береться з тегів файлу
Album cover (optional)|Обкладинка альбому (необов’язково)
Drop audio files here or click to choose (mp3, wav, ogg, m4a, flac)|Перетягніть аудіофайли сюди або натисніть, щоб вибрати (mp3, wav, ogg, m4a, flac)
Name files "Artist - Title" if they have no tags.|Якщо тегів немає, назвіть файли «Артист - Назва».
Upload track|Завантажити трек
Title:|Назва:
Artist:|Артист:
Album:|Альбом:
Genre:|Жанр:
Audio file:|Аудіофайл:
Release date:|Дата релізу:
Biography:|Біографія:
Image:|Зображення:
Currently:|Зараз:
Change:|Змінити:
Clear|Очистити
Your albums|Ваші альбоми
＋ New album|＋ Новий альбом
Edit|Редагувати
Create your first album|Створіть перший альбом
Your uploads|Ваші завантаження
No uploads yet.|Завантажень поки немає.
Published|Опубліковано
Pending|На модерації
Hidden|Приховано
Sent for review|Надіслано на модерацію
Upload failed|Не вдалося завантажити
Network error|Помилка мережі
Unsupported file type.|Непідтримуваний тип файлу.
File is larger than 50 MB.|Файл більший за 50 МБ.
Already uploaded.|Уже завантажено.
New album|Новий альбом
Changes are visible right away.|Зміни видно одразу.
Create the album first, then pick it when uploading tracks.|Спочатку створіть альбом, а потім виберіть його під час завантаження треків.
Save album|Зберегти альбом
Create album|Створити альбом
← Back to studio|← Назад до студії
Edit artist profile|Редагувати профіль артиста
Become an artist|Стати артистом
Update how you appear to listeners.|Оновіть, як вас бачать слухачі.
Create your artist profile to upload tracks and publish albums.|Створіть профіль артиста, щоб завантажувати треки та публікувати альбоми.
Save profile|Зберегти профіль
Create artist profile|Створити профіль артиста
Welcome to RESONANCE!|Ласкаво просимо до RESONANCE!
Playlist created.|Плейлист створено.
Track added to playlist.|Трек додано до плейлиста.
Track removed from playlist.|Трек прибрано з плейлиста.
Create your artist profile to start uploading music.|Створіть профіль артиста, щоб завантажувати музику.
Artist profile saved.|Профіль артиста збережено.
You are an artist now. Upload your music!|Тепер ви артист. Завантажуйте музику!
Track uploaded and sent for moderation.|Трек завантажено й надіслано на модерацію.
Album created. Now add tracks to it.|Альбом створено. Тепер додайте треки.
Album saved.|Альбом збережено.
Audio files must be 50 MB or smaller.|Аудіофайл має бути не більшим за 50 МБ.
Images must be 8 MB or smaller.|Зображення має бути не більшим за 8 МБ.
Please upload a supported audio file.|Завантажте аудіофайл підтримуваного формату.
An artist with this name already exists.|Артист із такою назвою вже існує.
You already have an album with this title.|У вас уже є альбом із такою назвою.
Settings|Налаштування
Language|Мова
Close|Закрити
`.trim().split("\n").map((line) => line.split("|")));

  const JA = Object.fromEntries(`
FEEL EVERY FREQUENCY|すべての周波数を感じよう
DISCOVER|見つける
Home|ホーム
Explore|探索
Search|検索
YOUR SPACE|マイスペース
My library|マイライブラリ
Artist studio|アーティストスタジオ
Create playlist|プレイリスト作成
Sign in|ログイン
Register|新規登録
Admin panel|管理パネル
Edit profile|プロフィール編集
Log out|ログアウト
YOUR WINTER SOUNDTRACK|あなたの冬のサウンドトラック
Music for every moment.|すべての瞬間に音楽を。
Search tracks, artists, albums…|曲・アーティスト・アルバムを検索…
Up next|次に再生
Choose a track|曲を選択
Your soundtrack starts here|ここからサウンドトラックが始まります
Continue listening|続きを聴く
Now playing|再生中
Shuffle|シャッフル
Previous|前へ
Previous track|前の曲
Next|次へ
Next track|次の曲
Restart track|最初から再生
Play|再生
Pause|一時停止
Repeat|リピート
Seek|シーク
Volume|音量
Mute|ミュート
Unmute|ミュート解除
Muted|ミュート中
Repeat off|リピートオフ
Repeat all|全曲リピート
Repeat one|1曲リピート
Shuffle on|シャッフルオン
Shuffle off|シャッフルオフ
Plays next|次に再生します
Added to queue|キューに追加しました
Remove from queue|キューから削除
Play next|次に再生
+ Queue|+ キュー
Add to queue|キューに追加
Toggle favorite|お気に入り切り替え
Single|シングル
WINTER EDITION · 2026|ウィンターエディション · 2026
✦ WINTER EDITION · 2026|✦ ウィンターエディション · 2026
Feel the Magic|魔法を感じよう
of Winter.|冬の。
Discover music that matches your mood, explore new artists, and experience every frequency.|気分に合う音楽を見つけ、新しいアーティストに出会い、すべての周波数を体感しよう。
Explore music|音楽を探す
A LITTLE MORE MAGIC|もう少しの魔法を
IN EVERY NOTE|すべての音に
THE MOST PLAYED|人気の再生
Trending now|今のトレンド
See all →|すべて見る →
Your next favorite starts here|次のお気に入りはここから
Music will appear as soon as tracks are added and published by an administrator.|管理者が曲を追加して公開すると、ここに表示されます。
BACK TO YOUR SOUND|あなたの音へ戻る
Recently played|最近再生した曲
Your listening history will appear here.|再生履歴はここに表示されます。
BASED ON YOUR TASTE|あなたの好みから
Recommended for you|あなたへのおすすめ
Listen to a few tracks to build your recommendations.|何曲か聴くと、おすすめが表示されます。
FRESH FROM THE STUDIO|スタジオから直送
New releases|新着リリース
No releases yet. Check back soon.|新着はまだありません。またご確認ください。
MEET THE CREATORS|クリエイターを知る
Popular artists|人気アーティスト
Artists will appear here.|アーティストはここに表示されます。
FIND YOUR SOUND|自分の音を見つける
Explore genres|ジャンルを探す
Genres will appear here.|ジャンルはここに表示されます。
FIND YOUR FREQUENCY|自分の周波数を見つける
Follow a sound, discover an artist, find your next repeat.|音をたどり、アーティストに出会い、繰り返し聴きたい曲を見つけよう。
All music|すべての音楽
Nothing playing… yet|まだ何もありません
There are no published tracks in this selection.|この条件の公開曲はありません。
THE SOUND YOU'RE LOOKING FOR|探している音
What do you want to hear?|何を聴きたいですか？
Search →|検索 →
Tracks|曲
Artists|アーティスト
Albums|アルバム
Public playlists|公開プレイリスト
No tracks found.|曲が見つかりません。
No artists found.|アーティストが見つかりません。
No albums found.|アルバムが見つかりません。
No public playlists found.|公開プレイリストが見つかりません。
Artist|アーティスト
ARTIST|アーティスト
ALBUM|アルバム
TRACK|曲
followers|フォロワー
Follow|フォロー
Following|フォロー中
Play all|すべて再生
Popular tracks|人気の曲
No published tracks.|公開曲はありません。
No albums yet.|アルバムはまだありません。
Release date unavailable|リリース日不明
Edit album|アルバム編集
No published tracks in this album.|このアルバムに公開曲はありません。
▶ Play track|▶ 曲を再生
No description yet.|説明はまだありません。
WELCOME BACK|おかえりなさい
Log in|ログイン
Pick up where you left off.|前回の続きから始めましょう。
New here?|初めてですか？
Create an account|アカウントを作成
JOIN THE FREQUENCY|仲間になろう
Create your account|アカウントを作成
Build your library and save the music you love.|ライブラリを作って、好きな音楽を保存しよう。
Create account|アカウント作成
Already have an account?|すでにアカウントをお持ちですか？
Username:|ユーザー名：
Password:|パスワード：
Password confirmation:|パスワード（確認）：
Email:|メールアドレス：
Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only.|必須。150文字以内。英数字と @/./+/-/_ のみ使用できます。
Your password can’t be too similar to your other personal information.|他の個人情報と似たパスワードは使えません。
Your password must contain at least 8 characters.|パスワードは8文字以上にしてください。
Your password can’t be a commonly used password.|よく使われるパスワードは使えません。
Your password can’t be entirely numeric.|数字だけのパスワードは使えません。
Enter the same password as before, for verification.|確認のため、同じパスワードを入力してください。
Please enter a correct username and password. Note that both fields may be case-sensitive.|正しいユーザー名とパスワードを入力してください。大文字と小文字は区別されます。
A user with that username already exists.|このユーザー名はすでに使われています。
The two password fields didn’t match.|パスワードが一致しません。
This field is required.|この項目は必須です。
YOUR PERSONAL COLLECTION|あなたのコレクション
Your saved music, playlists and listening history.|保存した音楽、プレイリスト、再生履歴。
＋ New playlist|＋ 新規プレイリスト
Playlists|プレイリスト
You haven't created any playlists yet.|プレイリストはまだありません。
Liked tracks|お気に入りの曲
Your favorite tracks will appear here.|お気に入りの曲はここに表示されます。
No listening history yet.|再生履歴はまだありません。
MAKE IT YOURS|自分らしく
Create a playlist|プレイリストを作成
Name:|名前：
Description:|説明：
Cover:|カバー画像：
Is public:|公開する：
Remove from playlist|プレイリストから削除
This playlist is empty.|このプレイリストは空です。
Add tracks|曲を追加
＋ Add|＋ 追加
No more published tracks available.|追加できる公開曲はもうありません。
ARTIST STUDIO|アーティストスタジオ
Upload music|音楽をアップロード
New uploads are sent for review before appearing publicly.|アップロードした曲は審査後に公開されます。
Signed in as|ログイン中：
Add to one of your albums (optional)|自分のアルバムに追加（任意）
— none / new album below —|— なし／下で新規作成 —
…or new album name (optional, used for all files below)|…または新しいアルバム名（任意、全ファイルに適用）
Taken from the file tags if empty|空欄ならファイルのタグから取得します
Album cover (optional)|アルバムカバー（任意）
Drop audio files here or click to choose (mp3, wav, ogg, m4a, flac)|音声ファイルをドロップするか、クリックして選択（mp3, wav, ogg, m4a, flac）
Name files "Artist - Title" if they have no tags.|タグがない場合は「アーティスト - タイトル」の形式で名前を付けてください。
Upload track|曲をアップロード
Title:|タイトル：
Artist:|アーティスト：
Album:|アルバム：
Genre:|ジャンル：
Audio file:|音声ファイル：
Release date:|リリース日：
Biography:|経歴：
Image:|画像：
Currently:|現在：
Change:|変更：
Clear|クリア
Your albums|あなたのアルバム
＋ New album|＋ 新規アルバム
Edit|編集
Create your first album|最初のアルバムを作成
Your uploads|アップロード済み
No uploads yet.|アップロードはまだありません。
Published|公開中
Pending|審査待ち
Hidden|非公開
Sent for review|審査に送信しました
Upload failed|アップロードに失敗しました
Network error|ネットワークエラー
Unsupported file type.|対応していないファイル形式です。
File is larger than 50 MB.|ファイルが50MBを超えています。
Already uploaded.|アップロード済みです。
New album|新規アルバム
Changes are visible right away.|変更はすぐに反映されます。
Create the album first, then pick it when uploading tracks.|先にアルバムを作成し、曲のアップロード時に選択してください。
Save album|アルバムを保存
Create album|アルバムを作成
← Back to studio|← スタジオに戻る
Edit artist profile|アーティストプロフィール編集
Become an artist|アーティストになる
Update how you appear to listeners.|リスナーへの表示を更新します。
Create your artist profile to upload tracks and publish albums.|プロフィールを作成すると、曲の投稿やアルバムの公開ができます。
Save profile|プロフィールを保存
Create artist profile|プロフィールを作成
Welcome to RESONANCE!|RESONANCEへようこそ！
Playlist created.|プレイリストを作成しました。
Track added to playlist.|プレイリストに曲を追加しました。
Track removed from playlist.|プレイリストから曲を削除しました。
Create your artist profile to start uploading music.|音楽をアップロードするには、アーティストプロフィールを作成してください。
Artist profile saved.|アーティストプロフィールを保存しました。
You are an artist now. Upload your music!|アーティストになりました。音楽をアップロードしましょう！
Track uploaded and sent for moderation.|曲をアップロードし、審査に送りました。
Album created. Now add tracks to it.|アルバムを作成しました。曲を追加してください。
Album saved.|アルバムを保存しました。
Audio files must be 50 MB or smaller.|音声ファイルは50MB以下にしてください。
Images must be 8 MB or smaller.|画像は8MB以下にしてください。
Please upload a supported audio file.|対応している音声ファイルをアップロードしてください。
An artist with this name already exists.|この名前のアーティストはすでに存在します。
You already have an album with this title.|同じタイトルのアルバムがすでにあります。
Settings|設定
Language|言語
Close|閉じる
`.split("\n").filter(Boolean).map((line) => line.split("|")));

  const KEYS = { Space: { uk: "Пробіл", ja: "スペース" } };
  const DICT = { uk: UK, ja: JA };
  // [pattern, Ukrainian, Japanese]
  const RULES = [
    [/^(\d+) plays$/, "Прослуховувань: $1", "再生回数 $1"],
    [/^(\d+) plays · (.*)$/, "Прослуховувань: $1 · $2", "再生回数 $1 · $2"],
    [/^(?:· )?(\d+) tracks?$/, "· Треків: $1", "· $1曲"],
    [/^Volume (\d+%)$/, "Гучність $1", "音量 $1"],
    [/^PLAYLIST · (.*)$/, "ПЛЕЙЛИСТ · $1", "プレイリスト · $1"],
    [/^ARTIST · VERIFIED$/, "АРТИСТ · ПІДТВЕРДЖЕНИЙ", "アーティスト · 認証済み"],
    [/^(.+) \((Space|S|R|Q|M|←|→)\)$/, (m, a, key) => `${DICT[lang][a] || a} (${KEYS[key]?.[lang] || key})`],
  ];
  // names typed by users are never translated
  const SKIP = "script,style,textarea,[translate=no],.track-info a,.track-info b,.entity-card b," +
    ".detail-hero h1,.detail-hero p a,.artist-hero h1,.artist-hero p,.drop-name,.genre-grid," +
    "#drop-album-id option:not([value=''])";
  const PLAYER = ["Choose a track", "Your soundtrack starts here", "Continue listening"];
  const ATTRS = ["title", "aria-label", "placeholder"];
  const seen = new WeakMap(); // node -> {attribute or "text": {en, out}}
  let lang = "en";
  try { const saved = localStorage.getItem("resonance:lang"); if (saved === "uk" || saved === "ja") lang = saved; } catch (e) { /* private mode */ }

  function convert(node, key, value) {
    const store = seen.get(node) || {};
    seen.set(node, store);
    if (!store[key] || store[key].out !== value) store[key] = { en: value };
    const item = store[key];
    let out = item.en;
    if (lang !== "en") {
      const clean = out.replace(/\s+/g, " ").trim();
      let text = Object.hasOwn(DICT[lang], clean) ? DICT[lang][clean] : null;
      const rule = text === null && RULES.find(([re]) => re.test(clean));
      if (rule) text = clean.replace(rule[0], typeof rule[1] === "function" ? rule[1] : rule[lang === "uk" ? 1 : 2]);
      // the hero headline reads in reverse order in Japanese
      if (lang === "ja" && clean === "Feel the Magic") text = "冬の";
      if (lang === "ja" && clean === "of Winter.") text = "魔法を。";
      if (text !== null) out = out.match(/^\s*/)[0] + text + out.match(/\s*$/)[0];
    }
    item.out = out;
    return out;
  }

  function apply(root) {
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const el = node.parentElement;
        if (!el || el.closest(SKIP) || el.matches(".user-name")) return;
        if (el.closest("#player-title,#player-artist,#queue-list") && !PLAYER.includes(node.nodeValue) &&
            !(seen.get(node)?.text)) return;
        const out = convert(node, "text", node.nodeValue);
        if (out !== node.nodeValue) node.nodeValue = out;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        ATTRS.forEach((name) => {
          if (!node.hasAttribute(name)) return;
          const out = convert(node, name, node.getAttribute(name));
          if (out !== node.getAttribute(name)) node.setAttribute(name, out);
        });
        node.childNodes.forEach(walk);
      }
    };
    walk(root);
  }

  function setLang(next) {
    lang = next;
    try { localStorage.setItem("resonance:lang", lang); } catch (e) { /* private mode */ }
    document.documentElement.lang = lang;
    apply(document.body);
    document.querySelectorAll("[data-lang]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-lang]");
    if (button) setLang(button.dataset.lang);
  });
  const dialog = document.getElementById("settings");
  document.getElementById("settings-open").addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("keydown", (e) => e.stopPropagation()); // keep player hotkeys quiet
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  setLang(lang);
  new MutationObserver((changes) => changes.forEach((c) => {
    if (c.type === "childList") c.addedNodes.forEach(apply);
    else apply(c.target);
  })).observe(document.body, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS,
  });
})();
