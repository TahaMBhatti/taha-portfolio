// All bilingual text, by key. Keys match the data-k="…" attributes in index.html.
export const TXT = {
  en: {
    badge: "PORTFOLIO // 2026",
    educationChip: "UNT · CS & JAPANESE · 2028",
    exchangeChip: "1 YEAR AT RITSUMEIKAN UNIVERSITY",
    jlptChip: "JLPT · STUDYING FOR N2",
    teamChip: "ROCKET LEAGUE · TEAM PAKISTAN",
    resultChip: "TOP 4 IN ASIA · JAPANESE TEAM",
    languagesHeading: "LANGUAGES",
    englishSkill: "ENGLISH",
    japaneseSkill: "JAPANESE · N3 → N2",
    techHeading: "TECH",
    emailLabel: "EMAIL",
    sectionLabel: "SECTION",
    big0: 'WORK', big1: 'ABOUT', big2: 'SKILLS', big3: 'CONTACT',
    portfolioTitle: 'PERSONAL PORTFOLIO',
    portfolioDesc: 'A bilingual portfolio built with HTML, CSS, and JavaScript, with an animated language switch between English and Japanese.',
    jwksTitle: 'JWKS SERVER',
    jwksDesc: 'Course project built with Flask and SQLite. Signs JSON Web Tokens (JWTs) and publishes public keys for signature verification.',
    tag1: 'CS × JAPANESE. BUILDING TOWARD JAPAN.',
    tag2: 'UNT Computer Science & Japanese · Year abroad at Ritsumeikan',
    resume: 'RÉSUMÉ ↓', resumeOpen: 'OPEN RESUME', resumeNav: 'RÉSUMÉ', resumeMenu: 'RÉSUMÉ ↗', naviLab: 'NAVI MENU', copy: 'COPY', copied: 'COPIED ✓', hint: '▶ HOVER TO SELECT', toplab: 'BACK TO MENU', menu: 'MENU',
    ab0: 'Third-year Computer Science & Japanese student at the University of North Texas (Class of 2028). I spent a year studying abroad at Ritsumeikan University in Osaka.',
    ab1a: 'My goal is to work in Japan as a software engineer who can ',
    ab1b: 'work fully in both English and Japanese',
    ab1c: ', bridging Japanese teams and the global side of the business.',
    ab2: 'Outside of class, I compete in Rocket League. I currently represent Pakistan, and while in Japan I played on an all-Japanese team. We communicated entirely in Japanese and finished top 4 in Asia.'
  },
  jp: {
    badge: "ポートフォリオ // 2026",
    educationChip: "UNT · コンピュータサイエンス・日本語 · 2028年卒予定",
    exchangeChip: "立命館大学に1年間留学",
    jlptChip: "日本語能力試験 N2に向けて勉強中",
    teamChip: "ロケットリーグ · パキスタン代表",
    resultChip: "日本のチームでアジア上位4位",
    languagesHeading: "言語",
    englishSkill: "英語",
    japaneseSkill: "日本語 · N3 → N2",
    techHeading: "技術",
    emailLabel: "メール",
    sectionLabel: "セクション",
    big0: '作品', big1: '自己紹介', big2: 'スキル', big3: '連絡先',
    portfolioTitle: 'ポートフォリオ',
    portfolioDesc: 'HTML、CSS、JavaScriptで制作したポートフォリオ。アニメーションで英語と日本語を切り替えられます。',
    jwksTitle: 'JWKSサーバー',
    jwksDesc: 'FlaskとSQLiteで制作した授業プロジェクト。JSON Web Token（JWT）に署名し、署名検証用の公開鍵を配信します。',
    tag1: '日本でのキャリアを目指して開発中',
    tag2: 'UNT コンピュータサイエンス・日本語専攻／立命館大学に1年留学',
    resume: '履歴書 ↓', resumeOpen: '履歴書を開く', resumeNav: '履歴書', resumeMenu: '履歴書 ↗', naviLab: 'ナビメニュー', copy: 'コピー', copied: 'コピー済 ✓', hint: '▶ カーソルを合わせて選択', toplab: 'メニューへ戻る', menu: 'メニュー',
    ab0: 'ノーステキサス大学（UNT）でコンピュータサイエンスと日本語を専攻する3年生（28卒）です。立命館大学（大阪いばらきキャンパス）に1年間留学していました。',
    ab1a: '目標は、日本で',
    ab1b: '日本語と英語の両方を使える',
    ab1c: 'ソフトウェアエンジニアとして働き、チームと海外をつなぐ架け橋になることです。',
    ab2: '大学以外では、ロケットリーグの選手としても活動しています。現在はパキスタン代表で、日本にいた時は日本人チームに所属し、日本語でコミュニケーションを取りながらアジアのトップ4に入りました。'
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
