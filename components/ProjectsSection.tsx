"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { ExternalLink, FileText, Github, LucideIcon } from "lucide-react";
import { useInteraction } from "@/contexts/InteractionContext";
import { useEffect, useRef } from "react";
import { Spotlight } from "@/components/ui/Spotlight";

interface LinkItem {
  url: string;
  icon?: LucideIcon;
}

interface CaseStudy {
  id: string;
  anchorId: string;
  title: string;
  thesis: string;
  constraints: string[];
  outcome: string;
  showOutcome?: boolean;
  metric?: string;
  imageSrc?: string;
  images?: string[];
  imageAlt: string;
  links?: {
    github?: string | LinkItem;
    demo?: string | LinkItem;
    blog?: string | LinkItem;
    kaggle?: string | LinkItem;
    [key: string]: string | LinkItem | undefined;
  };
}

const caseStudies: CaseStudy[] = [
  {
    id: "civilaition",
    anchorId: "civilaition",
    title: "civilAItion",
    thesis:
      "An AI society simulator that links each resident's decisions to the world they build, with deterministic replay and controlled agent evaluation.",
    constraints: ["TypeScript", "Multi-agent Systems", "Agent Evaluation"],
    outcome:
      "Scripted controls rejected the cooperation and governance measures; neither counts toward the exploratory ranking. Explore recorded centuries without model calls.",
    showOutcome: true,
    metric: "217 BENCHMARK RUNS · 15 MATCHED WORLDS · DETERMINISTIC REPLAY",
    imageSrc: "/civilaition.jpg",
    imageAlt: "A recorded civilAItion settlement with low-poly buildings, terrain, and streets",
    links: {
      demo: "https://civilaition.vercel.app",
      github: "https://github.com/guptaneev/civilAItion",
      findings: "https://github.com/guptaneev/civilAItion/blob/main/docs/bench-v1-findings.md",
    },
  },
  {
    id: "clue-benchmark",
    anchorId: "clue-benchmark",
    title: "Clue Benchmark",
    thesis:
      "Synthetic logic puzzles for studying reasoning, uncertainty, and evidence sharing - evaluating whether an agent is supported, not merely lucky.",
    constraints: ["Python", "Synthetic Data", "Agent Evaluation"],
    outcome:
      "Generate a case, certify what the evidence supports, and score correctness, evidential support, abstention, and protocol failures separately. Runs offline without an API key or paid calls.",
    metric: "REASONING · UNCERTAINTY · EVIDENCE SHARING",
    imageSrc: "/clue-benchmark-site.png",
    imageAlt: "Clue Benchmark evidence certification workflow",
    links: {
      demo: "https://trustprism.github.io/clue-benchmark/",
      github: "https://github.com/TrustPrism/clue-benchmark",
    },
  },
  {
    id: "strength-atlas",
    anchorId: "strength-atlas",
    title: "Strength Atlas",
    thesis:
      "Web truth engine for strength training: crawl, verify, and rank evidence with a fine-tuned reranker in sub-200ms.",
    constraints: ["Python", "FastAPI", "PostgreSQL"],
    outcome:
      "Indexed 175+ programs and 476 claims across 83 sources with schema validation and URL quality scoring, sustaining 99% crawl success; validated reliability through a 120-test CI suite with 95% coverage.",
    metric: "175+ PROGRAMS · 476 CLAIMS · SUB-200MS",
    imageSrc: "/atlas.png",
    imageAlt: "Strength Atlas application interface",
    links: {
      demo: "https://strength-atlas-5bejgqq6uq-uc.a.run.app/app",
      github: "https://github.com/guptaneev/strength-atlas",
    },
  },
];

export function CaseStudiesSection() {
  const { activeProject, setActiveProject, projectThemes } = useInteraction();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const cards = Array.from(section.querySelectorAll<HTMLElement>("[data-project-id]"));
    // When zoomed out, more than one card can be fully visible. Follow the
    // card nearest the upper part of the viewport rather than comparing
    // intersection percentages (which can tie for several cards).
    let frame = 0;
    const updateActiveProject = () => {
      const anchor = window.innerHeight * 0.35;
      const visible = cards
        .map((card) => ({ card, rect: card.getBoundingClientRect() }))
        .filter(({ rect }) => rect.bottom > 0 && rect.top < window.innerHeight)
        .map(({ card, rect }) => ({
          card,
          distance: Math.max(rect.top - anchor, anchor - rect.bottom, 0),
        }))
        .sort((a, b) => a.distance - b.distance)[0];
      if (visible) {
        setActiveProject(visible.card.getAttribute("data-project-id"));
      }
    };
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActiveProject);
    };
    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [setActiveProject]);
  
  // Tagline follows the card currently entering the viewport as the user scrolls.
  const sectionTitle = activeProject
    ? projectThemes[activeProject]?.tagline || "Selected Projects"
    : "Selected Projects";

  return (
    <section ref={sectionRef} className="relative py-32 px-4 sm:px-6 lg:px-8">
      {/* Sticky Header - Responsive sizing */}
      <div className="project-title-scroll-follow z-40 -mx-4 sm:-mx-6 lg:-mx-8 mb-8 sm:mb-16 lg:mb-24 bg-background px-4 py-4 sm:px-6 lg:px-8 pointer-events-none">
        <div className="mx-auto max-w-[86rem]">
          <motion.h2
            key={sectionTitle}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="font-sans font-black text-3xl sm:text-5xl lg:text-7xl tracking-tighter text-white mix-blend-difference bg-[#FF5722]/80 px-4 sm:px-6 py-2 sm:py-3 inline-block"
          >
            {sectionTitle}
          </motion.h2>
        </div>
      </div>

      <div className="max-w-6xl mx-auto space-y-24 sm:space-y-32 lg:space-y-48">
        {caseStudies.map((study, index) => (
          <CaseStudyCard
            key={study.id}
            study={study}
            isReversed={index % 2 === 1}
          />
        ))}
      </div>
    </section>
  );
}

