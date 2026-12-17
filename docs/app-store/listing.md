# Meowde App Store 등록 정보 초안

상태: 초안. App Store Connect에 입력하기 전에 운영자가 확인한다. 글자 수는 Apple 제한 기준이다.

## 기본 정보

| 항목 | 값 | 메모 |
|---|---|---|
| 번들 ID | `com.amisos.meowde` | 임시값. 확정 시 `capacitor.config.json`, Xcode 프로젝트, CI의 `simctl launch` 값을 함께 바꾼다 |
| 기본 언어 | 한국어 | 영어 현지화 추가 |
| 기본 카테고리 | 교육 (Education) | 보조 카테고리 없음 권장 |
| 가격 | 무료, 앱 내 구입 없음 | |
| 기기 | iPhone 전용 | iPad 스크린샷이 필요 없도록 `TARGETED_DEVICE_FAMILY = 1` |
| 저작권 | `2026 [운영자 실명]` | 개인 개발자로 가입하므로 본인 이름. 캐릭터는 운영자 본인 소유라는 진술 있음(2026-12-15) |
| 지원 URL | `https://meowde.vercel.app/` | 문의 수단이 보이는 페이지여야 함. 필요하면 피드백 페이지 사용 |
| 개인정보 처리방침 URL | `https://meowde.vercel.app/privacy.html` | PR 병합과 Production 반영 후에만 열림 |

## 한국어

- 이름 (30자): `Meowde - 고양이와 코딩 공부`
- 부제 (30자): `하루 5분 Python·Linux 입문`
- 프로모션 텍스트 (170자): `고양이 코치와 함께 하루 5분씩 코딩을 배워요. 개념을 읽고, 예측하고, 빈칸을 채우고, 버그를 찾고, 직접 쓴 Python 코드를 인터넷 없이 실행해 보세요.`
- 키워드 (쉼표 뒤 공백 없음, 100바이트 이내로 맞춤): `파이썬,코딩,코딩공부,프로그래밍,리눅스,입문,초보,머신러닝,독학`

설명:

```
Meowde는 처음 코딩을 배우는 사람을 위한 짧은 학습 앱이에요. 고양이 코치와 함께 하루 5분씩, 한 번에 한 가지 개념만 배워요.

이렇게 배워요
• 개념 읽기: 새 문법을 짧은 설명과 예시로 먼저 봐요.
• 예측하기: 코드가 무엇을 출력할지 골라요.
• 빈칸 채우기와 버그 찾기: 틀린 줄을 직접 찾아요.
• 직접 쓰기: 쓴 코드를 진짜 Python으로 실행하고 결과로 채점받아요.

인터넷 없이도 실행돼요
Python 실행 환경이 앱 안에 들어 있어서 지하철이나 비행기에서도 코드를 실행할 수 있어요.

배울 수 있는 과목
• Python 기초: 출력, 변수, 조건문, 반복문, 함수, 리스트와 딕셔너리, 클래스
• Linux 기초: 폴더 만들기부터 파일과 명령어까지 안전한 연습 공간에서
• 머신러닝 첫걸음과 Python 실습실(numpy, pandas, matplotlib)

꾸준히 하도록 도와줘요
• 매일 원하는 시간에 학습 알림
• 틀린 문제를 다시 보는 복습
• 친구에게 학습 링크 공유

계정이 필요 없어요
회원가입 없이 바로 시작해요. 학습 기록은 이 기기에만 저장되고 서버로 보내지 않아요.
```

## English

- Name (30): `Meowde - Learn Code with a Cat`
- Subtitle (30): `5-minute Python & Linux`
- Promotional text (170): `Learn to code five minutes a day with a cat coach. Read a concept, predict output, fill blanks, hunt bugs and run your own Python code, even offline.`
- Keywords (100): `python,coding,programming,learn to code,linux,terminal,beginner,developer,machine learning,study`

Description:

```
Meowde is a bite-sized coding app for complete beginners. Learn one idea at a time, five minutes a day, with a friendly cat coach.

How you learn
• Read: see each new idea with a short explanation and example.
• Predict: choose what the code will print.
• Fill in and fix: complete blanks and find the buggy line.
• Write: run your own code on real Python and get graded on the result.

Works offline
The Python runtime is built into the app, so you can run code on the subway or on a plane.

What you can learn
• Python basics: print, variables, conditions, loops, functions, lists, dictionaries and classes
• Linux basics: from your first folder to files and commands, in a safe practice space
• First steps in machine learning and a Python Lab with numpy, pandas and matplotlib

Build the habit
• A daily reminder at the time you choose
• Review the questions you missed
• Share a lesson link with a friend

No account needed
Start right away. Your progress stays on this device and is never sent to a server.
```

## 연령 등급 설문 답변

모든 콘텐츠 항목(폭력, 성적 콘텐츠, 비속어, 공포, 약물·음주·흡연, 도박, 의료 정보, 경쟁형 상금 등)은 `없음`. 기타 항목:

| 질문 | 답 | 근거 |
|---|---|---|
| 제한 없는 웹 접근 | 아니요 | 앱 안에 브라우저가 없음. 피드백 링크는 Safari로 열림 |
| 사용자 생성 콘텐츠·메시지 | 아니요 | 다른 사용자와 대화하거나 글을 공개하는 기능 없음 |
| 광고 | 아니요 | |
| 보호자 통제·연령 확인 기능 | 아니요 | |

예상 등급: 4+ (Apple이 설문으로 최종 결정)

## 심사 메모 (App Review Information > Notes)

```
Meowde is a beginner coding course. No login is required.

Native functionality beyond the website:
- The Python runtime (Pyodide) and all lessons are bundled, so lessons and code execution work fully offline (try Airplane Mode, then Start learning and run the Write step).
- Daily study reminder with local notifications: My tab > Settings > Daily study reminder.
- Haptic feedback on correct and incorrect answers.
- Native share sheet for lesson invites (Together tab).

Code execution: users run their own Python code in a sandboxed WebAssembly interpreter inside the app for learning purposes (guideline 2.5.2 education exception). No code is downloaded or executed from a server.

Data: nothing is collected. Progress is stored only on the device.
```

## 심사 위험과 대응

| 위험 | 근거 | 대응 |
|---|---|---|
| 4.2 최소 기능(웹사이트 포장) | 콘텐츠가 웹앱과 같음 | 오프라인 실행, 로컬 알림, 햅틱, 공유 시트를 넣고 심사 메모에 명시 |
| 2.1·2.2 미완성 콘텐츠 | 웹에는 `데이터 분석 · 준비 중` 같은 비활성 과목이 보임 | iOS 앱에서는 준비 중 과목 선택지와 카드를 숨김(`native/native-shell.js`). 함께 탭의 '실시간 스터디 방 준비 중', Linux 일부 단원의 '실습 준비 중' 안내 문구는 남아 있음 |
| 5.2 지식재산 | 캐릭터는 운영자 본인 소유라는 운영자 진술(2026-12-15). 문서 증빙은 저장소에 없음 | Apple이 요청하면 원본 작업 파일·창작 기록으로 답변 |
| 2.5.2 코드 실행 | 앱 안에서 Python 실행 | 교육용 예외에 해당하며 원격 코드가 아님을 심사 메모에 명시 |
