import CoverArt from './CoverArt';
const spreads = {
  'stc-inspector': ['m-home', 'm-inspection', 'm-violation-sent'],
  'fan-id': ['poc-1-home', 'poc-4-seats', 'poc-7-fan-id-pass'],
  'film-saudi': ['hero'],
  'book-fair': ['dashboard'],
  wijha: [],
};

export default function CaseCover({ project }: { project: keyof typeof spreads }) {
  const images = spreads[project];
  return <div className="cs-cover" data-spread={project}>
    <CoverArt src={`/case/${project}/cover.webp`} priority/>
    {images.length > 0 && <div className="spread-screens" aria-hidden="true">
      {images.map(file => <img key={file} src={`/case/${project}/${file}.webp`} alt=""/>)}
    </div>}
  </div>;
}