function CaseStudyCard({
  study,
  isReversed,
}: {
  study: CaseStudy;
  isReversed: boolean;
}) {
  const ref = useRef(null);
  
  // Parallax Effect
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [100, -100]); // Image moves opposite to scroll
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  return (
    <motion.article
      ref={ref}
      style={{ opacity }}
      data-project-id={study.id}
      id={study.anchorId}
      className={`relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center z-10 ${
        isReversed ? "lg:grid-flow-dense" : ""
      }`}
    >
      {/* Visual with Spotlight & Parallax */}
      <div className={`${isReversed ? "lg:col-start-2" : ""} relative`}>
        <Spotlight className="rounded-xl">
            <motion.div style={{ y }} className="relative z-10 p-4">
            {study.images ? (
                <div className="grid grid-cols-2 gap-4"> 
                {study.images.map((img, idx) => (
                    <div key={idx} className="relative aspect-[9/16] overflow-hidden bg-muted group rounded-sm">
                    <Image
                        src={img}
                        alt={`${study.imageAlt} ${idx + 1}`}
                        fill
                        className="object-contain transition-transform duration-700"
                    />
                    </div>
                ))}
                </div>
            ) : study.imageSrc ? (
                 <div className="relative aspect-[16/9] overflow-hidden bg-muted group rounded-sm">
                    <Image
                        src={study.imageSrc}
                        alt={study.imageAlt}
                        fill
                        className="object-cover transition-transform duration-700"
                    />
                </div>
            ) : (
              <div className="flex aspect-[16/9] items-end border-2 border-[#FF5722] bg-[#0A0A0A] p-6 font-mono text-sm uppercase tracking-widest text-[#F5F5F5]">
                <span><span className="text-[#FF5722]">01 //</span> evidence in, support out</span>
              </div>
            )}
            </motion.div>
        </Spotlight>
      </div>

      {/* Content */}
      <div className={`${isReversed ? "lg:col-start-1 lg:row-start-1" : ""} space-y-8`}>
        <div>
          <h3 className="font-sans font-black text-4xl sm:text-5xl text-foreground mb-4">
            {study.title}
          </h3>
          <p className="font-serif text-xl sm:text-2xl leading-relaxed text-foreground/80">
            {study.thesis}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {study.constraints.map((c) => (
            <span key={c} className="px-3 py-1 border border-foreground/20 text-sm font-mono text-foreground/60 uppercase tracking-widest">
              {c}
            </span>
          ))}
        </div>

        {study.metric && (
          <div className="font-mono text-xs uppercase tracking-widest text-foreground/60">
            {study.metric}
          </div>
        )}

        {study.showOutcome && (
          <p className="font-serif text-base leading-relaxed text-foreground/70">
            {study.outcome}
          </p>
        )}

        <div className="flex gap-4 pt-4">
          {study.links && Object.entries(study.links).map(([key, value]) => {
            if (!value) return null;
            
            const url = typeof value === 'string' ? value : value.url;
            const IconComponent = typeof value === 'string' 
              ? (key === 'github' ? Github : key === 'findings' ? FileText : ExternalLink)
              : (value.icon || ExternalLink);
            
            return (
              <a 
                key={key}
                href={url} 
                target="_blank" 
                rel="noopener noreferrer"
                aria-label={`${study.title}: ${key === "github" ? "GitHub repository" : key === "demo" ? "live demo" : key}`}
                title={`${study.title}: ${key === "github" ? "GitHub repository" : key === "demo" ? "live demo" : key}`}
                className="text-foreground hover:text-primary transition-colors"
              >
                <IconComponent className="w-6 h-6" />
              </a>
            );
          })}
        </div>
      </div>
    </motion.article>
  );
}
