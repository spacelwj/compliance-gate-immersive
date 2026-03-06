# 결재 게이트 - GitHub Pages 배포용

정적 웹앱입니다. 별도 빌드 없이 GitHub Pages에 바로 올릴 수 있습니다.

## 파일 설명
- `index.html` : 메인 화면
- `styles.css` : 게임 UI 스타일
- `cases.js` : 문제 데이터
- `game.js` : 게임 로직

## 가장 자주 수정하는 곳
`cases.js`

문항 1개는 아래 구조입니다.

```js
{
  id: 1,
  fileNo: "A-101",
  category: "하도급법",
  risk: "high",
  character: "구매팀 박대리",
  role: "사내 임직원",
  portraitType: "employee",
  title: "원가자료 과다 요구",
  request: "...",
  docs: ["문서1", "문서2", "문서3"],
  interview: "...",
  answer: "reject", // approve | review | reject
  reason: "...",
  hint: "..."
}
```

## GitHub Pages 배포
1. 새 GitHub 저장소 생성
2. 이 파일들을 루트에 업로드
3. Settings → Pages
4. Deploy from a branch 선택
5. Branch: `main`, Folder: `/root`
6. 저장 후 생성된 URL 접속

## 로컬 테스트
아무 정적 서버로 열면 됩니다.
예:

```bash
python3 -m http.server 8080
```

그 다음 브라우저에서 아래 주소 접속:

```text
http://localhost:8080
```
