import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { intro, about, socials } from "../data/content";
import Icon from "../assets/Icon.png";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function decodeEntities(value: string) {
  return value
    .replace(/&#58;/g, ":")
    .replace(/&#64;/g, "@")
    .replace(/&#46;/g, ".");
}

export default function Terminal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLHeadingElement>(null);
  const aboutSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "Ahmed.-";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (heroTextRef.current) {
        gsap.from(heroTextRef.current, {
          y: 32,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          delay: 0.1,
        });
      }

      const aboutLines = gsap.utils.toArray<HTMLElement>(".about-narrative-line");
      if (aboutLines.length > 0) {
        gsap.from(aboutLines, {
          scrollTrigger: {
            trigger: aboutSectionRef.current,
            start: "top 78%",
            toggleActions: "play none none reverse",
          },
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.14,
          ease: "power3.out",
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="home-page-container">
      {/* Hero Section: Editorial Bold Centerpiece */}
      <section className="hero-section hero-section-editorial">
        <div className="hero-editorial-wrapper">
          <div className="hero-profile-row">
            <div className="profile-frame">
              <img
                src={Icon}
                alt="Ahmed's Profile"
                className="profile-pic"
                loading="eager"
              />
            </div>
            <div className="profile-info-block">
              <span className="profile-name">Ahmed Siddiqua</span>
            </div>
          </div>

          <div className="hero-title-group">
            <h1 ref={heroTextRef} className="hero-title">
              Hey, I'm <span className="hero-name-wrap">Ahmed<span className="prompt" aria-hidden="true">&nbsp;_</span></span>
            </h1>
            <p className="hero-subtitle">
              {intro.map((i) => i.text).join(" ")}
            </p>
          </div>

          <div className="hero-actions-row">
            <Link to="/projects" className="hero-action-btn primary-action">
              <span>View Projects</span>
              <span className="action-arrow" aria-hidden="true">↗</span>
            </Link>
            <a href="#connect" className="hero-action-btn secondary-action">
              <span>Get in Touch</span>
              <span className="action-arrow" aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section ref={aboutSectionRef} className="about-section">
        <div className="about-editorial-container">
          <div className="section-header">
            <div className="section-eyebrow" aria-hidden="true">[01] Information</div>
            <h2 className="section-title">About Me</h2>
          </div>

          <div className="about-narrative-flow">
            <ul className="about-lines-list">
              {about.map((line, idx) => (
                <li key={idx} className="about-narrative-line">
                  <span className="about-bullet-dash" aria-hidden="true">—</span>
                  <p className="about-line-text">{line}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Socials / Connect Section */}
      <section id="connect" className="socials-section">
        <div className="section-header">
          <div className="section-eyebrow" aria-hidden="true">[02] Network</div>
          <h2 className="section-title">Connect</h2>
        </div>

        <div className="social-links-grid">
          {socials.map((s, idx) => (
            <a
              key={idx}
              href={decodeEntities(s.href)}
              target={s.icon === "email" ? undefined : "_blank"}
              rel={s.icon === "email" ? undefined : "noopener noreferrer"}
              className="social-card-btn"
            >
              <div className="social-card-inner">
                <span className="social-label">{s.label}</span>
                <span className="social-arrow" aria-hidden="true">↗</span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
