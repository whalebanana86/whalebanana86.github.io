/** 첫 화면의 대표 근거. 누르면 해당 사례로 간다. @type {import("./types").Achievement[]} */
export const achievements = [
  { type: "설계", title: "재연결한 기기가 목록에서 사라지는 문제", detail: "늦게 도착한 옛 소켓의 종료 이벤트가 새 연결을 지우지 않도록 막았습니다.", href: "projects/rfid/" },
  { type: "검증", title: "동시에 거래해도 포인트가 새거나 늘지 않게", detail: "옛 가격의 체결은 잠금과 버전 확인으로, 중복 요청은 멱등 키로 막고 테스트로 재현했습니다.", href: "projects/waenji/" },
  { type: "자동화", title: "AI가 쓴 코드를 검증하는 절차를 실무에 적용", detail: "타입 검사와 테스트를 먼저 통과시키고, 편집 도구가 없는 별도 에이전트가 검토합니다.", href: "projects/subagent-harness/" },
  { type: "운영", title: "웹 서비스 3개, Google Play 앱 2개 공개", detail: "기획, 설계 결정, 배포를 맡고 구현은 AI와 함께 한 개인 제품입니다.", href: "#products" },
];
