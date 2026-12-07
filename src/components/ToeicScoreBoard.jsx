import React from 'react';
import { CheckCircle2, ExternalLink, FileText, Headphones, BookOpen, QrCode, ShieldCheck } from 'lucide-react';

export default function ToeicScoreBoard({ certificate, showFullAbilities = true }) {
  const totalScore = Number(certificate.totalScore ?? 550);
  const maxTotal = Number(certificate.maxTotalScore ?? 990);
  const listening = Number(certificate.listeningScore ?? 325);
  const reading = Number(certificate.readingScore ?? 225);
  const maxSection = Number(certificate.maxSectionScore ?? 495);

  const totalPercent = Math.round((totalScore / maxTotal) * 100);
  const listeningPercent = Math.round((listening / maxSection) * 100);
  const readingPercent = Math.round((reading / maxSection) * 100);

  // SVG Radial Gauge calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - totalScore / maxTotal);

  return (
    <div className="bg-[#0F0F0F] border border-[#262626] rounded-lg p-5 sm:p-7 space-y-6">
      {/* Top Score Visualization + QR Authenticity Block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Total Score Radial Gauge */}
        <div className="lg:col-span-4 bg-[#141414] border border-[#262626] rounded-lg p-5 flex flex-col items-center justify-center text-center">
          <span className="font-mono-telemetry text-[10px] uppercase tracking-[0.2em] text-[#C5B396] mb-3">
            TOTAL TOEIC SCORE
          </span>

          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg
              className="w-full h-full -rotate-90"
              viewBox="0 0 128 128"
              aria-hidden="true"
            >
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#222222"
                strokeWidth="9"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#C5B396"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-4xl sm:text-5xl text-[#EDEAE4] leading-none">
                {totalScore}
              </span>
              <span className="font-mono-telemetry text-[11px] text-[#8E8A82] mt-1">
                / {maxTotal} ({totalPercent}%)
              </span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#222222] w-full flex items-center justify-between text-[11px] font-mono-telemetry text-[#8E8A82]">
            <span>RESULT NO.</span>
            <span className="text-[#C5B396] font-bold">{certificate.credentialId}</span>
          </div>
        </div>

        {/* Listening & Reading Score Bars + Scale Graphic */}
        <div className="lg:col-span-5 bg-[#141414] border border-[#262626] rounded-lg p-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono-telemetry text-[10px] uppercase tracking-[0.2em] text-[#8E8A82]">
                SECTION SCORE BREAKDOWN
              </span>
              <span className="font-mono-telemetry text-[10px] text-[#C5B396] uppercase">
                SCALE 5 — 495
              </span>
            </div>
            <p className="text-xs text-[#8E8A82]">
              {certificate.candidateName || 'Andhika Noor Hidayat'} • {certificate.institution || 'DIREKTORAT SMK'}
            </p>
          </div>

          {/* Listening Bar */}
          <div className="space-y-2">
            <div className="flex items-end justify-between">
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 text-[#C5B396]" aria-hidden="true" />
                <span className="font-tech font-bold text-sm uppercase tracking-wider text-[#EDEAE4]">
                  LISTENING
                </span>
              </div>
              <div className="font-mono-telemetry text-xs">
                <span className="font-display text-2xl text-[#C5B396] mr-1">{listening}</span>
                <span className="text-[#8E8A82]">/ {maxSection}</span>
              </div>
            </div>
            <div className="h-2.5 w-full bg-[#0A0A0A] border border-[#262626] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C5B396] rounded-full transition-all duration-700"
                style={{ width: `${listeningPercent}%` }}
              />
            </div>
            <div className="flex justify-between font-mono-telemetry text-[10px] text-[#8E8A82]">
              <span>5</span>
              <span>Skala dekat 300 ({listeningPercent}%)</span>
              <span>495</span>
            </div>
          </div>

          {/* Reading Bar */}
          <div className="space-y-2">
            <div className="flex items-end justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#EDEAE4]" aria-hidden="true" />
                <span className="font-tech font-bold text-sm uppercase tracking-wider text-[#EDEAE4]">
                  READING
                </span>
              </div>
              <div className="font-mono-telemetry text-xs">
                <span className="font-display text-2xl text-[#EDEAE4] mr-1">{reading}</span>
                <span className="text-[#8E8A82]">/ {maxSection}</span>
              </div>
            </div>
            <div className="h-2.5 w-full bg-[#0A0A0A] border border-[#262626] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#EDEAE4] rounded-full transition-all duration-700"
                style={{ width: `${readingPercent}%` }}
              />
            </div>
            <div className="flex justify-between font-mono-telemetry text-[10px] text-[#8E8A82]">
              <span>5</span>
              <span>Skala dekat 250 ({readingPercent}%)</span>
              <span>495</span>
            </div>
          </div>
        </div>

        {/* Official QR Code Verification Block */}
        <div
          className="lg:col-span-3 bg-[#141414] border border-[#262626] rounded-lg p-5 flex flex-col items-center justify-between text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-1.5 font-mono-telemetry text-[10px] uppercase tracking-widest text-[#C5B396]">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>SCAN TO VERIFY</span>
          </div>

          {certificate.qrImageUrl && (
            <div className="my-3 p-2.5 rounded-md bg-[#EDEAE4] border border-[#C5B396]/50 shadow-sm">
              <img
                src={certificate.qrImageUrl}
                alt={`QR Code Verifikasi Keaslian TOEIC Andhika Noor Hidayat (ID: ${certificate.qrCodeId})`}
                width="124"
                height="124"
                loading="lazy"
                decoding="async"
                className="w-28 h-28 sm:w-32 sm:h-32 block"
              />
            </div>
          )}

          <div className="w-full space-y-2">
            <p className="font-mono-telemetry text-[10px] text-[#8E8A82] break-all">
              QR ID: <span className="text-[#EDEAE4] font-bold">{certificate.qrCodeId}</span>
            </p>
            <div className="flex flex-col gap-1.5">
              {certificate.qrVerifyUrl && (
                <a
                  href={certificate.qrVerifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-[#1A1A1A] hover:bg-[#C5B396] text-[#EDEAE4] hover:text-[#0F0F0F] border border-[#262626] font-mono-telemetry text-[10px] uppercase tracking-wider transition-colors"
                >
                  <QrCode className="w-3 h-3" aria-hidden="true" />
                  <span>LINK VERIFIKASI QR</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
              {certificate.pdfUrl && (
                <a
                  href={certificate.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-[#0F0F0F] hover:bg-[#EDEAE4] text-[#C5B396] hover:text-[#0F0F0F] border border-[#262626] font-mono-telemetry text-[10px] uppercase tracking-wider transition-colors"
                >
                  <FileText className="w-3 h-3" aria-hidden="true" />
                  <span>PDF ASLI ETS/ITC</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Abilities Measured Graphic Charts (Listening & Reading) */}
      {showFullAbilities && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Listening Abilities */}
          {certificate.listeningAbilities && (
            <div className="bg-[#141414] border border-[#262626] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#222222] pb-2.5">
                <h4 className="font-mono-telemetry text-xs uppercase tracking-widest text-[#C5B396] font-bold">
                  LISTENING ABILITIES MEASURED
                </h4>
                <span className="font-mono-telemetry text-[11px] text-[#8E8A82]">% BENAR</span>
              </div>
              <div className="space-y-3">
                {certificate.listeningAbilities.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-start justify-between gap-3 text-xs">
                      <span className="text-[#EDEAE4] leading-snug">{item.label}</span>
                      <span className="font-mono-telemetry font-bold text-[#C5B396] shrink-0">
                        {item.percent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#0A0A0A] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#C5B396] rounded-full"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reading Abilities */}
          {certificate.readingAbilities && (
            <div className="bg-[#141414] border border-[#262626] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#222222] pb-2.5">
                <h4 className="font-mono-telemetry text-xs uppercase tracking-widest text-[#EDEAE4] font-bold">
                  READING ABILITIES MEASURED
                </h4>
                <span className="font-mono-telemetry text-[11px] text-[#8E8A82]">% BENAR</span>
              </div>
              <div className="space-y-3">
                {certificate.readingAbilities.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-start justify-between gap-3 text-xs">
                      <span className="text-[#EDEAE4] leading-snug">{item.label}</span>
                      <span className="font-mono-telemetry font-bold text-[#EDEAE4] shrink-0">
                        {item.percent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#0A0A0A] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#EDEAE4] rounded-full"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Score Interpretation Explanations */}
      {certificate.scoreExplanations && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certificate.scoreExplanations.map((exp) => (
            <div
              key={exp.section}
              className="bg-[#141414] border border-[#262626] rounded-lg p-4 sm:p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono-telemetry text-xs font-bold text-[#C5B396]">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  PENJELASAN {exp.section} ({exp.score})
                </span>
                <span className="font-mono-telemetry text-[10px] text-[#8E8A82]">
                  {exp.bandNote}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#8E8A82] leading-relaxed">
                {exp.summary}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
