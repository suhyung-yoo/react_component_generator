---
name: create-pr
description: This skill should be used when the user asks to "PR 만들어줘", "PR 생성해줘", "풀리퀘스트 올려줘", "이 브랜치로 PR 열어줘", "pull request 만들어줘", "gh pr create", or otherwise wants their committed branch turned into a GitHub pull request. Runs as an isolated forked subagent so the main conversation isn't cluttered with git log output, diff dumps, or gh CLI responses — only the final PR title, body, and link come back to the user.
context: fork
allowed-tools:
  - Bash(git:*)
  - Bash(gh:*)
  - Read
  - Glob
  - Grep
---

# Create PR

깃 브랜치의 커밋 히스토리를 분석해서 `references/template.md` 형식에 맞는 PR 제목과 본문을 작성하고, 사용자 승인을 받은 뒤 GitHub에 PR을 생성하는 스킬입니다.

이 스킬은 `context: fork`로 동작합니다. 즉 diff 조회, 커밋 로그 탐색, `gh` 응답 파싱 같은 중간 과정은 별도 서브에이전트 컨텍스트 안에서만 소비되고, 메인 대화에는 최종 결과(제목/본문/링크)만 전달됩니다. 이 특성을 살려서 중간 탐색 단계에서 필요한 만큼 자유롭게 명령을 실행하되, 사용자에게 보고할 때는 핵심만 요약하세요.

## 절차

### 1. 브랜치 상태 파악

병렬로 실행:
- `git status` — 현재 브랜치, staged/unstaged 여부
- `git branch --show-current` — 현재 브랜치명
- 원격 추적 브랜치 존재 여부 (`git status -sb` 또는 `git rev-parse --abbrev-ref @{upstream}`) — push가 필요한지 확인
- base 브랜치 확인: 보통 `main` 또는 `master`. `git remote show origin`이나 `gh repo view --json defaultBranchRef`로 확인

현재 브랜치가 base 브랜치(main/master)와 같다면, PR을 만들 수 없으니 사용자에게 새 브랜치를 만들지 확인한다.

### 2. 변경 이력 전체 파악

**이 브랜치의 마지막 커밋 하나만 보지 말고, base 브랜치에서 갈라진 시점 이후 전체 커밋을 본다:**
- `git log <base>..HEAD --oneline` — 이 PR에 포함될 전체 커밋 목록
- `git diff <base>...HEAD` — 전체 변경 내용
- 이미 같은 브랜치로 열린 PR이 있는지 `gh pr list --head <branch>`로 확인 — 있다면 새로 만들지 말고 기존 PR을 사용할지 사용자에게 확인한다.

### 3. 템플릿에 맞춰 제목과 본문 작성

`references/template.md`를 읽고 그 구조를 그대로 따른다. 섹션을 임의로 빼거나 순서를 바꾸지 않는다.

- **제목**: 70자 이내, 이 브랜치의 변경사항을 가장 잘 요약하는 한 문장. 여러 커밋이 있어도 PR 제목은 "무엇을 했는가"의 요약이지 커밋 로그 나열이 아니다.
- **본문**: 템플릿의 각 섹션을 실제 diff와 커밋 메시지에 기반해 채운다. 커밋 메시지를 그대로 복사하지 말고, 리뷰어 입장에서 왜 이 변경이 필요한지, 무엇이 달라지는지를 설명한다.
- Test plan은 실제로 검증 가능한 항목으로 채운다. diff에 테스트 파일이 포함되어 있다면 그 테스트가 통과하는지 확인하는 항목을 넣고, UI 변경이라면 수동 확인 항목을 넣는다.

### 4. 사용자 승인

작성한 제목과 본문을 그대로 사용자에게 보여준다. **사용자 승인 전에는 `git push`도, `gh pr create`도 실행하지 않는다.** PR 생성은 다른 사람에게 보이는 공유 상태를 만드는 작업이므로, 스킬이 호출되었다는 사실만으로 승인을 대체할 수 없다.

수정 요청이 있으면 반영 후 다시 확인받는다.

### 5. 승인 후 실행

1. 원격에 추적 브랜치가 없으면 `git push -u origin <branch>`로 푸시한다.
2. `gh pr create --title "<제목>" --body "$(cat <<'EOF' ... EOF)"` 형태로 PR 본문을 heredoc으로 전달해 포맷을 보존한다.
3. 생성된 PR URL을 사용자에게 전달한다.

## 하지 말아야 할 것

- 사용자 승인 없이 `git push` 또는 `gh pr create` 실행
- base 브랜치로 직접 PR 생성 시도 없이 넘어가기 (base==현재 브랜치인 경우 반드시 확인)
- 마지막 커밋 메시지만 보고 전체 변경 이력을 무시한 채 본문 작성
- 이미 열려 있는 동일 브랜치의 PR을 무시하고 중복 생성
- `references/template.md`의 섹션 구조를 임의로 변경

## 참고 파일

- **`references/template.md`** — PR 본문 템플릿. 새 섹션이 필요하면 스킬 본문이 아니라 이 파일을 수정한다.
