/** 콘텐츠 스키마. 값이 없는 항목은 비워 둔다 — 화면에는 값이 있는 항목만 나온다. */

export type Category = "featured" | "ai" | "products" | "labs";

/** 근거 수준. code: 코드·테스트로 확인 / readme: 공개 README에 적힌 내용 / measured: 측정 조건이 남아 있는 값 */
export type EvidenceLevel = "code" | "readme" | "measured";

/** 실무 / 실무에서 발췌한 공개본 / 개인 제품 / 오픈소스 / 연구 */
export type ProjectKind = "실무" | "실무 발췌" | "개인 서비스" | "개인 앱" | "오픈소스" | "기술 실험";

export interface Option { name: string; why: string; chosen?: boolean }

export interface Decision {
  title: string;
  /** recorded: 당시 기록에 남은 대안 / retrospective: 이번에 정리하며 비교한 대안 */
  basis: "recorded" | "retrospective";
  options: Option[];
  tradeoff: string;
  result: string;
}

export interface Failure { what: string; response: string; /** 실제로 일어났거나 재현한 문제 */ actual?: "실제 발생" | "재현한 결함"; state: "구현" | "부분" | "미해결" }

export interface AiContribution { human: string[]; ai: string[]; checks: string[]; owner?: string }

export interface Link { label: string; href: string }

export interface Project {
  id: string;
  title: string;
  category: Category;
  featured?: boolean;
  priority: number;
  kind: ProjectKind;
  /** 한 줄: 무엇을 하는 것인가 */
  summary: string;
  /** 한 줄: 무엇을 해결했나 */
  solved: string;
  tech: string[];
  status?: string;
  /** 실제 개발 기간 또는 커밋 기록. 무엇인지 문장으로 구분해 적는다 */
  period?: string;
  role?: string;
  teamSize?: string;
  ownership?: string;
  problem?: string[];
  constraints?: string[];
  decisions?: Decision[];
  diagrams?: string[];
  implementation?: [string, string][];
  code?: { title: string; source: string; body: string };
  failures?: Failure[];
  validation?: [string, string][];
  results?: string[];
  limitations?: string[];
  experiment?: { question: string; setup: string; method: string; findings: string[]; use: string };
  aiContribution?: AiContribution;
  evidence: { level: EvidenceLevel; note: string };
  image?: { src: string; alt: string; caption: string; w: number; h: number };
  links: Link[];
}

export interface Experience {
  period: string;
  /** 회사명 또는 공개 가능한 산업 분야 */
  organization: string;
  title?: string;
  service?: string;
  duties?: string[];
  teamSize?: string;
  ownership?: string;
  decisions?: string[];
  results?: string[];
  collaboration?: string[];
}

export interface Profile {
  handle: string;
  role: string;
  headline: string;
  lede: string;
  /** 총 경력. 확인 전에는 null */
  years: string | null;
  stack: [string, string][];
  domains: string[];
}

export interface Achievement { type: "자동화" | "설계" | "검증" | "운영"; title: string; detail: string; href: string }

export interface EngineeringDecision {
  id: string;
  title: string;
  projectId: string;
  basis: "recorded" | "retrospective";
  situation: string;
  before: string;
  alternatives: Option[];
  criteria: string;
  decision: string;
  tradeoff: string;
  validation: string;
  limits: string;
}

export interface AiEngineering {
  principle: string;
  matrix: { name: string; projectId: string; human: string; ai: string; check: string }[];
  disclosure: string;
}

export interface Contact { github: string; email: string | null; resume: string | null }
