# Poké Oracle · 포켓 오라클

포켓몬 카드 한 장으로 오늘의 작은 힌트를 만나는 한국어·영어 운세 사이트입니다.

**확인하기 → 4초 동안 카드 섞기 → 실제 카드 한 장 + 오늘의 운세**

## 포함된 카드

- 서로 다른 실제 Pokémon TCG 카드 **360장**
- 등장 포켓몬 **268종**. 같은 포켓몬의 다른 카드 버전과 일러스트도 포함됩니다.
- 151, Evolving Skies, Obsidian Flames를 기반으로 실제 한국어판·영어판 카드 **360쌍, 이미지 720장**
- 언어 전환 시 같은 일러스트의 실제 한국어·영어 카드, 세트명, 번호가 함께 전환됩니다.
- 한국어 원본을 확인하지 못한 일부 구형 카드는 양쪽 언어판을 확인한 카드로 교체했습니다.
- 화면, 포켓몬 이름, 카드 이미지, 운세 모두 한국어와 영어 지원
- 연애·관계, 일·학업, 금전운, 행운의 색과 숫자, 오늘의 작은 실천
- 날짜와 브라우저에 저장한 무작위 값으로 일일 카드 결정
- 같은 브라우저의 같은 현지 날짜에는 같은 카드. 언어 전환과 새로고침은 결과를 바꾸지 않습니다.
- **Reset 버튼을 누를 때만** 직전 카드와 다른 카드로 재추첨하며, 4초 뒤 공개합니다.
- 리셋한 카드는 오늘의 카드로 저장되므로 같은 날 다시 확인해도 리셋 결과가 유지됩니다.

운세는 포켓몬 타입과 테마에서 영감을 받은 **미리 작성된 오락용 문구**입니다. 실제 예측이나 금융·건강 조언이 아닙니다. 각 카드의 결과 문구는 `data/readings.json`에 있습니다.

## 가장 쉽게 실행하기

1. ZIP 파일을 **압축 해제**합니다.
2. `index.html`을 브라우저로 엽니다.
3. `assets/cards` 폴더를 삭제하거나 다른 위치로 옮기지 마세요.

빌드나 설치 없이 실행할 수 있습니다. 모든 이미지가 포함되어 인터넷 없이도 동작합니다. 브라우저가 로컬 저장을 제한하면 안내가 표시되며, 새로고침 시 카드가 달라질 수 있습니다.

별도로 제공된 **경량 단일 파일 `index.html`**을 받았다면, 그 파일은 이미지가 모두 내장되어 있습니다. 이 경우에는 `assets` 폴더가 필요하지 않습니다. ZIP 버전은 원본 고해상도 이미지를 사용하며, 단일 파일 버전은 TCGdex의 저해상도 이미지를 사용합니다.

## GitHub에 올리기

### A. 단일 파일을 사용하는 가장 간단한 방법

1. GitHub에서 새 저장소를 만듭니다.
2. **별도로 다운로드한 경량 `index.html` 한 파일**을 저장소 최상위에 업로드하고 커밋합니다.
3. 저장소 **Settings → Pages**로 이동합니다.
4. Source에서 **Deploy from a branch**를 선택합니다.
5. Branch는 **main**, 폴더는 **/ (root)**를 선택하고 저장합니다.
6. 배포가 완료되면 Pages 화면에 표시되는 사이트 주소를 엽니다.

ZIP 속 `index.html`은 이미지를 외부 폴더에서 읽으므로, ZIP 속 파일을 한 개만 업로드하면 안 됩니다.

### B. 원본 이미지와 소스가 포함된 ZIP 버전

압축 해제한 **모든 파일과 폴더**를 저장소 최상위에 올립니다. ZIP 파일 자체를 저장소에 올리는 것이 아닙니다.

720개의 카드 이미지가 있으므로 GitHub Desktop 또는 Git을 사용하는 편이 편리합니다. GitHub 웹 화면은 한 번에 100개 파일까지 업로드할 수 있어 여러 번 나눠 올려야 합니다. 참고: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository

빈 GitHub 저장소에 처음 올리는 경우, 압축 해제한 폴더에서 다음 명령을 실행할 수 있습니다. `YOUR_USERNAME`과 `YOUR_REPOSITORY`를 실제 값으로 바꾸세요.

