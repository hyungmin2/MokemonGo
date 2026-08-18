# MokemonGo

우리 동네 지도에서 오리지널 몬스터를 발견하고 마스터볼로 포획하는 모바일 웹게임입니다.

**게임하기:** https://hyungmin2.github.io/MokemonGo/

## 게임 특징

- 지도 위 모코몬을 눌러 마스터볼로 100% 포획
- 12종의 오리지널 모코몬과 수집 도감
- 최대 레벨 100, 포획과 미션으로 XP 획득
- 첫 탐험 선물 +10, 빠른 보급 +3, 일일 미션 +3
- 5레벨마다 마스터볼 +5
- 게임 진행 상황을 브라우저에 자동 저장
- 모바일 세로 화면과 홈 화면 설치 모드 지원

## 실행

Node.js 22 이상이 필요합니다.

    npm install
    npm run dev

GitHub Pages용 정적 빌드:

    npm run build:pages

## 배포

main 브랜치에 푸시하면 GitHub Actions가 자동으로 GitHub Pages에 배포합니다.
