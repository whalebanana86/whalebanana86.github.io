/** @type {import("./types").AiEngineering} */
export const aiEngineering = {
  principle: "코드를 쓴 AI에게 검증을 맡기지 않습니다. 기준은 사람이 정하고, 타입 검사와 테스트를 먼저 통과시킨 뒤, 파일 편집 도구가 없는 별도 에이전트가 검토합니다.",
  matrix: [
    { name: "검증 서브에이전트 하네스", projectId: "subagent-harness", human: "코딩 규약 20개, 에이전트 역할과 도구 권한, 최종 승인", ai: "권한 설정 감사, SQL 검토, 테스트 작성", check: "타입 검사 hook, tsc + jest 게이트" },
    { name: "AI Spec Gate", projectId: "ai-spec-gate", human: "깨지면 안 되는 규칙, 모듈 경계, 위험한 변경 승인", ai: "명세 초안, 구현, 증거 기반 판정", check: "명세 고정값 비교, 품질 게이트" },
    { name: "nest-code-explorer", projectId: "nest-code-explorer", human: "요구사항과 화면 검토", ai: "구현 대부분 (커밋 21건 모두 공동 작성)", check: "예제 앱과 검증용 프로젝트로 분석 결과 확인" },
    { name: "커밋 기반 작업 추적", projectId: "work-tracking", human: "판정 규칙, 불확실 건 처리", ai: "커밋 분류, 이슈 갱신", check: "커밋 100건 재생, 실행 후 소스 무변경 검사" },
  ],
  disclosure: "개인 서비스와 앱은 요구사항과 설계 결정, 검토를 제가 맡고 구현은 AI 코딩 도구와 함께 했습니다. 각 프로젝트 페이지에 나눈 범위를 적었습니다.",
};
