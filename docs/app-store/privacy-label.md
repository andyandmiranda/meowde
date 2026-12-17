# App Store 개인정보 라벨 답변 초안

App Store Connect > 앱 개인정보 보호 > "이 앱에서 데이터를 수집합니까?"

답: **아니요, 이 앱에서 데이터를 수집하지 않습니다** (Data Not Collected).

## 근거 (코드 확인 2026-12-15, 커밋 e3a6d12 기준)

| 확인 항목 | 결과 |
|---|---|
| 계정·로그인 | 없음 |
| 서버로 보내는 요청 | 없음. 학습 기록은 `localStorage`에만 저장 |
| 분석·광고 SDK | 없음. iOS 플러그인은 haptics, local-notifications, share, splash-screen, status-bar뿐 |
| 추적(ATT) | 없음. `PrivacyInfo.xcprivacy`에 `NSPrivacyTracking = false` |
| tester-report.js | `?tester=1`일 때 화면에서 복사만 함. 네트워크 전송 없음 |
| 알림 | 기기 안에서 예약하는 로컬 알림. 원격 푸시 없음 |

## 판단이 필요한 부분 (추론)

- 글꼴: 일부 화면이 Google Fonts와 jsDelivr에서 글꼴을 불러온다. 개발자가 데이터를 받지 않고 요청 처리에만 쓰이므로 Apple 정의의 "수집"에 해당하지 않는다고 보는 것이 일반적이지만, Apple이 명시적으로 판정한 것은 아니다. 완전히 없애려면 글꼴도 앱에 포함하면 된다.
- 피드백 링크(`amis-os.vercel.app/feedback`)는 Safari로 열리는 별도 웹사이트다. 그 사이트가 입력을 받는다면 그 사이트의 방침이 적용되며, 앱 라벨에는 포함하지 않는 것이 일반적이다.

## 개인정보 매니페스트

`ios/App/App/PrivacyInfo.xcprivacy`: 추적 없음, 수집 데이터 유형 없음, 필수 사유 API 선언 없음. Capacitor 자체가 쓰는 필수 사유 API는 Capacitor 패키지의 매니페스트가 선언한다(Xcode 아카이브 후 Privacy Report로 확인 권장).
