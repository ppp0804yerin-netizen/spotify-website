import React from 'react';
import { ArrowUp, FileText, Info, Layers, Sparkles, Type, User } from 'lucide-react';
import { CHART_METADATA } from '../data/mockData';

export const AboutCreditsSection: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="credits"
      aria-label="About and Credits"
      className="bg-[#0b0b0b] border-t border-white/10 text-white py-16 px-6 md:px-10"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Top Row: Section Header + Back to Top */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="text-xs font-bold text-[#1ED760] uppercase tracking-wider mb-2">
              Project Overview &amp; Transparency
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              About &amp; Credits
            </h2>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white/80 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowUp className="w-3.5 h-3.5 text-[#1ED760]" />
            <span>맨 위로 이동</span>
          </button>
        </div>

        {/* Two-Column Grid: About (Left) & Credits (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* About Block */}
          <div
            id="about"
            className="lg:col-span-5 bg-[#151515] border border-white/10 rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <Info className="w-4 h-4 text-[#1ED760] shrink-0" />
                <span>About</span>
              </div>

              <h3 className="text-lg font-bold text-white leading-snug break-keep">
                Spotify Korea UI 리뉴얼 데모 (Spotify 공식 아님)
              </h3>

              <p className="text-xs sm:text-sm text-white/70 leading-relaxed break-keep">
                이 웹사이트는 사용자의 기획과 수정 방향을 바탕으로 제작한 비공식 음악 서비스 UI/UX 체험 데모입니다. 첫 화면에서의 빠른 페이지 전환, 요금제 선택 팝업, Top 50 참고 차트, Web Audio 기반 사운드 데모와 가상 가사, 대기열·좋아요 보관함·앰비언트 믹서·취침 타이머, 로그인 및 지원 AI 챗봇 UI를 포함하고 있습니다.
              </p>

              <p className="text-xs text-white/55 leading-relaxed break-keep">
                저작권 보호 및 데모 목적상 실제 원곡 음원 스트리밍, 한국어 원문 가사 제공, 실제 회원 인증 및 유료 결제는 지원하지 않으며 모든 체험 흐름은 시뮬레이션으로 동작합니다.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/50">
              <span>비공식 포트폴리오·학습 데모</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">차트 기준일 {CHART_METADATA.referenceDateShort}</span>
              <span aria-hidden="true">·</span>
              <span>실제 결제 없음</span>
            </div>
          </div>

          {/* Credits Block */}
          <div className="lg:col-span-7 bg-[#151515] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <FileText className="w-4 h-4 text-[#1ED760] shrink-0" />
                <span>Credits (실제 사용 도구 및 출처)</span>
              </div>
              <span className="text-xs text-white/50">
                실제 프로젝트에 반영된 항목만 표기
              </span>
            </div>

            <dl className="divide-y divide-white/8 text-xs sm:text-sm">
              {/* 내가 한 일 */}
              <div className="py-3.5 first:pt-0 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 font-bold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-[#1ED760] shrink-0" />
                  <span>내가 한 일</span>
                </dt>
                <dd className="sm:col-span-8 text-white/75 leading-relaxed break-keep">
                  서비스 기획, 페이지 전환·요금제 팝업·로그인 UI·가상 가사·음악 편의 기능(대기열·보관함·믹서·단축키) 및 AI 지원 챗봇·GitHub Pages 배포·차트 기준일({CHART_METADATA.referenceDate}) 등 수정 방향 지시 및 검토
                </dd>
              </div>

              {/* AI가 한 일 */}
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#1ED760] shrink-0" />
                  <span>AI가 한 일</span>
                </dt>
                <dd className="sm:col-span-8 text-white/75 leading-relaxed break-keep">
                  Google AI Studio (Gemini)를 활용한 화면 구조 설계, React · TypeScript · Tailwind CSS 코드 작성, Web Audio API 사운드 데모 엔진 및 Express · Gemini API(`@google/genai`) 지원 챗봇 구현
                </dd>
              </div>

              {/* 이미지 및 시각 요소 */}
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#1ED760] shrink-0" />
                  <span>이미지 · 그래픽</span>
                </dt>
                <dd className="sm:col-span-8 text-white/75 leading-relaxed break-keep">
                  AI 생성 이미지 미사용. 차트 앨범 커버는 공개 플레이리스트({CHART_METADATA.sourceName}) 메타데이터의 Spotify CDN 이미지 URL을 참조했으며, 아이콘은 Lucide Icons(`lucide-react`), 파형·목업 그래픽은 HTML Canvas · SVG로 구현
                </dd>
              </div>

              {/* 글꼴 */}
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 font-bold text-white flex items-center gap-2">
                  <Type className="w-4 h-4 text-[#1ED760] shrink-0" />
                  <span>글꼴</span>
                </dt>
                <dd className="sm:col-span-8 text-white/75 leading-relaxed break-keep">
                  Pretendard v1.3.9 (jsDelivr CDN, SIL Open Font License 1.1) 및 브라우저 기본 시스템 산세리프 글꼴
                </dd>
              </div>

              {/* 데이터 · 데모 구성 */}
              <div className="py-3.5 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 font-bold text-white flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#1ED760] shrink-0" />
                  <span>차트 · 데모 구성</span>
                </dt>
                <dd className="sm:col-span-8 text-white/75 leading-relaxed break-keep">
                  순위 데이터는 {CHART_METADATA.sourceName}({CHART_METADATA.referenceDate} 기준)를 참고했으며, 사운드 데모·가상 가사 문구·로그인 및 체험 결제 모달은 저작권·보안상 데모용 시뮬레이션으로 구성
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
};
