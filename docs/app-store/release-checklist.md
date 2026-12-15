# iOS 출시 체크리스트

## 이미 준비된 것 (feat/ios-app-shell)

- Capacitor iOS 프로젝트(`ios/`), iPhone 전용, 세로 전용, 최소 iOS 16
- 오프라인 번들: 웹 파일 전체 + Python 실행 환경(Pyodide 0.28.0)과 실습실 패키지
- 네이티브 기능: 매일 학습 알림, 정답·오답 햅틱, iOS 공유 시트, 상태 표시줄
- 앱 아이콘 1024px, 시작 화면, 개인정보 매니페스트, 수출 규정 암호화 `NO`
- iOS 앱 안에서는 준비 중 과목을 숨김(웹은 그대로)
- CI(`.github/workflows/ios-app.yml`): 오프라인 동작 검사, 6.9형 스크린샷(한/영), 시뮬레이터 빌드·실행 화면
- 등록 문구·키워드·연령 등급·심사 메모: `listing.md`, 개인정보 라벨: `privacy-label.md`, 처리방침 초안: `/privacy.html`

## 운영자가 직접 할 일 (순서대로)

1. **Apple Developer Program 가입** (연 99달러, 결제와 약관 동의는 본인). 사업자 등록이 없으므로 **개인**으로 가입한다(운영자 확인, 2026-12-15). 판매자 이름에 본인 실명이 표시된다. 회사로 가입하려면 법인과 D-U-N-S 번호가 필요하다. 앱은 무료이고 앱 내 구입이 없어 결제 연동은 필요 없다.
2. **번들 ID와 앱 이름 확정**: 기본값 `com.amisos.meowde`, `Meowde`. App Store에서 같은 이름이 쓰이고 있으면 바꿔야 한다.
3. **처리방침 빈칸 채우기**: `privacy.html`의 운영자 이름, 문의 이메일, 시행일.
4. **PR 병합과 Production 반영 승인**: 처리방침 URL이 열려야 제출할 수 있다.

## 계정 가입 후 남은 일

1. **App Store Connect에서 앱 만들기**: 나의 앱 > + > 신규 앱. 플랫폼 iOS, 이름, 기본 언어 한국어, 번들 ID `com.amisos.meowde`, SKU 아무 값(예: `meowde-ios`). 번들 ID가 목록에 없으면 developer.apple.com > Identifiers에서 먼저 등록한다.
2. **등록 정보 입력**: `listing.md`의 문구·키워드·카테고리·연령 등급·심사 메모, `privacy-label.md`의 개인정보 답변.
3. **서명과 업로드 (방법 하나 선택)**
   - A. Mac 없이 GitHub Actions (권장): App Store Connect > 사용자 및 액세스 > 통합 > App Store Connect API에서 키 생성(역할: 관리자). 키 ID, Issuer ID, 내려받은 `.p8` 파일 내용, 팀 ID(developer.apple.com > Membership)를 GitHub 저장소 Settings > Secrets and variables > Actions에 `APP_STORE_CONNECT_KEY_ID`, `APP_STORE_CONNECT_ISSUER_ID`, `APP_STORE_CONNECT_API_KEY_P8`, `APPLE_TEAM_ID`로 넣는다. Actions > iOS app > Run workflow에서 `upload_to_testflight`를 켜고 실행하면 서명 인증서와 프로비저닝은 Xcode가 자동으로 만든다.
   - B. Mac + Xcode: `pnpm install` → `pnpm native:sync` → `ios/App/App.xcodeproj` 열기 → Signing & Capabilities에서 팀 선택 → Product > Archive → Distribute App > App Store Connect.
4. **TestFlight로 실제 아이폰에서 확인**: 첫 레슨, 비행기 모드에서 코드 실행, 매일 알림, 공유.
5. **스크린샷 업로드**: CI 아티팩트 `app-store-screenshots`(1320×2868, 6.9형, 한/영).
6. **심사 제출**: 본인이 App Store Connect에서 빌드를 고르고 제출. 수출 규정 질문은 Info.plist에 이미 `암호화 사용 안 함`으로 들어 있다.

## 제출 전에 확인할 것

- 캐릭터 권리: 운영자가 "고양이 캐릭터는 전부 본인 것"이라고 밝힘(2026-12-15). 이는 운영자 본인의 진술이며, 저장소에 문서 근거(창작 기록, 상표·저작권 등록 등)는 아직 없다. Apple이 권리 증빙을 요청하면 원본 작업 파일이나 창작 날짜가 남은 기록을 낼 수 있게 준비해 둔다.
- EU 배포를 켜면 App Store Connect가 디지털서비스법(DSA) 판매자(trader) 여부를 묻는다. 답변은 운영자 본인이 한다.
