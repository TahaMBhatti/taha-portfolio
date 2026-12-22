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
    aboutList: ["UNT · Computer Science & Japanese · 2028", "1 year at Ritsumeikan University, Osaka", "Goal: software engineer in Japan, <strong>working in English and Japanese</strong>", "JLPT: studying for N2", "Rocket League: representing Pakistan", "Top 4 in Asia (RLCS Open 1), all in Japanese; roster later signed by <a href=\"https://liquipedia.net/rocketleague/Overlooked\" target=\"_blank\" rel=\"noopener noreferrer\">Overlooked Entertainment</a>"]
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
    aboutList: ["UNT · コンピュータサイエンス・日本語専攻 · 28卒", "立命館大学（大阪）に1年間留学", "目標：日本で<strong>日本語と英語を使う</strong>ソフトウェアエンジニア", "日本語能力試験 N2に向けて勉強中", "ロケットリーグのパキスタン代表", "RLCS Open 1でアジアトップ4（会話は全て日本語）。後に<a href=\"https://liquipedia.net/rocketleague/Overlooked\" target=\"_blank\" rel=\"noopener noreferrer\">Overlooked Entertainment</a>と契約"]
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
