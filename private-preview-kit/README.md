# 비공개 홈페이지 미리보기 자동화 스타터

이 폴더는 **자동 배포를 위한 준비 코드**입니다. 현재 공개 GitHub Pages 홈페이지에는 배포하지 않습니다.

## 보안 필수
- 운영 사이트: `kjm032900-png.github.io` (변경 금지)
- 별도 **PRIVATE** GitHub 저장소를 만들고, 현재 사이트의 필요한 공개 정적 자산을 별도 복제하세요.
- Cloudflare Pages에서 **미리보기 전용 프로젝트**를 생성한 뒤, **배포 이전에** Cloudflare Access로 미리보기 서브도메인을 로그인 보호하세요.
- Cloudflare Pages의 'preview deployment protection'은 자동으로 프로젝트의 루트 `<project>.pages.dev` 도 보호하는 게 아닙니다. 추가 공개 경로가 없는지 검사하세요.
- 인증 없는 접근 테스트에서 실제 콘텐츠가 보인다면 배포를 중단하세요.
- 접근 인증 설정 전에는 정적 미리보기 ZIP을 공개 GitHub Actions artifact로 올리거나 Pages에 업로드하지 마세요.

## 1회 설정 후 자동화
1. 이 저장소 파일과 `private-preview-kit/`을 새 PRIVATE 저장소에 복사합니다. 기존 공개 `.git` 이력은 가져갈 필요 없습니다.
2. `private-preview-kit/private-repo-workflow.yml`을 개인 저장소의 `.github/workflows/private-preview.yml`로 복사합니다.
3. GitHub repository secrets: `CF_PAGES_API_TOKEN` (최소 Pages 배포 권한), `CF_ACCOUNT_ID`.
4. GitHub repository variables: `CF_PREVIEW_PROJECT` (전용 Pages 프로젝트명), `CF_PRIVATE_PREVIEW_URL` (Access로 로그인 보호되는 'preview 브랜치' 주소), `CF_PREVIEW_PROJECT_ROOT_URL` (Access로 로그인 보호되는 프로젝트 루트 `https://<project>.pages.dev/`).
5. Access 정책은 본인 이메일/IdP만 허용하고, 전체 `pages.dev` 경로(프로젝트 루트 포함)를 검토합니다. 인증 없이 접속하면 302 Access 로그인으로 가는지 확인합니다. **미리보기 브랜치와 기본 프로젝트 루트 양쪽 모두를 반드시 보호해야 배포가 진행됩니다.**
6. 미리보기 저장소의 `preview` 브랜치에 수정본을 푸시하면 자동으로 검증·배포됩니다.
7. 공개 홈페이지 반영은 이 워크플로가 **절대 수행하지 않습니다**. 별도 본인 승인 및 실제 배포 검증이 필요합니다.

**주의:** Access 로그인 리다이렉트 사전 확인에 실패하면 배포는 자동 중단됩니다(fail closed). 초기 부트스트랩 단계는 Access 앱/Pages 프로젝트 및 보호된 주소가 준비되어야 하므로 계정 소유자의 인증·최초 설정이 필요합니다. 기능 정상작동, 중복 링크, 공유 URL, 어프로치북 접근은 별도 브라우저 QA 대상입니다. 이 자동화는 아직 실제 Cloudflare 배포 검증을 거치지 않았습니다.
