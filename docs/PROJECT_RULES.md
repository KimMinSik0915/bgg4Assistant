# 프로젝트 작업 규칙

이 저장소에서 작업할 때 지켜야 할 규칙 모음. (유저 메모리에서 발췌·정리)

## 사용자 언어

- 모든 응답은 **한국어**로 작성.

## 작업 흐름

### 작업 전 확인
- 작업 시작 전 **어떤 내용을 변경할지 먼저 설명**하고 유저 확인을 받을 것.
- 비슷한 기존 구현이 있으면 **그 패턴을 그대로 적용**. 재발명 금지.

### 파일명 보존
- 파일의 첫 글자를 소문자로 바꾸지 말 것. **디스크의 정확한 대소문자 그대로** 사용.

## bgg4Assistant 전용

### 레이아웃
- **PC/태블릿 전용**. 넓게 설계. 모바일 반응형 불필요.

### 버전 규칙
- 배포 전 **package.json 버전만** 올림.
- **patch** = 버그/개선, **minor** = 새 기능.

### Maladum 모듈
- **참조표 본문 데이터는 md 파일로만 관리**. ReferenceManager 등에서 JSX·JSON 하드코딩 금지.
- 룰북 표준용어: `C:\Dev\ms\tran\mal\doc\rulebook\maladum.md` 먼저 참조.
- 보드게임 번역 시 peg(펙)만 숫자로 표기.

## git / 배포

- 메인 저장소: `C:\Dev\ms\bgg4Assistant` (git)
- 배포 대상: `KimMinSik0915.github.io` (별도 저장소) main 브랜치
- 배포 흐름: `npm run build` → build/* 복사 → push
- 세부 절차는 [DEPLOY_GITHUB_PAGES.md](DEPLOY_GITHUB_PAGES.md).

### git 안전 수칙 (일반)
- destructive 명령(`git reset --hard`, `git checkout --`, `rm -rf`) 전에 `git status`로 확인.
- 비밀파일 커밋 금지: `.env`, `credentials.json`, `.claude/settings.local.json` 등.
- 커밋 메시지 끝에 attribution 추가:
  ```
  Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
  ```

### .gitignore 주의
- 이 저장소의 `.gitignore`가 `*.json`을 광범위하게 ignore 할 수 있음. 데이터용 JSON은 `git add -f`로 강제 추가 필요.
  - 예: `git add -f src/assistan/maladum/resource/dataSet/characterSheets.json`

## 커뮤니케이션 톤

- 간결하게. 긴 요약은 지양.
- 결과·변경사항·다음 단계만 짧게.