```sh
git init
git add .
git commit -m "Add Pokemon fortune site"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

업로드 후 GitHub Pages 설정은 A의 3~6단계와 같습니다. 이 프로젝트는 서버 없이 실행되는 정적 사이트입니다. GitHub Pages 프로젝트 경로에서도 이미지 상대 경로가 작동합니다. 한국어·영어 이미지를 모두 배포하려면 `assets/cards/ko`도 반드시 업로드하세요.

## 파일 구조

```text
index.html                 배포용 사이트
assets/cards/*.webp         영어 카드 이미지 360개
assets/cards/ko/*.webp      한국어 카드 이미지 360개
assets/pokemon/*.png        첫 화면 배경용 포켓몬 아트워크 6개
data/cards.json            카드 데이터 360건
data/readings.json         카드별 한국어·영어 운세 360건
src/template.html          사이트 원본 템플릿
scripts/build.mjs          데이터와 템플릿으로 index.html 재생성
scripts/serve.mjs          로컬 미리보기 서버
package.json               빌드·미리보기 명령
.nojekyll                  GitHub Pages 정적 파일 처리
THIRD_PARTY_NOTICES.md      카드 이미지와 데이터 출처
```

## 수정하고 빌드하기

Node.js 18 이상이 있으면 외부 패키지 설치 없이 사용할 수 있습니다.

```sh
npm run build
npm run dev
```

- 운세 수정: `data/readings.json`
- 카드 정보 수정: `data/cards.json`
- 디자인과 기능 수정: `src/template.html`
- 수정 후 `npm run build`를 실행하면 배포 파일 `index.html`이 갱신됩니다.
- 직접 `index.html`만 수정하면 다음 빌드 때 덮어쓰므로 원본 파일을 수정하는 것이 좋습니다.
- 카드 목록을 바꾸면 카드 ID와 운세 ID가 1:1로 맞아야 합니다.
- 카드 수를 바꾸면 템플릿의 카드 수 안내도 함께 수정하세요.

개인정보는 수집하지 않습니다. 언어 설정, 일일 선택용 무작위 값, 오늘의 카드 결과만 해당 브라우저에 저장하며 계정, 추적 코드, 서버 업로드는 없습니다. 다른 기기나 브라우저, 다른 사이트 주소에서 열면 다른 카드를 받을 수 있습니다.

## English

A bilingual Korean/English Pokémon fortune website with **360 distinct cards representing 268 species**. Press Reveal, wait four seconds, and meet a card with a playful daily reading. Results remain the same for the same browser and local date, including after a refresh. The Reset button explicitly draws a different card after four seconds and saves it as today’s card. Changing languages does not change the card.

Unzip this project and open `index.html`, keeping `assets/cards` alongside it. To publish the full-quality version on GitHub Pages, upload the entire extracted project, then select **Settings → Pages → Deploy from a branch → main / root**. The separately provided lightweight single-file edition embeds all images and can be uploaded by itself.

With Node.js 18+, `npm run build` regenerates the deployment file and `npm run dev` starts a local preview. No dependencies or API keys are required.

For entertainment only. This is an unofficial fan project. Pokémon images and trademarks belong to their respective owners. See `THIRD_PARTY_NOTICES.md` before redistribution or commercial use.

## 언어별 실제 카드 이미지

한국어 모드에서는 공식 포켓몬코리아의 한국어 카드, English 모드에서는 TCGdex의 영어 카드가 표시됩니다. 텍스트를 이미지 위에 덧씌운 가짜 번역 카드가 아닙니다. 카드 확대 보기와 세트 정보도 해당 언어판을 사용합니다. 예: 리자몽 ex 한국어판 201/165 ↔ 영어판 199/165.

매칭 기준과 출처는 각 카드의 `matching`, `sourceKo`, `sourceEn`, `officialKoUrl`에 기록되어 있습니다. 일반 카드의 레어도는 지역판에서 다를 수 있어 일반/홀로/풀아트/특별 일러스트 등 판형 구분과 일러스트레이터·포켓몬·능력치를 함께 대조했습니다. 한국어판 중 미러 카드는 제외했습니다.

English: All 360 cards now include real Korean and English scans, not translated overlays. Language switching also updates the edition-specific set name and collector number. Selected card and fortune remain unchanged.
# pokemonfortune
