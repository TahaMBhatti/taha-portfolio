// All bilingual text, by key. Keys match the data-k="…" attributes in index.html.
export const TXT = {
  en: {
    badge: "PORTFOLIO // 2026",
    sub0: 'Things I’ve built', sub1: 'Japan, CS and esports', sub2: 'Languages and tech', sub3: 'Email, GitHub, LinkedIn',
    scrollCue: 'SCROLL', sound: 'Sound effects',
    languagesHeading: "LANGUAGES",
    englishSkill: "ENGLISH",
    japaneseSkill: "JAPANESE · N3 → N2",
    techHeading: "TECH",
    emailLabel: "EMAIL",
    sectionLabel: "SECTION",
    big0: 'WORK', big1: 'ABOUT', big2: 'SKILLS', big3: 'CONTACT',
    portfolioTitle: 'PERSONAL PORTFOLIO',
    portfolioDesc: ["Bilingual: English ⇄ 日本語", "Animated language switch", "Hand-built, no framework"],
    jwksTitle: 'JWKS SERVER',
    jwksDesc: ["Course project", "Signs JSON Web Tokens (JWTs)", "Publishes public keys for verification"],
    tag1: 'CS × JAPANESE. BUILDING TOWARD JAPAN.',
    tag2: 'UNT Computer Science & Japanese · Year abroad at Ritsumeikan',
    resume: 'RÉSUMÉ ↓', resumeOpen: 'OPEN RESUME', resumeNav: 'RÉSUMÉ', resumeMenu: 'RÉSUMÉ ↗', naviLab: 'NAVI MENU', copy: 'COPY', copied: 'COPIED ✓', hint: '▶ HOVER TO SELECT', toplab: 'BACK TO MENU', menu: 'MENU',
    abJapanHead: "GOAL: JAPAN",
    abSchoolHead: "EDUCATION",
    abRlHead: "PRO ESPORTS",
    abJapan: ["Become a software engineer in Japan, <strong>working in English and Japanese</strong>", "Japanese: about JLPT N3, studying for N2"],
    abSchool: ["University of North Texas: Computer Science and Japanese (expected 2028)", "Ritsumeikan University, Osaka: one academic year abroad"],
    abRl: ["Professional Rocket League player (the game is soccer with rocket cars)", "<a href=\"https://liquipedia.net/rocketleague/Rocket_League_Championship_Series/2026/Paris_Major/Asia-Pacific/Open_4\" target=\"_blank\" rel=\"noopener noreferrer\">Top 2 in Asia</a> (RLCS Open 4)", "<a href=\"https://liquipedia.net/rocketleague/Daybreak_Frontline\" target=\"_blank\" rel=\"noopener noreferrer\">Top 4 in Asia</a> (RLCS Open 1), <strong>all communication in Japanese</strong>. Then signed by <a href=\"https://liquipedia.net/rocketleague/Overlooked\" target=\"_blank\" rel=\"noopener noreferrer\">Overlooked Entertainment</a>", "Pakistan national team, <a href=\"https://liquipedia.net/rocketleague/Esports_Nations_Cup/2026\" target=\"_blank\" rel=\"noopener noreferrer\">2027 Esports Nations Cup</a>"]
  },
  jp: {
    badge: "ポートフォリオ // 2026",
    sub0: '作ったもの', sub1: '経歴と日本のこと', sub2: '言語と技術', sub3: '連絡はこちら',
    scrollCue: 'スクロール', sound: '効果音',
    languagesHeading: "言語",
    englishSkill: "英語",
    japaneseSkill: "日本語 · N3 → N2",
    techHeading: "技術",
    emailLabel: "メール",
    sectionLabel: "セクション",
    big0: '作品', big1: '自己紹介', big2: 'スキル', big3: '連絡先',
    portfolioTitle: 'ポートフォリオ',
    portfolioDesc: ["英語 ⇄ 日本語のバイリンガル", "アニメーション付き言語切り替え", "フレームワークなしで自作"],
    jwksTitle: 'JWKSサーバー',
    jwksDesc: ["授業プロジェクト", "JSON Web Token（JWT）に署名", "検証用の公開鍵を配信"],
    tag1: '日本でのキャリアを目指して開発中',
    tag2: 'UNT コンピュータサイエンス・日本語専攻／立命館大学に1年留学',
    resume: '履歴書 ↓', resumeOpen: '履歴書を開く', resumeNav: '履歴書', resumeMenu: '履歴書 ↗', naviLab: 'ナビメニュー', copy: 'コピー', copied: 'コピー済 ✓', hint: '▶ カーソルを合わせて選択', toplab: 'メニューへ戻る', menu: 'メニュー',
    abJapanHead: "目標は日本",
    abSchoolHead: "学歴",
    abRlHead: "プロeスポーツ",
    abJapan: ["日本で<strong>日本語と英語を使う</strong>ソフトウェアエンジニアになる", "日本語：N3程度、N2に向けて勉強中"],
    abSchool: ["ノーステキサス大学：コンピュータサイエンス・日本語専攻（2028年卒業予定）", "立命館大学（大阪）：1年間留学"],
    abRl: ["ロケットリーグ（車でサッカーをするゲーム）のプロ選手", "RLCS Open 4で<a href=\"https://liquipedia.net/rocketleague/Rocket_League_Championship_Series/2026/Paris_Major/Asia-Pacific/Open_4\" target=\"_blank\" rel=\"noopener noreferrer\">アジアトップ2</a>", "RLCS Open 1で<a href=\"https://liquipedia.net/rocketleague/Daybreak_Frontline\" target=\"_blank\" rel=\"noopener noreferrer\">アジアトップ4</a>。<strong>会話はすべて日本語</strong>。後に<a href=\"https://liquipedia.net/rocketleague/Overlooked\" target=\"_blank\" rel=\"noopener noreferrer\">Overlooked Entertainment</a>と契約", "<a href=\"https://liquipedia.net/rocketleague/Esports_Nations_Cup/2026\" target=\"_blank\" rel=\"noopener noreferrer\">2027年Esports Nations Cup</a>のパキスタン代表"]
  }
};

// Section headings reuse the menu labels.
for (const l of ['en', 'jp']) {
  for (let k = 0; k < 4; k++) {
    TXT[l]['sbig' + k] = TXT[l]['big' + k];
  }
  TXT[l].resume2 = TXT[l].resume;
  TXT[l].resumeOpen2 = TXT[l].resumeOpen;
}

// True when the text has any non-Latin character (so it needs the Japanese font).
export const isJ = (t) => /[^\u0000-ÿ]/.test(t || '');
