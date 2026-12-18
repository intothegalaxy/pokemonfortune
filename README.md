# Poké Oracle · 포켓 오라클

포켓몬 카드 한 장으로 오늘의 작은 힌트를 만나는 한국어·영어 운세 사이트입니다.

**확인하기 → 카드 섞기 & 3D 뒤집기 → 워터마크 없는 공식 포켓몬 카드 한 장 + 오늘의 운세 + 나만의 카드 도감**

## 주요 기능

- **워터마크 없는 공식 포켓몬 카드 515장 (등장 포켓몬 314종)**  
  **30th Celebration** (155장)과 **151**, **Evolving Skies**, **Obsidian Flames** (360장) 세트의 워터마크 없는 공식 영문 고화질 카드 이미지를 포함합니다. 언어 전환 시 화면, 포켓몬 이름, 세트명, 운세가 한국어·영어로 전환됩니다.
- **3D 카드 뒤집기 & 인터랙티브 틸트·광택**  
  카드 공개 시 3D 플립 연출과 10개 포켓몬 타입별 은은한 오라가 적용되며, 카드를 기울이면 홀로그램·빛 반사 효과를 즐길 수 있습니다.
- **풍성한 오늘의 운세**  
  연애·관계, 일·학업, 금전운, 오늘의 작은 실천에 더해 **오늘의 별빛 지수**, **행운의 색·숫자·시간**, **찰떡 궁합 타입**을 제공합니다.
- **나만의 카드 도감 & 운세 기록**  
  뽑은 카드는 브라우저 로컬 저장소에 자동 수집됩니다. 수집률(`N / 515`), 희귀 카드 수(`Pikachu Rare`, `Futuristic Rare`, `SAR`, `AR` 등), 연속 출석일, 타입 필터, 최근 운세 기록 재열람을 지원합니다.
- **운세 카드 이미지 저장 & 공유**  
  서버 없이 브라우저에서 바로 `1080×1350` 세로형 운세 카드 이미지를 저장하거나 텍스트 복사 / 모바일 공유(`Web Share API`)를 할 수 있습니다.
- **하루 한 장 유지 & Reset**  
  같은 브라우저·같은 현지 날짜에는 같은 카드가 유지되며, 이미 확인한 날에는 기다림 없이 바로 다시 볼 수 있습니다. **Reset** 버튼으로 다른 카드로 재추첨해 오늘의 카드로 저장할 수 있습니다.
- **선택적 효과음 토글**  
  헤더의 사운드 아이콘으로 Web Audio API 기반의 잔잔한 차임 효과음을 켜거나 끌 수 있습니다(기본 꺼짐).

운세는 포켓몬 타입과 테마에서 영감을 받은 **미리 작성된 오락용 문구**입니다. 실제 예측이나 금융·건강 조언이 아닙니다.

## 실행하기

빌드나 외부 패키지 설치 없이 바로 실행할 수 있습니다.

- **로컬 미리보기 서버 (권장, 이미지 저장 포함 전체 기능 동작):**
  ```sh
  npm run dev
  ```
- **직접 열기:** `index.html`을 브라우저로 열어도 오프라인으로 동작합니다(`assets/` 폴더 유지 필요).

## GitHub Pages 배포

이 저장소는 정적 사이트이므로 별도 빌드 파이프라인 없이 GitHub Pages에 바로 배포할 수 있습니다.

1. 변경 사항을 GitHub 저장소의 `main` 브랜치에 푸시합니다.
2. 저장소 **Settings → Pages**로 이동합니다.
3. Source에서 **Deploy from a branch**를 선택합니다.
4. Branch는 **main**, 폴더는 **/ (root)**를 선택하고 저장합니다.

`.nojekyll`, `assets/favicon.svg`, `assets/og-image.png`가 포함되어 있어 배포 즉시 파비콘과 SNS 공유 미리보기가 적용됩니다.

## 파일 구조

```text
index.html                 배포용 단일 HTML (빌드 산출물)
assets/cards/*.webp        워터마크 없는 공식 카드 이미지 515개
assets/pokemon/*.png       첫 화면 배경용 포켓몬 아트워크 6개
assets/favicon.svg         사이트 파비콘
assets/og-image.png        SNS/메신저 공유 미리보기 이미지 (1200×630)
data/cards.json            카드 데이터 515건
data/readings.json         카드별 한국어·영어 운세 515건
src/template.html          HTML 원본 템플릿
src/styles.css             스타일시트 원본
src/app.js                 애플리케이션 로직 원본
scripts/build.mjs          데이터 경량화 및 index.html 생성 스크립트
scripts/serve.mjs          로컬 미리보기 서버
package.json               빌드·미리보기 명령
.nojekyll                  GitHub Pages 정적 파일 처리
THIRD_PARTY_NOTICES.md     카드 이미지와 데이터 출처
```

## 수정하고 빌드하기

Node.js 18 이상이 있으면 외부 패키지 설치 없이 빌드할 수 있습니다.

```sh
npm run build
npm run dev
```

- 운세 수정: `data/readings.json`
- 카드 정보 수정: `data/cards.json`
- 마크업·디자인·기능 수정: `src/template.html`, `src/styles.css`, `src/app.js`
- 수정 후 `npm run build`를 실행하면 배포용 `index.html`이 갱신됩니다.

개인정보는 수집하지 않습니다. 언어 설정, 일일 선택용 무작위 값, 오늘의 카드 결과, 도감 및 운세 기록만 해당 브라우저의 `localStorage`에 저장됩니다.

## English

A bilingual Korean/English Pokémon fortune website featuring **515 watermark-free official Pokémon TCG cards (314 species)** across **30th Celebration**, **151**, **Evolving Skies**, and **Obsidian Flames**, with 3D card flip & tilt shine, daily lucky insights, a local **Card Dex & history**, and client-side **fortune card image export**.

Run `npm run dev` to preview locally or `npm run build` to regenerate `index.html` after editing `src/` or `data/`. No external dependencies or API keys are required.

For entertainment only. This is an unofficial fan project not affiliated with The Pokémon Company. Pokémon images and trademarks belong to their respective owners. See `THIRD_PARTY_NOTICES.md` for details.
