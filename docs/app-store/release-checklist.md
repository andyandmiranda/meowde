# iOS 출시 체크리스트

## 이미 준비된 것 (feat/ios-app-shell)

- Capacitor iOS 프로젝트(`ios/`), iPhone 전용, 세로 전용, 최소 iOS 16
- 오프라인 번들: 웹 파일 전체 + Python 실행 환경(Pyodide 0.28.0)과 실습실 패키지
- 네이티브 기능: 매일 학습 알림, 정답·오답 햅틱, iOS 공유 시트, 상태 표시줄
- 앱 아이콘 1024px, 시작 화면, 개인정보 매니페스트, 수출 규정 암호화 `NO`
- CI(`.github/workflows/ios-app.yml`): 오프라인 동작 검사, 6.9형 스크린샷(한/영), 시뮬레이터 빌드·실행 화면
- 등록 문구·키워드·연령 등급·심사 메모: `listing.md`, 개인정보 라벨: `privacy-label.md`, 처리방침 초안: `/privacy.html`

## 운영자가 직접 할 일 (순서대로)

1. **Apple Developer Program 가입** (연 99달러, 결제와 약관 동의는 본인). 이미 있으면 건너뛴다.
2. **번들 ID와 앱 이름 확정**: 기본값 `com.amisos.meowde`, `Meowde`. App Store에서 같은 이름이 쓰이고 있으면 바꿔야 한다.
3. **처리방침 빈칸 채우기**: `privacy.html`의 운영자 이름, 문의 이메일, 시행일.
4. **PR 병합과 Production 반영 승인**: 처리방침 URL이 열려야 제출할 수 있다.
5. **App Store Connect에서 앱 만들기**: 번들 ID 선택, 등록 정보 입력(listing.md), 개인정보 라벨(privacy-label.md), 연령 등급 설문.
6. **빌드 업로드 방법 하나 선택**
   - A. Mac + Xcode: `pnpm install` → `pnpm native:sync` → `ios/App/App.xcodeproj` 열기 → Signing에서 팀 선택 → Product > Archive → Distribute.
   - B. Mac 없이 GitHub Actions: App Store Connect > 사용자 및 액세스 > 통합 > App Store Connect API에서 키(역할: 관리자) 생성 → GitHub 저장소 Settings > Secrets에 `APP_STORE_CONNECT_KEY_ID`, `APP_STORE_CONNECT_ISSUER_ID`, `APP_STORE_CONNECT_API_KEY_P8`(파일 내용 전체), `APPLE_TEAM_ID` 추가 → Actions > iOS app > Run workflow에서 `upload_to_testflight` 선택.
7. **TestFlight로 실제 아이폰에서 확인**: 첫 레슨, 비행기 모드에서 코드 실행, 알림, 공유.
8. **스크린샷 업로드**: CI 아티팩트 `app-store-screenshots`(1320×2868, 6.9형).
9. **심사 제출**: 본인이 App Store Connect에서 제출.

## 제출 전에 정할 것

- 과목 선택의 `준비 중` 항목과 리그의 `로컬 데모 랭킹` 문구를 iOS 앱에서 숨길지 (심사 2.1 위험)
- 캐릭터 권리 근거 확인 (심사 5.2 위험)
