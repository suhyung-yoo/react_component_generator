---
name: commit
description: Analyzes staged and unstaged git changes, groups them into logical commits, and drafts Korean conventional-commit-style messages ("type: 요약") for user approval before running git commit. Use this skill whenever the user asks to commit their work, says things like "커밋해줘", "커밋", "변경사항 저장해줘", "이거 커밋 좀", or wants their code changes saved to git history — even if they haven't written a commit message themselves or haven't run `git add` yet. Do not use this for pushing to a remote, opening a pull request, or resolving merge conflicts — those are separate concerns.
---

# Commit

깃 변경사항을 분석해서 논리적 단위로 나누고, 프로젝트 컨벤션에 맞는 한국어 커밋 메시지를 작성한 뒤, 사용자 승인을 받고 나서만 커밋하는 스킬입니다.

핵심 원칙: **커밋 메시지는 "무엇을 바꿨는가"가 아니라 "왜 바꿨는가"를 설명해야 합니다.** diff만 봐도 무엇이 바뀌었는지는 알 수 있으므로, 메시지는 그 변경의 의도나 이유에 초점을 맞추세요.

## 절차

### 1. 변경사항 파악

다음을 병렬로 실행해서 현재 상태를 파악합니다:
- `git status` — 어떤 파일이 staged/unstaged/untracked 상태인지
- `git diff` — unstaged 변경사항
- `git diff --staged` — 이미 staged된 변경사항
- `git log --oneline -15` — 이 프로젝트의 커밋 메시지 스타일 확인 (이미 conventional commit을 쓰고 있는지, 다른 컨벤션을 쓰는지, 한국어/영어 비율 등)

기존 커밋 로그의 스타일이 이 스킬의 기본 형식(`type: 요약`)과 명백히 다르면 — 예를 들어 이미 다른 접두사 체계를 쓰고 있다면 — 사용자에게 어떤 스타일을 따를지 확인하세요. 프로젝트 컨벤션이 이 스킬의 기본값보다 우선합니다.

### 2. 논리적 단위로 분류

변경된 파일들을 하나의 커밋으로 묶을지, 여러 커밋으로 나눌지 판단합니다. 판단 기준은 "이 변경들이 하나의 이유로 설명되는가"입니다.

- 서로 다른 관심사(예: 버그 수정 + 새 기능 + 포맷팅)가 섞여 있으면 별도 커밋으로 나누는 것을 제안하세요.
- 하나의 기능이 여러 파일에 걸쳐 있다면(컴포넌트 + 테스트 + 타입 정의) 하나의 커밋으로 묶는 것이 자연스럽습니다.
- 애매하면 사용자에게 물어보세요. 과도하게 잘게 쪼개는 것도, 무관한 변경을 억지로 합치는 것도 피하세요.

이 단계에서 `.env`, `credentials.json` 등 비밀정보가 있을 만한 파일이 변경 목록에 있다면, 커밋 대상에서 제외할지 사용자에게 확인하세요.

### 3. 커밋 메시지 작성

각 논리 단위마다 다음 형식으로 메시지를 작성합니다:

```
type: 요약
```

`type`은 conventional commit 스타일을 따릅니다:
- `feat` — 새 기능 추가
- `fix` — 버그 수정
- `refactor` — 동작 변화 없는 구조 개선
- `chore` — 빌드, 설정, 의존성 등 잡무
- `docs` — 문서만 변경
- `test` — 테스트 추가/수정
- `style` — 포맷팅 등 코드 의미에 영향 없는 변경
- `perf` — 성능 개선

요약은 한국어로, 한 줄로, 무엇을 했는지가 아니라 왜 했는지가 드러나게 씁니다. 필요하면 본문에 1-2줄 설명을 추가할 수 있지만, 대부분의 경우 제목 한 줄로 충분합니다.

**예시:**

| 상황 | 메시지 |
|---|---|
| 세션 만료 시 무한 로딩되던 버그 수정 | `fix: 세션 만료 시 로그인 화면으로 리다이렉트되지 않던 문제 수정` |
| 알림 설정 화면 신규 추가 | `feat: 사용자별 알림 수신 설정 화면 추가` |
| 중복된 검증 로직을 훅으로 추출 | `refactor: 폼 검증 로직을 useFormValidation 훅으로 분리` |
| eslint 규칙 업데이트 | `chore: eslint 설정에 react-hooks 규칙 추가` |

### 4. 사용자 승인 받기

작성한 커밋 메시지(들)를 사용자에게 보여주고, 어떤 파일이 어떤 커밋에 포함되는지 함께 안내합니다. 여러 커밋으로 나눴다면 순서와 구성도 설명하세요.

**사용자가 승인하기 전에는 절대로 `git commit`을 실행하지 마세요.** 사용자가 메시지를 수정해달라고 하면 반영 후 다시 확인받습니다.

### 5. 승인 후 커밋 실행

승인을 받으면:
- 각 논리 단위에 해당하는 파일만 `git add <특정 파일>`로 스테이징합니다 (`git add -A`나 `git add .`는 피하세요 — 의도치 않은 파일이 섞일 수 있습니다).
- 커밋 메시지는 항상 heredoc으로 전달해 포맷을 보존합니다.
- 훅을 건너뛰지 마세요 (`--no-verify` 금지). pre-commit 훅이 실패하면 원인을 고치고 다시 스테이징해서 새 커밋을 만드세요 (직전 커밋을 `--amend`하지 마세요 — 훅 실패 시점엔 커밋 자체가 생성되지 않았으므로 amend는 그 이전 커밋을 건드리게 됩니다).
- 커밋 후 `git status`로 결과를 확인하고 사용자에게 완료를 알립니다.

## 하지 말아야 할 것

- 사용자 승인 없이 커밋 실행
- `git push`, PR 생성 등 이 스킬의 범위를 벗어나는 작업 수행 (사용자가 별도로 요청하지 않는 한)
- `git add -A` / `git add .`로 전체 스테이징 (의도치 않은 파일 포함 위험)
- 비밀정보가 담긴 파일을 확인 없이 커밋
- 변경사항이 없는데 빈 커밋 생성
