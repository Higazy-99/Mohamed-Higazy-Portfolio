import CoverArt from './CoverArt';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { caseHref, Kash, useLang } from './lang';
import { caseAr } from './caseAr';
import type { CSSProperties, MouseEvent } from 'react';
import { highlights } from './selection';

type RelatedCaseStudiesProps = {
  currentPath: string;
  onNavigate: (path: string) => void;
};

export default function RelatedCaseStudies({ currentPath, onNavigate }: RelatedCaseStudiesProps) {
  const ar = useLang() === 'ar';
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const next = highlights[(highlights.findIndex(item => item.path === currentPath) + 1) % highlights.length];
  const caseStudies = highlights.filter(item => item.path !== currentPath && item !== next).map(item => item.project);

  const openCase = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const image = event.currentTarget.querySelector<HTMLElement>('.wijha-art, img');
    if (!image || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onNavigate(path);
      return;
    }
    const current = document.querySelector<HTMLElement>('.cs-cover > img, .cs-cover > .wijha-art');
    if (current) current.style.viewTransitionName = 'none';
    image.style.viewTransitionName = 'project-cover';
    document.startViewTransition(() => onNavigate(path));
  };

  if (caseStudies.length === 0) return null;

  return (
    <section className="related-work" id="related-projects" aria-labelledby="related-work-title">
      <div className="related-work-inner">
        <a className="next-cover" href={caseHref(next.path, ar)} onClick={event => openCase(event, next.path)}>
          <CoverArt src={next.project.cover}/>
          <div>
            <span className="eyebrow">{ar ? 'دراسة الحالة التالية' : 'Next case study'}</span>
            <strong>{next.title}</strong>
            <span>{ar ? `${caseAr[next.path].detail} · ${caseAr[next.path].role}` : <>{next.detail} · {next.project.preview?.facts.find(([label]) => label === 'Role')?.[1]}</>}</span>
          </div>
          <Arrow aria-hidden="true"/>
        </a>
        <header className="related-work-head" data-reveal>
          <h2 id="related-work-title">{ar ? <>أعمال <em><Kash show="أخـــرى" say="أخرى"/></em></> : <>More <em>work</em></>}</h2>
        </header>
        <ul className="related-work-grid" aria-label={ar ? 'دراسات حالة أخرى' : 'Other case studies'}>
          {caseStudies.map((project, index) => (
            <li key={project.url} data-reveal style={{ transitionDelay: `${(index % 4) * 70}ms` }}>
              <a
                className="related-project"
                href={caseHref(project.url, ar)}
                onClick={(event) => openCase(event, project.url)}
                aria-label={ar ? `عرض دراسة الحالة: ${project.title.split(' – ')[0]} – ${caseAr[project.url].title}` : `View case study: ${project.title}`}
              >
                <span className="related-project-image" data-project={project.url.split('/').pop()} style={{ '--related-tint': project.color } as CSSProperties}>
                  <CoverArt src={project.cover}/>
                  <span className="cover-hint">{ar ? caseAr[project.url].description : project.description}</span>
                </span>
                <span className="related-project-info">
                  <span>
                    <span className="related-project-category"><span className="project-index">{String(highlights.findIndex(item => item.project === project) + 1).padStart(2, '0')}</span>{ar ? caseAr[project.url].category : project.category}</span>
                    {ar
                      ? <span className="related-project-title is-ar"><bdi lang="en">{project.title.split(' – ')[0]}</bdi><span className="related-project-ar">{caseAr[project.url].title}</span></span>
                      : <span className="related-project-title">{project.title}</span>}
                  </span>
                  <span className="related-project-arrow" aria-hidden="true"><Arrow size={17} strokeWidth={1.7} /></span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
